import {regionalUpdateSnapshotMatches} from "../Utils/regionalUpdateMigration.js";
import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import {sameMerchantThemeProgress,sameRewardProgress} from "../Utils/progressSelection.js";
import {validateCatalogue,regionalCatalogueMatches} from "../Utils/catalogueConsistency.js";
import {isBalancedConfig} from "../Config/balance.js";
import { useEffect, useMemo, useState } from "react";

import useLoad from "./UseLoad.js";
import { readProgress } from "./usePacks.js";

import { getThemeLibrary } from "../Utils/themeUnlocks.js";
import { MUSIC_PROGRESS_EVENT } from "../Utils/musicUnlocks.js";

export default function useThemeLibrary() {
  // Load obtainable cards
  const {
    data: cards,
    isLoading: cardsLoading,
    error: cardsError,
  } = useLoad("gacha/preview-cards.json");

  // Load regional themes
  const {
    data: regionalData,
    isLoading: themesLoading,
    error: themesError,
  } = useLoad("gacha/themes.json");

  const {data:rarityConfig,isLoading:raritiesLoading,error:raritiesError}=useLoad("gacha/rarities.json");

  // Read Normal Mode progress only
  const [progress, setProgress] = useState(() => readProgress("normal"));

  // Refresh collection progress
  useEffect(() => {
    function refreshProgress() {
      const next = readProgress("normal");

      setProgress((previous) => {
        return sameRewardProgress(previous,next)&&(!MERCHANT_LEGACY_ENABLED||sameMerchantThemeProgress(previous.geo,next.geo))?previous:next;
      });
    }

    function handleStorage(event) {
      if (event.key === "hkGacha.progress.v1.normal" || event.key === null) {
        refreshProgress();
      }
    }

    window.addEventListener(MUSIC_PROGRESS_EVENT, refreshProgress);
    if(MERCHANT_LEGACY_ENABLED)window.addEventListener("hkGacha:geoProgress",refreshProgress);

    window.addEventListener("storage", handleStorage);

    window.addEventListener("focus", refreshProgress);

    return () => {
      window.removeEventListener(MUSIC_PROGRESS_EVENT, refreshProgress);
      window.removeEventListener("hkGacha:geoProgress",refreshProgress);

      window.removeEventListener("storage", handleStorage);

      window.removeEventListener("focus", refreshProgress);
    };
  }, []);

  // Validate the obtainable card catalogue
  const cardsReady=useMemo(()=>!cardsLoading&&!cardsError&&!raritiesLoading&&!raritiesError&&isBalancedConfig(rarityConfig)&&validateCatalogue(cards,rarityConfig),[cards,cardsLoading,cardsError,rarityConfig,raritiesLoading,raritiesError]);

  // Validate regional theme definitions
  const regionsReady = useMemo(
    () =>
      !themesLoading &&
      !themesError &&
      regionalData?.schemaVersion === 1 &&
      regionalData?.pool === "preview" &&
      Array.isArray(regionalData.themes) &&
      regionalData.themes.length > 0 &&
      regionalData.themes.every(
        (theme) =>
          typeof theme?.id === "string" &&
          typeof theme.name === "string" &&
          theme.category === "regional" &&
          ["hollow", "silksong"].includes(theme.game) &&
          theme.requirement?.type === "region" &&
          Array.isArray(theme.requirement.requiredCardIds) &&
          theme.requirement.requiredCardIds.every(
            (id) => typeof id === "string"
          )
      ),
    [regionalData, themesLoading, themesError]
  );

  // Detect inconsistent catalogue requirements
  const catalogMismatch = useMemo(() => {
    if (!cardsReady || !regionsReady) {
      return false;
    }

    return !regionalCatalogueMatches(cards,rarityConfig,regionalData)||!regionalUpdateSnapshotMatches(regionalData);
  }, [cards, rarityConfig, regionalData, cardsReady, regionsReady]);

  // Generate theme library using Normal progress
  const library = useMemo(
    () =>
      getThemeLibrary(
        cardsReady && !catalogMismatch ? cards : [],
        progress,
        regionsReady ? regionalData : null
      ),
    [cards, regionalData, progress, cardsReady, regionsReady,catalogMismatch]
  );

  // Unlocked themes
  const unlockedThemes = useMemo(
    () => library.filter((theme) => theme.unlocked),
    [library]
  );

  // Locked themes
  const lockedThemes = useMemo(
    () => library.filter((theme) => !theme.unlocked),
    [library]
  );

  // API readiness information
  const readiness = useMemo(
    () => ({
      cardsReady,
      regionsReady,
      catalogMismatch,
    }),
    [cardsReady, regionsReady, catalogMismatch]
  );

  // Loading state
  const isLoading = cardsLoading || themesLoading || raritiesLoading;

  // Error state
  const error =
    cardsError ||
    themesError || raritiesError ||
    (!cardsLoading && !raritiesLoading && !cardsReady ? "Invalid or mismatched balanced card catalogue." : null) ||
    (!themesLoading && !regionsReady ? "Invalid regional theme data." : null) ||
    (catalogMismatch ? "Theme requirements and catalogue do not match." : null);

  return useMemo(()=>({
    library,
    unlockedThemes,
    lockedThemes,
    pendingRegionalUpdateThemes:progress.regionalUpdateV2?.pendingThemeIds||[],
    total: library.length,
    unlockedCount: unlockedThemes.length,
    readiness,
    isLoading,
    error,
  }),[library,unlockedThemes,lockedThemes,readiness,isLoading,error,progress.regionalUpdateV2]);
}
