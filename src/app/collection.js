import { useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowUp, Bookmark, Bug, ChartNoAxesCombined, ChevronRight, Flag, Flame, Gem, Heart, KeyRound, Layers, LayoutGrid, LibraryBig, List, Map as MapIcon, Music, Package, Shield, SlidersHorizontal, Sparkles, Swords, Target, Trophy, Users, Wrench, X, Zap } from "lucide-react-native";
import Screen from "../components/Screen";
import Card from "../components/Card";
import CollectionRing from "../components/CollectionRing";
import { Select, SearchField, Segmented } from "../components/controls";
import { Button, Disclosure, H2, Link, PageHeader, Panel, ProgressBar, Txt } from "../components/ui";
import { Pressable } from "react-native";
import { useThemes } from "../theme/ThemeProvider";
import useLoad from "../web/Hooks/UseLoad.js";
import { readProgress } from "../web/Hooks/usePacks.js";
import { isBalancedConfig } from "../web/Config/balance.js";
import { regionalCatalogueMatches, validateCatalogue } from "../web/Utils/catalogueConsistency.js";
import { getThemeDefinitions, getThemeProgress } from "../web/Utils/themeUnlocks.js";
import { readCollectionView, saveCollectionView, filterCollection, indexRegionalNames } from "../web/Utils/collectionBrowse.js";

const PAGE_SIZE = 24;
const EMPTY = Object.freeze([]);
const categoryName = (c) => c === "npc" ? "NPCs" : String(c || "other").replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
const categoryIcons = { ability: Zap, area: MapIcon, boss: Swords, challenge: Trophy, charm: Gem, crest: Shield, ending: Flag, enemy: Bug, item: Package, "key-item": KeyRound,
  memento: Bookmark, music: Music, "nail-art": Swords, npc: Users, objective: Target, "silk-skill": Zap, spell: Flame, tool: Wrench, upgrade: Heart, wish: Sparkles };

function Tile({ onPress, color, title, icon: Icon, done, percent, found, total, noun = "left" }) {
  const { t } = useThemes();
  return <Pressable onPress={onPress} accessibilityRole="button" style={{ flexGrow: 1, flexBasis: "47%", gap: 4, padding: 10, borderRadius: t.radius.medium, borderWidth: 1, borderColor: done ? "#4ade80" : color || t.border, backgroundColor: t.surface }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      {Icon && <Icon size={20} color={t.accent} />}
      <Txt numberOfLines={1} style={{ flex: 1, fontWeight: "700", color: color || t.text }}>{title}</Txt>{done && <Txt style={{ color: "#4ade80" }}>✓</Txt>}
    </View>
    <Txt style={{ fontSize: 20, fontWeight: "800", lineHeight: 26 }}>{percent.toFixed(1)}%</Txt>
    <ProgressBar percent={percent} color={color} />
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Txt secondary style={{ fontSize: 12, lineHeight: 16 }}>{found} / {total}</Txt>
      <Txt secondary style={{ fontSize: 12, lineHeight: 16 }}>{done ? "Complete" : `${total - found} ${noun}`}</Txt>
    </View>
  </Pressable>;
}

function Dashboard({ scrollRef, cards, rarityConfig, progress, loading, error, title, regionalData, themesLoading, themesError, mode, getAvailability }) {
  const { t } = useThemes();
  const params = useLocalSearchParams();
  const themeFilter = (typeof params.theme === "string" && params.theme) || "all";
  const status = ["collected", "missing", "all"].includes(params.status) ? params.status : "collected";
  const [category, setCategory] = useState("all");
  const [rarity, setRarity] = useState("all");
  const [game, setGame] = useState("all");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [sortBy, setSortBy] = useState("rarity-asc");
  const [view, setView] = useState(() => readCollectionView());
  const [advanced, setAdvanced] = useState(false);
  const y = useRef({});
  const mark = (k) => (e) => { y.current[k] = e.nativeEvent.layout.y; };
  const scrollTo = (k) => scrollRef.current?.scrollTo({ y: Math.max(0, (y.current[k] || 0) - 8), animated: true });

  const setParam = (key, value, def) => { router.setParams({ [key]: value === def ? undefined : value }); setLimit(PAGE_SIZE); };

  const catalog = useMemo(() => Array.from(new Map((Array.isArray(cards) ? cards : []).filter((c) => c?.id).map((c) => [c.id, c])).values()), [cards]);
  const collectedSet = useMemo(() => new Set(progress.collectedIds), [progress.collectedIds]);
  const owned = useMemo(() => catalog.filter((c) => collectedSet.has(c.id)), [catalog, collectedSet]);
  const missing = useMemo(() => catalog.filter((c) => !collectedSet.has(c.id)), [catalog, collectedSet]);
  const rarities = rarityConfig?.rarities || EMPTY;

  const themeDefinitions = useMemo(() => getThemeDefinitions(themesLoading || themesError ? null : regionalData).filter((th) => th.requirement.type !== "free"), [regionalData, themesLoading, themesError]);
  const themeGroups = useMemo(() => [
    ["Hollow Knight Regions", (th) => th.category === "regional" && th.game === "hollow"],
    ["Silksong Regions", (th) => th.category === "regional" && th.game === "silksong"],
    ["Rarity Completion", (th) => th.category === "rarity"],
    ["Grand Completion", (th) => th.category === "game"],
    ["Ultimate Completion", (th) => th.category === "ultimate"],
  ].map(([name, f]) => ({ name, themes: themeDefinitions.filter(f).sort((a, b) => a.name.localeCompare(b.name)) })), [themeDefinitions]);
  const regionNames = useMemo(() => indexRegionalNames(themeDefinitions, catalog), [themeDefinitions, catalog]);
  const selectedTheme = useMemo(() => themeDefinitions.find((th) => th.id === themeFilter), [themeDefinitions, themeFilter]);
  const selectedProgress = useMemo(() => selectedTheme ? getThemeProgress(selectedTheme, catalog, progress) : null, [selectedTheme, catalog, progress]);
  const reqAvailable = Boolean(selectedProgress?.requirementsAvailable && selectedProgress.total > 0);
  const themeCardIds = useMemo(() => new Set(reqAvailable ? selectedProgress.requiredCards.map((c) => c.id) : []), [selectedProgress, reqAvailable]);
  const regionalUnavailable = !themesLoading && (themesError || regionalData?.schemaVersion !== 1 || regionalData?.pool !== "preview" || !Array.isArray(regionalData?.themes));
  const availability = selectedTheme ? getAvailability?.(selectedTheme.id) : null;

  const categories = useMemo(() => {
    const counts = {};
    catalog.forEach((c) => { (counts[c.category] ||= { found: 0, total: 0 }).total++; });
    owned.forEach((c) => { counts[c.category].found++; });
    return Object.entries(counts).sort(([a], [b]) => a.localeCompare(b));
  }, [catalog, owned]);
  const rarityCounts = useMemo(() => rarities.map((i) => ({ ...i, found: owned.filter((c) => c.rarity === i.id).length, total: catalog.filter((c) => c.rarity === i.id).length })), [rarities, owned, catalog]);
  const shown = status === "collected" ? owned : status === "missing" ? missing : catalog;
  const filtered = useMemo(() => filterCollection(shown, { category, rarity, game, themeFilter, themeCardIds, search, sortBy, collectedIds: progress.collectedIds, regionNames }),
    [shown, category, rarity, game, themeFilter, themeCardIds, search, sortBy, progress.collectedIds, regionNames]);
  const gameCounts = useMemo(() => ["hollow", "silksong"].map((id) => ({ id, name: id === "hollow" ? "Hollow Knight" : "Silksong", total: catalog.filter((c) => c.game === id).length, found: owned.filter((c) => c.game === id).length })), [catalog, owned]);
  const regions = useMemo(() => {
    const ids = new Set(catalog.map((c) => c.id));
    return themeDefinitions.filter((th) => th.requirement.type === "region" && Array.isArray(th.requirement.requiredCardIds)).map((th) => {
      const u = [...new Set(th.requirement.requiredCardIds)];
      return { id: th.id, name: th.name, game: th.game, total: u.length, found: u.filter((id) => collectedSet.has(id)).length, valid: u.length > 0 && u.every((id) => ids.has(id)) };
    }).filter((th) => th.valid).sort((a, b) => a.name.localeCompare(b.name));
  }, [catalog, themeDefinitions, collectedSet]);

  function browseGroup(kind, value) {
    setCategory(kind === "category" ? value : "all"); setRarity(kind === "rarity" ? value : "all"); setGame(kind === "game" ? value : "all");
    setSearch(""); setLimit(PAGE_SIZE);
    router.setParams({ status: "all", theme: kind === "theme" ? value : undefined });
    setTimeout(() => scrollTo("cards"), 50);
  }
  const choose = (setter, v) => { setter(v); setLimit(PAGE_SIZE); };
  const changeView = (v) => { setView(v); saveCollectionView(v); };
  const activeCount = [category, rarity, themeFilter].filter((v) => v !== "all").length + (sortBy !== "rarity-asc" ? 1 : 0);
  const hasActive = category !== "all" || rarity !== "all" || game !== "all" || themeFilter !== "all" || search.trim() !== "" || status !== "collected" || sortBy !== "rarity-asc";
  function clear() {
    setCategory("all"); setRarity("all"); setGame("all"); setSearch(""); setSortBy("rarity-asc"); setLimit(PAGE_SIZE);
    router.setParams({ theme: undefined, status: undefined });
  }

  if (loading) return <Panel><H2>{title}</H2><Txt secondary>Loading collection...</Txt></Panel>;
  if (error || !rarities.length || !catalog.length) return <Panel><H2>{title}</H2><Txt accessibilityRole="alert" style={{ color: "#ff8585" }}>Collection data unavailable. Reload to retry.</Txt></Panel>;

  const chips = [[game !== "all", game === "hollow" ? "Hollow Knight" : "Silksong", () => choose(setGame, "all")], [category !== "all", categoryName(category), () => choose(setCategory, "all")],
    [rarity !== "all", rarities.find((r) => r.id === rarity)?.name || rarity, () => choose(setRarity, "all")],
    [themeFilter !== "all", selectedTheme?.name || "Selected theme", () => setParam("theme", "all", "all")]].filter(([on]) => on);
  const emptyText = themeFilter !== "all" && !reqAvailable ? (themesLoading ? "Loading theme requirements..." : "Theme requirements are unavailable.")
    : themeFilter !== "all" && status === "missing" && selectedProgress?.missingCards.length === 0 ? (mode === "endless" ? "Every required card is collected in Endless Mode. Only Normal Mode can unlock the theme." : "You have collected every required card in Normal Mode.")
    : hasActive ? "No cards match your search or filters." : status === "missing" ? "Congratulations! You have collected every card."
    : status === "collected" ? "Reveal some cards to start your collection." : "No cards available.";
  const pct = (a, b) => b ? (a / b) * 100 : 0;

  return <>
    <Panel>
      <H2>{title}</H2>
      <View style={{ gap: 4 }}>
        <Txt secondary>Overall completion</Txt>
        <Txt style={{ fontSize: 26, fontWeight: "800", lineHeight: 32 }}>{owned.length.toLocaleString("en-GB")} / {catalog.length.toLocaleString("en-GB")}</Txt>
        <ProgressBar percent={pct(owned.length, catalog.length)} height={10} />
        <Txt secondary style={{ fontSize: 13 }}>{pct(owned.length, catalog.length).toFixed(1)}% complete · {missing.length} remaining</Txt>
      </View>
      {gameCounts.map((g) => <Pressable key={g.id} onPress={() => browseGroup("game", g.id)} accessibilityRole="button" style={{ gap: 4, padding: 10, borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface }}>
        <Txt style={{ fontWeight: "800" }}>{g.name}</Txt><Txt secondary style={{ fontSize: 13 }}>{g.found} / {g.total} cards</Txt>
        <ProgressBar percent={pct(g.found, g.total)} />
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><Txt secondary style={{ fontSize: 13 }}>{pct(g.found, g.total).toFixed(1)}% complete</Txt><ChevronRight size={16} color={t.textSecondary} /></View>
      </Pressable>)}
      <Button icon={LibraryBig} onPress={() => scrollTo("cards")}>Browse cards</Button>
    </Panel>

    <Disclosure title="Progress breakdowns" icon={ChartNoAxesCombined}>
      <View style={{ gap: 10 }}>
        <Disclosure title="Collection ring & statistics" nested>
          <View style={{ alignItems: "center", gap: 8 }}>
            <CollectionRing cards={catalog} rarities={rarities} collectedIds={progress.collectedIds} />
            <Txt secondary style={{ fontSize: 13 }}>Each rarity occupies an equal section of the ring, filled according to its collection progress. The centre shows overall collection completion.</Txt>
            <Txt secondary style={{ fontSize: 13 }}>Packs opened: {progress.packsOpened}</Txt>
          </View>
        </Disclosure>
        <Disclosure title="Rarity progress" nested>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {rarityCounts.map((i) => <Tile key={i.id} onPress={() => browseGroup("rarity", i.id)} color={i.color} title={i.name} done={i.total > 0 && i.found === i.total} percent={pct(i.found, i.total)} found={i.found} total={i.total} />)}
          </View>
        </Disclosure>
        <Disclosure title="Category progress" nested>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {categories.map(([name, c]) => <Tile key={name} onPress={() => browseGroup("category", name)} title={categoryName(name)} icon={categoryIcons[name] || Layers} done={c.total > 0 && c.found === c.total} percent={pct(c.found, c.total)} found={c.found} total={c.total} />)}
          </View>
        </Disclosure>
        <Disclosure title="Regional progress" nested>
          {regions.length ? <View style={{ gap: 8 }}>{regions.map((th) => <Pressable key={th.id} onPress={() => browseGroup("theme", th.id)} style={{ gap: 4, padding: 10, borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface }}>
            <Txt style={{ fontWeight: "700" }}>{th.name}</Txt><Txt secondary style={{ fontSize: 13 }}>{th.game === "hollow" ? "Hollow Knight" : "Silksong"} · {th.found}/{th.total} cards</Txt>
            <ProgressBar percent={pct(th.found, th.total)} />
          </Pressable>)}</View> : <Txt secondary>Regional requirements are not available yet.</Txt>}
        </Disclosure>
      </View>
    </Disclosure>

    <View onLayout={mark("cards")}><H2>Card Collection</H2></View>
    <Segmented label="Collection status" value={status} onChange={(v) => setParam("status", v, "collected")} items={[["collected", "Collected", owned.length], ["missing", "Missing", missing.length], ["all", "All Cards", catalog.length]]} />
    <View style={{ gap: 8 }} onLayout={mark("filters")}>
      <SearchField value={search} onChange={(v) => choose(setSearch, v)} placeholder="Search cards, regions…" />
      <Segmented label="Game filter" value={game} onChange={(v) => choose(setGame, v)} items={[["all", "Both games"], ["hollow", "Hollow Knight"], ["silksong", "Silksong"]]} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button icon={SlidersHorizontal} onPress={() => setAdvanced((v) => !v)} active={advanced} style={{ flex: 1 }}>Filters{activeCount ? ` (${activeCount})` : ""}</Button>
        <Button icon={LayoutGrid} active={view === "grid"} onPress={() => changeView("grid")} style={{ flex: 1 }}>Grid</Button>
        <Button icon={List} active={view === "list"} onPress={() => changeView("list")} style={{ flex: 1 }}>List</Button>
      </View>
      {advanced && <View style={{ gap: 8 }}>
        <Select label="Category" value={category} onChange={(v) => choose(setCategory, v)} options={[{ value: "all", label: "All categories" }, ...categories.map(([n]) => ({ value: n, label: categoryName(n) }))]} />
        <Select label="Rarity" value={rarity} onChange={(v) => choose(setRarity, v)} options={[{ value: "all", label: "All rarities" }, ...rarities.map((r) => ({ value: r.id, label: r.name }))]} />
        <Select label="Theme or area requirements" value={themeFilter} onChange={(v) => setParam("theme", v, "all")} options={[{ value: "all", label: "All themes and areas" },
          ...(themeFilter !== "all" && !selectedTheme ? [{ value: themeFilter, label: themesLoading ? "Loading selected theme..." : "Selected theme unavailable" }] : []),
          ...themeGroups.flatMap((g) => g.themes.map((th) => ({ value: th.id, label: th.name, group: g.name })))]} />
        <Select label="Sort cards" value={sortBy} onChange={(v) => choose(setSortBy, v)} options={[
          { value: "rarity-asc", label: "Rarity: Common → Mythic" }, { value: "rarity-desc", label: "Rarity: Mythic → Common" }, { value: "name-asc", label: "Name: A–Z" },
          { value: "name-desc", label: "Name: Z–A" }, { value: "recent", label: "Recently collected" }]} />
      </View>}
    </View>

    {chips.length > 0 && <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {chips.map(([, label, off]) => <Pressable key={label} onPress={off} accessibilityLabel={"Remove filter " + label} style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, minHeight: 36, borderRadius: 18, borderWidth: 1, borderColor: t.accent, backgroundColor: t.surface }}>
        <Txt style={{ fontSize: 13 }}>{label}</Txt><X size={16} color={t.accent} /></Pressable>)}
    </View>}
    {themesLoading && <Txt secondary>Loading regional themes...</Txt>}
    {regionalUnavailable && <Txt accessibilityRole="alert" secondary>Regional themes are currently unavailable. Other collection filters remain available.</Txt>}

    {themeFilter !== "all" && <Panel>
      <H2>{selectedTheme?.name || "Selected theme"}</H2>
      {reqAvailable ? <>
        <Txt>{selectedProgress.collected} / {selectedProgress.total} required cards collected in {mode === "endless" ? "Endless" : "Normal"} Mode</Txt>
        <ProgressBar percent={pct(selectedProgress.collected, selectedProgress.total)} height={10} />
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Txt style={{ fontWeight: "800" }}>{selectedProgress.percentage.toFixed(1)}%</Txt><Txt secondary>{selectedProgress.missingCards.length} cards remaining</Txt></View>
        {mode === "endless" && <Txt secondary style={{ fontSize: 13 }}>Endless collection progress only. These cards do not count towards theme unlocks. Earn themes in Normal Mode.</Txt>}
        {mode === "normal" && availability === "unlocked" && <Txt style={{ color: "#4ade80", fontWeight: "800" }}>✓ Theme unlocked</Txt>}
        {mode === "normal" && availability === "unavailable" && <Txt secondary>Theme eligibility is temporarily unavailable.</Txt>}
      </> : <Txt secondary>{themesLoading ? "Loading collection requirements..." : "Theme collection requirements are unavailable."}</Txt>}
      <Link to="/themes">View Theme Collection</Link>
    </Panel>}

    {hasActive && <Button onPress={clear}>Reset Filters</Button>}
    {sortBy === "recent" && <Txt secondary style={{ fontSize: 13 }}>Most recently added to your collection first, followed by missing cards.</Txt>}
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Txt secondary style={{ fontSize: 13 }}>Showing {Math.min(limit, filtered.length)} of {filtered.length} cards</Txt>
    </View>
    {!filtered.length && <Txt secondary>{emptyText}</Txt>}
    <View style={view === "list" ? { gap: 8 } : { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
      {filtered.slice(0, limit).map((card) => <Card key={card.id} card={card} rarityConfig={rarityConfig} isRevealed isLocked={!collectedSet.has(card.id)} animateReveal={false} collectionView={view} />)}
    </View>
    {filtered.length > limit && <Button onPress={() => setLimit((p) => p + PAGE_SIZE)}>Show more ({filtered.length - limit} remaining)</Button>}
    {filtered.length > 0 && <Button icon={ArrowUp} onPress={() => scrollTo("filters")}>Back to filters</Button>}
  </>;
}

export default function Collection() {
  const params = useLocalSearchParams();
  const mode = params.mode === "endless" ? "endless" : "normal";
  const { getAvailability } = useThemes();
  const scrollRef = useRef(null);
  const { data: cards, isLoading: cardsLoading, error: cardsError } = useLoad("gacha/preview-cards.json");
  const { data: rarityConfig, isLoading: raritiesLoading, error: raritiesError } = useLoad("gacha/rarities.json");
  const { data: regionalData, isLoading: themesLoading, error: themesError } = useLoad("gacha/themes.json");
  const progress = readProgress(mode);
  const loading = cardsLoading || raritiesLoading;
  const valid = !loading && !cardsError && !raritiesError && isBalancedConfig(rarityConfig) && validateCatalogue(cards, rarityConfig);
  const regionsValid = valid && !themesLoading && !themesError && regionalCatalogueMatches(cards, rarityConfig, regionalData);
  return <Screen scrollRef={scrollRef}>
    <PageHeader title="Collection" icon={LibraryBig} description="Browse your cards and find what you still need." />
    <Segmented label="Mode" value={mode} onChange={(m) => router.setParams({ mode: m, theme: undefined, status: undefined })} items={[["normal", "Normal"], ["endless", "Endless"]]} />
    <Dashboard key={mode} scrollRef={scrollRef} cards={valid ? cards : []} rarityConfig={valid ? rarityConfig : null} progress={progress} loading={loading}
      error={cardsError || raritiesError || (!loading && !valid ? "Mismatched balanced catalogue." : null)}
      title={mode === "endless" ? "Endless Collection" : "Normal Collection"} regionalData={regionsValid ? regionalData : null}
      themesLoading={themesLoading || loading} themesError={themesError || (!themesLoading && !loading && !regionsValid ? "Mismatched region requirements." : null)}
      mode={mode} getAvailability={getAvailability} />
    <Link to={mode === "endless" ? "/endless" : "/packs"}>Back to {mode === "endless" ? "Endless" : "Packs"}</Link>
  </Screen>;
}
