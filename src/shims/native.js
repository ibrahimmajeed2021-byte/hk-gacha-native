import { AppState } from "react-native";
import * as Haptics from "expo-haptics";

let installed = false;

// Maps the web vibration patterns used by Utils/haptics.js to expo-haptics, and
// mirrors the app's foreground state onto document.hidden so the copied web
// schedulers and audio rules pause while the app is in the background.
export function installNativeEnv() {
  if (installed) return;
  installed = true;
  const g = globalThis;

  let timers = [];
  const strength = (ms) => (ms >= 70 ? Haptics.ImpactFeedbackStyle.Heavy : ms >= 35 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
  const vibrate = (pattern) => {
    timers.forEach(clearTimeout);
    timers = [];
    const sequence = Array.isArray(pattern) ? pattern : [pattern];
    if (!sequence.length || sequence.every((ms) => !ms)) return true;
    let at = 0;
    sequence.forEach((ms, i) => {
      if (i % 2 === 0 && ms > 0) timers.push(setTimeout(() => Haptics.impactAsync(strength(ms)).catch(() => {}), at));
      at += ms;
    });
    return true;
  };
  try {
    Object.defineProperty(g.navigator, "vibrate", { value: vibrate, configurable: true, writable: true });
  } catch { g.navigator.vibrate = vibrate; }

  const apply = (state) => {
    const isHidden = state !== "active";
    const doc = g.document;
    if (!doc || doc.hidden === isHidden) return;
    doc.hidden = isHidden;
    doc.visibilityState = isHidden ? "hidden" : "visible";
    doc.dispatchEvent(new g.CustomEvent("visibilitychange"));
    g.window.dispatchEvent(new g.CustomEvent(isHidden ? "pagehide" : "focus"));
  };
  apply(AppState.currentState);
  AppState.addEventListener("change", apply);
}
