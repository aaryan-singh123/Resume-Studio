/**
 * Experience.gs
 * Internship and Work Experience management.
 */

function hydrateExperience_(row) {
  return {
    id: row.id,
    companyName: sanitizeStr_(row.companyName, 180),
    jobTitle: sanitizeStr_(row.jobTitle, 180),
    employmentType: sanitizeStr_(row.employmentType, 60) || 'Internship',
    location: sanitizeStr_(row.location, 120),
    startDate: sanitizeStr_(row.startDate, 40),
    endDate: sanitizeStr_(row.endDate, 40),
    isCurrent: toBool_(row.isCurrent, false),
    responsibilities: safeJsonParse_(row.responsibilitiesJson, []),
    achievements: safeJsonParse_(row.achievementsJson, []),
    technologies: safeJsonParse_(row.technologiesJson, []),
    companyWebsite: sanitizeStr_(row.companyWebsite, 400),
    sortOrder: toNumber_(row.sortOrder, 0),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getAllExperiences_() {
  return getAllRows_(SHEETS.EXPERIENCES)
    .map(hydrateExperience_)
    .sort(function (a, b) { return a.sortOrder - b.sortOrder; });
}

function saveExperience_(payload, actor) {
  validateExperiencePayload_(payload);
  var isCurrent = toBool_(payload.isCurrent, false);

  var recordPatch = {
    companyName: sanitizeStr_(payload.companyName, 180),
    jobTitle: sanitizeStr_(payload.jobTitle, 180),
    employmentType: sanitizeStr_(payload.employmentType, 60) || 'Internship',
    location: sanitizeStr_(payload.location, 120),
    startDate: sanitizeStr_(payload.startDate, 40),
    endDate: isCurrent ? '' : sanitizeStr_(payload.endDate, 40),
    isCurrent: isCurrent,
    responsibilitiesJson: safeJsonStringify_(normalizeBulletArray_(payload.responsibilities), '[]'),
    achievementsJson: safeJsonStringify_(normalizeBulletArray_(payload.achievements), '[]'),
    technologiesJson: safeJsonStringify_(normalizeStringArray_(payload.technologies), '[]'),
    companyWebsite: sanitizeStr_(payload.companyWebsite, 400),
    status: 'active'
  };

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.EXPERIENCES, payload.id, recordPatch);
    if (!saved) throw createValidationError_('Experience record not found.');
    logActivity_('UPDATE', 'Experience', saved.id, 'Updated experience: ' + recordPatch.jobTitle + ' at ' + recordPatch.companyName, actor);
  } else {
    var existing = getAllRows_(SHEETS.EXPERIENCES);
    var maxOrder = existing.reduce(function (m, r) { return Math.max(m, toNumber_(r.sortOrder, 0)); }, 0);
    recordPatch.id = generateId_('exp');
    recordPatch.sortOrder = maxOrder + 1;
    saved = insertRow_(SHEETS.EXPERIENCES, recordPatch);
    logActivity_('CREATE', 'Experience', saved.id, 'Added experience: ' + recordPatch.jobTitle + ' at ' + recordPatch.companyName, actor);
  }
  return hydrateExperience_(saved);
}

function deleteExperience_(experienceId, actor) {
  assertRequired_(experienceId, 'Experience ID');
  var existing = findRowById_(SHEETS.EXPERIENCES, experienceId);
  if (!existing) throw createValidationError_('Experience record not found.');
  deleteRow_(SHEETS.EXPERIENCES, experienceId, true);
  logActivity_('DELETE', 'Experience', experienceId, 'Deleted experience: ' + existing.jobTitle, actor);
  return { deletedId: experienceId };
}

function reorderExperiences_(orderedIds, actor) {
  if (!Array.isArray(orderedIds)) throw createValidationError_('Invalid experience order.');
  var updates = {};
  orderedIds.forEach(function (id, idx) {
    updates[id] = { sortOrder: idx + 1 };
  });
  batchUpdateRows_(SHEETS.EXPERIENCES, updates);
  logActivity_('REORDER', 'Experience', '', 'Reordered experiences', actor);
  return getAllExperiences_();
}
