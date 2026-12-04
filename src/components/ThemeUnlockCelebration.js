import { useState } from "react";
import { Modal, ScrollView, View } from "react-native";
import { CheckCircle, Crown, Palette, Sparkles } from "lucide-react-native";
import { getThemeRarity } from "../web/Themes/ThemeRarity.js";
import { getThemeDesign } from "../web/Themes/ThemeDesigns.js";
import { getArtisticStyle } from "../web/Themes/ArtisticTheme.js";
import { buildTokens } from "../theme/ThemeProvider";
import { Button, Txt } from "./ui";

// Rendered in the unlocked theme's own colours, as the web dialog is.
export default function ThemeUnlockCelebration({ theme, remaining, equipTheme, onClose, source = "pack", acknowledgementError = "" }) {
  const [error, setError] = useState("");
  const rarity = getThemeRarity(theme);
  const design = getThemeDesign(theme.id);
  const tk = buildTokens(theme.id, getArtisticStyle(theme));
  const req = theme.requirement?.type;
  const description = req === "merchant" ? theme.requirement.description : req === "rarity" ? "Collected every " + theme.requirement.value + " card"
    : req === "region" ? "Completed the " + theme.name + " collection"
    : req === "game" ? "Completed the " + (theme.requirement.value === "hollow" ? "Hollow Knight" : "Silksong") + " collection" : "Completed both game collections";
  const equip = () => { try { equipTheme(theme.id); onClose(); } catch (e) { setError(e.message || "Unable to equip this theme. Try again in Themes."); } };
  const Icon = ["legendary", "mythic"].includes(rarity.id) ? Crown : Palette;
  const T = (p) => <Txt {...p} style={[{ color: tk.text, textAlign: "center" }, p.style]} />;
  return <Modal visible transparent animationType="fade" onRequestClose={onClose}>
    <View style={{ flex: 1, backgroundColor: "#000d", justifyContent: "center", padding: 16 }}>
      <View style={{ maxHeight: "92%", backgroundColor: tk.surface, borderColor: rarity.color, borderWidth: 2, borderRadius: 16 }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 10, alignItems: "center" }}>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><Sparkles size={21} color={rarity.color} /><T style={{ color: rarity.color, fontWeight: "800" }}>Theme Unlocked!</T></View>
          <View style={{ width: 96, height: 96, borderRadius: 16, backgroundColor: tk.background, borderWidth: 2, borderColor: tk.accent, alignItems: "center", justifyContent: "center" }}><Icon size={44} color={tk.accent} /></View>
          <T style={{ fontSize: 26, fontWeight: "800", lineHeight: 32 }}>{theme.name}</T>
          <T style={{ color: rarity.color, fontWeight: "700" }}>{theme.id === "eternal-kingdoms" ? "Mythic · Ultimate Collection Reward" : rarity.name + " theme"}</T>
          {design?.subtitle && <T style={{ color: tk.textSecondary }}>{design.subtitle}</T>}
          {design?.description && <T style={{ color: tk.textSecondary }}>{design.description}</T>}
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: tk.elevated, padding: 10, borderRadius: 12 }}>
            <CheckCircle size={22} color="#4ade80" /><Txt style={{ flex: 1, color: tk.text }}>{description} · {theme.collected}/{theme.total} {req === "merchant" ? "progress" : "cards"}</Txt>
          </View>
          {source === "update" && <T style={{ color: tk.textSecondary }}>Unlocked by the latest regional collection update. Your previously collected cards completed the revised requirements!</T>}
          {remaining > 1 && <T style={{ color: tk.textSecondary }}>{remaining - 1} more {remaining === 2 ? "theme" : "themes"} unlocked {source === "update" ? "by this update" : source === "shop" ? "in the Shop" : "in this pack"}</T>}
          {(error || acknowledgementError) && <T style={{ color: "#ff8585" }}>{error || acknowledgementError}</T>}
          <Button onPress={equip} style={{ alignSelf: "stretch" }}>Equip Theme</Button>
          <Button onPress={onClose} style={{ alignSelf: "stretch" }}>Close</Button>
        </ScrollView>
      </View>
    </View>
  </Modal>;
}
