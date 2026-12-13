/**
 * Skills.gs
 * Centralized Skills Library with custom categories, duplicate detection,
 * bulk addition, frequency tracking, and safe deletion.
 */

function hydrateSkillCategory_(row) {
  return {
    id: row.id,
    name: sanitizeStr_(row.name, 100),
    description: sanitizeStr_(row.description, 300),
    sortOrder: toNumber_(row.sortOrder, 0),
    isFrequent: toBool_(row.isFrequent, false),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function hydrateSkill_(row) {
  return {
    id: row.id,
    categoryId: row.categoryId,
    name: sanitizeStr_(row.name, 100),
    proficiency: sanitizeStr_(row.proficiency, 40),
    isFrequent: toBool_(row.isFrequent, false),
    usageCount: toNumber_(row.usageCount, 0),
    lastUsedAt: row.lastUsedAt || '',
    sortOrder: toNumber_(row.sortOrder, 0),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getSkillsLibrary_() {
  var categories = getAllRows_(SHEETS.SKILL_CATEGORIES)
    .map(hydrateSkillCategory_)
    .sort(function (a, b) { return a.sortOrder - b.sortOrder; });
  var skills = getAllRows_(SHEETS.SKILLS)
    .map(hydrateSkill_)
    .sort(function (a, b) { return a.sortOrder - b.sortOrder; });

  return {
    categories: categories,
    skills: skills
  };
}

function saveSkillCategory_(payload, actor) {
  assertRequired_(payload.name, 'Category Name');
  var name = sanitizeStr_(payload.name, 100);
  var norm = normalizeTextKey_(name);
  var existing = getAllRows_(SHEETS.SKILL_CATEGORIES);

  for (var i = 0; i < existing.length; i++) {
    if (normalizeTextKey_(existing[i].name) === norm && existing[i].id !== payload.id) {
      throw createValidationError_('A skill category named "' + existing[i].name + '" already exists.');
    }
  }

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.SKILL_CATEGORIES, payload.id, {
      name: name,
      description: sanitizeStr_(payload.description, 300),
      isFrequent: toBool_(payload.isFrequent, false),
      sortOrder: payload.sortOrder !== undefined ? toNumber_(payload.sortOrder, 0) : undefined
    });
    if (!saved) throw createValidationError_('Skill category not found.');
    logActivity_('UPDATE', 'SkillCategory', saved.id, 'Updated category: ' + name, actor);
  } else {
    var maxOrder = existing.reduce(function (m, r) { return Math.max(m, toNumber_(r.sortOrder, 0)); }, 0);
    saved = insertRow_(SHEETS.SKILL_CATEGORIES, {
      id: generateId_('scat'),
      name: name,
      description: sanitizeStr_(payload.description, 300),
      sortOrder: maxOrder + 1,
      isFrequent: toBool_(payload.isFrequent, false),
      status: 'active'
    });
    logActivity_('CREATE', 'SkillCategory', saved.id, 'Created skill category: ' + name, actor);
  }
  return hydrateSkillCategory_(saved);
}

function deleteSkillCategory_(categoryId, actor) {
  assertRequired_(categoryId, 'Category ID');
  var cat = findRowById_(SHEETS.SKILL_CATEGORIES, categoryId);
  if (!cat) throw createValidationError_('Skill category not found.');

  // Delete skills in this category and the category itself; historical ResumeVersions remain untouched
  deleteRowsWhere_(SHEETS.SKILLS, function (row) {
    return String(row.categoryId) === String(categoryId);
  });
  deleteRow_(SHEETS.SKILL_CATEGORIES, categoryId, true);
  logActivity_('DELETE', 'SkillCategory', categoryId, 'Deleted skill category: ' + cat.name, actor);
  return { deletedId: categoryId };
}

function detectDuplicateSkills_(candidateNames, excludeSkillId) {
  var existing = getAllRows_(SHEETS.SKILLS);
  var existingByKey = {};
  existing.forEach(function (s) {
    if (s.id !== excludeSkillId) {
      existingByKey[normalizeTextKey_(s.name)] = s;
    }
  });
  var duplicates = [];
  candidateNames.forEach(function (n) {
    var k = normalizeTextKey_(n);
    if (k && existingByKey[k]) {
      duplicates.push({
        name: n,
        existingId: existingByKey[k].id,
        existingCategoryId: existingByKey[k].categoryId
      });
    }
  });
  return duplicates;
}

function saveSkill_(payload, actor) {
  assertRequired_(payload.categoryId, 'Category');
  assertRequired_(payload.name, 'Skill Name');
  var cat = findRowById_(SHEETS.SKILL_CATEGORIES, payload.categoryId);
  if (!cat) throw createValidationError_('Selected skill category does not exist.');

  var name = sanitizeStr_(payload.name, 100);
  var existingInCat = getAllRows_(SHEETS.SKILLS).filter(function (s) {
    return String(s.categoryId) === String(payload.categoryId);
  });
  var norm = normalizeTextKey_(name);
  for (var i = 0; i < existingInCat.length; i++) {
    if (normalizeTextKey_(existingInCat[i].name) === norm && existingInCat[i].id !== payload.id) {
      throw createValidationError_('Skill "' + existingInCat[i].name + '" already exists in this category.');
    }
  }

  // Also check cross-category duplicates as a non-blocking warning unless forceAdd
  var globalDups = detectDuplicateSkills_([name], payload.id);

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.SKILLS, payload.id, {
      categoryId: payload.categoryId,
      name: name,
      proficiency: sanitizeStr_(payload.proficiency, 40),
      isFrequent: toBool_(payload.isFrequent, false)
    });
    if (!saved) throw createValidationError_('Skill not found.');
    logActivity_('UPDATE', 'Skill', saved.id, 'Updated skill: ' + name, actor);
  } else {
    var maxOrder = existingInCat.reduce(function (m, r) { return Math.max(m, toNumber_(r.sortOrder, 0)); }, 0);
    saved = insertRow_(SHEETS.SKILLS, {
      id: generateId_('skl'),
      categoryId: payload.categoryId,
      name: name,
      proficiency: sanitizeStr_(payload.proficiency, 40),
      isFrequent: toBool_(payload.isFrequent, false),
      usageCount: 0,
      lastUsedAt: '',
      sortOrder: maxOrder + 1,
      status: 'active'
    });
    logActivity_('CREATE', 'Skill', saved.id, 'Added skill: ' + name, actor);
  }

  return {
    skill: hydrateSkill_(saved),
    crossCategoryDuplicates: globalDups
  };
}

function addMultipleSkills_(categoryId, namesInput, proficiency, isFrequent, actor) {
  assertRequired_(categoryId, 'Category');
  var cat = findRowById_(SHEETS.SKILL_CATEGORIES, categoryId);
  if (!cat) throw createValidationError_('Selected skill category does not exist.');

  var names = normalizeStringArray_(namesInput);
  if (names.length === 0) {
    throw createValidationError_('Please enter at least one skill name.');
  }

  var existingAll = getAllRows_(SHEETS.SKILLS);
  var inCatNorms = {};
  var globalNorms = {};
  var maxOrder = 0;

  existingAll.forEach(function (s) {
    globalNorms[normalizeTextKey_(s.name)] = s;
    if (String(s.categoryId) === String(categoryId)) {
      inCatNorms[normalizeTextKey_(s.name)] = s;
      maxOrder = Math.max(maxOrder, toNumber_(s.sortOrder, 0));
    }
  });

  var added = [];
  var skippedDuplicates = [];
  var crossCategoryWarnings = [];
  var seenBatch = {};

  names.forEach(function (rawName) {
    var clean = sanitizeStr_(rawName, 100);
    var norm = normalizeTextKey_(clean);
    if (!clean || seenBatch[norm]) {
      if (clean) skippedDuplicates.push(clean);
      return;
    }
    seenBatch[norm] = true;

    if (inCatNorms[norm]) {
      skippedDuplicates.push(clean);
      return;
    }
    if (globalNorms[norm]) {
      crossCategoryWarnings.push(clean);
    }
    maxOrder++;
    var created = insertRow_(SHEETS.SKILLS, {
      id: generateId_('skl'),
      categoryId: categoryId,
      name: clean,
      proficiency: sanitizeStr_(proficiency, 40),
      isFrequent: toBool_(isFrequent, false),
      usageCount: 0,
      lastUsedAt: '',
      sortOrder: maxOrder,
      status: 'active'
    });
    added.push(hydrateSkill_(created));
  });

  if (added.length > 0) {
    logActivity_('CREATE', 'Skill', categoryId, 'Added ' + added.length + ' skill(s) to ' + cat.name, actor);
  }

  return {
    added: added,
    skippedDuplicates: skippedDuplicates,
    crossCategoryWarnings: crossCategoryWarnings
  };
}

function deleteSkill_(skillId, actor) {
  assertRequired_(skillId, 'Skill ID');
  var existing = findRowById_(SHEETS.SKILLS, skillId);
  if (!existing) throw createValidationError_('Skill not found.');
  deleteRow_(SHEETS.SKILLS, skillId, true);
  logActivity_('DELETE', 'Skill', skillId, 'Deleted skill: ' + existing.name, actor);
  return { deletedId: skillId };
}

function reorderSkillCategories_(orderedIds, actor) {
  if (!Array.isArray(orderedIds)) throw createValidationError_('Invalid category order.');
  var updates = {};
  orderedIds.forEach(function (id, idx) {
    updates[id] = { sortOrder: idx + 1 };
  });
  batchUpdateRows_(SHEETS.SKILL_CATEGORIES, updates);
  logActivity_('REORDER', 'SkillCategory', '', 'Reordered skill categories', actor);
  return getSkillsLibrary_();
}

function reorderSkills_(categoryId, orderedIds, actor) {
  if (!Array.isArray(orderedIds)) throw createValidationError_('Invalid skills order.');
  var updates = {};
  orderedIds.forEach(function (id, idx) {
    updates[id] = { sortOrder: idx + 1, categoryId: categoryId };
  });
  batchUpdateRows_(SHEETS.SKILLS, updates);
  logActivity_('REORDER', 'Skill', categoryId || '', 'Reordered skills', actor);
  return getSkillsLibrary_();
}

function incrementSkillUsage_(skillIds) {
  if (!Array.isArray(skillIds) || skillIds.length === 0) return;
  var rows = getAllRows_(SHEETS.SKILLS);
  var now = nowIso_();
  var updates = {};
  rows.forEach(function (r) {
    if (skillIds.indexOf(r.id) !== -1) {
      updates[r.id] = {
        usageCount: toNumber_(r.usageCount, 0) + 1,
        lastUsedAt: now
      };
    }
  });
  if (Object.keys(updates).length > 0) {
    batchUpdateRows_(SHEETS.SKILLS, updates);
  }
}
