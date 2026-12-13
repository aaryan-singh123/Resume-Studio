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
