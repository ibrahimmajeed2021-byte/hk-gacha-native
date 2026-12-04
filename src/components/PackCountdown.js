import { memo, useEffect, useState } from "react";
import { View } from "react-native";
import { regenerationWorkMs } from "../web/Utils/geoShopEffects.js";
import { REGEN_TIME } from "../web/Hooks/usePacks.js";
import { createVisibleScheduler } from "../web/Utils/visibleScheduler.js";
import { ProgressBar, Txt } from "./ui";

// Only this small component re-renders on countdown ticks.
export default memo(function PackCountdown({ nextPackAt, showProgress = false, interval = REGEN_TIME, clock = null }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (nextPackAt === null) return;
    const scheduler = createVisibleScheduler((time) => {
      setNow(time);
      const remaining = Math.max(0, nextPackAt - time);
      return remaining > 0 ? time + (remaining % 1000 || 1000) : null;
    });
    scheduler.refresh();
    return scheduler.dispose;
  }, [nextPackAt]);
  const remaining = Math.max(0, Math.min(interval, nextPackAt - now));
  const seconds = Math.ceil(remaining / 1000);
  const text = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  const work = clock?.geo && clock.lastRegenTime !== null
    ? Math.min(interval, (clock.regenWorkMs ?? 0) + regenerationWorkMs("normal", clock.lastRegenTime, now, clock.geo.active.regeneration))
    : interval - remaining;
  return <View style={{ gap: 6, alignSelf: "stretch" }}>
    <Txt secondary style={{ textAlign: "center" }}>{showProgress ? "Next pack in: " : "Next pack in "}{text}</Txt>
    {showProgress && <ProgressBar percent={(work / interval) * 100} />}
  </View>;
});
