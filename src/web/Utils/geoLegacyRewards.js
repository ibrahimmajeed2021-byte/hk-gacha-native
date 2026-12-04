import { validGeoState, UNPRICED_GEO_POLICY } from "./geoEconomy.js";
import { isValidPackHistory } from "./packHistory.js";
import { getPackScore } from "./packScore.js";

// Only reward historical records that existed before the wallet was created.
// The base conversion applies: no later-purchased magnet or booster effects.
// A complete historical snapshot is credited once, including zero-record saves.
// Caller persists the wallet and migration marker in the same progress write.
export function creditLegacyPackHistory(progress, mode, policy = UNPRICED_GEO_POLICY) {
  if (mode !== "normal" || policy.enabled !== true || policy.renewableIncome !== true
    || !validGeoState(mode, progress?.geo)) return progress;
  const geo = progress.geo;
  const marker = geo.legacyHistoryReward;
  if (marker.credited !== null) return progress;
  if (!Number.isSafeInteger(policy.scorePerGeo) || policy.scorePerGeo <= 0
    || !Number.isSafeInteger(policy.maxPackGeo) || policy.maxPackGeo < 0
    || !isValidPackHistory(progress.packHistory, progress.packsOpened)) return progress;
  const records = progress.packHistory.filter(record => record.packNumber <= marker.through);
  let credited = 0;
  for (const record of records) {
    credited += Math.min(policy.maxPackGeo, Math.floor(getPackScore(record.cards) / policy.scorePerGeo));
  }
  if (!Number.isSafeInteger(credited) || !Number.isSafeInteger(geo.balance + credited)
    || !Number.isSafeInteger(geo.earned + credited)) return progress;
  return { ...progress, geo: { ...geo, balance: geo.balance + credited, earned: geo.earned + credited,
    legacyHistoryReward: { through: marker.through, count: records.length, credited } } };
}
