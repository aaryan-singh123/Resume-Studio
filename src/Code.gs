/**
 * Code.gs
 * Google Apps Script Web App Entrypoint, HTML Include Engine,
 * Dashboard/Global Search Aggregators, and Authenticated RPC Endpoints.
 */

function doGet(e) {
  var template = HtmlService.createTemplateFromFile('Index');
  template.appName = APP_CONSTANTS.APP_NAME;
  template.tagline = APP_CONSTANTS.TAGLINE;
  return template.evaluate()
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
    return apiSuccess_('Skill category saved', { category: saved, library: getSkillsLibrary_() });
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
    res.library = getSkillsLibrary_();
    return apiSuccess_('Skill saved', res);
  });
}

function apiAddMultipleSkills(token, categoryId, namesInput, proficiency, isFrequent) {
  return runSafely_(function () {
    var ctx = requireAuth_(token);
    var res = addMultipleSkills_(categoryId, namesInput, proficiency, isFrequent, ctx.user.username);
    res.library = getSkillsLibrary_();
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
    return apiSuccess_('Project saved', { project: saved, projects: getAllProjects_() });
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
    return apiSuccess_('Education record saved', { item: saved, education: getAllEducation_() });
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
    return apiSuccess_('Experience saved', { item: saved, experiences: getAllExperiences_() });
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
    return apiSuccess_('Certification saved', { item: saved, certifications: getAllCertifications_() });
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
    return apiSuccess_('Record saved', { item: saved, achievements: getAllAchievements_() });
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
