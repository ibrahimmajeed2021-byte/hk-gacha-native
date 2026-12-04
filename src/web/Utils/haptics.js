import { readFeedback } from "./feedbackPreferences.js";
export const HAPTIC_PATTERNS = Object.freeze({
  pack: 30, common: 8, uncommon: 12, rare: 22, epic:[25,45,25],
  legendary:[45,40,80,35,45], mythic:[55,35,55,95,40,35,105], reward:[25,50,45],
});
let lastAt=-Infinity, lastStrength=0;
export function supportsHaptics() { return typeof navigator!=="undefined"&&typeof navigator.vibrate==="function"; }
export function haptic(kind,{force=false,now=Date.now()}={}) {
  if(!supportsHaptics()||(!force&&!readFeedback().haptics)||typeof document==="undefined"||document.hidden)return false;
  if(!Object.hasOwn(HAPTIC_PATTERNS,kind))return false;
  const strength=["common","uncommon","rare","pack","epic","reward","legendary","mythic"].indexOf(kind);
  // Reveal All can dispatch multiple events together. Let a stronger effect
  // replace a weaker one, but avoid repeatedly restarting the same pattern.
  if(!force&&now-lastAt<250&&strength<=lastStrength)return false;
  try {
    const ok=navigator.vibrate(HAPTIC_PATTERNS[kind]);
    if(ok){lastAt=now;lastStrength=strength;}
    return Boolean(ok);
  } catch { return false; }
}
export function stopHaptics() { try { if(supportsHaptics())navigator.vibrate(0); } catch {} }
