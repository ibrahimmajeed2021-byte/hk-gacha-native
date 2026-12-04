import {sameCollectedIds} from "../Utils/progressSelection.js";
import { useState, useEffect, useMemo } from "react";

import useLoad from "./UseLoad.js";
import { readProgress } from "./usePacks.js";

import {
  getMusicLibrary,
  getUnlockedTracks,
  MUSIC_PROGRESS_EVENT,
} from "../Utils/musicUnlocks.js";

export default function useMusicLibrary() {
  // Load soundtrack metadata from our API
  const { data, isLoading, error, loadData } = useLoad(
    "gacha/soundtracks.json"
  );

  // Only read Normal Mode progress
  const [normalProgress, setNormalProgress] = useState(() =>
    readProgress("normal")
  );

  // Refresh the music library when progress changes
  useEffect(() => {
    function refreshProgress() {
      const next=readProgress("normal");
      setNormalProgress(previous=>sameCollectedIds(previous.collectedIds,next.collectedIds)?previous:next);
    }

    function handleStorage(event) {
      if (event.key === "hkGacha.progress.v1.normal" || event.key === null) {
        refreshProgress();
      }
    }

    window.addEventListener(MUSIC_PROGRESS_EVENT, refreshProgress);

    window.addEventListener("storage", handleStorage);

    window.addEventListener("focus", refreshProgress);

    return () => {
      window.removeEventListener(MUSIC_PROGRESS_EVENT, refreshProgress);

      window.removeEventListener("storage", handleStorage);

      window.removeEventListener("focus", refreshProgress);
    };
  }, []);

  // Calculate unlocked and locked soundtracks
  const library = useMemo(() => {
    if (!Array.isArray(data?.tracks)) return [];

    return getMusicLibrary(data.tracks, normalProgress);
  }, [data, normalProgress]);

  const unlockedTracks = useMemo(() => getUnlockedTracks(library), [library]);

  const lockedTracks = useMemo(()=>library.filter((track) => !track.unlocked),[library]);

  const totalTracks = library.length;

  const unlockedCount = unlockedTracks.length;

  const percentage = totalTracks > 0 ? (unlockedCount / totalTracks) * 100 : 0;

  return useMemo(()=>({
    library,
    unlockedTracks,
    lockedTracks,
    totalTracks,
    unlockedCount,
    percentage,
    isLoading,
    error,
    loadData,
  }),[library,unlockedTracks,lockedTracks,totalTracks,unlockedCount,percentage,isLoading,error,loadData]);
}
