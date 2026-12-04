import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useGame, useNow } from "../../state/GameContext";
import * as E from "../../logic/engine";
import { Btn, CardArt, Screen, colors, fmtTime, s } from "../../ui/kit";

export default function Packs() {
  const { ready, mode, progress: p, openPack, reveal, revealAll } = useGame();
  const now = useNow();
  if (!ready) return <Screen><Text style={s.text}>Loading…</Text></Screen>;
  const normal = mode === "normal";
  const live = normal ? E.settleClock(p, now) : p;
  const pack = p.pack;
  const canOpen = (!pack || pack.done) && (!normal || live.available > 0);
  const next = E.nextPackAt(live);

  return (
    <Screen>
      <ScrollView>
        <View style={s.row}>
          <Text style={s.h1}>Packs</Text>
          {normal && <Text style={{ color: colors.geo, fontWeight: "700" }}>{p.geo} Geo</Text>}
        </View>
        {normal && (
          <Text style={s.dim}>
            {live.available} / {E.capacity(live)} stored{next ? ` · next in ${fmtTime(next - now)}` : ""}
          </Text>
        )}
        <Btn
          style={{ marginVertical: 12 }}
          title={pack && !pack.done ? "Finish current pack first" : canOpen ? "Open pack" : "No packs available"}
          disabled={!canOpen}
          onPress={openPack}
        />
        {pack && (
          <View style={s.panel}>
            <Text style={s.h2}>Pack #{pack.id}</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {pack.cards.map((id, i) => {
                const c = E.CARD_MAP.get(id);
                const shown = pack.revealed[i];
                return (
                  <Pressable key={i} onPress={() => reveal(i)} style={{ width: "23%", alignItems: "center" }}>
                    {shown ? <CardArt card={c} size={70} /> : (
                      <View style={{ width: 70, height: 70, borderRadius: 10, backgroundColor: colors.border, alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ color: colors.dim, fontSize: 24 }}>?</Text>
                      </View>
                    )}
                    <Text numberOfLines={2} style={{ color: shown ? E.RARITY[c.rarity].color : colors.dim, fontSize: 11, textAlign: "center" }}>
                      {shown ? c.name : "Tap"}
                    </Text>
                    {shown && pack.newIdx.includes(i) && <Text style={{ color: "#4ADE80", fontSize: 10, fontWeight: "700" }}>NEW</Text>}
                  </Pressable>
                );
              })}
            </View>
            {!pack.done ? (
              <Btn style={{ marginTop: 12 }} title="Reveal all" onPress={revealAll} />
            ) : (
              <View style={{ marginTop: 12 }}>
                <Text style={s.h2}>Score {pack.score} · +{pack.geo} Geo</Text>
                <Text style={s.dim}>{pack.newIdx.length} new card(s). Best: {p.bestScore}</Text>
              </View>
            )}
          </View>
        )}
        <View style={s.panel}>
          <Text style={s.h2}>Current drop rates</Text>
          {E.rarityProbabilities(p).map((r) => (
            <View key={r.id} style={s.row}>
              <Text style={{ color: r.color }}>{r.name}</Text>
              <Text style={s.dim}>{(r.probability * 100).toFixed(2)}%</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
