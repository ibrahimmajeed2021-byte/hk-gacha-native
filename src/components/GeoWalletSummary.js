import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { ChevronRight, Coins } from "lucide-react-native";
import { activeEffects } from "../web/Utils/geoEconomy.js";
import { getShopItem } from "../web/Config/geoShop.js";
import { createVisibleScheduler } from "../web/Utils/visibleScheduler.js";
import { Disclosure, Link, Txt, go } from "./ui";
import { useThemes } from "../theme/ThemeProvider";

export default function GeoWalletSummary({ geo, prominent = false }) {
  const { t } = useThemes();
  const [now, setNow] = useState(Date.now);
  const expiry = geo?.active.regeneration?.expiresAt;
  useEffect(() => {
    if (!expiry) return;
    const scheduler = createVisibleScheduler((time) => {
      setNow(time);
      return time < expiry ? Math.min(time + 60000, expiry) : null;
    });
    scheduler.refresh();
    return scheduler.dispose;
  }, [expiry]);
  if (!geo) return null;
  const effects = Object.values(activeEffects("normal", geo, now)).filter(Boolean);
  const label = (e) => e.remaining !== undefined ? e.remaining + " packs left"
    : Number.isFinite(e.expiresAt) ? Math.ceil(Math.max(0, e.expiresAt - now) / 60000) + " min left" : "Active";
  const lines = effects.map((e) => <Txt key={e.id} secondary>{getShopItem(e.id).name} · {label(e)}</Txt>);

  if (prominent) return <View style={{ gap: 8 }}>
    <Pressable onPress={() => go("/shop")} accessibilityRole="link"
      style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 14, minHeight: 64, backgroundColor: t.panel, borderColor: t.border, borderWidth: 1, borderRadius: t.radius.large }}>
      <Coins size={26} color={t.accent} />
      <View style={{ flex: 1 }}>
        <Txt secondary style={{ fontSize: 14 }}>Available Geo</Txt>
        <Txt style={{ fontWeight: "800", fontSize: 18 }}>{geo.balance.toLocaleString("en-GB")} Geo</Txt>
      </View>
      <ChevronRight size={22} color={t.accent} />
    </Pressable>
    {effects.length
      ? <Disclosure title={`${effects.length} active ${effects.length === 1 ? "effect" : "effects"}`}>{lines}</Disclosure>
      : <Txt secondary style={{ textAlign: "center" }}>No active boosters.</Txt>}
  </View>;

  return <View style={{ gap: 6 }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Coins size={22} color={t.accent} /><Txt style={{ fontWeight: "800" }}>{geo.balance.toLocaleString("en-GB")} Geo</Txt>
    </View>
    {effects.length ? lines : <Txt secondary>No active boosters.</Txt>}
    <Link to="/shop">Geo Shop &amp; Inventory</Link>
  </View>;
}
