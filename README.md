# Camporee Photos: 24th State Camporee 2026

Android app and admin web page for camp photos (Keralam State Bharat Scouts and Guides, 19-23 Dec 2026).
**No Firebase.** Google Drive holds the photos, one Google Sheet is the database, and one Google Apps Script is the server.
Everything sits in the Drive of rahul.pathanapuram@gmail.com.

## Two logins
- Every photo transaction is logged in its own Sheet tab: Upload log, Download log, View log (who, IP, device, time, photo link).
- **Official login** (Android app): scan the BSG ID card or type the ID, enter the 4-digit PIN. Take or pick photos, stamp, upload (20 per day; contingent leaders 50 per day; 10 photos per post), camp feed with district tabs, likes, download, request removal of your own photo.
- **Admin login** (Android app and the admin web page): dashboard, all photos, hide, delete, restore, removal requests, IP and device of every upload. Only officials whose role has photo admin rights can use it. A token from Official login cannot do admin actions.

## Parts
| Part | Where |
|---|---|
| Android app | `app/` (built by GitHub Actions, `.github/workflows/android.yml`) |
| Server | `apps-script/Code.gs` (Apps Script web app, runs as the Drive owner) |
| Database | Google Sheet "Camporee Photos Log": Photos, Officials, Roles, Likes, Removals, Config, Programmes, Audit, Upload log, Download log, View log, Audit |
| Admin web page | `admin-web/` (static page, GitHub Pages) |

## Security
PIN hash with a server-side secret, 5 wrong PINs lock 5 minutes, new officials start on PIN 6767 and must choose their own at first login, PINs copied from the main camp app (same SHA-256 hash) are upgraded on first login, signed tokens tied to one device and valid 12 hours (2 hours for admin), sign-out revokes the token on the server, rate limit, audit log, encrypted token on the phone, no backups, no screenshots, HTTPS only.
See `docs/SETUP_AND_RELEASE.md`.
