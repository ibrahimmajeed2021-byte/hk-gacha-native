import { MERCHANT_THEMES } from "./merchantThemes.js";
export const THEMES = [
  {
    id: "dark",
    name: "Default Dark",
    category: "standard",
    requirement: { type: "free" },
  },
  {
    id: "high-contrast",
    name: "High Contrast",
    category: "standard",
    requirement: { type: "free" },
  },

  // Rarity completion themes
  {
    id: "forgotten-kingdom",
    name: "Forgotten Kingdom",
    category: "rarity",
    requirement: { type: "rarity", value: "common" },
  },
  {
    id: "emerald-sanctuary",
    name: "Emerald Sanctuary",
    category: "rarity",
    requirement: { type: "rarity", value: "uncommon" },
  },
  {
    id: "azure-kingdom",
    name: "Azure Kingdom",
    category: "rarity",
    requirement: { type: "rarity", value: "rare" },
  },
  {
    id: "dream-realm",
    name: "Dream Realm",
    category: "rarity",
    requirement: { type: "rarity", value: "epic" },
  },
  {
    id: "golden-ascension",
    name: "Golden Ascension",
    category: "rarity",
    requirement: { type: "rarity", value: "legendary" },
  },
  {
    id: "crimson-eclipse",
    name: "Crimson Eclipse",
    category: "rarity",
    requirement: { type: "rarity", value: "mythic" },
  },

  // Grand completion themes
  {
    id: "eternal-hallownest",
    name: "Eternal Hallownest",
    category: "game",
    title: "Master of Hallownest",
    requirement: { type: "game", value: "hollow" },
  },
  {
    id: "eternal-pharloom",
    name: "Eternal Pharloom",
    category: "game",
    title: "Master of Pharloom",
    requirement: { type: "game", value: "silksong" },
  },

  // Ultimate completion theme
  {
    id: "eternal-kingdoms",
    name: "Eternal Kingdoms",
    category: "ultimate",
    title: "Eternal Collector",
    requirement: { type: "all" },
  },
  ...MERCHANT_THEMES,
];
