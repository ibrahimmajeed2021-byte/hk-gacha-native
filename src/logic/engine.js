import data from "../data/index.js";

const raw = data.cards;
const THEMES_RAW = data.themes;

export const CARDS = raw.cards.map((r) => Object.fromEntries(raw.fields.map((f, i) => [f, r[i]])));
export const CARD_MAP = new Map(CARDS.map((c) => [c.id, c]));
export const TOTAL = CARDS.length;
export const THEMES = THEMES_RAW;

export const RARITIES = [
  { id: "common", name: "Common", weight: 5000, points: 10, color: "#FFFFFF" },
  { id: "uncommon", name: "Uncommon", weight: 2500, points: 20, color: "#4ADE80" },
  { id: "rare", name: "Rare", weight: 1500, points: 40, color: "#60A5FA" },
  { id: "epic", name: "Epic", weight: 730, points: 80, color: "#C084FC" },
  { id: "legendary", name: "Legendary", weight: 255, points: 200, color: "#FACC15" },
  { id: "mythic", name: "Mythic", weight: 15, points: 500, color: "#FF4545" },
];
export const RARITY = Object.fromEntries(RARITIES.map((r) => [r.id, r]));
export const POOLS = Object.fromEntries(RARITIES.map((r) => [r.id, CARDS.filter((c) => c.rarity === r.id)]));

export const BASE_CAPACITY = 5;
export const BASE_INTERVAL_MS = 720000;
export const HISTORY_LIMIT = 500;
export const ADAPTIVE_CAP = [1, 1.5, 2.5, 4, 6, 10, 10];

export const UPGRADES = [
  { id: "storage", name: "Expanded Storage", desc: "Max stored packs", values: [5, 6, 7, 8, 9, 10], costs: [300, 600, 1100, 1800, 2800], fmt: (v) => `${v} packs` },
  { id: "regen", name: "Swift Regeneration", desc: "Seconds per pack", values: [720, 690, 660, 630, 600, 570], costs: [500, 900, 1600, 2600, 4000], fmt: (v) => `${v}s` },
  { id: "magnet", name: "Geo Magnet", desc: "Bonus Geo per pack", values: [0, 5, 10, 15, 20, 25], costs: [500, 900, 1500, 2400, 3600], fmt: (v) => `+${v}%` },
  { id: "instinct", name: "Collector's Instinct", desc: "Weight for missing cards", values: [0, 5, 10, 15, 20, 25], costs: [800, 1500, 2500, 4000, 6000], fmt: (v) => `+${v}%` },
  { id: "fortune", name: "Fortune's Legacy", desc: "Legendary/Mythic weight", values: [0, 3, 6, 9, 12, 15], costs: [1500, 2500, 4000, 6500, 10000], fmt: (v) => `+${v}%` },
];

export const INCOME_TIERS = [
  { pct: 0, d: 30, cap: 15 },
  { pct: 50, d: 25, cap: 20 },
  { pct: 60, d: 20, cap: 25 },
  { pct: 70, d: 15, cap: 35 },
  { pct: 80, d: 10, cap: 60 },
  { pct: 90, d: 8, cap: 80 },
  { pct: 95, d: 5, cap: 100 },
  { pct: 99, d: 4, cap: 120 },
  { pct: 100, d: 3, cap: 150 },
];

export const emptyProgress = (mode, now = Date.now()) => ({
  version: 1,
  mode,
  available: BASE_CAPACITY,
  lastRegen: null,
  collected: [],
  pack: null,
  packCount: 0,
  geo: 0,
  levels: {},
  history: [],
  totalScore: 0,
  bestScore: 0,
  revealCounts: {},
  savedAt: now,
});

export const level = (p, id) => Math.min(5, p.levels?.[id] || 0);
export const upgradeValue = (p, id) => UPGRADES.find((u) => u.id === id).values[level(p, id)];
export const capacity = (p) => upgradeValue(p, "storage");
export const intervalMs = (p) => upgradeValue(p, "regen") * 1000;

export function settleClock(p, now) {
  if (p.mode === "endless") return p;
  const cap = capacity(p);
  if (p.available >= cap) return { ...p, available: Math.max(p.available, cap), lastRegen: null };
  const last = p.lastRegen ?? now;
  const gained = Math.floor(Math.max(0, now - last) / intervalMs(p));
  const available = Math.min(cap, p.available + gained);
  return { ...p, available, lastRegen: available >= cap ? null : last + gained * intervalMs(p) };
}

export const nextPackAt = (p) => (p.lastRegen == null ? null : p.lastRegen + intervalMs(p));

export function rarityWeights(p) {
  const owned = new Set(p.collected);
  const fortune = 1 + upgradeValue(p, "fortune") / 100;
  const base = RARITIES.map((r) => (r.id === "legendary" || r.id === "mythic" ? r.weight * fortune : r.weight));
  const done = RARITIES.map((r) => POOLS[r.id].every((c) => owned.has(c.id)));
  const k = done.filter(Boolean).length;
  let C = 0;
  let I = 0;
  base.forEach((w, i) => (done[i] ? (C += w) : (I += w)));
  const redistributed = Math.min(0.5 * C, I * (ADAPTIVE_CAP[k] - 1));
  const cm = C > 0 ? 1 - redistributed / C : 1;
  const im = I > 0 ? 1 + redistributed / I : 1;
  return base.map((w, i) => w * (done[i] ? cm : im));
}

export function rarityProbabilities(p) {
  const w = rarityWeights(p);
  const sum = w.reduce((a, b) => a + b, 0);
  return RARITIES.map((r, i) => ({ ...r, probability: w[i] / sum }));
}

export function rollPack(p, count = 8, rng = Math.random) {
  const owned = new Set(p.collected);
  const weights = rarityWeights(p);
  const total = weights.reduce((a, b) => a + b, 0);
  const instinct = Math.min(2.5, 1 + upgradeValue(p, "instinct") / 100);
  const ids = [];
  for (let s = 0; s < count; s++) {
    let rem = rng() * total;
    let ri = RARITIES.length - 1;
    for (let i = 0; i < weights.length; i++) {
      rem -= weights[i];
      if (rem < 0) { ri = i; break; }
    }
    const pool = POOLS[RARITIES[ri].id];
    const w = pool.map((c) => (owned.has(c.id) ? 1 : instinct));
    let t = rng() * w.reduce((a, b) => a + b, 0);
    let pick = pool[pool.length - 1];
    for (let i = 0; i < pool.length; i++) {
      t -= w[i];
      if (t < 0) { pick = pool[i]; break; }
    }
    ids.push(pick.id);
  }
  return ids;
}

export const cardScore = (rarity) => RARITY[rarity].points;
export const packScore = (cards) => cards.reduce((a, c) => a + cardScore(c.rarity), 0);

export function incomeTier(collectedCount) {
  let tier = INCOME_TIERS[0];
  for (const t of INCOME_TIERS) if (collectedCount * 100 >= t.pct * TOTAL) tier = t;
  return tier;
}

export function payout(score, tier, magnetPct) {
  const base = Math.floor(score / tier.d);
  return Math.min(tier.cap, Math.floor((base * (100 + magnetPct)) / 100));
}

export function openPack(p, now = Date.now(), rng = Math.random) {
  if (p.pack && !p.pack.done) return p;
  const s = settleClock(p, now);
  if (s.mode === "normal") {
    if (s.available < 1) return s;
  }
  const count = 8;
  const n = s.packCount + 1;
  const tier = incomeTier(new Set(s.collected).size);
  const pack = {
    id: n,
    cards: rollPack(s, count, rng),
    revealed: Array(count).fill(false),
    newIdx: [],
    tier: { d: tier.d, cap: tier.cap },
    openedAt: now,
    done: false,
  };
  const wasFull = s.available >= capacity(s);
  return {
    ...s,
    packCount: n,
    pack,
    available: s.mode === "normal" ? s.available - 1 : s.available,
    lastRegen: s.mode === "normal" && (s.lastRegen == null || wasFull) ? now : s.lastRegen,
  };
}

export function revealSlot(p, index, now = Date.now()) {
  const pack = p.pack;
  if (!pack || pack.done || pack.revealed[index]) return p;
  const card = CARD_MAP.get(pack.cards[index]);
  const owned = new Set(p.collected);
  const isNew = !owned.has(card.id) && !pack.cards.slice(0, index).some((id, i) => id === card.id && pack.revealed[i] && pack.newIdx.includes(i));
  const revealed = pack.revealed.slice();
  revealed[index] = true;
  const collected = isNew ? [...p.collected, card.id] : p.collected;
  let next = {
    ...p,
    collected,
    revealCounts: { ...p.revealCounts, [card.rarity]: (p.revealCounts[card.rarity] || 0) + 1 },
    pack: { ...pack, revealed, newIdx: isNew ? [...pack.newIdx, index] : pack.newIdx },
  };
  if (revealed.every(Boolean)) next = completePack(next, now);
  return next;
}

export function revealAll(p, now = Date.now()) {
  let next = p;
  if (!p.pack) return p;
  for (let i = 0; i < p.pack.cards.length; i++) next = revealSlot(next, i, now);
  return next;
}

function completePack(p, now) {
  const pack = p.pack;
  const cards = pack.cards.map((id) => CARD_MAP.get(id));
  const score = packScore(cards);
  const geo = p.mode === "normal" ? payout(score, pack.tier, upgradeValue(p, "magnet")) : 0;
  const record = {
    n: pack.id,
    score,
    geo,
    completedAt: now,
    best: score > p.bestScore,
    cards: cards.map((c, i) => ({ id: c.id, name: c.name, rarity: c.rarity, isNew: pack.newIdx.includes(i) })),
  };
  return {
    ...p,
    geo: p.geo + geo,
    totalScore: p.totalScore + score,
    bestScore: Math.max(p.bestScore, score),
    history: [record, ...p.history].slice(0, HISTORY_LIMIT),
    pack: { ...pack, done: true, score, geo },
  };
}

export function buyUpgrade(p, id) {
  if (p.mode !== "normal") return p;
  const u = UPGRADES.find((x) => x.id === id);
  const lv = level(p, id);
  if (lv >= 5 || p.geo < u.costs[lv]) return p;
  return { ...p, geo: p.geo - u.costs[lv], levels: { ...p.levels, [id]: lv + 1 } };
}

export function themeProgress(p) {
  const owned = new Set(p.collected);
  return THEMES.map((t) => {
    const have = t.required.filter((id) => owned.has(id)).length;
    return { ...t, have, need: t.required.length, complete: have === t.required.length };
  });
}
