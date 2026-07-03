# Publish Guide to Germany on Google Play

This project is a **native Android app** built with [Capacitor](https://capacitorjs.com/) — your React UI runs inside a real Android WebView, packaged as an APK/AAB for the Play Store.

## Prerequisites

1. **Node.js 18+** (already used for web dev)
2. **Android Studio** — [developer.android.com/studio](https://developer.android.com/studio)
3. **JDK 17** (bundled with Android Studio)
4. **Google Play Developer account** — $25 one-time fee

## One-time setup

```bash
npm install
npm run build
npx cap add android    # only if android/ folder missing
npx cap sync android
```

Open the native project:

```bash
npm run cap:android
```

Android Studio opens the `android/` project.

## Test on a phone or emulator

1. In Android Studio: **Run** ▶ (green play button)
2. Or from terminal (device/emulator connected):

```bash
npm run cap:run:android
```

## Build for Play Store (AAB)

Google Play requires an **Android App Bundle** (`.aab`), not APK.

### 1. Create a signing key (once)

```bash
keytool -genkey -v -keystore guide-to-germany-release.keystore -alias guidetogermany -keyalg RSA -keysize 2048 -validity 10000
```

Store the keystore and passwords safely — **you cannot update the app without them**.

### 2. Configure signing in Android Studio

- **Build → Generate Signed Bundle / APK**
- Choose **Android App Bundle**
- Select your keystore
- Build variant: **release**

Output: `android/app/release/app-release.aab`

### 3. Play Console checklist

| Item | Value |
|------|--------|
| App name | Guide to Germany |
| Package name | `com.guidetogermany.app` |
| Category | Travel & Local or Education |
| Privacy policy URL | Required (host a simple page — no user accounts, data stays on device) |
| Data safety | Declare: documents stored locally, encrypted on device; no data sent to server |
| Content rating | Complete questionnaire |
| Screenshots | Phone 1080×1920 minimum (4–8 shots) |
| Feature graphic | 1024×500 |

Upload the `.aab` under **Production → Create new release**.

## After code changes

Always rebuild web assets before syncing:

```bash
npm run cap:sync
```

Then rebuild in Android Studio or run `cap:run:android` again.

## iOS / App Store (optional later)

```bash
npm install @capacitor/ios
npx cap add ios
npm run cap:sync
npx cap open ios
```

Requires Mac + Xcode + Apple Developer account ($99/year).

## App identity

| Field | Value |
|-------|--------|
| App ID | `com.guidetogermany.app` |
| Display name | Guide to Germany |
| Version | `1.0.0` (update in `android/app/build.gradle` for each release) |

## Notes

- Document vault uses **IndexedDB + encryption on device** — works offline in the native app.
- No backend required for Play Store review if you declare local-only storage correctly.
- Replace default launcher icons in `android/app/src/main/res/mipmap-*` before publishing (use [Android Asset Studio](https://romannurik.github.io/AndroidAssetStudio/icons-launcher.html)).
