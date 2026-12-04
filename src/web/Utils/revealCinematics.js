// Finite, pack-only cinematics. Timing is shared by animation and reveal logic.
export const CINEMATIC_EVENT = "hkGacha:revealCinematic";
export const REVEAL_TIMINGS = Object.freeze({ standard: 400, legendary: 2600, mythic: 4600 });
export function revealDuration(rarity, reduced = false) {
  return reduced ? 0 : REVEAL_TIMINGS[rarity] ?? REVEAL_TIMINGS.standard;
}
export function strongestCinematic(rarities) {
  return rarities.includes("mythic") ? "mythic" : rarities.includes("legendary") ? "legendary" : null;
}
export function isCinematic(rarity) {
  return rarity === "legendary" || rarity === "mythic";
}
export function cinematicVolume(rarity) {
  return rarity === "mythic" ? 0.18 : rarity === "legendary" ? 0.4 : 1;
}
