import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import * as E from "../logic/engine";

const KEY = (mode) => `hkGacha.progress.v1.${mode}`;
const MODE_KEY = "hkGacha.mode";
const Ctx = createContext(null);

export function GameProvider({ children }) {
  const [mode, setModeState] = useState("normal");
  const [data, setData] = useState({ normal: null, endless: null });
  const ref = useRef(data);
  ref.current = data;

  useEffect(() => {
    (async () => {
      const m = (await AsyncStorage.getItem(MODE_KEY)) || "normal";
      const load = async (mode) => {
        try {
          const raw = await AsyncStorage.getItem(KEY(mode));
          const p = raw ? { ...E.emptyProgress(mode), ...JSON.parse(raw) } : E.emptyProgress(mode);
          return E.settleClock(p, Date.now());
        } catch {
          return E.emptyProgress(mode);
        }
      };
      setData({ normal: await load("normal"), endless: await load("endless") });
      setModeState(m);
    })();
  }, []);

  const commit = useCallback((m, fn) => {
    const current = ref.current[m];
    if (!current) return;
    const next = fn(current);
    if (next === current) return;
    const stamped = { ...next, savedAt: Date.now() };
    ref.current = { ...ref.current, [m]: stamped };
    setData(ref.current);
    AsyncStorage.setItem(KEY(m), JSON.stringify(stamped));
  }, []);

  const progress = data[mode];

  const value = {
    ready: !!(data.normal && data.endless),
    mode,
    progress,
    setMode: (m) => {
      setModeState(m);
      AsyncStorage.setItem(MODE_KEY, m);
    },
    settle: () => commit(mode, (p) => E.settleClock(p, Date.now())),
    openPack: () => commit(mode, (p) => E.openPack(p, Date.now())),
    reveal: (i) => {
      const p = ref.current[mode];
      const card = p?.pack && E.CARD_MAP.get(p.pack.cards[i]);
      commit(mode, (s) => E.revealSlot(s, i, Date.now()));
      if (card && (card.rarity === "legendary" || card.rarity === "mythic")) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      } else {
        Haptics.selectionAsync().catch(() => {});
      }
    },
    revealAll: () => commit(mode, (p) => E.revealAll(p, Date.now())),
    buy: (id) => commit("normal", (p) => E.buyUpgrade(p, id)),
    reset: (m) => {
      const fresh = E.emptyProgress(m);
      ref.current = { ...ref.current, [m]: fresh };
      setData(ref.current);
      AsyncStorage.setItem(KEY(m), JSON.stringify(fresh));
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useGame = () => useContext(Ctx);

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
