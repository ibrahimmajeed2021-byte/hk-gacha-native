import { memo, useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, View, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { LockKeyhole } from "lucide-react-native";
import { isCinematic, revealDuration } from "../web/Utils/revealCinematics.js";
import CardArtwork from "./CardArtwork";
import CardDetails from "./CardDetails";
import { Txt } from "./ui";
import { ArtLayer, GameArt } from "./art";
import { useThemes } from "../theme/ThemeProvider";

export function useCardWidth(columns = 2, gutter = 24, gap = 10) {
  const { width } = useWindowDimensions();
  return Math.min(200, Math.floor((width - gutter - gap * (columns - 1)) / columns));
}

function Info({ card, rarity }) {
  return <View style={{ width: "100%", alignItems: "center" }}>
    <Txt numberOfLines={2} style={{ fontSize: 14, fontWeight: "800", lineHeight: 18, marginTop: 6, textAlign: "center" }}>{card.name}</Txt>
    <Txt style={{ color: rarity.color, fontSize: 12, lineHeight: 16, marginTop: 2 }}>{rarity.name}</Txt>
    <Txt numberOfLines={1} style={{ fontSize: 12, lineHeight: 16, textTransform: "capitalize" }}>{String(card.category || "").replace(/-/g, " ")}</Txt>
    <Txt numberOfLines={1} style={{ fontSize: 12, lineHeight: 16 }}>{card.game === "hollow" ? "Hollow Knight" : "Silksong"}</Txt>
  </View>;
}

const frame = (width, color, extra) => ({
  width, aspectRatio: 2 / 3, borderRadius: 12, borderWidth: 2, borderColor: color,
  padding: 10, alignItems: "center", justifyContent: "center", overflow: "hidden", ...extra,
});

function Revealing({ rarity, width }) {
  const pulse = useRef(new Animated.Value(0)).current;
  const big = isCinematic(rarity.id);
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: big ? 500 : 150, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: big ? 500 : 150, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse, big]);
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, big ? 1.06 : 1.03] });
  const colors = rarity.id === "mythic" ? ["#5a1010", "#14090b"] : rarity.id === "legendary" ? ["#594510", "#15130c"] : ["#29364a", "#10141c"];
  return <Animated.View style={{ transform: [{ scale }] }}>
    <LinearGradient colors={colors} style={frame(width, big ? rarity.color : "#65758c")}>
      <Txt accessibilityRole="alert" style={{ color: big ? rarity.color : "#fff", fontWeight: "800", textAlign: "center" }}>
        {rarity.id === "mythic" ? "Beyond the Void" : rarity.id === "legendary" ? "Legendary" : "Revealing..."}
      </Txt>
    </LinearGradient>
  </Animated.View>;
}

const Card = ({ card, rarityConfig, isRevealed, onReveal, revealIndex, isRevealing, isNew = false, animateReveal = true, isLocked = false, packPull = false, collectionView = null, width: widthProp }) => {
  const { t, kit, artThemeId } = useThemes();
  const auto = useCardWidth();
  const width = widthProp || auto;
  const [showDetails, setShowDetails] = useState(false);
  const flip = useRef(new Animated.Value(animateReveal ? 0 : 1)).current;
  const rarity = rarityConfig.rarities.find((i) => i.id === card.rarity) || { id: card.rarity, color: "#ffffff", name: card.rarity };
  const shown = isRevealed && !isRevealing && !isLocked;
  useEffect(() => {
    if (shown && animateReveal) Animated.timing(flip, { toValue: 1, duration: 350, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }).start();
  }, [shown, animateReveal, flip]);

  if (collectionView === "list") return <>
    <Pressable disabled={isLocked} onPress={() => setShowDetails(true)} accessibilityLabel={isLocked ? "Not collected " + card.name : `View ${card.name} details`}
      style={{ width: "100%", flexDirection: "row", alignItems: "center", gap: 12, padding: 8, borderRadius: 12, borderWidth: 2, borderColor: rarity.color, backgroundColor: "#10141c", opacity: isLocked ? 0.75 : 1 }}>
      <View style={{ width: 56, height: 72, alignItems: "center", justifyContent: "center" }}>
        {isLocked ? <LockKeyhole size={28} color="#8a96a8" /> : <CardArtwork card={card} style={{ width: 56, height: 72 }} />}
      </View>
      <View style={{ flex: 1 }}>
        <Txt numberOfLines={2} style={{ fontWeight: "800" }}>{card.name}</Txt>
        <Txt style={{ color: rarity.color, fontSize: 13, lineHeight: 18 }}>{rarity.name}</Txt>
        <Txt secondary numberOfLines={1} style={{ fontSize: 13, lineHeight: 18, textTransform: "capitalize" }}>{String(card.category || "").replace(/-/g, " ")} · {card.game === "hollow" ? "Hollow Knight" : "Silksong"}</Txt>
      </View>
      <Txt style={{ fontSize: 12, color: isLocked ? "#8a96a8" : "#4ade80" }}>{isLocked ? "Not Collected" : "Collected"}</Txt>
    </Pressable>
    {showDetails && <CardDetails card={card} rarityConfig={rarityConfig} onClose={() => setShowDetails(false)} />}
  </>;
  if (isLocked) return <View style={frame(width, rarity.color, { backgroundColor: "#10141c", justifyContent: "space-between" })}>
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 4 }}><LockKeyhole size={36} color="#8a96a8" /><Txt secondary style={{ fontSize: 12 }}>Not Collected</Txt></View>
    <Info card={card} rarity={rarity} />
  </View>;
  if (isRevealing) return <Revealing rarity={rarity} width={width} />;
  if (!isRevealed) return <Pressable accessibilityLabel={Number.isInteger(revealIndex) ? "Reveal card " + (revealIndex + 1) : "Reveal card"} onPress={() => onReveal?.(revealIndex)}>
    <LinearGradient colors={["#29364a", "#10141c"]} style={frame(width, "#65758c")}>
      {kit?.card && <ArtLayer value={kit.card} />}
      {kit?.card && <ArtLayer value={`linear-gradient(0deg, ${t.background}, transparent 48%)`} />}
      {kit && artThemeId && <GameArt themeId={artThemeId} tier={kit.tier} placement="card" />}
      <Txt style={{ fontWeight: "800", fontSize: 14 }}>Tap to Reveal</Txt>
    </LinearGradient>
  </Pressable>;

  const scaleX = flip.interpolate({ inputRange: [0, 1], outputRange: [0.05, 1] });
  return <>
    <Animated.View style={{ transform: [{ scaleX }] }}>
      <LinearGradient colors={["#202632", "#10141c"]} style={frame(width, rarity.color, { justifyContent: "flex-start" })}>
        {isNew && <Txt style={{ position: "absolute", top: 4, left: 4, zIndex: 2, backgroundColor: "#4ade80", color: "#04210f", fontSize: 10, lineHeight: 14, fontWeight: "900", paddingHorizontal: 6, borderRadius: 6, overflow: "hidden" }}>NEW</Txt>}
        {packPull && !isNew && <Txt style={{ position: "absolute", top: 4, left: 4, zIndex: 2, backgroundColor: "#344156", fontSize: 9, lineHeight: 14, fontWeight: "800", paddingHorizontal: 6, borderRadius: 6, overflow: "hidden" }}>DUPLICATE</Txt>}
        <CardArtwork card={card} style={{ width: "100%", height: "48%" }} />
        <Info card={card} rarity={rarity} />
        {collectionView && <Txt style={{ fontSize: 11, lineHeight: 14, color: "#4ade80" }}>Collected</Txt>}
        <Pressable accessibilityLabel={`View ${card.name} details`} onPress={() => setShowDetails(true)} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} />
      </LinearGradient>
    </Animated.View>
    {showDetails && <CardDetails card={card} rarityConfig={rarityConfig} onClose={() => setShowDetails(false)} />}
  </>;
};
export default memo(Card);
