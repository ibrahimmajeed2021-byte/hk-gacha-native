import {getShopItem} from "../Config/geoShop.js";
import {shopPrice} from "./merchantShopPresentation.js";

// Recommendations are advisory, not purchase or activation authority.
// One long-term upgrade, one collection goal and at most one helpful item.
export function shopRecommendations(progress,cards,regionalData,cap=15,expanded=true){
 const geo=progress?.geo;
 if(!geo||!Array.isArray(cards)||!cards.length||!Array.isArray(progress.collectedIds))return null;
 const owned=new Set(progress.collectedIds),byId=new Map(cards.map(c=>[c.id,c]));
 const collected=cards.filter(c=>owned.has(c.id)).length,ratio=collected/cards.length;
 const stage=ratio<.5?"Starting out":ratio<.8?"Growing collection":ratio<.95?"Finishing regions":ratio<1?"Final cards":"Collection complete";
 const nextLevel=id=>(geo.levels[id]??0);
 const recommendations=[];
 const add=(id,reason,region=null)=>{
  const item=getShopItem(id);
  if(!item)return;
  const level=nextLevel(id);
  if(item.kind==="upgrade"&&level>=item.values.length-1)return;
  const held=item.kind==="consumable"&&(geo.inventory?.[id]??0)>0;
  const active=item.kind==="consumable"&&Object.values(geo.active??{}).some(a=>a?.id===id);
  const price=shopPrice(item,geo,undefined,expanded,cap);
  if(!held&&!active&&(!Number.isSafeInteger(price)||price<=0))return;
  recommendations.push({id,name:item.name,kind:item.kind,reason,region,price,held,active,needed:held||active?0:Math.max(0,price-geo.balance),level:item.kind==="upgrade"?level:null});
 };
 const upgrades=ratio<.5?[
  ["storage","Store more packs while you are away."],
  ["regeneration","Regenerate packs faster throughout your journey."],
  ["geo-magnet","Earn more Geo from completed packs."]
 ]:ratio<.95?[
  ["collectors-instinct","Increase the chance of missing cards in every pack."],
  ["geo-magnet","Earn more Geo from completed packs."],
  ["fortunes-legacy","Improve Legendary and Mythic rarity weights permanently."]
 ]:[
  ["fortunes-legacy","Improve the chance of rolling Legendary and Mythic cards."],
  ["collectors-instinct","Improve missing-card selection across all rarities."],
  ["regeneration","Open more packs over time."]
 ];
 const hasHighMissing=cards.some(c=>!owned.has(c.id)&&["legendary","mythic"].includes(c.rarity));
 const candidates=upgrades.filter(([id])=>getShopItem(id)?.kind==="upgrade"&&nextLevel(id)<getShopItem(id).values.length-1&&(id!=="fortunes-legacy"||hasHighMissing)&&(id!=="collectors-instinct"||ratio<1));
 // Prefer the first level of useful upgrades, then deepen investment.
 candidates.sort((a,b)=>nextLevel(a[0])-nextLevel(b[0]));
 if(candidates.length)add(...candidates[0]);
 if(expanded&&ratio>=.5&&ratio<1&&!geo.active?.collection){
  const regions=(regionalData?.themes??[]).flatMap(t=>{
   const ids=t.requirement?.requiredCardIds;
   if(!Array.isArray(ids)||!ids.length||!ids.every(id=>byId.has(id)))return [];
   const missing=ids.filter(id=>!owned.has(id));
   const eligible=missing.filter(id=>!["legendary","mythic"].includes(byId.get(id).rarity));
   if(!missing.length||!eligible.length||missing.length>3||missing.length/ids.length>.35)return [];
   return [{id:t.id,name:t.name,missing:missing.length,eligible:eligible.length,total:ids.length}];
  }).sort((a,b)=>a.missing-b.missing||b.eligible-a.eligible||b.total-a.total||a.id.localeCompare(b.id));
  if(regions.length)add("cartographers-map","Target missing regional cards. Best when only a few Common–Epic cards remain.",regions[0]);
 }
 if(ratio>=.5&&ratio<1&&hasHighMissing)add("lesser-fortune","A lower-cost temporary boost to Legendary and Mythic rarity weights.");
 return {stage,collected,total:cards.length,recommendations:recommendations.slice(0,3)};
}
