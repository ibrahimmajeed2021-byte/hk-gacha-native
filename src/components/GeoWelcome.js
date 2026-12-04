import { useState } from "react";
import { Modal, ScrollView, View } from "react-native";
import { useGlobalSearchParams, usePathname } from "expo-router";
import { Coins, History, Package, ShoppingBag, Sparkles, Trophy } from "lucide-react-native";
import useLoad from "../web/Hooks/UseLoad.js";
import usePacks from "../web/Hooks/usePacks.js";
import { GEO_POLICY } from "../web/Config/geoPolicy.js";
import { GEO_SHOP_ENABLED } from "../web/Config/geoShop.js";
import { regionalCatalogueMatches, validateCatalogue } from "../web/Utils/catalogueConsistency.js";
import { isBalancedConfig } from "../web/Config/balance.js";
import { Button, Txt, go } from "./ui";
import { useThemes } from "../theme/ThemeProvider";

const empty = [];
const format = (n) => n.toLocaleString("en-GB");

function Row({ icon: Icon, children, t }) {
  return <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}><Icon size={20} color={t.accent} style={{ marginTop: 2 }} /><Txt style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>{children}</Txt></View>;
}

function Welcome() {
  const { t } = useThemes();
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const cards = useLoad("gacha/preview-cards.json");
  const rarity = useLoad("gacha/rarities.json");
  const regions = useLoad("gacha/themes.json");
  const ready = !cards.isLoading && !rarity.isLoading && !regions.isLoading && !cards.error && !rarity.error && !regions.error
    && isBalancedConfig(rarity.data) && validateCatalogue(cards.data, rarity.data) && regionalCatalogueMatches(cards.data, rarity.data, regions.data);
  const { progress, economy, acknowledgeGeoWelcome, storageError } = usePacks("normal", ready ? cards.data : empty, ready ? regions.data : null);
  const [error, setError] = useState("");
  const welcome = progress.geo?.welcome;
  const endless = pathname.replace(/\/+$/, "") === "/endless" || params.mode === "endless";
  if (!(economy && !endless && !!welcome && !welcome.dismissed)) return null;
  const next = (shop) => {
    if (!acknowledgeGeoWelcome()) { setError("Your introduction could not be saved. Please retry."); return; }
    if (shop) go("/shop");
  };
  const geo = progress.geo;
  return <Modal visible animationType="fade" transparent onRequestClose={() => next(false)}>
    <View style={{ flex: 1, backgroundColor: "#000c", justifyContent: "center", padding: 14 }}>
      <View style={{ maxHeight: "94%", backgroundColor: t.surface, borderColor: t.accent, borderWidth: 2, borderRadius: 16 }}>
        <ScrollView contentContainerStyle={{ padding: 18, gap: 12 }}>
          <View style={{ alignItems: "center", gap: 6 }}>
            <Coins size={58} color={t.accent} />
            <Txt secondary style={{ fontSize: 12 }}>v1.15.0 · Geo & Fortune Update</Txt>
            <Txt accessibilityRole="header" style={{ fontSize: 28, fontWeight: "900", lineHeight: 34 }}>Introducing Geo</Txt>
            <Txt style={{ textAlign: "center" }}>Your journey through Hallownest and Pharloom has earned you a head start. Your eligible previous rewards have already been added to your wallet.</Txt>
          </View>
          <View style={{ alignItems: "center", padding: 12, borderRadius: t.radius.medium, backgroundColor: t.elevated }}>
            <Txt secondary>Available Geo</Txt>
            <Txt style={{ fontSize: 30, fontWeight: "900", lineHeight: 38 }}>{format(geo.balance)} Geo</Txt>
            <Txt secondary style={{ fontSize: 13 }}>New historical rewards: +{format(welcome.achievementGeo + welcome.packGeo)} Geo</Txt>
          </View>
          <View style={{ gap: 8 }}>
            {[[Trophy, "Achievements", welcome.achievementCount + " rewarded", welcome.achievementGeo], [History, "Pack history", welcome.packCount + " recorded packs rewarded", welcome.packGeo]].map(([I, a, b, c]) =>
              <View key={a} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><I size={22} color={t.accent} />
                <View style={{ flex: 1 }}><Txt style={{ fontWeight: "700" }}>{a}</Txt><Txt secondary style={{ fontSize: 12, lineHeight: 16 }}>{b}</Txt></View><Txt style={{ fontWeight: "800" }}>+{format(c)}</Txt></View>)}
          </View>
          <Txt secondary style={{ fontSize: 13 }}>Only saved completed packs can be credited (up to the most recent 500). Your existing collection, achievements and themes stay intact.</Txt>
          <View style={{ gap: 8 }}>
            <Txt style={{ fontSize: 20, fontWeight: "800" }}>How Geo works</Txt>
            <Row icon={Trophy} t={t}>Earn one-time Geo rewards from achievements.</Row>
            <Row icon={Package} t={t}>Complete Normal packs to earn 1 Geo per {GEO_POLICY.scorePerGeo} score points, up to {GEO_POLICY.maxPackGeo} Geo per pack.</Row>
            <Row icon={ShoppingBag} t={t}>Visit the Geo Shop for permanent storage and regeneration upgrades.</Row>
            <Row icon={Sparkles} t={t}>Buy consumable fortune, regeneration and other boosters. Activate them from your inventory.</Row>
            <Txt secondary style={{ fontSize: 13 }}>Geo is Normal Mode exclusive. Your wallet, upgrades, inventory and boosters are included in Normal backups.</Txt>
          </View>
          {(error || storageError) && <Txt accessibilityRole="alert" style={{ color: "#ff8585" }}>{error || "Your saved rewards could not be updated. Please retry."}</Txt>}
          <Button icon={ShoppingBag} onPress={() => next(true)}>Visit Geo Shop</Button>
          <Button onPress={() => next(false)}>Continue playing</Button>
        </ScrollView>
      </View>
    </View>
  </Modal>;
}

export default function GeoWelcome() { return GEO_SHOP_ENABLED ? <Welcome /> : null; }
