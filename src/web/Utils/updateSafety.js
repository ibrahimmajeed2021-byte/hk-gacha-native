// Read-only guard; never rewrite progress during an update.
export function getUpdateBlockReason(storage) {
  try {
    for (const mode of ["normal","endless"]) {
      const raw=storage.getItem("hkGacha.progress.v1."+mode);
      if (raw===null) continue;
      const saved=JSON.parse(raw);
      if (!saved || !Array.isArray(saved.pack) || !Array.isArray(saved.revealed)) return {type:"save",mode};
      if (saved.revealed.some(index=>!Number.isInteger(index)||index<0||index>=saved.pack.length)||new Set(saved.revealed).size!==saved.revealed.length) return {type:"save",mode};
      if (saved.pack.some((_,index)=>!saved.revealed.includes(index))) return {type:"unfinished",mode};
    }
  } catch { return {type:"save"}; }
  return null;
}
export function validateReleaseInfo(info) {
  return Boolean(info?.protocol===1 && typeof info.buildId==="string" && info.buildId.startsWith("hk-gacha-shell-")
    && typeof info.release?.version==="string" && /^\d+\.\d+\.\d+$/.test(info.release.version)
    && typeof info.release.title==="string"
    && ["added","improved","removed"].every(key=>Array.isArray(info.release[key])&&info.release[key].every(item=>typeof item==="string")));
}
