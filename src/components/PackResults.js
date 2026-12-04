import { useMemo, useState } from "react";
import { Share, TextInput, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Clock, Coins, Copy, History, Infinity as InfinityIcon, Layers, LibraryBig, Minus, Palette, Share2, TrendingDown, TrendingUp, Trophy } from "lucide-react-native";
import { incomeTierAt } from "../web/Utils/geoProgression.js";
import { GEO_SHOP_ENABLED } from "../web/Config/geoShop.js";
import { getCardScore, getPackScore, getPersonalBestScore, getRarityRows } from "../web/Utils/packScore.js";
import { formatScore, getPackComparison } from "../web/Utils/packStatistics.js";
import { Button, Link, Panel, ProgressBar, Txt } from "./ui";
import { useThemes } from "../theme/ThemeProvider";

const Stat = ({ value, label, color }) => {
  const { t } = useThemes();
  return <View style={{ flex: 1, alignItems: "center", padding: 10, backgroundColor: t.elevated, borderRadius: t.radius.medium }}>
    <Txt style={{ fontSize: 24, fontWeight: "800", color }}>{value}</Txt><Txt secondary style={{ fontSize: 13 }}>{label}</Txt>
  </View>;
};

export default function PackResults({ progress, endless, cards, rarityConfig, rewards = [], onNextPack, canOpenNext = false }) {
  const { t } = useThemes();
  const [message, setMessage] = useState("");
  const [showText, setShowText] = useState(false);
  const pack = progress.pack;
  const score = getPackScore(pack);
  const rows = getRarityRows(pack);
  const comparison = getPackComparison(progress);
  const difference = comparison?.difference;
  const CmpIcon = difference > 0 ? TrendingUp : difference < 0 ? TrendingDown : Minus;
  const cmpColor = difference > 0 ? "#4ade80" : difference < 0 ? "#ff8585" : t.textSecondary;
  const isBest = progress.personalBest?.packNumber === progress.packsOpened;
  const newCards = progress.newIndexes.length;
  const duplicates = pack.length - newCards;
  const bestPull = pack.reduce((b, c) => !b || getCardScore(c) > getCardScore(b) ? c : b, null);
  const bestRarity = rarityConfig?.rarities?.find((r) => r.id === bestPull?.rarity);
  const pbScore = getPersonalBestScore(progress.personalBest);
  const mode = endless ? "Endless" : "Normal";
  const emoji = endless ? "♾️" : "🕒";
  const ModeIcon = endless ? InfinityIcon : Clock;
  const catalogIds = useMemo(() => new Set((Array.isArray(cards) ? cards : []).filter((c) => c?.id).map((c) => c.id)), [cards]);
  const collectedCount = useMemo(() => [...new Set(progress.collectedIds)].filter((id) => catalogIds.has(id)).length, [progress.collectedIds, catalogIds]);
  const total = catalogIds.size;
  const completion = total > 0 ? ((collectedCount / total) * 100).toFixed(1) : null;
  const gained = progress.newIndexes.filter((i) => catalogIds.has(pack[i]?.id)).length;
  const gainedPct = total ? ((gained / total) * 100).toFixed(2) : null;

  const lines = ["Hollow Knight & Silksong Gacha", "", `${emoji} ${mode} Mode | Pack #${progress.packsOpened}`, "", ...rows, "", `🏆 Pack Score: ${score.toLocaleString("en-GB")}`];
  if (isBest) lines.push("🎉 New Personal Best!");
  lines.push(`✨ New Cards: ${newCards}/${pack.length}`);
  if (completion !== null) lines.push(`📚 Collection: ${collectedCount}/${total} (${completion}%)`);
  lines.push("", "https://hk-gatcha-game.surge.sh");
  const shareText = lines.join("\n");

  async function copy() {
    try { await Clipboard.setStringAsync(shareText); setMessage("Results copied to clipboard!"); setShowText(false); }
    catch { setMessage("Copy your results manually below."); setShowText(true); }
  }
  async function share() {
    setMessage("");
    try { await Share.share({ title: "Hollow Knight & Silksong Gacha", message: shareText }); } catch { await copy(); }
  }
  const reward = progress.geo?.lastPackReward;
  const center = { alignItems: "center", gap: 4 };

  return <Panel style={{ gap: 14 }}>
    <View style={center}>
      <Trophy size={40} color={t.accent} />
      <Txt style={{ fontSize: 26, fontWeight: "800" }} accessibilityRole="header">Pack Complete!</Txt>
      <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><ModeIcon size={18} color={t.accent} /><Txt style={{ fontWeight: "800" }}>{mode} Mode</Txt></View>
      <Txt secondary>Pack #{progress.packsOpened}</Txt>
    </View>
    <View style={center}>
      <Txt style={{ fontSize: 48, fontWeight: "900", lineHeight: 56 }}>{score.toLocaleString("en-GB")}</Txt>
      <Txt secondary>Pack Score</Txt>
      {pbScore > 0 && <Txt secondary style={{ fontSize: 13 }}>Personal best: {formatScore(pbScore)} points</Txt>}
      {comparison ? <>
        <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
          <CmpIcon size={22} color={cmpColor} />
          <Txt style={{ color: cmpColor, fontWeight: "700" }}>{difference > 0 ? `+${formatScore(difference)} points above your average` : difference < 0 ? `${formatScore(difference)} points below your average` : "About equal to your average"}</Txt>
        </View>
        <Txt secondary style={{ fontSize: 13 }}>Previous average: {formatScore(comparison.average)} points</Txt>
      </> : <Txt secondary style={{ fontSize: 13 }}>No previous recorded average yet.</Txt>}
    </View>

    {GEO_SHOP_ENABLED && !endless && reward?.sequence === progress.packsOpened && <View style={{ gap: 6, padding: 12, backgroundColor: t.elevated, borderRadius: t.radius.medium }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><Coins size={24} color={t.accent} /><Txt style={{ fontWeight: "800" }}>+{reward.amount.toLocaleString("en-GB")} Geo</Txt></View>
      <Txt secondary>Pack score reward{reward.incomeTier !== undefined && ` · ${incomeTierAt(reward.incomeTier)?.scorePerGeo} points / Geo before bonuses`} · Wallet: {progress.geo.balance.toLocaleString("en-GB")} Geo</Txt>
      <Link to="/shop">Visit Geo Shop</Link>
    </View>}

    {isBest && <View style={{ flexDirection: "row", gap: 8, justifyContent: "center", alignItems: "center", padding: 10, borderRadius: t.radius.medium, borderWidth: 1, borderColor: "#facc15" }}>
      <Trophy size={22} color="#facc15" /><Txt style={{ color: "#facc15", fontWeight: "800" }}>New Personal Best!</Txt>
    </View>}

    <View style={center} accessibilityLabel={pack.map((c) => c.rarity).join(", ")}>
      {rows.map((r, i) => <Txt key={i} style={{ fontSize: 26, lineHeight: 34 }}>{r}</Txt>)}
    </View>
    <View style={{ flexDirection: "row", gap: 8 }}><Stat value={newCards} label="New Cards" color="#4ade80" /><Stat value={duplicates} label="Duplicates" /></View>

    {bestPull && <View style={{ padding: 12, borderRadius: t.radius.medium, borderWidth: 1, borderColor: bestRarity?.color || t.accent, backgroundColor: t.elevated, alignItems: "center" }}>
      <Txt secondary style={{ fontSize: 13 }}>Best pull · Highest rarity</Txt>
      <Txt style={{ fontWeight: "800", fontSize: 18, textAlign: "center" }}>{bestPull.name}</Txt>
      <Txt style={{ color: bestRarity?.color }}>{bestRarity?.name || bestPull.rarity}</Txt>
    </View>}

    {rewards.length > 0 && <View style={{ gap: 8 }}>
      <Txt style={{ fontWeight: "800", fontSize: 18 }}>Unlocked this pack</Txt>
      {rewards.map((r) => <View key={r.id} style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Trophy size={18} color={t.accent} />
        <Txt style={{ flex: 1 }}>{r.name}{Number.isSafeInteger(r.geoEarned) && r.geoEarned > 0 && <Txt style={{ fontWeight: "800" }}> · +{r.geoEarned.toLocaleString("en-GB")} Geo</Txt>}</Txt>
        {r.themeName && <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}><Palette size={16} color={t.accent} /><Txt>{r.themeName}</Txt></View>}
      </View>)}
    </View>}

    {completion !== null && <View style={{ gap: 6, alignItems: "center", padding: 12, backgroundColor: t.elevated, borderRadius: t.radius.medium }}>
      <Txt secondary>Collection Completion</Txt>
      <Txt secondary style={{ fontSize: 13, textAlign: "center" }}>+{gained} unique {gained === 1 ? "card" : "cards"} · +{gainedPct} percentage points</Txt>
      <Txt style={{ fontSize: 28, fontWeight: "800" }}>{completion}%</Txt>
      <View style={{ alignSelf: "stretch" }}><ProgressBar percent={(collectedCount / total) * 100} height={10} /></View>
      <Txt secondary>{collectedCount} / {total} cards</Txt>
    </View>}

    {onNextPack && <View style={{ gap: 8 }}>
      <Button icon={Layers} onPress={onNextPack} disabled={!canOpenNext}>Open Next Pack</Button>
      <Link to={`/collection?mode=${endless ? "endless" : "normal"}`} icon={LibraryBig}>View Collection</Link>
    </View>}
    <View style={{ flexDirection: "row", gap: 8 }}>
      <Button icon={Share2} onPress={share} style={{ flex: 1 }}>Share</Button>
      <Button icon={Copy} onPress={copy} style={{ flex: 1 }}>Copy</Button>
    </View>
    <Link to={`/history?mode=${endless ? "endless" : "normal"}`} icon={History}>View Pack History</Link>
    {!!message && <Txt secondary accessibilityRole="alert">{message}</Txt>}
    {showText && <TextInput value={shareText} editable={false} multiline selectTextOnFocus style={{ color: t.text, backgroundColor: t.elevated, borderRadius: t.radius.medium, padding: 10, borderWidth: 1, borderColor: t.border }} />}
  </Panel>;
}
