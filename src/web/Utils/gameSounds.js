// Web Audio synthesis is not available on React Native; sound is handled by
// src/audio. These no-ops keep the copied call sites working.
export function prepareGameSounds() {}
export function playGameFeedback() {}
export function cancelRevealPrelude() {}
export function playRevealPrelude() {}
