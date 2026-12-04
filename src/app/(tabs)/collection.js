import React, { useMemo, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { useGame } from "../../state/GameContext";
import * as E from "../../logic/engine";
import { CardArt, Screen, colors, s } from "../../ui/kit";

export default function Collection() {
  const { ready, progress: p } = useGame();
  const [q, setQ] = useState("");
  const [rar, setRar] = useState(null);
  const [onlyMissing, setOnlyMissing] = useState(false);
  const owned = useMemo(() => new Set(p?.collected || []), [p?.collected]);
  const list = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return E.CARDS.filter(
      (c) => (!rar || c.rarity === rar) && (!onlyMissing || !owned.has(c.id)) && (!ql || c.name.toLowerCase().includes(ql) || c.category.includes(ql))
    );
  }, [q, rar, onlyMissing, owned]);
  if (!ready) return <Screen><Text style={s.text}>Loading…</Text></Screen>;

  return (
    <Screen>
      <Text style={s.h1}>Collection {owned.size}/{E.TOTAL}</Text>
      <TextInput value={q} onChangeText={setQ} placeholder="Search name or category" placeholderTextColor={colors.dim}
        style={{ color: colors.text, backgroundColor: colors.card, borderRadius: 10, padding: 10, marginBottom: 8 }} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {E.RARITIES.map((r) => (
          <Pressable key={r.id} onPress={() => setRar(rar === r.id ? null : r.id)}
            style={{ borderColor: r.color, borderWidth: 1, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: rar === r.id ? r.color + "44" : "transparent" }}>
            <Text style={{ color: r.color, fontSize: 12 }}>{r.name}</Text>
          </Pressable>
        ))}
        <Pressable onPress={() => setOnlyMissing(!onlyMissing)}
          style={{ borderColor: colors.dim, borderWidth: 1, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: onlyMissing ? "#ffffff22" : "transparent" }}>
          <Text style={{ color: colors.dim, fontSize: 12 }}>Missing</Text>
        </Pressable>
      </View>
      <FlatList
        data={list}
        keyExtractor={(c) => c.id}
        initialNumToRender={24}
        windowSize={7}
        renderItem={({ item: c }) => {
          const has = owned.has(c.id);
          return (
            <View style={[s.panel, { flexDirection: "row", gap: 10, opacity: has ? 1 : 0.45, padding: 8 }]}>
              <CardArt card={c} size={56} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: E.RARITY[c.rarity].color, fontWeight: "600" }}>{has ? c.name : "???"}</Text>
                <Text style={s.dim}>{c.game} · {c.category} · {E.RARITY[c.rarity].name}</Text>
                {has && <Text numberOfLines={2} style={s.dim}>{c.description}</Text>}
              </View>
            </View>
          );
        }}
      />
    </Screen>
  );
}
