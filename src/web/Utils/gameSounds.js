// Original synthesized effects: no extra recordings or network requests.
import { readAudioPreferences } from "./audioPreferences.js";
import { createEffectsIdleController } from "./audioLifecycle.js";
let context;
let resumePromise;
let revealTimer;
let pendingReveal;
let preludeEpoch = 0;
let preludeUntil = 0;
let preludeRarity = null;
const preludeNodes = new Set();
const levels = ["common","uncommon","rare","epic","legendary","mythic"];
let pageActive = true;
let listening = false;
let visibilityEpoch = 0;
const isHidden = () => !pageActive || document.hidden;
const idle = createEffectsIdleController({getContext: () => context, isHidden});
function stopEffects() {
  visibilityEpoch++;
  cancelRevealPrelude();
  clearTimeout(revealTimer);
  revealTimer = null;
  pendingReveal = null;
  resumePromise = null;
  idle.suspend();
}
function listenForVisibility() {
  if (listening) return;
  listening = true;
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopEffects(); });
  window.addEventListener("pagehide", () => { pageActive = false; stopEffects(); });
  window.addEventListener("pageshow", () => { pageActive = true; });
}

export function prepareGameSounds() {
  const p = readAudioPreferences();
  if (p.effectsMuted || p.effectsVolume === 0 || isHidden()) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!context || context.state === "closed") context = new AudioContextClass();
    listenForVisibility();
    if (context.state !== "running" || idle.suspending) {
      resumePromise = context.resume().catch(() => {});
    }
    idle.touch();
  } catch { /* Audio is optional; gameplay must continue. */ }
}

function tone(frequency, endFrequency, offset, duration, loudness, type = "sine", tracked = false) {
  if (!context || context.state !== "running") return;
  const start = context.currentTime + offset;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  osc.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001,loudness), start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain); gain.connect(context.destination);
  osc.start(start); osc.stop(start + duration + 0.01);
  if (tracked) preludeNodes.add(osc);
  osc.onended = () => { preludeNodes.delete(osc); osc.disconnect(); gain.disconnect(); };
}
function play(kind, rarity, prefs) {
  if (isHidden() || prefs.effectsMuted || !prefs.effectsVolume || !context || context.state !== "running") return;
  idle.touch();
  const v = prefs.effectsVolume * 0.12;
  try {
    if (kind === "pack") {
      tone(130, 260, 0, 0.22, v, "triangle");
      tone(392, 587, 0.12, 0.24, v * 0.7);
    } else if (rarity === "legendary") {
      // Original ascending golden fanfare.
      [392,494,587,784].forEach((f,i)=>tone(f,f, i*.075,.38,v*.32,"triangle"));
      tone(1174,1568,.27,.48,v*.22);
    } else if (rarity === "mythic") {
      // Original deep impact and dissonant-to-resolved choral shimmer.
      tone(76,34,0,.55,v*.75,"sine");
      [196,294,392,523].forEach((f,i)=>tone(f,f,.10+i*.055,.75,v*.22,"triangle"));
      tone(784,1046,.32,.7,v*.17);
    } else {
      const rank = Math.max(0, levels.indexOf(rarity));
      const f = 320 + rank * 85;
      tone(f, f * 1.35, 0, 0.15 + rank * 0.035, v, "triangle");
      if (rank >= 2) tone(f * 1.5, f * 1.5, 0.09, 0.25, v * 0.55);
      if (rank >= 4) tone(f * 2, f * 2, 0.20, 0.38, v * 0.45);
    }
  } catch { /* No sound is preferable to interrupting a pack. */ }
}
function playWhenReady(kind, rarity, prefs) {
  if (isHidden() || !context) return;
  if (context.state === "running" && !idle.suspending) play(kind, rarity, prefs);
  else {
    prepareGameSounds();
    const epoch = visibilityEpoch;
    resumePromise?.then(() => {
      if (epoch === visibilityEpoch && !isHidden()) play(kind, rarity, readAudioPreferences());
    });
  }
}
export function playGameFeedback(kind, rarity, prefs) {
  if (isHidden() || prefs.effectsMuted || !prefs.effectsVolume) return;
  if (kind === "pack") {
    playWhenReady(kind, rarity, prefs);
    return;
  }
  if (Date.now() < preludeUntil && levels.indexOf(rarity) < levels.indexOf(preludeRarity)) return;
  // Reveal All may finish several cards at once: combine their effects
  // into one cue for the highest rarity in the batch.
  if (!pendingReveal || levels.indexOf(rarity) > levels.indexOf(pendingReveal.rarity)) pendingReveal = {rarity, prefs};
  if (revealTimer) return;
  revealTimer = setTimeout(() => {
    const next = pendingReveal;
    pendingReveal = null; revealTimer = null;
    if (next) playWhenReady("reveal", next.rarity, readAudioPreferences());
  }, 45);
}

export function cancelRevealPrelude() {
  preludeEpoch++;
  preludeUntil = 0;
  preludeRarity = null;
  for (const osc of preludeNodes) { try { osc.stop(); } catch {} }
  preludeNodes.clear();
}
export function playRevealPrelude(rarity) {
  cancelRevealPrelude();
  const prefs = readAudioPreferences();
  if (isHidden() || prefs.effectsMuted || !prefs.effectsVolume || !["legendary","mythic"].includes(rarity)) return;
  prepareGameSounds();
  const token = preludeEpoch;
  const start = () => {
    if (token !== preludeEpoch || isHidden() || context?.state !== "running") return;
    const current = readAudioPreferences();
    if (current.effectsMuted || !current.effectsVolume) return;
    const v = current.effectsVolume * .10;
    idle.touch();
    preludeRarity = rarity;
    preludeUntil = Date.now() + (rarity === "mythic" ? 4600 : 2600);
    const cue = (f,to,at,d,volume,type="sine") => tone(f,to,at,d,v*volume,type,true);
    try {
      if (rarity === "legendary") {
        cue(196,294,0,1.1,.5,"triangle");
        [392,494,587,784].forEach((f,i)=>cue(f,f,.55+i*.35,.48,.32,"triangle"));
        cue(1046,1397,1.75,.48,.24);
      } else {
        // Heartbeat pairs, then a deliberate quiet gap before the final impact.
        [0,.95,1.9].forEach(at=>{cue(65,38,at,.16,.8);cue(58,35,at+.20,.14,.6);});
        cue(110,165,.55,2.65,.25,"triangle");
        cue(220,330,1.65,1.45,.22);
      }
    } catch { /* Optional audio never blocks gameplay. */ }
  };
  if (context?.state === "running" && !idle.suspending) start();
  else resumePromise?.then(start);
}
