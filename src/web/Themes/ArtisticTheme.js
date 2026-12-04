import { THEME_PROFILES } from "./ThemeProfiles.js";

import { getThemeTier, TIER_NAMES } from "./ThemeRarity.js";
import { eternalArtwork } from "./EternalArtwork.js";
import { regionalArtwork } from "./RegionalArtwork.js";
import { epicSurfaces } from "./EpicSurfaces.js";
import { legendarySurfaces } from "./LegendarySurfaces.js";
import { mythicSurfaces } from "./MythicSurfaces.js";
export { getThemeTier, TIER_NAMES };

const mix = (a,b,t) => "#" + [1,3,5].map(i => Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
// Rare surfaces use the area's secondary colour rather than simply tinting
// the neutral Uncommon panel. Keep luminous stops dark enough for text.
const luminance = hex => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
function rareSurfaces(bg,a,b){
 const darken=value=>{
  let tone=value;
  while(luminance(tone)>.105)tone=mix(tone,"#080e17",.12);
  return tone;
 };
 const lit=darken(mix(bg,b,.72)),deep=darken(mix(bg,b,.24)),rim=darken(mix(bg,a,.39)),edge=darken(mix(bg,b,.86));
 const panel="radial-gradient(ellipse at 8% 0%, "+rim+" 0%, transparent 65%), linear-gradient(145deg,"+lit+" 0%,"+deep+" 46%,"+bg+" 72%,"+edge+" 100%)";
 const nav="linear-gradient(110deg,"+lit+" 0%,"+bg+" 48%,"+deep+" 100%)";
 const action="linear-gradient(135deg,"+rim+" 0%,"+lit+" 42%,"+deep+" 100%)";
 return {"--art-panel":panel,"--rare-nav":nav,"--rare-action":action,"--rare-action-hover":"linear-gradient(135deg,"+darken(mix(bg,a,.53))+","+lit+" 55%,"+deep+")","--rare-progress":"linear-gradient(90deg,"+b+" 0%,"+a+" 100%)","--rare-rim":"inset 0 1px 0 "+mix(bg,a,.58)+", inset 0 -1px 0 "+mix(bg,b,.45)};
}
const hash = s => [...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,2166136261);
const svgUrl = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
const cache = new Map();
const MYTHIC_ORNAMENTS=Object.freeze({
  "eternal-hallownest":{radius:"3px 24px",panel:"linear-gradient(155deg,#2c4565,#101b30 50%,#172e45)",sigil:'<circle r="31"/><path d="M11 -28A30 30 0 1 0 11 28A32 32 0 0 1 11 -28Z" fill="#c4dcff"/><path d="M0 -43V-35M0 35V43M-43 0H-35M35 0H43"/>'},
  "eternal-pharloom":{radius:"30px 30px 6px 6px",panel:"linear-gradient(145deg,#613e40,#322037 50%,#4f2c42)",sigil:'<path d="M0 -35V-24M-8 -24Q-27 -18 -27 12L-37 25H37L27 12Q27 -18 8 -24Z"/><path d="M-37 25H37M-22 17H22"/><circle cy="33" r="6" fill="#ffe3ac"/>'},
  "eternal-kingdoms":{radius:"25px 8px",panel:"linear-gradient(115deg,#20384e,#18172d 48%,#47273c)",sigil:'<ellipse rx="39" ry="20" transform="rotate(35)" stroke="#9ad6ff"/><ellipse rx="39" ry="20" transform="rotate(-35)" stroke="#ffe19b"/><path d="M0 -28L17 0 0 28 -17 0Z" fill="#20182e"/>'},
  "eternal-prosperity":{radius:"8px",panel:"linear-gradient(145deg,#20505a,#112c35 48%,#163e3e)",sigil:'<path d="M-9 -42H9V-33L23 -27 30 -33 42 -21 34 -13 37 -5H46V11H35L28 24 34 31 22 43 14 34 7 38V46H-9V35L-23 28 -30 34 -42 22 -34 13 -38 5H-46V-11H-35L-28 -24 -34 -31 -22 -43 -14 -34 -7 -38Z"/><circle r="26"/><circle r="9" fill="#b7ffee"/>'},
  "sovereign-of-fortune":{radius:"7px 28px 28px 7px",panel:"linear-gradient(145deg,#632d49,#28182f 48%,#452637)",sigil:'<circle r="40" stroke="#ffd7a7"/><path d="M-34 -17L-16 1 0 -30 16 1 34 -17 25 25H-25Z" fill="#923d5c"/><path d="M-25 16H25M0 -10L9 4 0 16 -9 4Z" stroke="#ffd7a7"/>'},
});

// Only Mythic themes receive live atmosphere layers. Each design has its own
// composition, direction and tempo; all use static gradients as artwork.
const MYTHIC_LIVE = Object.freeze({
  "eternal-hallownest": ["radial-gradient(ellipse at 24% 22%,#b5dcff40,transparent 43%),radial-gradient(ellipse at 72% 68%,#657de238,transparent 48%),repeating-linear-gradient(113deg,transparent 0 47px,#b9e5ff13 48px 49px,transparent 50px 96px)","5%","-4%","24s"],
  "eternal-pharloom": ["radial-gradient(ellipse at 70% 18%,#ffd17c52,transparent 43%),radial-gradient(ellipse at 18% 72%,#d64b8250,transparent 42%),repeating-linear-gradient(72deg,transparent 0 66px,#f8c57420 67px 69px,transparent 70px 132px)","-5%","3%","28s"],
  "eternal-kingdoms": ["radial-gradient(ellipse at 19% 25%,#7acbff55,transparent 48%),radial-gradient(ellipse at 82% 72%,#f4a0b963,transparent 48%),linear-gradient(115deg,transparent 35%,#f6dda53b 50%,transparent 65%)","4%","4%","32s"],
  "eternal-prosperity": ["radial-gradient(circle at 25% 30%,#b7ffee50,transparent 30%),radial-gradient(circle at 73% 68%,#47c9cf44,transparent 38%),repeating-radial-gradient(circle at 50% 48%,transparent 0 54px,#94e8d824 55px 57px,transparent 58px 112px)","-4%","-3%","26s"],
  "sovereign-of-fortune": ["radial-gradient(ellipse at 50% 17%,#ffd7a762,transparent 40%),radial-gradient(ellipse at 18% 75%,#d857a84a,transparent 36%),radial-gradient(ellipse at 82% 75%,#e6945b47,transparent 36%),repeating-conic-gradient(from 45deg at 50% 38%,transparent 0 32deg,#ffbbab17 33deg 35deg,transparent 36deg 90deg)","3%","-5%","30s"],
});

// Reusable original vector motifs, varied by each area's stable ID.
function motif(m,x,y,k,a,b) {
  const wrap = s => '<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>';
  const stroke = ' stroke="'+a+'" stroke-width="2" fill="none"';
  const fill = ' fill="'+b+'" stroke="'+a+'" stroke-width="2"';
  // Dedicated silhouettes before the broad motif families: forests, ruins,
  // machinery and sanctuaries must not collapse into the same generic arches.
  if(m==="leaf-canopy"||m==="verdant-bloom"||m==="acid-bloom")return wrap('<path d="M-8 0Q-22 -65 8 -151M6 -75Q-45 -106 -62 -147M0 -40Q55 -70 65 -120"'+stroke+'/>'+[-1,1].map(i=>'<path d="M0 -70Q'+(i*67)+' -150 '+(i*68)+' -83Q'+(i*35)+' -40 0 -70Z"'+fill+'/>').join("")+(m==="acid-bloom"?'<ellipse cy="-8" rx="82" ry="13" fill="'+a+'" opacity=".45"/><circle cy="-144" r="15"'+fill+'/>':m==="verdant-bloom"?'<circle cy="-151" r="24"'+fill+'/><circle cy="-151" r="8" fill="'+a+'"/>':'<ellipse cx="-25" cy="-124" rx="35" ry="15"'+fill+'/><ellipse cx="35" cy="-115" rx="38" ry="15"'+fill+'/>'));
  if(m==="royal-garden")return wrap('<path d="M-65 0V-128Q0 -182 65 -128V0M-43 0V-108Q0 -148 43 -108V0"'+stroke+'/>'+[-1,1].map(i=>'<path d="M'+(i*50)+' 0Q'+(i*95)+' -70 '+(i*27)+' -123T'+(i*60)+' -158"'+stroke+'/><ellipse cx="'+(i*42)+'" cy="-105" rx="14" ry="8"'+fill+'/>').join("")+'<path d="M-8 -90Q0 -118 8 -90V-65H-8Z" fill="'+a+'"/>');
  if(m==="shellwood-flowers")return wrap('<path d="M-48 0Q-63 -83 -32 -165M18 0Q26 -87 12 -177M60 0Q42 -90 60 -142"'+stroke+'/>'+[-38,14,55].map((x,i)=>'<g transform="translate('+x+' '+(-104-i*20)+')"><path d="M0 -20Q-32 -7 -16 13Q0 31 16 13Q32 -7 0 -20Z" fill="'+a+'" stroke="'+b+'" stroke-width="2"/><path d="M0 -20V-43"'+stroke+'/></g>').join(""));
  if(m==="moss-huts"||m==="bell-town"||m==="mire-shelter")return wrap('<path d="M-65 0V-65Q0 -132 65 -65V0Z"'+fill+'/><path d="M-77 -63Q0 -151 77 -63"'+stroke+'/><path d="M-15 0V-35Q0 -60 15 -35V0Z" fill="'+a+'" opacity=".7"/>'+(m==="bell-town"?'<path d="M0 -170V-144Q-25 -139 -25 -107L-35 -97H35L25 -107Q25 -139 0 -144Z"'+fill+'/><circle cy="-87" r="7" fill="'+a+'"/>':m==="mire-shelter"?'<path d="M-50 0V22M50 0V22M-75 12H75"'+stroke+'/>':'<path d="M-68 -66Q-25 -95 5 -86T75 -66" stroke="'+a+'" fill="none" stroke-width="8"/>'));
  if(m==="drain-pipes")return wrap('<path d="M-72 -139H-28V-65Q-28 -44 -7 -44H26V-140H67V-36Q67 -6 34 -6H-20Q-72 -6 -72 -56Z"'+fill+'/><path d="M-80 -122H-20M18 -121H76M-80 -65H-23M18 -63H76"'+stroke+'/><path d="M-17 -20V0M2 -20V0M22 -20V0" stroke="'+a+'" stroke-width="5"/>');
  if(m==="infection-bulbs"||m==="wisp-flames")return wrap('<path d="M-55 0Q-25 -60 -40 -115M25 0Q55 -60 35 -130M0 0V-100"'+stroke+'/>'+[-40,0,35].map((x,i)=>m==="infection-bulbs"?'<circle cx="'+x+'" cy="'+(-105-i*16)+'" r="'+(21-i*3)+'" fill="'+a+'" stroke="'+b+'" stroke-width="4"/><circle cx="'+(x-5)+'" cy="'+(-110-i*16)+'" r="5" fill="#fff1ca"/>':'<path d="M'+x+' '+(-145-i*10)+'q-28 31 -9 49q29 22 30 -17q-1 -15 -21 -32Z" fill="'+a+'" stroke="'+b+'" stroke-width="3"/>').join(""));
  if(m==="ember-grasses"||m==="mire-reeds")return wrap('<path d="M0 0Q-12 -72 -67 -137M0 0Q24 -85 70 -149M0 0Q-30 -74 -22 -167M0 0Q48 -55 22 -132" stroke="'+a+'" stroke-width="5" fill="none"/><path d="M-76 -9Q0 -31 76 -9L76 0H-76Z"'+fill+'/>'+(m==="ember-grasses"?'<path d="M-76 8Q-35 -5 0 8T76 8" stroke="'+b+'" stroke-width="9" fill="none"/>':'<ellipse cx="-39" cy="-25" rx="20" ry="7" fill="'+b+'"/><circle cx="39" cy="-40" r="8"'+fill+'/>'));
  if(m==="coral-tower")return wrap('<path d="M-53 0V-63L-70 -110 -52 -125 -24 -88 -22 -144 -5 -164 13 -138 14 -99 45 -135 67 -125 55 -76 50 0Z"'+fill+'/><path d="M-36 0V-69L-45 -109M0 0V-141M31 0V-73L52 -121"'+stroke+'/><circle cy="-55" r="18"'+stroke+'/>');
  if(m==="ice-spires")return wrap('<path d="M-66 0L-56 -86 -36 -57 -11 -162 9 -92 32 -132 70 0Z"'+fill+'/><path d="M-11 -162V0M32 -132L20 0M-56 -86L-37 0"'+stroke+'/><path d="M-30 -27L0 -48 29 -25" stroke="#effbff" stroke-width="4" fill="none"/>');
  if(m==="soul-vessels"||m==="glass-jars"||m==="infirmary")return wrap('<rect x="-45" y="-139" width="90" height="125" rx="19"'+fill+'/><path d="M-38 -110H38M-39 -38H39M-27 -139V-155H27V-139"'+stroke+'/><ellipse cy="-72" rx="18" ry="30" fill="'+a+'" opacity=".45"/>'+(m==="infirmary"?'<path d="M0 -99V-45M-22 -72H22" stroke="'+a+'" stroke-width="6"/>':'<circle cy="-72" r="9" fill="'+a+'"/>')+'<path d="M-53 -14H53V0H-53Z"'+fill+'/>');
  if(m==="hanging-cocoons")return wrap('<path d="M-72 -155H72M-40 -155V-103M35 -155V-71"'+stroke+'/><ellipse cx="-40" cy="-72" rx="26" ry="40"'+fill+'/><ellipse cx="35" cy="-41" rx="23" ry="35"'+fill+'/><path d="M-65 -80L-15 -60M-62 -96L-17 -78M14 -49L57 -32"'+stroke+'/>');
  if(m==="stone-crossroads"||m==="broken-pillars"||m==="moor-towers"||m==="sand-stairs"||m==="ash-shells")return wrap(m==="sand-stairs"?'<path d="M-75 0V-25H-43V-50H-10V-75H23V-100H56V-130H80V0Z"'+fill+'/>':m==="ash-shells"?'<path d="M-72 0Q-58 -115 12 -132Q73 -95 67 0Z"'+fill+'/><path d="M-49 -4Q-25 -74 12 -99Q46 -70 48 -4"'+stroke+'/>':'<path d="M-65 0V-114L-30 '+(m==="broken-pillars"?-101:-150)+' -12 -116 18 '+(m==="moor-towers"?-180:-145)+' 61 -115V0Z"'+fill+'/><path d="M-30 0V-48Q0 -88 30 -48V0M-52 -108H48"'+stroke+'/>');
  if(m==="pale-palace"||m==="citadel-arches"||m==="grand-gateway"||m==="prison-bars"||m==="memorial"||m==="choral-pipes"||m==="rose-throne"||m==="theatre")return wrap(m==="choral-pipes"?[-52,-26,0,26,52].map((x,i)=>'<rect x="'+(x-10)+'" y="'+(-155+Math.abs(i-2)*24)+'" width="20" height="'+(155-Math.abs(i-2)*24)+'" rx="7"'+fill+'/>').join(""):m==="prison-bars"?'<path d="M-68 0V-143H68V0Z"'+fill+'/>'+[-44,-22,0,22,44].map(x=>'<path d="M'+x+' -143V0" stroke="'+a+'" stroke-width="4"/>').join(""):m==="rose-throne"?'<path d="M-45 0V-95Q0 -158 45 -95V0H-45Z"'+fill+'/><circle cy="-112" r="27"'+stroke+'/><path d="M-70 0Q-65 -66 -38 -82M70 0Q65 -66 38 -82"'+stroke+'/>':m==="theatre"?'<path d="M-72 -153H72V-125Q24 -114 12 0H-72ZM72 -125Q-24 -114 -12 0H72Z"'+fill+'/><path d="M-72 -153H72M-72 0H72"'+stroke+'/>':m==="memorial"?'<path d="M-45 0V-100Q0 -155 45 -100V0Z"'+fill+'/><circle cy="-100" r="17"'+stroke+'/><path d="M-23 -55H23M-23 -32H23"'+stroke+'/>':'<path d="M-75 0V-110L-55 -150 -32 -110 0 -180 32 -110 55 -150 75 -110V0Z"'+fill+'/><path d="M-35 0V-77Q0 -145 35 -77V0M-55 0V-93M55 0V-93"'+stroke+'/><circle cy="-126" r="9" fill="'+a+'"/>');
  if(m==="lava-forge")return wrap('<path d="M-70 0V-38H70V0ZM-42 -38V-115H42V-38Z"'+fill+'/><path d="M-35 -95H35M-70 -20H70"'+stroke+'/><path d="M-25 -38Q-50 -84 0 -134Q43 -78 25 -38Z" fill="'+a+'" opacity=".8"/>');
  if(m==="mist-veils")return wrap([0,28,56,84,112].map(i=>'<path d="M-95 '+(-i)+'Q-50 '+(-i-26)+' 0 '+(-i)+'T95 '+(-i)+'" stroke="'+a+'" opacity=".45" stroke-width="6" fill="none"/>').join(""));
  if(m==="crystal-altar")return wrap('<path d="M-70 0V-20H70V0ZM-32 -20L-39 -100 0 -166 39 -100 32 -20Z"'+fill+'/><path d="M0 -166V-20M-39 -100H39M-58 -20L-68 -78 -36 -40M58 -20L68 -78 36 -40"'+stroke+'/><circle cy="-99" r="15" fill="'+a+'" opacity=".45"/>');
  if (/crystals|sapphire/.test(m)) return wrap('<path d="M-40 0L-48 -88 -20 -120 0 -72 17 -145 43 -110 30 0Z"'+fill+'/><path d="M-20 -120L-8 0M17 -145L12 0M43 -110L12 0"'+stroke+'/>');
  if (/mushrooms|spores/.test(m)) return wrap('<path d="M-7 0Q-16 -35 -5 -73H9Q18 -40 8 0Z"'+fill+'/><path d="M-55 -65Q-48 -135 0 -130T55 -65Q0 -49 -55 -65Z"'+fill+'/><circle cx="-18" cy="-97" r="6" fill="'+a+'"/><circle cx="22" cy="-80" r="4" fill="'+a+'"/>');
  if (/vines|gardens|grove|roots|moss|fields|shellwood|coral/.test(m)) return wrap('<path d="M0 0Q-34 -46 0 -130M0 -55Q-60 -90 -58 -120M0 -35Q55 -55 55 -100"'+stroke+'/>'+[-1,1].map(i=>'<path d="M0 -65Q'+(i*64)+' -126 '+(i*40)+' -63Q'+(i*18)+' -45 0 -65Z"'+fill+'/>').join("")+'<path d="M0 -112Q-32 -152 0 -169Q32 -152 0 -112Z"'+fill+'/>');
  if (/jellyfish|spirits|wisps|soul/.test(m)) return wrap('<ellipse cy="-90" rx="43" ry="30"'+fill+'/>'+[-28,-10,10,28].map(i=>'<path d="M'+i+' -65q-20 20 0 42t0 37"'+stroke+'/>').join("")+'<circle cy="-90" r="12" fill="'+a+'" opacity=".6"/>');
  if (/bells|choral|organ/.test(m)) return wrap('<path d="M0 -150V-130M-10 -126Q-43 -120 -43 -67L-59 -50H59L43 -67Q43 -120 10 -126Z"'+fill+'/><path d="M-59 -50H59M0 -50V-35"'+stroke+'/><circle cy="-32" r="9" fill="'+a+'"/>');
  if (/gears|clockwork|saws|forge/.test(m)) return wrap('<g transform="translate(0 -70)">'+Array.from({length:12},(_,i)=>'<rect x="-8" y="-64" width="16" height="20" transform="rotate('+i*30+')"'+fill+'/>').join("")+'<circle r="48"'+fill+'/><circle r="28"'+stroke+'/><path d="M-28 0H28M0 -28V28"'+stroke+'/></g>');
  if (/webs|silk|chains|seals/.test(m)) return wrap('<g transform="translate(0 -70)">'+[18,36,58,78].map(r=>'<path d="M0 -'+r+'L'+r+' 0 0 '+r+' -'+r+' 0Z"'+stroke+'/>').join("")+'<path d="M-90 0H90M0 -90V90M-65 -65L65 65M-65 65L65 -65"'+stroke+'/></g>');
  if (/honeycomb/.test(m)) return wrap([-38,0,38].map((v,i)=>'<path transform="translate('+v+' '+(-76+(i%2)*33)+')" d="M-22 -13L0 -26 22 -13 22 13 0 26 -22 13Z"'+fill+'/>').join(""));
  if (/water|lake|swamp|ducts|fog|wind|ash|snow/.test(m)) return wrap([0,23,46,69].map(i=>'<path d="M-70 '+(-i)+'Q-35 '+(-i-26)+' 0 '+(-i)+'T70 '+(-i)+'"'+stroke+'/>').join("")+'<path d="M-52 0L-40 -85 -15 0M25 0L44 -110 62 0"'+fill+'/>');
  if (/void|eclipse|dream|memory|ritual|divine|crown|throne|shrine/.test(m)) return wrap('<circle cy="-84" r="55"'+fill+'/><circle cy="-84" r="41"'+stroke+'/><path d="M0 -151L34 -84 0 -17 -34 -84Z"'+stroke+'/><circle cy="-84" r="15" fill="'+a+'" opacity=".7"/>');
  if (/bones|shells|blades|hunt|reaper|cliffs/.test(m)) return wrap('<path d="M-65 0Q-75 -120 0 -150Q-25 -80 0 0M0 0Q25 -80 0 -150Q75 -120 65 0"'+fill+'/>');
  if (/village|storage|relics|tracks|tunnels|stairs/.test(m)) return wrap('<path d="M-61 0V-68Q0 -149 61 -68V0Z"'+fill+'/><path d="M-71 -66Q0 -168 71 -66M-22 0V-46Q0 -80 22 -46V0"'+stroke+'/><rect x="30" y="-57" width="14" height="22" rx="5" fill="'+a+'"/>');
  // Gothic arches, spires, stations, archives, palace and other architecture.
  return wrap('<path d="M-58 0V-105L0 -170 58 -105V0Z"'+fill+'/><path d="M-42 0V-90Q0 -159 42 -90V0M-22 0V-70Q0 -106 22 -70V0M0 -164V-108"'+stroke+'/><circle cy="-117" r="8" fill="'+a+'"/>'+(m==="rain"?'<path d="M-68 -172L-82 -124M65 -163L51 -115M35 -190L21 -142"'+stroke+'/>':""));
}

function artwork(id,p,tier,card=false) {
  const seed=hash(id), a=p.accent,b=p.secondary, bg=p.background;
  const w=card?320:1200,h=card?460:700;
  const n=card?(tier>=5?3:1): tier===1?5:tier===2?7:11;
  const combined=p.motif==="hallownest"?["vines","rain","crystals","palace","divine","void"]:p.motif==="pharloom"?["moss","bells","coral","gears","citadel","silk"]:p.motif==="kingdoms"?["vines","rain","crystals","divine","bells","coral","silk","void","citadel"]:null;
  let content='<rect width="'+w+'" height="'+h+'" fill="'+bg+'"/><rect width="'+w+'" height="'+h+'" fill="url(#sky)"/>';
  if(!card && /rain|snow|ash|infection|spores|jellyfish|wisps|forge/.test(p.motif)) {
    for(let i=0;i<34;i++){
      const x=(i*113+seed)%w,y=(i*79+seed)%h;
      content+=p.motif==="rain"?'<path d="M'+x+' '+y+'l-14 55" stroke="'+a+'" opacity=".25"/>':'<circle cx="'+x+'" cy="'+y+'" r="'+(2+i%4)+'" fill="'+a+'" opacity=".25"/>';
    }
  }
  if(!card) content+='<path d="M0 510L150 300 280 470 430 280 610 500 790 290 990 470 1200 310V700H0Z" fill="'+b+'" opacity=".19"/>';
  for(let i=0;i<n;i++){
    const x=card?(n===1?160:(i+.5)*w/n):((i+.5)*w/n), y=card?345: h-35-((seed>>>i%24)%85);
    const k=card?(n===1?1.35:.85): .8+((seed>>>((i+3)%25))%70)/100+(tier>=4?.22:0);
    const m=combined?combined[i%combined.length]:p.motif;
    content+='<g opacity="'+(card?.9:.42+(i%3)*.12)+'">'+motif(m,x,y,k,a,b)+'</g>';
  }
  if(tier>=3){
    const count=card?(tier===4?20:12):tier>=5?42:tier===4?32:21;
    for(let i=0;i<count;i++){const x=(Math.imul(seed+i*71,2654435761)>>>0)%w,y=(Math.imul(seed+i*131,2246822519)>>>0)%h;content+='<circle cx="'+x+'" cy="'+y+'" r="'+(1+i%3)+'" fill="'+a+'" opacity=".35"/>';}
    content+='<rect x="12" y="12" width="'+(w-24)+'" height="'+(h-24)+'" rx="18" stroke="'+a+'" stroke-opacity=".55" stroke-width="2" fill="none"/>';
  }
  // Epic introduces a second etched frame and richer scenery, while
  // Legendary retains its existing bespoke geometry and royal frame.
  if(tier===4)content+='<g fill="none" stroke="'+a+'" stroke-opacity=".38"><rect x="22" y="22" width="'+(w-44)+'" height="'+(h-44)+'" rx="12"/>'+[0,1].map(i=>'<path d="M'+(i?w-38:38)+' 72V38H'+(i?w-72:72)+'M'+(i?w-38:38)+' '+(h-72)+'V'+(h-38)+'H'+(i?w-72:72)+'" stroke-width="3"/>').join("")+'</g>';
  if(tier>=5)content+='<g fill="none" stroke="'+a+'" opacity=".45"><ellipse cx="'+w/2+'" cy="'+h*.35+'" rx="'+w*.24+'" ry="'+h*.25+'"/><ellipse cx="'+w/2+'" cy="'+h*.35+'" rx="'+w*.22+'" ry="'+h*.23+'"/><path d="M20 90V20H100M'+(w-100)+' 20H'+(w-20)+'V90M20 '+(h-90)+'V'+(h-20)+'H100M'+(w-100)+' '+(h-20)+'H'+(w-20)+'V'+(h-90)+'" stroke-width="4"/></g>';
  if(tier===6)content+='<path d="M0 120Q'+w*.7+' '+h*.2+' '+w*.2+' '+h*.65+'T'+w+' '+h+'M'+w+' 120Q'+w*.3+' '+h*.2+' '+w*.8+' '+h*.65+'T0 '+h+'" stroke="'+b+'" stroke-width="5" opacity=".65" fill="none"/>';
  return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'"><defs><radialGradient id="sky" cx=".5" cy=".3" r=".8"><stop stop-color="'+b+'" stop-opacity=".42"/><stop offset="1" stop-color="'+bg+'" stop-opacity="0"/></radialGradient></defs>'+content+'</svg>');
}

export function getArtisticStyle(theme) {
  const p=Object.hasOwn(THEME_PROFILES,theme?.id)?THEME_PROFILES[theme.id]:null;
  if(!p)return null;
  const tier=Math.max(1,getThemeTier(theme)),key=theme.id+":"+tier;
  if(cache.has(key))return cache.get(key);
  const bg=p.background, a=p.accent,b=p.secondary;
  const surface=mix(bg,"#151d29",.4), elevated=mix(surface,a,.13), border=mix(bg,a,.52);
  const mythic = tier === 6;
  const originalEternal = mythic && p.category !== "shop";
  const individualEnvironment=regionalArtwork(theme.id,p,tier);
  const individualCard=regionalArtwork(theme.id,p,tier,true);
  const env = originalEternal ? svgUrl(eternalArtwork(theme.id)) : tier >= 3 ? (individualEnvironment??artwork(theme.id,p,tier)) : tier === 2 ? "radial-gradient(ellipse at 15% 0%, "+mix(bg,b,.45)+", transparent 58%), linear-gradient(150deg,"+bg+","+mix(bg,b,.2)+")" : "none";
  const card = originalEternal ? svgUrl(eternalArtwork(theme.id,true)) : tier >= 3 ? (individualCard??artwork(theme.id,p,tier,true)) : tier === 2 ? "linear-gradient(145deg,"+elevated+","+bg+")" : "none";
  const panel = tier >= 5 ? "linear-gradient(145deg,"+mix(bg,b,.25)+","+surface+" 38%,"+mix(bg,a,.12)+")" : tier>=2 ? "linear-gradient(145deg,"+elevated+","+surface+")" : surface;
  const style={
    "--background":bg,"--surface":surface,"--surface-elevated":elevated,
    "--text-primary":"#f5f4fa","--text-secondary":"#d1d6e1","--border":border,"--accent":a,
    "--button-background":mix(bg,a,.21),"--button-hover":mix(bg,a,.31),
    "--art-environment":env,"--art-card":card,"--art-secondary":b,
    "--art-panel":panel, "--art-panel-solid":surface, "--art-tier":String(tier), "--art-radius":mythic?(theme.id==="eternal-pharloom"?"24px 5px 24px 5px":theme.id==="eternal-kingdoms"?"24px 8px":"5px 24px 5px 24px"):tier>=5?"4px 18px": "12px",
    "--art-heading":tier>=3?"Georgia, 'Times New Roman', serif":"inherit",
    "--art-shadow":tier>=3?"0 0 18px "+mix(bg,a,.25):"none",
    "--art-frame":tier>=3?"inset 0 0 0 3px "+bg+", inset 0 0 0 4px "+border:"none",
    "--preview-background":bg,"--preview-surface":surface,"--preview-surface-elevated":elevated,
    "--preview-text-primary":"#f5f4fa","--preview-text-secondary":"#d1d6e1","--preview-border":border,
    "--preview-accent":a,"--preview-button-background":mix(bg,a,.21),"--preview-button-text":"#f5f4fa",
    "--preview-environment":env,"--preview-card-background":bg,"--preview-card-pattern":card,
    "--preview-heading-font":tier>=3?"Georgia, 'Times New Roman', serif":"inherit",
  };
  if(tier===3)Object.assign(style,rareSurfaces(bg,a,b));
  if(individualEnvironment){
    style["--individual-art"]="1";
    // A slightly richer frame for Epic, still below Legendary geometry.
    if(tier===4)style["--art-frame"]="inset 0 0 0 2px "+bg+", inset 0 0 0 3px "+border+", inset 0 0 0 5px "+surface;
  }
  if(tier===4)Object.assign(style,epicSurfaces(theme.id,tier));
  if(tier===5)Object.assign(style,legendarySurfaces(theme.id,tier));
  if(mythic&&Object.hasOwn(MYTHIC_LIVE,theme.id)){
    const [atmosphere,dx,dy,duration]=MYTHIC_LIVE[theme.id];
    const ornament=MYTHIC_ORNAMENTS[theme.id];
    const sigil=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100"><g fill="none" stroke="'+a+'" stroke-width="2.5" stroke-linejoin="round">'+ornament.sigil+'</g></svg>');
    Object.assign(style,{"--mythic-atmosphere":atmosphere,"--mythic-drift-x":dx,"--mythic-drift-y":dy,"--mythic-duration":duration,"--mythic-sigil":sigil,"--art-radius":ornament.radius,"--art-panel":ornament.panel});
  }
  if(tier===6)Object.assign(style,mythicSurfaces(theme.id,tier));
  Object.freeze(style);cache.set(key,style);return style;
}
