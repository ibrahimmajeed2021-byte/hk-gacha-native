const SKIP_ANIMATIONS_KEY = "hkGacha.skipAnimations";
export const THEME_MOTION_KEY = "hkGacha.reduceThemeMotion.v1";
export const THEME_KEY = "hkGacha.theme";
const TEXT_SIZE_KEY = "hkGacha.textSize";

const validTextSizes = ["default", "large", "extra-large"];

// Read animation preference
export function readSkipRevealAnimations(storage) {
  try {
    return (storage??globalThis.localStorage).getItem(SKIP_ANIMATIONS_KEY) === "true";
  } catch {
    return false;
  }
}

// Save animation preference
export function readReduceThemeMotion(storage) {
  try {
    const store=storage??globalThis.localStorage;
    const saved=store.getItem(THEME_MOTION_KEY);
    // Preserve the earlier coupled behavior until either preference changes.
    return saved==="true"||saved==="false"?saved==="true":readSkipRevealAnimations(store);
  } catch {return false;}
}
export function applyThemeMotion(value,root=globalThis.document?.documentElement) {
  if(root)root.dataset.skipThemeMotion=String(Boolean(value));
}
export function saveReduceThemeMotion(value,storage,root) {
  (storage??globalThis.localStorage).setItem(THEME_MOTION_KEY,String(Boolean(value)));
  applyThemeMotion(value,root);
}
export function saveSkipRevealAnimations(value,storage,root) {
  const store=storage??globalThis.localStorage;
  const previousMotion=readReduceThemeMotion(store);
  if(!["true","false"].includes(store.getItem(THEME_MOTION_KEY)))store.setItem(THEME_MOTION_KEY,String(previousMotion));
  store.setItem(SKIP_ANIMATIONS_KEY,String(Boolean(value)));
  applyThemeMotion(previousMotion,root);
}

// Validate theme ID format
export function isValidThemeId(theme) {
  return (
    typeof theme === "string" &&
    theme.length <= 160 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(theme)
  );
}

// Read saved theme preference
export function readTheme() {
  try {
    const theme = localStorage.getItem(THEME_KEY);

    return isValidThemeId(theme) ? theme : "dark";
  } catch {
    return "dark";
  }
}

// Apply theme globally
export function applyTheme(theme) {
  document.documentElement.dataset.theme = isValidThemeId(theme)
    ? theme
    : "dark";
}

// Save theme preference
// Eligibility is handled by ThemeProvider
export function saveTheme(theme) {
  if (!isValidThemeId(theme)) {
    throw new Error("Invalid theme.");
  }

  localStorage.setItem(THEME_KEY, theme);
}

// Read text size preference
export function readTextSize() {
  try {
    const size = localStorage.getItem(TEXT_SIZE_KEY);

    return validTextSizes.includes(size) ? size : "default";
  } catch {
    return "default";
  }
}

// Apply text size
export function applyTextSize(size) {
  document.documentElement.dataset.textSize = size;
}

// Save text size preference
export function saveTextSize(size) {
  if (!validTextSizes.includes(size)) {
    throw new Error("Invalid text size.");
  }

  localStorage.setItem(TEXT_SIZE_KEY, size);

  applyTextSize(size);
}

// Sync native browser chrome to the actual opaque page colour after the
// eligibility-validated theme tokens have been applied. No preview changes.
export function syncThemeColor(doc=globalThis.document,win=globalThis.window){
  const meta=doc?.querySelector('meta[name="theme-color"]');
  if(!meta||!doc.body||!win?.getComputedStyle)return;
  const color=win.getComputedStyle(doc.body).backgroundColor;
  if(color&&color!=="transparent"&&color!=="rgba(0, 0, 0, 0)"&&meta.getAttribute("content")!==color){
    meta.setAttribute("content",color);
  }
}
