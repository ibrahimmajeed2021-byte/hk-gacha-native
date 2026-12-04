// Merchant’s Legacy release catalogue. Keep the flag explicit for preview and regression builds.
export const MERCHANT_LEGACY_ENABLED = true;
const upgrade = (id,name,values,prices) => ({id,name,kind:"upgrade",values,prices});
const item = (id,name,group,rarity,price,effect,cooldownDays=0) => ({id,name,kind:"consumable",group,rarity,price,effect,cooldownDays});
export const MERCHANT_ITEMS = Object.freeze([
  upgrade("collectors-instinct","Collector's Instinct",[0,5,10,15,20,25],[800,1500,2500,4000,6000]),
  upgrade("scholars-wisdom","Scholar's Wisdom",[0,5,10,15,20,25],[800,1500,2500,4000,6000]),
  upgrade("merchants-privilege","Merchant's Privilege",[0,2,4,6,8,10],[1000,1800,3000,4800,7000]),
  upgrade("royal-reserves","Royal Reserves",[0,3,6,9,12,15],[1200,2200,3500,5500,8000]),
  upgrade("fortunes-legacy","Fortune's Legacy",[0,3,6,9,12,15],[1500,2500,4000,6500,10000]),
  item("hallownest-compass","Hallownest Compass","collection","rare",200,{packs:3,game:"hollow",selection:2}),
  item("pharloom-compass","Pharloom Compass","collection","rare",200,{packs:3,game:"silksong",selection:2}),
  item("cartographers-map","Cartographer's Map","collection","epic",400,{packs:3,target:"region",selection:2,missingOnly:true,precision:.25}),
  item("hunters-mark","Hunter's Mark","collection","epic",350,{packs:3,target:"category",selection:2}),
  item("forgotten-memory","Forgotten Memory","guarantee","legendary",1000,{packs:1,missing:"rolled-rarity"},7),
  item("void-heart","Void Heart","guarantee","mythic",2500,{packs:1,missing:"chosen-rarity"},14),
  item("overflowing-vessel","Overflowing Vessel","special-pack","epic",500,{packs:1,cards:10},7),
  item("kings-tribute","King's Tribute","guarantee","legendary",1200,{packs:1,minRarity:"epic"},7),
  item("pale-kings-treasure","Pale King's Treasure","guarantee","mythic",3500,{packs:1,minRarity:"legendary"},14),
  item("dream-gate","Dream Gate","special-pack","legendary",400,{packs:1,freePack:true},7),
  item("dream-nail","Dream Nail","exchange","rare",75,{duplicates:1,reroll:"same-rarity"}),
  item("purification","Purification","exchange","epic",200,{duplicates:1,reroll:"same-rarity",selection:2}),
  item("essence-of-memory","Essence of Memory","exchange","legendary",500,{duplicates:5,missing:"same-rarity"}),
  item("kings-seal","King's Seal","exchange","mythic",5000,{missing:"chosen-region-card"},14),
  item("merchants-coupon","Merchant's Coupon","discount","rare",25,{discount:25,purchases:1},7),
  item("divine-hourglass","Divine Hourglass","regeneration","legendary",3500,{speed:3,minutes:360},7),
  item("radiant-fortune","Radiant Fortune","fortune","mythic",4000,{packs:1,weight:5,target:"high"},30),
  item("eternal-treasure","Eternal Treasure","guarantee","mythic",20000,{packs:1,missing:"mythic"},30),
].map(item=>Object.freeze({...item,...(item.values?{values:Object.freeze(item.values),prices:Object.freeze(item.prices)}:{effect:Object.freeze(item.effect)})})));

// Subset of core items used by the original core integration regression suite.
export const MERCHANT_CORE_ITEMS = Object.freeze(MERCHANT_ITEMS.filter(item=>
  item.kind==="upgrade"||["collection","discount","regeneration","fortune"].includes(item.group)));
