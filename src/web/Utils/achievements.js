import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import { getMerchantAchievements } from "./merchantProgress.js";
import {hasDefinitiveReward} from "./definitiveRewardMigration.js";
import {BALANCE_COUNTS} from "../Config/balance.js";
import { getPersonalBestScore } from "./packScore.js";
import { createThemeProgressContext, getThemeDefinitions, getThemeProgress } from "./themeUnlocks.js";
// Achievement rarities
export const ACHIEVEMENT_RARITIES = {
  common: {
    name: "Common",
    color: "#FFFFFF",
  },
  uncommon: {
    name: "Uncommon",
    color: "#4ADE80",
  },
  rare: {
    name: "Rare",
    color: "#60A5FA",
  },
  epic: {
    name: "Epic",
    color: "#C084FC",
  },
  legendary: {
    name: "Legendary",
    color: "#FACC15",
  },
  mythic: {
    name: "Mythic",
    color: "#FF4545",
  },
};

// Generate milestone achievements
function createMilestones(type, description, milestones) {
  return milestones.map(([target, rarity, name]) => ({
    id: type === "packs" && target === 1 ? "first-pack" : `${type}-${target}`,
    name,
    description: description(target),
    type,
    target,
    rarity,
  }));
}

// Pack opening achievements
const packAchievements = createMilestones(
  "packs",
  (target) => `Complete ${target.toLocaleString("en-GB")} packs`,
  [
    [1, "common", "First Steps"],
    [5, "common", "New Traveller"],
    [10, "common", "The Journey Begins"],
    [15, "uncommon", "Exploring the Kingdom"],
    [25, "uncommon", "Experienced Traveller"],
    [35, "uncommon", "Curious Adventurer"],
    [50, "rare", "Pack Enthusiast"],
    [75, "rare", "Seasoned Explorer"],
    [100, "rare", "Pack Veteran"],
    [150, "epic", "Master Traveller"],
    [200, "epic", "Journey Without End"],
    [250, "epic", "Relentless Traveller"],
    [300, "legendary", "Beyond Hallownest"],
    [400, "legendary", "Beyond Pharloom"],
    [500, "legendary", "Journey Through the Kingdoms"],
    [750, "legendary", "Eternal Traveller"],
    [1000, "mythic", "The Endless Journey"],
    [1500, "mythic", "Immortal Collector"],
  ]
);

// Collection achievements
const collectionAchievements = createMilestones(
  "collection",
  (target) => `Collect ${target.toLocaleString("en-GB")} unique cards`,
  [
    [10, "common", "A Small Collection"],
    [25, "common", "Curious Collector"],
    [50, "common", "Budding Collector"],
    [75, "uncommon", "Growing Collection"],
    [100, "uncommon", "Dedicated Collector"],
    [150, "uncommon", "Keeper of Knowledge"],
    [200, "rare", "Collector of Hallownest"],
    [250, "rare", "Master Collector"],
    [350, "rare", "Collector of Pharloom"],
    [400, "epic", "Archivist"],
    [500, "epic", "Keeper of Memories"],
    [600, "epic", "Grand Archivist"],
    [700, "legendary", "Treasures of the Kingdom"],
    [800, "legendary", "The Great Collection"],
    [900, "mythic", "Collector of Kingdoms"],
  ]
);

// Pack score achievements
const scoreAchievements = createMilestones(
  "score",
  (target) => `Score ${target.toLocaleString("en-GB")} points in one pack`,
  [
    [100, "common", "A Promising Start"],
    [150, "common", "A Little Luck"],
    [200, "uncommon", "Lucky Traveller"],
    [250, "uncommon", "A Fortunate Discovery"],
    [300, "rare", "Fortune Awaits"],
    [400, "rare", "Fortunate Traveller"],
    [500, "epic", "An Extraordinary Pack"],
    [650, "epic", "Incredible Luck"],
    [850, "legendary", "Blessed by the Radiance"],
    [1200, "mythic", "God of Fortune"],
  ]
);

// Card rarity milestones
const rarityMilestones = {
  common: [1, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000],

  uncommon: [1, 10, 25, 50, 100, 200, 400, 750, 1500, 2500],

  rare: [1, 5, 10, 25, 50, 100, 200, 400, 750, 1000],

  epic: [1, 5, 10, 20, 35, 50, 100, 200, 350, 500],

  legendary: [1, 3, 5, 10, 20, 30, 50, 75, 100, 200],

  mythic: [1, 2, 3, 5, 10, 15, 25, 50, 75, 100],
};

// Achievement difficulty for each card rarity milestone
const rarityAchievementTiers = {
  common: [
    "common",
    "common",
    "common",
    "uncommon",
    "uncommon",
    "rare",
    "rare",
    "epic",
    "legendary",
    "mythic",
  ],

  uncommon: [
    "common",
    "common",
    "uncommon",
    "uncommon",
    "rare",
    "rare",
    "epic",
    "epic",
    "legendary",
    "mythic",
  ],

  rare: [
    "common",
    "uncommon",
    "uncommon",
    "rare",
    "rare",
    "epic",
    "epic",
    "legendary",
    "legendary",
    "mythic",
  ],

  epic: [
    "uncommon",
    "uncommon",
    "rare",
    "rare",
    "epic",
    "epic",
    "legendary",
    "legendary",
    "mythic",
    "mythic",
  ],

  legendary: [
    "rare",
    "rare",
    "epic",
    "epic",
    "legendary",
    "legendary",
    "legendary",
    "mythic",
    "mythic",
    "mythic",
  ],

  mythic: [
    "legendary",
    "legendary",
    "legendary",
    "epic",
    "mythic",
    "mythic",
    "mythic",
    "mythic",
    "mythic",
    "mythic",
  ],
};

// Names for first rarity discoveries
const firstDiscoveryNames = {
  common: "A Humble Beginning",
  uncommon: "An Uncommon Discovery",
  rare: "A Rare Discovery",
  epic: "An Epic Encounter",
  legendary: "Legendary Traveller",
  mythic: "Beyond the Void",
};

// Generate all 60 rarity achievements
const rarityAchievements = Object.entries(rarityMilestones).flatMap(
  ([cardRarity, milestones]) => {
    const rarityName = ACHIEVEMENT_RARITIES[cardRarity].name;

    return milestones.map((target, index) => ({
      id: target === 1 ? `first-${cardRarity}` : `${cardRarity}-${target}`,

      name:
        target === 1
          ? firstDiscoveryNames[cardRarity]
          : `${rarityName} Collector ${index}`,

      description:
        target === 1
          ? `Reveal your first ${rarityName} card`
          : `Reveal ${target.toLocaleString("en-GB")} ${rarityName} cards`,

      type: cardRarity,

      target,

      rarity: rarityAchievementTiers[cardRarity][index],
    }));
  }
);

// Distinct-card milestones complement, rather than replace, lifetime pulls.
const uniqueRarityAchievements=Object.keys(BALANCE_COUNTS).flatMap((tier,index)=>
 [10,25,50,75,90].map((percent,i)=>({
  id:"unique-"+tier+"-"+percent,
  name:ACHIEVEMENT_RARITIES[tier].name+" Collection "+percent+"%",
  description:"Collect "+percent+"% of the unique "+ACHIEVEMENT_RARITIES[tier].name+" cards",
  type:"unique-rarity",cardRarity:tier,percent,
  target:Math.ceil(BALANCE_COUNTS[tier]*percent/100),
  rarity:Object.keys(BALANCE_COUNTS)[Math.min(5,Math.max(0,index-2+Math.floor(i/2)))],
 }))
);
const completionAchievements = [
  {
    id: "complete-common",
    name: "Humble Collector",
    description: "Collect every Common card",
    rarity: "rare",
    themeId: "forgotten-kingdom",
  },
  {
    id: "complete-uncommon",
    name: "Emerald Collector",
    description: "Collect every Uncommon card",
    rarity: "rare",
    themeId: "emerald-sanctuary",
  },
  {
    id: "complete-rare",
    name: "Azure Collector",
    description: "Collect every Rare card",
    rarity: "epic",
    themeId: "azure-kingdom",
  },
  {
    id: "complete-epic",
    name: "Dream Collector",
    description: "Collect every Epic card",
    rarity: "legendary",
    themeId: "dream-realm",
  },
  {
    id: "complete-legendary",
    name: "Legendary Collector",
    description: "Collect every Legendary card",
    rarity: "mythic",
    themeId: "golden-ascension",
  },
  {
    id: "complete-mythic",
    name: "Mythic Master",
    description: "Collect every Mythic card",
    rarity: "mythic",
    themeId: "crimson-eclipse",
  },
  {
    id: "complete-hollow",
    name: "Master of Hallownest",
    description: "Collect every Hollow Knight card",
    rarity: "mythic",
    themeId: "eternal-hallownest",
  },
  {
    id: "complete-silksong",
    name: "Master of Pharloom",
    description: "Collect every Silksong card",
    rarity: "mythic",
    themeId: "eternal-pharloom",
  },
  {
    id: "complete-collection",
    name: "Eternal Collector",
    description: "Collect every card from both games",
    rarity: "mythic",
    themeId: "eternal-kingdoms",
  },
].map((achievement) => ({
  ...achievement,
  type: "completion",
}));

// Combine every achievement
export const ACHIEVEMENTS = [
  ...packAchievements,
  ...collectionAchievements,
  ...scoreAchievements,
  ...rarityAchievements,
  ...uniqueRarityAchievements,
  ...completionAchievements,
];

// Generate achievements for every regional theme
function getRegionalAchievements(themes) {
  return themes
    .filter((theme) => theme.category === "regional")
    .map((theme) => ({
      id: `complete-${theme.id}`,
      name: `${theme.name} Completion`,

      description: `Collect every ${theme.name} card in ${
        theme.game === "hollow" ? "Hollow Knight" : "Silksong"
      }`,

      type: "regional",
      rarity: "rare",
      themeId: theme.id,
      game: theme.game,
    }));
}

// Calculate achievement progress
export function getAchievements(
  progress,
  mode,
  cards = [],
  regionalData = null
) {
  // Achievements are exclusive to Normal Mode
  if (mode !== "normal") {
    return [];
  }

  const unfinishedPack =
    progress.pack.length > 0 && progress.revealed.length < progress.pack.length;

  const completedPacks = Math.max(
    0,
    progress.packsOpened - (unfinishedPack ? 1 : 0)
  );

  const values = {
    packs: completedPacks,

    collection: new Set(progress.collectedIds).size,

    score: Math.max(
      progress.scoreStats?.bestScore ?? 0,
      getPersonalBestScore(progress.personalBest)
    ),

    common: progress.rarityStats?.common ?? 0,

    uncommon: progress.rarityStats?.uncommon ?? 0,

    rare: progress.rarityStats?.rare ?? 0,

    epic: progress.rarityStats?.epic ?? 0,

    legendary: progress.rarityStats?.legendary ?? 0,

    mythic: progress.rarityStats?.mythic ?? 0,
  };

  const themes = getThemeDefinitions(regionalData);
  const themeContext = createThemeProgressContext(cards, progress);

  const themeMap = new Map(themes.map((theme) => [theme.id, theme]));

  const allAchievements = [...ACHIEVEMENTS, ...getRegionalAchievements(themes)];

  const existingAchievements = allAchievements.map((achievement) => {
    if(achievement.type==="unique-rarity"){
      const required=themeContext.catalog.filter(c=>c.rarity===achievement.cardRarity);
      const current=required.filter(c=>themeContext.collectedIds.has(c.id)).length;
      const requirementsAvailable=themeContext.catalog.length===1082&&required.length===BALANCE_COUNTS[achievement.cardRarity];
      const target=Math.ceil(BALANCE_COUNTS[achievement.cardRarity]*achievement.percent/100);
      return {...achievement,current:requirementsAvailable?current:0,target,requirementsAvailable,
        unlocked:requirementsAvailable&&(current>=target||hasDefinitiveReward(progress,achievement.id)),previouslyEarned:requirementsAvailable&&current<target&&hasDefinitiveReward(progress,achievement.id),percentage:requirementsAvailable?Math.min(100,current/target*100):0};
    }
    if (achievement.type === "completion" || achievement.type === "regional") {
      const theme = themeMap.get(achievement.themeId);

      const themeProgress = getThemeProgress(theme, cards, progress, themeContext);

      let rarity = theme.requirement.type==="rarity" ? theme.requirement.value : achievement.rarity;

      // Regional difficulty reflects the current requirements and per-card odds.
      if (achievement.type === "regional" && themeProgress.collectionDifficulty) {
        rarity=themeProgress.collectionDifficulty.rarity;
      } else if (achievement.type === "regional") {
        const rarityOrder = Object.keys(ACHIEVEMENT_RARITIES);

        themeProgress.requiredCards.forEach((card) => {
          if (rarityOrder.indexOf(card.rarity) > rarityOrder.indexOf(rarity)) {
            rarity = card.rarity;
          }
        });
      }

      return {
        ...achievement,
        rarity,
        current: themeProgress.collected,
        target: themeProgress.total,
        unlocked: themeProgress.unlocked,
        percentage: themeProgress.percentage,
        themeName: theme.name,
        previouslyEarned:themeProgress.previouslyEarned,
        requirementsAvailable:
          themeProgress.total > 0 && themeProgress.requirementsAvailable,
      };
    }
    const current = values[achievement.type] ?? 0;

    return {
      ...achievement,

      current,

      unlocked: current >= achievement.target,

      percentage: Math.min(100, (current / achievement.target) * 100),
    };
  });
  return MERCHANT_LEGACY_ENABLED ? [...existingAchievements,...getMerchantAchievements(progress,mode)] : existingAchievements;
}

// Identify newly unlocked achievements
export function getNewAchievements(
  previous,
  next,
  mode,
  cards = [],
  regionalData = null
) {
  if (mode !== "normal") return [];

  const previousAchievements = getAchievements(
    previous,
    mode,
    cards,
    regionalData
  );

  const unlockedIds = new Set(
    previousAchievements
      .filter((achievement) => achievement.unlocked)
      .map((achievement) => achievement.id)
  );

  return getAchievements(next, mode, cards, regionalData).filter(
    (achievement) => achievement.unlocked && !unlockedIds.has(achievement.id)
  );
}

export const ACHIEVEMENT_CATEGORIES = {
  packs: "Pack Opening",
  collection: "Collection",
  score: "Pack Score",
  pulls: "Lifetime Rarity Pulls",
  "unique-rarity": "Unique Rarity Collection",
  completion: "Collection Completion",
  regional: "Regional Completion",
  ...(MERCHANT_LEGACY_ENABLED ? {"geo-shop":"Geo & Shop"} : {}),
};

export function getAchievementCategory(achievement) {
  return ["packs", "collection", "score", "completion", "regional","unique-rarity","geo-shop"].includes(
    achievement.type
  )
    ? achievement.type
    : "pulls";
}

// Unlocked achievements always follow locked achievements in every sort.
export function filterAndSortAchievements(achievements, options = {}) {
  const {
    status = "all",
    rarity = "all",
    category = "all",
    sort = "closest",
    search = "",
  } = options;
  const query = search.trim().toLowerCase();
  const rarityOrder = Object.keys(ACHIEVEMENT_RARITIES);
  const categoryOrder = Object.keys(ACHIEVEMENT_CATEGORIES);
  const byRarity = (a, b) =>
    rarityOrder.indexOf(a.rarity) - rarityOrder.indexOf(b.rarity);
  const byCategory = (a, b) =>
    categoryOrder.indexOf(getAchievementCategory(a)) -
    categoryOrder.indexOf(getAchievementCategory(b));
  const byName = (a, b) =>
    a.name.localeCompare(b.name, "en-GB", { numeric: true }) ||
    a.id.localeCompare(b.id);
  const byProgress = (a, b) => b.percentage - a.percentage;
  return achievements
    .filter(
      (a) =>
        (status === "all" ||
          (status === "unlocked" ? a.unlocked : !a.unlocked)) &&
        (rarity === "all" || a.rarity === rarity) &&
        (category === "all" || getAchievementCategory(a) === category) &&
        (!query || [a.name, a.description, a.themeName].filter(Boolean).join(" ").toLowerCase().includes(query))
    )
    .sort((a, b) => {
      const statusOrder = Number(a.unlocked) - Number(b.unlocked);
      if (statusOrder) return statusOrder;
      if (sort === "category")
        return (
          byCategory(a, b) ||
          byRarity(a, b) ||
          byProgress(a, b) ||
          a.target - b.target ||
          byName(a, b)
        );
      if (sort === "rarity")
        return (
          byRarity(a, b) ||
          byCategory(a, b) ||
          byProgress(a, b) ||
          a.target - b.target ||
          byName(a, b)
        );
      if (sort === "least")
        return (
          -byProgress(a, b) ||
          byCategory(a, b) ||
          byRarity(a, b) ||
          a.target - b.target ||
          byName(a, b)
        );
      if (sort === "name") return byName(a, b);
      return (
        byProgress(a, b) ||
        byCategory(a, b) ||
        byRarity(a, b) ||
        a.target - b.target ||
        byName(a, b)
      );
    });
}
