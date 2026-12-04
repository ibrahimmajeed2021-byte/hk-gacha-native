import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { ArrowLeft, ChevronDown, ChevronRight, Settings } from "lucide-react-native";
import { useThemes } from "../theme/ThemeProvider";
import { ArtLayer, Ornament, Surface } from "./art";

export const go = (to) => router.push(to);

export function Txt({ style, secondary, children, ...rest }) {
  const { t, textScale } = useThemes();
  const flat = StyleSheet.flatten([{ color: secondary ? t.textSecondary : t.text, fontSize: 16, lineHeight: 24 }, style]);
  if (textScale !== 1) {
    flat.fontSize = Math.round(flat.fontSize * textScale);
    if (flat.lineHeight) flat.lineHeight = Math.round(flat.lineHeight * textScale);
  }
  return <Text {...rest} style={flat}>{children}</Text>;
}

export function Panel({ style, children }) {
  const { t, kit } = useThemes();
  const art = kit && kit.tier >= 2;
  const radii = art ? kit.radii.panel : { borderRadius: t.radius.large };
  return <View style={[{ backgroundColor: t.panel, borderColor: t.border, borderWidth: kit?.tier >= 5 ? 2 : 1, ...radii, padding: 16, gap: 12, overflow: "hidden" }, style]}>
    {art && <Surface kit={kit} background={kit.panelBg} radii={radii} />}
    {children}
  </View>;
}

// Rare and higher themes use the serif heading face, accent colour and glow.
export function headingStyle(kit, accent) {
  if (!kit?.heading) return null;
  const glow = /(#[0-9a-f]{3,8})\s*$/i.exec(kit.shadow || "")?.[1];
  return { fontFamily: Platform.select({ ios: "Georgia", default: "serif" }), color: accent,
    ...(glow ? { textShadowColor: glow, textShadowRadius: 18, textShadowOffset: { width: 0, height: 0 } } : null) };
}

export function H2({ children, style }) {
  const { kit, t } = useThemes();
  return <Txt style={[{ fontSize: 22, fontWeight: "700", lineHeight: 28 }, headingStyle(kit, t.accent), style]} accessibilityRole="header">{children}</Txt>;
}

function ActionArt({ kit }) {
  if (!kit?.actionBg) return null;
  const jewel = kit.jewel;
  return <>
    <ArtLayer value={kit.actionBg} />
    {kit.tier === 4 && <ArtLayer value={kit.sheen} />}
    {jewel?.value && <>
      <Ornament value={jewel.value} width={jewel.width} height={jewel.height} style={{ left: jewel.inset, top: "50%", marginTop: -jewel.height / 2 }} />
      <Ornament value={jewel.value} width={jewel.width} height={jewel.height} style={{ right: jewel.inset, top: "50%", marginTop: -jewel.height / 2 }} />
    </>}
  </>;
}

export function Button({ onPress, children, style, active, icon: Icon, disabled }) {
  const { t, kit } = useThemes();
  const radius = kit?.actionBg ? kit.radii.action : { borderRadius: t.radius.medium };
  return <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
    style={({ pressed }) => [{
      minHeight: 44, paddingHorizontal: 16, ...radius, borderWidth: kit?.tier >= 5 ? 2 : 1, overflow: "hidden",
      borderColor: active || kit?.actionBg ? t.accent : t.border,
      backgroundColor: pressed ? t.buttonHover : t.button, opacity: disabled ? 0.5 : pressed && kit?.actionBg ? 0.85 : 1,
      flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    }, style]}>
    <ActionArt kit={kit} />
    {Icon && <Icon size={22} color={active ? t.accent : t.buttonText} />}
    <Txt style={{ color: active ? t.accent : t.buttonText, fontWeight: "700" }}>{children}</Txt>
  </Pressable>;
}

// Navigates like a web <Link>.
export function Link({ to, children, style, icon: Icon, chevron = false, onPress }) {
  const { t, kit } = useThemes();
  const radius = kit?.actionBg ? kit.radii.action : { borderRadius: t.radius.medium };
  return <Pressable onPress={() => { onPress?.(); go(to); }} accessibilityRole="link"
    style={({ pressed }) => [{
      minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, overflow: "hidden",
      paddingHorizontal: 16, ...radius, borderWidth: kit?.tier >= 5 ? 2 : 1, borderColor: kit?.actionBg ? t.accent : t.border,
      backgroundColor: pressed ? t.buttonHover : t.button, opacity: pressed && kit?.actionBg ? 0.85 : 1,
    }, style]}>
    <ActionArt kit={kit} />
    {Icon && <Icon size={24} color={t.accent} />}
    <Txt style={{ fontWeight: "700", color: t.buttonText }}>{children}</Txt>
    {chevron && <ChevronRight size={20} color={t.accent} />}
  </Pressable>;
}

export function Disclosure({ title, icon: Icon, children, style, nested }) {
  const { t } = useThemes();
  const [open, setOpen] = useState(false);
  return <View style={[{ backgroundColor: nested ? t.elevated : t.surface, borderColor: t.border, borderWidth: 1, borderRadius: t.radius.large, overflow: "hidden" }, style]}>
    <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }}
      style={{ minHeight: 48, padding: 14, flexDirection: "row", alignItems: "center", gap: 10 }}>
      {Icon && <Icon size={22} color={t.accent} />}
      <Txt style={{ flex: 1, fontWeight: "700" }}>{title}</Txt>
      <ChevronDown size={22} color={t.textSecondary} style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }} />
    </Pressable>
    {open && <View style={{ padding: 14, paddingTop: 0, gap: 12 }}>{children}</View>}
  </View>;
}

export function ProgressBar({ percent, color, height = 8 }) {
  const { t, kit } = useThemes();
  const width = Math.max(0, Math.min(100, percent)) + "%";
  return <View style={{ height, borderRadius: height, backgroundColor: t.border, overflow: "hidden" }}>
    <View style={{ width, height: "100%", backgroundColor: color || t.accent, overflow: "hidden" }}>
      {!color && kit?.progressBg && <ArtLayer value={kit.progressBg} />}
    </View>
  </View>;
}

// Shared page heading used by every screen.
export function PageHeader({ title, description, icon: Icon, backTo, backLabel }) {
  const { t, kit } = useThemes();
  return <View style={{ gap: 6 }}>
    {backTo && <Pressable onPress={() => go(backTo)} style={{ flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44 }}>
      <ArrowLeft size={20} color={t.accent} /><Txt style={{ color: t.accent }}>{backLabel}</Txt>
    </Pressable>}
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      {Icon && <Icon size={28} color={t.accent} />}
      <Txt style={[{ flex: 1, fontSize: 26, fontWeight: "800", lineHeight: 32 }, headingStyle(kit, t.accent)]} accessibilityRole="header">{title}</Txt>
      <Pressable onPress={() => go("/settings")} accessibilityLabel="Settings" style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border, backgroundColor: t.button }}>
        <Settings size={22} color={t.accent} />
      </Pressable>
    </View>
    {description && <Txt secondary>{description}</Txt>}
  </View>;
}
