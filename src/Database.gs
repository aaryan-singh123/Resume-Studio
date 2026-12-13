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
    insertRowRaw_(SHEETS.RESUME_PROFILES, {
      id: generateId_('prof'),
      name: 'Web Developer & Data Analyst',
      targetRole: 'Web Developer  |  Data Analyst',
      description: 'Combined IT profile matching AKS_IT.pdf reference resume.',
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
 * Seeds the single owner user record and all career records from AKS_IT.pdf
 * non-destructively (ONLY when each target sheet has 0 rows).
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
      email: 'aaksingh909@gmail.com',
      fullName: 'Aaryankumar Singh',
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

  if (getAllRows_(SHEETS.PERSONAL_INFO, true).length === 0) {
    insertRowRaw_(SHEETS.PERSONAL_INFO, {
      id: generateId_('pi'),
      fullName: 'Aaryankumar Singh',
      headline: 'Web Developer  |  Data Analyst',
      email: 'aaksingh909@gmail.com',
      phone: '+91 7208103454',
      location: '',
      portfolioUrl: 'https://portfolio-aks.netlify.app/',
      linkedinUrl: 'https://www.linkedin.com/in/aaryankumar-singh-4641112b8',
      githubUrl: 'https://github.com/aaryan-singh123',
      websiteUrl: '',
      otherLinksJson: '[]',
      summary: '',
      hiddenOptionalFieldsJson: '["location","summary"]',
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
  }

  if (getAllRows_(SHEETS.SKILL_CATEGORIES, true).length === 0 && getAllRows_(SHEETS.SKILLS, true).length === 0) {
    var skillGroups = [
      { name: 'Languages', items: ['JavaScript', 'Python'] },
      { name: 'Web Technologies', items: ['HTML5', 'CSS3', 'Tailwind CSS'] },
      { name: 'Data & Analytics', items: ['Advanced Excel', 'Power BI', 'SQL'] },
      { name: 'Databases', items: ['PostgreSQL', 'MongoDB'] },
      { name: 'Tools & Platforms', items: ['Git', 'GitHub', 'Figma', 'Canva'] }
    ];
    skillGroups.forEach(function (grp, cIdx) {
      var catId = generateId_('scat');
      insertRowRaw_(SHEETS.SKILL_CATEGORIES, {
        id: catId,
        name: grp.name,
        description: '',
        sortOrder: cIdx + 1,
        isFrequent: true,
        createdAt: now,
        updatedAt: now,
        status: 'active'
      });
      grp.items.forEach(function (skName, sIdx) {
        insertRowRaw_(SHEETS.SKILLS, {
          id: generateId_('skl'),
          categoryId: catId,
          name: skName,
          proficiency: '',
          isFrequent: true,
          usageCount: 0,
          lastUsedAt: '',
          sortOrder: sIdx + 1,
          createdAt: now,
          updatedAt: now,
          status: 'active'
        });
      });
    });
  }

  if (getAllRows_(SHEETS.EXPERIENCES, true).length === 0) {
    insertRowRaw_(SHEETS.EXPERIENCES, {
      id: generateId_('exp'),
      companyName: 'Arctic IT and Digital India Pvt. Ltd. (Anrova Brand)',
      jobTitle: 'Web Development Intern',
      employmentType: 'Internship',
      location: '',
      startDate: 'Jan 2026',
      endDate: 'Feb 2026',
      isCurrent: false,
      responsibilitiesJson: safeJsonStringify_([
        'Developed frontend interfaces for a Radiology Management System using HTML, CSS, and JavaScript.',
        'Designed responsive, user-friendly web pages tailored to healthcare workflows.',
        'Collaborated with a cross-functional team to deliver project features within deadlines.'
      ]),
      achievementsJson: '[]',
      technologiesJson: safeJsonStringify_(['HTML', 'CSS', 'JavaScript']),
      companyWebsite: '',
      sortOrder: 1,
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
  }

  if (getAllRows_(SHEETS.PROJECTS, true).length === 0) {
    insertRowRaw_(SHEETS.PROJECTS, {
      id: generateId_('prj'),
      title: 'CampusHub — College Venue Booking & Management System',
      description: '',
      bulletsJson: safeJsonStringify_([
        'Designed and developed a full-stack venue booking system for college operations, replacing the traditional paper-based booking process with a centralized digital platform.',
        'Automated venue reservation workflows, enabling efficient booking management, availability tracking, and reduced administrative paperwork.'
      ]),
      technologiesJson: safeJsonStringify_(['HTML', 'CSS', 'JavaScript', 'Node.js', 'MySQL']),
      githubUrl: 'https://github.com/aaryan-singh123/campushub-venue-booking-system',
      liveDemoUrl: '',
      startDate: '',
      endDate: '',
      isOngoing: false,
      category: 'Web Development',
      role: 'Full-Stack Developer',
      teamSize: '',
      projectStatus: 'Completed',
      keyAchievementsJson: '[]',
      imageFileId: '',
      imageFileName: '',
      isFeatured: true,
      usageCount: 0,
      lastUsedAt: '',
      sortOrder: 1,
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
    insertRowRaw_(SHEETS.PROJECTS, {
      id: generateId_('prj'),
      title: 'E-commerce Sales Dashboard',
      description: '',
      bulletsJson: safeJsonStringify_([
        'Analyzed 50K+ sales records to identify trends and business insights.',
        'Built interactive revenue dashboards using Power BI.',
        'Reduced manual reporting effort by 60% through automation.'
      ]),
      technologiesJson: safeJsonStringify_(['Python', 'SQL', 'Power BI', 'Excel']),
      githubUrl: '',
      liveDemoUrl: '',
      startDate: '',
      endDate: '',
      isOngoing: false,
      category: 'Data Analytics',
      role: 'Data Analyst',
      teamSize: '',
      projectStatus: 'Completed',
      keyAchievementsJson: '[]',
      imageFileId: '',
      imageFileName: '',
      isFeatured: true,
      usageCount: 0,
      lastUsedAt: '',
      sortOrder: 2,
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
  }

  if (getAllRows_(SHEETS.EDUCATION, true).length === 0) {
    insertRowRaw_(SHEETS.EDUCATION, {
      id: generateId_('edu'),
      degree: 'B.Sc. Information Technology',
      institution: "Keraleeya Samajam's Model College",
      universityOrBoard: 'Mumbai University',
      specialization: '',
      startYear: '2024',
      passingYear: '2027',
      scoreType: 'Current SGPA',
      scoreValue: '8.27 / 10',
      additionalDetails: '',
      isVisibleByDefault: true,
      sortOrder: 1,
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
    insertRowRaw_(SHEETS.EDUCATION, {
      id: generateId_('edu'),
      degree: 'Higher Secondary Certificate (HSC)',
      institution: 'Model College of Science and Commerce',
      universityOrBoard: 'Maharashtra State Board',
      specialization: '',
      startYear: '',
      passingYear: '2024',
      scoreType: '',
      scoreValue: '',
      additionalDetails: '',
      isVisibleByDefault: true,
      sortOrder: 2,
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
    insertRowRaw_(SHEETS.EDUCATION, {
      id: generateId_('edu'),
      degree: 'Secondary School Certificate (SSC)',
      institution: 'Model English High School',
      universityOrBoard: 'Maharashtra State Board',
      specialization: '',
      startYear: '',
      passingYear: '2022',
      scoreType: '',
      scoreValue: '',
      additionalDetails: '',
      isVisibleByDefault: true,
      sortOrder: 3,
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
  }

  if (getAllRows_(SHEETS.ACHIEVEMENTS, true).length === 0) {
    insertRowRaw_(SHEETS.ACHIEVEMENTS, {
      id: generateId_('ach'),
      category: 'Leadership',
      title: "Bits 'N' Bytes Committee",
      organization: 'IT & CS Dept',
      date: 'June 2024 – Present',
      url: '',
      description: '',
      bulletsJson: safeJsonStringify_([
        'Led technical events, workshops, and competitions end-to-end; served as technical anchor/MC for departmental programs.',
        'Managed creative design assets, magazine editing, and faculty-student coordination.'
      ]),
      sortOrder: 1,
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
  }

  if (getAllRows_(SHEETS.CERTIFICATIONS, true).length === 0) {
    insertRowRaw_(SHEETS.CERTIFICATIONS, {
      id: generateId_('cert'),
      name: 'Microsoft Data Analyst 101',
      issuingOrganization: 'Simplilearn SkillUp',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
      verificationUrl: '',
      driveFileId: '',
      fileName: '',
      fileMimeType: '',
      description: '',
      sortOrder: 1,
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
    insertRowRaw_(SHEETS.CERTIFICATIONS, {
      id: generateId_('cert'),
      name: 'Advanced Excel Certification',
      issuingOrganization: '',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
      verificationUrl: '',
      driveFileId: '',
      fileName: '',
      fileMimeType: '',
      description: '',
      sortOrder: 2,
      createdAt: now,
      updatedAt: now,
      status: 'active'
    });
    insertRowRaw_(SHEETS.CERTIFICATIONS, {
      id: generateId_('cert'),
      name: 'CCC – Course on Computer Concepts (NIELIT)',
      issuingOrganization: '',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
      verificationUrl: '',
      driveFileId: '',
      fileName: '',
      fileMimeType: '',
      description: '',
      sortOrder: 3,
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
    var headers = SHEET_SCHEMAS[sheetName];
    var lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, Math.max(sheet.getLastColumn(), headers.length)).clearContent();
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
