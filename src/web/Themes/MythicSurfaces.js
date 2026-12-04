import { kingdomsFinale } from "./KingdomsFinale.js";
// Living royal materials are independently authored for each final reward.
// The existing art tier, unlock rules and progress calculations are untouched.
const profiles={
 "eternal-prosperity":{
  bg:"#101e1e",surface:"#203c38",elevated:"#34574d",accent:"#c2f4df",border:"#729d88",secondary:"#cba16a",
  panel:"radial-gradient(ellipse at 20% 0%,#567d6266,transparent 60%),linear-gradient(145deg,#324b3f,#142a2a 52%,#32453a)",
  nav:"linear-gradient(180deg,#53705a,#263e38 38%,#142b2d 72%,#415748)",
  action:"linear-gradient(105deg,#1e3c39,#3c6857 35%,#637f5b 50%,#294b42 70%,#1e3c39)",
  stream:"linear-gradient(105deg,transparent 18%,#a5ffe348 40%,#ffe0a065 52%,#98f3c838 63%,transparent 80%)",
  progress:"linear-gradient(90deg,#648b70,#b7e8c7 45%,#f1d69e 80%,#b8945f)",
  panelRadius:"14px 34px 14px 34px",actionRadius:"9px 25px 9px 25px",navRadius:"12px 30px 12px 30px",tabRadius:"8px 16px 8px 16px",duration:"6s",orbit:"19s",
  crest:'<g fill="none" stroke="#c7e9cb" stroke-width="1.6"><path d="M52 8H68V18L80 23 89 16 98 25 91 34 96 45H106V59H96L91 69 98 77 89 85 80 78 68 82H52L40 78 31 85 22 77 29 69 24 59H14V45H24L29 34 22 25 31 16 40 23 52 18Z" transform="translate(0 -4)"/><circle cx="60" cy="48" r="25"/><path d="M60 28L76 38V58L60 68 44 58V38ZM60 28V68M44 38L76 58M76 38L44 58" stroke="#e5bf7e"/></g>',
  frame:'<g fill="none" stroke="#a7d0b1" stroke-width="1.5"><path d="M2 98V30L30 2H98M8 86V33L33 8H86M15 74V37L37 15H74M3 55H15M3 65H15M55 3V15M65 3V15"/><circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="5"/><path d="M32 17V25M32 39V47M17 32H25M39 32H47" stroke="#d6b777"/></g>',
  ring:'<g fill="none" stroke="#c4e4be" stroke-width="1.5"><circle cx="120" cy="120" r="106"/><circle cx="120" cy="120" r="111" stroke-dasharray="11 7"/><path d="M120 1L128 12 120 22 112 12ZM120 218L128 228 120 239 112 228ZM1 120L12 112 22 120 12 128ZM218 120L228 112 239 120 228 128Z"/></g>',
  orbitArt:'<g fill="none" stroke="#edca8e" stroke-width="2"><circle cx="120" cy="120" r="117" stroke-dasharray="10 14"/><circle cx="120" cy="120" r="113" stroke-dasharray="1 24"/><path d="M120 3l5 7 -5 7 -5 -7ZM120 223l5 7 -5 7 -5 -7Z" fill="#c4f0d7"/></g>',
  texture:'<g fill="none" stroke="#b4d6b6" opacity=".14" stroke-width=".8"><circle cx="30" cy="30" r="20" stroke-dasharray="6 3"/><circle cx="30" cy="30" r="12"/><circle cx="90" cy="90" r="25" stroke-dasharray="7 4"/><circle cx="90" cy="90" r="14"/><path d="M30 50L90 65M50 30L90 14M10 90H65M90 115V120"/></g>'
 },
 "sovereign-of-fortune":{
  bg:"#211a15",surface:"#42301e",elevated:"#5c4530",accent:"#fff1bd",border:"#cca563",secondary:"#c77c86",
  panel:"radial-gradient(ellipse at 50% 0%,#9b713866,transparent 65%),linear-gradient(155deg,#60452d,#291c18 50%,#51323a)",
  nav:"linear-gradient(180deg,#846435,#4c3428 40%,#281b1c 72%,#68472f)",
  action:"linear-gradient(115deg,#4d3421,#8b6236 32%,#9a7747 48%,#694031 70%,#4d3421)",
  stream:"linear-gradient(115deg,transparent 20%,#ffe0a04a 42%,#fff6c67a 51%,#f6c99436 62%,transparent 80%)",
  progress:"linear-gradient(90deg,#b18547,#eac481 45%,#fff5c3 78%,#d998a4)",
  panelRadius:"34px 34px 22px 6px",actionRadius:"36px 12px 36px 12px",navRadius:"28px 28px 18px 5px",tabRadius:"20px 8px 20px 8px",duration:"11s",orbit:"36s",
  crest:'<g fill="none" stroke="#ffe4a2" stroke-width="1.7"><path d="M18 30L39 44 60 8 81 44 102 30 91 72H29ZM29 61H91M39 53L60 27 81 53M25 78H95M60 43L68 53 60 63 52 53Z"/><circle cx="18" cy="28" r="4"/><circle cx="102" cy="28" r="4"/><circle cx="60" cy="7" r="4"/><path d="M11 83H109M35 72V78M85 72V78"/></g>',
  frame:'<g fill="none" stroke="#e7c080" stroke-width="1.5"><path d="M2 98V32Q2 2 32 2H98M8 87V32Q8 8 32 8H87M15 75V34Q15 15 34 15H75M8 65Q39 36 65 8"/><path d="M18 25L28 32 37 18 46 32 56 25 50 48H24Z M24 42H50"/><circle cx="37" cy="36" r="3"/></g>',
  ring:'<g fill="none" stroke="#f3d48f" stroke-width="1.5"><circle cx="120" cy="120" r="108"/><path d="M120 1L181 19 222 61 239 120 222 179 181 221 120 239 59 221 18 179 1 120 18 61 59 19Z"/><path d="M120 10L175 26 215 65 230 120 215 175 175 214 120 230 65 214 25 175 10 120 25 65 65 26Z"/><path d="M120 1L126 13 120 25 114 13ZM120 215L126 227 120 239 114 227Z"/></g>',
  orbitArt:'<g fill="none" stroke="#ffe3a4" stroke-width="2"><circle cx="120" cy="120" r="117" stroke-dasharray="1 29"/><path d="M120 2L128 11 120 20 112 11Z M120 220L128 229 120 238 112 229Z M2 120L11 112 20 120 11 128Z M220 120L229 112 238 120 229 128Z" fill="#e3aa91"/><path d="M40 35A116 116 0 0 1 78 11M200 205A116 116 0 0 1 162 229"/></g>',
  texture:'<g fill="none" stroke="#edca84" opacity=".14" stroke-width=".8"><path d="M18 34L39 48 60 15 81 48 102 34 91 76H29ZM29 65H91M60 45L69 55 60 65 51 55ZM10 98L20 89 30 98 20 107ZM90 98L100 89 110 98 100 107Z"/></g>'
 },
 "eternal-kingdoms":{
  bg:"#141625",surface:"#25283c",elevated:"#3e354a",accent:"#fff0cc",border:"#c5b5aa",secondary:"#8cbcec",
  panel:"radial-gradient(ellipse at 0% 0%,#3d6c9a88,transparent 56%),radial-gradient(ellipse at 100% 100%,#96546b77,transparent 58%),linear-gradient(112deg,#253e59,#1a192d 48%,#472a3b)",
  nav:"linear-gradient(108deg,#395b7e,#20344f 27%,#232033 50%,#603849 78%,#805548)",
  action:"linear-gradient(105deg,#234b70,#3b6388 25%,#474365 48%,#855266 75%,#6e433f)",
  stream:"linear-gradient(105deg,#98d9ff38,transparent 22%,#a8d6ff60 37%,#f5e1c27a 50%,#ffc4b45c 65%,transparent 80%,#f8c58e38)",
  progress:"linear-gradient(90deg,#75b7f0,#c6e8ff 28%,#fff1ca 50%,#e7a6b8 72%,#dca071)",
  panelRadius:"46px 12px 12px 46px",actionRadius:"30px 8px 8px 30px",navRadius:"38px 12px 12px 38px",tabRadius:"18px 6px 6px 18px",duration:"12s",orbit:"42s",
  crest:'<g fill="none" stroke-width="1.6"><circle cx="60" cy="45" r="36" stroke="#e9d6b5"/><ellipse cx="60" cy="45" rx="49" ry="21" transform="rotate(30 60 45)" stroke="#a1d4ff"/><ellipse cx="60" cy="45" rx="49" ry="21" transform="rotate(-30 60 45)" stroke="#ffd7a4"/><path d="M60 15L78 45 60 75 42 45Z" stroke="#fff0cc" fill="#252238"/><path d="M60 23V67M42 45H78" stroke="#c9cbe4"/><path d="M9 45L17 38 25 45 17 52Z" stroke="#a1d4ff"/><path d="M95 45L103 38 111 45 103 52Z" stroke="#ffd7a4"/></g>',
  frame:'<g fill="none" stroke-width="1.5"><path d="M2 98V34Q2 2 34 2H98M8 87V34Q8 8 34 8H87M15 76V37Q15 15 37 15H76" stroke="#afd8ff"/><path d="M8 72Q29 38 72 8M15 66Q36 40 66 15" stroke="#e9b895"/><ellipse cx="35" cy="35" rx="19" ry="9" transform="rotate(40 35 35)" stroke="#a1d4ff"/><ellipse cx="35" cy="35" rx="19" ry="9" transform="rotate(-40 35 35)" stroke="#ffd7a4"/><path d="M35 24L43 35 35 46 27 35Z" stroke="#fff0cc"/></g>',
  ring:'<g fill="none" stroke-width="1.6"><path d="M120 8A112 112 0 0 0 120 232" stroke="#a1d4ff"/><path d="M120 8A112 112 0 0 1 120 232" stroke="#ffd3a4"/><circle cx="120" cy="120" r="105" stroke="#e2d6ce"/><path d="M120 1L128 13 120 25 112 13ZM120 215L128 227 120 239 112 227Z" stroke="#fff0cc"/><path d="M1 120L12 111 23 120 12 129Z" stroke="#a1d4ff"/><path d="M217 120L228 111 239 120 228 129Z" stroke="#ffd3a4"/></g>',
  orbitArt:'<g fill="none" stroke-width="2"><path d="M120 3A117 117 0 0 0 120 237" stroke="#8acaff" stroke-dasharray="12 7 2 7"/><path d="M120 3A117 117 0 0 1 120 237" stroke="#ffd2a1" stroke-dasharray="12 7 2 7"/><path d="M120 3L126 10 120 17 114 10ZM120 223L126 230 120 237 114 230Z" fill="#fff3dc" stroke="#fff3dc"/></g>',
  texture:'<g fill="none" opacity=".13" stroke-width=".8"><ellipse cx="60" cy="60" rx="45" ry="18" transform="rotate(35 60 60)" stroke="#9bd3ff"/><ellipse cx="60" cy="60" rx="45" ry="18" transform="rotate(-35 60 60)" stroke="#ffd5a4"/><path d="M60 37L73 60 60 83 47 60Z" stroke="#f8e5ca"/><circle cx="60" cy="60" r="30" stroke="#e1d8e9"/></g>'
 },
 "eternal-hallownest":{
  bg:"#0a1424",surface:"#192b40",elevated:"#283f57",accent:"#d2e8ff",border:"#8eafce",secondary:"#527fa3",
  panel:"radial-gradient(ellipse at 50% 0%,#456c9866,transparent 65%),linear-gradient(150deg,#253d56,#101c2f 55%,#23344c)",
  nav:"linear-gradient(180deg,#425e7d,#1b2e44 40%,#0c1829 72%,#2c4158)",
  action:"linear-gradient(115deg,#182e48,#41678a 35%,#597e9e 50%,#294966 70%,#182e48)",
  stream:"linear-gradient(105deg,transparent 25%,#c8e7ff45 48%,#b2dcff72 52%,transparent 75%)",
  progress:"linear-gradient(90deg,#527fa3,#b8ddff,#f2f7ff)",
  panelRadius:"36px 8px 36px 8px",actionRadius:"24px 5px 24px 5px",navRadius:"22px 6px 22px 6px",
  tabRadius:"18px 4px 18px 4px",duration:"7s",orbit:"24s",
  crest:'<g fill="none" stroke="#d4eaff" stroke-width="1.7"><circle cx="60" cy="43" r="29"/><circle cx="60" cy="43" r="34" stroke-dasharray="2 8"/><path d="M68 18A27 27 0 1 0 68 68A28 28 0 0 1 68 18Z" fill="#c5dfff" fill-opacity=".35"/><path d="M18 80V54L28 41 38 54V80M82 80V54L92 41 102 54V80M42 84H78M60 2V10M60 76V88"/></g>',
  frame:'<g fill="none" stroke="#b6d3ee" stroke-width="1.5"><path d="M2 98V37L37 2H98M8 87V40L40 8H87M14 76V43L43 14H76M8 65Q35 38 65 8M12 46L31 32 46 12"/><path d="M23 36L36 23 49 36 36 49Z M36 23V49M23 36H49"/></g>',
  ring:'<g fill="none" stroke="#c9e4ff" stroke-width="1.4"><circle cx="120" cy="120" r="112"/><circle cx="120" cy="120" r="105"/><path d="M120 1L128 12 120 23 112 12ZM120 217L128 228 120 239 112 228ZM1 120L12 112 23 120 12 128ZM217 120L228 112 239 120 228 128Z"/><path d="M35 35L48 39 39 48ZM205 35L201 48 192 39ZM35 205L39 192 48 201ZM205 205L192 201 201 192Z"/></g>',
  orbitArt:'<g fill="none" stroke="#d9efff" stroke-width="2"><circle cx="120" cy="120" r="117" stroke-dasharray="3 30" opacity=".6"/><path d="M120 3l4 6 -4 6 -4 -6ZM120 225l4 6 -4 6 -4 -6Z" fill="#f1faff"/><path d="M33 42A116 116 0 0 1 78 12M207 198A116 116 0 0 1 162 228" stroke-width="3"/></g>',
  texture:'<g fill="none" stroke="#a6c9e7" opacity=".13" stroke-width=".8"><path d="M12 120V55L30 31 48 55V120M72 120V42L90 18 108 42V120M30 55V105M90 42V105M0 12L-7 37M50 0L43 25M120 70L113 95"/><circle cx="60" cy="70" r="2"/></g>'
 },
 "eternal-pharloom":{
  bg:"#281823",surface:"#3a2831",elevated:"#54393c",accent:"#ffe5ae",border:"#c59e70",secondary:"#bf785c",
  panel:"radial-gradient(ellipse at 50% 0%,#90623d66,transparent 65%),linear-gradient(145deg,#5e3b3a,#281d2d 52%,#50313d)",
  nav:"linear-gradient(180deg,#79513e,#49313a 42%,#2a1c2a 72%,#624137)",
  action:"linear-gradient(105deg,#4a2939,#80513d 34%,#946b49 50%,#663c43 70%,#4a2939)",
  stream:"linear-gradient(115deg,transparent 22%,#ffd89442 47%,#fff1c478 52%,transparent 78%)",
  progress:"linear-gradient(90deg,#ba785d,#efbd78,#fff0bd)",
  panelRadius:"48px 48px 10px 10px",actionRadius:"32px 32px 6px 6px",navRadius:"40px 40px 8px 8px",
  tabRadius:"22px 22px 4px 4px",duration:"9s",orbit:"30s",
  crest:'<g fill="none" stroke="#ffe0a3" stroke-width="1.6"><path d="M14 86V40Q14 17 60 2Q106 17 106 40V86M22 86V41Q22 22 60 11Q98 22 98 41V86M60 12V29M48 30Q37 43 37 59L29 68H91L83 59Q83 43 72 30ZM39 72Q60 85 81 72M60 68V80"/><path d="M6 86H114M5 32Q26 49 36 23M115 32Q94 49 84 23"/></g>',
  frame:'<g fill="none" stroke="#ebc98c" stroke-width="1.4"><path d="M2 98V37Q2 17 37 2H98M8 87V40Q8 24 40 8H87M15 76V43Q15 31 43 15H76M2 65H15M2 74H15M2 83H15M65 2V15M74 2V15M83 2V15"/><path d="M36 20V30M29 38Q29 30 36 30Q43 30 43 38L47 43H25ZM31 48H41"/></g>',
  ring:'<g fill="none" stroke="#f4d59b" stroke-width="1.4"><circle cx="120" cy="120" r="110"/><circle cx="120" cy="120" r="103"/><path d="M99 21Q99 7 120 1Q141 7 141 21M99 219Q99 233 120 239Q141 233 141 219M21 99Q7 99 1 120Q7 141 21 141M219 99Q233 99 239 120Q233 141 219 141"/><path d="M120 3V22M120 218V237M3 120H22M218 120H237"/></g>',
  orbitArt:'<g fill="none" stroke="#ffdf9d" stroke-width="2"><circle cx="120" cy="120" r="117" stroke-dasharray="2 22" opacity=".65"/><path d="M120 3L126 10 120 17 114 10ZM120 223L126 230 120 237 114 230Z" fill="#ffe0a3"/><path d="M46 30Q80 2 110 3M194 210Q160 238 130 237" stroke-width="3"/></g>',
  texture:'<g fill="none" stroke="#efc58a" opacity=".13" stroke-width=".8"><path d="M7 120V48Q7 22 60 3Q113 22 113 48V120M16 120V49Q16 28 60 12Q104 28 104 49V120M60 12V120M34 120V58Q34 43 60 34Q86 43 86 58V120"/></g>'
 }
};
const svg=(view,body)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'">'+body+'</svg>')+'")';
export function mythicSurfaces(id,tier){
 if(tier!==6||!Object.hasOwn(profiles,id))return {};
 const p=profiles[id];
 return {...(id==="eternal-kingdoms"?kingdomsFinale:{}),"--background":p.bg,"--surface":p.surface,"--surface-elevated":p.elevated,"--accent":p.accent,"--border":p.border,"--art-secondary":p.secondary,
 "--button-background":p.elevated,"--button-hover":p.elevated,"--preview-background":p.bg,"--preview-surface":p.surface,"--preview-surface-elevated":p.elevated,"--preview-accent":p.accent,"--preview-border":p.border,"--preview-button-background":p.elevated,"--preview-card-background":p.bg,
 "--art-panel":p.panel,"--art-radius":p.panelRadius,"--art-frame":"inset 0 0 0 2px "+p.bg+",inset 0 0 0 3px "+p.border+",inset 0 0 0 6px "+p.bg+",inset 0 0 0 7px "+p.secondary+",0 6px 20px #0007",
 "--mythic-nav":p.nav,"--mythic-action":p.action,"--mythic-stream":p.stream,"--mythic-progress":p.progress,"--mythic-action-duration":p.duration,"--mythic-orbit-duration":p.orbit,
 "--mythic-panel-radius":p.panelRadius,"--mythic-action-radius":p.actionRadius,"--mythic-nav-radius":p.navRadius,"--mythic-tab-radius":p.tabRadius,
 "--mythic-crest":svg("0 0 120 90",p.crest),"--mythic-trim":svg("0 0 100 100",p.frame),"--mythic-trim-end":svg("0 0 100 100",'<g transform="translate(100 100) rotate(180)">'+p.frame+'</g>'),
 "--mythic-ring":svg("0 0 240 240",p.ring),"--mythic-orbit":svg("0 0 240 240",p.orbitArt),"--mythic-texture":svg("0 0 120 120",p.texture)};
}
