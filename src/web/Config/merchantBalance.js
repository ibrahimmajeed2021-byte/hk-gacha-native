import { MERCHANT_ITEMS } from "../Config/merchantLegacy.js";
import { getShopItem } from "./geoShop.js";
import { GEO_POLICY } from "./geoPolicy.js";
import { BALANCE_COUNTS } from "../Config/balance.js";

const day=86400000;
const tiers=Object.keys(BALANCE_COUNTS);
const items=new Map(MERCHANT_ITEMS.map(i=>[i.id,i]));
export const MERCHANT_BALANCE=Object.freeze({
  // Price floors apply to both purchase and eventual use; target-specific
  // items must be bound to a rarity at purchase, never upgraded after payment.
  exchangePrices:Object.freeze({
    "dream-nail":Object.freeze([75,100,200,450,1500,6000]),
    purification:Object.freeze([200,300,500,1000,3000,10000]),
    "essence-of-memory":Object.freeze([500,800,1500,3500,9000,24000]),
    "void-heart":Object.freeze([2500,3000,4000,6000,10000,null]),
    "kings-seal":Object.freeze([5000,5000,6000,8000,14000,null])
  }),
  directMythicFinalOnly:true,
  highTierCooldownMs:14*day,
  mythicCooldownMs:30*day,
  maxTemporaryFortuneWeight:5,
  maxExpandedSelectionMultiplier:2.5,
  maxHighTierSelectionMultiplier:2,
  // A temporary rarity booster replaces, rather than multiplies, the
  // corresponding permanent rarity bonus. Existing booster odds stay intact.
  rarityBonusesDoNotMultiply:true,
  premiumPackEffectsExclusive:true,
  maxCouponBasePrice:250,
  maxDiscountPercent:25,
  maxOutstandingRestrictedStock:1,
  maxRetainedChargesPerActivation:1,
  // No refund/rebate on achievement rewards or shop rewards. Do not allow
  // the achievement multiplier to recursively amplify merchant achievements.
  achievementBonusExcludesShop:true,
});
export function merchantPurchasePrice(id,rarity,levels={},coupon=false){
  const item=items.get(id)??getShopItem(id);
  if(!item)return null;
  const prices=item.prices??GEO_POLICY.prices[id];
  if(item.kind==="upgrade")return prices?.[levels[id]??0]??null;
  const schedule=MERCHANT_BALANCE.exchangePrices[id];
  const base=schedule?schedule[tiers.indexOf(rarity)]:(item.price??prices);
  if(!Number.isSafeInteger(base)||base<=0)return null;
  // All targeted exchanges, guarantees, special packs and limited premium
  // stock retain full price. Coupon is restricted to inexpensive ordinary
  // consumables; never stack with the permanent discount.
  const discountable=(item.group==="collection"&&!item.cooldownDays)||["lesser-fortune","greater-fortune","epic-resonance","collectors-blessing","instant-pack","pack-bundle","restoration","swift-blessing","rapid-regeneration"].includes(id);
  if(!discountable)return base;
  const permanent=items.get("merchants-privilege").values[levels["merchants-privilege"]??0]??0;
  const discount=coupon&&base<=MERCHANT_BALANCE.maxCouponBasePrice?25:permanent;
  return Math.ceil(base*(100-discount)/100);
}
export function merchantTargetAllowed(id,rarity,counts){
  const item=items.get(id);
  if(!item||!counts||tiers.some(t=>!Number.isSafeInteger(counts[t])||counts[t]<0||counts[t]>BALANCE_COUNTS[t]))return false;
  const total=tiers.reduce((sum,t)=>sum+counts[t],0);
  const lastMythic=total===1081&&counts.mythic===12;
  const direct=id==="eternal-treasure"||(id==="essence-of-memory"&&rarity==="mythic");
  if(direct)return rarity==="mythic"&&lastMythic;
  const targeted=Object.hasOwn(MERCHANT_BALANCE.exchangePrices,id);
  if(targeted&&!tiers.includes(rarity))return false;
  if((id==="void-heart"||id==="kings-seal")&&rarity==="mythic")return false;
  if(targeted&&rarity==="mythic")return counts.mythic>=12; // costly random rerolls only
  if(targeted&&rarity==="legendary")return total>=Math.ceil(1082*.95)&&counts.legendary>=Math.ceil(84*.95);
  return true;
}
// Call at activation/exchange, not just purchase; all routes share the same
// saved timestamps. A mythic use locks both premium groups for 30 days.
export function merchantPremiumGroup(id,rarity){
  if(id==="eternal-treasure"||rarity==="mythic")return "mythic";
  if(rarity==="legendary"||["pale-kings-treasure","radiant-fortune"].includes(id))return "high";
  return null;
}
export function merchantPremiumAllowed(id,rarity,lastUsed,now){
  const group=merchantPremiumGroup(id,rarity);
  if(!group)return true;
  if(!Number.isSafeInteger(now)||now<0||!lastUsed||typeof lastUsed!=="object")return false;
  const lastHigh=lastUsed.high,lastMythic=lastUsed.mythic;
  if([lastHigh,lastMythic].some(v=>v!==undefined&&(!Number.isSafeInteger(v)||v<0||v>now)))return false;
  return (lastMythic===undefined||now-lastMythic>=MERCHANT_BALANCE.mythicCooldownMs)
    &&(lastHigh===undefined||now-lastHigh>=(group==="mythic"?MERCHANT_BALANCE.mythicCooldownMs:MERCHANT_BALANCE.highTierCooldownMs));
}
export function merchantCanRetainCharge(id){
  // Never extend guarantees, extra-card/free-pack effects or premium stock.
  // Keep only ordinary fortunes and collection-targeting charges eligible.
  const item=items.get(id);
  return item?item.group==="collection"&&!item.cooldownDays:["lesser-fortune","greater-fortune","collectors-blessing","epic-resonance"].includes(id);
}

export function merchantRarityMultiplier(rarity,permanentPercent=0,temporaryMultiplier=1){
  const permanent=["legendary","mythic"].includes(rarity)?1+Math.min(15,Math.max(0,permanentPercent))/100:1;
  return Math.min(MERCHANT_BALANCE.maxTemporaryFortuneWeight,Math.max(permanent,temporaryMultiplier));
}
export function merchantCombinedSelectionMultiplier(rarity,{instinct=1,collector=1,targeting=1}={}){
  const cap=["legendary","mythic"].includes(rarity)?MERCHANT_BALANCE.maxHighTierSelectionMultiplier:MERCHANT_BALANCE.maxExpandedSelectionMultiplier;
  return Math.min(cap,Math.max(1,instinct)*Math.max(1,collector)*Math.max(1,targeting));
}

export function merchantRetainCharge(id,level,savedCharges,randomValue){
  const chance=items.get("royal-reserves").values[level]??0;
  return merchantCanRetainCharge(id)&&Number.isSafeInteger(savedCharges)&&savedCharges>=0
    &&savedCharges<MERCHANT_BALANCE.maxRetainedChargesPerActivation
    &&Number.isFinite(randomValue)&&randomValue>=0&&randomValue<chance/100;
}
// An upper bound assumes zero downtime, max regeneration/storage/duration,
// and 15 Geo from every *additional* pack, without counting one-time rewards.
// Conservative ceil allows partial-work boundaries to help the player.
export function merchantRenewableIncomeBound(id){
  const item=items.get(id)??getShopItem(id);
  if(!item||item.kind!=="consumable")return null;
  const e=item.effect;
  const minInterval=getShopItem("regeneration").values.at(-1);
  const maxDuration=1+getShopItem("duration").values.at(-1)/100;
  let additional=0;
  if(e.restore)additional=e.restore==="full"?getShopItem("storage").values.at(-1):e.restore;
  else if(e.freePack)additional=1;
  else if(e.speed)additional=Math.ceil(e.minutes*60*maxDuration*(e.speed-1)/minInterval);
  else if(e.cards||e.weight||e.selection||e.missing||e.minRarity)additional=(e.packs??1)+(merchantCanRetainCharge(id)?MERCHANT_BALANCE.maxRetainedChargesPerActivation:0); // at most cap per affected pack
  else return null; // intentionally positive weekly Geo boosters handled separately
  return {additionalPacksOrAffectedPacks:additional,maximumExtraGeo:additional*GEO_POLICY.maxPackGeo,
    minimumPrice:merchantPurchasePrice(id,null,{"merchants-privilege":5},true)};
}
