import { Pressable, View } from "react-native";
import { usePathname } from "expo-router";
import { History, Infinity as InfinityIcon, Layers, ShoppingBag } from "lucide-react-native";
import { getPackSectionLinks } from "../web/Utils/navigationGroups.js";
import { Txt, go } from "./ui";
import { useThemes } from "../theme/ThemeProvider";

const icons = { normal: Layers, endless: InfinityIcon, history: History, shop: ShoppingBag };
export default function PackSectionNav({ mode = "normal" }) {
  const { t } = useThemes();
  const path = usePathname().replace(/\/+$/, "");
  return <View style={{ flexDirection: "row", gap: 6 }}>
    {getPackSectionLinks(mode).map((item) => {
      const Icon = icons[item.id];
      const on = path === item.path;
      return <Pressable key={item.id} onPress={() => go(item.to)} accessibilityRole="link"
        style={{ flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 4, borderRadius: t.radius.medium, borderWidth: 1,
          borderColor: on ? t.accent : t.border, backgroundColor: on ? t.button : t.surface }}>
        <Icon size={18} color={on ? t.accent : t.textSecondary} />
        <Txt style={{ fontSize: 13, lineHeight: 18, fontWeight: on ? "800" : "500", color: on ? t.accent : t.textSecondary }}>{item.label}</Txt>
      </Pressable>;
    })}
  </View>;
}
