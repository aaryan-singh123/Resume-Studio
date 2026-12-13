/**
 * DriveService.gs
 * Dedicated Google Drive storage management for generated PDFs, certificates,
 * project images, and JSON backups. Keeps folder IDs strictly server-side.
 */

function getOrCreateFolderByName_(parentFolder, folderName) {
  var folders = parentFolder ? parentFolder.getFoldersByName(folderName) : DriveApp.getRootFolder().getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  }
  return parentFolder ? parentFolder.createFolder(folderName) : DriveApp.getRootFolder().createFolder(folderName);
}

function getFolderByPropOrCreate_(propKey, parentFolder, folderName) {
  var existingId = getScriptProp_(propKey, '');
  if (existingId) {
    try {
      var f = DriveApp.getFolderById(existingId);
      if (!f.isTrashed()) return f;
    } catch (ignore) {}
  }
  var folder = getOrCreateFolderByName_(parentFolder, folderName);
  setScriptProp_(propKey, folder.getId());
  return folder;
}

function ensureDriveFolderStructure_() {
  var root = getFolderByPropOrCreate_(
    PROP_KEYS.DRIVE_ROOT_FOLDER_ID,
    null,
    APP_CONSTANTS.ROOT_DRIVE_FOLDER_NAME
  );
  var resumes = getFolderByPropOrCreate_(
    PROP_KEYS.DRIVE_RESUMES_FOLDER_ID,
    root,
    APP_CONSTANTS.DRIVE_SUBFOLDERS.GENERATED_RESUMES
  );
  var certs = getFolderByPropOrCreate_(
    PROP_KEYS.DRIVE_CERTS_FOLDER_ID,
    root,
    APP_CONSTANTS.DRIVE_SUBFOLDERS.CERTIFICATES
  );
  var images = getFolderByPropOrCreate_(
    PROP_KEYS.DRIVE_IMAGES_FOLDER_ID,
    root,
    APP_CONSTANTS.DRIVE_SUBFOLDERS.PROJECT_IMAGES
  );
  var backups = getFolderByPropOrCreate_(
    PROP_KEYS.DRIVE_BACKUPS_FOLDER_ID,
    root,
    APP_CONSTANTS.DRIVE_SUBFOLDERS.BACKUPS
  );

  return {
    root: root,
    resumes: resumes,
    certificates: certs,
    projectImages: images,
    backups: backups
  };
}

function getSubfolderForKey_(folderKey, optionalProfileSubfolder) {
  var tree = ensureDriveFolderStructure_();
  var base = tree.resumes;
  if (folderKey === 'certificates') base = tree.certificates;
  else if (folderKey === 'projectImages') base = tree.projectImages;
  else if (folderKey === 'backups') base = tree.backups;

  if (optionalProfileSubfolder) {
    var cleanSub = sanitizeStr_(optionalProfileSubfolder, 80).replace(/[\\/:*?"<>|]/g, '_');
    if (cleanSub) {
      return getOrCreateFolderByName_(base, cleanSub);
    }
  }
  return base;
}

function saveBase64FileToDrive_(folderKey, fileName, mimeType, base64Data, optionalSubfolder) {
  var allowedMimes = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'application/json',
    'text/plain'
  ];
  var cleanMime = sanitizeStr_(mimeType, 100).toLowerCase();
  if (allowedMimes.indexOf(cleanMime) === -1) {
    throw createValidationError_('Unsupported file type: ' + cleanMime);
  }

  var stripped = String(base64Data || '').replace(/^data:[^;]+;base64,/, '');
  var decoded = Utilities.base64Decode(stripped);
  if (decoded.length > APP_CONSTANTS.MAX_UPLOAD_BYTES) {
    throw createValidationError_('File size exceeds 10 MB limit.');
  }

  var cleanName = sanitizeStr_(fileName, 160).replace(/[\\/:*?"<>|]/g, '_') || 'file';
  var blob = Utilities.newBlob(decoded, cleanMime, cleanName);
  var targetFolder = getSubfolderForKey_(folderKey, optionalSubfolder);
  var file = targetFolder.createFile(blob);

  return {
    fileId: file.getId(),
    fileName: file.getName(),
    mimeType: cleanMime,
    sizeBytes: decoded.length
  };
}

function saveBlobToDrive_(folderKey, blob, optionalSubfolder) {
  var targetFolder = getSubfolderForKey_(folderKey, optionalSubfolder);
  var file = targetFolder.createFile(blob);
  return {
    fileId: file.getId(),
    fileName: file.getName(),
    mimeType: file.getMimeType(),
    sizeBytes: file.getSize()
  };
}

function getDriveFileBase64_(fileId) {
  assertRequired_(fileId, 'File ID');
  var file = DriveApp.getFileById(fileId);
  if (file.isTrashed()) {
    throw new Error('Requested file has been moved to trash.');
  }
  var blob = file.getBlob();
  return {
    fileId: file.getId(),
    fileName: file.getName(),
    mimeType: blob.getContentType(),
    sizeBytes: file.getSize(),
    base64Data: Utilities.base64Encode(blob.getBytes())
  };
}

function trashDriveFile_(fileId) {
  if (!fileId) return false;
  try {
    var file = DriveApp.getFileById(fileId);
    file.setTrashed(true);
    return true;
  } catch (err) {
    return false;
  }
}
