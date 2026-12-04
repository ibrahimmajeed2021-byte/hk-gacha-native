import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { MAX_PACKS, REGEN_TIME } from "../web/Hooks/usePacks.js";
import { getPackAlert } from "../web/Utils/packAlertSchedule.js";

const CHANNEL = "pack-alerts";
const LIMIT = 10;
let queue = Promise.resolve();
let state = { pending: 0, error: "" };
const listeners = new Set();
const publish = (next) => { state = next; listeners.forEach((fn) => fn()); };

export const getNotificationState = () => state;
export function subscribeNotifications(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function installNotifications() {
  // The in-game banner covers foreground alerts, so the OS stays quiet while open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export async function getPermission() {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status === "granted" ? "granted" : status === "denied" ? "denied" : "default";
  } catch { return "unavailable"; }
}

export async function requestPermission() {
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(CHANNEL, { name: "Pack alerts", importance: Notifications.AndroidImportance.DEFAULT });
    }
    const { status } = await Notifications.requestPermissionsAsync();
    return status === "granted" ? "granted" : status === "denied" ? "denied" : "default";
  } catch { return "unavailable"; }
}

function deadlinesOf(schedule) {
  if (!schedule) return [];
  if (schedule.version === 2) return schedule.deadlines;
  if (schedule.nextAt === null || schedule.nextAt === undefined) return [];
  return Array.from({ length: Math.max(0, MAX_PACKS - schedule.available) }, (_, i) => schedule.nextAt + i * REGEN_TIME);
}

// Replaces every pending pack alert with those implied by the current schedule.
export function syncNotifications(schedule, mode, now = Date.now()) {
  queue = queue.then(async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (mode === "off" || await getPermission() !== "granted") { publish({ pending: 0, error: "" }); return; }
      const capacity = schedule?.capacity ?? MAX_PACKS;
      let available = schedule?.available ?? capacity;
      let count = 0;
      for (const at of deadlinesOf(schedule).slice(0, LIMIT)) {
        const alert = getPackAlert({ available }, { available: available + 1 }, mode, capacity);
        available += 1;
        if (!alert || at <= now) continue;
        await Notifications.scheduleNotificationAsync({
          content: { title: alert.title, body: alert.body, ...(Platform.OS === "android" ? { channelId: CHANNEL } : null) },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(at), ...(Platform.OS === "android" ? { channelId: CHANNEL } : null) },
        });
        count += 1;
      }
      publish({ pending: count, error: "" });
    } catch {
      publish({ pending: 0, error: "Unable to schedule pack alerts on this device." });
    }
  });
  return queue;
}

export async function sendTestNotification() {
  await Notifications.scheduleNotificationAsync({
    content: { title: "A new pack awaits!", body: "This is a test pack alert." },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, ...(Platform.OS === "android" ? { channelId: CHANNEL } : null) },
  });
}
