import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { Music, Trophy, X } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import useMusicLibrary from "../web/Hooks/useMusicLibrary.js";
import { GAME_AUDIO_EVENT, getRandomTrack, getPreferredTrack } from "../web/Utils/musicUnlocks.js";
import { readAudioPreferences, saveAudioPreferences, normalizeAudioPreferences } from "../web/Utils/audioPreferences.js";
import { CINEMATIC_EVENT, cinematicVolume, revealDuration, isCinematic } from "../web/Utils/revealCinematics.js";
import { createMusicVisibilityState } from "../web/Utils/audioLifecycle.js";
import { ACHIEVEMENT_RARITIES } from "../web/Utils/achievements.js";
import { PROGRESS_RESET_EVENT } from "../web/Utils/progressReset.js";
import { playGameFeedback, playRevealPrelude, cancelRevealPrelude, stopGameSounds } from "./sounds";
import { Txt, go } from "../components/ui";
import { useThemes } from "../theme/ThemeProvider";

const Ctx = createContext({ library: [], unlockedTracks: [], isLoading: false, error: null, prefs: { musicEnabled: false }, chooseTrack() {}, updatePrefs() {} });
export const useGameAudio = () => useContext(Ctx);

const hidden = () => Boolean(globalThis.document?.hidden);

export function AudioProvider({ children }) {
  const music = useMusicLibrary();
  const { t } = useThemes();
  const [prefs, setPrefs] = useState(readAudioPreferences);
  const prefsRef = useRef(prefs);
  const player = useRef(null);
  const loadedUri = useRef(null);
  const duck = useRef(1);
  const duckTimer = useRef(null);
  const intent = useRef(false);
  const autoAttempted = useRef(false);
  const visibility = useRef(null);
  if (!visibility.current) visibility.current = createMusicVisibilityState();
  const onReturn = useRef(null);
  const [currentId, setCurrentId] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [starting, setStarting] = useState(false);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [notices, setNotices] = useState([]);
  const noticeId = useRef(0);
  const trackRef = useRef(null);
  const track = music.unlockedTracks.find((x) => x.id === currentId) || getPreferredTrack(music.unlockedTracks, prefs.trackId);
  trackRef.current = track;

  const canPlay = () => visibility.current.canPlay(prefsRef.current.musicEnabled, hidden());

  function ensurePlayer() {
    if (player.current) return player.current;
    const p = createAudioPlayer(null);
    p.addListener("playbackStatusUpdate", (status) => {
      if (!intent.current) { setPlaying(false); return; }
      setPlaying(Boolean(status.playing));
      if (status.playing) setStarting(false);
      if (status.didJustFinish) handleEnded();
    });
    player.current = p;
    return p;
  }

  function applyVolume() {
    if (!player.current) return;
    player.current.volume = prefsRef.current.musicVolume * duck.current;
    player.current.loop = prefsRef.current.playback === "loop";
  }

  function updatePrefs(patch) {
    const previous = prefsRef.current;
    const next = normalizeAudioPreferences({ ...previous, ...patch });
    prefsRef.current = next;
    setPrefs(next);
    try { saveAudioPreferences(next); setSaveError(""); }
    catch { setSaveError("Audio settings could not be saved on this device."); }
    applyVolume();
    if (previous.musicEnabled !== next.musicEnabled) {
      if (!next.musicEnabled) { stopPlayback(); release(); setMessage(""); }
      else { autoAttempted.current = false; if (next.autoStart) startTrack(trackRef.current); }
    }
  }

  function release() {
    try { player.current?.pause(); } catch { /* ignore */ }
    loadedUri.current = null;
  }

  function startTrack(next = trackRef.current) {
    if (!canPlay() || !next || !music.unlockedTracks.some((x) => x.id === next.id)) return;
    autoAttempted.current = true;
    intent.current = true;
    setCurrentId(next.id);
    setMessage("");
    setStarting(true);
    try {
      const p = ensurePlayer();
      if (loadedUri.current !== next.audioUrl) {
        p.replace({ uri: next.audioUrl });
        loadedUri.current = next.audioUrl;
      }
      applyVolume();
      p.play();
    } catch {
      intent.current = false; setStarting(false); setPlaying(false);
      setMessage("Playback could not start. Tap Play to retry.");
    }
  }
  function stopPlayback() {
    intent.current = false;
    try { player.current?.pause(); } catch { /* ignore */ }
    setPlaying(false); setStarting(false);
  }
  function pause() { visibility.current.cancelResume(); autoAttempted.current = true; stopPlayback(); }
  function togglePlay() { if (playing || starting) pause(); else startTrack(); }
  function chooseTrack(id) {
    const next = music.unlockedTracks.find((x) => x.id === id);
    if (!next || !canPlay()) return;
    updatePrefs({ trackId: id });
    setCurrentId(id);
    startTrack(next);
  }
  function nextTrack() {
    const next = getRandomTrack(music.unlockedTracks, trackRef.current?.id);
    if (next) startTrack(next);
  }
  function changePlayback(playback) {
    updatePrefs({ playback });
    if (playback === "loop" && track) updatePrefs({ trackId: track.id });
  }
  function handleEnded() {
    if (!intent.current || !canPlay()) return;
    if (prefsRef.current.playback === "shuffle") nextTrack();
    else { try { player.current?.seekTo(0); player.current?.play(); } catch { /* ignore */ } }
  }

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "mixWithOthers", shouldPlayInBackground: false }).catch(() => {});
    return () => { try { player.current?.remove(); } catch { /* ignore */ } player.current = null; stopGameSounds(); };
  }, []);

  // Start the saved soundtrack once the manifest is available.
  useEffect(() => {
    if (!canPlay() || music.isLoading || music.error || !track || !prefs.autoStart || autoAttempted.current) return;
    startTrack(track);
  }, [music.isLoading, music.error, track?.id, prefs.autoStart, prefs.musicEnabled]);

  // Music is foreground-only, like the web game: pause when the app is hidden
  // and resume if it was playing when the user returns.
  onReturn.current = (resume) => {
    if (!canPlay() || music.isLoading || music.error || !trackRef.current) return;
    if (resume || (prefsRef.current.autoStart && !autoAttempted.current)) startTrack(trackRef.current);
  };
  useEffect(() => {
    function hide() {
      visibility.current.hide(intent.current);
      stopPlayback();
      stopGameSounds();
      setMessage("");
    }
    function show() {
      if (hidden()) return;
      onReturn.current?.(visibility.current.show());
    }
    const changed = () => (hidden() ? hide() : show());
    document.addEventListener("visibilitychange", changed);
    if (hidden()) hide();
    return () => document.removeEventListener("visibilitychange", changed);
  }, []);

  // A restored older backup can relock a track.
  useEffect(() => {
    if (music.isLoading || music.error || !currentId) return;
    if (!music.unlockedTracks.some((x) => x.id === currentId)) {
      pause(); release(); setCurrentId(null);
      setMessage("The previous soundtrack is no longer unlocked.");
    }
  }, [currentId, music.unlockedTracks, music.isLoading, music.error]);

  // Legendary and Mythic reveals duck the soundtrack and play a prelude.
  useEffect(() => {
    function resetCinematic() {
      clearTimeout(duckTimer.current);
      duckTimer.current = null;
      duck.current = 1;
      cancelRevealPrelude();
      applyVolume();
    }
    function cinematic(event) {
      resetCinematic();
      const { kind, rarity } = event.detail ?? {};
      if (kind !== "start" || !isCinematic(rarity) || hidden() || prefsRef.current.effectsMuted || !prefsRef.current.effectsVolume) return;
      duck.current = cinematicVolume(rarity);
      applyVolume();
      playRevealPrelude(rarity);
      duckTimer.current = setTimeout(resetCinematic, revealDuration(rarity));
    }
    window.addEventListener(CINEMATIC_EVENT, cinematic);
    return () => { window.removeEventListener(CINEMATIC_EVENT, cinematic); resetCinematic(); };
  }, []);

  useEffect(() => {
    function feedback(event) {
      const detail = event.detail || {};
      playGameFeedback(detail.kind, detail.rarity, prefsRef.current);
      const additions = [];
      if (detail.music) additions.push({ id: ++noticeId.current, type: "music", items: [detail.music] });
      if (detail.achievements?.length) additions.push({ id: ++noticeId.current, type: "achievement", items: detail.achievements });
      if (additions.length) setNotices((old) => [...old, ...additions]);
    }
    const resetRewards = (event) => { if (event.detail?.mode === "normal") setNotices([]); };
    window.addEventListener(GAME_AUDIO_EVENT, feedback);
    window.addEventListener(PROGRESS_RESET_EVENT, resetRewards);
    return () => {
      window.removeEventListener(GAME_AUDIO_EVENT, feedback);
      window.removeEventListener(PROGRESS_RESET_EVENT, resetRewards);
    };
  }, []);
  const notice = notices[0];
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotices((old) => old.slice(1)), 6500);
    return () => clearTimeout(timer);
  }, [notice]);

  const value = useMemo(() => ({ ...music, prefs, updatePrefs, track, playing, starting, message, saveError, togglePlay, chooseTrack, nextTrack, changePlayback }),
    [music, prefs, track, playing, starting, message, saveError]);
  const order = Object.keys(ACHIEVEMENT_RARITIES);
  const strongest = notice?.items.reduce((best, item) => order.indexOf(item.rarity) > order.indexOf(best.rarity) ? item : best, notice.items[0]);
  const color = ACHIEVEMENT_RARITIES[strongest?.rarity]?.color || t.accent;
  const geo = (item) => Number.isSafeInteger(item.geoEarned ?? item.geo) && (item.geoEarned ?? item.geo) > 0 ? " · +" + (item.geoEarned ?? item.geo) + " Geo" : "";

  return <Ctx.Provider value={value}>
    {children}
    {notice && <SafeAreaView edges={["top"]} pointerEvents="box-none" style={{ position: "absolute", top: 0, left: 0, right: 0, paddingHorizontal: 12 }}>
      <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ flexDirection: "row", gap: 12, alignItems: "flex-start", padding: 12, borderRadius: t.radius.large,
        backgroundColor: t.panel, borderWidth: 2, borderColor: color, marginTop: 8 }}>
        {notice.type === "music" ? <Music size={26} color={color} /> : <Trophy size={26} color={color} />}
        <View style={{ flex: 1, gap: 2 }}>
          <Txt style={{ fontWeight: "800" }}>{notice.type === "music" ? "Soundtrack unlocked!" : notice.items.length > 1 ? "Achievements unlocked!" : "Achievement unlocked!"}</Txt>
          {notice.items.map((item) => <Txt key={item.id} secondary style={{ fontSize: 14 }}>
            {item.name}{notice.type === "achievement" ? " · " + (ACHIEVEMENT_RARITIES[item.rarity]?.name || "") + geo(item) : ""}
          </Txt>)}
          {notice.type === "music" && <Pressable onPress={() => { setNotices((o) => o.slice(1)); go("/settings?section=music"); }} accessibilityRole="link" style={{ minHeight: 32, justifyContent: "center" }}>
            <Txt style={{ color: t.accent, fontWeight: "700", fontSize: 14 }}>Available in Music Settings</Txt></Pressable>}
        </View>
        <Pressable onPress={() => setNotices((o) => o.slice(1))} accessibilityLabel="Dismiss notification" style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}><X size={20} color={t.text} /></Pressable>
      </View>
    </SafeAreaView>}
  </Ctx.Provider>;
}
