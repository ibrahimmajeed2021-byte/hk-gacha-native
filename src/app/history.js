import { memo, useMemo, useState } from "react";
import { Share, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { ChevronLeft, ChevronRight, Copy, History, Minus, Share2, TrendingDown, TrendingUp, Trophy } from "lucide-react-native";
import Screen from "../components/Screen";
import PackSectionNav from "../components/PackSectionNav";
import { Segmented, SearchField, Select } from "../components/controls";
import { Button, Disclosure, Link, PageHeader, Panel, Txt } from "../components/ui";
import { useThemes } from "../theme/ThemeProvider";
import { readProgress } from "../web/Hooks/usePacks.js";
import { getPackScore, getRarityRows, RARITY_EMOJI, getCardScore } from "../web/Utils/packScore.js";
import { formatScore } from "../web/Utils/packStatistics.js";
import { MAX_HISTORY } from "../web/Utils/packHistory.js";

const PAGE_SIZE = 12;
const formatDate = (ts) => ts === null ? "Date unavailable" : new Date(ts).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const HistoryCard = memo(function HistoryCard({ record, mode }) {
  const { t } = useThemes();
  const [message, setMessage] = useState("");
  const [showText, setShowText] = useState(false);
  const score = getPackScore(record.cards);
  const rows = getRarityRows(record.cards);
  const newCards = record.cards.filter((c) => c.isNew).length;
  const duplicates = record.cards.length - newCards;
  const endless = mode === "endless";
  const difference = record.previousAverage === null ? null : score - Math.round(record.previousAverage);
  const Icon = difference > 0 ? TrendingUp : difference < 0 ? TrendingDown : Minus;
  const color = difference > 0 ? "#4ade80" : difference < 0 ? "#ff8585" : t.textSecondary;
  const comparison = difference === null ? "No previous recorded average" : difference > 0 ? `+${formatScore(difference)} points above average`
    : difference < 0 ? `${formatScore(difference)} points below average` : "Matches your average";
  const lines = ["Hollow Knight & Silksong Gacha", "", `${endless ? "♾️" : "🕒"} ${endless ? "Endless" : "Normal"} Mode | Pack #${record.packNumber}`, "", ...rows, "", `🏆 Pack Score: ${formatScore(score)}`];
  if (record.isPersonalBest) lines.push("🎉 New Personal Best!");
  if (difference !== null) lines.push(`📊 ${comparison}`);
  lines.push(`✨ New Cards: ${newCards}/${record.cards.length}`, "", "https://hk-gatcha-game.surge.sh");
  const text = lines.join("\n");
  async function copy() {
    try { await Clipboard.setStringAsync(text); setMessage("Pack results copied!"); setShowText(false); }
    catch { setMessage("Copy the results manually below."); setShowText(true); }
  }
  async function share() {
    setMessage("");
    try { await Share.share({ title: "Hollow Knight & Silksong Gacha", message: text }); } catch { await copy(); }
  }
  return <Panel style={{ gap: 10 }}>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
      <View><Txt style={{ fontSize: 20, fontWeight: "800" }} accessibilityRole="header">Pack #{record.packNumber}</Txt><Txt secondary style={{ fontSize: 13 }}>{formatDate(record.openedAt)}</Txt></View>
      <View style={{ alignItems: "flex-end" }}><Txt secondary style={{ fontSize: 12 }}>Pack score</Txt><Txt style={{ fontSize: 24, fontWeight: "900", lineHeight: 30 }}>{formatScore(score)}</Txt></View>
    </View>
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><Icon size={20} color={color} /><Txt style={{ color }}>{comparison}</Txt></View>
    {record.isPersonalBest && <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><Trophy size={18} color="#facc15" /><Txt style={{ color: "#facc15" }}>Personal best at the time</Txt></View>}
    <View style={{ alignItems: "center" }} accessibilityLabel={record.cards.map((c) => c.rarity).join(", ")}>
      {rows.map((r, i) => <Txt key={i} style={{ fontSize: 24, lineHeight: 32 }}>{r}</Txt>)}
    </View>
    <View style={{ flexDirection: "row", justifyContent: "center", gap: 16 }}><Txt style={{ color: "#4ade80", fontWeight: "700" }}>{newCards} new cards</Txt><Txt secondary>{duplicates} duplicates</Txt></View>
    <Disclosure title={`View Cards (${record.cards.length})`} nested>
      <View style={{ gap: 8 }}>
        {record.cards.map((c, i) => <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Txt>{RARITY_EMOJI[c.rarity]}</Txt>
          <View style={{ flex: 1 }}>
            <Txt style={{ fontWeight: "700" }}>{c.name}</Txt>
            <Txt secondary style={{ fontSize: 12, lineHeight: 16, textTransform: "capitalize" }}>{c.rarity} · <Txt style={{ fontSize: 12, lineHeight: 16, color: c.isNew ? "#4ade80" : t.textSecondary }}>{c.isNew ? "New" : "Duplicate"}</Txt></Txt>
          </View>
          <Txt style={{ fontWeight: "800" }}>{getCardScore(c)} pts</Txt>
        </View>)}
      </View>
    </Disclosure>
    <View style={{ flexDirection: "row", gap: 8 }}>
      <Button icon={Share2} onPress={share} style={{ flex: 1 }}>Share Pack</Button>
      <Button icon={Copy} onPress={copy} style={{ flex: 1 }}>Copy</Button>
    </View>
    {!!message && <Txt secondary accessibilityRole="alert">{message}</Txt>}
    {showText && <TextInput value={text} editable={false} multiline selectTextOnFocus accessibilityLabel="Shareable pack results" style={{ color: t.text, backgroundColor: t.elevated, borderRadius: t.radius.medium, padding: 10, borderWidth: 1, borderColor: t.border }} />}
  </Panel>;
});

function HistoryList({ mode }) {
  const { t } = useThemes();
  const [progress] = useState(() => readProgress(mode));
  const [sort, setSort] = useState("newest");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const history = progress.packHistory;
  const sorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const r = history.filter((rec) => !q || ("pack #" + rec.packNumber).includes(q) || String(rec.packNumber) === q || rec.cards.some((c) => c.name.toLowerCase().includes(q)));
    r.sort((a, b) => {
      switch (sort) {
        case "oldest": return a.packNumber - b.packNumber;
        case "highest": return getPackScore(b.cards) - getPackScore(a.cards) || b.packNumber - a.packNumber;
        case "lowest": return getPackScore(a.cards) - getPackScore(b.cards) || b.packNumber - a.packNumber;
        default: return b.packNumber - a.packNumber;
      }
    });
    return r;
  }, [history, sort, search]);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const start = (page - 1) * PAGE_SIZE;
  const visible = sorted.slice(start, start + PAGE_SIZE);

  if (history.length === 0) return <Panel style={{ alignItems: "center", paddingVertical: 28 }}>
    <History size={48} color={t.accent} />
    <Txt style={{ fontSize: 22, fontWeight: "800" }} accessibilityRole="header">No Pack History Yet</Txt>
    <Txt secondary>Complete a pack to start recording your history.</Txt>
    <Link to={mode === "endless" ? "/endless" : "/packs"} style={{ alignSelf: "stretch" }}>Open Packs</Link>
  </Panel>;

  return <>
    <Panel style={{ gap: 10 }}>
      <View><Txt style={{ fontWeight: "800" }}>{history.length.toLocaleString("en-GB")} Recorded Packs</Txt><Txt secondary style={{ fontSize: 13 }}>Stores up to {MAX_HISTORY} recent completed packs.</Txt></View>
      <SearchField value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Pack number or card name" />
      <Select label="Sort by" value={sort} onChange={(v) => { setSort(v); setPage(1); }} options={[
        { value: "newest", label: "Newest First" }, { value: "oldest", label: "Oldest First" }, { value: "highest", label: "Highest Score" }, { value: "lowest", label: "Lowest Score" }]} />
      <Txt secondary style={{ fontSize: 13 }}>{sorted.length ? `Showing ${start + 1}–${start + visible.length} of ${sorted.length} matching packs` : "No matching packs"}</Txt>
    </Panel>
    {sorted.length === 0 && <Txt secondary>No packs match your search.</Txt>}
    {visible.map((rec) => <HistoryCard key={rec.packNumber} record={rec} mode={mode} />)}
    {totalPages > 1 && <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Button icon={ChevronLeft} disabled={page === 1} onPress={() => setPage((p) => p - 1)} style={{ flex: 1 }}>Previous</Button>
      <Txt secondary style={{ fontSize: 13 }}>Page {page} of {totalPages}</Txt>
      <Button icon={ChevronRight} disabled={page === totalPages} onPress={() => setPage((p) => p + 1)} style={{ flex: 1 }}>Next</Button>
    </View>}
  </>;
}

export default function PackHistory() {
  const params = useLocalSearchParams();
  const mode = params.mode === "endless" ? "endless" : "normal";
  return <Screen>
    <PageHeader title="Pack History" icon={History} backTo={mode === "endless" ? "/endless" : "/packs"} backLabel="Back to Packs"
      description="Revisit your previous packs, compare scores and share your favourite pulls." />
    <PackSectionNav mode={mode} />
    <Segmented label="Mode" value={mode} onChange={(m) => router.setParams({ mode: m })} items={[["normal", "Normal"], ["endless", "Endless"]]} />
    <HistoryList key={mode} mode={mode} />
  </Screen>;
}
