import { View } from "react-native";
import { Coins } from "lucide-react-native";
import { GEO_SHOP_ENABLED } from "../web/Config/geoShop.js";
import { GEO_POLICY } from "../web/Config/geoPolicy.js";
import { achievementGeoPreview } from "../web/Utils/geoEconomy.js";
import { Txt } from "./ui";
import { useThemes } from "../theme/ThemeProvider";

const format = (v) => v.toLocaleString("en-GB");

export default function AchievementGeoReward({ achievement, geo, compact = false }) {
  const { t } = useThemes();
  if (!GEO_SHOP_ENABLED) return null;
  const r = achievementGeoPreview("normal", geo, achievement, GEO_POLICY);
  if (!r) return null;
  return <View style={{ gap: 2 }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Coins size={18} color={t.accent} />
      <Txt style={{ fontSize: 14 }}>{r.status === "credited" ? "Geo reward credited" : r.status === "pending" ? "Geo reward pending" : "Reward:"} {r.status !== "credited" && <Txt style={{ fontWeight: "800", fontSize: 14 }}>+{format(r.amount)} Geo</Txt>}</Txt>
    </View>
    {r.status !== "credited" && r.bonusPercent > 0 && <Txt secondary style={{ fontSize: 12, lineHeight: 16 }}>{format(r.base)} base + {format(r.bonusGeo)} Scholar's Wisdom{!compact ? " (" + r.bonusPercent + "%)" : ""}</Txt>}
  </View>;
}
