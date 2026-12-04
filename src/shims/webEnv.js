// Minimal browser-environment shim so the web game's logic (Utils, Hooks, Config)
// runs unchanged on React Native. localStorage is a synchronous map that is
// hydrated from, and written through to, AsyncStorage.
export function installWebEnv({ persist = {}, initial = {} } = {}) {
  const g = globalThis;
  const map = new Map(Object.entries(initial));

  const localStorage = {
    get length() { return map.size; },
    key: (i) => Array.from(map.keys())[i] ?? null,
    getItem: (k) => (map.has(String(k)) ? map.get(String(k)) : null),
    setItem: (k, v) => {
      map.set(String(k), String(v));
      persist.set?.(String(k), String(v));
    },
    removeItem: (k) => {
      map.delete(String(k));
      persist.remove?.(String(k));
    },
    clear: () => {
      const keys = Array.from(map.keys());
      map.clear();
      persist.removeMany?.(keys);
    },
  };

  const listeners = new Map();
  const add = (type, fn) => {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(fn);
  };
  const remove = (type, fn) => listeners.get(type)?.delete(fn);
  const dispatch = (event) => {
    listeners.get(event.type)?.forEach((fn) => {
      try { fn(event); } catch (e) { console.warn(e); }
    });
    return true;
  };

  class WebEvent {
    constructor(type, init = {}) { this.type = type; Object.assign(this, init); }
  }
  class WebCustomEvent extends WebEvent {
    constructor(type, init = {}) { super(type); this.detail = init.detail; }
  }

  const documentElement = { dataset: {}, style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {} };
  const document = {
    hidden: false,
    visibilityState: "visible",
    documentElement,
    body: { dataset: {}, style: {} },
    addEventListener: add,
    removeEventListener: remove,
    dispatchEvent: dispatch,
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null,
    createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }),
  };
  const matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });

  const put = (obj, key, value) => {
    try { obj[key] = value; return; } catch { /* getter-only */ }
    try { Object.defineProperty(obj, key, { value, configurable: true, writable: true }); } catch { /* locked */ }
  };
  const w = g.window || g;
  put(g, "localStorage", localStorage);
  put(g, "Event", g.Event || WebEvent);
  put(g, "CustomEvent", WebCustomEvent);
  put(g, "document", document);
  put(g, "window", w);
  put(w, "addEventListener", add);
  put(w, "removeEventListener", remove);
  put(w, "dispatchEvent", dispatch);
  put(w, "matchMedia", matchMedia);
  put(w, "confirm", (message) => new Promise((resolve) => require("react-native").Alert.alert("Please confirm", String(message), [
    { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
    { text: "Confirm", onPress: () => resolve(true) },
  ], { cancelable: true, onDismiss: () => resolve(false) })));
  put(w, "localStorage", localStorage);
  put(w, "document", document);
  if (!w.location) put(w, "location", { href: "", pathname: "/", search: "", hash: "", origin: "" });
  try {
    if (!g.navigator) g.navigator = {};
    if (g.navigator.onLine === undefined) Object.defineProperty(g.navigator, "onLine", { value: true, configurable: true });
  } catch { /* read-only navigator */ }
  const hydrate = (entries) => { for (const [k, v] of Object.entries(entries)) map.set(k, String(v)); };
  return { localStorage, listeners, hydrate };
}
