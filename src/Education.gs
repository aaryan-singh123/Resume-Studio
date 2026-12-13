/**
 * Education.gs
 * Education Library management with ordering and individual visibility defaults.
 */

function hydrateEducation_(row) {
  return {
    id: row.id,
    degree: sanitizeStr_(row.degree, 180),
    institution: sanitizeStr_(row.institution, 200),
    universityOrBoard: sanitizeStr_(row.universityOrBoard, 200),
    specialization: sanitizeStr_(row.specialization, 150),
    startYear: sanitizeStr_(row.startYear, 20),
    passingYear: sanitizeStr_(row.passingYear, 20),
    scoreType: sanitizeStr_(row.scoreType, 40) || 'CGPA',
    scoreValue: sanitizeStr_(row.scoreValue, 40),
    additionalDetails: sanitizeStr_(row.additionalDetails, 400),
    isVisibleByDefault: toBool_(row.isVisibleByDefault, true),
    sortOrder: toNumber_(row.sortOrder, 0),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getAllEducation_() {
  return getAllRows_(SHEETS.EDUCATION)
    .map(hydrateEducation_)
    .sort(function (a, b) { return a.sortOrder - b.sortOrder; });
}

function saveEducation_(payload, actor) {
  validateEducationPayload_(payload);

  var recordPatch = {
    degree: sanitizeStr_(payload.degree, 180),
    institution: sanitizeStr_(payload.institution, 200),
    universityOrBoard: sanitizeStr_(payload.universityOrBoard, 200),
    specialization: sanitizeStr_(payload.specialization, 150),
    startYear: sanitizeStr_(payload.startYear, 20),
    passingYear: sanitizeStr_(payload.passingYear, 20),
    scoreType: sanitizeStr_(payload.scoreType, 40) || 'CGPA',
    scoreValue: sanitizeStr_(payload.scoreValue, 40),
    additionalDetails: sanitizeStr_(payload.additionalDetails, 400),
    isVisibleByDefault: toBool_(payload.isVisibleByDefault, true),
    status: 'active'
  };

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.EDUCATION, payload.id, recordPatch);
    if (!saved) throw createValidationError_('Education record not found.');
    logActivity_('UPDATE', 'Education', saved.id, 'Updated education: ' + recordPatch.degree, actor);
  } else {
    var existing = getAllRows_(SHEETS.EDUCATION);
    var maxOrder = existing.reduce(function (m, r) { return Math.max(m, toNumber_(r.sortOrder, 0)); }, 0);
    recordPatch.id = generateId_('edu');
    recordPatch.sortOrder = maxOrder + 1;
    saved = insertRow_(SHEETS.EDUCATION, recordPatch);
    logActivity_('CREATE', 'Education', saved.id, 'Added education: ' + recordPatch.degree, actor);
  }
  return hydrateEducation_(saved);
}

function deleteEducation_(educationId, actor) {
  assertRequired_(educationId, 'Education ID');
  var existing = findRowById_(SHEETS.EDUCATION, educationId);
  if (!existing) throw createValidationError_('Education record not found.');
  deleteRow_(SHEETS.EDUCATION, educationId, true);
  logActivity_('DELETE', 'Education', educationId, 'Deleted education: ' + existing.degree, actor);
  return { deletedId: educationId };
}

function reorderEducation_(orderedIds, actor) {
  if (!Array.isArray(orderedIds)) throw createValidationError_('Invalid education order.');
  var updates = {};
  orderedIds.forEach(function (id, idx) {
    updates[id] = { sortOrder: idx + 1 };
  });
  batchUpdateRows_(SHEETS.EDUCATION, updates);
  logActivity_('REORDER', 'Education', '', 'Reordered education records', actor);
  return getAllEducation_();
}
