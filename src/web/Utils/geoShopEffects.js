import { getShopItem, isGeoMode } from "../Config/geoShop.js";

const upgradeValue = (id, level) => {
  const values = getShopItem(id).values;
  return values[Number.isInteger(level) && level >= 0 && level < values.length ? level : 0];
};

export function packCapacity(mode, levels = {}) {
  return upgradeValue("storage", isGeoMode(mode) ? levels.storage : 0);
}
export function regenerationMs(mode, levels = {}) {
  return upgradeValue("regeneration", isGeoMode(mode) ? levels.regeneration : 0) * 1000;
}
export function timedBoosterDurationMs(mode, id, levels = {}) {
  const item = getShopItem(id);
  if (!isGeoMode(mode) || item?.group !== "regeneration") return 0;
  return Math.round(item.effect.minutes * 60000 * (100 + upgradeValue("duration", levels.duration)) / 100);
}

// Input must be the output of the existing adaptive rarity calculation.
// No booster (or Endless) returns the original reference, preserving exact rates.
export function applyFortune(mode, rarities, activeId) {
  const item = getShopItem(activeId);
  if (!isGeoMode(mode) || item?.group !== "fortune" || !item.effect.weight) return rarities;
  const adjusted = rarities.map(rarity => {
    const matches = item.effect.target === "high"
      ? rarity.id === "legendary" || rarity.id === "mythic"
      : rarity.id === item.effect.target;
    return { ...rarity, weight: rarity.weight * (matches ? item.effect.weight : 1) };
  });
  const total = adjusted.reduce((sum, rarity) => sum + rarity.weight, 0);
  if (!Number.isFinite(total) || total <= 0) return rarities;
  return adjusted.map(rarity => ({ ...rarity, probability: rarity.weight / total }));
}

// Selection weighting only within the selected rarity. Never forces a new card.
export function selectionWeight(mode, activeId, cardId, collectedIds) {
  const item = getShopItem(activeId);
  return isGeoMode(mode) && item?.group === "fortune" && item.effect.selection
    && !collectedIds.has(cardId) ? item.effect.selection : 1;
}

// Consume a charge only after the caller successfully commits a new pack.
// This pure helper must not be called for rerenders or reveal events.
export function consumePackCharge(mode, active) {
  const item = getShopItem(active?.id);
  if (!isGeoMode(mode) || !item?.effect.packs || !Number.isInteger(active.remaining)
    || active.remaining < 1 || active.remaining > item.effect.packs) return active;
  return active.remaining === 1 ? null : { ...active, remaining: active.remaining - 1 };
}

export function restorationAmount(mode, itemId, available, levels = {}) {
  const item = getShopItem(itemId);
  const capacity = packCapacity(mode, levels);
  if (!isGeoMode(mode) || item?.group !== "restore" || !Number.isInteger(available)
    || available < 0 || available >= capacity) return 0;
  const free = capacity - available;
  return item.effect.restore === "full" ? free : free >= item.effect.restore ? item.effect.restore : 0;
}

// Integrate elapsed regeneration work across a single booster window.
// Inputs are epoch milliseconds; result is milliseconds of base-speed work.
// Caller must stop banking work at full storage and reset the work checkpoint
// when upgrade levels change or a booster is replaced.
export function regenerationWorkMs(mode, from, to, booster = null) {
  if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from) return 0;
  const elapsed = to - from;
  const item = getShopItem(booster?.id);
  if (!isGeoMode(mode) || item?.group !== "regeneration"
    || !Number.isFinite(booster.startedAt) || !Number.isFinite(booster.expiresAt)
    || booster.expiresAt <= booster.startedAt) return elapsed;
  const overlap = Math.max(0, Math.min(to, booster.expiresAt) - Math.max(from, booster.startedAt));
  return elapsed + overlap * (item.effect.speed - 1);
}
