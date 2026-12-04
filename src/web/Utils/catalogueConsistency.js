const tiers=["common","uncommon","rare","epic","legendary","mythic"];
// Same deterministic identity as the API builder; cache by immutable response.
const fingerprints=new WeakMap();
export function catalogueFingerprint(cards){
 if(!Array.isArray(cards))return null;
 if(fingerprints.has(cards))return fingerprints.get(cards);
 let h=2166136261;
 const data=cards.map(c=>[c.id,c.game,c.category,c.rarity].join("|")).sort().join("\n");
 for(let i=0;i<data.length;i++){h^=data.charCodeAt(i);h=Math.imul(h,16777619);}
 const result=cards.length+"-"+(h>>>0).toString(16).padStart(8,"0");fingerprints.set(cards,result);return result;
}
export function validateCatalogue(cards,config){
 if(!Array.isArray(cards)||!cards.length||!Array.isArray(config?.rarities)||config.rarities.length!==tiers.length||!config.previewReady)return false;
 const ids=new Set(),counts=Object.fromEntries(tiers.map(t=>[t,0])),games=new Set();
 for(const card of cards){
  if(!card||typeof card.id!=="string"||!card.id||ids.has(card.id)||!["hollow","silksong"].includes(card.game)||!tiers.includes(card.rarity))return false;
  ids.add(card.id);counts[card.rarity]++;games.add(card.game);
 }
 if(games.size!==2||new Set(config.rarities.map(r=>r.id)).size!==tiers.length||config.rarities.some(r=>!tiers.includes(r.id)||!Number.isFinite(r.weight)||r.weight<=0||counts[r.id]===0))return false;
 if(config.previewCounts&&tiers.some(t=>config.previewCounts[t]!==counts[t]))return false;
 if(config.catalogueSize!==undefined&&config.catalogueSize!==cards.length)return false;
 if(config.catalogueRevision!==undefined&&(config.catalogueSize!==cards.length||config.catalogueRevision!==catalogueFingerprint(cards)))return false;
 return true;
}
export function regionalCatalogueMatches(cards,config,regions){
 if(!Array.isArray(cards)||!Array.isArray(regions?.themes))return false;
 if(config?.catalogueRevision!==undefined||regions.catalogueRevision!==undefined){
  if(typeof config?.catalogueRevision!=="string"||regions.catalogueRevision!==config.catalogueRevision||config.catalogueRevision!==catalogueFingerprint(cards)||regions.catalogueSize!==cards.length)return false;
  if(regions.themes.some(t=>!Array.isArray(t.requirement?.requiredCardIds)||!t.requirement.requiredCardIds.length||new Set(t.requirement.requiredCardIds).size!==t.requirement.requiredCardIds.length))return false;
 }
 const ids=new Map(cards.map(c=>[c.id,c.game]));
 return regions.themes.every(theme=>Array.isArray(theme.requirement?.requiredCardIds)&&theme.requirement.requiredCardIds.every(id=>ids.get(id)===theme.game));
}
