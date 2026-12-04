import { useMemo } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { Linking } from "react-native";
import { Lock, Music, X } from "lucide-react-native";
import { useThemes } from "../theme/ThemeProvider";
import { useGameAudio } from "../audio/AudioProvider";
import CardArtwork from "./CardArtwork";
import { Button, Link, ProgressBar, Txt } from "./ui";

export default function CardDetails({ card, rarityConfig, onClose }) {
  const { t, library, getAvailability } = useThemes();
  const audio = useGameAudio();
  const relatedThemes = useMemo(() => library.filter((th) => th.category !== "standard" && getAvailability(th.id) !== "unavailable" && th.requiredCards?.some((i) => i.id === card.id)), [library, getAvailability, card.id]);
  const regions = relatedThemes.filter((th) => th.category === "regional");
  const rarity = rarityConfig.rarities.find((i) => i.id === card.rarity);
  const color = rarity?.color || "#ffffff";
  const soundtrack = audio.library.find((tr) => tr.cardId === card.id);
  const box = { backgroundColor: t.elevated, borderRadius: t.radius.medium, padding: 12, gap: 6 };
  const note = (s) => <Txt secondary style={{ fontSize: 13, lineHeight: 18 }}>{s}</Txt>;
  return <Modal visible animationType="slide" transparent onRequestClose={onClose}>
    <View style={{ flex: 1, backgroundColor: "#000c", justifyContent: "center", padding: 12 }}>
      <View style={{ maxHeight: "92%", backgroundColor: t.surface, borderColor: color, borderWidth: 2, borderRadius: t.radius.large, overflow: "hidden" }}>
        <View style={{ flexDirection: "row", alignItems: "center", padding: 12, borderBottomWidth: 1, borderColor: t.border }}>
          <Txt style={{ flex: 1, fontWeight: "800" }}>Card details</Txt>
          <Pressable onPress={onClose} accessibilityLabel="Close card details" style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}><X size={24} color={t.text} /></Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 14, gap: 12 }}>
          <CardArtwork card={card} style={{ width: "100%", aspectRatio: 1 }} />
          <Txt style={{ fontSize: 24, fontWeight: "800", lineHeight: 30 }} accessibilityRole="header">{card.name}</Txt>
          {card.artworkRelation && note(`Related artwork: ${card.artworkRelation.name}. ${card.artworkRelation.note || ""}`)}
          <Txt style={{ color, fontWeight: "800" }}>{rarity?.name || card.rarity}</Txt>
          {card.currentRarity && card.currentRarity !== card.rarity && note("Original pull rarity retained for pack scores. Current collection rarity: " + (rarityConfig.rarities.find((r) => r.id === card.currentRarity)?.name || card.currentRarity) + ".")}
          <View style={{ flexDirection: "row", gap: 8 }}>
            <View style={[box, { flex: 1 }]}><Txt secondary style={{ fontSize: 13 }}>Game</Txt><Txt style={{ fontWeight: "700" }}>{card.game === "hollow" ? "Hollow Knight" : "Silksong"}</Txt></View>
            <View style={[box, { flex: 1 }]}><Txt secondary style={{ fontSize: 13 }}>Category</Txt><Txt style={{ fontWeight: "700", textTransform: "capitalize" }}>{String(card.category || "other").replace(/-/g, " ")}</Txt></View>
          </View>
          <View style={box}>
            <Txt style={{ fontWeight: "800" }}>Description</Txt>
            <Txt secondary>{card.description || "No description available."}</Txt>
            {card.descriptionSource?.kind === "wiki" && <Pressable onPress={() => Linking.openURL(card.descriptionSource.url)}><Txt style={{ color: t.accent, fontSize: 13 }}>Excerpt adapted from the Hollow Knight Wiki</Txt></Pressable>}
          </View>
          {regions.length > 0 && <View style={box}>
            <Txt style={{ fontWeight: "800" }}>Related regions</Txt>
            <Txt secondary>{regions.map((x) => x.name).join(" · ")}</Txt>
            {note("Based on regional theme requirements, not an exact in-game location.")}
          </View>}
          {relatedThemes.length > 0 && <View style={box}>
            <Txt style={{ fontWeight: "800" }}>Related theme progress</Txt>
            {note("Normal Mode collection only")}
            {relatedThemes.map((th) => <View key={th.id} style={{ gap: 4 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Txt style={{ fontWeight: "700" }}>{th.name}</Txt>
                <Txt secondary>{th.previouslyEarned ? "Previously earned" : getAvailability(th.id) === "unlocked" ? "Unlocked" : th.percentage.toFixed(1) + "%"}</Txt>
              </View>
              <ProgressBar percent={th.total ? (th.collected / th.total) * 100 : 0} />
              {note(`${th.collected} / ${th.total} required cards`)}
            </View>)}
            <Link to="/themes" onPress={onClose}>Browse themes</Link>
          </View>}
          {card.category === "music" && <View style={box}>
            <Txt style={{ fontWeight: "800" }}>Soundtrack</Txt>
            {audio.isLoading ? <Txt secondary>Loading soundtrack...</Txt>
              : audio.error || !soundtrack ? <Txt secondary>Soundtrack information unavailable.</Txt>
              : soundtrack.unlocked ? <Button icon={Music} disabled={!audio.prefs.musicEnabled} onPress={() => audio.chooseTrack(soundtrack.id)}>Play Soundtrack</Button>
              : <View style={{ flexDirection: "row", gap: 6 }}><Lock size={18} color={t.textSecondary} /><Txt secondary style={{ flex: 1 }}>Collect this card in Normal Mode to unlock its soundtrack.</Txt></View>}
          </View>}
          <Button onPress={onClose}>Close</Button>
        </ScrollView>
      </View>
    </View>
  </Modal>;
}
