// v1.15.0 economy configuration. The separate release flag in geoShop.js
// remains off until browser, save, push and regression tests are complete.
const levels = (...values) => Object.freeze(values);
export const GEO_POLICY = Object.freeze({
  enabled: true,
  renewableIncome: true,
  scorePerGeo: 30,
  maxPackGeo: 15,
  achievementRewards: Object.freeze({
    common: 25, uncommon: 50, rare: 100, epic: 200, legendary: 400, mythic: 800,
  }),
  prices: Object.freeze({
    storage: levels(300, 600, 1100, 1800, 2800),
    regeneration: levels(500, 900, 1600, 2600, 4000),
    "geo-magnet": levels(500, 900, 1500, 2400, 3600),
    duration: levels(300, 600, 1000, 1600, 2400),
    "lesser-fortune": 75, "greater-fortune": 150, "kings-fortune": 125,
    "eternal-fortune": 250, "collectors-blessing": 200, "epic-resonance": 100,
    "instant-pack": 50, "pack-bundle": 135, restoration: 350,
    "swift-blessing": 75, "rapid-regeneration": 250,
    "temporal-ascension": 900, "eternal-hourglass": 2500,
    "merchants-blessing": 15, "kings-bounty": 50,
  }),
  purchaseCooldownMs: Object.freeze({
    "merchants-blessing": 7 * 86400000, "kings-bounty": 7 * 86400000,
  }),
});
