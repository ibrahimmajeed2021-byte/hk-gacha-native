import { ScrollView, View } from "react-native";
import { Txt } from "./ui";
import { useThemes } from "../theme/ThemeProvider";

const percent = (n) => Number((n * 100).toFixed(3)) + "%";
const delta = (n) => { const pp = Number((n * 100).toFixed(3)); return (pp > 0 ? "+" : "") + pp + " pp"; };

const Cell = ({ children, first, color, bold }) => (
  <Txt style={{ width: first ? 96 : 92, fontSize: 14, lineHeight: 20, color, fontWeight: bold ? "700" : "400" }}>{children}</Txt>
);

export default function DropRates({ cards, rarityConfig, breakdown }) {
  const { t } = useThemes();
  const base = rarityConfig?.rarities ?? [];
  const columns = [
    { label: "Base rate", values: base },
    ...(breakdown?.level > 0 ? [{ label: "New base rate", values: breakdown.permanent }] : []),
    ...(breakdown ? [{ label: "Adjusted rate", values: breakdown.adjusted }] : []),
    ...(breakdown?.temporary ? [{ label: "Effective rate", values: breakdown.effective }] : []),
  ];
  const unique = (r) => rarityConfig.previewCounts?.[r.id] ?? cards?.filter((c) => c.rarity === r.id).length ?? 0;
  const line = { flexDirection: "row", paddingVertical: 6, borderBottomWidth: 1, borderColor: t.border };
  return <View style={{ gap: 10 }}>
    <Txt style={{ fontSize: 20, fontWeight: "800" }} accessibilityRole="header">Drop Rates</Txt>
    <Txt secondary>Per ordinary card draw. Base is the original catalogue rate; new base includes Fortune’s Legacy. Adjusted includes completed rarity pools and permanent upgrades. Effective includes active temporary rarity bonuses.</Txt>
    {breakdown?.level > 0 && <Txt secondary>Fortune’s Legacy level {breakdown.level}/5 · +{breakdown.level * 3}% Legendary and Mythic weights before normalisation.</Txt>}
    {breakdown?.special && <Txt secondary>Special pack active: temporary Fortune and targeting pause. Guaranteed slots are separate from these ordinary draw odds.</Txt>}
    <ScrollView horizontal accessibilityLabel="Drop probabilities table">
      <View>
        <View style={line}>
          <Cell first bold>Rarity</Cell>
          {columns.map((c) => <Cell key={c.label} bold>{c.label}</Cell>)}
          {breakdown && <Cell bold>Change</Cell>}
          <Cell bold>Unique cards</Cell>
        </View>
        {base.map((r, i) => <View key={r.id} style={line}>
          <Cell first bold color={r.color}>{r.name}{breakdown?.adaptive[i]?.isCompleted ? " ✓" : ""}</Cell>
          {columns.map((c) => <Cell key={c.label}>{percent(c.values[i].probability)}</Cell>)}
          {breakdown && <Cell>{delta(breakdown.effective[i].probability - r.probability)}</Cell>}
          <Cell>{unique(r)}</Cell>
        </View>)}
        <View style={line}>
          <Cell first bold>Total</Cell>
          {columns.map((c) => <Cell key={c.label}>{percent(c.values.reduce((s, r) => s + r.probability, 0))}</Cell>)}
          {breakdown && <Cell>0 pp</Cell>}
          <Cell>{base.reduce((s, r) => s + unique(r), 0)}</Cell>
        </View>
      </View>
    </ScrollView>
    <Txt secondary>Change is measured against the original base rate in percentage points. Individual percentages are rounded. Collection targeting changes which card is drawn within a rarity, not the rarity probabilities.</Txt>
  </View>;
}
