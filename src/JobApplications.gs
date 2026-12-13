/**
 * JobApplications.gs
 * Optional Job Application Tracker linked to Resume Versions.
 */

function hydrateJobApplication_(row) {
  return {
    id: row.id,
    companyName: sanitizeStr_(row.companyName, 150),
    jobTitle: sanitizeStr_(row.jobTitle, 150),
    jobDescription: sanitizeStr_(row.jobDescription, 15000),
    applicationDate: sanitizeStr_(row.applicationDate, 40),
    resumeVersionId: sanitizeStr_(row.resumeVersionId, 80),
    resumeVersionLabel: sanitizeStr_(row.resumeVersionLabel, 180),
    jobUrl: sanitizeStr_(row.jobUrl, 400),
    applicationStatus: sanitizeStr_(row.applicationStatus, 40) || 'Interested',
    notes: sanitizeStr_(row.notes, 2000),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getAllJobApplications_() {
  return getAllRows_(SHEETS.JOB_APPLICATIONS)
    .map(hydrateJobApplication_)
    .sort(function (a, b) {
      return String(b.applicationDate || b.createdAt || '').localeCompare(String(a.applicationDate || a.createdAt || ''));
    });
}

function saveJobApplication_(payload, actor) {
  validateJobApplicationPayload_(payload);

  var versionLabel = sanitizeStr_(payload.resumeVersionLabel, 180);
  if (payload.resumeVersionId && !versionLabel) {
    var ver = findRowById_(SHEETS.RESUME_VERSIONS, payload.resumeVersionId);
    if (ver) {
      versionLabel = ver.resumeName + ' (v' + ver.versionNumber + ')';
    }
  }

  var recordPatch = {
    companyName: sanitizeStr_(payload.companyName, 150),
    jobTitle: sanitizeStr_(payload.jobTitle, 150),
    jobDescription: sanitizeStr_(payload.jobDescription, 15000),
    applicationDate: sanitizeStr_(payload.applicationDate, 40) || nowIso_().substring(0, 10),
    resumeVersionId: sanitizeStr_(payload.resumeVersionId, 80),
    resumeVersionLabel: versionLabel,
    jobUrl: sanitizeStr_(payload.jobUrl, 400),
    applicationStatus: sanitizeStr_(payload.applicationStatus, 40) || 'Interested',
    notes: sanitizeStr_(payload.notes, 2000),
    status: 'active'
  };

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.JOB_APPLICATIONS, payload.id, recordPatch);
    if (!saved) throw createValidationError_('Job application not found.');
    logActivity_('UPDATE', 'JobApplication', saved.id, 'Updated application: ' + recordPatch.jobTitle + ' @ ' + recordPatch.companyName, actor);
  } else {
    recordPatch.id = generateId_('app');
    saved = insertRow_(SHEETS.JOB_APPLICATIONS, recordPatch);
    logActivity_('CREATE', 'JobApplication', saved.id, 'Added application: ' + recordPatch.jobTitle + ' @ ' + recordPatch.companyName, actor);
  }
  return hydrateJobApplication_(saved);
}

function deleteJobApplication_(applicationId, actor) {
  assertRequired_(applicationId, 'Application ID');
  var existing = findRowById_(SHEETS.JOB_APPLICATIONS, applicationId);
  if (!existing) throw createValidationError_('Job application not found.');
  deleteRow_(SHEETS.JOB_APPLICATIONS, applicationId, true);
  logActivity_('DELETE', 'JobApplication', applicationId, 'Deleted application: ' + existing.companyName, actor);
  return { deletedId: applicationId };
}
