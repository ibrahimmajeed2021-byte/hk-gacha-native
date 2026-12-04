import {prepareRegionalUpdateProgress} from "./regionalUpdateMigration.js";
import {prepareRegionalProgress} from "./regionalRewardMigration.js";
import {prepareDefinitiveProgress} from "./definitiveRewardMigration.js";
import legacyRequirements from "../Config/legacy-rarity-requirements.json" with {type:"json"};
// Pure migration foundation. The release must supply a verified immutable
// legacy requirements snapshot, bundled with the app rather than fetched live.
// It must run before a player can open a pack with the new catalogue.
export const RARITY_REWARD_MIGRATION = "rarity-rebalance-v1";
export const LEGACY_RARITY_COUNTS = Object.freeze({
 common:160,uncommon:208,rare:329,epic:263,legendary:109,mythic:13,
});
export const LEGACY_THEME_IDS = Object.freeze({
 common:"forgotten-kingdom",uncommon:"emerald-sanctuary",rare:"azure-kingdom",
 epic:"dream-realm",legendary:"golden-ascension",mythic:"crimson-eclipse",
});
const tiers=Object.keys(LEGACY_RARITY_COUNTS);
export function validateLegacyRequirements(snapshot){
 if(snapshot?.catalogueRevision!=="1082-60bb0261"||!snapshot.requiredIds)return false;
 const all=new Set();
 for(const tier of tiers){
  const ids=snapshot.requiredIds[tier];
  if(!Array.isArray(ids)||ids.length!==LEGACY_RARITY_COUNTS[tier])return false;
  for(const id of ids){
   if(typeof id!=="string"||!id||all.has(id))return false;
   all.add(id);
  }
 }
 return all.size===1082;
}
export function validMigration(value){
 return value?.version===RARITY_REWARD_MIGRATION&&Array.isArray(value.earnedRarities)&&
  value.earnedRarities.every(t=>tiers.includes(t))&&new Set(value.earnedRarities).size===value.earnedRarities.length;
}
export function migrateRarityRewards(progress,mode,snapshot){
 if(mode!=="normal")return progress;
 if(validMigration(progress.rarityRewardMigration))return progress;
 if(!validateLegacyRequirements(snapshot))throw Error("Legacy rarity requirements are missing or invalid.");
 const owned=new Set(progress.collectedIds||[]);
 const earnedRarities=tiers.filter(t=>snapshot.requiredIds[t].every(id=>owned.has(id)));
 return {...progress,rarityRewardMigration:{version:RARITY_REWARD_MIGRATION,earnedRarities}};
}
export function hasLegacyRarityReward(progress,tier){
 const migration=progress?.rarityRewardMigration;
 return validMigration(migration)&&migration.earnedRarities.includes(tier);
}

export const legacyRarityById=new Map(Object.entries(legacyRequirements.requiredIds).flatMap(([tier,ids])=>ids.map(id=>[id,tier])));
export function validSavedLegacyRewards(progress,mode,snapshot=legacyRequirements){
 const value=progress?.rarityRewardMigration;
 if(value===undefined)return true;
 if(mode!=="normal"||!validMigration(value))return false;
 const owned=new Set(progress.collectedIds||[]);
 return value.earnedRarities.every(t=>snapshot.requiredIds[t].every(id=>owned.has(id)));
}
export function prepareBalanceProgress(progress,mode){
 if(mode!=="normal")return progress;
 const base=progress.rarityRewardMigration!==undefined
  ?validSavedLegacyRewards(progress,mode)?progress:{...progress,rarityRewardMigration:{version:RARITY_REWARD_MIGRATION,earnedRarities:[]}}
  :migrateRarityRewards(progress,mode,legacyRequirements);
 return prepareRegionalUpdateProgress(prepareRegionalProgress(prepareDefinitiveProgress(base,mode),mode),mode);
}
// Only the migration marker is written. A failed write leaves the old save intact.
export function readAndMigrateSavedProgress(storage,key,mode,raw,saved){
 const next=prepareBalanceProgress(saved,mode);
 if(next!==saved){
  try{if(storage.getItem(key)===raw)storage.setItem(key,JSON.stringify(next));}catch{/* Next successful save includes the marker. */}
 }
 return next;
}
