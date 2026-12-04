// Keep a foreground-only music policy independent of React and browser globals.
export function createMusicVisibilityState() {
  let active = true;
  let resume = false;
  return {
    canPlay(enabled, hidden) { return enabled === true && active && !hidden; },
    hide(wasPlaying) { active = false; resume = resume || Boolean(wasPlaying); },
    show() { active = true; const wanted = resume; resume = false; return wanted; },
    cancelResume() { resume = false; },
  };
}

// An idle Web Audio context can consume resources even without audible nodes.
export function createEffectsIdleController({
  getContext, isHidden, setTimer = setTimeout, clearTimer = clearTimeout, idleMs = 15000,
}) {
  let timer = null;
  let suspending = null;
  function cancel() {
    if (timer !== null) clearTimer(timer);
    timer = null;
  }
  function suspend() {
    cancel();
    const ctx = getContext();
    if (!ctx || ctx.state === "closed") return;
    try {
      const operation = Promise.resolve(ctx.suspend()).catch(() => {});
      suspending = operation;
      operation.finally(() => { if (suspending === operation) suspending = null; });
    } catch { /* Audio must never interrupt gameplay. */ }
  }
  return {
    touch() {
      cancel();
      if (!isHidden()) timer = setTimer(suspend, idleMs);
    },
    suspend,
    get suspending() { return suspending !== null; },
  };
}


// Treat the soundtrack as in-game audio rather than a background music app.
// Optional APIs must never prevent playback on unsupported browsers.
export function requestAmbientAudio(nav = globalThis.navigator) {
  try { if (nav?.audioSession) nav.audioSession.type = "ambient"; } catch {}
}

export function releaseMusicSource(element, nav = globalThis.navigator) {
  // Pause AND detach the source so native controls cannot restart the old
  // media stream after the game leaves the foreground.
  try { element?.pause(); } catch {}
  try {
    if (element?.getAttribute("src") !== null && element) {
      element.removeAttribute("src");
      element.load();
    }
  } catch {}
  // The OS ultimately decides how long its Now Playing UI is displayed.
  let session;
  try { session = nav?.mediaSession; } catch {}
  if (!session) return;
  try { session.metadata = null; } catch {}
  try { session.playbackState = "none"; } catch {}
  try { session.setPositionState?.(); } catch {}
}

// Keep the playback offset in memory only, not in a game save.
export function rememberMusicPosition(element, previous = null) {
  const src = element?.getAttribute("src");
  if (!src) return previous;
  const time = element.currentTime;
  if (!Number.isFinite(time) || time < 0) return previous;
  // Repeated background events can arrive before a resumed source has
  // loaded its metadata. Do not replace a good offset with an initial zero.
  if (element.readyState === 0 && previous?.src === src) return previous;
  return {src, time};
}

export function restoreMusicPosition(element, saved) {
  if (!saved || !element || element.getAttribute("src") !== saved.src || element.readyState === 0) return false;
  try {
    const duration = element.duration;
    const position = Number.isFinite(duration) && duration > 0 ? Math.min(saved.time, duration) : saved.time;
    element.currentTime = position;
    return true;
  } catch { return false; }
}
