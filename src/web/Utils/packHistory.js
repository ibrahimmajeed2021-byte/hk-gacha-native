import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import { RARITY_POINTS, validPackSize } from "./packScore.js";

import { getPackComparison } from "./packStatistics.js";

export const MAX_HISTORY = 500;

// Validate saved dates
export function isValidHistoryDate(value) {
  return (
    value === null ||
    (Number.isSafeInteger(value) && value >= 0 && value <= 8640000000000000)
  );
}

// Validate an individual historical pack
function isValidRecord(record, packsOpened, allowExpanded = MERCHANT_LEGACY_ENABLED) {
  return (
    !!record &&
    Number.isSafeInteger(record.packNumber) &&
    record.packNumber > 0 &&
    record.packNumber <= packsOpened &&
    isValidHistoryDate(record.openedAt) &&
    isValidHistoryDate(record.completedAt) &&
    typeof record.isPersonalBest === "boolean" &&
    (record.previousAverage === null ||
      (Number.isFinite(record.previousAverage) &&
        record.previousAverage >= 80 &&
        record.previousAverage <= (allowExpanded ? 5000 : 4000))) &&
    Array.isArray(record.cards) &&
    validPackSize(record.cards.length, allowExpanded) &&
    record.cards.every(
      (card) =>
        card &&
        typeof card.id === "string" &&
        card.id.trim() !== "" &&
        typeof card.name === "string" &&
        Object.hasOwn(RARITY_POINTS, card.rarity) &&
        typeof card.isNew === "boolean"
    )
  );
}

// Validate saved pack history
export function isValidPackHistory(history, packsOpened, allowExpanded = MERCHANT_LEGACY_ENABLED) {
  return (
    Array.isArray(history) &&
    history.length <= MAX_HISTORY &&
    history.every(
      (record, index) =>
        isValidRecord(record, packsOpened, allowExpanded) &&
        (index === 0 || history[index - 1].packNumber > record.packNumber)
    )
  );
}

// Record a completed pack
export function recordCompletedPack(progress, completedAt = null) {
  const completed =
    validPackSize(progress.pack.length, MERCHANT_LEGACY_ENABLED && !!progress.geo) &&
    progress.pack.every((_, index) => progress.revealed.includes(index));

  if (!completed) return progress;

  const history = progress.packHistory || [];

  // Prevent recording the same pack twice
  if (history.length > 0 && history[0].packNumber >= progress.packsOpened) {
    return progress;
  }

  const comparison = getPackComparison(progress);

  const record = {
    packNumber: progress.packsOpened,

    openedAt: progress.packOpenedAt ?? null,

    completedAt,

    previousAverage: comparison?.average ?? null,

    isPersonalBest: progress.personalBest?.packNumber === progress.packsOpened,

    cards: progress.pack.map((card, index) => ({
      id: card.id,
      name: card.name,
      rarity: card.rarity,
      isNew: progress.newIndexes.includes(index),
    })),
  };

  if (!isValidRecord(record, progress.packsOpened)) {
    return progress;
  }

  return {
    ...progress,

    packHistory: [record, ...history].slice(0, MAX_HISTORY),
  };
}

// Restore history from an existing save
export function restorePackHistory(progress) {
  const history = isValidPackHistory(progress.packHistory, progress.packsOpened)
    ? progress.packHistory
    : [];

  const state = {
    ...progress,

    packOpenedAt: isValidHistoryDate(progress.packOpenedAt)
      ? progress.packOpenedAt
      : null,

    packHistory: history,
  };

  // Recover the current pack without inventing a date
  return recordCompletedPack(state);
}
