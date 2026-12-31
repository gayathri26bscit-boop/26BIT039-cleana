# Cleana (`26BIT039-cleana`)

Community cleanup campaign management application featuring a green-and-white responsive web suite (26 screens) and a native Android WebView wrapper with signed release **APK** and **AAB** builds.

## Latest Release — `v1.0.0`

- **Android APK (direct install):** [`releases/cleana-v1.0.0.apk`](releases/cleana-v1.0.0.apk) (3.75 MB, signed with APK Signature Scheme v2)
- **Android App Bundle (Play Store):** [`releases/cleana-v1.0.0.aab`](releases/cleana-v1.0.0.aab) (3.71 MB, signed with RSA 2048-bit key)
- **Package ID:** `com.cleana.community`
- **Version:** `1.0.0` (`versionCode: 1`)
- **Min / Target / Compile SDK:** Android 7.0 (`minSdk 24`) / Android 15 (`targetSdk 35`) / `compileSdk 36`

## Key Modules (26 Connected Screens)

- **Public & Auth:** `index.html`, `auth.html`, `sitemap.html`
- **Campaign Management:** `campaigns.html`, `campaign-details.html`, `register-campaign.html`, `search.html`, `schedule.html`
- **Volunteer & Task Operations:** `register-volunteer.html`, `volunteers.html`, `tasks.html`, `attendance.html`, `checklist.html`
- **Coimbatore Colleges NSS Hub:** `colleges.html` (KPRCAS featured #1 first, 16 colleges total) & `college-dashboard.html?college=<id>`
- **Community & Awareness:** `notifications.html`, `announcements.html`, `report.html`, `gallery.html`, `feedback.html`, `recycling.html`
- **Dashboards & Reports:** `dashboard.html`, `admin.html`, `waste-tracker.html`, `progress.html`, `campaign-report.html`

## Android Build Setup

The native Android project lives in [`android-app/`](android-app/) and bundles all 26 HTML/CSS/JS screens and assets offline under `android-app/app/src/main/assets/www/`.

To rebuild signed releases locally, create `android-app/keystore.properties` (gitignored) with:

```properties
storeFile=/path/to/your-release.jks
storePassword=YOUR_STORE_PASSWORD
keyAlias=YOUR_KEY_ALIAS
keyPassword=YOUR_KEY_PASSWORD
```

And `android-app/local.properties` (gitignored) with `sdk.dir=...`, then run `gradle assembleRelease bundleRelease` inside `android-app/`.
