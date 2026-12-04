import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import {
  RARITY_POINTS,
  validPackSize,
  getPackScore,
  getPersonalBestScore,
  isValidPersonalBest,
  updatePersonalBest,
} from "./packScore.js";

const MIN_SCORE = Math.min(...Object.values(RARITY_POINTS)) * 8;

const MAX_SCORE = Math.max(...Object.values(RARITY_POINTS)) * 8;

// Validate saved statistics
export function isValidScoreStats(stats, packsOpened, allowExpanded = MERCHANT_LEGACY_ENABLED) {
  if (!stats || typeof stats !== "object") {
    return false;
  }

  const {
    count,
    totalScore,
    bestScore,
    worstScore,
    lastPackNumber,
    lastScore,
  } = stats;

  return (
    Number.isSafeInteger(count) &&
    count > 0 &&
    Number.isSafeInteger(totalScore) &&
    Number.isSafeInteger(lastPackNumber) &&
    lastPackNumber >= count &&
    lastPackNumber <= packsOpened &&
    [bestScore, worstScore, lastScore].every(
      (score) =>
        Number.isSafeInteger(score) && score >= MIN_SCORE && score <= (allowExpanded ? 5000 : MAX_SCORE)
    ) &&
    worstScore <= bestScore &&
    lastScore >= worstScore &&
    lastScore <= bestScore &&
    totalScore >= count * worstScore &&
    totalScore <= count * bestScore &&
    (count !== 1 ||
      (totalScore === lastScore &&
        bestScore === lastScore &&
        worstScore === lastScore))
  );
}

// Add a completed pack to the statistics
function addPackScore(stats, score, packNumber) {
  if (!stats) {
    return {
      count: 1,
      totalScore: score,
      bestScore: score,
      worstScore: score,
      lastPackNumber: packNumber,
      lastScore: score,
    };
  }

  // Prevent counting the same pack twice
  if (packNumber <= stats.lastPackNumber) {
    return stats;
  }

  return {
    count: stats.count + 1,
    totalScore: stats.totalScore + score,

    bestScore: Math.max(stats.bestScore, score),

    worstScore: Math.min(stats.worstScore, score),

    lastPackNumber: packNumber,
    lastScore: score,
  };
}

// Update lifetime statistics
export function updatePackStatistics(progress) {
  let stats = isValidScoreStats(progress.scoreStats, progress.packsOpened)
    ? progress.scoreStats
    : null;

  // Recover the previously saved personal best
  // when migrating an older save
  if (
    !stats &&
    isValidPersonalBest(progress.personalBest, progress.packsOpened)
  ) {
    stats = addPackScore(
      null,
      getPersonalBestScore(progress.personalBest),
      progress.personalBest.packNumber
    );
  }

  // Only count fully revealed supported pack sizes
  const completed =
    validPackSize(progress.pack.length, MERCHANT_LEGACY_ENABLED && !!progress.geo) &&
    progress.pack.every(
      (card, index) =>
        progress.revealed.includes(index) &&
        Object.hasOwn(RARITY_POINTS, card?.rarity)
    );

  if (
    completed &&
    Number.isSafeInteger(progress.packsOpened) &&
    progress.packsOpened > 0
  ) {
    stats = addPackScore(
      stats,
      getPackScore(progress.pack),
      progress.packsOpened
    );
  }

  // Preserve the existing personal best functionality
  return updatePersonalBest({
    ...progress,
    scoreStats: stats,
  });
}

// Calculate lifetime average score
export function getAverageScore(stats) {
  if (!stats || stats.count === 0) {
    return null;
  }

  return stats.totalScore / stats.count;
}

// Compare the latest pack against previous packs
export function getPackComparison(progress) {
  const stats = progress.scoreStats;

  if (
    !stats ||
    stats.count < 2 ||
    stats.lastPackNumber !== progress.packsOpened
  ) {
    return null;
  }

  // Exclude the current pack from its benchmark
  const previousAverage =
    (stats.totalScore - stats.lastScore) / (stats.count - 1);

  const difference = stats.lastScore - Math.round(previousAverage);

  return {
    average: previousAverage,
    difference,
  };
}

// Format scores as whole numbers
export function formatScore(score) {
  if (score === null || score === undefined) {
    return "—";
  }

  return score.toLocaleString("en-GB", {
    maximumFractionDigits: 0,
  });
}
