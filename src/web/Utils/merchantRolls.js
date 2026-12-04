import { MERCHANT_ITEMS } from "../Config/merchantLegacy.js";
import { getShopItem } from "../Config/geoShop.js";
import { merchantCombinedSelectionMultiplier, merchantRarityMultiplier } from "../Config/merchantBalance.js";
const itemById=id=>MERCHANT_ITEMS.find(item=>item.id===id);
const rarityOrder=["common","uncommon","rare","epic","legendary","mythic"];
const randomChoice=(items,rng)=>items.length?items[Math.min(items.length-1,Math.floor(rng()*items.length))]:null;

// These are pure selection helpers, not transaction authorisation. The
// authoritative pack/ledger integration must validate choices and commit once.
export function merchantSelectionWeight(card,owned,levels={},target=null,fortuneId=null) {
  const item=itemById(target?.id);
  const instinct=itemById("collectors-instinct").values[levels["collectors-instinct"]??0]??0;
  const unowned=!owned.has(card.id);
  let targeting=1;
  if(item?.group==="collection"){
    const e=item.effect;
    const matches=e.game?card.game===e.game:e.target==="region"?target.requiredIds?.includes(card.id):e.target==="category"?card.category===target.category:false;
    if(matches&&(!e.missingOnly||unowned))targeting=e.selection;
  }
  const collector=unowned?(getShopItem(fortuneId)?.effect?.selection??1):1;
  return merchantCombinedSelectionMultiplier(card.rarity,{instinct:unowned?1+instinct/100:1,collector,targeting});
}
export function chooseWeightedMerchantCard(pool,owned,levels,target,rng=Math.random){
  if(!pool.length)return null;
  const weights=pool.map(c=>merchantSelectionWeight(c,owned,levels,target));
  let pick=rng()*weights.reduce((sum,w)=>sum+w,0);
  for(let i=0;i<pool.length;i++){pick-=weights[i];if(pick<0)return pool[i];}
  return pool.at(-1);
}
export function applyMerchantRarityUpgrade(rates,levels={},fortuneId=null){
  const bonus=itemById("fortunes-legacy").values[levels["fortunes-legacy"]??0]??0;
  const fortune=(itemById(fortuneId)??getShopItem(fortuneId))?.effect;
  if(!bonus&&!fortune?.weight)return rates;
  const weighted=rates.map(r=>{
    const matches=fortune?.target==="high"?["legendary","mythic"].includes(r.id):r.id===fortune?.target;
    const temporary=matches&&fortune?.weight?fortune.weight:1;
    return {...r,weight:r.weight*merchantRarityMultiplier(r.id,bonus,temporary)};
  });
  const total=weighted.reduce((sum,r)=>sum+r.weight,0);
  return total>0&&Number.isFinite(total)?weighted.map(r=>({...r,probability:r.weight/total})):rates;
}
export function applyMerchantGuarantee(pack,catalogue,owned,id,target={},rng=Math.random){
  const e=itemById(id)?.effect;
  if(!e||(!e.minRarity&&!e.missing)||!pack.length)return null;
  const unowned=catalogue.filter(c=>!owned.has(c.id));
  // A same-rarity guarantee cannot silently change rarity. If no rolled slot
  // has a missing candidate, report unavailable to the atomic caller.
  if(e.missing==="rolled-rarity"){
    if(pack.some(c=>!owned.has(c.id)))return pack;
    const eligible=pack.map((c,i)=>({i,pool:unowned.filter(x=>x.rarity===c.rarity&&rarityOrder.indexOf(x.rarity)<4)})).filter(x=>x.pool.length);
    const slot=randomChoice(eligible,rng);
    if(!slot)return null;
    return pack.map((c,i)=>i===slot.i?randomChoice(slot.pool,rng):c);
  }
  let pool;
  if(e.minRarity){
    const min=rarityOrder.indexOf(e.minRarity);
    if(pack.some(c=>rarityOrder.indexOf(c.rarity)>=min))return pack;
    // Only replace one lower-tier slot. The guaranteed slot's tier is
    // deliberately the minimum, avoiding an extra hidden Mythic boost.
    pool=catalogue.filter(c=>c.rarity===e.minRarity);
  }else if(e.missing==="chosen-rarity"||e.missing==="mythic"){
    const rarity=e.missing==="mythic"?"mythic":target.rarity;
    if(!rarityOrder.includes(rarity)||(id==="void-heart"&&rarity==="mythic"))return null;
    if(pack.some(c=>c.rarity===rarity&&!owned.has(c.id)))return pack;
    pool=unowned.filter(c=>c.rarity===rarity);
  }else return null;
  const chosen=randomChoice(pool,rng);
  if(!chosen)return null;
  const slot=Math.min(pack.length-1,Math.floor(rng()*pack.length));
  return pack.map((c,i)=>i===slot?chosen:c);
}

// One uniform selection draw: the precision interval is reserved for a
// missing regional card of the already rolled tier. The remainder is
// remapped to the normal weighted selector. High tiers never use precision.
export function mapPrecisionSelection(pool,owned,target,u){
 const e=itemById(target?.id)?.effect;
 if(!e?.precision||!pool.length||!rarityOrder.slice(0,4).includes(pool[0].rarity))return {card:null,fraction:u};
 const ids=new Set(target.requiredIds||[]);
 const missing=pool.filter(c=>ids.has(c.id)&&!owned.has(c.id));
 if(!missing.length)return {card:null,fraction:u};
 if(u<e.precision)return {card:missing[Math.floor(u/e.precision*missing.length)],fraction:null};
 return {card:null,fraction:(u-e.precision)/(1-e.precision)};
}
