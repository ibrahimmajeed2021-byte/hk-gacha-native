import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pressable, Switch, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Bell, Smartphone } from "lucide-react-native";
import { GEO_SHOP_ENABLED } from "../web/Config/geoShop.js";
import { makeGeoNotificationSchedule } from "../web/Utils/geoPackClock.js";
import { createVisibleScheduler } from "../web/Utils/visibleScheduler.js";
import { MAX_PACKS, REGEN_TIME } from "../web/Hooks/usePacks.js";
import { GAME_AUDIO_EVENT } from "../web/Utils/musicUnlocks.js";
import { FEEDBACK_EVENT, PACK_STATE_EVENT, readFeedback, saveFeedback } from "../web/Utils/feedbackPreferences.js";
import { getPackAlert, makePackSchedule, advanceSchedule, advanceExplicitSchedule } from "../web/Utils/packAlertSchedule.js";
import { haptic, supportsHaptics, stopHaptics } from "../web/Utils/haptics.js";
import { Button, Panel, Txt } from "./ui";
import { useThemes } from "../theme/ThemeProvider";
import { getNotificationState, getPermission, requestPermission, sendTestNotification, subscribeNotifications, syncNotifications } from "../audio/notifications";

const NORMAL_KEY = "hkGacha.progress.v1.normal";

export function currentSchedule() {
  try {
    const progress = JSON.parse(localStorage.getItem(NORMAL_KEY));
    if (GEO_SHOP_ENABLED && progress?.geo) return makeGeoNotificationSchedule(progress, Date.now()) ?? { available: MAX_PACKS, nextAt: null };
    return makePackSchedule(progress, MAX_PACKS, REGEN_TIME);
  } catch { return { available: MAX_PACKS, nextAt: null }; }
}

export function PackFeedbackMonitor() {
  const { t } = useThemes();
  const [notice, setNotice] = useState(null);
  const previous = useRef(null);
  useEffect(() => {
    previous.current = currentSchedule();
    let timeout;
    let prefs = readFeedback();
    const scheduler = createVisibleScheduler((time) => {
      const current = previous.current.version === 2 ? advanceExplicitSchedule(previous.current, time) : advanceSchedule(previous.current, time, MAX_PACKS, REGEN_TIME);
      const alert = getPackAlert(previous.current, current, prefs.notifications, current.capacity ?? MAX_PACKS);
      previous.current = current;
      if (alert) {
        setNotice(alert);
        clearTimeout(timeout);
        timeout = setTimeout(() => setNotice(null), 6500);
      }
      return prefs.notifications === "off" ? null : current.nextAt;
    });
    function refresh() {
      previous.current = currentSchedule();
      void syncNotifications(previous.current, prefs.notifications);
      scheduler.refresh();
    }
    function packState(event) {
      if (event.detail?.reason === "regen") { scheduler.refresh(); return; }
      refresh();
    }
    function preferencesChanged() {
      prefs = readFeedback();
      if (prefs.notifications === "off") setNotice(null);
      if (!prefs.haptics) stopHaptics();
      refresh();
    }
    function feedback(event) {
      const detail = event.detail || {};
      if (detail.kind === "pack") haptic("pack");
      if (detail.kind === "reveal") haptic(["mythic", "legendary"].includes(detail.rarity) ? detail.rarity : detail.achievements?.length ? "reward" : detail.rarity);
    }
    window.addEventListener(PACK_STATE_EVENT, packState);
    window.addEventListener(FEEDBACK_EVENT, preferencesChanged);
    window.addEventListener(GAME_AUDIO_EVENT, feedback);
    refresh();
    return () => {
      scheduler.dispose();
      clearTimeout(timeout);
      window.removeEventListener(PACK_STATE_EVENT, packState);
      window.removeEventListener(FEEDBACK_EVENT, preferencesChanged);
      window.removeEventListener(GAME_AUDIO_EVENT, feedback);
    };
  }, []);
  if (!notice) return null;
  return <SafeAreaView edges={["top"]} pointerEvents="box-none" style={{ position: "absolute", top: 0, left: 0, right: 0, paddingHorizontal: 12 }}>
    <View accessibilityRole="alert" style={{ flexDirection: "row", gap: 12, alignItems: "center", padding: 12, marginTop: 8, borderRadius: t.radius.large, backgroundColor: t.panel, borderWidth: 2, borderColor: t.accent }}>
      <Bell size={22} color={t.accent} />
      <View style={{ flex: 1 }}><Txt style={{ fontWeight: "800" }}>{notice.title}</Txt><Txt secondary style={{ fontSize: 14 }}>{notice.body}</Txt></View>
      <Pressable onPress={() => setNotice(null)} accessibilityLabel="Dismiss pack alert" style={{ minHeight: 40, justifyContent: "center", paddingHorizontal: 6 }}><Txt style={{ color: t.accent, fontWeight: "700" }}>Dismiss</Txt></Pressable>
    </View>
  </SafeAreaView>;
}

const MODES = [["off", "Off", "Do not send pack alerts."], ["each", "Every regenerated pack", "Notify each time one pack is restored, until the inventory is full."], ["full", "Only when inventory is full", "Notify once when your pack storage is full."]];
const PERMISSION = { granted: "Allowed", denied: "Blocked", default: "Not requested yet", unavailable: "Unavailable" };

export default function PackFeedbackSettings() {
  const { t } = useThemes();
  const [prefs, setPrefs] = useState(readFeedback);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [hapticMessage, setHapticMessage] = useState("");
  const [permission, setPermission] = useState("default");
  const state = useSyncExternalStore(subscribeNotifications, getNotificationState);
  useEffect(() => { getPermission().then(setPermission); }, [busy]);
  const save = (patch) => { try { setPrefs(saveFeedback(patch)); return true; } catch { setMessage("Unable to save feedback preferences on this device."); return false; } };

  async function changeMode(mode) {
    setMessage("");
    if (!save({ notifications: mode })) return;
    setBusy(true);
    try {
      if (mode === "off") { setMessage("Pack alerts turned off."); return; }
      let granted = await getPermission();
      if (granted !== "granted") granted = await requestPermission();
      setPermission(granted);
      if (granted === "granted") { await syncNotifications(currentSchedule(), mode); setMessage("Pack alerts scheduled on this device."); }
      else setMessage("In-app alerts enabled. Allow notifications in your device settings to be notified when the game is closed.");
    } finally { setBusy(false); }
  }
  const vibration = supportsHaptics();
  const rows = [
    ["Pack alerts", prefs.notifications === "off" ? "Off" : prefs.notifications === "each" ? "Every regenerated pack" : "Only when full"],
    ["Notification permission", PERMISSION[permission] ?? "Not requested yet"],
    ["Scheduled alerts", prefs.notifications === "off" ? "None" : String(state.pending)],
  ];
  return <>
    <Panel>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><Bell size={24} color={t.accent} /><Txt style={{ fontSize: 20, fontWeight: "800" }}>Pack notifications</Txt></View>
      <View accessibilityLabel="Notification status" style={{ gap: 6 }}>
        {rows.map(([label, value]) => <View key={label} style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}><Txt secondary>{label}</Txt><Txt style={{ fontWeight: "700", flexShrink: 1, textAlign: "right" }}>{value}</Txt></View>)}
      </View>
      <Txt style={{ fontWeight: "800" }}>When should we notify you?</Txt>
      {MODES.map(([id, title, description]) => <Pressable key={id} disabled={busy} onPress={() => void changeMode(id)} accessibilityRole="radio" accessibilityState={{ selected: prefs.notifications === id, disabled: busy }}
        style={{ flexDirection: "row", gap: 12, alignItems: "center", minHeight: 56, padding: 10, borderRadius: t.radius.medium, borderWidth: 1, borderColor: prefs.notifications === id ? t.accent : t.border, backgroundColor: t.surface }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: t.accent, alignItems: "center", justifyContent: "center" }}>
          {prefs.notifications === id && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: t.accent }} />}
        </View>
        <View style={{ flex: 1 }}><Txt style={{ fontWeight: "800" }}>{title}</Txt><Txt secondary style={{ fontSize: 13 }}>{description}</Txt></View>
      </Pressable>)}
      {prefs.notifications !== "off" && <Button disabled={permission !== "granted"} onPress={() => sendTestNotification().then(() => setMessage("A test alert will arrive in 5 seconds. Leave the app to see it.")).catch(() => setMessage("Unable to send a test alert."))}>Send test alert</Button>}
      <Txt secondary style={{ fontSize: 13 }}>Normal Mode only. Alerts stop when inventory is full. Delivery may be delayed by the operating system. Alerts are scheduled on this device, so they keep working while the game is closed.</Txt>
      {permission === "denied" && <Txt secondary style={{ fontSize: 13 }}>Allow notifications in your device settings, then return here.</Txt>}
      {state.error ? <Txt accessibilityRole="alert" style={{ color: "#ff8585", fontSize: 14 }}>{state.error}</Txt> : null}
      {message ? <Txt accessibilityRole="alert" style={{ fontSize: 14 }}>{message}</Txt> : null}
    </Panel>
    <Panel>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><Smartphone size={24} color={t.accent} /><Txt style={{ fontSize: 20, fontWeight: "800" }}>Haptic feedback</Txt></View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56 }}>
        <View style={{ flex: 1 }}><Txt style={{ fontWeight: "800" }}>Vibration feedback</Txt><Txt secondary style={{ fontSize: 13 }}>Pack openings, card reveals and newly unlocked achievements.</Txt></View>
        <Switch value={prefs.haptics} disabled={!vibration} onValueChange={(v) => save({ haptics: v })} trackColor={{ true: t.accent, false: t.border }} thumbColor="#fff" accessibilityLabel="Vibration feedback" />
      </View>
      <Button disabled={!prefs.haptics} onPress={() => setHapticMessage(haptic("mythic", { force: true }) ? "Test vibration requested." : "This device did not accept the vibration request.")}>Test haptic feedback</Button>
      {hapticMessage ? <Txt accessibilityRole="alert" style={{ fontSize: 14 }}>{hapticMessage}</Txt> : null}
    </Panel>
  </>;
}
