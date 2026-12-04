import { rateChange, RATE_CHANGE_EVENT } from "../Utils/rateBreakdown.js";
import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import { recordMerchantDuplicate } from "../Utils/merchantExchange.js";
import {prepareBalanceProgress,readAndMigrateSavedProgress} from "../Utils/rarityRewardMigration.js";
import { useState, useRef, useEffect } from "react";

import { updatePackStatistics } from "../Utils/packStatistics.js";

import {
  recordRarityPull,
  restoreRarityStats,
} from "../Utils/rarityStatistics.js";

import {
  recordCompletedPack,
  restorePackHistory,
} from "../Utils/packHistory.js";

import {
  MUSIC_PROGRESS_EVENT,
  GAME_AUDIO_EVENT,
  getMusicReward,
} from "../Utils/musicUnlocks.js";

import { getAchievements, getNewAchievements } from "../Utils/achievements.js";
import { getNewThemes } from "../Utils/themeUnlocks.js";
import { sameRewardProgress, sameMerchantThemeProgress } from "../Utils/progressSelection.js";
import { PROGRESS_RESET_EVENT } from "../Utils/progressReset.js";
import { PACK_STATE_EVENT } from "../Utils/feedbackPreferences.js";
import { createVisibleScheduler } from "../Utils/visibleScheduler.js";
import { emptyPackRewards, readPackRewards, savePackRewards, appendPackRewards, dismissPackTheme, packRewardsKey, mergeAchievementRewards } from "../Utils/packRewards.js";

import { GEO_SHOP_ENABLED } from "../Config/geoShop.js";
import { GEO_POLICY } from "../Config/geoPolicy.js";
import { prepareGeoProgress, validGeoProgress, savedPackCapacity } from "../Utils/geoBackup.js";
import { settleGeoPacks, nextGeoPackAt, purchaseWithClock, activateWithClock } from "../Utils/geoPackClock.js";
import { regenerationMs } from "../Utils/geoShopEffects.js";
import { generateGeoPack, reconcileGeoRewards, dismissGeoWelcome } from "../Utils/geoGameplay.js";

// Replace only after economy policy and runtime verification are approved.
const geoPolicy = GEO_POLICY;
const geoEnabled = mode => GEO_SHOP_ENABLED && geoPolicy.enabled && mode === "normal";
const geoEvent = "hkGacha:geoProgress";
const EMPTY_CARDS = Object.freeze([]);
export const MAX_PACKS = 5;
export const REGEN_TIME = 12 * 60 * 1000;

const storageKey = (mode) => "hkGacha.progress.v1." + mode;

// Create fresh game progress
function freshProgress() {
  return {
    availablePacks: MAX_PACKS,
    lastRegenTime: null,
    collectedIds: [],
    pack: [],
    revealed: [],
    newIndexes: [],
    packId: 0,
    packsOpened: 0,
    personalBest: null,
    scoreStats: null,
    packOpenedAt: null,
    packHistory: [],
    rarityStats: null,
  };
}

// Regenerate available packs
export function regeneratePacks(state, now = Date.now()) {
  if (state.availablePacks >= MAX_PACKS) {
    return state;
  }

  const elapsed = Math.max(0, now - state.lastRegenTime);

  const gained = Math.floor(elapsed / REGEN_TIME);

  if (!gained) return state;

  const availablePacks = Math.min(MAX_PACKS, state.availablePacks + gained);

  return {
    ...state,
    availablePacks,

    lastRegenTime:
      availablePacks === MAX_PACKS
        ? null
        : state.lastRegenTime + gained * REGEN_TIME,
  };
}

// Read saved progress
export function readProgress(mode = "normal") {
  let hasGeoSave = false;
  const initial = () => {
    const base = prepareBalanceProgress(freshProgress(), mode);
    return geoEnabled(mode) ? prepareGeoProgress(base, mode) : base;
  };
  try {
    const raw = localStorage.getItem(storageKey(mode));

    if (!raw) return initial();

    const saved = JSON.parse(raw);
    hasGeoSave = !!saved && Object.hasOwn(saved, "geo");
    if (hasGeoSave && (!geoEnabled(mode) || !validGeoProgress(saved, mode, true)))
      throw new Error("Geo save requires a compatible runtime. Existing data is unchanged.");
    const capacity = hasGeoSave ? savedPackCapacity(saved, mode) : MAX_PACKS;

    if (
      !saved ||
      typeof saved !== "object" ||
      !Number.isInteger(saved.availablePacks) ||
      saved.availablePacks < 0 ||
      saved.availablePacks > capacity ||
      (saved.availablePacks < capacity &&
        !Number.isFinite(saved.lastRegenTime)) ||
      !Array.isArray(saved.collectedIds) ||
      !Array.isArray(saved.pack) ||
      !Array.isArray(saved.revealed) ||
      !Array.isArray(saved.newIndexes)
    ) {
      if (hasGeoSave) throw new Error("Invalid Geo progress; restore a backup.");
      return initial();
    }

    const migrated=geoEnabled(mode) ? prepareBalanceProgress(saved,mode) : readAndMigrateSavedProgress(localStorage,storageKey(mode),mode,raw,saved);
    const state = restoreRarityStats(
      restorePackHistory(
        updatePackStatistics({
          ...freshProgress(),
          ...migrated,
        })
      )
    );

    if (geoEnabled(mode)) return settleGeoPacks(prepareGeoProgress(state, mode), mode, Date.now());
    return mode === "endless" ? state : regeneratePacks(state);
  } catch (error) {
    if (hasGeoSave) throw error;
    return initial();
  }
}

export default function usePacks(
  mode = "normal",
  cards = EMPTY_CARDS,
  regionalData = null
) {
  const endless = mode === "endless";
  const economy = geoEnabled(mode);

  const [progress, setProgress] = useState(() => readProgress(mode));

  const current = useRef(progress);
  const savedRaw = useRef(null);
  const rawReady = useRef(false);
  if (economy && !rawReady.current) {
    savedRaw.current = localStorage.getItem(storageKey(mode));
    rawReady.current = true;
  }
  const [packRewards,setPackRewards]=useState(()=>readPackRewards(progress,mode));
  const rewardRef=useRef(packRewards);
  function updateRewards(record) {
    rewardRef.current=record;
    setPackRewards(record);
    savePackRewards(mode,record);
  }
  function dismissThemeReward(id) {
    const next=dismissPackTheme(rewardRef.current,current.current,id);
    if(next!==rewardRef.current)updateRewards(next);
  }

  const [storageError, setStorageError] = useState(false);

  // Save progress
  function commit(next, reason = "regen") {
    if (next === current.current) return true;

    const collectionChanged =
      next.collectedIds !== current.current.collectedIds;

    const packStateChanged = next.availablePacks !== current.current.availablePacks || next.lastRegenTime !== current.current.lastRegenTime;
    if (!economy) current.current = next;

    let saved = false;

    try {
      if (economy && (!validGeoProgress(next, mode, true) || localStorage.getItem(storageKey(mode)) !== savedRaw.current)) {
        setStorageError(true);
        return false;
      }
      const raw = JSON.stringify(next);
      localStorage.setItem(storageKey(mode), raw);
      if (economy) {
        savedRaw.current = raw;
        current.current = next;
      }

      setStorageError(false);

      saved = true;
      if (economy) window.dispatchEvent(new CustomEvent(geoEvent, { detail: { source: current } }));
      if (mode === "normal" && (packStateChanged || reason === "spend" || reason === "shop")) window.dispatchEvent(new CustomEvent(PACK_STATE_EVENT, { detail: { reason } }));

      // Notify music and theme libraries when
      // Normal Mode collection progress changes
      if (mode === "normal" && collectionChanged) {
        window.dispatchEvent(new Event(MUSIC_PROGRESS_EVENT));
      }
    } catch {
      setStorageError(true);
      if (economy) return false;
    }

    setProgress(next);

    return saved;
  }

  // Refresh when another tab replaces or deletes progress
  useEffect(() => {
    function syncProgress(event) {
      if(event.key===packRewardsKey(mode)) {
        const receipt=readPackRewards(current.current,mode);
        rewardRef.current=receipt;
        setPackRewards(receipt);
        return;
      }
      if (event.key !== storageKey(mode) && event.key !== null) {
        return;
      }

      const next = readProgress(mode);

      // Invalidate delayed reveals from a deleted pack
      if (event.newValue === null) {
        next.packId = current.current.packId + 1;
      }

      current.current = next;
      if (economy) savedRaw.current = localStorage.getItem(storageKey(mode));
      const receipt=readPackRewards(next,mode);
      rewardRef.current=receipt;
      setPackRewards(receipt);

      setProgress(next);

    }

    function syncGeo(event) {
      if (economy && event.detail?.source !== current)
        syncProgress({ key: storageKey(mode), newValue: localStorage.getItem(storageKey(mode)) });
    }
    function syncReplacement(event) {
      if (!economy || event.detail?.mode === "endless" || (event.type === PACK_STATE_EVENT && event.detail?.reason !== "replace")) return;
      syncProgress({ key: storageKey(mode), newValue: localStorage.getItem(storageKey(mode)) });
    }
    window.addEventListener("storage", syncProgress);
    if (economy) {
      window.addEventListener(PACK_STATE_EVENT, syncReplacement);
      window.addEventListener(PROGRESS_RESET_EVENT, syncReplacement);
    }
    if (economy) window.addEventListener(geoEvent, syncGeo);

    return () => {
      window.removeEventListener("storage", syncProgress);
      window.removeEventListener(geoEvent, syncGeo);
      window.removeEventListener(PACK_STATE_EVENT, syncReplacement);
      window.removeEventListener(PROGRESS_RESET_EVENT, syncReplacement);
    };
  }, [mode, economy]);

  // Regenerate only at actual pack boundaries; catch up on visibility.
  useEffect(() => {
    if (endless) return;
    const scheduler = createVisibleScheduler(time => {
      if (economy) {
        const before = current.current;
        const next = settleGeoPacks(before, mode, time);
        // Do not persist fractional progress at every scheduler refresh.
        if (next.availablePacks !== before.availablePacks && !commit(next)) return null;
        return nextGeoPackAt(current.current, mode);
      }
      commit(regeneratePacks(current.current, time));
      const state = current.current;
      return state.availablePacks < MAX_PACKS
        ? state.lastRegenTime + REGEN_TIME
        : null;
    });
    scheduler.refresh();
    return scheduler.dispose;
  }, [endless, economy, mode, progress.availablePacks, progress.lastRegenTime, progress.regenWorkMs, progress.geo?.levels, progress.geo?.active.regeneration]);

  // Reconcile previously unlocked achievements only with validated catalogue
  // data supplied by the Packs or Shop page. Retained old packs are paid once.
  function reconcile(state, achievementReceipts=null) {
    if (!economy || cards.length !== 1082 || !regionalData) return state;
    return reconcileGeoRewards(state, mode, getAchievements(state, mode, cards, regionalData), geoPolicy,cards,achievementReceipts);
  }
  useEffect(() => {
    if (economy) commit(reconcile(current.current), "reward");
  }, [economy, cards, regionalData, progress.geo?.welcome]);

  function publishRateChange(before,after) {
    const change=rateChange(before,after,cards,mode);
    if(change)window.dispatchEvent(new CustomEvent(RATE_CHANGE_EVENT,{detail:change}));
  }

  function shopAction(action, request) {
    if (!economy) return { ok: false, reason: "economy-disabled" };
    if (!current.current.geo?.welcome?.dismissed || cards.length !== 1082 || !regionalData)
      return { ok: false, reason: "migration-pending" };
    const before=current.current;
    const result = action(before, mode, request, Date.now(), geoPolicy, {cards,regionalData});
    if (!result.ok) return result;
    const achievementReceipts=[];
    const next = reconcile(result.progress,achievementReceipts);
    if(!commit(next,"shop"))return {ok:false,reason:"save-failed"};
    publishRateChange(before,next);
    const achievements=mergeAchievementRewards(getNewAchievements(before,next,mode,cards,regionalData),achievementReceipts);
    if(achievements.length)window.dispatchEvent(new CustomEvent(GAME_AUDIO_EVENT,{detail:{kind:"shop",achievements}}));
    const newThemes=getNewThemes(cards,before,next,mode,regionalData);
    return {...result,progress:next,achievements,newThemes};
  }

  // Open a new pack
  function openPack(pack, rarityConfig) {
    if (economy) {
      const state = reconcile(current.current);
      if (!state.geo.welcome?.dismissed || !regionalData || cards.length !== 1082) return false;
      const next = generateGeoPack(state, mode, cards, rarityConfig, Date.now(), geoPolicy, Math.random, regionalData);
      if (!next || !commit(next, "spend")) return false;
      publishRateChange(state,next);
      const receipt = emptyPackRewards(next);
      updateRewards(receipt);
      window.dispatchEvent(new CustomEvent(GAME_AUDIO_EVENT, { detail: { kind: "pack" } }));
      return true;
    }
    if (
      !Array.isArray(pack) ||
      !pack.length ||
      pack.some((card) => !card?.id)
    ) {
      return false;
    }

    const time = Date.now();

    const state = endless
      ? current.current
      : regeneratePacks(current.current, time);

    if (
      !endless &&
      (state.availablePacks === 0 || state.revealed.length < state.pack.length)
    ) {
      return false;
    }

    const next = {
      ...state,

      pack,
      revealed: [],
      newIndexes: [],

      packId: state.packId + 1,
      packsOpened: state.packsOpened + 1,
      packOpenedAt: time,

      availablePacks: endless ? MAX_PACKS : state.availablePacks - 1,

      lastRegenTime: endless
        ? null
        : state.availablePacks === MAX_PACKS
        ? time
        : state.lastRegenTime,
    };

    const saved=commit(next, "spend");
    // Old pack receipts must never be shown for a different pack.
    const receipt=emptyPackRewards(next);
    rewardRef.current=receipt;
    setPackRewards(receipt);
    if(saved && !endless)savePackRewards(mode,receipt);

    window.dispatchEvent(
      new CustomEvent(GAME_AUDIO_EVENT, {
        detail: {
          kind: "pack",
        },
      })
    );

    return true;
  }

  // Reveal individual card
  function revealCard(index, packId) {
    const state = current.current;

    if (
      state.packId !== packId ||
      state.revealed.includes(index) ||
      !state.pack[index]
    ) {
      return;
    }

    const id = state.pack[index].id;

    const isNew = !state.collectedIds.includes(id);

    const next = {
      ...state,

      revealed: [...state.revealed, index],

      collectedIds: isNew ? [...state.collectedIds, id] : state.collectedIds,

      newIndexes: isNew ? [...state.newIndexes, index] : state.newIndexes,
    };

    // Record the rarity of the revealed card
    const tracked=MERCHANT_LEGACY_ENABLED&&economy&&!isNew?{...next,geo:{...next.geo,duplicateLedger:recordMerchantDuplicate(next.geo.duplicateLedger??{},state.pack[index],true)}}:next;
    const rarityProgress = recordRarityPull(tracked, state.pack[index].rarity);

    // Update personal best and lifetime statistics
    const updatedProgress = updatePackStatistics(rarityProgress);

    // Update completed pack history
    const achievementReceipts=[];
    const completed = reconcile(recordCompletedPack(updatedProgress, Date.now()),achievementReceipts);

    // Save progress
    const saved = commit(completed);
    if (economy && !saved) return;
    if(saved&&economy&&isNew)publishRateChange(state,completed);

    const card = state.pack[index];

    // Calculate newly unlocked achievements,
    // including collection completion achievements
    const achievements = saved
      ? mergeAchievementRewards(getNewAchievements(state, completed, mode, cards, regionalData),achievementReceipts)
      : [];

    // Record actual newly unlocked themes independently of achievement receipt
    // metadata, including lifetime Geo thresholds crossed by the final card.
    const newThemes=saved&&!endless&&cards.length===1082&&regionalData&&
      (!sameRewardProgress(state,completed)||!sameMerchantThemeProgress(state.geo,completed.geo))
      ?getNewThemes(cards,state,completed,mode,regionalData):[];
    if (!endless&&(achievements.length||newThemes.length)) {
      updateRewards(appendPackRewards(rewardRef.current,completed,mode,achievements,newThemes));
    }

    // Calculate newly unlocked music
    const music = saved ? getMusicReward(card, isNew, mode) : null;

    // Play sounds and display reward notifications
    window.dispatchEvent(
      new CustomEvent(GAME_AUDIO_EVENT, {
        detail: {
          kind: "reveal",
          rarity: card.rarity,
          achievements,
          music,
        },
      })
    );
  }

  const maxPacks = economy ? savedPackCapacity(progress, mode) : MAX_PACKS;
  const nextPackAt = economy ? nextGeoPackAt(progress, mode)
    : endless || progress.availablePacks === MAX_PACKS ? null : progress.lastRegenTime + REGEN_TIME;

  return {
    progress,
    availablePacks: progress.availablePacks,
    maxPacks,
    nextPackAt,
    regenerationInterval: economy ? regenerationMs(mode, progress.geo.levels) : REGEN_TIME,
    economy,
    acknowledgeGeoWelcome: () => economy && commit(dismissGeoWelcome(current.current, mode), "welcome"),
    purchaseItem: request => shopAction(purchaseWithClock, request),
    activateItem: request => shopAction(activateWithClock, request),
    openPack,
    revealCard,
    storageError,
    packRewards,
    dismissThemeReward,
  };
}
