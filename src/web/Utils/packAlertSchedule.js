// Pure schedule helpers shared by the app and optional push server.
// A schedule describes the next regeneration boundary, never an extra pack timer.
export function makePackSchedule(progress,maxPacks,interval,now=Date.now()) {
  const count=progress?.availablePacks, last=progress?.lastRegenTime;
  if (!Number.isInteger(count)||count<0||count>=maxPacks||!Number.isFinite(last)) return {available:maxPacks,nextAt:null};
  const gained=Math.max(0,Math.floor((now-last)/interval));
  const available=Math.min(maxPacks,count+gained);
  return {available,nextAt:available===maxPacks?null:last+(gained+1)*interval};
}
export function getPackAlert(previous,current,mode,maxPacks=5) {
  if(mode==="off"||!previous||current.available<=previous.available) return null;
  if(mode==="full"&&current.available!==maxPacks)return null;
  return current.available===maxPacks
    ? {title:"Your packs are fully restored!",body:"All "+maxPacks+" packs are ready to open."}
    : {title:"A new pack awaits!",body:"You now have "+current.available+"/"+maxPacks+" packs available."};
}
export function advanceSchedule(schedule,now,maxPacks,interval) {
  if(schedule.nextAt===null||now<schedule.nextAt)return schedule;
  const gained=1+Math.floor((now-schedule.nextAt)/interval);
  const available=Math.min(maxPacks,schedule.available+gained);
  return {available,nextAt:available===maxPacks?null:schedule.nextAt+gained*interval};
}

// Protocol 2: at most ten absolute regeneration boundaries. This lets the
// server follow a booster expiry without knowing the wallet or its contents.
export function validExplicitSchedule(schedule, now) {
  const { available, capacity, deadlines, nextAt } = schedule ?? {};
  return schedule?.version === 2 && Number.isInteger(capacity) && capacity >= 5 && capacity <= 10
    && Number.isInteger(available) && available >= 0 && available <= capacity
    && Array.isArray(deadlines) && deadlines.length === capacity - available
    && deadlines.every((deadline, i) => Number.isSafeInteger(deadline)
      && deadline >= now - 120000 && deadline <= now + 7200000 + 120000
      && (i === 0 || (deadline - deadlines[i - 1] >= 189999 && deadline - deadlines[i - 1] <= 720001)))
    && nextAt === (deadlines[0] ?? null);
}
export function advanceExplicitSchedule(schedule, now) {
  const gained = schedule.deadlines.filter(deadline => deadline <= now).length;
  if (!gained) return schedule;
  const deadlines = schedule.deadlines.slice(gained);
  return { ...schedule, available: schedule.available + gained, deadlines, nextAt: deadlines[0] ?? null };
}
