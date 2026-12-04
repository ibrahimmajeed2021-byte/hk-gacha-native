// Presentation only: never grant rewards or modify saved progress.
export function confirmAchievements(achievements,getAvailability) {
  return achievements.map(a=>{
    if(!a.themeId)return a;
    const availability=getAvailability(a.themeId);
    return availability==="unavailable"||!availability
      ?{...a,unlocked:false,requirementsAvailable:false,percentage:0}
      :{...a,unlocked:a.unlocked&&availability==="unlocked"};
  });
}
export function rewardSummary(items,isUnlocked,isAvailable,completeData) {
  const unlocked=items.filter(isUnlocked).length;
  const complete=Boolean(completeData&&items.length&&items.every(isAvailable));
  return {unlocked,total:complete?items.length:null,percentage:complete?unlocked/items.length*100:null};
}
export function getThemeGameBreakdown(theme,availability) {
  if(availability==="unavailable"||!theme?.requirementsAvailable||!theme.total)return [];
  const missing=new Set(theme.missingCards.map(c=>c.id));
  const groups=new Map();
  for(const card of theme.requiredCards) {
    if(!["hollow","silksong"].includes(card.game))continue;
    if(!groups.has(card.game))groups.set(card.game,{id:card.game,name:card.game==="hollow"?"Hollow Knight":"Silksong",total:0,collected:0});
    const group=groups.get(card.game);group.total++;if(!missing.has(card.id))group.collected++;
  }
  return ["hollow","silksong"].map(id=>groups.get(id)).filter(Boolean);
}
