// The catalogue ships inside the app, so the game works offline.
const FILES = {
  "gacha/preview-cards.json": () => require("../../api-data/preview-cards.json"),
  "gacha/rarities.json": () => require("../../api-data/rarities.json"),
  "gacha/themes.json": () => require("../../api-data/themes.json"),
  "gacha/soundtracks.json": () => require("../../api-data/soundtracks.json"),
};

export async function get(endpoint) {
  const loader = FILES[endpoint];
  if (!loader) throw new Error(endpoint + ": not bundled");
  return loader();
}
export default get;
