// UI-only receipts, separate from saved collections and backup schemas.
export const packRewardsKey=mode=>"hkGacha.packRewards.v1."+mode;
export function packRewardIdentity(progress) {
  if (!progress?.pack?.length) return null;
  return JSON.stringify([progress.packId,progress.packOpenedAt,progress.packsOpened,progress.pack.map(card=>card?.id)]);
}
export function emptyPackRewards(progress) {
  return {identity:packRewardIdentity(progress),achievements:[],themeIds:[],dismissedThemes:[]};
}
export function readPackRewards(progress, mode, storage) {
  const empty=emptyPackRewards(progress);
  if (mode!=="normal" || !empty.identity) return empty;
  try {
    const saved=JSON.parse((storage??globalThis.localStorage).getItem(packRewardsKey(mode)));
    if (saved?.identity!==empty.identity || !Array.isArray(saved.achievements) || !Array.isArray(saved.dismissedThemes)) return empty;
    return {...empty,achievements:saved.achievements.filter(a=>typeof a?.id==="string"&&typeof a.name==="string"),
      themeIds:uniqueThemeIds(saved.themeIds),dismissedThemes:saved.dismissedThemes.filter(id=>typeof id==="string")};
  } catch {return empty;}
}
export function savePackRewards(mode,record,storage) {
  if(mode!=="normal")return;
  try {(storage??globalThis.localStorage).setItem(packRewardsKey(mode),JSON.stringify(record));} catch {}
}
export function clearPackRewards(mode,storage) {
  try {(storage??globalThis.localStorage).removeItem(packRewardsKey(mode));} catch {}
  if(mode==="normal")saveShopThemeIds([],storage);
}
export function appendPackRewards(record,progress,mode,achievements,newThemes=[]) {
  const identity=packRewardIdentity(progress);
  if(mode!=="normal" || !identity)return emptyPackRewards(progress);
  const current=record?.identity===identity?record:emptyPackRewards(progress);
  if(!achievements.length&&!newThemes.length)return current;
  const byId=new Map(current.achievements.map(a=>[a.id,a]));
  for(const a of achievements) {
    if(!a.unlocked || !a.id || !a.name)continue;
    // Store only JSON-safe optional fields so receipts have the same shape
    // before and after a localStorage round trip.
    byId.set(a.id,{
      id:a.id,
      name:a.name,
      ...(typeof a.rarity==="string"?{rarity:a.rarity}:{}),
      ...(Number.isSafeInteger(a.geoEarned)&&a.geoEarned>0?{geoEarned:a.geoEarned}:{}),
      ...(typeof a.themeId==="string"&&a.themeId?{
        themeId:a.themeId,
        ...(typeof a.themeName==="string"?{themeName:a.themeName}:{}),
      }:{}),
    });
  }
  return {...current,achievements:[...byId.values()],themeIds:uniqueThemeIds([...(current.themeIds??[]),...newThemes.map(t=>t.id)])};
}
export function dismissPackTheme(record,progress,id) {
  if(record?.identity!==packRewardIdentity(progress)||record.dismissedThemes.includes(id))return record;
  return {...record,dismissedThemes:[...record.dismissedThemes,id]};
}
export function getPackThemeQueue(record,progress,mode,library,getAvailability,getTier) {
  if(mode!=="normal"||!record?.identity||record.identity!==packRewardIdentity(progress)
    ||!progress.pack.every((_,i)=>progress.revealed.includes(i)))return [];
  const ids=new Set([...(record.themeIds??[]),...record.achievements.map(a=>a.themeId).filter(Boolean)]);
  return library.filter(t=>ids.has(t.id)&&t.category!=="standard"&&!record.dismissedThemes.includes(t.id)
    &&getAvailability(t.id)==="unlocked")
    .sort((a,b)=>getTier(b)-getTier(a)||a.name.localeCompare(b.name,"en-GB")||a.id.localeCompare(b.id));
}

// Merge actual transaction receipts with new unlocks. An already-paid or
// migrated achievement never gets an estimated Geo reward.
export function mergeAchievementRewards(unlocks,receipts){
  const result=new Map(unlocks.map(a=>[a.id,a]));
  for(const receipt of receipts){
    if(!Number.isSafeInteger(receipt.geoEarned)||receipt.geoEarned<=0)continue;
    result.set(receipt.id,{...result.get(receipt.id),...receipt});
  }
  return [...result.values()];
}

const uniqueThemeIds=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==="string"&&id.length>0&&id.length<=160))]:[];
export const SHOP_THEME_REWARDS_KEY="hkGacha.shopThemeRewards.v1";
export function readShopThemeIds(storage){
  try{return uniqueThemeIds(JSON.parse((storage??globalThis.localStorage).getItem(SHOP_THEME_REWARDS_KEY)));}catch{return [];}
}
export function saveShopThemeIds(ids,storage){
  try{const store=storage??globalThis.localStorage;const next=uniqueThemeIds(ids);if(next.length)store.setItem(SHOP_THEME_REWARDS_KEY,JSON.stringify(next));else store.removeItem(SHOP_THEME_REWARDS_KEY);}catch{}
}
export function getShopThemeQueue(ids,library,getAvailability,getTier){
  const pending=new Set(ids);
  return library.filter(t=>pending.has(t.id)&&t.category!=="standard"&&getAvailability(t.id)==="unlocked")
    .sort((a,b)=>getTier(b)-getTier(a)||a.name.localeCompare(b.name,"en-GB")||a.id.localeCompare(b.id));
}
