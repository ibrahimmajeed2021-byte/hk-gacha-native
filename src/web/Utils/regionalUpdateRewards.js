// Compare the same ownership against two verified requirement snapshots.
// Do not infer an update unlock from an empty or unavailable catalogue.
export function compareRegionalUpdate({previousThemes,currentThemes,cards,progress,previouslyEarnedIds=[],mode="normal"}){
 if(mode!=="normal")return null;
 if(!Array.isArray(previousThemes)||!Array.isArray(currentThemes)||!previousThemes.length||previousThemes.length!==currentThemes.length||!Array.isArray(cards)||!cards.length||!Array.isArray(progress?.collectedIds)||!Array.isArray(previouslyEarnedIds))return null;
 const byId=new Map(cards.map(c=>[c.id,c.game]));
 if(byId.size!==cards.length)return null;
 const read=themes=>{
  const map=new Map();
  for(const t of themes){
   const ids=t?.requirement?.requiredCardIds;
   if(typeof t?.id!=="string"||map.has(t.id)||!["hollow","silksong"].includes(t.game)||t.requirement?.type!=="region"||!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.some(id=>byId.get(id)!==t.game))return null;
   map.set(t.id,t);
  }
  return map;
 };
 const before=read(previousThemes),after=read(currentThemes);
 if(!before||!after||[...before].some(([id,t])=>after.get(id)?.game!==t.game))return null;
 const owned=new Set(progress.collectedIds),earned=new Set(previouslyEarnedIds);
 const complete=t=>t.requirement.requiredCardIds.every(id=>owned.has(id));
 const newlyUnlocked=[],preserveUnlocked=[];
 for(const [id,next] of after){
  const old=before.get(id),wasComplete=complete(old)||earned.has(id),isComplete=complete(next);
  if(wasComplete&&!isComplete)preserveUnlocked.push(id);
  if(!wasComplete&&isComplete)newlyUnlocked.push(id);
 }
 return {newlyUnlocked,preserveUnlocked};
}

// Keep the persistent queue until each celebration is acknowledged.
// The caller must persist this marker before displaying it and scope it
// to the Normal save. Reopening the same release must not recompute it.
export function prepareRegionalUpdateMarker(existing,release,comparison){
 if(typeof release!=="string"||!release||!comparison)return existing;
 if(existing?.release===release)return existing;
 return {release,pendingThemeIds:[...new Set([...(existing?.pendingThemeIds||[]),...comparison.newlyUnlocked])],preservedThemeIds:[...new Set([...(existing?.preservedThemeIds||[]),...comparison.preserveUnlocked])]};
}
export function acknowledgeRegionalUpdateTheme(marker,id){
 if(!marker?.pendingThemeIds?.includes(id))return marker;
 return {...marker,pendingThemeIds:marker.pendingThemeIds.filter(value=>value!==id)};
}
