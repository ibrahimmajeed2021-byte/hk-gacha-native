import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { RARITY } from "../logic/engine";

export const colors = { bg: "#0B0D12", card: "#151922", border: "#262C3A", text: "#E8EAF0", dim: "#8B93A7", accent: "#7C9CFF", geo: "#E6C15A" };

export function Screen({ children, style }) {
  return <View style={[s.screen, style]}>{children}</View>;
}

export function Btn({ title, onPress, disabled, style }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [s.btn, disabled && { opacity: 0.4 }, pressed && { opacity: 0.7 }, style]}>
      <Text style={s.btnText}>{title}</Text>
    </Pressable>
  );
}

export function Bar({ value, total, color = colors.accent }) {
  return (
    <View style={s.barBg}>
      <View style={[s.barFill, { width: `${Math.min(100, (value / total) * 100)}%`, backgroundColor: color }]} />
    </View>
  );
}

export function CardArt({ card, size = 72 }) {
  const color = RARITY[card.rarity].color;
  return (
    <View style={{ width: size, height: size, borderRadius: 10, borderWidth: 2, borderColor: color, overflow: "hidden", backgroundColor: "#0F121A" }}>
      {card.imageUrl ? <Image source={{ uri: card.imageUrl }} style={{ width: "100%", height: "100%" }} contentFit="contain" /> : null}
    </View>
  );
}

export const fmtTime = (ms) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  h1: { color: colors.text, fontSize: 22, fontWeight: "700", marginBottom: 8 },
  h2: { color: colors.text, fontSize: 16, fontWeight: "600", marginBottom: 6 },
  text: { color: colors.text, fontSize: 14 },
  dim: { color: colors.dim, fontSize: 13 },
  panel: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  btn: { backgroundColor: colors.accent, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#0B0D12", fontWeight: "700", fontSize: 15 },
  barBg: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: "hidden", marginVertical: 6 },
  barFill: { height: 8, borderRadius: 4 },
});
