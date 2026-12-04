import { memo, useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { BookOpen, ChevronRight, History, House, Infinity as InfinityIcon, Layers, LibraryBig, Trophy } from "lucide-react-native";
import Screen from "../components/Screen";
import { Button, Disclosure, H2, Link, PageHeader, Panel, Txt } from "../components/ui";
import CollectionRing from "../components/CollectionRing";
import DropRates from "../components/DropRates";
import GeoWalletSummary from "../components/GeoWalletSummary";
import NextUnlocks from "../components/NextUnlocks";
import PackCountdown from "../components/PackCountdown";
import { PackScoreGuide, PersonalBest, RarityStatistics } from "../components/PackScoreInfo";
import { useThemes } from "../theme/ThemeProvider";
import usePacks, { readProgress } from "../web/Hooks/usePacks.js";
import useLoad from "../web/Hooks/UseLoad.js";
import { GEO_SHOP_ENABLED } from "../web/Config/geoShop.js";
import { isBalancedConfig } from "../web/Config/balance.js";
import { rateBreakdown } from "../web/Utils/rateBreakdown.js";
import { regionalCatalogueMatches, validateCatalogue } from "../web/Utils/catalogueConsistency.js";
import { getAchievements } from "../web/Utils/achievements.js";
import { MUSIC_PROGRESS_EVENT } from "../web/Utils/musicUnlocks.js";
import { PROGRESS_RESET_EVENT } from "../web/Utils/progressReset.js";

const MemoPersonalBest = memo(PersonalBest);
const MemoRarityStatistics = memo(RarityStatistics);

// Only this panel re-renders as the countdown ticks.
const AvailablePacksPanel = memo(function AvailablePacksPanel({ endless, cards, regionalData }) {
  const { t } = useThemes();
  const { progress, availablePacks, maxPacks, nextPackAt, regenerationInterval } = usePacks("normal", cards, regionalData);
  const Icon = endless ? InfinityIcon : Layers;
  return <Panel>
    <H2>{endless ? "Endless Packs" : "Available Packs"}</H2>
    <View style={{ alignItems: "center", gap: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Icon size={40} color={t.accent} />
        <Txt style={{ fontSize: 34, fontWeight: "800", lineHeight: 40 }}>{endless ? "Unlimited" : `${availablePacks} / ${maxPacks}`}</Txt>
      </View>
      {!endless && <View style={{ flexDirection: "row", gap: 4, alignSelf: "stretch" }}>
        {Array.from({ length: maxPacks }, (_, i) => <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < availablePacks ? t.accent : t.border }} />)}
      </View>}
      {endless ? <Txt secondary>Open as many packs as you want</Txt>
        : availablePacks === maxPacks ? <Txt secondary>All packs available</Txt>
        : <PackCountdown nextPackAt={nextPackAt} interval={regenerationInterval} clock={progress} />}
    </View>
    <Link to={endless ? "/endless" : "/packs"}>{endless ? "Play Endless" : "Open Packs"}</Link>
  </Panel>;
});

export default function Home() {
  const { t } = useThemes();
  const params = useLocalSearchParams();
  const { data: regionalData, isLoading: themesLoading, error: themesError } = useLoad("gacha/themes.json");
  const { data: cards, isLoading: cardsLoading, error: cardsError } = useLoad("gacha/preview-cards.json");
  const { data: rarityConfig, isLoading: raritiesLoading, error: raritiesError } = useLoad("gacha/rarities.json");
  const [mode, setMode] = useState(params.mode === "endless" ? "endless" : "normal");
  const [normalProgress, setNormalProgress] = useState(() => readProgress("normal"));
  const [endlessProgress, setEndlessProgress] = useState(() => readProgress("endless"));

  useEffect(() => {
    const sync = (e) => {
      if (e.key === null || e.key === "hkGacha.progress.v1.normal") setNormalProgress(readProgress("normal"));
      if (e.key === null || e.key === "hkGacha.progress.v1.endless") setEndlessProgress(readProgress("endless"));
    };
    const refreshNormal = () => setNormalProgress(readProgress("normal"));
    const refreshReset = (e) => e.detail?.mode === "endless" ? setEndlessProgress(readProgress("endless")) : refreshNormal();
    window.addEventListener("storage", sync);
    window.addEventListener(MUSIC_PROGRESS_EVENT, refreshNormal);
    window.addEventListener("hkGacha:geoProgress", refreshNormal);
    window.addEventListener(PROGRESS_RESET_EVENT, refreshReset);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(MUSIC_PROGRESS_EVENT, refreshNormal);
      window.removeEventListener("hkGacha:geoProgress", refreshNormal);
      window.removeEventListener(PROGRESS_RESET_EVENT, refreshReset);
    };
  }, []);

  const isEndless = mode === "endless";
  const progress = isEndless ? endlessProgress : normalProgress;
  const validCards = !cardsLoading && !cardsError && !raritiesLoading && !raritiesError && isBalancedConfig(rarityConfig) && validateCatalogue(cards, rarityConfig);
  const validRegions = validCards && !themesLoading && !themesError && regionalCatalogueMatches(cards, rarityConfig, regionalData);
  const achievements = useMemo(
    () => getAchievements(normalProgress, "normal", validCards && validRegions ? cards : [], validRegions ? regionalData : null),
    [normalProgress, validCards, validRegions, cards, regionalData]
  );
  const rarities = rarityConfig?.rarities || [];
  const loading = cardsLoading || raritiesLoading;
  const ready = !loading && !cardsError && !raritiesError && validCards && Array.isArray(cards) && cards.length > 0 && rarities.length > 0;
  const breakdown = useMemo(
    () => ready ? rateBreakdown(cards, rarities, progress.collectedIds, mode, progress.geo?.levels, progress.geo?.active.fortune?.id, !!progress.geo?.merchantPack) : null,
    [ready, cards, rarities, progress, mode]
  );
  const geoOn = GEO_SHOP_ENABLED && !isEndless && validRegions;

  return <Screen>
    <PageHeader title="Welcome, Traveller" icon={House} description="Discover, collect and complete your collection." />

    <View style={{ flexDirection: "row", gap: 8 }}>
      <Button style={{ flex: 1 }} active={mode === "normal"} onPress={() => setMode("normal")}>Normal</Button>
      <Button style={{ flex: 1 }} active={mode === "endless"} onPress={() => setMode("endless")}>Endless</Button>
    </View>
    {isEndless && <Txt secondary>Endless Mode has a separate collection. Achievements and new soundtrack unlocks are disabled.</Txt>}

    {GEO_SHOP_ENABLED && !isEndless && progress.geo && <GeoWalletSummary geo={progress.geo} prominent />}

    <AvailablePacksPanel endless={isEndless} cards={geoOn ? cards : undefined} regionalData={geoOn ? regionalData : undefined} />

    <Panel>
      <H2>Collection Progress</H2>
      {ready
        ? <CollectionRing cards={cards} rarities={rarities} collectedIds={progress.collectedIds} showRarities />
        : <Txt secondary>{loading ? "Loading collection..." : "Collection data unavailable."}</Txt>}
      <View style={{ flexDirection: "row", justifyContent: "space-between", padding: 12, backgroundColor: t.elevated, borderRadius: t.radius.medium }}>
        <Txt secondary>Packs opened</Txt><Txt style={{ fontWeight: "800" }}>{progress.packsOpened}</Txt>
      </View>
      <Link to={`/collection?mode=${mode}`} chevron>View collection</Link>
    </Panel>

    <NextUnlocks achievements={achievements} geo={normalProgress.geo}
      requirementsLoading={cardsLoading || themesLoading || raritiesLoading}
      requirementsError={Boolean(cardsError || themesError || raritiesError || (!cardsLoading && !raritiesLoading && !themesLoading && !validRegions))}
      endless={isEndless} />

    <Disclosure title="Pack statistics & personal best" icon={Trophy}>
      <MemoPersonalBest progress={progress} endless={isEndless} />
    </Disclosure>

    <Link to={`/history?mode=${mode}`} icon={History}>View Pack History</Link>

    <MemoRarityStatistics progress={progress} rarities={raritiesLoading || raritiesError ? [] : rarities} adjustedRarities={breakdown?.adaptive ?? []} endless={isEndless} />

    <View style={{ flexDirection: "row", gap: 8 }}>
      <Link style={{ flex: 1 }} to={`/collection?mode=${mode}`} icon={LibraryBig}>My Collection</Link>
      <Link style={{ flex: 1 }} to="/how-to-play" icon={BookOpen}>How to Play</Link>
    </View>

    <Disclosure title="Drop Rate & Scoring Information">
      {ready && <Disclosure nested title="Drop probabilities · base, adjusted & effective">
        <DropRates cards={cards} rarityConfig={rarityConfig} breakdown={breakdown} />
      </Disclosure>}
      <Disclosure nested title="How Pack Scores Work"><PackScoreGuide /></Disclosure>
    </Disclosure>
  </Screen>;
}
