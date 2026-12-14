/**
 * Resume Studio — Single-File Google Apps Script Backend + Web App
 * Generated automatically from src/*.gs and src/*.html.
 */

// ============================================================================
// FILE: Config.gs
// ============================================================================

/**
 * Config.gs
 * Centralized configuration, sheet schemas (20 tabs), and server-side property accessors.
 * Never expose Spreadsheet IDs, Drive Folder IDs, API keys, or auth secrets to the client.
 */

var APP_CONSTANTS = {
  APP_NAME: 'Resume Studio',
  TAGLINE: 'One Profile. Multiple Possibilities. One Perfect Resume.',
  VERSION: '1.0.0',
  SCHEMA_VERSION: 1,
  DEFAULT_SESSION_TIMEOUT_MINUTES: 120,
  DEFAULT_BACKUP_REMINDER_DAYS: 14,
  MAX_FAILED_LOGIN_ATTEMPTS: 5,
  LOCKOUT_MINUTES: 15,
  HASH_ITERATIONS: 250,
  MAX_UPLOAD_BYTES: 10 * 1024 * 1024, // 10 MB
  ROOT_DRIVE_FOLDER_NAME: 'Resume Studio',
  DRIVE_SUBFOLDERS: {
    GENERATED_RESUMES: 'Generated Resumes',
    CERTIFICATES: 'Certificates',
    PROJECT_IMAGES: 'Project Images',
    BACKUPS: 'Backups'
  }
};

var PROP_KEYS = {
  SPREADSHEET_ID: 'RS_SPREADSHEET_ID',
  DRIVE_ROOT_FOLDER_ID: 'RS_DRIVE_ROOT_FOLDER_ID',
  DRIVE_RESUMES_FOLDER_ID: 'RS_DRIVE_RESUMES_FOLDER_ID',
  DRIVE_CERTS_FOLDER_ID: 'RS_DRIVE_CERTS_FOLDER_ID',
  DRIVE_IMAGES_FOLDER_ID: 'RS_DRIVE_IMAGES_FOLDER_ID',
  DRIVE_BACKUPS_FOLDER_ID: 'RS_DRIVE_BACKUPS_FOLDER_ID',
  SESSIONS_JSON: 'RS_ACTIVE_SESSIONS_JSON',
  GEMINI_API_KEY: 'RS_GEMINI_API_KEY',
  DB_INITIALIZED: 'RS_DB_INITIALIZED'
};

var SHEETS = {
  APP_CONFIG: 'AppConfig',
  USERS: 'Users',
  PERSONAL_INFO: 'PersonalInfo',
  SKILL_CATEGORIES: 'SkillCategories',
  SKILLS: 'Skills',
  PROJECTS: 'Projects',
  EDUCATION: 'Education',
  EXPERIENCES: 'Experiences',
  CERTIFICATIONS: 'Certifications',
  ACHIEVEMENTS: 'Achievements',
  CUSTOM_SECTIONS: 'CustomSections',
  CUSTOM_SECTION_ITEMS: 'CustomSectionItems',
  RESUME_PROFILES: 'ResumeProfiles',
  RESUME_PROFILE_ITEMS: 'ResumeProfileItems',
  RESUME_DRAFTS: 'ResumeDrafts',
  RESUME_VERSIONS: 'ResumeVersions',
  GENERATED_RESUMES: 'GeneratedResumes',
  JOB_APPLICATIONS: 'JobApplications',
  ACTIVITY_LOGS: 'ActivityLogs',
  BACKUP_LOGS: 'BackupLogs'
};

/**
 * Exact 20-tab schema definition matching Section 27 requirements.
 * Every entity uses immutable UUID string `id`, `createdAt`, `updatedAt`.
 */
var SHEET_SCHEMAS = {};

SHEET_SCHEMAS[SHEETS.APP_CONFIG] = [
  'id', 'key', 'value', 'category', 'description', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.USERS] = [
  'id', 'username', 'email', 'fullName', 'setPassword', 'passwordHash', 'passwordSalt',
  'recoveryCodeHash', 'recoveryCodeSalt', 'role', 'failedAttempts',
  'lockedUntil', 'lastLoginAt', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.PERSONAL_INFO] = [
  'id', 'fullName', 'headline', 'email', 'phone', 'location',
  'portfolioUrl', 'linkedinUrl', 'githubUrl', 'websiteUrl',
  'otherLinksJson', 'summary', 'hiddenOptionalFieldsJson',
  'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.SKILL_CATEGORIES] = [
  'id', 'name', 'description', 'sortOrder', 'isFrequent',
  'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.SKILLS] = [
  'id', 'categoryId', 'name', 'proficiency', 'isFrequent',
  'usageCount', 'lastUsedAt', 'sortOrder', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.PROJECTS] = [
  'id', 'title', 'description', 'bulletsJson', 'technologiesJson',
  'githubUrl', 'liveDemoUrl', 'startDate', 'endDate', 'isOngoing',
  'category', 'role', 'teamSize', 'projectStatus', 'keyAchievementsJson',
  'imageFileId', 'imageFileName', 'isFeatured', 'usageCount', 'lastUsedAt',
  'sortOrder', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.EDUCATION] = [
  'id', 'degree', 'institution', 'universityOrBoard', 'specialization',
  'startYear', 'passingYear', 'scoreType', 'scoreValue', 'additionalDetails',
  'isVisibleByDefault', 'sortOrder', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.EXPERIENCES] = [
  'id', 'companyName', 'jobTitle', 'employmentType', 'location',
  'startDate', 'endDate', 'isCurrent', 'responsibilitiesJson',
  'achievementsJson', 'technologiesJson', 'companyWebsite',
  'sortOrder', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.CERTIFICATIONS] = [
  'id', 'name', 'issuingOrganization', 'issueDate', 'expiryDate',
  'credentialId', 'verificationUrl', 'driveFileId', 'fileName', 'fileMimeType',
  'description', 'sortOrder', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.ACHIEVEMENTS] = [
  'id', 'category', 'title', 'organization', 'date', 'url',
  'description', 'bulletsJson', 'sortOrder', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.CUSTOM_SECTIONS] = [
  'id', 'title', 'sectionType', 'description', 'isEnabled',
  'sortOrder', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.CUSTOM_SECTION_ITEMS] = [
  'id', 'sectionId', 'title', 'subtitle', 'dateRange', 'url',
  'description', 'bulletsJson', 'sortOrder', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.RESUME_PROFILES] = [
  'id', 'name', 'targetRole', 'description', 'isDefault',
  'templateConfigJson', 'sectionOrderJson', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.RESUME_PROFILE_ITEMS] = [
  'id', 'profileId', 'sourceType', 'masterId', 'included',
  'sortOrder', 'overrideJson', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.RESUME_DRAFTS] = [
  'id', 'profileId', 'draftName', 'jobTitle', 'companyName',
  'jobDescription', 'personalOverrideJson', 'sectionOrderJson',
  'sectionConfigJson', 'itemsSnapshotJson', 'lastSavedAt',
  'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.RESUME_VERSIONS] = [
  'id', 'profileId', 'draftId', 'resumeName', 'profileName',
  'jobTitle', 'companyName', 'jobDescription', 'versionNumber',
  'exportType', 'selectedSkillsJson', 'selectedProjectsJson',
  'selectedEducationJson', 'selectedExperienceJson',
  'fullSnapshotJson', 'pdfFileId', 'pdfFileName', 'generatedDate',
  'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.GENERATED_RESUMES] = [
  'id', 'versionId', 'profileId', 'resumeName', 'profileName',
  'jobTitle', 'companyName', 'exportType', 'versionNumber',
  'pdfFileId', 'pdfFileName', 'fileSizeBytes', 'pageCount',
  'generatedDate', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.JOB_APPLICATIONS] = [
  'id', 'companyName', 'jobTitle', 'jobDescription', 'applicationDate',
  'resumeVersionId', 'resumeVersionLabel', 'jobUrl', 'applicationStatus',
  'notes', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.ACTIVITY_LOGS] = [
  'id', 'action', 'entityType', 'entityId', 'summary',
  'actor', 'createdAt', 'updatedAt', 'status'
];

SHEET_SCHEMAS[SHEETS.BACKUP_LOGS] = [
  'id', 'backupType', 'fileName', 'driveFileId', 'recordCountsJson',
  'fileSizeBytes', 'notes', 'createdAt', 'updatedAt', 'status'
];

var JSON_COLUMNS_BY_SHEET = {
  PersonalInfo: ['otherLinksJson', 'hiddenOptionalFieldsJson'],
  Projects: ['bulletsJson', 'technologiesJson', 'keyAchievementsJson'],
  Experiences: ['responsibilitiesJson', 'achievementsJson', 'technologiesJson'],
  Achievements: ['bulletsJson'],
  CustomSectionItems: ['bulletsJson'],
  ResumeProfiles: ['templateConfigJson', 'sectionOrderJson'],
  ResumeProfileItems: ['overrideJson'],
  ResumeDrafts: ['personalOverrideJson', 'sectionOrderJson', 'sectionConfigJson', 'itemsSnapshotJson'],
  ResumeVersions: [
    'selectedSkillsJson', 'selectedProjectsJson', 'selectedEducationJson',
    'selectedExperienceJson', 'fullSnapshotJson'
  ],
  BackupLogs: ['recordCountsJson']
};

var DEFAULT_SECTION_ORDER = [
  'skills',
  'experience',
  'projects',
  'education',
  'achievements',
  'certifications'
];

var DEFAULT_TEMPLATE_CONFIG = {
  templateId: 'aks_reference_v1',
  templateStyle: 'classic', // 'classic' (AKS_IT / AKS_DA) | 'executive' (AKS_DE)
  skillsLayout: 'inline',   // 'inline' (TECHNICAL SKILLS) | 'columns' (CORE SKILLS)
  contactStyle: 'pipes',    // 'pipes' | 'bullets'
  paperSize: 'letter',
  pdfEngine: 'vector',
  includePhoneTelLink: true,
  showProjectDates: false,
  showCertificateVerifyLink: true,
  fontPreference: 'reference_classic'
};

function getScriptProp_(key, fallback) {
  var val = PropertiesService.getScriptProperties().getProperty(key);
  return (val === null || val === undefined || val === '') ? (fallback !== undefined ? fallback : '') : val;
}

function setScriptProp_(key, value) {
  if (value === null || value === undefined) {
    PropertiesService.getScriptProperties().deleteProperty(key);
  } else {
    PropertiesService.getScriptProperties().setProperty(key, String(value));
  }
}

function getAllSheetNames_() {
  return Object.keys(SHEET_SCHEMAS);
}


// ============================================================================
// FILE: Utils.gs
// ============================================================================

/**
 * Utils.gs
 * Common server-side utilities: UUIDs, hashing, JSON parsing, sanitization, and API envelopes.
 */

function generateId_(prefix) {
  var uuid = Utilities.getUuid().replace(/-/g, '').substring(0, 12);
  return (prefix ? prefix + '_' : 'id_') + uuid;
}

function nowIso_() {
  return new Date().toISOString();
}

function safeJsonParse_(value, fallback) {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }
  if (typeof value === 'object') {
    return value;
  }
  try {
    return JSON.parse(String(value));
  } catch (err) {
    return fallback;
  }
}

function safeJsonStringify_(value, fallbackStr) {
  try {
    if (value === undefined) return fallbackStr || '';
    return JSON.stringify(value);
  } catch (err) {
    return fallbackStr || '';
  }
}

function deepClone_(obj) {
  return safeJsonParse_(safeJsonStringify_(obj, '{}'), {});
}

function bytesToHex_(bytes) {
  return bytes.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function sha256Hex_(text) {
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(text),
    Utilities.Charset.UTF_8
  );
  return bytesToHex_(digest);
}

function generateSaltHex_() {
  return sha256Hex_(Utilities.getUuid() + '|' + Date.now() + '|' + Math.random()).substring(0, 32);
}

function hashSecret_(secret, salt, iterations) {
  var rounds = iterations || APP_CONSTANTS.HASH_ITERATIONS;
  var current = sha256Hex_(String(salt) + ':' + String(secret));
  for (var i = 1; i < rounds; i++) {
    current = sha256Hex_(current + ':' + String(salt) + ':' + i);
  }
  return current;
}

function constantTimeEquals_(a, b) {
  var strA = String(a || '');
  var strB = String(b || '');
  var len = Math.max(strA.length, strB.length);
  var diff = strA.length ^ strB.length;
  for (var i = 0; i < len; i++) {
    var ca = i < strA.length ? strA.charCodeAt(i) : 0;
    var cb = i < strB.length ? strB.charCodeAt(i) : 0;
    diff |= (ca ^ cb);
  }
  return diff === 0;
}

function sanitizeStr_(val, maxLen) {
  if (val === null || val === undefined) return '';
  var s = String(val).trim();
  if (maxLen && s.length > maxLen) {
    return s.substring(0, maxLen);
  }
  return s;
}

function normalizeTextKey_(val) {
  return sanitizeStr_(val, 500).toLowerCase().replace(/\s+/g, ' ');
}

function toBool_(val, defaultVal) {
  if (val === true || val === 'true' || val === 'TRUE' || val === 1 || val === '1') return true;
  if (val === false || val === 'false' || val === 'FALSE' || val === 0 || val === '0') return false;
  return defaultVal !== undefined ? defaultVal : false;
}

function toNumber_(val, defaultVal) {
  if (val === '' || val === null || val === undefined) return defaultVal !== undefined ? defaultVal : 0;
  var n = Number(val);
  return isNaN(n) ? (defaultVal !== undefined ? defaultVal : 0) : n;
}

function sanitizeFilenamePart_(val, fallback) {
  var s = sanitizeStr_(val || fallback || 'Resume', 80);
  s = s.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return s || (fallback || 'Resume');
}

function stripProtocolForDisplay_(url) {
  var s = sanitizeStr_(url, 500);
  if (!s) return '';
  return s.replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

function ensureHttpScheme_(url) {
  var s = sanitizeStr_(url, 500);
  if (!s) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(s)) return s;
  return 'https://' + s;
}

function normalizeStringArray_(val) {
  if (Array.isArray(val)) {
    return val.map(function (item) {
      return sanitizeStr_(item, 1500);
    }).filter(function (item) {
      return item.length > 0;
    });
  }
  if (typeof val === 'string') {
    var trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.charAt(0) === '[') {
      var parsed = safeJsonParse_(trimmed, null);
      if (Array.isArray(parsed)) return normalizeStringArray_(parsed);
    }
    return trimmed.split(/\r?\n|,/).map(function (item) {
      return sanitizeStr_(item, 1500);
    }).filter(function (item) {
      return item.length > 0;
    });
  }
  return [];
}

function normalizeBulletArray_(val) {
  if (Array.isArray(val)) {
    return val.map(function (item) {
      return sanitizeStr_(item, 2000).replace(/^[•\-\*]\s*/, '');
    }).filter(function (item) {
      return item.length > 0;
    });
  }
  if (typeof val === 'string') {
    var trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.charAt(0) === '[') {
      var parsed = safeJsonParse_(trimmed, null);
      if (Array.isArray(parsed)) return normalizeBulletArray_(parsed);
    }
    return trimmed.split(/\r?\n/).map(function (item) {
      return sanitizeStr_(item, 2000).replace(/^[•\-\*]\s*/, '');
    }).filter(function (item) {
      return item.length > 0;
    });
  }
  return [];
}

function apiSuccess_(message, data, meta) {
  return {
    success: true,
    message: message || 'Operation completed successfully',
    data: data !== undefined ? data : null,
    meta: meta || null
  };
}

function apiError_(message, code, details) {
  return {
    success: false,
    message: message || 'An error occurred',
    code: code || 'ERROR',
    details: details || null,
    data: null
  };
}

function runSafely_(fn) {
  try {
    return fn();
  } catch (err) {
    var msg = (err && err.message) ? err.message : String(err);
    var code = (err && err.code) ? err.code : (msg.indexOf('UNAUTHORIZED') === 0 ? 'UNAUTHORIZED' : 'SERVER_ERROR');
    return apiError_(msg.replace(/^UNAUTHORIZED:\s*/, ''), code);
  }
}

function createAuthError_(msg) {
  var err = new Error('UNAUTHORIZED: ' + (msg || 'Session invalid or expired. Please log in again.'));
  err.code = 'UNAUTHORIZED';
  return err;
}

function createValidationError_(msg) {
  var err = new Error(msg || 'Validation failed');
  err.code = 'VALIDATION_ERROR';
  return err;
}


// ============================================================================
// FILE: Validation.gs
// ============================================================================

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


// ============================================================================
// FILE: Database.gs
// ============================================================================

/**
 * Database.gs
 * Google Sheets centralized database layer.
 * Uses batch reads/writes, UUID record identifiers, LockService concurrency protection,
 * and automatic 20-tab non-destructive initialization.
 */

var _EXEC_TABLE_CACHE_ = {};

function clearExecutionCache_(sheetName) {
  if (sheetName) {
    delete _EXEC_TABLE_CACHE_[sheetName];
  } else {
    _EXEC_TABLE_CACHE_ = {};
  }
}

function getSpreadsheet_() {
  var ssId = getScriptProp_(PROP_KEYS.SPREADSHEET_ID, '');
  if (ssId) {
    try {
      return SpreadsheetApp.openById(ssId);
    } catch (err) {
      throw new Error('Configured database spreadsheet could not be opened. Please check Script Properties.');
    }
  }

  var activeSs = SpreadsheetApp.getActiveSpreadsheet();
  if (activeSs) {
    setScriptProp_(PROP_KEYS.SPREADSHEET_ID, activeSs.getId());
    return activeSs;
  }

  var created = SpreadsheetApp.create('Resume Studio Database');
  setScriptProp_(PROP_KEYS.SPREADSHEET_ID, created.getId());
  return created;
}

var _DB_LOCK_DEPTH_ = 0;

function withDbLock_(fn) {
  if (_DB_LOCK_DEPTH_ > 0) {
    return fn();
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  _DB_LOCK_DEPTH_++;
  try {
    return fn();
  } finally {
    _DB_LOCK_DEPTH_--;
    try {
      lock.releaseLock();
    } catch (ignore) {}
  }
}

/**
 * Safely initializes all 20 required sheets and headers.
 * Never deletes or overwrites existing records.
 */
function initializeDatabase_() {
  return withDbLock_(function () {
    var ss = getSpreadsheet_();
    var existingSheets = {};
    ss.getSheets().forEach(function (s) {
      existingSheets[s.getName()] = s;
    });

    var sheetNames = getAllSheetNames_();
    var createdSheets = [];

    sheetNames.forEach(function (name) {
      var headers = SHEET_SCHEMAS[name];
      var sheet = existingSheets[name];
      if (!sheet) {
        sheet = ss.insertSheet(name);
        createdSheets.push(name);
      }
      if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
        sheet.getRange(1, 1, 1, headers.length)
          .setFontWeight('bold')
          .setBackground('#f1f5f9');
        sheet.setFrozenRows(1);
      } else {
        // Non-destructively append any missing schema columns if needed
        var currentHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
        var missing = headers.filter(function (h) {
          return currentHeaders.indexOf(h) === -1;
        });
        if (missing.length > 0) {
          var startCol = currentHeaders.length + 1;
          sheet.getRange(1, startCol, 1, missing.length).setValues([missing]);
        }
      }
    });

    // Remove untouched default "Sheet1" if we created our schema tabs and Sheet1 is empty
    if (existingSheets['Sheet1'] && createdSheets.length > 0 && existingSheets['Sheet1'].getLastRow() === 0) {
      try {
        ss.deleteSheet(existingSheets['Sheet1']);
      } catch (ignore) {}
    }

    clearExecutionCache_();
    seedInitialConfigAndProfilesIfEmpty_();
    seedOwnerAndResumeDataIfEmpty_();
    setScriptProp_(PROP_KEYS.DB_INITIALIZED, 'true');

    // Ensure dedicated Drive folder structure exists
    var driveTree = ensureDriveFolderStructure_();

    return {
      totalSheets: sheetNames.length,
      createdSheets: createdSheets,
      spreadsheetId: ss.getId(),
      spreadsheetName: ss.getName(),
      spreadsheetUrl: typeof ss.getUrl === 'function' ? ss.getUrl() : '',
      driveFolderName: driveTree && driveTree.root && typeof driveTree.root.getName === 'function' ? driveTree.root.getName() : 'Resume Studio',
      driveFolderId: driveTree && driveTree.root ? driveTree.root.getId() : ''
    };
  });
}

function seedInitialConfigAndProfilesIfEmpty_() {
  var existingConfig = getAllRows_(SHEETS.APP_CONFIG, true);
  if (existingConfig.length === 0) {
    var defaults = [
      { key: 'sessionTimeoutMinutes', value: String(APP_CONSTANTS.DEFAULT_SESSION_TIMEOUT_MINUTES), category: 'security', description: 'Session expiration timeout in minutes' },
      { key: 'backupReminderDays', value: String(APP_CONSTANTS.DEFAULT_BACKUP_REMINDER_DAYS), category: 'backup', description: 'Days between backup reminder prompts' },
      { key: 'defaultPaperSize', value: 'letter', category: 'pdf', description: 'Default PDF page size (letter or a4)' },
      { key: 'defaultPdfEngine', value: 'vector', category: 'pdf', description: 'PDF rendering engine (vector or gdocs)' },
      { key: 'includePhoneTelLink', value: 'true', category: 'pdf', description: 'Make phone number clickable tel: link in Soft Copy PDF' },
      { key: 'showProjectDates', value: 'false', category: 'pdf', description: 'Display start/end dates beside project titles in PDF' },
      { key: 'aiEnabled', value: 'false', category: 'ai', description: 'Enable optional Gemini JD analysis when server key is configured' }
    ];
    defaults.forEach(function (cfg) {
      insertRowRaw_(SHEETS.APP_CONFIG, {
        id: generateId_('cfg'),
        key: cfg.key,
        value: cfg.value,
        category: cfg.category,
        description: cfg.description,
        createdAt: nowIso_(),
        updatedAt: nowIso_(),
        status: 'active'
      });
    });
  }

  // Create default starter resume profiles only if ResumeProfiles sheet is empty
  var existingProfiles = getAllRows_(SHEETS.RESUME_PROFILES, true);
  if (existingProfiles.length === 0) {
    var now = nowIso_();
    insertRowRaw_(SHEETS.RESUME_PROFILES, {
      id: generateId_('prof'),
      name: 'Web Developer',
      targetRole: 'Web Developer',
      description: 'Tailored for Frontend, Backend, and Full-Stack Web Developer roles.',
      isDefault: true,
      templateConfigJson: safeJsonStringify_(DEFAULT_TEMPLATE_CONFIG),
      sectionOrderJson: safeJsonStringify_(DEFAULT_SECTION_ORDER),
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
    insertRowRaw_(SHEETS.RESUME_PROFILES, {
      id: generateId_('prof'),
      name: 'Data Analyst',
      targetRole: 'Data Analyst',
      description: 'Tailored for Data Analytics, BI, SQL, Power BI, and Python roles.',
      isDefault: false,
      templateConfigJson: safeJsonStringify_(DEFAULT_TEMPLATE_CONFIG),
      sectionOrderJson: safeJsonStringify_(DEFAULT_SECTION_ORDER),
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
  }
}

/**
 * Owner-only server action (run manually from Apps Script Editor via setupResumeStudioEnvironment)
 * to clear login lockout and sync default 'aks' owner username if needed.
 */
function unlockAndSyncOwnerInEditor_() {
  var defaultSalt = '2a4f406fdf8cdd7f67c244a403af4e87';
  var defaultHash = '0cacf86b5816ab6a8f9671299a760d461d05906ae84fcffb6ee106714dec1a66';
  var users = getAllRows_(SHEETS.USERS, true);
  if (users.length > 0) {
    var u = users[0];
    var patch = { failedAttempts: 0, lockedUntil: '', setPassword: '' };
    if (u.username !== 'aks' || !u.passwordHash) {
      patch.username = 'aks';
      patch.passwordHash = defaultHash;
      patch.passwordSalt = defaultSalt;
    }
    updateRow_(SHEETS.USERS, u.id, patch);
  }
}

/**
 * Ensures only the single owner account exists if Users sheet is empty.
 * No personal/career resume data is hardcoded — import via Settings -> Backup & Restore or add via UI.
 */
function seedOwnerAndResumeDataIfEmpty_() {
  var now = nowIso_();
  var defaultSalt = '2a4f406fdf8cdd7f67c244a403af4e87';
  var defaultHash = '0cacf86b5816ab6a8f9671299a760d461d05906ae84fcffb6ee106714dec1a66';

  var existingUsers = getAllRows_(SHEETS.USERS, true);
  if (existingUsers.length === 0) {
    insertRowRaw_(SHEETS.USERS, {
      id: 'usr_owner_01',
      username: 'aks',
      email: '',
      fullName: 'Resume Studio Owner',
      setPassword: '',
      passwordHash: defaultHash,
      passwordSalt: defaultSalt,
      recoveryCodeHash: '',
      recoveryCodeSalt: '',
      role: 'owner',
      failedAttempts: 0,
      lockedUntil: '',
      lastLoginAt: '',
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
  } else {
    var firstOwner = existingUsers[0];
    if (!firstOwner.passwordHash && !firstOwner.setPassword) {
      updateRow_(SHEETS.USERS, firstOwner.id, {
        username: 'aks',
        passwordHash: defaultHash,
        passwordSalt: defaultSalt
      });
    }
  }
}

/**
 * Owner-only server action (run manually from Apps Script Editor via setupResumeStudioEnvironment)
 * to clear login lockout and sync default 'aks' owner username if needed.
 */
function unlockAndSyncOwnerInEditor_() {
  var defaultSalt = '2a4f406fdf8cdd7f67c244a403af4e87';
  var defaultHash = '0cacf86b5816ab6a8f9671299a760d461d05906ae84fcffb6ee106714dec1a66';
  var users = getAllRows_(SHEETS.USERS, true);
  if (users.length > 0) {
    var u = users[0];
    var patch = { failedAttempts: 0, lockedUntil: '', setPassword: '' };
    if (u.username !== 'aks' || !u.passwordHash) {
      patch.username = 'aks';
      patch.passwordHash = defaultHash;
      patch.passwordSalt = defaultSalt;
    }
    updateRow_(SHEETS.USERS, u.id, patch);
  }
}

function getSheetOrThrow_(sheetName) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    initializeDatabase_();
    sheet = getSpreadsheet_().getSheetByName(sheetName);
  }
  if (!sheet) {
    throw new Error('Required database sheet missing: ' + sheetName);
  }
  return sheet;
}

function hydrateRowObject_(sheetName, headers, rowValues) {
  var obj = {};
  for (var i = 0; i < headers.length; i++) {
    var key = headers[i];
    if (!key) continue;
    var val = rowValues[i];
    if (val instanceof Date) {
      val = val.toISOString();
    }
    obj[key] = val;
  }
  return obj;
}

function serializeObjectToRow_(headers, obj) {
  return headers.map(function (h) {
    var val = obj[h];
    if (val === undefined || val === null) return '';
    if (typeof val === 'boolean') return val ? 'true' : 'false';
    if (typeof val === 'object') return safeJsonStringify_(val, '');
    return val;
  });
}

function getAllRows_(sheetName, includeArchived) {
  if (!_EXEC_TABLE_CACHE_[sheetName]) {
    var sheet = getSheetOrThrow_(sheetName);
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow <= 1 || lastCol === 0) {
      _EXEC_TABLE_CACHE_[sheetName] = [];
    } else {
      var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
      var headers = values[0];
      var rows = [];
      for (var r = 1; r < values.length; r++) {
        var rowArr = values[r];
        // Skip completely blank rows
        var hasData = false;
        for (var c = 0; c < rowArr.length; c++) {
          if (rowArr[c] !== '' && rowArr[c] !== null && rowArr[c] !== undefined) {
            hasData = true;
            break;
          }
        }
        if (!hasData) continue;
        rows.push(hydrateRowObject_(sheetName, headers, rowArr));
      }
      _EXEC_TABLE_CACHE_[sheetName] = rows;
    }
  }

  var cached = _EXEC_TABLE_CACHE_[sheetName];
  if (includeArchived) {
    return cached.slice();
  }
  return cached.filter(function (row) {
    return !row.status || String(row.status) !== 'deleted';
  });
}

function findRowById_(sheetName, id, includeArchived) {
  if (!id) return null;
  var rows = getAllRows_(sheetName, includeArchived);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].id) === String(id)) {
      return rows[i];
    }
  }
  return null;
}

function insertRowRaw_(sheetName, record) {
  var sheet = getSheetOrThrow_(sheetName);
  var lastCol = sheet.getLastColumn();
  var headers = lastCol > 0
    ? sheet.getRange(1, 1, 1, lastCol).getValues()[0]
    : SHEET_SCHEMAS[sheetName];
  var now = nowIso_();
  var rec = deepClone_(record);
  if (!rec.id) rec.id = generateId_(sheetName.substring(0, 4).toLowerCase());
  if (!rec.createdAt) rec.createdAt = now;
  if (!rec.updatedAt) rec.updatedAt = now;
  if (!rec.status) rec.status = 'active';

  var rowValues = serializeObjectToRow_(headers, rec);
  var nextRow = Math.max(sheet.getLastRow() + 1, 2);
  sheet.getRange(nextRow, 1, 1, headers.length).setValues([rowValues]);
  clearExecutionCache_(sheetName);
  return rec;
}

function insertRow_(sheetName, record) {
  return withDbLock_(function () {
    return insertRowRaw_(sheetName, record);
  });
}

function updateRow_(sheetName, id, patch) {
  return withDbLock_(function () {
    var sheet = getSheetOrThrow_(sheetName);
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow <= 1) return null;

    var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
    var headers = values[0];
    var idColIdx = headers.indexOf('id');
    if (idColIdx === -1) throw new Error('Sheet ' + sheetName + ' is missing id column');

    for (var r = 1; r < values.length; r++) {
      if (String(values[r][idColIdx]) === String(id)) {
        var existing = hydrateRowObject_(sheetName, headers, values[r]);
        var updated = {};
        Object.keys(existing).forEach(function (k) { updated[k] = existing[k]; });
        Object.keys(patch).forEach(function (k) {
          if (k !== 'id' && k !== 'createdAt') {
            updated[k] = patch[k];
          }
        });
        updated.updatedAt = nowIso_();
        var rowOut = serializeObjectToRow_(headers, updated);
        sheet.getRange(r + 1, 1, 1, headers.length).setValues([rowOut]);
        clearExecutionCache_(sheetName);
        return updated;
      }
    }
    return null;
  });
}

function batchUpdateRows_(sheetName, updatesById) {
  return withDbLock_(function () {
    var sheet = getSheetOrThrow_(sheetName);
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow <= 1) return 0;

    var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
    var headers = values[0];
    var idColIdx = headers.indexOf('id');
    var updatedCount = 0;
    var now = nowIso_();

    for (var r = 1; r < values.length; r++) {
      var rowId = String(values[r][idColIdx]);
      if (updatesById[rowId]) {
        var existing = hydrateRowObject_(sheetName, headers, values[r]);
        var patch = updatesById[rowId];
        Object.keys(patch).forEach(function (k) {
          if (k !== 'id' && k !== 'createdAt') {
            existing[k] = patch[k];
          }
        });
        existing.updatedAt = now;
        values[r] = serializeObjectToRow_(headers, existing);
        updatedCount++;
      }
    }

    if (updatedCount > 0) {
      sheet.getRange(2, 1, values.length - 1, headers.length).setValues(values.slice(1));
      clearExecutionCache_(sheetName);
    }
    return updatedCount;
  });
}

function deleteRow_(sheetName, id, hardDelete) {
  return withDbLock_(function () {
    var sheet = getSheetOrThrow_(sheetName);
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow <= 1) return false;

    var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
    var headers = values[0];
    var idColIdx = headers.indexOf('id');

    for (var r = 1; r < values.length; r++) {
      if (String(values[r][idColIdx]) === String(id)) {
        if (hardDelete !== false) {
          sheet.deleteRow(r + 1);
        } else {
          var existing = hydrateRowObject_(sheetName, headers, values[r]);
          existing.status = 'deleted';
          existing.updatedAt = nowIso_();
          sheet.getRange(r + 1, 1, 1, headers.length).setValues([serializeObjectToRow_(headers, existing)]);
        }
        clearExecutionCache_(sheetName);
        return true;
      }
    }
    return false;
  });
}

function deleteRowsWhere_(sheetName, predicate) {
  return withDbLock_(function () {
    var sheet = getSheetOrThrow_(sheetName);
    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow <= 1) return 0;

    var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
    var headers = values[0];
    var kept = [];
    var removedCount = 0;

    for (var r = 1; r < values.length; r++) {
      var obj = hydrateRowObject_(sheetName, headers, values[r]);
      if (predicate(obj)) {
        removedCount++;
      } else {
        kept.push(values[r]);
      }
    }

    if (removedCount > 0) {
      sheet.getRange(2, 1, lastRow - 1, lastCol).clearContent();
      if (kept.length > 0) {
        sheet.getRange(2, 1, kept.length, lastCol).setValues(kept);
      }
      clearExecutionCache_(sheetName);
    }
    return removedCount;
  });
}

function replaceSheetRows_(sheetName, records) {
  return withDbLock_(function () {
    var sheet = getSheetOrThrow_(sheetName);
    var lastCol = sheet.getLastColumn();
    var headers = lastCol > 0
      ? sheet.getRange(1, 1, 1, lastCol).getValues()[0]
      : SHEET_SCHEMAS[sheetName];
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, Math.max(lastCol, headers.length)).clearContent();
    }
    if (records && records.length > 0) {
      var matrix = records.map(function (rec) {
        return serializeObjectToRow_(headers, rec);
      });
      sheet.getRange(2, 1, matrix.length, headers.length).setValues(matrix);
    }
    clearExecutionCache_(sheetName);
    return records ? records.length : 0;
  });
}

function getConfigMap_() {
  var rows = getAllRows_(SHEETS.APP_CONFIG);
  var map = {};
  rows.forEach(function (r) {
    if (r.key) map[r.key] = r.value;
  });
  return map;
}

function upsertConfigValue_(key, value, category, description) {
  var rows = getAllRows_(SHEETS.APP_CONFIG);
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].key === key) {
      return updateRow_(SHEETS.APP_CONFIG, rows[i].id, {
        value: String(value),
        category: category || rows[i].category,
        description: description || rows[i].description
      });
    }
  }
  return insertRow_(SHEETS.APP_CONFIG, {
    id: generateId_('cfg'),
    key: key,
    value: String(value),
    category: category || 'general',
    description: description || '',
    status: 'active'
  });
}

function logActivity_(action, entityType, entityId, summary, actor) {
  try {
    insertRow_(SHEETS.ACTIVITY_LOGS, {
      id: generateId_('act'),
      action: sanitizeStr_(action, 60),
      entityType: sanitizeStr_(entityType, 60),
      entityId: sanitizeStr_(entityId, 60),
      summary: sanitizeStr_(summary, 300),
      actor: sanitizeStr_(actor || 'owner', 120),
      status: 'active'
    });
  } catch (ignore) {}
}


// ============================================================================
// FILE: Achievements.gs
// ============================================================================

/**
 * Achievements.gs
 * Centralized Achievements, Hackathons, Leadership, College Activities,
 * Volunteering, Extracurricular Activities, Competition Results, and Publications.
 */

var ACHIEVEMENT_CATEGORIES = [
  'Achievements',
  'Hackathons',
  'Competition Results',
  'Leadership',
  'College Activities',
  'Volunteering',
  'Extracurricular Activities',
  'Publications'
];

function hydrateAchievement_(row) {
  return {
    id: row.id,
    category: sanitizeStr_(row.category, 80) || 'Achievements',
    title: sanitizeStr_(row.title, 200),
    organization: sanitizeStr_(row.organization, 180),
    date: sanitizeStr_(row.date, 60),
    url: sanitizeStr_(row.url, 400),
    description: sanitizeStr_(row.description, 1500),
    bullets: safeJsonParse_(row.bulletsJson, []),
    sortOrder: toNumber_(row.sortOrder, 0),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getAllAchievements_() {
  return getAllRows_(SHEETS.ACHIEVEMENTS)
    .map(hydrateAchievement_)
    .sort(function (a, b) { return a.sortOrder - b.sortOrder; });
}

function saveAchievement_(payload, actor) {
  validateAchievementPayload_(payload);

  var bullets = normalizeBulletArray_(payload.bullets);
  var recordPatch = {
    category: sanitizeStr_(payload.category, 80) || 'Achievements',
    title: sanitizeStr_(payload.title, 200),
    organization: sanitizeStr_(payload.organization, 180),
    date: sanitizeStr_(payload.date, 60),
    url: sanitizeStr_(payload.url, 400),
    description: sanitizeStr_(payload.description, 1500),
    bulletsJson: safeJsonStringify_(bullets, '[]'),
    status: 'active'
  };

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.ACHIEVEMENTS, payload.id, recordPatch);
    if (!saved) throw createValidationError_('Record not found.');
    logActivity_('UPDATE', 'Achievement', saved.id, 'Updated ' + recordPatch.category + ': ' + recordPatch.title, actor);
  } else {
    var existing = getAllRows_(SHEETS.ACHIEVEMENTS);
    var maxOrder = existing.reduce(function (m, r) { return Math.max(m, toNumber_(r.sortOrder, 0)); }, 0);
    recordPatch.id = generateId_('ach');
    recordPatch.sortOrder = maxOrder + 1;
    saved = insertRow_(SHEETS.ACHIEVEMENTS, recordPatch);
    logActivity_('CREATE', 'Achievement', saved.id, 'Added ' + recordPatch.category + ': ' + recordPatch.title, actor);
  }
  return hydrateAchievement_(saved);
}

function deleteAchievement_(achievementId, actor) {
  assertRequired_(achievementId, 'Record ID');
  var existing = findRowById_(SHEETS.ACHIEVEMENTS, achievementId);
  if (!existing) throw createValidationError_('Record not found.');
  deleteRow_(SHEETS.ACHIEVEMENTS, achievementId, true);
  logActivity_('DELETE', 'Achievement', achievementId, 'Deleted ' + existing.category + ': ' + existing.title, actor);
  return { deletedId: achievementId };
}

function reorderAchievements_(orderedIds, actor) {
  if (!Array.isArray(orderedIds)) throw createValidationError_('Invalid order list.');
  var updates = {};
  orderedIds.forEach(function (id, idx) {
    updates[id] = { sortOrder: idx + 1 };
  });
  batchUpdateRows_(SHEETS.ACHIEVEMENTS, updates);
  logActivity_('REORDER', 'Achievement', '', 'Reordered achievements/leadership', actor);
  return getAllAchievements_();
}


// ============================================================================
// FILE: Auth.gs
// ============================================================================

/**
 * Auth.gs
 * Single-user authentication, salted iterated SHA-256 hashing, session tokens,
 * rate-limiting, recovery process, and server-side owner authorization.
 */

function getActiveGoogleEmailSafe_() {
  try {
    var email = Session.getActiveUser().getEmail();
    return email ? String(email).trim().toLowerCase() : '';
  } catch (err) {
    return '';
  }
}

function getEffectiveGoogleEmailSafe_() {
  try {
    var email = Session.getEffectiveUser().getEmail();
    return email ? String(email).trim().toLowerCase() : '';
  } catch (err) {
    return '';
  }
}

function getActiveOwnerUser_() {
  var users = getAllRows_(SHEETS.USERS);
  for (var i = 0; i < users.length; i++) {
    if (users[i].role === 'owner' && users[i].status !== 'deleted') {
      return users[i];
    }
  }
  return users.length > 0 ? users[0] : null;
}

function sanitizeUserForClient_(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    lastLoginAt: user.lastLoginAt
  };
}

function getSessionsStore_() {
  var raw = getScriptProp_(PROP_KEYS.SESSIONS_JSON, '{}');
  var map = safeJsonParse_(raw, {});
  var nowMs = Date.now();
  var cleaned = {};
  Object.keys(map).forEach(function (k) {
    if (map[k] && map[k].expiresAtMs && map[k].expiresAtMs > nowMs) {
      cleaned[k] = map[k];
    }
  });
  return cleaned;
}

function saveSessionsStore_(store) {
  setScriptProp_(PROP_KEYS.SESSIONS_JSON, safeJsonStringify_(store, '{}'));
}

function issueSessionForUser_(user) {
  var config = getConfigMap_();
  var timeoutMin = Math.max(15, Math.min(1440, toNumber_(config.sessionTimeoutMinutes, APP_CONSTANTS.DEFAULT_SESSION_TIMEOUT_MINUTES)));
  var rawToken = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  var tokenHash = sha256Hex_(rawToken);
  var expiresAtMs = Date.now() + timeoutMin * 60 * 1000;

  var store = getSessionsStore_();
  // Single-user app: keep latest up to 3 active devices/tabs
  var keys = Object.keys(store);
  if (keys.length >= 3) {
    keys.sort(function (a, b) { return (store[a].createdAtMs || 0) - (store[b].createdAtMs || 0); });
    delete store[keys[0]];
  }
  store[tokenHash] = {
    userId: user.id,
    username: user.username,
    email: user.email,
    createdAtMs: Date.now(),
    expiresAtMs: expiresAtMs,
    timeoutMin: timeoutMin
  };
  saveSessionsStore_(store);

  return {
    token: rawToken,
    expiresAt: new Date(expiresAtMs).toISOString(),
    timeoutMinutes: timeoutMin,
    user: sanitizeUserForClient_(user)
  };
}

function assertGoogleOwnerBoundary_(ownerUser) {
  var activeEmail = getActiveGoogleEmailSafe_();
  var effectiveEmail = getEffectiveGoogleEmailSafe_();
  // When deployed as "Only myself" or accessed by a signed-in Google user in same workspace:
  // If activeEmail is available and differs from effectiveEmail or registered owner Google email, block.
  if (activeEmail && effectiveEmail && activeEmail !== effectiveEmail) {
    throw createAuthError_('Access restricted to the authorized Google account owner.');
  }
}

function requireAuth_(token) {
  var owner = getActiveOwnerUser_();
  if (!owner) {
    throw createAuthError_('Application owner account is not initialized yet.');
  }
  assertGoogleOwnerBoundary_(owner);

  var cleanToken = sanitizeStr_(token, 200);
  if (!cleanToken) {
    throw createAuthError_('Authentication required. Please log in.');
  }
  var tokenHash = sha256Hex_(cleanToken);
  var store = getSessionsStore_();
  var session = store[tokenHash];
  if (!session || session.userId !== owner.id || session.expiresAtMs <= Date.now()) {
    throw createAuthError_('Your session has expired. Please log in again.');
  }

  // Sliding session renewal
  var timeoutMs = (session.timeoutMin || APP_CONSTANTS.DEFAULT_SESSION_TIMEOUT_MINUTES) * 60 * 1000;
  session.expiresAtMs = Date.now() + timeoutMs;
  store[tokenHash] = session;
  saveSessionsStore_(store);

  return {
    user: owner,
    session: session,
    tokenHash: tokenHash
  };
}

function consumeSheetPendingPassword_(owner) {
  if (!owner) return owner;
  var pending = sanitizeStr_(owner.setPassword, 200);
  if (!pending) return owner;
  validateAuthPassword_(pending);
  var pwSalt = generateSaltHex_();
  var pwHash = hashSecret_(pending, pwSalt);
  var updated = updateRow_(SHEETS.USERS, owner.id, {
    setPassword: '',
    passwordHash: pwHash,
    passwordSalt: pwSalt,
    failedAttempts: 0,
    lockedUntil: ''
  });
  logActivity_('PASSWORD_SET_FROM_SHEET', 'Auth', owner.id, 'Hashed owner password from Users sheet and cleared plaintext cell', owner.username);
  return updated || owner;
}

function getAuthState_(token) {
  initializeDatabase_();
  var owner = getActiveOwnerUser_();
  owner = consumeSheetPendingPassword_(owner);

  var authenticated = false;
  var expiresAt = null;
  if (token) {
    try {
      var ctx = requireAuth_(token);
      authenticated = true;
      expiresAt = new Date(ctx.session.expiresAtMs).toISOString();
    } catch (ignore) {}
  }

  return apiSuccess_('Auth state loaded', {
    initialized: true,
    hasPassword: !!(owner && (owner.passwordHash || owner.setPassword)),
    usernameHint: owner ? owner.username : 'aks',
    authenticated: authenticated,
    expiresAt: expiresAt,
    user: authenticated ? sanitizeUserForClient_(owner) : null,
    appName: APP_CONSTANTS.APP_NAME,
    tagline: APP_CONSTANTS.TAGLINE
  });
}

function setupOwnerAccount_(payload) {
  return withDbLock_(function () {
    initializeDatabase_();
    var existing = getActiveOwnerUser_();
    if (existing) {
      throw createValidationError_('Owner account already exists. Public registration is disabled.');
    }

    var username = sanitizeStr_(payload.username, 60);
    var email = sanitizeStr_(payload.email, 120).toLowerCase();
    var fullName = sanitizeStr_(payload.fullName, 120) || username;
    var password = String(payload.password || '');
    var recoveryCode = sanitizeStr_(payload.recoveryCode, 100);

    assertRequired_(username, 'Username');
    assertRequired_(email, 'Email');
    if (!isValidEmail_(email)) {
      throw createValidationError_('Please enter a valid email address.');
    }
    validateAuthPassword_(password);
    assertRequired_(recoveryCode, 'Recovery Key / Secret Phrase');
    if (recoveryCode.length < 6) {
      throw createValidationError_('Recovery key must be at least 6 characters.');
    }

    var pwSalt = generateSaltHex_();
    var pwHash = hashSecret_(password, pwSalt);
    var recSalt = generateSaltHex_();
    var recHash = hashSecret_(recoveryCode, recSalt);

    var owner = insertRowRaw_(SHEETS.USERS, {
      id: generateId_('usr'),
      username: username,
      email: email,
      fullName: fullName,
      passwordHash: pwHash,
      passwordSalt: pwSalt,
      recoveryCodeHash: recHash,
      recoveryCodeSalt: recSalt,
      role: 'owner',
      failedAttempts: 0,
      lockedUntil: '',
      lastLoginAt: nowIso_(),
      status: 'active'
    });

    // Seed initial PersonalInfo skeleton with owner name & email if empty
    var pi = getAllRows_(SHEETS.PERSONAL_INFO);
    if (pi.length === 0) {
      insertRowRaw_(SHEETS.PERSONAL_INFO, {
        id: generateId_('pi'),
        fullName: fullName,
        headline: '',
        email: email,
        phone: '',
        location: '',
        portfolioUrl: '',
        linkedinUrl: '',
        githubUrl: '',
        websiteUrl: '',
        otherLinksJson: '[]',
        summary: '',
        hiddenOptionalFieldsJson: '[]',
        status: 'active'
      });
    }

    var sessionData = issueSessionForUser_(owner);
    logActivity_('SETUP', 'Auth', owner.id, 'Owner account initialized', owner.username);
    return apiSuccess_('Owner account created and logged in', sessionData);
  });
}

function login_(identifier, password) {
  initializeDatabase_();
  var owner = getActiveOwnerUser_();
  if (!owner) {
    throw createValidationError_('No owner account exists in Users sheet.');
  }
  assertGoogleOwnerBoundary_(owner);
  owner = consumeSheetPendingPassword_(owner);

  if (!owner.passwordHash) {
    throw createAuthError_('Password not set yet. Open your Google Sheet -> Users tab -> enter your password in the "setPassword" column, then sign in.');
  }

  var cleanId = sanitizeStr_(identifier, 120).toLowerCase();
  var cleanPw = String(password || '');
  assertRequired_(cleanId, 'Username or Email');
  assertRequired_(cleanPw, 'Password');

  if (owner.lockedUntil) {
    var lockedUntilMs = Date.parse(owner.lockedUntil);
    if (!isNaN(lockedUntilMs) && lockedUntilMs > Date.now()) {
      var minsLeft = Math.ceil((lockedUntilMs - Date.now()) / 60000);
      throw createAuthError_('Account temporarily locked due to failed attempts. Try again in ' + minsLeft + ' minute(s).');
    }
  }

  var idMatches = (
    cleanId === String(owner.username || '').trim().toLowerCase() ||
    cleanId === String(owner.email || '').trim().toLowerCase()
  );

  var computed = hashSecret_(cleanPw, owner.passwordSalt);
  var pwMatches = constantTimeEquals_(computed, owner.passwordHash);

  if (!idMatches || !pwMatches) {
    var attempts = toNumber_(owner.failedAttempts, 0) + 1;
    var lockPatch = { failedAttempts: attempts };
    if (attempts >= APP_CONSTANTS.MAX_FAILED_LOGIN_ATTEMPTS) {
      lockPatch.lockedUntil = new Date(Date.now() + APP_CONSTANTS.LOCKOUT_MINUTES * 60 * 1000).toISOString();
    }
    updateRow_(SHEETS.USERS, owner.id, lockPatch);
    logActivity_('LOGIN_FAILED', 'Auth', owner.id, 'Failed login attempt #' + attempts, cleanId);
    throw createAuthError_('Invalid username/email or password.');
  }

  updateRow_(SHEETS.USERS, owner.id, {
    failedAttempts: 0,
    lockedUntil: '',
    lastLoginAt: nowIso_()
  });

  var sessionData = issueSessionForUser_(owner);
  logActivity_('LOGIN', 'Auth', owner.id, 'Owner signed in successfully', owner.username);
  return apiSuccess_('Signed in successfully', sessionData);
}

function setOwnerPasswordFromServer_(newPassword, optionalRecoveryCode) {
  initializeDatabase_();
  var owner = getActiveOwnerUser_();
  if (!owner) throw createValidationError_('Owner user not found.');
  validateAuthPassword_(newPassword);
  var pwSalt = generateSaltHex_();
  var pwHash = hashSecret_(newPassword, pwSalt);
  var patch = {
    setPassword: '',
    passwordHash: pwHash,
    passwordSalt: pwSalt,
    failedAttempts: 0,
    lockedUntil: ''
  };
  if (optionalRecoveryCode && String(optionalRecoveryCode).trim().length >= 6) {
    var recSalt = generateSaltHex_();
    patch.recoveryCodeSalt = recSalt;
    patch.recoveryCodeHash = hashSecret_(String(optionalRecoveryCode).trim(), recSalt);
  }
  updateRow_(SHEETS.USERS, owner.id, patch);
  return true;
}

function logout_(token) {
  var cleanToken = sanitizeStr_(token, 200);
  if (cleanToken) {
    var tokenHash = sha256Hex_(cleanToken);
    var store = getSessionsStore_();
    if (store[tokenHash]) {
      delete store[tokenHash];
      saveSessionsStore_(store);
    }
  }
  return apiSuccess_('Logged out successfully', { authenticated: false });
}

function changePassword_(token, currentPassword, newPassword) {
  var ctx = requireAuth_(token);
  var owner = ctx.user;

  assertRequired_(currentPassword, 'Current Password');
  validateAuthPassword_(newPassword);

  var currentHash = hashSecret_(currentPassword, owner.passwordSalt);
  if (!constantTimeEquals_(currentHash, owner.passwordHash)) {
    throw createValidationError_('Current password is incorrect.');
  }

  var newSalt = generateSaltHex_();
  var newHash = hashSecret_(newPassword, newSalt);
  updateRow_(SHEETS.USERS, owner.id, {
    passwordSalt: newSalt,
    passwordHash: newHash
  });

  // Invalidate other sessions except current
  var store = getSessionsStore_();
  var nextStore = {};
  if (store[ctx.tokenHash]) nextStore[ctx.tokenHash] = store[ctx.tokenHash];
  saveSessionsStore_(nextStore);

  logActivity_('PASSWORD_CHANGED', 'Auth', owner.id, 'Owner password updated', owner.username);
  return apiSuccess_('Password changed successfully', { updated: true });
}

function recoverAccountPassword_(identifier, recoveryCode, newPassword) {
  var owner = getActiveOwnerUser_();
  if (!owner) {
    throw createValidationError_('No owner account exists.');
  }
  assertGoogleOwnerBoundary_(owner);

  var cleanId = sanitizeStr_(identifier, 120).toLowerCase();
  var cleanRec = sanitizeStr_(recoveryCode, 100);
  assertRequired_(cleanId, 'Username or Email');
  assertRequired_(cleanRec, 'Recovery Key');
  validateAuthPassword_(newPassword);

  var idMatches = (
    cleanId === String(owner.username || '').trim().toLowerCase() ||
    cleanId === String(owner.email || '').trim().toLowerCase()
  );
  var recHash = hashSecret_(cleanRec, owner.recoveryCodeSalt);
  var recMatches = constantTimeEquals_(recHash, owner.recoveryCodeHash);

  if (!idMatches || !recMatches) {
    logActivity_('RECOVERY_FAILED', 'Auth', owner.id, 'Invalid password recovery attempt', cleanId);
    throw createAuthError_('Identifier or recovery key is incorrect.');
  }

  var newSalt = generateSaltHex_();
  var newHash = hashSecret_(newPassword, newSalt);
  updateRow_(SHEETS.USERS, owner.id, {
    passwordSalt: newSalt,
    passwordHash: newHash,
    failedAttempts: 0,
    lockedUntil: ''
  });

  // Revoke all previous sessions
  saveSessionsStore_({});
  logActivity_('PASSWORD_RECOVERED', 'Auth', owner.id, 'Owner password reset via recovery key', owner.username);
  return apiSuccess_('Password reset successfully. Please sign in with your new password.', { reset: true });
}

function updateRecoveryKey_(token, currentPassword, newRecoveryCode) {
  var ctx = requireAuth_(token);
  var owner = ctx.user;
  assertRequired_(currentPassword, 'Current Password');
  assertRequired_(newRecoveryCode, 'New Recovery Key');
  if (String(newRecoveryCode).trim().length < 6) {
    throw createValidationError_('Recovery key must be at least 6 characters.');
  }
  var currentHash = hashSecret_(currentPassword, owner.passwordSalt);
  if (!constantTimeEquals_(currentHash, owner.passwordHash)) {
    throw createValidationError_('Current password is incorrect.');
  }

  var recSalt = generateSaltHex_();
  var recHash = hashSecret_(newRecoveryCode.trim(), recSalt);
  updateRow_(SHEETS.USERS, owner.id, {
    recoveryCodeSalt: recSalt,
    recoveryCodeHash: recHash
  });
  logActivity_('RECOVERY_KEY_UPDATED', 'Auth', owner.id, 'Recovery key rotated', owner.username);
  return apiSuccess_('Recovery key updated successfully', { updated: true });
}


// ============================================================================
// FILE: BackupService.gs
// ============================================================================

/**
 * BackupService.gs
 * Full JSON Export, Cloud Backup to Drive, Import Validation, Duplicate Detection,
 * Safe Non-Destructive Merge or Confirmed Replace Restore, and Backup Reminders.
 */

var BACKUP_EXPORT_SHEETS = [
  SHEETS.APP_CONFIG,
  SHEETS.PERSONAL_INFO,
  SHEETS.SKILL_CATEGORIES,
  SHEETS.SKILLS,
  SHEETS.PROJECTS,
  SHEETS.EDUCATION,
  SHEETS.EXPERIENCES,
  SHEETS.CERTIFICATIONS,
  SHEETS.ACHIEVEMENTS,
  SHEETS.CUSTOM_SECTIONS,
  SHEETS.CUSTOM_SECTION_ITEMS,
  SHEETS.RESUME_PROFILES,
  SHEETS.RESUME_PROFILE_ITEMS,
  SHEETS.RESUME_DRAFTS,
  SHEETS.RESUME_VERSIONS,
  SHEETS.GENERATED_RESUMES,
  SHEETS.JOB_APPLICATIONS
];

function createBackupPayload_(actor) {
  var tables = {};
  var counts = {};
  BACKUP_EXPORT_SHEETS.forEach(function (sheetName) {
    var rows = getAllRows_(sheetName, false);
    tables[sheetName] = rows;
    counts[sheetName] = rows.length;
  });

  return {
    appName: APP_CONSTANTS.APP_NAME,
    schemaVersion: APP_CONSTANTS.SCHEMA_VERSION,
    exportedAt: nowIso_(),
    exportedBy: actor || 'owner',
    recordCounts: counts,
    tables: tables
  };
}

function exportBackupJson_(saveToDrive, notes, actor) {
  var payload = createBackupPayload_(actor);
  var jsonStr = JSON.stringify(payload, null, 2);
  var stamp = nowIso_().replace(/[:.]/g, '-').substring(0, 19);
  var fileName = 'ResumeStudio_Backup_' + stamp + '.json';
  var driveFile = null;

  if (saveToDrive) {
    var blob = Utilities.newBlob(jsonStr, 'application/json', fileName);
    driveFile = saveBlobToDrive_('backups', blob);
  }

  // Clear stale 0-item empty drafts so Builder auto-populates restored Master items cleanly
  deleteRowsWhere_(SHEETS.RESUME_DRAFTS, function (d) {
    var parsedItems = safeJsonParse_(d.itemsSnapshotJson, []);
    return !Array.isArray(parsedItems) || parsedItems.length === 0;
  });
  clearExecutionCache_();

  var logRec = insertRow_(SHEETS.BACKUP_LOGS, {
    id: generateId_('bkp'),
    backupType: saveToDrive ? 'cloud_and_download' : 'download',
    fileName: fileName,
    driveFileId: driveFile ? driveFile.fileId : '',
    recordCountsJson: safeJsonStringify_(payload.recordCounts, '{}'),
    fileSizeBytes: jsonStr.length,
    notes: sanitizeStr_(notes, 300),
    status: 'active'
  });

  logActivity_('BACKUP_EXPORT', 'Backup', logRec.id, 'Exported backup: ' + fileName, actor);

  return {
    fileName: fileName,
    jsonString: jsonStr,
    sizeBytes: jsonStr.length,
    driveFileId: driveFile ? driveFile.fileId : '',
    recordCounts: payload.recordCounts,
    backupLog: logRec
  };
}

function previewBackupImport_(jsonString) {
  var parsed = safeJsonParse_(jsonString, null);
  validateBackupPayload_(parsed);

  var summary = [];
  var totalIncoming = 0;
  var totalDuplicates = 0;

  BACKUP_EXPORT_SHEETS.forEach(function (sheetName) {
    var incomingRows = parsed.tables[sheetName] || [];
    var existingRows = getAllRows_(sheetName, false);
    var existingIds = {};
    existingRows.forEach(function (r) { existingIds[String(r.id)] = true; });

    var dups = 0;
    incomingRows.forEach(function (r) {
      if (r && r.id && existingIds[String(r.id)]) dups++;
    });

    totalIncoming += incomingRows.length;
    totalDuplicates += dups;
    summary.push({
      table: sheetName,
      incomingCount: incomingRows.length,
      existingCount: existingRows.length,
      duplicateIdsCount: dups,
      newRecordsCount: incomingRows.length - dups
    });
  });

  return {
    exportedAt: parsed.exportedAt || '',
    schemaVersion: parsed.schemaVersion,
    totalIncoming: totalIncoming,
    totalDuplicates: totalDuplicates,
    tablesSummary: summary
  };
}

/**
 * Restores backup after explicit user confirmation.
 * mode: 'merge' (adds non-duplicate IDs without overwriting existing data)
 *       'replace' (replaces backup tables ONLY when confirmed === true)
 */
function restoreBackupJson_(jsonString, mode, confirmed, actor) {
  if (!confirmed) {
    throw createValidationError_('Restore requires explicit user confirmation before modifying existing data.');
  }
  var parsed = safeJsonParse_(jsonString, null);
  validateBackupPayload_(parsed);

  var restoreMode = mode === 'replace' ? 'replace' : 'merge';
  var stats = { inserted: 0, skippedDuplicates: 0, replacedTables: 0 };

  BACKUP_EXPORT_SHEETS.forEach(function (sheetName) {
    var incomingRows = parsed.tables[sheetName];
    if (!Array.isArray(incomingRows)) return;

    if (restoreMode === 'replace') {
      replaceSheetRows_(sheetName, incomingRows);
      stats.replacedTables++;
      stats.inserted += incomingRows.length;
    } else {
      var existingRows = getAllRows_(sheetName, false);
      var existingIds = {};
      existingRows.forEach(function (r) { existingIds[String(r.id)] = true; });

      incomingRows.forEach(function (rec) {
        if (!rec || !rec.id) return;
        if (existingIds[String(rec.id)]) {
          stats.skippedDuplicates++;
        } else {
          insertRow_(sheetName, rec);
          stats.inserted++;
        }
      });
    }
  });

  // Clear stale 0-item empty drafts so Builder auto-populates restored Master items cleanly
  deleteRowsWhere_(SHEETS.RESUME_DRAFTS, function (d) {
    var parsedItems = safeJsonParse_(d.itemsSnapshotJson, []);
    return !Array.isArray(parsedItems) || parsedItems.length === 0;
  });
  clearExecutionCache_();

  var logRec = insertRow_(SHEETS.BACKUP_LOGS, {
    id: generateId_('bkp'),
    backupType: 'restore_' + restoreMode,
    fileName: 'Imported_' + (parsed.exportedAt || nowIso_()),
    driveFileId: '',
    recordCountsJson: safeJsonStringify_(stats, '{}'),
    fileSizeBytes: String(jsonString).length,
    notes: 'Restored using ' + restoreMode + ' mode',
    status: 'active'
  });

  logActivity_('BACKUP_RESTORE', 'Backup', logRec.id, 'Restored backup (' + restoreMode + '): ' + stats.inserted + ' record(s)', actor);
  return {
    mode: restoreMode,
    stats: stats,
    backupLog: logRec
  };
}

function getBackupStatusAndLogs_() {
  var logs = getAllRows_(SHEETS.BACKUP_LOGS).sort(function (a, b) {
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  }).map(function (l) {
    return {
      id: l.id,
      backupType: l.backupType,
      fileName: l.fileName,
      driveFileId: l.driveFileId,
      recordCounts: safeJsonParse_(l.recordCountsJson, {}),
      fileSizeBytes: toNumber_(l.fileSizeBytes, 0),
      notes: l.notes,
      createdAt: l.createdAt
    };
  });

  var exportLogs = logs.filter(function (l) {
    return l.backupType === 'download' || l.backupType === 'cloud_and_download';
  });
  var lastBackupAt = exportLogs.length > 0 ? exportLogs[0].createdAt : '';
  var config = getConfigMap_();
  var reminderDays = toNumber_(config.backupReminderDays, APP_CONSTANTS.DEFAULT_BACKUP_REMINDER_DAYS);
  var reminderDue = true;

  if (lastBackupAt) {
    var daysSince = (Date.now() - Date.parse(lastBackupAt)) / (1000 * 60 * 60 * 24);
    reminderDue = daysSince >= reminderDays;
  }

  return {
    lastBackupAt: lastBackupAt,
    reminderDays: reminderDays,
    reminderDue: reminderDue,
    logs: logs.slice(0, 30)
  };
}


// ============================================================================
// FILE: Certifications.gs
// ============================================================================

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


// ============================================================================
// FILE: CustomSections.gs
// ============================================================================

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


// ============================================================================
// FILE: DriveService.gs
// ============================================================================

/**
 * DriveService.gs
 * Dedicated Google Drive storage management for generated PDFs, certificates,
 * project images, and JSON backups. Keeps folder IDs strictly server-side.
 */

function getOrCreateFolderByName_(parentFolder, folderName) {
  var folders = parentFolder ? parentFolder.getFoldersByName(folderName) : DriveApp.getRootFolder().getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  }
  return parentFolder ? parentFolder.createFolder(folderName) : DriveApp.getRootFolder().createFolder(folderName);
}

function getFolderByPropOrCreate_(propKey, parentFolder, folderName) {
  var existingId = getScriptProp_(propKey, '');
  if (existingId) {
    try {
      var f = DriveApp.getFolderById(existingId);
      if (!f.isTrashed()) return f;
    } catch (ignore) {}
  }
  var folder = getOrCreateFolderByName_(parentFolder, folderName);
  setScriptProp_(propKey, folder.getId());
  return folder;
}

function ensureDriveFolderStructure_() {
  var root = getFolderByPropOrCreate_(
    PROP_KEYS.DRIVE_ROOT_FOLDER_ID,
    null,
    APP_CONSTANTS.ROOT_DRIVE_FOLDER_NAME
  );
  var resumes = getFolderByPropOrCreate_(
    PROP_KEYS.DRIVE_RESUMES_FOLDER_ID,
    root,
    APP_CONSTANTS.DRIVE_SUBFOLDERS.GENERATED_RESUMES
  );
  var certs = getFolderByPropOrCreate_(
    PROP_KEYS.DRIVE_CERTS_FOLDER_ID,
    root,
    APP_CONSTANTS.DRIVE_SUBFOLDERS.CERTIFICATES
  );
  var images = getFolderByPropOrCreate_(
    PROP_KEYS.DRIVE_IMAGES_FOLDER_ID,
    root,
    APP_CONSTANTS.DRIVE_SUBFOLDERS.PROJECT_IMAGES
  );
  var backups = getFolderByPropOrCreate_(
    PROP_KEYS.DRIVE_BACKUPS_FOLDER_ID,
    root,
    APP_CONSTANTS.DRIVE_SUBFOLDERS.BACKUPS
  );

  return {
    root: root,
    resumes: resumes,
    certificates: certs,
    projectImages: images,
    backups: backups
  };
}

function getSubfolderForKey_(folderKey, optionalProfileSubfolder) {
  var tree = ensureDriveFolderStructure_();
  var base = tree.resumes;
  if (folderKey === 'certificates') base = tree.certificates;
  else if (folderKey === 'projectImages') base = tree.projectImages;
  else if (folderKey === 'backups') base = tree.backups;

  if (optionalProfileSubfolder) {
    var cleanSub = sanitizeStr_(optionalProfileSubfolder, 80).replace(/[\\/:*?"<>|]/g, '_');
    if (cleanSub) {
      return getOrCreateFolderByName_(base, cleanSub);
    }
  }
  return base;
}

function saveBase64FileToDrive_(folderKey, fileName, mimeType, base64Data, optionalSubfolder) {
  var allowedMimes = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'application/json',
    'text/plain'
  ];
  var cleanMime = sanitizeStr_(mimeType, 100).toLowerCase();
  if (allowedMimes.indexOf(cleanMime) === -1) {
    throw createValidationError_('Unsupported file type: ' + cleanMime);
  }

  var stripped = String(base64Data || '').replace(/^data:[^;]+;base64,/, '');
  var decoded = Utilities.base64Decode(stripped);
  if (decoded.length > APP_CONSTANTS.MAX_UPLOAD_BYTES) {
    throw createValidationError_('File size exceeds 10 MB limit.');
  }

  var cleanName = sanitizeStr_(fileName, 160).replace(/[\\/:*?"<>|]/g, '_') || 'file';
  var blob = Utilities.newBlob(decoded, cleanMime, cleanName);
  var targetFolder = getSubfolderForKey_(folderKey, optionalSubfolder);
  var file = targetFolder.createFile(blob);

  return {
    fileId: file.getId(),
    fileName: file.getName(),
    mimeType: cleanMime,
    sizeBytes: decoded.length
  };
}

function saveBlobToDrive_(folderKey, blob, optionalSubfolder) {
  var targetFolder = getSubfolderForKey_(folderKey, optionalSubfolder);
  var file = targetFolder.createFile(blob);
  return {
    fileId: file.getId(),
    fileName: file.getName(),
    mimeType: file.getMimeType(),
    sizeBytes: file.getSize()
  };
}

function getDriveFileBase64_(fileId) {
  assertRequired_(fileId, 'File ID');
  var file = DriveApp.getFileById(fileId);
  if (file.isTrashed()) {
    throw new Error('Requested file has been moved to trash.');
  }
  var blob = file.getBlob();
  return {
    fileId: file.getId(),
    fileName: file.getName(),
    mimeType: blob.getContentType(),
    sizeBytes: file.getSize(),
    base64Data: Utilities.base64Encode(blob.getBytes())
  };
}

function trashDriveFile_(fileId) {
  if (!fileId) return false;
  try {
    var file = DriveApp.getFileById(fileId);
    file.setTrashed(true);
    return true;
  } catch (err) {
    return false;
  }
}


// ============================================================================
// FILE: Education.gs
// ============================================================================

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


// ============================================================================
// FILE: Experience.gs
// ============================================================================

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


// ============================================================================
// FILE: JobApplications.gs
// ============================================================================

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


// ============================================================================
// FILE: PDFGenerator.gs
// ============================================================================

/**
 * PDFGenerator.gs
 * Exact Reference PDF Template Engine + Soft Copy & Hard Copy PDF Generator + Resume History.
 *
 * Reproduces the supplied reference template (AKS_IT.pdf for Soft Copy layout/typography/colors/dividers,
 * and AKS_IT_With Link.pdf full-URL presentation for Hard Copy mode while keeping identical layout,
 * typography, and spacing per Section 20).
 *
 * Font transparency note (Section 19):
 * AKS_IT.pdf uses Times New Roman and Microsoft Calibri. Because Microsoft Calibri is proprietary and
 * unavailable natively in standalone PDF Base14 or Google Apps Script without external font embedding,
 * the Vector PDF engine uses Times-Roman (Times New Roman) + Helvetica (closest Base14 sans-serif),
 * and the optional Google Docs engine uses Times New Roman + Carlito (Calibri metric-compatible font).
 */

var PDF_COLORS = {
  NAME_DARK: [0.102, 0.102, 0.102],     // #1A1A1A
  TEXT_DARK: [0.102, 0.102, 0.102],     // #1A1A1A
  ACCENT_BLUE: [0.122, 0.435, 0.698],   // #1F6FB2
  MUTED_GRAY: [0.333, 0.333, 0.333],    // #555555
  LINK_BLUE: [0.020, 0.388, 0.757],     // #0563C1
  RULE_GRAY: [0.800, 0.800, 0.800],     // #CCCCCC
  EXEC_NAME: [0.102, 0.102, 0.180],     // #1A1A2E
  EXEC_SUB: [0.082, 0.396, 0.753],      // #1565C0
  EXEC_NAVY: [0.059, 0.204, 0.376]      // #0F3460
};

/**
 * Standard Adobe Base14 WinAnsi character width tables (in 1/1000 em units)
 * for accurate line wrapping, centering, right alignment, and link bounding boxes.
 */
var PDF_FONT_WIDTHS = (function () {
  var h = {
    ' ':278,'!':278,'"':355,'#':556,'$':556,'%':889,'&':667,"'":191,'(':333,')':333,'*':389,'+':584,',':278,'-':333,'.':278,'/':278,
    '0':556,'1':556,'2':556,'3':556,'4':556,'5':556,'6':556,'7':556,'8':556,'9':556,':':278,';':278,'<':584,'=':584,'>':584,'?':556,'@':1015,
    'A':667,'B':667,'C':722,'D':722,'E':667,'F':611,'G':778,'H':722,'I':278,'J':500,'K':667,'L':556,'M':833,'N':722,'O':778,'P':667,'Q':778,'R':722,'S':667,'T':611,'U':722,'V':667,'W':944,'X':667,'Y':667,'Z':611,
    '[':278,'\\':278,']':278,'^':469,'_':556,'`':333,
    'a':556,'b':556,'c':500,'d':556,'e':556,'f':278,'g':556,'h':556,'i':222,'j':222,'k':500,'l':222,'m':833,'n':556,'o':556,'p':556,'q':556,'r':333,'s':500,'t':278,'u':556,'v':500,'w':722,'x':500,'y':500,'z':500,
    '{':334,'|':260,'}':334,'~':584,'\u2022':350,'\u2013':556,'\u2014':1000,'\u00B7':278,'\u2018':222,'\u2019':222,'\u201C':333,'\u201D':333
  };
  var hb = {
    ' ':278,'!':333,'"':474,'#':556,'$':556,'%':889,'&':722,"'":238,'(':333,')':333,'*':389,'+':584,',':278,'-':333,'.':278,'/':278,
    '0':556,'1':556,'2':556,'3':556,'4':556,'5':556,'6':556,'7':556,'8':556,'9':556,':':333,';':333,'<':584,'=':584,'>':584,'?':611,'@':975,
    'A':722,'B':722,'C':722,'D':722,'E':667,'F':611,'G':778,'H':722,'I':278,'J':556,'K':722,'L':611,'M':833,'N':722,'O':778,'P':667,'Q':778,'R':722,'S':667,'T':611,'U':722,'V':667,'W':944,'X':667,'Y':667,'Z':611,
    '[':333,'\\':278,']':333,'^':584,'_':556,'`':333,
    'a':556,'b':611,'c':556,'d':611,'e':556,'f':333,'g':611,'h':611,'i':278,'j':278,'k':556,'l':278,'m':889,'n':611,'o':611,'p':611,'q':611,'r':389,'s':556,'t':333,'u':611,'v':556,'w':778,'x':556,'y':556,'z':500,
    '{':389,'|':280,'}':389,'~':584,'\u2022':350,'\u2013':556,'\u2014':1000,'\u00B7':278,'\u2018':278,'\u2019':278,'\u201C':500,'\u201D':500
  };
  var tr = {
    ' ':250,'!':333,'"':408,'#':500,'$':500,'%':833,'&':778,"'":180,'(':333,')':333,'*':500,'+':564,',':250,'-':333,'.':250,'/':278,
    '0':500,'1':500,'2':500,'3':500,'4':500,'5':500,'6':500,'7':500,'8':500,'9':500,':':278,';':278,'<':564,'=':564,'>':564,'?':444,'@':921,
    'A':722,'B':667,'C':667,'D':722,'E':611,'F':556,'G':722,'H':722,'I':333,'J':389,'K':722,'L':611,'M':889,'N':722,'O':722,'P':556,'Q':722,'R':667,'S':556,'T':611,'U':722,'V':722,'W':944,'X':722,'Y':722,'Z':611,
    '[':333,'\\':278,']':333,'^':469,'_':500,'`':333,
    'a':444,'b':500,'c':444,'d':500,'e':444,'f':333,'g':500,'h':500,'i':278,'j':278,'k':500,'l':278,'m':778,'n':500,'o':500,'p':500,'q':500,'r':333,'s':389,'t':278,'u':500,'v':500,'w':722,'x':500,'y':500,'z':444,
    '{':480,'|':200,'}':480,'~':541,'\u2022':350,'\u2013':500,'\u2014':1000,'\u00B7':250,'\u2018':333,'\u2019':333,'\u201C':444,'\u201D':444
  };
  var tb = {
    ' ':250,'!':333,'"':555,'#':500,'$':500,'%':1000,'&':833,"'":278,'(':333,')':333,'*':500,'+':570,',':250,'-':333,'.':250,'/':278,
    '0':500,'1':500,'2':500,'3':500,'4':500,'5':500,'6':500,'7':500,'8':500,'9':500,':':333,';':333,'<':570,'=':570,'>':570,'?':500,'@':930,
    'A':722,'B':667,'C':722,'D':722,'E':667,'F':611,'G':778,'H':778,'I':389,'J':500,'K':778,'L':667,'M':944,'N':722,'O':778,'P':611,'Q':778,'R':722,'S':556,'T':667,'U':722,'V':722,'W':1000,'X':722,'Y':722,'Z':667,
    '[':333,'\\':278,']':333,'^':581,'_':500,'`':333,
    'a':500,'b':556,'c':444,'d':556,'e':444,'f':333,'g':500,'h':556,'i':278,'j':333,'k':556,'l':278,'m':833,'n':556,'o':500,'p':556,'q':556,'r':444,'s':389,'t':333,'u':556,'v':500,'w':722,'x':500,'y':500,'z':444,
    '{':394,'|':220,'}':394,'~':520,'\u2022':350,'\u2013':500,'\u2014':1000,'\u00B7':250,'\u2018':333,'\u2019':333,'\u201C':500,'\u201D':500
  };
  return {
    F1: h,   // Helvetica
    F2: hb,  // Helvetica-Bold
    F3: h,   // Helvetica-Oblique
    F4: tr,  // Times-Roman
    F5: tb,  // Times-Bold
    F6: tr   // Times-Italic
  };
})();

function normalizePdfUnicode_(str) {
  return String(str || '')
    .replace(/\u20B9/g, 'Rs. ')
    .replace(/\u2026/g, '...')
    .replace(/[\u00A0\u200B-\u200D\uFEFF]/g, ' ');
}

function measurePdfTextWidth_(text, fontKey, fontSize) {
  var str = normalizePdfUnicode_(text);
  var table = PDF_FONT_WIDTHS[fontKey] || PDF_FONT_WIDTHS.F1;
  var total = 0;
  for (var i = 0; i < str.length; i++) {
    var ch = str.charAt(i);
    total += (table[ch] !== undefined ? table[ch] : 520);
  }
  return (total / 1000) * fontSize;
}

function encodePdfWinAnsiLiteral_(text) {
  var str = normalizePdfUnicode_(text);
  var winAnsiSpecial = {
    0x20AC: '200', // Euro
    0x2018: '221', // Left single quote
    0x2019: '222', // Right single quote
    0x201C: '223', // Left double quote
    0x201D: '224', // Right double quote
    0x2022: '225', // Bullet
    0x2013: '226', // En dash
    0x2014: '227', // Em dash
    0x2122: '231', // TM
    0x00B7: '267', // Middle dot
    0x00A9: '251', // Copyright
    0x00AE: '256', // Registered
    0x00B0: '260', // Degree
    0x00D7: '327'  // Multiply
  };
  var out = [];
  for (var i = 0; i < str.length; i++) {
    var code = str.charCodeAt(i);
    if (code === 0x5C) { out.push('\\\\'); }
    else if (code === 0x28) { out.push('\\('); }
    else if (code === 0x29) { out.push('\\)'); }
    else if (code >= 0x20 && code <= 0x7E) { out.push(str.charAt(i)); }
    else if (winAnsiSpecial[code]) { out.push('\\' + winAnsiSpecial[code]); }
    else if (code >= 0xA0 && code <= 0xFF) { out.push('\\' + code.toString(8)); }
    else { out.push(' '); }
  }
  return '(' + out.join('') + ')';
}

function wrapPdfLines_(text, fontKey, fontSize, maxWidth) {
  var str = normalizePdfUnicode_(text).trim();
  if (!str) return [];
  var paragraphs = str.split(/\r?\n/);
  var lines = [];

  paragraphs.forEach(function (para) {
    var words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) return;
    var current = words[0];
    for (var i = 1; i < words.length; i++) {
      var candidate = current + ' ' + words[i];
      if (measurePdfTextWidth_(candidate, fontKey, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        // Handle extremely long single token (like a very long URL)
        if (measurePdfTextWidth_(current, fontKey, fontSize) > maxWidth) {
          var broken = breakLongToken_(current, fontKey, fontSize, maxWidth);
          for (var b = 0; b < broken.length - 1; b++) lines.push(broken[b]);
          current = broken[broken.length - 1];
        }
        lines.push(current);
        current = words[i];
      }
    }
    if (measurePdfTextWidth_(current, fontKey, fontSize) > maxWidth) {
      var brokenLast = breakLongToken_(current, fontKey, fontSize, maxWidth);
      brokenLast.forEach(function (seg) { lines.push(seg); });
    } else {
      lines.push(current);
    }
  });

  return lines;
}

function breakLongToken_(token, fontKey, fontSize, maxWidth) {
  var parts = [];
  var cur = '';
  for (var i = 0; i < token.length; i++) {
    var ch = token.charAt(i);
    if (cur && measurePdfTextWidth_(cur + ch, fontKey, fontSize) > maxWidth) {
      parts.push(cur);
      cur = ch;
    } else {
      cur += ch;
    }
  }
  if (cur) parts.push(cur);
  return parts;
}

function wrapInlineSpans_(spans, maxWidth) {
  // Each span: { text, font, size, color, underline?, url? }
  var tokens = [];
  spans.forEach(function (sp) {
    var pieces = String(sp.text || '').split(/(\s+)/);
    pieces.forEach(function (p) {
      if (p !== '') {
        tokens.push({
          text: p,
          font: sp.font,
          size: sp.size,
          color: sp.color,
          underline: !!sp.underline,
          url: sp.url || ''
        });
      }
    });
  });

  var lines = [];
  var currentLine = [];
  var currentW = 0;

  tokens.forEach(function (tok) {
    var w = measurePdfTextWidth_(tok.text, tok.font, tok.size);
    if (currentLine.length > 0 && currentW + w > maxWidth && tok.text.trim() !== '') {
      // Trim trailing whitespace token
      while (currentLine.length > 0 && currentLine[currentLine.length - 1].text.trim() === '') {
        currentLine.pop();
      }
      lines.push(currentLine);
      currentLine = [];
      currentW = 0;
      if (tok.text.trim() === '') return;
    }
    currentLine.push(tok);
    currentW += w;
  });
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }
  return lines;
}

function createPdfCanvas_(paperSize) {
  var isA4 = String(paperSize || '').toLowerCase() === 'a4';
  var width = isA4 ? 595.28 : 612.0;
  var height = isA4 ? 841.89 : 792.0;
  var marginLeft = 35.0;
  var marginRight = 35.0;
  var marginTop = 20.0;
  var marginBottom = 28.0;

  var pages = [];
  var currentPage = null;

  var startNewPage = function () {
    currentPage = { ops: [], links: [] };
    pages.push(currentPage);
    return marginTop;
  };

  var yTop = startNewPage(); // distance from top of page downward (like CSS/PyMuPDF!)
  var toPdfY = function (topY) { return height - topY; };

  var ensureSpace = function (neededHeight) {
    if (yTop + neededHeight > height - marginBottom) {
      yTop = startNewPage();
      return true;
    }
    return false;
  };

  var fmtColor = function (rgb, isStroke) {
    return rgb[0].toFixed(3) + ' ' + rgb[1].toFixed(3) + ' ' + rgb[2].toFixed(3) + (isStroke ? ' RG' : ' rg');
  };

  var drawText = function (text, x, baselineTopY, fontKey, fontSize, colorRgb, opts) {
    if (!text) return 0;
    var w = measurePdfTextWidth_(text, fontKey, fontSize);
    var pdfY = toPdfY(baselineTopY);
    currentPage.ops.push('BT');
    currentPage.ops.push('/' + fontKey + ' ' + fontSize.toFixed(2) + ' Tf');
    currentPage.ops.push(fmtColor(colorRgb || PDF_COLORS.TEXT_DARK, false));
    currentPage.ops.push('1 0 0 1 ' + x.toFixed(2) + ' ' + pdfY.toFixed(2) + ' Tm');
    currentPage.ops.push(encodePdfWinAnsiLiteral_(text) + ' Tj');
    currentPage.ops.push('ET');

    if (opts && opts.underline) {
      var uy = toPdfY(baselineTopY + 1.5);
      currentPage.ops.push(fmtColor(colorRgb || PDF_COLORS.LINK_BLUE, false));
      currentPage.ops.push(x.toFixed(2) + ' ' + (uy - 0.5).toFixed(2) + ' ' + w.toFixed(2) + ' 0.50 re f');
    }
    if (opts && opts.url) {
      currentPage.links.push({
        rect: [x - 1, toPdfY(baselineTopY + 3.0), x + w + 1, toPdfY(baselineTopY - fontSize - 1.0)],
        uri: String(opts.url)
      });
    }
    return w;
  };

  var drawRect = function (x, topY, w, h, fillRgb) {
    var pdfBottomY = toPdfY(topY + h);
    currentPage.ops.push(fmtColor(fillRgb || PDF_COLORS.RULE_GRAY, false));
    currentPage.ops.push(x.toFixed(2) + ' ' + pdfBottomY.toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2) + ' re f');
  };

  return {
    width: width,
    height: height,
    marginLeft: marginLeft,
    marginRight: marginRight,
    contentWidth: width - marginLeft - marginRight,
    getY: function () { return yTop; },
    setY: function (v) { yTop = v; },
    addY: function (d) { yTop += d; },
    ensureSpace: ensureSpace,
    drawText: drawText,
    drawRect: drawRect,
    getPages: function () { return pages; }
  };
}

function serializePdfDocument_(canvas, metadata) {
  var pages = canvas.getPages();
  var objects = []; // 1-indexed via array push + offset tracking

  var addObj = function (body) {
    objects.push(body);
    return objects.length;
  };

  // Reserve obj 1 (Catalog) and obj 2 (Pages)
  addObj('');
  addObj('');

  // Font objects 3..8
  var fontIds = {};
  var fontDefs = [
    ['F1', 'Helvetica'],
    ['F2', 'Helvetica-Bold'],
    ['F3', 'Helvetica-Oblique'],
    ['F4', 'Times-Roman'],
    ['F5', 'Times-Bold'],
    ['F6', 'Times-Italic']
  ];
  fontDefs.forEach(function (fd) {
    fontIds[fd[0]] = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /' + fd[1] + ' /Encoding /WinAnsiEncoding >>');
  });

  var fontDictStr = '<< ' + Object.keys(fontIds).map(function (k) {
    return '/' + k + ' ' + fontIds[k] + ' 0 R';
  }).join(' ') + ' >>';

  var pageObjIds = [];
  pages.forEach(function (pg) {
    var streamContent = pg.ops.join('\n') + '\n';
    var contentId = addObj('<< /Length ' + streamContent.length + ' >>\nstream\n' + streamContent + 'endstream');

    var annotIds = [];
    pg.links.forEach(function (lnk) {
      var r = lnk.rect;
      var uriSafe = String(lnk.uri).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      var annotId = addObj(
        '<< /Type /Annot /Subtype /Link /Rect [' +
        r[0].toFixed(2) + ' ' + r[1].toFixed(2) + ' ' + r[2].toFixed(2) + ' ' + r[3].toFixed(2) +
        '] /Border [0 0 0] /A << /S /URI /URI (' + uriSafe + ') >> >>'
      );
      annotIds.push(annotId);
    });

    var annotsPart = annotIds.length > 0
      ? ' /Annots [' + annotIds.map(function (id) { return id + ' 0 R'; }).join(' ') + ']'
      : '';

    var pageId = addObj(
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + canvas.width.toFixed(2) + ' ' + canvas.height.toFixed(2) + ']' +
      ' /Resources << /Font ' + fontDictStr + ' >> /Contents ' + contentId + ' 0 R' + annotsPart + ' >>'
    );
    pageObjIds.push(pageId);
  });

  // Info metadata object
  var metaTitle = encodePdfWinAnsiLiteral_(metadata && metadata.title ? metadata.title : 'Resume');
  var metaAuthor = encodePdfWinAnsiLiteral_(metadata && metadata.author ? metadata.author : 'Resume Studio');
  var infoId = addObj('<< /Title ' + metaTitle + ' /Author ' + metaAuthor + ' /Creator (Resume Studio) /Producer (Resume Studio PDF Engine) >>');

  objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[1] = '<< /Type /Pages /Kids [' + pageObjIds.map(function (id) { return id + ' 0 R'; }).join(' ') + '] /Count ' + pageObjIds.length + ' >>';

  var pdfParts = ['%PDF-1.4\n'];
  var offsets = [0];
  var curOffset = pdfParts[0].length;

  for (var i = 0; i < objects.length; i++) {
    offsets.push(curOffset);
    var entry = (i + 1) + ' 0 obj\n' + objects[i] + '\nendobj\n';
    pdfParts.push(entry);
    curOffset += entry.length;
  }

  var xrefOffset = curOffset;
  pdfParts.push('xref\n');
  pdfParts.push('0 ' + (objects.length + 1) + '\n');
  pdfParts.push('0000000000 65535 f \n');
  for (var j = 1; j < offsets.length; j++) {
    var offStr = String(offsets[j]);
    while (offStr.length < 10) offStr = '0' + offStr;
    pdfParts.push(offStr + ' 00000 n \n');
  }

  pdfParts.push(
    'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R /Info ' + infoId + ' 0 R >>\n' +
    'startxref\n' + xrefOffset + '\n%%EOF\n'
  );

  return {
    pdfString: pdfParts.join(''),
    pageCount: pages.length
  };
}

/**
 * Formats date spans identically to reference PDFs (`Jan 2026 – Feb 2026`, `2024 – 2027`, etc.)
 */
function formatPdfDateSpan_(startStr, endStr, isOngoing) {
  var s = sanitizeStr_(startStr, 40);
  var e = isOngoing ? 'Present' : sanitizeStr_(endStr, 40);
  if (s && e) return s + ' \u2013 ' + e;
  return s || e || '';
}

function buildContactSpansForMode_(personal, exportMode, tplConfig) {
  var hidden = Array.isArray(personal.hiddenFields) ? personal.hiddenFields : [];
  var isHidden = function (key) { return hidden.indexOf(key) !== -1; };
  var isExec = tplConfig && tplConfig.templateStyle === 'executive';
  var baseFont = isExec ? 'F1' : 'F4';
  var boldFont = isExec ? 'F2' : 'F5';
  var pSize = 9.0;
  var spans = [];

  if (exportMode === 'soft') {
    var pieces = [];
    if (isExec) {
      if (personal.email && !isHidden('email')) {
        pieces.push({ text: personal.email, font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY, underline: false, url: 'mailto:' + personal.email });
      }
      if (personal.phone && !isHidden('phone')) {
        var cleanTelE = 'tel:' + String(personal.phone).replace(/[^+\d]/g, '');
        pieces.push({ text: personal.phone, font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY, underline: false, url: tplConfig.includePhoneTelLink !== false ? cleanTelE : '' });
      }
      if (personal.location && !isHidden('location')) {
        pieces.push({ text: personal.location, font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY });
      }
      if (personal.portfolioUrl && !isHidden('portfolioUrl')) {
        pieces.push({ text: 'Portfolio', font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.portfolioUrl) });
      }
      if (personal.linkedinUrl && !isHidden('linkedinUrl')) {
        pieces.push({ text: 'LinkedIn', font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.linkedinUrl) });
      }
      if (personal.githubUrl && !isHidden('githubUrl')) {
        pieces.push({ text: 'GitHub', font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.githubUrl) });
      }
      if (personal.websiteUrl && !isHidden('websiteUrl')) {
        pieces.push({ text: 'Website', font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.websiteUrl) });
      }
      (personal.otherLinks || []).forEach(function (lnk) {
        if (lnk && lnk.label && lnk.url) {
          pieces.push({ text: lnk.label, font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(lnk.url) });
        }
      });
      pieces.forEach(function (pc, idx) {
        spans.push({ text: (idx === 0 ? '\u2022 ' : '  \u2022  '), font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY });
        spans.push(pc);
      });
      return [spans];
    }

    if (personal.phone && !isHidden('phone')) {
      var cleanTel = 'tel:' + String(personal.phone).replace(/[^+\d]/g, '');
      pieces.push({
        text: personal.phone,
        font: baseFont,
        size: pSize,
        color: PDF_COLORS.MUTED_GRAY,
        underline: false,
        url: tplConfig.includePhoneTelLink !== false ? cleanTel : ''
      });
    }
    if (personal.location && !isHidden('location')) {
      pieces.push({ text: personal.location, font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY });
    }
    if (personal.portfolioUrl && !isHidden('portfolioUrl')) {
      pieces.push({ text: 'portfolio', font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.portfolioUrl) });
    }
    if (personal.email && !isHidden('email')) {
      pieces.push({ text: 'Email', font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: 'mailto:' + personal.email });
    }
    if (personal.linkedinUrl && !isHidden('linkedinUrl')) {
      pieces.push({ text: 'Linkedin', font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.linkedinUrl) });
    }
    if (personal.githubUrl && !isHidden('githubUrl')) {
      pieces.push({ text: 'GitHub', font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.githubUrl) });
    }
    if (personal.websiteUrl && !isHidden('websiteUrl')) {
      pieces.push({ text: 'Website', font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(personal.websiteUrl) });
    }
    (personal.otherLinks || []).forEach(function (lnk) {
      if (lnk && lnk.label && lnk.url) {
        pieces.push({ text: lnk.label, font: baseFont, size: pSize, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(lnk.url) });
      }
    });

    pieces.forEach(function (pc, idx) {
      if (idx > 0) spans.push({ text: '   |   ', font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY });
      spans.push(pc);
    });
    return [spans];
  }

  // HARD COPY MODE: Identical typography/colors/layout family, printing full readable URLs without clickable link reliance
  var row1 = [];
  var row2 = [];
  if (personal.phone && !isHidden('phone')) {
    row1.push({ text: 'Phone: ', font: boldFont, size: pSize, color: PDF_COLORS.TEXT_DARK });
    row1.push({ text: personal.phone, font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY });
  }
  if (personal.email && !isHidden('email')) {
    if (row1.length > 0) row1.push({ text: '  |  ', font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY });
    row1.push({ text: 'Email: ', font: boldFont, size: pSize, color: PDF_COLORS.TEXT_DARK });
    row1.push({ text: personal.email, font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY });
  }
  if (personal.location && !isHidden('location')) {
    if (row1.length > 0) row1.push({ text: '  |  ', font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY });
    row1.push({ text: personal.location, font: baseFont, size: pSize, color: PDF_COLORS.MUTED_GRAY });
  }

  var urlEntries = [];
  if (personal.portfolioUrl && !isHidden('portfolioUrl')) urlEntries.push(['Portfolio: ', personal.portfolioUrl]);
  if (personal.linkedinUrl && !isHidden('linkedinUrl')) urlEntries.push(['LinkedIn: ', stripProtocolForDisplay_(personal.linkedinUrl)]);
  if (personal.githubUrl && !isHidden('githubUrl')) urlEntries.push(['GitHub: ', stripProtocolForDisplay_(personal.githubUrl)]);
  if (personal.websiteUrl && !isHidden('websiteUrl')) urlEntries.push(['Website: ', stripProtocolForDisplay_(personal.websiteUrl)]);
  (personal.otherLinks || []).forEach(function (lnk) {
    if (lnk && lnk.label && lnk.url) {
      urlEntries.push([lnk.label + ': ', stripProtocolForDisplay_(lnk.url)]);
    }
  });

  urlEntries.forEach(function (pair, idx) {
    if (idx > 0) row2.push({ text: '   |   ', font: baseFont, size: 8.4, color: PDF_COLORS.MUTED_GRAY });
    row2.push({ text: pair[0], font: boldFont, size: 8.4, color: PDF_COLORS.TEXT_DARK });
    row2.push({ text: pair[1], font: baseFont, size: 8.4, color: PDF_COLORS.MUTED_GRAY });
  });

  var rows = [];
  if (row1.length > 0) rows.push(row1);
  if (row2.length > 0) rows.push(row2);
  return rows;
}

/**
 * Core deterministic Vector PDF Renderer matching AKS_IT.pdf + Section 20 Soft/Hard modes.
 */
function renderResumeToVectorPdf_(renderModel, exportMode) {
  var mode = exportMode === 'hard' ? 'hard' : 'soft';
  var tpl = renderModel.templateConfig || DEFAULT_TEMPLATE_CONFIG;
  var canvas = createPdfCanvas_(tpl.paperSize || 'letter');
  var personal = renderModel.personal || {};
  var leftX = canvas.marginLeft;
  var rightX = canvas.width - canvas.marginRight;
  var contentW = canvas.contentWidth;

  var mergeLineSpans = function (lineSpans) {
    var merged = [];
    lineSpans.forEach(function (sp) {
      var prev = merged.length > 0 ? merged[merged.length - 1] : null;
      if (prev &&
          prev.font === sp.font &&
          prev.size === sp.size &&
          prev.underline === sp.underline &&
          prev.url === sp.url &&
          prev.color[0] === sp.color[0] &&
          prev.color[1] === sp.color[1] &&
          prev.color[2] === sp.color[2]) {
        prev.text += sp.text;
      } else {
        merged.push({
          text: sp.text,
          font: sp.font,
          size: sp.size,
          color: sp.color,
          underline: sp.underline,
          url: sp.url
        });
      }
    });
    return merged;
  };

  var drawCenteredSpans = function (lineSpans, baselineY) {
    var compact = mergeLineSpans(lineSpans);
    var totalW = compact.reduce(function (sum, sp) {
      return sum + measurePdfTextWidth_(sp.text, sp.font, sp.size);
    }, 0);
    var curX = Math.max(leftX, (canvas.width - totalW) / 2);
    compact.forEach(function (sp) {
      var w = canvas.drawText(sp.text, curX, baselineY, sp.font, sp.size, sp.color, {
        underline: !!sp.underline,
        url: sp.url || ''
      });
      curX += w;
    });
  };

  var drawInlineSpans = function (lineSpans, startX, baselineY) {
    var curX = startX;
    mergeLineSpans(lineSpans).forEach(function (sp) {
      var w = canvas.drawText(sp.text, curX, baselineY, sp.font, sp.size, sp.color, {
        underline: !!sp.underline,
        url: sp.url || ''
      });
      curX += w;
    });
  };

  var drawBulletList = function (bullets) {
    var bulletX = leftX + 18.0; // ~53pt
    var textX = leftX + 36.0;   // ~71pt
    var bulletWidth = rightX - textX;
    var fontSize = 9.8;
    var lineHeight = 12.6;

    (bullets || []).forEach(function (bText) {
      var clean = sanitizeStr_(bText, 1200);
      if (!clean) return;
      var lines = wrapPdfLines_(clean, 'F1', fontSize, bulletWidth);
      canvas.ensureSpace(lineHeight * Math.min(lines.length, 2));
      var baseY = canvas.getY() + 9.8;
      canvas.drawText('\u2022', bulletX, baseY, 'F4', fontSize, PDF_COLORS.TEXT_DARK);
      lines.forEach(function (ln, idx) {
        if (idx > 0 && canvas.ensureSpace(lineHeight)) {
          baseY = canvas.getY() + 9.8;
        }
        canvas.drawText(ln, textX, baseY, 'F1', fontSize, PDF_COLORS.TEXT_DARK);
        baseY += lineHeight;
      });
      canvas.setY(baseY - 9.8 + 1.2);
    });
  };

  var isExec = tpl.templateStyle === 'executive';
  var skillsCols = tpl.skillsLayout === 'columns' || isExec;
  var headingColor = isExec ? PDF_COLORS.EXEC_NAVY : PDF_COLORS.ACCENT_BLUE;
  var ruleColor = isExec ? PDF_COLORS.EXEC_NAVY : PDF_COLORS.RULE_GRAY;
  var ruleHeight = isExec ? 1.4 : 0.55;
  var dateColor = isExec ? PDF_COLORS.EXEC_SUB : PDF_COLORS.MUTED_GRAY;
  var dateFont = isExec ? 'F2' : 'F3';

  var drawSectionHeader = function (titleText) {
    canvas.addY(isExec ? 6.5 : 5.5);
    canvas.ensureSpace(28.0);
    var baseY = canvas.getY() + 10.5;
    canvas.drawText(String(titleText || '').toUpperCase(), leftX, baseY, 'F2', 11.0, headingColor);
    canvas.drawRect(leftX - 1.4, baseY + 4.5, contentW + 2.8, ruleHeight, ruleColor);
    canvas.setY(baseY + (isExec ? 9.5 : 8.0));
  };

  // --- HEADER BLOCK (Centered) ---
  var nameText = String(personal.fullName || 'YOUR NAME').toUpperCase();
  var nameFont = isExec ? 'F2' : 'F5';
  var nameSize = isExec ? 22.0 : 19.0;
  var nameColor = isExec ? PDF_COLORS.EXEC_NAME : PDF_COLORS.NAME_DARK;
  var nameY = canvas.getY() + (isExec ? 18.0 : 14.0);
  var nameW = measurePdfTextWidth_(nameText, nameFont, nameSize);
  canvas.drawText(nameText, Math.max(leftX, (canvas.width - nameW) / 2), nameY, nameFont, nameSize, nameColor);
  canvas.setY(nameY + (isExec ? 6.0 : 4.0));

  if (personal.headline) {
    var headY = canvas.getY() + 10.5;
    var headFont = isExec ? 'F1' : 'F2';
    var headColor = isExec ? PDF_COLORS.EXEC_SUB : PDF_COLORS.ACCENT_BLUE;
    var headW = measurePdfTextWidth_(personal.headline, headFont, 11.0);
    canvas.drawText(personal.headline, Math.max(leftX, (canvas.width - headW) / 2), headY, headFont, 11.0, headColor);
    canvas.setY(headY + 3.5);
  }

  var contactRows = buildContactSpansForMode_(personal, mode, tpl);
  contactRows.forEach(function (rowSpans) {
    var wrapped = wrapInlineSpans_(rowSpans, contentW);
    wrapped.forEach(function (line) {
      var cY = canvas.getY() + 9.5;
      drawCenteredSpans(line, cY);
      canvas.setY(cY + 2.5);
    });
  });

  if (personal.summary && (!personal.hiddenFields || personal.hiddenFields.indexOf('summary') === -1)) {
    drawSectionHeader('PROFESSIONAL SUMMARY');
    var sumLines = wrapPdfLines_(personal.summary, 'F1', 9.2, contentW);
    sumLines.forEach(function (ln) {
      canvas.ensureSpace(12.5);
      var sy = canvas.getY() + 9.5;
      canvas.drawText(ln, leftX, sy, 'F1', 9.2, isExec ? PDF_COLORS.EXEC_NAME : PDF_COLORS.TEXT_DARK);
      canvas.setY(sy + 2.8);
    });
  }

  // --- SECTIONS ---
  (renderModel.sections || []).forEach(function (section) {
    drawSectionHeader(section.title);

    if (section.sectionKey === 'skills') {
      section.items.forEach(function (cat) {
        var activeSkills = (cat.skills || []).filter(function (s) { return s.included !== false; }).map(function (s) { return s.name; });
        if (activeSkills.length === 0) return;
        if (skillsCols) {
          var colX = leftX + 108.0;
          var valWidth = rightX - colX;
          var wrappedVal = wrapPdfLines_(activeSkills.join(', '), 'F1', 9.2, valWidth);
          canvas.ensureSpace(13.0 * Math.min(wrappedVal.length, 2));
          var firstY = canvas.getY() + 9.5;
          canvas.drawText(cat.categoryName + ':', leftX, firstY, 'F2', 9.2, isExec ? PDF_COLORS.EXEC_NAME : PDF_COLORS.TEXT_DARK);
          var curY = firstY;
          wrappedVal.forEach(function (ln, li) {
            if (li > 0 && canvas.ensureSpace(13.0)) {
              curY = canvas.getY() + 9.5;
            }
            canvas.drawText(ln, colX, curY, 'F1', 9.2, PDF_COLORS.MUTED_GRAY);
            curY += 12.8;
          });
          canvas.setY(curY - 9.5 + 3.2);
        } else {
          var rowSpans = [
            { text: cat.categoryName + ': ', font: 'F2', size: 9.8, color: PDF_COLORS.TEXT_DARK },
            { text: activeSkills.join(', '), font: 'F1', size: 9.8, color: PDF_COLORS.TEXT_DARK }
          ];
          var wrapped = wrapInlineSpans_(rowSpans, contentW);
          wrapped.forEach(function (line) {
            canvas.ensureSpace(13.0);
            var y = canvas.getY() + 9.8;
            drawInlineSpans(line, leftX, y);
            canvas.setY(y + 3.2);
          });
        }
      });
    } else if (section.sectionKey === 'experience') {
      section.items.forEach(function (exp, idx) {
        if (idx > 0) canvas.addY(3.5);
        canvas.ensureSpace(32.0);
        var baseY = canvas.getY() + 10.0;
        canvas.drawText(exp.jobTitle || '', leftX, baseY, 'F2', 10.4, PDF_COLORS.TEXT_DARK);

        var dateStr = formatPdfDateSpan_(exp.startDate, exp.endDate, exp.isCurrent);
        if (dateStr) {
          var dw = measurePdfTextWidth_(dateStr, dateFont, 9.5);
          canvas.drawText(dateStr, rightX - dw, baseY, dateFont, 9.5, dateColor);
        }
        canvas.setY(baseY + 2.8);

        var subParts = [exp.companyName || ''];
        if (exp.location) subParts.push(exp.location);
        var subText = subParts.filter(Boolean).join(' \u00B7 ');
        if (subText) {
          var subY = canvas.getY() + 9.8;
          canvas.drawText(subText, leftX, subY, 'F3', 9.8, PDF_COLORS.MUTED_GRAY);
          canvas.setY(subY + 2.8);
        }

        var bullets = [].concat(exp.responsibilities || []).concat(exp.achievements || []);
        drawBulletList(bullets);
      });
    } else if (section.sectionKey === 'projects') {
      section.items.forEach(function (proj, idx) {
        if (idx > 0) canvas.addY(4.0);
        canvas.ensureSpace(34.0);
        var baseY = canvas.getY() + 10.0;
        canvas.drawText(proj.title || '', leftX, baseY, 'F2', 10.4, PDF_COLORS.TEXT_DARK);

        if (tpl.showProjectDates) {
          var pDate = formatPdfDateSpan_(proj.startDate, proj.endDate, proj.isOngoing);
          if (pDate) {
            var pdw = measurePdfTextWidth_(pDate, 'F3', 9.5);
            canvas.drawText(pDate, rightX - pdw, baseY, 'F3', 9.5, PDF_COLORS.MUTED_GRAY);
          }
        }
        canvas.setY(baseY + 2.8);

        // Tech & Project Links line
        var techList = Array.isArray(proj.technologies) ? proj.technologies.join(', ') : '';
        var subSpans = [];
        if (techList) {
          subSpans.push({ text: 'Tech: ' + techList, font: 'F3', size: 9.5, color: PDF_COLORS.MUTED_GRAY });
        }
        if (mode === 'soft') {
          if (proj.githubUrl) {
            if (subSpans.length > 0) subSpans.push({ text: '  |  ', font: 'F3', size: 9.5, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: 'GitHub', font: 'F3', size: 9.5, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(proj.githubUrl) });
          }
          if (proj.liveDemoUrl) {
            if (subSpans.length > 0) subSpans.push({ text: '  |  ', font: 'F3', size: 9.5, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: 'Live Demo', font: 'F3', size: 9.5, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(proj.liveDemoUrl) });
          }
        } else {
          if (proj.githubUrl) {
            if (subSpans.length > 0) subSpans.push({ text: '  |  ', font: 'F3', size: 9.1, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: 'GitHub: ', font: 'F2', size: 8.9, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: stripProtocolForDisplay_(proj.githubUrl), font: 'F1', size: 8.9, color: PDF_COLORS.ACCENT_BLUE });
          }
          if (proj.liveDemoUrl) {
            if (subSpans.length > 0) subSpans.push({ text: '  |  ', font: 'F3', size: 9.1, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: 'Live: ', font: 'F2', size: 8.9, color: PDF_COLORS.MUTED_GRAY });
            subSpans.push({ text: stripProtocolForDisplay_(proj.liveDemoUrl), font: 'F1', size: 8.9, color: PDF_COLORS.ACCENT_BLUE });
          }
        }

        if (subSpans.length > 0) {
          var wrappedSub = wrapInlineSpans_(subSpans, contentW);
          wrappedSub.forEach(function (ln) {
            canvas.ensureSpace(12.5);
            var sy = canvas.getY() + 9.5;
            drawInlineSpans(ln, leftX, sy);
            canvas.setY(sy + 2.8);
          });
        }

        var pBullets = (proj.bullets && proj.bullets.length > 0)
          ? proj.bullets
          : (proj.description ? [proj.description] : []);
        drawBulletList(pBullets);
      });
    } else if (section.sectionKey === 'education') {
      section.items.forEach(function (edu, idx) {
        if (idx > 0) canvas.addY(2.5);
        canvas.ensureSpace(26.0);
        var baseY = canvas.getY() + 10.0;
        var degTitle = edu.degree + (edu.specialization ? ' (' + edu.specialization + ')' : '');
        canvas.drawText(degTitle, leftX, baseY, 'F2', 10.4, PDF_COLORS.TEXT_DARK);

        var yrSpan = formatPdfDateSpan_(edu.startYear, edu.passingYear, false);
        if (yrSpan) {
          var yw = measurePdfTextWidth_(yrSpan, dateFont, 9.5);
          canvas.drawText(yrSpan, rightX - yw, baseY, dateFont, 9.5, dateColor);
        }
        canvas.setY(baseY + 2.6);

        var instParts = [];
        if (edu.institution) instParts.push(edu.institution);
        if (edu.universityOrBoard) instParts.push(edu.universityOrBoard);
        var instLine = instParts.join(', ');
        if (edu.scoreValue) {
          instLine += (instLine ? ' \u00B7 ' : '') + (edu.scoreType ? edu.scoreType + ': ' : '') + edu.scoreValue;
        }
        if (edu.additionalDetails) {
          instLine += (instLine ? ' \u00B7 ' : '') + edu.additionalDetails;
        }
        if (instLine) {
          var wrappedEdu = wrapPdfLines_(instLine, 'F3', 9.8, contentW);
          wrappedEdu.forEach(function (ln) {
            canvas.ensureSpace(12.5);
            var ey = canvas.getY() + 9.8;
            canvas.drawText(ln, leftX, ey, 'F3', 9.8, PDF_COLORS.MUTED_GRAY);
            canvas.setY(ey + 2.8);
          });
        }
      });
    } else if (section.sectionKey === 'achievements') {
      section.items.forEach(function (ach, idx) {
        if (idx > 0) canvas.addY(3.0);
        canvas.ensureSpace(26.0);
        var baseY = canvas.getY() + 10.0;
        var heading = ach.title + (ach.organization ? ' | ' + ach.organization : '');
        canvas.drawText(heading, leftX, baseY, 'F2', 10.4, PDF_COLORS.TEXT_DARK);
        if (ach.date) {
          var aw = measurePdfTextWidth_(ach.date, 'F3', 9.8);
          canvas.drawText(ach.date, rightX - aw, baseY, 'F3', 9.8, PDF_COLORS.MUTED_GRAY);
        }
        canvas.setY(baseY + 2.8);

        var aBullets = (ach.bullets && ach.bullets.length > 0)
          ? ach.bullets
          : (ach.description ? [ach.description] : []);
        drawBulletList(aBullets);

        if (ach.url) {
          var linkLine = mode === 'soft'
            ? [{ text: 'Reference Link', font: 'F3', size: 9.0, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(ach.url) }]
            : [{ text: 'Link: ' + stripProtocolForDisplay_(ach.url), font: 'F1', size: 8.8, color: PDF_COLORS.ACCENT_BLUE }];
          canvas.ensureSpace(12.5);
          var ly = canvas.getY() + 9.2;
          drawInlineSpans(linkLine, leftX + 36.0, ly);
          canvas.setY(ly + 2.5);
        }
      });
    } else if (section.sectionKey === 'certifications') {
      var bulletX = leftX + 18.0;
      var textX = leftX + 36.0;
      var cWidth = rightX - textX;
      section.items.forEach(function (cert) {
        var hasIssuer = cert.issuingOrganization &&
          String(cert.name || '').toLowerCase().indexOf(String(cert.issuingOrganization).toLowerCase()) === -1;
        var certLabel = cert.name + (hasIssuer ? ' \u2013 ' + cert.issuingOrganization : '');
        var spans = [{ text: certLabel, font: 'F1', size: 9.8, color: PDF_COLORS.TEXT_DARK }];
        if (cert.verificationUrl && tpl.showCertificateVerifyLink !== false) {
          if (mode === 'soft') {
            spans.push({ text: ' (', font: 'F1', size: 9.8, color: PDF_COLORS.MUTED_GRAY });
            spans.push({ text: 'Verify', font: 'F1', size: 9.8, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(cert.verificationUrl) });
            spans.push({ text: ')', font: 'F1', size: 9.8, color: PDF_COLORS.MUTED_GRAY });
          } else {
            spans.push({ text: ' \u2014 Verify: ', font: 'F1', size: 8.9, color: PDF_COLORS.MUTED_GRAY });
            spans.push({ text: stripProtocolForDisplay_(cert.verificationUrl), font: 'F1', size: 8.9, color: PDF_COLORS.ACCENT_BLUE });
          }
        }
        var lines = wrapInlineSpans_(spans, cWidth);
        canvas.ensureSpace(12.8 * Math.min(lines.length, 2));
        var baseY = canvas.getY() + 9.8;
        canvas.drawText('\u2022', bulletX, baseY, 'F4', 9.8, PDF_COLORS.TEXT_DARK);
        lines.forEach(function (ln, li) {
          if (li > 0 && canvas.ensureSpace(12.6)) {
            baseY = canvas.getY() + 9.8;
          }
          drawInlineSpans(ln, textX, baseY);
          baseY += 12.6;
        });
        canvas.setY(baseY - 9.8 + 1.2);
      });
    } else {
      // Custom sections
      section.items.forEach(function (item, idx) {
        if (idx > 0) canvas.addY(2.5);
        canvas.ensureSpace(24.0);
        var baseY = canvas.getY() + 10.0;
        canvas.drawText(item.title || '', leftX, baseY, 'F2', 10.2, PDF_COLORS.TEXT_DARK);
        if (item.dateRange) {
          var cw = measurePdfTextWidth_(item.dateRange, 'F3', 9.5);
          canvas.drawText(item.dateRange, rightX - cw, baseY, 'F3', 9.5, PDF_COLORS.MUTED_GRAY);
        }
        canvas.setY(baseY + 2.6);
        if (item.subtitle) {
          var sy = canvas.getY() + 9.5;
          canvas.drawText(item.subtitle, leftX, sy, 'F3', 9.5, PDF_COLORS.MUTED_GRAY);
          canvas.setY(sy + 2.6);
        }
        if (item.bullets && item.bullets.length > 0) {
          drawBulletList(item.bullets);
        } else if (item.description) {
          var dLines = wrapPdfLines_(item.description, 'F1', 9.7, contentW);
          dLines.forEach(function (ln) {
            canvas.ensureSpace(12.5);
            var dy = canvas.getY() + 9.5;
            canvas.drawText(ln, leftX, dy, 'F1', 9.7, PDF_COLORS.TEXT_DARK);
            canvas.setY(dy + 2.8);
          });
        }
        if (item.url) {
          var uSpans = mode === 'soft'
            ? [{ text: 'Link', font: 'F3', size: 9.0, color: PDF_COLORS.LINK_BLUE, underline: true, url: ensureHttpScheme_(item.url) }]
            : [{ text: 'URL: ' + stripProtocolForDisplay_(item.url), font: 'F1', size: 8.8, color: PDF_COLORS.ACCENT_BLUE }];
          canvas.ensureSpace(12.5);
          var uy = canvas.getY() + 9.2;
          drawInlineSpans(uSpans, leftX, uy);
          canvas.setY(uy + 2.5);
        }
      });
    }
  });

  return serializePdfDocument_(canvas, {
    title: (personal.fullName || 'Resume') + ' - ' + (renderModel.targetRole || 'Resume'),
    author: personal.fullName || 'Resume Studio'
  });
}

/**
 * Secondary optional Google Docs engine (supports arbitrary Unicode/Devanagari scripts).
 */
function renderResumeViaGoogleDocs_(renderModel, exportMode, fileName) {
  var mode = exportMode === 'hard' ? 'hard' : 'soft';
  var tpl = renderModel.templateConfig || DEFAULT_TEMPLATE_CONFIG;
  var personal = renderModel.personal || {};
  var doc = DocumentApp.create(fileName.replace(/\.pdf$/i, '') + '_TMP');
  var body = doc.getBody();
  var isA4 = String(tpl.paperSize || '').toLowerCase() === 'a4';
  body.setPageWidth(isA4 ? 595.28 : 612);
  body.setPageHeight(isA4 ? 841.89 : 792);
  body.setMarginTop(26);
  body.setMarginBottom(32);
  body.setMarginLeft(35);
  body.setMarginRight(35);

  var nameP = body.appendParagraph(String(personal.fullName || 'YOUR NAME').toUpperCase());
  nameP.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  nameP.setSpacingBefore(0);
  nameP.setSpacingAfter(2);
  nameP.editAsText().setFontFamily('Times New Roman').setFontSize(18).setBold(true).setForegroundColor('#1a1a1a');

  if (personal.headline) {
    var headP = body.appendParagraph(personal.headline);
    headP.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    headP.setSpacingBefore(0);
    headP.setSpacingAfter(2);
    headP.editAsText().setFontFamily('Carlito').setFontSize(11).setBold(true).setForegroundColor('#1f6fb2');
  }

  var contactRows = buildContactSpansForMode_(personal, mode, tpl);
  contactRows.forEach(function (spans) {
    var p = body.appendParagraph('');
    p.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    p.setSpacingBefore(0);
    p.setSpacingAfter(2);
    spans.forEach(function (sp) {
      var t = p.appendText(sp.text);
      t.setFontFamily('Times New Roman').setFontSize(sp.size || 9).setForegroundColor(sp.underline ? '#0563c1' : '#555555');
      if (sp.underline) t.setUnderline(true);
      if (sp.url) t.setLinkUrl(sp.url);
    });
  });

  (renderModel.sections || []).forEach(function (section) {
    var hP = body.appendParagraph(String(section.title || '').toUpperCase());
    hP.setSpacingBefore(8);
    hP.setSpacingAfter(1);
    hP.editAsText().setFontFamily('Carlito').setFontSize(11).setBold(true).setForegroundColor('#1f6fb2');

    var hr = body.appendHorizontalRule();
    var hrP = hr.getParent().asParagraph();
    hrP.setSpacingBefore(0);
    hrP.setSpacingAfter(3);

    section.items.forEach(function (item) {
      if (section.sectionKey === 'skills') {
        var active = (item.skills || []).filter(function (s) { return s.included !== false; }).map(function (s) { return s.name; });
        if (active.length === 0) return;
        var sp = body.appendParagraph('');
        sp.setSpacingBefore(0);
        sp.setSpacingAfter(2);
        sp.appendText(item.categoryName + ': ').setFontFamily('Carlito').setFontSize(10).setBold(true).setForegroundColor('#1a1a1a');
        sp.appendText(active.join(', ')).setFontFamily('Carlito').setFontSize(10).setBold(false).setForegroundColor('#1a1a1a');
      } else if (section.sectionKey === 'certifications') {
        var cp = body.appendParagraph('\u2022  ' + item.name + (item.issuingOrganization ? ' \u2013 ' + item.issuingOrganization : ''));
        cp.setIndentStart(36);
        cp.setIndentFirstLine(18);
        cp.setSpacingBefore(0);
        cp.setSpacingAfter(2);
        cp.editAsText().setFontFamily('Carlito').setFontSize(10).setForegroundColor('#1a1a1a');
        if (item.verificationUrl) {
          if (mode === 'soft') {
            cp.appendText(' (').setFontFamily('Carlito').setFontSize(10).setForegroundColor('#555555');
            cp.appendText('Verify').setFontFamily('Carlito').setFontSize(10).setForegroundColor('#0563c1').setUnderline(true).setLinkUrl(ensureHttpScheme_(item.verificationUrl));
            cp.appendText(')').setFontFamily('Carlito').setFontSize(10).setForegroundColor('#555555');
          } else {
            cp.appendText(' \u2014 Verify: ' + stripProtocolForDisplay_(item.verificationUrl)).setFontFamily('Carlito').setFontSize(9).setForegroundColor('#1f6fb2');
          }
        }
      } else {
        var titleStr = item.jobTitle || item.title || item.degree || '';
        var dateStr = section.sectionKey === 'experience'
          ? formatPdfDateSpan_(item.startDate, item.endDate, item.isCurrent)
          : (section.sectionKey === 'education'
            ? formatPdfDateSpan_(item.startYear, item.passingYear, false)
            : (item.date || item.dateRange || ''));
        if (section.sectionKey === 'achievements' && item.organization) {
          titleStr += ' | ' + item.organization;
        }
        var tbl = body.appendTable([[titleStr, dateStr || '']]);
        tbl.setBorderWidth(0);
        var r = tbl.getRow(0);
        r.getCell(0).setPaddingTop(1).setPaddingBottom(0).setPaddingLeft(0).setPaddingRight(0)
          .editAsText().setFontFamily('Carlito').setFontSize(10.5).setBold(true).setForegroundColor('#1a1a1a');
        var c1 = r.getCell(1).setPaddingTop(1).setPaddingBottom(0).setPaddingLeft(0).setPaddingRight(0);
        c1.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.RIGHT);
        c1.editAsText().setFontFamily('Carlito').setFontSize(10).setItalic(true).setForegroundColor('#555555');

        var bullets = item.responsibilities || item.bullets || [];
        bullets.forEach(function (b) {
          var bp = body.appendParagraph('\u2022  ' + b);
          bp.setIndentStart(36).setIndentFirstLine(18).setSpacingBefore(0).setSpacingAfter(2);
          bp.editAsText().setFontFamily('Carlito').setFontSize(10).setForegroundColor('#1a1a1a');
        });
      }
    });
  });

  // Remove initial blank paragraph if present
  try {
    if (body.getNumChildren() > 1 && body.getChild(0).asParagraph().getText() === '') {
      body.removeChild(body.getChild(0));
    }
  } catch (ignore) {}

  doc.saveAndClose();
  var docFile = DriveApp.getFileById(doc.getId());
  var pdfBlob = docFile.getAs(MimeType.PDF).setName(fileName);
  docFile.setTrashed(true);
  return pdfBlob;
}

function buildGeneratedPdfFilename_(renderModel, exportMode, versionNumber, companyName) {
  var namePart = sanitizeFilenamePart_(renderModel.personal.fullName, 'Candidate');
  var rolePart = sanitizeFilenamePart_(renderModel.targetRole || renderModel.profileName, 'Resume');
  var compPart = companyName ? '_' + sanitizeFilenamePart_(companyName, '') : '';
  var modePart = exportMode === 'hard' ? '_HardCopy' : '_SoftCopy';
  return namePart + '_' + rolePart + compPart + modePart + '_v' + versionNumber + '_Resume.pdf';
}

function generateAndSaveResumePdf_(payload, actor) {
  assertRequired_(payload.profileId, 'Profile ID');
  var exportMode = payload.exportType === 'hard' ? 'hard' : 'soft';

  // Ensure latest draft edits are persisted cleanly before generating
  var ws;
  if (payload.draft) {
    var draftToSave = deepClone_(payload.draft);
    draftToSave.profileId = payload.profileId;
    saveResumeDraft_(draftToSave, actor);
  }
  ws = getOrCreateResumeWorkspace_(payload.profileId);

  var renderModel = resolveDraftToRenderModel_(ws.profile, ws.draft, ws.master.personalInfo);
  var companyName = sanitizeStr_(payload.companyName || ws.draft.companyName, 140);
  var jobTitle = sanitizeStr_(payload.jobTitle || ws.draft.jobTitle || ws.profile.targetRole, 140);
  var resumeName = sanitizeStr_(payload.resumeName, 180) || (renderModel.profileName + (companyName ? ' - ' + companyName : ''));

  // Determine next version number for this profile
  var existingVersions = getAllRows_(SHEETS.RESUME_VERSIONS).filter(function (v) {
    return String(v.profileId) === String(ws.profile.id);
  });
  var nextVersion = existingVersions.reduce(function (m, v) {
    return Math.max(m, toNumber_(v.versionNumber, 0));
  }, 0) + 1;

  var fileName = buildGeneratedPdfFilename_(renderModel, exportMode, nextVersion, companyName);
  var pdfEngine = (renderModel.templateConfig && renderModel.templateConfig.pdfEngine) || 'vector';

  var pdfBlob;
  var pageCount = 1;
  if (pdfEngine === 'gdocs') {
    pdfBlob = renderResumeViaGoogleDocs_(renderModel, exportMode, fileName);
  } else {
    var vecResult = renderResumeToVectorPdf_(renderModel, exportMode);
    pageCount = vecResult.pageCount;
    pdfBlob = Utilities.newBlob(vecResult.pdfString, 'application/pdf', fileName);
  }

  var driveFile = saveBlobToDrive_('resumes', pdfBlob, ws.profile.name);
  var base64Pdf = Utilities.base64Encode(pdfBlob.getBytes());
  var now = nowIso_();

  // Extract selected summary lists for ResumeVersions traceability
  var selectedSkills = [];
  var selectedSkillIds = [];
  var selectedProjects = [];
  var selectedProjectIds = [];
  var selectedEducation = [];
  var selectedExperience = [];

  (renderModel.sections || []).forEach(function (sec) {
    if (sec.sectionKey === 'skills') {
      sec.items.forEach(function (c) {
        var names = (c.skills || []).filter(function (s) { return s.included !== false; }).map(function (s) {
          if (s.id) selectedSkillIds.push(s.id);
          return s.name;
        });
        selectedSkills.push({ category: c.categoryName, skills: names });
      });
    } else if (sec.sectionKey === 'projects') {
      sec.items.forEach(function (p) {
        if (p._masterId) selectedProjectIds.push(p._masterId);
        selectedProjects.push({ id: p._masterId || '', title: p.title });
      });
    } else if (sec.sectionKey === 'education') {
      sec.items.forEach(function (e) {
        selectedEducation.push({ id: e._masterId || '', degree: e.degree, institution: e.institution });
      });
    } else if (sec.sectionKey === 'experience') {
      sec.items.forEach(function (ex) {
        selectedExperience.push({ id: ex._masterId || '', jobTitle: ex.jobTitle, companyName: ex.companyName });
      });
    }
  });

  // Save immutable historical snapshot in ResumeVersions
  var versionRecord = insertRow_(SHEETS.RESUME_VERSIONS, {
    id: generateId_('ver'),
    profileId: ws.profile.id,
    draftId: ws.draft.id,
    resumeName: resumeName,
    profileName: ws.profile.name,
    jobTitle: jobTitle,
    companyName: companyName,
    jobDescription: sanitizeStr_(payload.jobDescription || ws.draft.jobDescription, 15000),
    versionNumber: nextVersion,
    exportType: exportMode,
    selectedSkillsJson: safeJsonStringify_(selectedSkills, '[]'),
    selectedProjectsJson: safeJsonStringify_(selectedProjects, '[]'),
    selectedEducationJson: safeJsonStringify_(selectedEducation, '[]'),
    selectedExperienceJson: safeJsonStringify_(selectedExperience, '[]'),
    fullSnapshotJson: safeJsonStringify_({
      renderModel: renderModel,
      draftSnapshot: ws.draft
    }),
    pdfFileId: driveFile.fileId,
    pdfFileName: driveFile.fileName,
    generatedDate: now,
    status: 'active'
  });

  var genRecord = insertRow_(SHEETS.GENERATED_RESUMES, {
    id: generateId_('gen'),
    versionId: versionRecord.id,
    profileId: ws.profile.id,
    resumeName: resumeName,
    profileName: ws.profile.name,
    jobTitle: jobTitle,
    companyName: companyName,
    exportType: exportMode,
    versionNumber: nextVersion,
    pdfFileId: driveFile.fileId,
    pdfFileName: driveFile.fileName,
    fileSizeBytes: driveFile.sizeBytes,
    pageCount: pageCount,
    generatedDate: now,
    status: 'active'
  });

  incrementSkillUsage_(selectedSkillIds);
  incrementProjectUsage_(selectedProjectIds);
  logActivity_('GENERATE_PDF', 'GeneratedResume', genRecord.id, 'Generated ' + exportMode + ' copy PDF: ' + driveFile.fileName, actor);

  return {
    fileId: driveFile.fileId,
    fileName: driveFile.fileName,
    mimeType: 'application/pdf',
    sizeBytes: driveFile.sizeBytes,
    pageCount: pageCount,
    exportType: exportMode,
    versionNumber: nextVersion,
    base64Pdf: base64Pdf,
    versionRecord: hydrateResumeVersion_(versionRecord),
    generatedRecord: hydrateGeneratedResume_(genRecord)
  };
}

function hydrateResumeVersion_(row) {
  return {
    id: row.id,
    profileId: row.profileId,
    draftId: row.draftId,
    resumeName: sanitizeStr_(row.resumeName, 180),
    profileName: sanitizeStr_(row.profileName, 120),
    jobTitle: sanitizeStr_(row.jobTitle, 140),
    companyName: sanitizeStr_(row.companyName, 140),
    jobDescription: sanitizeStr_(row.jobDescription, 15000),
    versionNumber: toNumber_(row.versionNumber, 1),
    exportType: row.exportType || 'soft',
    selectedSkills: safeJsonParse_(row.selectedSkillsJson, []),
    selectedProjects: safeJsonParse_(row.selectedProjectsJson, []),
    selectedEducation: safeJsonParse_(row.selectedEducationJson, []),
    selectedExperience: safeJsonParse_(row.selectedExperienceJson, []),
    fullSnapshot: safeJsonParse_(row.fullSnapshotJson, {}),
    pdfFileId: row.pdfFileId || '',
    pdfFileName: row.pdfFileName || '',
    generatedDate: row.generatedDate || row.createdAt || '',
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function hydrateGeneratedResume_(row) {
  return {
    id: row.id,
    versionId: row.versionId,
    profileId: row.profileId,
    resumeName: sanitizeStr_(row.resumeName, 180),
    profileName: sanitizeStr_(row.profileName, 120),
    jobTitle: sanitizeStr_(row.jobTitle, 140),
    companyName: sanitizeStr_(row.companyName, 140),
    exportType: row.exportType || 'soft',
    versionNumber: toNumber_(row.versionNumber, 1),
    pdfFileId: row.pdfFileId || '',
    pdfFileName: row.pdfFileName || '',
    fileSizeBytes: toNumber_(row.fileSizeBytes, 0),
    pageCount: toNumber_(row.pageCount, 1),
    generatedDate: row.generatedDate || row.createdAt || ''
  };
}

function getResumeHistoryList_() {
  var versions = getAllRows_(SHEETS.RESUME_VERSIONS).map(hydrateResumeVersion_);
  var generated = getAllRows_(SHEETS.GENERATED_RESUMES).map(hydrateGeneratedResume_);
  var genByVerId = {};
  generated.forEach(function (g) { genByVerId[g.versionId] = g; });

  return versions.map(function (v) {
    v.generatedMeta = genByVerId[v.id] || null;
    return v;
  }).sort(function (a, b) {
    return String(b.generatedDate || '').localeCompare(String(a.generatedDate || ''));
  });
}

function regeneratePdfFromVersion_(versionId, exportTypeOverride, actor) {
  assertRequired_(versionId, 'Version ID');
  var vRow = findRowById_(SHEETS.RESUME_VERSIONS, versionId);
  if (!vRow) throw createValidationError_('Resume version not found.');
  var ver = hydrateResumeVersion_(vRow);
  var renderModel = ver.fullSnapshot && ver.fullSnapshot.renderModel ? ver.fullSnapshot.renderModel : null;
  if (!renderModel) throw createValidationError_('Historical snapshot data missing for this version.');

  var mode = exportTypeOverride === 'hard' ? 'hard' : (exportTypeOverride === 'soft' ? 'soft' : ver.exportType);
  var nextVer = getAllRows_(SHEETS.RESUME_VERSIONS).filter(function (r) {
    return String(r.profileId) === String(ver.profileId);
  }).reduce(function (m, r) { return Math.max(m, toNumber_(r.versionNumber, 0)); }, 0) + 1;

  var fileName = buildGeneratedPdfFilename_(renderModel, mode, nextVer, ver.companyName);
  var vecResult = renderResumeToVectorPdf_(renderModel, mode);
  var pdfBlob = Utilities.newBlob(vecResult.pdfString, 'application/pdf', fileName);
  var driveFile = saveBlobToDrive_('resumes', pdfBlob, ver.profileName);
  var now = nowIso_();

  var newVer = insertRow_(SHEETS.RESUME_VERSIONS, {
    id: generateId_('ver'),
    profileId: ver.profileId,
    draftId: ver.draftId,
    resumeName: ver.resumeName + ' (Regenerated)',
    profileName: ver.profileName,
    jobTitle: ver.jobTitle,
    companyName: ver.companyName,
    jobDescription: ver.jobDescription,
    versionNumber: nextVer,
    exportType: mode,
    selectedSkillsJson: safeJsonStringify_(ver.selectedSkills),
    selectedProjectsJson: safeJsonStringify_(ver.selectedProjects),
    selectedEducationJson: safeJsonStringify_(ver.selectedEducation),
    selectedExperienceJson: safeJsonStringify_(ver.selectedExperience),
    fullSnapshotJson: safeJsonStringify_(ver.fullSnapshot),
    pdfFileId: driveFile.fileId,
    pdfFileName: driveFile.fileName,
    generatedDate: now,
    status: 'active'
  });

  var newGen = insertRow_(SHEETS.GENERATED_RESUMES, {
    id: generateId_('gen'),
    versionId: newVer.id,
    profileId: ver.profileId,
    resumeName: newVer.resumeName,
    profileName: ver.profileName,
    jobTitle: ver.jobTitle,
    companyName: ver.companyName,
    exportType: mode,
    versionNumber: nextVer,
    pdfFileId: driveFile.fileId,
    pdfFileName: driveFile.fileName,
    fileSizeBytes: driveFile.sizeBytes,
    pageCount: vecResult.pageCount,
    generatedDate: now,
    status: 'active'
  });

  logActivity_('REGENERATE_PDF', 'ResumeVersion', newVer.id, 'Regenerated historical PDF: ' + driveFile.fileName, actor);
  return {
    fileId: driveFile.fileId,
    fileName: driveFile.fileName,
    base64Pdf: Utilities.base64Encode(pdfBlob.getBytes()),
    versionRecord: hydrateResumeVersion_(newVer),
    generatedRecord: hydrateGeneratedResume_(newGen)
  };
}

function restoreVersionToDraft_(versionId, actor) {
  assertRequired_(versionId, 'Version ID');
  var vRow = findRowById_(SHEETS.RESUME_VERSIONS, versionId);
  if (!vRow) throw createValidationError_('Resume version not found.');
  var ver = hydrateResumeVersion_(vRow);
  var draftSnapshot = ver.fullSnapshot && ver.fullSnapshot.draftSnapshot ? ver.fullSnapshot.draftSnapshot : null;
  if (!draftSnapshot) throw createValidationError_('Cannot restore: draft snapshot missing.');

  var payload = deepClone_(draftSnapshot);
  payload.profileId = ver.profileId;
  payload.draftName = ver.resumeName + ' (Restored v' + ver.versionNumber + ')';
  var restored = saveResumeDraft_(payload, actor);
  logActivity_('RESTORE_VERSION', 'ResumeDraft', restored.id, 'Restored version v' + ver.versionNumber + ' to draft', actor);
  return restored;
}

function renameResumeHistory_(versionId, newName, actor) {
  assertRequired_(versionId, 'Version ID');
  assertRequired_(newName, 'Resume Name');
  var cleanName = sanitizeStr_(newName, 180);
  var updatedVer = updateRow_(SHEETS.RESUME_VERSIONS, versionId, { resumeName: cleanName });
  if (!updatedVer) throw createValidationError_('Resume version not found.');

  var gens = getAllRows_(SHEETS.GENERATED_RESUMES).filter(function (g) {
    return String(g.versionId) === String(versionId);
  });
  gens.forEach(function (g) {
    updateRow_(SHEETS.GENERATED_RESUMES, g.id, { resumeName: cleanName });
  });
  logActivity_('RENAME', 'ResumeVersion', versionId, 'Renamed resume to: ' + cleanName, actor);
  return hydrateResumeVersion_(updatedVer);
}

function deleteResumeHistory_(versionId, alsoDeleteDriveFile, actor) {
  assertRequired_(versionId, 'Version ID');
  var vRow = findRowById_(SHEETS.RESUME_VERSIONS, versionId);
  if (!vRow) throw createValidationError_('Resume version not found.');

  if (alsoDeleteDriveFile && vRow.pdfFileId) {
    trashDriveFile_(vRow.pdfFileId);
  }
  deleteRowsWhere_(SHEETS.GENERATED_RESUMES, function (g) {
    return String(g.versionId) === String(versionId);
  });
  deleteRow_(SHEETS.RESUME_VERSIONS, versionId, true);
  logActivity_('DELETE', 'ResumeVersion', versionId, 'Deleted resume history entry: ' + vRow.resumeName, actor);
  return { deletedId: versionId };
}


// ============================================================================
// FILE: PersonalInfo.gs
// ============================================================================

/**
 * PersonalInfo.gs
 * Centralized Personal Information management reusable across all resume profiles.
 */

function hydratePersonalInfo_(row) {
  if (!row) {
    return {
      id: '',
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      portfolioUrl: '',
      linkedinUrl: '',
      githubUrl: '',
      websiteUrl: '',
      otherLinks: [],
      summary: '',
      hiddenOptionalFields: [],
      createdAt: '',
      updatedAt: ''
    };
  }
  return {
    id: row.id,
    fullName: sanitizeStr_(row.fullName, 120),
    headline: sanitizeStr_(row.headline, 200),
    email: sanitizeStr_(row.email, 150),
    phone: sanitizeStr_(row.phone, 50),
    location: sanitizeStr_(row.location, 150),
    portfolioUrl: sanitizeStr_(row.portfolioUrl, 400),
    linkedinUrl: sanitizeStr_(row.linkedinUrl, 400),
    githubUrl: sanitizeStr_(row.githubUrl, 400),
    websiteUrl: sanitizeStr_(row.websiteUrl, 400),
    otherLinks: safeJsonParse_(row.otherLinksJson, []),
    summary: sanitizeStr_(row.summary, 3000),
    hiddenOptionalFields: safeJsonParse_(row.hiddenOptionalFieldsJson, []),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getMasterPersonalInfo_() {
  var rows = getAllRows_(SHEETS.PERSONAL_INFO);
  return rows.length > 0 ? hydratePersonalInfo_(rows[0]) : hydratePersonalInfo_(null);
}

function saveMasterPersonalInfo_(payload, actorUsername) {
  validatePersonalInfoPayload_(payload);

  var cleanOtherLinks = Array.isArray(payload.otherLinks)
    ? payload.otherLinks
        .filter(function (l) { return l && l.label && l.url; })
        .map(function (l) {
          return {
            label: sanitizeStr_(l.label, 60),
            url: sanitizeStr_(l.url, 400)
          };
        })
    : [];

  var cleanHidden = Array.isArray(payload.hiddenOptionalFields)
    ? payload.hiddenOptionalFields.map(function (f) { return sanitizeStr_(f, 60); })
    : [];

  var recordPatch = {
    fullName: sanitizeStr_(payload.fullName, 120),
    headline: sanitizeStr_(payload.headline, 200),
    email: sanitizeStr_(payload.email, 150),
    phone: sanitizeStr_(payload.phone, 50),
    location: sanitizeStr_(payload.location, 150),
    portfolioUrl: sanitizeStr_(payload.portfolioUrl, 400),
    linkedinUrl: sanitizeStr_(payload.linkedinUrl, 400),
    githubUrl: sanitizeStr_(payload.githubUrl, 400),
    websiteUrl: sanitizeStr_(payload.websiteUrl, 400),
    otherLinksJson: safeJsonStringify_(cleanOtherLinks, '[]'),
    summary: sanitizeStr_(payload.summary, 3000),
    hiddenOptionalFieldsJson: safeJsonStringify_(cleanHidden, '[]'),
    status: 'active'
  };

  var rows = getAllRows_(SHEETS.PERSONAL_INFO);
  var saved;
  if (rows.length > 0) {
    saved = updateRow_(SHEETS.PERSONAL_INFO, rows[0].id, recordPatch);
  } else {
    recordPatch.id = generateId_('pi');
    saved = insertRow_(SHEETS.PERSONAL_INFO, recordPatch);
  }

  logActivity_('UPDATE', 'PersonalInfo', saved.id, 'Updated personal information', actorUsername);
  return hydratePersonalInfo_(saved);
}


// ============================================================================
// FILE: Projects.gs
// ============================================================================

/**
 * Projects.gs
 * Centralized Projects Library with categories, technologies, bullets,
 * optional Drive project image, featured flags, duplication, and usage tracking.
 */

function hydrateProject_(row) {
  return {
    id: row.id,
    title: sanitizeStr_(row.title, 180),
    description: sanitizeStr_(row.description, 2000),
    bullets: safeJsonParse_(row.bulletsJson, []),
    technologies: safeJsonParse_(row.technologiesJson, []),
    githubUrl: sanitizeStr_(row.githubUrl, 400),
    liveDemoUrl: sanitizeStr_(row.liveDemoUrl, 400),
    startDate: sanitizeStr_(row.startDate, 40),
    endDate: sanitizeStr_(row.endDate, 40),
    isOngoing: toBool_(row.isOngoing, false),
    category: sanitizeStr_(row.category, 80) || 'Web Development',
    role: sanitizeStr_(row.role, 120),
    teamSize: sanitizeStr_(row.teamSize, 40),
    projectStatus: sanitizeStr_(row.projectStatus, 50) || 'Completed',
    keyAchievements: safeJsonParse_(row.keyAchievementsJson, []),
    imageFileId: sanitizeStr_(row.imageFileId, 120),
    imageFileName: sanitizeStr_(row.imageFileName, 160),
    isFeatured: toBool_(row.isFeatured, false),
    usageCount: toNumber_(row.usageCount, 0),
    lastUsedAt: row.lastUsedAt || '',
    sortOrder: toNumber_(row.sortOrder, 0),
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getAllProjects_() {
  return getAllRows_(SHEETS.PROJECTS)
    .map(hydrateProject_)
    .sort(function (a, b) {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return String(b.startDate || '').localeCompare(String(a.startDate || ''));
    });
}

function saveProject_(payload, actor) {
  validateProjectPayload_(payload);

  var bullets = normalizeBulletArray_(payload.bullets);
  var technologies = normalizeStringArray_(payload.technologies);
  var keyAchievements = normalizeBulletArray_(payload.keyAchievements);
  var isOngoing = toBool_(payload.isOngoing, false);

  var imageFileId = sanitizeStr_(payload.imageFileId, 120);
  var imageFileName = sanitizeStr_(payload.imageFileName, 160);

  if (payload.removeImage === true && imageFileId) {
    trashDriveFile_(imageFileId);
    imageFileId = '';
    imageFileName = '';
  }

  if (payload.imageUpload && payload.imageUpload.base64Data) {
    if (imageFileId) trashDriveFile_(imageFileId);
    var uploaded = saveBase64FileToDrive_(
      'projectImages',
      payload.imageUpload.fileName || 'project_image.png',
      payload.imageUpload.mimeType || 'image/png',
      payload.imageUpload.base64Data
    );
    imageFileId = uploaded.fileId;
    imageFileName = uploaded.fileName;
  }

  var existing = getAllRows_(SHEETS.PROJECTS);
  var recordPatch = {
    title: sanitizeStr_(payload.title, 180),
    description: sanitizeStr_(payload.description, 2000),
    bulletsJson: safeJsonStringify_(bullets, '[]'),
    technologiesJson: safeJsonStringify_(technologies, '[]'),
    githubUrl: sanitizeStr_(payload.githubUrl, 400),
    liveDemoUrl: sanitizeStr_(payload.liveDemoUrl, 400),
    startDate: sanitizeStr_(payload.startDate, 40),
    endDate: isOngoing ? '' : sanitizeStr_(payload.endDate, 40),
    isOngoing: isOngoing,
    category: sanitizeStr_(payload.category, 80) || 'Web Development',
    role: sanitizeStr_(payload.role, 120),
    teamSize: sanitizeStr_(payload.teamSize, 40),
    projectStatus: sanitizeStr_(payload.projectStatus, 50) || (isOngoing ? 'In Progress' : 'Completed'),
    keyAchievementsJson: safeJsonStringify_(keyAchievements, '[]'),
    imageFileId: imageFileId,
    imageFileName: imageFileName,
    isFeatured: toBool_(payload.isFeatured, false),
    status: 'active'
  };

  var saved;
  if (payload.id) {
    saved = updateRow_(SHEETS.PROJECTS, payload.id, recordPatch);
    if (!saved) throw createValidationError_('Project not found.');
    logActivity_('UPDATE', 'Project', saved.id, 'Updated project: ' + recordPatch.title, actor);
  } else {
    var maxOrder = existing.reduce(function (m, r) { return Math.max(m, toNumber_(r.sortOrder, 0)); }, 0);
    recordPatch.id = generateId_('prj');
    recordPatch.usageCount = 0;
    recordPatch.lastUsedAt = '';
    recordPatch.sortOrder = maxOrder + 1;
    saved = insertRow_(SHEETS.PROJECTS, recordPatch);
    logActivity_('CREATE', 'Project', saved.id, 'Added project: ' + recordPatch.title, actor);
  }

  return hydrateProject_(saved);
}

function duplicateProject_(projectId, actor) {
  assertRequired_(projectId, 'Project ID');
  var src = findRowById_(SHEETS.PROJECTS, projectId);
  if (!src) throw createValidationError_('Project not found.');
  var hydrated = hydrateProject_(src);
  var copyPayload = {
    title: hydrated.title + ' (Copy)',
    description: hydrated.description,
    bullets: hydrated.bullets,
    technologies: hydrated.technologies,
    githubUrl: hydrated.githubUrl,
    liveDemoUrl: hydrated.liveDemoUrl,
    startDate: hydrated.startDate,
    endDate: hydrated.endDate,
    isOngoing: hydrated.isOngoing,
    category: hydrated.category,
    role: hydrated.role,
    teamSize: hydrated.teamSize,
    projectStatus: hydrated.projectStatus,
    keyAchievements: hydrated.keyAchievements,
    isFeatured: false
  };
  var created = saveProject_(copyPayload, actor);
  logActivity_('DUPLICATE', 'Project', created.id, 'Duplicated project from: ' + hydrated.title, actor);
  return created;
}

function deleteProject_(projectId, actor) {
  assertRequired_(projectId, 'Project ID');
  var existing = findRowById_(SHEETS.PROJECTS, projectId);
  if (!existing) throw createValidationError_('Project not found.');
  if (existing.imageFileId) {
    trashDriveFile_(existing.imageFileId);
  }
  deleteRow_(SHEETS.PROJECTS, projectId, true);
  logActivity_('DELETE', 'Project', projectId, 'Deleted project: ' + existing.title, actor);
  return { deletedId: projectId };
}

function reorderProjects_(orderedIds, actor) {
  if (!Array.isArray(orderedIds)) throw createValidationError_('Invalid project order.');
  var updates = {};
  orderedIds.forEach(function (id, idx) {
    updates[id] = { sortOrder: idx + 1 };
  });
  batchUpdateRows_(SHEETS.PROJECTS, updates);
  logActivity_('REORDER', 'Project', '', 'Reordered projects', actor);
  return getAllProjects_();
}

function incrementProjectUsage_(projectIds) {
  if (!Array.isArray(projectIds) || projectIds.length === 0) return;
  var rows = getAllRows_(SHEETS.PROJECTS);
  var now = nowIso_();
  var updates = {};
  rows.forEach(function (r) {
    if (projectIds.indexOf(r.id) !== -1) {
      updates[r.id] = {
        usageCount: toNumber_(r.usageCount, 0) + 1,
        lastUsedAt: now
      };
    }
  });
  if (Object.keys(updates).length > 0) {
    batchUpdateRows_(SHEETS.PROJECTS, updates);
  }
}


// ============================================================================
// FILE: ResumeBuilder.gs
// ============================================================================

/**
 * ResumeBuilder.gs
 * Master Data + Resume Snapshot/Override isolation architecture and Job Description Analyzer.
 *
 * CRITICAL GUARANTEE:
 * Editing entries inside a resume draft NEVER alters the Master Library or other profiles.
 * Every selected item carries a frozen snapshot + resume-specific overrides + optional masterId.
 * Users can explicitly sync from Master or push resume edits back to Master when desired.
 */

function getMasterLibraryBundle_() {
  var personalInfo = getMasterPersonalInfo_();
  var skillsLib = getSkillsLibrary_();
  var projects = getAllProjects_();
  var education = getAllEducation_();
  var experiences = getAllExperiences_();
  var certifications = getAllCertifications_();
  var achievements = getAllAchievements_();
  var customData = getAllCustomSectionsData_();

  return {
    personalInfo: personalInfo,
    skillCategories: skillsLib.categories,
    skills: skillsLib.skills,
    projects: projects,
    education: education,
    experiences: experiences,
    certifications: certifications,
    achievements: achievements,
    customSections: customData.sections,
    customSectionItems: customData.items
  };
}

function buildSnapshotForMasterItem_(sourceType, masterRecord, skillsByCat) {
  if (sourceType === 'skillCategory') {
    var catSkills = (skillsByCat[masterRecord.id] || []).slice().sort(function (a, b) {
      return a.sortOrder - b.sortOrder;
    });
    return {
      categoryName: masterRecord.name,
      skills: catSkills.map(function (s) {
        return {
          id: s.id,
          name: s.name,
          included: true,
          proficiency: s.proficiency || ''
        };
      })
    };
  }
  if (sourceType === 'project') {
    return {
      title: masterRecord.title,
      description: masterRecord.description,
      bullets: (masterRecord.bullets && masterRecord.bullets.length > 0)
        ? masterRecord.bullets.slice()
        : (masterRecord.description ? [masterRecord.description] : []),
      technologies: (masterRecord.technologies || []).slice(),
      githubUrl: masterRecord.githubUrl || '',
      liveDemoUrl: masterRecord.liveDemoUrl || '',
      startDate: masterRecord.startDate || '',
      endDate: masterRecord.endDate || '',
      isOngoing: !!masterRecord.isOngoing,
      role: masterRecord.role || '',
      category: masterRecord.category || '',
      keyAchievements: (masterRecord.keyAchievements || []).slice()
    };
  }
  if (sourceType === 'education') {
    return {
      degree: masterRecord.degree,
      institution: masterRecord.institution,
      universityOrBoard: masterRecord.universityOrBoard || '',
      specialization: masterRecord.specialization || '',
      startYear: masterRecord.startYear || '',
      passingYear: masterRecord.passingYear || '',
      scoreType: masterRecord.scoreType || 'CGPA',
      scoreValue: masterRecord.scoreValue || '',
      additionalDetails: masterRecord.additionalDetails || ''
    };
  }
  if (sourceType === 'experience') {
    return {
      companyName: masterRecord.companyName,
      jobTitle: masterRecord.jobTitle,
      employmentType: masterRecord.employmentType || 'Internship',
      location: masterRecord.location || '',
      startDate: masterRecord.startDate || '',
      endDate: masterRecord.endDate || '',
      isCurrent: !!masterRecord.isCurrent,
      responsibilities: (masterRecord.responsibilities || []).slice(),
      achievements: (masterRecord.achievements || []).slice(),
      technologies: (masterRecord.technologies || []).slice(),
      companyWebsite: masterRecord.companyWebsite || ''
    };
  }
  if (sourceType === 'certification') {
    return {
      name: masterRecord.name,
      issuingOrganization: masterRecord.issuingOrganization || '',
      issueDate: masterRecord.issueDate || '',
      expiryDate: masterRecord.expiryDate || '',
      credentialId: masterRecord.credentialId || '',
      verificationUrl: masterRecord.verificationUrl || '',
      description: masterRecord.description || ''
    };
  }
  if (sourceType === 'achievement') {
    return {
      category: masterRecord.category || 'Leadership',
      title: masterRecord.title,
      organization: masterRecord.organization || '',
      date: masterRecord.date || '',
      url: masterRecord.url || '',
      description: masterRecord.description || '',
      bullets: (masterRecord.bullets && masterRecord.bullets.length > 0)
        ? masterRecord.bullets.slice()
        : (masterRecord.description ? [masterRecord.description] : [])
    };
  }
  if (sourceType === 'customSectionItem') {
    return {
      sectionId: masterRecord.sectionId,
      title: masterRecord.title,
      subtitle: masterRecord.subtitle || '',
      dateRange: masterRecord.dateRange || '',
      url: masterRecord.url || '',
      description: masterRecord.description || '',
      bullets: (masterRecord.bullets || []).slice()
    };
  }
  return deepClone_(masterRecord);
}

function indexMasterBundle_(master) {
  var skillsByCat = {};
  master.skills.forEach(function (s) {
    if (!skillsByCat[s.categoryId]) skillsByCat[s.categoryId] = [];
    skillsByCat[s.categoryId].push(s);
  });

  var byTypeAndId = {
    skillCategory: {},
    project: {},
    education: {},
    experience: {},
    certification: {},
    achievement: {},
    customSectionItem: {}
  };

  master.skillCategories.forEach(function (c) { byTypeAndId.skillCategory[c.id] = c; });
  master.projects.forEach(function (p) { byTypeAndId.project[p.id] = p; });
  master.education.forEach(function (e) { byTypeAndId.education[e.id] = e; });
  master.experiences.forEach(function (ex) { byTypeAndId.experience[ex.id] = ex; });
  master.certifications.forEach(function (ce) { byTypeAndId.certification[ce.id] = ce; });
  master.achievements.forEach(function (ac) { byTypeAndId.achievement[ac.id] = ac; });
  master.customSectionItems.forEach(function (ci) { byTypeAndId.customSectionItem[ci.id] = ci; });

  return {
    skillsByCat: skillsByCat,
    byTypeAndId: byTypeAndId
  };
}

function buildDefaultSectionConfig_(master, profile) {
  var config = {
    skills: { sectionKey: 'skills', title: 'TECHNICAL SKILLS', enabled: true, type: 'builtin' },
    experience: { sectionKey: 'experience', title: 'INTERNSHIP EXPERIENCE', enabled: true, type: 'builtin' },
    projects: { sectionKey: 'projects', title: 'PROJECTS', enabled: true, type: 'builtin' },
    education: { sectionKey: 'education', title: 'EDUCATION', enabled: true, type: 'builtin' },
    achievements: { sectionKey: 'achievements', title: 'LEADERSHIP', enabled: true, type: 'builtin' },
    certifications: { sectionKey: 'certifications', title: 'CERTIFICATIONS', enabled: true, type: 'builtin' }
  };

  master.customSections.forEach(function (cs) {
    var key = 'custom_' + cs.id;
    config[key] = {
      sectionKey: key,
      customSectionId: cs.id,
      title: String(cs.title || '').toUpperCase(),
      enabled: false,
      type: 'custom'
    };
  });

  return config;
}

function buildInitialItemsFromMaster_(master, idx) {
  var items = [];
  var pushTyped = function (sourceType, sectionKey, list, defaultIncludeFn) {
    list.forEach(function (rec, orderIdx) {
      items.push({
        entryId: generateId_('ent'),
        sectionKey: sectionKey,
        sourceType: sourceType,
        masterId: rec.id,
        included: defaultIncludeFn ? !!defaultIncludeFn(rec) : true,
        sortOrder: orderIdx + 1,
        snapshot: buildSnapshotForMasterItem_(sourceType, rec, idx.skillsByCat),
        overrides: {},
        hasLocalEdits: false,
        masterUpdatedAt: rec.updatedAt || '',
        masterChanged: false,
        masterDeleted: false
      });
    });
  };

  pushTyped('skillCategory', 'skills', master.skillCategories, function () { return true; });
  pushTyped('experience', 'experience', master.experiences, function () { return true; });
  pushTyped('project', 'projects', master.projects, function () { return true; });
  pushTyped('education', 'education', master.education, function (e) { return e.isVisibleByDefault !== false; });
  pushTyped('achievement', 'achievements', master.achievements, function () { return true; });
  pushTyped('certification', 'certifications', master.certifications, function () { return true; });

  master.customSections.forEach(function (cs) {
    var sectionKey = 'custom_' + cs.id;
    var csItems = master.customSectionItems.filter(function (ci) {
      return String(ci.sectionId) === String(cs.id);
    });
    pushTyped('customSectionItem', sectionKey, csItems, function () { return !!cs.isEnabled; });
  });

  return items;
}

/**
 * Reconciles a draft with current Master Library WITHOUT overwriting any existing
 * resume-specific snapshot or override. Only appends newly created Master items as
 * unselected (`included: false`) and flags `masterChanged` / `masterDeleted`.
 */
function reconcileDraftWithMaster_(draftObj, master) {
  var idx = indexMasterBundle_(master);
  var sectionConfig = Object.assign(buildDefaultSectionConfig_(master), draftObj.sectionConfig || {});
  var sectionOrder = Array.isArray(draftObj.sectionOrder) && draftObj.sectionOrder.length > 0
    ? draftObj.sectionOrder.slice()
    : DEFAULT_SECTION_ORDER.slice();

  // Ensure new custom sections appear in sectionOrder if not present yet
  Object.keys(sectionConfig).forEach(function (k) {
    if (sectionOrder.indexOf(k) === -1) {
      sectionOrder.push(k);
    }
  });

  var items = Array.isArray(draftObj.itemsSnapshot) ? deepClone_(draftObj.itemsSnapshot) : [];
  var isDraftCurrentlyEmpty = items.length === 0;
  var existingMasterPairs = {};

  items.forEach(function (it) {
    if (it.masterId) {
      existingMasterPairs[it.sourceType + ':' + it.masterId] = true;
      var masterRec = idx.byTypeAndId[it.sourceType] ? idx.byTypeAndId[it.sourceType][it.masterId] : null;
      if (!masterRec) {
        it.masterDeleted = true;
        it.masterChanged = false;
      } else {
        it.masterDeleted = false;
        it.masterChanged = !!(masterRec.updatedAt && it.masterUpdatedAt && masterRec.updatedAt !== it.masterUpdatedAt);

        // Keep skill list inside an existing skillCategory synchronized when Master Skills change
        if (it.sourceType === 'skillCategory') {
          var masterCatSkills = (idx.skillsByCat[it.masterId] || []).slice().sort(function (a, b) {
            return a.sortOrder - b.sortOrder;
          });
          var snapSkills = (it.snapshot && Array.isArray(it.snapshot.skills)) ? it.snapshot.skills : [];
          var knownSnapIds = {};
          snapSkills.forEach(function (s) { knownSnapIds[String(s.id)] = s; });

          var prevIncludedMap = {};
          snapSkills.forEach(function (s) { prevIncludedMap[String(s.id)] = s.included !== false; });
          if (it.overrides && Array.isArray(it.overrides.skills)) {
            it.overrides.skills.forEach(function (s) { prevIncludedMap[String(s.id)] = s.included !== false; });
          }

          var brandNewSkills = [];
          masterCatSkills.forEach(function (ms) {
            if (!knownSnapIds[String(ms.id)]) {
              brandNewSkills.push({
                id: ms.id,
                name: ms.name,
                included: isDraftCurrentlyEmpty,
                proficiency: ms.proficiency || ''
              });
            }
          });

          it.snapshot = it.snapshot || { categoryName: masterRec.name, skills: [] };
          it.snapshot.skills = masterCatSkills.map(function (ms) {
            return {
              id: ms.id,
              name: ms.name,
              included: knownSnapIds[String(ms.id)] ? (prevIncludedMap[String(ms.id)] !== false) : isDraftCurrentlyEmpty,
              proficiency: ms.proficiency || ''
            };
          });

          if (it.overrides && Array.isArray(it.overrides.skills) && brandNewSkills.length > 0) {
            var ovKnown = {};
            it.overrides.skills.forEach(function (s) { ovKnown[String(s.id)] = true; });
            brandNewSkills.forEach(function (ns) {
              if (!ovKnown[String(ns.id)]) it.overrides.skills.push(deepClone_(ns));
            });
          }
        }
      }
    }
  });

  var appendIfNew = function (sourceType, sectionKey, list, defaultIncludeFn) {
    var maxOrder = items.reduce(function (m, x) {
      return x.sectionKey === sectionKey ? Math.max(m, toNumber_(x.sortOrder, 0)) : m;
    }, 0);

    list.forEach(function (rec) {
      var pair = sourceType + ':' + rec.id;
      if (!existingMasterPairs[pair]) {
        maxOrder++;
        items.push({
          entryId: generateId_('ent'),
          sectionKey: sectionKey,
          sourceType: sourceType,
          masterId: rec.id,
          included: isDraftCurrentlyEmpty ? (defaultIncludeFn ? !!defaultIncludeFn(rec) : true) : false,
          sortOrder: maxOrder,
          snapshot: buildSnapshotForMasterItem_(sourceType, rec, idx.skillsByCat),
          overrides: {},
          hasLocalEdits: false,
          masterUpdatedAt: rec.updatedAt || '',
          masterChanged: false,
          masterDeleted: false
        });
      }
    });
  };

  appendIfNew('skillCategory', 'skills', master.skillCategories);
  appendIfNew('experience', 'experience', master.experiences);
  appendIfNew('project', 'projects', master.projects);
  appendIfNew('education', 'education', master.education, function (e) { return e.isVisibleByDefault !== false; });
  appendIfNew('achievement', 'achievements', master.achievements);
  appendIfNew('certification', 'certifications', master.certifications);
  master.customSections.forEach(function (cs) {
    var csItems = master.customSectionItems.filter(function (ci) {
      return String(ci.sectionId) === String(cs.id);
    });
    appendIfNew('customSectionItem', 'custom_' + cs.id, csItems, function () { return !!cs.isEnabled; });
  });

  draftObj.sectionOrder = sectionOrder;
  draftObj.sectionConfig = sectionConfig;
  draftObj.itemsSnapshot = items;
  return draftObj;
}

function hydrateResumeDraft_(row) {
  return {
    id: row.id,
    profileId: row.profileId,
    draftName: sanitizeStr_(row.draftName, 150),
    jobTitle: sanitizeStr_(row.jobTitle, 150),
    companyName: sanitizeStr_(row.companyName, 150),
    jobDescription: sanitizeStr_(row.jobDescription, 15000),
    personalOverride: safeJsonParse_(row.personalOverrideJson, {}),
    sectionOrder: safeJsonParse_(row.sectionOrderJson, DEFAULT_SECTION_ORDER.slice()),
    sectionConfig: safeJsonParse_(row.sectionConfigJson, {}),
    itemsSnapshot: safeJsonParse_(row.itemsSnapshotJson, []),
    lastSavedAt: row.lastSavedAt || row.updatedAt || '',
    createdAt: row.createdAt || '',
    updatedAt: row.updatedAt || ''
  };
}

function getOrCreateResumeWorkspace_(profileId) {
  var profiles = getAllResumeProfiles_();
  var profile = null;
  if (profileId) {
    for (var i = 0; i < profiles.length; i++) {
      if (profiles[i].id === profileId) {
        profile = profiles[i];
        break;
      }
    }
  }
  if (!profile && profiles.length > 0) {
    profile = profiles[0];
  }
  if (!profile) {
    throw createValidationError_('No resume profile exists.');
  }

  var master = getMasterLibraryBundle_();
  var draftRows = getAllRows_(SHEETS.RESUME_DRAFTS).filter(function (d) {
    return String(d.profileId) === String(profile.id);
  });

  var draft;
  if (draftRows.length === 0) {
    var idx = indexMasterBundle_(master);
    var secCfg = buildDefaultSectionConfig_(master, profile);
    var secOrder = (profile.sectionOrder && profile.sectionOrder.length > 0)
      ? profile.sectionOrder.slice()
      : DEFAULT_SECTION_ORDER.slice();
    Object.keys(secCfg).forEach(function (k) {
      if (secOrder.indexOf(k) === -1) secOrder.push(k);
    });
    var initialItems = buildInitialItemsFromMaster_(master, idx);
    var inserted = insertRow_(SHEETS.RESUME_DRAFTS, {
      id: generateId_('drf'),
      profileId: profile.id,
      draftName: profile.name + ' Draft',
      jobTitle: profile.targetRole || profile.name,
      companyName: '',
      jobDescription: '',
      personalOverrideJson: '{}',
      sectionOrderJson: safeJsonStringify_(secOrder),
      sectionConfigJson: safeJsonStringify_(secCfg),
      itemsSnapshotJson: safeJsonStringify_(initialItems),
      lastSavedAt: nowIso_(),
      status: 'active'
    });
    draft = hydrateResumeDraft_(inserted);
  } else {
    draft = reconcileDraftWithMaster_(hydrateResumeDraft_(draftRows[0]), master);
  }

  return {
    profile: profile,
    profiles: profiles,
    draft: draft,
    master: master
  };
}

function saveResumeDraft_(payload, actor) {
  assertRequired_(payload.profileId, 'Profile ID');
  var profileRow = findRowById_(SHEETS.RESUME_PROFILES, payload.profileId);
  if (!profileRow) throw createValidationError_('Resume profile not found.');

  var now = nowIso_();
  var patch = {
    draftName: sanitizeStr_(payload.draftName, 150) || (profileRow.name + ' Draft'),
    jobTitle: sanitizeStr_(payload.jobTitle, 150),
    companyName: sanitizeStr_(payload.companyName, 150),
    jobDescription: sanitizeStr_(payload.jobDescription, 15000),
    personalOverrideJson: safeJsonStringify_(payload.personalOverride || {}, '{}'),
    sectionOrderJson: safeJsonStringify_(payload.sectionOrder || DEFAULT_SECTION_ORDER, '[]'),
    sectionConfigJson: safeJsonStringify_(payload.sectionConfig || {}, '{}'),
    itemsSnapshotJson: safeJsonStringify_(payload.itemsSnapshot || [], '[]'),
    lastSavedAt: now,
    status: 'active'
  };

  if (payload.templateConfig) {
    var mergedTpl = Object.assign({}, DEFAULT_TEMPLATE_CONFIG, safeJsonParse_(profileRow.templateConfigJson, {}), payload.templateConfig);
    updateRow_(SHEETS.RESUME_PROFILES, profileRow.id, {
      templateConfigJson: safeJsonStringify_(mergedTpl)
    });
  }

  var existingDrafts = getAllRows_(SHEETS.RESUME_DRAFTS).filter(function (d) {
    return String(d.profileId) === String(payload.profileId);
  });

  var saved;
  if (existingDrafts.length > 0) {
    saved = updateRow_(SHEETS.RESUME_DRAFTS, existingDrafts[0].id, patch);
  } else {
    patch.id = generateId_('drf');
    patch.profileId = payload.profileId;
    saved = insertRow_(SHEETS.RESUME_DRAFTS, patch);
  }

  // Also persist selection links in ResumeProfileItems table for schema traceability
  syncProfileItemsSummary_(payload.profileId, payload.itemsSnapshot || []);

  if (!payload.isAutoSave) {
    logActivity_('SAVE_DRAFT', 'ResumeDraft', saved.id, 'Saved draft for ' + profileRow.name, actor);
  }

  return hydrateResumeDraft_(saved);
}

function syncProfileItemsSummary_(profileId, itemsSnapshot) {
  deleteRowsWhere_(SHEETS.RESUME_PROFILE_ITEMS, function (row) {
    return String(row.profileId) === String(profileId);
  });
  var selected = (itemsSnapshot || []).filter(function (it) {
    return !!it.included && !!it.masterId;
  });
  selected.forEach(function (it) {
    insertRow_(SHEETS.RESUME_PROFILE_ITEMS, {
      id: generateId_('rpi'),
      profileId: profileId,
      sourceType: it.sourceType,
      masterId: it.masterId,
      included: true,
      sortOrder: toNumber_(it.sortOrder, 0),
      overrideJson: safeJsonStringify_(it.overrides || {}, '{}'),
      status: 'active'
    });
  });
}

function syncDraftEntryFromMaster_(profileId, entryId, actor) {
  var ws = getOrCreateResumeWorkspace_(profileId);
  var idx = indexMasterBundle_(ws.master);
  var items = ws.draft.itemsSnapshot || [];
  var updated = false;

  for (var i = 0; i < items.length; i++) {
    if (items[i].entryId === entryId && items[i].masterId) {
      var masterRec = idx.byTypeAndId[items[i].sourceType] ? idx.byTypeAndId[items[i].sourceType][items[i].masterId] : null;
      if (!masterRec) {
        throw createValidationError_('Original master record no longer exists.');
      }
      items[i].snapshot = buildSnapshotForMasterItem_(items[i].sourceType, masterRec, idx.skillsByCat);
      items[i].overrides = {};
      items[i].hasLocalEdits = false;
      items[i].masterUpdatedAt = masterRec.updatedAt || '';
      items[i].masterChanged = false;
      updated = true;
      break;
    }
  }
  if (!updated) throw createValidationError_('Draft item not found or not linked to Master Library.');
  ws.draft.itemsSnapshot = items;
  return saveResumeDraft_(ws.draft, actor);
}

/**
 * Explicit opt-in action to push resume-specific edits back to Master Library.
 */
function pushDraftEntryToMaster_(profileId, entryId, actor) {
  var ws = getOrCreateResumeWorkspace_(profileId);
  var items = ws.draft.itemsSnapshot || [];
  var target = null;
  for (var i = 0; i < items.length; i++) {
    if (items[i].entryId === entryId) {
      target = items[i];
      break;
    }
  }
  if (!target) throw createValidationError_('Draft entry not found.');

  var effective = Object.assign({}, target.snapshot || {}, target.overrides || {});
  var masterRec = null;

  if (target.sourceType === 'project') {
    var existingProj = target.masterId ? findRowById_(SHEETS.PROJECTS, target.masterId) : null;
    var projPayload = existingProj ? hydrateProject_(existingProj) : {};
    projPayload.id = existingProj ? existingProj.id : undefined;
    projPayload.title = effective.title;
    projPayload.description = effective.description;
    projPayload.bullets = effective.bullets;
    projPayload.technologies = effective.technologies;
    projPayload.githubUrl = effective.githubUrl;
    projPayload.liveDemoUrl = effective.liveDemoUrl;
    projPayload.startDate = effective.startDate;
    projPayload.endDate = effective.endDate;
    projPayload.isOngoing = effective.isOngoing;
    projPayload.role = effective.role;
    masterRec = saveProject_(projPayload, actor);
  } else if (target.sourceType === 'experience') {
    var existingExp = target.masterId ? findRowById_(SHEETS.EXPERIENCES, target.masterId) : null;
    var expPayload = existingExp ? hydrateExperience_(existingExp) : {};
    expPayload.id = existingExp ? existingExp.id : undefined;
    expPayload.jobTitle = effective.jobTitle;
    expPayload.companyName = effective.companyName;
    expPayload.employmentType = effective.employmentType;
    expPayload.location = effective.location;
    expPayload.startDate = effective.startDate;
    expPayload.endDate = effective.endDate;
    expPayload.isCurrent = effective.isCurrent;
    expPayload.responsibilities = effective.responsibilities;
    expPayload.achievements = effective.achievements;
    expPayload.technologies = effective.technologies;
    masterRec = saveExperience_(expPayload, actor);
  } else if (target.sourceType === 'education') {
    var existingEdu = target.masterId ? findRowById_(SHEETS.EDUCATION, target.masterId) : null;
    var eduPayload = existingEdu ? hydrateEducation_(existingEdu) : {};
    eduPayload.id = existingEdu ? existingEdu.id : undefined;
    eduPayload.degree = effective.degree;
    eduPayload.institution = effective.institution;
    eduPayload.universityOrBoard = effective.universityOrBoard;
    eduPayload.specialization = effective.specialization;
    eduPayload.startYear = effective.startYear;
    eduPayload.passingYear = effective.passingYear;
    eduPayload.scoreType = effective.scoreType;
    eduPayload.scoreValue = effective.scoreValue;
    eduPayload.additionalDetails = effective.additionalDetails;
    masterRec = saveEducation_(eduPayload, actor);
  } else if (target.sourceType === 'certification') {
    var existingCert = target.masterId ? findRowById_(SHEETS.CERTIFICATIONS, target.masterId) : null;
    var certPayload = existingCert ? hydrateCertification_(existingCert) : {};
    certPayload.id = existingCert ? existingCert.id : undefined;
    certPayload.name = effective.name;
    certPayload.issuingOrganization = effective.issuingOrganization;
    certPayload.issueDate = effective.issueDate;
    certPayload.credentialId = effective.credentialId;
    certPayload.verificationUrl = effective.verificationUrl;
    certPayload.description = effective.description;
    masterRec = saveCertification_(certPayload, actor);
  } else if (target.sourceType === 'achievement') {
    var existingAch = target.masterId ? findRowById_(SHEETS.ACHIEVEMENTS, target.masterId) : null;
    var achPayload = existingAch ? hydrateAchievement_(existingAch) : {};
    achPayload.id = existingAch ? existingAch.id : undefined;
    achPayload.category = effective.category || 'Leadership';
    achPayload.title = effective.title;
    achPayload.organization = effective.organization;
    achPayload.date = effective.date;
    achPayload.url = effective.url;
    achPayload.description = effective.description;
    achPayload.bullets = effective.bullets;
    masterRec = saveAchievement_(achPayload, actor);
  } else if (target.sourceType === 'skillCategory') {
    var existingCat = target.masterId ? findRowById_(SHEETS.SKILL_CATEGORIES, target.masterId) : null;
    masterRec = saveSkillCategory_({
      id: existingCat ? existingCat.id : undefined,
      name: effective.categoryName
    }, actor);
  } else {
    throw createValidationError_('Push to Master is not supported for this entry type.');
  }

  target.masterId = masterRec.id;
  target.snapshot = deepClone_(effective);
  target.overrides = {};
  target.hasLocalEdits = false;
  target.masterUpdatedAt = masterRec.updatedAt || nowIso_();
  target.masterChanged = false;
  target.masterDeleted = false;

  var savedDraft = saveResumeDraft_(ws.draft, actor);
  logActivity_('PUSH_TO_MASTER', target.sourceType, masterRec.id, 'Pushed resume edit back to Master Library', actor);
  return {
    draft: savedDraft,
    masterRecord: masterRec
  };
}

/**
 * Resolves a draft into a clean, render-ready resume payload for Preview & PDF Export.
 */
function resolveDraftToRenderModel_(profile, draft, masterPersonal) {
  var po = draft.personalOverride || {};
  var personal = {
    fullName: po.fullName !== undefined && po.fullName !== '' ? po.fullName : masterPersonal.fullName,
    headline: (po.headline !== undefined && po.headline !== '')
      ? po.headline
      : (draft.jobTitle || profile.targetRole || masterPersonal.headline || ''),
    email: po.email !== undefined && po.email !== '' ? po.email : masterPersonal.email,
    phone: po.phone !== undefined && po.phone !== '' ? po.phone : masterPersonal.phone,
    location: po.location !== undefined && po.location !== '' ? po.location : masterPersonal.location,
    portfolioUrl: po.portfolioUrl !== undefined ? po.portfolioUrl : masterPersonal.portfolioUrl,
    linkedinUrl: po.linkedinUrl !== undefined ? po.linkedinUrl : masterPersonal.linkedinUrl,
    githubUrl: po.githubUrl !== undefined ? po.githubUrl : masterPersonal.githubUrl,
    websiteUrl: po.websiteUrl !== undefined ? po.websiteUrl : masterPersonal.websiteUrl,
    otherLinks: Array.isArray(po.otherLinks) ? po.otherLinks : (masterPersonal.otherLinks || []),
    summary: po.summary !== undefined ? po.summary : masterPersonal.summary,
    hiddenFields: Array.isArray(po.hiddenFields) ? po.hiddenFields : (masterPersonal.hiddenOptionalFields || [])
  };

  var sectionConfig = draft.sectionConfig || {};
  var sectionOrder = Array.isArray(draft.sectionOrder) ? draft.sectionOrder : DEFAULT_SECTION_ORDER.slice();
  var items = Array.isArray(draft.itemsSnapshot) ? draft.itemsSnapshot : [];

  var sections = [];
  sectionOrder.forEach(function (secKey) {
    var cfg = sectionConfig[secKey];
    if (!cfg || cfg.enabled === false) return;

    var secItems = items.filter(function (it) {
      return it.sectionKey === secKey && !!it.included;
    }).sort(function (a, b) {
      return toNumber_(a.sortOrder, 0) - toNumber_(b.sortOrder, 0);
    }).map(function (it) {
      var merged = Object.assign({}, deepClone_(it.snapshot || {}), deepClone_(it.overrides || {}));
      merged._entryId = it.entryId;
      merged._masterId = it.masterId;
      merged._sourceType = it.sourceType;
      return merged;
    });

    if (secItems.length > 0) {
      sections.push({
        sectionKey: secKey,
        title: cfg.title || secKey.toUpperCase(),
        type: cfg.type || 'builtin',
        items: secItems
      });
    }
  });

  return {
    profileId: profile.id,
    profileName: profile.name,
    targetRole: draft.jobTitle || profile.targetRole || profile.name,
    companyName: draft.companyName || '',
    templateConfig: Object.assign({}, DEFAULT_TEMPLATE_CONFIG, profile.templateConfig || {}),
    personal: personal,
    sections: sections
  };
}

/**
 * Job Description Analyzer (Section 17)
 * Compares pasted JD text strictly against user's existing Master Library.
 * Never invents skills, experience, or achievements.
 */
function analyzeJobDescription_(jdText, useAi, actor) {
  assertRequired_(jdText, 'Job Description');
  var rawText = sanitizeStr_(jdText, 15000);
  var lowerText = rawText.toLowerCase();
  var master = getMasterLibraryBundle_();

  // Known technical dictionary for keyword extraction
  var knownTechKeywords = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'SQL',
    'HTML', 'HTML5', 'CSS', 'CSS3', 'Tailwind CSS', 'Bootstrap', 'React', 'Angular', 'Vue', 'Next.js',
    'Node.js', 'Express', 'Django', 'Flask', 'FastAPI', 'Spring Boot', 'Google Apps Script', 'Apps Script',
    'PostgreSQL', 'MySQL', 'MongoDB', 'SQLite', 'Redis', 'Firebase', 'Supabase', 'BigQuery',
    'Power BI', 'Tableau', 'Excel', 'Advanced Excel', 'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow',
    'PyTorch', 'Matplotlib', 'Data Analysis', 'Data Analytics', 'ETL', 'REST API', 'GraphQL',
    'Git', 'GitHub', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Linux', 'Figma', 'Canva',
    'CI/CD', 'Agile', 'Scrum', 'Testing', 'Unit Testing', 'UI/UX', 'Responsive Design', 'DAX'
  ];

  // Heuristic Job Title extraction
  var detectedTitle = '';
  var firstLines = rawText.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
  for (var li = 0; li < Math.min(firstLines.length, 5); li++) {
    var line = firstLines[li];
    var mTitle = line.match(/^(?:job\s*title|role|position)\s*[:\-]\s*(.+)$/i);
    if (mTitle) {
      detectedTitle = sanitizeStr_(mTitle[1], 100);
      break;
    }
  }
  if (!detectedTitle && firstLines.length > 0 && firstLines[0].length <= 80) {
    detectedTitle = firstLines[0];
  }

  // Experience requirement detection
  var expMatch = rawText.match(/(\d+\s*[\+\-–to]*\s*\d*\s*years?\s*(?:of)?\s*experience|fresher|entry[\-\s]?level|intern(?:ship)?)/i);
  var experienceRequirement = expMatch ? expMatch[0] : 'Not explicitly specified';

  // Extract keywords found in JD (both dictionary + master skills)
  var jdFoundKeywordsMap = {};
  var checkTermInText = function (term) {
    var esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var re = new RegExp('(?:^|[^a-z0-9])' + esc.toLowerCase() + '(?:$|[^a-z0-9])', 'i');
    return re.test(lowerText);
  };

  knownTechKeywords.forEach(function (kw) {
    if (checkTermInText(kw)) {
      jdFoundKeywordsMap[kw.toLowerCase()] = kw;
    }
  });

  // Also check every skill in Master Library against JD text
  var matchedSkills = [];
  master.skills.forEach(function (sk) {
    if (checkTermInText(sk.name)) {
      jdFoundKeywordsMap[sk.name.toLowerCase()] = sk.name;
      matchedSkills.push({
        id: sk.id,
        categoryId: sk.categoryId,
        name: sk.name,
        reason: 'Mentioned in job description'
      });
    }
  });

  // Optional Gemini AI enhancement (ONLY extracts JD requirements; NEVER generates user claims)
  var aiUsed = false;
  var aiExtraKeywords = [];
  var config = getConfigMap_();
  var geminiKey = getScriptProp_(PROP_KEYS.GEMINI_API_KEY, '');
  if (useAi && toBool_(config.aiEnabled, false) && geminiKey) {
    try {
      var aiExtracted = callGeminiExtractJdKeywords_(rawText, geminiKey);
      if (aiExtracted) {
        aiUsed = true;
        if (aiExtracted.jobTitle && !detectedTitle) detectedTitle = aiExtracted.jobTitle;
        if (aiExtracted.experienceRequirement) experienceRequirement = aiExtracted.experienceRequirement;
        (aiExtracted.keywords || []).forEach(function (kw) {
          var cleanKw = sanitizeStr_(kw, 60);
          if (cleanKw && !jdFoundKeywordsMap[cleanKw.toLowerCase()]) {
            jdFoundKeywordsMap[cleanKw.toLowerCase()] = cleanKw;
            aiExtraKeywords.push(cleanKw);
          }
        });
      }
    } catch (ignore) {}
  }

  // Re-evaluate master skills against full JD keyword set (case-insensitive)
  var masterSkillNorms = {};
  master.skills.forEach(function (sk) {
    masterSkillNorms[sk.name.toLowerCase()] = sk;
  });

  var matchedKeywordSet = {};
  matchedSkills.forEach(function (ms) { matchedKeywordSet[ms.name.toLowerCase()] = true; });

  aiExtraKeywords.forEach(function (kw) {
    var ms = masterSkillNorms[kw.toLowerCase()];
    if (ms && !matchedKeywordSet[ms.name.toLowerCase()]) {
      matchedKeywordSet[ms.name.toLowerCase()] = true;
      matchedSkills.push({
        id: ms.id,
        categoryId: ms.categoryId,
        name: ms.name,
        reason: 'Matched via AI keyword extraction'
      });
    }
  });

  var missingKeywords = [];
  Object.keys(jdFoundKeywordsMap).forEach(function (kLower) {
    if (!matchedKeywordSet[kLower] && !masterSkillNorms[kLower]) {
      missingKeywords.push(jdFoundKeywordsMap[kLower]);
    }
  });

  // Tokenize JD keywords for relevance scoring of Projects, Experiences, Certs, Achievements
  var jdTerms = Object.keys(jdFoundKeywordsMap);
  var extraTokens = lowerText.match(/\b[a-z]{4,}\b/g) || [];
  var stopWords = { with: 1, that: 1, this: 1, from: 1, have: 1, will: 1, your: 1, work: 1, team: 1, role: 1, skills: 1, experience: 1, required: 1, preferred: 1, strong: 1, good: 1, ability: 1, using: 1 };
  var importantWordCounts = {};
  extraTokens.forEach(function (w) {
    if (!stopWords[w]) importantWordCounts[w] = (importantWordCounts[w] || 0) + 1;
  });

  var scoreTextAgainstJd = function (textStr) {
    var tLow = String(textStr || '').toLowerCase();
    var hits = [];
    jdTerms.forEach(function (term) {
      if (tLow.indexOf(term) !== -1) hits.push(jdFoundKeywordsMap[term]);
    });
    return hits;
  };

  var suggestedProjects = master.projects.map(function (p) {
    var combined = [p.title, p.description, p.category, p.role].concat(p.technologies || []).concat(p.bullets || []).join(' ');
    var hits = scoreTextAgainstJd(combined);
    return {
      id: p.id,
      title: p.title,
      score: hits.length + (p.isFeatured ? 0.5 : 0),
      matchedKeywords: hits
    };
  }).filter(function (x) { return x.matchedKeywords.length > 0; })
    .sort(function (a, b) { return b.score - a.score; });

  var suggestedExperiences = master.experiences.map(function (ex) {
    var combined = [ex.jobTitle, ex.companyName, ex.employmentType].concat(ex.technologies || []).concat(ex.responsibilities || []).concat(ex.achievements || []).join(' ');
    var hits = scoreTextAgainstJd(combined);
    return {
      id: ex.id,
      title: ex.jobTitle + ' — ' + ex.companyName,
      score: hits.length,
      matchedKeywords: hits
    };
  }).filter(function (x) { return x.matchedKeywords.length > 0; })
    .sort(function (a, b) { return b.score - a.score; });

  var suggestedCertifications = master.certifications.map(function (c) {
    var combined = [c.name, c.issuingOrganization, c.description].join(' ');
    var hits = scoreTextAgainstJd(combined);
    return {
      id: c.id,
      title: c.name,
      score: hits.length,
      matchedKeywords: hits
    };
  }).filter(function (x) { return x.matchedKeywords.length > 0; })
    .sort(function (a, b) { return b.score - a.score; });

  var totalJdKeywords = Object.keys(jdFoundKeywordsMap).length;
  var matchPercent = totalJdKeywords > 0
    ? Math.round((matchedSkills.length / totalJdKeywords) * 100)
    : 0;

  logActivity_('ANALYZE_JD', 'ResumeBuilder', '', 'Analyzed JD: ' + (detectedTitle || 'Untitled Role') + ' (' + matchPercent + '% match)', actor);

  return {
    detectedJobTitle: detectedTitle,
    experienceRequirement: experienceRequirement,
    aiUsed: aiUsed,
    matchPercentage: matchPercent,
    totalKeywordsFound: totalJdKeywords,
    matchedSkills: matchedSkills,
    missingKeywords: missingKeywords,
    suggestedProjects: suggestedProjects,
    suggestedExperiences: suggestedExperiences,
    suggestedCertifications: suggestedCertifications,
    importantKeywords: Object.keys(jdFoundKeywordsMap).map(function (k) { return jdFoundKeywordsMap[k]; })
  };
}

function callGeminiExtractJdKeywords_(jdText, apiKey) {
  var endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + encodeURIComponent(apiKey);
  var prompt = 'Extract ONLY technical requirements from this job description as strict JSON with keys: '
    + '{"jobTitle": string, "experienceRequirement": string, "keywords": string[]}. '
    + 'Do not invent anything outside the job description.\n\nJOB DESCRIPTION:\n' + jdText.substring(0, 8000);

  var resp = UrlFetchApp.fetch(endpoint, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    payload: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
    })
  });
  if (resp.getResponseCode() !== 200) return null;
  var parsed = safeJsonParse_(resp.getContentText(), null);
  if (!parsed || !parsed.candidates || !parsed.candidates[0]) return null;
  var text = parsed.candidates[0].content.parts[0].text;
  return safeJsonParse_(text, null);
}


// ============================================================================
// FILE: ResumeProfiles.gs
// ============================================================================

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
  var drafts = getAllRows_(SHEETS.RESUME_DRAFTS).map(hydrateResumeDraft_);
  var draftByProf = {};
  drafts.forEach(function (d) { draftByProf[String(d.profileId)] = d; });

  return getAllRows_(SHEETS.RESUME_PROFILES)
    .map(hydrateResumeProfile_)
    .map(function (p) {
      var d = draftByProf[String(p.id)];
      var summary = {
        hasCustomDraft: !!(d && Array.isArray(d.itemsSnapshot) && d.itemsSnapshot.length > 0),
        skillsCount: 0,
        skillGroupsCount: 0,
        projectsCount: 0,
        experienceCount: 0,
        educationCount: 0,
        certificationsCount: 0,
        achievementsCount: 0,
        effectiveHeadline: (d && ((d.personalOverride && d.personalOverride.headline) || d.jobTitle)) || p.targetRole || p.name
      };
      if (d && Array.isArray(d.itemsSnapshot)) {
        var secCfg = d.sectionConfig || {};
        d.itemsSnapshot.forEach(function (it) {
          if (!it.included) return;
          if (secCfg[it.sectionKey] && secCfg[it.sectionKey].enabled === false) return;
          if (it.sourceType === 'skillCategory') {
            var effSk = (it.overrides && Array.isArray(it.overrides.skills)) ? it.overrides.skills : ((it.snapshot && it.snapshot.skills) || []);
            var cnt = effSk.filter(function (s) { return s.included !== false; }).length;
            if (cnt > 0) {
              summary.skillGroupsCount++;
              summary.skillsCount += cnt;
            }
          } else if (it.sourceType === 'project') {
            summary.projectsCount++;
          } else if (it.sourceType === 'experience') {
            summary.experienceCount++;
          } else if (it.sourceType === 'education') {
            summary.educationCount++;
          } else if (it.sourceType === 'certification') {
            summary.certificationsCount++;
          } else if (it.sourceType === 'achievement') {
            summary.achievementsCount++;
          }
        });
      }
      p.draftSummary = summary;
      return p;
    })
    .sort(function (a, b) {
      if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
      return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
    });
}

function assignMasterRecordToProfiles_(profileIds, sourceType, sectionKey, masterRecord, addedSkillIds, actor) {
  if (!Array.isArray(profileIds) || profileIds.length === 0 || !masterRecord || !masterRecord.id) return;
  var skillIdMap = {};
  (addedSkillIds || []).forEach(function (sid) { skillIdMap[String(sid)] = true; });

  profileIds.forEach(function (pid) {
    if (!pid) return;
    try {
      var ws = getOrCreateResumeWorkspace_(pid);
      var draft = ws.draft;
      var items = Array.isArray(draft.itemsSnapshot) ? draft.itemsSnapshot : [];
      var target = null;
      for (var i = 0; i < items.length; i++) {
        if (items[i].sourceType === sourceType && String(items[i].masterId) === String(masterRecord.id)) {
          target = items[i];
          break;
        }
      }
      if (target) {
        target.included = true;
        if (sourceType === 'skillCategory' && Object.keys(skillIdMap).length > 0) {
          if (target.snapshot && Array.isArray(target.snapshot.skills)) {
            target.snapshot.skills.forEach(function (s) {
              if (skillIdMap[String(s.id)]) s.included = true;
            });
          }
          if (target.overrides && Array.isArray(target.overrides.skills)) {
            target.overrides.skills.forEach(function (s) {
              if (skillIdMap[String(s.id)]) s.included = true;
            });
          }
        }
        if (draft.sectionConfig && draft.sectionConfig[target.sectionKey]) {
          draft.sectionConfig[target.sectionKey].enabled = true;
        }
      }
      draft.profileId = pid;
      draft.isAutoSave = true;
      saveResumeDraft_(draft, actor || 'owner');
    } catch (ignore) {}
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


// ============================================================================
// FILE: Skills.gs
// ============================================================================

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


// ============================================================================
// FILE: Code.gs
// ============================================================================

/**
 * Code.gs
 * Google Apps Script Web App Entrypoint, HTML Include Engine,
 * Dashboard/Global Search Aggregators, and Authenticated RPC Endpoints.
 */

function doGet(e) {
  return HtmlService.createHtmlOutput(RESUME_STUDIO_EMBEDDED_HTML)
    .setTitle(APP_CONSTANTS.APP_NAME + ' — Personal Resume Management')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=5');
}

function getAllowedRpcMap_() {
  return {
    apiGetAuthState: apiGetAuthState,
    apiSetupOwnerAccount: apiSetupOwnerAccount,
    apiLogin: apiLogin,
    apiLogout: apiLogout,
    apiChangePassword: apiChangePassword,
    apiRecoverPassword: apiRecoverPassword,
    apiUpdateRecoveryKey: apiUpdateRecoveryKey,
    apiGetInitialAppData: apiGetInitialAppData,
    apiGlobalSearch: apiGlobalSearch,
    apiSavePersonalInfo: apiSavePersonalInfo,
    apiSaveSkillCategory: apiSaveSkillCategory,
    apiDeleteSkillCategory: apiDeleteSkillCategory,
    apiSaveSkill: apiSaveSkill,
    apiAddMultipleSkills: apiAddMultipleSkills,
    apiDeleteSkill: apiDeleteSkill,
    apiReorderSkillCategories: apiReorderSkillCategories,
    apiReorderSkills: apiReorderSkills,
    apiSaveProject: apiSaveProject,
    apiDuplicateProject: apiDuplicateProject,
    apiDeleteProject: apiDeleteProject,
    apiSaveEducation: apiSaveEducation,
    apiDeleteEducation: apiDeleteEducation,
    apiReorderEducation: apiReorderEducation,
    apiSaveExperience: apiSaveExperience,
    apiDeleteExperience: apiDeleteExperience,
    apiReorderExperiences: apiReorderExperiences,
    apiSaveCertification: apiSaveCertification,
    apiDeleteCertification: apiDeleteCertification,
    apiSaveAchievement: apiSaveAchievement,
    apiDeleteAchievement: apiDeleteAchievement,
    apiSaveCustomSection: apiSaveCustomSection,
    apiDeleteCustomSection: apiDeleteCustomSection,
    apiSaveCustomSectionItem: apiSaveCustomSectionItem,
    apiDeleteCustomSectionItem: apiDeleteCustomSectionItem,
    apiReorderCustomSections: apiReorderCustomSections,
    apiSaveResumeProfile: apiSaveResumeProfile,
    apiDuplicateResumeProfile: apiDuplicateResumeProfile,
    apiSetDefaultResumeProfile: apiSetDefaultResumeProfile,
    apiDeleteResumeProfile: apiDeleteResumeProfile,
    apiGetResumeWorkspace: apiGetResumeWorkspace,
    apiSaveResumeDraft: apiSaveResumeDraft,
    apiSyncDraftEntryFromMaster: apiSyncDraftEntryFromMaster,
    apiPushDraftEntryToMaster: apiPushDraftEntryToMaster,
    apiAnalyzeJobDescription: apiAnalyzeJobDescription,
    apiGenerateResumePdf: apiGenerateResumePdf,
    apiGetDriveFileBase64: apiGetDriveFileBase64,
    apiRegenerateHistoricalPdf: apiRegenerateHistoricalPdf,
    apiRestoreVersionToDraft: apiRestoreVersionToDraft,
    apiRenameResumeHistory: apiRenameResumeHistory,
    apiDeleteResumeHistory: apiDeleteResumeHistory,
    apiSaveJobApplication: apiSaveJobApplication,
    apiDeleteJobApplication: apiDeleteJobApplication,
    apiExportBackup: apiExportBackup,
    apiPreviewBackupImport: apiPreviewBackupImport,
    apiRestoreBackup: apiRestoreBackup,
    apiSaveSettings: apiSaveSettings,
    apiVerifyDatabaseHealth: apiVerifyDatabaseHealth
  };
}

/**
 * HTTPS JSON-over-POST RPC endpoint for external frontends (e.g. Netlify).
 * Clients send Content-Type: text/plain;charset=utf-8 to avoid CORS preflight OPTIONS.
 */
function doPost(e) {
  var out;
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var payload = safeJsonParse_(raw, null);
    var rpcMap = getAllowedRpcMap_();
    if (!payload || typeof payload !== 'object' || !payload.fn) {
      out = apiError_('Invalid RPC request payload.', 'BAD_REQUEST');
    } else if (!Object.prototype.hasOwnProperty.call(rpcMap, payload.fn)) {
      out = apiError_('Forbidden or unknown RPC method: ' + payload.fn, 'FORBIDDEN');
    } else {
      var fn = rpcMap[payload.fn];
      var args = Array.isArray(payload.args) ? payload.args : [];
      out = fn.apply(null, args);
    }
  } catch (err) {
    out = apiError_((err && err.message) ? err.message : String(err), 'SERVER_ERROR');
  }
  return ContentService
    .createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

// ==================== AUTH & SETUP ENDPOINTS ====================

function apiGetAuthState(token) {
  return runSafely_(function () {
    return getAuthState_(token);
  });
}

function apiSetupOwnerAccount(payload) {
  return runSafely_(function () {
    return setupOwnerAccount_(payload);
  });
}

function apiLogin(identifier, password) {
  return runSafely_(function () {
    return login_(identifier, password);
  });
}

function apiLogout(token) {
  return runSafely_(function () {
    return logout_(token);
  });
}

function apiChangePassword(token, currentPassword, newPassword) {
  return runSafely_(function () {
    return changePassword_(token, currentPassword, newPassword);
  });
}

function apiRecoverPassword(identifier, recoveryCode, newPassword) {
  return runSafely_(function () {
    return recoverAccountPassword_(identifier, recoveryCode, newPassword);
  });
}

function apiUpdateRecoveryKey(token, currentPassword, newRecoveryKey) {
  return runSafely_(function () {
    return updateRecoveryKey_(token, currentPassword, newRecoveryKey);
  });
}

// ==================== BOOTSTRAP & DASHBOARD ====================

function apiGetInitialAppData(token) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var master = getMasterLibraryBundle_();
    var profiles = getAllResumeProfiles_();
    var history = getResumeHistoryList_();
    var applications = getAllJobApplications_();
    var backupInfo = getBackupStatusAndLogs_();
    var config = getConfigMap_();
    var logs = getAllRows_(SHEETS.ACTIVITY_LOGS).sort(function (a, b) {
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    }).slice(0, 25);

    return apiSuccess_('Application workspace loaded', {
      user: sanitizeUserForClient_(ctx.user),
      expiresAt: new Date(ctx.session.expiresAtMs).toISOString(),
      master: master,
      profiles: profiles,
      history: history,
      applications: applications,
      backupInfo: backupInfo,
      activityLogs: logs,
      settings: buildSanitizedSettings_(config)
    });
  });
}

function buildSanitizedSettings_(config) {
  return {
    sessionTimeoutMinutes: toNumber_(config.sessionTimeoutMinutes, APP_CONSTANTS.DEFAULT_SESSION_TIMEOUT_MINUTES),
    backupReminderDays: toNumber_(config.backupReminderDays, APP_CONSTANTS.DEFAULT_BACKUP_REMINDER_DAYS),
    defaultPaperSize: config.defaultPaperSize || 'letter',
    defaultPdfEngine: config.defaultPdfEngine || 'vector',
    includePhoneTelLink: toBool_(config.includePhoneTelLink, true),
    showProjectDates: toBool_(config.showProjectDates, false),
    aiEnabled: toBool_(config.aiEnabled, false),
    hasGeminiKey: !!getScriptProp_(PROP_KEYS.GEMINI_API_KEY, '')
  };
}

function apiGlobalSearch(token, query) {
  return runSafely_(function () {
    requireAuth_(token);
    var q = sanitizeStr_(query, 120).toLowerCase();
    if (!q) return apiSuccess_('Empty query', { results: [] });

    var master = getMasterLibraryBundle_();
    var profiles = getAllResumeProfiles_();
    var history = getResumeHistoryList_();
    var results = [];

    master.skills.forEach(function (s) {
      if (s.name.toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Skill', section: 'skills', id: s.id, title: s.name, subtitle: 'Skill Library' });
      }
    });
    master.projects.forEach(function (p) {
      var hay = [p.title, p.description, p.category].concat(p.technologies || []).join(' ').toLowerCase();
      if (hay.indexOf(q) !== -1) {
        results.push({ type: 'Project', section: 'projects', id: p.id, title: p.title, subtitle: p.category });
      }
    });
    master.experiences.forEach(function (e) {
      if ((e.jobTitle + ' ' + e.companyName).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Experience', section: 'experience', id: e.id, title: e.jobTitle, subtitle: e.companyName });
      }
    });
    master.education.forEach(function (ed) {
      if ((ed.degree + ' ' + ed.institution).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Education', section: 'education', id: ed.id, title: ed.degree, subtitle: ed.institution });
      }
    });
    master.certifications.forEach(function (c) {
      if ((c.name + ' ' + c.issuingOrganization).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Certification', section: 'certifications', id: c.id, title: c.name, subtitle: c.issuingOrganization });
      }
    });
    master.achievements.forEach(function (a) {
      if ((a.title + ' ' + a.organization + ' ' + a.category).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: a.category, section: 'achievements', id: a.id, title: a.title, subtitle: a.organization || a.category });
      }
    });
    profiles.forEach(function (pr) {
      if ((pr.name + ' ' + pr.targetRole).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Profile', section: 'profiles', id: pr.id, title: pr.name, subtitle: pr.targetRole });
      }
    });
    history.forEach(function (h) {
      if ((h.resumeName + ' ' + h.jobTitle + ' ' + h.companyName).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Generated PDF', section: 'history', id: h.id, title: h.resumeName, subtitle: h.profileName + ' v' + h.versionNumber });
      }
    });

    return apiSuccess_('Search complete', { results: results.slice(0, 40) });
  });
}

// ==================== PERSONAL INFO ====================

function apiSavePersonalInfo(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveMasterPersonalInfo_(payload, ctx.user.username);
    return apiSuccess_('Personal information saved', saved);
  });
}

// ==================== SKILLS ====================

function apiSaveSkillCategory(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveSkillCategory_(payload, ctx.user.username);
    if (payload && Array.isArray(payload.targetProfileIds) && payload.targetProfileIds.length > 0) {
      assignMasterRecordToProfiles_(payload.targetProfileIds, 'skillCategory', 'skills', saved, [], ctx.user.username);
    }
    return apiSuccess_('Skill category saved', { category: saved, library: getSkillsLibrary_(), profiles: getAllResumeProfiles_() });
  });
}

function apiDeleteSkillCategory(token, categoryId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteSkillCategory_(categoryId, ctx.user.username);
    return apiSuccess_('Skill category deleted', { library: getSkillsLibrary_() });
  });
}

function apiSaveSkill(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var res = saveSkill_(payload, ctx.user.username);
    if (payload && Array.isArray(payload.targetProfileIds) && payload.targetProfileIds.length > 0 && res.skill) {
      assignMasterRecordToProfiles_(payload.targetProfileIds, 'skillCategory', 'skills', { id: res.skill.categoryId }, [res.skill.id], ctx.user.username);
    }
    res.library = getSkillsLibrary_();
    res.profiles = getAllResumeProfiles_();
    return apiSuccess_('Skill saved', res);
  });
}

function apiAddMultipleSkills(token, categoryId, namesInput, proficiency, isFrequent, targetProfileIds) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var res = addMultipleSkills_(categoryId, namesInput, proficiency, isFrequent, ctx.user.username);
    if (Array.isArray(targetProfileIds) && targetProfileIds.length > 0 && Array.isArray(res.added) && res.added.length > 0) {
      var addedIds = res.added.map(function (s) { return s.id; });
      assignMasterRecordToProfiles_(targetProfileIds, 'skillCategory', 'skills', { id: categoryId }, addedIds, ctx.user.username);
    }
    res.library = getSkillsLibrary_();
    res.profiles = getAllResumeProfiles_();
    return apiSuccess_('Skills processed', res);
  });
}

function apiDeleteSkill(token, skillId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteSkill_(skillId, ctx.user.username);
    return apiSuccess_('Skill deleted', { library: getSkillsLibrary_() });
  });
}

function apiReorderSkillCategories(token, orderedIds) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var lib = reorderSkillCategories_(orderedIds, ctx.user.username);
    return apiSuccess_('Categories reordered', { library: lib });
  });
}

function apiReorderSkills(token, categoryId, orderedIds) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var lib = reorderSkills_(categoryId, orderedIds, ctx.user.username);
    return apiSuccess_('Skills reordered', { library: lib });
  });
}

// ==================== PROJECTS ====================

function apiSaveProject(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveProject_(payload, ctx.user.username);
    if (payload && Array.isArray(payload.targetProfileIds) && payload.targetProfileIds.length > 0) {
      assignMasterRecordToProfiles_(payload.targetProfileIds, 'project', 'projects', saved, [], ctx.user.username);
    }
    return apiSuccess_('Project saved', { project: saved, projects: getAllProjects_(), profiles: getAllResumeProfiles_() });
  });
}

function apiDuplicateProject(token, projectId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var created = duplicateProject_(projectId, ctx.user.username);
    return apiSuccess_('Project duplicated', { project: created, projects: getAllProjects_() });
  });
}

function apiDeleteProject(token, projectId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteProject_(projectId, ctx.user.username);
    return apiSuccess_('Project deleted', { projects: getAllProjects_() });
  });
}

// ==================== EDUCATION ====================

function apiSaveEducation(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveEducation_(payload, ctx.user.username);
    if (payload && Array.isArray(payload.targetProfileIds) && payload.targetProfileIds.length > 0) {
      assignMasterRecordToProfiles_(payload.targetProfileIds, 'education', 'education', saved, [], ctx.user.username);
    }
    return apiSuccess_('Education record saved', { item: saved, education: getAllEducation_(), profiles: getAllResumeProfiles_() });
  });
}

function apiDeleteEducation(token, educationId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteEducation_(educationId, ctx.user.username);
    return apiSuccess_('Education record deleted', { education: getAllEducation_() });
  });
}

function apiReorderEducation(token, orderedIds) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var list = reorderEducation_(orderedIds, ctx.user.username);
    return apiSuccess_('Education order updated', { education: list });
  });
}

// ==================== EXPERIENCE ====================

function apiSaveExperience(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveExperience_(payload, ctx.user.username);
    if (payload && Array.isArray(payload.targetProfileIds) && payload.targetProfileIds.length > 0) {
      assignMasterRecordToProfiles_(payload.targetProfileIds, 'experience', 'experience', saved, [], ctx.user.username);
    }
    return apiSuccess_('Experience saved', { item: saved, experiences: getAllExperiences_(), profiles: getAllResumeProfiles_() });
  });
}

function apiDeleteExperience(token, experienceId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteExperience_(experienceId, ctx.user.username);
    return apiSuccess_('Experience deleted', { experiences: getAllExperiences_() });
  });
}

function apiReorderExperiences(token, orderedIds) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var list = reorderExperiences_(orderedIds, ctx.user.username);
    return apiSuccess_('Experience order updated', { experiences: list });
  });
}

// ==================== CERTIFICATIONS ====================

function apiSaveCertification(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveCertification_(payload, ctx.user.username);
    if (payload && Array.isArray(payload.targetProfileIds) && payload.targetProfileIds.length > 0) {
      assignMasterRecordToProfiles_(payload.targetProfileIds, 'certification', 'certifications', saved, [], ctx.user.username);
    }
    return apiSuccess_('Certification saved', { item: saved, certifications: getAllCertifications_(), profiles: getAllResumeProfiles_() });
  });
}

function apiDeleteCertification(token, certId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteCertification_(certId, ctx.user.username);
    return apiSuccess_('Certification deleted', { certifications: getAllCertifications_() });
  });
}

// ==================== ACHIEVEMENTS ====================

function apiSaveAchievement(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveAchievement_(payload, ctx.user.username);
    if (payload && Array.isArray(payload.targetProfileIds) && payload.targetProfileIds.length > 0) {
      assignMasterRecordToProfiles_(payload.targetProfileIds, 'achievement', 'achievements', saved, [], ctx.user.username);
    }
    return apiSuccess_('Record saved', { item: saved, achievements: getAllAchievements_(), profiles: getAllResumeProfiles_() });
  });
}

function apiDeleteAchievement(token, achievementId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteAchievement_(achievementId, ctx.user.username);
    return apiSuccess_('Record deleted', { achievements: getAllAchievements_() });
  });
}

// ==================== CUSTOM SECTIONS ====================

function apiSaveCustomSection(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveCustomSection_(payload, ctx.user.username);
    return apiSuccess_('Custom section saved', { section: saved, customData: getAllCustomSectionsData_() });
  });
}

function apiDeleteCustomSection(token, sectionId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteCustomSection_(sectionId, ctx.user.username);
    return apiSuccess_('Custom section deleted', { customData: getAllCustomSectionsData_() });
  });
}

function apiSaveCustomSectionItem(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveCustomSectionItem_(payload, ctx.user.username);
    return apiSuccess_('Custom section item saved', { item: saved, customData: getAllCustomSectionsData_() });
  });
}

function apiDeleteCustomSectionItem(token, itemId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteCustomSectionItem_(itemId, ctx.user.username);
    return apiSuccess_('Custom section item deleted', { customData: getAllCustomSectionsData_() });
  });
}

function apiReorderCustomSections(token, orderedIds) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var data = reorderCustomSections_(orderedIds, ctx.user.username);
    return apiSuccess_('Custom sections reordered', { customData: data });
  });
}

// ==================== RESUME PROFILES & BUILDER ====================

function apiSaveResumeProfile(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveResumeProfile_(payload, ctx.user.username);
    return apiSuccess_('Resume profile saved', { profile: saved, profiles: getAllResumeProfiles_() });
  });
}

function apiDuplicateResumeProfile(token, profileId, newName) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var created = duplicateResumeProfile_(profileId, newName, ctx.user.username);
    return apiSuccess_('Resume profile duplicated', { profile: created, profiles: getAllResumeProfiles_() });
  });
}

function apiSetDefaultResumeProfile(token, profileId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var profiles = setDefaultResumeProfile_(profileId, ctx.user.username);
    return apiSuccess_('Default resume profile updated', { profiles: profiles });
  });
}

function apiDeleteResumeProfile(token, profileId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteResumeProfile_(profileId, ctx.user.username);
    return apiSuccess_('Resume profile deleted', { profiles: getAllResumeProfiles_() });
  });
}

function apiGetResumeWorkspace(token, profileId) {
  return runSafely_(function () {
    requireAuth_(token);
    var ws = getOrCreateResumeWorkspace_(profileId);
    return apiSuccess_('Resume builder workspace loaded', ws);
  });
}

function apiSaveResumeDraft(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveResumeDraft_(payload, ctx.user.username);
    return apiSuccess_('Draft saved', { draft: saved });
  });
}

function apiSyncDraftEntryFromMaster(token, profileId, entryId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var draft = syncDraftEntryFromMaster_(profileId, entryId, ctx.user.username);
    return apiSuccess_('Entry synced from Master Library', { draft: draft });
  });
}

function apiPushDraftEntryToMaster(token, profileId, entryId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var res = pushDraftEntryToMaster_(profileId, entryId, ctx.user.username);
    res.master = getMasterLibraryBundle_();
    return apiSuccess_('Resume edits saved to Master Library', res);
  });
}

function apiAnalyzeJobDescription(token, jdText, useAi) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var analysis = analyzeJobDescription_(jdText, !!useAi, ctx.user.username);
    return apiSuccess_('Job description analyzed', analysis);
  });
}

// ==================== PDF & DRIVE FILE ACCESS ====================

function apiGenerateResumePdf(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var result = generateAndSaveResumePdf_(payload, ctx.user.username);
    result.history = getResumeHistoryList_();
    return apiSuccess_('PDF generated and saved to Google Drive', result);
  });
}

function apiGetDriveFileBase64(token, fileId) {
  return runSafely_(function () {
    requireAuth_(token);
    var file = getDriveFileBase64_(fileId);
    return apiSuccess_('File loaded', file);
  });
}

function apiRegenerateHistoricalPdf(token, versionId, exportType) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var res = regeneratePdfFromVersion_(versionId, exportType, ctx.user.username);
    res.history = getResumeHistoryList_();
    return apiSuccess_('PDF regenerated from historical snapshot', res);
  });
}

function apiRestoreVersionToDraft(token, versionId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var draft = restoreVersionToDraft_(versionId, ctx.user.username);
    return apiSuccess_('Historical version restored to draft', { draft: draft });
  });
}

function apiRenameResumeHistory(token, versionId, newName) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var updated = renameResumeHistory_(versionId, newName, ctx.user.username);
    return apiSuccess_('Resume renamed', { version: updated, history: getResumeHistoryList_() });
  });
}

function apiDeleteResumeHistory(token, versionId, deleteDriveFile) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteResumeHistory_(versionId, !!deleteDriveFile, ctx.user.username);
    return apiSuccess_('History entry deleted', { history: getResumeHistoryList_() });
  });
}

// ==================== JOB APPLICATIONS TRACKER ====================

function apiSaveJobApplication(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var saved = saveJobApplication_(payload, ctx.user.username);
    return apiSuccess_('Job application saved', { item: saved, applications: getAllJobApplications_() });
  });
}

function apiDeleteJobApplication(token, applicationId) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    deleteJobApplication_(applicationId, ctx.user.username);
    return apiSuccess_('Job application deleted', { applications: getAllJobApplications_() });
  });
}

// ==================== BACKUP, SETTINGS & SYSTEM INIT ====================

function apiExportBackup(token, saveToDrive, notes) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var res = exportBackupJson_(!!saveToDrive, notes, ctx.user.username);
    res.backupInfo = getBackupStatusAndLogs_();
    return apiSuccess_('Backup exported successfully', res);
  });
}

function apiPreviewBackupImport(token, jsonString) {
  return runSafely_(function () {
    requireAuth_(token);
    var preview = previewBackupImport_(jsonString);
    return apiSuccess_('Backup validated', preview);
  });
}

function apiRestoreBackup(token, jsonString, mode, confirmed) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var res = restoreBackupJson_(jsonString, mode, !!confirmed, ctx.user.username);
    res.backupInfo = getBackupStatusAndLogs_();
    return apiSuccess_('Backup restored successfully', res);
  });
}

function apiSaveSettings(token, payload) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    if (payload.sessionTimeoutMinutes !== undefined) {
      var timeout = Math.max(15, Math.min(1440, toNumber_(payload.sessionTimeoutMinutes, 120)));
      upsertConfigValue_('sessionTimeoutMinutes', timeout, 'security');
    }
    if (payload.backupReminderDays !== undefined) {
      var days = Math.max(1, Math.min(365, toNumber_(payload.backupReminderDays, 14)));
      upsertConfigValue_('backupReminderDays', days, 'backup');
    }
    if (payload.defaultPaperSize) {
      upsertConfigValue_('defaultPaperSize', payload.defaultPaperSize === 'a4' ? 'a4' : 'letter', 'pdf');
    }
    if (payload.defaultPdfEngine) {
      upsertConfigValue_('defaultPdfEngine', payload.defaultPdfEngine === 'gdocs' ? 'gdocs' : 'vector', 'pdf');
    }
    if (payload.includePhoneTelLink !== undefined) {
      upsertConfigValue_('includePhoneTelLink', toBool_(payload.includePhoneTelLink, true), 'pdf');
    }
    if (payload.showProjectDates !== undefined) {
      upsertConfigValue_('showProjectDates', toBool_(payload.showProjectDates, false), 'pdf');
    }
    if (payload.aiEnabled !== undefined) {
      upsertConfigValue_('aiEnabled', toBool_(payload.aiEnabled, false), 'ai');
    }
    if (payload.geminiApiKey !== undefined && payload.geminiApiKey !== '') {
      setScriptProp_(PROP_KEYS.GEMINI_API_KEY, sanitizeStr_(payload.geminiApiKey, 300));
    } else if (payload.clearGeminiApiKey === true) {
      setScriptProp_(PROP_KEYS.GEMINI_API_KEY, null);
    }

    logActivity_('UPDATE_SETTINGS', 'AppConfig', '', 'Updated application settings', ctx.user.username);
    return apiSuccess_('Settings saved', { settings: buildSanitizedSettings_(getConfigMap_()) });
  });
}

function apiVerifyDatabaseHealth(token) {
  return runSafely_(function () {
    requireAuth_(token);
    var initInfo = initializeDatabase_();
    var sheetStats = getAllSheetNames_().map(function (name) {
      return { name: name, rowCount: getAllRows_(name, false).length };
    });
    return apiSuccess_('Database and Drive storage verified', {
      totalSheets: initInfo.totalSheets,
      createdSheets: initInfo.createdSheets,
      sheets: sheetStats
    });
  });
}

/**
 * Convenience function runnable manually from Apps Script Editor to initialize DB,
 * seed missing resume data from AKS_IT.pdf, and create Drive folders.
 */
function setupResumeStudioEnvironment() {
  var result = initializeDatabase_();
  unlockAndSyncOwnerInEditor_();
  Logger.log('=== RESUME STUDIO INITIALIZED ===');
  Logger.log('Google Sheet Name: ' + result.spreadsheetName);
  Logger.log('Open this Google Sheet URL: ' + result.spreadsheetUrl);
  Logger.log('Google Drive Folder ID: ' + result.driveFolderId);
  Logger.log('Row Counts -> PersonalInfo: ' + getAllRows_(SHEETS.PERSONAL_INFO, false).length +
    ', Skills: ' + getAllRows_(SHEETS.SKILLS, false).length +
    ', Projects: ' + getAllRows_(SHEETS.PROJECTS, false).length +
    ', Education: ' + getAllRows_(SHEETS.EDUCATION, false).length +
    ', Experiences: ' + getAllRows_(SHEETS.EXPERIENCES, false).length +
    ', Certifications: ' + getAllRows_(SHEETS.CERTIFICATIONS, false).length +
    ', Achievements: ' + getAllRows_(SHEETS.ACHIEVEMENTS, false).length);
  return result;
}

/**
 * Optional server helper if owner prefers setting password from Apps Script Editor.
 * Alternatively, type your password in the Google Sheet -> Users tab -> setPassword column.
 */
function setOwnerPasswordFromEditor(newPassword, recoveryKey) {
  return setOwnerPasswordFromServer_(newPassword, recoveryKey);
}

/**
 * Owner-only editor helper to wipe all career/profile/draft/history sheets completely fresh
 * while keeping Users login & AppConfig intact.
 */
function resetCareerDataToFresh() {
  var result = initializeDatabase_();
  unlockAndSyncOwnerInEditor_();
  var sheetsToClear = [
    SHEETS.PERSONAL_INFO,
    SHEETS.SKILL_CATEGORIES,
    SHEETS.SKILLS,
    SHEETS.PROJECTS,
    SHEETS.EDUCATION,
    SHEETS.EXPERIENCES,
    SHEETS.CERTIFICATIONS,
    SHEETS.ACHIEVEMENTS,
    SHEETS.CUSTOM_SECTIONS,
    SHEETS.CUSTOM_SECTION_ITEMS,
    SHEETS.RESUME_PROFILES,
    SHEETS.RESUME_PROFILE_ITEMS,
    SHEETS.RESUME_DRAFTS,
    SHEETS.RESUME_VERSIONS,
    SHEETS.GENERATED_RESUMES,
    SHEETS.JOB_APPLICATIONS,
    SHEETS.ACTIVITY_LOGS,
    SHEETS.BACKUP_LOGS
  ];
  sheetsToClear.forEach(function (name) {
    replaceSheetRows_(name, []);
  });
  seedInitialConfigAndProfilesIfEmpty_();
  Logger.log('All career data cleared fresh on Google Sheet: ' + result.spreadsheetUrl);
  return { cleared: true, spreadsheetUrl: result.spreadsheetUrl };
}


var RESUME_STUDIO_EMBEDDED_HTML = "<!DOCTYPE html>\n<html lang=\"en\" data-theme=\"light\">\n\n<head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, viewport-fit=cover\" />\n  <meta name=\"theme-color\" content=\"#1f6fb2\" />\n  <link id=\"rs-favicon\" rel=\"icon\" type=\"image/png\" href=\"data:image/png;base64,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\" />\n  <link id=\"rs-apple-icon\" rel=\"apple-touch-icon\" href=\"logo.png\" />\n  <title>Resume Studio — Personal Resume Management & Smart Generator</title>\n  <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\n  <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\n  <link\n    href=\"https://fonts.googleapis.com/css2?family=Carlito:ital,wght@0,400;0,700;1,400;1,700&family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap\"\n    rel=\"stylesheet\" />\n  <script src=\"https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js\" defer></script>\n  <script src=\"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js\" defer></script>\n  <style>\n    :root {\n      --font-sans: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;\n      --bg-app: #f8fafc;\n      --bg-surface: #ffffff;\n      --bg-elevated: #ffffff;\n      --bg-subtle: #f1f5f9;\n      --bg-hover: #f1f5f9;\n      --text-primary: #0f172a;\n      --text-secondary: #475569;\n      --text-muted: #64748b;\n      --border: #e2e8f0;\n      --border-strong: #cbd5e1;\n      --accent: #1f6fb2;\n      --accent-hover: #185a93;\n      --accent-soft: #e8f2fb;\n      --accent-text: #144d7e;\n      --success: #059669;\n      --success-soft: #ecfdf5;\n      --warning: #d97706;\n      --warning-soft: #fffbeb;\n      --danger: #dc2626;\n      --danger-soft: #fef2f2;\n      --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);\n      --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);\n      --shadow-lg: 0 16px 32px rgba(15, 23, 42, 0.14);\n      --radius-sm: 6px;\n      --radius-md: 10px;\n      --radius-lg: 14px;\n      --sidebar-w: 256px;\n      --sidebar-collapsed-w: 72px;\n      --topbar-h: 64px;\n      --transition: 160ms cubic-bezier(0.16, 1, 0.3, 1);\n    }\n\n    [data-theme=\"dark\"] {\n      --bg-app: #0b1120;\n      --bg-surface: #111827;\n      --bg-elevated: #1e293b;\n      --bg-subtle: #1e293b;\n      --bg-hover: #263349;\n      --text-primary: #f8fafc;\n      --text-secondary: #cbd5e1;\n      --text-muted: #94a3b8;\n      --border: #1e293b;\n      --border-strong: #334155;\n      --accent: #3b82f6;\n      --accent-hover: #60a5fa;\n      --accent-soft: rgba(59, 130, 246, 0.15);\n      --accent-text: #93c5fd;\n      --success: #10b981;\n      --success-soft: rgba(16, 185, 129, 0.15);\n      --warning: #f59e0b;\n      --warning-soft: rgba(245, 158, 11, 0.15);\n      --danger: #ef4444;\n      --danger-soft: rgba(239, 68, 68, 0.15);\n      --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.25);\n      --shadow-md: 0 6px 16px rgba(0, 0, 0, 0.35);\n      --shadow-lg: 0 18px 40px rgba(0, 0, 0, 0.5);\n    }\n\n    *,\n    *::before,\n    *::after {\n      box-sizing: border-box;\n    }\n\n    html,\n    body {\n      margin: 0;\n      padding: 0;\n      font-family: var(--font-sans);\n      background: var(--bg-app);\n      color: var(--text-primary);\n      font-size: 14px;\n      line-height: 1.5;\n      -webkit-font-smoothing: antialiased;\n      overflow-x: hidden;\n    }\n\n    .hidden {\n      display: none !important;\n    }\n\n    .muted {\n      color: var(--text-muted);\n    }\n\n    .text-sm {\n      font-size: 12.5px;\n    }\n\n    .text-xs {\n      font-size: 11.5px;\n    }\n\n    .font-semibold {\n      font-weight: 600;\n    }\n\n    .mt-2 {\n      margin-top: 8px;\n    }\n\n    .mt-3 {\n      margin-top: 12px;\n    }\n\n    .mt-4 {\n      margin-top: 16px;\n    }\n\n    .mb-3 {\n      margin-bottom: 12px;\n    }\n\n    .mb-4 {\n      margin-bottom: 16px;\n    }\n\n    /* Boot Loader */\n    .boot-loader {\n      position: fixed;\n      inset: 0;\n      z-index: 9999;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      background: var(--bg-app);\n    }\n\n    .boot-card {\n      text-align: center;\n      padding: 32px;\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      gap: 12px;\n    }\n\n    .boot-title {\n      font-size: 20px;\n      font-weight: 700;\n      letter-spacing: -0.02em;\n    }\n\n    .boot-sub {\n      font-size: 13px;\n      color: var(--text-muted);\n      max-width: 280px;\n    }\n\n    .spinner {\n      width: 26px;\n      height: 26px;\n      border-radius: 50%;\n      border: 2.5px solid var(--border-strong);\n      border-top-color: var(--accent);\n      animation: spin 0.7s linear infinite;\n    }\n\n    @keyframes spin {\n      to {\n        transform: rotate(360deg);\n      }\n    }\n\n    /* Brand Mark */\n    .brand-mark {\n      width: 38px;\n      height: 38px;\n      border-radius: 10px;\n      background: transparent;\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      flex-shrink: 0;\n      overflow: hidden;\n      box-shadow: 0 2px 8px rgba(15, 52, 96, 0.18);\n    }\n\n    .brand-mark img {\n      width: 100%;\n      height: 100%;\n      object-fit: cover;\n      border-radius: inherit;\n      display: block;\n    }\n\n    .brand-mark.lg {\n      width: 58px;\n      height: 58px;\n      border-radius: 15px;\n      box-shadow: 0 8px 20px rgba(15, 52, 96, 0.22);\n    }\n\n    .mobile-brand-logo {\n      display: none;\n      width: 30px;\n      height: 30px;\n      border-radius: 8px;\n    }\n\n    /* Auth Gate */\n    .auth-gate {\n      min-height: 100vh;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      padding: 24px;\n      background: var(--bg-app);\n    }\n\n    .auth-card {\n      width: 100%;\n      max-width: 440px;\n      background: var(--bg-surface);\n      border: 1px solid var(--border);\n      border-radius: var(--radius-lg);\n      padding: 32px;\n      box-shadow: var(--shadow-md);\n    }\n\n    .auth-header {\n      text-align: center;\n      margin-bottom: 24px;\n    }\n\n    .auth-header h1 {\n      margin: 12px 0 4px;\n      font-size: 22px;\n      font-weight: 700;\n      letter-spacing: -0.02em;\n    }\n\n    .auth-header p {\n      margin: 0;\n      font-size: 13px;\n      color: var(--text-muted);\n    }\n\n    /* Layout Shell */\n    .app-shell {\n      display: flex;\n      min-height: 100vh;\n      width: 100%;\n    }\n\n    .sidebar {\n      width: var(--sidebar-w);\n      flex-shrink: 0;\n      background: var(--bg-surface);\n      border-right: 1px solid var(--border);\n      display: flex;\n      flex-direction: column;\n      position: sticky;\n      top: 0;\n      height: 100vh;\n      transition: width var(--transition), transform var(--transition);\n      z-index: 40;\n    }\n\n    .sidebar.collapsed {\n      width: var(--sidebar-collapsed-w);\n    }\n\n    .sidebar.collapsed .brand-meta,\n    .sidebar.collapsed .nav-group-label,\n    .sidebar.collapsed .nav-item span,\n    .sidebar.collapsed .user-info {\n      display: none;\n    }\n\n    .sidebar.collapsed .sidebar-header {\n      justify-content: center;\n      padding: 14px 8px;\n    }\n\n    .sidebar.collapsed .sidebar-collapse-btn {\n      display: none;\n    }\n\n    .sidebar.collapsed .nav-item {\n      justify-content: center;\n      padding: 10px;\n    }\n\n    .sidebar.collapsed .user-pill {\n      justify-content: center;\n      padding: 8px;\n    }\n\n    .sidebar.collapsed .user-avatar {\n      display: none;\n    }\n\n    .sidebar-header {\n      height: var(--topbar-h);\n      padding: 0 14px;\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      border-bottom: 1px solid var(--border);\n    }\n\n    .brand-row {\n      display: flex;\n      align-items: center;\n      gap: 10px;\n      cursor: pointer;\n      min-width: 0;\n    }\n\n    .brand-meta {\n      display: flex;\n      flex-direction: column;\n      min-width: 0;\n    }\n\n    .brand-name {\n      font-weight: 700;\n      font-size: 14.5px;\n      letter-spacing: -0.01em;\n      white-space: nowrap;\n    }\n\n    .brand-tag {\n      font-size: 11px;\n      color: var(--text-muted);\n      white-space: nowrap;\n    }\n\n    .sidebar-scroll {\n      flex: 1;\n      overflow-y: auto;\n      padding: 12px 10px;\n    }\n\n    .nav-group {\n      margin-bottom: 16px;\n    }\n\n    .nav-group-label {\n      font-size: 10.5px;\n      font-weight: 600;\n      text-transform: uppercase;\n      letter-spacing: 0.06em;\n      color: var(--text-muted);\n      padding: 0 10px 6px;\n    }\n\n    .nav-item {\n      width: 100%;\n      display: flex;\n      align-items: center;\n      gap: 10px;\n      padding: 8.5px 10px;\n      border-radius: var(--radius-sm);\n      border: none;\n      background: transparent;\n      color: var(--text-secondary);\n      font-family: inherit;\n      font-size: 13.5px;\n      font-weight: 500;\n      cursor: pointer;\n      text-align: left;\n      transition: all var(--transition);\n      margin-bottom: 2px;\n    }\n\n    .nav-item:hover {\n      background: var(--bg-hover);\n      color: var(--text-primary);\n    }\n\n    .nav-item.active {\n      background: var(--accent-soft);\n      color: var(--accent-text);\n      font-weight: 600;\n    }\n\n    .nav-item svg {\n      width: 17px;\n      height: 17px;\n      flex-shrink: 0;\n    }\n\n    .sidebar-footer {\n      padding: 12px;\n      border-top: 1px solid var(--border);\n    }\n\n    .user-pill {\n      display: flex;\n      align-items: center;\n      gap: 10px;\n      padding: 6px 8px;\n      border-radius: var(--radius-md);\n      background: var(--bg-subtle);\n    }\n\n    .user-avatar {\n      width: 32px;\n      height: 32px;\n      border-radius: 50%;\n      background: var(--accent);\n      color: #fff;\n      font-weight: 700;\n      font-size: 13px;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      flex-shrink: 0;\n    }\n\n    .user-info {\n      flex: 1;\n      min-width: 0;\n    }\n\n    .user-name {\n      font-size: 13px;\n      font-weight: 600;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .user-role {\n      font-size: 11px;\n      color: var(--text-muted);\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    /* Main Wrapper & Topbar */\n    .main-wrapper {\n      flex: 1;\n      min-width: 0;\n      display: flex;\n      flex-direction: column;\n    }\n\n    .topbar {\n      height: var(--topbar-h);\n      background: var(--bg-surface);\n      border-bottom: 1px solid var(--border);\n      padding: 0 24px;\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 16px;\n      position: sticky;\n      top: 0;\n      z-index: 30;\n    }\n\n    .topbar-left {\n      display: flex;\n      align-items: center;\n      gap: 12px;\n      min-width: 0;\n    }\n\n    .mobile-menu-btn {\n      display: none;\n    }\n\n    .page-heading-wrap {\n      min-width: 0;\n    }\n\n    .topbar-title {\n      margin: 0;\n      font-size: 16px;\n      font-weight: 700;\n      letter-spacing: -0.01em;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .topbar-subtitle {\n      font-size: 12px;\n      color: var(--text-muted);\n      display: block;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .topbar-center {\n      flex: 1;\n      max-width: 420px;\n    }\n\n    .global-search-box {\n      position: relative;\n      width: 100%;\n    }\n\n    .global-search-box .search-ico {\n      position: absolute;\n      left: 11px;\n      top: 50%;\n      transform: translateY(-50%);\n      width: 15px;\n      height: 15px;\n      color: var(--text-muted);\n      pointer-events: none;\n    }\n\n    .global-search-box input {\n      width: 100%;\n      padding: 8px 12px 8px 34px;\n      border-radius: var(--radius-md);\n      border: 1px solid var(--border);\n      background: var(--bg-subtle);\n      color: var(--text-primary);\n      font-family: inherit;\n      font-size: 13px;\n      transition: border-color var(--transition), background var(--transition);\n    }\n\n    .global-search-box input:focus {\n      outline: none;\n      border-color: var(--accent);\n      background: var(--bg-surface);\n    }\n\n    .global-search-dropdown {\n      position: absolute;\n      top: calc(100% + 6px);\n      left: 0;\n      right: 0;\n      background: var(--bg-surface);\n      border: 1px solid var(--border);\n      border-radius: var(--radius-md);\n      box-shadow: var(--shadow-lg);\n      max-height: 360px;\n      overflow-y: auto;\n      z-index: 80;\n    }\n\n    .search-hit {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      padding: 10px 14px;\n      border-bottom: 1px solid var(--border);\n      cursor: pointer;\n    }\n\n    .search-hit:last-child {\n      border-bottom: none;\n    }\n\n    .search-hit:hover {\n      background: var(--bg-hover);\n    }\n\n    .topbar-right {\n      display: flex;\n      align-items: center;\n      gap: 10px;\n      flex-shrink: 0;\n    }\n\n    .save-badge {\n      font-size: 11.5px;\n      font-weight: 600;\n      padding: 4px 10px;\n      border-radius: 99px;\n      background: var(--success-soft);\n      color: var(--success);\n    }\n\n    .main-content {\n      flex: 1;\n      padding: 24px;\n      max-width: 1440px;\n      width: 100%;\n      margin: 0 auto;\n    }\n\n    .app-view {\n      display: none;\n      animation: fadeIn 150ms ease-out;\n    }\n\n    .app-view.active {\n      display: block;\n    }\n\n    @keyframes fadeIn {\n      from {\n        opacity: 0;\n        transform: translateY(3px);\n      }\n\n      to {\n        opacity: 1;\n        transform: translateY(0);\n      }\n    }\n\n    /* Cards, Grids, Stat Tiles */\n    .card {\n      background: var(--bg-surface);\n      border: 1px solid var(--border);\n      border-radius: var(--radius-lg);\n      padding: 20px;\n      box-shadow: var(--shadow-sm);\n    }\n\n    .card-header {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n      margin-bottom: 16px;\n      flex-wrap: wrap;\n    }\n\n    .card-title {\n      margin: 0;\n      font-size: 15.5px;\n      font-weight: 700;\n      letter-spacing: -0.01em;\n    }\n\n    .card-subtitle {\n      margin: 2px 0 0;\n      font-size: 12.5px;\n      color: var(--text-muted);\n    }\n\n    .grid-2 {\n      display: grid;\n      grid-template-columns: repeat(2, minmax(0, 1fr));\n      gap: 16px;\n    }\n\n    .grid-3 {\n      display: grid;\n      grid-template-columns: repeat(3, minmax(0, 1fr));\n      gap: 16px;\n    }\n\n    .grid-4 {\n      display: grid;\n      grid-template-columns: repeat(4, minmax(0, 1fr));\n      gap: 14px;\n    }\n\n    .stat-card {\n      background: var(--bg-surface);\n      border: 1px solid var(--border);\n      border-radius: var(--radius-md);\n      padding: 16px;\n      display: flex;\n      align-items: flex-start;\n      justify-content: space-between;\n      gap: 12px;\n      cursor: pointer;\n      transition: border-color var(--transition), transform var(--transition);\n    }\n\n    .stat-card:hover {\n      border-color: var(--accent);\n      transform: translateY(-1px);\n    }\n\n    .stat-value {\n      font-size: 24px;\n      font-weight: 700;\n      letter-spacing: -0.02em;\n      line-height: 1.2;\n    }\n\n    .stat-label {\n      font-size: 12.5px;\n      color: var(--text-muted);\n      margin-top: 2px;\n    }\n\n    .stat-icon {\n      width: 36px;\n      height: 36px;\n      border-radius: 9px;\n      background: var(--accent-soft);\n      color: var(--accent);\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      flex-shrink: 0;\n    }\n\n    /* Toolbar & Filters */\n    .section-toolbar {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n      margin-bottom: 18px;\n      flex-wrap: wrap;\n    }\n\n    .toolbar-filters {\n      display: flex;\n      align-items: center;\n      gap: 10px;\n      flex-wrap: wrap;\n      flex: 1;\n    }\n\n    /* Buttons */\n    .btn {\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      gap: 7px;\n      padding: 9px 15px;\n      border-radius: var(--radius-sm);\n      border: 1px solid var(--border-strong);\n      background: var(--bg-surface);\n      color: var(--text-primary);\n      font-family: inherit;\n      font-size: 13px;\n      font-weight: 600;\n      cursor: pointer;\n      transition: all var(--transition);\n      white-space: nowrap;\n      min-height: 36px;\n    }\n\n    .btn svg {\n      width: 15px;\n      height: 15px;\n      flex-shrink: 0;\n    }\n\n    .btn:hover:not(:disabled) {\n      background: var(--bg-hover);\n    }\n\n    .btn:disabled {\n      opacity: 0.55;\n      cursor: not-allowed;\n    }\n\n    .btn-sm {\n      padding: 6px 11px;\n      font-size: 12px;\n      min-height: 32px;\n    }\n\n    .btn-xs {\n      padding: 4px 8px;\n      font-size: 11.5px;\n      min-height: 26px;\n    }\n\n    .btn-primary {\n      background: var(--accent);\n      border-color: var(--accent);\n      color: #fff;\n    }\n\n    .btn-primary:hover:not(:disabled) {\n      background: var(--accent-hover);\n      border-color: var(--accent-hover);\n    }\n\n    .btn-success {\n      background: var(--success);\n      border-color: var(--success);\n      color: #fff;\n    }\n\n    .btn-danger {\n      background: var(--danger-soft);\n      border-color: transparent;\n      color: var(--danger);\n    }\n\n    .btn-danger:hover:not(:disabled) {\n      background: var(--danger);\n      color: #fff;\n    }\n\n    .btn-ghost {\n      background: transparent;\n      border-color: transparent;\n      color: var(--text-secondary);\n    }\n\n    .btn-ghost:hover:not(:disabled) {\n      background: var(--bg-hover);\n      color: var(--text-primary);\n    }\n\n    .icon-btn {\n      width: 34px;\n      height: 34px;\n      border-radius: var(--radius-sm);\n      border: 1px solid transparent;\n      background: transparent;\n      color: var(--text-secondary);\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      cursor: pointer;\n      transition: all var(--transition);\n      flex-shrink: 0;\n    }\n\n    .icon-btn:hover {\n      background: var(--bg-hover);\n      color: var(--text-primary);\n    }\n\n    .icon-btn svg {\n      width: 17px;\n      height: 17px;\n    }\n\n    /* Forms */\n    .form-grid {\n      display: grid;\n      grid-template-columns: repeat(2, minmax(0, 1fr));\n      gap: 14px;\n    }\n\n    .form-group {\n      display: flex;\n      flex-direction: column;\n      gap: 5px;\n      margin-bottom: 12px;\n    }\n\n    .form-group.full {\n      grid-column: 1 / -1;\n    }\n\n    .form-label {\n      font-size: 12.5px;\n      font-weight: 600;\n      color: var(--text-secondary);\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n    }\n\n    .form-label .req {\n      color: var(--danger);\n      margin-left: 2px;\n    }\n\n    .form-control,\n    select.form-control,\n    textarea.form-control {\n      width: 100%;\n      padding: 9px 12px;\n      border-radius: var(--radius-sm);\n      border: 1px solid var(--border-strong);\n      background: var(--bg-surface);\n      color: var(--text-primary);\n      font-family: inherit;\n      font-size: 13.5px;\n      transition: border-color var(--transition), box-shadow var(--transition);\n    }\n\n    .form-control:focus {\n      outline: none;\n      border-color: var(--accent);\n      box-shadow: 0 0 0 3px var(--accent-soft);\n    }\n\n    textarea.form-control {\n      min-height: 88px;\n      resize: vertical;\n    }\n\n    .form-hint {\n      font-size: 11.5px;\n      color: var(--text-muted);\n    }\n\n    .checkbox-row {\n      display: inline-flex;\n      align-items: center;\n      gap: 8px;\n      cursor: pointer;\n      font-size: 13px;\n      color: var(--text-primary);\n      user-select: none;\n    }\n\n    .checkbox-row input[type=\"checkbox\"] {\n      width: 16px;\n      height: 16px;\n      accent-color: var(--accent);\n      cursor: pointer;\n    }\n\n    /* Badges & Chips */\n    .badge {\n      display: inline-flex;\n      align-items: center;\n      gap: 5px;\n      padding: 3px 9px;\n      border-radius: 99px;\n      font-size: 11.5px;\n      font-weight: 600;\n      background: var(--bg-subtle);\n      color: var(--text-secondary);\n      border: 1px solid var(--border);\n    }\n\n    .badge-accent {\n      background: var(--accent-soft);\n      color: var(--accent-text);\n      border-color: transparent;\n    }\n\n    .badge-success {\n      background: var(--success-soft);\n      color: var(--success);\n      border-color: transparent;\n    }\n\n    .badge-warning {\n      background: var(--warning-soft);\n      color: var(--warning);\n      border-color: transparent;\n    }\n\n    .badge-danger {\n      background: var(--danger-soft);\n      color: var(--danger);\n      border-color: transparent;\n    }\n\n    .chip-list {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 6px;\n    }\n\n    .skill-chip {\n      display: inline-flex;\n      align-items: center;\n      gap: 6px;\n      padding: 5px 10px;\n      border-radius: 99px;\n      font-size: 12.5px;\n      font-weight: 500;\n      background: var(--bg-subtle);\n      border: 1px solid var(--border);\n      color: var(--text-primary);\n    }\n\n    .skill-chip.frequent {\n      border-color: var(--accent);\n      background: var(--accent-soft);\n      color: var(--accent-text);\n    }\n\n    /* Tables */\n    .table-wrap {\n      width: 100%;\n      overflow-x: auto;\n      border: 1px solid var(--border);\n      border-radius: var(--radius-md);\n    }\n\n    table.rs-table {\n      width: 100%;\n      border-collapse: collapse;\n      font-size: 13px;\n    }\n\n    table.rs-table th {\n      text-align: left;\n      padding: 11px 14px;\n      font-size: 11.5px;\n      font-weight: 600;\n      text-transform: uppercase;\n      letter-spacing: 0.04em;\n      color: var(--text-muted);\n      background: var(--bg-subtle);\n      border-bottom: 1px solid var(--border);\n    }\n\n    table.rs-table td {\n      padding: 12px 14px;\n      border-bottom: 1px solid var(--border);\n      vertical-align: middle;\n    }\n\n    table.rs-table tr:last-child td {\n      border-bottom: none;\n    }\n\n    table.rs-table tr:hover td {\n      background: var(--bg-hover);\n    }\n\n    /* Empty States & Banners */\n    .empty-state {\n      text-align: center;\n      padding: 40px 20px;\n      border: 1px dashed var(--border-strong);\n      border-radius: var(--radius-lg);\n      background: var(--bg-subtle);\n    }\n\n    .empty-state h3 {\n      margin: 10px 0 4px;\n      font-size: 15px;\n      font-weight: 600;\n    }\n\n    .empty-state p {\n      margin: 0 0 16px;\n      font-size: 13px;\n      color: var(--text-muted);\n      max-width: 380px;\n      margin-inline: auto;\n    }\n\n    .alert-banner {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n      padding: 12px 16px;\n      border-radius: var(--radius-md);\n      font-size: 13px;\n      border: 1px solid var(--border);\n      margin-bottom: 16px;\n      flex-wrap: wrap;\n    }\n\n    .alert-warning {\n      background: var(--warning-soft);\n      border-color: rgba(217, 119, 6, 0.3);\n      color: var(--text-primary);\n    }\n\n    .alert-info {\n      background: var(--accent-soft);\n      border-color: rgba(31, 111, 178, 0.25);\n      color: var(--text-primary);\n    }\n\n    .alert-danger {\n      background: var(--danger-soft);\n      border-color: rgba(220, 38, 38, 0.3);\n      color: var(--danger);\n    }\n\n    /* Tabs */\n    .tab-bar {\n      display: flex;\n      gap: 6px;\n      border-bottom: 1px solid var(--border);\n      margin-bottom: 18px;\n      overflow-x: auto;\n    }\n\n    .tab-btn {\n      padding: 9px 14px;\n      border: none;\n      background: transparent;\n      color: var(--text-muted);\n      font-family: inherit;\n      font-size: 13px;\n      font-weight: 600;\n      cursor: pointer;\n      border-bottom: 2px solid transparent;\n      white-space: nowrap;\n      transition: all var(--transition);\n    }\n\n    .tab-btn:hover {\n      color: var(--text-primary);\n    }\n\n    .tab-btn.active {\n      color: var(--accent);\n      border-bottom-color: var(--accent);\n    }\n\n    /* Builder Split Workspace */\n    .builder-layout {\n      display: grid;\n      grid-template-columns: minmax(380px, 1.05fr) minmax(380px, 1fr);\n      gap: 20px;\n      align-items: start;\n    }\n\n    .builder-config-pane {\n      display: flex;\n      flex-direction: column;\n      gap: 14px;\n    }\n\n    .builder-preview-pane {\n      position: sticky;\n      top: calc(var(--topbar-h) + 16px);\n      background: var(--bg-subtle);\n      border: 1px solid var(--border);\n      border-radius: var(--radius-lg);\n      padding: 14px;\n      display: flex;\n      flex-direction: column;\n      gap: 12px;\n    }\n\n    .preview-toolbar {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      flex-wrap: wrap;\n    }\n\n    .preview-viewport {\n      overflow: auto;\n      max-height: calc(100vh - 210px);\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      gap: 16px;\n      padding: 8px 4px;\n    }\n\n    /* Exact Resume Paper Sheet (Matches AKS_IT.pdf & AKS_IT_With Link.pdf) */\n    .resume-paper-scaler {\n      transform-origin: top center;\n    }\n\n    .resume-paper {\n      background: #ffffff;\n      color: #1a1a1a;\n      box-shadow: 0 6px 24px rgba(15, 23, 42, 0.14);\n      border: 1px solid #e2e8f0;\n      position: relative;\n      overflow: hidden;\n      font-family: 'Calibri', 'Carlito', 'Segoe UI', Arial, sans-serif;\n      line-height: 1.32;\n    }\n\n    .resume-paper.letter {\n      width: 816px;\n      min-height: 1056px;\n      padding: 26px 46px 38px;\n    }\n\n    .resume-paper.a4 {\n      width: 794px;\n      min-height: 1123px;\n      padding: 26px 46px 38px;\n    }\n\n    .resume-paper.tpl-executive {\n      padding: 36px 52px 42px;\n      color: #1a1a2e;\n    }\n\n    .resume-paper.tpl-executive .rp-name {\n      font-family: 'Calibri', 'Carlito', 'Segoe UI', Arial, sans-serif;\n      font-size: 27px;\n      color: #1a1a2e;\n      letter-spacing: 0.01em;\n    }\n\n    .resume-paper.tpl-executive .rp-headline {\n      color: #1565c0;\n      font-weight: 500;\n      margin-top: 4px;\n    }\n\n    .resume-paper.tpl-executive .rp-contact {\n      font-family: 'Calibri', 'Carlito', 'Segoe UI', Arial, sans-serif;\n      color: #555555;\n      margin-top: 5px;\n    }\n\n    .resume-paper.tpl-executive .rp-section-title {\n      color: #0f3460;\n      border-bottom: 2px solid #0f3460;\n      padding-bottom: 4px;\n      margin-bottom: 8px;\n    }\n\n    .resume-paper.tpl-executive .rp-entry-date {\n      color: #1565c0;\n      font-style: normal;\n      font-weight: 700;\n    }\n\n    .rp-skill-row.cols {\n      display: grid;\n      grid-template-columns: 148px 1fr;\n      gap: 10px;\n      align-items: baseline;\n      margin-bottom: 4px;\n    }\n\n    .rp-skill-row.cols .rp-skill-val {\n      color: #555555;\n    }\n\n    .rp-header {\n      text-align: center;\n      margin-bottom: 10px;\n    }\n\n    .rp-name {\n      font-family: 'Times New Roman', Times, serif;\n      font-size: 24px;\n      font-weight: 700;\n      color: #1a1a1a;\n      letter-spacing: 0.02em;\n      line-height: 1.15;\n      text-transform: uppercase;\n    }\n\n    .rp-headline {\n      font-size: 14.7px;\n      font-weight: 700;\n      color: #1f6fb2;\n      margin-top: 2px;\n    }\n\n    .rp-contact {\n      font-family: 'Times New Roman', Times, serif;\n      font-size: 12px;\n      color: #555555;\n      margin-top: 4px;\n      line-height: 1.4;\n    }\n\n    .rp-contact a,\n    .rp-link {\n      color: #0563c1;\n      text-decoration: underline;\n      text-underline-offset: 2px;\n    }\n\n    .rp-hard-url {\n      color: #1f6fb2;\n      font-weight: 400;\n      text-decoration: none;\n      word-break: break-word;\n    }\n\n    .rp-section {\n      margin-top: 10px;\n    }\n\n    .rp-section-title {\n      font-size: 14.7px;\n      font-weight: 700;\n      color: #1f6fb2;\n      text-transform: uppercase;\n      letter-spacing: 0.01em;\n      border-bottom: 1px solid #cccccc;\n      padding-bottom: 3px;\n      margin-bottom: 6px;\n    }\n\n    .rp-skill-row {\n      font-size: 13.3px;\n      color: #1a1a1a;\n      margin-bottom: 2px;\n    }\n\n    .rp-skill-row strong {\n      font-weight: 700;\n    }\n\n    .rp-entry {\n      margin-bottom: 7px;\n    }\n\n    .rp-entry-top {\n      display: flex;\n      justify-content: space-between;\n      align-items: baseline;\n      gap: 12px;\n    }\n\n    .rp-entry-title {\n      font-size: 14px;\n      font-weight: 700;\n      color: #1a1a1a;\n    }\n\n    .rp-entry-date {\n      font-size: 13.3px;\n      font-style: italic;\n      color: #555555;\n      white-space: nowrap;\n      flex-shrink: 0;\n    }\n\n    .rp-entry-sub {\n      font-size: 13px;\n      font-style: italic;\n      color: #555555;\n      margin-top: 1px;\n    }\n\n    .rp-bullets {\n      margin: 3px 0 2px;\n      padding-left: 36px;\n      list-style-type: disc;\n    }\n\n    .rp-bullets li {\n      font-size: 13.3px;\n      color: #1a1a1a;\n      margin-bottom: 1.5px;\n    }\n\n    /* Builder Accordion Item */\n    .builder-sec-card {\n      background: var(--bg-surface);\n      border: 1px solid var(--border);\n      border-radius: var(--radius-md);\n      overflow: hidden;\n    }\n\n    .builder-sec-head {\n      padding: 12px 14px;\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 10px;\n      background: var(--bg-subtle);\n      border-bottom: 1px solid var(--border);\n    }\n\n    .builder-item-row {\n      padding: 10px 14px;\n      border-bottom: 1px solid var(--border);\n      display: flex;\n      align-items: flex-start;\n      justify-content: space-between;\n      gap: 10px;\n    }\n\n    .builder-item-row:last-child {\n      border-bottom: none;\n    }\n\n    /* Modals & Toasts */\n    .modal-backdrop {\n      position: fixed;\n      inset: 0;\n      background: rgba(15, 23, 42, 0.55);\n      z-index: 100;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      padding: 16px;\n    }\n\n    .modal-dialog {\n      width: 100%;\n      max-width: 680px;\n      max-height: 90vh;\n      background: var(--bg-surface);\n      border: 1px solid var(--border);\n      border-radius: var(--radius-lg);\n      box-shadow: var(--shadow-lg);\n      display: flex;\n      flex-direction: column;\n      overflow: hidden;\n    }\n\n    .modal-dialog.modal-lg {\n      max-width: 920px;\n    }\n\n    .modal-dialog.modal-sm {\n      max-width: 440px;\n    }\n\n    .modal-header {\n      padding: 16px 20px;\n      border-bottom: 1px solid var(--border);\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n    }\n\n    .modal-title {\n      margin: 0;\n      font-size: 16px;\n      font-weight: 700;\n    }\n\n    .modal-body {\n      padding: 20px;\n      overflow-y: auto;\n      flex: 1;\n    }\n\n    .modal-footer {\n      padding: 14px 20px;\n      border-top: 1px solid var(--border);\n      display: flex;\n      align-items: center;\n      justify-content: flex-end;\n      gap: 10px;\n      background: var(--bg-subtle);\n    }\n\n    .toast-stack {\n      position: fixed;\n      bottom: 20px;\n      right: 20px;\n      z-index: 200;\n      display: flex;\n      flex-direction: column;\n      gap: 8px;\n      max-width: 380px;\n      width: calc(100% - 40px);\n    }\n\n    .toast-item {\n      background: var(--bg-surface);\n      border: 1px solid var(--border);\n      border-left: 4px solid var(--accent);\n      border-radius: var(--radius-md);\n      padding: 12px 14px;\n      box-shadow: var(--shadow-lg);\n      display: flex;\n      align-items: flex-start;\n      justify-content: space-between;\n      gap: 10px;\n      animation: fadeIn 160ms ease-out;\n    }\n\n    .toast-item.success {\n      border-left-color: var(--success);\n    }\n\n    .toast-item.error {\n      border-left-color: var(--danger);\n    }\n\n    .toast-item.warning {\n      border-left-color: var(--warning);\n    }\n\n    .sidebar-backdrop {\n      display: none;\n    }\n\n    .mobile-bottom-nav {\n      display: none;\n    }\n\n    /* Tablet Breakpoint */\n    @media (max-width: 1120px) {\n      .builder-layout {\n        grid-template-columns: 1fr;\n      }\n\n      .builder-preview-pane {\n        position: static;\n      }\n\n      .grid-4 {\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n      }\n\n      .grid-3 {\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n      }\n    }\n\n    /* Mobile Breakpoint */\n    @media (max-width: 768px) {\n      .sidebar {\n        position: fixed;\n        left: 0;\n        top: 0;\n        bottom: 0;\n        transform: translateX(-100%);\n        z-index: 90;\n        width: 270px;\n      }\n\n      .sidebar.mobile-open {\n        transform: translateX(0);\n      }\n\n      .sidebar-backdrop.visible {\n        display: block;\n        position: fixed;\n        inset: 0;\n        background: rgba(15, 23, 42, 0.45);\n        z-index: 85;\n      }\n\n      .sidebar-collapse-btn {\n        display: none;\n      }\n\n      .mobile-menu-btn {\n        display: inline-flex;\n      }\n\n      .mobile-brand-logo {\n        display: inline-flex;\n      }\n\n      .hide-mobile {\n        display: none !important;\n      }\n\n      .topbar {\n        padding: 0 12px;\n        gap: 8px;\n      }\n\n      .topbar-center {\n        max-width: none;\n      }\n\n      .main-content {\n        padding: 14px 12px 84px;\n      }\n\n      .grid-2,\n      .grid-3,\n      .grid-4,\n      .form-grid {\n        grid-template-columns: 1fr;\n      }\n\n      .btn {\n        min-height: 42px;\n      }\n\n      .mobile-bottom-nav {\n        display: grid;\n        grid-template-columns: repeat(5, 1fr);\n        position: fixed;\n        bottom: 0;\n        left: 0;\n        right: 0;\n        height: 60px;\n        background: var(--bg-surface);\n        border-top: 1px solid var(--border);\n        z-index: 70;\n      }\n\n      .mb-nav-item {\n        border: none;\n        background: transparent;\n        color: var(--text-muted);\n        display: flex;\n        flex-direction: column;\n        align-items: center;\n        justify-content: center;\n        gap: 3px;\n        font-family: inherit;\n        font-size: 10.5px;\n        font-weight: 600;\n        cursor: pointer;\n      }\n\n      .mb-nav-item.active {\n        color: var(--accent);\n      }\n\n      .mb-nav-item svg {\n        width: 18px;\n        height: 18px;\n      }\n\n      .toast-stack {\n        bottom: 72px;\n        right: 12px;\n        left: 12px;\n        width: auto;\n      }\n\n      .resume-paper.letter,\n      .resume-paper.a4 {\n        transform-origin: top left;\n      }\n    }\n  </style>\n\n  <script>\n    /* Optional: paste your Google Apps Script Web App (/exec) URL here so every device auto-connects on Netlify */\n    window.RS_CONFIG = window.RS_CONFIG || { gasUrl: 'https://script.google.com/macros/s/AKfycbyGCzvL3K6rw4o4NZETQEF3lFX8vCrCi8JxTkVmC3hvvh5iW7qXPdab8fHcCkEuVS4O-A/exec' };\n  </script>\n</head>\n\n<body>\n  <script>\n    /**\n     * JavaScript.html\n     * Core Frontend Application Store, Google Apps Script RPC Client, Router,\n     * Theme Persistence, Toast/Modal/Confirm UI Helpers, Global Search, and Web Share API.\n     */\n    (function () {\n      var TOKEN_STORAGE_KEY = 'rs_session_token_v1';\n      var THEME_STORAGE_KEY = 'rs_theme_v1';\n      var SIDEBAR_STORAGE_KEY = 'rs_sidebar_collapsed_v1';\n\n      function safeStorageGet(key) {\n        try { return localStorage.getItem(key); } catch (ignore) { return null; }\n      }\n\n      function safeStorageSet(key, val) {\n        try { localStorage.setItem(key, val); } catch (ignore) { }\n      }\n\n      function safeStorageRemove(key) {\n        try { localStorage.removeItem(key); } catch (ignore) { }\n      }\n\n      function getConfiguredGasUrl() {\n        if (window.RS_CONFIG && window.RS_CONFIG.gasUrl) {\n          return String(window.RS_CONFIG.gasUrl).trim();\n        }\n        return '';\n      }\n\n      function hasNativeGasRuntime() {\n        return typeof google !== 'undefined' && google.script && google.script.run;\n      }\n\n      var RS = {\n        state: {\n          token: '',\n          user: null,\n          initialized: false,\n          master: null,\n          profiles: [],\n          history: [],\n          applications: [],\n          backupInfo: {},\n          activityLogs: [],\n          settings: {},\n          currentView: 'dashboard',\n          activeProfileId: '',\n          builderWorkspace: null,\n          inFlightCount: 0\n        },\n\n        api: {\n          call: function (fnName, args) {\n            return new Promise(function (resolve, reject) {\n              var handleResult = function (res) {\n                if (!res || res.success === false) {\n                  var code = res && res.code ? res.code : 'ERROR';\n                  var msg = (res && res.message) ? res.message : 'Request failed.';\n                  if (code === 'UNAUTHORIZED') {\n                    RS.auth.handleUnauthorized(msg);\n                  }\n                  reject(new Error(msg));\n                } else {\n                  resolve(res);\n                }\n              };\n\n              if (hasNativeGasRuntime()) {\n                var runner = google.script.run\n                  .withSuccessHandler(handleResult)\n                  .withFailureHandler(function (err) {\n                    reject(new Error((err && err.message) ? err.message : String(err)));\n                  });\n                runner[fnName].apply(runner, args || []);\n                return;\n              }\n\n              var gasUrl = getConfiguredGasUrl();\n              if (!gasUrl) {\n                reject(new Error('Apps Script Web App URL not configured in index.html (RS_CONFIG.gasUrl).'));\n                return;\n              }\n\n              // Use text/plain to avoid CORS preflight OPTIONS against Google Apps Script doPost(e)\n              fetch(gasUrl, {\n                method: 'POST',\n                mode: 'cors',\n                redirect: 'follow',\n                headers: { 'Content-Type': 'text/plain;charset=utf-8' },\n                body: JSON.stringify({ fn: fnName, args: args || [] })\n              }).then(function (resp) {\n                if (!resp.ok) throw new Error('Backend HTTP error ' + resp.status);\n                return resp.text().then(function (txt) {\n                  var trimmed = String(txt || '').trim();\n                  if (!trimmed) throw new Error('Empty response from Google Apps Script backend.');\n                  if (trimmed.charAt(0) === '<') {\n                    throw new Error('Apps Script returned HTML instead of JSON. Re-deploy Web App as \"Execute as: Me\" and \"Who has access: Anyone\".');\n                  }\n                  try {\n                    return JSON.parse(trimmed);\n                  } catch (parseErr) {\n                    throw new Error('Invalid JSON response from backend.');\n                  }\n                });\n              }).then(handleResult).catch(function (err) {\n                reject(new Error((err && err.message) ? err.message : 'Could not reach Google Sheets backend.'));\n              });\n            });\n          },\n\n          authed: function (fnName) {\n            var extra = Array.prototype.slice.call(arguments, 1);\n            return RS.api.call(fnName, [RS.state.token].concat(extra));\n          }\n        },\n\n        ui: {\n          esc: function (str) {\n            return String(str === null || str === undefined ? '' : str)\n              .replace(/&/g, '&amp;')\n              .replace(/</g, '&lt;')\n              .replace(/>/g, '&gt;')\n              .replace(/\"/g, '&quot;')\n              .replace(/'/g, '&#39;');\n          },\n\n          escJsAttr: function (str) {\n            return RS.ui.esc(\n              String(str === null || str === undefined ? '' : str)\n                .replace(/\\\\/g, '\\\\\\\\')\n                .replace(/'/g, \"\\\\'\")\n                .replace(/\\r/g, ' ')\n                .replace(/\\n/g, ' ')\n            );\n          },\n\n          formatDateTime: function (iso) {\n            if (!iso) return '—';\n            var d = new Date(iso);\n            if (isNaN(d.getTime())) return String(iso);\n            return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) +\n              ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });\n          },\n\n          formatBytes: function (bytes) {\n            var n = Number(bytes || 0);\n            if (n < 1024) return n + ' B';\n            if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';\n            return (n / (1024 * 1024)).toFixed(2) + ' MB';\n          },\n\n          refreshIcons: function () {\n            if (window.lucide && typeof window.lucide.createIcons === 'function') {\n              try { window.lucide.createIcons(); } catch (ignore) { }\n            }\n          },\n\n          toast: function (message, type, title) {\n            var stack = document.getElementById('toast-stack');\n            if (!stack) return;\n            var item = document.createElement('div');\n            item.className = 'toast-item ' + (type || 'info');\n            item.innerHTML = '<div><div class=\"font-semibold text-sm\">' + RS.ui.esc(title || (type === 'error' ? 'Error' : type === 'success' ? 'Success' : 'Notice')) + '</div>' +\n              '<div class=\"text-xs muted mt-2\" style=\"margin-top:2px;\">' + RS.ui.esc(message) + '</div></div>' +\n              '<button class=\"icon-btn\" style=\"width:24px;height:24px;\" onclick=\"this.parentElement.remove()\">✕</button>';\n            stack.appendChild(item);\n            setTimeout(function () {\n              if (item.parentElement) item.remove();\n            }, 4500);\n          },\n\n          setSaveIndicator: function (text, show) {\n            var el = document.getElementById('save-indicator');\n            if (!el) return;\n            if (show === false) {\n              el.classList.add('hidden');\n              return;\n            }\n            el.textContent = text || 'Saved';\n            el.classList.remove('hidden');\n            clearTimeout(RS.ui._saveTimer);\n            if (text === 'Saved' || text === 'Auto-saved') {\n              RS.ui._saveTimer = setTimeout(function () { el.classList.add('hidden'); }, 2500);\n            }\n          },\n\n          openModal: function (title, bodyHtml, footerHtml, sizeClass) {\n            var backdrop = document.getElementById('rs-modal-backdrop');\n            var dialog = document.getElementById('rs-modal-dialog');\n            dialog.className = 'modal-dialog' + (sizeClass ? ' ' + sizeClass : '');\n            document.getElementById('rs-modal-title').textContent = title || 'Dialog';\n            document.getElementById('rs-modal-body').innerHTML = bodyHtml || '';\n            var foot = document.getElementById('rs-modal-footer');\n            if (footerHtml) {\n              foot.innerHTML = footerHtml;\n              foot.classList.remove('hidden');\n            } else {\n              foot.innerHTML = '';\n              foot.classList.add('hidden');\n            }\n            backdrop.classList.remove('hidden');\n            RS.ui.refreshIcons();\n          },\n\n          closeModal: function () {\n            document.getElementById('rs-modal-backdrop').classList.add('hidden');\n          },\n\n          _confirmResolve: null,\n          confirm: function (title, messageHtml, confirmText, isDanger) {\n            return new Promise(function (resolve) {\n              RS.ui._confirmResolve = resolve;\n              document.getElementById('rs-confirm-title').textContent = title || 'Confirm Action';\n              document.getElementById('rs-confirm-body').innerHTML = '<p style=\"margin:0;\">' + messageHtml + '</p>';\n              var okBtn = document.getElementById('rs-confirm-ok-btn');\n              okBtn.textContent = confirmText || 'Confirm';\n              okBtn.className = 'btn ' + (isDanger === false ? 'btn-primary' : 'btn-danger');\n              document.getElementById('rs-confirm-backdrop').classList.remove('hidden');\n            });\n          },\n\n          resolveConfirm: function (accepted) {\n            document.getElementById('rs-confirm-backdrop').classList.add('hidden');\n            if (RS.ui._confirmResolve) {\n              var fn = RS.ui._confirmResolve;\n              RS.ui._confirmResolve = null;\n              fn(!!accepted);\n            }\n          },\n\n          openPdfModal: function (base64Pdf, fileName, title) {\n            var modal = document.getElementById('rs-pdf-modal');\n            document.getElementById('rs-pdf-modal-title').textContent = title || fileName || 'Resume PDF';\n            document.getElementById('rs-pdf-modal-meta').textContent = fileName || '';\n            var list = document.getElementById('rs-pdf-canvas-list');\n            list.innerHTML = '<div class=\"spinner\"></div><div class=\"text-sm muted\">Rendering PDF preview...</div>';\n            modal.classList.remove('hidden');\n\n            document.getElementById('rs-pdf-modal-download-btn').onclick = function () {\n              RS.files.downloadBase64(base64Pdf, fileName, 'application/pdf');\n            };\n            document.getElementById('rs-pdf-modal-print-btn').onclick = function () {\n              RS.files.printBase64Pdf(base64Pdf);\n            };\n            document.getElementById('rs-pdf-modal-share-btn').onclick = function () {\n              RS.files.shareBase64Pdf(base64Pdf, fileName);\n            };\n\n            RS.files.renderPdfJs(base64Pdf, list);\n            RS.ui.refreshIcons();\n          },\n\n          closePdfModal: function () {\n            document.getElementById('rs-pdf-modal').classList.add('hidden');\n            document.getElementById('rs-pdf-canvas-list').innerHTML = '';\n          },\n\n          buildProfileAssignHtml: function (labelTxt) {\n            var list = RS.state.profiles || [];\n            if (list.length === 0) return '';\n            var activeId = RS.state.activeProfileId || '';\n            return '<div class=\"form-group full\" style=\"margin-top:8px; padding-top:10px; border-top:1px solid var(--border);\">' +\n              '<label class=\"form-label\">' + RS.ui.esc(labelTxt || 'Include in Resume Profile(s)') + '</label>' +\n              '<div style=\"display:flex; gap:10px; flex-wrap:wrap;\">' +\n              list.map(function (p) {\n                var chk = (activeId && p.id === activeId) ? ' checked' : '';\n                return '<label class=\"checkbox-row text-xs\" style=\"padding:3px 9px; border:1px solid var(--border); border-radius:99px; background:var(--bg-subtle);\">' +\n                  '<input type=\"checkbox\" class=\"rs-target-prof-cb\" value=\"' + RS.ui.esc(p.id) + '\"' + chk + ' /> ' +\n                  '<span>' + RS.ui.esc(p.name) + '</span></label>';\n              }).join('') +\n              '</div><span class=\"form-hint\">Checked profile(s) automatically include this record inside their isolated resume draft.</span></div>';\n          },\n\n          collectProfileAssignIds: function () {\n            var ids = [];\n            document.querySelectorAll('.rs-target-prof-cb:checked').forEach(function (cb) {\n              if (cb.value) ids.push(cb.value);\n            });\n            return ids;\n          },\n\n          applyTheme: function (theme) {\n            var t = theme === 'dark' ? 'dark' : 'light';\n            document.documentElement.setAttribute('data-theme', t);\n            safeStorageSet(THEME_STORAGE_KEY, t);\n            var btn = document.getElementById('theme-toggle-btn');\n            if (btn) {\n              btn.innerHTML = t === 'dark' ? '<i data-lucide=\"sun\"></i>' : '<i data-lucide=\"moon\"></i>';\n              RS.ui.refreshIcons();\n            }\n          },\n\n          toggleTheme: function () {\n            var cur = document.documentElement.getAttribute('data-theme') || 'light';\n            RS.ui.applyTheme(cur === 'dark' ? 'light' : 'dark');\n          },\n\n          toggleSidebar: function () {\n            var sb = document.getElementById('app-sidebar');\n            sb.classList.toggle('collapsed');\n            safeStorageSet(SIDEBAR_STORAGE_KEY, sb.classList.contains('collapsed') ? '1' : '0');\n          },\n\n          openMobileNav: function () {\n            document.getElementById('app-sidebar').classList.add('mobile-open');\n            document.getElementById('sidebar-backdrop').classList.add('visible');\n          },\n\n          closeMobileNav: function () {\n            document.getElementById('app-sidebar').classList.remove('mobile-open');\n            document.getElementById('sidebar-backdrop').classList.remove('visible');\n          },\n\n          withBusyButton: function (btnEl, loadingLabel, promiseFn) {\n            if (btnEl && btnEl.dataset.busy === '1') return Promise.resolve();\n            var origHtml = btnEl ? btnEl.innerHTML : '';\n            if (btnEl) {\n              btnEl.dataset.busy = '1';\n              btnEl.disabled = true;\n              if (loadingLabel) btnEl.textContent = loadingLabel;\n            }\n            return Promise.resolve().then(promiseFn).finally(function () {\n              if (btnEl) {\n                delete btnEl.dataset.busy;\n                btnEl.disabled = false;\n                btnEl.innerHTML = origHtml;\n                RS.ui.refreshIcons();\n              }\n            });\n          }\n        },\n\n        files: {\n          base64ToUint8: function (base64) {\n            var binStr = atob(String(base64 || '').replace(/^data:[^;]+;base64,/, ''));\n            var bytes = new Uint8Array(binStr.length);\n            for (var i = 0; i < binStr.length; i++) {\n              bytes[i] = binStr.charCodeAt(i);\n            }\n            return bytes;\n          },\n\n          readFileAsBase64: function (file) {\n            return new Promise(function (resolve, reject) {\n              var reader = new FileReader();\n              reader.onload = function () {\n                var res = String(reader.result || '');\n                var b64 = res.indexOf(',') !== -1 ? res.split(',')[1] : res;\n                resolve({ fileName: file.name, mimeType: file.type || 'application/octet-stream', base64Data: b64, size: file.size });\n              };\n              reader.onerror = function () { reject(new Error('Failed to read selected file.')); };\n              reader.readAsDataURL(file);\n            });\n          },\n\n          downloadBase64: function (base64, fileName, mimeType) {\n            var bytes = RS.files.base64ToUint8(base64);\n            var blob = new Blob([bytes], { type: mimeType || 'application/pdf' });\n            var url = URL.createObjectURL(blob);\n            var a = document.createElement('a');\n            a.href = url;\n            a.download = fileName || 'download.pdf';\n            document.body.appendChild(a);\n            a.click();\n            a.remove();\n            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);\n          },\n\n          downloadTextFile: function (text, fileName, mimeType) {\n            var blob = new Blob([text], { type: mimeType || 'application/json' });\n            var url = URL.createObjectURL(blob);\n            var a = document.createElement('a');\n            a.href = url;\n            a.download = fileName || 'backup.json';\n            document.body.appendChild(a);\n            a.click();\n            a.remove();\n            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);\n          },\n\n          printBase64Pdf: function (base64) {\n            var bytes = RS.files.base64ToUint8(base64);\n            var blob = new Blob([bytes], { type: 'application/pdf' });\n            var url = URL.createObjectURL(blob);\n            var win = window.open(url, '_blank');\n            if (!win) {\n              RS.ui.toast('Pop-up blocked. Downloading PDF so you can print manually.', 'warning');\n              RS.files.downloadBase64(base64, 'Resume_Print.pdf', 'application/pdf');\n              return;\n            }\n            setTimeout(function () {\n              try { win.focus(); win.print(); } catch (ignore) { }\n            }, 700);\n          },\n\n          shareBase64Pdf: function (base64, fileName) {\n            var bytes = RS.files.base64ToUint8(base64);\n            var file = new File([bytes], fileName || 'Resume.pdf', { type: 'application/pdf' });\n            if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {\n              return navigator.share({\n                title: fileName || 'Resume PDF',\n                text: 'Sharing resume PDF from Resume Studio',\n                files: [file]\n              }).then(function () {\n                RS.ui.toast('Shared PDF successfully.', 'success');\n              }).catch(function (err) {\n                if (err && err.name !== 'AbortError') {\n                  RS.files.showShareFallbackModal(base64, fileName);\n                }\n              });\n            }\n            RS.files.showShareFallbackModal(base64, fileName);\n          },\n\n          showShareFallbackModal: function (base64, fileName) {\n            RS.ui.openModal(\n              'Share Resume PDF',\n              '<p style=\"margin-top:0;\">Direct file sharing is unavailable in this browser. Download the PDF file below and attach it manually in WhatsApp or email.</p>' +\n              '<div style=\"display:flex; flex-direction:column; gap:10px;\">' +\n              '<button class=\"btn btn-primary\" id=\"share-dl-btn\"><i data-lucide=\"download\"></i><span>Download ' + RS.ui.esc(fileName) + '</span></button>' +\n              '<a class=\"btn\" href=\"https://wa.me/?text=' + encodeURIComponent('Hi, please find my resume attached: ' + fileName) + '\" target=\"_blank\" rel=\"noopener\"><i data-lucide=\"message-circle\"></i><span>Open WhatsApp Web (Attach downloaded PDF)</span></a>' +\n              '</div>',\n              '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Close</button>',\n              'modal-sm'\n            );\n            setTimeout(function () {\n              var btn = document.getElementById('share-dl-btn');\n              if (btn) btn.onclick = function () { RS.files.downloadBase64(base64, fileName, 'application/pdf'); };\n            }, 20);\n          },\n\n          renderPdfJs: function (base64, containerEl) {\n            if (!window.pdfjsLib) {\n              // Fallback embed if PDF.js CDN unavailable\n              var bytes = RS.files.base64ToUint8(base64);\n              var blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));\n              containerEl.innerHTML = '<iframe src=\"' + blobUrl + '\" style=\"width:100%; height:640px; border:none; border-radius:8px;\"></iframe>';\n              return;\n            }\n            window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';\n            var raw = RS.files.base64ToUint8(base64);\n            window.pdfjsLib.getDocument({ data: raw }).promise.then(function (pdf) {\n              containerEl.innerHTML = '';\n              var renderPage = function (num) {\n                return pdf.getPage(num).then(function (page) {\n                  var viewport = page.getViewport({ scale: 1.35 });\n                  var canvas = document.createElement('canvas');\n                  canvas.width = viewport.width;\n                  canvas.height = viewport.height;\n                  canvas.style.maxWidth = '100%';\n                  canvas.style.height = 'auto';\n                  canvas.style.background = '#fff';\n                  canvas.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)';\n                  containerEl.appendChild(canvas);\n                  return page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;\n                });\n              };\n              var chain = Promise.resolve();\n              for (var p = 1; p <= pdf.numPages; p++) {\n                (function (pageNo) {\n                  chain = chain.then(function () { return renderPage(pageNo); });\n                })(p);\n              }\n            }).catch(function () {\n              containerEl.innerHTML = '<div class=\"alert-banner alert-warning\">Preview unavailable; use Download or Print above.</div>';\n            });\n          }\n        },\n\n        router: {\n          go: function (viewName, params) {\n            if (!RS.state.token) return;\n            RS.state.currentView = viewName;\n            RS.ui.closeMobileNav();\n\n            document.querySelectorAll('.app-view').forEach(function (sec) {\n              sec.classList.remove('active');\n            });\n            var target = document.getElementById('view-' + viewName);\n            if (target) target.classList.add('active');\n\n            document.querySelectorAll('.nav-item, .mb-nav-item').forEach(function (btn) {\n              btn.classList.toggle('active', btn.dataset.view === viewName);\n            });\n\n            var viewCtrl = (window.RS_VIEWS && window.RS_VIEWS[viewName]) ? window.RS_VIEWS[viewName] : null;\n            document.getElementById('topbar-view-title').textContent = viewCtrl ? viewCtrl.title : viewName;\n            document.getElementById('topbar-view-subtitle').textContent = viewCtrl ? viewCtrl.subtitle : '';\n\n            if (viewCtrl && typeof viewCtrl.render === 'function') {\n              viewCtrl.render(params || {});\n            }\n            RS.ui.refreshIcons();\n            window.scrollTo({ top: 0, behavior: 'smooth' });\n          }\n        },\n\n        auth: {\n          showLogin: function (authMeta) {\n            document.getElementById('auth-gate').classList.remove('hidden');\n            document.getElementById('app-shell').classList.add('hidden');\n            document.getElementById('auth-login-form').classList.remove('hidden');\n            document.getElementById('auth-recovery-form').classList.add('hidden');\n            document.getElementById('login-error-box').classList.add('hidden');\n            var hint = document.getElementById('sheet-password-hint');\n            if (hint) {\n              hint.classList.toggle('hidden', !(authMeta && authMeta.hasPassword === false));\n            }\n            var idInp = document.getElementById('login-identifier');\n            if (idInp && !idInp.value && authMeta && authMeta.usernameHint) {\n              idInp.value = authMeta.usernameHint;\n            }\n          },\n          showRecovery: function () {\n            document.getElementById('auth-login-form').classList.add('hidden');\n            document.getElementById('auth-recovery-form').classList.remove('hidden');\n            document.getElementById('rec-error-box').classList.add('hidden');\n          },\n          handleLogin: function (ev) {\n            ev.preventDefault();\n            var btn = document.getElementById('login-submit-btn');\n            var errBox = document.getElementById('login-error-box');\n            errBox.classList.add('hidden');\n            var id = document.getElementById('login-identifier').value.trim();\n            var pw = document.getElementById('login-password').value;\n            RS.ui.withBusyButton(btn, 'Signing In...', function () {\n              return RS.api.call('apiLogin', [id, pw]).then(function (res) {\n                document.getElementById('login-password').value = '';\n                RS.auth.completeSession(res.data);\n              }).catch(function (err) {\n                errBox.textContent = err.message;\n                errBox.classList.remove('hidden');\n              });\n            });\n          },\n          handleRecovery: function (ev) {\n            ev.preventDefault();\n            var btn = document.getElementById('rec-submit-btn');\n            var errBox = document.getElementById('rec-error-box');\n            errBox.classList.add('hidden');\n            var id = document.getElementById('rec-identifier').value.trim();\n            var key = document.getElementById('rec-key').value;\n            var pw = document.getElementById('rec-new-password').value;\n            RS.ui.withBusyButton(btn, 'Resetting...', function () {\n              return RS.api.call('apiRecoverPassword', [id, key, pw]).then(function (res) {\n                RS.ui.toast(res.message, 'success');\n                RS.auth.showLogin();\n              }).catch(function (err) {\n                errBox.textContent = err.message;\n                errBox.classList.remove('hidden');\n              });\n            });\n          },\n          completeSession: function (sessionData) {\n            RS.state.token = sessionData.token;\n            RS.state.user = sessionData.user;\n            safeStorageSet(TOKEN_STORAGE_KEY, sessionData.token);\n            RS.loadWorkspace();\n          },\n          handleUnauthorized: function (msg) {\n            RS.state.token = '';\n            safeStorageRemove(TOKEN_STORAGE_KEY);\n            RS.auth.showLogin();\n            if (msg) RS.ui.toast(msg, 'warning', 'Session Expired');\n          },\n          logout: function () {\n            var tok = RS.state.token;\n            RS.state.token = '';\n            safeStorageRemove(TOKEN_STORAGE_KEY);\n            RS.api.call('apiLogout', [tok]).catch(function () { });\n            RS.auth.showLogin();\n            RS.ui.toast('Signed out cleanly.', 'info', 'Signed Out');\n          }\n        },\n\n        loadWorkspace: function () {\n          document.getElementById('app-boot-loader').classList.remove('hidden');\n          RS.api.authed('apiGetInitialAppData').then(function (res) {\n            var d = res.data || {};\n            RS.state.user = d.user;\n            RS.state.master = d.master;\n            RS.state.profiles = d.profiles || [];\n            RS.state.history = d.history || [];\n            RS.state.applications = d.applications || [];\n            RS.state.backupInfo = d.backupInfo || {};\n            RS.state.activityLogs = d.activityLogs || [];\n            RS.state.settings = d.settings || {};\n\n            if (!RS.state.activeProfileId && RS.state.profiles.length > 0) {\n              var def = RS.state.profiles.filter(function (p) { return p.isDefault; })[0] || RS.state.profiles[0];\n              RS.state.activeProfileId = def.id;\n            }\n\n            var u = RS.state.user || {};\n            document.getElementById('sidebar-user-name').textContent = u.fullName || u.username || 'Owner';\n            document.getElementById('sidebar-user-email').textContent = u.email || '';\n            document.getElementById('sidebar-user-avatar').textContent = String((u.fullName || u.username || 'R').charAt(0)).toUpperCase();\n\n            document.getElementById('auth-gate').classList.add('hidden');\n            document.getElementById('app-shell').classList.remove('hidden');\n            document.getElementById('app-boot-loader').classList.add('hidden');\n\n            RS.router.go(RS.state.currentView || 'dashboard');\n          }).catch(function (err) {\n            document.getElementById('app-boot-loader').classList.add('hidden');\n            RS.ui.toast(err.message, 'error', 'Workspace Load Error');\n          });\n        },\n\n        initGlobalSearch: function () {\n          var input = document.getElementById('global-search-input');\n          var drop = document.getElementById('global-search-results');\n          if (!input || !drop) return;\n\n          var timer = null;\n          input.addEventListener('input', function () {\n            clearTimeout(timer);\n            var q = input.value.trim();\n            if (!q) {\n              drop.classList.add('hidden');\n              drop.innerHTML = '';\n              return;\n            }\n            timer = setTimeout(function () {\n              RS.api.authed('apiGlobalSearch', q).then(function (res) {\n                var hits = (res.data && res.data.results) ? res.data.results : [];\n                if (hits.length === 0) {\n                  drop.innerHTML = '<div style=\"padding:12px 14px;\" class=\"text-sm muted\">No matching items found.</div>';\n                } else {\n                  drop.innerHTML = hits.map(function (h) {\n                    return '<div class=\"search-hit\" onclick=\"RS.router.go(\\'' + RS.ui.escJsAttr(h.section) + '\\'); document.getElementById(\\'global-search-results\\').classList.add(\\'hidden\\');\">' +\n                      '<div><div class=\"font-semibold text-sm\">' + RS.ui.esc(h.title) + '</div><div class=\"text-xs muted\">' + RS.ui.esc(h.subtitle || '') + '</div></div>' +\n                      '<span class=\"badge\">' + RS.ui.esc(h.type) + '</span>' +\n                      '</div>';\n                  }).join('');\n                }\n                drop.classList.remove('hidden');\n              }).catch(function () { });\n            }, 220);\n          });\n\n          document.addEventListener('click', function (ev) {\n            if (!input.contains(ev.target) && !drop.contains(ev.target)) {\n              drop.classList.add('hidden');\n            }\n          });\n\n          document.addEventListener('keydown', function (ev) {\n            if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {\n              ev.preventDefault();\n              input.focus();\n            }\n          });\n        },\n\n        bootstrap: function () {\n          RS.ui.applyTheme(safeStorageGet(THEME_STORAGE_KEY) || 'light');\n          if (safeStorageGet(SIDEBAR_STORAGE_KEY) === '1') {\n            document.getElementById('app-sidebar').classList.add('collapsed');\n          }\n          RS.initGlobalSearch();\n\n          var savedToken = safeStorageGet(TOKEN_STORAGE_KEY) || '';\n          RS.state.token = savedToken;\n          if (!hasNativeGasRuntime() && !getConfiguredGasUrl()) {\n            document.getElementById('app-boot-loader').classList.add('hidden');\n            RS.auth.showLogin({ usernameHint: 'aks' });\n            var errBox = document.getElementById('login-error-box');\n            if (errBox) {\n              errBox.textContent = 'Set your Google Apps Script /exec URL inside index.html (RS_CONFIG.gasUrl) before hosting on Netlify, or open your Google Apps Script Web App URL directly.';\n              errBox.classList.remove('hidden');\n            }\n            RS.ui.refreshIcons();\n            return;\n          }\n          RS.api.call('apiGetAuthState', [savedToken]).then(function (res) {\n            var d = res.data || {};\n            document.getElementById('app-boot-loader').classList.add('hidden');\n            if (d.authenticated) {\n              RS.loadWorkspace();\n            } else {\n              RS.auth.showLogin(d);\n            }\n            RS.ui.refreshIcons();\n          }).catch(function (err) {\n            document.getElementById('app-boot-loader').classList.add('hidden');\n            RS.auth.showLogin();\n            RS.ui.toast(err.message, 'error', 'Connection Error');\n          });\n        }\n      };\n\n      window.RS = RS;\n      document.addEventListener('DOMContentLoaded', function () {\n        if (hasNativeGasRuntime()) {\n          var fav = document.getElementById('rs-favicon');\n          if (fav && fav.href) {\n            var imgs = document.querySelectorAll('img.rs-brand-img');\n            for (var i = 0; i < imgs.length; i += 1) {\n              imgs[i].src = fav.href;\n            }\n            var apple = document.getElementById('rs-apple-icon');\n            if (apple) apple.href = fav.href;\n          }\n        }\n        RS.bootstrap();\n      });\n    })();\n  </script>\n\n  <!-- Global Boot Loader -->\n  <div id=\"app-boot-loader\" class=\"boot-loader\">\n    <div class=\"boot-card\">\n      <div class=\"brand-mark lg\" aria-hidden=\"true\">\n        <img class=\"rs-brand-img\" src=\"logo.png\" onerror=\"this.onerror=null;var f=document.getElementById('rs-favicon');if(f)this.src=f.href;\" alt=\"Resume Studio\" />\n      </div>\n      <div class=\"boot-title\">Resume Studio</div>\n      <div class=\"boot-sub\">One Profile. Multiple Possibilities. One Perfect Resume.</div>\n      <div class=\"spinner\" aria-label=\"Loading\"></div>\n    </div>\n  </div>\n\n  <!-- Auth Gate (Login / First-Run Setup / Recovery) -->\n  <!-- Auth.html: Clean Sign In & Account Recovery -->\n  <div id=\"auth-gate\" class=\"auth-gate hidden\">\n    <div class=\"auth-card\">\n      <div class=\"auth-header\">\n        <div class=\"brand-mark lg\" style=\"margin:0 auto;\" aria-hidden=\"true\">\n          <img class=\"rs-brand-img\" src=\"logo.png\" onerror=\"this.onerror=null;var f=document.getElementById('rs-favicon');if(f)this.src=f.href;\" alt=\"Resume Studio\" />\n        </div>\n        <h1 id=\"auth-heading\">Resume Studio</h1>\n        <p id=\"auth-subheading\">One Profile. Multiple Possibilities. One Perfect Resume.</p>\n      </div>\n\n      <!-- Sheet Password Notice (shown only when no password is active yet) -->\n      <div id=\"sheet-password-hint\" class=\"alert-banner alert-info mb-3 hidden\">\n        <div class=\"text-xs\">\n          <strong>Set Password in Google Sheet:</strong> Open your <em>Resume Studio Database</em> Google Sheet &rarr;\n          <strong>Users</strong> tab &rarr; enter your password in the <strong>setPassword</strong> column, then sign in\n          below.\n        </div>\n      </div>\n\n      <!-- Login Form -->\n      <form id=\"auth-login-form\" onsubmit=\"RS.auth.handleLogin(event)\">\n        <div class=\"form-group\">\n          <label class=\"form-label\">Username or Email <span class=\"req\">*</span></label>\n          <input type=\"text\" class=\"form-control\" id=\"login-identifier\" required autocomplete=\"username\"\n            placeholder=\"aks or aaksingh909@gmail.com\" />\n        </div>\n        <div class=\"form-group\">\n          <label class=\"form-label\">Password <span class=\"req\">*</span></label>\n          <input type=\"password\" class=\"form-control\" id=\"login-password\" required autocomplete=\"current-password\"\n            placeholder=\"Enter your password\" />\n        </div>\n        <div id=\"login-error-box\" class=\"alert-banner alert-danger hidden\"></div>\n        <button type=\"submit\" class=\"btn btn-primary\" style=\"width:100%;\" id=\"login-submit-btn\">\n          Sign In to Resume Studio\n        </button>\n        <div style=\"display:flex; justify-content:space-between; align-items:center; margin-top:14px;\">\n          <button type=\"button\" class=\"btn btn-ghost btn-sm\" onclick=\"RS.auth.showRecovery()\">Forgot password?</button>\n          <span class=\"text-xs muted\">Single-user private access</span>\n        </div>\n      </form>\n\n      <!-- Recovery Form -->\n      <form id=\"auth-recovery-form\" class=\"hidden\" onsubmit=\"RS.auth.handleRecovery(event)\">\n        <div class=\"alert-banner alert-info mb-3\">\n          <div>Enter your username/email and Recovery Key (or update password directly in the <strong>Users &rarr;\n              setPassword</strong> sheet column).</div>\n        </div>\n        <div class=\"form-group\">\n          <label class=\"form-label\">Username or Email <span class=\"req\">*</span></label>\n          <input type=\"text\" class=\"form-control\" id=\"rec-identifier\" required />\n        </div>\n        <div class=\"form-group\">\n          <label class=\"form-label\">Recovery Key <span class=\"req\">*</span></label>\n          <input type=\"password\" class=\"form-control\" id=\"rec-key\" required />\n        </div>\n        <div class=\"form-group\">\n          <label class=\"form-label\">New Password (min 6 chars) <span class=\"req\">*</span></label>\n          <input type=\"password\" class=\"form-control\" id=\"rec-new-password\" required minlength=\"6\"\n            autocomplete=\"new-password\" />\n        </div>\n        <div id=\"rec-error-box\" class=\"alert-banner alert-danger hidden\"></div>\n        <div style=\"display:flex; gap:8px;\">\n          <button type=\"button\" class=\"btn\" style=\"flex:1;\" onclick=\"RS.auth.showLogin()\">Back</button>\n          <button type=\"submit\" class=\"btn btn-primary\" style=\"flex:2;\" id=\"rec-submit-btn\">Reset Password</button>\n        </div>\n      </form>\n    </div>\n  </div>\n\n\n  <!-- Authenticated SaaS Workspace Shell -->\n  <div id=\"app-shell\" class=\"app-shell hidden\">\n    <!-- Mobile Sidebar Backdrop -->\n    <div id=\"sidebar-backdrop\" class=\"sidebar-backdrop\" onclick=\"RS.ui.closeMobileNav()\"></div>\n\n    <!-- Collapsible Sidebar -->\n    <aside id=\"app-sidebar\" class=\"sidebar\" aria-label=\"Primary Navigation\">\n      <div class=\"sidebar-header\">\n        <div class=\"brand-row\" onclick=\"RS.router.go('dashboard')\" role=\"button\" tabindex=\"0\">\n          <div class=\"brand-mark\" aria-hidden=\"true\">\n            <img class=\"rs-brand-img\" src=\"logo.png\" onerror=\"this.onerror=null;var f=document.getElementById('rs-favicon');if(f)this.src=f.href;\" alt=\"Resume Studio\" />\n          </div>\n          <div class=\"brand-meta\">\n            <span class=\"brand-name\">Resume Studio</span>\n            <span class=\"brand-tag\">Personal Career OS</span>\n          </div>\n        </div>\n        <button class=\"icon-btn sidebar-collapse-btn\" onclick=\"RS.ui.toggleSidebar()\" title=\"Collapse sidebar\"\n          aria-label=\"Toggle sidebar\">\n          <i data-lucide=\"panel-left-close\"></i>\n        </button>\n      </div>\n\n      <div class=\"sidebar-scroll\">\n        <div class=\"nav-group\">\n          <div class=\"nav-group-label\">Overview</div>\n          <button class=\"nav-item\" data-view=\"dashboard\" onclick=\"RS.router.go('dashboard')\">\n            <i data-lucide=\"layout-dashboard\"></i><span>Dashboard</span>\n          </button>\n        </div>\n\n        <div class=\"nav-group\">\n          <div class=\"nav-group-label\">Master Career Library</div>\n          <button class=\"nav-item\" data-view=\"personal\" onclick=\"RS.router.go('personal')\">\n            <i data-lucide=\"user-circle\"></i><span>Personal Info</span>\n          </button>\n          <button class=\"nav-item\" data-view=\"skills\" onclick=\"RS.router.go('skills')\">\n            <i data-lucide=\"sparkles\"></i><span>Skills Library</span>\n          </button>\n          <button class=\"nav-item\" data-view=\"projects\" onclick=\"RS.router.go('projects')\">\n            <i data-lucide=\"folder-git-2\"></i><span>Projects</span>\n          </button>\n          <button class=\"nav-item\" data-view=\"experience\" onclick=\"RS.router.go('experience')\">\n            <i data-lucide=\"briefcase\"></i><span>Experience</span>\n          </button>\n          <button class=\"nav-item\" data-view=\"education\" onclick=\"RS.router.go('education')\">\n            <i data-lucide=\"graduation-cap\"></i><span>Education</span>\n          </button>\n          <button class=\"nav-item\" data-view=\"certifications\" onclick=\"RS.router.go('certifications')\">\n            <i data-lucide=\"award\"></i><span>Certifications</span>\n          </button>\n          <button class=\"nav-item\" data-view=\"achievements\" onclick=\"RS.router.go('achievements')\">\n            <i data-lucide=\"trophy\"></i><span>Achievements &amp; Lead</span>\n          </button>\n          <button class=\"nav-item\" data-view=\"custom\" onclick=\"RS.router.go('custom')\">\n            <i data-lucide=\"layers\"></i><span>Custom Sections</span>\n          </button>\n        </div>\n\n        <div class=\"nav-group\">\n          <div class=\"nav-group-label\">Resume Engine</div>\n          <button class=\"nav-item\" data-view=\"profiles\" onclick=\"RS.router.go('profiles')\">\n            <i data-lucide=\"id-card\"></i><span>Resume Profiles</span>\n          </button>\n          <button class=\"nav-item\" data-view=\"builder\" onclick=\"RS.router.go('builder')\">\n            <i data-lucide=\"file-pen-line\"></i><span>Builder &amp; Preview</span>\n          </button>\n          <button class=\"nav-item\" data-view=\"history\" onclick=\"RS.router.go('history')\">\n            <i data-lucide=\"history\"></i><span>History &amp; Tracker</span>\n          </button>\n        </div>\n\n        <div class=\"nav-group\">\n          <div class=\"nav-group-label\">System</div>\n          <button class=\"nav-item\" data-view=\"settings\" onclick=\"RS.router.go('settings')\">\n            <i data-lucide=\"settings\"></i><span>Settings &amp; Backup</span>\n          </button>\n        </div>\n      </div>\n\n      <div class=\"sidebar-footer\">\n        <div class=\"user-pill\">\n          <div class=\"user-avatar\" id=\"sidebar-user-avatar\">A</div>\n          <div class=\"user-info\">\n            <div class=\"user-name\" id=\"sidebar-user-name\">Owner</div>\n            <div class=\"user-role\" id=\"sidebar-user-email\">Authorized</div>\n          </div>\n          <button class=\"icon-btn\" onclick=\"RS.auth.logout()\" title=\"Sign out\" aria-label=\"Sign out\">\n            <i data-lucide=\"log-out\"></i>\n          </button>\n        </div>\n      </div>\n    </aside>\n\n    <!-- Main Workspace Area -->\n    <div class=\"main-wrapper\">\n      <header class=\"topbar\">\n        <div class=\"topbar-left\">\n          <button class=\"icon-btn mobile-menu-btn\" onclick=\"RS.ui.openMobileNav()\" aria-label=\"Open menu\">\n            <i data-lucide=\"menu\"></i>\n          </button>\n          <div class=\"brand-mark mobile-brand-logo\" aria-hidden=\"true\">\n            <img class=\"rs-brand-img\" src=\"logo.png\" onerror=\"this.onerror=null;var f=document.getElementById('rs-favicon');if(f)this.src=f.href;\" alt=\"Resume Studio\" />\n          </div>\n          <div class=\"page-heading-wrap\">\n            <h1 class=\"topbar-title\" id=\"topbar-view-title\">Dashboard</h1>\n            <span class=\"topbar-subtitle\" id=\"topbar-view-subtitle\">Centralized career workspace</span>\n          </div>\n        </div>\n\n        <div class=\"topbar-center\">\n          <div class=\"global-search-box\">\n            <i data-lucide=\"search\" class=\"search-ico\"></i>\n            <input type=\"search\" id=\"global-search-input\"\n              placeholder=\"Search skills, projects, profiles, resumes... (Ctrl+K)\" autocomplete=\"off\" />\n            <div id=\"global-search-results\" class=\"global-search-dropdown hidden\"></div>\n          </div>\n        </div>\n\n        <div class=\"topbar-right\">\n          <span id=\"save-indicator\" class=\"save-badge hidden\">Saved</span>\n          <button class=\"btn btn-sm btn-primary hide-mobile\" onclick=\"RS.router.go('builder')\">\n            <i data-lucide=\"file-plus-2\"></i><span>Build Resume</span>\n          </button>\n          <button class=\"icon-btn\" id=\"theme-toggle-btn\" onclick=\"RS.ui.toggleTheme()\" title=\"Toggle Light/Dark theme\"\n            aria-label=\"Toggle theme\">\n            <i data-lucide=\"moon\"></i>\n          </button>\n        </div>\n      </header>\n\n      <main class=\"main-content\" id=\"main-content\">\n        <!-- Dashboard.html -->\n        <section id=\"view-dashboard\" class=\"app-view\">\n          <div id=\"dashboard-alerts\"></div>\n\n          <!-- Stats Grid -->\n          <div class=\"grid-4\" id=\"dashboard-stats-grid\"></div>\n\n          <!-- Quick Actions -->\n          <div class=\"card mt-4\">\n            <div class=\"card-header\">\n              <div>\n                <h2 class=\"card-title\">Quick Actions</h2>\n                <p class=\"card-subtitle\">Jump directly into adding career records or tailoring a job-specific resume</p>\n              </div>\n            </div>\n            <div style=\"display:flex; flex-wrap:wrap; gap:10px;\">\n              <button class=\"btn btn-primary\" onclick=\"RS.router.go('builder')\">\n                <i data-lucide=\"file-plus-2\"></i><span>Generate Resume</span>\n              </button>\n              <button class=\"btn\" onclick=\"RS.router.go('profiles', { action: 'new' })\">\n                <i data-lucide=\"id-card\"></i><span>Create Resume Profile</span>\n              </button>\n              <button class=\"btn\" onclick=\"RS.router.go('projects', { action: 'new' })\">\n                <i data-lucide=\"folder-plus\"></i><span>Add Project</span>\n              </button>\n              <button class=\"btn\" onclick=\"RS.router.go('skills', { action: 'new' })\">\n                <i data-lucide=\"sparkles\"></i><span>Add Skill</span>\n              </button>\n              <button class=\"btn\" onclick=\"RS.router.go('certifications', { action: 'new' })\">\n                <i data-lucide=\"award\"></i><span>Add Certificate</span>\n              </button>\n              <button class=\"btn\" onclick=\"RS.router.go('history')\">\n                <i data-lucide=\"history\"></i><span>View Resume History</span>\n              </button>\n            </div>\n          </div>\n\n          <!-- Recent Resumes & Updates -->\n          <div class=\"grid-2 mt-4\">\n            <div class=\"card\">\n              <div class=\"card-header\">\n                <div>\n                  <h2 class=\"card-title\">Recently Generated Resumes</h2>\n                  <p class=\"card-subtitle\">Latest snapshots stored in Google Drive</p>\n                </div>\n                <button class=\"btn btn-sm\" onclick=\"RS.router.go('history')\">View All</button>\n              </div>\n              <div id=\"dashboard-recent-resumes\"></div>\n            </div>\n\n            <div class=\"card\">\n              <div class=\"card-header\">\n                <div>\n                  <h2 class=\"card-title\">Recently Updated Information</h2>\n                  <p class=\"card-subtitle\">Latest master library changes</p>\n                </div>\n              </div>\n              <div id=\"dashboard-recent-updates\"></div>\n            </div>\n          </div>\n\n          <!-- Activity Log -->\n          <div class=\"card mt-4\">\n            <div class=\"card-header\">\n              <div>\n                <h2 class=\"card-title\">Recent Activity Timeline</h2>\n                <p class=\"card-subtitle\">Audit trail across master data, drafts, PDFs, and backups</p>\n              </div>\n            </div>\n            <div id=\"dashboard-activity-logs\"></div>\n          </div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.dashboard = {\n            title: 'Dashboard',\n            subtitle: 'Centralized career information & resume generation overview',\n            render: function () {\n              var m = RS.state.master || {};\n              var profiles = RS.state.profiles || [];\n              var history = RS.state.history || [];\n              var backup = RS.state.backupInfo || {};\n              var pi = m.personalInfo || {};\n\n              // Missing Information Alerts & Backup Reminders\n              var alertsHtml = '';\n              var missing = [];\n              if (!pi.fullName) missing.push('Full Name');\n              if (!pi.email) missing.push('Professional Email');\n              if (!pi.phone) missing.push('Phone Number');\n              if ((m.skills || []).length === 0) missing.push('Skills');\n              if ((m.projects || []).length === 0) missing.push('Projects');\n              if ((m.education || []).length === 0) missing.push('Education');\n\n              if (missing.length > 0) {\n                alertsHtml += '<div class=\"alert-banner alert-warning\">' +\n                  '<div><strong>Complete your Master Library:</strong> Missing ' + RS.ui.esc(missing.join(', ')) + '. Add your details once to reuse across all resumes.</div>' +\n                  '<button class=\"btn btn-sm btn-primary\" onclick=\"RS.router.go(\\'personal\\')\">Update Personal Info</button>' +\n                  '</div>';\n              }\n              if (backup.reminderDue) {\n                var lastTxt = backup.lastBackupAt ? ('Last backup: ' + RS.ui.formatDateTime(backup.lastBackupAt)) : 'No backup exported yet';\n                alertsHtml += '<div class=\"alert-banner alert-info\">' +\n                  '<div><strong>Backup Reminder:</strong> ' + RS.ui.esc(lastTxt) + '. Export a JSON snapshot to protect your career data.</div>' +\n                  '<button class=\"btn btn-sm\" onclick=\"RS.router.go(\\'settings\\')\">Backup Now</button>' +\n                  '</div>';\n              }\n              document.getElementById('dashboard-alerts').innerHTML = alertsHtml;\n\n              // Stats Cards\n              var stats = [\n                { label: 'Projects', value: (m.projects || []).length, icon: 'folder-git-2', view: 'projects' },\n                { label: 'Skills', value: (m.skills || []).length, icon: 'sparkles', view: 'skills' },\n                { label: 'Certificates', value: (m.certifications || []).length, icon: 'award', view: 'certifications' },\n                { label: 'Education', value: (m.education || []).length, icon: 'graduation-cap', view: 'education' },\n                { label: 'Experiences', value: (m.experiences || []).length, icon: 'briefcase', view: 'experience' },\n                { label: 'Resume Profiles', value: profiles.length, icon: 'id-card', view: 'profiles' },\n                { label: 'Generated Resumes', value: history.length, icon: 'file-check-2', view: 'history' },\n                { label: 'Achievements & Lead', value: (m.achievements || []).length, icon: 'trophy', view: 'achievements' }\n              ];\n\n              document.getElementById('dashboard-stats-grid').innerHTML = stats.map(function (st) {\n                return '<div class=\"stat-card\" onclick=\"RS.router.go(\\'' + st.view + '\\')\">' +\n                  '<div><div class=\"stat-value\">' + st.value + '</div><div class=\"stat-label\">' + RS.ui.esc(st.label) + '</div></div>' +\n                  '<div class=\"stat-icon\"><i data-lucide=\"' + st.icon + '\"></i></div>' +\n                  '</div>';\n              }).join('');\n\n              // Recent Resumes\n              var recResEl = document.getElementById('dashboard-recent-resumes');\n              if (history.length === 0) {\n                recResEl.innerHTML = '<div class=\"empty-state\"><h3>No Resumes Generated Yet</h3><p>Open a Resume Profile in the Builder to preview and export your first Soft Copy or Hard Copy PDF.</p><button class=\"btn btn-sm btn-primary\" onclick=\"RS.router.go(\\'builder\\')\">Open Resume Builder</button></div>';\n              } else {\n                recResEl.innerHTML = history.slice(0, 5).map(function (h) {\n                  var badgeCls = h.exportType === 'hard' ? 'badge-warning' : 'badge-accent';\n                  return '<div style=\"display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 0; border-bottom:1px solid var(--border);\">' +\n                    '<div style=\"min-width:0;\">' +\n                    '<div class=\"font-semibold\" style=\"white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">' + RS.ui.esc(h.resumeName) + '</div>' +\n                    '<div class=\"text-xs muted\">' + RS.ui.esc(h.profileName) + ' · v' + h.versionNumber + ' · ' + RS.ui.formatDateTime(h.generatedDate) + '</div>' +\n                    '</div>' +\n                    '<div style=\"display:flex; align-items:center; gap:6px; flex-shrink:0;\">' +\n                    '<span class=\"badge ' + badgeCls + '\">' + (h.exportType === 'hard' ? 'Hard Copy' : 'Soft Copy') + '</span>' +\n                    '<button class=\"btn btn-xs\" onclick=\"RS.history.downloadPdf(\\'' + RS.ui.escJsAttr(h.pdfFileId) + '\\', \\'' + RS.ui.escJsAttr(h.pdfFileName) + '\\')\" title=\"Download PDF\"><i data-lucide=\"download\"></i></button>' +\n                    '</div>' +\n                    '</div>';\n                }).join('');\n              }\n\n              // Recently Updated Master Items\n              var updates = [];\n              (m.projects || []).forEach(function (p) { updates.push({ type: 'Project', title: p.title, updatedAt: p.updatedAt, view: 'projects' }); });\n              (m.experiences || []).forEach(function (e) { updates.push({ type: 'Experience', title: e.jobTitle + ' @ ' + e.companyName, updatedAt: e.updatedAt, view: 'experience' }); });\n              (m.certifications || []).forEach(function (c) { updates.push({ type: 'Certification', title: c.name, updatedAt: c.updatedAt, view: 'certifications' }); });\n              (m.education || []).forEach(function (ed) { updates.push({ type: 'Education', title: ed.degree, updatedAt: ed.updatedAt, view: 'education' }); });\n              updates.sort(function (a, b) { return String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')); });\n\n              var recUpdEl = document.getElementById('dashboard-recent-updates');\n              if (updates.length === 0) {\n                recUpdEl.innerHTML = '<div class=\"empty-state\"><h3>Library Is Empty</h3><p>Start by adding your personal info, skills, projects, and education.</p></div>';\n              } else {\n                recUpdEl.innerHTML = updates.slice(0, 5).map(function (u) {\n                  return '<div style=\"display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 0; border-bottom:1px solid var(--border); cursor:pointer;\" onclick=\"RS.router.go(\\'' + u.view + '\\')\">' +\n                    '<div style=\"min-width:0;\"><div class=\"font-semibold\" style=\"white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">' + RS.ui.esc(u.title) + '</div><div class=\"text-xs muted\">' + RS.ui.esc(u.type) + '</div></div>' +\n                    '<span class=\"text-xs muted\" style=\"flex-shrink:0;\">' + RS.ui.formatDateTime(u.updatedAt) + '</span>' +\n                    '</div>';\n                }).join('');\n              }\n\n              // Activity Logs\n              var logs = RS.state.activityLogs || [];\n              var actEl = document.getElementById('dashboard-activity-logs');\n              if (logs.length === 0) {\n                actEl.innerHTML = '<div class=\"text-sm muted\">No activity recorded yet.</div>';\n              } else {\n                actEl.innerHTML = '<div class=\"table-wrap\"><table class=\"rs-table\"><thead><tr><th>Action</th><th>Module</th><th>Summary</th><th>Timestamp</th></tr></thead><tbody>' +\n                  logs.slice(0, 10).map(function (l) {\n                    return '<tr><td><span class=\"badge\">' + RS.ui.esc(l.action) + '</span></td><td>' + RS.ui.esc(l.entityType) + '</td><td>' + RS.ui.esc(l.summary) + '</td><td class=\"text-xs muted\">' + RS.ui.formatDateTime(l.createdAt) + '</td></tr>';\n                  }).join('') +\n                  '</tbody></table></div>';\n              }\n\n              RS.ui.refreshIcons();\n            }\n          };\n        </script>\n\n        <!-- PersonalInfo.html -->\n        <section id=\"view-personal\" class=\"app-view\">\n          <div class=\"section-toolbar\">\n            <div>\n              <div class=\"text-sm muted\">Store your core identity and contact links once. Reusable across every resume\n                profile.</div>\n            </div>\n            <div style=\"display:flex; gap:10px; align-items:center;\">\n              <label class=\"checkbox-row text-sm\">\n                <input type=\"checkbox\" id=\"pi-autosave-toggle\" checked />\n                <span>Auto-save</span>\n              </label>\n              <button class=\"btn btn-primary\" id=\"pi-save-btn\" onclick=\"RS.personal.save(this)\">\n                <i data-lucide=\"save\"></i><span>Save Personal Info</span>\n              </button>\n            </div>\n          </div>\n\n          <div class=\"grid-2\" style=\"align-items:start;\">\n            <form class=\"card\" id=\"pi-form\"\n              onsubmit=\"event.preventDefault(); RS.personal.save(document.getElementById('pi-save-btn'));\">\n              <div class=\"card-header\">\n                <div>\n                  <h2 class=\"card-title\">Contact &amp; Identity Details</h2>\n                  <p class=\"card-subtitle\">Required fields marked with *</p>\n                </div>\n                <button type=\"button\" class=\"btn btn-sm\" onclick=\"RS.personal.toggleOptionalFields()\">\n                  <i data-lucide=\"sliders-horizontal\"></i><span id=\"pi-opt-btn-label\">Show Optional Visibility</span>\n                </button>\n              </div>\n\n              <div class=\"form-grid\">\n                <div class=\"form-group\">\n                  <label class=\"form-label\">Full Name <span class=\"req\">*</span></label>\n                  <input type=\"text\" class=\"form-control pi-watch\" id=\"pi-fullName\" required\n                    placeholder=\"e.g., Aaryankumar Singh\" />\n                </div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">Default Professional Headline</label>\n                  <input type=\"text\" class=\"form-control pi-watch\" id=\"pi-headline\"\n                    placeholder=\"e.g., Web Developer | Data Analyst\" />\n                </div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">Professional Email <span class=\"req\">*</span></label>\n                  <input type=\"email\" class=\"form-control pi-watch\" id=\"pi-email\" required\n                    placeholder=\"you@gmail.com\" />\n                </div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">Phone Number</label>\n                  <input type=\"text\" class=\"form-control pi-watch\" id=\"pi-phone\" placeholder=\"+91 7208103454\" />\n                </div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">Location</label>\n                  <input type=\"text\" class=\"form-control pi-watch\" id=\"pi-location\" placeholder=\"Mumbai, India\" />\n                </div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">Portfolio URL</label>\n                  <input type=\"text\" class=\"form-control pi-watch\" id=\"pi-portfolioUrl\"\n                    placeholder=\"https://portfolio-aks.netlify.app/\" />\n                </div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">LinkedIn URL</label>\n                  <input type=\"text\" class=\"form-control pi-watch\" id=\"pi-linkedinUrl\"\n                    placeholder=\"https://www.linkedin.com/in/...\" />\n                </div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">GitHub URL</label>\n                  <input type=\"text\" class=\"form-control pi-watch\" id=\"pi-githubUrl\"\n                    placeholder=\"https://github.com/...\" />\n                </div>\n                <div class=\"form-group full\">\n                  <label class=\"form-label\">Personal Website</label>\n                  <input type=\"text\" class=\"form-control pi-watch\" id=\"pi-websiteUrl\"\n                    placeholder=\"https://yourwebsite.com\" />\n                </div>\n                <div class=\"form-group full\">\n                  <label class=\"form-label\">Default Summary (Optional)</label>\n                  <textarea class=\"form-control pi-watch\" id=\"pi-summary\"\n                    placeholder=\"Concise professional summary (optional — hidden if unchecked in resume)\"></textarea>\n                </div>\n              </div>\n\n              <!-- Other Professional Links -->\n              <div class=\"mt-3\">\n                <div style=\"display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;\">\n                  <label class=\"form-label\" style=\"margin:0;\">Other Professional Links</label>\n                  <button type=\"button\" class=\"btn btn-xs\" onclick=\"RS.personal.addOtherLink()\">\n                    <i data-lucide=\"plus\"></i><span>Add Link</span>\n                  </button>\n                </div>\n                <div id=\"pi-other-links-list\" style=\"display:flex; flex-direction:column; gap:8px;\"></div>\n              </div>\n\n              <!-- Optional Field Visibility Drawer -->\n              <div id=\"pi-optional-visibility\" class=\"card mt-4 hidden\"\n                style=\"background:var(--bg-subtle); padding:14px;\">\n                <div class=\"font-semibold text-sm mb-2\">Default Visible Optional Fields in Resumes</div>\n                <div style=\"display:flex; flex-wrap:wrap; gap:12px;\">\n                  <label class=\"checkbox-row text-sm\"><input type=\"checkbox\" class=\"pi-vis-cb\" value=\"phone\" checked />\n                    Phone</label>\n                  <label class=\"checkbox-row text-sm\"><input type=\"checkbox\" class=\"pi-vis-cb\" value=\"location\"\n                      checked /> Location</label>\n                  <label class=\"checkbox-row text-sm\"><input type=\"checkbox\" class=\"pi-vis-cb\" value=\"portfolioUrl\"\n                      checked /> Portfolio</label>\n                  <label class=\"checkbox-row text-sm\"><input type=\"checkbox\" class=\"pi-vis-cb\" value=\"linkedinUrl\"\n                      checked /> LinkedIn</label>\n                  <label class=\"checkbox-row text-sm\"><input type=\"checkbox\" class=\"pi-vis-cb\" value=\"githubUrl\"\n                      checked /> GitHub</label>\n                  <label class=\"checkbox-row text-sm\"><input type=\"checkbox\" class=\"pi-vis-cb\" value=\"websiteUrl\"\n                      checked /> Website</label>\n                  <label class=\"checkbox-row text-sm\"><input type=\"checkbox\" class=\"pi-vis-cb\" value=\"summary\" />\n                    Summary</label>\n                </div>\n              </div>\n            </form>\n\n            <!-- Live Profile Card Preview -->\n            <div class=\"card\">\n              <div class=\"card-header\">\n                <div>\n                  <h2 class=\"card-title\">Live Header Preview</h2>\n                  <p class=\"card-subtitle\">How your contact header renders in Soft Copy vs Hard Copy PDF</p>\n                </div>\n              </div>\n\n              <div class=\"text-xs font-semibold muted mb-2\">SOFT COPY (Clickable Hyperlinks)</div>\n              <div id=\"pi-preview-soft\"\n                style=\"background:#fff; color:#1a1a1a; border:1px solid var(--border); border-radius:8px; padding:18px; text-align:center;\">\n              </div>\n\n              <div class=\"text-xs font-semibold muted mt-4 mb-2\">HARD COPY (Full Printable URLs)</div>\n              <div id=\"pi-preview-hard\"\n                style=\"background:#fff; color:#1a1a1a; border:1px solid var(--border); border-radius:8px; padding:18px; text-align:center;\">\n              </div>\n            </div>\n          </div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.personal = {\n            title: 'Personal Information',\n            subtitle: 'Centralized identity, contact details, and professional links',\n            render: function () {\n              RS.personal.populate();\n            }\n          };\n\n          RS.personal = {\n            _otherLinks: [],\n            _autoTimer: null,\n            _bound: false,\n\n            populate: function () {\n              var pi = (RS.state.master && RS.state.master.personalInfo) ? RS.state.master.personalInfo : {};\n              document.getElementById('pi-fullName').value = pi.fullName || '';\n              document.getElementById('pi-headline').value = pi.headline || '';\n              document.getElementById('pi-email').value = pi.email || '';\n              document.getElementById('pi-phone').value = pi.phone || '';\n              document.getElementById('pi-location').value = pi.location || '';\n              document.getElementById('pi-portfolioUrl').value = pi.portfolioUrl || '';\n              document.getElementById('pi-linkedinUrl').value = pi.linkedinUrl || '';\n              document.getElementById('pi-githubUrl').value = pi.githubUrl || '';\n              document.getElementById('pi-websiteUrl').value = pi.websiteUrl || '';\n              document.getElementById('pi-summary').value = pi.summary || '';\n\n              var hidden = Array.isArray(pi.hiddenOptionalFields) ? pi.hiddenOptionalFields : [];\n              document.querySelectorAll('.pi-vis-cb').forEach(function (cb) {\n                cb.checked = hidden.indexOf(cb.value) === -1;\n              });\n\n              RS.personal._otherLinks = JSON.parse(JSON.stringify(pi.otherLinks || []));\n              RS.personal.renderOtherLinks();\n              RS.personal.renderLivePreview();\n\n              if (!RS.personal._bound) {\n                RS.personal._bound = true;\n                document.getElementById('pi-form').addEventListener('input', function () {\n                  RS.personal.renderLivePreview();\n                  if (document.getElementById('pi-autosave-toggle').checked) {\n                    RS.ui.setSaveIndicator('Saving...');\n                    clearTimeout(RS.personal._autoTimer);\n                    RS.personal._autoTimer = setTimeout(function () {\n                      RS.personal.save(null, true);\n                    }, 1400);\n                  }\n                });\n                document.querySelectorAll('.pi-vis-cb').forEach(function (cb) {\n                  cb.addEventListener('change', function () { RS.personal.renderLivePreview(); });\n                });\n              }\n            },\n\n            toggleOptionalFields: function () {\n              var box = document.getElementById('pi-optional-visibility');\n              box.classList.toggle('hidden');\n            },\n\n            addOtherLink: function () {\n              RS.personal._otherLinks.push({ label: '', url: '' });\n              RS.personal.renderOtherLinks();\n            },\n\n            removeOtherLink: function (idx) {\n              RS.personal._otherLinks.splice(idx, 1);\n              RS.personal.renderOtherLinks();\n              RS.personal.renderLivePreview();\n            },\n\n            renderOtherLinks: function () {\n              var wrap = document.getElementById('pi-other-links-list');\n              if (RS.personal._otherLinks.length === 0) {\n                wrap.innerHTML = '<div class=\"text-xs muted\">No extra links added (e.g., LeetCode, Kaggle, Behance).</div>';\n                return;\n              }\n              wrap.innerHTML = RS.personal._otherLinks.map(function (lnk, idx) {\n                return '<div style=\"display:flex; gap:8px; align-items:center;\">' +\n                  '<input type=\"text\" class=\"form-control\" style=\"max-width:160px;\" placeholder=\"Label (e.g. LeetCode)\" value=\"' + RS.ui.esc(lnk.label) + '\" oninput=\"RS.personal._otherLinks[' + idx + '].label=this.value; RS.personal.renderLivePreview();\" />' +\n                  '<input type=\"text\" class=\"form-control\" placeholder=\"https://...\" value=\"' + RS.ui.esc(lnk.url) + '\" oninput=\"RS.personal._otherLinks[' + idx + '].url=this.value; RS.personal.renderLivePreview();\" />' +\n                  '<button type=\"button\" class=\"icon-btn\" onclick=\"RS.personal.removeOtherLink(' + idx + ')\" title=\"Remove\"><i data-lucide=\"trash-2\"></i></button>' +\n                  '</div>';\n              }).join('');\n              RS.ui.refreshIcons();\n            },\n\n            collectPayload: function () {\n              var hidden = [];\n              document.querySelectorAll('.pi-vis-cb').forEach(function (cb) {\n                if (!cb.checked) hidden.push(cb.value);\n              });\n              return {\n                fullName: document.getElementById('pi-fullName').value.trim(),\n                headline: document.getElementById('pi-headline').value.trim(),\n                email: document.getElementById('pi-email').value.trim(),\n                phone: document.getElementById('pi-phone').value.trim(),\n                location: document.getElementById('pi-location').value.trim(),\n                portfolioUrl: document.getElementById('pi-portfolioUrl').value.trim(),\n                linkedinUrl: document.getElementById('pi-linkedinUrl').value.trim(),\n                githubUrl: document.getElementById('pi-githubUrl').value.trim(),\n                websiteUrl: document.getElementById('pi-websiteUrl').value.trim(),\n                summary: document.getElementById('pi-summary').value.trim(),\n                otherLinks: RS.personal._otherLinks.filter(function (l) { return l.label && l.url; }),\n                hiddenOptionalFields: hidden\n              };\n            },\n\n            renderLivePreview: function () {\n              var p = RS.personal.collectPayload();\n              var isVis = function (k) { return p.hiddenOptionalFields.indexOf(k) === -1; };\n              var nameHtml = '<div style=\"font-family:\\'Times New Roman\\',serif; font-size:20px; font-weight:700; color:#1a1a1a;\">' + RS.ui.esc((p.fullName || 'YOUR FULL NAME').toUpperCase()) + '</div>';\n              var headHtml = p.headline ? '<div style=\"font-size:13px; font-weight:700; color:#1f6fb2; margin-top:2px;\">' + RS.ui.esc(p.headline) + '</div>' : '';\n\n              var softItems = [];\n              if (p.phone && isVis('phone')) softItems.push('<span>' + RS.ui.esc(p.phone) + '</span>');\n              if (p.location && isVis('location')) softItems.push('<span>' + RS.ui.esc(p.location) + '</span>');\n              if (p.portfolioUrl && isVis('portfolioUrl')) softItems.push('<span style=\"color:#0563c1; text-decoration:underline;\">portfolio</span>');\n              if (p.email) softItems.push('<span style=\"color:#0563c1; text-decoration:underline;\">Email</span>');\n              if (p.linkedinUrl && isVis('linkedinUrl')) softItems.push('<span style=\"color:#0563c1; text-decoration:underline;\">Linkedin</span>');\n              if (p.githubUrl && isVis('githubUrl')) softItems.push('<span style=\"color:#0563c1; text-decoration:underline;\">GitHub</span>');\n              if (p.websiteUrl && isVis('websiteUrl')) softItems.push('<span style=\"color:#0563c1; text-decoration:underline;\">Website</span>');\n              p.otherLinks.forEach(function (l) { softItems.push('<span style=\"color:#0563c1; text-decoration:underline;\">' + RS.ui.esc(l.label) + '</span>'); });\n\n              document.getElementById('pi-preview-soft').innerHTML = nameHtml + headHtml +\n                '<div style=\"font-family:\\'Times New Roman\\',serif; font-size:11.5px; color:#555; margin-top:5px;\">' + softItems.join(' &nbsp;|&nbsp; ') + '</div>';\n\n              var row1 = [];\n              if (p.phone && isVis('phone')) row1.push('<strong>Phone:</strong> ' + RS.ui.esc(p.phone));\n              if (p.email) row1.push('<strong>Email:</strong> ' + RS.ui.esc(p.email));\n              if (p.location && isVis('location')) row1.push(RS.ui.esc(p.location));\n\n              var row2 = [];\n              if (p.portfolioUrl && isVis('portfolioUrl')) row2.push('<strong>Portfolio:</strong> ' + RS.ui.esc(p.portfolioUrl));\n              if (p.linkedinUrl && isVis('linkedinUrl')) row2.push('<strong>LinkedIn:</strong> ' + RS.ui.esc(p.linkedinUrl.replace(/^https?:\\/\\//i, '')));\n              if (p.githubUrl && isVis('githubUrl')) row2.push('<strong>GitHub:</strong> ' + RS.ui.esc(p.githubUrl.replace(/^https?:\\/\\//i, '')));\n              if (p.websiteUrl && isVis('websiteUrl')) row2.push('<strong>Website:</strong> ' + RS.ui.esc(p.websiteUrl.replace(/^https?:\\/\\//i, '')));\n              p.otherLinks.forEach(function (l) { row2.push('<strong>' + RS.ui.esc(l.label) + ':</strong> ' + RS.ui.esc(l.url.replace(/^https?:\\/\\//i, ''))); });\n\n              document.getElementById('pi-preview-hard').innerHTML = nameHtml + headHtml +\n                '<div style=\"font-family:\\'Times New Roman\\',serif; font-size:11px; color:#555; margin-top:5px;\">' + row1.join(' &nbsp;|&nbsp; ') + '</div>' +\n                (row2.length ? '<div style=\"font-family:\\'Times New Roman\\',serif; font-size:10.5px; color:#555; margin-top:3px; word-break:break-word;\">' + row2.join(' &nbsp;|&nbsp; ') + '</div>' : '');\n            },\n\n            save: function (btnEl, isSilentAuto) {\n              var payload = RS.personal.collectPayload();\n              if (!payload.fullName || !payload.email) {\n                if (!isSilentAuto) RS.ui.toast('Full Name and Professional Email are required.', 'error');\n                return;\n              }\n              return RS.ui.withBusyButton(btnEl, 'Saving...', function () {\n                return RS.api.authed('apiSavePersonalInfo', payload).then(function (res) {\n                  RS.state.master.personalInfo = res.data;\n                  RS.ui.setSaveIndicator(isSilentAuto ? 'Auto-saved' : 'Saved');\n                  if (!isSilentAuto) RS.ui.toast('Personal information saved.', 'success');\n                }).catch(function (err) {\n                  if (!isSilentAuto) RS.ui.toast(err.message, 'error');\n                });\n              });\n            }\n          };\n        </script>\n\n        <!-- Skills.html -->\n        <section id=\"view-skills\" class=\"app-view\">\n          <div class=\"section-toolbar\">\n            <div class=\"toolbar-filters\">\n              <input type=\"search\" class=\"form-control\" style=\"max-width:280px;\" id=\"skills-search-input\"\n                placeholder=\"Search skills or categories...\" oninput=\"RS.skills.renderList()\" />\n              <label class=\"checkbox-row text-sm\">\n                <input type=\"checkbox\" id=\"skills-freq-filter\" onchange=\"RS.skills.renderList()\" />\n                <span>Frequently Used Only</span>\n              </label>\n            </div>\n            <div style=\"display:flex; gap:8px; flex-wrap:wrap;\">\n              <button class=\"btn\" onclick=\"RS.skills.openCategoryModal()\"><i data-lucide=\"folder-plus\"></i><span>New\n                  Category</span></button>\n              <button class=\"btn btn-primary\" onclick=\"RS.skills.openBulkSkillModal()\"><i\n                  data-lucide=\"plus\"></i><span>Add Skills</span></button>\n            </div>\n          </div>\n\n          <div id=\"skills-categories-container\" style=\"display:flex; flex-direction:column; gap:14px;\"></div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.skills = {\n            title: 'Skills Library',\n            subtitle: 'Organize custom skill categories with duplicate checks & usage frequency',\n            render: function (params) {\n              RS.skills.renderList();\n              if (params && params.action === 'new') RS.skills.openBulkSkillModal();\n            }\n          };\n\n          RS.skills = {\n            renderList: function () {\n              var m = RS.state.master || {};\n              var cats = (m.skillCategories || []).slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var skills = (m.skills || []).slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var q = (document.getElementById('skills-search-input').value || '').trim().toLowerCase();\n              var freqOnly = document.getElementById('skills-freq-filter').checked;\n\n              var container = document.getElementById('skills-categories-container');\n              if (cats.length === 0) {\n                container.innerHTML = '<div class=\"empty-state\"><h3>No Skill Categories Yet</h3><p>Create categories like Languages, Web Technologies, Data & Analytics, Databases, or Tools & Platforms.</p><button class=\"btn btn-primary\" onclick=\"RS.skills.openCategoryModal()\">Create First Category</button></div>';\n                RS.ui.refreshIcons();\n                return;\n              }\n\n              // Build global duplicate lookup across categories\n              var nameCounts = {};\n              skills.forEach(function (s) {\n                var k = s.name.trim().toLowerCase();\n                nameCounts[k] = (nameCounts[k] || 0) + 1;\n              });\n\n              container.innerHTML = cats.map(function (cat, idx) {\n                var catSkills = skills.filter(function (s) {\n                  if (s.categoryId !== cat.id) return false;\n                  if (freqOnly && !s.isFrequent) return false;\n                  if (q && s.name.toLowerCase().indexOf(q) === -1 && cat.name.toLowerCase().indexOf(q) === -1) return false;\n                  return true;\n                });\n                if ((q || freqOnly) && catSkills.length === 0 && cat.name.toLowerCase().indexOf(q) === -1) return '';\n\n                return '<div class=\"card\">' +\n                  '<div class=\"card-header\" style=\"margin-bottom:12px;\">' +\n                  '<div>' +\n                  '<div style=\"display:flex; align-items:center; gap:8px;\">' +\n                  '<h3 class=\"card-title\">' + RS.ui.esc(cat.name) + '</h3>' +\n                  '<span class=\"badge\">' + catSkills.length + ' skill(s)</span>' +\n                  '</div>' +\n                  (cat.description ? '<p class=\"card-subtitle\">' + RS.ui.esc(cat.description) + '</p>' : '') +\n                  '</div>' +\n                  '<div style=\"display:flex; gap:6px; align-items:center;\">' +\n                  (idx > 0 ? '<button class=\"icon-btn\" onclick=\"RS.skills.moveCategory(\\'' + cat.id + '\\', -1)\" title=\"Move Up\"><i data-lucide=\"arrow-up\"></i></button>' : '') +\n                  (idx < cats.length - 1 ? '<button class=\"icon-btn\" onclick=\"RS.skills.moveCategory(\\'' + cat.id + '\\', 1)\" title=\"Move Down\"><i data-lucide=\"arrow-down\"></i></button>' : '') +\n                  '<button class=\"btn btn-xs\" onclick=\"RS.skills.openBulkSkillModal(\\'' + cat.id + '\\')\"><i data-lucide=\"plus\"></i><span>Add</span></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.skills.openCategoryModal(\\'' + cat.id + '\\')\" title=\"Edit Category\"><i data-lucide=\"pencil\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.skills.deleteCategory(\\'' + RS.ui.escJsAttr(cat.id) + '\\', \\'' + RS.ui.escJsAttr(cat.name) + '\\')\" title=\"Delete Category\"><i data-lucide=\"trash-2\"></i></button>' +\n                  '</div>' +\n                  '</div>' +\n                  '<div class=\"chip-list\">' +\n                  (catSkills.length === 0 ? '<span class=\"text-xs muted\">No skills in this category yet.</span>' : catSkills.map(function (sk, sIdx) {\n                    var isDup = nameCounts[sk.name.trim().toLowerCase()] > 1;\n                    return '<div class=\"skill-chip ' + (sk.isFrequent ? 'frequent' : '') + '\">' +\n                      '<span onclick=\"RS.skills.toggleFrequent(\\'' + RS.ui.escJsAttr(sk.id) + '\\')\" style=\"cursor:pointer;\" title=\"Toggle Frequently Used\">' + (sk.isFrequent ? '★' : '☆') + '</span>' +\n                      '<span>' + RS.ui.esc(sk.name) + '</span>' +\n                      (sk.usageCount > 0 ? '<span class=\"text-xs muted\">(' + sk.usageCount + ')</span>' : '') +\n                      (isDup ? '<span class=\"badge badge-warning\" style=\"padding:1px 5px; font-size:10px;\" title=\"Also exists in another category\">Dup</span>' : '') +\n                      (sIdx > 0 ? '<button class=\"icon-btn\" style=\"width:20px;height:20px;\" onclick=\"RS.skills.moveSkill(\\'' + RS.ui.escJsAttr(cat.id) + '\\', \\'' + RS.ui.escJsAttr(sk.id) + '\\', -1)\" title=\"Move left\">‹</button>' : '') +\n                      (sIdx < catSkills.length - 1 ? '<button class=\"icon-btn\" style=\"width:20px;height:20px;\" onclick=\"RS.skills.moveSkill(\\'' + RS.ui.escJsAttr(cat.id) + '\\', \\'' + RS.ui.escJsAttr(sk.id) + '\\', 1)\" title=\"Move right\">›</button>' : '') +\n                      '<button class=\"icon-btn\" style=\"width:20px;height:20px;\" onclick=\"RS.skills.openEditSkillModal(\\'' + RS.ui.escJsAttr(sk.id) + '\\')\" title=\"Edit\"><i data-lucide=\"edit-2\" style=\"width:12px;height:12px;\"></i></button>' +\n                      '<button class=\"icon-btn\" style=\"width:20px;height:20px;\" onclick=\"RS.skills.deleteSkill(\\'' + RS.ui.escJsAttr(sk.id) + '\\', \\'' + RS.ui.escJsAttr(sk.name) + '\\')\" title=\"Delete\">✕</button>' +\n                      '</div>';\n                  }).join('')) +\n                  '</div>' +\n                  '</div>';\n              }).join('');\n              RS.ui.refreshIcons();\n            },\n\n            openCategoryModal: function (catId) {\n              var cat = catId ? (RS.state.master.skillCategories || []).filter(function (c) { return c.id === catId; })[0] : null;\n              RS.ui.openModal(\n                cat ? 'Edit Skill Category' : 'New Skill Category',\n                '<form id=\"cat-modal-form\" onsubmit=\"event.preventDefault(); RS.skills.saveCategory(\\'' + (catId || '') + '\\');\">' +\n                '<div class=\"form-group\"><label class=\"form-label\">Category Name <span class=\"req\">*</span></label>' +\n                '<input type=\"text\" class=\"form-control\" id=\"cat-name-inp\" required value=\"' + RS.ui.esc(cat ? cat.name : '') + '\" placeholder=\"e.g., Backend Development\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Description (Optional)</label>' +\n                '<input type=\"text\" class=\"form-control\" id=\"cat-desc-inp\" value=\"' + RS.ui.esc(cat ? cat.description : '') + '\" placeholder=\"Server-side frameworks & APIs\" /></div>' +\n                RS.ui.buildProfileAssignHtml('Include Category in Resume Profile(s)') +\n                '</form>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button>' +\n                '<button class=\"btn btn-primary\" id=\"cat-save-btn\" onclick=\"RS.skills.saveCategory(\\'' + (catId || '') + '\\')\">Save Category</button>',\n                'modal-sm'\n              );\n            },\n\n            saveCategory: function (catId) {\n              var btn = document.getElementById('cat-save-btn');\n              var payload = {\n                id: catId || undefined,\n                name: document.getElementById('cat-name-inp').value.trim(),\n                description: document.getElementById('cat-desc-inp').value.trim(),\n                targetProfileIds: RS.ui.collectProfileAssignIds()\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveSkillCategory', payload).then(function (res) {\n                  RS.state.master.skillCategories = res.data.library.categories;\n                  RS.state.master.skills = res.data.library.skills;\n                  if (res.data.profiles) RS.state.profiles = res.data.profiles;\n                  RS.ui.closeModal();\n                  RS.skills.renderList();\n                  RS.ui.toast('Skill category saved.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            deleteCategory: function (catId, name) {\n              RS.ui.confirm('Delete Category?', 'Delete category <strong>' + RS.ui.esc(name) + '</strong> and all its skills from Master Library? Previously generated PDFs and snapshots remain safe.', 'Delete Category', true)\n                .then(function (ok) {\n                  if (!ok) return;\n                  RS.api.authed('apiDeleteSkillCategory', catId).then(function (res) {\n                    RS.state.master.skillCategories = res.data.library.categories;\n                    RS.state.master.skills = res.data.library.skills;\n                    RS.skills.renderList();\n                    RS.ui.toast('Category deleted.', 'success');\n                  }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n                });\n            },\n\n            openBulkSkillModal: function (defaultCatId) {\n              var cats = RS.state.master.skillCategories || [];\n              if (cats.length === 0) {\n                RS.ui.toast('Create a skill category first.', 'warning');\n                RS.skills.openCategoryModal();\n                return;\n              }\n              var opts = cats.map(function (c) {\n                return '<option value=\"' + c.id + '\"' + (c.id === defaultCatId ? ' selected' : '') + '>' + RS.ui.esc(c.name) + '</option>';\n              }).join('');\n\n              RS.ui.openModal(\n                'Add Multiple Skills',\n                '<div class=\"form-group\"><label class=\"form-label\">Category <span class=\"req\">*</span></label>' +\n                '<select class=\"form-control\" id=\"bulk-sk-cat\">' + opts + '</select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Skills (comma or new-line separated) <span class=\"req\">*</span></label>' +\n                '<textarea class=\"form-control\" id=\"bulk-sk-names\" placeholder=\"JavaScript, TypeScript, Node.js, REST APIs\"></textarea>' +\n                '<span class=\"form-hint\">Duplicates within the same category are automatically detected and skipped.</span></div>' +\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group\"><label class=\"form-label\">Proficiency</label><select class=\"form-control\" id=\"bulk-sk-prof\"><option value=\"\">Unspecified</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option></select></div>' +\n                '<div class=\"form-group\" style=\"justify-content:flex-end;\"><label class=\"checkbox-row\"><input type=\"checkbox\" id=\"bulk-sk-freq\" /> Mark as Frequently Used</label></div>' +\n                '</div>' +\n                RS.ui.buildProfileAssignHtml('Include Added Skills in Resume Profile(s)'),\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button>' +\n                '<button class=\"btn btn-primary\" id=\"bulk-sk-btn\" onclick=\"RS.skills.saveBulkSkills()\">Add Skills</button>',\n                'modal-sm'\n              );\n            },\n\n            saveBulkSkills: function () {\n              var btn = document.getElementById('bulk-sk-btn');\n              var catId = document.getElementById('bulk-sk-cat').value;\n              var names = document.getElementById('bulk-sk-names').value;\n              var prof = document.getElementById('bulk-sk-prof').value;\n              var freq = document.getElementById('bulk-sk-freq').checked;\n              var targetProfiles = RS.ui.collectProfileAssignIds();\n              RS.ui.withBusyButton(btn, 'Adding...', function () {\n                return RS.api.authed('apiAddMultipleSkills', catId, names, prof, freq, targetProfiles).then(function (res) {\n                  var d = res.data;\n                  RS.state.master.skillCategories = d.library.categories;\n                  RS.state.master.skills = d.library.skills;\n                  if (d.profiles) RS.state.profiles = d.profiles;\n                  RS.ui.closeModal();\n                  RS.skills.renderList();\n                  var msg = 'Added ' + d.added.length + ' skill(s).';\n                  if (d.skippedDuplicates.length) msg += ' Skipped duplicate(s): ' + d.skippedDuplicates.join(', ') + '.';\n                  if (d.crossCategoryWarnings.length) msg += ' Note: Also exists in another category: ' + d.crossCategoryWarnings.join(', ');\n                  RS.ui.toast(msg, d.added.length > 0 ? 'success' : 'warning');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            openEditSkillModal: function (skillId) {\n              var sk = (RS.state.master.skills || []).filter(function (s) { return s.id === skillId; })[0];\n              if (!sk) return;\n              var opts = (RS.state.master.skillCategories || []).map(function (c) {\n                return '<option value=\"' + c.id + '\"' + (c.id === sk.categoryId ? ' selected' : '') + '>' + RS.ui.esc(c.name) + '</option>';\n              }).join('');\n              RS.ui.openModal(\n                'Edit Skill',\n                '<div class=\"form-group\"><label class=\"form-label\">Category</label><select class=\"form-control\" id=\"ed-sk-cat\">' + opts + '</select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Skill Name <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"ed-sk-name\" value=\"' + RS.ui.esc(sk.name) + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Proficiency</label><input type=\"text\" class=\"form-control\" id=\"ed-sk-prof\" value=\"' + RS.ui.esc(sk.proficiency || '') + '\" /></div>' +\n                '<label class=\"checkbox-row\"><input type=\"checkbox\" id=\"ed-sk-freq\"' + (sk.isFrequent ? ' checked' : '') + ' /> Frequently Used</label>' +\n                RS.ui.buildProfileAssignHtml('Include Skill in Resume Profile(s)'),\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" id=\"ed-sk-btn\" onclick=\"RS.skills.saveEditedSkill(\\'' + skillId + '\\')\">Save</button>',\n                'modal-sm'\n              );\n            },\n\n            saveEditedSkill: function (skillId) {\n              var btn = document.getElementById('ed-sk-btn');\n              var payload = {\n                id: skillId,\n                categoryId: document.getElementById('ed-sk-cat').value,\n                name: document.getElementById('ed-sk-name').value.trim(),\n                proficiency: document.getElementById('ed-sk-prof').value.trim(),\n                isFrequent: document.getElementById('ed-sk-freq').checked,\n                targetProfileIds: RS.ui.collectProfileAssignIds()\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveSkill', payload).then(function (res) {\n                  RS.state.master.skillCategories = res.data.library.categories;\n                  RS.state.master.skills = res.data.library.skills;\n                  if (res.data.profiles) RS.state.profiles = res.data.profiles;\n                  RS.ui.closeModal();\n                  RS.skills.renderList();\n                  RS.ui.toast('Skill updated.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            toggleFrequent: function (skillId) {\n              var sk = (RS.state.master.skills || []).filter(function (s) { return s.id === skillId; })[0];\n              if (!sk) return;\n              RS.api.authed('apiSaveSkill', {\n                id: sk.id, categoryId: sk.categoryId, name: sk.name, proficiency: sk.proficiency, isFrequent: !sk.isFrequent\n              }).then(function (res) {\n                RS.state.master.skills = res.data.library.skills;\n                RS.skills.renderList();\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            deleteSkill: function (skillId, name) {\n              RS.ui.confirm('Delete Skill?', 'Remove <strong>' + RS.ui.esc(name) + '</strong> from your Master Skills Library?', 'Delete', true)\n                .then(function (ok) {\n                  if (!ok) return;\n                  RS.api.authed('apiDeleteSkill', skillId).then(function (res) {\n                    RS.state.master.skills = res.data.library.skills;\n                    RS.skills.renderList();\n                    RS.ui.toast('Skill removed.', 'success');\n                  }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n                });\n            },\n\n            moveCategory: function (catId, dir) {\n              var cats = (RS.state.master.skillCategories || []).slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var idx = cats.findIndex(function (c) { return c.id === catId; });\n              var target = idx + dir;\n              if (idx < 0 || target < 0 || target >= cats.length) return;\n              var tmp = cats[idx]; cats[idx] = cats[target]; cats[target] = tmp;\n              RS.api.authed('apiReorderSkillCategories', cats.map(function (c) { return c.id; })).then(function (res) {\n                RS.state.master.skillCategories = res.data.library.categories;\n                RS.skills.renderList();\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            moveSkill: function (catId, skillId, dir) {\n              var list = (RS.state.master.skills || []).filter(function (s) { return s.categoryId === catId; })\n                .sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var idx = list.findIndex(function (s) { return s.id === skillId; });\n              var target = idx + dir;\n              if (idx < 0 || target < 0 || target >= list.length) return;\n              var tmp = list[idx]; list[idx] = list[target]; list[target] = tmp;\n              RS.api.authed('apiReorderSkills', catId, list.map(function (s) { return s.id; })).then(function (res) {\n                RS.state.master.skills = res.data.library.skills;\n                RS.skills.renderList();\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            }\n          };\n        </script>\n\n        <!-- Projects.html -->\n        <section id=\"view-projects\" class=\"app-view\">\n          <div class=\"section-toolbar\">\n            <div class=\"toolbar-filters\">\n              <input type=\"search\" class=\"form-control\" style=\"max-width:240px;\" id=\"proj-search\"\n                placeholder=\"Search projects, tech...\" oninput=\"RS.projects.renderList()\" />\n              <select class=\"form-control\" style=\"max-width:180px;\" id=\"proj-cat-filter\"\n                onchange=\"RS.projects.renderList()\">\n                <option value=\"\">All Categories</option>\n              </select>\n              <select class=\"form-control\" style=\"max-width:170px;\" id=\"proj-tech-filter\"\n                onchange=\"RS.projects.renderList()\">\n                <option value=\"\">All Technologies</option>\n              </select>\n              <select class=\"form-control\" style=\"max-width:165px;\" id=\"proj-sort\" onchange=\"RS.projects.renderList()\">\n                <option value=\"order\">Manual Order</option>\n                <option value=\"newest\">Newest First</option>\n                <option value=\"featured\">Featured First</option>\n                <option value=\"used\">Most Used</option>\n              </select>\n            </div>\n            <button class=\"btn btn-primary\" onclick=\"RS.projects.openModal()\"><i data-lucide=\"folder-plus\"></i><span>Add\n                Project</span></button>\n          </div>\n\n          <div id=\"projects-grid\" class=\"grid-2\"></div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.projects = {\n            title: 'Projects Library',\n            subtitle: 'Centralized portfolio of projects with bullet points, tech stacks & links',\n            render: function (params) {\n              RS.projects.populateFilters();\n              RS.projects.renderList();\n              if (params && params.action === 'new') RS.projects.openModal();\n            }\n          };\n\n          RS.projects = {\n            _pendingImage: null,\n            _removeImage: false,\n\n            populateFilters: function () {\n              var list = RS.state.master.projects || [];\n              var cats = {};\n              var techs = {};\n              list.forEach(function (p) {\n                if (p.category) cats[p.category] = true;\n                (p.technologies || []).forEach(function (t) { techs[t] = true; });\n              });\n              var catSel = document.getElementById('proj-cat-filter');\n              var prevCat = catSel.value;\n              catSel.innerHTML = '<option value=\"\">All Categories</option>' + Object.keys(cats).sort().map(function (c) {\n                return '<option value=\"' + RS.ui.esc(c) + '\">' + RS.ui.esc(c) + '</option>';\n              }).join('');\n              catSel.value = prevCat;\n\n              var techSel = document.getElementById('proj-tech-filter');\n              var prevTech = techSel.value;\n              techSel.innerHTML = '<option value=\"\">All Technologies</option>' + Object.keys(techs).sort().map(function (t) {\n                return '<option value=\"' + RS.ui.esc(t) + '\">' + RS.ui.esc(t) + '</option>';\n              }).join('');\n              techSel.value = prevTech;\n            },\n\n            renderList: function () {\n              var list = (RS.state.master.projects || []).slice();\n              var q = (document.getElementById('proj-search').value || '').trim().toLowerCase();\n              var cat = document.getElementById('proj-cat-filter').value;\n              var tech = document.getElementById('proj-tech-filter').value;\n              var sort = document.getElementById('proj-sort').value;\n\n              var filtered = list.filter(function (p) {\n                if (cat && p.category !== cat) return false;\n                if (tech && (p.technologies || []).indexOf(tech) === -1) return false;\n                if (q) {\n                  var hay = [p.title, p.description, p.category, p.role].concat(p.technologies || []).concat(p.bullets || []).join(' ').toLowerCase();\n                  if (hay.indexOf(q) === -1) return false;\n                }\n                return true;\n              });\n\n              if (sort === 'newest') filtered.sort(function (a, b) { return String(b.startDate || '').localeCompare(String(a.startDate || '')); });\n              else if (sort === 'featured') filtered.sort(function (a, b) { return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0); });\n              else if (sort === 'used') filtered.sort(function (a, b) { return (b.usageCount || 0) - (a.usageCount || 0); });\n\n              var grid = document.getElementById('projects-grid');\n              if (filtered.length === 0) {\n                grid.innerHTML = '<div class=\"empty-state\" style=\"grid-column:1/-1;\"><h3>No Projects Found</h3><p>Add your academic, freelance, or personal projects once so you can select them into any resume profile.</p><button class=\"btn btn-primary\" onclick=\"RS.projects.openModal()\">Add First Project</button></div>';\n                RS.ui.refreshIcons();\n                return;\n              }\n\n              grid.innerHTML = filtered.map(function (p) {\n                var dateLabel = p.startDate ? (p.startDate + ' – ' + (p.isOngoing ? 'Present' : (p.endDate || ''))) : '';\n                return '<div class=\"card\" style=\"display:flex; flex-direction:column; justify-content:space-between; gap:12px;\">' +\n                  '<div>' +\n                  '<div style=\"display:flex; justify-content:space-between; gap:8px; align-items:flex-start;\">' +\n                  '<div>' +\n                  '<div style=\"display:flex; align-items:center; gap:6px; flex-wrap:wrap;\">' +\n                  '<h3 class=\"card-title\">' + RS.ui.esc(p.title) + '</h3>' +\n                  (p.isFeatured ? '<span class=\"badge badge-accent\">★ Featured</span>' : '') +\n                  '</div>' +\n                  '<div class=\"text-xs muted mt-2\">' + RS.ui.esc(p.category) + (p.role ? ' · ' + RS.ui.esc(p.role) : '') + (dateLabel ? ' · ' + RS.ui.esc(dateLabel) : '') + '</div>' +\n                  '</div>' +\n                  '<span class=\"badge\">' + RS.ui.esc(p.projectStatus || (p.isOngoing ? 'Ongoing' : 'Completed')) + '</span>' +\n                  '</div>' +\n                  (p.technologies && p.technologies.length ? '<div class=\"chip-list mt-3\">' + p.technologies.map(function (t) { return '<span class=\"badge\">' + RS.ui.esc(t) + '</span>'; }).join('') + '</div>' : '') +\n                  (p.bullets && p.bullets.length ? '<ul style=\"margin:10px 0 0; padding-left:18px; font-size:13px; color:var(--text-secondary);\">' + p.bullets.slice(0, 3).map(function (b) { return '<li>' + RS.ui.esc(b) + '</li>'; }).join('') + '</ul>' : (p.description ? '<p class=\"text-sm muted mt-3\">' + RS.ui.esc(p.description) + '</p>' : '')) +\n                  '</div>' +\n                  '<div style=\"display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-top:1px solid var(--border); padding-top:10px;\">' +\n                  '<div style=\"display:flex; gap:8px; flex-wrap:wrap;\">' +\n                  (p.githubUrl ? '<a class=\"btn btn-xs\" href=\"' + RS.ui.esc(p.githubUrl) + '\" target=\"_blank\" rel=\"noopener\"><i data-lucide=\"github\"></i><span>GitHub</span></a>' : '') +\n                  (p.liveDemoUrl ? '<a class=\"btn btn-xs\" href=\"' + RS.ui.esc(p.liveDemoUrl) + '\" target=\"_blank\" rel=\"noopener\"><i data-lucide=\"external-link\"></i><span>Live</span></a>' : '') +\n                  '<button class=\"btn btn-xs\" onclick=\"RS.projects.viewDetails(\\'' + p.id + '\\')\">Details</button>' +\n                  '</div>' +\n                  '<div style=\"display:flex; gap:4px;\">' +\n                  '<button class=\"icon-btn\" onclick=\"RS.projects.duplicate(\\'' + p.id + '\\')\" title=\"Duplicate\"><i data-lucide=\"copy\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.projects.openModal(\\'' + p.id + '\\')\" title=\"Edit\"><i data-lucide=\"pencil\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.projects.remove(\\'' + RS.ui.escJsAttr(p.id) + '\\', \\'' + RS.ui.escJsAttr(p.title) + '\\')\" title=\"Delete\"><i data-lucide=\"trash-2\"></i></button>' +\n                  '</div>' +\n                  '</div>' +\n                  '</div>';\n              }).join('');\n              RS.ui.refreshIcons();\n            },\n\n            viewDetails: function (projId) {\n              var p = (RS.state.master.projects || []).filter(function (x) { return x.id === projId; })[0];\n              if (!p) return;\n              RS.ui.openModal(\n                p.title,\n                '<div class=\"chip-list mb-3\"><span class=\"badge badge-accent\">' + RS.ui.esc(p.category) + '</span><span class=\"badge\">' + RS.ui.esc(p.projectStatus) + '</span>' + (p.teamSize ? '<span class=\"badge\">Team: ' + RS.ui.esc(p.teamSize) + '</span>' : '') + '<span class=\"badge\">Used in ' + (p.usageCount || 0) + ' PDFs</span></div>' +\n                (p.description ? '<p>' + RS.ui.esc(p.description) + '</p>' : '') +\n                (p.bullets.length ? '<strong>Resume Bullet Points</strong><ul>' + p.bullets.map(function (b) { return '<li>' + RS.ui.esc(b) + '</li>'; }).join('') + '</ul>' : '') +\n                (p.keyAchievements && p.keyAchievements.length ? '<strong>Key Achievements</strong><ul>' + p.keyAchievements.map(function (a) { return '<li>' + RS.ui.esc(a) + '</li>'; }).join('') + '</ul>' : '') +\n                (p.imageFileId ? '<div class=\"mt-3\"><button class=\"btn btn-sm\" onclick=\"RS.projects.previewImage(\\'' + p.imageFileId + '\\')\"><i data-lucide=\"image\"></i><span>View Uploaded Project Image</span></button></div>' : ''),\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Close</button><button class=\"btn btn-primary\" onclick=\"RS.projects.openModal(\\'' + p.id + '\\')\">Edit Project</button>'\n              );\n            },\n\n            previewImage: function (fileId) {\n              RS.api.authed('apiGetDriveFileBase64', fileId).then(function (res) {\n                var f = res.data;\n                RS.ui.openModal(f.fileName, '<img src=\"data:' + f.mimeType + ';base64,' + f.base64Data + '\" style=\"max-width:100%; border-radius:8px;\" />', '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Close</button>');\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            openModal: function (projId) {\n              RS.projects._pendingImage = null;\n              RS.projects._removeImage = false;\n              var p = projId ? (RS.state.master.projects || []).filter(function (x) { return x.id === projId; })[0] : null;\n              var cats = ['Web Development', 'Data Analytics', 'Python Development', 'AI/ML', 'Desktop Applications', 'Mobile App', 'Other'];\n              if (p && p.category && cats.indexOf(p.category) === -1) cats.unshift(p.category);\n\n              RS.ui.openModal(\n                p ? 'Edit Project' : 'Add Project',\n                '<form id=\"proj-modal-form\">' +\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Project Title <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"pf-title\" required value=\"' + RS.ui.esc(p ? p.title : '') + '\" placeholder=\"e.g., CampusHub — College Venue Booking & Management System\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Category</label><input list=\"proj-cat-datalist\" class=\"form-control\" id=\"pf-cat\" value=\"' + RS.ui.esc(p ? p.category : 'Web Development') + '\" /><datalist id=\"proj-cat-datalist\">' + cats.map(function (c) { return '<option value=\"' + RS.ui.esc(c) + '\">'; }).join('') + '</datalist></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Role</label><input type=\"text\" class=\"form-control\" id=\"pf-role\" value=\"' + RS.ui.esc(p ? p.role : '') + '\" placeholder=\"Full-Stack Developer\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Team Size</label><input type=\"text\" class=\"form-control\" id=\"pf-team\" value=\"' + RS.ui.esc(p ? p.teamSize : '') + '\" placeholder=\"Solo or 3 members\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Project Status</label><select class=\"form-control\" id=\"pf-status\">' + ['Completed', 'In Progress', 'Maintained', 'Prototype'].map(function (s) { return '<option' + (p && p.projectStatus === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Start Date</label><input type=\"text\" class=\"form-control\" id=\"pf-start\" value=\"' + RS.ui.esc(p ? p.startDate : '') + '\" placeholder=\"e.g., Jan 2026 or 2026-01\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">End Date</label><input type=\"text\" class=\"form-control\" id=\"pf-end\" value=\"' + RS.ui.esc(p ? p.endDate : '') + '\" placeholder=\"e.g., Feb 2026\" ' + (p && p.isOngoing ? 'disabled' : '') + ' />' +\n                '<label class=\"checkbox-row text-xs mt-2\"><input type=\"checkbox\" id=\"pf-ongoing\"' + (p && p.isOngoing ? ' checked' : '') + ' onchange=\"document.getElementById(\\'pf-end\\').disabled=this.checked;\" /> Ongoing project</label></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Technologies Used (comma-separated)</label><input type=\"text\" class=\"form-control\" id=\"pf-tech\" value=\"' + RS.ui.esc(p && p.technologies ? p.technologies.join(', ') : '') + '\" placeholder=\"HTML, CSS, JavaScript, Node.js, MySQL\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">GitHub URL</label><input type=\"text\" class=\"form-control\" id=\"pf-github\" value=\"' + RS.ui.esc(p ? p.githubUrl : '') + '\" placeholder=\"https://github.com/...\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Live Demo URL</label><input type=\"text\" class=\"form-control\" id=\"pf-live\" value=\"' + RS.ui.esc(p ? p.liveDemoUrl : '') + '\" placeholder=\"https://...\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Short Overview</label><textarea class=\"form-control\" id=\"pf-desc\" style=\"min-height:62px;\">' + RS.ui.esc(p ? p.description : '') + '</textarea></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Resume Bullet Points (one per line)</label><textarea class=\"form-control\" id=\"pf-bullets\" style=\"min-height:110px;\" placeholder=\"Designed and developed...&#10;Automated workflow...\">' + RS.ui.esc(p && p.bullets ? p.bullets.join('\\n') : '') + '</textarea></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Key Achievements (one per line, optional)</label><textarea class=\"form-control\" id=\"pf-ach\" style=\"min-height:68px;\">' + RS.ui.esc(p && p.keyAchievements ? p.keyAchievements.join('\\n') : '') + '</textarea></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Optional Project Image</label>' +\n                '<input type=\"file\" class=\"form-control\" accept=\"image/*\" onchange=\"RS.projects.handleImageFile(this)\" />' +\n                (p && p.imageFileName ? '<div class=\"text-xs muted mt-2\">Current: ' + RS.ui.esc(p.imageFileName) + ' <button type=\"button\" class=\"btn btn-xs\" onclick=\"RS.projects._removeImage=true; this.parentElement.textContent=\\'Image will be removed on save.\\'\">Remove</button></div>' : '') +\n                '</div>' +\n                '<div class=\"form-group full\"><label class=\"checkbox-row\"><input type=\"checkbox\" id=\"pf-featured\"' + (p && p.isFeatured ? ' checked' : '') + ' /> Mark as Featured Project</label></div>' +\n                RS.ui.buildProfileAssignHtml('Include Project in Resume Profile(s)') +\n                '</div>' +\n                '</form>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" id=\"pf-save-btn\" onclick=\"RS.projects.save(\\'' + (projId || '') + '\\')\">Save Project</button>',\n                'modal-lg'\n              );\n            },\n\n            handleImageFile: function (input) {\n              if (!input.files || !input.files[0]) return;\n              RS.files.readFileAsBase64(input.files[0]).then(function (obj) {\n                RS.projects._pendingImage = obj;\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            save: function (projId) {\n              var btn = document.getElementById('pf-save-btn');\n              var existing = projId ? (RS.state.master.projects || []).filter(function (x) { return x.id === projId; })[0] : null;\n              var payload = {\n                id: projId || undefined,\n                title: document.getElementById('pf-title').value.trim(),\n                category: document.getElementById('pf-cat').value.trim(),\n                role: document.getElementById('pf-role').value.trim(),\n                teamSize: document.getElementById('pf-team').value.trim(),\n                projectStatus: document.getElementById('pf-status').value,\n                startDate: document.getElementById('pf-start').value.trim(),\n                endDate: document.getElementById('pf-end').value.trim(),\n                isOngoing: document.getElementById('pf-ongoing').checked,\n                technologies: document.getElementById('pf-tech').value,\n                githubUrl: document.getElementById('pf-github').value.trim(),\n                liveDemoUrl: document.getElementById('pf-live').value.trim(),\n                description: document.getElementById('pf-desc').value.trim(),\n                bullets: document.getElementById('pf-bullets').value,\n                keyAchievements: document.getElementById('pf-ach').value,\n                isFeatured: document.getElementById('pf-featured').checked,\n                imageFileId: existing ? existing.imageFileId : '',\n                imageFileName: existing ? existing.imageFileName : '',\n                removeImage: RS.projects._removeImage,\n                imageUpload: RS.projects._pendingImage,\n                targetProfileIds: RS.ui.collectProfileAssignIds()\n              };\n\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveProject', payload).then(function (res) {\n                  RS.state.master.projects = res.data.projects;\n                  if (res.data.profiles) RS.state.profiles = res.data.profiles;\n                  RS.ui.closeModal();\n                  RS.projects.populateFilters();\n                  RS.projects.renderList();\n                  RS.ui.toast('Project saved to Master Library.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            duplicate: function (projId) {\n              RS.api.authed('apiDuplicateProject', projId).then(function (res) {\n                RS.state.master.projects = res.data.projects;\n                RS.projects.populateFilters();\n                RS.projects.renderList();\n                RS.ui.toast('Project duplicated.', 'success');\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            remove: function (projId, title) {\n              RS.ui.confirm('Delete Project?', 'Delete <strong>' + RS.ui.esc(title) + '</strong> from Master Library? Existing generated resume snapshots remain intact.', 'Delete Project', true)\n                .then(function (ok) {\n                  if (!ok) return;\n                  RS.api.authed('apiDeleteProject', projId).then(function (res) {\n                    RS.state.master.projects = res.data.projects;\n                    RS.projects.populateFilters();\n                    RS.projects.renderList();\n                    RS.ui.toast('Project deleted.', 'success');\n                  }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n                });\n            }\n          };\n        </script>\n\n        <!-- Education.html -->\n        <section id=\"view-education\" class=\"app-view\">\n          <div class=\"section-toolbar\">\n            <div class=\"text-sm muted\">Add Graduation, HSC, SSC, or diplomas. Select only the qualifications needed per\n              resume profile.</div>\n            <button class=\"btn btn-primary\" onclick=\"RS.education.openModal()\"><i data-lucide=\"plus\"></i><span>Add\n                Education</span></button>\n          </div>\n          <div id=\"education-list\" style=\"display:flex; flex-direction:column; gap:12px;\"></div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.education = {\n            title: 'Education Library',\n            subtitle: 'Academic qualifications, boards, scores & display defaults',\n            render: function () { RS.education.renderList(); }\n          };\n\n          RS.education = {\n            renderList: function () {\n              var list = (RS.state.master.education || []).slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var el = document.getElementById('education-list');\n              if (list.length === 0) {\n                el.innerHTML = '<div class=\"empty-state\"><h3>No Education Records</h3><p>Add your degree, HSC, and SSC qualifications here.</p><button class=\"btn btn-primary\" onclick=\"RS.education.openModal()\">Add Education</button></div>';\n                RS.ui.refreshIcons();\n                return;\n              }\n\n              el.innerHTML = list.map(function (ed, idx) {\n                var span = [ed.startYear, ed.passingYear].filter(Boolean).join(' – ');\n                return '<div class=\"card\" style=\"display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap;\">' +\n                  '<div>' +\n                  '<div style=\"display:flex; align-items:center; gap:8px; flex-wrap:wrap;\">' +\n                  '<h3 class=\"card-title\">' + RS.ui.esc(ed.degree) + (ed.specialization ? ' (' + RS.ui.esc(ed.specialization) + ')' : '') + '</h3>' +\n                  (span ? '<span class=\"badge\">' + RS.ui.esc(span) + '</span>' : '') +\n                  (ed.isVisibleByDefault === false ? '<span class=\"badge badge-warning\">Hidden by default</span>' : '<span class=\"badge badge-success\">Shown by default</span>') +\n                  '</div>' +\n                  '<div class=\"text-sm muted mt-2\">' + RS.ui.esc([ed.institution, ed.universityOrBoard].filter(Boolean).join(', ')) + (ed.scoreValue ? ' · ' + RS.ui.esc(ed.scoreType + ': ' + ed.scoreValue) : '') + '</div>' +\n                  (ed.additionalDetails ? '<div class=\"text-xs muted mt-2\">' + RS.ui.esc(ed.additionalDetails) + '</div>' : '') +\n                  '</div>' +\n                  '<div style=\"display:flex; gap:4px; align-items:center;\">' +\n                  (idx > 0 ? '<button class=\"icon-btn\" onclick=\"RS.education.move(\\'' + ed.id + '\\', -1)\" title=\"Move Up\"><i data-lucide=\"arrow-up\"></i></button>' : '') +\n                  (idx < list.length - 1 ? '<button class=\"icon-btn\" onclick=\"RS.education.move(\\'' + ed.id + '\\', 1)\" title=\"Move Down\"><i data-lucide=\"arrow-down\"></i></button>' : '') +\n                  '<button class=\"icon-btn\" onclick=\"RS.education.openModal(\\'' + ed.id + '\\')\" title=\"Edit\"><i data-lucide=\"pencil\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.education.remove(\\'' + RS.ui.escJsAttr(ed.id) + '\\', \\'' + RS.ui.escJsAttr(ed.degree) + '\\')\" title=\"Delete\"><i data-lucide=\"trash-2\"></i></button>' +\n                  '</div>' +\n                  '</div>';\n              }).join('');\n              RS.ui.refreshIcons();\n            },\n\n            openModal: function (eduId) {\n              var ed = eduId ? (RS.state.master.education || []).filter(function (x) { return x.id === eduId; })[0] : null;\n              RS.ui.openModal(\n                ed ? 'Edit Education' : 'Add Education',\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Degree / Qualification <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"ed-deg\" required value=\"' + RS.ui.esc(ed ? ed.degree : '') + '\" placeholder=\"e.g., B.Sc. Information Technology\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Institution Name <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"ed-inst\" required value=\"' + RS.ui.esc(ed ? ed.institution : '') + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">University / Board</label><input type=\"text\" class=\"form-control\" id=\"ed-board\" value=\"' + RS.ui.esc(ed ? ed.universityOrBoard : '') + '\" placeholder=\"e.g., Mumbai University\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Specialization</label><input type=\"text\" class=\"form-control\" id=\"ed-spec\" value=\"' + RS.ui.esc(ed ? ed.specialization : '') + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Start Year</label><input type=\"text\" class=\"form-control\" id=\"ed-sy\" value=\"' + RS.ui.esc(ed ? ed.startYear : '') + '\" placeholder=\"2024\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Passing Year</label><input type=\"text\" class=\"form-control\" id=\"ed-py\" value=\"' + RS.ui.esc(ed ? ed.passingYear : '') + '\" placeholder=\"2027\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Score Type</label><select class=\"form-control\" id=\"ed-stype\">' + ['Current SGPA', 'CGPA', 'SGPA', 'Percentage', 'GPA'].map(function (t) { return '<option' + (ed && ed.scoreType === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Score Value</label><input type=\"text\" class=\"form-control\" id=\"ed-sval\" value=\"' + RS.ui.esc(ed ? ed.scoreValue : '') + '\" placeholder=\"8.27 / 10\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Additional Details</label><input type=\"text\" class=\"form-control\" id=\"ed-det\" value=\"' + RS.ui.esc(ed ? ed.additionalDetails : '') + '\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"checkbox-row\"><input type=\"checkbox\" id=\"ed-vis\"' + (!ed || ed.isVisibleByDefault !== false ? ' checked' : '') + ' /> Show by default in new resume drafts</label></div>' +\n                RS.ui.buildProfileAssignHtml('Include Education in Resume Profile(s)') +\n                '</div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" id=\"ed-save-btn\" onclick=\"RS.education.save(\\'' + (eduId || '') + '\\')\">Save</button>'\n              );\n            },\n\n            save: function (eduId) {\n              var btn = document.getElementById('ed-save-btn');\n              var payload = {\n                id: eduId || undefined,\n                degree: document.getElementById('ed-deg').value.trim(),\n                institution: document.getElementById('ed-inst').value.trim(),\n                universityOrBoard: document.getElementById('ed-board').value.trim(),\n                specialization: document.getElementById('ed-spec').value.trim(),\n                startYear: document.getElementById('ed-sy').value.trim(),\n                passingYear: document.getElementById('ed-py').value.trim(),\n                scoreType: document.getElementById('ed-stype').value,\n                scoreValue: document.getElementById('ed-sval').value.trim(),\n                additionalDetails: document.getElementById('ed-det').value.trim(),\n                isVisibleByDefault: document.getElementById('ed-vis').checked,\n                targetProfileIds: RS.ui.collectProfileAssignIds()\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveEducation', payload).then(function (res) {\n                  RS.state.master.education = res.data.education;\n                  if (res.data.profiles) RS.state.profiles = res.data.profiles;\n                  RS.ui.closeModal();\n                  RS.education.renderList();\n                  RS.ui.toast('Education record saved.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            move: function (eduId, dir) {\n              var list = (RS.state.master.education || []).slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var idx = list.findIndex(function (x) { return x.id === eduId; });\n              var target = idx + dir;\n              if (idx < 0 || target < 0 || target >= list.length) return;\n              var tmp = list[idx]; list[idx] = list[target]; list[target] = tmp;\n              RS.api.authed('apiReorderEducation', list.map(function (x) { return x.id; })).then(function (res) {\n                RS.state.master.education = res.data.education;\n                RS.education.renderList();\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            remove: function (eduId, label) {\n              RS.ui.confirm('Delete Education?', 'Delete <strong>' + RS.ui.esc(label) + '</strong>?', 'Delete', true).then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiDeleteEducation', eduId).then(function (res) {\n                  RS.state.master.education = res.data.education;\n                  RS.education.renderList();\n                  RS.ui.toast('Education record deleted.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            }\n          };\n        </script>\n\n        <!-- Experience.html -->\n        <section id=\"view-experience\" class=\"app-view\">\n          <div class=\"section-toolbar\">\n            <div class=\"text-sm muted\">Store internships and work experiences with structured responsibilities and\n              impact bullets.</div>\n            <button class=\"btn btn-primary\" onclick=\"RS.experience.openModal()\"><i data-lucide=\"plus\"></i><span>Add\n                Experience</span></button>\n          </div>\n          <div id=\"experience-list\" style=\"display:flex; flex-direction:column; gap:12px;\"></div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.experience = {\n            title: 'Experience & Internships',\n            subtitle: 'Internships, full-time roles, responsibilities, and achievements',\n            render: function () { RS.experience.renderList(); }\n          };\n\n          RS.experience = {\n            renderList: function () {\n              var list = (RS.state.master.experiences || []).slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var el = document.getElementById('experience-list');\n              if (list.length === 0) {\n                el.innerHTML = '<div class=\"empty-state\"><h3>No Experience Records</h3><p>Add your internships or work roles here.</p><button class=\"btn btn-primary\" onclick=\"RS.experience.openModal()\">Add Experience</button></div>';\n                RS.ui.refreshIcons();\n                return;\n              }\n              el.innerHTML = list.map(function (ex, idx) {\n                var span = [ex.startDate, ex.isCurrent ? 'Present' : ex.endDate].filter(Boolean).join(' – ');\n                return '<div class=\"card\">' +\n                  '<div class=\"card-header\" style=\"margin-bottom:8px;\">' +\n                  '<div>' +\n                  '<div style=\"display:flex; align-items:center; gap:8px; flex-wrap:wrap;\">' +\n                  '<h3 class=\"card-title\">' + RS.ui.esc(ex.jobTitle) + '</h3>' +\n                  '<span class=\"badge badge-accent\">' + RS.ui.esc(ex.employmentType) + '</span>' +\n                  (span ? '<span class=\"badge\">' + RS.ui.esc(span) + '</span>' : '') +\n                  '</div>' +\n                  '<div class=\"text-sm muted mt-2\">' + RS.ui.esc(ex.companyName) + (ex.location ? ' · ' + RS.ui.esc(ex.location) : '') + '</div>' +\n                  '</div>' +\n                  '<div style=\"display:flex; gap:4px;\">' +\n                  (idx > 0 ? '<button class=\"icon-btn\" onclick=\"RS.experience.move(\\'' + ex.id + '\\', -1)\" title=\"Move Up\"><i data-lucide=\"arrow-up\"></i></button>' : '') +\n                  (idx < list.length - 1 ? '<button class=\"icon-btn\" onclick=\"RS.experience.move(\\'' + ex.id + '\\', 1)\" title=\"Move Down\"><i data-lucide=\"arrow-down\"></i></button>' : '') +\n                  '<button class=\"icon-btn\" onclick=\"RS.experience.openModal(\\'' + ex.id + '\\')\" title=\"Edit\"><i data-lucide=\"pencil\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.experience.remove(\\'' + RS.ui.escJsAttr(ex.id) + '\\', \\'' + RS.ui.escJsAttr(ex.jobTitle) + '\\')\" title=\"Delete\"><i data-lucide=\"trash-2\"></i></button>' +\n                  '</div>' +\n                  '</div>' +\n                  (ex.responsibilities && ex.responsibilities.length ? '<ul style=\"margin:6px 0 0; padding-left:20px; font-size:13px;\">' + ex.responsibilities.map(function (r) { return '<li>' + RS.ui.esc(r) + '</li>'; }).join('') + '</ul>' : '') +\n                  (ex.technologies && ex.technologies.length ? '<div class=\"chip-list mt-3\">' + ex.technologies.map(function (t) { return '<span class=\"badge\">' + RS.ui.esc(t) + '</span>'; }).join('') + '</div>' : '') +\n                  '</div>';\n              }).join('');\n              RS.ui.refreshIcons();\n            },\n\n            openModal: function (expId) {\n              var ex = expId ? (RS.state.master.experiences || []).filter(function (x) { return x.id === expId; })[0] : null;\n              RS.ui.openModal(\n                ex ? 'Edit Experience' : 'Add Experience',\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group\"><label class=\"form-label\">Job Title <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"ex-title\" required value=\"' + RS.ui.esc(ex ? ex.jobTitle : '') + '\" placeholder=\"e.g., Web Development Intern\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Company Name <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"ex-comp\" required value=\"' + RS.ui.esc(ex ? ex.companyName : '') + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Employment Type</label><select class=\"form-control\" id=\"ex-type\">' + ['Internship', 'Full-Time', 'Part-Time', 'Freelance', 'Contract'].map(function (t) { return '<option' + (ex && ex.employmentType === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Location</label><input type=\"text\" class=\"form-control\" id=\"ex-loc\" value=\"' + RS.ui.esc(ex ? ex.location : '') + '\" placeholder=\"Remote / Mumbai\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Start Date</label><input type=\"text\" class=\"form-control\" id=\"ex-start\" value=\"' + RS.ui.esc(ex ? ex.startDate : '') + '\" placeholder=\"Jan 2026\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">End Date</label><input type=\"text\" class=\"form-control\" id=\"ex-end\" value=\"' + RS.ui.esc(ex ? ex.endDate : '') + '\" placeholder=\"Feb 2026\" ' + (ex && ex.isCurrent ? 'disabled' : '') + ' />' +\n                '<label class=\"checkbox-row text-xs mt-2\"><input type=\"checkbox\" id=\"ex-curr\"' + (ex && ex.isCurrent ? ' checked' : '') + ' onchange=\"document.getElementById(\\'ex-end\\').disabled=this.checked;\" /> Currently Working Here</label></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Responsibilities (one bullet per line)</label><textarea class=\"form-control\" id=\"ex-resp\" style=\"min-height:110px;\">' + RS.ui.esc(ex && ex.responsibilities ? ex.responsibilities.join('\\n') : '') + '</textarea></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Key Achievements (one bullet per line, optional)</label><textarea class=\"form-control\" id=\"ex-ach\" style=\"min-height:70px;\">' + RS.ui.esc(ex && ex.achievements ? ex.achievements.join('\\n') : '') + '</textarea></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Technologies Used</label><input type=\"text\" class=\"form-control\" id=\"ex-tech\" value=\"' + RS.ui.esc(ex && ex.technologies ? ex.technologies.join(', ') : '') + '\" placeholder=\"HTML, CSS, JavaScript\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Company Website</label><input type=\"text\" class=\"form-control\" id=\"ex-web\" value=\"' + RS.ui.esc(ex ? ex.companyWebsite : '') + '\" placeholder=\"https://...\" /></div>' +\n                RS.ui.buildProfileAssignHtml('Include Experience in Resume Profile(s)') +\n                '</div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" id=\"ex-save-btn\" onclick=\"RS.experience.save(\\'' + (expId || '') + '\\')\">Save Experience</button>',\n                'modal-lg'\n              );\n            },\n\n            save: function (expId) {\n              var btn = document.getElementById('ex-save-btn');\n              var payload = {\n                id: expId || undefined,\n                jobTitle: document.getElementById('ex-title').value.trim(),\n                companyName: document.getElementById('ex-comp').value.trim(),\n                employmentType: document.getElementById('ex-type').value,\n                location: document.getElementById('ex-loc').value.trim(),\n                startDate: document.getElementById('ex-start').value.trim(),\n                endDate: document.getElementById('ex-end').value.trim(),\n                isCurrent: document.getElementById('ex-curr').checked,\n                responsibilities: document.getElementById('ex-resp').value,\n                achievements: document.getElementById('ex-ach').value,\n                technologies: document.getElementById('ex-tech').value,\n                companyWebsite: document.getElementById('ex-web').value.trim(),\n                targetProfileIds: RS.ui.collectProfileAssignIds()\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveExperience', payload).then(function (res) {\n                  RS.state.master.experiences = res.data.experiences;\n                  if (res.data.profiles) RS.state.profiles = res.data.profiles;\n                  RS.ui.closeModal();\n                  RS.experience.renderList();\n                  RS.ui.toast('Experience saved.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            move: function (expId, dir) {\n              var list = (RS.state.master.experiences || []).slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var idx = list.findIndex(function (x) { return x.id === expId; });\n              var target = idx + dir;\n              if (idx < 0 || target < 0 || target >= list.length) return;\n              var tmp = list[idx]; list[idx] = list[target]; list[target] = tmp;\n              RS.api.authed('apiReorderExperiences', list.map(function (x) { return x.id; })).then(function (res) {\n                RS.state.master.experiences = res.data.experiences;\n                RS.experience.renderList();\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            remove: function (expId, title) {\n              RS.ui.confirm('Delete Experience?', 'Delete <strong>' + RS.ui.esc(title) + '</strong> from Master Library?', 'Delete', true).then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiDeleteExperience', expId).then(function (res) {\n                  RS.state.master.experiences = res.data.experiences;\n                  RS.experience.renderList();\n                  RS.ui.toast('Experience deleted.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            }\n          };\n        </script>\n\n        <!-- Certifications.html -->\n        <section id=\"view-certifications\" class=\"app-view\">\n          <div class=\"section-toolbar\">\n            <div class=\"toolbar-filters\">\n              <input type=\"search\" class=\"form-control\" style=\"max-width:260px;\" id=\"cert-search\"\n                placeholder=\"Search certifications, issuers...\" oninput=\"RS.certifications.renderList()\" />\n              <select class=\"form-control\" style=\"max-width:190px;\" id=\"cert-issuer-filter\"\n                onchange=\"RS.certifications.renderList()\">\n                <option value=\"\">All Organizations</option>\n              </select>\n            </div>\n            <button class=\"btn btn-primary\" onclick=\"RS.certifications.openModal()\"><i data-lucide=\"plus\"></i><span>Add\n                Certificate</span></button>\n          </div>\n          <div id=\"certifications-grid\" class=\"grid-2\"></div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.certifications = {\n            title: 'Certifications Library',\n            subtitle: 'Certificates, Google Drive PDF/image storage, and verification hyperlinks',\n            render: function (params) {\n              RS.certifications.populateFilters();\n              RS.certifications.renderList();\n              if (params && params.action === 'new') RS.certifications.openModal();\n            }\n          };\n\n          RS.certifications = {\n            _pendingFile: null,\n            _removeFile: false,\n\n            populateFilters: function () {\n              var issuers = {};\n              (RS.state.master.certifications || []).forEach(function (c) {\n                if (c.issuingOrganization) issuers[c.issuingOrganization] = true;\n              });\n              var sel = document.getElementById('cert-issuer-filter');\n              var prev = sel.value;\n              sel.innerHTML = '<option value=\"\">All Organizations</option>' + Object.keys(issuers).sort().map(function (org) {\n                return '<option value=\"' + RS.ui.esc(org) + '\">' + RS.ui.esc(org) + '</option>';\n              }).join('');\n              sel.value = prev;\n            },\n\n            renderList: function () {\n              var list = (RS.state.master.certifications || []).slice();\n              var q = (document.getElementById('cert-search').value || '').trim().toLowerCase();\n              var issuer = document.getElementById('cert-issuer-filter').value;\n\n              var filtered = list.filter(function (c) {\n                if (issuer && c.issuingOrganization !== issuer) return false;\n                if (q && (c.name + ' ' + c.issuingOrganization + ' ' + c.credentialId).toLowerCase().indexOf(q) === -1) return false;\n                return true;\n              });\n\n              var grid = document.getElementById('certifications-grid');\n              if (filtered.length === 0) {\n                grid.innerHTML = '<div class=\"empty-state\" style=\"grid-column:1/-1;\"><h3>No Certifications Added</h3><p>Store certificates, credential IDs, verification links, and Drive certificate files.</p><button class=\"btn btn-primary\" onclick=\"RS.certifications.openModal()\">Add Certificate</button></div>';\n                RS.ui.refreshIcons();\n                return;\n              }\n\n              grid.innerHTML = filtered.map(function (c) {\n                return '<div class=\"card\">' +\n                  '<div class=\"card-header\" style=\"margin-bottom:8px;\">' +\n                  '<div>' +\n                  '<h3 class=\"card-title\">' + RS.ui.esc(c.name) + '</h3>' +\n                  '<div class=\"text-sm muted mt-2\">' + RS.ui.esc(c.issuingOrganization) + (c.issueDate ? ' · Issued ' + RS.ui.esc(c.issueDate) : '') + '</div>' +\n                  '</div>' +\n                  '<div style=\"display:flex; gap:4px;\">' +\n                  '<button class=\"icon-btn\" onclick=\"RS.certifications.openModal(\\'' + c.id + '\\')\" title=\"Edit\"><i data-lucide=\"pencil\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.certifications.remove(\\'' + RS.ui.escJsAttr(c.id) + '\\', \\'' + RS.ui.escJsAttr(c.name) + '\\')\" title=\"Delete\"><i data-lucide=\"trash-2\"></i></button>' +\n                  '</div>' +\n                  '</div>' +\n                  (c.credentialId ? '<div class=\"text-xs muted\">Credential ID: ' + RS.ui.esc(c.credentialId) + '</div>' : '') +\n                  (c.description ? '<p class=\"text-sm muted mt-2\">' + RS.ui.esc(c.description) + '</p>' : '') +\n                  '<div style=\"display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;\">' +\n                  (c.verificationUrl ? '<a class=\"btn btn-xs\" href=\"' + RS.ui.esc(c.verificationUrl) + '\" target=\"_blank\" rel=\"noopener\"><i data-lucide=\"external-link\"></i><span>Verify Link</span></a>' : '') +\n                  (c.driveFileId ? '<button class=\"btn btn-xs\" onclick=\"RS.certifications.openFile(\\'' + c.driveFileId + '\\')\"><i data-lucide=\"file-text\"></i><span>Open File</span></button>' : '') +\n                  (c.driveFileId ? '<button class=\"btn btn-xs\" onclick=\"RS.certifications.downloadFile(\\'' + c.driveFileId + '\\')\"><i data-lucide=\"download\"></i><span>Download</span></button>' : '') +\n                  '</div>' +\n                  '</div>';\n              }).join('');\n              RS.ui.refreshIcons();\n            },\n\n            openFile: function (fileId) {\n              RS.api.authed('apiGetDriveFileBase64', fileId).then(function (res) {\n                var f = res.data;\n                if (f.mimeType === 'application/pdf') {\n                  RS.ui.openPdfModal(f.base64Data, f.fileName, f.fileName);\n                } else {\n                  RS.ui.openModal(f.fileName, '<img src=\"data:' + f.mimeType + ';base64,' + f.base64Data + '\" style=\"max-width:100%; border-radius:8px;\" />', '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Close</button>');\n                }\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            downloadFile: function (fileId) {\n              RS.api.authed('apiGetDriveFileBase64', fileId).then(function (res) {\n                RS.files.downloadBase64(res.data.base64Data, res.data.fileName, res.data.mimeType);\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            openModal: function (certId) {\n              RS.certifications._pendingFile = null;\n              RS.certifications._removeFile = false;\n              var c = certId ? (RS.state.master.certifications || []).filter(function (x) { return x.id === certId; })[0] : null;\n              RS.ui.openModal(\n                c ? 'Edit Certificate' : 'Add Certificate',\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Certificate Name <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"cf-name\" required value=\"' + RS.ui.esc(c ? c.name : '') + '\" placeholder=\"e.g., Microsoft Data Analyst 101\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Issuing Organization <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"cf-org\" required value=\"' + RS.ui.esc(c ? c.issuingOrganization : '') + '\" placeholder=\"e.g., Simplilearn SkillUp\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Credential ID</label><input type=\"text\" class=\"form-control\" id=\"cf-cred\" value=\"' + RS.ui.esc(c ? c.credentialId : '') + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Issue Date</label><input type=\"text\" class=\"form-control\" id=\"cf-issue\" value=\"' + RS.ui.esc(c ? c.issueDate : '') + '\" placeholder=\"2026-03\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Expiry Date (Optional)</label><input type=\"text\" class=\"form-control\" id=\"cf-exp\" value=\"' + RS.ui.esc(c ? c.expiryDate : '') + '\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Verification URL (Included in Soft/Hard PDFs)</label><input type=\"text\" class=\"form-control\" id=\"cf-url\" value=\"' + RS.ui.esc(c ? c.verificationUrl : '') + '\" placeholder=\"https://...\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Certificate PDF or Image (Saved to Google Drive)</label>' +\n                '<input type=\"file\" class=\"form-control\" accept=\"application/pdf,image/*\" onchange=\"RS.certifications.handleFile(this)\" />' +\n                (c && c.fileName ? '<div class=\"text-xs muted mt-2\">Stored: ' + RS.ui.esc(c.fileName) + ' <button type=\"button\" class=\"btn btn-xs\" onclick=\"RS.certifications._removeFile=true; this.parentElement.textContent=\\'File will be removed on save.\\'\">Remove</button></div>' : '') +\n                '</div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Description</label><textarea class=\"form-control\" id=\"cf-desc\" style=\"min-height:66px;\">' + RS.ui.esc(c ? c.description : '') + '</textarea></div>' +\n                RS.ui.buildProfileAssignHtml('Include Certificate in Resume Profile(s)') +\n                '</div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" id=\"cf-save-btn\" onclick=\"RS.certifications.save(\\'' + (certId || '') + '\\')\">Save Certificate</button>'\n              );\n            },\n\n            handleFile: function (input) {\n              if (!input.files || !input.files[0]) return;\n              RS.files.readFileAsBase64(input.files[0]).then(function (obj) {\n                RS.certifications._pendingFile = obj;\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            save: function (certId) {\n              var btn = document.getElementById('cf-save-btn');\n              var existing = certId ? (RS.state.master.certifications || []).filter(function (x) { return x.id === certId; })[0] : null;\n              var payload = {\n                id: certId || undefined,\n                name: document.getElementById('cf-name').value.trim(),\n                issuingOrganization: document.getElementById('cf-org').value.trim(),\n                credentialId: document.getElementById('cf-cred').value.trim(),\n                issueDate: document.getElementById('cf-issue').value.trim(),\n                expiryDate: document.getElementById('cf-exp').value.trim(),\n                verificationUrl: document.getElementById('cf-url').value.trim(),\n                description: document.getElementById('cf-desc').value.trim(),\n                driveFileId: existing ? existing.driveFileId : '',\n                fileName: existing ? existing.fileName : '',\n                fileMimeType: existing ? existing.fileMimeType : '',\n                removeFile: RS.certifications._removeFile,\n                fileUpload: RS.certifications._pendingFile,\n                targetProfileIds: RS.ui.collectProfileAssignIds()\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveCertification', payload).then(function (res) {\n                  RS.state.master.certifications = res.data.certifications;\n                  if (res.data.profiles) RS.state.profiles = res.data.profiles;\n                  RS.ui.closeModal();\n                  RS.certifications.populateFilters();\n                  RS.certifications.renderList();\n                  RS.ui.toast('Certification saved.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            remove: function (certId, name) {\n              RS.ui.confirm('Delete Certificate?', 'Delete <strong>' + RS.ui.esc(name) + '</strong>?', 'Delete', true).then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiDeleteCertification', certId).then(function (res) {\n                  RS.state.master.certifications = res.data.certifications;\n                  RS.certifications.populateFilters();\n                  RS.certifications.renderList();\n                  RS.ui.toast('Certificate deleted.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            }\n          };\n        </script>\n\n        <!-- Achievements.html -->\n        <section id=\"view-achievements\" class=\"app-view\">\n          <div class=\"section-toolbar\">\n            <div class=\"toolbar-filters\">\n              <select class=\"form-control\" style=\"max-width:220px;\" id=\"ach-cat-filter\"\n                onchange=\"RS.achievements.renderList()\">\n                <option value=\"\">All Categories</option>\n                <option>Leadership</option>\n                <option>Achievements</option>\n                <option>Hackathons</option>\n                <option>Competition Results</option>\n                <option>College Activities</option>\n                <option>Volunteering</option>\n                <option>Extracurricular Activities</option>\n                <option>Publications</option>\n              </select>\n              <input type=\"search\" class=\"form-control\" style=\"max-width:240px;\" id=\"ach-search\"\n                placeholder=\"Search title, org...\" oninput=\"RS.achievements.renderList()\" />\n            </div>\n            <button class=\"btn btn-primary\" onclick=\"RS.achievements.openModal()\"><i data-lucide=\"plus\"></i><span>Add\n                Record</span></button>\n          </div>\n          <div id=\"achievements-list\" style=\"display:flex; flex-direction:column; gap:12px;\"></div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.achievements = {\n            title: 'Achievements & Leadership',\n            subtitle: 'Leadership roles, hackathons, competitions, volunteering, and publications',\n            render: function () { RS.achievements.renderList(); }\n          };\n\n          RS.achievements = {\n            renderList: function () {\n              var list = (RS.state.master.achievements || []).slice();\n              var cat = document.getElementById('ach-cat-filter').value;\n              var q = (document.getElementById('ach-search').value || '').trim().toLowerCase();\n\n              var filtered = list.filter(function (a) {\n                if (cat && a.category !== cat) return false;\n                if (q && (a.title + ' ' + a.organization + ' ' + a.description).toLowerCase().indexOf(q) === -1) return false;\n                return true;\n              });\n\n              var el = document.getElementById('achievements-list');\n              if (filtered.length === 0) {\n                el.innerHTML = '<div class=\"empty-state\"><h3>No Records Found</h3><p>Add Leadership positions, Hackathons, Awards, or Publications.</p><button class=\"btn btn-primary\" onclick=\"RS.achievements.openModal()\">Add Record</button></div>';\n                RS.ui.refreshIcons();\n                return;\n              }\n\n              el.innerHTML = filtered.map(function (a) {\n                return '<div class=\"card\">' +\n                  '<div class=\"card-header\" style=\"margin-bottom:8px;\">' +\n                  '<div>' +\n                  '<div style=\"display:flex; align-items:center; gap:8px; flex-wrap:wrap;\">' +\n                  '<h3 class=\"card-title\">' + RS.ui.esc(a.title) + '</h3>' +\n                  '<span class=\"badge badge-accent\">' + RS.ui.esc(a.category) + '</span>' +\n                  (a.date ? '<span class=\"badge\">' + RS.ui.esc(a.date) + '</span>' : '') +\n                  '</div>' +\n                  (a.organization ? '<div class=\"text-sm muted mt-2\">' + RS.ui.esc(a.organization) + '</div>' : '') +\n                  '</div>' +\n                  '<div style=\"display:flex; gap:4px;\">' +\n                  '<button class=\"icon-btn\" onclick=\"RS.achievements.openModal(\\'' + a.id + '\\')\" title=\"Edit\"><i data-lucide=\"pencil\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.achievements.remove(\\'' + RS.ui.escJsAttr(a.id) + '\\', \\'' + RS.ui.escJsAttr(a.title) + '\\')\" title=\"Delete\"><i data-lucide=\"trash-2\"></i></button>' +\n                  '</div>' +\n                  '</div>' +\n                  (a.bullets && a.bullets.length ? '<ul style=\"margin:6px 0 0; padding-left:20px; font-size:13px;\">' + a.bullets.map(function (b) { return '<li>' + RS.ui.esc(b) + '</li>'; }).join('') + '</ul>' : (a.description ? '<p class=\"text-sm muted\">' + RS.ui.esc(a.description) + '</p>' : '')) +\n                  '</div>';\n              }).join('');\n              RS.ui.refreshIcons();\n            },\n\n            openModal: function (achId) {\n              var a = achId ? (RS.state.master.achievements || []).filter(function (x) { return x.id === achId; })[0] : null;\n              var cats = ['Leadership', 'Achievements', 'Hackathons', 'Competition Results', 'College Activities', 'Volunteering', 'Extracurricular Activities', 'Publications'];\n              RS.ui.openModal(\n                a ? 'Edit Record' : 'Add Achievement / Activity',\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group\"><label class=\"form-label\">Category <span class=\"req\">*</span></label><select class=\"form-control\" id=\"af-cat\">' + cats.map(function (c) { return '<option' + (a && a.category === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Date / Range</label><input type=\"text\" class=\"form-control\" id=\"af-date\" value=\"' + RS.ui.esc(a ? a.date : '') + '\" placeholder=\"June 2024 – Present\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Title <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"af-title\" required value=\"' + RS.ui.esc(a ? a.title : '') + '\" placeholder=\"e.g., Bits \\'N\\' Bytes Committee\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Organization / Department</label><input type=\"text\" class=\"form-control\" id=\"af-org\" value=\"' + RS.ui.esc(a ? a.organization : '') + '\" placeholder=\"IT & CS Dept\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">URL (Optional)</label><input type=\"text\" class=\"form-control\" id=\"af-url\" value=\"' + RS.ui.esc(a ? a.url : '') + '\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Description</label><textarea class=\"form-control\" id=\"af-desc\" style=\"min-height:60px;\">' + RS.ui.esc(a ? a.description : '') + '</textarea></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Bullet Points (one per line)</label><textarea class=\"form-control\" id=\"af-bullets\" style=\"min-height:90px;\">' + RS.ui.esc(a && a.bullets ? a.bullets.join('\\n') : '') + '</textarea></div>' +\n                RS.ui.buildProfileAssignHtml('Include Record in Resume Profile(s)') +\n                '</div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" id=\"af-save-btn\" onclick=\"RS.achievements.save(\\'' + (achId || '') + '\\')\">Save</button>'\n              );\n            },\n\n            save: function (achId) {\n              var btn = document.getElementById('af-save-btn');\n              var payload = {\n                id: achId || undefined,\n                category: document.getElementById('af-cat').value,\n                date: document.getElementById('af-date').value.trim(),\n                title: document.getElementById('af-title').value.trim(),\n                organization: document.getElementById('af-org').value.trim(),\n                url: document.getElementById('af-url').value.trim(),\n                description: document.getElementById('af-desc').value.trim(),\n                bullets: document.getElementById('af-bullets').value,\n                targetProfileIds: RS.ui.collectProfileAssignIds()\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveAchievement', payload).then(function (res) {\n                  RS.state.master.achievements = res.data.achievements;\n                  if (res.data.profiles) RS.state.profiles = res.data.profiles;\n                  RS.ui.closeModal();\n                  RS.achievements.renderList();\n                  RS.ui.toast('Record saved.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            remove: function (achId, title) {\n              RS.ui.confirm('Delete Record?', 'Delete <strong>' + RS.ui.esc(title) + '</strong>?', 'Delete', true).then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiDeleteAchievement', achId).then(function (res) {\n                  RS.state.master.achievements = res.data.achievements;\n                  RS.achievements.renderList();\n                  RS.ui.toast('Record deleted.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            }\n          };\n        </script>\n\n        <!-- CustomSections.html -->\n        <section id=\"view-custom\" class=\"app-view\">\n          <div class=\"section-toolbar\">\n            <div class=\"text-sm muted\">Build reusable sections such as Languages, Workshops, Relevant Coursework,\n              Awards, or Professional Summary.</div>\n            <button class=\"btn btn-primary\" onclick=\"RS.customSections.openSectionModal()\"><i\n                data-lucide=\"plus\"></i><span>Create Custom Section</span></button>\n          </div>\n          <div id=\"custom-sections-list\" style=\"display:flex; flex-direction:column; gap:14px;\"></div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.custom = {\n            title: 'Custom Section Builder',\n            subtitle: 'Create reusable sections and multi-entry items across resume profiles',\n            render: function () { RS.customSections.renderList(); }\n          };\n\n          RS.customSections = {\n            renderList: function () {\n              var secs = (RS.state.master.customSections || []).slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var items = (RS.state.master.customSectionItems || []).slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var el = document.getElementById('custom-sections-list');\n\n              if (secs.length === 0) {\n                el.innerHTML = '<div class=\"empty-state\"><h3>No Custom Sections</h3><p>Add sections like Languages, Workshops, Relevant Coursework, Awards, or Additional Information.</p><button class=\"btn btn-primary\" onclick=\"RS.customSections.openSectionModal()\">Create Custom Section</button></div>';\n                RS.ui.refreshIcons();\n                return;\n              }\n\n              el.innerHTML = secs.map(function (sec, idx) {\n                var secItems = items.filter(function (i) { return i.sectionId === sec.id; });\n                return '<div class=\"card\">' +\n                  '<div class=\"card-header\">' +\n                  '<div>' +\n                  '<div style=\"display:flex; align-items:center; gap:8px;\">' +\n                  '<h3 class=\"card-title\">' + RS.ui.esc(sec.title) + '</h3>' +\n                  '<span class=\"badge ' + (sec.isEnabled ? 'badge-success' : '') + '\">' + (sec.isEnabled ? 'Enabled' : 'Disabled') + '</span>' +\n                  '<span class=\"badge\">' + secItems.length + ' item(s)</span>' +\n                  '</div>' +\n                  (sec.description ? '<p class=\"card-subtitle\">' + RS.ui.esc(sec.description) + '</p>' : '') +\n                  '</div>' +\n                  '<div style=\"display:flex; gap:4px; align-items:center;\">' +\n                  (idx > 0 ? '<button class=\"icon-btn\" onclick=\"RS.customSections.moveSection(\\'' + sec.id + '\\', -1)\" title=\"Move Up\"><i data-lucide=\"arrow-up\"></i></button>' : '') +\n                  (idx < secs.length - 1 ? '<button class=\"icon-btn\" onclick=\"RS.customSections.moveSection(\\'' + sec.id + '\\', 1)\" title=\"Move Down\"><i data-lucide=\"arrow-down\"></i></button>' : '') +\n                  '<button class=\"btn btn-xs\" onclick=\"RS.customSections.openItemModal(\\'' + sec.id + '\\')\"><i data-lucide=\"plus\"></i><span>Add Entry</span></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.customSections.openSectionModal(\\'' + sec.id + '\\')\" title=\"Rename / Edit\"><i data-lucide=\"pencil\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.customSections.deleteSection(\\'' + RS.ui.escJsAttr(sec.id) + '\\', \\'' + RS.ui.escJsAttr(sec.title) + '\\')\" title=\"Delete Section\"><i data-lucide=\"trash-2\"></i></button>' +\n                  '</div>' +\n                  '</div>' +\n                  (secItems.length === 0 ? '<div class=\"text-sm muted\">No entries added yet.</div>' :\n                    '<div style=\"display:flex; flex-direction:column; gap:8px;\">' +\n                    secItems.map(function (it) {\n                      return '<div style=\"display:flex; justify-content:space-between; align-items:flex-start; gap:10px; padding:10px; border:1px solid var(--border); border-radius:8px; background:var(--bg-subtle);\">' +\n                        '<div>' +\n                        '<div class=\"font-semibold\">' + RS.ui.esc(it.title) + (it.dateRange ? ' <span class=\"text-xs muted\">(' + RS.ui.esc(it.dateRange) + ')</span>' : '') + '</div>' +\n                        (it.subtitle ? '<div class=\"text-xs muted\">' + RS.ui.esc(it.subtitle) + '</div>' : '') +\n                        (it.description ? '<div class=\"text-sm mt-2\">' + RS.ui.esc(it.description) + '</div>' : '') +\n                        '</div>' +\n                        '<div style=\"display:flex; gap:4px;\">' +\n                        '<button class=\"icon-btn\" onclick=\"RS.customSections.openItemModal(\\'' + sec.id + '\\', \\'' + it.id + '\\')\" title=\"Edit\"><i data-lucide=\"pencil\"></i></button>' +\n                        '<button class=\"icon-btn\" onclick=\"RS.customSections.deleteItem(\\'' + it.id + '\\')\" title=\"Delete\"><i data-lucide=\"trash-2\"></i></button>' +\n                        '</div>' +\n                        '</div>';\n                    }).join('') +\n                    '</div>') +\n                  '</div>';\n              }).join('');\n              RS.ui.refreshIcons();\n            },\n\n            openSectionModal: function (secId) {\n              var sec = secId ? (RS.state.master.customSections || []).filter(function (s) { return s.id === secId; })[0] : null;\n              RS.ui.openModal(\n                sec ? 'Edit Custom Section' : 'New Custom Section',\n                '<div class=\"form-group\"><label class=\"form-label\">Section Title <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"cs-title\" value=\"' + RS.ui.esc(sec ? sec.title : '') + '\" placeholder=\"e.g., Languages, Workshops, Coursework\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Description</label><input type=\"text\" class=\"form-control\" id=\"cs-desc\" value=\"' + RS.ui.esc(sec ? sec.description : '') + '\" /></div>' +\n                '<label class=\"checkbox-row\"><input type=\"checkbox\" id=\"cs-enabled\"' + (!sec || sec.isEnabled ? ' checked' : '') + ' /> Enable by default</label>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" id=\"cs-save-btn\" onclick=\"RS.customSections.saveSection(\\'' + (secId || '') + '\\')\">Save Section</button>',\n                'modal-sm'\n              );\n            },\n\n            saveSection: function (secId) {\n              var btn = document.getElementById('cs-save-btn');\n              var payload = {\n                id: secId || undefined,\n                title: document.getElementById('cs-title').value.trim(),\n                description: document.getElementById('cs-desc').value.trim(),\n                isEnabled: document.getElementById('cs-enabled').checked\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveCustomSection', payload).then(function (res) {\n                  RS.state.master.customSections = res.data.customData.sections;\n                  RS.state.master.customSectionItems = res.data.customData.items;\n                  RS.ui.closeModal();\n                  RS.customSections.renderList();\n                  RS.ui.toast('Custom section saved.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            deleteSection: function (secId, title) {\n              RS.ui.confirm('Delete Custom Section?', 'Delete section <strong>' + RS.ui.esc(title) + '</strong> and all its items?', 'Delete', true).then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiDeleteCustomSection', secId).then(function (res) {\n                  RS.state.master.customSections = res.data.customData.sections;\n                  RS.state.master.customSectionItems = res.data.customData.items;\n                  RS.customSections.renderList();\n                  RS.ui.toast('Section deleted.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            openItemModal: function (secId, itemId) {\n              var it = itemId ? (RS.state.master.customSectionItems || []).filter(function (i) { return i.id === itemId; })[0] : null;\n              RS.ui.openModal(\n                it ? 'Edit Entry' : 'Add Entry',\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Title <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"csi-title\" value=\"' + RS.ui.esc(it ? it.title : '') + '\" placeholder=\"e.g., English (Fluent), AWS Cloud Workshop\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Subtitle / Issuer</label><input type=\"text\" class=\"form-control\" id=\"csi-sub\" value=\"' + RS.ui.esc(it ? it.subtitle : '') + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Date / Year</label><input type=\"text\" class=\"form-control\" id=\"csi-date\" value=\"' + RS.ui.esc(it ? it.dateRange : '') + '\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">URL (Optional)</label><input type=\"text\" class=\"form-control\" id=\"csi-url\" value=\"' + RS.ui.esc(it ? it.url : '') + '\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Description</label><textarea class=\"form-control\" id=\"csi-desc\" style=\"min-height:60px;\">' + RS.ui.esc(it ? it.description : '') + '</textarea></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Bullet Points (one per line)</label><textarea class=\"form-control\" id=\"csi-bullets\" style=\"min-height:80px;\">' + RS.ui.esc(it && it.bullets ? it.bullets.join('\\n') : '') + '</textarea></div>' +\n                '</div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" id=\"csi-save-btn\" onclick=\"RS.customSections.saveItem(\\'' + secId + '\\', \\'' + (itemId || '') + '\\')\">Save Entry</button>'\n              );\n            },\n\n            saveItem: function (secId, itemId) {\n              var btn = document.getElementById('csi-save-btn');\n              var payload = {\n                id: itemId || undefined,\n                sectionId: secId,\n                title: document.getElementById('csi-title').value.trim(),\n                subtitle: document.getElementById('csi-sub').value.trim(),\n                dateRange: document.getElementById('csi-date').value.trim(),\n                url: document.getElementById('csi-url').value.trim(),\n                description: document.getElementById('csi-desc').value.trim(),\n                bullets: document.getElementById('csi-bullets').value\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveCustomSectionItem', payload).then(function (res) {\n                  RS.state.master.customSections = res.data.customData.sections;\n                  RS.state.master.customSectionItems = res.data.customData.items;\n                  RS.ui.closeModal();\n                  RS.customSections.renderList();\n                  RS.ui.toast('Entry saved.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            deleteItem: function (itemId) {\n              RS.ui.confirm('Delete Entry?', 'Remove this entry from the custom section?', 'Delete', true).then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiDeleteCustomSectionItem', itemId).then(function (res) {\n                  RS.state.master.customSections = res.data.customData.sections;\n                  RS.state.master.customSectionItems = res.data.customData.items;\n                  RS.customSections.renderList();\n                  RS.ui.toast('Entry deleted.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            moveSection: function (secId, dir) {\n              var secs = (RS.state.master.customSections || []).slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });\n              var idx = secs.findIndex(function (s) { return s.id === secId; });\n              var target = idx + dir;\n              if (idx < 0 || target < 0 || target >= secs.length) return;\n              var tmp = secs[idx]; secs[idx] = secs[target]; secs[target] = tmp;\n              RS.api.authed('apiReorderCustomSections', secs.map(function (s) { return s.id; })).then(function (res) {\n                RS.state.master.customSections = res.data.customData.sections;\n                RS.customSections.renderList();\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            }\n          };\n        </script>\n\n        <!-- ResumeProfiles.html -->\n        <section id=\"view-profiles\" class=\"app-view\">\n          <div class=\"section-toolbar\">\n            <div class=\"text-sm muted\">Create independent role-based resume profiles (e.g., Web Developer, Data\n              Analyst). Each profile maintains isolated selections and overrides.</div>\n            <button class=\"btn btn-primary\" onclick=\"RS.profiles.openModal()\"><i data-lucide=\"plus\"></i><span>New Resume\n                Profile</span></button>\n          </div>\n          <div id=\"profiles-grid\" class=\"grid-3\"></div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.profiles = {\n            title: 'Resume Profiles',\n            subtitle: 'Role-specific resume configurations & isolated drafts',\n            render: function (params) {\n              RS.profiles.renderList();\n              if (params && params.action === 'new') RS.profiles.openModal();\n            }\n          };\n\n          RS.profiles = {\n            renderList: function () {\n              var list = RS.state.profiles || [];\n              var grid = document.getElementById('profiles-grid');\n              if (list.length === 0) {\n                grid.innerHTML = '<div class=\"empty-state\" style=\"grid-column:1/-1;\"><h3>No Resume Profiles</h3><p>Create profiles like Web Developer or Data Analyst.</p><button class=\"btn btn-primary\" onclick=\"RS.profiles.openModal()\">Create Profile</button></div>';\n                RS.ui.refreshIcons();\n                return;\n              }\n\n              grid.innerHTML = list.map(function (p) {\n                var tpl = p.templateConfig || {};\n                var paper = (tpl.paperSize === 'a4') ? 'A4' : 'Letter';\n                var styleLabel = tpl.templateStyle === 'executive' ? 'Executive (DE)' : 'Classic (IT/DA)';\n                var ds = p.draftSummary || {};\n                var m = RS.state.master || {};\n                var libCountTxt = ds.hasCustomDraft\n                  ? (ds.skillsCount + ' skills · ' + ds.projectsCount + ' proj · ' + ds.experienceCount + ' exp · ' + ds.certificationsCount + ' certs')\n                  : ('Master: ' + (m.skills || []).length + ' skills · ' + (m.projects || []).length + ' proj · ' + (m.education || []).length + ' edu');\n                return '<div class=\"card\" style=\"display:flex; flex-direction:column; justify-content:space-between; gap:14px;\">' +\n                  '<div>' +\n                  '<div style=\"display:flex; justify-content:space-between; align-items:flex-start; gap:8px;\">' +\n                  '<div>' +\n                  '<h3 class=\"card-title\">' + RS.ui.esc(p.name) + '</h3>' +\n                  '<div class=\"text-xs muted mt-2\">Header Role: ' + RS.ui.esc(ds.effectiveHeadline || p.targetRole || p.name) + ' · ' + styleLabel + ' · ' + paper + '</div>' +\n                  '<div class=\"text-xs muted mt-2\">' + (ds.hasCustomDraft ? 'Selected: ' : '') + RS.ui.esc(libCountTxt) + '</div>' +\n                  '</div>' +\n                  (p.isDefault ? '<span class=\"badge badge-accent\">Default</span>' : '') +\n                  '</div>' +\n                  (p.description ? '<p class=\"text-sm muted mt-3\">' + RS.ui.esc(p.description) + '</p>' : '') +\n                  '</div>' +\n                  '<div style=\"display:flex; flex-direction:column; gap:8px;\">' +\n                  '<button class=\"btn btn-primary btn-sm\" style=\"width:100%;\" onclick=\"RS.profiles.openInBuilder(\\'' + p.id + '\\')\"><i data-lucide=\"file-pen-line\"></i><span>Open in Builder</span></button>' +\n                  '<div style=\"display:flex; justify-content:space-between; gap:6px;\">' +\n                  (!p.isDefault ? '<button class=\"btn btn-xs\" onclick=\"RS.profiles.setDefault(\\'' + p.id + '\\')\">Set Default</button>' : '<span></span>') +\n                  '<div style=\"display:flex; gap:4px;\">' +\n                  '<button class=\"icon-btn\" onclick=\"RS.profiles.duplicate(\\'' + RS.ui.escJsAttr(p.id) + '\\', \\'' + RS.ui.escJsAttr(p.name) + '\\')\" title=\"Duplicate Profile\"><i data-lucide=\"copy\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.profiles.openModal(\\'' + RS.ui.escJsAttr(p.id) + '\\')\" title=\"Edit Profile\"><i data-lucide=\"pencil\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.profiles.remove(\\'' + RS.ui.escJsAttr(p.id) + '\\', \\'' + RS.ui.escJsAttr(p.name) + '\\')\" title=\"Delete Profile\"><i data-lucide=\"trash-2\"></i></button>' +\n                  '</div>' +\n                  '</div>' +\n                  '</div>' +\n                  '</div>';\n              }).join('');\n              RS.ui.refreshIcons();\n            },\n\n            openInBuilder: function (profileId) {\n              RS.state.activeProfileId = profileId;\n              RS.router.go('builder', { profileId: profileId });\n            },\n\n            openModal: function (profileId) {\n              var p = profileId ? (RS.state.profiles || []).filter(function (x) { return x.id === profileId; })[0] : null;\n              var tpl = (p && p.templateConfig) ? p.templateConfig : {};\n              var paper = tpl.paperSize || (RS.state.settings.defaultPaperSize || 'letter');\n              var tStyle = tpl.templateStyle || 'classic';\n              var skLayout = tpl.skillsLayout || (tStyle === 'executive' ? 'columns' : 'inline');\n              RS.ui.openModal(\n                p ? 'Edit Resume Profile' : 'New Resume Profile',\n                '<div class=\"form-group\"><label class=\"form-label\">Profile Name <span class=\"req\">*</span></label><input type=\"text\" class=\"form-control\" id=\"pr-name\" value=\"' + RS.ui.esc(p ? p.name : '') + '\" placeholder=\"e.g., Full Stack Developer\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Default Job Role Headline</label><input type=\"text\" class=\"form-control\" id=\"pr-role\" value=\"' + RS.ui.esc(p ? p.targetRole : '') + '\" placeholder=\"e.g., Full Stack Developer | JavaScript & Node.js\" /></div>' +\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group\"><label class=\"form-label\">Resume Layout Style</label><select class=\"form-control\" id=\"pr-style\"><option value=\"classic\"' + (tStyle !== 'executive' ? ' selected' : '') + '>Classic (AKS_IT / AKS_DA)</option><option value=\"executive\"' + (tStyle === 'executive' ? ' selected' : '') + '>Executive Navy (AKS_DE)</option></select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Skills Display</label><select class=\"form-control\" id=\"pr-sklayout\"><option value=\"inline\"' + (skLayout !== 'columns' ? ' selected' : '') + '>Inline (Category: Skill 1, Skill 2)</option><option value=\"columns\"' + (skLayout === 'columns' ? ' selected' : '') + '>Two Columns (CORE SKILLS)</option></select></div>' +\n                '</div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Paper Size</label><select class=\"form-control\" id=\"pr-paper\"><option value=\"letter\"' + (paper !== 'a4' ? ' selected' : '') + '>US Letter (8.5 × 11 in — AKS_IT.pdf Reference)</option><option value=\"a4\"' + (paper === 'a4' ? ' selected' : '') + '>A4 (210 × 297 mm)</option></select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Description</label><textarea class=\"form-control\" id=\"pr-desc\" style=\"min-height:66px;\">' + RS.ui.esc(p ? p.description : '') + '</textarea></div>' +\n                '<label class=\"checkbox-row\"><input type=\"checkbox\" id=\"pr-def\"' + (p && p.isDefault ? ' checked' : '') + ' /> Set as default profile</label>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" id=\"pr-save-btn\" onclick=\"RS.profiles.save(\\'' + (profileId || '') + '\\')\">Save Profile</button>',\n                'modal-sm'\n              );\n            },\n\n            save: function (profileId) {\n              var btn = document.getElementById('pr-save-btn');\n              var existing = profileId ? (RS.state.profiles || []).filter(function (x) { return x.id === profileId; })[0] : null;\n              var tStyle = document.getElementById('pr-style').value;\n              var tplCfg = Object.assign({}, existing ? existing.templateConfig : {}, {\n                paperSize: document.getElementById('pr-paper').value,\n                templateStyle: tStyle,\n                skillsLayout: document.getElementById('pr-sklayout').value\n              });\n              var payload = {\n                id: profileId || undefined,\n                name: document.getElementById('pr-name').value.trim(),\n                targetRole: document.getElementById('pr-role').value.trim(),\n                description: document.getElementById('pr-desc').value.trim(),\n                isDefault: document.getElementById('pr-def').checked,\n                templateConfig: tplCfg\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveResumeProfile', payload).then(function (res) {\n                  RS.state.profiles = res.data.profiles;\n                  RS.ui.closeModal();\n                  RS.profiles.renderList();\n                  RS.ui.toast('Resume profile saved.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            setDefault: function (profileId) {\n              RS.api.authed('apiSetDefaultResumeProfile', profileId).then(function (res) {\n                RS.state.profiles = res.data.profiles;\n                RS.profiles.renderList();\n                RS.ui.toast('Default profile updated.', 'success');\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            duplicate: function (profileId, name) {\n              RS.api.authed('apiDuplicateResumeProfile', profileId, name + ' (Copy)').then(function (res) {\n                RS.state.profiles = res.data.profiles;\n                RS.profiles.renderList();\n                RS.ui.toast('Profile duplicated with isolated draft.', 'success');\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            remove: function (profileId, name) {\n              RS.ui.confirm('Delete Profile?', 'Delete profile <strong>' + RS.ui.esc(name) + '</strong> and its draft? Already generated PDFs in History remain preserved.', 'Delete', true).then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiDeleteResumeProfile', profileId).then(function (res) {\n                  RS.state.profiles = res.data.profiles;\n                  if (RS.state.activeProfileId === profileId && RS.state.profiles.length > 0) {\n                    RS.state.activeProfileId = RS.state.profiles[0].id;\n                  }\n                  RS.profiles.renderList();\n                  RS.ui.toast('Profile deleted.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            }\n          };\n        </script>\n\n        <!-- ResumeBuilder.html -->\n        <section id=\"view-builder\" class=\"app-view\">\n          <!-- Top Profile & Action Bar -->\n          <div class=\"card mb-4\" style=\"padding:14px 18px;\">\n            <div style=\"display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;\">\n              <div style=\"display:flex; align-items:center; gap:10px; flex-wrap:wrap; flex:1;\">\n                <select class=\"form-control\" style=\"max-width:220px; font-weight:600;\" id=\"builder-profile-select\"\n                  onchange=\"RS.builder.switchProfile(this.value)\"></select>\n                <input type=\"text\" class=\"form-control\" style=\"max-width:210px;\" id=\"builder-job-title\"\n                  placeholder=\"Target Job Title\" oninput=\"RS.builder.onMetaChange()\" />\n                <input type=\"text\" class=\"form-control\" style=\"max-width:190px;\" id=\"builder-company\"\n                  placeholder=\"Company (Optional)\" oninput=\"RS.builder.onMetaChange()\" />\n              </div>\n              <div style=\"display:flex; align-items:center; gap:8px; flex-wrap:wrap;\">\n                <button class=\"btn btn-sm\" onclick=\"RS.builder.undo()\" id=\"builder-undo-btn\" title=\"Undo\"><i\n                    data-lucide=\"undo-2\"></i></button>\n                <button class=\"btn btn-sm\" onclick=\"RS.builder.redo()\" id=\"builder-redo-btn\" title=\"Redo\"><i\n                    data-lucide=\"redo-2\"></i></button>\n                <button class=\"btn btn-sm\" onclick=\"RS.builder.openJdAnalyzerModal()\"><i\n                    data-lucide=\"scan-search\"></i><span>JD Analyzer</span></button>\n                <button class=\"btn btn-sm\" onclick=\"RS.builder.openPersonalOverrideModal()\"><i\n                    data-lucide=\"user-cog\"></i><span>Header Overrides</span></button>\n                <button class=\"btn btn-sm btn-primary\" id=\"builder-save-btn\"\n                  onclick=\"RS.builder.saveDraft(false, this)\"><i data-lucide=\"save\"></i><span>Save Draft</span></button>\n              </div>\n            </div>\n          </div>\n\n          <!-- Split Builder & Live Preview -->\n          <div class=\"builder-layout\">\n            <!-- Left Configuration & Override Pane -->\n            <div class=\"builder-config-pane\">\n              <div class=\"alert-banner alert-info\" style=\"margin-bottom:0;\">\n                <div class=\"text-xs\">\n                  <strong>Master Data Isolation Active:</strong> Edits made inside this resume stay isolated to this\n                  profile/draft. Your Master Library and other profiles are never modified unless you click <em>Push to\n                    Master</em>.\n                </div>\n              </div>\n              <div id=\"builder-sections-container\" style=\"display:flex; flex-direction:column; gap:12px;\"></div>\n            </div>\n\n            <!-- Right Live Preview & PDF Export Pane -->\n            <div class=\"builder-preview-pane\">\n              <div class=\"preview-toolbar\">\n                <div style=\"display:flex; gap:6px; align-items:center; flex-wrap:wrap;\">\n                  <button class=\"btn btn-xs btn-primary\" id=\"prev-mode-soft\" onclick=\"RS.preview.setMode('soft')\">Soft\n                    Copy</button>\n                  <button class=\"btn btn-xs\" id=\"prev-mode-hard\" onclick=\"RS.preview.setMode('hard')\">Hard Copy</button>\n                  <select class=\"form-control\" id=\"prev-style-select\" style=\"width:auto; padding:3px 8px; font-size:11.5px;\" onchange=\"RS.preview.setTemplateStyle(this.value)\" title=\"Template Style\">\n                    <option value=\"classic\">Classic (IT / DA)</option>\n                    <option value=\"executive\">Executive (DE)</option>\n                  </select>\n                </div>\n                <div style=\"display:flex; gap:6px; align-items:center;\">\n                  <button class=\"btn btn-xs\" onclick=\"RS.preview.prevPage()\">‹</button>\n                  <span class=\"text-xs font-semibold\" id=\"preview-page-badge\">Page 1 of 1</span>\n                  <button class=\"btn btn-xs\" onclick=\"RS.preview.nextPage()\">›</button>\n                  <button class=\"btn btn-xs\" onclick=\"RS.preview.adjustZoom(-0.08)\">−</button>\n                  <span class=\"text-xs font-semibold\" id=\"preview-zoom-label\">72%</span>\n                  <button class=\"btn btn-xs\" onclick=\"RS.preview.adjustZoom(0.08)\">+</button>\n                  <button class=\"btn btn-xs\" onclick=\"RS.preview.fitToViewport()\">Fit</button>\n                </div>\n              </div>\n\n              <div id=\"preview-diagnostics\"\n                style=\"display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;\"></div>\n\n              <div id=\"builder-preview-viewport\" class=\"preview-viewport\">\n                <div id=\"live-resume-scaler\" class=\"resume-paper-scaler\">\n                  <div id=\"live-resume-paper\" class=\"resume-paper letter\"></div>\n                </div>\n              </div>\n\n              <!-- Export Action Footer -->\n              <div style=\"display:flex; gap:8px; flex-wrap:wrap; border-top:1px solid var(--border); padding-top:10px;\">\n                <button class=\"btn btn-sm btn-primary\" style=\"flex:1;\" id=\"btn-gen-soft\"\n                  onclick=\"RS.builder.generatePdf('soft', this)\">\n                  <i data-lucide=\"file-down\"></i><span>Generate Soft Copy PDF</span>\n                </button>\n                <button class=\"btn btn-sm btn-primary\" style=\"flex:1;\" id=\"btn-gen-hard\"\n                  onclick=\"RS.builder.generatePdf('hard', this)\">\n                  <i data-lucide=\"printer\"></i><span>Generate Hard Copy PDF</span>\n                </button>\n                <button class=\"btn btn-sm\" onclick=\"RS.builder.previewOrShareLatest('preview')\"\n                  title=\"Preview last PDF\"><i data-lucide=\"eye\"></i><span>Preview PDF</span></button>\n                <button class=\"btn btn-sm\" onclick=\"RS.builder.previewOrShareLatest('share')\" title=\"Share PDF\"><i\n                    data-lucide=\"share-2\"></i><span>Share</span></button>\n              </div>\n            </div>\n          </div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.builder = {\n            title: 'Resume Builder & Live Preview',\n            subtitle: 'Select master data, customize safely with isolated overrides, and export Soft/Hard Copy PDFs',\n            render: function (params) {\n              var targetPid = (params && params.profileId) || RS.state.activeProfileId || (RS.state.profiles[0] ? RS.state.profiles[0].id : '');\n              RS.builder.loadWorkspace(targetPid);\n            }\n          };\n\n          RS.builder = {\n            _undoStack: [],\n            _redoStack: [],\n            _autoTimer: null,\n            _lastGeneratedPdf: null,\n\n            loadWorkspace: function (profileId) {\n              if (!profileId) {\n                document.getElementById('builder-sections-container').innerHTML = '<div class=\"empty-state\"><h3>Create a Resume Profile First</h3><button class=\"btn btn-primary\" onclick=\"RS.router.go(\\'profiles\\')\">Go to Profiles</button></div>';\n                return;\n              }\n              RS.state.activeProfileId = profileId;\n              document.getElementById('builder-sections-container').innerHTML = '<div class=\"card\" style=\"text-align:center; padding:30px;\"><div class=\"spinner\" style=\"margin:0 auto;\"></div><div class=\"text-sm muted mt-3\">Loading resume workspace...</div></div>';\n\n              RS.api.authed('apiGetResumeWorkspace', profileId).then(function (res) {\n                RS.state.builderWorkspace = res.data;\n                RS.state.profiles = res.data.profiles || RS.state.profiles;\n                RS.state.master = res.data.master || RS.state.master;\n                RS.builder._undoStack = [];\n                RS.builder._redoStack = [];\n                RS.builder.updateUndoButtons();\n                RS.builder.renderHeaderControls();\n                RS.builder.renderConfigSections();\n                RS.preview.renderFromBuilder();\n              }).catch(function (err) {\n                RS.ui.toast(err.message, 'error');\n              });\n            },\n\n            switchProfile: function (profileId) {\n              RS.builder.loadWorkspace(profileId);\n            },\n\n            pushUndoSnapshot: function () {\n              if (!RS.state.builderWorkspace) return;\n              RS.builder._undoStack.push(JSON.stringify(RS.state.builderWorkspace.draft));\n              if (RS.builder._undoStack.length > 25) RS.builder._undoStack.shift();\n              RS.builder._redoStack = [];\n              RS.builder.updateUndoButtons();\n            },\n\n            undo: function () {\n              if (RS.builder._undoStack.length === 0) return;\n              RS.builder._redoStack.push(JSON.stringify(RS.state.builderWorkspace.draft));\n              RS.state.builderWorkspace.draft = JSON.parse(RS.builder._undoStack.pop());\n              RS.builder.updateUndoButtons();\n              RS.builder.renderHeaderControls();\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            redo: function () {\n              if (RS.builder._redoStack.length === 0) return;\n              RS.builder._undoStack.push(JSON.stringify(RS.state.builderWorkspace.draft));\n              RS.state.builderWorkspace.draft = JSON.parse(RS.builder._redoStack.pop());\n              RS.builder.updateUndoButtons();\n              RS.builder.renderHeaderControls();\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            updateUndoButtons: function () {\n              var u = document.getElementById('builder-undo-btn');\n              var r = document.getElementById('builder-redo-btn');\n              if (u) u.disabled = RS.builder._undoStack.length === 0;\n              if (r) r.disabled = RS.builder._redoStack.length === 0;\n            },\n\n            renderHeaderControls: function () {\n              var ws = RS.state.builderWorkspace;\n              if (!ws) return;\n              var sel = document.getElementById('builder-profile-select');\n              sel.innerHTML = (ws.profiles || []).map(function (p) {\n                return '<option value=\"' + p.id + '\"' + (p.id === ws.profile.id ? ' selected' : '') + '>' + RS.ui.esc(p.name) + '</option>';\n              }).join('');\n              document.getElementById('builder-job-title').value = ws.draft.jobTitle || ws.profile.targetRole || '';\n              document.getElementById('builder-company').value = ws.draft.companyName || '';\n            },\n\n            onMetaChange: function () {\n              var ws = RS.state.builderWorkspace;\n              if (!ws) return;\n              ws.draft.jobTitle = document.getElementById('builder-job-title').value;\n              ws.draft.companyName = document.getElementById('builder-company').value;\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            scheduleAutoSave: function () {\n              RS.ui.setSaveIndicator('Saving...');\n              clearTimeout(RS.builder._autoTimer);\n              RS.builder._autoTimer = setTimeout(function () {\n                RS.builder.saveDraft(true);\n              }, 1500);\n            },\n\n            saveDraft: function (isAuto, btnEl) {\n              var ws = RS.state.builderWorkspace;\n              if (!ws) return Promise.resolve();\n              var payload = Object.assign({}, ws.draft, {\n                profileId: ws.profile.id,\n                templateConfig: ws.profile.templateConfig,\n                isAutoSave: !!isAuto\n              });\n              return RS.ui.withBusyButton(btnEl, 'Saving...', function () {\n                return RS.api.authed('apiSaveResumeDraft', payload).then(function (res) {\n                  ws.draft.id = res.data.draft.id;\n                  ws.draft.lastSavedAt = res.data.draft.lastSavedAt;\n                  RS.ui.setSaveIndicator(isAuto ? 'Auto-saved' : 'Saved');\n                  if (!isAuto) RS.ui.toast('Resume draft saved.', 'success');\n                }).catch(function (err) {\n                  if (!isAuto) RS.ui.toast(err.message, 'error');\n                });\n              });\n            },\n\n            getEntryEffective: function (it) {\n              return Object.assign({}, it.snapshot || {}, it.overrides || {});\n            },\n\n            getEntryLabel: function (it) {\n              var eff = RS.builder.getEntryEffective(it);\n              if (it.sourceType === 'skillCategory') return eff.categoryName || 'Skills Category';\n              if (it.sourceType === 'project') return eff.title || 'Untitled Project';\n              if (it.sourceType === 'experience') return (eff.jobTitle || '') + (eff.companyName ? ' @ ' + eff.companyName : '');\n              if (it.sourceType === 'education') return eff.degree || 'Education';\n              if (it.sourceType === 'certification') return eff.name || 'Certification';\n              if (it.sourceType === 'achievement') return eff.title || 'Achievement';\n              return eff.title || 'Item';\n            },\n\n            renderConfigSections: function () {\n              var ws = RS.state.builderWorkspace;\n              if (!ws) return;\n              var draft = ws.draft;\n              var secCfg = draft.sectionConfig || {};\n              var secOrder = draft.sectionOrder || [];\n              var allItems = draft.itemsSnapshot || [];\n              var container = document.getElementById('builder-sections-container');\n\n              container.innerHTML = secOrder.map(function (secKey, secIdx) {\n                var cfg = secCfg[secKey];\n                if (!cfg) return '';\n                var secItems = allItems.filter(function (it) { return it.sectionKey === secKey; })\n                  .sort(function (a, b) { return Number(a.sortOrder || 0) - Number(b.sortOrder || 0); });\n                var enabled = cfg.enabled !== false;\n\n                return '<div class=\"builder-sec-card\">' +\n                  '<div class=\"builder-sec-head\">' +\n                  '<div style=\"display:flex; align-items:center; gap:8px; flex:1; min-width:0;\">' +\n                  '<input type=\"checkbox\" ' + (enabled ? 'checked' : '') + ' onchange=\"RS.builder.toggleSection(\\'' + secKey + '\\', this.checked)\" title=\"Include section\" />' +\n                  '<span class=\"font-semibold text-sm\" style=\"white-space:nowrap; overflow:hidden; text-overflow:ellipsis;\">' + RS.ui.esc(cfg.title) + '</span>' +\n                  '<span class=\"badge\">' + secItems.filter(function (x) { return x.included; }).length + '/' + secItems.length + '</span>' +\n                  '</div>' +\n                  '<div style=\"display:flex; align-items:center; gap:4px;\">' +\n                  '<button class=\"btn btn-xs\" onclick=\"RS.builder.selectAllInSection(\\'' + secKey + '\\', true)\">All</button>' +\n                  '<button class=\"btn btn-xs\" onclick=\"RS.builder.selectAllInSection(\\'' + secKey + '\\', false)\">None</button>' +\n                  (secIdx > 0 ? '<button class=\"icon-btn\" style=\"width:26px;height:26px;\" onclick=\"RS.builder.moveSection(\\'' + secKey + '\\', -1)\" title=\"Move Section Up\"><i data-lucide=\"arrow-up\"></i></button>' : '') +\n                  (secIdx < secOrder.length - 1 ? '<button class=\"icon-btn\" style=\"width:26px;height:26px;\" onclick=\"RS.builder.moveSection(\\'' + secKey + '\\', 1)\" title=\"Move Section Down\"><i data-lucide=\"arrow-down\"></i></button>' : '') +\n                  '<button class=\"icon-btn\" style=\"width:26px;height:26px;\" onclick=\"RS.builder.renameSection(\\'' + secKey + '\\')\" title=\"Rename Section\"><i data-lucide=\"pencil\"></i></button>' +\n                  '<button class=\"btn btn-xs\" onclick=\"RS.builder.addCustomDraftEntry(\\'' + secKey + '\\')\" title=\"Add entry only in this resume\"><i data-lucide=\"plus\"></i></button>' +\n                  '</div>' +\n                  '</div>' +\n                  '<div>' +\n                  (secItems.length === 0 ? '<div class=\"text-xs muted\" style=\"padding:12px 14px;\">No items available yet. Add to Master Library or click + above for a resume-only item.</div>' :\n                    secItems.map(function (it, idx) {\n                      var eff = RS.builder.getEntryEffective(it);\n                      var skillChecksHtml = '';\n                      if (it.sourceType === 'skillCategory' && Array.isArray(eff.skills)) {\n                        skillChecksHtml = '<div class=\"chip-list mt-2\">' + eff.skills.map(function (sk, sIdx) {\n                          return '<label class=\"checkbox-row text-xs\" style=\"padding:2px 7px; border:1px solid var(--border); border-radius:99px; background:var(--bg-subtle);\">' +\n                            '<input type=\"checkbox\" ' + (sk.included !== false ? 'checked' : '') + ' onchange=\"RS.builder.toggleSkillInDraft(\\'' + it.entryId + '\\', ' + sIdx + ', this.checked)\" />' +\n                            '<span>' + RS.ui.esc(sk.name) + '</span></label>';\n                        }).join('') + '</div>';\n                      }\n\n                      return '<div class=\"builder-item-row\">' +\n                        '<div style=\"display:flex; align-items:flex-start; gap:8px; flex:1; min-width:0;\">' +\n                        '<input type=\"checkbox\" style=\"margin-top:3px;\" ' + (it.included ? 'checked' : '') + ' onchange=\"RS.builder.toggleItem(\\'' + it.entryId + '\\', this.checked)\" />' +\n                        '<div style=\"flex:1; min-width:0;\">' +\n                        '<div style=\"display:flex; align-items:center; gap:6px; flex-wrap:wrap;\">' +\n                        '<span class=\"font-semibold text-sm\">' + RS.ui.esc(RS.builder.getEntryLabel(it)) + '</span>' +\n                        (it.hasLocalEdits ? '<span class=\"badge badge-accent\">Customized</span>' : '') +\n                        (!it.masterId ? '<span class=\"badge badge-warning\">Resume-Only</span>' : '') +\n                        (it.masterChanged ? '<button class=\"badge badge-warning\" style=\"cursor:pointer;\" onclick=\"RS.builder.syncEntryFromMaster(\\'' + it.entryId + '\\')\" title=\"Master record changed — click to pull latest\">Master Updated · Sync</button>' : '') +\n                        '</div>' +\n                        skillChecksHtml +\n                        '</div>' +\n                        '</div>' +\n                        '<div style=\"display:flex; align-items:center; gap:3px; flex-shrink:0;\">' +\n                        (idx > 0 ? '<button class=\"icon-btn\" style=\"width:26px;height:26px;\" onclick=\"RS.builder.moveItem(\\'' + secKey + '\\', \\'' + it.entryId + '\\', -1)\" title=\"Move Up\"><i data-lucide=\"chevron-up\"></i></button>' : '') +\n                        (idx < secItems.length - 1 ? '<button class=\"icon-btn\" style=\"width:26px;height:26px;\" onclick=\"RS.builder.moveItem(\\'' + secKey + '\\', \\'' + it.entryId + '\\', 1)\" title=\"Move Down\"><i data-lucide=\"chevron-down\"></i></button>' : '') +\n                        '<button class=\"icon-btn\" style=\"width:26px;height:26px;\" onclick=\"RS.builder.openOverrideModal(\\'' + it.entryId + '\\')\" title=\"Edit for this resume only\"><i data-lucide=\"pencil\"></i></button>' +\n                        (it.hasLocalEdits && it.masterId ? '<button class=\"icon-btn\" style=\"width:26px;height:26px;\" onclick=\"RS.builder.pushEntryToMaster(\\'' + it.entryId + '\\')\" title=\"Push edits back to Master\"><i data-lucide=\"upload-cloud\"></i></button>' : '') +\n                        (!it.masterId ? '<button class=\"icon-btn\" style=\"width:26px;height:26px;\" onclick=\"RS.builder.removeResumeOnlyItem(\\'' + it.entryId + '\\')\" title=\"Delete resume-only item\"><i data-lucide=\"trash-2\"></i></button>' : '') +\n                        '</div>' +\n                        '</div>';\n                    }).join('')) +\n                  '</div>' +\n                  '</div>';\n              }).join('');\n\n              RS.ui.refreshIcons();\n            },\n\n            toggleSection: function (secKey, enabled) {\n              RS.builder.pushUndoSnapshot();\n              RS.state.builderWorkspace.draft.sectionConfig[secKey].enabled = enabled;\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            selectAllInSection: function (secKey, includeAll) {\n              RS.builder.pushUndoSnapshot();\n              (RS.state.builderWorkspace.draft.itemsSnapshot || []).forEach(function (it) {\n                if (it.sectionKey === secKey) it.included = includeAll;\n              });\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            moveSection: function (secKey, dir) {\n              RS.builder.pushUndoSnapshot();\n              var ord = RS.state.builderWorkspace.draft.sectionOrder;\n              var i = ord.indexOf(secKey);\n              var t = i + dir;\n              if (i < 0 || t < 0 || t >= ord.length) return;\n              var tmp = ord[i]; ord[i] = ord[t]; ord[t] = tmp;\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            renameSection: function (secKey) {\n              var cfg = RS.state.builderWorkspace.draft.sectionConfig[secKey];\n              RS.ui.openModal(\n                'Rename Section Heading (This Resume Only)',\n                '<div class=\"form-group\"><label class=\"form-label\">Section Title</label><input type=\"text\" class=\"form-control\" id=\"ren-sec-inp\" value=\"' + RS.ui.esc(cfg.title) + '\" /></div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" onclick=\"RS.builder.applySectionRename(\\'' + secKey + '\\')\">Save</button>',\n                'modal-sm'\n              );\n            },\n\n            applySectionRename: function (secKey) {\n              var val = document.getElementById('ren-sec-inp').value.trim();\n              if (!val) return;\n              RS.builder.pushUndoSnapshot();\n              RS.state.builderWorkspace.draft.sectionConfig[secKey].title = val.toUpperCase();\n              RS.ui.closeModal();\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            toggleItem: function (entryId, checked) {\n              RS.builder.pushUndoSnapshot();\n              var items = RS.state.builderWorkspace.draft.itemsSnapshot || [];\n              for (var i = 0; i < items.length; i++) {\n                if (items[i].entryId === entryId) { items[i].included = checked; break; }\n              }\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            toggleSkillInDraft: function (entryId, skillIdx, checked) {\n              RS.builder.pushUndoSnapshot();\n              var items = RS.state.builderWorkspace.draft.itemsSnapshot || [];\n              for (var i = 0; i < items.length; i++) {\n                if (items[i].entryId === entryId) {\n                  var eff = RS.builder.getEntryEffective(items[i]);\n                  var skillsClone = JSON.parse(JSON.stringify(eff.skills || []));\n                  if (skillsClone[skillIdx]) skillsClone[skillIdx].included = checked;\n                  items[i].overrides = items[i].overrides || {};\n                  items[i].overrides.skills = skillsClone;\n                  items[i].hasLocalEdits = true;\n                  break;\n                }\n              }\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            moveItem: function (secKey, entryId, dir) {\n              RS.builder.pushUndoSnapshot();\n              var list = (RS.state.builderWorkspace.draft.itemsSnapshot || []).filter(function (it) {\n                return it.sectionKey === secKey;\n              }).sort(function (a, b) { return Number(a.sortOrder || 0) - Number(b.sortOrder || 0); });\n\n              var i = list.findIndex(function (x) { return x.entryId === entryId; });\n              var t = i + dir;\n              if (i < 0 || t < 0 || t >= list.length) return;\n              var tmp = list[i]; list[i] = list[t]; list[t] = tmp;\n              list.forEach(function (x, idx) { x.sortOrder = idx + 1; });\n\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            openOverrideModal: function (entryId) {\n              var it = (RS.state.builderWorkspace.draft.itemsSnapshot || []).filter(function (x) { return x.entryId === entryId; })[0];\n              if (!it) return;\n              var eff = RS.builder.getEntryEffective(it);\n              var fieldsHtml = '';\n\n              if (it.sourceType === 'skillCategory') {\n                var namesStr = (eff.skills || []).filter(function (s) { return s.included !== false; }).map(function (s) { return s.name; }).join(', ');\n                fieldsHtml = '<div class=\"form-group\"><label class=\"form-label\">Category Title</label><input class=\"form-control\" id=\"ov-cat\" value=\"' + RS.ui.esc(eff.categoryName) + '\" /></div>' +\n                  '<div class=\"form-group\"><label class=\"form-label\">Skills in this resume (comma-separated)</label><textarea class=\"form-control\" id=\"ov-skills\">' + RS.ui.esc(namesStr) + '</textarea></div>';\n              } else if (it.sourceType === 'project') {\n                fieldsHtml = '<div class=\"form-group\"><label class=\"form-label\">Project Title</label><input class=\"form-control\" id=\"ov-title\" value=\"' + RS.ui.esc(eff.title) + '\" /></div>' +\n                  '<div class=\"form-group\"><label class=\"form-label\">Technologies (comma-separated)</label><input class=\"form-control\" id=\"ov-tech\" value=\"' + RS.ui.esc((eff.technologies || []).join(', ')) + '\" /></div>' +\n                  '<div class=\"form-grid\"><div class=\"form-group\"><label class=\"form-label\">GitHub URL</label><input class=\"form-control\" id=\"ov-gh\" value=\"' + RS.ui.esc(eff.githubUrl || '') + '\" /></div><div class=\"form-group\"><label class=\"form-label\">Live Demo URL</label><input class=\"form-control\" id=\"ov-live\" value=\"' + RS.ui.esc(eff.liveDemoUrl || '') + '\" /></div></div>' +\n                  '<div class=\"form-group\"><label class=\"form-label\">Bullet Points (one per line)</label><textarea class=\"form-control\" id=\"ov-bullets\" style=\"min-height:110px;\">' + RS.ui.esc((eff.bullets || []).join('\\n')) + '</textarea></div>';\n              } else if (it.sourceType === 'experience') {\n                fieldsHtml = '<div class=\"form-grid\"><div class=\"form-group\"><label class=\"form-label\">Job Title</label><input class=\"form-control\" id=\"ov-jtitle\" value=\"' + RS.ui.esc(eff.jobTitle) + '\" /></div><div class=\"form-group\"><label class=\"form-label\">Company</label><input class=\"form-control\" id=\"ov-comp\" value=\"' + RS.ui.esc(eff.companyName) + '\" /></div><div class=\"form-group\"><label class=\"form-label\">Start Date</label><input class=\"form-control\" id=\"ov-sd\" value=\"' + RS.ui.esc(eff.startDate) + '\" /></div><div class=\"form-group\"><label class=\"form-label\">End Date</label><input class=\"form-control\" id=\"ov-ed\" value=\"' + RS.ui.esc(eff.endDate) + '\" /></div></div>' +\n                  '<div class=\"form-group\"><label class=\"form-label\">Responsibilities (one per line)</label><textarea class=\"form-control\" id=\"ov-resp\" style=\"min-height:110px;\">' + RS.ui.esc((eff.responsibilities || []).join('\\n')) + '</textarea></div>';\n              } else if (it.sourceType === 'education') {\n                fieldsHtml = '<div class=\"form-grid\"><div class=\"form-group\"><label class=\"form-label\">Degree</label><input class=\"form-control\" id=\"ov-deg\" value=\"' + RS.ui.esc(eff.degree) + '\" /></div><div class=\"form-group\"><label class=\"form-label\">Institution</label><input class=\"form-control\" id=\"ov-inst\" value=\"' + RS.ui.esc(eff.institution) + '\" /></div><div class=\"form-group\"><label class=\"form-label\">Start Year</label><input class=\"form-control\" id=\"ov-sy\" value=\"' + RS.ui.esc(eff.startYear) + '\" /></div><div class=\"form-group\"><label class=\"form-label\">Passing Year</label><input class=\"form-control\" id=\"ov-py\" value=\"' + RS.ui.esc(eff.passingYear) + '\" /></div><div class=\"form-group\"><label class=\"form-label\">Score Value</label><input class=\"form-control\" id=\"ov-sval\" value=\"' + RS.ui.esc(eff.scoreValue) + '\" /></div><div class=\"form-group\"><label class=\"form-label\">Board / University</label><input class=\"form-control\" id=\"ov-brd\" value=\"' + RS.ui.esc(eff.universityOrBoard) + '\" /></div></div>';\n              } else if (it.sourceType === 'certification') {\n                fieldsHtml = '<div class=\"form-group\"><label class=\"form-label\">Certificate Name</label><input class=\"form-control\" id=\"ov-cname\" value=\"' + RS.ui.esc(eff.name) + '\" /></div>' +\n                  '<div class=\"form-group\"><label class=\"form-label\">Issuing Organization</label><input class=\"form-control\" id=\"ov-corg\" value=\"' + RS.ui.esc(eff.issuingOrganization) + '\" /></div>' +\n                  '<div class=\"form-group\"><label class=\"form-label\">Verification URL</label><input class=\"form-control\" id=\"ov-curl\" value=\"' + RS.ui.esc(eff.verificationUrl || '') + '\" /></div>';\n              } else {\n                fieldsHtml = '<div class=\"form-group\"><label class=\"form-label\">Title</label><input class=\"form-control\" id=\"ov-atitle\" value=\"' + RS.ui.esc(eff.title) + '\" /></div>' +\n                  '<div class=\"form-grid\"><div class=\"form-group\"><label class=\"form-label\">Organization / Subtitle</label><input class=\"form-control\" id=\"ov-aorg\" value=\"' + RS.ui.esc(eff.organization || eff.subtitle || '') + '\" /></div><div class=\"form-group\"><label class=\"form-label\">Date / Range</label><input class=\"form-control\" id=\"ov-adate\" value=\"' + RS.ui.esc(eff.date || eff.dateRange || '') + '\" /></div></div>' +\n                  '<div class=\"form-group\"><label class=\"form-label\">Bullet Points (one per line)</label><textarea class=\"form-control\" id=\"ov-abullets\" style=\"min-height:100px;\">' + RS.ui.esc((eff.bullets || []).join('\\n')) + '</textarea></div>';\n              }\n\n              var resetBtn = (it.hasLocalEdits && it.masterId)\n                ? '<button class=\"btn\" onclick=\"RS.builder.syncEntryFromMaster(\\'' + entryId + '\\'); RS.ui.closeModal();\">Reset to Master</button>'\n                : '';\n\n              RS.ui.openModal(\n                'Edit Entry (Isolated to This Resume)',\n                '<div class=\"alert-banner alert-info text-xs\">Changes here modify ONLY this resume draft and never alter your Master Library.</div>' + fieldsHtml,\n                resetBtn + '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" onclick=\"RS.builder.saveOverride(\\'' + entryId + '\\')\">Apply to Resume</button>'\n              );\n            },\n\n            saveOverride: function (entryId) {\n              var it = (RS.state.builderWorkspace.draft.itemsSnapshot || []).filter(function (x) { return x.entryId === entryId; })[0];\n              if (!it) return;\n              RS.builder.pushUndoSnapshot();\n              var ov = Object.assign({}, it.overrides || {});\n\n              if (it.sourceType === 'skillCategory') {\n                ov.categoryName = document.getElementById('ov-cat').value.trim();\n                var rawSk = document.getElementById('ov-skills').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);\n                ov.skills = rawSk.map(function (n, idx) { return { id: 'ov_sk_' + idx, name: n, included: true }; });\n              } else if (it.sourceType === 'project') {\n                ov.title = document.getElementById('ov-title').value.trim();\n                ov.technologies = document.getElementById('ov-tech').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);\n                ov.githubUrl = document.getElementById('ov-gh').value.trim();\n                ov.liveDemoUrl = document.getElementById('ov-live').value.trim();\n                ov.bullets = document.getElementById('ov-bullets').value.split(/\\r?\\n/).map(function (s) { return s.trim(); }).filter(Boolean);\n              } else if (it.sourceType === 'experience') {\n                ov.jobTitle = document.getElementById('ov-jtitle').value.trim();\n                ov.companyName = document.getElementById('ov-comp').value.trim();\n                ov.startDate = document.getElementById('ov-sd').value.trim();\n                ov.endDate = document.getElementById('ov-ed').value.trim();\n                ov.responsibilities = document.getElementById('ov-resp').value.split(/\\r?\\n/).map(function (s) { return s.trim(); }).filter(Boolean);\n              } else if (it.sourceType === 'education') {\n                ov.degree = document.getElementById('ov-deg').value.trim();\n                ov.institution = document.getElementById('ov-inst').value.trim();\n                ov.startYear = document.getElementById('ov-sy').value.trim();\n                ov.passingYear = document.getElementById('ov-py').value.trim();\n                ov.scoreValue = document.getElementById('ov-sval').value.trim();\n                ov.universityOrBoard = document.getElementById('ov-brd').value.trim();\n              } else if (it.sourceType === 'certification') {\n                ov.name = document.getElementById('ov-cname').value.trim();\n                ov.issuingOrganization = document.getElementById('ov-corg').value.trim();\n                ov.verificationUrl = document.getElementById('ov-curl').value.trim();\n              } else {\n                ov.title = document.getElementById('ov-atitle').value.trim();\n                ov.organization = document.getElementById('ov-aorg').value.trim();\n                ov.subtitle = ov.organization;\n                ov.date = document.getElementById('ov-adate').value.trim();\n                ov.dateRange = ov.date;\n                ov.bullets = document.getElementById('ov-abullets').value.split(/\\r?\\n/).map(function (s) { return s.trim(); }).filter(Boolean);\n              }\n\n              it.overrides = ov;\n              it.hasLocalEdits = true;\n              RS.ui.closeModal();\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n              RS.ui.toast('Resume-specific edit applied (Master unchanged).', 'success');\n            },\n\n            addCustomDraftEntry: function (secKey) {\n              var typeMap = {\n                skills: 'skillCategory', projects: 'project', experience: 'experience',\n                education: 'education', certifications: 'certification', achievements: 'achievement'\n              };\n              var sourceType = typeMap[secKey] || 'customSectionItem';\n              var entryId = 'ent_local_' + Date.now();\n              var list = RS.state.builderWorkspace.draft.itemsSnapshot || [];\n              var maxOrder = list.reduce(function (m, x) { return x.sectionKey === secKey ? Math.max(m, Number(x.sortOrder || 0)) : m; }, 0);\n\n              var blankSnap = {};\n              if (sourceType === 'skillCategory') blankSnap = { categoryName: 'Custom Skills', skills: [{ id: 'sk_1', name: 'Skill 1', included: true }] };\n              else if (sourceType === 'project') blankSnap = { title: 'New Tailored Project', technologies: ['Tech'], bullets: ['Describe project impact here.'] };\n              else if (sourceType === 'experience') blankSnap = { jobTitle: 'Role Title', companyName: 'Company Name', startDate: '2026', endDate: 'Present', responsibilities: ['Key responsibility'] };\n              else if (sourceType === 'education') blankSnap = { degree: 'Degree / Course', institution: 'Institution Name', passingYear: '2026' };\n              else if (sourceType === 'certification') blankSnap = { name: 'Certificate Name', issuingOrganization: 'Issuer' };\n              else blankSnap = { title: 'New Entry', organization: '', date: '', bullets: ['Details'] };\n\n              RS.builder.pushUndoSnapshot();\n              list.push({\n                entryId: entryId, sectionKey: secKey, sourceType: sourceType, masterId: null,\n                included: true, sortOrder: maxOrder + 1, snapshot: blankSnap, overrides: {}, hasLocalEdits: true\n              });\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.openOverrideModal(entryId);\n            },\n\n            removeResumeOnlyItem: function (entryId) {\n              RS.builder.pushUndoSnapshot();\n              RS.state.builderWorkspace.draft.itemsSnapshot = (RS.state.builderWorkspace.draft.itemsSnapshot || []).filter(function (x) {\n                return x.entryId !== entryId;\n              });\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            syncEntryFromMaster: function (entryId) {\n              var ws = RS.state.builderWorkspace;\n              RS.api.authed('apiSyncDraftEntryFromMaster', ws.profile.id, entryId).then(function (res) {\n                ws.draft = res.data.draft;\n                RS.builder.renderConfigSections();\n                RS.preview.renderFromBuilder();\n                RS.ui.toast('Synced latest content from Master Library.', 'success');\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            pushEntryToMaster: function (entryId) {\n              RS.ui.confirm('Update Master Library?', 'Save these resume-specific edits back into your Master Library? Other existing resume snapshots will remain unchanged.', 'Update Master', false)\n                .then(function (ok) {\n                  if (!ok) return;\n                  var ws = RS.state.builderWorkspace;\n                  RS.builder.saveDraft(true).then(function () {\n                    return RS.api.authed('apiPushDraftEntryToMaster', ws.profile.id, entryId);\n                  }).then(function (res) {\n                    ws.draft = res.data.draft;\n                    RS.state.master = res.data.master;\n                    RS.builder.renderConfigSections();\n                    RS.ui.toast('Master Library updated explicitly.', 'success');\n                  }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n                });\n            },\n\n            openPersonalOverrideModal: function () {\n              var ws = RS.state.builderWorkspace;\n              var po = ws.draft.personalOverride || {};\n              var mp = ws.master.personalInfo || {};\n              var eff = function (k) { return po[k] !== undefined ? po[k] : (mp[k] || ''); };\n              var hid = Array.isArray(po.hiddenFields) ? po.hiddenFields : (mp.hiddenOptionalFields || []);\n\n              RS.ui.openModal(\n                'Resume Header Overrides (This Resume Only)',\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group\"><label class=\"form-label\">Full Name</label><input class=\"form-control\" id=\"po-name\" value=\"' + RS.ui.esc(eff('fullName')) + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Role Headline</label><input class=\"form-control\" id=\"po-head\" value=\"' + RS.ui.esc(po.headline !== undefined ? po.headline : (ws.draft.jobTitle || ws.profile.targetRole || mp.headline || '')) + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Email</label><input class=\"form-control\" id=\"po-email\" value=\"' + RS.ui.esc(eff('email')) + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Phone</label><input class=\"form-control\" id=\"po-phone\" value=\"' + RS.ui.esc(eff('phone')) + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Location</label><input class=\"form-control\" id=\"po-loc\" value=\"' + RS.ui.esc(eff('location')) + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Portfolio URL</label><input class=\"form-control\" id=\"po-port\" value=\"' + RS.ui.esc(eff('portfolioUrl')) + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">LinkedIn URL</label><input class=\"form-control\" id=\"po-li\" value=\"' + RS.ui.esc(eff('linkedinUrl')) + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">GitHub URL</label><input class=\"form-control\" id=\"po-gh\" value=\"' + RS.ui.esc(eff('githubUrl')) + '\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Summary Override</label><textarea class=\"form-control\" id=\"po-sum\" style=\"min-height:66px;\">' + RS.ui.esc(eff('summary')) + '</textarea></div>' +\n                '</div>' +\n                '<div class=\"mt-2\"><strong class=\"text-xs\">Visible Fields in This Resume:</strong><div style=\"display:flex; gap:12px; flex-wrap:wrap; margin-top:6px;\">' +\n                ['phone', 'location', 'portfolioUrl', 'linkedinUrl', 'githubUrl', 'summary'].map(function (k) {\n                  return '<label class=\"checkbox-row text-xs\"><input type=\"checkbox\" class=\"po-vis-cb\" value=\"' + k + '\" ' + (hid.indexOf(k) === -1 ? 'checked' : '') + ' /> ' + k + '</label>';\n                }).join('') +\n                '</div></div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" onclick=\"RS.builder.applyPersonalOverride()\">Apply Overrides</button>'\n              );\n            },\n\n            applyPersonalOverride: function () {\n              RS.builder.pushUndoSnapshot();\n              var hid = [];\n              document.querySelectorAll('.po-vis-cb').forEach(function (cb) { if (!cb.checked) hid.push(cb.value); });\n              RS.state.builderWorkspace.draft.personalOverride = {\n                fullName: document.getElementById('po-name').value.trim(),\n                headline: document.getElementById('po-head').value.trim(),\n                email: document.getElementById('po-email').value.trim(),\n                phone: document.getElementById('po-phone').value.trim(),\n                location: document.getElementById('po-loc').value.trim(),\n                portfolioUrl: document.getElementById('po-port').value.trim(),\n                linkedinUrl: document.getElementById('po-li').value.trim(),\n                githubUrl: document.getElementById('po-gh').value.trim(),\n                summary: document.getElementById('po-sum').value.trim(),\n                hiddenFields: hid\n              };\n              RS.ui.closeModal();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            openJdAnalyzerModal: function () {\n              var ws = RS.state.builderWorkspace;\n              var hasAi = RS.state.settings && RS.state.settings.aiEnabled && RS.state.settings.hasGeminiKey;\n              RS.ui.openModal(\n                'Job Description Analyzer (Master Library Matcher)',\n                '<div class=\"alert-banner alert-info text-xs\">Compares the job description strictly against your saved Master Library. Never invents skills or experience.</div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Paste Complete Job Description</label><textarea class=\"form-control\" id=\"jd-text-input\" style=\"min-height:140px;\" placeholder=\"Paste job title, required skills, responsibilities...\">' + RS.ui.esc(ws.draft.jobDescription || '') + '</textarea></div>' +\n                '<div style=\"display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;\">' +\n                (hasAi ? '<label class=\"checkbox-row text-sm\"><input type=\"checkbox\" id=\"jd-use-ai\" checked /> Use Gemini AI keyword helper</label>' : '<span class=\"text-xs muted\">Offline deterministic matcher active (zero API needed)</span>') +\n                '<button class=\"btn btn-primary\" id=\"jd-run-btn\" onclick=\"RS.builder.runJdAnalysis()\"><i data-lucide=\"sparkles\"></i><span>Analyze Match</span></button>' +\n                '</div>' +\n                '<div id=\"jd-analysis-output\"></div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Close</button>',\n                'modal-lg'\n              );\n            },\n\n            _lastJdResult: null,\n            runJdAnalysis: function () {\n              var txt = document.getElementById('jd-text-input').value.trim();\n              var useAiEl = document.getElementById('jd-use-ai');\n              var useAi = useAiEl ? useAiEl.checked : false;\n              var btn = document.getElementById('jd-run-btn');\n              if (!txt) { RS.ui.toast('Paste a job description first.', 'warning'); return; }\n              RS.state.builderWorkspace.draft.jobDescription = txt;\n\n              RS.ui.withBusyButton(btn, 'Analyzing...', function () {\n                return RS.api.authed('apiAnalyzeJobDescription', txt, useAi).then(function (res) {\n                  var r = res.data;\n                  RS.builder._lastJdResult = r;\n                  var out = document.getElementById('jd-analysis-output');\n                  out.innerHTML = '<div class=\"card\" style=\"background:var(--bg-subtle); padding:14px;\">' +\n                    '<div style=\"display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;\">' +\n                    '<div><strong>Detected Role:</strong> ' + RS.ui.esc(r.detectedJobTitle || 'Unspecified') + ' · <strong>Experience:</strong> ' + RS.ui.esc(r.experienceRequirement) + '</div>' +\n                    '<span class=\"badge badge-accent\" style=\"font-size:13px;\">' + r.matchPercentage + '% Skill Match (' + r.matchedSkills.length + '/' + r.totalKeywordsFound + ')</span>' +\n                    '</div>' +\n                    '<div class=\"mt-3\"><strong>Matched Skills in Your Library:</strong><div class=\"chip-list mt-2\">' +\n                    (r.matchedSkills.length ? r.matchedSkills.map(function (s) { return '<span class=\"badge badge-success\">' + RS.ui.esc(s.name) + '</span>'; }).join('') : '<span class=\"text-xs muted\">None matched directly</span>') +\n                    '</div></div>' +\n                    '<div class=\"mt-3\"><strong>Missing Keywords (Not in your library — not fabricated):</strong><div class=\"chip-list mt-2\">' +\n                    (r.missingKeywords.length ? r.missingKeywords.map(function (k) { return '<span class=\"badge badge-warning\">' + RS.ui.esc(k) + '</span>'; }).join('') : '<span class=\"text-xs muted\">No missing technical keywords detected</span>') +\n                    '</div></div>' +\n                    '<div class=\"mt-3\"><strong>Approve Suggested Items to Highlight in Draft:</strong>' +\n                    (r.suggestedProjects.map(function (p) { return '<label class=\"checkbox-row text-sm mt-2\" style=\"display:flex;\"><input type=\"checkbox\" class=\"jd-sug-proj\" value=\"' + p.id + '\" checked /> Project: <strong>' + RS.ui.esc(p.title) + '</strong> <span class=\"text-xs muted\">(' + RS.ui.esc(p.matchedKeywords.join(', ')) + ')</span></label>'; }).join('')) +\n                    (r.suggestedExperiences.map(function (ex) { return '<label class=\"checkbox-row text-sm mt-2\" style=\"display:flex;\"><input type=\"checkbox\" class=\"jd-sug-exp\" value=\"' + ex.id + '\" checked /> Experience: <strong>' + RS.ui.esc(ex.title) + '</strong></label>'; }).join('')) +\n                    (r.suggestedCertifications.map(function (c) { return '<label class=\"checkbox-row text-sm mt-2\" style=\"display:flex;\"><input type=\"checkbox\" class=\"jd-sug-cert\" value=\"' + c.id + '\" checked /> Certificate: <strong>' + RS.ui.esc(c.title) + '</strong></label>'; }).join('')) +\n                    '</div>' +\n                    '<div class=\"mt-3\"><button class=\"btn btn-primary btn-sm\" onclick=\"RS.builder.applyJdSelections()\">Apply Approved Selections to Resume</button></div>' +\n                    '</div>';\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            applyJdSelections: function () {\n              var r = RS.builder._lastJdResult;\n              if (!r) return;\n              RS.builder.pushUndoSnapshot();\n              var ws = RS.state.builderWorkspace;\n              if (r.detectedJobTitle && !ws.draft.jobTitle) {\n                ws.draft.jobTitle = r.detectedJobTitle;\n                document.getElementById('builder-job-title').value = r.detectedJobTitle;\n              }\n\n              var approvedProj = {};\n              document.querySelectorAll('.jd-sug-proj:checked').forEach(function (c) { approvedProj[c.value] = true; });\n              var approvedExp = {};\n              document.querySelectorAll('.jd-sug-exp:checked').forEach(function (c) { approvedExp[c.value] = true; });\n              var approvedCert = {};\n              document.querySelectorAll('.jd-sug-cert:checked').forEach(function (c) { approvedCert[c.value] = true; });\n              var matchedSkillNames = {};\n              (r.matchedSkills || []).forEach(function (s) { matchedSkillNames[s.name.toLowerCase()] = true; });\n\n              (ws.draft.itemsSnapshot || []).forEach(function (it) {\n                if (it.sourceType === 'project' && it.masterId && approvedProj[it.masterId]) it.included = true;\n                if (it.sourceType === 'experience' && it.masterId && approvedExp[it.masterId]) it.included = true;\n                if (it.sourceType === 'certification' && it.masterId && approvedCert[it.masterId]) it.included = true;\n                if (it.sourceType === 'skillCategory' && it.snapshot && Array.isArray(it.snapshot.skills)) {\n                  var hasMatch = it.snapshot.skills.some(function (s) { return matchedSkillNames[s.name.toLowerCase()]; });\n                  if (hasMatch) it.included = true;\n                }\n              });\n\n              RS.ui.closeModal();\n              RS.builder.renderConfigSections();\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n              RS.ui.toast('Approved JD suggestions applied to draft.', 'success');\n            },\n\n            generatePdf: function (exportType, btnEl) {\n              var ws = RS.state.builderWorkspace;\n              if (!ws) return;\n              var payload = {\n                profileId: ws.profile.id,\n                exportType: exportType,\n                jobTitle: ws.draft.jobTitle,\n                companyName: ws.draft.companyName,\n                jobDescription: ws.draft.jobDescription,\n                draft: ws.draft\n              };\n              RS.ui.withBusyButton(btnEl, 'Generating PDF...', function () {\n                return RS.api.authed('apiGenerateResumePdf', payload).then(function (res) {\n                  var d = res.data;\n                  RS.builder._lastGeneratedPdf = d;\n                  RS.state.history = d.history || RS.state.history;\n                  RS.files.downloadBase64(d.base64Pdf, d.fileName, 'application/pdf');\n                  RS.ui.toast('Generated ' + (exportType === 'hard' ? 'Hard Copy' : 'Soft Copy') + ' PDF (' + d.fileName + ') & saved to Google Drive.', 'success');\n                }).catch(function (err) {\n                  RS.ui.toast(err.message, 'error', 'PDF Generation Failed');\n                });\n              });\n            },\n\n            previewOrShareLatest: function (action) {\n              if (!RS.builder._lastGeneratedPdf) {\n                RS.ui.toast('Generate a Soft Copy or Hard Copy PDF first, or open an existing PDF from History.', 'info');\n                return;\n              }\n              var pdf = RS.builder._lastGeneratedPdf;\n              if (action === 'share') {\n                RS.files.shareBase64Pdf(pdf.base64Pdf, pdf.fileName);\n              } else {\n                RS.ui.openPdfModal(pdf.base64Pdf, pdf.fileName, pdf.fileName);\n              }\n            }\n          };\n        </script>\n\n        <!-- ResumePreview.html: Live A4/Letter Reference Template Renderer + Overflow/Page-Break Inspector -->\n        <script>\n          RS.preview = {\n            zoom: 0.72,\n            mode: 'soft', // 'soft' | 'hard'\n            currentPage: 1,\n            totalPages: 1,\n\n            setMode: function (mode) {\n              RS.preview.mode = mode === 'hard' ? 'hard' : 'soft';\n              RS.preview.renderFromBuilder();\n            },\n\n            adjustZoom: function (delta) {\n              RS.preview.zoom = Math.max(0.42, Math.min(1.25, Number((RS.preview.zoom + delta).toFixed(2))));\n              RS.preview.applyScale();\n            },\n\n            fitToViewport: function () {\n              var vp = document.getElementById('builder-preview-viewport');\n              var paper = document.getElementById('live-resume-paper');\n              if (!vp || !paper) return;\n              var paperW = paper.classList.contains('a4') ? 794 : 816;\n              var avail = Math.max(260, vp.clientWidth - 28);\n              RS.preview.zoom = Math.min(1.0, Math.max(0.34, Number((avail / paperW).toFixed(2))));\n              RS.preview.applyScale();\n            },\n\n            applyScale: function () {\n              var paper = document.getElementById('live-resume-paper');\n              var scaler = document.getElementById('live-resume-scaler');\n              var zLabel = document.getElementById('preview-zoom-label');\n              if (!paper || !scaler) return;\n\n              var z = RS.preview.zoom;\n              scaler.style.transform = 'scale(' + z + ')';\n              // Adjust wrapper spacer height so scroll container matches scaled dimensions cleanly\n              var w = paper.offsetWidth || 816;\n              var h = paper.offsetHeight || 1056;\n              scaler.style.width = w + 'px';\n              scaler.style.height = Math.round(h * z) + 'px';\n              if (zLabel) zLabel.textContent = Math.round(z * 100) + '%';\n            },\n\n            prevPage: function () {\n              if (RS.preview.currentPage > 1) {\n                RS.preview.currentPage--;\n                RS.preview.scrollToPage(RS.preview.currentPage);\n              }\n            },\n\n            nextPage: function () {\n              if (RS.preview.currentPage < RS.preview.totalPages) {\n                RS.preview.currentPage++;\n                RS.preview.scrollToPage(RS.preview.currentPage);\n              }\n            },\n\n            scrollToPage: function (pageNo) {\n              var vp = document.getElementById('builder-preview-viewport');\n              var paper = document.getElementById('live-resume-paper');\n              if (!vp || !paper) return;\n              var pageH = (paper.classList.contains('a4') ? 1123 : 1056) * RS.preview.zoom;\n              vp.scrollTo({ top: (pageNo - 1) * pageH, behavior: 'smooth' });\n              RS.preview.updatePageBadge();\n            },\n\n            updatePageBadge: function () {\n              var el = document.getElementById('preview-page-badge');\n              if (el) el.textContent = 'Page ' + RS.preview.currentPage + ' of ' + RS.preview.totalPages;\n            },\n\n            setTemplateStyle: function (styleVal) {\n              var ws = RS.state.builderWorkspace;\n              if (!ws || !ws.profile) return;\n              var st = styleVal === 'executive' ? 'executive' : 'classic';\n              ws.profile.templateConfig = Object.assign({}, ws.profile.templateConfig || {}, {\n                templateStyle: st,\n                skillsLayout: st === 'executive' ? 'columns' : 'inline'\n              });\n              RS.preview.renderFromBuilder();\n              RS.builder.scheduleAutoSave();\n            },\n\n            buildRenderModel: function (ws) {\n              var draft = ws.draft || {};\n              var profile = ws.profile || {};\n              var masterPi = (ws.master && ws.master.personalInfo) ? ws.master.personalInfo : {};\n              var po = draft.personalOverride || {};\n\n              var personal = {\n                fullName: (po.fullName !== undefined && po.fullName !== '') ? po.fullName : (masterPi.fullName || ''),\n                headline: (po.headline !== undefined && po.headline !== '') ? po.headline : (draft.jobTitle || profile.targetRole || masterPi.headline || ''),\n                email: (po.email !== undefined && po.email !== '') ? po.email : (masterPi.email || ''),\n                phone: (po.phone !== undefined && po.phone !== '') ? po.phone : (masterPi.phone || ''),\n                location: (po.location !== undefined && po.location !== '') ? po.location : (masterPi.location || ''),\n                portfolioUrl: po.portfolioUrl !== undefined ? po.portfolioUrl : (masterPi.portfolioUrl || ''),\n                linkedinUrl: po.linkedinUrl !== undefined ? po.linkedinUrl : (masterPi.linkedinUrl || ''),\n                githubUrl: po.githubUrl !== undefined ? po.githubUrl : (masterPi.githubUrl || ''),\n                websiteUrl: po.websiteUrl !== undefined ? po.websiteUrl : (masterPi.websiteUrl || ''),\n                otherLinks: Array.isArray(po.otherLinks) ? po.otherLinks : (masterPi.otherLinks || []),\n                summary: po.summary !== undefined ? po.summary : (masterPi.summary || ''),\n                hiddenFields: Array.isArray(po.hiddenFields) ? po.hiddenFields : (masterPi.hiddenOptionalFields || [])\n              };\n\n              var secCfg = draft.sectionConfig || {};\n              var secOrder = Array.isArray(draft.sectionOrder) ? draft.sectionOrder : [];\n              var items = Array.isArray(draft.itemsSnapshot) ? draft.itemsSnapshot : [];\n              var sections = [];\n\n              secOrder.forEach(function (secKey) {\n                var cfg = secCfg[secKey];\n                if (!cfg || cfg.enabled === false) return;\n                var secItems = items.filter(function (it) { return it.sectionKey === secKey && !!it.included; })\n                  .sort(function (a, b) { return Number(a.sortOrder || 0) - Number(b.sortOrder || 0); })\n                  .map(function (it) {\n                    return Object.assign({}, it.snapshot || {}, it.overrides || {});\n                  });\n                if (secItems.length > 0) {\n                  sections.push({ sectionKey: secKey, title: cfg.title || secKey.toUpperCase(), items: secItems });\n                }\n              });\n\n              return {\n                templateConfig: profile.templateConfig || {},\n                personal: personal,\n                sections: sections\n              };\n            },\n\n            stripProto: function (u) {\n              return String(u || '').replace(/^https?:\\/\\//i, '').replace(/\\/$/, '');\n            },\n\n            fmtDates: function (s, e, ongoing) {\n              var a = String(s || '').trim();\n              var b = ongoing ? 'Present' : String(e || '').trim();\n              if (a && b) return a + ' – ' + b;\n              return a || b || '';\n            },\n\n            renderFromBuilder: function () {\n              var ws = RS.state.builderWorkspace;\n              var paper = document.getElementById('live-resume-paper');\n              if (!ws || !paper) return;\n\n              var softBtn = document.getElementById('prev-mode-soft');\n              var hardBtn = document.getElementById('prev-mode-hard');\n              if (softBtn && hardBtn) {\n                softBtn.className = 'btn btn-xs ' + (RS.preview.mode === 'soft' ? 'btn-primary' : '');\n                hardBtn.className = 'btn btn-xs ' + (RS.preview.mode === 'hard' ? 'btn-primary' : '');\n              }\n\n              var model = RS.preview.buildRenderModel(ws);\n              var tpl = model.templateConfig || {};\n              var isExec = tpl.templateStyle === 'executive';\n              var skillsCols = tpl.skillsLayout === 'columns' || isExec;\n              var styleSel = document.getElementById('prev-style-select');\n              if (styleSel) styleSel.value = isExec ? 'executive' : 'classic';\n\n              var paperSize = (tpl.paperSize === 'a4') ? 'a4' : 'letter';\n              paper.className = 'resume-paper ' + paperSize + (isExec ? ' tpl-executive' : '');\n\n              var p = model.personal;\n              var hid = p.hiddenFields || [];\n              var isVis = function (k) { return hid.indexOf(k) === -1; };\n              var mode = RS.preview.mode;\n              var e = RS.ui.esc;\n\n              var contactHtml = '';\n              if (mode === 'soft') {\n                var parts = [];\n                if (isExec) {\n                  if (p.email) parts.push('<a href=\"mailto:' + e(p.email) + '\" style=\"color:inherit;text-decoration:none;\">' + e(p.email) + '</a>');\n                  if (p.phone && isVis('phone')) parts.push('<span>' + e(p.phone) + '</span>');\n                  if (p.location && isVis('location')) parts.push('<span>' + e(p.location) + '</span>');\n                  if (p.portfolioUrl && isVis('portfolioUrl')) parts.push('<a href=\"' + e(p.portfolioUrl) + '\" target=\"_blank\" rel=\"noopener\">Portfolio</a>');\n                  if (p.linkedinUrl && isVis('linkedinUrl')) parts.push('<a href=\"' + e(p.linkedinUrl) + '\" target=\"_blank\" rel=\"noopener\">LinkedIn</a>');\n                  if (p.githubUrl && isVis('githubUrl')) parts.push('<a href=\"' + e(p.githubUrl) + '\" target=\"_blank\" rel=\"noopener\">GitHub</a>');\n                  if (p.websiteUrl && isVis('websiteUrl')) parts.push('<a href=\"' + e(p.websiteUrl) + '\" target=\"_blank\" rel=\"noopener\">Website</a>');\n                  (p.otherLinks || []).forEach(function (l) {\n                    if (l && l.label && l.url) parts.push('<a href=\"' + e(l.url) + '\" target=\"_blank\" rel=\"noopener\">' + e(l.label) + '</a>');\n                  });\n                  contactHtml = '<div class=\"rp-contact\">' + (parts.length ? '• ' + parts.join(' &nbsp;•&nbsp; ') : '') + '</div>';\n                } else {\n                  if (p.phone && isVis('phone')) parts.push('<span>' + e(p.phone) + '</span>');\n                  if (p.location && isVis('location')) parts.push('<span>' + e(p.location) + '</span>');\n                  if (p.portfolioUrl && isVis('portfolioUrl')) parts.push('<a href=\"' + e(p.portfolioUrl) + '\" target=\"_blank\" rel=\"noopener\">portfolio</a>');\n                  if (p.email) parts.push('<a href=\"mailto:' + e(p.email) + '\">Email</a>');\n                  if (p.linkedinUrl && isVis('linkedinUrl')) parts.push('<a href=\"' + e(p.linkedinUrl) + '\" target=\"_blank\" rel=\"noopener\">Linkedin</a>');\n                  if (p.githubUrl && isVis('githubUrl')) parts.push('<a href=\"' + e(p.githubUrl) + '\" target=\"_blank\" rel=\"noopener\">GitHub</a>');\n                  if (p.websiteUrl && isVis('websiteUrl')) parts.push('<a href=\"' + e(p.websiteUrl) + '\" target=\"_blank\" rel=\"noopener\">Website</a>');\n                  (p.otherLinks || []).forEach(function (l) {\n                    if (l && l.label && l.url) parts.push('<a href=\"' + e(l.url) + '\" target=\"_blank\" rel=\"noopener\">' + e(l.label) + '</a>');\n                  });\n                  contactHtml = '<div class=\"rp-contact\">' + parts.join(' &nbsp;|&nbsp; ') + '</div>';\n                }\n              } else {\n                var row1 = [];\n                if (p.phone && isVis('phone')) row1.push('<strong>Phone:</strong> ' + e(p.phone));\n                if (p.email) row1.push('<strong>Email:</strong> ' + e(p.email));\n                if (p.location && isVis('location')) row1.push(e(p.location));\n\n                var row2 = [];\n                if (p.portfolioUrl && isVis('portfolioUrl')) row2.push('<strong>Portfolio:</strong> ' + e(p.portfolioUrl));\n                if (p.linkedinUrl && isVis('linkedinUrl')) row2.push('<strong>LinkedIn:</strong> ' + e(RS.preview.stripProto(p.linkedinUrl)));\n                if (p.githubUrl && isVis('githubUrl')) row2.push('<strong>GitHub:</strong> ' + e(RS.preview.stripProto(p.githubUrl)));\n                if (p.websiteUrl && isVis('websiteUrl')) row2.push('<strong>Website:</strong> ' + e(RS.preview.stripProto(p.websiteUrl)));\n                (p.otherLinks || []).forEach(function (l) {\n                  if (l && l.label && l.url) row2.push('<strong>' + e(l.label) + ':</strong> ' + e(RS.preview.stripProto(l.url)));\n                });\n                contactHtml = '<div class=\"rp-contact\">' +\n                  (row1.length ? '<div>' + row1.join(' &nbsp;|&nbsp; ') + '</div>' : '') +\n                  (row2.length ? '<div style=\"font-size:11px; margin-top:2px; word-break:break-word;\">' + row2.join(' &nbsp;|&nbsp; ') + '</div>' : '') +\n                  '</div>';\n              }\n\n              var summaryHtml = (p.summary && isVis('summary'))\n                ? '<div class=\"rp-section\"><div class=\"rp-section-title\">PROFESSIONAL SUMMARY</div><div style=\"font-size:12.6px; color:' + (isExec ? '#1a1a2e' : '#1a1a1a') + '; line-height:1.42;\">' + e(p.summary) + '</div></div>'\n                : '';\n\n              var sectionsHtml = model.sections.map(function (sec) {\n                var body = '';\n                if (sec.sectionKey === 'skills') {\n                  body = sec.items.map(function (cat) {\n                    var active = (cat.skills || []).filter(function (s) { return s.included !== false; }).map(function (s) { return s.name; });\n                    if (active.length === 0) return '';\n                    if (skillsCols) {\n                      return '<div class=\"rp-skill-row cols\"><strong>' + e(cat.categoryName) + ':</strong><span class=\"rp-skill-val\">' + e(active.join(', ')) + '</span></div>';\n                    }\n                    return '<div class=\"rp-skill-row\"><strong>' + e(cat.categoryName) + ':</strong> ' + e(active.join(', ')) + '</div>';\n                  }).join('');\n                } else if (sec.sectionKey === 'experience') {\n                  body = sec.items.map(function (ex) {\n                    var dt = RS.preview.fmtDates(ex.startDate, ex.endDate, ex.isCurrent);\n                    var bullets = [].concat(ex.responsibilities || []).concat(ex.achievements || []);\n                    return '<div class=\"rp-entry\">' +\n                      '<div class=\"rp-entry-top\"><span class=\"rp-entry-title\">' + e(ex.jobTitle) + '</span>' + (dt ? '<span class=\"rp-entry-date\">' + e(dt) + '</span>' : '') + '</div>' +\n                      '<div class=\"rp-entry-sub\">' + e([ex.companyName, ex.location].filter(Boolean).join(' · ')) + '</div>' +\n                      (bullets.length ? '<ul class=\"rp-bullets\">' + bullets.map(function (b) { return '<li>' + e(b) + '</li>'; }).join('') + '</ul>' : '') +\n                      '</div>';\n                  }).join('');\n                } else if (sec.sectionKey === 'projects') {\n                  body = sec.items.map(function (pr) {\n                    var dt = (model.templateConfig.showProjectDates) ? RS.preview.fmtDates(pr.startDate, pr.endDate, pr.isOngoing) : '';\n                    var tech = (pr.technologies && pr.technologies.length) ? 'Tech: ' + e(pr.technologies.join(', ')) : '';\n                    var linkBits = [];\n                    if (mode === 'soft') {\n                      if (pr.githubUrl) linkBits.push('<a class=\"rp-link\" href=\"' + e(pr.githubUrl) + '\" target=\"_blank\" rel=\"noopener\">GitHub</a>');\n                      if (pr.liveDemoUrl) linkBits.push('<a class=\"rp-link\" href=\"' + e(pr.liveDemoUrl) + '\" target=\"_blank\" rel=\"noopener\">Live Demo</a>');\n                    } else {\n                      if (pr.githubUrl) linkBits.push('<span style=\"font-style:normal;\"><strong>GitHub:</strong> <span class=\"rp-hard-url\">' + e(RS.preview.stripProto(pr.githubUrl)) + '</span></span>');\n                      if (pr.liveDemoUrl) linkBits.push('<span style=\"font-style:normal;\"><strong>Live:</strong> <span class=\"rp-hard-url\">' + e(RS.preview.stripProto(pr.liveDemoUrl)) + '</span></span>');\n                    }\n                    var subLine = [tech].concat(linkBits).filter(Boolean).join(' &nbsp;|&nbsp; ');\n                    var bullets = (pr.bullets && pr.bullets.length) ? pr.bullets : (pr.description ? [pr.description] : []);\n                    return '<div class=\"rp-entry\">' +\n                      '<div class=\"rp-entry-top\"><span class=\"rp-entry-title\">' + e(pr.title) + '</span>' + (dt ? '<span class=\"rp-entry-date\">' + e(dt) + '</span>' : '') + '</div>' +\n                      (subLine ? '<div class=\"rp-entry-sub\">' + subLine + '</div>' : '') +\n                      (bullets.length ? '<ul class=\"rp-bullets\">' + bullets.map(function (b) { return '<li>' + e(b) + '</li>'; }).join('') + '</ul>' : '') +\n                      '</div>';\n                  }).join('');\n                } else if (sec.sectionKey === 'education') {\n                  body = sec.items.map(function (ed) {\n                    var dt = RS.preview.fmtDates(ed.startYear, ed.passingYear, false);\n                    var deg = ed.degree + (ed.specialization ? ' (' + ed.specialization + ')' : '');\n                    var instLine = [ed.institution, ed.universityOrBoard].filter(Boolean).join(', ');\n                    var scoreLine = ed.scoreValue ? ((ed.scoreType ? ed.scoreType + ': ' : '') + ed.scoreValue) : '';\n                    var subLine2 = [scoreLine, ed.additionalDetails].filter(Boolean).join(' | ');\n                    if (!isExec) {\n                      var combinedSub = [instLine, scoreLine, ed.additionalDetails].filter(Boolean).join(' · ');\n                      return '<div class=\"rp-entry\">' +\n                        '<div class=\"rp-entry-top\"><span class=\"rp-entry-title\">' + e(deg) + '</span>' + (dt ? '<span class=\"rp-entry-date\">' + e(dt) + '</span>' : '') + '</div>' +\n                        (combinedSub ? '<div class=\"rp-entry-sub\">' + e(combinedSub) + '</div>' : '') +\n                        '</div>';\n                    }\n                    return '<div class=\"rp-entry\">' +\n                      '<div class=\"rp-entry-top\"><span class=\"rp-entry-title\">' + e(deg) + '</span>' + (dt ? '<span class=\"rp-entry-date\">' + e(dt) + '</span>' : '') + '</div>' +\n                      (instLine ? '<div class=\"rp-entry-sub\">' + e(instLine) + '</div>' : '') +\n                      (subLine2 ? '<div class=\"rp-entry-sub\" style=\"font-style:normal;font-size:12px;\">' + e(subLine2) + '</div>' : '') +\n                      '</div>';\n                  }).join('');\n                } else if (sec.sectionKey === 'achievements') {\n                  body = sec.items.map(function (ac) {\n                    var head = ac.title + (ac.organization ? ' | ' + ac.organization : '');\n                    var bullets = (ac.bullets && ac.bullets.length) ? ac.bullets : (ac.description ? [ac.description] : []);\n                    return '<div class=\"rp-entry\">' +\n                      '<div class=\"rp-entry-top\"><span class=\"rp-entry-title\">' + e(head) + '</span>' + (ac.date ? '<span class=\"rp-entry-date\">' + e(ac.date) + '</span>' : '') + '</div>' +\n                      (bullets.length ? '<ul class=\"rp-bullets\">' + bullets.map(function (b) { return '<li>' + e(b) + '</li>'; }).join('') + '</ul>' : '') +\n                      '</div>';\n                  }).join('');\n                } else if (sec.sectionKey === 'certifications') {\n                  body = '<ul class=\"rp-bullets\">' + sec.items.map(function (c) {\n                    var hasIssuer = c.issuingOrganization && String(c.name || '').toLowerCase().indexOf(String(c.issuingOrganization).toLowerCase()) === -1;\n                    var label = e(c.name) + (hasIssuer ? ' – ' + e(c.issuingOrganization) : '');\n                    var vHtml = '';\n                    if (c.verificationUrl) {\n                      vHtml = mode === 'soft'\n                        ? ' (<a class=\"rp-link\" href=\"' + e(c.verificationUrl) + '\" target=\"_blank\" rel=\"noopener\">Verify</a>)'\n                        : ' — Verify: <span class=\"rp-hard-url\">' + e(RS.preview.stripProto(c.verificationUrl)) + '</span>';\n                    }\n                    return '<li>' + label + vHtml + '</li>';\n                  }).join('') + '</ul>';\n                } else {\n                  body = sec.items.map(function (it) {\n                    return '<div class=\"rp-entry\">' +\n                      '<div class=\"rp-entry-top\"><span class=\"rp-entry-title\">' + e(it.title) + '</span>' + (it.dateRange ? '<span class=\"rp-entry-date\">' + e(it.dateRange) + '</span>' : '') + '</div>' +\n                      (it.subtitle ? '<div class=\"rp-entry-sub\">' + e(it.subtitle) + '</div>' : '') +\n                      (it.bullets && it.bullets.length ? '<ul class=\"rp-bullets\">' + it.bullets.map(function (b) { return '<li>' + e(b) + '</li>'; }).join('') + '</ul>' : (it.description ? '<div style=\"font-size:13px;\">' + e(it.description) + '</div>' : '')) +\n                      '</div>';\n                  }).join('');\n                }\n                return '<div class=\"rp-section\"><div class=\"rp-section-title\">' + e(sec.title) + '</div>' + body + '</div>';\n              }).join('');\n\n              paper.innerHTML = '<div class=\"rp-header\">' +\n                '<div class=\"rp-name\">' + e((p.fullName || 'YOUR FULL NAME').toUpperCase()) + '</div>' +\n                (p.headline ? '<div class=\"rp-headline\">' + e(p.headline) + '</div>' : '') +\n                contactHtml +\n                '</div>' + summaryHtml + sectionsHtml;\n\n              // Overflow, page count, and page-break detection\n              setTimeout(function () {\n                var pageHeight = paperSize === 'a4' ? 1123 : 1056;\n                var actualH = paper.scrollHeight;\n                var pages = Math.max(1, Math.ceil(actualH / pageHeight));\n                RS.preview.totalPages = pages;\n                if (RS.preview.currentPage > pages) RS.preview.currentPage = pages;\n                RS.preview.updatePageBadge();\n\n                // Add subtle visual page break guides if > 1 page\n                var existingGuides = paper.querySelectorAll('.rp-page-break-guide');\n                existingGuides.forEach(function (g) { g.remove(); });\n                for (var pg = 1; pg < pages; pg++) {\n                  var guide = document.createElement('div');\n                  guide.className = 'rp-page-break-guide';\n                  guide.style.cssText = 'position:absolute; left:0; right:0; top:' + (pg * pageHeight) + 'px; border-top:2px dashed #ef4444; pointer-events:none; opacity:0.65;';\n                  paper.appendChild(guide);\n                }\n\n                var diagEl = document.getElementById('preview-diagnostics');\n                if (diagEl) {\n                  if (actualH > pageHeight && actualH < pageHeight + 140) {\n                    diagEl.innerHTML = '<span class=\"badge badge-warning\">Overflow Alert: Content spills slightly onto Page 2 (' + Math.round(actualH - pageHeight) + 'px over). Consider trimming 1-2 bullets if aiming for 1 page.</span>';\n                  } else if (pages > 1) {\n                    diagEl.innerHTML = '<span class=\"badge badge-accent\">' + pages + '-page resume layout · Automatic page-break protection active in PDF</span>';\n                  } else {\n                    diagEl.innerHTML = '<span class=\"badge badge-success\">Fits cleanly on 1 page · Zero clipping detected</span>';\n                  }\n                }\n\n                if (window.innerWidth <= 768) RS.preview.fitToViewport();\n                else RS.preview.applyScale();\n              }, 20);\n            }\n          };\n        </script>\n\n        <!-- ResumeHistory.html: Version History, Version Diff, PDF Preview/Share, and Job Application Tracker -->\n        <section id=\"view-history\" class=\"app-view\">\n          <div class=\"tab-bar\">\n            <button class=\"tab-btn active\" id=\"tab-hist-versions\" onclick=\"RS.history.switchTab('versions')\">Resume\n              History &amp; Versions</button>\n            <button class=\"tab-btn\" id=\"tab-hist-tracker\" onclick=\"RS.history.switchTab('tracker')\">Job Application\n              Tracker</button>\n          </div>\n\n          <!-- Tab 1: Resume History -->\n          <div id=\"hist-panel-versions\">\n            <div class=\"section-toolbar\">\n              <div class=\"toolbar-filters\">\n                <input type=\"search\" class=\"form-control\" style=\"max-width:240px;\" id=\"hist-search\"\n                  placeholder=\"Search resume, role, company...\" oninput=\"RS.history.renderHistory()\" />\n                <select class=\"form-control\" style=\"max-width:170px;\" id=\"hist-type-filter\"\n                  onchange=\"RS.history.renderHistory()\">\n                  <option value=\"\">All Formats</option>\n                  <option value=\"soft\">Soft Copy</option>\n                  <option value=\"hard\">Hard Copy</option>\n                </select>\n              </div>\n              <button class=\"btn\" onclick=\"RS.history.openCompareModal()\"><i data-lucide=\"git-compare\"></i><span>Compare\n                  Versions</span></button>\n            </div>\n            <div id=\"hist-versions-list\" style=\"display:flex; flex-direction:column; gap:12px;\"></div>\n          </div>\n\n          <!-- Tab 2: Job Application Tracker -->\n          <div id=\"hist-panel-tracker\" class=\"hidden\">\n            <div class=\"section-toolbar\">\n              <div class=\"toolbar-filters\">\n                <input type=\"search\" class=\"form-control\" style=\"max-width:240px;\" id=\"app-search\"\n                  placeholder=\"Search company or job title...\" oninput=\"RS.history.renderTracker()\" />\n                <select class=\"form-control\" style=\"max-width:190px;\" id=\"app-status-filter\"\n                  onchange=\"RS.history.renderTracker()\">\n                  <option value=\"\">All Statuses</option>\n                  <option>Interested</option>\n                  <option>Applied</option>\n                  <option>Interview Scheduled</option>\n                  <option>On Hold</option>\n                  <option>Selected</option>\n                  <option>Rejected</option>\n                </select>\n              </div>\n              <button class=\"btn btn-primary\" onclick=\"RS.history.openApplicationModal()\"><i\n                  data-lucide=\"plus\"></i><span>Log Application</span></button>\n            </div>\n            <div id=\"tracker-list\"></div>\n          </div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.history = {\n            title: 'Resume History & Job Tracker',\n            subtitle: 'Immutable PDF snapshots, version comparison, sharing & job applications',\n            render: function () {\n              RS.history.renderHistory();\n              RS.history.renderTracker();\n            }\n          };\n\n          RS.history = {\n            switchTab: function (tab) {\n              document.getElementById('tab-hist-versions').classList.toggle('active', tab === 'versions');\n              document.getElementById('tab-hist-tracker').classList.toggle('active', tab === 'tracker');\n              document.getElementById('hist-panel-versions').classList.toggle('hidden', tab !== 'versions');\n              document.getElementById('hist-panel-tracker').classList.toggle('hidden', tab !== 'tracker');\n            },\n\n            renderHistory: function () {\n              var list = (RS.state.history || []).slice();\n              var q = (document.getElementById('hist-search').value || '').trim().toLowerCase();\n              var mode = document.getElementById('hist-type-filter').value;\n\n              var filtered = list.filter(function (v) {\n                if (mode && v.exportType !== mode) return false;\n                if (q && (v.resumeName + ' ' + v.profileName + ' ' + v.jobTitle + ' ' + v.companyName).toLowerCase().indexOf(q) === -1) return false;\n                return true;\n              });\n\n              var el = document.getElementById('hist-versions-list');\n              if (filtered.length === 0) {\n                el.innerHTML = '<div class=\"empty-state\"><h3>No Generated Resumes Yet</h3><p>Generate a Soft Copy or Hard Copy PDF in the Resume Builder to preserve immutable historical snapshots.</p><button class=\"btn btn-primary\" onclick=\"RS.router.go(\\'builder\\')\">Open Resume Builder</button></div>';\n                RS.ui.refreshIcons();\n                return;\n              }\n\n              el.innerHTML = filtered.map(function (v) {\n                var modeBadge = v.exportType === 'hard'\n                  ? '<span class=\"badge badge-warning\">Hard Copy (Full URLs)</span>'\n                  : '<span class=\"badge badge-accent\">Soft Copy (Clickable)</span>';\n                return '<div class=\"card\">' +\n                  '<div class=\"card-header\" style=\"margin-bottom:8px;\">' +\n                  '<div>' +\n                  '<div style=\"display:flex; align-items:center; gap:8px; flex-wrap:wrap;\">' +\n                  '<h3 class=\"card-title\">' + RS.ui.esc(v.resumeName) + '</h3>' +\n                  '<span class=\"badge\">v' + v.versionNumber + '</span>' + modeBadge +\n                  '</div>' +\n                  '<div class=\"text-xs muted mt-2\">Profile: ' + RS.ui.esc(v.profileName) + (v.jobTitle ? ' · Role: ' + RS.ui.esc(v.jobTitle) : '') + (v.companyName ? ' · Company: ' + RS.ui.esc(v.companyName) : '') + ' · ' + RS.ui.formatDateTime(v.generatedDate) + '</div>' +\n                  '</div>' +\n                  '<div style=\"display:flex; gap:6px; flex-wrap:wrap;\">' +\n                  '<button class=\"btn btn-xs\" onclick=\"RS.history.previewPdf(\\'' + RS.ui.escJsAttr(v.pdfFileId) + '\\', \\'' + RS.ui.escJsAttr(v.pdfFileName) + '\\')\"><i data-lucide=\"eye\"></i><span>Preview</span></button>' +\n                  '<button class=\"btn btn-xs btn-primary\" onclick=\"RS.history.downloadPdf(\\'' + RS.ui.escJsAttr(v.pdfFileId) + '\\', \\'' + RS.ui.escJsAttr(v.pdfFileName) + '\\')\"><i data-lucide=\"download\"></i><span>Download</span></button>' +\n                  '<button class=\"btn btn-xs\" onclick=\"RS.history.sharePdf(\\'' + RS.ui.escJsAttr(v.pdfFileId) + '\\', \\'' + RS.ui.escJsAttr(v.pdfFileName) + '\\')\"><i data-lucide=\"share-2\"></i><span>Share</span></button>' +\n                  '<button class=\"btn btn-xs\" onclick=\"RS.history.restoreDraft(\\'' + RS.ui.escJsAttr(v.id) + '\\')\"><i data-lucide=\"rotate-ccw\"></i><span>Restore Draft</span></button>' +\n                  '<button class=\"btn btn-xs\" onclick=\"RS.history.regenerate(\\'' + RS.ui.escJsAttr(v.id) + '\\', \\'' + (v.exportType === 'hard' ? 'soft' : 'hard') + '\\')\">Regen ' + (v.exportType === 'hard' ? 'Soft' : 'Hard') + '</button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.history.rename(\\'' + RS.ui.escJsAttr(v.id) + '\\', \\'' + RS.ui.escJsAttr(v.resumeName) + '\\')\" title=\"Rename\"><i data-lucide=\"pencil\"></i></button>' +\n                  '<button class=\"icon-btn\" onclick=\"RS.history.remove(\\'' + RS.ui.escJsAttr(v.id) + '\\', \\'' + RS.ui.escJsAttr(v.resumeName) + '\\')\" title=\"Delete\"><i data-lucide=\"trash-2\"></i></button>' +\n                  '</div>' +\n                  '</div>' +\n                  '<div class=\"text-xs muted\">Snapshot preserved: ' + (v.selectedProjects || []).length + ' project(s), ' + (v.selectedExperience || []).length + ' experience(s), ' + (v.selectedEducation || []).length + ' education, ' + (v.selectedSkills || []).length + ' skill group(s). File: ' + RS.ui.esc(v.pdfFileName) + '</div>' +\n                  '</div>';\n              }).join('');\n              RS.ui.refreshIcons();\n            },\n\n            previewPdf: function (fileId, fileName) {\n              RS.api.authed('apiGetDriveFileBase64', fileId).then(function (res) {\n                RS.ui.openPdfModal(res.data.base64Data, res.data.fileName || fileName, fileName);\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            downloadPdf: function (fileId, fileName) {\n              RS.api.authed('apiGetDriveFileBase64', fileId).then(function (res) {\n                RS.files.downloadBase64(res.data.base64Data, res.data.fileName || fileName, 'application/pdf');\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            sharePdf: function (fileId, fileName) {\n              RS.api.authed('apiGetDriveFileBase64', fileId).then(function (res) {\n                RS.files.shareBase64Pdf(res.data.base64Data, res.data.fileName || fileName);\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            regenerate: function (versionId, mode) {\n              RS.api.authed('apiRegenerateHistoricalPdf', versionId, mode).then(function (res) {\n                RS.state.history = res.data.history;\n                RS.history.renderHistory();\n                RS.files.downloadBase64(res.data.base64Pdf, res.data.fileName, 'application/pdf');\n                RS.ui.toast('Regenerated ' + mode + ' PDF from historical snapshot.', 'success');\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            restoreDraft: function (versionId) {\n              RS.ui.confirm('Restore Version to Draft?', 'Replace the active draft for that profile with this saved version snapshot?', 'Restore Draft', false).then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiRestoreVersionToDraft', versionId).then(function (res) {\n                  RS.state.activeProfileId = res.data.draft.profileId;\n                  RS.ui.toast('Historical version restored to draft. Opening Builder...', 'success');\n                  RS.router.go('builder', { profileId: res.data.draft.profileId });\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            rename: function (versionId, curName) {\n              RS.ui.openModal(\n                'Rename Resume Version',\n                '<div class=\"form-group\"><label class=\"form-label\">New Name</label><input class=\"form-control\" id=\"hist-ren-inp\" value=\"' + RS.ui.esc(curName) + '\" /></div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" onclick=\"RS.history.saveRename(\\'' + versionId + '\\')\">Save</button>',\n                'modal-sm'\n              );\n            },\n\n            saveRename: function (versionId) {\n              var name = document.getElementById('hist-ren-inp').value.trim();\n              if (!name) return;\n              RS.api.authed('apiRenameResumeHistory', versionId, name).then(function (res) {\n                RS.state.history = res.data.history;\n                RS.ui.closeModal();\n                RS.history.renderHistory();\n                RS.ui.toast('Renamed successfully.', 'success');\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            remove: function (versionId, name) {\n              RS.ui.confirm('Delete Resume Version?', 'Delete <strong>' + RS.ui.esc(name) + '</strong> and also move its stored PDF in Google Drive to Trash?', 'Delete Entry & PDF', true).then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiDeleteResumeHistory', versionId, true).then(function (res) {\n                  RS.state.history = res.data.history;\n                  RS.history.renderHistory();\n                  RS.ui.toast('History entry and PDF deleted.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            openCompareModal: function () {\n              var list = RS.state.history || [];\n              if (list.length < 2) {\n                RS.ui.toast('Generate at least 2 resume versions to compare.', 'info');\n                return;\n              }\n              var opts = list.map(function (v) {\n                return '<option value=\"' + v.id + '\">' + RS.ui.esc(v.resumeName + ' (v' + v.versionNumber + ' · ' + v.exportType + ')') + '</option>';\n              }).join('');\n              RS.ui.openModal(\n                'Compare Resume Versions',\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group\"><label class=\"form-label\">Version A</label><select class=\"form-control\" id=\"cmp-a\" onchange=\"RS.history.renderDiff()\">' + opts + '</select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Version B</label><select class=\"form-control\" id=\"cmp-b\" onchange=\"RS.history.renderDiff()\">' + opts + '</select></div>' +\n                '</div><div id=\"cmp-diff-body\" class=\"mt-3\"></div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Close</button>',\n                'modal-lg'\n              );\n              document.getElementById('cmp-b').selectedIndex = 1;\n              RS.history.renderDiff();\n            },\n\n            renderDiff: function () {\n              var idA = document.getElementById('cmp-a').value;\n              var idB = document.getElementById('cmp-b').value;\n              var a = RS.state.history.filter(function (v) { return v.id === idA; })[0];\n              var b = RS.state.history.filter(function (v) { return v.id === idB; })[0];\n              if (!a || !b) return;\n              var col = function (v) {\n                return '<div class=\"card\" style=\"background:var(--bg-subtle); padding:14px;\">' +\n                  '<div><strong>' + RS.ui.esc(v.resumeName) + '</strong> <span class=\"badge\">v' + v.versionNumber + '</span></div>' +\n                  '<div class=\"text-xs muted mt-2\">Role: ' + RS.ui.esc(v.jobTitle) + ' · Company: ' + RS.ui.esc(v.companyName || '—') + '</div>' +\n                  '<div class=\"mt-3 text-xs\"><strong>Projects (' + v.selectedProjects.length + '):</strong> ' + RS.ui.esc(v.selectedProjects.map(function (p) { return p.title; }).join(', ') || 'None') + '</div>' +\n                  '<div class=\"mt-2 text-xs\"><strong>Skills:</strong> ' + RS.ui.esc(v.selectedSkills.map(function (s) { return s.category + ' (' + s.skills.join(', ') + ')'; }).join(' | ') || 'None') + '</div>' +\n                  '<div class=\"mt-2 text-xs\"><strong>Experience:</strong> ' + RS.ui.esc(v.selectedExperience.map(function (e) { return e.jobTitle + ' @ ' + e.companyName; }).join(', ') || 'None') + '</div>' +\n                  '<div class=\"mt-2 text-xs\"><strong>Education:</strong> ' + RS.ui.esc(v.selectedEducation.map(function (ed) { return ed.degree; }).join(', ') || 'None') + '</div>' +\n                  '</div>';\n              };\n              document.getElementById('cmp-diff-body').innerHTML = '<div class=\"grid-2\">' + col(a) + col(b) + '</div>';\n            },\n\n            renderTracker: function () {\n              var list = (RS.state.applications || []).slice();\n              var q = (document.getElementById('app-search').value || '').trim().toLowerCase();\n              var st = document.getElementById('app-status-filter').value;\n              var filtered = list.filter(function (a) {\n                if (st && a.applicationStatus !== st) return false;\n                if (q && (a.companyName + ' ' + a.jobTitle + ' ' + a.notes).toLowerCase().indexOf(q) === -1) return false;\n                return true;\n              });\n\n              var el = document.getElementById('tracker-list');\n              if (filtered.length === 0) {\n                el.innerHTML = '<div class=\"empty-state\"><h3>No Job Applications Logged</h3><p>Track companies, job links, application dates, resume versions used, and interview status.</p><button class=\"btn btn-primary\" onclick=\"RS.history.openApplicationModal()\">Log Application</button></div>';\n                RS.ui.refreshIcons();\n                return;\n              }\n\n              var statuses = ['Interested', 'Applied', 'Interview Scheduled', 'On Hold', 'Selected', 'Rejected'];\n              el.innerHTML = '<div class=\"table-wrap\"><table class=\"rs-table\"><thead><tr><th>Company &amp; Role</th><th>Date</th><th>Resume Used</th><th>Status</th><th>Actions</th></tr></thead><tbody>' +\n                filtered.map(function (a) {\n                  var opts = statuses.map(function (s) { return '<option' + (a.applicationStatus === s ? ' selected' : '') + '>' + s + '</option>'; }).join('');\n                  return '<tr>' +\n                    '<td><div class=\"font-semibold\">' + RS.ui.esc(a.companyName) + '</div><div class=\"text-xs muted\">' + RS.ui.esc(a.jobTitle) + (a.jobUrl ? ' · <a href=\"' + RS.ui.esc(a.jobUrl) + '\" target=\"_blank\" rel=\"noopener\">Job Link</a>' : '') + '</div></td>' +\n                    '<td class=\"text-xs\">' + RS.ui.esc(a.applicationDate) + '</td>' +\n                    '<td class=\"text-xs\">' + RS.ui.esc(a.resumeVersionLabel || '—') + '</td>' +\n                    '<td><select class=\"form-control\" style=\"padding:4px 8px; font-size:12px; max-width:165px;\" onchange=\"RS.history.quickStatusChange(\\'' + a.id + '\\', this.value)\">' + opts + '</select></td>' +\n                    '<td><div style=\"display:flex; gap:4px;\"><button class=\"icon-btn\" onclick=\"RS.history.openApplicationModal(\\'' + a.id + '\\')\"><i data-lucide=\"pencil\"></i></button><button class=\"icon-btn\" onclick=\"RS.history.deleteApplication(\\'' + a.id + '\\')\"><i data-lucide=\"trash-2\"></i></button></div></td>' +\n                    '</tr>';\n                }).join('') +\n                '</tbody></table></div>';\n              RS.ui.refreshIcons();\n            },\n\n            openApplicationModal: function (appId) {\n              var a = appId ? (RS.state.applications || []).filter(function (x) { return x.id === appId; })[0] : null;\n              var statuses = ['Interested', 'Applied', 'Interview Scheduled', 'On Hold', 'Selected', 'Rejected'];\n              var resOpts = '<option value=\"\">None linked</option>' + (RS.state.history || []).map(function (v) {\n                return '<option value=\"' + v.id + '\"' + (a && a.resumeVersionId === v.id ? ' selected' : '') + '>' + RS.ui.esc(v.resumeName + ' (v' + v.versionNumber + ')') + '</option>';\n              }).join('');\n              RS.ui.openModal(\n                a ? 'Edit Job Application' : 'Log Job Application',\n                '<div class=\"form-grid\">' +\n                '<div class=\"form-group\"><label class=\"form-label\">Company Name <span class=\"req\">*</span></label><input class=\"form-control\" id=\"ap-comp\" value=\"' + RS.ui.esc(a ? a.companyName : '') + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Job Title <span class=\"req\">*</span></label><input class=\"form-control\" id=\"ap-title\" value=\"' + RS.ui.esc(a ? a.jobTitle : '') + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Application Date</label><input type=\"date\" class=\"form-control\" id=\"ap-date\" value=\"' + RS.ui.esc(a ? a.applicationDate : new Date().toISOString().substring(0, 10)) + '\" /></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Status</label><select class=\"form-control\" id=\"ap-status\">' + statuses.map(function (s) { return '<option' + (a && a.applicationStatus === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Resume Version Used</label><select class=\"form-control\" id=\"ap-ver\">' + resOpts + '</select></div>' +\n                '<div class=\"form-group\"><label class=\"form-label\">Job Posting URL</label><input class=\"form-control\" id=\"ap-url\" value=\"' + RS.ui.esc(a ? a.jobUrl : '') + '\" /></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Job Description (Optional)</label><textarea class=\"form-control\" id=\"ap-jd\" style=\"min-height:70px;\">' + RS.ui.esc(a ? a.jobDescription : '') + '</textarea></div>' +\n                '<div class=\"form-group full\"><label class=\"form-label\">Notes</label><textarea class=\"form-control\" id=\"ap-notes\" style=\"min-height:60px;\">' + RS.ui.esc(a ? a.notes : '') + '</textarea></div>' +\n                '</div>',\n                '<button class=\"btn\" onclick=\"RS.ui.closeModal()\">Cancel</button><button class=\"btn btn-primary\" id=\"ap-save-btn\" onclick=\"RS.history.saveApplication(\\'' + (appId || '') + '\\')\">Save Application</button>'\n              );\n            },\n\n            saveApplication: function (appId) {\n              var btn = document.getElementById('ap-save-btn');\n              var payload = {\n                id: appId || undefined,\n                companyName: document.getElementById('ap-comp').value.trim(),\n                jobTitle: document.getElementById('ap-title').value.trim(),\n                applicationDate: document.getElementById('ap-date').value,\n                applicationStatus: document.getElementById('ap-status').value,\n                resumeVersionId: document.getElementById('ap-ver').value,\n                jobUrl: document.getElementById('ap-url').value.trim(),\n                jobDescription: document.getElementById('ap-jd').value.trim(),\n                notes: document.getElementById('ap-notes').value.trim()\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveJobApplication', payload).then(function (res) {\n                  RS.state.applications = res.data.applications;\n                  RS.ui.closeModal();\n                  RS.history.renderTracker();\n                  RS.ui.toast('Application saved.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            quickStatusChange: function (appId, status) {\n              var a = (RS.state.applications || []).filter(function (x) { return x.id === appId; })[0];\n              if (!a) return;\n              var payload = Object.assign({}, a, { applicationStatus: status });\n              RS.api.authed('apiSaveJobApplication', payload).then(function (res) {\n                RS.state.applications = res.data.applications;\n                RS.ui.toast('Status updated to ' + status, 'success');\n              }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n            },\n\n            deleteApplication: function (appId) {\n              RS.ui.confirm('Delete Application?', 'Remove this job application entry?', 'Delete', true).then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiDeleteJobApplication', appId).then(function (res) {\n                  RS.state.applications = res.data.applications;\n                  RS.history.renderTracker();\n                  RS.ui.toast('Application deleted.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            }\n          };\n        </script>\n\n        <!-- Settings.html: Security, Template Settings, Database Health, and Backup & Restore -->\n        <section id=\"view-settings\" class=\"app-view\">\n          <div class=\"grid-2\" style=\"align-items:start;\">\n            <!-- Application & PDF Settings -->\n            <div class=\"card\">\n              <div class=\"card-header\">\n                <div>\n                  <h2 class=\"card-title\">Application &amp; PDF Settings</h2>\n                  <p class=\"card-subtitle\">PDF template defaults, security timeout, and optional AI key</p>\n                </div>\n              </div>\n              <div class=\"form-grid\">\n                <div class=\"form-group\">\n                  <label class=\"form-label\">Default Paper Size</label>\n                  <select class=\"form-control\" id=\"set-paper\">\n                    <option value=\"letter\">US Letter (8.5 × 11 in — AKS_IT.pdf)</option>\n                    <option value=\"a4\">A4 (210 × 297 mm)</option>\n                  </select>\n                </div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">PDF Engine</label>\n                  <select class=\"form-control\" id=\"set-engine\">\n                    <option value=\"vector\">Vector PDF Engine (Exact Layout &amp; Links)</option>\n                    <option value=\"gdocs\">Google Docs Engine (Full Unicode)</option>\n                  </select>\n                </div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">Session Timeout (Minutes)</label>\n                  <input type=\"number\" class=\"form-control\" id=\"set-timeout\" min=\"15\" max=\"1440\" />\n                </div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">Backup Reminder Interval (Days)</label>\n                  <input type=\"number\" class=\"form-control\" id=\"set-bkp-days\" min=\"1\" max=\"365\" />\n                </div>\n                <div class=\"form-group full\">\n                  <label class=\"checkbox-row\"><input type=\"checkbox\" id=\"set-tel-link\" /> Make phone number a clickable\n                    <code>tel:</code> link in Soft Copy PDF</label>\n                </div>\n                <div class=\"form-group full\">\n                  <label class=\"checkbox-row\"><input type=\"checkbox\" id=\"set-proj-dates\" /> Show project start/end dates\n                    beside project titles in PDF</label>\n                </div>\n                <div class=\"form-group full\">\n                  <label class=\"checkbox-row\"><input type=\"checkbox\" id=\"set-ai-enabled\" /> Enable optional Gemini AI\n                    helper in Job Description Analyzer</label>\n                </div>\n                <div class=\"form-group full\">\n                  <label class=\"form-label\">Gemini API Key (Stored securely in Script Properties)</label>\n                  <input type=\"password\" class=\"form-control\" id=\"set-gemini-key\"\n                    placeholder=\"Leave blank to keep existing key\" autocomplete=\"off\" />\n                  <span class=\"form-hint\" id=\"set-gemini-status\"></span>\n                </div>\n              </div>\n              <div style=\"display:flex; gap:8px; justify-content:flex-end; margin-top:8px;\">\n                <button class=\"btn btn-primary\" id=\"set-save-btn\" onclick=\"RS.settings.saveSettings(this)\"><i\n                    data-lucide=\"save\"></i><span>Save Settings</span></button>\n              </div>\n            </div>\n\n            <!-- Account Security -->\n            <div class=\"card\">\n              <div class=\"card-header\">\n                <div>\n                  <h2 class=\"card-title\">Security &amp; Credentials</h2>\n                  <p class=\"card-subtitle\">Single-user owner access &amp; recovery key</p>\n                </div>\n              </div>\n              <div class=\"form-group\">\n                <label class=\"form-label\">Current Password</label>\n                <input type=\"password\" class=\"form-control\" id=\"sec-cur-pw\" autocomplete=\"current-password\" />\n              </div>\n              <div class=\"form-group\">\n                <label class=\"form-label\">New Password (min 8 chars)</label>\n                <input type=\"password\" class=\"form-control\" id=\"sec-new-pw\" minlength=\"8\" autocomplete=\"new-password\" />\n              </div>\n              <button class=\"btn btn-primary btn-sm\" id=\"sec-pw-btn\" onclick=\"RS.settings.changePassword(this)\">Update\n                Password</button>\n\n              <hr style=\"border:none; border-top:1px solid var(--border); margin:18px 0;\" />\n\n              <div class=\"form-group\">\n                <label class=\"form-label\">Rotate Recovery Key</label>\n                <input type=\"text\" class=\"form-control\" id=\"sec-new-rec\"\n                  placeholder=\"New secret recovery phrase (min 6 chars)\" />\n              </div>\n              <button class=\"btn btn-sm\" id=\"sec-rec-btn\" onclick=\"RS.settings.rotateRecoveryKey(this)\">Update Recovery\n                Key</button>\n            </div>\n          </div>\n\n          <!-- Backup & Restore -->\n          <div class=\"card mt-4\">\n            <div class=\"card-header\">\n              <div>\n                <h2 class=\"card-title\">Backup &amp; Restore</h2>\n                <p class=\"card-subtitle\" id=\"backup-last-date-label\">Export complete JSON backup or safely restore\n                  records</p>\n              </div>\n              <div style=\"display:flex; gap:8px; flex-wrap:wrap;\">\n                <button class=\"btn btn-sm\" id=\"bkp-dl-btn\" onclick=\"RS.settings.exportBackup(false, this)\"><i\n                    data-lucide=\"download\"></i><span>Download JSON Backup</span></button>\n                <button class=\"btn btn-sm btn-primary\" id=\"bkp-cloud-btn\"\n                  onclick=\"RS.settings.exportBackup(true, this)\"><i data-lucide=\"cloud-upload\"></i><span>Save Cloud\n                    Backup to Drive &amp; Download</span></button>\n              </div>\n            </div>\n\n            <div class=\"grid-2\" style=\"align-items:start;\">\n              <div>\n                <div class=\"form-group\">\n                  <label class=\"form-label\">Import &amp; Validate Backup JSON File</label>\n                  <input type=\"file\" class=\"form-control\" accept=\".json,application/json\"\n                    onchange=\"RS.settings.handleBackupFile(this)\" />\n                </div>\n                <div id=\"backup-import-preview\"></div>\n              </div>\n\n              <div>\n                <div class=\"font-semibold text-sm mb-2\">Recent Backup Logs</div>\n                <div id=\"backup-logs-list\"></div>\n              </div>\n            </div>\n          </div>\n\n          <!-- Database Diagnostics -->\n          <div class=\"card mt-4\">\n            <div class=\"card-header\">\n              <div>\n                <h2 class=\"card-title\">Google Sheets &amp; Drive Diagnostics</h2>\n                <p class=\"card-subtitle\">Verify all 20 required database sheets without modifying existing records</p>\n              </div>\n              <button class=\"btn btn-sm\" id=\"db-verify-btn\" onclick=\"RS.settings.verifyDb(this)\"><i\n                  data-lucide=\"database\"></i><span>Verify 20 Sheets &amp; Drive</span></button>\n            </div>\n            <div id=\"db-health-output\"></div>\n          </div>\n        </section>\n\n        <script>\n          window.RS_VIEWS = window.RS_VIEWS || {};\n          window.RS_VIEWS.settings = {\n            title: 'Settings & Backup',\n            subtitle: 'Application configuration, owner security, JSON backup & database diagnostics',\n            render: function () { RS.settings.populate(); }\n          };\n\n          RS.settings = {\n            _pendingBackupJson: '',\n\n            populate: function () {\n              var s = RS.state.settings || {};\n              document.getElementById('set-paper').value = s.defaultPaperSize || 'letter';\n              document.getElementById('set-engine').value = s.defaultPdfEngine || 'vector';\n              document.getElementById('set-timeout').value = s.sessionTimeoutMinutes || 120;\n              document.getElementById('set-bkp-days').value = s.backupReminderDays || 14;\n              document.getElementById('set-tel-link').checked = s.includePhoneTelLink !== false;\n              document.getElementById('set-proj-dates').checked = !!s.showProjectDates;\n              document.getElementById('set-ai-enabled').checked = !!s.aiEnabled;\n              document.getElementById('set-gemini-status').textContent = s.hasGeminiKey ? 'A server-side Gemini API key is currently stored in Script Properties.' : 'No Gemini API key configured (offline JD matcher active).';\n\n              var bInfo = RS.state.backupInfo || {};\n              document.getElementById('backup-last-date-label').textContent = bInfo.lastBackupAt\n                ? 'Last backup exported: ' + RS.ui.formatDateTime(bInfo.lastBackupAt)\n                : 'No backup exported yet — download your first backup.';\n\n              var logs = bInfo.logs || [];\n              var logsEl = document.getElementById('backup-logs-list');\n              if (logs.length === 0) {\n                logsEl.innerHTML = '<div class=\"text-xs muted\">No backup history yet.</div>';\n              } else {\n                logsEl.innerHTML = logs.slice(0, 6).map(function (l) {\n                  return '<div style=\"display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid var(--border);\" class=\"text-xs\">' +\n                    '<span><strong>' + RS.ui.esc(l.backupType) + '</strong> · ' + RS.ui.esc(l.fileName) + '</span>' +\n                    '<span class=\"muted\">' + RS.ui.formatDateTime(l.createdAt) + '</span>' +\n                    '</div>';\n                }).join('');\n              }\n              RS.ui.refreshIcons();\n            },\n\n            saveSettings: function (btn) {\n              var payload = {\n                defaultPaperSize: document.getElementById('set-paper').value,\n                defaultPdfEngine: document.getElementById('set-engine').value,\n                sessionTimeoutMinutes: Number(document.getElementById('set-timeout').value || 120),\n                backupReminderDays: Number(document.getElementById('set-bkp-days').value || 14),\n                includePhoneTelLink: document.getElementById('set-tel-link').checked,\n                showProjectDates: document.getElementById('set-proj-dates').checked,\n                aiEnabled: document.getElementById('set-ai-enabled').checked,\n                geminiApiKey: document.getElementById('set-gemini-key').value.trim()\n              };\n              RS.ui.withBusyButton(btn, 'Saving...', function () {\n                return RS.api.authed('apiSaveSettings', payload).then(function (res) {\n                  RS.state.settings = res.data.settings;\n                  document.getElementById('set-gemini-key').value = '';\n                  RS.settings.populate();\n                  RS.ui.toast('Settings saved.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            changePassword: function (btn) {\n              var cur = document.getElementById('sec-cur-pw').value;\n              var nw = document.getElementById('sec-new-pw').value;\n              RS.ui.withBusyButton(btn, 'Updating...', function () {\n                return RS.api.authed('apiChangePassword', cur, nw).then(function () {\n                  document.getElementById('sec-cur-pw').value = '';\n                  document.getElementById('sec-new-pw').value = '';\n                  RS.ui.toast('Password updated cleanly.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            rotateRecoveryKey: function (btn) {\n              var cur = document.getElementById('sec-cur-pw').value;\n              var rec = document.getElementById('sec-new-rec').value.trim();\n              if (!cur) { RS.ui.toast('Enter your Current Password above first.', 'warning'); return; }\n              RS.ui.withBusyButton(btn, 'Updating...', function () {\n                return RS.api.authed('apiUpdateRecoveryKey', cur, rec).then(function () {\n                  document.getElementById('sec-new-rec').value = '';\n                  RS.ui.toast('Recovery key rotated.', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            exportBackup: function (saveToDrive, btn) {\n              RS.ui.withBusyButton(btn, 'Exporting...', function () {\n                return RS.api.authed('apiExportBackup', !!saveToDrive, '').then(function (res) {\n                  var d = res.data;\n                  RS.state.backupInfo = d.backupInfo;\n                  RS.files.downloadTextFile(d.jsonString, d.fileName, 'application/json');\n                  RS.settings.populate();\n                  RS.ui.toast('Backup exported (' + d.fileName + ').', 'success');\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            handleBackupFile: function (input) {\n              if (!input.files || !input.files[0]) return;\n              var reader = new FileReader();\n              reader.onload = function () {\n                var jsonStr = String(reader.result || '');\n                RS.settings._pendingBackupJson = jsonStr;\n                RS.api.authed('apiPreviewBackupImport', jsonStr).then(function (res) {\n                  var p = res.data;\n                  document.getElementById('backup-import-preview').innerHTML =\n                    '<div class=\"card\" style=\"background:var(--bg-subtle); padding:14px;\">' +\n                    '<div class=\"font-semibold text-sm\">Validated Backup (' + RS.ui.esc(RS.ui.formatDateTime(p.exportedAt)) + ')</div>' +\n                    '<div class=\"text-xs muted mt-2\">Incoming records: ' + p.totalIncoming + ' · Duplicate IDs detected: ' + p.totalDuplicates + '</div>' +\n                    '<div style=\"display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;\">' +\n                    '<button class=\"btn btn-sm btn-primary\" onclick=\"RS.settings.confirmRestore(\\'merge\\')\">Restore New Only (Merge Safe)</button>' +\n                    '<button class=\"btn btn-sm btn-danger\" onclick=\"RS.settings.confirmRestore(\\'replace\\')\">Full Replace Restore</button>' +\n                    '</div>' +\n                    '</div>';\n                }).catch(function (err) {\n                  RS.ui.toast(err.message, 'error', 'Invalid Backup File');\n                });\n              };\n              reader.readAsText(input.files[0]);\n            },\n\n            confirmRestore: function (mode) {\n              var msg = mode === 'replace'\n                ? 'Full Replace will overwrite your current Master Library, Profiles, Drafts, and History with the backup file. Proceed?'\n                : 'Merge Restore will safely insert new records while skipping existing duplicate IDs. Proceed?';\n              RS.ui.confirm('Confirm Backup Restoration', msg, 'Confirm Restore', mode === 'replace').then(function (ok) {\n                if (!ok) return;\n                RS.api.authed('apiRestoreBackup', RS.settings._pendingBackupJson, mode, true).then(function (res) {\n                  RS.ui.toast('Backup restored (' + res.data.stats.inserted + ' record(s) imported). Reloading workspace...', 'success');\n                  document.getElementById('backup-import-preview').innerHTML = '';\n                  RS.state.activeProfileId = '';\n                  RS.state.builderWorkspace = null;\n                  RS.loadWorkspace();\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            },\n\n            verifyDb: function (btn) {\n              RS.ui.withBusyButton(btn, 'Checking...', function () {\n                return RS.api.authed('apiVerifyDatabaseHealth').then(function (res) {\n                  var d = res.data;\n                  document.getElementById('db-health-output').innerHTML =\n                    '<div class=\"alert-banner alert-info\">All <strong>' + d.totalSheets + '</strong> required Google Sheets tabs &amp; Drive folders verified cleanly.</div>' +\n                    '<div class=\"chip-list\">' + d.sheets.map(function (s) {\n                      return '<span class=\"badge\">' + RS.ui.esc(s.name) + ': ' + s.rowCount + '</span>';\n                    }).join('') + '</div>';\n                }).catch(function (err) { RS.ui.toast(err.message, 'error'); });\n              });\n            }\n          };\n        </script>\n\n      </main>\n\n      <!-- Mobile Bottom Navigation -->\n      <nav class=\"mobile-bottom-nav\" aria-label=\"Mobile Quick Navigation\">\n        <button class=\"mb-nav-item\" data-view=\"dashboard\" onclick=\"RS.router.go('dashboard')\">\n          <i data-lucide=\"layout-dashboard\"></i><span>Home</span>\n        </button>\n        <button class=\"mb-nav-item\" data-view=\"projects\" onclick=\"RS.router.go('projects')\">\n          <i data-lucide=\"folder-git-2\"></i><span>Projects</span>\n        </button>\n        <button class=\"mb-nav-item\" data-view=\"builder\" onclick=\"RS.router.go('builder')\">\n          <i data-lucide=\"file-pen-line\"></i><span>Builder</span>\n        </button>\n        <button class=\"mb-nav-item\" data-view=\"history\" onclick=\"RS.router.go('history')\">\n          <i data-lucide=\"history\"></i><span>History</span>\n        </button>\n        <button class=\"mb-nav-item\" onclick=\"RS.ui.openMobileNav()\">\n          <i data-lucide=\"grid\"></i><span>More</span>\n        </button>\n      </nav>\n    </div>\n  </div>\n\n  <!-- Reusable Modals, Confirmation Dialog, PDF Viewer Modal, and Toast Container -->\n  <div id=\"toast-stack\" class=\"toast-stack\" aria-live=\"polite\"></div>\n\n  <!-- Generic Dynamic Modal -->\n  <div id=\"rs-modal-backdrop\" class=\"modal-backdrop hidden\" role=\"dialog\" aria-modal=\"true\">\n    <div id=\"rs-modal-dialog\" class=\"modal-dialog\">\n      <div class=\"modal-header\">\n        <h2 id=\"rs-modal-title\" class=\"modal-title\">Modal</h2>\n        <button class=\"icon-btn\" onclick=\"RS.ui.closeModal()\" aria-label=\"Close modal\">\n          <i data-lucide=\"x\"></i>\n        </button>\n      </div>\n      <div id=\"rs-modal-body\" class=\"modal-body\"></div>\n      <div id=\"rs-modal-footer\" class=\"modal-footer hidden\"></div>\n    </div>\n  </div>\n\n  <!-- Confirmation Dialog -->\n  <div id=\"rs-confirm-backdrop\" class=\"modal-backdrop hidden\" role=\"alertdialog\" aria-modal=\"true\">\n    <div class=\"modal-dialog modal-sm\">\n      <div class=\"modal-header\">\n        <h2 id=\"rs-confirm-title\" class=\"modal-title\">Confirm Action</h2>\n        <button class=\"icon-btn\" onclick=\"RS.ui.resolveConfirm(false)\" aria-label=\"Cancel\">\n          <i data-lucide=\"x\"></i>\n        </button>\n      </div>\n      <div id=\"rs-confirm-body\" class=\"modal-body\"></div>\n      <div class=\"modal-footer\">\n        <button class=\"btn\" onclick=\"RS.ui.resolveConfirm(false)\">Cancel</button>\n        <button id=\"rs-confirm-ok-btn\" class=\"btn btn-danger\" onclick=\"RS.ui.resolveConfirm(true)\">Confirm</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- PDF.js Preview Modal -->\n  <div id=\"rs-pdf-modal\" class=\"modal-backdrop hidden\" role=\"dialog\" aria-modal=\"true\">\n    <div class=\"modal-dialog modal-lg\">\n      <div class=\"modal-header\">\n        <div>\n          <h2 id=\"rs-pdf-modal-title\" class=\"modal-title\">PDF Preview</h2>\n          <span id=\"rs-pdf-modal-meta\" class=\"text-xs muted\"></span>\n        </div>\n        <div style=\"display:flex; gap:8px; align-items:center;\">\n          <button class=\"btn btn-sm\" id=\"rs-pdf-modal-download-btn\"><i\n              data-lucide=\"download\"></i><span>Download</span></button>\n          <button class=\"btn btn-sm\" id=\"rs-pdf-modal-print-btn\"><i\n              data-lucide=\"printer\"></i><span>Print</span></button>\n          <button class=\"btn btn-sm btn-primary\" id=\"rs-pdf-modal-share-btn\"><i\n              data-lucide=\"share-2\"></i><span>Share</span></button>\n          <button class=\"icon-btn\" onclick=\"RS.ui.closePdfModal()\" aria-label=\"Close PDF preview\">\n            <i data-lucide=\"x\"></i>\n          </button>\n        </div>\n      </div>\n      <div id=\"rs-pdf-modal-body\" class=\"modal-body\" style=\"background: var(--bg-subtle); text-align:center;\">\n        <div id=\"rs-pdf-canvas-list\" style=\"display:flex; flex-direction:column; align-items:center; gap:14px;\"></div>\n      </div>\n    </div>\n  </div>\n\n</body>\n\n</html>";
