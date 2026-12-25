# Monthly Expenses

Offline-capable budget tracker (works on phone and desktop). No server, no build step.

## Publish on GitHub Pages
1. Create a new GitHub repository (public or private with Pages enabled).
2. Upload **everything in this folder** (keep the `icons/` and `vendor/` folders) to the repository root.
3. Settings -> Pages -> Source: **GitHub Actions** (the workflow tests the app, then publishes it).
4. Open `https://<your-username>.github.io/<repo-name>/` after about a minute.

## Install on the phone
- iPhone: open the link in **Safari** -> Share -> **Add to Home Screen**.
- Android: Chrome menu -> **Install app**.

## Important
- Data is stored in the browser of each device/website address. A new address (like GitHub Pages) starts empty:
  use **History log -> Restore** (paste your old "Backup to Notes" text) or **Restore file**.
- Make a backup regularly: **Backup to Notes** (text) or **Backup file** (.json).
- Version number and date are set automatically by `.github/workflows/deploy.yml` (Pages source must be "GitHub Actions").

## Files
`index.html`, `style.css`, `app.js` (the app) - `sw.js` (offline cache) - `manifest.webmanifest` (install info) - `icons/` - `vendor/` (SheetJS for Excel export).
