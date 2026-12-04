import { useMemo, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { ArrowUp, CheckCircle, ChevronRight, LayoutGrid, Lock, Palette, SlidersHorizontal, Trophy, X } from "lucide-react-native";
import Screen from "../components/Screen";
import AchievementGeoReward from "../components/AchievementGeoReward";
import { Select, SearchField, Segmented } from "../components/controls";
import { Button, Disclosure, Link, PageHeader, Panel, ProgressBar, Txt } from "../components/ui";
import { useThemes } from "../theme/ThemeProvider";
import useRewardAchievements from "../web/Hooks/useRewardAchievements.js";
import { rewardSummary } from "../web/Utils/rewardPresentation.js";
import { ACHIEVEMENT_RARITIES, ACHIEVEMENT_CATEGORIES, getAchievementCategory, filterAndSortAchievements } from "../web/Utils/achievements.js";

const PAGE_SIZE = 24;
const q = (o) => new URLSearchParams(o).toString();

export default function Achievements() {
  const { t } = useThemes();
  const { progress, achievements, cardsLoading, cardsError, themesLoading, themesError, completeData } = useRewardAchievements();
  const [status, setStatus] = useState("all");
  const [rarity, setRarity] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("closest");
  const [search, setSearch] = useState("");
  const [limits, setLimits] = useState({ locked: PAGE_SIZE, unlocked: PAGE_SIZE });
  const scrollRef = useRef(null);
  const filtersY = useRef(0);
  const resetLimits = () => setLimits({ locked: PAGE_SIZE, unlocked: PAGE_SIZE });
  const change = (setter, v) => { setter(v); resetLimits(); };
  const filterCount = Number(category !== "all") + Number(rarity !== "all") + Number(sort !== "closest");
  const visible = useMemo(() => filterAndSortAchievements(achievements, { status, rarity, category, sort, search }), [achievements, status, rarity, category, sort, search]);
  const locked = visible.filter((a) => !a.unlocked);
  const unlocked = visible.filter((a) => a.unlocked);
  const summary = rewardSummary(achievements, (a) => a.unlocked, (a) => a.requirementsAvailable !== false, completeData);
  const unlockedCount = summary.unlocked;
  const percentage = summary.percentage === null ? null : Math.floor(summary.percentage);
  const categoryCounts = useMemo(() => Object.entries(ACHIEVEMENT_CATEGORIES).map(([id, name]) => {
    const items = achievements.filter((a) => getAchievementCategory(a) === id);
    return { id, name, ...rewardSummary(items, (a) => a.unlocked, (a) => a.requirementsAvailable !== false, completeData || !["completion", "regional", "unique-rarity"].includes(id)) };
  }), [achievements, completeData]);
  const reset = () => { setSearch(""); setStatus("all"); setCategory("all"); setRarity("all"); setSort("closest"); resetLimits(); };
  const toFilters = () => scrollRef.current?.scrollTo({ y: Math.max(0, filtersY.current - 8), animated: true });
  const groups = [{ id: "locked", title: "In Progress & Locked", items: locked }, { id: "unlocked", title: "Unlocked", items: unlocked }];
  const chip = (label, off, a11y) => <Pressable key={label} onPress={off} accessibilityLabel={a11y} style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, minHeight: 36, borderRadius: 18, borderWidth: 1, borderColor: t.accent, backgroundColor: t.surface }}>
    <Txt style={{ fontSize: 13 }}>{label}</Txt><X size={16} color={t.accent} /></Pressable>;
  const linkStyle = { justifyContent: "space-between" };

  return <Screen scrollRef={scrollRef}>
    <PageHeader title="Achievements" icon={Trophy} backTo="/rewards" backLabel="Back to Rewards" description="Complete challenges and earn achievements." />
    <Disclosure title="Normal Mode Exclusive" icon={Lock}><Txt secondary>Achievements can only be earned in Normal Mode. Progress made in Endless Mode does not count.</Txt></Disclosure>
    {cardsError && <Txt accessibilityRole="alert" style={{ color: "#ff8585" }}>Collection completion requirements could not be loaded. Other achievements remain available.</Txt>}
    {themesLoading && <Txt secondary>Loading regional achievements...</Txt>}
    {themesError && <Txt accessibilityRole="alert" style={{ color: "#ff8585" }}>Regional achievements are currently unavailable. Other achievements remain available.</Txt>}

    <Panel>
      <Txt style={{ fontSize: 18, fontWeight: "800" }}>Achievement Progress</Txt>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Txt style={{ fontSize: 22, fontWeight: "900" }}>{unlockedCount}{summary.total !== null ? " / " + summary.total : " confirmed"}</Txt>
        {percentage !== null && <Txt style={{ fontSize: 22, fontWeight: "900" }}>{percentage}%</Txt>}
      </View>
      {percentage !== null && <ProgressBar percent={percentage} height={10} />}
      <Txt secondary style={{ fontSize: 13 }}>{summary.total !== null ? summary.total - unlockedCount + " achievements remaining" : "Full achievement progress is temporarily unavailable."}</Txt>
    </Panel>

    <Disclosure title="Browse achievement categories" icon={LayoutGrid}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {categoryCounts.map((c) => <Pressable key={c.id} accessibilityState={{ selected: category === c.id }} onPress={() => { setCategory(category === c.id ? "all" : c.id); setStatus("all"); setRarity("all"); setSearch(""); resetLimits(); }}
          style={{ flexGrow: 1, flexBasis: "47%", gap: 4, padding: 10, borderRadius: t.radius.medium, borderWidth: 1, borderColor: category === c.id ? t.accent : t.border, backgroundColor: t.surface }}>
          <Txt style={{ fontWeight: "800" }}>{c.name}</Txt>
          <Txt secondary style={{ fontSize: 13 }}>{c.unlocked}{c.total !== null ? " / " + c.total : " confirmed"}</Txt>
          {c.total !== null && <ProgressBar percent={c.total ? c.unlocked / c.total * 100 : 0} />}
        </Pressable>)}
      </View>
    </Disclosure>

    <View style={{ gap: 8 }} onLayout={(e) => { filtersY.current = e.nativeEvent.layout.y; }}>
      <SearchField value={search} onChange={(v) => change(setSearch, v)} placeholder="Search achievements…" />
      <Segmented label="Achievement status" value={status} onChange={(v) => change(setStatus, v)} items={[["all", "All"], ["locked", "Locked"], ["unlocked", "Unlocked"]]} />
      <Disclosure title={"Filters & sorting" + (filterCount ? " (" + filterCount + ")" : "")} icon={SlidersHorizontal}>
        <View style={{ gap: 8 }}>
          <Select label="Category" value={category} onChange={(v) => change(setCategory, v)} options={[{ value: "all", label: "All categories" }, ...Object.entries(ACHIEVEMENT_CATEGORIES).map(([id, name]) => ({ value: id, label: name }))]} />
          <Select label="Rarity" value={rarity} onChange={(v) => change(setRarity, v)} options={[{ value: "all", label: "All rarities" }, ...Object.entries(ACHIEVEMENT_RARITIES).map(([id, i]) => ({ value: id, label: i.name }))]} />
          <Select label="Sort by" value={sort} onChange={(v) => change(setSort, v)} options={[{ value: "closest", label: "Closest to completion" }, { value: "category", label: "Category, then rarity" },
            { value: "rarity", label: "Rarity (Common to Mythic)" }, { value: "least", label: "Least progress" }, { value: "name", label: "Name (A–Z)" }]} />
        </View>
      </Disclosure>
      {(category !== "all" || rarity !== "all" || sort !== "closest") && <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {category !== "all" && chip(ACHIEVEMENT_CATEGORIES[category], () => change(setCategory, "all"), "Remove achievement category filter")}
        {rarity !== "all" && chip(ACHIEVEMENT_RARITIES[rarity].name, () => change(setRarity, "all"), "Remove achievement rarity filter")}
        {sort !== "closest" && chip("Reset sorting", () => change(setSort, "closest"), "Reset sorting")}
      </View>}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Txt secondary style={{ fontSize: 13 }}>{visible.length} matching · {achievements.length} achievements</Txt>
        <Button onPress={reset} style={{ minHeight: 36 }}>Reset filters</Button>
      </View>
    </View>

    {!visible.length && <Txt secondary>No achievements match your filters.</Txt>}

    {groups.filter((g) => g.items.length > 0).map((g) => <View key={g.id} style={{ gap: 10 }}>
      <Txt accessibilityRole="header" style={{ fontSize: 20, fontWeight: "800" }}>{g.title} ({g.items.length})</Txt>
      {g.items.slice(0, limits[g.id]).map((a) => {
        const r = ACHIEVEMENT_RARITIES[a.rarity];
        const unavailable = a.requirementsAvailable === false;
        return <View key={a.id} style={{ gap: 10, padding: 14, borderRadius: t.radius.large, borderWidth: 1, borderColor: a.unlocked ? r.color : t.border, backgroundColor: t.panel, opacity: a.unlocked ? 1 : 0.92 }}>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: r.color, alignItems: "center", justifyContent: "center" }}>
              {a.unlocked ? <Trophy size={26} color={r.color} /> : <Lock size={24} color={t.textSecondary} />}
            </View>
            <View style={{ flex: 1 }}>
              <Txt style={{ fontWeight: "800", fontSize: 17, lineHeight: 22 }}>{a.name}</Txt>
              <Txt secondary style={{ fontSize: 14, lineHeight: 20 }}>{a.description}</Txt>
              <Txt style={{ color: r.color, fontSize: 13, lineHeight: 18, fontWeight: "700" }}>{r.name} · <Txt secondary style={{ fontSize: 13, lineHeight: 18 }}>{ACHIEVEMENT_CATEGORIES[getAchievementCategory(a)]}</Txt></Txt>
            </View>
          </View>
          <AchievementGeoReward achievement={a} geo={progress.geo} />
          {a.themeName && <Disclosure title={(a.unlocked ? "Theme unlocked: " : "Unlocks theme: ") + a.themeName} icon={Palette} nested>
            <View style={{ gap: 8 }}>
              {a.themeId && <Link to={"/themes?" + q({ preview: a.themeId })} chevron style={linkStyle}>Preview theme</Link>}
              {a.themeId && a.type !== "geo-shop" && a.requirementsAvailable !== false && (!a.unlocked || a.previouslyEarned) &&
                <Link to={"/collection?" + q({ mode: "normal", theme: a.themeId, status: "missing" })} chevron style={linkStyle}>Missing cards</Link>}
              {a.type === "geo-shop" && <Link to="/shop" chevron style={linkStyle}>Visit Geo Shop</Link>}
            </View>
          </Disclosure>}
          <ProgressBar percent={a.percentage} color={a.unlocked ? r.color : undefined} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Txt secondary style={{ fontSize: 13 }}>{unavailable ? (cardsLoading ? "Loading requirements..." : "Requirements unavailable")
              : `${Math.min(a.current, a.target).toLocaleString("en-GB")} / ${a.target.toLocaleString("en-GB")}`}</Txt>
            {a.unlocked ? <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}><CheckCircle size={16} color="#4ade80" /><Txt style={{ color: "#4ade80", fontSize: 13 }}>{a.previouslyEarned ? "Previously earned" : "Unlocked"}</Txt></View>
              : <Txt secondary style={{ fontSize: 13 }}>{unavailable ? "Unavailable" : Math.floor(a.percentage) + "% · Locked"}</Txt>}
          </View>
        </View>;
      })}
      {g.items.length > limits[g.id] && <Button onPress={() => setLimits((o) => ({ ...o, [g.id]: o[g.id] + PAGE_SIZE }))}>Show more {g.id} ({g.items.length - limits[g.id]} remaining)</Button>}
      <Button icon={ArrowUp} onPress={toFilters}>Back to filters</Button>
    </View>)}
  </Screen>;
}
