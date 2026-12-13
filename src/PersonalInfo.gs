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
