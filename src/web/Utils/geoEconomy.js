import { isSpecialMerchantItem, needsBoundRarity, specialMerchantRarity, specialPurchaseGuard, specialActivationGuard, specialConsumedFields } from "./merchantSpecial.js";
import { getShopItem, isGeoMode, SHOP_ITEMS } from "../Config/geoShop.js";
import { MERCHANT_LEGACY_ENABLED, MERCHANT_ITEMS } from "../Config/merchantLegacy.js";
import { merchantPurchasePrice, merchantPremiumAllowed, merchantPremiumGroup } from "../Config/merchantBalance.js";
import { GEO_POLICY } from "../Config/geoPolicy.js";
import { geoIncomeProgress, incomeTierAt, progressionPrice } from "./geoProgression.js";
import { validMerchantRuntime, validMerchantCharge, resolveMerchantTarget, consumeMerchantCharge } from "./merchantRuntime.js";
import { validMerchantHistory, recordMerchantPurchase, recordMerchantActivation } from "./merchantProgress.js";
import { consumePackCharge, restorationAmount, timedBoosterDurationMs } from "./geoShopEffects.js";

// Pure, versioned Normal-only draft state. Store with Normal progress in a
// single commit in the future; do not write a separate localStorage balance.
export const GEO_STATE_VERSION = 1;
const isAmount = value => Number.isSafeInteger(value) && value >= 0;
const isId = value => typeof value === "string" && value.length > 0 && value.length <= 200;
const isRecord = value => !!value && typeof value === "object" && !Array.isArray(value);
const uniqueIds = values => Array.isArray(values) && values.every(isId) && new Set(values).size === values.length;
const own = (record, key) => Object.hasOwn(record, key) ? record[key] : undefined;

export function freshGeoState(mode, completedPackFloor = 0) {
  if (!isGeoMode(mode)) return null;
  if (!isAmount(completedPackFloor)) throw new Error("Invalid pack reward checkpoint");
  return {
    version: GEO_STATE_VERSION,
    balance: 0,
    earned: 0,
    spent: 0,
    claimedAchievements: [],
    achievementEarned: 0,
    lastRewardedPack: completedPackFloor,
    purchaseReceipts: [],
    lastPurchasedAt: {},
    levels: {},
    inventory: {},
    activationReceipts: [],
    active: { fortune: null, geo: null, regeneration: null },
    lastGeneratedPack: completedPackFloor,
    packIncome: null,
    welcome: null,
    lastPackReward: null,
    legacyHistoryReward: { through: completedPackFloor, count: null, credited: null },
  };
}

const activeGroups = ["fortune", "geo", "regeneration"];
function validActive(state) {
  const groups = MERCHANT_LEGACY_ENABLED && Object.hasOwn(state.active??{},"collection") ? [...activeGroups,"collection"] : activeGroups;
  if (!isRecord(state.active) || Object.keys(state.active).length !== groups.length) return false;
  return groups.every(group => {
    if (!Object.hasOwn(state.active, group)) return false;
    const effect = state.active[group];
    if (effect === null) return true;
    const item = getShopItem(effect?.id);
    if (item?.group !== group) return false;
    if (group === "regeneration") {
      return isAmount(effect.startedAt) && isAmount(effect.expiresAt)
        && effect.expiresAt > effect.startedAt
        && effect.expiresAt - effect.startedAt <= item.effect.minutes * 90000;
    }
    return validMerchantCharge(effect,group);
  });
}
function validPackIncome(state) {
  if (state.packIncome === null) return true;
  const income = state.packIncome;
  return isRecord(income) && income.sequence === state.lastGeneratedPack
    && income.sequence > state.lastRewardedPack
    && [0, 5, 10, 15, 20, 25].includes(income.magnetPercent)
    && [100, 150, 200].includes(income.boosterPercent)
    && (income.incomeTier===undefined||!!incomeTierAt(income.incomeTier));
}
function validLegacyHistoryReward(state) {
  const marker = state.legacyHistoryReward;
  return isRecord(marker) && isAmount(marker.through) && marker.through <= state.lastRewardedPack
    && ((marker.count === null && marker.credited === null)
      || (isAmount(marker.count) && marker.count <= Math.min(500, marker.through)
        && isAmount(marker.credited) && marker.credited <= state.earned));
}
function validWelcome(state) {
  const w = state.welcome;
  if (w === null) return true;
  return isRecord(w) && typeof w.dismissed === "boolean"
    && isAmount(w.achievementGeo) && isAmount(w.achievementCount)
    && w.achievementCount <= state.claimedAchievements.length
    && isAmount(w.packGeo) && w.packGeo === state.legacyHistoryReward.credited
    && isAmount(w.packCount) && w.packCount === state.legacyHistoryReward.count
    && Number.isSafeInteger(w.achievementGeo + w.packGeo)
    && w.achievementGeo + w.packGeo <= state.earned;
}
function validLastPackReward(state) {
  const r = state.lastPackReward;
  return r === null || (isRecord(r) && isAmount(r.sequence) && r.sequence > state.legacyHistoryReward.through
    && r.sequence === state.lastRewardedPack && isAmount(r.amount) && r.amount <= state.earned
    && (r.incomeTier===undefined||!!incomeTierAt(r.incomeTier)));
}
export function validGeoState(mode, state) {
  if (!isGeoMode(mode)) return state === undefined || state === null;
  if (!isRecord(state) || state.version !== GEO_STATE_VERSION
    || ![state.balance, state.earned, state.spent, state.lastRewardedPack, state.achievementEarned].every(isAmount)
    || state.earned - state.spent !== state.balance || state.achievementEarned > state.earned
    || !uniqueIds(state.claimedAchievements) || !uniqueIds(state.purchaseReceipts)
    || !isRecord(state.levels) || !isRecord(state.inventory)
    || !isRecord(state.lastPurchasedAt) || !Object.entries(state.lastPurchasedAt).every(([id, at]) => (getShopItem(id)?.group === "geo" || (MERCHANT_LEGACY_ENABLED && getShopItem(id)?.cooldownDays>0)) && isAmount(at))
    || !uniqueIds(state.activationReceipts) || !validActive(state)
    || !isAmount(state.lastGeneratedPack) || state.lastGeneratedPack < state.lastRewardedPack
    || !validMerchantRuntime(state) || !validMerchantHistory(state) || !validPackIncome(state) || !validLegacyHistoryReward(state) || !validWelcome(state) || !validLastPackReward(state)) return false;
  return Object.entries(state.levels).every(([id, level]) =>
    getShopItem(id)?.kind === "upgrade" && isAmount(level) && level < getShopItem(id).values.length)
    && Object.entries(state.inventory).every(([id, count]) =>
      getShopItem(id)?.kind === "consumable" && isAmount(count) && count > 0);
}

// Intentionally disabled until an approved, immutable economy configuration
// is supplied by the future integration. Values in unit tests are fixtures.
export const UNPRICED_GEO_POLICY = Object.freeze({
  enabled: false, renewableIncome: false, achievementRewards: Object.freeze({}),
  prices: Object.freeze({}), scorePerGeo: null, maxPackGeo: null,
});

const reject = (state, reason) => ({ ok: false, state, reason });
const success = (state, amount) => ({ ok: true, state, amount });
function guard(mode, state, policy) {
  if (!isGeoMode(mode)) return "normal-only";
  if (!validGeoState(mode, state)) return "invalid-state";
  if (policy?.enabled !== true) return "economy-disabled";
  return null;
}
function credit(state, amount, fields) {
  if (!isAmount(amount) || !isAmount(state.earned + amount) || !isAmount(state.balance + amount))
    return reject(state, "invalid-amount");
  return success({ ...state, ...fields, balance: state.balance + amount, earned: state.earned + amount }, amount);
}

// Caller must supply an achievement from the actual unlocked-achievement
// engine, not from arbitrary UI input. Previously earned rewards can use the
// same path during migration; the stable achievement ID is the receipt.
// Shared read-only quote: awarding and UI previews use the same rounding and
// Scholar's Wisdom exclusions. This never credits or modifies a wallet.
export function achievementGeoQuote(state, achievement, policy = UNPRICED_GEO_POLICY) {
  if (!state || !achievement || !isId(achievement.id) || policy.enabled !== true) return null;
  const base = own(policy.achievementRewards ?? {}, achievement.rarity);
  const bonus = MERCHANT_LEGACY_ENABLED && policy===GEO_POLICY && achievement.type!=="geo-shop" && !achievement.id.startsWith("merchant-") ? (getShopItem("scholars-wisdom").values[state.levels["scholars-wisdom"]??0]??0) : 0;
  const amount = isAmount(base)?Math.floor(base*(100+bonus)/100):base;
  if (!isAmount(amount) || amount === 0) return null;
  return {base,bonusPercent:bonus,bonusGeo:amount-base,amount};
}
export function achievementGeoPreview(mode,state,achievement,policy=UNPRICED_GEO_POLICY){
  if(mode!=="normal"||!state||policy.enabled!==true||!achievement||achievement.requirementsAvailable===false)return null;
  // Historical receipt amounts were not persisted per achievement. Never
  // present a current-rate quote as the amount received in the past.
  if(state.claimedAchievements.includes(achievement.id))return {status:"credited"};
  const quote=achievementGeoQuote(state,achievement,policy);
  return quote?{...quote,status:achievement.unlocked?"pending":"preview"}:null;
}

export function rewardAchievement(mode, state, achievement, policy = UNPRICED_GEO_POLICY) {
  const error = guard(mode, state, policy);
  if (error) return reject(state, error);
  if (achievement?.unlocked !== true || !isId(achievement.id)) return reject(state, "not-unlocked");
  if (state.claimedAchievements.includes(achievement.id)) return reject(state, "already-claimed");
  const quote=achievementGeoQuote(state,achievement,policy);
  if(!quote)return reject(state,"unpriced-reward");
  const {amount}=quote;
  return credit(state, amount, { claimedAchievements: [...state.claimedAchievements, achievement.id],
    achievementEarned: state.achievementEarned + amount });
}

// Pack sequence must be the monotonically increasing Normal pack counter.
// Only award the current fully completed pack; the caller derives its score
// from the saved pack, never from a UI-provided number. Old packs are not paid.
export function rewardCompletedPack(mode, state, pack, policy = UNPRICED_GEO_POLICY) {
  const error = guard(mode, state, policy);
  if (error) return reject(state, error);
  if (policy.renewableIncome !== true) return reject(state, "pack-income-disabled");
  if (pack?.completed !== true || !isAmount(pack.sequence) || !isAmount(pack.score))
    return reject(state, "invalid-pack");
  if (pack.sequence <= state.lastRewardedPack) return reject(state, "already-claimed");
  if (!isAmount(policy.scorePerGeo) || policy.scorePerGeo === 0 || !isAmount(policy.maxPackGeo))
    return reject(state, "unpriced-reward");
  if (pack.sequence !== state.lastGeneratedPack || state.packIncome?.sequence !== pack.sequence)
    return reject(state, "missing-pack-snapshot");
  const tier=policy===GEO_POLICY?incomeTierAt(state.packIncome.incomeTier):null;
  const base = BigInt(Math.floor(pack.score / (tier?.scorePerGeo??policy.scorePerGeo)));
  const { magnetPercent, boosterPercent } = state.packIncome;
  const boosted = base * BigInt(100 + magnetPercent) * BigInt(boosterPercent) / 10000n;
  const cap = BigInt(tier?.maxPackGeo??policy.maxPackGeo);
  const amount = Number(boosted > cap ? cap : boosted);
  return credit(state, amount, { lastRewardedPack: pack.sequence, packIncome: null,
    lastPackReward: { sequence: pack.sequence, amount, ...(tier?{incomeTier:tier.percent}:{}) } });
}

export function purchaseShopItem(mode, state, request, policy = UNPRICED_GEO_POLICY, context=null) {
  const error = guard(mode, state, policy);
  if (error) return reject(state, error);
  if (!isId(request?.receipt)) return reject(state, "invalid-receipt");
  if (state.purchaseReceipts.includes(request.receipt)) return reject(state, "already-purchased");
  const item = getShopItem(request.itemId);
  if (!item) return reject(state, "unknown-item");
  if (item.conditional && policy.renewableIncome !== true) return reject(state, "unavailable-item");
  const expanded = MERCHANT_LEGACY_ENABLED && policy===GEO_POLICY;
  if(item.cooldownDays!==undefined&&!expanded)return reject(state,"unavailable-item");
  if(expanded&&isSpecialMerchantItem(item)){const reason=specialPurchaseGuard(state,item,request,context);if(reason)return reject(state,reason);}
  const rarity=expanded?specialMerchantRarity(item.id,request.rarity):null;
  const cooldown = own(policy.purchaseCooldownMs ?? {}, item.id) ?? (expanded?(item.cooldownDays??0)*86400000:0);
  const last = own(state.lastPurchasedAt, item.id);
  if (cooldown > 0) {
    if (!isAmount(request.now) || !isAmount(cooldown)) return reject(state, "invalid-time");
    if (last !== undefined && request.now - last < cooldown) return reject(state, "purchase-cooldown");
  }
  const level = own(state.levels, item.id) ?? 0;
  const count = own(state.inventory, item.id) ?? 0;
  if (expanded && cooldown>0 && item.cooldownDays>0 && (count>0 || Object.values(state.active).some(a=>a?.id===item.id&&(a.expiresAt===undefined||a.expiresAt>request.now)) || (item.id==="merchants-coupon"&&state.merchantCoupon))) return reject(state,"stock-held");
  if (item.kind === "upgrade" && level >= item.values.length - 1) return reject(state, "max-level");
  const priceEntry = own(policy.prices ?? {}, item.id);
  const ordinaryAmount = item.kind === "upgrade" ? (Array.isArray(priceEntry) ? priceEntry[level] : undefined) : priceEntry;
  const incomeCap=policy===GEO_POLICY?geoIncomeProgress(context?.cards,context?.progress?.collectedIds)?.tier.maxPackGeo??15:15;
  const normalPrice = expanded ? progressionPrice(item,merchantPurchasePrice(item.id,rarity,state.levels,false),incomeCap) : ordinaryAmount;
  const amount = expanded ? progressionPrice(item,merchantPurchasePrice(item.id,rarity,state.levels,state.merchantCoupon===true),incomeCap) : ordinaryAmount;
  const couponUsed = expanded && state.merchantCoupon===true && amount<normalPrice;
  if (!isAmount(amount) || amount === 0) return reject(state, "unpriced-item");
  if(request.expectedPrice!==undefined&&request.expectedPrice!==amount)return reject(state,"price-changed");
  if (state.balance < amount) return reject(state, "insufficient-geo");
  if (item.kind === "consumable" && !isAmount(count + 1)) return reject(state, "inventory-overflow");
  const fields = item.kind === "upgrade"
    ? { levels: { ...state.levels, [item.id]: level + 1 } }
    : { inventory: { ...state.inventory, [item.id]: count + 1 } };
  const next = { ...state, ...fields, balance: state.balance - amount, spent: state.spent + amount,
    purchaseReceipts: [...state.purchaseReceipts, request.receipt],
    lastPurchasedAt: cooldown > 0 ? { ...state.lastPurchasedAt, [item.id]: request.now } : state.lastPurchasedAt,
    ...(couponUsed?{merchantCoupon:false}:{}), ...(expanded&&needsBoundRarity(item.id)?{merchantTargets:{...state.merchantTargets,[item.id]:rarity}}:{}) };
  return success(MERCHANT_LEGACY_ENABLED ? recordMerchantPurchase(next,item.id) : next, amount);
}

// Only known, explicitly priced items can appear as purchasable later.
export function pricedShopItems(policy = UNPRICED_GEO_POLICY) {
  if (policy.enabled !== true) return [];
  if(MERCHANT_LEGACY_ENABLED&&policy===GEO_POLICY)return [...SHOP_ITEMS,...MERCHANT_ITEMS];
  return SHOP_ITEMS.filter(item => (!item.conditional || policy.renewableIncome === true)
    && own(policy.prices ?? {}, item.id) !== undefined);
}

// Pure activation: caller must persist returned state and restoration together
// with the authoritative Normal progress. Never apply a returned delta twice.
// A settled clock checkpoint prevents discarding unaccounted expired boosts.
export function activateConsumable(mode, state, request, policy = UNPRICED_GEO_POLICY, context=null) {
  const error = guard(mode, state, policy);
  if (error) return reject(state, error);
  if (!isId(request?.receipt)) return reject(state, "invalid-receipt");
  if (state.activationReceipts.includes(request.receipt)) return reject(state, "already-activated");
  const item = getShopItem(request.itemId);
  if (item?.kind !== "consumable") return reject(state, "unknown-consumable");
  if (item.conditional && policy.renewableIncome !== true) return reject(state, "unavailable-item");
  const count = own(state.inventory, item.id) ?? 0;
  if (count < 1) return reject(state, "not-owned");

  const expanded = MERCHANT_LEGACY_ENABLED && policy===GEO_POLICY;
  if(item.cooldownDays!==undefined&&!expanded)return reject(state,"unavailable-item");
  if(expanded&&!merchantPremiumAllowed(item.id,null,state.premiumUsed??{},request.now))return reject(state,"premium-cooldown");
  if(expanded&&isSpecialMerchantItem(item)){const reason=specialActivationGuard(state,item,request,context);if(reason)return reject(state,reason);if(item.group==="exchange"&&context?.exchangeVerified!==true)return reject(state,"exchange-required");}
  let restoredPacks = 0;
  let active = state.active;
  let coupon = state.merchantCoupon;
  if (item.group === "restore") {
    if (!isAmount(request.now) || request.regenerationSettledAt !== request.now)
      return reject(state, "regeneration-not-settled");
    restoredPacks = restorationAmount(mode, item.id, request.availablePacks, state.levels);
    if (!restoredPacks) return reject(state, "insufficient-storage");
  } else if (item.group === "regeneration") {
    if (!isAmount(request.now)) return reject(state, "invalid-time");
    if (active.regeneration && request.now < active.regeneration.expiresAt)
      return reject(state, "booster-active");
    if (request.regenerationSettledAt !== request.now)
      return reject(state, "regeneration-not-settled");
    const expiresAt = request.now + timedBoosterDurationMs(mode, item.id, state.levels);
    if (!isAmount(expiresAt)) return reject(state, "invalid-time");
    active = { ...active, regeneration: { id: item.id, startedAt: request.now, expiresAt } };
  } else if(expanded&&isSpecialMerchantItem(item)){
    // Special pack effects and exchanges use a separate target-bound record.
  } else if(item.group==="discount"&&expanded){
    if(coupon)return reject(state,"booster-active");
    coupon=true;
  } else if(item.group==="collection"&&expanded){
    if(active.collection)return reject(state,"booster-active");
    const target=resolveMerchantTarget(item,request,context);
    if(!target)return reject(state,"invalid-target");
    const {requiredIds,...savedTarget}=target;
    active={...active,collection:{...savedTarget,remaining:item.effect.packs}};
  } else {
    if (active[item.group]) return reject(state, "booster-active");
    active = { ...active, [item.group]: { id: item.id, remaining: item.effect.packs } };
  }
  const inventory = { ...state.inventory };
  if (count === 1) delete inventory[item.id];
  else inventory[item.id] = count - 1;
  const group=expanded?merchantPremiumGroup(item.id,null):null;
  const next = { ...state, inventory, active, activationReceipts: [...state.activationReceipts, request.receipt],
    ...(coupon!==undefined?{merchantCoupon:coupon}:{}), ...(group?{premiumUsed:{...state.premiumUsed,[group]:request.now}}:{}), ...(expanded&&isSpecialMerchantItem(item)?specialConsumedFields(state,item,request):{}) };
  // Seed history before consuming the inventory item; no lost legacy evidence.
  const tracked = MERCHANT_LEGACY_ENABLED ? recordMerchantActivation({...next,merchantHistory: recordMerchantPurchase(state,item.id).merchantHistory},item.id) : next;
  return { ok: true, state: tracked, restoredPacks };
}

// Only invoke alongside successful new-pack persistence; no reveal or render
// consumes a charge. Snapshot the Geo effect before decrementing, including
// the final charge. A pack's later reveal cannot gain a newly activated boost.
export function recordGeneratedPack(mode, state, sequence, policy = UNPRICED_GEO_POLICY, rng=Math.random, pauseFortune=false, incomeTier=null) {
  const error = guard(mode, state, policy);
  if (error) return reject(state, error);
  if (!isAmount(sequence) || sequence !== state.lastGeneratedPack + 1)
    return reject(state, "invalid-pack-sequence");
  if (state.packIncome !== null) return reject(state, "previous-pack-unrewarded");
  const geo = policy.renewableIncome === true ? state.active.geo : null;
  const item = getShopItem(geo?.id);
  const packIncome = policy.renewableIncome === true ? {
    sequence,
    magnetPercent: getShopItem("geo-magnet").values[own(state.levels, "geo-magnet") ?? 0],
    boosterPercent: Math.round((item?.effect.income ?? 1) * 100),
    ...(policy===GEO_POLICY&&incomeTierAt(incomeTier)?.percent>0?{incomeTier}:{}),
  } : null;
  const expanded=MERCHANT_LEGACY_ENABLED&&policy===GEO_POLICY;
  return { ok: true, state: { ...state, lastGeneratedPack: sequence, packIncome,
    active: { ...state.active, fortune: expanded&&pauseFortune?state.active.fortune:expanded?consumeMerchantCharge(mode,state.active.fortune,state.levels,rng):consumePackCharge(mode, state.active.fortune),
      ...(expanded&&Object.hasOwn(state.active,"collection")?{collection:pauseFortune?state.active.collection:consumeMerchantCharge(mode,state.active.collection,state.levels,rng)}:{}),
      geo: geo ? consumePackCharge(mode, geo) : state.active.geo } } };
}

// Expiry is derived, not a background timer. Keep the expired window in
// saved state until its regeneration work has been reconciled.
export function activeEffects(mode, state, now) {
  const empty = { fortune: null, geo: null, regeneration: null };
  if (!isGeoMode(mode) || !validGeoState(mode, state) || !isAmount(now)) return empty;
  const { fortune, geo, regeneration } = state.active;
  return { fortune, geo, ...(MERCHANT_LEGACY_ENABLED&&state.active.collection?{collection:state.active.collection}:{}), ...(MERCHANT_LEGACY_ENABLED&&state.merchantPack?{special:state.merchantPack}:{}), regeneration: regeneration && now >= regeneration.startedAt
    && now < regeneration.expiresAt ? regeneration : null };
}
