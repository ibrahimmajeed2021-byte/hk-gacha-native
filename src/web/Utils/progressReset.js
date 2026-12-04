import { clearPackRewards } from "./packRewards.js";
// Delete only the selected save. Appearance, audio preferences and backups
// are deliberately not touched.
export const PROGRESS_RESET_EVENT = "hkGacha:progressReset";

export function deleteSavedProgress(mode, storage = localStorage) {
  if (mode !== "normal" && mode !== "endless") {
    throw new Error("Invalid game mode.");
  }
  storage.removeItem("hkGacha.progress.v1." + mode);
  clearPackRewards(mode,storage);
}
