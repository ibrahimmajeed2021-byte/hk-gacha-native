import { getMerchantAchievements } from "./merchantProgress.js";
import {hasRegionalUpdateReward} from "./regionalUpdateMigration.js";
import {hasRegionalReward} from "./regionalRewardMigration.js";
import {hasDefinitiveReward} from "./definitiveRewardMigration.js";
import {estimateCollectionDifficulty} from "./collectionDifficulty.js";
import {hasLegacyRarityReward} from "./rarityRewardMigration.js";
import { THEMES } from "../Config/Themes.js";

// Combine local and API themes
export function getThemeDefinitions(regionalData) {
  const regionalThemes =
    regionalData?.schemaVersion === 1 &&
    regionalData?.pool === "preview" &&
    Array.isArray(regionalData.themes)
      ? regionalData.themes
      : [];

  return Array.from(
    new Map(
      [...regionalThemes, ...THEMES].map((theme) => [theme.id, theme])
    ).values()
  );
}

// Remove duplicate cards
export function getUniqueCards(cards) {
  if (!Array.isArray(cards)) return [];

  return Array.from(
    new Map(
      cards.filter((card) => card?.id).map((card) => [card.id, card])
    ).values()
  );
}

// Index once per progress pass, preserving catalogue order and deduplication.
export function indexThemeCatalogue(cards) {
  const unique=getUniqueCards(cards);
  const catalog=Array.isArray(cards)&&unique.length===cards.length?cards:unique;
  const byId=new Map(),byRarity=new Map(),byGame=new Map();
  function append(map,key,card){
    if(!map.has(key))map.set(key,[]);
    map.get(key).push(card);
  }
  catalog.forEach((card,index)=>{
    byId.set(card.id,{card,index});
    append(byRarity,card.rarity,card);
    append(byGame,card.game,card);
  });
  return {catalog,byId,byRarity,byGame};
}
export function getRequiredCards(theme,cards){
  return requiredFromIndex(theme,indexThemeCatalogue(cards));
}
function requiredFromIndex(theme,index){
  const {type,value,requiredCardIds}=theme.requirement;
  switch(type){
    case "rarity":return index.byRarity.get(value)||[];
    case "game":return index.byGame.get(value)||[];
    case "region":return [...new Set(requiredCardIds||[])]
      .map(id=>index.byId.get(id)).filter(Boolean)
      .sort((a,b)=>a.index-b.index).map(entry=>entry.card);
    case "all":return index.catalog;
    default:return [];
  }
}
export function createThemeProgressContext(cards,normalProgress){
  return {...indexThemeCatalogue(cards),collectedIds:new Set(normalProgress?.collectedIds||[])};
}
export function getThemeProgress(theme, cards, normalProgress, context = createThemeProgressContext(cards, normalProgress)) {
  if(theme.requirement.type==="merchant"){
    const a=getMerchantAchievements(normalProgress,"normal").find(a=>a.id===theme.requirement.value);
    const available=!!a;
    return {...theme,requiredCards:[],missingCards:[],requirementsAvailable:available,total:a?.target??0,collected:Math.min(a?.current??0,a?.target??0),percentage:a?.percentage??0,currentComplete:!!a?.unlocked,previouslyEarned:false,collectionDifficulty:null,unlocked:!!a?.unlocked};
  }
  const isFree = theme.requirement.type === "free";
  const requiredCards = requiredFromIndex(theme, context);
  const collectedIds = context.collectedIds;

  const missingCards = requiredCards.filter(
    (card) => !collectedIds.has(card.id)
  );

  const total = requiredCards.length;

  const collected = total - missingCards.length;

  // Prevent inconsistent API data from
  // accidentally unlocking regional themes
  const requirementsAvailable =
    theme.requirement.type !== "region" ||
    (Array.isArray(theme.requirement.requiredCardIds) &&
      total === new Set(theme.requirement.requiredCardIds).size);

  const currentComplete=requirementsAvailable && total>0 && collected===total;
  const previouslyEarned=(theme.requirement.type==="rarity" &&
    (hasLegacyRarityReward(normalProgress,theme.requirement.value)||hasDefinitiveReward(normalProgress,"complete-"+theme.requirement.value)))||
    (theme.requirement.type==="region"&&(hasRegionalReward(normalProgress,theme.id)||hasRegionalUpdateReward(normalProgress,theme.id,collectedIds)));
  const unlocked=isFree || (requirementsAvailable && total>0 && (currentComplete || previouslyEarned));

  const percentage = isFree
    ? 100
    : requirementsAvailable && total > 0
    ? (collected / total) * 100
    : 0;

  return {
    ...theme,
    requiredCards,
    missingCards,
    requirementsAvailable,
    total,
    collected,
    percentage,
    currentComplete,
    previouslyEarned:previouslyEarned&&!currentComplete,
    collectionDifficulty:theme.requirement.type==="region"?estimateCollectionDifficulty(requiredCards,context.catalog):null,
    unlocked,
  };
}

// Calculate the full theme library
export function getThemeLibrary(cards, normalProgress, regionalData) {
  const context = createThemeProgressContext(cards, normalProgress);
  return getThemeDefinitions(regionalData).map((theme) =>
    getThemeProgress(theme, cards, normalProgress, context)
  );
}

// Identify unlocked themes
export function getUnlockedThemes(cards, normalProgress, regionalData) {
  return getThemeLibrary(cards, normalProgress, regionalData).filter(
    (theme) => theme.unlocked
  );
}

// Identify newly unlocked themes
export function getNewThemes(
  cards,
  previousProgress,
  nextProgress,
  mode,
  regionalData
) {
  if (mode !== "normal") return [];

  const previousIds = new Set(
    getUnlockedThemes(cards, previousProgress, regionalData).map(
      (theme) => theme.id
    )
  );

  return getUnlockedThemes(cards, nextProgress, regionalData).filter(
    (theme) => !previousIds.has(theme.id)
  );
}
