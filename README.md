# Resume Studio

**One Profile. Multiple Possibilities. One Perfect Resume.**

Single-user Resume Management & Smart PDF Generator powered by **Google Apps Script + Google Sheets (20 tabs) + Google Drive**, ready for **multi-device access** directly via Google Apps Script Web App OR hosted on **Netlify** (`index.html`).

---

## Files in This Project

- **`ResumeStudio_SingleFile.gs`** — Complete single-file Google Apps Script backend & Web App (`doGet` + `doPost` CORS RPC + 20-tab database initializer + pre-seeded `AKS_IT.pdf` career data + Soft/Hard Copy PDF generator + Drive storage).
- **`index.html`** — Production frontend for **Netlify** hosting (syncs CRUD, PDFs, and Drive data directly with Google Sheets over HTTPS).
- **`netlify.toml`** — Netlify publish config that blocks public HTTP access to `.gs`, `.pdf`, and `.md` files.
- **`AKS_IT.pdf` / `AKS_IT_With Link.pdf`** — Your original reference resume PDFs.

---

## Setup Steps (Works on Any Device: Mobile, Laptop, Desktop)

### Step 1: Google Apps Script + Google Sheets Setup (1 Time)
1. Open [script.google.com](https://script.google.com) -> **New project** -> Name it **Resume Studio**.
2. Paste the entire contents of **`ResumeStudio_SingleFile.gs`** into `Code.gs` and press **Ctrl+S**.
3. Select **`setupResumeStudioEnvironment`** in the toolbar and click **Run** (grant Sheets & Drive permissions):
   - Creates the **20-tab Google Spreadsheet (`Resume Studio Database`)**, seeds your `AKS_IT.pdf` resume data, creates the `Resume Studio/` Google Drive folders, and prints the exact **Google Sheet URL** in Execution Log.
4. Click **Deploy -> New deployment -> Web app**:
   - **Execute as:** `Me`
   - **Who has access:** **`Anyone`** *(allows opening on any phone/laptop/Netlify without Google login issues; every endpoint is locked behind your server-side salted SHA-256 login)*
5. Copy the generated **`/exec` Web App URL**.

### Step 2: Open on Any Device
- **Option A — Direct Apps Script URL (Zero Extra Setup):** Open the `/exec` URL directly on mobile, tablet, or desktop and sign in (`aks` / `aksresume`). All CRUD updates go live to Google Sheets & Drive.
- **Option B — Host on Netlify (`index.html`):**
  1. Open `index.html` (near line 13 in `<head>`) and paste your `/exec` URL once into `RS_CONFIG`:
     ```js
     window.RS_CONFIG = window.RS_CONFIG || { gasUrl: 'https://script.google.com/macros/s/YOUR_ID/exec' };
     ```
  2. Upload `index.html` + `netlify.toml` to Netlify (Netlify Drop or Git).
  3. Open your Netlify URL from any phone, laptop, or desktop — no backend URL prompt appears in the UI, and every edit syncs directly with Google Sheets & Drive.

---

## Changing Password & Backup
- **Change Password:** Inside the app go to **Settings & Backup -> Security & Credentials**, or edit the `setPassword` column on row 2 of the `Users` tab in your Google Sheet.
- **Backup / Restore:** Export or restore complete JSON backups anytime under **Settings & Backup**.
