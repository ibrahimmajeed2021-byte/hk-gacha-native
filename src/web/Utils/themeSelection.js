export const DEFAULT_THEME = "dark";

export const STANDARD_THEME_IDS = ["dark", "high-contrast"];

// Determine whether a theme can be equipped
export function getThemeAvailability(themeId, library, readiness = {}) {
  // Standard themes are always available
  if (STANDARD_THEME_IDS.includes(themeId)) {
    return "unlocked";
  }

  // Find the requested theme
  const theme = library.find((item) => item.id === themeId);

  // Theme data may still be loading
  if (!theme) {
    return "unavailable";
  }

  // Ensure API data is available
  if (!readiness.cardsReady || !readiness.regionsReady) {
    return "unavailable";
  }

  // Prevent incorrect unlocks caused by
  // inconsistent catalogue data
  if (readiness.catalogMismatch) {
    return "unavailable";
  }

  // Ensure valid collection requirements
  if (!theme.requirementsAvailable || theme.total <= 0) {
    return "unavailable";
  }

  // Determine eligibility
  return theme.unlocked ? "unlocked" : "locked";
}

// Resolve the currently equipped appearance
export function resolveThemeSelection(savedTheme, library, readiness) {
  const availability = getThemeAvailability(savedTheme, library, readiness);

  return {
    activeTheme: availability === "unlocked" ? savedTheme : DEFAULT_THEME,

    availability,

    // Only reset when the theme is confirmed
    // to be locked, not when the API fails
    shouldReset: availability === "locked",
  };
}
