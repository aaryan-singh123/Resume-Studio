/**
 * Validation.gs
 * Input validation rules for all entities, URLs, dates, auth, and backup payloads.
 */

function isValidEmail_(email) {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());
}

function isValidWebUrl_(url) {
  if (!url) return true; // optional unless required separately
  var s = String(url).trim();
  if (!s) return true;
  if (/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(s)) return true;
  // Allow domain-like strings like www.linkedin.com/in/... or github.com/...
  if (/^(www\.)?[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(\/[^\s]*)?$/.test(s)) return true;
  return false;
}

function assertRequired_(val, fieldLabel) {
  if (val === null || val === undefined || String(val).trim() === '') {
    throw createValidationError_(fieldLabel + ' is required.');
  }
}

function assertValidWebUrl_(val, fieldLabel) {
  if (val && !isValidWebUrl_(val)) {
    throw createValidationError_(fieldLabel + ' must be a valid URL (e.g., https://example.com).');
  }
}

function validateDatePair_(startVal, endVal, isOngoing, label) {
  if (!startVal || !endVal || isOngoing) return;
  var s = String(startVal).trim();
  var e = String(endVal).trim();
  // Compare ISO YYYY-MM or YYYY-MM-DD or YYYY numerically when formatted cleanly
  if (/^\d{4}(-\d{2})?(-\d{2})?$/.test(s) && /^\d{4}(-\d{2})?(-\d{2})?$/.test(e)) {
    if (s > e) {
      throw createValidationError_((label || 'End date') + ' cannot be earlier than start date.');
    }
  }
}

function validateAuthPassword_(password) {
  assertRequired_(password, 'Password');
  if (String(password).length < 6) {
    throw createValidationError_('Password must be at least 6 characters long.');
  }
}

function validatePersonalInfoPayload_(payload) {
  if (!payload || typeof payload !== 'object') {
    throw createValidationError_('Invalid personal information payload.');
  }
  assertRequired_(payload.fullName, 'Full Name');
  assertRequired_(payload.email, 'Professional Email');
  if (!isValidEmail_(payload.email)) {
    throw createValidationError_('Please enter a valid professional email address.');
  }
  assertValidWebUrl_(payload.portfolioUrl, 'Portfolio URL');
  assertValidWebUrl_(payload.linkedinUrl, 'LinkedIn URL');
  assertValidWebUrl_(payload.githubUrl, 'GitHub URL');
  assertValidWebUrl_(payload.websiteUrl, 'Personal Website URL');

  if (Array.isArray(payload.otherLinks)) {
    payload.otherLinks.forEach(function (lnk, idx) {
      if (lnk && (lnk.label || lnk.url)) {
        assertRequired_(lnk.label, 'Other Link #' + (idx + 1) + ' Label');
        assertRequired_(lnk.url, 'Other Link #' + (idx + 1) + ' URL');
        assertValidWebUrl_(lnk.url, 'Other Link #' + (idx + 1) + ' URL');
      }
    });
  }
}

function validateProjectPayload_(payload) {
  assertRequired_(payload.title, 'Project Title');
  assertValidWebUrl_(payload.githubUrl, 'GitHub URL');
  assertValidWebUrl_(payload.liveDemoUrl, 'Live Demo URL');
  validateDatePair_(payload.startDate, payload.endDate, toBool_(payload.isOngoing, false), 'Project ending date');
}

function validateEducationPayload_(payload) {
  assertRequired_(payload.degree, 'Degree / Qualification');
  assertRequired_(payload.institution, 'Institution Name');
  if (payload.startYear && payload.passingYear) {
    var sy = parseInt(payload.startYear, 10);
    var py = parseInt(payload.passingYear, 10);
    if (!isNaN(sy) && !isNaN(py) && py < sy) {
      throw createValidationError_('Passing year cannot be earlier than start year.');
    }
  }
}

function validateExperiencePayload_(payload) {
  assertRequired_(payload.companyName, 'Company Name');
  assertRequired_(payload.jobTitle, 'Job Title');
  assertValidWebUrl_(payload.companyWebsite, 'Company Website');
  validateDatePair_(payload.startDate, payload.endDate, toBool_(payload.isCurrent, false), 'Experience end date');
}

function validateCertificationPayload_(payload) {
  assertRequired_(payload.name, 'Certificate Name');
  assertValidWebUrl_(payload.verificationUrl, 'Verification URL');
  validateDatePair_(payload.issueDate, payload.expiryDate, false, 'Certificate expiry date');
}

function validateAchievementPayload_(payload) {
  assertRequired_(payload.title, 'Title');
  assertRequired_(payload.category, 'Category');
  assertValidWebUrl_(payload.url, 'Reference URL');
}

function validateJobApplicationPayload_(payload) {
  assertRequired_(payload.companyName, 'Company Name');
  assertRequired_(payload.jobTitle, 'Job Title');
  assertValidWebUrl_(payload.jobUrl, 'Job URL');
  var allowedStatuses = ['Interested', 'Applied', 'Interview Scheduled', 'Rejected', 'Selected', 'On Hold'];
  if (payload.applicationStatus && allowedStatuses.indexOf(payload.applicationStatus) === -1) {
    throw createValidationError_('Invalid application status.');
  }
}

function validateBackupPayload_(backupObj) {
  if (!backupObj || typeof backupObj !== 'object') {
    throw createValidationError_('Backup file must contain a valid JSON object.');
  }
  if (!backupObj.schemaVersion || !backupObj.tables || typeof backupObj.tables !== 'object') {
    throw createValidationError_('Invalid Resume Studio backup format: missing schemaVersion or tables.');
  }
  var requiredTables = [
    SHEETS.PERSONAL_INFO,
    SHEETS.SKILL_CATEGORIES,
    SHEETS.SKILLS,
    SHEETS.PROJECTS,
    SHEETS.EDUCATION,
    SHEETS.EXPERIENCES,
    SHEETS.CERTIFICATIONS,
    SHEETS.RESUME_PROFILES
  ];
  for (var i = 0; i < requiredTables.length; i++) {
    var t = requiredTables[i];
    if (backupObj.tables[t] !== undefined && !Array.isArray(backupObj.tables[t])) {
      throw createValidationError_('Backup table "' + t + '" must be an array.');
    }
  }
}
