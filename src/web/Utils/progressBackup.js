import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import {validRegionalUpdateProgress} from "./regionalUpdateMigration.js";
import {validSavedRegionalRewards} from "./regionalRewardMigration.js";
import {validSavedDefinitiveRewards} from "./definitiveRewardMigration.js";
import {prepareBalanceProgress,validSavedLegacyRewards} from "./rarityRewardMigration.js";
import { clearPackRewards } from "./packRewards.js";
import { readProgress, MAX_PACKS } from "../Hooks/usePacks.js";
import { GEO_SHOP_ENABLED } from "../Config/geoShop.js";
import { GEO_BACKUP_VERSION, LEGACY_BACKUP_VERSIONS, prepareGeoProgress, validGeoProgress, validGeoBackup, savedPackCapacity } from "./geoBackup.js";

import { isValidPersonalBest, validPackSize } from "./packScore.js";

import { isValidScoreStats, updatePackStatistics } from "./packStatistics.js";

import {
  isValidPackHistory,
  isValidHistoryDate,
  restorePackHistory,
} from "./packHistory.js";

import { MUSIC_PROGRESS_EVENT } from "./musicUnlocks.js";
import { PACK_STATE_EVENT } from "./feedbackPreferences.js";

import { isValidRarityStats, restoreRarityStats } from "./rarityStatistics.js";

const BACKUP_VERSION = 4; // unchanged for pre-economy and Endless exports

// Get storage key for the selected mode
function getStorageKey(mode) {
  if (mode !== "normal" && mode !== "endless") {
    throw new Error("Invalid game mode.");
  }

  return `hkGacha.progress.v1.${mode}`;
}

// Validate saved progress
function validateProgress(progress, mode) {
  if (!progress || typeof progress !== "object") {
    return false;
  }

  if(!validSavedLegacyRewards(progress,mode)||!validSavedDefinitiveRewards(progress,mode)||!validSavedRegionalRewards(progress,mode)||!validRegionalUpdateProgress(progress,mode))return false;

  if (!validGeoProgress(progress, mode)) return false;
  // Do not load an economy save into the old fixed-capacity runtime.
  if (!GEO_SHOP_ENABLED && Object.hasOwn(progress, "geo")) return false;
  const capacity = GEO_SHOP_ENABLED ? savedPackCapacity(progress, mode) : MAX_PACKS;

  // Validate available packs
  if (
    !Number.isInteger(progress.availablePacks) ||
    progress.availablePacks < 0 ||
    progress.availablePacks > capacity
  ) {
    return false;
  }

  // Validate regeneration timestamp
  if (
    progress.availablePacks < capacity &&
    (!Number.isFinite(progress.lastRegenTime) || progress.lastRegenTime < 0)
  ) {
    return false;
  }

  if (
    progress.availablePacks === capacity &&
    progress.lastRegenTime !== null
  ) {
    return false;
  }

  // Validate Endless mode pack rules
  if (
    mode === "endless" &&
    (progress.availablePacks !== MAX_PACKS || progress.lastRegenTime !== null)
  ) {
    return false;
  }

  // Validate collection and pack arrays
  if (
    !Array.isArray(progress.collectedIds) ||
    !Array.isArray(progress.pack) ||
    !Array.isArray(progress.revealed) ||
    !Array.isArray(progress.newIndexes)
  ) {
    return false;
  }

  // Validate collected card IDs
  if (
    progress.collectedIds.some((id) => typeof id !== "string" || !id.trim())
  ) {
    return false;
  }

  const collectedSet = new Set(progress.collectedIds);

  // Prevent duplicate collection entries
  if (collectedSet.size !== progress.collectedIds.length) {
    return false;
  }

  const allowExpanded = MERCHANT_LEGACY_ENABLED && mode === "normal" && !!progress.geo;
  if(progress.pack.length!==0&&!validPackSize(progress.pack.length,allowExpanded))return false;

  // Validate pack cards
  const validRarities = [
    "common",
    "uncommon",
    "rare",
    "epic",
    "legendary",
    "mythic",
  ];

  if (
    progress.pack.some(
      (card) =>
        !card ||
        typeof card.id !== "string" ||
        !card.id.trim() ||
        typeof card.name !== "string" ||
        typeof card.category !== "string" ||
        !validRarities.includes(card.rarity) ||
        !["hollow", "silksong"].includes(card.game)
    )
  ) {
    return false;
  }

  // Validate revealed card indexes
  const validIndex = (index) =>
    Number.isInteger(index) && index >= 0 && index < progress.pack.length;

  if (
    !progress.revealed.every(validIndex) ||
    !progress.newIndexes.every(validIndex)
  ) {
    return false;
  }

  const revealedSet = new Set(progress.revealed);

  // Prevent duplicate revealed indexes
  if (
    revealedSet.size !== progress.revealed.length ||
    new Set(progress.newIndexes).size !== progress.newIndexes.length
  ) {
    return false;
  }

  // New cards must have been revealed
  if (!progress.newIndexes.every((index) => revealedSet.has(index))) {
    return false;
  }

  // Revealed cards must exist in the collection
  if (
    !progress.revealed.every((index) =>
      collectedSet.has(progress.pack[index].id)
    )
  ) {
    return false;
  }

  // Validate pack counters
  if (
    !Number.isSafeInteger(progress.packsOpened) ||
    progress.packsOpened < 0 ||
    !Number.isSafeInteger(progress.packId) ||
    progress.packId < 0
  ) {
    return false;
  }

  // Validate personal best records
  // Older backups without personal bests remain compatible
  if (
    progress.personalBest != null &&
    !isValidPersonalBest(progress.personalBest, progress.packsOpened, allowExpanded)
  ) {
    return false;
  }

  // Validate lifetime score statistics
  if (
    progress.scoreStats != null &&
    !isValidScoreStats(progress.scoreStats, progress.packsOpened, allowExpanded)
  ) {
    return false;
  }

  // Validate saved pack history
  // Older backups without history remain compatible
  if (
    progress.packHistory !== undefined &&
    !isValidPackHistory(progress.packHistory, progress.packsOpened, allowExpanded)
  ) {
    return false;
  }

  // Validate current pack opening date
  if (
    progress.packOpenedAt !== undefined &&
    !isValidHistoryDate(progress.packOpenedAt)
  ) {
    return false;
  }
  // Validate lifetime rarity statistics
  if (
    progress.rarityStats != null &&
    !isValidRarityStats(progress.rarityStats)
  ) {
    return false;
  }

  return true;
}

// Export progress for one game mode
export function exportProgress(mode) {
  const storageKey = getStorageKey(mode);

  const raw = localStorage.getItem(storageKey);

  const progress = raw === null ? readProgress(mode) : JSON.parse(raw);

  // Validate existing progress before exporting
  if (!validateProgress(progress, mode)) {
    throw new Error("Saved progress is invalid.");
  }

  // Restore statistics and history if required
  const restored = restoreRarityStats(
    restorePackHistory(updatePackStatistics(prepareBalanceProgress(progress,mode)))
  );
  const exportData = GEO_SHOP_ENABLED ? prepareGeoProgress(restored, mode) : restored;
  // Create backup object
  const backup = {
    game: "hk-gacha",
    version: GEO_SHOP_ENABLED && mode === "normal" ? GEO_BACKUP_VERSION : BACKUP_VERSION,
    mode: mode,
    exportedAt: new Date().toISOString(),

    progress: exportData,
  };

  // Convert backup to JSON
  const json = JSON.stringify(backup, null, 2);

  // Create downloadable file
  const blob = new Blob([json], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download =
    `hk-gacha-${mode}-backup-` +
    `${new Date().toISOString().slice(0, 10)}.json`;

  document.body.appendChild(link);

  link.click();
  link.remove();

  // Clean up temporary URL
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Import progress for one game mode
export async function importProgress(file, expectedMode) {
  const storageKey = getStorageKey(expectedMode);

  // Validate selected file
  if (!file) {
    throw new Error("No backup file selected.");
  }

  // Prevent excessively large backup files
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Backup file is too large.");
  }

  let backup;

  // Read and parse JSON backup
  try {
    const text = await file.text();

    backup = JSON.parse(text);
  } catch {
    throw new Error("This is not a valid JSON backup.");
  }

  // Validate backup format
  if (
    !backup ||
    backup.game !== "hk-gacha" ||
    ![...LEGACY_BACKUP_VERSIONS,GEO_BACKUP_VERSION,...(MERCHANT_LEGACY_ENABLED?[5]:[])].includes(backup.version)
  ) {
    throw new Error("Unsupported or invalid backup file.");
  }

  // Prevent importing into the wrong game mode
  if (backup.mode !== expectedMode) {
    throw new Error(
      `This backup cannot be imported into ${expectedMode} mode.`
    );
  }

  if (backup.version === GEO_BACKUP_VERSION && !GEO_SHOP_ENABLED) {
    throw new Error("This Geo backup requires a game version with the Geo Shop enabled.");
  }
  if (!validGeoBackup(backup, expectedMode)) {
    throw new Error("The backup contains invalid Geo data.");
  }

  // Validate actual saved progress
  if (!validateProgress(backup.progress, expectedMode) || (backup.version>=3 && expectedMode==="normal" && !backup.progress.rarityRewardMigration) || (backup.version>=BACKUP_VERSION && expectedMode==="normal" && (!backup.progress.definitiveRewardMigration||!backup.progress.regionalRewardMigration))) {
    throw new Error("The backup contains invalid progress data.");
  }

  const modeName = expectedMode === "normal" ? "Normal" : "Endless";

  // Restore personal best, statistics and history
  const restored = restoreRarityStats(
    restorePackHistory(updatePackStatistics(prepareBalanceProgress(backup.progress,expectedMode)))
  );

  const restoredProgress = GEO_SHOP_ENABLED ? prepareGeoProgress(restored, expectedMode) : restored;
  const economySummary = restoredProgress.geo
    ? `Geo balance: ${restoredProgress.geo.balance}\n` +
      `Consumables owned: ${Object.values(restoredProgress.geo.inventory).reduce((a,b)=>a+b,0)}\n` +
      "This replaces your current Geo, upgrades, items and active boosters with the backup's state. " +
      "Timed boosters keep their original expiration times.\n\n"
    : "";

  // Ask before replacing existing progress
  const confirmed = window.confirm(
    `Import this ${modeName} backup?\n\n` +
      `Cards collected: ${restoredProgress.collectedIds.length}\n` +
      `Packs opened: ${restoredProgress.packsOpened}\n` +
      `Recorded pack history: ${restoredProgress.packHistory.length}\n\n` +
      economySummary +
      `This will replace your current ${modeName} progress, ` +
      `including statistics and pack history. ` +
      `Your other collection will not be affected.`
  );

  // Cancel import if the player declines
  if (!confirmed) {
    return false;
  }

  // Save restored progress
  localStorage.setItem(storageKey, JSON.stringify(restoredProgress));
  clearPackRewards(expectedMode);

  // Refresh the music library after a Normal Mode import
  if (expectedMode === "normal") {
    window.dispatchEvent(new Event(MUSIC_PROGRESS_EVENT));
    window.dispatchEvent(new CustomEvent(PACK_STATE_EVENT, { detail: { reason: "replace" } }));
  }

  return true;
}
