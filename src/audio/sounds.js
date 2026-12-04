// Native counterpart of web/Utils/gameSounds.js. The web synthesizes cues with
// Web Audio; here the same recipes are pre-rendered (tools/generate-sounds.mjs)
// and played with expo-audio. The public API matches the web module.
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { readAudioPreferences } from "../web/Utils/audioPreferences.js";

const levels = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];
const SOURCES = {
  pack: require("../../assets/sounds/pack.wav"),
  "reveal-common": require("../../assets/sounds/reveal-common.wav"),
  "reveal-uncommon": require("../../assets/sounds/reveal-uncommon.wav"),
  "reveal-rare": require("../../assets/sounds/reveal-rare.wav"),
  "reveal-epic": require("../../assets/sounds/reveal-epic.wav"),
  "reveal-legendary": require("../../assets/sounds/reveal-legendary.wav"),
  "reveal-mythic": require("../../assets/sounds/reveal-mythic.wav"),
  "prelude-legendary": require("../../assets/sounds/prelude-legendary.wav"),
  "prelude-mythic": require("../../assets/sounds/prelude-mythic.wav"),
};

const players = {};
let modeReady = false;
let revealTimer = null;
let pendingReveal = null;
let preludeUntil = 0;
let preludeRarity = null;
let preludeName = null;

const hidden = () => Boolean(globalThis.document?.hidden);
const muted = (p) => p.effectsMuted || !p.effectsVolume;

function player(name) {
  if (!players[name]) players[name] = createAudioPlayer(SOURCES[name]);
  return players[name];
}

export function prepareGameSounds() {
  if (modeReady) return;
  modeReady = true;
  // Effects play over the soundtrack and respect the silent switch like a game.
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers" }).catch(() => {});
}

function fire(name, volume) {
  try {
    const p = player(name);
    p.volume = Math.min(1, Math.max(0, volume));
    p.seekTo(0);
    p.play();
  } catch { /* No sound is preferable to interrupting a pack. */ }
}

function playReveal(rarity, prefs) {
  if (hidden() || muted(prefs)) return;
  fire("reveal-" + (levels.includes(rarity) ? rarity : "common"), prefs.effectsVolume);
}

export function playGameFeedback(kind, rarity, prefs) {
  if (hidden() || muted(prefs)) return;
  prepareGameSounds();
  if (kind === "pack") { fire("pack", prefs.effectsVolume); return; }
  if (Date.now() < preludeUntil && levels.indexOf(rarity) < levels.indexOf(preludeRarity)) return;
  // Reveal All can finish several cards at once: play one cue for the best.
  if (!pendingReveal || levels.indexOf(rarity) > levels.indexOf(pendingReveal.rarity)) pendingReveal = { rarity, prefs };
  if (revealTimer) return;
  revealTimer = setTimeout(() => {
    const next = pendingReveal;
    pendingReveal = null; revealTimer = null;
    if (next) playReveal(next.rarity, readAudioPreferences());
  }, 45);
}

export function cancelRevealPrelude() {
  preludeUntil = 0;
  preludeRarity = null;
  if (preludeName) { try { players[preludeName]?.pause(); } catch { /* ignore */ } }
  preludeName = null;
}

export function playRevealPrelude(rarity) {
  cancelRevealPrelude();
  const prefs = readAudioPreferences();
  if (hidden() || muted(prefs) || !["legendary", "mythic"].includes(rarity)) return;
  prepareGameSounds();
  preludeRarity = rarity;
  preludeName = "prelude-" + rarity;
  preludeUntil = Date.now() + (rarity === "mythic" ? 4600 : 2600);
  fire(preludeName, prefs.effectsVolume * 0.85);
}

// Stops every effect, e.g. when the app moves to the background.
export function stopGameSounds() {
  clearTimeout(revealTimer);
  revealTimer = null; pendingReveal = null;
  cancelRevealPrelude();
  for (const p of Object.values(players)) { try { p.pause(); } catch { /* ignore */ } }
}
