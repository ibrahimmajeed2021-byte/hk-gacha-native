// Preserve pre-v1.14 completions for regions whose requirements grew.
import previous from "../Config/v113-regional-requirements.json" with {type:"json"};
import raritySnapshot from "../Config/v113-rarity-requirements.json" with {type:"json"};
export const REGIONAL_REWARD_MIGRATION="definitive-region-v1";
const knownIds=new Set(Object.values(raritySnapshot.requiredIds).flat());
const entries=Object.entries(previous.requiredIds);
if(previous.catalogueRevision!=="1082-fe8e64b2"||entries.length!==42||entries.some(([id,ids])=>! /^(hollow|silksong)-theme-[a-z0-9-]+$/.test(id)||!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.some(c=>!knownIds.has(c)||c.split("-")[0]!==id.split("-")[0])))throw Error("Invalid regional entitlement snapshot");
const validIds=new Set(entries.map(([id])=>id));
function eligible(progress){
 const owned=new Set(progress?.collectedIds||[]);
 return entries.filter(([,ids])=>ids.every(id=>owned.has(id))).map(([id])=>id);
}
function validMarker(marker){
 return marker?.version===REGIONAL_REWARD_MIGRATION&&Array.isArray(marker.earnedThemes)&&new Set(marker.earnedThemes).size===marker.earnedThemes.length&&marker.earnedThemes.every(id=>validIds.has(id));
}
export function validSavedRegionalRewards(progress,mode){
 const marker=progress?.regionalRewardMigration;
 if(marker===undefined)return true;
 if(mode!=="normal"||!validMarker(marker))return false;
 const earned=new Set(eligible(progress));
 return marker.earnedThemes.every(id=>earned.has(id));
}
export function prepareRegionalProgress(progress,mode){
 if(mode!=="normal")return progress;
 const marker=progress.regionalRewardMigration;
 if(marker!==undefined&&validSavedRegionalRewards(progress,mode))return progress;
 return {...progress,regionalRewardMigration:{version:REGIONAL_REWARD_MIGRATION,earnedThemes:marker===undefined?eligible(progress):[]}};
}
export function hasRegionalReward(progress,id){
 const marker=progress?.regionalRewardMigration;
 return validMarker(marker)&&marker.earnedThemes.includes(id);
}
