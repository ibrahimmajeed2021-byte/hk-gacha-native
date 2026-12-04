const test = require("node:test");
const assert = require("node:assert");
test("web core logic runs under the shim", async () => {
  const { installWebEnv } = await import("../src/shims/webEnv.js");
  installWebEnv();
  const { readProgress } = await import("../src/web/Hooks/usePacks.js");
  const p = readProgress("normal");
  assert.ok(Array.isArray(p.collectedIds));
  const { getThemeLibrary } = await import("../src/web/Utils/themeUnlocks.js");
  const cards = require("../src/api-data/preview-cards.json");
  const themes = require("../src/api-data/themes.json");
  const lib = getThemeLibrary(cards, p, themes);
  assert.ok(lib.length >= 100);
});
