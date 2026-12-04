import { useState } from "react";
import { Modal, Pressable, ScrollView, TextInput, View } from "react-native";
import { Check, ChevronDown, Search, X } from "lucide-react-native";
import { Txt } from "./ui";
import { useThemes } from "../theme/ThemeProvider";

// Equal-width segmented buttons; `items` is [[id, label, count?]].
export function Segmented({ items, value, onChange, label }) {
  const { t } = useThemes();
  return <View accessibilityLabel={label} style={{ flexDirection: "row", gap: 6 }}>
    {items.map(([id, text, count]) => {
      const on = value === id;
      return <Pressable key={id} onPress={() => onChange(id)} accessibilityRole="button" accessibilityState={{ selected: on }}
        style={{ flex: 1, minHeight: 44, paddingVertical: 6, paddingHorizontal: 4, alignItems: "center", justifyContent: "center", borderRadius: t.radius.medium,
          borderWidth: 1, borderColor: on ? t.accent : t.border, backgroundColor: on ? t.button : t.surface }}>
        {count !== undefined && <Txt style={{ fontWeight: "800", fontSize: 16, lineHeight: 20, color: on ? t.accent : t.text }}>{count.toLocaleString("en-GB")}</Txt>}
        <Txt style={{ fontSize: 13, lineHeight: 17, fontWeight: on ? "800" : "500", color: on ? t.accent : t.textSecondary, textAlign: "center" }}>{text}</Txt>
      </Pressable>;
    })}
  </View>;
}

// options: [{value,label,group?}]. Opens a bottom sheet, like a native <select>.
export function Select({ label, value, options, onChange, style }) {
  const { t } = useThemes();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  let lastGroup;
  return <>
    <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={label}
      style={[{ minHeight: 48, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface }, style]}>
      <View style={{ flex: 1 }}>
        <Txt secondary style={{ fontSize: 11, lineHeight: 14 }}>{label}</Txt>
        <Txt numberOfLines={1} style={{ fontWeight: "600" }}>{current?.label ?? ""}</Txt>
      </View>
      <ChevronDown size={20} color={t.textSecondary} />
    </Pressable>
    <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
      <Pressable style={{ flex: 1, backgroundColor: "#0009", justifyContent: "flex-end" }} onPress={() => setOpen(false)}>
        <Pressable style={{ maxHeight: "75%", backgroundColor: t.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, borderColor: t.border, borderWidth: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", padding: 14, gap: 8 }}>
            <Txt style={{ flex: 1, fontWeight: "800", fontSize: 18 }}>{label}</Txt>
            <Pressable onPress={() => setOpen(false)} accessibilityLabel="Close" hitSlop={10}><X size={24} color={t.text} /></Pressable>
          </View>
          <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
            {options.map((o) => {
              const header = o.group && o.group !== lastGroup ? o.group : null;
              lastGroup = o.group;
              const on = o.value === value;
              return <View key={o.value}>
                {header && <Txt secondary style={{ paddingHorizontal: 14, paddingTop: 10, fontWeight: "800", fontSize: 13 }}>{header}</Txt>}
                <Pressable disabled={o.disabled} onPress={() => { onChange(o.value); setOpen(false); }} accessibilityRole="button" accessibilityState={{ selected: on }}
                  style={{ minHeight: 48, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: on ? t.elevated : "transparent", opacity: o.disabled ? 0.4 : 1 }}>
                  <Txt style={{ flex: 1, color: on ? t.accent : t.text, fontWeight: on ? "800" : "400" }}>{o.label}</Txt>
                  {on && <Check size={20} color={t.accent} />}
                </Pressable>
              </View>;
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  </>;
}

export function SearchField({ value, onChange, placeholder }) {
  const { t } = useThemes();
  return <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, minHeight: 48, borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface }}>
    <Search size={19} color={t.textSecondary} />
    <TextInput accessibilityLabel="Search cards" placeholder={placeholder} placeholderTextColor={t.textSecondary} value={value} onChangeText={onChange}
      autoCorrect={false} returnKeyType="search" style={{ flex: 1, color: t.text, fontSize: 16, minHeight: 44 }} />
    {!!value && <Pressable onPress={() => onChange("")} accessibilityLabel="Clear search" hitSlop={10}><X size={20} color={t.textSecondary} /></Pressable>}
  </View>;
}
