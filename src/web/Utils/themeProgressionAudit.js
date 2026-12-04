// Aggregate measured unlock-pack samples from seeded progression simulations.
 // Each theme supplies one unlock pack per player, or null for right-censored
 // runs. A null median means fewer than half of runs reached the theme.
export const PROGRESSION_TIERS=["common","uncommon","rare","epic","legendary","mythic"];
function quantile(samples,fraction){
 const sorted=[...samples].sort((a,b)=>(a??Infinity)-(b??Infinity));
 return sorted[Math.max(0,Math.ceil(fraction*sorted.length)-1)]??null;
}
export function auditThemeProgression(rows){
 if(!Array.isArray(rows)||!rows.length)throw Error("Missing theme progression samples");
 const ids=new Set(),runCount=rows[0]?.unlockPacks?.length;
 if(!Number.isSafeInteger(runCount)||runCount<1)throw Error("Missing simulation runs");
 for(const row of rows){
  if(typeof row.id!=="string"||ids.has(row.id)||!PROGRESSION_TIERS.includes(row.rarity)||!Array.isArray(row.unlockPacks)||row.unlockPacks.length!==runCount||row.unlockPacks.some(p=>p!==null&&(!Number.isSafeInteger(p)||p<0)))throw Error("Invalid theme progression sample: "+row.id);
  ids.add(row.id);
 }
 const themes=rows.map(row=>({id:row.id,rarity:row.rarity,medianPacks:quantile(row.unlockPacks,.5),p90Packs:quantile(row.unlockPacks,.9),completionRate:row.unlockPacks.filter(p=>p!==null).length/runCount}));
 const tiers=PROGRESSION_TIERS.map(rarity=>{
  const group=rows.filter(r=>r.rarity===rarity),samples=group.flatMap(r=>r.unlockPacks);
  return {rarity,themeCount:group.length,medianPacks:samples.length?quantile(samples,.5):null,p90Packs:samples.length?quantile(samples,.9):null,completionRate:samples.length?samples.filter(p=>p!==null).length/samples.length:null};
 });
 const available=tiers.filter(t=>t.themeCount>0),inversions=[],unresolved=[];
 for(let i=1;i<available.length;i++){
  const lower=available[i-1],higher=available[i];
  if(lower.medianPacks===null||higher.medianPacks===null)unresolved.push({lower:lower.rarity,higher:higher.rarity});
  else if(lower.medianPacks>=higher.medianPacks)inversions.push({lower:lower.rarity,higher:higher.rarity,lowerMedian:lower.medianPacks,higherMedian:higher.medianPacks});
 }
 return {runCount,themes,tiers,inversions,unresolved,ordered:!inversions.length&&!unresolved.length&&available.length===PROGRESSION_TIERS.length};
}
