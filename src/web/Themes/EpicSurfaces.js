import {promotedEpicMaterial} from "./PromotedEpicDesigns.js";
// Individually composed Epic materials. No rarity-colour tint.
// Keep high-contrast dark surfaces and original ornamental accents.
const materials={
 "silksong-theme-the-abyss":{
  panel:"radial-gradient(ellipse at 90% 5%,#25484e 0%,transparent 50%),linear-gradient(150deg,#152b32,#060c12 55%,#14282f)",
  nav:"linear-gradient(100deg,#081318,#25404a 48%,#080e14)",
  action:"linear-gradient(145deg,#365b64,#13262e 50%,#091319)",
  progress:"linear-gradient(90deg,#365b64,#87c4cc,#e2f3f6)",
  frame:"inset 0 0 0 1px #52737d,inset 0 0 0 4px #0a1419,inset 0 0 0 5px #274751",
  ornament:'<g fill="none" stroke="#8cbdc5" stroke-width="1.4"><path d="M4 80V4H80M4 16Q50 24 28 68M16 4Q24 50 68 28M596 80V4H520M596 16Q550 24 572 68M584 4Q576 50 532 28"/><path d="M248 4Q285 32 300 70Q315 32 352 4M272 4L300 44 328 4"/></g>',
  glow:"#83c3d4"
 },
 "dream-realm":{
  panel:"radial-gradient(ellipse at 15% 0%,#59463b 0%,transparent 58%),radial-gradient(ellipse at 92% 100%,#344855,transparent 65%),linear-gradient(145deg,#312939,#171925 62%,#252f3c)",
  nav:"linear-gradient(100deg,#3e343e,#1d2431 52%,#4c4039)",
  action:"linear-gradient(145deg,#66513e,#39333e 55%,#263845)",
  progress:"linear-gradient(90deg,#ae8665,#f8db9f,#cad9e3)",
  frame:"inset 0 0 0 1px #ad9774,inset 0 0 0 4px #25232e,inset 0 0 0 5px #6e6357",
  ornament:'<g fill="none" stroke="#e4c99d" stroke-width="1.35"><circle cx="300" cy="30" r="23"/><ellipse cx="300" cy="30" rx="10" ry="23"/><ellipse cx="300" cy="30" rx="23" ry="10"/><path d="M277 30L300 7 323 30 300 53ZM4 58Q36 4 93 4M596 58Q564 4 507 4M4 30Q28 12 57 12M596 30Q572 12 543 12"/><circle cx="70" cy="18" r="4"/><circle cx="530" cy="18" r="4"/></g>',
  glow:"#f1dcb0"
 },
 "merchant-sanctuary":{
  panel:"radial-gradient(ellipse at 8% 5%,#61412e 0%,transparent 55%),linear-gradient(155deg,#443324,#221c1b 54%,#252c2d)",
  nav:"linear-gradient(110deg,#553724,#242026 48%,#343c36)",
  action:"linear-gradient(145deg,#735333,#423020 48%,#252a29)",
  progress:"linear-gradient(90deg,#a87239,#ffcf87,#f4e3b4)",
  frame:"inset 0 0 0 1px #c6a36c,inset 0 0 0 4px #251b16,inset 0 0 0 5px #725235",
  ornament:'<g fill="none" stroke="#e2b67b" stroke-width="1.5"><path d="M4 80V4H115M596 80V4H485M8 8L37 24 66 8M592 8L563 24 534 8M300 0V15M288 17Q300 6 312 17L318 36 300 47 282 36ZM285 25H315M300 18V38"/><path d="M22 8V34M15 35L22 28 29 35 22 44ZM578 8V34M571 35L578 28 585 35 578 44Z"/><circle cx="99" cy="12" r="5"/><circle cx="501" cy="12" r="5"/></g>',
  glow:"#ffcb86"
 }
};
// Additional original engravings echo the actual game artwork. Colours
// represent the environment, not the rarity badge. Low-opacity repeated
// motifs remain static; no particle timer or extra network assets.
const details={
 "silksong-theme-the-abyss":{
  background:"#080e14",surface:"#15252d",elevated:"#223b44",accent:"#c4edf0",border:"#52737d",secondary:"#527e87",button:"#25414a",hover:"#365b64",
  corner:'<path d="M2 72V2H72M8 46V8H46M8 8Q42 17 21 52M8 8Q17 42 52 21M20 20L33 33 21 42M2 56L8 63 2 70M56 2L63 8 70 2"/><path d="M14 14Q28 25 29 44M14 14Q25 28 44 29" stroke-opacity=".4"/>',
  motif:'<path d="M-10 20Q40 55 20 115T-10 210M160 0Q105 30 145 100T160 200M25 20L38 42 18 65M142 135L129 155 151 172" stroke-width="1.2"/><circle cx="62" cy="36" r="2"/><circle cx="91" cy="154" r="1.6"/>',
  jewel:'<path d="M12 2L20 12 12 22 4 12Z M12 2V22M4 12H20"/><path d="M2 6L5 9M22 6L19 9M2 18L5 15M22 18L19 15"/>',
  sheen:"linear-gradient(180deg,#9bc8d12e,transparent 42%,#0005)",
  page:"radial-gradient(ellipse at 10% 36%,#28434b50,transparent 42%),radial-gradient(ellipse at 94% 78%,#24374365,transparent 48%),#080e14"
 },
 "dream-realm":{
  background:"#1b1926",surface:"#302b37",elevated:"#463d45",accent:"#f5ddae",border:"#ad9477",secondary:"#bca078",button:"#56443b",hover:"#685442",
  corner:'<path d="M3 74Q3 3 74 3M9 55Q9 9 55 9M3 35Q18 22 35 3M18 18L30 7 38 18 30 29Z"/><circle cx="18" cy="18" r="10"/><ellipse cx="18" cy="18" rx="5" ry="10"/><path d="M18 6V30M6 18H30M44 3L48 8 52 3M3 44L8 48 3 52"/><circle cx="44" cy="16" r="2.3"/><circle cx="16" cy="44" r="2.3"/>',
  motif:'<g stroke-width=".9"><circle cx="25" cy="26" r="11"/><ellipse cx="25" cy="26" rx="5" ry="11"/><ellipse cx="25" cy="26" rx="11" ry="5"/><path d="M120 92L127 101 120 110 113 101Z"/><circle cx="156" cy="174" r="14"/><ellipse cx="156" cy="174" rx="6" ry="14"/><ellipse cx="156" cy="174" rx="14" ry="6"/><path d="M65 141v10m-5 -5h10M166 45v8m-4 -4h8"/></g><g fill="#f5ddae" stroke="none"><circle cx="68" cy="15" r="1.8"/><circle cx="106" cy="64" r="1.4"/><circle cx="33" cy="119" r="2.2"/><circle cx="85" cy="183" r="1.5"/></g>',
  jewel:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><ellipse cx="12" cy="12" rx="9" ry="4"/><path d="M12 0V3M12 21V24M0 12H3M21 12H24"/>',
  sheen:"linear-gradient(180deg,#f5ddae36,transparent 45%,#08081266)",
  page:"radial-gradient(ellipse at 10% 32%,#79634a35,transparent 46%),radial-gradient(ellipse at 90% 75%,#54657950,transparent 45%),#1b1926"
 },
 "merchant-sanctuary":{
  background:"#221a16",surface:"#372b23",elevated:"#494034",accent:"#ffdfa4",border:"#a98757",secondary:"#ae794b",button:"#594027",hover:"#735333",
  corner:'<path d="M3 72V3H72M9 52V9H52M9 9L27 26 45 9M19 9V31M12 34L19 26 26 34 19 46ZM33 9L39 15 45 9M3 54L9 60 3 66M54 3L60 9 66 3"/><path d="M19 30V42M14 34H24"/><circle cx="33" cy="16" r="3"/>',
  motif:'<path d="M28 0V25M18 29L28 19 38 29 28 43Z M28 23V39M20 29H36M150 112V136M140 140L150 130 160 140 150 154Z M150 134V150M142 140H158"/><path d="M80 65L92 58 104 65 104 79 92 86 80 79Z M92 58V86M80 65L104 79M104 65L80 79M52 164L60 159 68 164V174L60 179 52 174Z"/>',
  jewel:'<path d="M12 1L21 6V18L12 23 3 18V6Z M12 1V23M3 6L21 18M21 6L3 18"/>',
  sheen:"linear-gradient(180deg,#ffe0a13b,transparent 40%,#120a0566)",
  page:"radial-gradient(ellipse at 15% 35%,#79503344,transparent 48%),radial-gradient(ellipse at 88% 75%,#5a654b38,transparent 50%),#221a16"
 }
};
const svg=(view,body)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'">'+body+'</svg>')+'")';
export function epicSurfaces(id,tier){
 if(tier!==4)return {};
 const promoted=promotedEpicMaterial(id);
 if(!promoted&&!Object.hasOwn(materials,id))return {};
 const m=promoted?.material??materials[id],d=promoted?.detail??details[id];
 const corner='<g fill="none" stroke="'+d.accent+'" stroke-opacity=".65" stroke-width="1.3">'+d.corner+'</g>';
 const ornament=svg("0 0 600 84",m.ornament);
 return {
  "--background":d.background,"--surface":d.surface,"--surface-elevated":d.elevated,
  "--accent":d.accent,"--border":d.border,"--art-secondary":d.secondary,"--button-background":d.button,"--button-hover":d.hover,
  "--preview-background":d.background,"--preview-surface":d.surface,"--preview-surface-elevated":d.elevated,
  "--preview-accent":d.accent,"--preview-border":d.border,"--preview-button-background":d.button,"--preview-card-background":d.background,
  ...(d.radius?{"--art-radius":d.radius}:{}),
  "--art-panel":m.panel,"--art-frame":m.frame,"--art-panel-solid":d.surface,
  "--epic-nav":m.nav,"--epic-action":m.action,"--epic-progress":m.progress,"--epic-glow":m.glow,
  "--epic-ornament":ornament,
  "--epic-corner":svg("0 0 76 76",corner),
  "--epic-corner-end":svg("0 0 76 76",'<g transform="translate(76 76) rotate(180)">'+corner+'</g>'),
  "--epic-pattern":svg("0 0 192 192",'<g fill="none" stroke="'+d.accent+'" opacity=".16">'+d.motif+'</g>'),
  "--epic-jewel":svg("0 0 24 24",'<g fill="none" stroke="'+d.accent+'" stroke-width="1.3">'+d.jewel+'</g>'),
  "--epic-sheen":d.sheen,"--epic-page":d.page
 };
}
