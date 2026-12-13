# Resume Studio — Personal Resume Management & Smart Resume Generator

**Tagline:** *One Profile. Multiple Possibilities. One Perfect Resume.*

Resume Studio is a single-user career management & resume generator built with **HTML5, CSS3, Vanilla JS (ES6+)** hosted on **Netlify**, connected via HTTPS `doPost` RPC to **Google Apps Script + Google Sheets (20 tabs) + Google Drive**.

---

## Clean Project Structure

- `[index.html](index.html)` — Production frontend for **Netlify** hosting (connects directly to your Google Apps Script Web App `/exec` URL so data syncs across desktop, laptop, and mobile devices).
- `[netlify.toml](netlify.toml)` — Netlify publish & security rules (blocks public HTTP access to `.gs`, `src/`, `dev/`, `tests/`, `.md`, and `.pdf` files).
- `[ResumeStudio_SingleFile.gs](ResumeStudio_SingleFile.gs)` — Complete single-file **Google Apps Script** backend (`doGet` + `doPost` CORS JSON RPC + all 20 modules).
- `src/` — Modular Google Apps Script source files (20 `.gs` backend modules + 19 `.html` frontend partials + `appsscript.json`).
- `dev/build.js` & `dev/gas_simulator.js` — Bundle compiler (`node dev/build.js`) and local GAS simulator.
- `tests/verify_all.js` & `tests/test_suite.js` — Automated frontend/RPC/security and 8-suite backend tests.

---

## Local Verification & Build

1. Rebuild `index.html` and `ResumeStudio_SingleFile.gs` after editing `src/`:
   ```powershell
   node dev/build.js
   ```
2. Run all verification suites:
   ```powershell
   node tests/verify_all.js
   node tests/test_suite.js
   ```
