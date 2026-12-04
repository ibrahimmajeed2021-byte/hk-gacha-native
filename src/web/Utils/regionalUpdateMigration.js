import snapshot from "../Config/regional-update-v2.json" with {type:"json"};
import {compareRegionalUpdate,prepareRegionalUpdateMarker,acknowledgeRegionalUpdateTheme} from "./regionalUpdateRewards.js";

export const REGIONAL_UPDATE_RELEASE=snapshot.release;
const byTheme=new Map(snapshot.themes.map(t=>[t.id,t]));
const asTheme=(t,key)=>({id:t.id,game:t.game,requirement:{type:"region",requiredCardIds:t[key]}});
const previousThemes=snapshot.themes.map(t=>asTheme(t,"previous"));
const currentThemes=snapshot.themes.map(t=>asTheme(t,"current"));
const cards=[...new Set(snapshot.themes.flatMap(t=>[...t.previous,...t.current]))].map(id=>({id,game:id.split("-")[0]}));
if(byTheme.size!==101||snapshot.catalogueRevision!=="1082-c020ab1e"||!compareRegionalUpdate({previousThemes,currentThemes,cards,progress:{collectedIds:[]}}))throw Error("Invalid bundled regional requirements");
const complete=(ids,owned)=>ids.every(id=>owned.has(id));
const validIds=ids=>Array.isArray(ids)&&new Set(ids).size===ids.length&&ids.every(id=>byTheme.has(id));

export function validRegionalUpdateProgress(progress,mode){
 const marker=progress?.regionalUpdateV2;
 if(marker===undefined)return true;
 if(mode!=="normal"||marker?.release!==REGIONAL_UPDATE_RELEASE||!validIds(marker.pendingThemeIds)||!validIds(marker.preservedThemeIds)||!Array.isArray(progress?.collectedIds))return false;
 const owned=new Set(progress.collectedIds);
 return marker.pendingThemeIds.every(id=>complete(byTheme.get(id).current,owned)&&!marker.preservedThemeIds.includes(id))&&marker.preservedThemeIds.every(id=>complete(byTheme.get(id).previous,owned));
}
export function prepareRegionalUpdateProgress(progress,mode){
 if(mode!=="normal")return progress;
 if(progress.regionalUpdateV2!==undefined){
  if(validRegionalUpdateProgress(progress,mode))return progress;
  throw Error("Invalid saved regional update marker. Restore a valid backup.");
 }
 const comparison=compareRegionalUpdate({previousThemes,currentThemes,cards,progress,previouslyEarnedIds:progress.regionalRewardMigration?.earnedThemes||[],mode});
 if(!comparison)throw Error("Unable to compare bundled regional requirements");
 // Older entitlements already remain protected by their own migration.
 const owned=new Set(progress.collectedIds);
 comparison.preserveUnlocked=comparison.preserveUnlocked.filter(id=>complete(byTheme.get(id).previous,owned));
 return {...progress,regionalUpdateV2:prepareRegionalUpdateMarker(undefined,REGIONAL_UPDATE_RELEASE,comparison)};
}
export function hasRegionalUpdateReward(progress,id,owned=new Set(progress?.collectedIds||[])){
 const t=byTheme.get(id),marker=progress?.regionalUpdateV2;
 return !!t&&marker?.release===REGIONAL_UPDATE_RELEASE&&Array.isArray(marker.preservedThemeIds)&&marker.preservedThemeIds.includes(id)&&complete(t.previous,owned);
}
export function regionalUpdateSnapshotMatches(regionalData){
 if(regionalData?.catalogueRevision!==snapshot.catalogueRevision||!Array.isArray(regionalData.themes)||regionalData.themes.length!==byTheme.size)return false;
 const seen=new Set();
 return regionalData.themes.every(t=>{
  const expected=byTheme.get(t.id),ids=t.requirement?.requiredCardIds;
  if(!expected||seen.has(t.id)||expected.game!==t.game||t.requirement?.type!=="region"||!Array.isArray(ids)||ids.length!==expected.current.length)return false;
  seen.add(t.id);
  const actual=new Set(ids);
  return actual.size===ids.length&&expected.current.every(id=>actual.has(id));
 });
}
// Acknowledge only against the current persisted Normal save. This preserves
// all Geo, pack, collection and clock fields, including changes from other tabs.
export function acknowledgeSavedRegionalTheme(storage,id){
 const key="hkGacha.progress.v1.normal",raw=storage.getItem(key);
 if(!raw)return false;
 const progress=JSON.parse(raw);
 if(!validRegionalUpdateProgress(progress,"normal"))return false;
 const marker=progress.regionalUpdateV2;
 if(!marker)return false;
 if(!marker.pendingThemeIds.includes(id))return true;
 const next={...progress,regionalUpdateV2:acknowledgeRegionalUpdateTheme(marker,id)};
 if(storage.getItem(key)!==raw)return false;
 storage.setItem(key,JSON.stringify(next));
 return true;
}

// Geo-enabled reads stay side-effect free; persist the new marker after mount.
// Only write when the on-disk collection still equals the migrated collection.
export function persistSavedRegionalUpdate(storage,progress){
 const key="hkGacha.progress.v1.normal",raw=storage.getItem(key);
 if(!raw)return "unchanged";
 const saved=JSON.parse(raw);
 if(saved.regionalUpdateV2!==undefined)return validRegionalUpdateProgress(saved,"normal")?"unchanged":"invalid";
 if(!Array.isArray(saved.collectedIds)||!Array.isArray(progress?.collectedIds)||saved.collectedIds.length!==progress.collectedIds.length||saved.collectedIds.some((id,i)=>id!==progress.collectedIds[i])||!progress.regionalUpdateV2||!validRegionalUpdateProgress(progress,"normal"))return "invalid";
 if(storage.getItem(key)!==raw)return "invalid";
 storage.setItem(key,JSON.stringify({...saved,regionalUpdateV2:progress.regionalUpdateV2}));
 return "written";
}
