import { useState } from "react";
import { Pressable, Switch, View } from "react-native";
import Slider from "@react-native-community/slider";
import { CheckCircle, Lock, Music } from "lucide-react-native";
import { Button, Panel, ProgressBar, Txt } from "./ui";
import { Segmented, SearchField, Select } from "./controls";
import { useThemes } from "../theme/ThemeProvider";
import { useGameAudio } from "../audio/AudioProvider";
import { prepareGameSounds, playGameFeedback } from "../audio/sounds";

function Toggle({ title, detail, value, onChange, disabled }) {
  const { t } = useThemes();
  return <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56 }}>
    <View style={{ flex: 1 }}><Txt style={{ fontWeight: "800" }}>{title}</Txt><Txt secondary style={{ fontSize: 13, lineHeight: 18 }}>{detail}</Txt></View>
    <Switch value={value} onValueChange={onChange} disabled={disabled} trackColor={{ true: t.accent, false: t.border }} thumbColor="#fff" accessibilityLabel={title} />
  </View>;
}

function Volume({ label, value, onChange, disabled }) {
  const { t } = useThemes();
  return <View style={{ gap: 2, opacity: disabled ? 0.5 : 1 }}>
    <Txt style={{ fontWeight: "700" }}>{label} <Txt style={{ fontWeight: "900" }}>{Math.round(value * 100)}%</Txt></Txt>
    <Slider minimumValue={0} maximumValue={100} step={1} value={Math.round(value * 100)} disabled={disabled} onSlidingComplete={(v) => onChange(v / 100)}
      minimumTrackTintColor={t.accent} maximumTrackTintColor={t.border} thumbTintColor={t.accent} accessibilityLabel={label} style={{ height: 40 }} />
  </View>;
}

export default function MusicSettings() {
  const { t } = useThemes();
  const a = useGameAudio();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const tracks = a.library.filter((x) => (filter === "all" || (filter === "unlocked" ? x.unlocked : !x.unlocked)) && x.title.toLowerCase().includes(search.trim().toLowerCase()));
  const effectsOff = a.prefs.effectsMuted || !a.prefs.effectsVolume;
  return <Panel>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><Music size={24} color={t.accent} /><Txt style={{ fontSize: 20, fontWeight: "800" }}>Music & Sound</Txt></View>
    <Txt secondary style={{ fontSize: 14 }}>Collect Music cards in Normal Mode to unlock soundtracks. Endless Mode does not unlock music. Your unlocked tracks can play in either mode.</Txt>
    <Toggle title="Background music" detail="Enable music while playing. Turning this off stops playback and hides the player. Sound effects are unchanged." value={a.prefs.musicEnabled} onChange={(v) => a.updatePrefs({ musicEnabled: v })} />
    <Toggle title="Play music on startup" detail="Resume your selected unlocked soundtrack when you open the game, if music is enabled." value={a.prefs.autoStart} disabled={!a.prefs.musicEnabled} onChange={(v) => a.updatePrefs({ autoStart: v })} />
    <Volume label="Music volume" value={a.prefs.musicVolume} disabled={!a.prefs.musicEnabled} onChange={(v) => a.updatePrefs({ musicVolume: v })} />
    <Txt style={{ fontWeight: "800" }}>Playback mode</Txt>
    <Segmented label="Playback mode" value={a.prefs.playback} onChange={a.changePlayback} items={[["loop", "Loop track"], ["shuffle", "Shuffle unlocked"]]} />
    <Txt secondary style={{ fontSize: 13 }}>Choose a track below to start playing. Music continues between game pages, but stops when you leave the app or lock your device.</Txt>
    <Toggle title="Mute sound effects" detail="Pack opening and card reveals." value={a.prefs.effectsMuted} onChange={(v) => a.updatePrefs({ effectsMuted: v })} />
    <Volume label="Effects volume" value={a.prefs.effectsVolume} onChange={(v) => a.updatePrefs({ effectsVolume: v })} />
    <Button disabled={effectsOff} onPress={() => { prepareGameSounds(); playGameFeedback("reveal", "rare", a.prefs); }}>Test sound effect</Button>
    {a.saveError ? <Txt accessibilityRole="alert" style={{ color: "#ff8585" }}>{a.saveError}</Txt> : null}
    {a.message ? <Txt accessibilityRole="alert" secondary style={{ fontSize: 14 }}>{a.message}</Txt> : null}
    <Txt style={{ fontSize: 18, fontWeight: "800", marginTop: 6 }}>Soundtrack Library</Txt>
    {a.isLoading ? <Txt accessibilityRole="alert">Loading soundtracks…</Txt>
      : a.error || !a.totalTracks ? <View style={{ gap: 8 }}><Txt accessibilityRole="alert">Could not load the music library.</Txt><Button onPress={a.loadData}>Retry</Button></View>
      : <>
        <Txt><Txt style={{ fontWeight: "800" }}>{a.unlockedCount} / {a.totalTracks} unlocked</Txt> · {Math.round(a.percentage)}%</Txt>
        <ProgressBar percent={a.percentage} />
        <SearchField value={search} onChange={setSearch} placeholder="Search soundtracks" />
        <Select label="Filter soundtracks" value={filter} onChange={setFilter} options={[{ value: "all", label: "All soundtracks" }, { value: "unlocked", label: "Unlocked" }, { value: "locked", label: "Locked" }]} />
        {tracks.length ? tracks.map((x) => <View key={x.id} style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 56, padding: 10, borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface }}>
          {x.unlocked ? <CheckCircle size={20} color={t.accent} /> : <Lock size={20} color={t.textSecondary} />}
          <View style={{ flex: 1 }}>
            <Txt style={{ fontWeight: "800" }}>{x.title}</Txt>
            <Txt secondary style={{ fontSize: 13 }}>{x.game === "hollow" ? "Hollow Knight" : "Silksong"} · {x.defaultUnlocked ? "Default" : x.unlocked ? "Unlocked" : "Locked — collect Music card"}</Txt>
          </View>
          {x.unlocked && <Pressable disabled={!a.prefs.musicEnabled} onPress={() => a.chooseTrack(x.id)} accessibilityLabel={"Play " + x.title}
            style={{ minHeight: 40, paddingHorizontal: 14, justifyContent: "center", borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.accent, opacity: a.prefs.musicEnabled ? 1 : 0.4 }}>
            <Txt style={{ fontWeight: "700", color: t.accent }}>{a.track?.id === x.id && a.playing ? "Playing" : "Play"}</Txt></Pressable>}
        </View>) : <Txt>No matching soundtracks.</Txt>}
      </>}
    <Txt secondary style={{ fontSize: 13 }}>Music composed by Christopher Larkin. Used with permission. Sound effects are original synthesized cues.</Txt>
  </Panel>;
}
