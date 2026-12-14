# Resume Studio

**One Profile. Multiple Possibilities. One Perfect Resume.**

Single-user Resume Management & Smart PDF Generator powered by **Google Apps Script + Google Sheets (20 tabs) + Google Drive**, ready for **multi-device access** directly via Google Apps Script Web App OR hosted on **Netlify** (`index.html`).

---

## Files in This Project

- **`ResumeStudio_SingleFile.gs`** — Complete single-file Google Apps Script backend & Web App (`doGet` + `doPost` CORS RPC + 20-tab database initializer + Soft/Hard Copy PDF generator + Drive storage). Starts completely clean with **zero hardcoded personal or career resume data** (`aks` owner account + `AppConfig` + starter `Web Developer` & `Data Analyst` profiles only).
- **`AKS_Resume_Data_Backup.json`** — Portable JSON backup file containing your complete resume data ready to upload into **Settings & Backup -> Import & Validate Backup JSON File** to populate Google Sheets cleanly.
- **`index.html`** — Production frontend for **Netlify** hosting (syncs CRUD, PDFs, and Drive data directly with Google Sheets over HTTPS).
- **`logo.png`** — Brand logo image (`512x512` PNG) used inside the Resume Studio UI and app icon on Netlify (with embedded PNG favicon fallback in `index.html` for Apps Script `/exec`).
- **`netlify.toml`** — Netlify publish config (`publish = "."`) that returns `404` for public HTTP access to `/*.gs`, `/*.json`, `/*.pdf`, and `/*.md` files.
- **`AKS_IT.pdf` / `AKS_IT_With Link.pdf`** — Your original reference resume PDFs.

---

## Setup Steps (Works on Any Device: Mobile, Laptop, Desktop)

### Step 1: Google Apps Script + Google Sheets Setup (Fresh or Update)
1. Open [script.google.com](https://script.google.com) -> **Resume Studio** (or **New project**).
2. Paste the entire contents of **`ResumeStudio_SingleFile.gs`** into `Code.gs` and press **Ctrl+S**.
3. Run the setup helper in the Apps Script toolbar:
   - **New setup:** Select **`setupResumeStudioEnvironment`** and click **Run** (grant Sheets & Drive permissions). Creates the **20-tab Google Spreadsheet (`Resume Studio Database`)**, creates `Resume Studio/` Google Drive folders, and prints the exact **Google Sheet URL** in Execution Log with zero hardcoded career records.
   - **Updating an existing Sheet (clear old test/hardcoded data):** Select **`resetCareerDataToFresh`** and click **Run**. This wipes all 18 career/profile/draft/history/tracker/backup sheets cleanly while keeping your **`Users` (`aks` login)** and **`AppConfig`** intact.
4. Click **Deploy -> New deployment** (or **Deploy -> Manage deployments -> Edit -> New version** if updating an existing URL):
   - **Type:** Web app
   - **Execute as:** `Me`
   - **Who has access:** **`Anyone`** *(allows opening on any phone/laptop/Netlify without Google login issues; every endpoint is locked behind your server-side salted SHA-256 login)*
5. Copy the generated **`/exec` Web App URL** (if you created a brand-new deployment).

### Step 2: Open on Any Device
- **Option A — Direct Apps Script URL (Zero Extra Setup):** Open the `/exec` URL directly on mobile, tablet, or desktop and sign in (`aks` / `aksresume`). All CRUD updates go live to Google Sheets & Drive.
- **Option B — Host on Netlify (`index.html`):**
  1. In `index.html`, verify `window.RS_CONFIG.gasUrl` matches your `/exec` URL.
  2. Upload **`index.html` + `logo.png` + `netlify.toml`** to Netlify Drop (or connect your Git repo, where `netlify.toml` automatically blocks `.gs`, `.json`, `.pdf`, and `.md` files).
  3. Open your Netlify URL from any phone, laptop, or desktop — no backend URL prompt appears in the UI, and every edit syncs directly with Google Sheets & Drive.

### Step 3: Load Resume Data via Backup Upload
1. Sign in to **Resume Studio** (`aks` / `aksresume`).
2. Go to **Settings & Backup -> Import & Validate Backup JSON File**.
3. Choose **`AKS_Resume_Data_Backup.json`** to preview incoming records, then click **Full Replace Restore** (or **Restore New Only**).
4. Your Google Sheets tabs, Dashboard stats, and Resume Builder profiles populate immediately without changing your login credentials or `AppConfig`.

---

## Changing Password & Backup
- **Change Password:** Inside the app go to **Settings & Backup -> Security & Credentials**, or edit the `setPassword` column on row 2 of the `Users` tab in your Google Sheet.
- **Backup / Restore:** Export or restore complete JSON backups anytime under **Settings & Backup**.
