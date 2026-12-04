import {BALANCE_COUNTS,BALANCE_WEIGHTS,BALANCE_REVISION} from "../Config/balance.js";
import {catalogueFingerprint} from "./catalogueConsistency.js";
const tiers=Object.keys(BALANCE_COUNTS);
// A conservative base-rate reference: expected packs to finish the slowest
// required rarity subset, ignoring adaptive boosts. No artwork tier changes.
export function estimateCollectionDifficulty(requiredCards,catalogue){
 if(!Array.isArray(requiredCards)||!requiredCards.length||catalogueFingerprint(catalogue)!==BALANCE_REVISION)return null;
 const counts=Object.fromEntries(tiers.map(r=>[r,0]));
 const ids=new Set();
 for(const c of requiredCards){if(!ids.has(c.id)&&Object.hasOwn(counts,c.rarity)){counts[c.rarity]++;ids.add(c.id)}}
 const harmonic=n=>{let h=0;for(let i=1;i<=n;i++)h+=1/i;return h};
 const packs=Math.max(...tiers.map(r=>harmonic(counts[r])*BALANCE_COUNTS[r]/(BALANCE_WEIGHTS[r]/10000)/8));
 const tier=packs<150?0:packs<250?1:packs<450?2:packs<700?3:packs<1000?4:5;
 return {rarity:tiers[tier],basePacks:Math.ceil(packs)};
}
