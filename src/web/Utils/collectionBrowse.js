export const COLLECTION_VIEW_KEY="hkGacha.collectionView.v1";
export function readCollectionView(storage) {
  try{return (storage??globalThis.localStorage).getItem(COLLECTION_VIEW_KEY)==="list"?"list":"grid";}catch{return "grid";}
}
export function saveCollectionView(view,storage) {
  if(view!=="grid"&&view!=="list")return;
  try{(storage??globalThis.localStorage).setItem(COLLECTION_VIEW_KEY,view);}catch{}
}
const rarityOrder={common:0,uncommon:1,rare:2,epic:3,legendary:4,mythic:5};
// Regions come from the same validated catalogue requirements as theme unlocks.
export function indexRegionalNames(themes,catalog) {
  const names=new Map(),ids=new Set(catalog.map(c=>c.id));
  for(const theme of themes){
    if(theme.requirement?.type!=="region"||!Array.isArray(theme.requirement.requiredCardIds))continue;
    const required=[...new Set(theme.requirement.requiredCardIds)];
    if(!required.length||required.some(id=>!ids.has(id)))continue;
    for(const id of required){
      if(!names.has(id))names.set(id,[]);
      names.get(id).push(theme.name);
    }
  }
  return names;
}
export function filterCollection(cards,{category="all",rarity="all",game="all",themeFilter="all",themeCardIds=new Set(),search="",sortBy="rarity-asc",collectedIds=[],regionNames=new Map()}={}) {
  const words=search.trim().replace(/-/g," ").toLowerCase().split(/\s+/).filter(Boolean);
  const order=sortBy==="recent"?new Map(collectedIds.map((id,index)=>[id,index])):null;
  return cards.filter(card=>{
    if(category!=="all"&&card.category!==category||rarity!=="all"&&card.rarity!==rarity||game!=="all"&&card.game!==game||themeFilter!=="all"&&!themeCardIds.has(card.id))return false;
    if(!words.length)return true;
    const text=[card.name,card.category,card.rarity,card.game==="hollow"?"Hollow Knight":card.game==="silksong"?"Silksong":card.game,...(regionNames.get(card.id)||[])].join(" ").replace(/-/g," ").toLowerCase();
    return words.every(word=>text.includes(word));
  }).sort((a,b)=>{
    const name=String(a.name||"").localeCompare(String(b.name||""));
    if(sortBy==="name-asc")return name;
    if(sortBy==="name-desc")return -name;
    if(sortBy==="recent")return (order.get(b.id)??-1)-(order.get(a.id)??-1)||name;
    const ra=rarityOrder[a.rarity]??6,rb=rarityOrder[b.rarity]??6;
    return (sortBy==="rarity-desc"?rb-ra:ra-rb)||name;
  });
}
