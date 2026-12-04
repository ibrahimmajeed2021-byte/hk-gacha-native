// Match the achievement viewer: prioritise unfinished, available rewards.
export const DEFAULT_THEME_SORT = "closest";

export function compareClosestThemes(a, b, availabilityById) {
  const rank = (theme) => {
    const availability = availabilityById.get(theme.id);
    return availability === "locked" ? 0 : availability === "unlocked" ? 1 : 2;
  };
  return rank(a) - rank(b) ||
    b.percentage - a.percentage ||
    Math.max(0, a.total - a.collected) - Math.max(0, b.total - b.collected) ||
    a.name.localeCompare(b.name, "en-GB") ||
    a.id.localeCompare(b.id);
}
