import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useGlobalSearchParams, usePathname } from "expo-router";
import { RATE_CHANGE_EVENT } from "../web/Utils/rateBreakdown.js";
import { PROGRESS_RESET_EVENT } from "../web/Utils/progressReset.js";
import { MUSIC_PROGRESS_EVENT } from "../web/Utils/musicUnlocks.js";
import { getThemeTier } from "../web/Themes/ThemeRarity.js";
import { readReduceThemeMotion } from "../web/Utils/preferences.js";
import { readProgress } from "../web/Hooks/usePacks.js";
import { persistSavedRegionalUpdate, acknowledgeSavedRegionalTheme } from "../web/Utils/regionalUpdateMigration.js";
import { Button, Link, Txt } from "./ui";
import ThemeUnlockCelebration from "./ThemeUnlockCelebration";
import { useThemes } from "../theme/ThemeProvider";

const pct = (p) => (p * 100).toFixed(3) + "%";

function RateRows({ previous, current, highOnly = false }) {
  const rows = current.filter((r) => highOnly ? ["legendary", "mythic"].includes(r.id) : Math.abs(r.p - previous.find((p) => p.id === r.id).p) > 1e-12);
  return <View style={{ gap: 2 }}>{rows.map((r) => <View key={r.id} style={{ flexDirection: "row", justifyContent: "space-between" }}>
    <Txt secondary style={{ fontSize: 13, textTransform: "capitalize" }}>{r.id}</Txt>
    <Txt style={{ fontSize: 13 }}>{pct(previous.find((p) => p.id === r.id).p)} → {pct(r.p)}</Txt></View>)}</View>;
}

export function RateChangeNotice() {
  const { t } = useThemes();
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const [notice, setNotice] = useState(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const receive = (e) => setNotice((previous) => {
      const next = e.detail;
      if (!previous) return next;
      return { ...next, income: next.income && previous.income ? { before: previous.income.before, after: next.income.after } : next.income ?? previous.income,
        completed: [...new Set([...previous.completed, ...next.completed])],
        previousLevel: previous.previousLevel, previousBase: previous.previousBase, previous: previous.previous,
        changed: next.current.some((r, i) => Math.abs(r.p - previous.previous[i].p) > 1e-12) };
    });
    const reset = () => setNotice(null);
    window.addEventListener(RATE_CHANGE_EVENT, receive);
    window.addEventListener(PROGRESS_RESET_EVENT, reset);
    return () => { window.removeEventListener(RATE_CHANGE_EVENT, receive); window.removeEventListener(PROGRESS_RESET_EVENT, reset); };
  }, []);
  if (!notice || pathname === "/endless" || params.mode === "endless") return null;
  const title = notice.income ? "Geo income upgraded!" : notice.level !== notice.previousLevel ? "Fortune improved!" : notice.completed.length ? "Rarity collection complete!" : "Drop rates updated";
  return <View accessibilityLabel="Progression rate change" style={{ maxHeight: 300, borderTopWidth: 2, borderColor: t.accent, backgroundColor: t.panel }}>
    <ScrollView contentContainerStyle={{ padding: 12, gap: 8 }}>
      <Txt secondary style={{ fontSize: 12 }}>Normal Mode · Progression update</Txt>
      <Txt accessibilityRole="alert" style={{ fontWeight: "800", fontSize: 17 }}>{title}</Txt>
      {notice.income && <Txt secondary style={{ fontSize: 14 }}>{notice.income.after.percent}% collection milestone reached · {notice.income.before.scorePerGeo} → {notice.income.after.scorePerGeo} points / Geo · +{((notice.income.before.scorePerGeo / notice.income.after.scorePerGeo - 1) * 100).toFixed(1)}% conversion potential. Applies to newly opened packs.</Txt>}
      {notice.income && <Link to="/shop">View Geo rate</Link>}
      {notice.completed.length > 0 && <Txt secondary style={{ fontSize: 14 }}>Completed: {notice.completed.join(", ")}. Collection adjustments have been recalculated.</Txt>}
      {notice.level !== notice.previousLevel && <>
        <Txt secondary style={{ fontSize: 14 }}>Fortune’s Legacy · Level {notice.previousLevel} → {notice.level}/5 · New base rates</Txt>
        <RateRows previous={notice.previousBase} current={notice.currentBase} highOnly />
      </>}
      {notice.changed && <>
        <Button onPress={() => setOpen((o) => !o)}>{open ? "Hide" : "Show"} next pack’s changed draw probabilities</Button>
        {open && <RateRows previous={notice.previous} current={notice.current} />}
      </>}
      <Link to="/">View drop rates on Home</Link>
      <Button onPress={() => setNotice(null)}>Dismiss</Button>
    </ScrollView>
  </View>;
}

export function RegionalUpdateCelebrations() {
  const { t, library, readiness, pendingRegionalUpdateThemes, getAvailability, equipTheme } = useThemes();
  const pathname = usePathname();
  const [requested, setRequested] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const result = persistSavedRegionalUpdate(localStorage, readProgress("normal"));
      if (result === "written") {
        window.dispatchEvent(new CustomEvent("hkGacha:geoProgress", { detail: { source: "regional-update" } }));
        window.dispatchEvent(new Event(MUSIC_PROGRESS_EVENT));
      } else if (result === "invalid") setError("Unable to save update reward state. Please reopen the game.");
    } catch { setError("Unable to save update reward state. Please reopen the game."); }
  }, [pendingRegionalUpdateThemes]);
  if (!readiness.cardsReady || !readiness.regionsReady || readiness.catalogMismatch) return null;
  const pending = new Set(pendingRegionalUpdateThemes);
  const queue = library.filter((x) => pending.has(x.id) && getAvailability(x.id) === "unlocked").sort((a, b) => getThemeTier(b) - getThemeTier(a) || a.name.localeCompare(b.name, "en-GB"));
  if (!queue.length) return null;
  const theme = queue[0];
  function acknowledge() {
    try {
      if (!acknowledgeSavedRegionalTheme(localStorage, theme.id)) throw Error("Unable to save acknowledgement.");
      setError("");
      window.dispatchEvent(new CustomEvent("hkGacha:geoProgress", { detail: { source: "regional-update" } }));
      window.dispatchEvent(new Event(MUSIC_PROGRESS_EVENT));
    } catch { setError("Unable to save this acknowledgement. Your theme is unlocked; please try closing again."); }
  }
  // Celebrate on Home; elsewhere show an actionable notice instead of interrupting a reveal or purchase.
  const show = pathname === "/" || requested;
  return <>
    {!show && <View accessibilityRole="alert" style={{ padding: 12, margin: 8, borderWidth: 1, borderColor: t.accent, borderRadius: t.radius.large, backgroundColor: t.panel, gap: 8 }}>
      <Txt style={{ fontWeight: "800" }}>{queue.length} new {queue.length === 1 ? "theme" : "themes"} unlocked by the update!</Txt>
      <Button onPress={() => setRequested(true)}>View unlocked themes</Button>
    </View>}
    {show && <ThemeUnlockCelebration key={theme.id} theme={theme} remaining={queue.length} source="update" equipTheme={equipTheme} onClose={acknowledge} acknowledgementError={error} skipAnimations={readReduceThemeMotion()} />}
  </>;
}
