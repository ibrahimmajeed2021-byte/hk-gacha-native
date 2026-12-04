// Schedule useful work only while visible, and resume from absolute time.
// Work returns its next absolute deadline (or null when idle).
export function createVisibleScheduler(work, env = {
  document,
  window,
  now: Date.now,
  // Native browser timer methods must be called on Window, not on env.
  setTimeout: (callback, delay) => window.setTimeout(callback, delay),
  clearTimeout: (id) => window.clearTimeout(id),
}) {
  let timer = null;
  let stopped = false;
  function cancel() {
    if (timer !== null) env.clearTimeout(timer);
    timer = null;
  }
  function refresh() {
    cancel();
    if (stopped || env.document.hidden) return;
    const deadline = work(env.now());
    if (!stopped && !env.document.hidden && Number.isFinite(deadline)) {
      timer = env.setTimeout(refresh, Math.max(1, deadline - env.now()));
    }
  }
  env.document.addEventListener("visibilitychange", refresh);
  env.window.addEventListener("focus", refresh);
  return {
    refresh,
    dispose() {
      stopped = true;
      cancel();
      env.document.removeEventListener("visibilitychange", refresh);
      env.window.removeEventListener("focus", refresh);
    }
  };
}
