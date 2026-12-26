# PUZZLE STUDIO — Cross-platform Kitchen Design Lab

Persian RTL kitchen-design application built with React, TypeScript, Three.js and React Three Fiber. The same application code is delivered as:

1. **Installable Web App (PWA):** Android, iPhone/iPad, Windows, macOS, Linux and ChromeOS through supported modern browsers.
2. **Android application:** Capacitor native project, built as APK/AAB with Android Studio.
3. **iOS application:** Capacitor native project, built as IPA with Xcode on macOS.

## Requirements

- Node.js 20+
- Android native build: Android Studio + Android SDK
- iOS native build: macOS + Xcode (Apple requirement)

## Run and build the web/PWA version

```bash
npm install
npm run dev
npm run build
npm run preview
```

Deploy the `dist/` folder to an HTTPS host. The service worker caches the app shell for repeat/offline launches. For best browser compatibility, create PNG app icons (192×192 and 512×512) from the supplied SVG brand placeholders before store submission.

## Android native app

```bash
npm install
npx cap add android
npm run cap:sync
npm run android:open
```

In Android Studio, use **Build > Generate Signed Bundle / APK** to create a signed APK or Play Store AAB. Configure the signing key and app-store metadata before release.

## iOS native app

Run these commands on a Mac with Xcode installed:

```bash
npm install
npx cap add ios
npm run cap:sync
npm run ios:open
```

In Xcode, set the Team, Bundle Identifier, signing and deployment target, then Archive and distribute through TestFlight/App Store. An iOS IPA cannot be built on Windows or Linux because Apple's toolchain requires macOS/Xcode.

## Updating all targets

After changing React/Three.js code:

```bash
npm run cap:sync
```

This rebuilds the web assets and synchronizes them into the Android/iOS native projects. PWA deployments receive the new `dist/` build when redeployed.

## Current scope and release caveats

- Responsive RTL interface, procedural 3D cabinet scene, customization controls, local project save/load and concept exports are in the inherited prototype.
- PWA manifest, offline app-shell caching, safe-area/mobile viewport handling and Capacitor Android/iOS configuration are now included.
- **This archive is source code, not installed store applications.** APK/AAB/IPA binaries still need to be built and signed in the platform-specific toolchains.
- Cross-platform packaging does not make the current design engine production-ready: the SVG elevation is conceptual, geometry is illustrative, and no manufacturing drawings, authenticated cloud sync, AI photo redesign or production quotation backend is included yet.
- Validate touch gestures, GPU performance, file export and WebGL support on representative low/mid/high-end devices before public release.
- The current service worker caches same-origin app assets; large 3D assets should be versioned and cached deliberately as they are added.
