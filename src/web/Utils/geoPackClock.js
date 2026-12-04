import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import { specialExchangeResult, isSpecialMerchantItem } from "./merchantSpecial.js";
import { getShopItem } from "../Config/geoShop.js";
import { validGeoState, purchaseShopItem, activateConsumable, UNPRICED_GEO_POLICY } from "./geoEconomy.js";
import { packCapacity, regenerationMs, regenerationWorkMs } from "./geoShopEffects.js";

const time = value => Number.isSafeInteger(value) && value >= 0;

// The existing lastRegenTime becomes a settled checkpoint in Geo saves.
// Fractional work is stored separately, in base-speed milliseconds. Legacy
// saves have no remainder, so their original timestamp remains meaningful.
export function validGeoClock(progress, mode) {
  if (!progress || typeof progress !== "object") return false;
  if (mode !== "normal" || !Object.hasOwn(progress, "geo"))
    return !Object.hasOwn(progress, "regenWorkMs");
  if (!validGeoState(mode, progress.geo)) return false;
  const capacity = packCapacity(mode, progress.geo.levels);
  const interval = regenerationMs(mode, progress.geo.levels);
  const work = progress.regenWorkMs ?? 0;
  if (!Number.isInteger(progress.availablePacks) || progress.availablePacks < 0
    || progress.availablePacks > capacity || !Number.isFinite(work) || work < 0
    || work >= interval || !Number.isSafeInteger(work * 2)) return false;
  return progress.availablePacks === capacity
    ? progress.lastRegenTime === null && work === 0
    : time(progress.lastRegenTime);
}

function isGeoClock(progress, mode) {
  return mode === "normal" && !!progress?.geo && validGeoClock(progress, mode);
}

export function settleGeoPacks(progress, mode, now) {
  if (!isGeoClock(progress, mode) || !time(now)) return progress;
  const capacity = packCapacity(mode, progress.geo.levels);
  if (progress.availablePacks === capacity || now < progress.lastRegenTime) return progress;
  const interval = regenerationMs(mode, progress.geo.levels);
  const work = (progress.regenWorkMs ?? 0) + regenerationWorkMs(mode, progress.lastRegenTime, now, progress.geo.active.regeneration);
  const gained = Math.floor(work / interval);
  const availablePacks = Math.min(capacity, progress.availablePacks + gained);
  const full = availablePacks === capacity;
  const remainder = full ? 0 : work - gained * interval;
  const checkpoint = full ? null : now;
  if (availablePacks === progress.availablePacks && remainder === (progress.regenWorkMs ?? 0)
    && checkpoint === progress.lastRegenTime) return progress;
  return { ...progress, availablePacks, lastRegenTime: checkpoint, regenWorkMs: remainder };
}

// Invert the piecewise work curve. A booster can begin or expire before the
// next pack is ready; deadlines are rounded up to the next integer ms.
export function nextGeoPackAt(progress, mode) {
  if (!isGeoClock(progress, mode)) return null;
  if (progress.availablePacks === packCapacity(mode, progress.geo.levels)) return null;
  let at = progress.lastRegenTime;
  let need = regenerationMs(mode, progress.geo.levels) - (progress.regenWorkMs ?? 0);
  const boost = progress.geo.active.regeneration;
  if (boost && at < boost.expiresAt) {
    if (at < boost.startedAt) {
      const plain = boost.startedAt - at;
      if (need <= plain) return Math.ceil(at + need);
      need -= plain;
      at = boost.startedAt;
    }
    const speed = getShopItem(boost.id).effect.speed;
    const boostedWork = (boost.expiresAt - at) * speed;
    if (need <= boostedWork) return Math.ceil(at + need / speed);
    need -= boostedWork;
    at = boost.expiresAt;
  }
  return Math.ceil(at + need);
}

// Use only when generating a new pack in the same atomic progress commit.
// This helper changes inventory count and clock, not the pack counter or
// fortune charges; the generation transaction owns those fields.
export function spendGeoPack(progress, mode, now) {
  if (!isGeoClock(progress, mode) || !time(now)
    || (progress.lastRegenTime !== null && now < progress.lastRegenTime)) return null;
  const state = settleGeoPacks(progress, mode, now);
  if (state.availablePacks === 0) return null;
  const full = state.availablePacks === packCapacity(mode, state.geo.levels);
  return { ...state, availablePacks: state.availablePacks - 1,
    lastRegenTime: full ? now : state.lastRegenTime, regenWorkMs: full ? 0 : state.regenWorkMs ?? 0 };
}

const rejected = (progress, reason) => ({ ok: false, progress, reason });
function canTransact(progress, mode, now) {
  return isGeoClock(progress, mode) && time(now)
    && (progress.lastRegenTime === null || now >= progress.lastRegenTime)
    && (!progress.geo.active.regeneration || now >= progress.geo.active.regeneration.startedAt);
}

// Purchase and clock transition are one pure operation. A storage upgrade
// creates empty space, not a free pack. Preserve already earned work when
// shortening the interval; if it crosses the new threshold, grant that pack.
export function purchaseWithClock(progress, mode, request, now, policy = UNPRICED_GEO_POLICY, context=null) {
  if (!canTransact(progress, mode, now)) return rejected(progress, "invalid-clock");
  const settled = settleGeoPacks(progress, mode, now);
  const result = purchaseShopItem(mode, settled.geo, { ...request, now }, policy, {...context,progress:settled});
  if (!result.ok) return rejected(progress, result.reason);
  const capacity = packCapacity(mode, result.state.levels);
  const interval = regenerationMs(mode, result.state.levels);
  const work = settled.regenWorkMs ?? 0;
  const gained = Math.floor(work / interval);
  const availablePacks = Math.min(capacity, settled.availablePacks + gained);
  const full = availablePacks === capacity;
  return { ok: true, amount: result.amount, progress: { ...settled, geo: result.state,
    availablePacks, lastRegenTime: full ? null : now, regenWorkMs: full ? 0 : work - gained * interval } };
}

// Never accept a UI-supplied "settled" timestamp or pack count. Derive both
// from the same progress record, then apply restoration and item consumption
// together. Retain fractional work unless storage becomes full.
export function activateWithClock(progress, mode, request, now, policy = UNPRICED_GEO_POLICY, context=null) {
  if (!canTransact(progress, mode, now)) return rejected(progress, "invalid-clock");
  const settled = settleGeoPacks(progress, mode, now);
  const item=getShopItem(request.itemId);
  if(MERCHANT_LEGACY_ENABLED&&isSpecialMerchantItem(item)&&settled.pack.some((_,i)=>!settled.revealed.includes(i)))return rejected(progress,"unfinished-pack");
  if(MERCHANT_LEGACY_ENABLED&&item?.group==="exchange"&&settled.geo.merchantPack)return rejected(progress,"booster-active");
  const exchange=MERCHANT_LEGACY_ENABLED&&item?.group==="exchange"?specialExchangeResult(settled,item,request,context):null;
  if(item?.group==="exchange"&&!exchange)return rejected(progress,"invalid-exchange");
  const result = activateConsumable(mode, settled.geo, { ...request, now,
    regenerationSettledAt: now, availablePacks: settled.availablePacks }, policy, {...context,progress:settled,exchangeVerified:!!exchange});
  if (!result.ok) return rejected(progress, result.reason);
  const availablePacks = settled.availablePacks + result.restoredPacks;
  const full = availablePacks === packCapacity(mode, result.state.levels);
  const geo=exchange?{...result.state,duplicateLedger:exchange.ledger}:result.state;
  return { ok: true, restoredPacks: result.restoredPacks, ...(exchange?{card:exchange.card,isNew:exchange.isNew}:{}), progress: { ...settled, geo,
    ...(exchange?.isNew?{collectedIds:[...settled.collectedIds,exchange.card.id]}:{}),
    availablePacks, lastRegenTime: full ? null : now, regenWorkMs: full ? 0 : settled.regenWorkMs ?? 0 } };
}

// Build the finite schedule from the exact clock, including booster expiry.
// No wallet, inventory or personal data is sent to the push server.
export function makeGeoNotificationSchedule(progress, now) {
  if (!isGeoClock(progress, "normal") || !time(now)) return null;
  let state = settleGeoPacks(progress, "normal", now);
  const capacity = packCapacity("normal", state.geo.levels);
  const available = state.availablePacks;
  const deadlines = [];
  while (state.availablePacks < capacity) {
    const deadline = nextGeoPackAt(state, "normal");
    if (!time(deadline) || deadlines.length >= 10) return null;
    const next = settleGeoPacks(state, "normal", deadline);
    if (next.availablePacks !== state.availablePacks + 1) return null;
    deadlines.push(deadline);
    state = next;
  }
  return { version: 2, capacity, available, deadlines, nextAt: deadlines[0] ?? null };
}
