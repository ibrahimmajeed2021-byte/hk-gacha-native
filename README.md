# HK Gacha Native

React Native (Expo) port of the Hollow Knight & Silksong Gacha web game (v1.19.3).
The web app's game logic (`src/web`) is copied unchanged and runs on a small browser shim
(`src/shims`), so progress, drop rates, economy and themes behave identically. The catalogue is bundled
in `src/api-data`, so the app works offline. The UI is being rebuilt screen by screen.

## Run

```bash
git clone https://github.com/ibrahimmajeed2021-byte/hk-gacha-native
cd hk-gacha-native
npm install
npx expo start
```

Scan the QR code with Expo Go. Run `npm test` for the logic smoke test.

## Port status

| Screen | Status |
| --- | --- |
| Theme system (tokens, equip, unlocks) | Done (flat colours; gradients/art in progress) |
| Home | Done |
| Navigation (bottom tabs) | Done |
| Packs, Endless, Collection, Shop, History, Rewards, Achievements, Themes, Settings, How to Play | Placeholder |
| Audio, reveal animations, notifications | Pending |
