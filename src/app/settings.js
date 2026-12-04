import { useCallback, useEffect, useState } from "react";
import { Alert, Linking, Pressable, Share, Switch, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { BookOpen, Bell, ChevronRight, Database, Download, Gamepad2, History, Info, Infinity as InfinityIcon, Layers, Music, Palette, RefreshCw,
  Settings as SettingsIcon, ShieldCheck, Trash2, Type, Upload } from "lucide-react-native";
import Screen from "../components/Screen";
import { SearchField, Segmented } from "../components/controls";
import { Button, Disclosure, Link, PageHeader, Panel, Txt } from "../components/ui";
import { useThemes } from "../theme/ThemeProvider";
import { readReduceThemeMotion, readSkipRevealAnimations, saveReduceThemeMotion, saveSkipRevealAnimations } from "../web/Utils/preferences.js";
import { exportProgress, importProgress } from "../web/Utils/progressBackup.js";
import { deleteSavedProgress, PROGRESS_RESET_EVENT } from "../web/Utils/progressReset.js";
import { MUSIC_PROGRESS_EVENT } from "../web/Utils/musicUnlocks.js";
import { PACK_STATE_EVENT } from "../web/Utils/feedbackPreferences.js";
import { getSettingsMenuGroups, getSettingsSection } from "../web/Utils/settingsSections.js";
import { readProgress } from "../web/Hooks/usePacks.js";
import releaseHistory from "../web/Config/releases.json";

const ICONS = { "software-update": RefreshCw, appearance: Palette, accessibility: Type, music: Music, notifications: Bell, gameplay: Gamepad2, "saved-progress": Database, about: Info, "how-to-play": BookOpen };
const VERSION = releaseHistory[0].version;
const TEXT_LABEL = { default: "Default", large: "Large", "extra-large": "Extra Large" };
const open = (section) => router.push("/settings?section=" + section);

function Row({ title, detail, value, onChange, disabled }) {
  const { t } = useThemes();
  return <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56 }}>
    <View style={{ flex: 1 }}><Txt style={{ fontWeight: "800" }}>{title}</Txt><Txt secondary style={{ fontSize: 13, lineHeight: 18 }}>{detail}</Txt></View>
    <Switch value={value} onValueChange={onChange} disabled={disabled} trackColor={{ true: t.accent, false: t.border }} thumbColor="#fff" accessibilityLabel={title} />
  </View>;
}
const Err = ({ children }) => children ? <Txt accessibilityRole="alert" style={{ color: "#ff8585", fontSize: 14 }}>{children}</Txt> : null;
const SectionHead = ({ icon: I, title }) => { const { t } = useThemes(); return <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><I size={24} color={t.accent} /><Txt style={{ fontSize: 20, fontWeight: "800" }}>{title}</Txt></View>; };

function Appearance() {
  const { equippedTheme: theme, equippedThemeName, equipTheme, savedThemePending, preferenceError } = useThemes();
  const [err, setErr] = useState("");
  const pick = (v) => { try { equipTheme(v); setErr(""); } catch (e) { setErr(e.message || "Unable to save your theme."); } };
  return <Panel>
    <SectionHead icon={Palette} title="Appearance" />
    <Txt style={{ fontWeight: "800" }}>Theme</Txt>
    <Segmented label="Theme" value={theme} onChange={pick} items={[["dark", "Dark"], ["high-contrast", "High Contrast"]]} />
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Palette size={24} color="#fff" /><View><Txt secondary style={{ fontSize: 13 }}>Currently equipped</Txt><Txt style={{ fontWeight: "800" }}>{equippedThemeName}</Txt></View>
    </View>
    <Txt secondary style={{ fontSize: 14 }}>{theme === "dark" ? "The original dark game appearance." : theme === "high-contrast" ? "Improved contrast for easier readability." : "An exclusive appearance earned through your collection."}</Txt>
    {savedThemePending && <Txt secondary style={{ fontSize: 14 }}>Your saved theme is temporarily unavailable. Default Dark is being used until eligibility can be verified.</Txt>}
    <Err>{preferenceError}</Err><Err>{err}</Err>
    <Link to="/themes" icon={Palette}>Browse Theme Collection</Link>
    <Txt secondary style={{ fontSize: 14 }}>Unlock exclusive themes by completing regional, rarity and game collections in Normal Mode.</Txt>
    <Txt secondary style={{ fontSize: 14 }}>Once unlocked, themes can be used in both Normal and Endless Mode.</Txt>
  </Panel>;
}

function Accessibility({ skip, setSkip }) {
  const { t, textSize, setTextSize } = useThemes();
  const [reduce, setReduce] = useState(readReduceThemeMotion);
  const [sizeErr, setSizeErr] = useState("");
  const [motionErr, setMotionErr] = useState("");
  const [skipErr, setSkipErr] = useState("");
  return <Panel>
    <SectionHead icon={Type} title="Reading & motion" />
    <Txt style={{ fontWeight: "800" }}>Text Size</Txt>
    <Segmented label="Text size" value={textSize} onChange={(v) => { try { setTextSize(v); setSizeErr(""); } catch { setSizeErr("Unable to save your text size."); } }}
      items={Object.entries(TEXT_LABEL)} />
    <Txt secondary style={{ fontSize: 14 }}>Adjust text size for improved readability.</Txt>
    <View style={{ padding: 12, borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface }}>
      <Txt style={{ fontWeight: "800" }}>Welcome, Traveller</Txt>
      <Txt secondary>Your next discovery awaits. Reveal a pack and build your collection.</Txt>
    </View>
    <Err>{sizeErr}</Err>
    <Row title="Reduce decorative motion" detail="Suppress decorative theme animations, while keeping card reveal effects unless separately disabled." value={reduce}
      onChange={(v) => { try { saveReduceThemeMotion(v); setReduce(v); setMotionErr(""); } catch { setMotionErr("Unable to save decorative motion preference."); } }} />
    <Txt secondary style={{ fontSize: 13 }}>Your device’s reduced-motion preference also applies to supported effects.</Txt>
    <Err>{motionErr}</Err>
    <Row title="Skip reveal animations" detail="Reveal cards instantly and minimise reward celebration motion." value={skip}
      onChange={(v) => { try { saveSkipRevealAnimations(v); setSkip(v); setReduce(readReduceThemeMotion()); setSkipErr(""); } catch { setSkipErr("Unable to save your preference."); } }} />
    <Err>{skipErr}</Err>
    <Button onPress={() => open("appearance")}>High Contrast & other appearances</Button>
  </Panel>;
}

function Gameplay({ skip, setSkip }) {
  const [err, setErr] = useState("");
  return <Panel>
    <SectionHead icon={Gamepad2} title="Gameplay" />
    <Row title="Skip reveal animations" detail="Reveal cards instantly without animations." value={skip}
      onChange={(v) => { try { saveSkipRevealAnimations(v); setSkip(v); setErr(""); } catch { setErr("Unable to save your preference."); } }} />
    <Err>{err}</Err>
    <Button onPress={() => open("accessibility")}>Accessibility preferences</Button>
  </Panel>;
}

function SaveSummary({ progress, mode }) {
  const { t } = useThemes();
  const unfinished = progress.pack.length > 0 && !progress.pack.every((_, i) => progress.revealed.includes(i));
  const cell = (n, label) => <View style={{ flex: 1, alignItems: "center", padding: 8, borderRadius: t.radius.medium, backgroundColor: t.surface }}>
    <Txt style={{ fontSize: 20, fontWeight: "900", lineHeight: 26 }}>{n}</Txt><Txt secondary style={{ fontSize: 12, lineHeight: 16 }}>{label}</Txt></View>;
  return <View style={{ gap: 6 }}>
    <View style={{ flexDirection: "row", gap: 8 }}>
      {cell(new Set(progress.collectedIds).size.toLocaleString("en-GB"), "Unique cards")}
      {cell(Number(progress.packsOpened || 0).toLocaleString("en-GB"), "Packs opened")}
    </View>
    {unfinished && <Txt secondary style={{ fontSize: 13 }}>An unfinished {mode === "normal" ? "Normal" : "Endless"} pack is saved.</Txt>}
  </View>;
}

function SaveMode({ mode, Icon, title, subtitle, stats, importing, setImporting, refresh }) {
  const { t } = useThemes();
  const name = mode === "normal" ? "Normal" : "Endless";
  const [message, setMessage] = useState("");
  const [pasting, setPasting] = useState(false);
  const [text, setText] = useState("");

  async function doExport() {
    try {
      const { json, filename } = exportProgress(mode);
      await Share.share({ title: filename, message: json });
      setMessage("Backup shared. Save it somewhere safe.");
    } catch (e) { setMessage(e.message || "Unable to export progress."); }
  }
  async function copyBackup() {
    try { const { json } = exportProgress(mode); await Clipboard.setStringAsync(json); setMessage("Backup copied to the clipboard."); }
    catch (e) { setMessage(e.message || "Unable to export progress."); }
  }
  async function doImport(raw) {
    if (!raw.trim() || importing) return;
    setImporting(true);
    try {
      const ok = await importProgress({ size: raw.length, text: async () => raw }, mode);
      if (ok) { refresh(); setPasting(false); setText(""); setMessage("Progress successfully imported."); } else setMessage("Import cancelled.");
    } catch (e) { setMessage(e.message || "Unable to import progress."); }
    finally { setImporting(false); }
  }
  function doDelete() {
    if (importing) return;
    const consequences = mode === "normal"
      ? "Your Normal collection, packs, statistics, history, achievements, earned soundtracks and earned themes will reset. Default soundtracks and standard themes will remain available. If your equipped theme is no longer unlocked, the appearance will return to Default Dark."
      : "Your Endless collection, current pack, statistics and history will reset. Your Normal collection and earned themes will not be affected.";
    Alert.alert("Delete " + name + " progress?", consequences + "\n\nThe other mode and unrelated settings will not be affected. Export a backup first if you wish to restore this progress later. This cannot be undone without a backup.", [
      { text: "Cancel", style: "cancel", onPress: () => setMessage("Deletion cancelled.") },
      { text: "Delete", style: "destructive", onPress: () => {
        try {
          deleteSavedProgress(mode); refresh();
          window.dispatchEvent(new CustomEvent(PROGRESS_RESET_EVENT, { detail: { mode } }));
          if (mode === "normal") {
            window.dispatchEvent(new Event(MUSIC_PROGRESS_EVENT));
            window.dispatchEvent(new CustomEvent(PACK_STATE_EVENT, { detail: { reason: "reset" } }));
          }
          setMessage(name + " progress deleted. You can start a fresh collection.");
        } catch { setMessage("Unable to delete progress. Please try again."); }
      } },
    ]);
  }
  return <View style={{ gap: 10, padding: 14, borderRadius: t.radius.large, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface }}>
    <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><Icon size={26} color={t.accent} />
      <View style={{ flex: 1 }}><Txt style={{ fontSize: 17, fontWeight: "800" }}>{title}</Txt><Txt secondary style={{ fontSize: 13, lineHeight: 18 }}>{subtitle}</Txt></View></View>
    {stats && <SaveSummary progress={stats} mode={mode} />}
    <Button icon={Download} disabled={importing} onPress={doExport}>Export {name} Progress</Button>
    <Button disabled={importing} onPress={copyBackup}>Copy backup to clipboard</Button>
    <Button icon={Upload} disabled={importing} onPress={() => setPasting(!pasting)}>Import {name} Progress</Button>
    {pasting && <View style={{ gap: 8 }}>
      <Txt secondary style={{ fontSize: 13 }}>Paste the contents of a backup file below.</Txt>
      <TextInput multiline value={text} onChangeText={setText} placeholder="Paste backup JSON" placeholderTextColor={t.textSecondary} autoCapitalize="none" autoCorrect={false}
        style={{ minHeight: 100, maxHeight: 180, padding: 10, borderRadius: t.radius.medium, borderWidth: 1, borderColor: t.border, color: t.text, backgroundColor: t.background }} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button style={{ flex: 1 }} onPress={async () => setText(await Clipboard.getStringAsync())}>Paste</Button>
        <Button style={{ flex: 1 }} active disabled={!text.trim() || importing} onPress={() => doImport(text)}>Import</Button>
      </View>
    </View>}
    <Disclosure title={"Reset " + name + " progress"} nested>
      <Txt secondary style={{ fontSize: 14 }}>This permanently removes this mode’s progress. Export a backup first.</Txt>
      <Button icon={Trash2} disabled={importing} onPress={doDelete} style={{ borderColor: "#ff8585" }}>Delete {name} Progress</Button>
    </Disclosure>
    {!!message && <Txt accessibilityRole="alert" style={{ fontSize: 14 }}>{message}</Txt>}
  </View>;
}

function SaveData() {
  const [stats, setStats] = useState(() => ({ normal: readProgress("normal"), endless: readProgress("endless") }));
  const [importing, setImporting] = useState(false);
  const refresh = useCallback(() => setStats({ normal: readProgress("normal"), endless: readProgress("endless") }), []);
  useEffect(() => { refresh(); }, [refresh]);
  const { t } = useThemes();
  return <Panel>
    <SectionHead icon={Database} title="Saved Progress" />
    <Txt secondary style={{ fontSize: 14 }}>Export and restore your collections independently. Backups can only be imported into their original game mode.</Txt>
    <SaveMode mode="normal" Icon={Layers} title="Normal Mode" subtitle="Manage your timed-pack collection." stats={stats.normal} importing={importing} setImporting={setImporting} refresh={refresh} />
    <SaveMode mode="endless" Icon={InfinityIcon} title="Endless Mode" subtitle="Manage your unlimited-pack collection." stats={stats.endless} importing={importing} setImporting={setImporting} refresh={refresh} />
    <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}><ShieldCheck size={22} color={t.accent} />
      <Txt secondary style={{ flex: 1, fontSize: 14 }}>Normal and Endless backups cannot be imported into each other's collections.</Txt></View>
  </Panel>;
}

const displayDate = (d) => {
  if (!d) return "Earlier development";
  const v = new Date(d);
  return Number.isNaN(v.getTime()) ? "Date unavailable" : v.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};
function Notes({ release }) {
  return <View style={{ gap: 4 }}>
    <Txt style={{ fontWeight: "800" }}>{release.title}</Txt><Txt secondary style={{ fontSize: 13 }}>{displayDate(release.date)}</Txt>
    {[["added", "Added"], ["improved", "Improvements & fixes"], ["removed", "Removed"]].map(([k, label]) => release[k]?.length > 0 && <View key={k} style={{ gap: 2 }}>
      <Txt style={{ fontWeight: "700", fontSize: 14 }}>{label}</Txt>
      {release[k].map((item, i) => <Txt key={i} secondary style={{ fontSize: 14, lineHeight: 20 }}>• {item}</Txt>)}</View>)}
  </View>;
}
function SoftwareUpdate() {
  const [limit, setLimit] = useState(5);
  return <Panel>
    <SectionHead icon={RefreshCw} title="Software Update" />
    <Txt style={{ fontWeight: "800" }}>Version {VERSION}</Txt>
    <Txt secondary style={{ fontSize: 14 }}>This native app updates through the app store or Expo. You are using the latest bundled release.</Txt>
    <SectionHead icon={History} title="Release history" />
    {releaseHistory.slice(0, limit).map((r) => <Disclosure key={r.version} title={"Version " + r.version} nested><Notes release={r} /></Disclosure>)}
    {limit < releaseHistory.length && <Button onPress={() => setLimit(limit + 10)}>Show more releases</Button>}
  </Panel>;
}

function Pending({ icon, title, text }) {
  return <Panel><SectionHead icon={icon} title={title} /><Txt secondary>{text}</Txt></Panel>;
}

function About() {
  const { t } = useThemes();
  return <Panel>
    <View style={{ alignItems: "center", gap: 4 }}>
      <View style={{ width: 72, height: 72, borderRadius: 18, backgroundColor: t.elevated, borderWidth: 2, borderColor: t.accent, alignItems: "center", justifyContent: "center" }}><Txt style={{ fontSize: 28, fontWeight: "900", color: t.accent }}>HK</Txt></View>
      <Txt style={{ fontSize: 20, fontWeight: "800" }}>HK Gacha</Txt><Txt secondary>Version {VERSION}</Txt>
    </View>
    <Txt style={{ fontSize: 18, fontWeight: "800" }}>About the project</Txt>
    <Txt secondary>An unofficial fan-made card collection game inspired by Hollow Knight and Hollow Knight: Silksong. Not affiliated with or endorsed by Team Cherry.</Txt>
    <Txt style={{ fontSize: 18, fontWeight: "800" }}>Credits</Txt>
    <Txt secondary>Hollow Knight and Hollow Knight: Silksong were created by Team Cherry. The games, characters and original artwork belong to their respective rights holders. Soundtracks composed by Christopher Larkin. Original synthesized gameplay sound effects and custom theme artwork are part of this project.</Txt>
    <Button onPress={() => Linking.openURL("https://github.com/ibrahimmajeed2021-byte/hk-gatcha-game")}>View project on GitHub</Button>
    <Button onPress={() => open("software-update")}>Software Update & release history</Button>
    <Button onPress={() => router.push("/how-to-play")}>How to Play</Button>
  </Panel>;
}

export default function Settings() {
  const { t, equippedThemeName, textSize } = useThemes();
  const params = useLocalSearchParams();
  const section = getSettingsSection(params.section ? "#" + params.section : "");
  const active = section?.id;
  const [search, setSearch] = useState("");
  const [skip, setSkip] = useState(readSkipRevealAnimations);
  const descriptions = { "software-update": "Version " + VERSION, appearance: equippedThemeName, accessibility: (TEXT_LABEL[textSize] || "Default") + " text" };
  const groups = active ? [] : getSettingsMenuGroups(search, descriptions).map((g) => ({ ...g, items: g.items.filter((i) => i.id !== "install-app") })).filter((g) => g.items.length);

  return <Screen>
    <PageHeader title={section?.name || "Settings"} icon={ICONS[active] || SettingsIcon} backTo={section ? "/settings" : undefined} backLabel="Back to Settings"
      description={section?.description || "Personalise your gameplay experience."} />
    {!active && <>
      <Panel style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ width: 56, height: 56, borderRadius: 14, backgroundColor: t.elevated, borderWidth: 2, borderColor: t.accent, alignItems: "center", justifyContent: "center" }}><Txt style={{ fontSize: 22, fontWeight: "900", color: t.accent }}>HK</Txt></View>
        <View><Txt style={{ fontSize: 18, fontWeight: "800" }}>HK Gacha</Txt><Txt secondary style={{ fontSize: 14 }}>Version {VERSION}</Txt></View>
      </Panel>
      <SearchField value={search} onChange={setSearch} placeholder="Search settings" />
      {groups.map((g) => <View key={g.name} style={{ gap: 6 }}>
        <Txt secondary style={{ fontSize: 13, fontWeight: "800", textTransform: "uppercase" }}>{g.name}</Txt>
        <View style={{ borderRadius: t.radius.large, borderWidth: 1, borderColor: t.border, backgroundColor: t.panel, overflow: "hidden" }}>
          {g.items.map((item, i) => { const I = ICONS[item.id]; return <Pressable key={item.id} accessibilityRole="link" onPress={() => item.id === "how-to-play" ? router.push("/how-to-play") : open(item.id)}
            style={({ pressed }) => ({ minHeight: 64, flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderTopWidth: i ? 1 : 0, borderTopColor: t.border, backgroundColor: pressed ? t.buttonHover : "transparent" })}>
            <I size={24} color={t.accent} />
            <View style={{ flex: 1 }}><Txt style={{ fontWeight: "800" }}>{item.name}</Txt><Txt secondary style={{ fontSize: 13, lineHeight: 18 }}>{descriptions[item.id] || item.description}</Txt></View>
            <ChevronRight size={20} color={t.textSecondary} /></Pressable>; })}
        </View>
      </View>)}
      {groups.length === 0 && <Txt secondary>No settings match your search.</Txt>}
    </>}
    {active === "software-update" && <SoftwareUpdate />}
    {active === "appearance" && <Appearance />}
    {active === "accessibility" && <Accessibility skip={skip} setSkip={setSkip} />}
    {active === "music" && <Pending icon={Music} title="Music & Sound" text="Soundtrack library, volume and sound-effect controls arrive with the audio stage of the port." />}
    {active === "notifications" && <Pending icon={Bell} title="Notifications & Haptics" text="Pack alerts and haptic feedback arrive with the audio and haptics stage of the port." />}
    {active === "gameplay" && <Gameplay skip={skip} setSkip={setSkip} />}
    {active === "saved-progress" && <SaveData />}
    {active === "about" && <About />}
  </Screen>;
}
