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
