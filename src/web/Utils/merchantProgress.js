import { MERCHANT_ITEMS, MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import { getShopItem } from "../Config/geoShop.js";
import { GEO_POLICY } from "../Config/geoPolicy.js";

// Pin original shop requirements so a future catalogue addition cannot revoke
// a previously completed achievement. Expansion-specific milestones follow.
const upgradeIds = Object.freeze(["storage","regeneration","geo-magnet","duration"]);
const consumableIds = Object.freeze(["lesser-fortune","greater-fortune","kings-fortune","eternal-fortune","collectors-blessing","epic-resonance","instant-pack","pack-bundle","restoration","swift-blessing","rapid-regeneration","temporal-ascension","eternal-hourglass","merchants-blessing","kings-bounty"]);
const distinct = ids => [...new Set(ids)];
const knownConsumable = id => getShopItem(id)?.kind==="consumable";
const validIds = ids => Array.isArray(ids)&&ids.every(knownConsumable)&&new Set(ids).size===ids.length;

// Old receipts contain UUIDs, not item identities. Recover only proven
// purchases/activations, never pretend an old consumed item was tracked.
export function prepareMerchantHistory(geo) {
  if(geo.merchantHistory!==undefined) {
    if(!validMerchantHistory(geo)) throw new Error("Invalid merchant history");
    return geo;
  }
  const active = Object.values(geo.active).filter(Boolean).map(e=>e.id).filter(knownConsumable);
  const purchased = distinct([...Object.keys(geo.inventory),...Object.keys(geo.lastPurchasedAt),...active].filter(knownConsumable));
  return {...geo,merchantHistory:{version:1,purchased,activated:distinct(active),legendary:false,mythic:false,pending:null}};
}

export function validMerchantHistory(geo) {
  const h=geo.merchantHistory;
  if(h===undefined)return true; // legacy v5 wallet
  return h!==null&&h.version===1&&validIds(h.purchased)&&validIds(h.activated)
    &&h.activated.every(id=>h.purchased.includes(id))
    &&typeof h.legendary==="boolean"&&typeof h.mythic==="boolean"
    &&(h.pending===null||(Number.isSafeInteger(h.pending)&&h.pending===geo.lastGeneratedPack&&h.pending>geo.lastRewardedPack));
}
export function recordMerchantPurchase(geo,id) {
  const state=prepareMerchantHistory(geo);
  if(!knownConsumable(id)||state.merchantHistory.purchased.includes(id))return state;
  return {...state,merchantHistory:{...state.merchantHistory,purchased:[...state.merchantHistory.purchased,id]}};
}
export function recordMerchantActivation(geo,id) {
  const state=recordMerchantPurchase(geo,id);
  if(!knownConsumable(id)||state.merchantHistory.activated.includes(id))return state;
  return {...state,merchantHistory:{...state.merchantHistory,activated:[...state.merchantHistory.activated,id]}};
}
export function snapshotMerchantFortune(geo,fortuneId) {
  // Called after successful generation, before saving. Only rarity-weight
  // fortune effects qualify, not Collector's Blessing.
  const item=getShopItem(fortuneId);
  const state=prepareMerchantHistory(geo);
  return {...state,merchantHistory:{...state.merchantHistory,pending:item?.effect?.weight&&state.packIncome?state.lastGeneratedPack:null}};
}
export function completeMerchantFortune(geo,pack,sequence) {
  const state=prepareMerchantHistory(geo);
  const h=state.merchantHistory;
  if(h.pending!==sequence||sequence!==state.lastGeneratedPack)return state;
  return {...state,merchantHistory:{...h,pending:null,legendary:h.legendary||pack.some(c=>c.rarity==="legendary"),mythic:h.mythic||pack.some(c=>c.rarity==="mythic")}};
}
export function getMerchantAchievements(progress,mode) {
  if(mode!=="normal"||!progress?.geo)return [];
  const geo=prepareMerchantHistory(progress.geo),h=geo.merchantHistory;
  const maxed=upgradeIds.filter(id=>(geo.levels[id]??0)===getShopItem(id).values.length-1).length;
  const purchased=consumableIds.filter(id=>h.purchased.includes(id)).length;
  const activated=consumableIds.filter(id=>h.activated.includes(id)).length;
  const themeIds={"buy-all":"merchant-sanctuary","earn-50000":"golden-kingdom","all-nine":"eternal-prosperity"};
  const a=(id,name,description,rarity,current,target)=>({id:"merchant-"+id,name,description,rarity,type:"geo-shop",current,target,unlocked:current>=target,percentage:Math.min(100,current/target*100),...(themeIds[id]?{themeId:themeIds[id]}:{})});
  const original = [
    ...[[1,"common","First Transaction"],[10,"uncommon","Loyal Customer"],[50,"rare","Big Spender"],[100,"epic","Merchant's Favourite"]].map(([n,r,name])=>a("purchase-"+n,name,"Make "+n+" shop purchase(s)",r,geo.purchaseReceipts.length,n)),
    ...[[10000,"epic","Wealth of Hallownest"],[50000,"legendary","Geo Tycoon"]].map(([n,r,name])=>a("earn-"+n,name,"Earn "+n.toLocaleString("en-GB")+" lifetime Geo",r,geo.earned,n)),
    ...["Expanded Kingdom","Master of Time","Golden Attraction","Eternal Blessing"].map((name,i)=>{const id=upgradeIds[i],item=getShopItem(id);return a("max-"+id,name,"Maximise "+item.name,"legendary",geo.levels[id]??0,item.values.length-1)}),
    a("max-all","Perfection","Maximise the four original permanent upgrades","mythic",maxed,upgradeIds.length),
    a("buy-all","Curious Customer","Purchase each of the 15 original consumables","epic",purchased,consumableIds.length),
    a("activate-all","Master of Blessings","Activate each of the 15 original consumables","legendary",activated,consumableIds.length),
    a("legendary-fortune","Blessed by Fortune","Reveal a Legendary card in a completed Fortune-boosted pack","rare",Number(h.legendary),1),
    a("mythic-fortune","Divine Fortune","Reveal a Mythic card in a completed Fortune-boosted pack","legendary",Number(h.mythic),1),
    a("ultimate","The Ultimate Customer","Maximise the original upgrades and purchase and activate every original consumable","mythic",maxed+purchased+activated,upgradeIds.length+2*consumableIds.length),
  ];
  if(!MERCHANT_LEGACY_ENABLED)return original;
  const upgrades=MERCHANT_ITEMS.filter(i=>i.kind==="upgrade");
  const newMaxed=upgrades.filter(i=>geo.levels[i.id]===i.values.length-1).length;
  // Do not require an action that can become permanently impossible after
  // natural completion (e.g. buying the final-Mythic guarantee).
  const optional=new Set(["eternal-treasure","void-heart","kings-seal","essence-of-memory","forgotten-memory","dream-nail","purification"]);
  const repeatable=MERCHANT_ITEMS.filter(i=>i.kind==="consumable"&&!optional.has(i.id));
  const expansionBought=repeatable.filter(i=>h.purchased.includes(i.id)).length;
  const expansionUsed=repeatable.filter(i=>h.activated.includes(i.id)).length;
  const expanded=[...original,
    ...upgrades.map(i=>a("max-"+i.id,"Master of "+i.name,"Maximise "+i.name,"legendary",geo.levels[i.id]??0,i.values.length-1)),
    a("all-nine","Master Merchant","Maximise all nine permanent upgrade paths","mythic",maxed+newMaxed,9),
    a("expanded-buy","Merchant's Collection","Purchase every repeatable new consumable (excludes collection-limited items and exchanges)","epic",expansionBought,repeatable.length),
    a("expanded-use","Master of Trade","Activate every repeatable new consumable","legendary",expansionUsed,repeatable.length),
    a("lifetime-100000","Golden Legacy","Earn 100,000 lifetime Geo","mythic",geo.earned,100000),
  ];
  return [...expanded,{...a("sovereign","Sovereign of Fortune","Complete all other Geo & Shop achievements","mythic",expanded.filter(a=>a.unlocked).length,expanded.length),themeId:"sovereign-of-fortune"}];
}
export function merchantAchievementRewardTotal(progress) {
  return getMerchantAchievements(progress,"normal").reduce((sum,a)=>sum+GEO_POLICY.achievementRewards[a.rarity],0);
}
