// Source candidates copied from the pinned Guide catalogue, not automatically approved.
export const AREA_ASSET_CANDIDATES=Object.freeze({
  "hollow-theme-ancient-basin": "Screenshot HK Ancient Basin 01.png",
  "hollow-theme-city-of-tears": "Screenshot HK City of Tears 01.png",
  "hollow-theme-crystal-peak": "Screenshot HK Crystal Peak 01.png",
  "hollow-theme-deepnest": "Screenshot HK Deepnest 01.png",
  "hollow-theme-fog-canyon": "Screenshot HK Fog Canyon 01.png",
  "hollow-theme-forgotten-crossroads": "Screenshot HK Forgotten Crossroads 01.png",
  "hollow-theme-fungal-wastes": "Screenshot HK Fungal Wastes 01.png",
  "hollow-theme-greenpath": "Screenshot HK Greenpath 01.png",
  "hollow-theme-howling-cliffs": "Screenshot HK Howling Cliffs 01.png",
  "hollow-theme-kingdoms-edge": "Screenshot HK Kingdom's Edge 01.png",
  "hollow-theme-queens-gardens": "Screenshot HK Queen's Gardens 01.png",
  "hollow-theme-resting-grounds": "Screenshot HK Resting Grounds 01.png",
  "hollow-theme-royal-waterways": "Screenshot HK Royal Waterways 01.png",
  "hollow-theme-white-palace": "Screenshot HK White Palace 01.png",
  "silksong-theme-bellhart": "Screenshot SS Bellhart 01.png",
  "silksong-theme-bilewater": "Screenshot SS Bilewater 01.png",
  "silksong-theme-bone-bottom": "Screenshot SS Bone Bottom 05.png",
  "silksong-theme-deep-docks": "Screenshot SS Deep Docks 01.png",
  "silksong-theme-far-fields": "Screenshot SS Far Fields 01.png",
  "silksong-theme-greymoor": "Screenshot SS Greymoor 01.png",
  "silksong-theme-the-marrow": "Screenshot SS The Marrow 01.png",
  "silksong-theme-mount-fay": "Screenshot SS Mount Fay 01.png",
  "silksong-theme-shellwood": "Screenshot SS Shellwood 01.png",
  "hollow-theme-godhome": "Screenshot HK Hall of Gods 01.png",
  "hollow-theme-the-abyss": "Screenshot HK Abyss 01.png",
  "hollow-theme-colosseum-of-fools": "Screenshot HK Colosseum of Fools 01.png",
  "hollow-theme-dirtmouth": "Screenshot HK Dirtmouth 01.png",
  "hollow-theme-the-hive": "Screenshot HK Hive 01.png",
  "silksong-theme-the-abyss": "Screenshot SS The Abyss 01.png",
  "silksong-theme-the-citadel": "Screenshot SS The Citadel 01.png",
  "silksong-theme-the-cradle": "Screenshot SS Cradle 01.png",
  "silksong-theme-hunters-march": "Screenshot SS Hunter's March 01.png",
  "silksong-theme-the-mist": "Screenshot SS The Mist 01.png",
  "silksong-theme-putrified-ducts": "Screenshot SS Putrified Ducts 01.png",
  "silksong-theme-red-memory": "Screenshot SS Red Memory 01.png",
  "silksong-theme-sands-of-karak": "Screenshot SS Sands of Karak 01.png",
  "silksong-theme-sinners-road": "Screenshot SS Sinner's Road 01.png",
  "silksong-theme-the-slab": "Screenshot SS The Slab 01.png",
  "silksong-theme-underworks": "Screenshot SS Underworks 01.png",
  "silksong-theme-verdania": "Screenshot SS Verdania 01.png",
  "silksong-theme-weavenest-atla": "Screenshot SS Weavenest Atla 01.png",
  "silksong-theme-wisp-thicket": "Screenshot SS Wisp Thicket 01.png",
  "silksong-theme-wormways": "Screenshot SS Wormways 01.png",
  "silksong-theme-choral-chambers": "Screenshot SS Choral Chambers 01.png",
  "silksong-theme-cogwork-core": "Screenshot SS Cogwork Core 01.png",
  "silksong-theme-grand-gate": "Screenshot SS Grand Gate 01.png",
  "silksong-theme-high-halls": "Screenshot SS High Halls 01.png",
  "silksong-theme-memorium": "Screenshot SS Memorium 01.png",
  "silksong-theme-whispering-vaults": "Screenshot SS Whispering Vaults 01.png",
  "silksong-theme-whiteward": "Screenshot SS Whiteward 01.png",
  "silksong-theme-blasted-steps": "Screenshot SS BlastedSteps 01.png"
});
const asset=(id,file,hash,label,position="50% 50%",cardPosition=position)=>Object.freeze({
 id,file,label,position,cardPosition,
 url:"https://cdn.wikimg.net/en/hkwiki/images/thumb/"+hash+"/"+file.replaceAll(" ","_").replaceAll("\'","%27")+"/800px-"+file.replaceAll(" ","_").replaceAll("\'","%27"),
 source:"https://hollowknight.wiki/w/File:"+encodeURIComponent(file.replaceAll(" ","_")),
 local:"/theme-art/"+id+".webp"
});
export const REVIEWED_GAME_ART=Object.freeze({
 "hollow-theme-howling-cliffs":Object.freeze([Object.freeze({...asset("rare-cliffs-wind","Screenshot HK Howling Cliffs 12.png","a/a6","Wind-swept cliffs and pale distant shells","50% 52%","50% 52%"),review:"inspected"})]),
 "hollow-theme-temple-of-the-black-egg":Object.freeze([Object.freeze({...asset("rare-black-egg-bench","Temple Of The Black Egg Bench.png","c/c0","Black Egg bench and luminous seal","58% 65%","65% 67%"),review:"inspected"})]),
 "hollow-theme-mantis-village":Object.freeze([Object.freeze({...asset("rare-mantis-thrones","Screenshot HK Mantis Lords 01.png","6/60","Mantis Lords seated in their village arena","50% 45%","50% 45%"),review:"inspected"})]),
 "silksong-theme-hunters-march":Object.freeze([Object.freeze({...asset("rare-hunters-bones-arena","Screenshot SS Hunter's March 03.png","4/4e","Hanging lanterns and bone arena","50% 43%","51% 43%"),review:"inspected"})]),
 "silksong-theme-the-mist":Object.freeze([Object.freeze({...asset("rare-mist-lights","Screenshot SS The Mist 01.png","7/75","Mist-covered stone passage and glowing lights","56% 63%","65% 64%"),review:"inspected"})]),
 "silksong-theme-sinners-road":Object.freeze([Object.freeze({...asset("rare-sinners-entrance","Screenshot SS Sinner's Road 01.png","7/78","Pointed iron structures at the road entrance","65% 55%","68% 55%"),review:"inspected"})]),
 "silksong-theme-wisp-thicket":Object.freeze([Object.freeze({...asset("rare-wisp-bench","Screenshot SS Wisp Thicket 02.png","4/4a","Teal forest bench and orange wisps","50% 60%","50% 63%"),review:"inspected"})]),
 "silksong-theme-wormways":Object.freeze([Object.freeze({...asset("rare-wormways-tent","Screenshot SS Wormways 01.png","c/c4","Amber-lit cavern at Shakra's tent","40% 60%","36% 60%"),review:"inspected"})]),
 "silksong-theme-memorium":Object.freeze([Object.freeze({...asset("rare-memorium-exhibits","Screenshot SS Memorium 05.png","2/22","Suspended exhibits and gilded museum frames","50% 50%","48% 51%"),review:"inspected"})]),
 "golden-ascension":Object.freeze([
  asset("legendary-ascension-sun","Screenshot HK Radiance 01.png","1/12","Radiance's blazing sun and ascending platforms","45% 42%","45% 40%"),
  asset("legendary-ascension-halo","Screenshot HK Radiance 02.png","6/61","Radiance arena and golden dream circles","65% 35%","66% 35%")
 ]),
 "crimson-eclipse":Object.freeze([
  asset("legendary-crimson-heart","Screenshot HK Nightmare King Grimm 03.png","e/e8","The Nightmare's Heart arena and scarlet lanterns","50% 52%","50% 45%"),
  asset("legendary-crimson-grimm","Screenshot HK Nightmare King Grimm 01.png","9/98","Nightmare King Grimm amid crimson fire","24% 42%","24% 42%")
 ]),
 "golden-kingdom":Object.freeze([
  asset("legendary-kingdom-vaults","Screenshot SS Whispering Vaults 09.png","2/29","Whispering Vaults' golden skyline and ornate balcony","75% 45%","72% 45%"),
  asset("legendary-kingdom-treasury","Screenshot SS High Halls 12.png","a/a1","Entrance to the Rosary Vault","50% 55%","50% 55%")
 ]),
 "hollow-theme-godhome":Object.freeze([
  asset("legendary-godhome-sun","Screenshot HK Godhome 02.png","2/2d","Godhome's radiant sky and divine pillars","47% 45%","35% 44%"),
  asset("legendary-hall-of-gods","Screenshot HK Hall of Gods 01.png","1/1a","The Hall of Gods' golden arch and luminous seal","25% 50%","36% 54%")
 ]),
 "silksong-theme-the-citadel":Object.freeze([
  asset("legendary-citadel-skyline","Screenshot SS The Citadel 02.png","2/21","The Citadel's monumental skyline","53% 43%","56% 43%"),
  asset("legendary-citadel-gate","Screenshot SS Grand Gate 01.png","9/9a","The Grand Gate's intricate golden architecture","24% 48%","25% 54%")
 ]),
 "silksong-theme-the-abyss":Object.freeze([
  asset("epic-abyss-descent","Screenshot SS The Abyss 04.png","3/34","The Abyss — large drop room","50% 76%","50% 65%"),
  asset("epic-abyss-weavenest","Screenshot SS The Abyss 08.png","8/8f","Weavenest Absolom entrance","80% 45%","80% 55%")
 ]),
 "dream-realm":Object.freeze([
  asset("epic-dream-gateway","Screenshot HK Dream Realm 05.png","6/63","Dream Realm — luminous gateway","50% 56%","50% 50%"),
  asset("epic-dream-essence","Screenshot HK Dream Realm 01.png","f/f0","Dream Realm — dream circles and essence","40% 35%","40% 35%")
 ]),
 "merchant-sanctuary":Object.freeze([
  asset("epic-merchant-shakra","Screenshot SS Deep Docks 19.png","2/23","Shakra in Deep Docks","36% 54%","37% 48%"),
  asset("epic-merchant-sly","Screenshot HK Sly 01.png","5/5b","Sly's lantern-lit shop","54% 72%","54% 65%")
 ]),
 "hollow-theme-the-abyss":Object.freeze([Object.freeze({...asset("abyss-birthplace","Screenshot HK Abyss 12.png","3/32","Void-black cavern and discarded shells","56% 50%","65% 54%"),review:"inspected"}),Object.freeze({...asset("epic-hk-abyss-lighthouse","Screenshot HK Abyss 05.png","6/6e","The Abyss lighthouse casting light across the Void","63% 48%","60% 50%"),review:"inspected"})]),
 "hollow-theme-colosseum-of-fools":Object.freeze([Object.freeze({...asset("colosseum-shell","Screenshot HK Colosseum of Fools 01.png","e/ee","The enormous chained shell of the Colosseum","60% 45%","70% 45%"),review:"inspected"}),Object.freeze({...asset("epic-colosseum-chains","Screenshot HK Colosseum of Fools 10.png","c/c2","Colosseum chains, cages and ancient railings","58% 50%","57% 50%"),review:"inspected"})]),
 "hollow-theme-dirtmouth":Object.freeze([Object.freeze({...asset("dirtmouth-elderbug-town","Screenshot HK Elderbug 01.png","9/93","Elderbug, the town bench and glowing lampposts","50% 58%","44% 58%"),review:"inspected"})]),
 "hollow-theme-kingdoms-edge":Object.freeze([Object.freeze({...asset("kingdoms-edge-ash","Screenshot HK Kingdom's Edge 01.png","3/3e","Falling ash and pale branching growth","53% 42%","72% 40%"),review:"inspected"})]),
 "hollow-theme-resting-grounds":Object.freeze([Object.freeze({...asset("resting-grounds-shrine","Screenshot HK Resting Grounds 01.png","a/ae","Luminous memorial shrine","48% 48%","43% 47%"),review:"inspected"})]),
 "hollow-theme-path-of-pain":Object.freeze([Object.freeze({...asset("path-of-pain-seal","Path Of Pain Kingsmoulds Room.png","e/ee","Glowing seal framed by thorns","50% 47%","51% 47%"),review:"inspected"}),Object.freeze({...asset("epic-path-of-pain-entrance","Path Of Pain Entrance.png","2/23","Path of Pain entrance with saw and pale architecture","50% 45%","50% 45%"),review:"inspected"})]),
 "silksong-theme-blasted-steps":Object.freeze([Object.freeze({...asset("blasted-steps-shrine","Screenshot SS BlastedSteps 02.png","7/73","Ornate upper bench shrine","50% 50%","50% 47%"),review:"inspected"})]),
 "silksong-theme-bone-bottom":Object.freeze([Object.freeze({...asset("bone-bottom-main-camp","Screenshot SS Bone Bottom 05.png","5/59","Bone Bottom pilgrim camp and glowing lantern","50% 85%","54% 86%"),review:"inspected"})]),
 "silksong-theme-the-cradle":Object.freeze([Object.freeze({...asset("cradle-silk","Screenshot SS Cradle 07.png","7/7b","Grand Mother Silk's luminous chamber","50% 52%","51% 56%"),review:"inspected"}),Object.freeze({...asset("epic-cradle-entrance","Screenshot SS Cradle 01.png","6/6b","The Cradle entrance and woven cages","70% 55%","70% 55%"),review:"inspected"})]),
 "silksong-theme-far-fields":Object.freeze([Object.freeze({...asset("far-fields-chorus","Screenshot SS Far Fields 02.png","9/95","Fourth Chorus arena and fiery cavern","53% 48%","55% 48%"),review:"inspected"})]),
 "silksong-theme-greymoor":Object.freeze([Object.freeze({...asset("greymoor-windmill","Screenshot SS Greymoor 09.png","b/b4","Rainy windmill peak and suspended silk","48% 42%","48% 37%"),review:"inspected"})]),
 "silksong-theme-moss-grotto":Object.freeze([Object.freeze({...asset("moss-grotto-crossings","Screenshot SS Moss Grotto 03.png","8/84","Lush moss-covered crossings","51% 50%","50% 50%"),review:"inspected"})]),
 "silksong-theme-putrified-ducts":Object.freeze([Object.freeze({...asset("ducts-huntress","Screenshot SS Putrified Ducts 01.png","5/5a","Murky circular architecture near the Huntress","53% 48%","55% 54%"),review:"inspected"})]),
 "silksong-theme-red-memory":Object.freeze([Object.freeze({...asset("red-memory-herrah","Screenshot SS Herrah 01.png","6/6d","Hornet and Herrah in the Red Memory","50% 50%","49% 55%"),review:"inspected"}),Object.freeze({...asset("epic-red-memory-weavers","Screenshot SS Weavers 04.png","7/76","Hornet and the Weavers in Red Memory","50% 55%","50% 58%"),review:"inspected"})]),
 "silksong-theme-the-slab":Object.freeze([Object.freeze({...asset("slab-chains","Screenshot SS The Slab 01.png","0/0e","Chained cage and dark prison architecture","48% 43%","48% 44%"),review:"inspected"})]),
 "silksong-theme-underworks":Object.freeze([Object.freeze({...asset("underworks-benches","Screenshot SS Underworks 01.png","e/e3","Underworks entrance and benches","50% 50%","50% 50%"),review:"inspected"})]),
 "silksong-theme-verdania":Object.freeze([Object.freeze({...asset("verdania-arena","Screenshot SS Lost Verdania 12.png","b/b8","Verdania's green arena, luminous motes and water","50% 50%","53% 56%"),review:"inspected"}),Object.freeze({...asset("epic-verdania-castle","Screenshot SS Lost Verdania 06.png","8/86","Verdania luminous castle entrance","48% 50%","48% 50%"),review:"inspected"})]),
 "silksong-theme-choral-chambers":Object.freeze([Object.freeze({...asset("choral-chambers-bells","Screenshot SS Choral Chambers 01.png","c/c8","Hanging bells and gilded platforms","58% 42%","60% 34%"),review:"inspected"})]),
 "silksong-theme-high-halls":Object.freeze([Object.freeze({...asset("high-halls-ornament","Screenshot SS High Halls 01.png","5/5a","Giant filigree ornament and golden light","50% 42%","50% 34%"),review:"inspected"})]),
 "silksong-theme-whispering-vaults":Object.freeze([Object.freeze({...asset("whispering-vaults-aisle","Screenshot SS Whispering Vaults 01.png","0/02","Shadowed columns and shaft of light","47% 45%","45% 47%"),review:"inspected"})]),
 "silksong-theme-songclave":Object.freeze([Object.freeze({...asset("songclave-bench","Save SS Songclave.png","a/a6","Authentic Songclave save-point artwork","50% 56%","50% 53%"),review:"inspected",url:"https://cdn.wikimg.net/en/hkwiki/images/a/a6/Save_SS_Songclave.png"})]),
 "azure-kingdom":Object.freeze([Object.freeze({...asset("azure-blue-lake","Screenshot HK Resting Grounds 08.png","d/d9","Blue Lake's luminous waters","42% 53%","32% 57%"),review:"inspected"})]),
 "hollow-theme-ancient-basin":Object.freeze([asset("ancient-basin-ruins","Screenshot HK Ancient Basin 01.png","3/3f","Ancient stone and fossil architecture","36% 40%","24% 45%")]),
 "hollow-theme-deepnest":Object.freeze([asset("deepnest-cavern","Screenshot HK Deepnest 02.png","4/41","Dark blue caverns and pale bioluminescent growth","50% 43%","36% 38%")]),
 "hollow-theme-fungal-wastes":Object.freeze([asset("fungal-wastes-glow","Screenshot HK Fungal Wastes 01.png","1/1f","Luminous mushroom grove","57% 45%","76% 48%")]),
 "hollow-theme-forgotten-crossroads":Object.freeze([asset("crossroads-pillars","Screenshot HK Forgotten Crossroads 01.png","f/f0","Blue stone arches and suspended chains","50% 40%","50% 40%")]),
 "silksong-theme-the-marrow":Object.freeze([asset("marrow-bell-shrine","Screenshot SS The Marrow 01.png","9/99","The Marrow's ornate bell and stone shrine","50% 38%","50% 38%")]),
 "silksong-theme-cogwork-core":Object.freeze([asset("cogwork-dancers-arena","Screenshot SS Cogwork Core 01.png","3/30","Cogwork Dancers' ornate clockwork arena","50% 44%","50% 40%")]),
 "silksong-theme-whiteward":Object.freeze([asset("whiteward-silk-ward","Screenshot SS Whiteward 01.png","7/71","Whiteward's dark silk-bound chamber","50% 45%","55% 55%")]),
 "hollow-theme-greenpath":Object.freeze([asset("greenpath-bench","Screenshot HK Greenpath 01.png","9/9c","Greenpath's luminous bench and hanging vines","50% 55%","46% 60%")]),
 "hollow-theme-the-hive":Object.freeze([asset("hive-chamber","Screenshot HK Hive 01.png","6/63","The Hive's golden honeycomb chambers","50% 50%","55% 48%")]),
 "hollow-theme-fog-canyon":Object.freeze([asset("fog-canyon-jellies","Screenshot HK Fog Canyon 01.png","b/b3","Fog Canyon's glowing jellyfish","45% 45%","41% 28%")]),
 "hollow-theme-queens-gardens":Object.freeze([asset("queens-gardens-arches","Screenshot HK Queen's Gardens 01.png","9/91","Queen's Gardens' overgrown royal colonnade","50% 50%","65% 45%")]),
 "hollow-theme-royal-waterways":Object.freeze([asset("royal-waterways-channels","Screenshot HK Royal Waterways 01.png","9/90","Royal Waterways' green-lit channels and pipes","50% 55%","50% 46%")]),
 "silksong-theme-shellwood":Object.freeze([asset("shellwood-spire","Screenshot SS Shellwood 01.png","8/83","Shellwood's leafy Weaver structure","50% 50%","50% 48%")]),
 "silksong-theme-bilewater":Object.freeze([asset("bilewater-bench","Screenshot SS Bilewater 01.png","6/60","Bilewater's murky Bilehaven bench","50% 55%","49% 70%")]),
 "silksong-theme-mount-fay":Object.freeze([asset("mount-fay-snow","Screenshot SS Mount Fay 15.png","0/07","Mount Fay's pale snowy ledges","50% 65%","52% 68%")]),
 "silksong-theme-sands-of-karak":Object.freeze([asset("karak-coral","Screenshot SS Sands of Karak 12.png","0/09","Sands of Karak's coral platform and luminous growth","50% 60%","55% 66%")]),
 "hollow-theme-city-of-tears":Object.freeze([
  asset("city-memorial","Screenshot HK City of Tears 07.png","0/05","Hollow Knight memorial fountain","50% 45%"),
  asset("city-streets","Screenshot HK City of Tears 01.png","2/2b","Rainy city streets")
 ]),
 "hollow-theme-white-palace":Object.freeze([asset("white-palace","Screenshot HK White Palace 01.png","f/fb","Pale palace architecture","50% 45%"),Object.freeze({...asset("epic-white-palace-wingmoulds","Screenshot HK White Palace 02.png","d/d1","White Palace luminous architecture and Wingmoulds","28% 48%","35% 48%"),review:"inspected"})]),
 "silksong-theme-bellhart":Object.freeze([asset("bellhart","Screenshot SS Bellhart 01.png","4/49","Haunted Bellhart square","50% 55%")]),
 "silksong-theme-deep-docks":Object.freeze([asset("deep-docks","Screenshot SS Deep Docks 01.png","0/06","Weaver architecture above the lava","50% 55%")]),
 "hollow-theme-crystal-peak":Object.freeze([
  asset("crystal-mine","Screenshot HK Crystal Peak 01.png","6/60","Crystal Peak mining cavern","50% 45%")
 ])
});
// Grand rewards compose existing credited regional sources. They are not
// duplicate registry entries; the same local files are reused.
const MYTHIC_COMPOSITIONS=Object.freeze({
 "eternal-prosperity":Object.freeze([REVIEWED_GAME_ART["silksong-theme-cogwork-core"][0],REVIEWED_GAME_ART["merchant-sanctuary"][1]]),
 "sovereign-of-fortune":Object.freeze([REVIEWED_GAME_ART["hollow-theme-godhome"][0],REVIEWED_GAME_ART["golden-kingdom"][1]]),
 "eternal-kingdoms":Object.freeze([REVIEWED_GAME_ART["hollow-theme-city-of-tears"][0],REVIEWED_GAME_ART["silksong-theme-the-citadel"][0]]),
 "eternal-hallownest":Object.freeze([REVIEWED_GAME_ART["hollow-theme-city-of-tears"][1],REVIEWED_GAME_ART["hollow-theme-white-palace"][0]]),
 "eternal-pharloom":Object.freeze([REVIEWED_GAME_ART["silksong-theme-the-citadel"][0],REVIEWED_GAME_ART["silksong-theme-choral-chambers"][0]])
});
export function gameArtForTheme(id,tier){
 if(tier===6&&Object.hasOwn(MYTHIC_COMPOSITIONS,id))return MYTHIC_COMPOSITIONS[id];
 if(!(tier>=3)||!Object.hasOwn(REVIEWED_GAME_ART,id))return [];
 return tier===3?REVIEWED_GAME_ART[id].slice(0,1):REVIEWED_GAME_ART[id];
}
