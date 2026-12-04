import React from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { useGame } from "../../state/GameContext";
import * as E from "../../logic/engine";
import { Bar, Btn, Screen, s } from "../../ui/kit";

export default function More() {
  const { ready, mode, setMode, progress: p, reset } = useGame();
  if (!ready) return <Screen><Text style={s.text}>Loading…</Text></Screen>;
  const themes = E.themeProgress(p);
  const done = themes.filter((t) => t.complete).length;
  const stats = E.RARITIES.map((r) => ({ ...r, n: p.revealCounts[r.id] || 0 }));
  return (
    <Screen>
      <ScrollView>
        <Text style={s.h1}>Mode</Text>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
          <Btn style={{ flex: 1, opacity: mode === "normal" ? 1 : 0.5 }} title="Normal" onPress={() => setMode("normal")} />
          <Btn style={{ flex: 1, opacity: mode === "endless" ? 1 : 0.5 }} title="Endless" onPress={() => setMode("endless")} />
        </View>
        <View style={s.panel}>
          <Text style={s.h2}>Statistics ({mode})</Text>
          <Text style={s.dim}>Packs opened: {p.packCount} · Best score: {p.bestScore} · Total score: {p.totalScore}</Text>
          {stats.map((r) => <Text key={r.id} style={{ color: r.color, fontSize: 13 }}>{r.name}: {r.n} revealed</Text>)}
        </View>
        <View style={s.panel}>
          <Text style={s.h2}>Themes {done}/{themes.length}</Text>
          {themes.slice().sort((a, b) => b.have / b.need - a.have / a.need).slice(0, 15).map((t) => (
            <View key={t.id} style={{ marginBottom: 4 }}>
              <Text style={s.text}>{t.complete ? "✓ " : ""}{t.name} · {t.have}/{t.need}</Text>
              <Bar value={t.have} total={t.need} color="#4ADE80" />
            </View>
          ))}
        </View>
        <View style={s.panel}>
          <Text style={s.h2}>Recent packs</Text>
          {p.history.slice(0, 10).map((h) => (
            <Text key={h.n} style={s.dim}>#{h.n} · {h.score} pts{h.geo ? ` · +${h.geo} Geo` : ""}{h.best ? " · best" : ""}</Text>
          ))}
        </View>
        <Btn style={{ backgroundColor: "#FF4545" }} title={`Reset ${mode} progress`}
          onPress={() => Alert.alert("Reset", `Erase all ${mode} progress?`, [{ text: "Cancel" }, { text: "Reset", style: "destructive", onPress: () => reset(mode) }])} />
        <Text style={[s.dim, { marginTop: 12 }]}>Fan project, not affiliated with Team Cherry. Normal and Endless are saved separately.</Text>
      </ScrollView>
    </Screen>
  );
}
