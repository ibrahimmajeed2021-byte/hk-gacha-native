import { geoIncomeProgress } from "./geoProgression.js";
import adjustedDropRates from "./adjustedDropRates.js";
import { applyMerchantRarityUpgrade } from "./merchantRolls.js";
import { applyFortune } from "./geoShopEffects.js";
import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import { BALANCE_POLICY, BALANCE_WEIGHTS } from "../Config/balance.js";

// All columns use the same weighted-normalisation helpers as the actual draw.
// New base excludes collection adjustments; effective includes all ordinary
// rarity modifiers. Guaranteed slots and within-tier targeting are separate.
export function rateBreakdown(cards,rarities,collectedIds,mode,levels={},fortuneId=null,special=false,expanded=MERCHANT_LEGACY_ENABLED){
 const normal=mode==="normal",level=normal&&expanded?(levels["fortunes-legacy"]??0):0;
 const adaptive=adjustedDropRates(cards,rarities,collectedIds,BALANCE_POLICY);
 const temporary=normal&&!special?fortuneId:null;
 const permanent=level>0?applyMerchantRarityUpgrade(rarities,levels):rarities;
 const adjusted=level>0?applyMerchantRarityUpgrade(adaptive,levels):adaptive;
 const effective=normal&&expanded?applyMerchantRarityUpgrade(adaptive,levels,temporary):applyFortune(mode,adaptive,temporary);
 return {base:rarities,permanent,adaptive,adjusted,effective,level,temporary,special:normal&&special};
}
export const RATE_CHANGE_EVENT="hkGacha:rateChange";
export function rateChange(before,after,cards,mode){
 if(mode!=="normal"||!before?.geo||!after?.geo||cards.length!==1082)return null;
 const rarities=Object.entries(BALANCE_WEIGHTS).map(([id,weight])=>({id,weight,probability:weight/10000}));
 const get=p=>rateBreakdown(cards,rarities,p.collectedIds,mode,p.geo.levels,p.geo.active.fortune?.id,!!p.geo.merchantPack);
 const a=get(before),b=get(after);
 const completed=b.adaptive.filter((r,i)=>r.isCompleted&&!a.adaptive[i].isCompleted).map(r=>r.id);
 const changed=b.effective.some((r,i)=>Math.abs(r.probability-a.effective[i].probability)>1e-12);
 const priorIncome=geoIncomeProgress(cards,before.collectedIds)?.tier;
 const newIncome=geoIncomeProgress(cards,after.collectedIds)?.tier;
 const income=priorIncome&&newIncome&&newIncome.percent>priorIncome.percent?{before:priorIncome,after:newIncome}:null;
 if(!completed.length&&a.level===b.level&&!changed&&!income)return null;
 return {income,changed,previousBase:a.permanent.map(r=>({id:r.id,p:r.probability})),currentBase:b.permanent.map(r=>({id:r.id,p:r.probability})),completed,level:b.level,previousLevel:a.level,previous:a.effective.map(r=>({id:r.id,p:r.probability})),current:b.effective.map(r=>({id:r.id,p:r.probability})),temporary:b.temporary,special:b.special};
}
