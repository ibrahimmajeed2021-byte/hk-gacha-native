// Preserve v1.13.0 rarity milestones and completion rewards only once.
import previous from "../Config/v113-rarity-requirements.json" with {type:"json"};
import {BALANCE_COUNTS} from "../Config/balance.js";
export const DEFINITIVE_REWARD_MIGRATION="definitive-rarity-v1";
const tiers=Object.keys(BALANCE_COUNTS),percents=[10,25,50,75,90,100];
const milestones=tiers.flatMap(tier=>percents.map(percent=>({tier,percent,id:percent===100?"complete-"+tier:"unique-"+tier+"-"+percent,target:Math.ceil(BALANCE_COUNTS[tier]*percent/100)})));
const validIds=new Set(milestones.map(m=>m.id));
export function validateV113Snapshot(snapshot=previous){
 if(snapshot?.catalogueRevision!=="1082-fe8e64b2"||!snapshot.requiredIds)return false;
 const ids=new Set();
 for(const t of tiers){
  const list=snapshot.requiredIds[t];
  if(!Array.isArray(list)||list.length!==BALANCE_COUNTS[t])return false;
  for(const id of list){if(typeof id!=="string"||!id||ids.has(id))return false;ids.add(id);}
 }
 return ids.size===1082;
}
if(!validateV113Snapshot())throw Error("Invalid v1.13 rarity snapshot");
function priorEarned(progress){
 const owned=new Set(progress.collectedIds||[]);
 const counts=Object.fromEntries(tiers.map(t=>[t,previous.requiredIds[t].filter(id=>owned.has(id)).length]));
 return milestones.filter(m=>counts[m.tier]>=m.target).map(m=>m.id);
}
function validMarker(value){
 return value?.version===DEFINITIVE_REWARD_MIGRATION&&Array.isArray(value.earnedMilestones)&&new Set(value.earnedMilestones).size===value.earnedMilestones.length&&value.earnedMilestones.every(id=>validIds.has(id));
}
export function validSavedDefinitiveRewards(progress,mode){
 const marker=progress?.definitiveRewardMigration;
 if(marker===undefined)return true;
 if(mode!=="normal"||!validMarker(marker))return false;
 const eligible=new Set(priorEarned(progress));
 return marker.earnedMilestones.every(id=>eligible.has(id));
}
export function prepareDefinitiveProgress(progress,mode){
 if(mode!=="normal")return progress;
 const marker=progress.definitiveRewardMigration;
 if(marker!==undefined&&validSavedDefinitiveRewards(progress,mode))return progress;
 return {...progress,definitiveRewardMigration:{version:DEFINITIVE_REWARD_MIGRATION,earnedMilestones:marker===undefined?priorEarned(progress):[]}};
}
export function hasDefinitiveReward(progress,id){
 const marker=progress?.definitiveRewardMigration;
 return validMarker(marker)&&marker.earnedMilestones.includes(id);
}
