// Renders the web game's synthesized sound effects (gameSounds.js) to WAV files.
// Run: node tools/generate-sounds.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const RATE = 22050;
const OUT = new URL("../assets/sounds/", import.meta.url);
const levels = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];

function render(cues, length) {
  const buf = new Float32Array(Math.ceil(RATE * length));
  for (const { f, to, at, d, v, type = "sine" } of cues) {
    const start = Math.floor(at * RATE);
    const n = Math.floor(d * RATE);
    let phase = 0;
    for (let i = 0; i < n && start + i < buf.length; i++) {
      const p = i / n;
      const freq = f * Math.pow(to / f, p);
      phase += (2 * Math.PI * freq) / RATE;
      const wave = type === "triangle" ? (2 / Math.PI) * Math.asin(Math.sin(phase)) : Math.sin(phase);
      const time = i / RATE;
      const attack = 0.015;
      const peak = Math.max(0.0001, v);
      const gain = time < attack
        ? 0.0001 * Math.pow(peak / 0.0001, time / attack)
        : peak * Math.pow(0.0001 / peak, (time - attack) / Math.max(0.001, d - attack));
      buf[start + i] += wave * gain;
    }
  }
  return buf;
}

function wav(samples) {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const scale = peak ? 0.9 / peak : 1;
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * scale)) * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write("RIFF", 0); header.writeUInt32LE(36 + data.length, 4); header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24); header.writeUInt32LE(RATE * 2, 28); header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34); header.write("data", 36); header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

const tone = (f, to, at, d, v, type = "sine") => ({ f, to, at, d, v, type });
const files = {};

files["pack"] = [tone(130, 260, 0, 0.22, 1, "triangle"), tone(392, 587, 0.12, 0.24, 0.7)];

levels.forEach((rarity, rank) => {
  if (rarity === "legendary") {
    files["reveal-legendary"] = [
      ...[392, 494, 587, 784].map((f, i) => tone(f, f, i * 0.075, 0.38, 0.32, "triangle")),
      tone(1174, 1568, 0.27, 0.48, 0.22),
    ];
  } else if (rarity === "mythic") {
    files["reveal-mythic"] = [
      tone(76, 34, 0, 0.55, 0.75),
      ...[196, 294, 392, 523].map((f, i) => tone(f, f, 0.1 + i * 0.055, 0.75, 0.22, "triangle")),
      tone(784, 1046, 0.32, 0.7, 0.17),
    ];
  } else {
    const f = 320 + rank * 85;
    const cues = [tone(f, f * 1.35, 0, 0.15 + rank * 0.035, 1, "triangle")];
    if (rank >= 2) cues.push(tone(f * 1.5, f * 1.5, 0.09, 0.25, 0.55));
    if (rank >= 4) cues.push(tone(f * 2, f * 2, 0.2, 0.38, 0.45));
    files["reveal-" + rarity] = cues;
  }
});

files["prelude-legendary"] = [
  tone(196, 294, 0, 1.1, 0.5, "triangle"),
  ...[392, 494, 587, 784].map((f, i) => tone(f, f, 0.55 + i * 0.35, 0.48, 0.32, "triangle")),
  tone(1046, 1397, 1.75, 0.48, 0.24),
];
files["prelude-mythic"] = [
  ...[0, 0.95, 1.9].flatMap((at) => [tone(65, 38, at, 0.16, 0.8), tone(58, 35, at + 0.2, 0.14, 0.6)]),
  tone(110, 165, 0.55, 2.65, 0.25, "triangle"),
  tone(220, 330, 1.65, 1.45, 0.22),
];

mkdirSync(OUT, { recursive: true });
for (const [name, cues] of Object.entries(files)) {
  const length = Math.max(...cues.map((c) => c.at + c.d)) + 0.05;
  writeFileSync(new URL(name + ".wav", OUT), wav(render(cues, length)));
}
console.log("Wrote", Object.keys(files).length, "sounds");
