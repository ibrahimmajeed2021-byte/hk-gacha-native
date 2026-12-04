import { BALANCE_COUNTS } from "../Config/balance.js";
import { MERCHANT_ITEMS, MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import { merchantPurchasePrice, merchantTargetAllowed, merchantPremiumAllowed, merchantPremiumGroup, MERCHANT_BALANCE } from "../Config/merchantBalance.js";
import { validDuplicateLedger, exchangeMerchantDuplicate, recordMerchantDuplicate } from "./merchantExchange.js";

const tiers=Object.keys(BALANCE_COUNTS);
const itemById=id=>MERCHANT_ITEMS.find(i=>i.id===id);
const record=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
export const isSpecialMerchantItem=item=>["guarantee","special-pack","exchange"].includes(item?.group);
export const needsBoundRarity=id=>Object.hasOwn(MERCHANT_BALANCE.exchangePrices,id);
export const specialMerchantRarity=(id,rarity)=>id==="eternal-treasure"?"mythic":needsBoundRarity(id)?rarity:null;
export function merchantCollectionCounts(progress,cards){
  if(!Array.isArray(cards)||!Array.isArray(progress?.collectedIds))return null;
  const owned=new Set(progress.collectedIds),seen=new Set();
  const total=Object.fromEntries(tiers.map(t=>[t,0])),counts={...total};
  for(const c of cards){
    if(!c?.id||seen.has(c.id)||!tiers.includes(c.rarity))return null;
    seen.add(c.id);total[c.rarity]++;if(owned.has(c.id))counts[c.rarity]++;
  }
  return tiers.every(t=>total[t]===BALANCE_COUNTS[t])?counts:null;
}
export function validSpecialMerchantState(geo){
  const {merchantTargets,merchantPack,duplicateLedger}=geo;
  if(!MERCHANT_LEGACY_ENABLED)return merchantTargets===undefined&&merchantPack===undefined&&duplicateLedger===undefined&&geo.lastMerchantRefund===undefined;
  const refund=geo.lastMerchantRefund;
  if(refund!==undefined&&(!record(refund)||!Number.isSafeInteger(refund.amount)||refund.amount<=0||refund.amount>geo.earned||!Array.isArray(refund.items)||!refund.items.length||refund.items.length>MERCHANT_ITEMS.length||new Set(refund.items).size!==refund.items.length||!refund.items.every(id=>!!itemById(id)?.effect?.missing)))return false;
  const targets=merchantTargets??{};
  if(!record(targets)||!Object.entries(targets).every(([id,rarity])=>needsBoundRarity(id)&&tiers.includes(rarity)&&merchantPurchasePrice(id,rarity)!==null&&geo.inventory?.[id]===1))return false;
  for(const [id,count] of Object.entries(geo.inventory??{})){
    const item=itemById(id);
    if(isSpecialMerchantItem(item)&&(count!==1||(needsBoundRarity(id)&&!Object.hasOwn(targets,id))))return false;
  }
  if(merchantPack!==undefined&&merchantPack!==null){
    const item=itemById(merchantPack.id);
    if(!["guarantee","special-pack"].includes(item?.group)||merchantPack.remaining!==1||merchantPack.rarity!==specialMerchantRarity(item.id,merchantPack.rarity)||merchantPurchasePrice(item.id,merchantPack.rarity)===null||geo.inventory?.[item.id])return false;
  }
  return duplicateLedger===undefined||(validDuplicateLedger(duplicateLedger)&&Object.keys(duplicateLedger).length<=1082);
}
// All targeted items are bought for a specific rarity; one outstanding copy
// of each special item, including stock already activated for a future pack.
export function specialPurchaseGuard(geo,item,request,context){
  if(!isSpecialMerchantItem(item))return null;
  const rarity=specialMerchantRarity(item.id,request.rarity);
  const counts=merchantCollectionCounts(context?.progress,context?.cards);
  if(!counts||!merchantTargetAllowed(item.id,rarity,counts))return "ineligible-target";
  if(needsBoundRarity(item.id)&&merchantPurchasePrice(item.id,rarity)===null)return "invalid-target";
  if(item.effect.missing==="rolled-rarity"&&!tiers.slice(0,4).some(t=>counts[t]<BALANCE_COUNTS[t]))return "no-eligible-card";
  if(item.effect.missing&&rarity&&counts[rarity]===BALANCE_COUNTS[rarity])return "no-eligible-card";
  if(geo.inventory[item.id]||geo.merchantPack?.id===item.id)return "stock-held";
  if(!merchantPremiumAllowed(item.id,rarity,geo.premiumUsed??{},request.now))return "premium-cooldown";
  return null;
}
export function specialActivationGuard(geo,item,request,context){
  const rarity=specialMerchantRarity(item.id,geo.merchantTargets?.[item.id]);
  if(needsBoundRarity(item.id)&&request.rarity!==undefined&&request.rarity!==rarity)return "invalid-target";
  const counts=merchantCollectionCounts(context?.progress,context?.cards);
  if(!counts||!merchantTargetAllowed(item.id,rarity,counts))return "ineligible-target";
  if(!merchantPremiumAllowed(item.id,rarity,geo.premiumUsed??{},request.now))return "premium-cooldown";
  if(item.group!=="exchange"&&geo.merchantPack)return "booster-active";
  if(item.group==="guarantee"){
    if(item.effect.missing==="rolled-rarity"&&!tiers.slice(0,4).some(t=>counts[t]<BALANCE_COUNTS[t]))return "no-eligible-card";
    if(rarity&&counts[rarity]===BALANCE_COUNTS[rarity])return "no-eligible-card";
  }
  return null;
}
export function specialExchangeResult(progress,item,request,context,rng=Math.random){
  if(item?.group!=="exchange")return null;
  const rarity=progress.geo.merchantTargets?.[item.id], cards=context?.cards;
  if(!tiers.includes(rarity)||!Array.isArray(cards))return null;
  const selected=cards.find(c=>c.id===request.cardId);
  if(item.id!=="essence-of-memory"&&selected?.rarity!==rarity)return null;
  let regionIds;
  if(item.id==="kings-seal"){
    const region=context.regionalData?.themes?.find(t=>t.id===request.regionId);
    regionIds=region?.requirement?.requiredCardIds;
    if(!Array.isArray(regionIds)||!regionIds.length||selected?.game!==region.game)return null;
  }
  const owned=new Set(progress.collectedIds),ledger=progress.geo.duplicateLedger??{};
  const known=new Set(cards.filter(c=>owned.has(c.id)).map(c=>c.rarity+":"+c.id));
  if(!Object.keys(ledger).every(key=>known.has(key)))return null;
  const result=exchangeMerchantDuplicate({ledger,owned,catalogue:cards,itemId:item.id,rarity,cardId:request.cardId,regionIds},rng);
  if(!result)return null;
  // A reroll that is still a duplicate returns the replacement copy, not
  // the surrendered one. It never increases the lifetime pack pull totals.
  return result.isNew?result:{...result,ledger:recordMerchantDuplicate(result.ledger,result.card,true)};
}
export function specialConsumedFields(geo,item,request){
  const rarity=specialMerchantRarity(item.id,geo.merchantTargets?.[item.id]);
  const targets={...geo.merchantTargets};delete targets[item.id];
  const group=merchantPremiumGroup(item.id,rarity);
  return {merchantTargets:targets,...(item.group!=="exchange"?{merchantPack:{id:item.id,rarity,remaining:1}}:{}),...(group?{premiumUsed:{...geo.premiumUsed,[group]:request.now}}:{})};
}

 // A bound missing-card item may become useless through ordinary collection
 // progress. Return its original undiscounted purchase cost exactly once.
 // Refunds reverse spending, not earnings: no lifetime-Geo milestone farming.
export function reconcileObsoleteMerchantItems(progress,cards){
  if(!MERCHANT_LEGACY_ENABLED||!progress?.geo)return progress;
  const counts=merchantCollectionCounts(progress,cards);
  if(!counts)return progress;
  const geo=progress.geo;
  const inventory={...geo.inventory},targets={...geo.merchantTargets};
  let active=geo.merchantPack,amount=0;
  const refunded=[];
  function obsolete(id,rarity){
    const item=itemById(id);
    if(item?.effect?.missing==="rolled-rarity")return tiers.slice(0,4).every(t=>counts[t]===BALANCE_COUNTS[t]);
    return !!item?.effect?.missing&&tiers.includes(rarity)&&counts[rarity]===BALANCE_COUNTS[rarity];
  }
  function refund(id,rarity){
    const price=merchantPurchasePrice(id,rarity);
    if(!Number.isSafeInteger(price)||price<=0||!Number.isSafeInteger(amount+price)||amount+price>geo.spent)return false;
    amount+=price;refunded.push(id);return true;
  }
  for(const id of Object.keys(inventory)){
    const rarity=specialMerchantRarity(id,targets[id]);
    if(inventory[id]===1&&obsolete(id,rarity)&&refund(id,rarity)){delete inventory[id];delete targets[id];}
  }
  if(active&&obsolete(active.id,active.rarity)&&refund(active.id,active.rarity))active=null;
  if(!amount)return progress;
  return {...progress,geo:{...geo,inventory,merchantTargets:targets,merchantPack:active,
    balance:geo.balance+amount,spent:geo.spent-amount,
    lastMerchantRefund:{amount,items:refunded}}};
}
