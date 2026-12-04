import { RARITY_POINTS } from "./packScore.js";

export const RARITY_IDS = Object.keys(RARITY_POINTS);

// Create empty rarity statistics
export function createRarityStats() {
  return Object.fromEntries(RARITY_IDS.map((rarity) => [rarity, 0]));
}

// Calculate total recorded pulls
export function getTotalPulls(stats) {
  if (!stats) return 0;

  return RARITY_IDS.reduce((total, rarity) => total + stats[rarity], 0);
}

// Validate saved rarity statistics
export function isValidRarityStats(stats) {
  if (!stats || typeof stats !== "object" || Array.isArray(stats)) {
    return false;
  }

  return (
    RARITY_IDS.every(
      (rarity) => Number.isSafeInteger(stats[rarity]) && stats[rarity] >= 0
    ) && Number.isSafeInteger(getTotalPulls(stats))
  );
}

// Record a newly revealed card
export function recordRarityPull(progress, rarity) {
  if (!RARITY_IDS.includes(rarity)) {
    return progress;
  }

  const stats = progress.rarityStats || createRarityStats();

  return {
    ...progress,

    rarityStats: {
      ...stats,
      [rarity]: stats[rarity] + 1,
    },
  };
}

// Restore statistics from existing progress
export function restoreRarityStats(progress) {
  // Preserve existing lifetime statistics
  if (isValidRarityStats(progress.rarityStats)) {
    return progress;
  }

  const stats = createRarityStats();

  const history = progress.packHistory || [];

  // Recover pulls from completed pack history
  for (const record of history) {
    for (const card of record.cards) {
      if (RARITY_IDS.includes(card.rarity)) {
        stats[card.rarity] += 1;
      }
    }
  }

  // Check whether the current pack was already counted
  const currentPackRecorded = history.some(
    (record) => record.packNumber === progress.packsOpened
  );

  // Recover revealed cards from the current pack
  if (!currentPackRecorded) {
    for (const index of new Set(progress.revealed)) {
      const card = progress.pack[index];

      if (card && RARITY_IDS.includes(card.rarity)) {
        stats[card.rarity] += 1;
      }
    }
  }

  return {
    ...progress,
    rarityStats: stats,
  };
}

// Calculate the player's actual rarity rate
export function getPlayerRate(stats, rarity) {
  const total = getTotalPulls(stats);

  if (total === 0) return null;

  return stats[rarity] / total;
}

// Format probabilities as percentages
export function formatRate(rate) {
  if (rate === null || rate === undefined || !Number.isFinite(rate)) {
    return "—";
  }

  return (
    (rate * 100).toLocaleString("en-GB", {
      maximumFractionDigits: 2,
    }) + "%"
  );
}
