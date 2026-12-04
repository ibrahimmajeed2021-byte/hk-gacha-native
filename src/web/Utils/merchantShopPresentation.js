import { MERCHANT_ITEMS } from "../Config/merchantLegacy.js";
import { merchantPurchasePrice, merchantTargetAllowed, merchantPremiumAllowed } from "../Config/merchantBalance.js";
import { merchantCollectionCounts, needsBoundRarity, specialMerchantRarity, specialPurchaseGuard, specialActivationGuard } from "./merchantSpecial.js";
import { GEO_POLICY } from "../Config/geoPolicy.js";
import { progressionPrice } from "./geoProgression.js";

export const merchantErrors={
  "stock-held":"You already own or have activated this limited item.",
  "premium-cooldown":"A shared premium cooldown is still active.",
  "ineligible-target":"Your collection has not reached the required milestone.",
  "invalid-target":"Choose a valid target.",
  "invalid-exchange":"Choose a valid card and ensure you have enough recorded duplicates.",
  "unfinished-pack":"Finish revealing your current pack first.",
  "no-eligible-card":"No eligible missing cards remain."
};
export function shopPrice(item,geo,rarity,expanded,cap=15){
  if(expanded)return progressionPrice(item,merchantPurchasePrice(item.id,specialMerchantRarity(item.id,rarity),geo.levels,geo.merchantCoupon===true),cap);
  const price=GEO_POLICY.prices[item.id];
  return item.kind==="upgrade"?price?.[geo.levels[item.id]??0]:price;
}
export function merchantOptions(item,progress,cards,regionalData,rarity,regionId){
  const owned=new Set(progress.collectedIds), bound=progress.geo.merchantTargets?.[item.id]??rarity;
  const counts=merchantCollectionCounts(progress,cards);
  const ledger=progress.geo.duplicateLedger??{};
  const rarities=needsBoundRarity(item.id)?Object.keys(counts??{}).filter(t=>merchantPurchasePrice(item.id,t)!==null).map(t=>({value:t,label:t[0].toUpperCase()+t.slice(1),eligible:merchantTargetAllowed(item.id,t,counts)})):[];
  const regions=(regionalData?.themes??[]).filter(t=>t.requirement?.requiredCardIds?.length);
  const region=regions.find(r=>r.id===regionId);
  const ids=new Set(region?.requirement?.requiredCardIds??[]);
  const choices=cards.filter(c=>c.rarity===bound&&(item.id==="kings-seal"?ids.has(c.id)&&!owned.has(c.id):!!ledger[c.rarity+":"+c.id])).map(c=>({value:c.id,label:c.name+(item.id==="kings-seal"?"":" ("+ledger[c.rarity+":"+c.id]+" duplicates)")}));
  return {rarities,regions,categories:[...new Set(cards.map(c=>c.category))].sort(),choices,bound,duplicates:Object.entries(ledger).filter(([k])=>k.startsWith(bound+":")).reduce((s,[,n])=>s+n,0)};
}
export function merchantBlocked(item,progress,request,now,context,tab){
  const geo=progress.geo;
  if(tab==="shop"){
    const reason=specialPurchaseGuard(geo,item,{...request,now},{...context,progress});
    if(reason)return merchantErrors[reason]??reason;
    if(item.cooldownDays>0&&(geo.inventory[item.id]||geo.merchantPack?.id===item.id||Object.values(geo.active).some(a=>a?.id===item.id&&(a.expiresAt===undefined||a.expiresAt>now))||(item.id==="merchants-coupon"&&geo.merchantCoupon)))return merchantErrors["stock-held"];
  }else{
    if(!merchantPremiumAllowed(item.id,specialMerchantRarity(item.id,geo.merchantTargets?.[item.id]),geo.premiumUsed??{},now))return merchantErrors["premium-cooldown"];
    if(item.group==="discount"&&geo.merchantCoupon)return "A coupon is already active";
    if(item.id==="cartographers-map"&&!context.regionalData?.themes?.some(t=>t.id===request.regionId))return "Choose a region";
    if(item.id==="hunters-mark"&&!context.cards.some(c=>c.category===request.category))return "Choose a category";
    if(["dream-nail","purification","kings-seal"].includes(item.id)&&!request.cardId)return "Choose a card";
    if(item.id==="essence-of-memory"&&Object.entries(geo.duplicateLedger??{}).filter(([k])=>k.startsWith(geo.merchantTargets?.[item.id]+":")).reduce((sum,[,n])=>sum+n,0)<5)return "Requires five recorded duplicates";
    if(["exchange","guarantee","special-pack"].includes(item.group)){
      if(progress.pack.some((_,i)=>!progress.revealed.includes(i)))return merchantErrors["unfinished-pack"];
      if(geo.merchantPack)return "Another special pack effect is active";
      const reason=specialActivationGuard(geo,item,{...request,now},{...context,progress});
      if(reason)return merchantErrors[reason]??reason;
    }
  }
  return null;
}
export const newMerchantItem=id=>MERCHANT_ITEMS.some(i=>i.id===id);

// Presentation only: preserve catalogue order among upgrades and within each rarity.
const shopRarityOrder = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];
export function compareShopItems(a,b) {
  const aUpgrade = a.kind === "upgrade", bUpgrade = b.kind === "upgrade";
  if(aUpgrade || bUpgrade) return Number(bUpgrade) - Number(aUpgrade);
  const rank = item => {
    const index = shopRarityOrder.indexOf(item.rarity);
    return index < 0 ? shopRarityOrder.length : index;
  };
  return rank(a) - rank(b);
}

// Mobile shop navigation is presentation-only; the authoritative transaction
// guards and quotes are still used for every purchase and activation.
export function shopSectionItems(items,section,inventory={},feedback=null) {
  if(section==="upgrades")return items.filter(item=>item.kind==="upgrade");
  return items.filter(item=>item.kind==="consumable"&&(section!=="inventory"||
    (inventory[item.id]??0)>0||(feedback?.id===item.id&&feedback?.action==="activate")));
}
export function matchesShopCategory(item,category) {
  return category==="all"||item.group===category||(category==="offers"&&item.cooldownDays>0);
}
export function permanentUpgradeProgress(items,levels={}) {
  return items.filter(item=>item.kind==="upgrade").reduce((sum,item)=>{
    const max=item.values.length-1;
    return {current:sum.current+Math.min(max,Math.max(0,levels[item.id]??0)),total:sum.total+max};
  },{current:0,total:0});
}
export function withinShopBudget(item,geo,rarity,expanded,counts,cap=15) {
  const affordable=price=>Number.isSafeInteger(price)&&price>0&&price<=geo.balance;
  if(expanded&&needsBoundRarity(item.id)&&!rarity){
    return Object.keys(counts??{}).some(t=>merchantTargetAllowed(item.id,t,counts)&&affordable(shopPrice(item,geo,t,expanded,cap)));
  }
  return affordable(shopPrice(item,geo,rarity,expanded,cap));
}
