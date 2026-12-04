import { Pressable, View } from "react-native";
import { usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { House, Layers, LibraryBig, ShoppingBag, Trophy } from "lucide-react-native";
import { PRIMARY_DESTINATIONS, getNavigationGroup } from "../web/Utils/navigationGroups.js";
import { Txt, go } from "./ui";
import { useThemes } from "../theme/ThemeProvider";

const ICONS = { home: House, packs: Layers, collection: LibraryBig, shop: ShoppingBag, rewards: Trophy };

export default function BottomNav() {
  const { t } = useThemes();
  const insets = useSafeAreaInsets();
  const active = getNavigationGroup(usePathname());
  return <View style={{ flexDirection: "row", gap: 4, padding: 6, paddingBottom: insets.bottom + 6, backgroundColor: t.surface, borderTopWidth: 1, borderColor: t.border }}>
    {PRIMARY_DESTINATIONS.map((d) => {
      const Icon = ICONS[d.id];
      const on = active === d.id;
      return <Pressable key={d.id} onPress={() => go(d.to)} accessibilityRole="tab" accessibilityState={{ selected: on }}
        style={{ flex: 1, minHeight: 52, alignItems: "center", justifyContent: "center", gap: 2, borderRadius: t.radius.medium, borderWidth: 1,
          borderColor: on ? t.border : "transparent", backgroundColor: on ? t.button : "transparent" }}>
        <Icon size={22} color={on ? t.accent : t.textSecondary} />
        <Txt style={{ fontSize: 12, lineHeight: 16, fontWeight: on ? "700" : "400", color: on ? t.accent : t.textSecondary }}>{d.label}</Txt>
      </Pressable>;
    })}
  </View>;
}
