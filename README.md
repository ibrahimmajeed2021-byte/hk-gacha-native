# HK Gacha — Native

React Native (Expo) port of the Hollow Knight & Silksong Gacha web game. Same themes, art, logic, music, and notifications.

## Run in Expo Go

```bash
git clone https://github.com/ibrahimmajeed2021-byte/hk-gacha-native.git
cd hk-gacha-native
npm install
npx expo install --fix
npx expo start -c      # scan the QR code with Expo Go
```

## Notes
- Soundtrack streams from the public gacha API, so it needs a connection. Sound effects are bundled.
- Notifications are local (scheduled per pack regeneration). Full behaviour needs a development build; remote push is unsupported in Expo Go on Android.
- Web game logic lives in `src/web` (copied verbatim); browser APIs are shimmed in `src/shims`.

## Publish
1. Change `ios.bundleIdentifier` and `android.package` in `app.json` (currently `com.ibrahimmajeed.hkgacha`).
2. `npx eas-cli@latest login`
3. `npx eas-cli@latest build -p ios --profile production` (or `-p android`; `--profile preview` gives an APK)
4. `npx eas-cli@latest submit -p ios` (or android)

Requires an Apple Developer account (iOS) and a Google Play Console account (Android).

## Checks
```bash
npm test
npx expo lint
npx expo-doctor
```
