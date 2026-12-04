import AsyncStorage from "@react-native-async-storage/async-storage";
import { installWebEnv } from "./webEnv";
import { installNativeEnv } from "./native";

// Installed synchronously on import so the copied web modules find the
// browser globals they expect. Stored progress is hydrated afterwards.
const env = installWebEnv({
  persist: {
    set: (k, v) => AsyncStorage.setItem(k, v),
    remove: (k) => AsyncStorage.removeItem(k),
    removeMany: (ks) => AsyncStorage.multiRemove(ks),
  },
});

installNativeEnv();

let started = null;
export function hydrate() {
  if (!started) {
    started = (async () => {
      const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith("hkGacha"));
      const pairs = keys.length ? await AsyncStorage.multiGet(keys) : [];
      env.hydrate(Object.fromEntries(pairs.filter(([, v]) => v != null)));
    })();
  }
  return started;
}
