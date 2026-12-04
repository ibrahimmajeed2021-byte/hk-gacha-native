import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";

export const RARITY_POINTS = {
  common: 10,
  uncommon: 20,
  rare: 40,
  epic: 80,
  legendary: 200,
  mythic: 500,
};

export const RARITY_EMOJI = {
  common: "⬜",
  uncommon: "🟩",
  rare: "🟦",
  epic: "🟪",
  legendary: "🟨",
  mythic: "🟥",
};

// Calculate individual card score
export function getCardScore(card) {
  return Object.hasOwn(RARITY_POINTS, card?.rarity)
    ? RARITY_POINTS[card.rarity]
    : 0;
}

// Calculate entire pack score
export function getPackScore(pack) {
  return pack.reduce((total, card) => total + getCardScore(card), 0);
}

// Create rows of rarity emojis
export function getRarityRows(pack) {
  const emojis = pack.map((card) => RARITY_EMOJI[card.rarity] || "⬛");

  const rows = [];

  for (let i = 0; i < emojis.length; i += 4) {
    rows.push(emojis.slice(i, i + 4).join(" "));
  }

  return rows;
}

export const validPackSize = (length, allowExpanded = MERCHANT_LEGACY_ENABLED) => length === 8 || (allowExpanded && length === 10);

// Validate a personal best record
export function isValidPersonalBest(record, packsOpened, allowExpanded = MERCHANT_LEGACY_ENABLED) {
  return (
    !!record &&
    Number.isSafeInteger(record.packNumber) &&
    record.packNumber > 0 &&
    record.packNumber <= packsOpened &&
    Array.isArray(record.rarities) &&
    validPackSize(record.rarities.length, allowExpanded) &&
    record.rarities.every((rarity) => Object.hasOwn(RARITY_POINTS, rarity))
  );
}

// Calculate the personal best score
export function getPersonalBestScore(record) {
  if (!record) return 0;

  return record.rarities.reduce(
    (total, rarity) => total + RARITY_POINTS[rarity],
    0
  );
}

// Update the personal best after completing a pack
export function updatePersonalBest(progress) {
  const previous = isValidPersonalBest(
    progress.personalBest,
    progress.packsOpened
  )
    ? progress.personalBest
    : null;

  const completed =
    validPackSize(progress.pack.length, MERCHANT_LEGACY_ENABLED && !!progress.geo) &&
    progress.pack.every((_, index) => progress.revealed.includes(index));

  let personalBest = previous;

  if (completed) {
    const candidate = {
      packNumber: progress.packsOpened,
      rarities: progress.pack.map((card) => card.rarity),
    };

    if (
      isValidPersonalBest(candidate, progress.packsOpened) &&
      (!previous ||
        getPersonalBestScore(candidate) > getPersonalBestScore(previous))
    ) {
      personalBest = candidate;
    }
  }

  if (personalBest === progress.personalBest) {
    return progress;
  }

  return {
    ...progress,
    personalBest,
  };
}
