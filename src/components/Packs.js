import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, View } from "react-native";
import { ChevronDown, Eye, Infinity as InfinityIcon, Layers, Package } from "lucide-react-native";
import Screen from "./Screen";
import Card, { useCardWidth } from "./Card";
import PackResults from "./PackResults";
import PackSectionNav from "./PackSectionNav";
import PackCountdown from "./PackCountdown";
import GeoWalletSummary from "./GeoWalletSummary";
import ThemeUnlockCelebration from "./ThemeUnlockCelebration";
import { Button, Disclosure, Link, PageHeader, Panel, ProgressBar, Txt } from "./ui";
import { useThemes } from "../theme/ThemeProvider";
import usePacks from "../web/Hooks/usePacks.js";
import useLoad from "../web/Hooks/UseLoad.js";
import { isBalancedConfig, BALANCE_POLICY } from "../web/Config/balance.js";
import { regionalCatalogueMatches, validateCatalogue } from "../web/Utils/catalogueConsistency.js";
import { readSkipRevealAnimations } from "../web/Utils/preferences.js";
import { getThemeTier } from "../web/Themes/ThemeRarity.js";
import { getPackThemeQueue, packRewardIdentity } from "../web/Utils/packRewards.js";
import adjustedDropRates from "../web/Utils/adjustedDropRates.js";
import { prepareGameSounds } from "../web/Utils/gameSounds.js";
import { CINEMATIC_EVENT, revealDuration, strongestCinematic, isCinematic } from "../web/Utils/revealCinematics.js";
import { refreshSavedArtwork } from "../web/Utils/cardArtwork.js";

const emit = (detail) => window.dispatchEvent(new CustomEvent(CINEMATIC_EVENT, { detail }));

function Status({ title, revealed, total, message }) {
  const { t } = useThemes();
  return <View style={{ gap: 6, padding: 12, borderRadius: t.radius.medium, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }}>
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Txt style={{ fontWeight: "800" }}>{title}</Txt><Txt>{revealed} / {total}</Txt></View>
    <ProgressBar percent={total ? (revealed / total) * 100 : 0} />
    {!!message && <Txt secondary accessibilityRole="alert" style={{ fontSize: 13 }}>{message}</Txt>}
  </View>;
}

export default function Packs({ endless = false }) {
  const { t } = useThemes();
  const { data: cards, isLoading: cardsLoading, error: cardsError } = useLoad("gacha/preview-cards.json");
  const { data: rarityConfig, isLoading: raritiesLoading, error: raritiesError } = useLoad("gacha/rarities.json");
  const { data: regionalData, isLoading: themesLoading, error: themesError } = useLoad("gacha/themes.json");
  const validCards = !cardsLoading && !cardsError && !raritiesLoading && !raritiesError && isBalancedConfig(rarityConfig) && validateCatalogue(cards, rarityConfig);
  const validRegions = validCards && !themesLoading && !themesError && regionalCatalogueMatches(cards, rarityConfig, regionalData);
  const mode = endless ? "endless" : "normal";
  const { progress, availablePacks, maxPacks, nextPackAt, regenerationInterval, economy, openPack, revealCard, storageError, packRewards, dismissThemeReward } =
    usePacks(mode, validCards ? cards : [], validRegions ? regionalData : null);
  const { pack: pulledCards, revealed: revealedCards, packId, newIndexes } = progress;
  const displayCards = useMemo(() => refreshSavedArtwork(pulledCards, cards), [pulledCards, cards]);
  const [revealingCards, setRevealingCards] = useState([]);
  const [skipAnimations] = useState(readSkipRevealAnimations);
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {}); }, []);
  const skip = skipAnimations || reduceMotion;
  const timers = useRef(new Map());
  const cinematic = useRef(null);
  const scrollRef = useRef(null);
  const resultY = useRef(0);
  const cardWidth = useCardWidth();
  const { library, getAvailability, equipTheme } = useThemes();
  const [settledPack, setSettledPack] = useState(null);

  const stopCinematic = () => { if (!cinematic.current) return; cinematic.current = null; emit({ kind: "cancel" }); };
  const beginCinematic = (rarity) => {
    if (!isCinematic(rarity) || cinematic.current?.rarity === "mythic" || cinematic.current?.rarity === rarity) return;
    cinematic.current = { rarity }; emit({ kind: "start", rarity });
  };

  const pools = useMemo(() => {
    const r = {};
    if (Array.isArray(cards)) cards.forEach((c) => { if (c?.id && c.rarity) (r[c.rarity] ||= []).push(c); });
    return r;
  }, [cards]);
  const rarities = rarityConfig?.rarities || [];
  const ready = !cardsLoading && !raritiesLoading && !cardsError && !raritiesError && validCards && (endless || validRegions) &&
    rarityConfig?.previewReady && rarities.length > 0 && rarities.every((r) => pools[r.id]?.length > 0 && r.weight > 0) &&
    Number.isInteger(rarityConfig.cardsPerPack) && rarityConfig.cardsPerPack > 0;
  const adjusted = useMemo(() => ready ? adjustedDropRates(cards, rarities, progress.collectedIds, BALANCE_POLICY) : [], [ready, cards, rarities, progress.collectedIds]);

  const unfinished = pulledCards.some((_, i) => !revealedCards.includes(i));
  const packCompleted = pulledCards.length > 0 && pulledCards.every((_, i) => revealedCards.includes(i));
  const themeQueue = useMemo(() => getPackThemeQueue(packRewards, progress, mode, library, getAvailability, getThemeTier), [packRewards, progress, mode, library, getAvailability]);
  const freePack = economy && progress.geo?.merchantPack?.id === "dream-gate";
  const nextPackSize = economy && progress.geo?.merchantPack?.id === "overflowing-vessel" ? 10 : (rarityConfig?.cardsPerPack || 8);
  const canOpen = ready && (!economy || progress.geo.welcome?.dismissed === true) &&
    (endless || (!unfinished && (availablePacks > 0 || freePack) && !revealingCards.length)) && !themeQueue.length;
  const completeAndSettled = packCompleted && !revealingCards.length;
  const packIdentity = useMemo(() => packRewardIdentity(progress), [progress]);
  const celebrationReady = settledPack === packIdentity;

  useEffect(() => {
    if (!completeAndSettled) return;
    const timer = setTimeout(() => setSettledPack(packIdentity), skip ? 0 : 250);
    return () => clearTimeout(timer);
  }, [completeAndSettled, packIdentity, skip]);

  useEffect(() => { const m = timers.current; return () => { m.forEach(clearTimeout); m.clear(); stopCinematic(); }; }, []);

  function rollCard() {
    const total = adjusted.reduce((s, r) => s + r.weight, 0);
    let roll = Math.random() * total;
    let chosen = adjusted[adjusted.length - 1];
    for (const r of adjusted) { roll -= r.weight; if (roll < 0) { chosen = r; break; } }
    const eligible = pools[chosen.id];
    return eligible[Math.floor(Math.random() * eligible.length)];
  }

  function handleOpenPack() {
    if (!ready || themeQueue.length > 0 || (!endless && ((availablePacks === 0 && !freePack) || unfinished || timers.current.size))) return;
    const pack = economy ? null : Array.from({ length: rarityConfig.cardsPerPack }, rollCard);
    prepareGameSounds();
    if (openPack(pack, rarityConfig)) {
      timers.current.forEach(clearTimeout); timers.current.clear();
      stopCinematic(); setRevealingCards([]); setSettledPack(null);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  }

  function handleRevealCard(index, batch = false) {
    if (!pulledCards[index] || revealedCards.includes(index) || timers.current.has(index)) return;
    prepareGameSounds();
    const card = pulledCards[index];
    if (skip) { revealCard(index, packId); return; }
    if (!batch) beginCinematic(card.rarity);
    setRevealingCards((p) => [...p, index]);
    timers.current.set(index, setTimeout(() => {
      timers.current.delete(index);
      if (!timers.current.size) stopCinematic();
      setRevealingCards((p) => p.filter((i) => i !== index));
      revealCard(index, packId);
    }, revealDuration(card.rarity)));
  }
  const action = useRef(handleRevealCard);
  action.current = handleRevealCard;
  const revealByIndex = useCallback((i) => action.current(i), []);

  function handleRevealAll() {
    if (!skip) beginCinematic(strongestCinematic(pulledCards.filter((_, i) => !revealedCards.includes(i)).map((c) => c.rarity)));
    pulledCards.forEach((_, i) => handleRevealCard(i, true));
  }
  function skipCurrentReveals() {
    const indexes = [...timers.current.keys()];
    timers.current.forEach(clearTimeout); timers.current.clear();
    stopCinematic(); setRevealingCards([]);
    indexes.forEach((i) => revealCard(i, packId));
  }

  const Header = endless ? InfinityIcon : Layers;
  return <Screen scrollRef={scrollRef}>
    <PageHeader title={endless ? "Endless Mode" : "Open Packs"} icon={Header}
      description={endless ? "Open unlimited packs in your separate collection." : "Open packs and build your Normal Mode collection."} />
    <PackSectionNav mode={mode} />

    {endless ? <Disclosure title="Unlimited packs · Endless Mode">
      <Txt secondary>Unlimited packs · Separate collection · No cooldown. Opening another pack skips any remaining hidden cards. Achievement, soundtrack and theme unlocks are disabled in Endless Mode.</Txt>
    </Disclosure> : <Panel style={{ gap: 8 }}>
      <Txt>Available Packs: <Txt style={{ fontWeight: "800" }}>{availablePacks} / {maxPacks}</Txt></Txt>
      <View style={{ flexDirection: "row", gap: 4 }}>
        {Array.from({ length: maxPacks }, (_, i) => <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < availablePacks ? t.accent : t.border }} />)}
      </View>
      {availablePacks === maxPacks ? <Txt secondary>All packs available</Txt>
        : <PackCountdown nextPackAt={nextPackAt} interval={regenerationInterval} clock={economy ? progress : null} showProgress />}
    </Panel>}

    {!endless && economy && <GeoWalletSummary geo={progress.geo} prominent />}
    {storageError && <Txt accessibilityRole="alert" style={{ color: "#ff8585" }}>Your device could not save progress. Keep the app open to retain this session.</Txt>}
    {(cardsError || raritiesError) && <Txt accessibilityRole="alert" style={{ color: "#ff8585" }}>Could not load the card API.</Txt>}
    {(cardsLoading || raritiesLoading) && <Txt secondary>Loading cards...</Txt>}
    {!cardsLoading && !raritiesLoading && !ready && !cardsError && !raritiesError && <Txt secondary>The preview card pool is not ready.</Txt>}

    {pulledCards.length === 0 && <Panel style={{ alignItems: "center", gap: 8, paddingVertical: 24 }}>
      <Package size={66} color={t.accent} />
      <Txt style={{ fontWeight: "900", letterSpacing: 2 }}>{endless ? "ENDLESS" : "NORMAL"}</Txt>
      <Txt secondary style={{ fontSize: 12 }}>{nextPackSize} CARDS</Txt>
      <Txt style={{ fontSize: 20, fontWeight: "800", textAlign: "center" }}>{!endless && availablePacks === 0 && !freePack ? "Waiting for your next pack" : "Your next discovery awaits"}</Txt>
      <Txt secondary style={{ textAlign: "center" }}>{!endless && availablePacks === 0 && !freePack ? "Check the countdown above. Your collection is always available."
        : freePack ? "Dream Gate is ready. Your next pack costs no stored packs." : "Each pack contains " + nextPackSize + " collectible cards."}</Txt>
    </Panel>}

    {unfinished && <Status title="Reveal your cards" revealed={revealedCards.length} total={pulledCards.length}
      message={revealingCards.length ? "Revealing cards…" : endless ? "Tap any card or reveal all. Opening another pack skips the rest." : "Tap any card or reveal all before opening another pack."} />}
    {packCompleted && <Status title="All cards revealed" revealed={revealedCards.length} total={pulledCards.length} />}

    <View style={{ gap: 8 }}>
      {unfinished
        ? <Button icon={Eye} onPress={handleRevealAll} disabled={!rarities.length || revealingCards.length > 0}>{revealingCards.length ? "Revealing…" : "Reveal All"}</Button>
        : <Button icon={Layers} onPress={handleOpenPack} disabled={!canOpen}>{packCompleted ? "Open Next Pack" : "Open Pack"}</Button>}
      {revealingCards.length > 0 && <Button onPress={skipCurrentReveals}>Skip animation</Button>}
      {unfinished && endless && <Button icon={Layers} onPress={handleOpenPack} disabled={!ready}>Skip to Next Pack</Button>}
      {packCompleted && <Button icon={ChevronDown} onPress={() => scrollRef.current?.scrollTo({ y: resultY.current, animated: true })}>View Pack Results</Button>}
    </View>

    {rarities.length > 0 && <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
      {displayCards.map((card, index) => <Card key={packId + "-" + index} card={card} rarityConfig={rarityConfig} width={cardWidth}
        isRevealed={revealedCards.includes(index)} isRevealing={revealingCards.includes(index)} isNew={newIndexes.includes(index)}
        packPull revealIndex={index} onReveal={revealByIndex} animateReveal={!skipAnimations} />)}
    </View>}

    {packCompleted && <View onLayout={(e) => { resultY.current = e.nativeEvent.layout.y; }}>
      <PackResults key={packId} progress={progress} endless={endless} cards={cardsLoading || cardsError ? null : cards} rarityConfig={rarityConfig}
        rewards={packRewards.achievements} onNextPack={handleOpenPack} canOpenNext={canOpen} />
    </View>}

    {celebrationReady && completeAndSettled && themeQueue.length > 0 && <ThemeUnlockCelebration key={themeQueue[0].id} theme={themeQueue[0]}
      remaining={themeQueue.length} equipTheme={equipTheme} onClose={() => dismissThemeReward(themeQueue[0].id)} />}

    <Link to={`/collection?mode=${mode}`}>View my collection ({progress.collectedIds.length})</Link>
  </Screen>;
}
