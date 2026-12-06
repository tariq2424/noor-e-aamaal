# Noor-e-Aamaal

A simple, offline app to keep the monthly record of a group's Islamic activities. It replaces a notebook and scattered WhatsApp messages with one place to tick what each member has done, see the month at a glance, and share a report.

**Live app:** https://tariq2424.github.io/noor-e-aamaal/

Works on any phone, tablet or computer, in Hindi and English. All data stays on the device; there is no server and no account.

Built by Khalak Tariq Abdul Aziz.

## What it does

- Tracks four activities for each member:
  - Khamosh Shahzada (once a month)
  - Madani Muzakara (every week)
  - Haftawar Risala (every week)
  - Nek Amal Risala (once a month)
- Weeks run Saturday to Saturday. A month has 4 or 5 weeks, one for each Saturday.
- Every month starts fresh on the 1st. Earlier months stay in History and can still be edited.
- A profile (name and city) for the person who runs the app. She is added as a member automatically and cannot be deleted, only made inactive.
- Monthly report as an image or PDF (with a QR code to the app), ready to share.
- Backup and restore of all data as a single file.
- Installs to the home screen and works without internet (PWA).
- Hindi and English, with a layout that fits small phones (checked down to 320 px wide and 200% font size).

Tracking starts from January 2027 (`START_MONTH` in `src/config/app.ts`).

## Tech

React 19, TypeScript, Vite, Tailwind CSS 3, Dexie (IndexedDB), React Router (hash routing), html-to-image and jsPDF for reports, Vitest for tests. The service worker is generated at build time by a small Vite plugin, so there is no extra PWA package.

Tailwind 3 is used on purpose so styling stays reliable on older Android browsers (target: Chrome 96 and newer).

## Run locally

Node.js 20 or newer is required.

```
npm install
npm run dev        # development server
npm test           # unit tests
npm run build      # type check and production build into dist/
npm run preview    # serve the production build
```

## Project layout

| Path | Purpose |
| --- | --- |
| `src/main.tsx`, `src/App.tsx` | Entry point, routes, intro screen |
| `src/config/app.ts` | App name, developer name, start month, public app link |
| `src/config/intro.ts` | Remembers whether the intro is on or off |
| `src/domain/calendar.ts` | Month days, leap years, Saturday-based week slots |
| `src/domain/tracker.ts` | Done / not done counting per member, activity and week |
| `src/domain/history.ts` | Month list, who appears in which month, month summary |
| `src/domain/backup.ts` | Builds and validates the backup file |
| `src/domain/types.ts` | Shared types |
| `src/db/db.ts` | Dexie database (`members`, `records`) |
| `src/db/members.ts`, `records.ts`, `backup.ts`, `profile.ts` | Saving members, ticks and profile; backup and restore |
| `src/features/profile/` | First-run profile screen |
| `src/features/home/` | Home: month card, weeks, member counts, activity status |
| `src/features/tracker/` | Tracker by activity, by member, and member cards for small screens |
| `src/features/history/` | History of all months |
| `src/features/members/` | Member list and add/edit form |
| `src/features/report/` | Report preview, A4 report sheet, image/PDF export, pagination |
| `src/features/settings/` | Language, intro switch, backup and restore, About |
| `src/components/` | Shared UI: button, card, dialog, switch, layout, splash intro |
| `src/i18n/` | Hindi and English text, language switching |
| `src/index.css` | Global styles and animations |
| `public/` | Web manifest, app icons |
| `vite.config.ts` | Build settings and service worker generation |
| `.github/workflows/deploy.yml` | Deploys to GitHub Pages on every push to `main` |

Pure logic (calendar, tracker, history, backup, report pagination) has no UI or database code in it, which is why it is covered by unit tests.

## Backup and restore

Settings, then **Back up now** creates one `.json` file with every member and record. On a phone this opens the share menu (WhatsApp, Drive, Gmail); on a computer the file is downloaded. **Restore** replaces the current data with the chosen file after asking for confirmation. Files that are not backups, or that are damaged, are rejected and nothing is changed.

## Deploy to GitHub Pages

1. Create a public repository named `noor-e-aamaal`.
2. Push the project to the `main` branch.
3. In the repository, go to Settings, then Pages, and set Source to **GitHub Actions**.
4. The workflow builds and publishes the site. It is then available at `https://<username>.github.io/noor-e-aamaal/`.

The build uses relative paths (`base: "./"`) and hash routing, so it works from a sub-folder without extra server settings. To use a different address in report QR codes, set `VITE_APP_LINK` at build time.

## Install on a phone

Open the live link in Chrome, then choose menu (three dots), **Add to Home screen** or **Install app**. The first visit needs internet; after that the app works offline.
