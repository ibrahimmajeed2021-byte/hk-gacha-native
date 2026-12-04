import { filterAndSortAchievements } from "./achievements.js";
import { compareClosestThemes } from "../Themes/themeSort.js";

// Match the existing reward pages; omit unavailable requirements.
export function getNextUnlocks(achievements, library, getAvailability) {
  const availability = new Map(library.map(theme => [theme.id, getAvailability(theme.id)]));
  const nextAchievements = filterAndSortAchievements(achievements, {status:"locked",sort:"closest"})
    .filter(a => a.requirementsAvailable !== false && Number.isFinite(a.percentage)
      && Number.isFinite(a.target) && a.target > 0 && Number.isFinite(a.current)
      && a.current < a.target && (!a.themeId || availability.get(a.themeId) === "locked"))
    .slice(0,2);
  const nextThemes = library.filter(t => availability.get(t.id) === "locked"
    && !t.unlocked && t.requirementsAvailable === true && Number.isFinite(t.percentage)
    && Number.isFinite(t.total) && t.total > 0 && Number.isFinite(t.collected) && t.collected < t.total)
    .sort((a,b)=>compareClosestThemes(a,b,availability)).slice(0,2);
  return {nextAchievements,nextThemes};
}
