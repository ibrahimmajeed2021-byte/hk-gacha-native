import { Pressable, View } from "react-native";
import { Music, Pause, Play, Settings as Cog, Shuffle, X } from "lucide-react-native";
import { Txt, go } from "./ui";
import { useThemes } from "../theme/ThemeProvider";
import { useGameAudio } from "../audio/AudioProvider";

export default function MusicPlayer() {
  const { t } = useThemes();
  const a = useGameAudio();
  if (!a.prefs.musicEnabled) return null;
  const status = a.isLoading ? "Loading music…" : a.error ? "Music unavailable" : a.starting ? "Starting…" : a.playing ? "Now playing" : "Ready to play";
  const btn = { width: 40, height: 40, alignItems: "center", justifyContent: "center" };
  return <View accessibilityRole="toolbar" style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: t.panel, borderTopWidth: 1, borderColor: t.border }}>
    <Music size={20} color={t.accent} />
    <View style={{ flex: 1 }}>
      <Txt numberOfLines={1} style={{ fontWeight: "800", fontSize: 14 }}>{a.track?.title ?? "No soundtrack"}</Txt>
      <Txt secondary numberOfLines={1} style={{ fontSize: 12 }}>{status} · {a.prefs.playback === "loop" ? "Loop" : "Shuffle"}</Txt>
    </View>
    <Pressable onPress={a.togglePlay} disabled={!a.track} accessibilityLabel={a.playing || a.starting ? "Pause music" : "Play music"} style={btn}>
      {a.playing || a.starting ? <Pause size={22} color={t.text} /> : <Play size={22} color={t.text} />}</Pressable>
    {a.prefs.playback === "shuffle" && <Pressable onPress={a.nextTrack} accessibilityLabel="Next track" style={btn}><Shuffle size={20} color={t.text} /></Pressable>}
    <Pressable onPress={() => go("/settings?section=music")} accessibilityLabel="Music settings" style={btn}><Cog size={20} color={t.text} /></Pressable>
    <Pressable onPress={() => a.updatePrefs({ musicEnabled: false })} accessibilityLabel="Turn music off" style={btn}><X size={20} color={t.text} /></Pressable>
  </View>;
}
