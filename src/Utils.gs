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
