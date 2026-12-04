import { useEffect, useState } from "react";
import { Share, TextInput, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { ChartColumn, Copy, Share2, Trophy } from "lucide-react-native";
import { getAverageScore, formatScore } from "../web/Utils/packStatistics.js";
import { RARITY_POINTS, RARITY_EMOJI, getRarityRows, getPersonalBestScore } from "../web/Utils/packScore.js";
import { RARITY_IDS, createRarityStats, getTotalPulls, getPlayerRate, formatRate } from "../web/Utils/rarityStatistics.js";
import { Button, Disclosure, Panel, ProgressBar, Txt } from "./ui";
import { useThemes } from "../theme/ThemeProvider";

const RARITY_COLOURS = { common: "#ffffff", uncommon: "#4ade80", rare: "#60a5fa", epic: "#c084fc", legendary: "#facc15", mythic: "#ff8585" };

function Tile({ value, label, color }) {
  const { t } = useThemes();
  return <View style={{ flex: 1, alignItems: "center", padding: 10, backgroundColor: t.elevated, borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border }}>
    <Txt style={{ fontSize: 20, fontWeight: "800", color }}>{value}</Txt>
    <Txt secondary style={{ fontSize: 12, lineHeight: 16, textAlign: "center" }}>{label}</Txt>
  </View>;
}

export function PersonalBest({ progress, endless }) {
  const { t } = useThemes();
  const [message, setMessage] = useState("");
  const [showText, setShowText] = useState(false);
  useEffect(() => { setMessage(""); setShowText(false); }, [endless]);

  const record = progress.personalBest;
  const stats = progress.scoreStats;
  const average = getAverageScore(stats);
  const mode = endless ? "Endless" : "Normal";
  const emoji = endless ? "♾️" : "🕒";

  if (!record) return <Panel>
    <Trophy size={36} color={t.accent} />
    <Txt style={{ fontSize: 20, fontWeight: "800" }}>Pack Statistics</Txt>
    <Txt secondary>{mode} Mode</Txt>
    <Txt secondary>Reveal all the cards in a pack to set your first personal best.</Txt>
  </Panel>;

  const score = getPersonalBestScore(record);
  const rows = getRarityRows(record.rarities.map((rarity) => ({ rarity })));
  const shareText = [
    "Hollow Knight & Silksong Gacha", "",
    `${emoji} ${mode} Mode | Pack #${record.packNumber}`, "",
    ...rows, "",
    `🏆 Personal Best: ${score.toLocaleString("en-GB")}`, "",
    "https://hk-gatcha-game.surge.sh",
  ].join("\n");

  async function copy() {
    try { await Clipboard.setStringAsync(shareText); setMessage("Personal best copied!"); setShowText(false); }
    catch { setMessage("Copy your personal best manually."); setShowText(true); }
  }
  async function share() {
    setMessage("");
    try { await Share.share({ title: "My Personal Best Pack", message: shareText }); }
    catch { await copy(); }
  }

  return <Panel>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Trophy size={28} color={t.accent} /><Txt style={{ fontSize: 20, fontWeight: "800" }}>Pack Statistics</Txt>
    </View>
    <Txt secondary>{emoji} {mode} Mode</Txt>
    <View style={{ flexDirection: "row", gap: 8 }}>
      <Tile value={formatScore(average)} label="Average Score" />
      <Tile value={formatScore(score)} label="Best Score" color="#4ade80" />
      <Tile value={formatScore(stats?.worstScore)} label="Worst Score" color="#ff8585" />
    </View>
    <Txt secondary style={{ fontSize: 13 }}>Based on {stats?.count || 0} recorded completed{stats?.count === 1 ? " pack" : " packs"}</Txt>
    <View style={{ height: 1, backgroundColor: t.border }} />
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
      <Trophy size={22} color={t.accent} /><Txt style={{ fontWeight: "800" }}>Personal Best · Pack #{record.packNumber}</Txt>
    </View>
    <View accessibilityLabel={record.rarities.join(", ")}>
      {rows.map((row, i) => <Txt key={i} style={{ fontSize: 22, lineHeight: 30 }}>{row}</Txt>)}
    </View>
    <View style={{ flexDirection: "row", gap: 8 }}>
      <Button icon={Share2} onPress={share} style={{ flex: 1 }}>Share</Button>
      <Button icon={Copy} onPress={copy} style={{ flex: 1 }}>Copy</Button>
    </View>
    {!!message && <Txt secondary accessibilityRole="alert">{message}</Txt>}
    {showText && <TextInput value={shareText} editable={false} multiline selectTextOnFocus
      style={{ color: t.text, backgroundColor: t.elevated, borderRadius: t.radius.medium, padding: 10, borderWidth: 1, borderColor: t.border }} />}
  </Panel>;
}

export function PackScoreGuide() {
  const { t } = useThemes();
  const points = Object.values(RARITY_POINTS);
  const min = Math.min(...points) * 8;
  const max = Math.max(...points) * 8;
  const row = { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderColor: t.border };
  return <View style={{ gap: 12 }}>
    <Txt secondary>Your pack score is the combined point value of all eight cards in a completed pack. Higher rarities are worth more points.</Txt>
    <View>
      <View style={row}><Txt style={{ fontWeight: "700" }}>Rarity</Txt><Txt style={{ fontWeight: "700" }}>Points per Card</Txt></View>
      {Object.entries(RARITY_POINTS).map(([rarity, p]) => <View key={rarity} style={row}>
        <Txt style={{ textTransform: "capitalize" }}>{RARITY_EMOJI[rarity]} {rarity}</Txt><Txt>{p}</Txt>
      </View>)}
    </View>
    <View style={{ flexDirection: "row", gap: 8 }}>
      <Tile value={String(min)} label="Minimum Score" />
      <Tile value={max.toLocaleString("en-GB")} label="Maximum Score" />
    </View>
    <Txt secondary>Duplicate cards earn the same points as newly discovered cards.</Txt>
    <Txt secondary>Normal and Endless personal bests are recorded separately. Pack scores do not affect drop rates or pack regeneration.</Txt>
  </View>;
}

export function RarityStatistics({ progress, rarities, adjustedRarities, endless }) {
  const { t } = useThemes();
  const stats = progress.rarityStats || createRarityStats();
  const total = getTotalPulls(stats);
  const mode = endless ? "Endless" : "Normal";
  return <Disclosure title="Lifetime Rarity Statistics" icon={ChartColumn}>
    <Txt secondary>{endless ? "♾️" : "🕒"} {mode} Mode</Txt>
    <View style={{ flexDirection: "row", gap: 8 }}>
      <Tile value={total.toLocaleString("en-GB")} label="Total Recorded Pulls" />
      <Tile value={stats.mythic.toLocaleString("en-GB")} label="Mythics Pulled" color="#ff8585" />
    </View>
    {total === 0 && <Txt secondary>Reveal cards to start tracking your rarity statistics.</Txt>}
    {RARITY_IDS.map((rarity) => {
      const colour = RARITY_COLOURS[rarity];
      const original = rarities.find((i) => i.id === rarity)?.probability;
      const adjusted = adjustedRarities.find((i) => i.id === rarity)?.probability;
      const player = getPlayerRate(stats, rarity);
      return <View key={rarity} style={{ gap: 8, padding: 12, backgroundColor: t.elevated, borderRadius: t.radius.medium, borderWidth: 1, borderColor: colour }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Txt style={{ fontWeight: "800", textTransform: "capitalize" }}>{RARITY_EMOJI[rarity]} {rarity}</Txt>
          <Txt style={{ fontWeight: "800" }}>{stats[rarity].toLocaleString("en-GB")} pulled</Txt>
        </View>
        <ProgressBar percent={(player ?? 0) * 100} color={colour} />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Tile value={formatRate(original)} label="Original" />
          <Tile value={formatRate(adjusted)} label="Adjusted" />
          <Tile value={formatRate(player)} label="Player Rate" color={colour} />
        </View>
      </View>;
    })}
    <Txt secondary><Txt style={{ fontWeight: "700" }}>Original:</Txt> The current default drop rates.</Txt>
    <Txt secondary><Txt style={{ fontWeight: "700" }}>Adjusted:</Txt> Your current drop rates based on collection completion.</Txt>
    <Txt secondary><Txt style={{ fontWeight: "700" }}>Player Rate:</Txt> The actual rarity percentages of your recorded card pulls.</Txt>
    <Txt secondary style={{ fontSize: 13 }}>Statistics include duplicate cards and revealed cards from unfinished packs. Normal and Endless statistics are recorded separately.</Txt>
    <Txt secondary style={{ fontSize: 13 }}>Player rates include past recorded pulls at their original rarity, including before v1.13.0. Current collection rarities and new drop rates can differ. Older unrecorded pulls are not included.</Txt>
  </Disclosure>;
}
