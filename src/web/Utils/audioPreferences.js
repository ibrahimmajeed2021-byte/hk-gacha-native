const KEY = "hkGacha.audioPreferences.v1";
export const DEFAULT_AUDIO = {
  musicEnabled: true, musicVolume: 0.35, effectsMuted: false, effectsVolume: 0.45,
  autoStart: true, playback: "loop", trackId: "hollow-music-hollow-knight",
};
const volume = (value, fallback) => typeof value === "number" && Number.isFinite(value)
  ? Math.min(1, Math.max(0, value)) : fallback;
export function normalizeAudioPreferences(value) {
  const v = value || {};
  return {
    // Existing muted users stay silent after updating; new saves use on/off.
    musicEnabled: typeof v.musicEnabled === "boolean" ? v.musicEnabled : v.musicMuted !== true,
    effectsMuted: v.effectsMuted === true,
    musicVolume: volume(v.musicVolume, DEFAULT_AUDIO.musicVolume),
    effectsVolume: volume(v.effectsVolume, DEFAULT_AUDIO.effectsVolume),
    autoStart: v.autoStart !== false,
    playback: v.playback === "shuffle" ? "shuffle" : "loop",
    trackId: typeof v.trackId === "string" && v.trackId ? v.trackId : DEFAULT_AUDIO.trackId,
  };
}
export function readAudioPreferences() {
  try { return normalizeAudioPreferences(JSON.parse(localStorage.getItem(KEY))); }
  catch { return {...DEFAULT_AUDIO}; }
}
export function saveAudioPreferences(value) {
  localStorage.setItem(KEY, JSON.stringify(normalizeAudioPreferences(value)));
}
