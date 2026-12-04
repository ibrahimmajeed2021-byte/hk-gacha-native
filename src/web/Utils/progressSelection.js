// Libraries only consume collection identity and (for themes) earned markers.
export function sameCollectedIds(a,b){
  return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((id,i)=>id===b[i]);
}
export function sameRewardProgress(a,b){
  return sameCollectedIds(a?.collectedIds,b?.collectedIds)&&
    ["rarityRewardMigration","definitiveRewardMigration","regionalRewardMigration","regionalUpdateV2"].every(key=>JSON.stringify(a?.[key])===JSON.stringify(b?.[key]));
}

// Shop themes only depend on milestones, not regeneration, duplicate ledger,
// current pack income or active booster remaining duration.
function merchantThemeKey(g){
  if(!g)return null;
  const h=g.merchantHistory;
  return JSON.stringify([g.earned,g.purchaseReceipts.length,g.levels,
    h?[h.purchased,h.activated,h.legendary,h.mythic]:[Object.keys(g.inventory),Object.keys(g.lastPurchasedAt),Object.values(g.active).filter(Boolean).map(a=>a.id)]]);
}
export function sameMerchantThemeProgress(a,b){return a===b||merchantThemeKey(a)===merchantThemeKey(b);}
