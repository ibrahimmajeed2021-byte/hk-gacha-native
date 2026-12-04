// Pure helpers that turn the web's CSS-variable art style into values React Native can draw.
const PREFIX = { 3: "rare", 4: "epic", 5: "legendary", 6: "mythic" };

// CSS border-radius shorthand ("12px 12px 34px 34px") to per-corner radii.
export function cornerRadii(value, fallback = 12) {
  const n = String(value || "").split(/\s+/).map((v) => parseFloat(v)).filter(Number.isFinite);
  if (!n.length) n.push(fallback);
  const [a, b = a, c = a, d = b] = n;
  return { borderTopLeftRadius: a, borderTopRightRadius: b, borderBottomRightRadius: c, borderBottomLeftRadius: d };
}

// Concentric "inset 0 0 0 Npx colour" rings, drawn largest first so the smallest sits on top.
export function parseFrame(shadow) {
  const rings = [];
  const re = /inset\s+0\s+0\s+0\s+(\d+(?:\.\d+)?)px\s+(#[0-9a-f]{3,8}|rgba?\([^)]*\))/gi;
  let m;
  while ((m = re.exec(shadow || ""))) rings.push({ width: parseFloat(m[1]), color: m[2] });
  return rings.reverse();
}

export function buildArtKit(art) {
  if (!art) return null;
  const tier = Number(art["--art-tier"]) || 1;
  const p = PREFIX[tier];
  const get = (name) => (p ? art["--" + p + "-" + name] : undefined);
  const radius = (name) => cornerRadii(art["--" + p + "-" + name + "-radius"] || art["--art-radius"]);
  const royal = tier >= 5;
  const shared = cornerRadii(art["--art-radius"]);
  const heading = tier >= 3 ? "serif" : undefined;
  return {
    tier,
    accent: art["--accent"],
    glow: art["--epic-glow"],
    environment: art["--art-environment"],
    card: art["--art-card"],
    panelBg: art["--art-panel"],
    navBg: get("nav") || (tier === 2 ? art["--art-panel"] : undefined),
    actionBg: get("action"),
    progressBg: get("progress"),
    frame: parseFrame(art["--art-frame"]),
    radii: {
      panel: royal ? radius("panel") : shared,
      action: royal ? radius("action") : shared,
      nav: royal ? radius("nav") : shared,
      tab: royal ? radius("tab") : shared,
    },
    heading,
    shadow: art["--art-shadow"],
    atmosphere: art["--mythic-atmosphere"],
    driftSeconds: parseFloat(art["--mythic-duration"]) || 26,
    // Decorative SVG layers: epic uses corners/jewels, legendary and mythic use trims/crests.
    tile: tier === 4 ? { value: art["--epic-pattern"], size: 190 } : royal ? { value: get("texture"), size: 130 } : null,
    corners: tier === 4
      ? [{ value: art["--epic-corner"], size: 58, top: 6, left: 6 }, { value: art["--epic-corner-end"], size: 58, bottom: 6, right: 6 }]
      : royal ? [{ value: get("trim"), size: 28, top: 8, left: 8 }, { value: get("trim-end"), size: 42, bottom: 8, right: 8 }] : [],
    jewel: tier === 4 ? { value: art["--epic-jewel"], width: 15, height: 15, inset: 10 } : royal ? { value: get("crest"), width: 32, height: 25, inset: 12 } : null,
    sheen: art["--epic-sheen"],
    crest: get("crest"),
    ring: art["--" + p + "-ring"],
    orbit: art["--mythic-orbit"],
    sigil: art["--mythic-sigil"],
  };
}
