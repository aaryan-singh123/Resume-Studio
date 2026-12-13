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
