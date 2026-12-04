import { memo } from "react";
import { View } from "react-native";
import Svg, { Circle, G } from "react-native-svg";
import { Txt } from "./ui";
import { useThemes } from "../theme/ThemeProvider";

// Segmented ring: the web's conic-gradient, drawn as SVG arcs.
function Ring({ size, stroke, segments, children }) {
  const { t } = useThemes();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
    <Svg width={size} height={size} style={{ position: "absolute" }}>
      <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="#344052" strokeWidth={stroke} fill="none" />
        {segments.map((s, i) => s.length > 0 && <Circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={s.color} strokeWidth={stroke} strokeDasharray={`${c * s.length} ${c}`} strokeDashoffset={-c * s.start} />)}
      </G>
    </Svg>
    <View style={{ width: size - stroke * 2 - 8, height: size - stroke * 2 - 8, borderRadius: size, backgroundColor: t.surface, alignItems: "center", justifyContent: "center" }}>{children}</View>
  </View>;
}

const CollectionRing = ({ cards, rarities, collectedIds, showRarities = false }) => {
  const { t } = useThemes();
  const catalog = Array.from(new Map(cards.map((c) => [c.id, c])).values());
  const collected = new Set(collectedIds);
  const owned = catalog.filter((c) => collected.has(c.id));
  const completion = catalog.length ? (owned.length / catalog.length) * 100 : 0;
  const counts = rarities.map((r) => ({
    ...r,
    found: owned.filter((c) => c.rarity === r.id).length,
    total: catalog.filter((c) => c.rarity === r.id).length,
  }));
  const seg = 1 / (counts.length || 1);
  const segments = counts.map((item, i) => ({
    color: item.color, start: i * seg, length: seg * (item.total ? item.found / item.total : 0),
  }));
  return <View style={{ alignItems: "center", gap: 16 }}>
    <Ring size={200} stroke={16} segments={segments}>
      <Txt style={{ fontSize: 30, fontWeight: "800", lineHeight: 36 }}>{completion.toFixed(1)}%</Txt>
      <Txt secondary style={{ fontSize: 13, lineHeight: 18 }}>{owned.length} / {catalog.length}</Txt>
      <Txt secondary style={{ fontSize: 13, lineHeight: 18 }}>Unique cards</Txt>
    </Ring>
    {showRarities && <View accessibilityLabel="Collection by rarity" style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
      {counts.map((item) => {
        const p = item.total ? (item.found / item.total) : 0;
        return <View key={item.id} style={{ width: 96, alignItems: "center", gap: 2 }}>
          <Ring size={72} stroke={7} segments={[{ color: item.color, start: 0, length: p }]}>
            <Txt style={{ fontSize: 12, fontWeight: "700", lineHeight: 16 }}>{(p * 100).toFixed(1)}%</Txt>
          </Ring>
          <Txt style={{ fontSize: 13, lineHeight: 18, textTransform: "capitalize" }}>{item.name || item.id}</Txt>
          <Txt secondary style={{ fontSize: 12, lineHeight: 16 }}>{item.found} / {item.total}</Txt>
        </View>;
      })}
    </View>}
  </View>;
};

export default memo(CollectionRing);
