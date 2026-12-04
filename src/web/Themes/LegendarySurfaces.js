// The first Legendary designs deliberately change component silhouettes,
// not only the palette. All ornaments are original SVG interpretations.
const profiles={
 "golden-ascension":{
  bg:"#241909",surface:"#403018",elevated:"#59411f",accent:"#fff2bf",border:"#d4ac58",secondary:"#e8ba59",
  panel:"radial-gradient(ellipse at 50% 0%,#aa752b66,transparent 58%),linear-gradient(135deg,#67451c,#271d10 48%,#483015 82%,#63451e)",
  nav:"linear-gradient(90deg,#453019,#8a622a 50%,#453019)",
  action:"linear-gradient(180deg,#9b6f30,#64471e 32%,#33230f 68%,#735021)",
  progress:"linear-gradient(90deg,#be7934,#ffdb75 50%,#fff8d7 85%,#e5b348)",
  panelRadius:"8px 46px 8px 46px",actionRadius:"6px 30px 6px 30px",navRadius:"8px 36px 8px 36px",tabRadius:"4px 20px 4px 20px",
  crest:'<g fill="none" stroke="#ffe8a3" stroke-width="1.6"><circle cx="60" cy="43" r="24"/><circle cx="60" cy="43" r="17"/><path d="M60 2L65 15 55 15ZM60 84L55 71 65 71ZM19 43L32 38 32 48ZM101 43L88 48 88 38ZM31 14L43 20 37 26ZM89 72L77 66 83 60ZM31 72L37 60 43 66ZM89 14L83 26 77 20Z"/><path d="M60 24L66 43 60 62 54 43Z M45 43H75"/></g>',
  trim:'<g fill="none" stroke="#f0ca74" stroke-width="1.4"><path d="M2 98V2H98M8 83V8H83M14 64V14H64M2 36L36 2M2 48L48 2M2 60L60 2"/><path d="M11 11L33 18 18 33Z M12 46L22 36 32 46 22 56Z"/></g>',
  ring:'<g fill="none" stroke="#ffe29a" stroke-width="1.5"><circle cx="120" cy="120" r="109"/><circle cx="120" cy="120" r="103"/><path d="M120 1L126 17 114 17ZM120 239L114 223 126 223ZM1 120L17 114 17 126ZM239 120L223 126 223 114ZM35 35L53 42 42 53ZM205 35L198 53 187 42ZM35 205L42 187 53 198ZM205 205L187 198 198 187Z"/></g>',
  texture:'<g fill="none" stroke="#e8bd65" stroke-width=".9" opacity=".15"><circle cx="60" cy="60" r="28"/><circle cx="60" cy="60" r="21"/><path d="M60 18V32M60 88V102M18 60H32M88 60H102M30 30L41 41M79 79L90 90M30 90L41 79M79 41L90 30"/></g>'
 },
 "crimson-eclipse":{
  bg:"#170c16",surface:"#2e1826",elevated:"#492334",accent:"#ffc1cb",border:"#bd526b",secondary:"#db506b",
  panel:"radial-gradient(ellipse at 85% 0%,#8e233a55,transparent 55%),linear-gradient(145deg,#492136,#1b101d 48%,#371525 80%,#581c31)",
  nav:"linear-gradient(105deg,#4f1d32,#1b101d 50%,#612138)",
  action:"linear-gradient(175deg,#87364b,#492033 37%,#241321 66%,#5b2339)",
  progress:"linear-gradient(90deg,#79273d,#e34e69 55%,#ffc3cb 92%)",
  panelRadius:"30px 5px 30px 5px",actionRadius:"20px 4px 20px 4px",navRadius:"26px 6px 26px 6px",tabRadius:"16px 3px 16px 3px",
  crest:'<g fill="none" stroke="#ff9bad" stroke-width="1.7"><path d="M60 11Q31 22 35 47Q39 71 60 77Q81 71 85 47Q89 22 60 11ZM60 20Q76 37 62 56Q53 64 44 58Q70 71 78 46Q80 30 60 20Z"/><path d="M34 34Q17 16 7 8Q15 37 30 52M86 34Q103 16 113 8Q105 37 90 52M35 57L20 76 48 67M85 57L100 76 72 67M60 1V10M60 77V89"/></g>',
  trim:'<g fill="none" stroke="#f07a90" stroke-width="1.4"><path d="M2 96V28L28 2H96M8 84V31L31 8H84M15 74V35L35 15H74M5 58L28 35 44 5M13 39Q39 36 43 13M15 65L30 50 43 63M65 15L50 30 63 43"/><circle cx="35" cy="35" r="7"/></g>',
  ring:'<g fill="none" stroke="#f28da1" stroke-width="1.5"><circle cx="120" cy="120" r="109"/><path d="M120 1Q165 5 192 29L181 37Q151 14 120 14Q89 14 59 37L48 29Q75 5 120 1ZM120 239Q75 235 48 211L59 203Q89 226 120 226Q151 226 181 203L192 211Q165 235 120 239Z M1 120L16 110 28 120 16 130ZM239 120L224 110 212 120 224 130Z"/><circle cx="120" cy="120" r="104"/></g>',
  texture:'<g fill="none" stroke="#ed6b84" stroke-width=".9" opacity=".14"><path d="M60 12Q32 26 35 49Q39 69 60 76Q81 69 85 49Q88 26 60 12ZM60 22Q76 37 60 58Q48 69 42 57M9 100L23 84 37 100 23 116ZM83 100L97 84 111 100 97 116Z"/></g>'
 },
 "golden-kingdom":{
  bg:"#222015",surface:"#393020",elevated:"#4b4028",accent:"#ffe2a2",border:"#b99a58",secondary:"#b58340",
  panel:"radial-gradient(ellipse at 12% 8%,#82704555,transparent 55%),linear-gradient(125deg,#584a2c,#26271d 49%,#383321 77%,#5b4426)",
  nav:"linear-gradient(180deg,#6c5934,#3b3423 45%,#24271e 68%,#4d4128)",
  action:"linear-gradient(180deg,#80653a,#564628 35%,#302b1d 65%,#59482a)",
  progress:"linear-gradient(90deg,#8a7546,#d2aa63 42%,#ffe8a3 75%,#b88b48)",
  panelRadius:"12px 12px 34px 34px",actionRadius:"5px 5px 22px 22px",navRadius:"12px 12px 28px 28px",tabRadius:"4px 4px 17px 17px",
  crest:'<g fill="none" stroke="#e9cb84" stroke-width="1.6"><path d="M23 27L60 7 97 27V62L60 84 23 62ZM32 32L60 16 88 32V57L60 74 32 57ZM60 16V74M32 32L88 57M88 32L32 57"/><path d="M12 23L23 27M97 27L108 23M12 67L23 62M97 62L108 67"/><circle cx="60" cy="45" r="10"/></g>',
  trim:'<g fill="none" stroke="#dbb875" stroke-width="1.4"><path d="M2 95V2H95M8 85V8H85M14 68V14H68M2 30H14M2 38H14M2 46H14M30 2V14M38 2V14M46 2V14"/><path d="M30 19L42 26V40L30 47 18 40V26ZM30 19V47M18 26L42 40M42 26L18 40"/></g>',
  ring:'<g fill="none" stroke="#ebc980" stroke-width="1.5"><circle cx="120" cy="120" r="108"/><path d="M120 2L179 18 222 61 238 120 222 179 179 222 120 238 61 222 18 179 2 120 18 61 61 18Z M120 10L175 25 215 65 230 120 215 175 175 215 120 230 65 215 25 175 10 120 25 65 65 25Z"/><path d="M120 1L128 9 120 17 112 9ZM1 120L9 112 17 120 9 128ZM239 120L231 112 223 120 231 128ZM120 239L128 231 120 223 112 231Z"/></g>',
  texture:'<g fill="none" stroke="#d5b16e" stroke-width=".9" opacity=".15"><path d="M60 10L94 30V70L60 90 26 70V30ZM60 10V90M26 30L94 70M94 30L26 70M5 101L20 92 35 101V119M85 119V101L100 92 115 101V119"/></g>'
 },
 "hollow-theme-godhome":{
  bg:"#211b12",surface:"#342a1b",elevated:"#493a25",accent:"#ffe6ad",border:"#b39150",secondary:"#d6a64f",
  panel:"radial-gradient(ellipse at 50% 0%,#795c2d66,transparent 62%),linear-gradient(150deg,#473722,#241d14 53%,#3a2d1c)",
  nav:"linear-gradient(180deg,#68502a,#352819 42%,#251d13 72%,#4e3b22)",
  action:"linear-gradient(180deg,#7a5b2b 0%,#503918 34%,#2b2115 60%,#5c4223 100%)",
  progress:"linear-gradient(90deg,#a07836,#f3d58c 50%,#fff0bc 68%,#bf9149)",
  panelRadius:"28px 28px 9px 9px",actionRadius:"999px",navRadius:"28px 28px 10px 10px",tabRadius:"999px 999px 12px 12px",
  crest:'<g fill="none" stroke="#f1d18c" stroke-width="1.6"><circle cx="60" cy="45" r="28"/><circle cx="60" cy="45" r="21"/><path d="M60 3V15M60 75V87M18 45H30M90 45H102M30 15L39 24M81 66L90 75M30 75L39 66M81 24L90 15M47 54L43 35 60 46 77 35 73 54Z"/><path d="M10 60Q27 68 36 80M110 60Q93 68 84 80M10 65L22 62 28 75M110 65L98 62 92 75"/></g>',
  trim:'<g fill="none" stroke="#e2bd70" stroke-width="1.35"><path d="M2 95V32Q2 2 32 2H95M8 95V32Q8 8 32 8H95M17 88V33Q17 17 33 17H83M3 68H17M3 76H17M3 84H17M26 3V17M34 3V17M42 3V17M17 34Q40 29 42 17"/><path d="M8 45Q23 29 45 8M8 56Q32 42 56 8"/><circle cx="31" cy="31" r="8"/></g>',
  ring:'<g fill="none" stroke="#eed08a" stroke-width="1.5"><circle cx="120" cy="120" r="113"/><circle cx="120" cy="120" r="108"/><path d="M120 1L126 11 120 21 114 11ZM120 219L126 229 120 239 114 229ZM1 120L11 114 21 120 11 126ZM219 120L229 114 239 120 229 126Z"/><path d="M40 40L51 45 45 51ZM200 40L195 51 189 45ZM40 200L45 189 51 195ZM200 200L189 195 195 189Z"/></g>',
  texture:'<g fill="none" stroke="#e6be70" stroke-width=".9" opacity=".15"><path d="M16 120V28Q60-5 104 28V120M24 120V31Q60 5 96 31V120M16 34H24M96 34H104"/><circle cx="60" cy="25" r="11"/><path d="M60 12V38M47 25H73"/></g>'
 },
 "silksong-theme-the-citadel":{
  bg:"#141c20",surface:"#263033",elevated:"#3b4544",accent:"#f1e4c8",border:"#a99d83",secondary:"#b49b6e",
  panel:"radial-gradient(ellipse at 50% 0%,#a69a7540,transparent 60%),linear-gradient(155deg,#3e4540,#1d272b 53%,#303535)",
  nav:"linear-gradient(180deg,#56564a,#2b383b 38%,#1c272c 72%,#3d4140)",
  action:"linear-gradient(180deg,#686357 0%,#484b45 32%,#253035 70%,#434a47)",
  progress:"linear-gradient(90deg,#8c8067,#e0d5b8 50%,#fff5dc 68%,#a5b9b9)",
  panelRadius:"44px 44px 5px 5px",actionRadius:"24px 24px 4px 4px",navRadius:"38px 38px 4px 4px",tabRadius:"24px 24px 4px 4px",
  crest:'<g fill="none" stroke="#e6dbc1" stroke-width="1.5"><path d="M18 85V38Q18 18 60 2Q102 18 102 38V85M26 85V40Q26 23 60 10Q94 23 94 40V85M60 14V32M45 46Q45 32 60 32Q75 32 75 46L79 60H41Z M48 66Q60 75 72 66M60 60V70"/><path d="M9 85H111M32 77V44M88 77V44M40 20L60 10 80 20"/></g>',
  trim:'<g fill="none" stroke="#e1d7b9" stroke-width="1.2"><path d="M2 96V34Q2 15 34 2H96M9 96V36Q9 21 36 9H96M16 94V42Q16 30 42 16H83M23 88V46Q23 35 46 23H76M2 72H23M2 81H23M2 90H23M42 2V23M50 2V23"/><path d="M38 21V37M29 47Q29 37 38 37Q47 37 47 47L50 54H26ZM33 58H43"/></g>',
  ring:'<g fill="none" stroke="#e9dcc2" stroke-width="1.5"><circle cx="120" cy="120" r="112"/><circle cx="120" cy="120" r="106"/><path d="M102 16Q102 8 120 1Q138 8 138 16M102 224Q102 232 120 239Q138 232 138 224M16 102Q8 102 1 120Q8 138 16 138M224 102Q232 102 239 120Q232 138 224 138"/><path d="M120 3V16M120 224V237M3 120H16M224 120H237"/></g>',
  texture:'<g fill="none" stroke="#e8ddc1" stroke-width=".9" opacity=".14"><path d="M10 120V48Q10 23 60 2Q110 23 110 48V120M20 120V51Q20 30 60 12Q100 30 100 51V120M60 14V120M35 120V57Q35 45 60 34Q85 45 85 57V120"/></g>'
 }
};
const svg=(view,body)=>'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'">'+body+'</svg>')+'")';
export function legendarySurfaces(id,tier){
 if(tier!==5||!Object.hasOwn(profiles,id))return {};
 const p=profiles[id];
 return {
 "--background":p.bg,"--surface":p.surface,"--surface-elevated":p.elevated,"--accent":p.accent,"--border":p.border,"--art-secondary":p.secondary,
 "--button-background":p.elevated,"--button-hover":p.elevated,"--preview-background":p.bg,"--preview-surface":p.surface,"--preview-surface-elevated":p.elevated,
 "--preview-accent":p.accent,"--preview-border":p.border,"--preview-button-background":p.elevated,"--preview-card-background":p.bg,
 "--art-panel":p.panel,"--art-radius":p.panelRadius,"--art-frame":"inset 0 0 0 2px "+p.bg+",inset 0 0 0 3px "+p.border+",inset 0 0 0 6px "+p.bg+",inset 0 0 0 7px "+p.secondary+",0 5px 16px #0006",
 "--legendary-nav":p.nav,"--legendary-action":p.action,"--legendary-progress":p.progress,
 "--legendary-panel-radius":p.panelRadius,"--legendary-action-radius":p.actionRadius,"--legendary-nav-radius":p.navRadius,"--legendary-tab-radius":p.tabRadius,
 "--legendary-crest":svg("0 0 120 90",p.crest),"--legendary-trim":svg("0 0 100 100",p.trim),
 "--legendary-trim-end":svg("0 0 100 100",'<g transform="translate(100 100) rotate(180)">'+p.trim+'</g>'),
 "--legendary-ring":svg("0 0 240 240",p.ring),"--legendary-texture":svg("0 0 120 120",p.texture)
 };
}
