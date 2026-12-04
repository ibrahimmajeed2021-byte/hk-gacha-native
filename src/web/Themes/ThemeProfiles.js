import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
// ========================================
// ARTISTIC THEME PROFILES
// ========================================

// Each profile contains:
// ID, subtitle, background, accent,
// secondary colour and environmental motif.
//
// These are visual definitions only.
// They do not affect collection progress,
// rarity probabilities or unlock eligibility.

// ========================================
// HOLLOW KNIGHT — 46 ADDITIONAL REGIONS
// ========================================

const HOLLOW_PROFILES = [
  ["the-abyss", "Beyond the Darkness", "#070910", "#B6C5E8", "#514D80", "void"],

  [
    "ancient-basin",
    "The Kingdom Beneath",
    "#141824",
    "#A8B4C5",
    "#586779",
    "ruins",
  ],

  [
    "city-of-tears",
    "The Eternal Rain",
    "#101D30",
    "#B8DBFF",
    "#647FA8",
    "rain",
  ],

  [
    "colosseum-of-fools",
    "Glory of the Arena",
    "#291D18",
    "#F0C27C",
    "#A55A3D",
    "arena",
  ],

  [
    "crystal-peak",
    "The Shimmering Summit",
    "#24152E",
    "#FFA8EC",
    "#A74FBF",
    "crystals",
  ],

  ["deepnest", "The Web Below", "#101119", "#B8B4D2", "#59536D", "webs"],

  ["fog-canyon", "A Sea of Mist", "#2B1934", "#F6ACDD", "#9869D4", "jellyfish"],

  [
    "forgotten-crossroads",
    "The Forgotten Paths",
    "#161F2D",
    "#B5CCE7",
    "#647A94",
    "arches",
  ],

  [
    "fungal-wastes",
    "Kingdom of Spores",
    "#29251A",
    "#E9D18A",
    "#9DA65A",
    "mushrooms",
  ],

  ["godhome", "The Realm of Gods", "#292419", "#FFE2A0", "#BE9147", "divine"],

  [
    "greenpath",
    "Life Among the Leaves",
    "#10291F",
    "#A7E6B1",
    "#518F60",
    "vines",
  ],

  [
    "the-hive",
    "The Golden Colony",
    "#332612",
    "#FFDB76",
    "#C28B32",
    "honeycomb",
  ],

  [
    "howling-cliffs",
    "Where the Winds Wander",
    "#1D2531",
    "#C4D5E7",
    "#8392A7",
    "wind",
  ],

  [
    "kingdoms-edge",
    "Ashes of the Kingdom",
    "#292A30",
    "#E5DFD6",
    "#8B8998",
    "ash",
  ],

  [
    "queens-gardens",
    "The Royal Wilderness",
    "#132A24",
    "#B3E7CF",
    "#A4A86D",
    "gardens",
  ],

  [
    "resting-grounds",
    "Echoes of the Departed",
    "#20233A",
    "#C8C3FF",
    "#8276B9",
    "spirits",
  ],

  [
    "royal-waterways",
    "Beneath the City",
    "#152A2A",
    "#9DCFC4",
    "#537F79",
    "water",
  ],

  [
    "white-palace",
    "The Pale Monarch",
    "#242A35",
    "#F7F4E6",
    "#B8C2D5",
    "palace",
  ],

  [
    "kings-pass",
    "The Silent Beginning",
    "#18212B",
    "#C4D3DF",
    "#687B8C",
    "cliffs",
  ],

  [
    "ancestral-mound",
    "Echoes of the Ancestors",
    "#272329",
    "#DED2E2",
    "#8B778F",
    "ritual",
  ],

  [
    "temple-of-the-black-egg",
    "The Sealed Darkness",
    "#17121D",
    "#E1C8F4",
    "#745A9A",
    "seals",
  ],

  [
    "infected-crossroads",
    "The Burning Infection",
    "#301C15",
    "#FFB46D",
    "#D26731",
    "infection",
  ],

  ["lake-of-unn", "The Dreaming Lake", "#15342E", "#A6E8C6", "#518E78", "lake"],

  [
    "overgrown-mound",
    "The Overgrown Sanctuary",
    "#202B1E",
    "#C5DB9B",
    "#718B50",
    "roots",
  ],

  [
    "teachers-archives",
    "Knowledge Beneath the Fog",
    "#20283B",
    "#B8DDF3",
    "#AA88C9",
    "archives",
  ],

  [
    "fungal-core",
    "The Heart of the Wastes",
    "#282919",
    "#D4DE8C",
    "#92994C",
    "spores",
  ],

  [
    "mantis-village",
    "Honour of the Tribe",
    "#32241E",
    "#EAC3A1",
    "#9A6655",
    "blades",
  ],

  [
    "queens-station",
    "The Royal Passage",
    "#22302C",
    "#D5E3BF",
    "#889B74",
    "station",
  ],

  ["soul-sanctum", "The Art of Soul", "#1D263A", "#DDE8FF", "#899DD2", "soul"],

  [
    "watchers-spire",
    "Above the Weeping City",
    "#18253A",
    "#AFCFFF",
    "#7886AF",
    "spires",
  ],

  [
    "tower-of-love",
    "The Collector's Refuge",
    "#30202D",
    "#F1B8DA",
    "#A76B9C",
    "glass",
  ],

  [
    "pleasure-house",
    "Songs of a Forgotten Age",
    "#33252B",
    "#F5D3C2",
    "#AB7780",
    "music",
  ],

  [
    "kings-station",
    "The Royal Terminus",
    "#202A3D",
    "#CFD9F2",
    "#9288B3",
    "station",
  ],

  [
    "city-storerooms",
    "Memories in the Dust",
    "#26303A",
    "#C2CFDC",
    "#7E8A9A",
    "storage",
  ],

  [
    "hallownests-crown",
    "Above the Kingdom",
    "#29233F",
    "#F3D2FF",
    "#B48BE4",
    "crown",
  ],

  [
    "crystallised-mound",
    "The Crystal Sanctuary",
    "#33203D",
    "#FFC3F2",
    "#B76ECF",
    "crystals",
  ],

  [
    "distant-village",
    "The Sleeping Settlement",
    "#20202C",
    "#C8BFD9",
    "#77708E",
    "village",
  ],

  ["beasts-den", "The Dreamer's Web", "#241C2B", "#DDC2E8", "#9973A7", "webs"],

  [
    "failed-tramway",
    "The Abandoned Route",
    "#26282E",
    "#C1C6D0",
    "#747F8B",
    "tracks",
  ],

  [
    "weavers-den",
    "Threads of Hallownest",
    "#242332",
    "#E3DDF2",
    "#9C90B5",
    "silk",
  ],

  [
    "ismas-grove",
    "The Verdant Blessing",
    "#14332A",
    "#A4F0C5",
    "#6BB28C",
    "grove",
  ],

  [
    "junk-pit",
    "Relics of the Forgotten",
    "#282B23",
    "#D5D0A6",
    "#8D8B67",
    "relics",
  ],

  [
    "cast-off-shell",
    "The Ancient Remnant",
    "#302D29",
    "#E4DBCE",
    "#998D7E",
    "shells",
  ],

  [
    "hidden-station",
    "The Secret Passage",
    "#1C2434",
    "#C6D3F0",
    "#7888AC",
    "station",
  ],

  [
    "palace-grounds",
    "The Fallen Royal Court",
    "#262B36",
    "#E1E6F2",
    "#9BA7BC",
    "palace",
  ],

  [
    "path-of-pain",
    "The Trial of Perfection",
    "#292B36",
    "#FFF2D5",
    "#C8B49B",
    "saws",
  ],
];

// ========================================
// SILKSONG — 54 REGIONS
// ========================================

const SILKSONG_PROFILES = [
  [
    "the-abyss",
    "The Silence Beneath Pharloom",
    "#100B1C",
    "#E2C2F2",
    "#77568F",
    "void",
  ],

  [
    "bellhart",
    "The Heart of the Bells",
    "#302B23",
    "#EBD4A4",
    "#AF9058",
    "bells",
  ],

  [
    "bilewater",
    "The Poisoned Depths",
    "#232E17",
    "#D4ED9A",
    "#7B9844",
    "swamp",
  ],

  [
    "blasted-steps",
    "The Shattered Ascent",
    "#332C25",
    "#F1D5AC",
    "#AD8C65",
    "stairs",
  ],

  [
    "bone-bottom",
    "The Pilgrim's Beginning",
    "#302A23",
    "#E9DAC2",
    "#A89980",
    "village",
  ],

  [
    "the-citadel",
    "The Kingdom of Song",
    "#352B20",
    "#FFE4A3",
    "#C39B53",
    "citadel",
  ],

  ["the-cradle", "The Throne Above", "#302234", "#F8D8EC", "#BF8FB8", "throne"],

  ["deep-docks", "The Fires Below", "#361D18", "#FFBB80", "#C36A3C", "forge"],

  [
    "far-fields",
    "The Wandering Fields",
    "#342720",
    "#EFC3A0",
    "#A87557",
    "fields",
  ],

  ["greymoor", "The Endless Grey", "#252831", "#CCD1DB", "#858A9B", "wind"],

  [
    "hunters-march",
    "The Scarlet Hunt",
    "#391C22",
    "#FFB5AB",
    "#B85D5B",
    "hunt",
  ],

  [
    "the-marrow",
    "The Hollow Foundations",
    "#2E2520",
    "#E6CFB2",
    "#A98A6D",
    "bones",
  ],

  [
    "the-mist",
    "Lost Among the Shadows",
    "#232333",
    "#D4CFF2",
    "#8A83AA",
    "fog",
  ],

  ["moss-grotto", "The First Bloom", "#183325", "#C5EAB0", "#75A568", "moss"],

  ["mount-fay", "The Frozen Summit", "#1B3043", "#D0F1FF", "#79B8D4", "snow"],

  [
    "putrified-ducts",
    "The Corrupted Channels",
    "#26301D",
    "#CEDFA0",
    "#84925B",
    "ducts",
  ],

  [
    "red-memory",
    "Threads of the Past",
    "#381820",
    "#FFB9C4",
    "#C55D78",
    "memory",
  ],

  [
    "sands-of-karak",
    "The Coral Kingdom",
    "#38271F",
    "#F8C7AA",
    "#D58C70",
    "coral",
  ],

  [
    "shellwood",
    "The Forest of Shells",
    "#263323",
    "#D6EAB5",
    "#8FA477",
    "shellwood",
  ],

  [
    "sinners-road",
    "The Road of the Forsaken",
    "#2D2925",
    "#DAC9AD",
    "#9A8A70",
    "chains",
  ],

  ["the-slab", "The Iron Prison", "#252933", "#C9D3E2", "#818B9E", "prison"],

  [
    "underworks",
    "The Machinery Below",
    "#302720",
    "#E4BD87",
    "#AE8050",
    "gears",
  ],

  [
    "verdania",
    "The Forgotten Green",
    "#1C3429",
    "#C4F3C4",
    "#79BA91",
    "gardens",
  ],

  [
    "weavenest-atla",
    "The Ancient Loom",
    "#302737",
    "#EBD8F4",
    "#AA8EC0",
    "silk",
  ],

  [
    "wisp-thicket",
    "Lights Among the Trees",
    "#222A37",
    "#D7E5FF",
    "#8796DF",
    "wisps",
  ],

  [
    "wormways",
    "The Winding Depths",
    "#312B20",
    "#DFCFA5",
    "#A09568",
    "tunnels",
  ],

  [
    "choral-chambers",
    "The Sacred Chorus",
    "#332B24",
    "#FFE2AF",
    "#BBA06F",
    "choral",
  ],

  [
    "cogwork-core",
    "The Clockwork Heart",
    "#332B20",
    "#EFD299",
    "#B69A5B",
    "clockwork",
  ],

  [
    "grand-gate",
    "The Golden Threshold",
    "#322B25",
    "#F5DCAB",
    "#B49A70",
    "gate",
  ],

  [
    "high-halls",
    "Above the Kingdom",
    "#302C28",
    "#F7E6CD",
    "#B7A283",
    "palace",
  ],

  [
    "memorium",
    "The Hall of Remembrance",
    "#302935",
    "#E5D7F0",
    "#AA95B8",
    "memory",
  ],

  [
    "whispering-vaults",
    "Secrets Behind the Silence",
    "#282333",
    "#E0D0EF",
    "#9583AD",
    "archives",
  ],

  ["whiteward", "The Pale Infirmary", "#293239", "#E4F1EA", "#A0BCB9", "glass"],

  [
    "ruined-chapel",
    "The Broken Sanctuary",
    "#302B29",
    "#E1D3C2",
    "#A19589",
    "chapel",
  ],

  [
    "mosshome",
    "A Home Among the Moss",
    "#203626",
    "#C1E7AF",
    "#80AB6D",
    "moss",
  ],

  [
    "chapel-of-the-wanderer",
    "The Wanderer's Path",
    "#302C25",
    "#E8D6B4",
    "#AF9A76",
    "chapel",
  ],

  [
    "chapel-of-the-reaper",
    "The Reaper's Sanctuary",
    "#2D2530",
    "#E8C4D9",
    "#A37691",
    "reaper",
  ],

  [
    "halfway-home",
    "A Moment of Rest",
    "#382D24",
    "#F6D8B1",
    "#BE9269",
    "village",
  ],

  [
    "craw-lake",
    "Reflections of Pharloom",
    "#23333B",
    "#B9E2E4",
    "#729DA8",
    "lake",
  ],

  [
    "chapel-of-the-witch",
    "The Bewitched Sanctuary",
    "#2C2035",
    "#E9C4F5",
    "#A276BF",
    "ritual",
  ],

  [
    "chapel-of-the-architect",
    "The Architect's Design",
    "#342A21",
    "#F1D2A4",
    "#B78F59",
    "architecture",
  ],

  [
    "weavenest-cindril",
    "The Ember Loom",
    "#352330",
    "#FFCFD1",
    "#C8828A",
    "silk",
  ],

  [
    "pilgrims-rest",
    "Rest for the Weary",
    "#302B24",
    "#EAD8B8",
    "#A99474",
    "village",
  ],

  [
    "weavenest-karn",
    "The Hidden Weave",
    "#302B3E",
    "#DAD1F6",
    "#9D8DBD",
    "silk",
  ],

  [
    "weavenest-murglin",
    "The Forgotten Threads",
    "#253437",
    "#C8E8DF",
    "#83AFA7",
    "silk",
  ],

  [
    "exhaust-organ",
    "The Industrial Symphony",
    "#342921",
    "#F6D3A8",
    "#B9895D",
    "organ",
  ],

  [
    "bilehaven",
    "Shelter in the Mire",
    "#303520",
    "#DCE9B4",
    "#97A263",
    "swamp",
  ],

  [
    "weavenest-absolom",
    "The Sacred Weave",
    "#352C3A",
    "#F3E2F5",
    "#C0A3CA",
    "silk",
  ],

  [
    "songclave",
    "The Pilgrim's Refuge",
    "#332F25",
    "#F3E1AE",
    "#B9A373",
    "bells",
  ],

  ["citadel-spa", "A Royal Respite", "#26363A", "#D1EFE8", "#8CB5AC", "water"],

  [
    "first-shrine",
    "The First Offering",
    "#332A2B",
    "#EFD8C8",
    "#B5958C",
    "shrine",
  ],

  [
    "grand-bellway",
    "The Bells of Pharloom",
    "#372C20",
    "#FFE0A2",
    "#C29855",
    "bells",
  ],

  [
    "the-stage",
    "The Final Performance",
    "#3B2031",
    "#FFC7DF",
    "#C57BA1",
    "theatre",
  ],

  [
    "the-forum",
    "The Gathering of Voices",
    "#342D29",
    "#F0DFCF",
    "#B7A08D",
    "arena",
  ],
];

// ========================================
// RARITY COMPLETION THEMES
// ========================================

const RARITY_PROFILES = [
  [
    "forgotten-kingdom",
    "The Beginning of a Legacy",
    "#20252E",
    "#E4E7EE",
    "#939FAF",
    "ruins",
  ],

  [
    "emerald-sanctuary",
    "The Flourishing Kingdom",
    "#102F24",
    "#A7F4BA",
    "#4ADE80",
    "gardens",
  ],

  [
    "azure-kingdom",
    "The Sapphire Dominion",
    "#10233F",
    "#B6DDFF",
    "#60A5FA",
    "sapphire",
  ],

  [
    "dream-realm",
    "Beyond the Waking World",
    "#291B42",
    "#EAC8FF",
    "#C084FC",
    "dream",
  ],

  [
    "golden-ascension",
    "The Ascended Collector",
    "#382B12",
    "#FFE7A0",
    "#FACC15",
    "divine",
  ],

  [
    "crimson-eclipse",
    "The Mythic Collector",
    "#380F1D",
    "#FFC3BD",
    "#FF4545",
    "eclipse",
  ],
];

// ========================================
// GRAND COMPLETION THEMES
// ========================================

const COMPLETION_PROFILES = [
  [
    "eternal-hallownest",
    "Master of Hallownest",
    "#111C33",
    "#D2E4FF",
    "#E7CD87",
    "hallownest",
  ],

  [
    "eternal-pharloom",
    "Master of Pharloom",
    "#302031",
    "#FFE3AC",
    "#E5A5B7",
    "pharloom",
  ],

  [
    "eternal-kingdoms",
    "Eternal Collector",
    "#20182E",
    "#F5DAFF",
    "#FFE19B",
    "kingdoms",
  ],
];

// ========================================
// PROFILE GENERATOR
// ========================================

const THEME_DISPLAY_NAMES = {
  "hollow-theme-the-abyss": "The Abyss",
  "hollow-theme-ancient-basin": "Ancient Basin",
  "hollow-theme-city-of-tears": "City of Tears",
  "hollow-theme-colosseum-of-fools": "Colosseum of Fools",
  "hollow-theme-crystal-peak": "Crystal Peak",
  "hollow-theme-deepnest": "Deepnest",
  "hollow-theme-dirtmouth": "Dirtmouth",
  "hollow-theme-fog-canyon": "Fog Canyon",
  "hollow-theme-forgotten-crossroads": "Forgotten Crossroads",
  "hollow-theme-fungal-wastes": "Fungal Wastes",
  "hollow-theme-godhome": "Godhome",
  "hollow-theme-greenpath": "Greenpath",
  "hollow-theme-the-hive": "The Hive",
  "hollow-theme-howling-cliffs": "Howling Cliffs",
  "hollow-theme-kingdoms-edge": "Kingdom's Edge",
  "hollow-theme-queens-gardens": "Queen's Gardens",
  "hollow-theme-resting-grounds": "Resting Grounds",
  "hollow-theme-royal-waterways": "Royal Waterways",
  "hollow-theme-white-palace": "White Palace",
  "hollow-theme-kings-pass": "King's Pass",
  "hollow-theme-ancestral-mound": "Ancestral Mound",
  "hollow-theme-temple-of-the-black-egg": "Temple of the Black Egg",
  "hollow-theme-infected-crossroads": "Infected Crossroads",
  "hollow-theme-lake-of-unn": "Lake of Unn",
  "hollow-theme-overgrown-mound": "Overgrown Mound",
  "hollow-theme-teachers-archives": "Teacher's Archives",
  "hollow-theme-fungal-core": "Fungal Core",
  "hollow-theme-mantis-village": "Mantis Village",
  "hollow-theme-queens-station": "Queen's Station",
  "hollow-theme-soul-sanctum": "Soul Sanctum",
  "hollow-theme-watchers-spire": "Watcher's Spire",
  "hollow-theme-tower-of-love": "Tower of Love",
  "hollow-theme-pleasure-house": "Pleasure House",
  "hollow-theme-kings-station": "King's Station",
  "hollow-theme-city-storerooms": "City Storerooms",
  "hollow-theme-hallownests-crown": "Hallownest's Crown",
  "hollow-theme-crystallised-mound": "Crystallised Mound",
  "hollow-theme-distant-village": "Distant Village",
  "hollow-theme-beasts-den": "Beast's Den",
  "hollow-theme-failed-tramway": "Failed Tramway",
  "hollow-theme-weavers-den": "Weavers' Den",
  "hollow-theme-ismas-grove": "Isma's Grove",
  "hollow-theme-junk-pit": "Junk Pit",
  "hollow-theme-cast-off-shell": "Cast-Off Shell",
  "hollow-theme-hidden-station": "Hidden Station",
  "hollow-theme-palace-grounds": "Palace Grounds",
  "hollow-theme-path-of-pain": "Path of Pain",
  "silksong-theme-the-abyss": "The Abyss",
  "silksong-theme-bellhart": "Bellhart",
  "silksong-theme-bilewater": "Bilewater",
  "silksong-theme-blasted-steps": "Blasted Steps",
  "silksong-theme-bone-bottom": "Bone Bottom",
  "silksong-theme-the-citadel": "The Citadel",
  "silksong-theme-the-cradle": "The Cradle",
  "silksong-theme-deep-docks": "Deep Docks",
  "silksong-theme-far-fields": "Far Fields",
  "silksong-theme-greymoor": "Greymoor",
  "silksong-theme-hunters-march": "Hunter's March",
  "silksong-theme-the-marrow": "The Marrow",
  "silksong-theme-the-mist": "The Mist",
  "silksong-theme-moss-grotto": "Moss Grotto",
  "silksong-theme-mount-fay": "Mount Fay",
  "silksong-theme-putrified-ducts": "Putrified Ducts",
  "silksong-theme-red-memory": "Red Memory",
  "silksong-theme-sands-of-karak": "Sands of Karak",
  "silksong-theme-shellwood": "Shellwood",
  "silksong-theme-sinners-road": "Sinner's Road",
  "silksong-theme-the-slab": "The Slab",
  "silksong-theme-underworks": "Underworks",
  "silksong-theme-verdania": "Verdania",
  "silksong-theme-weavenest-atla": "Weavenest Atla",
  "silksong-theme-wisp-thicket": "Wisp Thicket",
  "silksong-theme-wormways": "Wormways",
  "silksong-theme-choral-chambers": "Choral Chambers",
  "silksong-theme-cogwork-core": "Cogwork Core",
  "silksong-theme-grand-gate": "Grand Gate",
  "silksong-theme-high-halls": "High Halls",
  "silksong-theme-memorium": "Memorium",
  "silksong-theme-whispering-vaults": "Whispering Vaults",
  "silksong-theme-whiteward": "Whiteward",
  "silksong-theme-ruined-chapel": "Ruined Chapel",
  "silksong-theme-mosshome": "Mosshome",
  "silksong-theme-chapel-of-the-wanderer": "Chapel of the Wanderer",
  "silksong-theme-chapel-of-the-reaper": "Chapel of the Reaper",
  "silksong-theme-halfway-home": "Halfway Home",
  "silksong-theme-craw-lake": "Craw Lake",
  "silksong-theme-chapel-of-the-witch": "Chapel of the Witch",
  "silksong-theme-chapel-of-the-architect": "Chapel of the Architect",
  "silksong-theme-weavenest-cindril": "Weavenest Cindril",
  "silksong-theme-pilgrims-rest": "Pilgrim's Rest",
  "silksong-theme-weavenest-karn": "Weavenest Karn",
  "silksong-theme-weavenest-murglin": "Weavenest Murglin",
  "silksong-theme-exhaust-organ": "Exhaust Organ",
  "silksong-theme-bilehaven": "Bilehaven",
  "silksong-theme-weavenest-absolom": "Weavenest Absolom",
  "silksong-theme-songclave": "Songclave",
  "silksong-theme-citadel-spa": "Citadel Spa",
  "silksong-theme-first-shrine": "First Shrine",
  "silksong-theme-grand-bellway": "Grand Bellway",
  "silksong-theme-the-stage": "The Stage",
  "silksong-theme-the-forum": "The Forum",
  "forgotten-kingdom": "Forgotten Kingdom",
  "emerald-sanctuary": "Emerald Sanctuary",
  "azure-kingdom": "Azure Kingdom",
  "dream-realm": "Dream Realm",
  "golden-ascension": "Golden Ascension",
  "crimson-eclipse": "Crimson Eclipse",
  "eternal-hallownest": "Eternal Hallownest",
  "eternal-pharloom": "Eternal Pharloom",
  "eternal-kingdoms": "Eternal Kingdoms"
};

// Area-inspired visual identities. These override presentation only; never
// change a theme ID, rarity, requirement or collection reward.
const REGION_VISUAL_IDENTITIES = Object.freeze({
  "hollow-theme-greenpath": ["#0a2024","#9ae3b6","#237b73","leaf-canopy"],
  "hollow-theme-queens-gardens": ["#0e242b","#b7f3df","#287a63","royal-garden"],
  "hollow-theme-ismas-grove": ["#0c302a","#b4f6bb","#35986c","acid-bloom"],
  "hollow-theme-lake-of-unn": ["#0a242d","#91d9a4","#287468","lake"],
  "hollow-theme-overgrown-mound": ["#242b13","#c8e896","#697e31","roots"],
  "hollow-theme-fungal-wastes": ["#292337","#f5d8b0","#9a7899","mushrooms"],
  "hollow-theme-fungal-core": ["#2d221c","#efca88","#8d623b","spores"],
  "hollow-theme-mantis-village": ["#241d28","#e0babb","#80556f","mantis-blades"],
  "hollow-theme-city-of-tears": ["#0b172c","#b4dfff","#416ea5","rain"],
  "hollow-theme-forgotten-crossroads": ["#141c30","#b9cce9","#465777","stone-crossroads"],
  "hollow-theme-infected-crossroads": ["#361509","#ffbf6d","#b94718","infection-bulbs"],
  "hollow-theme-royal-waterways": ["#102223","#a2d5cb","#477875","drain-pipes"],
  "hollow-theme-junk-pit": ["#282624","#d0c8a0","#787353","relics"],
  "hollow-theme-crystal-peak": ["#27152e","#ffacee","#ab45a0","crystals"],
  "hollow-theme-crystallised-mound": ["#372141","#ffd0fa","#b068c0","crystal-altar"],
  "hollow-theme-hallownests-crown": ["#292241","#f8d7ff","#ac83dd","crown"],
  "hollow-theme-fog-canyon": ["#38203e","#ffb9e4","#9c62c0","jellyfish"],
  "hollow-theme-deepnest": ["#111018","#d3cedd","#4e485e","webs"],
  "hollow-theme-beasts-den": ["#201921","#cfc0d7","#795b79","hanging-cocoons"],
  "hollow-theme-weavers-den": ["#21283a","#dedcf0","#7976a1","silk"],
  "hollow-theme-the-abyss": ["#06080f","#c0d0eb","#252d49","void"],
  "hollow-theme-ancient-basin": ["#1a202a","#bac0ce","#53616b","broken-pillars"],
  "hollow-theme-kingdoms-edge": ["#26282c","#f0e5d8","#99908d","ash-shells"],
  "hollow-theme-white-palace": ["#313b4a","#fff8e4","#d1d9e6","pale-palace"],
  "hollow-theme-palace-grounds": ["#1d2530","#dce4f3","#687a9c","broken-pillars"],
  "hollow-theme-path-of-pain": ["#252d3b","#f8f3e3","#a6b4ca","saws"],
  "hollow-theme-the-hive": ["#382306","#ffe18a","#b97a1c","honeycomb"],
  "hollow-theme-godhome": ["#382609","#fff0b4","#c39138","divine"],
  "hollow-theme-tower-of-love": ["#30212d","#f2bbd8","#a46b92","glass-jars"],
  "hollow-theme-soul-sanctum": ["#152638","#d6e9ff","#6481a6","soul-vessels"],
  "hollow-theme-pleasure-house": ["#34242e","#f7c7b3","#ad637c","music"],
  "silksong-theme-moss-grotto": ["#14281e","#d2e7aa","#58783b","moss"],
  "silksong-theme-mosshome": ["#29351e","#e2e8a9","#738d42","moss-huts"],
  "silksong-theme-shellwood": ["#26352d","#efe6dc","#9d7fb7","shellwood-flowers"],
  "silksong-theme-bellhart": ["#2f3030","#f1dfae","#a08e62","bell-town"],
  "silksong-theme-greymoor": ["#242a30","#c4ccd4","#667680","moor-towers"],
  "silksong-theme-far-fields": ["#312416","#f0c88e","#b56b3c","ember-grasses"],
  "silksong-theme-hunters-march": ["#381918","#ffc0a2","#b34434","hunt"],
  "silksong-theme-deep-docks": ["#351a14","#ffc084","#cd5831","lava-forge"],
  "silksong-theme-bilewater": ["#203022","#c1dc84","#567c37","mire-reeds"],
  "silksong-theme-putrified-ducts": ["#323b15","#d4e18a","#899339","drain-pipes"],
  "silksong-theme-bilehaven": ["#2a3220","#e0dfad","#87946b","mire-shelter"],
  "silksong-theme-sands-of-karak": ["#42291f","#ffceb0","#c77867","coral-tower"],
  "silksong-theme-blasted-steps": ["#3c3529","#eee0b9","#a79371","sand-stairs"],
  "silksong-theme-mount-fay": ["#163044","#e1f6ff","#83c4e3","ice-spires"],
  "silksong-theme-wisp-thicket": ["#24242e","#ffd6a2","#a26442","wisp-flames"],
  "silksong-theme-the-mist": ["#20252e","#dadfe8","#9099a9","mist-veils"],
  "silksong-theme-the-slab": ["#1a2029","#d1dbe4","#6b8193","prison-bars"],
  "silksong-theme-underworks": ["#29231e","#d8b494","#826544","drain-pipes"],
  "silksong-theme-cogwork-core": ["#372c19","#f4dea8","#b6984e","clockwork"],
  "silksong-theme-the-citadel": ["#3b2d1a","#ffe8b1","#c79b51","citadel-arches"],
  "silksong-theme-choral-chambers": ["#392b28","#ffe5bc","#a87d69","choral-pipes"],
  "silksong-theme-grand-gate": ["#302719","#f5dfa5","#b49a60","grand-gateway"],
  "silksong-theme-high-halls": ["#34302b","#f4e7cb","#b6a07c","pale-palace"],
  "silksong-theme-whiteward": ["#2c3940","#f0f3e2","#97b8b7","infirmary"],
  "silksong-theme-memorium": ["#332b36","#f0dceb","#a993a9","memorial"],
  "silksong-theme-whispering-vaults": ["#252239","#dfd3f3","#8374a4","archives"],
  "silksong-theme-red-memory": ["#38131b","#ffc5cb","#b84b68","memory"],
  "silksong-theme-verdania": ["#16362b","#d6f6b3","#69b785","verdant-bloom"],
  "silksong-theme-the-cradle": ["#342237","#f9dce9","#b979a2","rose-throne"],
  "silksong-theme-craw-lake": ["#22313a","#c8e5e3","#6a949c","lake"],
  "silksong-theme-the-stage": ["#3a1e30","#ffcbdf","#b15a86","theatre"],
  "silksong-theme-exhaust-organ": ["#30251b","#f0d0a2","#a1764a","choral-pipes"],
  "silksong-theme-grand-bellway": ["#392d1b","#ffe2a6","#c3a05b","bells"],
  "silksong-theme-the-forum": ["#302b26","#eadac4","#a59078","arena"],
  "hollow-theme-colosseum-of-fools": ["#281f20","#edc7a2","#8f6260","arena"],
  "hollow-theme-howling-cliffs": ["#202d3d","#d1e0e9","#70869c","wind"],
  "hollow-theme-resting-grounds": ["#25263e","#d8d3ff","#7c70ae","spirits"],
  "hollow-theme-kings-pass": ["#151e2b","#bbcbd8","#4c6577","cliffs"],
  "hollow-theme-ancestral-mound": ["#2b2930","#ead7ce","#8b726c","ritual"],
  "hollow-theme-temple-of-the-black-egg": ["#110e1b","#e1c6ee","#523b6d","seals"],
  "hollow-theme-teachers-archives": ["#222c3e","#c5eafa","#629aab","archives"],
  "hollow-theme-queens-station": ["#24352e","#d8e7b9","#7e9263","station"],
  "hollow-theme-watchers-spire": ["#152238","#c5d8ff","#6074a1","spires"],
  "hollow-theme-kings-station": ["#202a3e","#e3d1ae","#8a7795","station"],
  "hollow-theme-city-storerooms": ["#2c343d","#c8c9bd","#7f8d8d","storage"],
  "hollow-theme-distant-village": ["#1f1b2c","#d3c7e0","#6d5877","village"],
  "hollow-theme-failed-tramway": ["#282b32","#c6cdd2","#776c63","tracks"],
  "hollow-theme-cast-off-shell": ["#34302d","#e9e0cf","#9d8c7a","shells"],
  "hollow-theme-hidden-station": ["#182130","#c2d4ea","#62758e","station"],
  "silksong-theme-the-abyss": ["#0d0b17","#c8c7df","#3e3458","void"],
  "silksong-theme-bone-bottom": ["#302b22","#e9dbb7","#aa9876","village"],
  "silksong-theme-the-marrow": ["#332218","#f5c9a1","#b66c41","bones"],
  "silksong-theme-sinners-road": ["#292629","#d7c8ad","#826e66","chains"],
  "silksong-theme-weavenest-atla": ["#2a2636","#e6daf3","#927da8","silk"],
  "silksong-theme-wormways": ["#2c2a1f","#ded29a","#908048","tunnels"],
  "silksong-theme-ruined-chapel": ["#292e26","#d8dfc1","#798569","chapel"],
  "silksong-theme-chapel-of-the-wanderer": ["#343025","#f0d9ad","#b19b68","chapel"],
  "silksong-theme-chapel-of-the-reaper": ["#292631","#e6d1d5","#88617b","reaper"],
  "silksong-theme-halfway-home": ["#37271e","#f8d3a1","#b77d45","village"],
  "silksong-theme-chapel-of-the-witch": ["#2b2034","#e9cdf6","#875d9b","ritual"],
  "silksong-theme-chapel-of-the-architect": ["#33302a","#f0ddaa","#a99a6b","architecture"],
  "silksong-theme-weavenest-cindril": ["#38242d","#f6d0c2","#b07470","silk"],
  "silksong-theme-pilgrims-rest": ["#3b2e1e","#f5dfb3","#c1935c","village"],
  "silksong-theme-weavenest-karn": ["#29263d","#dcd7f7","#7779a8","silk"],
  "silksong-theme-weavenest-murglin": ["#24342f","#c5e8cb","#719c7d","silk"],
  "silksong-theme-weavenest-absolom": ["#352c3a","#f1e2ee","#b9a0bd","silk"],
  "silksong-theme-songclave": ["#332b22","#f3dfb4","#b69d62","bells"],
  "silksong-theme-citadel-spa": ["#263941","#d5f0e9","#8dbdb5","water"],
  "silksong-theme-first-shrine": ["#332b25","#f3d9bc","#ae8c79","shrine"],
});

function createProfile(entry, category, game = null) {
  const [slug, subtitle, ...originalVisual] = entry;

  const id = category === "regional" ? `${game}-theme-${slug}` : slug;
  const [background,accent,secondary,motif] = REGION_VISUAL_IDENTITIES[id] ?? originalVisual;

  return [
    id,
    Object.freeze({
      id,
      name: THEME_DISPLAY_NAMES[id] || slug,
      completed: true,
      description: `${subtitle}. An appearance inspired by ${THEME_DISPLAY_NAMES[id] || slug}.`,
      emblem: category === "regional" ? "sparkles" : category === "rarity" ? "gem" : "crown",
      subtitle,
      background,
      accent,
      secondary,
      motif,
      category,
      game,
    }),
  ];
}

// ========================================
// COMBINED VISUAL PROFILE REGISTRY
// ========================================

const MERCHANT_PROFILES = [
  ["merchant-sanctuary","Merchant’s Sanctuary","Lanterns of the market","#20142b","#f5b5ff","#8354a3","village"],
  ["golden-kingdom","Golden Kingdom","A treasury of sunlight","#282113","#ffe09a","#9e6c24","crystals"],
  ["eternal-prosperity","Eternal Prosperity","The eternal clockwork","#10272b","#b7ffee","#287d91","gears"],
  ["sovereign-of-fortune","Sovereign of Fortune","Crown beyond the kingdoms","#230f23","#ffb3ba","#923d5c","crown"],
];
export const THEME_PROFILES = Object.freeze(
  Object.fromEntries([
    ...(MERCHANT_LEGACY_ENABLED?MERCHANT_PROFILES.map(([id,name,subtitle,background,accent,secondary,motif])=>[id,Object.freeze({id,name,subtitle,background,accent,secondary,motif,category:"shop",emblem:"crown",description:subtitle+". A reward for mastery of the Geo Shop.",completed:true})]):[]),
    ...HOLLOW_PROFILES.map((entry) =>
      createProfile(entry, "regional", "hollow")
    ),

    ...SILKSONG_PROFILES.map((entry) =>
      createProfile(entry, "regional", "silksong")
    ),

    ...RARITY_PROFILES.map((entry) => createProfile(entry, "rarity")),

    ...COMPLETION_PROFILES.map((entry) =>
      createProfile(
        entry,
        entry[0] === "eternal-kingdoms" ? "ultimate" : "game",
        entry[0] === "eternal-hallownest"
          ? "hollow"
          : entry[0] === "eternal-pharloom"
          ? "silksong"
          : null
      )
    ),
  ])
);

// ========================================
// HELPER FUNCTIONS
// ========================================

export function getThemeProfile(themeId) {
  if (!Object.hasOwn(THEME_PROFILES, themeId)) {
    return null;
  }

  return THEME_PROFILES[themeId];
}

export function hasThemeProfile(themeId) {
  return getThemeProfile(themeId) !== null;
}

export function getAllThemeProfiles() {
  return Object.values(THEME_PROFILES);
}

export function getThemeProfilesByGame(game) {
  return getAllThemeProfiles().filter((profile) => profile.game === game);
}

export function getThemeProfilesByCategory(category) {
  return getAllThemeProfiles().filter(
    (profile) => profile.category === category
  );
}

export function getThemeProfileCount() {
  return getAllThemeProfiles().length;
}
