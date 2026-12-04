// A pure rarity-preserving duplicate ledger for future atomic exchanges.
// Do not derive historic duplicates from lifetime rarity totals or card ownership.
const tiers=["common","uncommon","rare","epic","legendary","mythic"];
const key=(rarity,id)=>rarity+":"+id;
export function validDuplicateLedger(ledger){
  return !!ledger&&typeof ledger==="object"&&!Array.isArray(ledger)&&Object.entries(ledger).every(([k,n])=>{
    const separator=k.indexOf(":");
    return separator>0&&tiers.includes(k.slice(0,separator))&&k.slice(separator+1).length>0&&Number.isSafeInteger(n)&&n>0;
  });
}
export function recordMerchantDuplicate(ledger,card,alreadyOwned){
  if(!validDuplicateLedger(ledger)||!alreadyOwned||!card?.id||!tiers.includes(card.rarity))return ledger;
  const k=key(card.rarity,card.id),next=(ledger[k]??0)+1;
  return Number.isSafeInteger(next)?{...ledger,[k]:next}:ledger;
}
export function exchangeMerchantDuplicate({ledger,owned,catalogue,itemId,rarity,cardId,regionIds},rng=Math.random){
  if(!validDuplicateLedger(ledger)||!(owned instanceof Set)||!Array.isArray(catalogue))return null;
  let pool=[],spend=[];
  if(itemId==="kings-seal"){
    if(!Array.isArray(regionIds)||!regionIds.includes(cardId))return null;
    pool=catalogue.filter(c=>c.id===cardId&&!owned.has(c.id));
  }else{
    if(!tiers.includes(rarity))return null;
    const count=itemId==="essence-of-memory"?5:["dream-nail","purification"].includes(itemId)?1:0;
    if(!count)return null;
    let remaining=count;
    const candidates=count===1?[key(rarity,cardId)]:Object.keys(ledger).filter(k=>k.startsWith(rarity+":")).sort();
    for(const k of candidates){
      const used=Math.min(remaining,ledger[k]??0);
      if(used>0)spend.push([k,used]);
      remaining-=used;
      if(remaining===0)break;
    }
    if(remaining)return null;
    pool=catalogue.filter(c=>c.rarity===rarity&&(itemId==="essence-of-memory"?!owned.has(c.id):c.id!==cardId));
  }
  if(!pool.length)return null;
  const weights=pool.map(c=>itemId==="purification"&&!owned.has(c.id)?2:1);
  let draw=rng()*weights.reduce((a,b)=>a+b,0),chosen=pool.at(-1);
  for(let i=0;i<pool.length;i++){draw-=weights[i];if(draw<0){chosen=pool[i];break;}}
  const next={...ledger};
  for(const [k,n] of spend){next[k]-=n;if(!next[k])delete next[k];}
  return {ledger:next,card:chosen,isNew:!owned.has(chosen.id)};
}
