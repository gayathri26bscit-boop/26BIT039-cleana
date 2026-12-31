# Cleana

| Field | Details |
| :--- | :--- |
| **App ID** | `270` |
| **App Name** | `Cleana` |
| **Android Package** | `com.cleana.community` |
| **Latest Release** | `v1.0.0` (`versionCode: 1`) |
| **APK (Direct Install)** | [`releases/cleana-v1.0.0.apk`](releases/cleana-v1.0.0.apk) (`3.75 MB`, signed v2) |
| **AAB (Play Store Bundle)** | [`releases/cleana-v1.0.0.aab`](releases/cleana-v1.0.0.aab) (`3.71 MB`, signed RSA-2048) |
| **Repository** | `https://github.com/gayathri26bscit-boop/26BIT039-cleana` |

**Cleana** is a community cleanup campaign management application featuring a 26-screen green-and-white responsive web suite and a signed offline-capable native Android WebView app. It connects neighborhood cleanup organizers, residents, administrators, and Coimbatore college NSS volunteers (led by **KPRCAS**) in one unified workflow.

---

## Features

### 1. Public Portal & Authentication
- **Homepage (`index.html`):** Hero showcase, live campaign metrics, featured drives, toolkit preview, and impact spotlight.
- **Login & Sign Up (`auth.html`):** Account registration and sign-in with email, username, password strength meter, and salted SHA-256 hashing stored locally.
- **Application Hub (`sitemap.html`):** Central directory connecting all 26 screens with live record counters.

### 2. Campaign Management
- **Cleanup Campaign List (`campaigns.html`):** Image-backed drives with list/grid toggle, filters, sorting, and one-click `Participate` buttons.
- **Campaign Details (`campaign-details.html`):** Dynamic event view (`?id=`) with schedule, meeting location, supplies list, and registered volunteer roster.
- **Campaign Registration (`register-campaign.html`):** Create new drives with name, date, time, location, description, and live card preview.
- **Search & Schedule (`search.html`, `schedule.html`):** Multi-field search (name, date, location) with highlighted matches and an interactive monthly calendar.

### 3. Volunteer & Task Operations
- **Volunteer Registration (`register-volunteer.html`):** Signup form capturing name, email, phone number, address, and campaign preference.
- **Volunteer Management (`volunteers.html`):** Contact directory, inline task chips, assignment modal, and CSV export.
- **Task Assignment (`tasks.html`):** Admin task creation, workload balancing, and inline reassignment.
- **Attendance & Checklist (`attendance.html`, `checklist.html`):** Present/Absent roll call with timestamps, CSV export, and phase-grouped readiness checklists (`Pre-Drive`, `Drive-Day`, `Wrap-Up`).

### 4. Coimbatore Colleges NSS Network
- **Colleges Directory (`colleges.html`):** 16 Coimbatore colleges with **KPRCAS (`KPR College of Arts Science and Research`)** featured **#1 first**, type filters, search, and NSS student enrollment modal.
- **College-Wise NSS Dashboards (`college-dashboard.html?college=<id>`):** Dedicated dashboard per college (defaults to `kprcas`) with college switcher, college-specific KPIs, searchable/unit-filterable student roster, `+2 hrs` service-hour logging, Cleana drive join counters, mini-leaderboard, and per-college CSV export.

### 5. Community Engagement & Awareness
- **Notifications & Announcements (`notifications.html`, `announcements.html`):** Unread badge alerts, pinned notices, upcoming events sidebar, and alert preferences.
- **Complaint Registration (`report.html`):** Report unclean public spaces with photo preview, severity, reference ID, and community upvotes.
- **Before & After Gallery (`gallery.html`):** Draggable split comparison sliders, side-by-side mode, lightbox viewer, and photo uploads.
- **Feedback & Recycling (`feedback.html`, `recycling.html`):** 5-star volunteer feedback form, waste-segregation bin illustrations, interactive item lookup, and recycling quiz.

### 6. Dashboards, Tracking & Reports
- **Organizer Dashboard (`dashboard.html`):** KPIs for total campaigns, registered volunteers, completed/pending tasks, completion ring, and monthly activity chart.
- **Administrator Console (`admin.html`):** Tabbed hub managing campaigns, volunteers, complaint triage, and CSV exports.
- **Waste Tracking & Progress (`waste-tracker.html`, `progress.html`):** Weight (kg), bag counts, recycling diversion donut chart, weigh-in log form, and composite completion progress bars.
- **Campaign Report (`campaign-report.html`):** Printable/PDF executive impact report summarizing completed activities, participation, and collected waste.

### 7. Responsive Web & Native Android App
- **Shared Responsive Layer (`responsive.css`, `responsive.js`):** Auto-injects notification bell with live unread count, App Hub button, mobile drawer, and sticky 5-tab mobile bottom navigation across smartphone, tablet, and desktop viewports.
- **Native Android Wrapper (`android-app/`):** Zero-dependency Java `WebView` app (`minSdk 24`, `targetSdk 35`, `compileSdk 36`) with offline bundled assets, `localStorage` persistence, safe-area inset handling, hardware back navigation, file-picker support (`onShowFileChooser`), and external link routing.

---

## End Users

| User Group | Primary Goals in Cleana | Key Screens Used |
| :--- | :--- | :--- |
| **Community Volunteers** | Discover nearby cleanups, RSVP, follow checklists, log hours, and share feedback. | `campaigns.html`, `campaign-details.html`, `register-volunteer.html`, `schedule.html`, `checklist.html`, `feedback.html` |
| **NSS Student Volunteers & College Coordinators** | Register under their Coimbatore college (**KPRCAS** and 15 peer institutions), join Cleana drives, track NSS unit rosters, and log service hours. | `colleges.html`, `college-dashboard.html?college=<id>` |
| **Campaign Organizers** | Create drives, assign tasks, record attendance, log collected waste, and monitor completion progress. | `dashboard.html`, `register-campaign.html`, `volunteers.html`, `tasks.html`, `attendance.html`, `waste-tracker.html`, `progress.html` |
| **Administrators** | Triage unclean-place complaints, oversee all campaigns/volunteers, export CSVs, and publish printable reports. | `admin.html`, `campaign-report.html`, `notifications.html`, `announcements.html` |
| **Residents & General Public** | Report litter hotspots, view before-and-after impact photos, and learn proper waste segregation. | `index.html`, `report.html`, `gallery.html`, `recycling.html`, `search.html` |

---

## Workflow (Technical)

```mermaid
flowchart LR
    U["End User (Web / Android)"] --> W["26 HTML/CSS/JS Screens + responsive.js"]
    W --> LS["localStorage Persistence Layer"]
    LS --> UI["Live KPIs, Tables, Charts & CSV Exports"]
    W -->|"Bundled offline in assets/www/"| AV["Android WebView (MainActivity.java)"]
    AV --> GR["Gradle 9.5.0 + AGP 9.3.1 (OpenJDK 25)"]
    GR --> KS["Release Keystore Signing (RSA-2048)"]
    KS --> OUT["releases/cleana-v1.0.0.apk & .aab"]
    OUT --> GH["Git Commit, Tag v1.0.0 & GitHub Push"]
```

### 1. Client-Side Web Architecture
- Built with modular vanilla **HTML5, CSS3, and ES6+ JavaScript** (zero runtime npm dependencies).
- Shared design tokens live in `styles.css`; dashboard shell rules live in `dashboard.css`; unified navigation injection and mobile bottom bar live in `responsive.css` and `responsive.js`.
- Authentication (`auth.js`) hashes passwords client-side using Web Crypto **SHA-256** with per-user random salt and stores the active session in `cleana_session_v1`.

### 2. Data Storage & Cross-Page Sync (`localStorage`)
All 26 screens read and write to shared versioned `localStorage` keys so changes on one page immediately reflect everywhere else:

| Storage Key | Purpose |
| :--- | :--- |
| `cleana_campaigns_v1` / `cleana_joined_ids_v1` | Cleanup campaigns catalog and RSVP participation IDs |
| `cleana_volunteers_v1` | General volunteer directory synced with NSS signups |
| `cleana_nss_volunteers_v1` | College-wise NSS student volunteers, units, and service hours |
| `cleana_tasks_v1` / `cleana_checklist_v1` | Assigned cleanup tasks and phase-grouped checklists |
| `cleana_attendance_v1` | Per-session Present/Absent attendance map with timestamps |
| `cleana_waste_logs_v1` | Waste weigh-ins by stream (`Plastic`, `Paper`, `Glass/Metal`, `Organic`) |
| `cleana_complaints_v1` / `cleana_complaint_votes_v1` | Reported unclean locations, status triage, and upvotes |
| `cleana_notifications_v1` / `cleana_announcements_v1` | Alert feed, unread badge counts, and community bulletins |
| `cleana_gallery_v1` / `cleana_feedback_v1` | Before/after gallery entries and volunteer ratings/reviews |
| `cleana_users_v1` / `cleana_session_v1` | Registered local demo accounts and active session state |

### 3. Android WebView & Packaging Flow
1. **Asset Bundling:** All `*.html`, `*.css`, `*.js`, and `assets/*` files are bundled into `android-app/app/src/main/assets/www/` and loaded via `file:///android_asset/www/index.html`.
2. **Native Bridge (`MainActivity.java`):**
   - Enables JavaScript, DOM Storage (`localStorage`), database, and file access for seamless offline multi-page navigation.
   - Applies edge-to-edge system bar / cutout padding via `WindowInsets` (`API 30+`), green status bar (`#0F6337`), and hardware back-button history (`webView.canGoBack()`).
   - Routes `mailto:`, `tel:`, `http://`, and `https://` to native Android apps via `Intent.ACTION_VIEW`.
   - Connects `<input type="file">` (photo uploads in `report.html` and `gallery.html`) through `WebChromeClient.onShowFileChooser`.
3. **Signed Release Build:**
   - Compiled with **Gradle 9.5.0**, **Android Gradle Plugin 9.3.1**, and **OpenJDK 25.0.4.1** (`compileSdk 36`, `targetSdk 35`, `minSdk 24`).
   - Signed at build time using credentials loaded from gitignored `android-app/keystore.properties` (or `CLEANA_*` environment variables) — no private key or password is stored in source control.
   - Outputs verified using `apksigner verify` (APK Signature Scheme v2), `aapt2 dump badging`, and `jarsigner -verify` (AAB), then published to [`releases/`](releases/).

### 4. Local Verification & Rebuild Commands
```powershell
# Syntax-check JavaScript modules
node --check colleges.js
node --check college-dashboard.js

# Build signed release APK & AAB (requires local.properties & keystore.properties)
cd android-app
gradle assembleRelease bundleRelease
```

---

## Project Structure

```text
26BIT039-cleana/
├── index.html, auth.html, sitemap.html         # Public entry, auth & app hub
├── campaigns.html, campaign-details.html, ...  # 26 connected web screens (HTML/CSS/JS)
├── colleges.html, college-dashboard.html       # Coimbatore colleges NSS hub (KPRCAS #1)
├── styles.css, dashboard.css, responsive.*     # Shared theme tokens & responsive layer
├── assets/                                     # Campaign photography
├── android-app/                                # Native Android WebView project (Gradle)
│   └── app/src/main/assets/www/                # Offline bundled web suite
├── releases/
│   ├── cleana-v1.0.0.apk                       # Signed release APK (direct install)
│   └── cleana-v1.0.0.aab                       # Signed release AAB (Play Store)
├── .gitignore                                  # Excludes keystores, local.properties & build caches
└── README.md
```
