/**
 * tests/test_suite.js
 * Comprehensive automated verification for Resume Studio:
 * - 20-sheet database initialization + pre-seeded AKS_IT.pdf resume data
 * - Direct Users-sheet `setPassword` auto-hashing & clearing, lockout protection, login, change password & recovery
 * - Full CRUD across all Master modules
 * - Master Data + Snapshot/Override isolation across profiles
 * - Job Description Analyzer (no hallucination check)
 * - Soft Copy & Hard Copy PDF generation + Drive storage + Historical immutability
 * - Backup export, validation, duplicate detection, merge/replace restore
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { createGasEnvironment } = require('../dev/gas_simulator');

function runAllTests() {
  const env = createGasEnvironment();
  const api = env.sandbox;
  let passed = 0;

  function test(name, fn) {
    try {
      fn();
      passed++;
      console.log(`PASS: ${name}`);
    } catch (err) {
      console.error(`FAIL: ${name}\n`, err);
      process.exitCode = 1;
      throw err;
    }
  }

  let token = '';

  test('1. Database initialization creates all 20 sheets & pre-seeds AKS_IT.pdf master data', () => {
    const authInit = api.apiGetAuthState('');
    assert.strictEqual(authInit.success, true);
    assert.strictEqual(authInit.data.initialized, true);
    assert.strictEqual(authInit.data.hasPassword, true);
    assert.strictEqual(authInit.data.usernameHint, 'aks');

    const ssIds = Object.keys(env.spreadsheets);
    assert.strictEqual(ssIds.length, 1);
    const ss = env.spreadsheets[ssIds[0]];
    const sheetNames = ss.getSheets().map((s) => s.getName());
    assert.strictEqual(sheetNames.length, 20, `Expected 20 sheets, got ${sheetNames.length}`);

    // Verify AKS_IT.pdf career records were pre-seeded automatically
    assert.strictEqual(api.getAllRows_('PersonalInfo', false).length, 1);
    assert.strictEqual(api.getAllRows_('SkillCategories', false).length, 5);
    assert.strictEqual(api.getAllRows_('Skills', false).length, 14);
    assert.strictEqual(api.getAllRows_('Experiences', false).length, 1);
    assert.strictEqual(api.getAllRows_('Projects', false).length, 2);
    assert.strictEqual(api.getAllRows_('Education', false).length, 3);
    assert.strictEqual(api.getAllRows_('Achievements', false).length, 1);
    assert.strictEqual(api.getAllRows_('Certifications', false).length, 3);
    assert.strictEqual(api.getAllRows_('ResumeProfiles', false).length, 3);
  });

  test('2. Pre-seeded login, Sheet setPassword override auto-hashing, lockout, change password & recovery', () => {
    // Login with configured owner credentials (username: aks)
    const initialLogin = api.apiLogin('aks', 'aksresume');
    assert.strictEqual(initialLogin.success, true);
    api.apiLogout(initialLogin.data.token);

    // Simulate owner typing a new password directly into Google Sheets -> Users -> setPassword column
    const ss = env.spreadsheets[Object.keys(env.spreadsheets)[0]];
    const usersSheet = ss.getSheetByName('Users');
    const headers = usersSheet.getRange(1, 1, 1, usersSheet.getLastColumn()).getValues()[0];
    const setPwCol = headers.indexOf('setPassword') + 1;
    usersSheet.getRange(2, setPwCol, 1, 1).setValues([['StrongPassword#2026']]);

    // Login consumes setPassword, hashes it with salt, clears setPassword cell, and issues token
    const login1 = api.apiLogin('aks', 'StrongPassword#2026');
    assert.strictEqual(login1.success, true);
    token = login1.data.token;

    // Verify plaintext cell was wiped and hash+salt were stored
    const usersRows = api.getAllRows_('Users', true);
    assert.strictEqual(usersRows[0].setPassword, '');
    assert.notStrictEqual(usersRows[0].passwordHash, 'StrongPassword#2026');
    assert(usersRows[0].passwordHash.length === 64);
    assert(usersRows[0].passwordSalt.length >= 16);

    // Unauthorized access check
    const unauth = api.apiGetInitialAppData('bad-token-123');
    assert.strictEqual(unauth.success, false);
    assert.strictEqual(unauth.code, 'UNAUTHORIZED');

    // Password change + recovery key update
    const cp = api.apiChangePassword(token, 'StrongPassword#2026', 'UpdatedPass#2026');
    assert.strictEqual(cp.success, true);
    const rk = api.apiUpdateRecoveryKey(token, 'UpdatedPass#2026', 'MY-RECOVERY-KEY-99');
    assert.strictEqual(rk.success, true);

    // Logout invalidates token
    api.apiLogout(token);
    assert.strictEqual(api.apiGetInitialAppData(token).success, false);

    // Failed logins lock out after 5 tries
    for (let i = 0; i < 5; i++) {
      const bad = api.apiLogin('aks', 'WrongPassword');
      assert.strictEqual(bad.success, false);
    }
    const locked = api.apiLogin('aks', 'UpdatedPass#2026');
    assert.strictEqual(locked.success, false);

    // Recovery resets password and clears lockout
    const rec = api.apiRecoverPassword('aks', 'MY-RECOVERY-KEY-99', 'RecoveredPass#2026');
    assert.strictEqual(rec.success, true);

    const loginOk = api.apiLogin('aaksingh909@gmail.com', 'RecoveredPass#2026');
    assert.strictEqual(loginOk.success, true);
    token = loginOk.data.token;
  });

  let catIds = {};
  let projIds = {};

  test('3. Master Data CRUD & duplicate checks on top of pre-seeded resume library', () => {
    const init = api.apiGetInitialAppData(token).data;
    assert.strictEqual(init.master.personalInfo.fullName, 'Aaryankumar Singh');
    const langCat = init.master.skillCategories.find((c) => c.name === 'Languages');
    const dbCat = init.master.skillCategories.find((c) => c.name === 'Databases');
    const campusProj = init.master.projects.find((p) => p.title.includes('CampusHub'));
    const ecomProj = init.master.projects.find((p) => p.title.includes('E-commerce'));
    assert(langCat && dbCat && campusProj && ecomProj);

    catIds.Languages = langCat.id;
    catIds.Databases = dbCat.id;
    projIds.campus = campusProj.id;
    projIds.ecom = ecomProj.id;

    // Duplicate skill within Languages must be skipped; new skill added
    const dupRes = api.apiAddMultipleSkills(token, langCat.id, 'Python, TypeScript', 'Advanced', true);
    assert.strictEqual(dupRes.data.skippedDuplicates.includes('Python'), true);
    assert.strictEqual(dupRes.data.added.length, 1);

    // Create & delete extra category
    const extraCat = api.apiSaveSkillCategory(token, { name: 'Cloud & DevOps' });
    assert.strictEqual(extraCat.success, true);
    api.apiDeleteSkillCategory(token, extraCat.data.category.id);

    // Duplicate & delete extra project
    const dupProj = api.apiDuplicateProject(token, projIds.ecom);
    assert.strictEqual(dupProj.success, true);
    api.apiDeleteProject(token, dupProj.data.project.id);

    // Add & upload certificate file to Drive
    const cert = api.apiSaveCertification(token, {
      name: 'AWS Cloud Practitioner',
      issuingOrganization: 'Amazon Web Services',
      verificationUrl: 'https://aws.amazon.com/verification/demo',
      fileUpload: {
        fileName: 'aws_cert.pdf',
        mimeType: 'application/pdf',
        base64Data: Buffer.from('%PDF-1.4\n%%EOF').toString('base64')
      }
    });
    assert.strictEqual(cert.success, true);
    assert(cert.data.item.driveFileId.length > 0);
    api.apiDeleteCertification(token, cert.data.item.id);

    // Custom section CRUD
    const cs = api.apiSaveCustomSection(token, { title: 'Languages Spoken', isEnabled: false });
    assert.strictEqual(cs.success, true);
    api.apiSaveCustomSectionItem(token, { sectionId: cs.data.section.id, title: 'English (Fluent), Hindi (Native)' });
  });

  let webProfId, dataProfId, combinedProfId;

  test('4. Master Data Isolation & Resume Snapshot/Override Architecture', () => {
    const init = api.apiGetInitialAppData(token).data;
    webProfId = init.profiles.find((p) => p.name === 'Web Developer').id;
    dataProfId = init.profiles.find((p) => p.name === 'Data Analyst').id;
    combinedProfId = init.profiles.find((p) => p.name === 'Web Developer & Data Analyst').id;
    assert(webProfId && dataProfId && combinedProfId);

    const webWs = api.apiGetResumeWorkspace(token, webProfId).data;
    const campusEntry = webWs.draft.itemsSnapshot.find((i) => i.masterId === projIds.campus);
    assert(campusEntry);
    campusEntry.overrides = {
      title: 'CampusHub — Enterprise Venue Booking Platform (Tailored for Frontend Role)',
      bullets: ['Custom tailored resume bullet that must NOT leak into Master or Data Analyst.']
    };
    campusEntry.hasLocalEdits = true;
    webWs.draft.personalOverride = { headline: 'Frontend & Full-Stack Web Developer' };
    api.apiSaveResumeDraft(token, Object.assign({}, webWs.draft, { profileId: webProfId }));

    // Master Project must remain untouched
    const masterNow = api.apiGetInitialAppData(token).data.master;
    const masterCampus = masterNow.projects.find((p) => p.id === projIds.campus);
    assert.strictEqual(masterCampus.title, 'CampusHub — College Venue Booking & Management System');

    // Data Analyst draft must remain untouched
    const dataWsAfter = api.apiGetResumeWorkspace(token, dataProfId).data;
    const dataCampus = dataWsAfter.draft.itemsSnapshot.find((i) => i.masterId === projIds.campus);
    assert.strictEqual(dataCampus.snapshot.title, 'CampusHub — College Venue Booking & Management System');
    assert.strictEqual(dataCampus.hasLocalEdits, false);
  });

  test('5. Job Description Analyzer matches Master Library without inventing skills', () => {
    const jd = 'We are hiring a Data Analyst skilled in SQL, Power BI, Python, Kubernetes, and Rust. Experience with dashboards required.';
    const res = api.apiAnalyzeJobDescription(token, jd, false);
    assert.strictEqual(res.success, true);
    const matchedNames = res.data.matchedSkills.map((s) => s.name);
    assert(matchedNames.includes('SQL'));
    assert(matchedNames.includes('Power BI'));
    assert(matchedNames.includes('Python'));
    assert(!matchedNames.includes('Kubernetes'));
    assert(!matchedNames.includes('Rust'));
    assert(res.data.missingKeywords.includes('Kubernetes'));
    assert(res.data.missingKeywords.includes('Rust'));
    assert(res.data.suggestedProjects.some((p) => p.title.includes('E-commerce Sales Dashboard')));
  });

  let softVerId;

  test('6. Soft Copy & Hard Copy PDF Generation, Drive Storage, and Historical Snapshot Immutability', () => {
    const ws = api.apiGetResumeWorkspace(token, combinedProfId).data;
    const langEntry = ws.draft.itemsSnapshot.find((i) => i.sourceType === 'skillCategory' && i.snapshot.categoryName === 'Languages');
    langEntry.overrides = { categoryName: 'Languages', skills: [{ id: '1', name: 'JavaScript', included: true }, { id: '2', name: 'Python', included: true }] };
    langEntry.hasLocalEdits = true;

    const softPdfRes = api.apiGenerateResumePdf(token, {
      profileId: combinedProfId,
      exportType: 'soft',
      resumeName: 'AKS Reference Soft Copy',
      jobTitle: 'Web Developer | Data Analyst',
      draft: ws.draft
    });
    assert.strictEqual(softPdfRes.success, true);
    softVerId = softPdfRes.data.versionRecord.id;
    assert(Buffer.from(softPdfRes.data.base64Pdf, 'base64').toString('latin1').startsWith('%PDF-1.4'));

    const hardPdfRes = api.apiGenerateResumePdf(token, {
      profileId: combinedProfId,
      exportType: 'hard',
      resumeName: 'AKS Reference Hard Copy',
      jobTitle: 'Web Developer | Data Analyst',
      draft: ws.draft
    });
    assert.strictEqual(hardPdfRes.success, true);
    assert(Buffer.from(hardPdfRes.data.base64Pdf, 'base64').toString('latin1').startsWith('%PDF-1.4'));

    // Mutate Master Library AFTER generating PDF and verify historical snapshot remains intact
    api.apiSaveProject(token, {
      id: projIds.ecom,
      title: 'MUTATED MASTER PROJECT TITLE',
      technologies: 'Python',
      bullets: ['Mutated']
    });
    api.apiDeleteSkillCategory(token, catIds.Databases);

    const hist = api.apiGetInitialAppData(token).data.history;
    const savedVer = hist.find((h) => h.id === softVerId);
    assert(savedVer);
    assert(savedVer.selectedProjects.some((p) => p.title === 'E-commerce Sales Dashboard'));
    assert(savedVer.selectedSkills.some((s) => s.category === 'Databases'));
  });

  test('7. Job Application Tracker and Backup Export / Validate / Duplicate Detection / Restore', () => {
    const appRes = api.apiSaveJobApplication(token, {
      companyName: 'Acme Analytics',
      jobTitle: 'Junior Data Analyst',
      resumeVersionId: softVerId,
      applicationStatus: 'Applied',
      jobUrl: 'https://acme.example.com/jobs/1'
    });
    assert.strictEqual(appRes.success, true);

    const exportRes = api.apiExportBackup(token, true, 'Automated test backup');
    assert.strictEqual(exportRes.success, true);
    const jsonStr = exportRes.data.jsonString;

    const previewRes = api.apiPreviewBackupImport(token, jsonStr);
    assert.strictEqual(previewRes.success, true);
    assert(previewRes.data.totalDuplicates > 0);

    const unconfirmed = api.apiRestoreBackup(token, jsonStr, 'merge', false);
    assert.strictEqual(unconfirmed.success, false);

    const mergeRes = api.apiRestoreBackup(token, jsonStr, 'merge', true);
    assert.strictEqual(mergeRes.success, true);
    assert.strictEqual(mergeRes.data.stats.inserted, 0);
  });

  test('8. Historical Regenerate/Restore/Rename/Delete, A4 PDF, Global Search, Settings & DB Health', () => {
    const regen = api.apiRegenerateHistoricalPdf(token, softVerId, 'hard');
    assert.strictEqual(regen.success, true);
    assert.strictEqual(regen.data.versionRecord.exportType, 'hard');

    const ren = api.apiRenameResumeHistory(token, regen.data.versionRecord.id, 'Renamed Historical Copy');
    assert.strictEqual(ren.success, true);

    const del = api.apiDeleteResumeHistory(token, regen.data.versionRecord.id, true);
    assert.strictEqual(del.success, true);

    const rest = api.apiRestoreVersionToDraft(token, softVerId);
    assert.strictEqual(rest.success, true);

    api.apiSaveResumeProfile(token, {
      id: dataProfId,
      name: 'Data Analyst',
      targetRole: 'Data Analyst',
      templateConfig: { paperSize: 'a4', pdfEngine: 'vector' }
    });
    const wsA4 = api.apiGetResumeWorkspace(token, dataProfId).data;
    const a4Pdf = api.apiGenerateResumePdf(token, {
      profileId: dataProfId,
      exportType: 'soft',
      resumeName: 'A4 Format Test',
      draft: wsA4.draft
    });
    assert.strictEqual(a4Pdf.success, true);

    const srch = api.apiGlobalSearch(token, 'CampusHub');
    assert.strictEqual(srch.success, true);
    assert(srch.data.results.length > 0);

    const setRes = api.apiSaveSettings(token, { defaultPaperSize: 'letter', sessionTimeoutMinutes: 90, backupReminderDays: 7 });
    assert.strictEqual(setRes.success, true);

    const health = api.apiVerifyDatabaseHealth(token);
    assert.strictEqual(health.success, true);
    assert.strictEqual(health.data.totalSheets, 20);
  });

  console.log(`\nALL ${passed} TEST SUITES PASSED!`);
}

runAllTests();
