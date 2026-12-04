import React from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useGame, useNow } from "../../state/GameContext";
import * as E from "../../logic/engine";
import { Bar, Btn, Screen, colors, fmtTime, s } from "../../ui/kit";

export default function Home() {
  const { ready, mode, progress: p } = useGame();
  const router = useRouter();
  const now = useNow();
  const normal = mode === "normal";
  if (!ready) return <Screen><Text style={s.text}>Loading…</Text></Screen>;

  const live = normal ? E.settleClock(p, now) : p;
  const owned = new Set(p.collected).size;
  const tier = E.incomeTier(owned);
  const next = E.nextPackAt(live);
  const themes = E.themeProgress(p).filter((t) => !t.complete).sort((a, b) => b.have / b.need - a.have / a.need).slice(0, 3);

  return (
    <Screen>
      <ScrollView>
        <Text style={s.h1}>Hollow Knight & Silksong Gacha</Text>
        <Text style={s.dim}>{normal ? "Normal mode" : "Endless mode"} · v1.19.3</Text>
        <View style={[s.panel, { marginTop: 12 }]}>
          <Text style={s.h2}>Collection {owned} / {E.TOTAL}</Text>
          <Bar value={owned} total={E.TOTAL} />
          <Text style={s.dim}>{((owned / E.TOTAL) * 100).toFixed(1)}% complete</Text>
        </View>
        {normal ? (
          <View style={s.panel}>
            <View style={s.row}>
              <Text style={s.h2}>Packs {live.available} / {E.capacity(live)}</Text>
              <Text style={{ color: colors.geo, fontWeight: "700" }}>{p.geo} Geo</Text>
            </View>
            <Text style={s.dim}>{next ? `Next pack in ${fmtTime(next - now)}` : "Storage full"}</Text>
            <Text style={s.dim}>Income tier: 1 Geo / {tier.d} pts, max {tier.cap} per pack</Text>
          </View>
        ) : (
          <View style={s.panel}><Text style={s.dim}>Unlimited packs. Endless has its own collection and no Geo.</Text></View>
        )}
        <Btn title="Go to Packs" onPress={() => router.push("/packs")} />
        <View style={[s.panel, { marginTop: 12 }]}>
          <Text style={s.h2}>Nearest theme goals</Text>
          {themes.map((t) => (
            <View key={t.id} style={{ marginBottom: 6 }}>
              <Text style={s.text}>{t.name} · {t.have}/{t.need}</Text>
              <Bar value={t.have} total={t.need} color="#4ADE80" />
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
