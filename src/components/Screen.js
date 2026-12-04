import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemes } from "../theme/ThemeProvider";

// 12px page gap matches the web's mobile layout.
export default function Screen({ children, scrollRef }) {
  const { t } = useThemes();
  const insets = useSafeAreaInsets();
  return <ScrollView ref={scrollRef} style={{ flex: 1, backgroundColor: t.background }}
    contentContainerStyle={{ padding: 12, paddingTop: insets.top + 12, paddingBottom: 24, gap: 12 }}
    keyboardShouldPersistTaps="handled">
    {children}
  </ScrollView>;
}
