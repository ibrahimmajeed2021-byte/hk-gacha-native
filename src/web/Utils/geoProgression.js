import { BALANCE_COUNTS } from "../Config/balance.js";
import { getShopItem } from "../Config/geoShop.js";

// Exact integer thresholds; no rounding up from an incomplete milestone.
export const GEO_INCOME_TIERS=Object.freeze([
 [0,30,15],[50,25,20],[60,20,25],[70,15,35],[80,10,60],
 [90,8,80],[95,5,100],[99,4,120],[100,3,150]
].map(([percent,scorePerGeo,maxPackGeo])=>Object.freeze({percent,scorePerGeo,maxPackGeo})));
export const incomeTierAt=percent=>GEO_INCOME_TIERS.find(t=>t.percent===percent);
const total=Object.values(BALANCE_COUNTS).reduce((n,v)=>n+v,0);
export function geoIncomeProgress(cards,collectedIds){
 if(!Array.isArray(cards)||cards.length!==total||!Array.isArray(collectedIds))return null;
 const owned=new Set(collectedIds),seen=new Set(),counts=Object.fromEntries(Object.keys(BALANCE_COUNTS).map(t=>[t,0]));
 let collected=0;
 for(const card of cards){
  if(!card?.id||seen.has(card.id)||!Object.hasOwn(counts,card.rarity))return null;
  seen.add(card.id);counts[card.rarity]++;if(owned.has(card.id))collected++;
 }
 if(Object.keys(counts).some(t=>counts[t]!==BALANCE_COUNTS[t]))return null;
 const tier=GEO_INCOME_TIERS.findLast(t=>collected*100>=t.percent*total);
 const next=GEO_INCOME_TIERS[GEO_INCOME_TIERS.indexOf(tier)+1]??null;
 return {collected,total,tier,next,remaining:next?Math.ceil(next.percent*total/100)-collected:0};
}

// Maximum extra packs, including maximum permanent upgrades. Apply a
// conservative 20% margin after discounts. Existing stock is not repriced.
export function extraPackBound(item){
 const e=item?.effect;
 if(!e)return 0;
 if(e.restore)return e.restore==="full"?getShopItem("storage").values.at(-1):e.restore;
 if(e.freePack)return 1;
 if(e.speed)return Math.ceil(e.minutes*60*(1+getShopItem("duration").values.at(-1)/100)*(e.speed-1)/getShopItem("regeneration").values.at(-1));
 return 0;
}
export function progressionPrice(item,quotedPrice,cap=15){
 if(!Number.isSafeInteger(quotedPrice)||quotedPrice<=0||!GEO_INCOME_TIERS.some(t=>t.maxPackGeo===cap)||cap<=15)return quotedPrice;
 const packs=extraPackBound(item);
 return packs?Math.max(quotedPrice,Math.ceil(packs*cap*1.2)):quotedPrice;
}
