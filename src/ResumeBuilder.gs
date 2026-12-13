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
      }
    }
  });

  var appendIfNew = function (sourceType, sectionKey, list) {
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
          included: false, // New master records are never forced onto existing tailored drafts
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
  appendIfNew('education', 'education', master.education);
  appendIfNew('achievement', 'achievements', master.achievements);
  appendIfNew('certification', 'certifications', master.certifications);
  master.customSections.forEach(function (cs) {
    var csItems = master.customSectionItems.filter(function (ci) {
      return String(ci.sectionId) === String(cs.id);
    });
    appendIfNew('customSectionItem', 'custom_' + cs.id, csItems);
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
    headline: po.headline !== undefined && po.headline !== '' ? po.headline : (masterPersonal.headline || profile.targetRole || ''),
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
