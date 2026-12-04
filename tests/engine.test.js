const test = require("node:test");
const assert = require("node:assert");
test("catalogue matches manifesto", async () => {
  const e = await import("../src/logic/engine.js");
  assert.strictEqual(e.TOTAL, 1082);
  const counts = Object.fromEntries(e.RARITIES.map((r) => [r.id, e.POOLS[r.id].length]));
  assert.deepStrictEqual(counts, { common: 370, uncommon: 250, rare: 210, epic: 155, legendary: 84, mythic: 13 });
  assert.strictEqual(e.RARITIES.reduce((a, r) => a + r.weight, 0), 10000);
});
test("adaptive: only Common complete gives 25% common", async () => {
  const e = await import("../src/logic/engine.js");
  const p = { ...e.emptyProgress("normal"), collected: e.POOLS.common.map((c) => c.id) };
  const probs = Object.fromEntries(e.rarityProbabilities(p).map((r) => [r.id, r.probability]));
  assert.ok(Math.abs(probs.common - 0.25) < 1e-9);
  assert.ok(Math.abs(probs.uncommon - 0.375) < 1e-9);
  assert.ok(Math.abs(probs.mythic - 0.00225) < 1e-9);
});
test("payout example from manifesto", async () => {
  const e = await import("../src/logic/engine.js");
  assert.strictEqual(e.payout(220, { d: 15, cap: 35 }, 20), 16);
  assert.strictEqual(e.payout(220, { d: 10, cap: 60 }, 0), 22);
});
test("regen clock and pack lifecycle", async () => {
  const e = await import("../src/logic/engine.js");
  let p = { ...e.emptyProgress("normal"), available: 3, lastRegen: 0 };
  p = e.settleClock(p, 25 * 60000);
  assert.strictEqual(p.available, 5);
  assert.strictEqual(p.lastRegen, null);
  p = e.openPack(p, 1000);
  assert.strictEqual(p.available, 4);
  p = e.revealAll(p, 2000);
  assert.ok(p.pack.done);
  assert.strictEqual(p.history.length, 1);
  assert.ok(new Set(p.collected).size >= 1);
});
