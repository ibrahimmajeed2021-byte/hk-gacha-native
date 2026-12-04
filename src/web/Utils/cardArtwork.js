export function artworkSources(card){
 const fallback=/^(hollow|silksong)-[a-z0-9-]+$/.test(card.id||"")?"https://hk-gacha-api.surge.sh/api/gacha/fallback-artwork/"+card.id+".svg":null;
 return [...new Set([card.imageUrl,card.cardFallbackUrl,fallback,card.iconFallbackUrl].filter(url=>typeof url==="string"&&/^https:\/\//.test(url)))];
}
// Packs persist their original pulls. Refresh presentation metadata only,
// never change a saved pull's identity, rarity, score, or reveal order.
const artworkKeys=["imageUrl","cardFallbackUrl","iconFallbackUrl","artworkStatus","artworkSource","artworkComposition","needsSpecificArtwork","artworkDesign","artworkRelation"];
const hasDescription=value=>typeof value==="string" && Boolean(value.trim()) && !/^(?:no description available|description not available|unknown|tbd|n\/a|coming soon)[.!]?$/i.test(value.trim());
export function refreshSavedArtwork(pack,catalogue){
 const byId=new Map((Array.isArray(catalogue)?catalogue:[]).map(c=>[c.id,c]));
 return pack.map(saved=>{
  const current=byId.get(saved.id);
  if(!current)return saved;
  const updates=Object.fromEntries(artworkKeys.map(key=>[key,current[key]]));
  if(saved.rarity!==current.rarity)updates.currentRarity=current.rarity;
  // A corrected subject category is presentation metadata; saved pack
  // snapshots, rarity, score and identity remain unchanged.
  if(typeof current.category==="string"&&current.category)updates.category=current.category;
  if(current.catalogueReview)updates.catalogueReview=current.catalogueReview;
  // Text and its attribution must travel together. Preserve the saved text
  // when the current catalogue is temporarily unavailable or incomplete.
  if(hasDescription(current.description)){
   updates.description=current.description;
   updates.descriptionSource=current.descriptionSource;
  }
  if(Object.keys(updates).every(key=>saved[key]===updates[key]))return saved;
  return {...saved,...updates};
 });
}
