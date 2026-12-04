import { memo, useEffect, useMemo } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { SvgXml } from "react-native-svg";
import { Image } from "expo-image";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useThemes } from "../theme/ThemeProvider";
import { gameArtForTheme } from "../web/Themes/ThemeGameAssets.js";
import MythicScene from "./MythicScene";

const SVG_PREFIX = 'url("data:image/svg+xml,';

export function decodeSvg(value) {
  if (typeof value !== "string" || !value.startsWith(SVG_PREFIX)) return null;
  try { return decodeURIComponent(value.slice(SVG_PREFIX.length, -2)); } catch { return null; }
}

export function svgAspect(xml) {
  const m = /viewBox="[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)"/.exec(xml || "");
  return m ? parseFloat(m[1]) / parseFloat(m[2]) : 1200 / 700;
}

function splitTop(css) {
  const out = [];
  let depth = 0, start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === "(") depth++;
    else if (css[i] === ")") depth--;
    else if (css[i] === "," && depth === 0) { out.push(css.slice(start, i)); start = i + 1; }
  }
  out.push(css.slice(start));
  return out;
}

// Native supports linear/radial gradients; repeating and conic layers are dropped.
export function parseBackground(value) {
  if (typeof value !== "string" || !value || value === "none") return null;
  const xml = decodeSvg(value);
  if (xml) return { xml };
  const layers = [];
  let color;
  for (const part of splitTop(value)) {
    const layer = part.trim();
    if (/^(linear|radial)-gradient\(/.test(layer)) layers.push(layer);
    else if (/^(#|rgb)/i.test(layer)) color = layer;
  }
  return layers.length || color ? { image: layers.join(","), color } : null;
}

const withRatio = (xml, ratio) => xml.replace("<svg ", '<svg preserveAspectRatio="' + ratio + '" ');

// Repeats a small SVG across the surface (CSS background-repeat).
function tiled(xml, size) {
  const m = /viewBox="[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)"/.exec(xml);
  const inner = xml.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const k = m ? size / parseFloat(m[1]) : 1;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs><pattern id="tile" patternUnits="userSpaceOnUse" width="' + size + '" height="' + size + '"><g transform="scale(' + k + ')">' + inner + '</g></pattern></defs><rect width="100%" height="100%" fill="url(#tile)"/></svg>';
}

// Fills its parent with an SVG illustration or a CSS gradient from the web art engine.
export const ArtLayer = memo(function ArtLayer({ value, align = "xMidYMid slice", tile, style }) {
  const bg = useMemo(() => parseBackground(value), [value]);
  const xml = useMemo(() => bg?.xml ? (tile ? tiled(bg.xml, tile) : withRatio(bg.xml, align)) : null, [bg, tile, align]);
  if (!bg) return null;
  if (xml) return <View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}><SvgXml xml={xml} width="100%" height="100%" /></View>;
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: bg.color, backgroundImage: bg.image || undefined }, style]} />;
});

// Small fixed-size ornament (corner trims, crests, jewels).
export const Ornament = memo(function Ornament({ value, width, height = width, style }) {
  const xml = useMemo(() => decodeSvg(value), [value]);
  if (!xml) return null;
  return <View pointerEvents="none" style={[{ position: "absolute", width, height }, style]}><SvgXml xml={xml} width="100%" height="100%" /></View>;
});

// Concentric etched frame (the web's inset box-shadow stack).
export function Frame({ rings, radii }) {
  if (!rings?.length) return null;
  return <>{rings.map((r, i) => <View key={i} pointerEvents="none" style={[StyleSheet.absoluteFill, radii, { borderWidth: r.width, borderColor: r.color }]} />)}</>;
}

// Gradient, tiled pattern, corner ornaments and frame for a surface of the equipped theme.
export function Surface({ kit, background, tile = true, corners = true, frame = true, radii }) {
  if (!kit) return null;
  return <>
    <ArtLayer value={background} style={radii} />
    {tile && kit.tile?.value && <ArtLayer value={kit.tile.value} tile={kit.tile.size} style={[radii, { opacity: kit.tier === 4 ? 0.7 : 1 }]} />}
    {corners && kit.corners.map((c, i) => <Ornament key={i} value={c.value} width={c.size}
      style={{ top: c.top, left: c.left, bottom: c.bottom, right: c.right }} />)}
    {frame && <Frame rings={kit.frame} radii={radii} />}
  </>;
}

function position(value = "50% 50%") {
  const [left, top] = value.split(" ");
  return { left, top };
}

export const GameArtImage = memo(function GameArtImage({ asset, placement, style }) {
  return <Image source={{ uri: asset.url }} contentFit="cover" transition={250} recyclingKey={asset.id}
    contentPosition={position(placement === "card" ? asset.cardPosition : asset.position)} style={style} />;
});

export function useGameArt(themeId, tier) {
  return useMemo(() => gameArtForTheme(themeId, tier), [themeId, tier]);
}

// Real game screenshots used by Rare and higher themes (web ThemeGameArt).
export function GameArt({ themeId, tier, placement = "preview", fade, style }) {
  const { art } = useThemes();
  const reviewed = useGameArt(themeId, tier);
  const assets = placement === "card" || placement === "gallery"
    ? (tier >= 4 ? reviewed : reviewed.slice(0, 1))
    : reviewed;
  if (!assets.length) return null;
  const background = art?.["--background"] || "#000";
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden" }, style]}>
    {assets.map((asset, i) => i === 0
      ? <GameArtImage key={asset.id} asset={asset} placement={placement} style={StyleSheet.absoluteFill} />
      : <View key={asset.id} style={{ position: "absolute", right: 0, bottom: 0, width: "36%", height: "37%", borderWidth: 1, borderColor: art?.["--accent"], borderTopLeftRadius: 4, overflow: "hidden" }}>
        <GameArtImage asset={asset} placement={placement} style={StyleSheet.absoluteFill} />
      </View>)}
    {fade && <ArtLayer value={"linear-gradient(0deg," + background + "," + background + "00 " + fade + "%)"} />}
  </View>;
}

// A long, slow drift of the Mythic atmosphere layer.
function Atmosphere({ kit }) {
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = withRepeat(withTiming(1, { duration: kit.driftSeconds * 1000, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [x, kit.driftSeconds]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * 24 }, { translateY: x.value * -16 }] }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: 0.82, margin: -30 }, move]}>
    <ArtLayer value={kit.atmosphere} />
  </Animated.View>;
}

// Scenery behind every screen: environment, game screenshots and Mythic atmosphere.
export function Backdrop() {
  const { art, kit, tier, artThemeId } = useThemes();
  const { width, height } = useWindowDimensions();
  const environment = kit?.environment;
  const xml = useMemo(() => decodeSvg(environment), [environment]);
  const reviewed = useGameArt(artThemeId, tier);
  if (!kit || !environment || environment === "none") return null;
  const background = art["--background"];
  // Web: tier 2 covers the page; Rare+ draws the scene at max(100%, 900px) wide from the top centre.
  const sceneWidth = Math.max(width, 900);
  const sceneHeight = xml ? sceneWidth / svgAspect(xml) : 0;
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    {xml
      ? <View style={{ position: "absolute", top: 0, left: (width - sceneWidth) / 2, width: sceneWidth, height: sceneHeight }}><ArtLayer value={environment} align="xMidYMin slice" /></View>
      : <ArtLayer value={environment} />}
    {reviewed.length > 0 && <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: Math.min(height * 0.72, 760), opacity: 0.65 }}>
      <GameArt themeId={artThemeId} tier={tier} placement="equipped" fade={65} />
    </View>}
    {tier === 6 && <View style={[StyleSheet.absoluteFill, { opacity: 0.58 }]}><MythicScene themeId={artThemeId} placement="equipped" /></View>}
    {tier === 6 && kit.atmosphere && <Atmosphere kit={kit} />}
  </View>;
}
