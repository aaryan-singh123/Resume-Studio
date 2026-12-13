/**
 * dev/build.js
 * Builds both deployment artifacts from src/:
 *  1) index.html                  -> Pure frontend for Netlify hosting (connects via GAS doPost CORS RPC)
 *  2) ResumeStudio_SingleFile.gs  -> Single-file Google Apps Script backend (doGet + doPost + all 20 modules)
 */
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');

function compileFrontendHtml() {
  let html = fs.readFileSync(path.join(SRC_DIR, 'Index.html'), 'utf8');
  html = html.replace(/<\?!=\s*include\(['"]([^'"]+)['"]\);\s*\?>/g, (_, name) => {
    return fs.readFileSync(path.join(SRC_DIR, `${name}.html`), 'utf8');
  });
  return html;
}

function buildNetlifyIndex() {
  const compiledHtml = compileFrontendHtml();
  const netlifyConfigScript =
    `<script>\n` +
    `  /* Optional: paste your Google Apps Script Web App (/exec) URL here so every device auto-connects on Netlify */\n` +
    `  window.RS_CONFIG = window.RS_CONFIG || { gasUrl: '' };\n` +
    `</script>\n`;

  const netlifyHtml = compiledHtml.replace('</head>', () => `${netlifyConfigScript}</head>`);
  const outPath = path.join(ROOT_DIR, 'index.html');
  fs.writeFileSync(outPath, netlifyHtml, 'utf8');
  console.log(`Built Netlify index.html (${fs.statSync(outPath).size} bytes)`);
}

function buildSingleGasFile() {
  const gsFiles = fs.readdirSync(SRC_DIR).filter((f) => f.endsWith('.gs')).sort();
  const priority = ['Config.gs', 'Utils.gs', 'Validation.gs', 'Database.gs'];
  const middle = gsFiles.filter((f) => !priority.includes(f) && f !== 'Code.gs');
  const ordered = [...priority, ...middle, 'Code.gs'];

  const parts = ordered.map((file) => {
    let content = fs.readFileSync(path.join(SRC_DIR, file), 'utf8');
    if (file === 'Code.gs') {
      content = content.replace(
        /function doGet\(e\)\s*\{[\s\S]*?\n\}/,
        `function doGet(e) {\n` +
        `  return HtmlService.createHtmlOutput(RESUME_STUDIO_EMBEDDED_HTML)\n` +
        `    .setTitle(APP_CONSTANTS.APP_NAME + ' — Personal Resume Management')\n` +
        `    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)\n` +
        `    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=5');\n` +
        `}`
      );
    }
    return `// ============================================================================\n// FILE: ${file}\n// ============================================================================\n\n${content}`;
  });

  const compiledHtml = compileFrontendHtml();
  const header =
    `/**\n` +
    ` * Resume Studio — Single-File Google Apps Script Backend + Web App\n` +
    ` * Generated automatically from src/*.gs and src/*.html.\n` +
    ` */\n\n`;

  const htmlConstant = `var RESUME_STUDIO_EMBEDDED_HTML = ${JSON.stringify(compiledHtml)};\n\n`;
  const finalOutput = header + parts.join('\n\n') + '\n\n' + htmlConstant;
  const outPath = path.join(ROOT_DIR, 'ResumeStudio_SingleFile.gs');
  fs.writeFileSync(outPath, finalOutput, 'utf8');
  console.log(`Built ResumeStudio_SingleFile.gs (${fs.statSync(outPath).size} bytes)`);
}

buildNetlifyIndex();
buildSingleGasFile();
