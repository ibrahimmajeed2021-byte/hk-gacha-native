export const MUSIC_PROGRESS_EVENT = "hkGacha:musicProgressChanged";
export const GAME_AUDIO_EVENT = "hkGacha:gameFeedback";
export const DEFAULT_TRACK_IDS = ["hollow-music-hollow-knight", "silksong-music-silksong"];

export function isTrackUnlocked(track, collectedIds) {
  return track.defaultUnlocked === true || collectedIds.includes(track.cardId);
}
export function getMusicLibrary(tracks, normalProgress) {
  const collected = new Set(normalProgress.collectedIds);
  return tracks.map(track => ({...track, unlocked: track.defaultUnlocked === true || collected.has(track.cardId)}));
}
export function getUnlockedTracks(library) {
  return library.filter(track => track.unlocked);
}
export function getRandomTrack(tracks, currentTrackId = null) {
  if (!tracks.length) return null;
  const alternatives = tracks.filter(track => track.id !== currentTrackId);
  const pool = alternatives.length ? alternatives : tracks;
  return pool[Math.floor(Math.random() * pool.length)];
}
export function getMusicReward(card, isNew, mode) {
  return mode === "normal" && isNew && card.category === "music" && !DEFAULT_TRACK_IDS.includes(card.id)
    ? {id:card.id, name:card.name, rarity:card.rarity}
    : null;
}

// Restore the chosen unlocked track; an older backup may relock it.
export function getPreferredTrack(unlockedTracks, selectedId) {
  return unlockedTracks.find(track => track.id === selectedId)
    || unlockedTracks.find(track => track.id === DEFAULT_TRACK_IDS[0])
    || unlockedTracks[0] || null;
}
