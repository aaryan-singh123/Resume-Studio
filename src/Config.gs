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
