/**
 * CustomSections.gs
 * Reusable custom resume sections (Languages, Workshops, Relevant Coursework,
 * Professional Summary, Awards, Soft Skills, Additional Information, etc.).
 */

function hydrateCustomSection_(row) {
  return {
    id: row.id,
    title: sanitizeStr_(row.title, 120),
    sectionType: sanitizeStr_(row.sectionType, 40) || 'list',
    description: sanitizeStr_(row.description, 500),
    isEnabled: toBool_(row.isEnabled, true),
    sortOrder: toNumber_(row.sortOrder, 0),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function hydrateCustomSectionItem_(row) {
  return {
    id: row.id,
    sectionId: row.sectionId,
    title: sanitizeStr_(row.title, 200),
    subtitle: sanitizeStr_(row.subtitle, 200),
    dateRange: sanitizeStr_(row.dateRange, 80),
    url: sanitizeStr_(row.url, 400),
    description: sanitizeStr_(row.description, 1500),
    bullets: safeJsonParse_(row.bulletsJson, []),
    sortOrder: toNumber_(row.sortOrder, 0),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getAllCustomSectionsData_() {
  var sections = getAllRows_(SHEETS.CUSTOM_SECTIONS)
    .map(hydrateCustomSection_)
    .sort(function (a, b) { return a.sortOrder - b.sortOrder; });
  var items = getAllRows_(SHEETS.CUSTOM_SECTION_ITEMS)
    .map(hydrateCustomSectionItem_)
    .sort(function (a, b) { return a.sortOrder - b.sortOrder; });
  return { sections: sections, items: items };
}

function saveCustomSection_(payload, actor) {
  assertRequired_(payload.title, 'Section Title');
  var title = sanitizeStr_(payload.title, 120);
  var norm = normalizeTextKey_(title);
  var existing = getAllRows_(SHEETS.CUSTOM_SECTIONS);
  for (var i = 0; i < existing.length; i++) {
    if (normalizeTextKey_(existing[i].title) === norm && existing[i].id !== payload.id) {
      throw createValidationError_('A custom section named "' + existing[i].title + '" already exists.');
    }
  }

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.CUSTOM_SECTIONS, payload.id, {
      title: title,
      sectionType: sanitizeStr_(payload.sectionType, 40) || 'list',
      description: sanitizeStr_(payload.description, 500),
      isEnabled: toBool_(payload.isEnabled, true)
    });
    if (!saved) throw createValidationError_('Custom section not found.');
    logActivity_('UPDATE', 'CustomSection', saved.id, 'Updated custom section: ' + title, actor);
  } else {
    var maxOrder = existing.reduce(function (m, r) { return Math.max(m, toNumber_(r.sortOrder, 0)); }, 0);
    saved = insertRow_(SHEETS.CUSTOM_SECTIONS, {
      id: generateId_('csec'),
      title: title,
      sectionType: sanitizeStr_(payload.sectionType, 40) || 'list',
      description: sanitizeStr_(payload.description, 500),
      isEnabled: toBool_(payload.isEnabled, true),
      sortOrder: maxOrder + 1,
      status: 'active'
    });
    logActivity_('CREATE', 'CustomSection', saved.id, 'Created custom section: ' + title, actor);
  }
  return hydrateCustomSection_(saved);
}

function deleteCustomSection_(sectionId, actor) {
  assertRequired_(sectionId, 'Section ID');
  var existing = findRowById_(SHEETS.CUSTOM_SECTIONS, sectionId);
  if (!existing) throw createValidationError_('Custom section not found.');
  deleteRowsWhere_(SHEETS.CUSTOM_SECTION_ITEMS, function (item) {
    return String(item.sectionId) === String(sectionId);
  });
  deleteRow_(SHEETS.CUSTOM_SECTIONS, sectionId, true);
  logActivity_('DELETE', 'CustomSection', sectionId, 'Deleted custom section: ' + existing.title, actor);
  return { deletedId: sectionId };
}

function saveCustomSectionItem_(payload, actor) {
  assertRequired_(payload.sectionId, 'Custom Section');
  assertRequired_(payload.title, 'Entry Title');
  assertValidWebUrl_(payload.url, 'Entry URL');

  var sec = findRowById_(SHEETS.CUSTOM_SECTIONS, payload.sectionId);
  if (!sec) throw createValidationError_('Parent custom section not found.');

  var recordPatch = {
    sectionId: payload.sectionId,
    title: sanitizeStr_(payload.title, 200),
    subtitle: sanitizeStr_(payload.subtitle, 200),
    dateRange: sanitizeStr_(payload.dateRange, 80),
    url: sanitizeStr_(payload.url, 400),
    description: sanitizeStr_(payload.description, 1500),
    bulletsJson: safeJsonStringify_(normalizeBulletArray_(payload.bullets), '[]'),
    status: 'active'
  };

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.CUSTOM_SECTION_ITEMS, payload.id, recordPatch);
    if (!saved) throw createValidationError_('Custom section entry not found.');
    logActivity_('UPDATE', 'CustomSectionItem', saved.id, 'Updated entry in ' + sec.title, actor);
  } else {
    var existingItems = getAllRows_(SHEETS.CUSTOM_SECTION_ITEMS).filter(function (it) {
      return String(it.sectionId) === String(payload.sectionId);
    });
    var maxOrder = existingItems.reduce(function (m, r) { return Math.max(m, toNumber_(r.sortOrder, 0)); }, 0);
    recordPatch.id = generateId_('csit');
    recordPatch.sortOrder = maxOrder + 1;
    saved = insertRow_(SHEETS.CUSTOM_SECTION_ITEMS, recordPatch);
    logActivity_('CREATE', 'CustomSectionItem', saved.id, 'Added entry to ' + sec.title, actor);
  }
  return hydrateCustomSectionItem_(saved);
}

function deleteCustomSectionItem_(itemId, actor) {
  assertRequired_(itemId, 'Item ID');
  var existing = findRowById_(SHEETS.CUSTOM_SECTION_ITEMS, itemId);
  if (!existing) throw createValidationError_('Custom section entry not found.');
  deleteRow_(SHEETS.CUSTOM_SECTION_ITEMS, itemId, true);
  logActivity_('DELETE', 'CustomSectionItem', itemId, 'Deleted custom section entry', actor);
  return { deletedId: itemId };
}

function reorderCustomSections_(orderedIds, actor) {
  if (!Array.isArray(orderedIds)) throw createValidationError_('Invalid order list.');
  var updates = {};
  orderedIds.forEach(function (id, idx) {
    updates[id] = { sortOrder: idx + 1 };
  });
  batchUpdateRows_(SHEETS.CUSTOM_SECTIONS, updates);
  logActivity_('REORDER', 'CustomSection', '', 'Reordered custom sections', actor);
  return getAllCustomSectionsData_();
}

function reorderCustomSectionItems_(sectionId, orderedIds, actor) {
  if (!Array.isArray(orderedIds)) throw createValidationError_('Invalid item order.');
  var updates = {};
  orderedIds.forEach(function (id, idx) {
    updates[id] = { sortOrder: idx + 1, sectionId: sectionId };
  });
  batchUpdateRows_(SHEETS.CUSTOM_SECTION_ITEMS, updates);
  return getAllCustomSectionsData_();
}
