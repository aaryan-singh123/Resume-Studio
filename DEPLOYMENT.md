# Resume Studio — Netlify + Google Apps Script Deployment Guide

Deploy the backend once on **Google Apps Script** (Google Sheets + Google Drive) and host the frontend on **Netlify** so your data syncs across all devices and shares cleanly over HTTPS.

---

## Part 1: Deploy Backend (Google Apps Script + Google Sheets + Drive)

1. Open [script.google.com](https://script.google.com) -> **New project** -> Name it **Resume Studio**.
2. Paste the entire contents of **[ResumeStudio_SingleFile.gs](ResumeStudio_SingleFile.gs)** into `Code.gs` and press **Ctrl+S**.
3. Select **`setupResumeStudioEnvironment`** in the toolbar and click **Run** (approve Google Sheets & Drive permissions):
   - Creates/updates the **20-tab Google Spreadsheet** (`Resume Studio Database`), pre-seeds your resume data from `AKS_IT.pdf`, creates the `Resume Studio/` Google Drive folder tree, and prints the exact **Google Sheet URL** in Execution Log.
4. Click **Deploy -> New deployment -> Web app** *(or **Manage deployments -> Edit -> New version -> Deploy**)*:
   - **Execute as:** `Me` *(your Google account)*
   - **Who has access:** `Anyone` *(required so your Netlify site can call `doPost` via `fetch`; all endpoints remain protected by salted SHA-256 login & server-side session token validation)*
5. Copy the generated **Web app URL** (`https://script.google.com/macros/s/.../exec`).

---

## Part 2: Host Frontend on Netlify

### Option A: One-Click Auto-Connect (Recommended before deploying)
1. Open `[index.html](index.html)` near the top `<head>` and paste your `/exec` URL into `window.RS_CONFIG`:
   ```js
   window.RS_CONFIG = window.RS_CONFIG || { gasUrl: 'https://script.google.com/macros/s/YOUR_ID/exec' };
   ```
2. Deploy to **Netlify**:
   - **Via Git/Netlify CLI:** Push the repo ( `[netlify.toml](netlify.toml)` automatically blocks HTTP access to `.gs`, `src/`, `dev/`, `tests/`, `.md`, and `.pdf` files).
   - **Via Netlify Drop:** Create a folder containing ONLY `index.html` and `netlify.toml`, and drag-and-drop it into [app.netlify.com/drop](https://app.netlify.com/drop).

### Option B: Connect via UI After Deploying
1. Deploy `[index.html](index.html)` + `[netlify.toml](netlify.toml)` to Netlify.
2. Open your Netlify URL (`https://your-site.netlify.app`).
3. Paste your Google Apps Script `/exec` URL into the **Google Apps Script Backend URL** box and click **Connect**.
4. Sign in with your username (`aks`) and password (`aksresume`, or change it anytime in **Settings & Backup** / `Users` sheet `setPassword` column).
5. In **Settings & Backup -> Cloud Backend Sync**, click **Copy Device Sync Link** (`?api=...`) to open the same connected workspace on your phone or other devices in one tap.

---

## Sharing & Backup
- **Share PDF:** Click **Share** on any generated PDF in **Builder** or **History** — Netlify's HTTPS origin enables native **Web Share API** (`navigator.share` with the actual `.pdf` file to WhatsApp/Gmail/Telegram on supported devices) plus download & WhatsApp Web fallback.
- **Backup & Restore:** Export/import full JSON snapshots anytime under **Settings & Backup**.
