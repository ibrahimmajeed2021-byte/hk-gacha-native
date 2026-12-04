import { SHOP_ITEMS } from "../Config/geoShop.js";
import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import { freshGeoState, validGeoState } from "./geoEconomy.js";
import { packCapacity } from "./geoShopEffects.js";
import { validGeoClock } from "./geoPackClock.js";

export const GEO_BACKUP_VERSION = MERCHANT_LEGACY_ENABLED ? 6 : 5;
export const LEGACY_BACKUP_VERSIONS = Object.freeze([2, 3, 4]);

// The wallet is part of the Normal save, never an independently merged record.
// Legacy packs (including an unfinished pack) are excluded from retroactive
// pack income. Previously unlocked achievement rewards are reconciled later.
export function prepareGeoProgress(progress, mode) {
  if (mode === "endless") {
    if (!validGeoProgress(progress, mode)) throw new Error("Endless saves cannot contain Geo.");
    return progress;
  }
  if (mode !== "normal") throw new Error("Invalid game mode.");
  if (!Number.isSafeInteger(progress.packsOpened) || progress.packsOpened < 0)
    throw new Error("Invalid pack counter.");
  if (!Object.hasOwn(progress, "geo")) {
    if (!validGeoClock(progress, mode)) throw new Error("Invalid legacy clock.");
    const next = { ...progress, geo: freshGeoState(mode, progress.packsOpened), regenWorkMs: 0 };
    if (!validGeoClock(next, mode)) throw new Error("Invalid pack clock.");
    return next;
  }
  if (!validGeoProgress(progress, mode, true)) throw new Error("Invalid saved Geo data.");
  return progress;
}

// Strict validation; invalid wallets must not be replaced with a zero balance.
// The full progress validator separately checks the actual pack and card arrays.
export function validGeoProgress(progress, mode, required = false) {
  if (!progress || typeof progress !== "object") return false;
  if (mode === "endless") return !Object.hasOwn(progress, "geo") && validGeoClock(progress, mode);
  if (mode !== "normal") return false;
  if (!Object.hasOwn(progress, "geo")) return !required && validGeoClock(progress, mode);
  const geo = progress.geo;
  if (!validGeoState(mode, geo) || !Number.isSafeInteger(progress.packsOpened)
    || geo.lastGeneratedPack !== progress.packsOpened || !validGeoClock(progress, mode)) return false;
  if (Array.isArray(progress.pack)&&progress.pack.length===10&&!MERCHANT_LEGACY_ENABLED)return false;
  if (geo.packIncome !== null && (!Array.isArray(progress.pack) || progress.pack.length === 0))
    return false;
  return true;
}

export function savedPackCapacity(progress, mode) {
  return packCapacity(mode, progress?.geo?.levels);
}

export function validGeoBackup(backup, mode) {
  if (!backup || backup.mode !== mode) return false;
  if (LEGACY_BACKUP_VERSIONS.includes(backup.version))
    return validGeoProgress(backup.progress, mode) && !Object.hasOwn(backup.progress, "geo");
  if(MERCHANT_LEGACY_ENABLED&&backup.version===5){
    const g=backup.progress?.geo;
    if(!g||["merchantHistory","merchantCoupon","premiumUsed","merchantTargets","merchantPack","duplicateLedger","lastMerchantRefund"].some(k=>Object.hasOwn(g,k))||Object.hasOwn(g.active??{},"collection"))return false;
    if(backup.progress.pack?.length===10||backup.progress.personalBest?.rarities?.length===10||backup.progress.packHistory?.some(r=>r.cards?.length===10))return false;
    const original=new Set(SHOP_ITEMS.map(i=>i.id));
    if([...Object.keys(g.levels??{}),...Object.keys(g.inventory??{}),...Object.keys(g.lastPurchasedAt??{}),...Object.values(g.active??{}).filter(Boolean).map(a=>a.id)].some(id=>!original.has(id)))return false;
    if(Object.values(g.active??{}).some(a=>a&&Object.hasOwn(a,"retained"))||backup.progress.scoreStats?.bestScore>4000)return false;
    return mode==="normal"&&validGeoProgress(backup.progress,mode,true);
  }
  return backup.version === GEO_BACKUP_VERSION && mode === "normal"
    && validGeoProgress(backup.progress, mode, true);
}

// No merging with the current wallet: restoring an older snapshot replaces
// the collection, counters, receipts, upgrades and wallet together.
export function restoreGeoBackup(backup, mode) {
  if (!validGeoBackup(backup, mode)) throw new Error("Invalid Geo backup.");
  return prepareGeoProgress(backup.progress, mode);
}
