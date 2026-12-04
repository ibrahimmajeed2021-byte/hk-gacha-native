import {legacyRarityById} from "../Utils/rarityRewardMigration.js";
// Cosmetic rarity only. Never used to decide unlocks or pack probabilities.
import { THEME_PROFILES } from "./ThemeProfiles.js";
import { REGIONAL_THEME_TIERS } from "../Config/regionalThemeTiers.js";

export const THEME_RARITIES = Object.freeze([
  { id: "standard", name: "Standard", color: "#a8ccff", description: "Free base appearance" },
  { id: "common", name: "Common", color: "#ffffff", description: "A clean new colour palette" },
  { id: "uncommon", name: "Uncommon", color: "#4ade80", description: "Layered gradients and coordinated surfaces" },
  { id: "rare", name: "Rare", color: "#60a5fa", description: "Original backgrounds and custom card artwork" },
  { id: "epic", name: "Epic", color: "#c084fc", description: "Animated atmosphere and decorative frames" },
  { id: "legendary", name: "Legendary", color: "#facc15", description: "Bespoke UI, ornate navigation and pack effects" },
  { id: "mythic", name: "Mythic", color: "#ff4545", description: "Exclusive live design with drifting atmosphere and animated royal UI accents" },
]);
export const TIER_NAMES = THEME_RARITIES.map(r => r.name);

const fixed = {
  "merchant-sanctuary":4,"golden-kingdom":5,"eternal-prosperity":6,"sovereign-of-fortune":6,
  "hollow-theme-dirtmouth": 3,
  "forgotten-kingdom": 1, "emerald-sanctuary": 2, "azure-kingdom": 3,
  "dream-realm": 4, "golden-ascension": 5, "crimson-eclipse": 5,
  "eternal-hallownest": 6, "eternal-pharloom": 6, "eternal-kingdoms": 6,
};
const odds = { common:.5, uncommon:.25, rare:.15, epic:.07, legendary:.025, mythic:.005 };

// Rarity estimates requirement difficulty, not the player's current progress.
// Unavailable requirements are not guessed; the UI displays "Unrated".
export function getThemeTier(theme) {
  const id = theme?.id;
  if (!id) return 0;
  if (Object.hasOwn(fixed,id)) return fixed[id];
  if (!Object.hasOwn(THEME_PROFILES,id)) return 0;
  if (!Array.isArray(theme.requiredCards) || theme.requirementsAvailable === false || !theme.requiredCards.length) return -1;
  // Real regional definitions use the reviewed release snapshot. Keep the
  // legacy calculator as a fallback for unsnapshotted definitions/fixtures.
  if(theme.requirement?.type==="region" && Object.hasOwn(REGIONAL_THEME_TIERS,id)) return REGIONAL_THEME_TIERS[id];
  const cards = [...new Map(theme.requiredCards.map(c=>[c.id,c])).values()];
  const score = cards.reduce((sum,c)=>sum+1/(odds[String(legacyRarityById.get(c.id)||c.rarity).toLowerCase()] || .5),0);
  return score>=1800?5:score>=750?4:score>=250?3:score>=65?2:1;
}
export function getThemeRarity(theme) {
  const tier=getThemeTier(theme);
  return THEME_RARITIES[tier] || {id:"unrated",name:"Unrated",color:"#a4b6cf",description:"Collection requirements unavailable"};
}
