/**
 * dev/gas_simulator.js
 * Local Google Apps Script V8 runtime simulator for testing src/*.gs and src/*.html
 * without altering production Apps Script source files.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

function createGasEnvironment() {
  const scriptProps = {};
  const spreadsheets = {};
  const driveFiles = {};
  const driveFolders = {};
  let activeSpreadsheet = null;
  let idSeq = 1;
  const nextSysId = (p) => `${p}_${Date.now()}_${idSeq++}`;

  class MockRange {
    constructor(sheet, r1, c1, numRows, numCols) {
      this.sheet = sheet;
      this.r1 = r1;
      this.c1 = c1;
      this.numRows = numRows;
      this.numCols = numCols;
    }
    getValues() {
      const out = [];
      for (let r = 0; r < this.numRows; r++) {
        const rowArr = this.sheet._rows[this.r1 - 1 + r] || [];
        const sliced = [];
        for (let c = 0; c < this.numCols; c++) {
          sliced.push(rowArr[this.c1 - 1 + c] !== undefined ? rowArr[this.c1 - 1 + c] : '');
        }
        out.push(sliced);
      }
      return out;
    }
    setValues(matrix) {
      for (let r = 0; r < matrix.length; r++) {
        const idx = this.r1 - 1 + r;
        if (!this.sheet._rows[idx]) this.sheet._rows[idx] = [];
        for (let c = 0; c < matrix[r].length; c++) {
          this.sheet._rows[idx][this.c1 - 1 + c] = matrix[r][c];
        }
      }
      return this;
    }
    clearContent() {
      for (let r = 0; r < this.numRows; r++) {
        const idx = this.r1 - 1 + r;
        if (this.sheet._rows[idx]) {
          for (let c = 0; c < this.numCols; c++) {
            this.sheet._rows[idx][this.c1 - 1 + c] = '';
          }
        }
      }
      this.sheet._trimTrailingEmpty();
      return this;
    }
    setFontWeight() { return this; }
    setBackground() { return this; }
  }

  class MockSheet {
    constructor(name) {
      this.name = name;
      this._rows = [];
    }
    getName() { return this.name; }
    getLastRow() {
      this._trimTrailingEmpty();
      return this._rows.length;
    }
    getLastColumn() {
      if (this._rows.length === 0) return 0;
      return this._rows[0].length;
    }
    _trimTrailingEmpty() {
      while (this._rows.length > 0) {
        const last = this._rows[this._rows.length - 1];
        const hasVal = last && last.some((v) => v !== '' && v !== null && v !== undefined);
        if (!hasVal) this._rows.pop();
        else break;
      }
    }
    getRange(r1, c1, numRows = 1, numCols = 1) {
      return new MockRange(this, r1, c1, numRows, numCols);
    }
    setFrozenRows() {}
    deleteRow(rowIndex1Based) {
      this._rows.splice(rowIndex1Based - 1, 1);
    }
  }

  class MockSpreadsheet {
    constructor(name) {
      this.id = nextSysId('ss');
      this.name = name;
      this._sheets = [new MockSheet('Sheet1')];
    }
    getId() { return this.id; }
    getName() { return this.name; }
    getUrl() { return `https://docs.google.com/spreadsheets/d/${this.id}/edit`; }
    getSheets() { return this._sheets.slice(); }
    getSheetByName(name) { return this._sheets.find((s) => s.getName() === name) || null; }
    insertSheet(name) {
      const s = new MockSheet(name);
      this._sheets.push(s);
      return s;
    }
    deleteSheet(sheet) {
      this._sheets = this._sheets.filter((s) => s !== sheet);
    }
  }

  class MockBlob {
    constructor(data, contentType, name) {
      if (Buffer.isBuffer(data)) this._buf = data;
      else if (Array.isArray(data)) this._buf = Buffer.from(data);
      else this._buf = Buffer.from(String(data || ''), 'latin1');
      this._contentType = contentType || 'application/octet-stream';
      this._name = name || 'blob';
    }
    getBytes() { return Array.from(this._buf); }
    getDataAsString() { return this._buf.toString('utf8'); }
    getContentType() { return this._contentType; }
    getName() { return this._name; }
    setName(n) { this._name = n; return this; }
    getBuffer() { return this._buf; }
  }

  class MockDriveFile {
    constructor(blob, parentId) {
      this.id = nextSysId('drv');
      this.blob = blob;
      this.parentId = parentId;
      this.trashed = false;
    }
    getId() { return this.id; }
    getName() { return this.blob.getName(); }
    getMimeType() { return this.blob.getContentType(); }
    getSize() { return this.blob.getBuffer().length; }
    getBlob() { return this.blob; }
    isTrashed() { return this.trashed; }
    setTrashed(v) { this.trashed = !!v; }
  }

  class MockFolder {
    constructor(name, parentId) {
      this.id = nextSysId('fld');
      this.name = name;
      this.parentId = parentId;
      this.trashed = false;
    }
    getId() { return this.id; }
    getName() { return this.name; }
    isTrashed() { return this.trashed; }
    getFoldersByName(name) {
      const matches = Object.values(driveFolders).filter((f) => f.parentId === this.id && f.name === name && !f.trashed);
      let idx = 0;
      return {
        hasNext: () => idx < matches.length,
        next: () => matches[idx++]
      };
    }
    createFolder(name) {
      const f = new MockFolder(name, this.id);
      driveFolders[f.id] = f;
      return f;
    }
    createFile(blob) {
      const f = new MockDriveFile(blob, this.id);
      driveFiles[f.id] = f;
      return f;
    }
  }

  const rootFolder = new MockFolder('MyDriveRoot', null);
  driveFolders[rootFolder.id] = rootFolder;

  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    encodeURIComponent,
    decodeURIComponent,
    Logger: { log: (...a) => console.log('[GAS]', ...a) },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (scriptProps[k] !== undefined ? scriptProps[k] : null),
        setProperty: (k, v) => { scriptProps[k] = String(v); },
        deleteProperty: (k) => { delete scriptProps[k]; }
      })
    },
    LockService: {
      getScriptLock: () => ({
        waitLock: () => {},
        releaseLock: () => {}
      })
    },
    SpreadsheetApp: {
      openById: (id) => {
        if (!spreadsheets[id]) throw new Error('Spreadsheet not found: ' + id);
        return spreadsheets[id];
      },
      getActiveSpreadsheet: () => activeSpreadsheet,
      create: (name) => {
        const s = new MockSpreadsheet(name);
        spreadsheets[s.id] = s;
        activeSpreadsheet = s;
        return s;
      }
    },
    DriveApp: {
      getRootFolder: () => rootFolder,
      getFolderById: (id) => {
        if (!driveFolders[id]) throw new Error('Folder not found: ' + id);
        return driveFolders[id];
      },
      getFileById: (id) => {
        if (!driveFiles[id]) throw new Error('File not found: ' + id);
        return driveFiles[id];
      }
    },
    Session: {
      getActiveUser: () => ({ getEmail: () => 'owner@example.com' }),
      getEffectiveUser: () => ({ getEmail: () => 'owner@example.com' })
    },
    MimeType: { PDF: 'application/pdf' },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      Charset: { UTF_8: 'UTF_8' },
      getUuid: () => crypto.randomUUID(),
      computeDigest: (alg, text) => {
        const buf = crypto.createHash('sha256').update(String(text), 'utf8').digest();
        return Array.from(buf).map((b) => (b > 127 ? b - 256 : b));
      },
      newBlob: (data, mime, name) => new MockBlob(data, mime, name),
      base64Encode: (bytesOrStr) => {
        const buf = Array.isArray(bytesOrStr)
          ? Buffer.from(bytesOrStr.map((b) => (b < 0 ? b + 256 : b)))
          : Buffer.from(String(bytesOrStr), 'utf8');
        return buf.toString('base64');
      },
      base64Decode: (b64) => {
        const buf = Buffer.from(String(b64), 'base64');
        return Array.from(buf);
      }
    },
    HtmlService: {
      XFrameOptionsMode: { ALLOWALL: 'ALLOWALL' },
      createHtmlOutputFromFile: (filename) => ({
        getContent: () => fs.readFileSync(path.join(__dirname, '..', 'src', `${filename}.html`), 'utf8')
      })
    }
  };

  vm.createContext(sandbox);
  const srcDir = path.join(__dirname, '..', 'src');
  const gsFiles = fs.readdirSync(srcDir).filter((f) => f.endsWith('.gs')).sort();
  // Load Config and Utils first, then rest
  const ordered = ['Config.gs', 'Utils.gs', 'Validation.gs', 'Database.gs'].concat(
    gsFiles.filter((f) => !['Config.gs', 'Utils.gs', 'Validation.gs', 'Database.gs'].includes(f))
  );
  ordered.forEach((file) => {
    const code = fs.readFileSync(path.join(srcDir, file), 'utf8');
    vm.runInContext(code, sandbox, { filename: file });
  });

  return {
    sandbox,
    spreadsheets,
    driveFiles,
    driveFolders,
    scriptProps,
    compileHtmlApp: () => {
      let html = fs.readFileSync(path.join(srcDir, 'Index.html'), 'utf8');
      html = html.replace(/<\?!=\s*include\(['"]([^'"]+)['"]\);\s*\?>/g, (_, name) => {
        return fs.readFileSync(path.join(srcDir, `${name}.html`), 'utf8');
      });
      return html;
    }
  };
}

module.exports = { createGasEnvironment };
