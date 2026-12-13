/**
 * Certifications.gs
 * Centralized Certifications Library with Drive file storage and verification URLs.
 */

function hydrateCertification_(row) {
  return {
    id: row.id,
    name: sanitizeStr_(row.name, 200),
    issuingOrganization: sanitizeStr_(row.issuingOrganization, 160),
    issueDate: sanitizeStr_(row.issueDate, 40),
    expiryDate: sanitizeStr_(row.expiryDate, 40),
    credentialId: sanitizeStr_(row.credentialId, 120),
    verificationUrl: sanitizeStr_(row.verificationUrl, 400),
    driveFileId: sanitizeStr_(row.driveFileId, 120),
    fileName: sanitizeStr_(row.fileName, 160),
    fileMimeType: sanitizeStr_(row.fileMimeType, 100),
    description: sanitizeStr_(row.description, 1000),
    sortOrder: toNumber_(row.sortOrder, 0),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getAllCertifications_() {
  return getAllRows_(SHEETS.CERTIFICATIONS)
    .map(hydrateCertification_)
    .sort(function (a, b) { return a.sortOrder - b.sortOrder; });
}

function saveCertification_(payload, actor) {
  validateCertificationPayload_(payload);

  var driveFileId = sanitizeStr_(payload.driveFileId, 120);
  var fileName = sanitizeStr_(payload.fileName, 160);
  var fileMimeType = sanitizeStr_(payload.fileMimeType, 100);

  if (payload.removeFile === true && driveFileId) {
    trashDriveFile_(driveFileId);
    driveFileId = '';
    fileName = '';
    fileMimeType = '';
  }

  if (payload.fileUpload && payload.fileUpload.base64Data) {
    if (driveFileId) trashDriveFile_(driveFileId);
    var uploaded = saveBase64FileToDrive_(
      'certificates',
      payload.fileUpload.fileName || 'certificate.pdf',
      payload.fileUpload.mimeType || 'application/pdf',
      payload.fileUpload.base64Data
    );
    driveFileId = uploaded.fileId;
    fileName = uploaded.fileName;
    fileMimeType = uploaded.mimeType;
  }

  var recordPatch = {
    name: sanitizeStr_(payload.name, 200),
    issuingOrganization: sanitizeStr_(payload.issuingOrganization, 160),
    issueDate: sanitizeStr_(payload.issueDate, 40),
    expiryDate: sanitizeStr_(payload.expiryDate, 40),
    credentialId: sanitizeStr_(payload.credentialId, 120),
    verificationUrl: sanitizeStr_(payload.verificationUrl, 400),
    driveFileId: driveFileId,
    fileName: fileName,
    fileMimeType: fileMimeType,
    description: sanitizeStr_(payload.description, 1000),
    status: 'active'
  };

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.CERTIFICATIONS, payload.id, recordPatch);
    if (!saved) throw createValidationError_('Certification record not found.');
    logActivity_('UPDATE', 'Certification', saved.id, 'Updated certification: ' + recordPatch.name, actor);
  } else {
    var existing = getAllRows_(SHEETS.CERTIFICATIONS);
    var maxOrder = existing.reduce(function (m, r) { return Math.max(m, toNumber_(r.sortOrder, 0)); }, 0);
    recordPatch.id = generateId_('cert');
    recordPatch.sortOrder = maxOrder + 1;
    saved = insertRow_(SHEETS.CERTIFICATIONS, recordPatch);
    logActivity_('CREATE', 'Certification', saved.id, 'Added certification: ' + recordPatch.name, actor);
  }
  return hydrateCertification_(saved);
}

function deleteCertification_(certId, actor) {
  assertRequired_(certId, 'Certification ID');
  var existing = findRowById_(SHEETS.CERTIFICATIONS, certId);
  if (!existing) throw createValidationError_('Certification record not found.');
  if (existing.driveFileId) {
    trashDriveFile_(existing.driveFileId);
  }
  deleteRow_(SHEETS.CERTIFICATIONS, certId, true);
  logActivity_('DELETE', 'Certification', certId, 'Deleted certification: ' + existing.name, actor);
  return { deletedId: certId };
}

function reorderCertifications_(orderedIds, actor) {
  if (!Array.isArray(orderedIds)) throw createValidationError_('Invalid certification order.');
  var updates = {};
  orderedIds.forEach(function (id, idx) {
    updates[id] = { sortOrder: idx + 1 };
  });
  batchUpdateRows_(SHEETS.CERTIFICATIONS, updates);
  logActivity_('REORDER', 'Certification', '', 'Reordered certifications', actor);
  return getAllCertifications_();
}
