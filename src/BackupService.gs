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
