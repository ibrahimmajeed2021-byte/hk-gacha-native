import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import useThemeLibrary from "../web/Hooks/useThemeLibrary.js";
import { getArtisticStyle, getThemeTier } from "../web/Themes/ArtisticTheme.js";
import { readTextSize, readTheme, saveTextSize, saveTheme } from "../web/Utils/preferences.js";
import { buildArtKit } from "./artKit";
import { DEFAULT_THEME, getThemeAvailability, resolveThemeSelection } from "../web/Utils/themeSelection.js";

// Same values as the web app's :root and :root[data-theme="high-contrast"].
const DARK = {
  background: "#0b0f17", surface: "#151d29", elevated: "#202a39",
  text: "#f1f5f9", textSecondary: "#a4b6cf", border: "#344156", accent: "#a8ccff",
  button: "#29384d", buttonHover: "#344761", buttonText: "#f1f5f9",
};
const HIGH_CONTRAST = {
  background: "#000000", surface: "#101010", elevated: "#202020",
  text: "#ffffff", textSecondary: "#ffffff", border: "#ffffff", accent: "#ffff00",
  button: "#222222", buttonHover: "#383838", buttonText: "#ffffff",
};
const MAP = {
  "--background": "background", "--surface": "surface", "--surface-elevated": "elevated",
  "--text-primary": "text", "--text-secondary": "textSecondary", "--border": "border",
  "--accent": "accent", "--button-background": "button", "--button-hover": "buttonHover",
};
const TEXT_SCALE = { default: 1, large: 1.125, "extra-large": 1.25 };
const isColour = (v) => typeof v === "string" && /^(#|rgb)/i.test(v);

export function buildTokens(themeId, art) {
  const base = { ...(themeId === "high-contrast" ? HIGH_CONTRAST : DARK) };
  let radius = { small: 8, medium: 12, large: 16 };
  if (art) {
    for (const [css, key] of Object.entries(MAP)) if (isColour(art[css])) base[key] = art[css];
    if (isColour(art["--preview-button-text"])) base.buttonText = art["--preview-button-text"];
    else base.buttonText = base.text;
    if (isColour(art["--art-panel-solid"])) base.panel = art["--art-panel-solid"];
    const r = parseInt(art["--art-radius"], 10);
    if (Number.isFinite(r)) radius = { small: Math.min(8, r), medium: r, large: Math.max(r, 16) };
  }
  return { ...base, panel: base.panel || base.surface, radius };
}

const ThemeContext = createContext(null);

// Re-skins children with another theme (used by the theme preview) without equipping it.
export function ThemeScope({ theme, children }) {
  const ctx = useContext(ThemeContext);
  const art = useMemo(() => getArtisticStyle(theme), [theme]);
  const value = useMemo(() => ({ ...ctx, t: buildTokens(theme.id, art), art, kit: buildArtKit(art), artThemeId: theme.id, tier: getThemeTier(theme) }), [ctx, theme, art]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function ThemeProvider({ children }) {
  const themeLibrary = useThemeLibrary();
  const { library, readiness } = themeLibrary;
  const [savedTheme, setSavedTheme] = useState(readTheme);
  const [preferenceError, setPreferenceError] = useState("");
  const [textSize, setTextSizeState] = useState(readTextSize);
  const setTextSize = useCallback((size) => { saveTextSize(size); setTextSizeState(size); }, []);
  const textScale = TEXT_SCALE[textSize] || 1;

  const selection = useMemo(
    () => resolveThemeSelection(savedTheme, library, readiness),
    [savedTheme, library, readiness]
  );
  const equippedTheme = selection.activeTheme;
  const definition = library.find((t) => t.id === equippedTheme);
  const art = useMemo(() => getArtisticStyle(definition), [definition]);
  const tier = getThemeTier(definition);
  const kit = useMemo(() => buildArtKit(art), [art]);
  const t = useMemo(() => buildTokens(equippedTheme, art), [equippedTheme, art]);

  useEffect(() => {
    if (!selection.shouldReset) return;
    if (readTheme() !== savedTheme) { setSavedTheme(readTheme()); return; }
    try {
      saveTheme(DEFAULT_THEME);
      setSavedTheme(DEFAULT_THEME);
      setPreferenceError("");
    } catch {
      setPreferenceError("Unable to reset your saved theme.");
    }
  }, [savedTheme, selection.shouldReset]);

  const getAvailability = useCallback(
    (id) => getThemeAvailability(id, library, readiness),
    [library, readiness]
  );

  const equipTheme = useCallback((id) => {
    const availability = getAvailability(id);
    if (availability === "locked") throw new Error("You must unlock this theme first.");
    if (availability !== "unlocked") throw new Error("Theme eligibility is currently unavailable.");
    saveTheme(id);
    setSavedTheme(id);
    setPreferenceError("");
  }, [getAvailability]);

  const value = useMemo(() => ({
    ...themeLibrary,
    t, art, kit, tier, artThemeId: equippedTheme, textSize, setTextSize, textScale,
    savedTheme, equippedTheme,
    equippedThemeName: library.find((x) => x.id === equippedTheme)?.name || "Default Dark",
    availability: selection.availability,
    preferenceError, getAvailability, equipTheme,
  }), [themeLibrary, t, art, kit, tier, textSize, setTextSize, textScale, savedTheme, equippedTheme, library, selection.availability, preferenceError, getAvailability, equipTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemes() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useThemes must be used inside ThemeProvider.");
  return ctx;
}
