import React from "react";
import { ScrollView, Text, View } from "react-native";
import { useGame } from "../../state/GameContext";
import * as E from "../../logic/engine";
import { Btn, Screen, colors, s } from "../../ui/kit";

export default function Shop() {
  const { ready, mode, progress: p, buy } = useGame();
  if (!ready) return <Screen><Text style={s.text}>Loading…</Text></Screen>;
  if (mode !== "normal") {
    return <Screen><Text style={s.h1}>Shop</Text><Text style={s.dim}>The Geo shop is Normal mode only. Switch mode in More.</Text></Screen>;
  }
  return (
    <Screen>
      <ScrollView>
        <View style={s.row}>
          <Text style={s.h1}>Geo Shop</Text>
          <Text style={{ color: colors.geo, fontWeight: "700" }}>{p.geo} Geo</Text>
        </View>
        {E.UPGRADES.map((u) => {
          const lv = E.level(p, u.id);
          const maxed = lv >= 5;
          const cost = u.costs[lv];
          return (
            <View key={u.id} style={s.panel}>
              <Text style={s.h2}>{u.name} · Lv {lv}/5</Text>
              <Text style={s.dim}>{u.desc}: {u.fmt(u.values[lv])}{maxed ? "" : ` → ${u.fmt(u.values[lv + 1])}`}</Text>
              <Btn style={{ marginTop: 8 }} disabled={maxed || p.geo < cost} title={maxed ? "Maxed" : `Buy for ${cost} Geo`} onPress={() => buy(u.id)} />
            </View>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
