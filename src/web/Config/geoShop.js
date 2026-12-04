import { MERCHANT_LEGACY_ENABLED, MERCHANT_ITEMS } from "./merchantLegacy.js";
// Item effects; production pricing is defined separately in geoPolicy.js.
const upgrade = (id, name, values, conditional = false) =>
  Object.freeze({ id, name, kind: "upgrade", values: Object.freeze(values), conditional, price: null });
const item = (id, name, group, rarity, effect, conditional = false) =>
  Object.freeze({ id, name, kind: "consumable", group, rarity, effect: Object.freeze(effect), conditional, price: null });

export const SHOP_ITEMS = Object.freeze([
  upgrade("storage", "Expanded Storage", [5, 6, 7, 8, 9, 10]),
  upgrade("regeneration", "Swift Regeneration", [720, 690, 660, 630, 600, 570]),
  upgrade("geo-magnet", "Geo Magnet", [0, 5, 10, 15, 20, 25], true),
  upgrade("duration", "Enduring Blessing", [0, 10, 20, 30, 40, 50]),
  item("lesser-fortune", "Lesser Fortune", "fortune", "rare", { packs: 3, weight: 1.25, target: "high" }),
  item("greater-fortune", "Greater Fortune", "fortune", "epic", { packs: 3, weight: 1.5, target: "high" }),
  item("kings-fortune", "King's Fortune", "fortune", "legendary", { packs: 1, weight: 2, target: "high" }),
  item("eternal-fortune", "Eternal Fortune", "fortune", "mythic", { packs: 1, weight: 3, target: "high" }),
  item("collectors-blessing", "Collector's Blessing", "fortune", "legendary", { packs: 3, selection: 2 }),
  item("epic-resonance", "Epic Resonance", "fortune", "epic", { packs: 3, weight: 2, target: "epic" }),
  item("instant-pack", "Instant Pack", "restore", "uncommon", { restore: 1 }),
  item("pack-bundle", "Pack Bundle", "restore", "rare", { restore: 3 }),
  item("restoration", "Restoration", "restore", "epic", { restore: "full" }),
  item("swift-blessing", "Swift Blessing", "regeneration", "rare", { speed: 1.5, minutes: 30 }),
  item("rapid-regeneration", "Rapid Regeneration", "regeneration", "epic", { speed: 2, minutes: 60 }),
  item("temporal-ascension", "Temporal Ascension", "regeneration", "legendary", { speed: 3, minutes: 120 }),
  item("eternal-hourglass", "Eternal Hourglass", "regeneration", "mythic", { speed: 2, minutes: 720 }),
  item("merchants-blessing", "Merchant's Blessing", "geo", "rare", { packs: 5, income: 1.5 }, true),
  item("kings-bounty", "King's Bounty", "geo", "legendary", { packs: 10, income: 2 }, true),
]);

export function getShopItem(id) {
  return SHOP_ITEMS.find(entry => entry.id === id) ?? (MERCHANT_LEGACY_ENABLED ? MERCHANT_ITEMS.find(entry => entry.id === id) ?? null : null);
}
export const isGeoMode = mode => mode === "normal";
// v1.15.0 release candidate: enabled on this branch; main remains unchanged until merge.
export const GEO_SHOP_ENABLED = true;
