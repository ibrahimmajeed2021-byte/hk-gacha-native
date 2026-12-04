import {useState,useEffect,useMemo} from "react";
import {readProgress} from "./usePacks.js";
import useLoad from "./UseLoad.js";
import {useThemes} from "../Components/ThemeProvider.jsx";
import {getAchievements} from "../Utils/achievements.js";
import {MUSIC_PROGRESS_EVENT} from "../Utils/musicUnlocks.js";
import {PROGRESS_RESET_EVENT} from "../Utils/progressReset.js";
import {confirmAchievements} from "../Utils/rewardPresentation.js";

export default function useRewardAchievements(){
  const [progress,setProgress]=useState(()=>readProgress("normal"));
  const {data:cards,isLoading:cardsLoading,error:cardsError}=useLoad("gacha/preview-cards.json");
  const {data:regionalData,isLoading:themesLoading,error:themesError}=useLoad("gacha/themes.json");
  const {getAvailability,readiness,isLoading,error}=useThemes();
  useEffect(()=>{
    function refresh(){setProgress(readProgress("normal"));}
    function storage(event){if(event.key===null||event.key==="hkGacha.progress.v1.normal")refresh();}
    function reset(event){if(event.detail?.mode!=="endless")refresh();}
    window.addEventListener("focus",refresh);
    window.addEventListener("hkGacha:geoProgress",refresh);
    window.addEventListener("storage",storage);
    window.addEventListener(MUSIC_PROGRESS_EVENT,refresh);
    window.addEventListener(PROGRESS_RESET_EVENT,reset);
    return ()=>{window.removeEventListener("focus",refresh);window.removeEventListener("hkGacha:geoProgress",refresh);window.removeEventListener("storage",storage);window.removeEventListener(MUSIC_PROGRESS_EVENT,refresh);window.removeEventListener(PROGRESS_RESET_EVENT,reset);};
  },[]);
  const achievements=useMemo(()=>confirmAchievements(getAchievements(progress,"normal",readiness.cardsReady&&readiness.regionsReady&&!readiness.catalogMismatch?cards:[],readiness.regionsReady&&!readiness.catalogMismatch?regionalData:null),getAvailability),
    [progress,cards,regionalData,readiness.cardsReady,readiness.regionsReady,readiness.catalogMismatch,getAvailability]);
  const loading=cardsLoading||themesLoading||isLoading;
  const completeData=!loading&&!error&&!cardsError&&!themesError&&readiness.cardsReady&&readiness.regionsReady&&!readiness.catalogMismatch;
  return {progress,achievements,cardsLoading,cardsError,themesLoading,themesError,loading,completeData};
}
