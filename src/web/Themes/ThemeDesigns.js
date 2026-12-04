import { THEME_PROFILES } from "./ThemeProfiles.js";
// ========================================
// THEME DESIGN REGISTRY
// ========================================

// Visual design information only.
// Unlock requirements remain in the API
// and existing theme configuration.

export const THEME_DESIGNS = {
  ...THEME_PROFILES,
  // ========================================
  // STANDARD THEMES
  // ========================================

  dark: {
    name: "Default Dark",
    subtitle: "The Original Experience",
    description: "The original dark appearance of the game.",
    category: "standard",
    environment: "minimal",
    emblem: "palette",
    accent: "#A8CCFF",
    completed: true,
  },

  "high-contrast": {
    name: "High Contrast",
    subtitle: "Clarity Above All",
    description:
      "A highly accessible appearance designed for improved readability.",
    category: "standard",
    environment: "minimal",
    emblem: "eye",
    accent: "#FFFF00",
    completed: true,
  },

  // ========================================
  // HOLLOW KNIGHT REGIONAL THEMES
  // ========================================

  "hollow-theme-dirtmouth": {
    name: "Dirtmouth",

    subtitle: "The Fading Town",

    description:
      "Rest beneath the quiet lanterns of Dirtmouth, where mist-covered rooftops overlook the forgotten kingdom below.",

    category: "regional",

    game: "hollow",

    environment: "misty-village",

    emblem: "lantern",

    accent: "#F1CA93",

    completed: true,
  },

  // More Hollow Knight regions will
  // be registered here.

  // ========================================
  // SILKSONG REGIONAL THEMES
  // ========================================

  // Individual regional designs
  // will be registered here.

  // ========================================
  // RARITY COMPLETION THEMES
  // ========================================

  // Forgotten Kingdom
  // Emerald Sanctuary
  // Azure Kingdom
  // Dream Realm
  // Golden Ascension
  // Crimson Eclipse

  // ========================================
  // GRAND COMPLETION THEMES
  // ========================================

  // Eternal Hallownest
  // Eternal Pharloom

  // ========================================
  // ULTIMATE COMPLETION THEME
  // ========================================

  // Eternal Kingdoms
};

// ========================================
// HELPER FUNCTIONS
// ========================================

// Retrieve a theme's artistic design.

export function getThemeDesign(themeId) {
  if (!Object.hasOwn(THEME_DESIGNS, themeId)) {
    return null;
  }

  return THEME_DESIGNS[themeId];
}

// Check if a theme has a completed design.

export function hasThemeDesign(themeId) {
  const design = getThemeDesign(themeId);

  return design?.completed === true;
}

// Retrieve all completed artistic designs.

export function getCompletedThemeDesigns() {
  return Object.entries(THEME_DESIGNS)
    .filter(([, design]) => design.completed === true)
    .map(([id, design]) => ({
      ...design,
      id,
    }));
}

// Count completed artistic designs.

export function getCompletedThemeDesignCount() {
  return getCompletedThemeDesigns().length;
}

// Retrieve completed designs by category.

export function getThemeDesignsByCategory(category) {
  return getCompletedThemeDesigns().filter(
    (design) => design.category === category
  );
}

// Retrieve completed designs by game.

export function getThemeDesignsByGame(game) {
  return getCompletedThemeDesigns().filter((design) => design.game === game);
}
