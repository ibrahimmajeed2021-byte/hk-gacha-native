import { ArtLayer, GameArt } from "../components/art";
import { buildArtKit } from "../theme/artKit";
import { memo, useCallback, useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Check, CheckCircle, ChevronLeft, ChevronRight, Crown, Eye, Gem, Lamp, Layers, Lock, Map as MapIcon, Palette, Sparkles, SlidersHorizontal } from "lucide-react-native";
import Screen from "../components/Screen";
import ThemePreview, { DESIGN_ICONS } from "../components/ThemePreview";
import { Select, SearchField, Segmented } from "../components/controls";
import { Button, Disclosure, Link, PageHeader, Panel, ProgressBar, Txt } from "../components/ui";
import { useThemes } from "../theme/ThemeProvider";
import { MERCHANT_LEGACY_ENABLED } from "../web/Config/merchantLegacy.js";
import { getThemeDesign, hasThemeDesign } from "../web/Themes/ThemeDesigns.js";
import { getArtisticStyle, getThemeTier } from "../web/Themes/ArtisticTheme.js";
import { getThemeRarity, THEME_RARITIES } from "../web/Themes/ThemeRarity.js";
import { DEFAULT_THEME_SORT, compareClosestThemes } from "../web/Themes/themeSort.js";
import { getThemeGameBreakdown } from "../web/Utils/rewardPresentation.js";

const PAGE_SIZE = 12;
const THEME_CATEGORIES = {
  standard: "Standard",
  ...(MERCHANT_LEGACY_ENABLED ? { shop: "Geo & Shop" } : {}),
  regional: "Regional", rarity: "Rarity Completion", game: "Grand Completion", ultimate: "Ultimate Completion",
};
const GAME_NAMES = { hollow: "Hollow Knight", silksong: "Silksong" };
const CATEGORY_ICONS = { standard: Palette, regional: MapIcon, rarity: Gem, game: Crown, ultimate: Sparkles };
const q = (o) => new URLSearchParams(o).toString();

const getThemeGame = (theme) => theme.game || (theme.requirement.type === "game" ? theme.requirement.value : null);
const hasRequirements = (theme) => theme.category === "standard" || (theme.requirementsAvailable && theme.total > 0);
const formatCategory = (c) => String(c || "other").replace(/[-_]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

function requirementText(theme) {
  const { type, value } = theme.requirement;
  switch (type) {
    case "merchant": return theme.requirement.description;
    case "free": return "Available from the beginning.";
    case "rarity": return `Collect every ${value} card in Normal Mode.`;
    case "region": return `Collect every card associated with ${theme.name} in Normal Mode.`;
    case "game": return `Complete the entire ${GAME_NAMES[value] || value} collection in Normal Mode.`;
    case "all": return "Collect every obtainable card from both kingdoms in Normal Mode.";
    default: return "Complete the required collection in Normal Mode.";
  }
}

function categoryBreakdown(theme) {
  const missing = new Set(theme.missingCards.map((c) => c.id));
  const cats = {};
  theme.requiredCards.forEach((c) => {
    const k = c.category || "other";
    cats[k] ||= { total: 0, collected: 0 };
    cats[k].total++;
    if (!missing.has(c.id)) cats[k].collected++;
  });
  return Object.entries(cats).sort(([a], [b]) => a.localeCompare(b));
}

const ThemeCard = memo(function ThemeCard({ theme, equipped, availability, onEquip, onPreview }) {
  const { t } = useThemes();
  const [showReq, setShowReq] = useState(false);
  const [missingLimit, setMissingLimit] = useState(20);
  const design = getThemeDesign(theme.id);
  const designAvailable = hasThemeDesign(theme.id);
  const art = getArtisticStyle(theme);
  const rarity = getThemeRarity(theme);
  const Icon = DESIGN_ICONS[design?.emblem] || CATEGORY_ICONS[theme.category] || Palette;
  const game = getThemeGame(theme);
  const standard = theme.category === "standard";
  const merchant = theme.requirement.type === "merchant";
  const unlocked = availability === "unlocked";
  const reqOk = hasRequirements(theme) && availability !== "unavailable";
  const status = equipped ? "Equipped" : unlocked ? "Unlocked" : availability === "unavailable" ? "Unavailable" : "Locked";
  const kit = useMemo(() => buildArtKit(art), [art]);
  const bg = art?.["--background"] || t.surface;
  const accent = art?.["--accent"] || t.accent;
  const breakdown = useMemo(() => showReq && reqOk ? categoryBreakdown(theme) : [], [theme, showReq, reqOk]);
  const Meta = ({ children }) => <Txt secondary style={{ fontSize: 14, lineHeight: 20 }}>{children}</Txt>;

  return <View style={{ borderRadius: t.radius.large, borderWidth: equipped ? 2 : 1, borderColor: equipped ? t.accent : rarity.color, backgroundColor: t.panel, overflow: "hidden", opacity: unlocked ? 1 : 0.95 }}>
    <View style={{ height: 96, backgroundColor: bg, alignItems: "center", justifyContent: "center", borderBottomWidth: 2, borderBottomColor: accent, overflow: "hidden" }}>
      {(kit?.environment || kit?.card) && <ArtLayer value={kit.environment || kit.card} />}
      {kit?.tier >= 3 && <GameArt themeId={theme.id} tier={kit.tier} placement="gallery" />}
      {kit?.tier >= 2 && <ArtLayer value={`linear-gradient(0deg, ${bg}, transparent 75%)`} />}
      <View style={{ width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: accent, alignItems: "center", justifyContent: "center", backgroundColor: art?.["--surface"] || t.elevated }}>
        <Icon size={32} color={accent} />
      </View>
      <Txt style={{ position: "absolute", left: 10, top: 8, fontSize: 12, lineHeight: 16, color: art?.["--text-primary"] || t.text }}>{THEME_CATEGORIES[theme.category]}</Txt>
    </View>
    <View style={{ padding: 14, gap: 10 }}>
      <View style={{ gap: 4 }}>
        <Txt style={{ fontSize: 18, fontWeight: "800", lineHeight: 24 }}>{theme.name}</Txt>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Txt style={{ color: rarity.color, fontWeight: "700", fontSize: 13, lineHeight: 18 }}>{rarity.name}</Txt>
          <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
            {unlocked ? <CheckCircle size={16} color="#4ade80" /> : <Lock size={16} color={t.textSecondary} />}
            <Txt secondary style={{ fontSize: 13, lineHeight: 18 }}>{status}</Txt>
          </View>
        </View>
      </View>
      {reqOk ? <>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Txt style={{ fontWeight: "800", fontSize: 14 }}>{standard ? "Always available" : `${theme.collected.toLocaleString("en-GB")} / ${theme.total.toLocaleString("en-GB")} ${merchant ? "progress" : "cards"}`}</Txt>
          <Txt secondary style={{ fontSize: 14 }}>{Math.floor(theme.percentage)}%</Txt>
        </View>
        <ProgressBar percent={theme.percentage} />
        {!standard && !merchant && <Meta>{theme.previouslyEarned ? "Previously earned · " + theme.missingCards.length + " cards remaining in the new rarity pool" : unlocked ? "Collection complete" : theme.missingCards.length + " cards remaining"}</Meta>}
      </> : <Txt style={{ color: "#ffb86b", fontSize: 14 }}>Collection requirements are currently unavailable.</Txt>}

      <Button icon={Eye} onPress={() => onPreview(theme.id)}>Preview Theme</Button>

      <Disclosure title="Details & requirements" nested>
        {designAvailable && design?.subtitle && <Txt style={{ fontWeight: "700", fontSize: 14 }}>{design.subtitle}</Txt>}
        {game && <Meta>{GAME_NAMES[game]}</Meta>}
        {theme.title && <Txt style={{ fontWeight: "700", fontSize: 14 }}>{theme.title}</Txt>}
        {designAvailable && design?.description && <Meta>{design.description}</Meta>}
        <Meta>{requirementText(theme)}</Meta>
        {theme.collectionDifficulty && reqOk && <Meta>Collection difficulty: {theme.collectionDifficulty.rarity[0].toUpperCase() + theme.collectionDifficulty.rarity.slice(1)} · Appearance unchanged</Meta>}
        {!designAvailable && <Meta>Visual design coming soon.</Meta>}
        {!standard && !merchant && reqOk && <Link to={"/collection?" + q({ mode: "normal", theme: theme.id, status: unlocked && !theme.previouslyEarned ? "all" : "missing" })} icon={Layers}>
          {unlocked ? "View required cards" : "Open missing cards in Collection"}</Link>}
        {!standard && !merchant && reqOk && <Button onPress={() => setShowReq((p) => !p)}>
          {showReq ? "Hide requirements" : unlocked ? "View collection requirements" : `View missing cards (${theme.missingCards.length})`}</Button>}
        {showReq && reqOk && !standard && !merchant && <View style={{ gap: 8 }}>
          <Txt style={{ fontWeight: "800" }}>Game progress</Txt>
          {getThemeGameBreakdown(theme, availability).map((g) => <View key={g.id} style={{ gap: 4 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Txt style={{ fontWeight: "700", fontSize: 14 }}>{g.name}</Txt><Meta>{g.collected} / {g.total}</Meta></View>
            <ProgressBar percent={g.total ? g.collected / g.total * 100 : 0} /></View>)}
          <Txt style={{ fontWeight: "800" }}>Collection breakdown</Txt>
          {breakdown.map(([c, n]) => <View key={c} style={{ flexDirection: "row", justifyContent: "space-between" }}><Meta>{formatCategory(c)}</Meta><Txt style={{ fontWeight: "700", fontSize: 14 }}>{n.collected} / {n.total}</Txt></View>)}
          <Txt style={{ fontWeight: "800" }}>Missing cards ({theme.missingCards.length})</Txt>
          {theme.missingCards.length === 0 ? <Meta>Collection complete!</Meta> : <>
            {theme.missingCards.slice(0, missingLimit).map((c) => <View key={c.id}>
              <Txt style={{ fontWeight: "700", fontSize: 14, lineHeight: 20 }}>{c.name || c.id}</Txt><Meta>{formatCategory(c.category)} · {formatCategory(c.rarity)}</Meta></View>)}
            {missingLimit < theme.missingCards.length && <Button onPress={() => setMissingLimit((p) => p + 20)}>Show more missing cards</Button>}
          </>}
        </View>}
      </Disclosure>

      {equipped ? <View style={{ flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center", minHeight: 44 }}><Check size={18} color={t.accent} /><Txt style={{ color: t.accent, fontWeight: "700" }}>Currently equipped</Txt></View>
        : unlocked ? <Button icon={Palette} onPress={() => onEquip(theme.id)} active>Equip Theme</Button>
        : <Button icon={Lock} disabled>{availability === "unavailable" ? "Eligibility unavailable" : "Theme locked"}</Button>}
    </View>
  </View>;
});

export default function Themes() {
  const { t, library, total, isLoading, error, equippedTheme, equippedThemeName, savedThemePending, preferenceError, getAvailability, equipTheme } = useThemes();
  const params = useLocalSearchParams();
  const previewThemeId = typeof params.preview === "string" ? params.preview : null;
  const [equipError, setEquipError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [game, setGame] = useState("all");
  const [status, setStatus] = useState("all");
  const [rarityFilter, setRarityFilter] = useState("all");
  const [sort, setSort] = useState(DEFAULT_THEME_SORT);
  const [page, setPage] = useState(1);
  const activeFilterCount = [category !== "all", game !== "all", status !== "all", rarityFilter !== "all", sort !== DEFAULT_THEME_SORT].filter(Boolean).length;

  const availabilityById = useMemo(() => new Map(library.map((th) => [th.id, getAvailability(th.id)])), [library, getAvailability]);
  const unlockedCount = useMemo(() => library.filter((th) => availabilityById.get(th.id) === "unlocked").length, [library, availabilityById]);
  const completedDesignCount = useMemo(() => library.filter((th) => hasThemeDesign(th.id)).length, [library]);
  const percentage = total > 0 ? unlockedCount / total * 100 : 0;
  const fullProgress = !isLoading && !error && library.every((th) => availabilityById.get(th.id) !== "unavailable");

  const previewTheme = useMemo(() => library.find((th) => th.id === previewThemeId) || null, [library, previewThemeId]);
  const previewData = previewTheme ? { ...previewTheme, unlocked: availabilityById.get(previewTheme.id) === "unlocked" } : null;
  const currentTheme = library.find((th) => th.id === equippedTheme);

  const openPreview = useCallback((id) => router.setParams({ preview: id }), []);
  const closePreview = () => router.setParams({ preview: undefined });
  const equip = useCallback((id) => {
    try { equipTheme(id); setEquipError(""); } catch (e) { setEquipError(e.message || "Unable to equip theme."); }
  }, [equipTheme]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const order = Object.keys(THEME_CATEGORIES);
    const unavailable = (th) => Number(availabilityById.get(th.id) === "unavailable");
    return library.filter((th) => {
      const g = getThemeGame(th);
      const d = getThemeDesign(th.id);
      const text = [th.name, th.description, th.title, th.requirement.value, getThemeRarity(th).name, d?.subtitle, d?.description, THEME_CATEGORIES[th.category], GAME_NAMES[g]].filter(Boolean).join(" ").toLowerCase();
      const av = availabilityById.get(th.id);
      return (!query || text.includes(query)) && (category === "all" || th.category === category) && (game === "all" || g === game) &&
        (rarityFilter === "all" || getThemeRarity(th).id === rarityFilter) &&
        (status === "all" || (status === "equipped" ? th.id === equippedTheme : status === av));
    }).sort((a, b) => {
      const byName = a.name.localeCompare(b.name, "en-GB");
      const byCategory = order.indexOf(a.category) - order.indexOf(b.category);
      switch (sort) {
        case "rarity": return getThemeTier(b) - getThemeTier(a) || byName;
        case "name": return byName;
        case "closest": return compareClosestThemes(a, b, availabilityById);
        case "least": return unavailable(a) - unavailable(b) || a.percentage - b.percentage || byName;
        case "difficulty": return unavailable(a) - unavailable(b) || a.total - b.total || byName;
        case "game": return (getThemeGame(a) || "").localeCompare(getThemeGame(b) || "") || byCategory || byName;
        default: return byCategory || byName;
      }
    });
  }, [library, search, category, game, status, rarityFilter, sort, equippedTheme, availabilityById]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const change = (setter, v) => { setter(v); setPage(1); };
  const reset = () => { setSearch(""); setCategory("all"); setGame("all"); setStatus("all"); setRarityFilter("all"); setSort(DEFAULT_THEME_SORT); setPage(1); };
  const warn = (msg, role = "alert") => <Txt accessibilityRole={role} style={{ color: "#ffb86b" }}>{msg}</Txt>;

  return <Screen>
    <PageHeader title="Theme Collection" icon={Palette} backTo="/rewards" backLabel="Back to Rewards" description="Discover the kingdoms, complete collections and earn exclusive appearances." />

    <Panel style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View style={{ width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center", backgroundColor: t.elevated, borderWidth: 2, borderColor: t.accent }}><Palette size={30} color={t.accent} /></View>
      <View style={{ flex: 1 }}>
        <Txt secondary style={{ fontSize: 13 }}>Currently equipped</Txt>
        <Txt style={{ fontSize: 18, fontWeight: "800", lineHeight: 24 }}>{equippedThemeName}</Txt>
        {currentTheme && <Txt secondary style={{ fontSize: 13, lineHeight: 18 }}>{getThemeRarity(currentTheme).name} · {getThemeDesign(equippedTheme)?.subtitle || "Equipped appearance"}</Txt>}
      </View>
      {currentTheme && <Button onPress={() => openPreview(equippedTheme)}>Preview</Button>}
    </Panel>

    <Disclosure title="How themes unlock & previews work">
      <View style={{ flexDirection: "row", gap: 10 }}><Lock size={22} color={t.accent} /><View style={{ flex: 1 }}>
        <Txt style={{ fontWeight: "800" }}>Normal Mode Exclusive</Txt>
        <Txt secondary style={{ fontSize: 14 }}>Earnable themes unlock only through your Normal Mode collection. Endless Mode does not count. Once unlocked, themes can be used in either game mode.</Txt></View></View>
      <View style={{ flexDirection: "row", gap: 10 }}><Eye size={22} color={t.accent} /><View style={{ flex: 1 }}>
        <Txt style={{ fontWeight: "800" }}>Preview any theme</Txt>
        <Txt secondary style={{ fontSize: 14 }}>Explore unlocked and locked appearances without changing your equipped theme or saved progress.</Txt>
        <Txt secondary style={{ fontSize: 14 }}>{completedDesignCount} visual designs available to preview.</Txt></View></View>
    </Disclosure>

    {isLoading && <Txt secondary>Loading theme collection...</Txt>}
    {error && warn("Some theme collection data could not be loaded. Available themes are shown below.")}
    {savedThemePending && warn("Your saved appearance is temporarily unavailable. It will be restored if eligibility is confirmed.", "text")}
    {!!equipError && warn(equipError)}
    {!!preferenceError && warn(preferenceError)}

    <Panel>
      <Txt style={{ fontSize: 18, fontWeight: "800" }}>Theme Collection Progress</Txt>
      {fullProgress ? <>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Txt style={{ fontSize: 22, fontWeight: "900" }}>{unlockedCount} / {total}</Txt><Txt style={{ fontSize: 22, fontWeight: "900" }}>{Math.floor(percentage)}%</Txt></View>
        <ProgressBar percent={percentage} height={10} />
        <Txt secondary style={{ fontSize: 13 }}>{total - unlockedCount} themes remaining</Txt>
      </> : <Txt secondary>Full collection progress is currently unavailable. {unlockedCount} themes are confirmed unlocked.</Txt>}
      <Disclosure title="Progress by category" nested>
        {Object.entries(THEME_CATEGORIES).map(([id, name]) => {
          const list = library.filter((th) => th.category === id);
          const un = list.filter((th) => availabilityById.get(th.id) === "unlocked").length;
          const complete = id === "standard" || ((id !== "regional" || (!isLoading && !error)) && list.length > 0 && list.every((th) => availabilityById.get(th.id) !== "unavailable"));
          return <Pressable key={id} accessibilityState={{ selected: category === id }} onPress={() => { reset(); setCategory(category === id ? "all" : id); }}
            style={{ flexDirection: "row", justifyContent: "space-between", minHeight: 44, alignItems: "center", paddingHorizontal: 10, borderRadius: t.radius.medium, borderWidth: 1, borderColor: category === id ? t.accent : t.border }}>
            <Txt>{name}</Txt><Txt style={{ fontWeight: "800" }}>{complete ? `${un} / ${list.length}` : `${un} confirmed`}</Txt></Pressable>;
        })}
      </Disclosure>
    </Panel>

    <View style={{ gap: 8 }}>
      <SearchField value={search} onChange={(v) => change(setSearch, v)} placeholder="Search themes, regions or games" />
      <Segmented label="Theme status" value={status} onChange={(v) => change(setStatus, v)} items={[["all", "All"], ["locked", "Locked"], ["unlocked", "Unlocked"]]} />
      <Disclosure title={"Filters & sort" + (activeFilterCount ? ` (${activeFilterCount} active)` : "")} icon={SlidersHorizontal}>
        <Select label="Category" value={category} onChange={(v) => change(setCategory, v)} options={[{ value: "all", label: "All categories" }, ...Object.entries(THEME_CATEGORIES).map(([id, n]) => ({ value: id, label: n }))]} />
        <Select label="Game" value={game} onChange={(v) => change(setGame, v)} options={[{ value: "all", label: "All games" }, ...Object.entries(GAME_NAMES).map(([id, n]) => ({ value: id, label: n }))]} />
        <Select label="Status" value={status} onChange={(v) => change(setStatus, v)} options={[{ value: "all", label: "All statuses" }, { value: "locked", label: "Locked" }, { value: "unlocked", label: "Unlocked" }, { value: "equipped", label: "Equipped" }, { value: "unavailable", label: "Requirements unavailable" }]} />
        <Select label="Theme rarity" value={rarityFilter} onChange={(v) => change(setRarityFilter, v)} options={[{ value: "all", label: "All rarities" }, ...THEME_RARITIES.map((r) => ({ value: r.id, label: r.name })), { value: "unrated", label: "Unrated" }]} />
        <Select label="Sort by" value={sort} onChange={(v) => change(setSort, v)} options={[{ value: "category", label: "Category" }, { value: "closest", label: "Closest to completion" }, { value: "least", label: "Least progress" },
          { value: "difficulty", label: "Required card count" }, { value: "rarity", label: "Rarity (highest first)" }, { value: "game", label: "Game" }, { value: "name", label: "Name (A–Z)" }]} />
      </Disclosure>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Txt secondary style={{ fontSize: 13, flex: 1 }}>Showing {visible.length} of {filtered.length} matching themes</Txt>
        <Button onPress={reset} style={{ minHeight: 36 }}>Reset filters</Button>
      </View>
    </View>

    {visible.length > 0 ? visible.map((th) => <ThemeCard key={th.id} theme={th} equipped={th.id === equippedTheme} availability={availabilityById.get(th.id)} onEquip={equip} onPreview={openPreview} />)
      : <Txt secondary>{isLoading ? "Loading themes..." : "No themes match your filters."}</Txt>}

    {totalPages > 1 && <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <Button icon={ChevronLeft} disabled={currentPage === 1} onPress={() => setPage(currentPage - 1)}>Previous</Button>
      <Txt>{currentPage} / {totalPages}</Txt>
      <Button disabled={currentPage === totalPages} onPress={() => setPage(currentPage + 1)}>Next</Button>
    </View>}

    {previewThemeId && !previewData && !isLoading && <View style={{ gap: 8 }}><Txt secondary>The requested theme is unavailable.</Txt><Button onPress={closePreview}>Dismiss</Button></View>}
    {previewData && <ThemePreview key={previewData.id} theme={previewData} design={getThemeDesign(previewData.id)} designAvailable={hasThemeDesign(previewData.id)}
      availability={availabilityById.get(previewData.id)} equipped={previewData.id === equippedTheme}
      onEquip={() => { equipTheme(previewData.id); closePreview(); }} onClose={closePreview} />}
  </Screen>;
}
