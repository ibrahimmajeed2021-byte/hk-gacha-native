import { Pressable, View } from "react-native";
import { usePathname } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { House, Layers, LibraryBig, ShoppingBag, Trophy } from "lucide-react-native";
import { PRIMARY_DESTINATIONS, getNavigationGroup } from "../web/Utils/navigationGroups.js";
import { Txt, go } from "./ui";
import { useThemes } from "../theme/ThemeProvider";
import { ArtLayer } from "./art";

const ICONS = { home: House, packs: Layers, collection: LibraryBig, shop: ShoppingBag, rewards: Trophy };

export default function BottomNav() {
  const { t, kit } = useThemes();
  const insets = useSafeAreaInsets();
  const active = getNavigationGroup(usePathname());
  const nav = kit?.navBg;
  const tab = kit?.tier >= 5 ? kit.radii.tab : { borderRadius: t.radius.medium };
  return <View style={{ flexDirection: "row", gap: 4, padding: 6, paddingBottom: insets.bottom + 6, backgroundColor: t.surface, borderTopWidth: 1, borderColor: t.border, overflow: "hidden" }}>
    {nav && <ArtLayer value={nav} />}
    {kit?.tile?.value && <ArtLayer value={kit.tile.value} tile={kit.tile.size} />}
    {PRIMARY_DESTINATIONS.map((d) => {
      const Icon = ICONS[d.id];
      const on = active === d.id;
      return <Pressable key={d.id} onPress={() => go(d.to)} accessibilityRole="tab" accessibilityState={{ selected: on }}
        style={{ flex: 1, minHeight: 52, alignItems: "center", justifyContent: "center", gap: 2, ...tab, borderWidth: 1,
          borderColor: on ? t.border : "transparent", backgroundColor: on ? t.button : "transparent" }}>
        <Icon size={22} color={on ? t.accent : t.textSecondary} />
        <Txt style={{ fontSize: 12, lineHeight: 16, fontWeight: on ? "700" : "400", color: on ? t.accent : t.textSecondary }}>{d.label}</Txt>
      </Pressable>;
    })}
  </View>;
}
