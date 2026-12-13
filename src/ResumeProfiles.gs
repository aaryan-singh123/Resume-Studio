/**
 * ResumeProfiles.gs
 * Independent Resume Profiles (e.g., Web Developer, Data Analyst, custom roles).
 */

function hydrateResumeProfile_(row) {
  return {
    id: row.id,
    name: sanitizeStr_(row.name, 120),
    targetRole: sanitizeStr_(row.targetRole, 120),
    description: sanitizeStr_(row.description, 500),
    isDefault: toBool_(row.isDefault, false),
    templateConfig: Object.assign({}, DEFAULT_TEMPLATE_CONFIG, safeJsonParse_(row.templateConfigJson, {})),
    sectionOrder: safeJsonParse_(row.sectionOrderJson, DEFAULT_SECTION_ORDER.slice()),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getAllResumeProfiles_() {
  return getAllRows_(SHEETS.RESUME_PROFILES)
    .map(hydrateResumeProfile_)
    .sort(function (a, b) {
      if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
      return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
    });
}

function saveResumeProfile_(payload, actor) {
  assertRequired_(payload.name, 'Profile Name');
  var name = sanitizeStr_(payload.name, 120);
  var norm = normalizeTextKey_(name);
  var existing = getAllRows_(SHEETS.RESUME_PROFILES);

  for (var i = 0; i < existing.length; i++) {
    if (normalizeTextKey_(existing[i].name) === norm && existing[i].id !== payload.id) {
      throw createValidationError_('A resume profile named "' + existing[i].name + '" already exists.');
    }
  }

  var isDefault = toBool_(payload.isDefault, false);
  if (isDefault) {
    var clearUpdates = {};
    existing.forEach(function (r) {
      if (r.id !== payload.id && toBool_(r.isDefault, false)) {
        clearUpdates[r.id] = { isDefault: false };
      }
    });
    if (Object.keys(clearUpdates).length > 0) {
      batchUpdateRows_(SHEETS.RESUME_PROFILES, clearUpdates);
    }
  }

  var templateConfig = Object.assign({}, DEFAULT_TEMPLATE_CONFIG, payload.templateConfig || {});
  var sectionOrder = Array.isArray(payload.sectionOrder) && payload.sectionOrder.length > 0
    ? payload.sectionOrder
    : DEFAULT_SECTION_ORDER.slice();

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.RESUME_PROFILES, payload.id, {
      name: name,
      targetRole: sanitizeStr_(payload.targetRole, 120) || name,
      description: sanitizeStr_(payload.description, 500),
      isDefault: isDefault,
      templateConfigJson: safeJsonStringify_(templateConfig),
      sectionOrderJson: safeJsonStringify_(sectionOrder)
    });
    if (!saved) throw createValidationError_('Resume profile not found.');
    logActivity_('UPDATE', 'ResumeProfile', saved.id, 'Updated resume profile: ' + name, actor);
  } else {
    saved = insertRow_(SHEETS.RESUME_PROFILES, {
      id: generateId_('prof'),
      name: name,
      targetRole: sanitizeStr_(payload.targetRole, 120) || name,
      description: sanitizeStr_(payload.description, 500),
      isDefault: existing.length === 0 ? true : isDefault,
      templateConfigJson: safeJsonStringify_(templateConfig),
      sectionOrderJson: safeJsonStringify_(sectionOrder),
      status: 'active'
    });
    logActivity_('CREATE', 'ResumeProfile', saved.id, 'Created resume profile: ' + name, actor);
  }
  return hydrateResumeProfile_(saved);
}

function setDefaultResumeProfile_(profileId, actor) {
  assertRequired_(profileId, 'Profile ID');
  var target = findRowById_(SHEETS.RESUME_PROFILES, profileId);
  if (!target) throw createValidationError_('Resume profile not found.');

  var all = getAllRows_(SHEETS.RESUME_PROFILES);
  var updates = {};
  all.forEach(function (r) {
    updates[r.id] = { isDefault: String(r.id) === String(profileId) };
  });
  batchUpdateRows_(SHEETS.RESUME_PROFILES, updates);
  logActivity_('UPDATE', 'ResumeProfile', profileId, 'Set default profile: ' + target.name, actor);
  return getAllResumeProfiles_();
}

function duplicateResumeProfile_(profileId, newName, actor) {
  assertRequired_(profileId, 'Profile ID');
  var srcRow = findRowById_(SHEETS.RESUME_PROFILES, profileId);
  if (!srcRow) throw createValidationError_('Source profile not found.');
  var src = hydrateResumeProfile_(srcRow);

  var cloneName = sanitizeStr_(newName, 120) || (src.name + ' (Copy)');
  var created = saveResumeProfile_({
    name: cloneName,
    targetRole: src.targetRole,
    description: src.description,
    isDefault: false,
    templateConfig: src.templateConfig,
    sectionOrder: src.sectionOrder
  }, actor);

  // Clone ResumeProfileItems
  var profileItems = getAllRows_(SHEETS.RESUME_PROFILE_ITEMS).filter(function (it) {
    return String(it.profileId) === String(profileId);
  });
  profileItems.forEach(function (it) {
    insertRow_(SHEETS.RESUME_PROFILE_ITEMS, {
      id: generateId_('rpi'),
      profileId: created.id,
      sourceType: it.sourceType,
      masterId: it.masterId,
      included: toBool_(it.included, true),
      sortOrder: toNumber_(it.sortOrder, 0),
      overrideJson: it.overrideJson || '{}',
      status: 'active'
    });
  });

  // Clone latest ResumeDraft independently so edits stay completely isolated
  var drafts = getAllRows_(SHEETS.RESUME_DRAFTS).filter(function (d) {
    return String(d.profileId) === String(profileId);
  });
  if (drafts.length > 0) {
    var srcDraft = drafts[0];
    insertRow_(SHEETS.RESUME_DRAFTS, {
      id: generateId_('drf'),
      profileId: created.id,
      draftName: cloneName + ' Draft',
      jobTitle: srcDraft.jobTitle || created.targetRole,
      companyName: '',
      jobDescription: '',
      personalOverrideJson: srcDraft.personalOverrideJson || '{}',
      sectionOrderJson: srcDraft.sectionOrderJson || safeJsonStringify_(created.sectionOrder),
      sectionConfigJson: srcDraft.sectionConfigJson || '{}',
      itemsSnapshotJson: srcDraft.itemsSnapshotJson || '[]',
      lastSavedAt: nowIso_(),
      status: 'active'
    });
  }

  logActivity_('DUPLICATE', 'ResumeProfile', created.id, 'Duplicated profile "' + src.name + '" to "' + cloneName + '"', actor);
  return created;
}

function deleteResumeProfile_(profileId, actor) {
  assertRequired_(profileId, 'Profile ID');
  var existing = findRowById_(SHEETS.RESUME_PROFILES, profileId);
  if (!existing) throw createValidationError_('Resume profile not found.');

  var allProfiles = getAllRows_(SHEETS.RESUME_PROFILES);
  if (allProfiles.length <= 1) {
    throw createValidationError_('At least one resume profile must remain active.');
  }

  deleteRowsWhere_(SHEETS.RESUME_PROFILE_ITEMS, function (it) {
    return String(it.profileId) === String(profileId);
  });
  deleteRowsWhere_(SHEETS.RESUME_DRAFTS, function (d) {
    return String(d.profileId) === String(profileId);
  });
  deleteRow_(SHEETS.RESUME_PROFILES, profileId, true);

  // If deleted was default, promote first remaining profile
  if (toBool_(existing.isDefault, false)) {
    var remaining = getAllRows_(SHEETS.RESUME_PROFILES);
    if (remaining.length > 0) {
      updateRow_(SHEETS.RESUME_PROFILES, remaining[0].id, { isDefault: true });
    }
  }

  logActivity_('DELETE', 'ResumeProfile', profileId, 'Deleted profile: ' + existing.name, actor);
  return { deletedId: profileId };
}
