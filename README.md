# HK Gacha (React Native / Expo Go)

React Native port of *Hollow Knight & Silksong Gacha* v1.19.3, built from the Definitive Manifesto.

## Implemented
- 1,082-card catalogue (370/250/210/155/84/13 by rarity, revision `1082-c020ab1e`), 101 regional themes
- 8-card packs sampled with replacement; rarity roll then card roll
- Adaptive `progressive-v1` rarity redistribution, Fortune's Legacy, Collector's Instinct
- Normal mode: 5-pack storage, 12 min regen, Geo income tiers, 5 permanent upgrades, pack history
- Endless mode: separate save, unlimited packs, no Geo
- Scoring (10/20/40/80/200/500), personal best, per-rarity reveal stats, theme progress
- Local persistence (AsyncStorage) per mode

Not yet ported: consumables, achievements, soundtrack, theme appearance skins, notifications.

## Setup
```bash
cd hk-gacha
npm install
npx expo install --fix     # align deps with your Expo SDK
npx expo start             # scan the QR code with Expo Go
npm test                   # engine tests (node >= 20)
```
Install the **Expo Go** app on your phone (same Wi-Fi as your computer). Use `npx expo start --tunnel` if the QR code can't connect.

Fan project, not affiliated with Team Cherry.
