import { useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { CheckCircle, Crown, Eye, Gem, Home, Lamp, Layers, Lock, Package, Palette, Settings, Sparkles, Trophy, X } from "lucide-react-native";
import { Link, ProgressBar, Txt, Panel, headingStyle } from "./ui";
import { ArtLayer, Backdrop, GameArt } from "./art";
import { ThemeScope, useThemes } from "../theme/ThemeProvider";
import { getThemeDesign, hasThemeDesign } from "../web/Themes/ThemeDesigns.js";
import { getArtisticStyle, getThemeTier } from "../web/Themes/ArtisticTheme.js";
import { getThemeRarity } from "../web/Themes/ThemeRarity.js";
import { REGIONAL_SCENES } from "../web/Themes/RegionalArtwork.js";
import { getThemeGameBreakdown } from "../web/Utils/rewardPresentation.js";

export const DESIGN_ICONS = { palette: Palette, eye: Eye, lantern: Lamp, crown: Crown, gem: Gem, sparkles: Sparkles };
const NAV = [["Home", Home], ["Packs", Package], ["Collection", Layers], ["Rewards", Trophy], ["Settings", Settings]];
const q = (o) => new URLSearchParams(o).toString();

function Action({ children, onPress, disabled, icon: Icon, style }) {
  const { t } = useThemes();
  return <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={({ pressed }) => [{
    minHeight: 44, paddingHorizontal: 14, borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border, flexDirection: "row",
    alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: pressed ? t.buttonHover : t.button, opacity: disabled ? 0.55 : 1 }, style]}>
    {Icon && <Icon size={18} color={t.buttonText} />}<Txt style={{ color: t.buttonText, fontWeight: "700" }}>{children}</Txt>
  </Pressable>;
}

function Body({ theme, design, designAvailable, availability, equipped, onEquip, onClose }) {
  const { t, art, kit, artThemeId } = useThemes();
  const [page, setPage] = useState("Home");
  const [revealed, setRevealed] = useState([]);
  const [err, setErr] = useState("");
  const d = design || getThemeDesign(theme.id);
  const hasDesign = theme.category === "standard" || designAvailable || hasThemeDesign(theme.id);
  const Icon = DESIGN_ICONS[d?.emblem] || Crown;
  const tier = getThemeTier(theme);
  const rarity = getThemeRarity(theme);
  const available = availability === "unlocked" || availability === "locked";
  const breakdown = getThemeGameBreakdown(theme, availability);
  const merchant = theme.requirement.type === "merchant";
  const tryEquip = () => {
    if (availability !== "unlocked" || equipped || !onEquip) return;
    try { onEquip(); } catch (e) { setErr(e.message || "Unable to equip theme."); }
  };
  const box = { overflow: "hidden", backgroundColor: t.panel, borderColor: t.border, borderWidth: 1, borderRadius: t.radius.large, padding: 14, gap: 8 };
  const heading = (txt, right) => <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
    <Txt style={{ fontSize: 17, fontWeight: "800" }}>{txt}</Txt>{right}</View>;
  const cards = (page === "Home" || page === "Packs" || page === "Collection");

  return <View style={{ flex: 1, backgroundColor: t.background }}>
    <Backdrop />
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, paddingTop: 54, borderBottomWidth: 1, borderBottomColor: t.border }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><Eye size={24} color={t.accent} /><Txt accessibilityRole="header" style={{ fontSize: 20, fontWeight: "800" }}>Theme Preview</Txt></View>
      <Pressable onPress={onClose} accessibilityLabel="Close theme preview" style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}><X size={24} color={t.text} /></Pressable>
    </View>
    <ScrollView contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 40 }}>
      <Txt secondary>Explore this appearance without equipping it or changing your saved preferences.</Txt>
      <View style={{ gap: 6 }}>
        <Txt style={{ fontSize: 22, fontWeight: "800" }}>{theme.name}</Txt>
        <Txt style={{ color: rarity.color, fontWeight: "700" }}>{rarity.name}</Txt>
        {theme.category !== "standard" && !theme.unlocked && <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Lock size={16} color={t.textSecondary} /><Txt secondary>Theme not available to equip</Txt></View>}
        {theme.unlocked && <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><CheckCircle size={16} color="#4ade80" /><Txt secondary>Unlocked theme</Txt></View>}
      </View>
      {hasDesign && d?.description && <Txt secondary>{d.description} {rarity.description}.</Txt>}

      {!hasDesign ? <View style={[box, { alignItems: "center" }]}><Sparkles size={40} color={t.accent} /><Txt style={{ fontSize: 18, fontWeight: "800" }}>Design coming soon</Txt>
        <Txt secondary style={{ textAlign: "center" }}>The visual appearance for this theme has not been implemented yet.</Txt></View> : <>
        <View style={[box, { alignItems: "center", paddingVertical: 28, borderColor: art?.["--accent"] || t.accent, borderWidth: 2, overflow: "hidden" }]}>
          {kit?.environment && <ArtLayer value={kit.environment} />}
          {kit?.tier >= 3 && <GameArt themeId={artThemeId} tier={kit.tier} placement="preview" />}
          {kit?.tier >= 2 && <ArtLayer value={`linear-gradient(0deg, ${t.background}, transparent 70%)`} />}
          {!art?.["--individual-art"] && <Icon size={40} color={t.accent} />}
          <Txt style={[{ fontSize: 22, fontWeight: "800", textAlign: "center" }, headingStyle(kit, t.accent)]}>{theme.name}</Txt>
          <Txt secondary style={{ textAlign: "center" }}>{d?.subtitle || "Hollow Knight & Silksong"}</Txt>
          {art?.["--individual-art"] && REGIONAL_SCENES[theme.id] && <Txt secondary style={{ fontStyle: "italic", textAlign: "center" }}>{REGIONAL_SCENES[theme.id][0]}</Txt>}
          {tier === 6 && theme.id === "eternal-kingdoms" && <Txt style={{ color: t.accent }}>Two kingdoms · One legacy</Txt>}
          {tier === 6 && <Txt style={{ color: t.accent, fontWeight: "800" }}>{theme.id === "eternal-kingdoms" ? "✧ Ultimate Collection Reward ✧" : "✧ Living Mythic Theme ✧"}</Txt>}
        </View>
        <View style={{ flexDirection: "row", gap: 6 }} accessibilityLabel="Example navigation appearance">
          {NAV.map(([name, I]) => <Pressable key={name} onPress={() => setPage(name)} accessibilityState={{ selected: page === name }}
            style={{ flex: 1, minHeight: 52, alignItems: "center", justifyContent: "center", gap: 2, borderRadius: t.radius.medium, borderWidth: 1, borderColor: page === name ? t.accent : t.border, backgroundColor: page === name ? t.button : t.surface }}>
            <I size={20} color={page === name ? t.accent : t.textSecondary} /><Txt style={{ fontSize: 10, lineHeight: 13, color: page === name ? t.accent : t.textSecondary }}>{name}</Txt></Pressable>)}
        </View>
        {(page === "Home" || page === "Packs") && <View style={box}>
          {heading("Available Packs", <Txt style={{ fontWeight: "800" }}>3 / 5</Txt>)}
          <ProgressBar percent={60} /><Txt secondary style={{ fontSize: 13 }}>Example pack availability</Txt>
          <Action icon={Package} onPress={() => { setPage("Packs"); setRevealed([]); }}>Try sample pack</Action>
        </View>}
        {(page === "Home" || page === "Collection") && <View style={box}>
          {heading("Collection Progress", <Txt style={{ fontWeight: "800" }}>75%</Txt>)}
          <ProgressBar percent={75} /><Txt secondary style={{ fontSize: 13 }}>Example collection completion</Txt>
          <Action icon={Layers} onPress={() => setPage("Collection")}>Preview Collection</Action>
        </View>}
        {cards && <View style={box}>
          <Txt style={{ fontSize: 17, fontWeight: "800" }}>Card appearance</Txt>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {[0, 1, 2].map((i) => { const on = revealed.includes(i); return <Pressable key={i} onPress={() => setRevealed((p) => p.includes(i) ? p : [...p, i])}
              accessibilityLabel={"Sample card " + (i + 1) + (on ? " revealed" : ", reveal")}
              style={{ flex: 1, aspectRatio: 0.7, alignItems: "center", justifyContent: "center", gap: 6, padding: 4, borderRadius: t.radius.medium, borderWidth: 2, borderColor: on ? "#4ade80" : t.accent, backgroundColor: on ? t.elevated : t.surface }}>
              <Icon size={30} color={t.accent} /><Txt style={{ fontSize: 11, lineHeight: 14, textAlign: "center" }}>{on ? "Sample card revealed" : "Mystery Card"}</Txt></Pressable>; })}
          </View>
          <Action onPress={() => setRevealed(revealed.length === 3 ? [] : [0, 1, 2])}>{revealed.length === 3 ? "Reset sample cards" : "Reveal all sample cards"}</Action>
        </View>}
        {page === "Rewards" && <View style={box}>{heading("Example achievement", <Trophy size={26} color={t.accent} />)}
          <Txt style={{ fontWeight: "800" }}>Kingdom Explorer</Txt><Txt secondary>Sample progress · 8 / 10 cards</Txt><ProgressBar percent={80} /></View>}
        {page === "Settings" && <View style={box}>{heading("Example appearance settings", <Settings size={24} color={t.accent} />)}
          <Txt secondary>Typography, surface colours, borders and buttons shown in this appearance.</Txt>
          <View style={{ flexDirection: "row", gap: 8 }}><Action>Button</Action><Action>Selected</Action></View></View>}
        <Txt secondary style={{ fontSize: 12, textAlign: "center" }}>Example interface only. Your actual progress and equipped theme are unchanged.</Txt>
      </>}

      {theme.category !== "standard" && <View style={box}>
        <Txt style={{ fontSize: 17, fontWeight: "800" }}>Actual unlock requirements</Txt>
        <Txt secondary>{merchant ? theme.requirement.description : "Normal Mode collection only."}</Txt>
        {available && theme.requirementsAvailable && theme.total > 0 ? <>
          <Txt style={{ fontWeight: "800" }}>{theme.collected} / {theme.total} {merchant ? "progress" : "required cards · " + theme.missingCards.length + " remaining"}</Txt>
          <ProgressBar percent={theme.collected / theme.total * 100} />
          {breakdown.map((g) => <View key={g.id} style={{ gap: 4 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Txt style={{ fontWeight: "700" }}>{g.name}</Txt><Txt secondary>{g.collected} / {g.total}</Txt></View>
            <ProgressBar percent={g.total ? g.collected / g.total * 100 : 0} /></View>)}
          {!merchant && <Link to={"/collection?" + q({ mode: "normal", theme: theme.id, status: theme.unlocked ? "all" : "missing" })} icon={Layers}
            onPress={onClose}>{theme.unlocked ? "View required cards" : "View missing cards"}</Link>}
        </> : <Txt secondary>Collection requirements are unavailable.</Txt>}
      </View>}

      {onEquip && <Action disabled={availability !== "unlocked" || equipped} onPress={tryEquip}>{equipped ? "Currently equipped" : availability === "unlocked" ? "Equip Theme" : availability === "unavailable" ? "Eligibility unavailable" : "Theme locked"}</Action>}
      {!!err && <Txt accessibilityRole="alert" style={{ color: "#ff8585" }}>{err}</Txt>}
      <Action onPress={onClose}>Close Preview</Action>
    </ScrollView>
  </View>;
}

export default function ThemePreview(props) {
  return <Modal visible animationType="slide" onRequestClose={props.onClose}>
    <ThemeScope theme={props.theme}><Body {...props} /></ThemeScope>
  </Modal>;
}
