import { createContext, useContext, useMemo } from "react";

// Placeholder until the audio stage; matches the shape the web components use.
const value = { library: [], isLoading: false, error: null, prefs: { musicEnabled: false }, chooseTrack() {} };
const Ctx = createContext(value);
export const useGameAudio = () => useContext(Ctx);
export function AudioProvider({ children }) {
  const v = useMemo(() => value, []);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
