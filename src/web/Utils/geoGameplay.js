import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import { snapshotMerchantFortune, completeMerchantFortune, prepareMerchantHistory, getMerchantAchievements } from "./merchantProgress.js";
import { merchantCollectionCounts, reconcileObsoleteMerchantItems } from "./merchantSpecial.js";
import { merchantTargetAllowed } from "../Config/merchantBalance.js";
import { GEO_POLICY } from "../Config/geoPolicy.js";
import { geoIncomeProgress } from "./geoProgression.js";
import { getShopItem } from "../Config/geoShop.js";
import { resolveMerchantTarget } from "./merchantRuntime.js";
import { merchantSelectionWeight, applyMerchantGuarantee, mapPrecisionSelection } from "./merchantRolls.js";
import { rateBreakdown } from "./rateBreakdown.js";
import { selectionWeight } from "./geoShopEffects.js";
import { spendGeoPack, settleGeoPacks } from "./geoPackClock.js";
import { validGeoProgress } from "./geoBackup.js";
import { recordGeneratedPack, rewardAchievement, rewardCompletedPack, UNPRICED_GEO_POLICY } from "./geoEconomy.js";
import { getPackScore, validPackSize } from "./packScore.js";
import { creditLegacyPackHistory } from "./geoLegacyRewards.js";

// The caller validates the catalogue and region revision before generation.
// Keep exactly two draws per card, with replacement, as in v1.14.0.
export function rollGamePack(cards, rarities, collectedIds, count, mode, fortuneId = null, rng = Math.random, merchant = null) {
  if (!Array.isArray(cards) || !Array.isArray(rarities) || !rarities.length
    || !Number.isInteger(count) || count < 1) return null;
  const pools = new Map();
  for (const card of cards) {
    if (!pools.has(card.rarity)) pools.set(card.rarity, []);
    pools.get(card.rarity).push(card);
  }
  if (rarities.some(r => !pools.get(r.id)?.length || !Number.isFinite(r.weight) || r.weight <= 0)) return null;
  const expanded=MERCHANT_LEGACY_ENABLED&&mode==='normal'&&merchant!==null;
  const rates=rateBreakdown(cards,rarities,collectedIds,mode,merchant?.levels??{},fortuneId,false,expanded).effective;
  const total = rates.reduce((sum, r) => sum + r.weight, 0);
  const owned = new Set(collectedIds);
  return Array.from({ length: count }, () => {
    let roll = rng() * total;
    let chosen = rates[rates.length - 1];
    for (const r of rates) {
      roll -= r.weight;
      if (roll < 0) { chosen = r; break; }
    }
    const pool = pools.get(chosen.id);
    // Preserve original indexing and RNG consumption when unboosted.
    if (expanded && !merchant.target && !(merchant.levels["collectors-instinct"]??0) && fortuneId!=="collectors-blessing")
      return pool[Math.floor(rng()*pool.length)];
    if (!expanded && (mode !== "normal" || fortuneId !== "collectors-blessing"))
      return pool[Math.floor(rng() * pool.length)];
    const weights = pool.map(card => expanded?merchantSelectionWeight(card,owned,merchant.levels,merchant.target,fortuneId):selectionWeight(mode, fortuneId, card.id, owned));
    const u=rng();
    const precision=expanded?mapPrecisionSelection(pool,owned,merchant.target,u):{card:null,fraction:u};
    if(precision.card)return precision.card;
    let pick = precision.fraction * weights.reduce((sum, w) => sum + w, 0);
    for (let i = 0; i < pool.length; i++) {
      pick -= weights[i];
      if (pick < 0) return pool[i];
    }
    return pool[pool.length - 1];
  });
}

// A single progress transition: clock spend, generated cards and booster
// charge deductions must be saved together, or none should take effect.
export function generateGeoPack(progress, mode, cards, rarityConfig, now, policy = UNPRICED_GEO_POLICY, rng = Math.random, regionalData=null) {
  if (mode !== "normal" || policy.enabled !== true || !validGeoProgress(progress, mode, true)
    || progress.pack.some((_, index) => !progress.revealed.includes(index))
    || rarityConfig?.cardsPerPack !== 8) return null;
  const expanded=MERCHANT_LEGACY_ENABLED&&policy===GEO_POLICY;
  if(expanded)progress=reconcileObsoleteMerchantItems(progress,cards);
  const special=expanded?progress.geo.merchantPack:null;
  const effect=getShopItem(special?.id)?.effect;
  if(special){
    const counts=merchantCollectionCounts(progress,cards);
    if(!counts||!merchantTargetAllowed(special.id,special.rarity,counts))return null;
  }
  if(!Number.isSafeInteger(now)||now<0||(progress.lastRegenTime!==null&&now<progress.lastRegenTime))return null;
  const spent=effect?.freePack?settleGeoPacks(progress,mode,now):spendGeoPack(progress,mode,now);
  if (!spent) return null;
  const active=special?null:spent.geo.active.collection;
  const target=expanded&&active?resolveMerchantTarget(getShopItem(active.id),active,{cards,regionalData}):null;
  if(expanded&&active&&!target)return null;
  const fortuneId=special?null:spent.geo.active.fortune?.id;
  let pack=rollGamePack(cards,rarityConfig.rarities,progress.collectedIds,effect?.cards??8,mode,fortuneId,rng,expanded?{levels:spent.geo.levels,target}:null);
  if(!pack||pack.some(card=>!card?.id))return null;
  let consumed=!!special;
  if(special&&(effect?.missing||effect?.minRarity)){
    const guaranteed=applyMerchantGuarantee(pack,cards,new Set(progress.collectedIds),special.id,{rarity:special.rarity},rng);
    // Never discard an RNG result or allow a free retry. Forgotten Memory
    // remains active when no eligible low-rarity slot rolled; the ordinary
    // pack is still committed and consumes one stored pack.
    if(!guaranteed){if(special.id!=="forgotten-memory")return null;consumed=false;}
    else pack=guaranteed;
  }
  const incomeTier=policy===GEO_POLICY?geoIncomeProgress(cards,progress.collectedIds)?.tier.percent:null;
  const nextGeo=recordGeneratedPack(mode,spent.geo,progress.packsOpened+1,policy,rng,!!special,incomeTier);
  if(!nextGeo.ok)return null;
  let geo=MERCHANT_LEGACY_ENABLED?snapshotMerchantFortune(nextGeo.state,fortuneId):nextGeo.state;
  if(consumed)geo={...geo,merchantPack:null};
  return { ...spent, geo, pack, revealed: [], newIndexes: [],
    packId: progress.packId + 1, packsOpened: progress.packsOpened + 1, packOpenedAt: now };
}

// Reconcile only real, unlocked achievements from the existing engine.
// A pack generated before migration never has an income snapshot.
export function reconcileGeoRewards(progress, mode, achievements, policy = UNPRICED_GEO_POLICY, cards=null, achievementReceipts=null) {
  if (mode !== "normal" || policy.enabled !== true || !validGeoProgress(progress, mode, true)) return progress;
  const settled = MERCHANT_LEGACY_ENABLED&&policy===GEO_POLICY?reconcileObsoleteMerchantItems(progress,cards):progress;
  const migrated = creditLegacyPackHistory(settled, mode, policy);
  let geo = migrated.geo;

  for (const achievement of achievements) {
    if (achievement.requirementsAvailable === false || achievement.type === "geo-shop") continue;
    const reward = rewardAchievement(mode, geo, achievement, policy);
    if (reward.ok) {
      geo = reward.state;
      achievementReceipts?.push({...achievement,geoEarned:reward.amount});
    }
  }
  // Snapshot actual credited amounts, not a recalculation from today's tiers.
  // Production callers only reconcile after catalogue and region validation.
  if (geo.welcome === null && geo.legacyHistoryReward.credited !== null) {
    const existing = geo.legacyHistoryReward.through > 0 || geo.claimedAchievements.length > 0 || !!progress.collectedIds?.length;
    geo = { ...geo, welcome: { dismissed: !existing, achievementGeo: geo.achievementEarned, achievementCount: geo.claimedAchievements.length,
      packGeo: geo.legacyHistoryReward.credited, packCount: geo.legacyHistoryReward.count } };
  }
  if (geo.packIncome && validPackSize(progress.pack.length,MERCHANT_LEGACY_ENABLED)
    && progress.pack.every((_, index) => progress.revealed.includes(index))) {
    if(MERCHANT_LEGACY_ENABLED) geo = completeMerchantFortune(geo,progress.pack,progress.packsOpened);
    const reward = rewardCompletedPack(mode, geo, {
      completed: true, sequence: progress.packsOpened, score: getPackScore(progress.pack),
    }, policy);
    if (reward.ok) geo = reward.state;
  }
  if(MERCHANT_LEGACY_ENABLED) {
    geo = prepareMerchantHistory(geo);
    // Earned totals and fortune outcomes must include the just-completed
    // transaction. Iterate to settle any newly reached lifetime milestone.
    let changed;
    do {
      changed = false;
      for(const achievement of getMerchantAchievements({...migrated,geo},mode)) {
        const reward=rewardAchievement(mode,geo,achievement,policy);
        if(reward.ok){geo=reward.state;changed=true;achievementReceipts?.push({...achievement,geoEarned:reward.amount});}
      }
    } while(changed);
  }
  return geo === progress.geo ? progress : { ...migrated, geo };
}

export function dismissGeoWelcome(progress, mode) {
  if (mode !== "normal" || !validGeoProgress(progress, mode, true)
    || !progress.geo.welcome || progress.geo.welcome.dismissed) return progress;
  return { ...progress, geo: { ...progress.geo, welcome: { ...progress.geo.welcome, dismissed: true } } };
}
