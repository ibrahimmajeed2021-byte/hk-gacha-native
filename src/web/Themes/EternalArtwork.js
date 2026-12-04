// Three bespoke original vector environments. No external images or scripts.
const svg=(w,h,defs,content)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'"><defs>'+defs+'</defs>'+content+'</svg>';
const range=n=>Array.from({length:n},(_,i)=>i);
const city=(x,y,scale=1)=>'<g transform="translate('+x+' '+y+') scale('+scale+')"><path d="M-86 0V-165L-55 -210 -30 -165V-240L0 -330 30 -240V-165L55 -210 86 -165V0Z" fill="#142941" stroke="#8faac3" stroke-width="2"/>'+[-55,0,55].map((v,i)=>'<path d="M'+(v-11)+' -48V-'+(i===1?204:123)+'Q'+v+' -'+(i===1?250:161)+' '+(v+11)+' -'+(i===1?204:123)+'V-48Z" fill="#d6eaff" opacity=".68"/>').join("")+'<path d="M-75 -22H75M-62 -16H62" stroke="#c9dceb"/></g>';
const bell=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 -100V-75M-13 -75Q-44 -70 -44 -23L-61 -4H61L44 -23Q44 -70 13 -75Z" fill="#a76d40" stroke="#ffe1a4" stroke-width="3"/><path d="M-61 -4H61M-48 -14H48" stroke="#ffe1a4" stroke-width="3"/><circle cy="9" r="8" fill="#ffe1a4"/></g>';
const crystal=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-45 0L-53 -92 -21 -133 -4 -84 20 -165 54 -107 38 0Z" fill="#673b89" stroke="#f2b9ff" stroke-width="2"/><path d="M-21 -133L-12 0M20 -165L17 0M54 -107L17 0" stroke="#f2b9ff" fill="none"/></g>';
const fern=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 0Q-36 -76 5 -151" stroke="#8cd6ba" stroke-width="5" fill="none"/>'+range(5).map(i=>'<path d="M0 -'+(25+i*23)+'Q-67 -'+(44+i*23)+' -51 -'+(60+i*23)+'Q-16 -'+(68+i*23)+' 0 -'+(25+i*23)+'M0 -'+(25+i*23)+'Q63 -'+(44+i*23)+' 49 -'+(60+i*23)+'Q16 -'+(68+i*23)+' 0 -'+(25+i*23)+'" fill="#347e63" stroke="#a2e1bd"/>').join("")+'</g>';
const tower=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-70 0V-195L-35 -240V-285L0 -330 35 -285V-240L70 -195V0Z" fill="#563128" stroke="#dfb978" stroke-width="3"/><path d="M-50 -25V-178Q0 -260 50 -178V-25Z" fill="#261c31" stroke="#f4d79b"/><path d="M-24 -45V-145Q0 -190 24 -145V-45Z" fill="#dc9f60" opacity=".68"/><path d="M-70 -50H70M-65 -190H65M-35 -240H35" stroke="#e8c48d" stroke-width="4"/></g>';
const coral=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')" fill="none" stroke="#db8e76" stroke-width="8" stroke-linecap="round"><path d="M0 0V-130M0 -30L-40 -65 -45 -115M0 -55L50 -95 53 -135M-40 -65L-75 -80M50 -95L85 -115M0 -95L-24 -142"/></g>';
const stars=(w,h,color,n)=>range(n).map(i=>'<circle cx="'+((i*173+43)%w)+'" cy="'+((i*97+19)%h)+'" r="'+(1+i%3)+'" fill="'+color+'" opacity="'+(.2+(i%4)*.14)+'"/>').join("");
function hallownest(card) {
  const defs='<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#071022"/><stop offset=".56" stop-color="#243d59"/><stop offset="1" stop-color="#0b1c26"/></linearGradient><radialGradient id="moon"><stop stop-color="#f3e9bf" stop-opacity=".8"/><stop offset="1" stop-color="#a3c4ed" stop-opacity="0"/></radialGradient>';
  let scene='<rect width="1200" height="720" fill="url(#sky)"/><circle cx="600" cy="205" r="220" fill="url(#moon)"/><circle cx="600" cy="205" r="94" fill="#e7e4ce" opacity=".24"/>'+stars(1200,460,"#dceaff",64);
  scene+='<path d="M0 500L155 180 330 435 460 245 600 470 740 245 870 435 1045 180 1200 500V720H0Z" fill="#101c32" opacity=".7"/>';
  scene+=city(190,645,1.1)+city(425,600,.8)+city(600,620,1.32)+city(775,600,.8)+city(1010,645,1.1);
  scene+=crystal(105,670,1.2)+crystal(1090,675,1.3)+fern(310,700,1.4)+fern(890,700,1.4);
  scene+='<path d="M0 650Q300 570 600 657T1200 650V720H0Z" fill="#08141e"/><path d="M0 680Q300 600 600 687T1200 680" fill="none" stroke="#52826f" stroke-width="3"/>';
  scene+=range(60).map(i=>'<path d="M'+(i*23%1200)+' '+(i*43%510)+'l-12 45" stroke="#a7d6fa" opacity=".2"/>').join("");
  scene+='<g transform="translate(600 160)" stroke="#f4e3a5" fill="#22344e" stroke-width="3"><path d="M-58 0L-38 -40 -15 -8 0 -55 15 -8 38 -40 58 0 38 28H-38Z"/><circle cy="7" r="8" fill="#f4e3a5"/></g>';
  return svg(card?400:1200,card?600:720,defs,card?'<rect width="400" height="600" fill="#081426"/><g transform="translate(-300 0) scale(.84)">'+scene+'</g><path d="M15 100V15H100M300 15H385V100M15 500V585H100M300 585H385V500" stroke="#e7cd87" stroke-width="4" fill="none"/>':scene);
}
function pharloom(card) {
  const defs='<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#421b2e"/><stop offset=".56" stop-color="#a4654a"/><stop offset="1" stop-color="#352036"/></linearGradient><radialGradient id="sun"><stop stop-color="#ffefc2" stop-opacity=".8"/><stop offset="1" stop-color="#e9a36d" stop-opacity="0"/></radialGradient>';
  let scene='<rect width="1200" height="720" fill="url(#sky)"/><circle cx="600" cy="260" r="310" fill="url(#sun)"/><path d="M0 0Q250 140 510 0M690 0Q950 140 1200 0" fill="none" stroke="#ffe6b8" stroke-width="5" opacity=".65"/>';
  scene+=tower(120,650,1.12)+tower(330,630,.9)+tower(600,620,1.5)+tower(870,630,.9)+tower(1080,650,1.12);
  scene+=bell(270,235,1.15)+bell(930,235,1.15)+bell(600,210,.8);
  scene+=coral(80,710,1.6)+coral(1120,710,1.6)+fern(430,720,.95)+fern(770,720,.95);
  scene+='<path d="M0 0Q210 180 100 720H0ZM1200 0Q990 180 1100 720H1200Z" fill="#571c39" stroke="#ddad9b" stroke-width="4"/>';
  scene+='<g stroke="#ffe1bd" fill="none" opacity=".57">'+range(7).map(i=>'<path d="M'+(80+i*45)+' 0Q'+(1000-i*65)+' 300 '+(130+i*50)+' 720"/>').join("")+'</g>'+stars(1200,720,"#ffdfab",49);
  return svg(card?400:1200,card?600:720,defs,card?'<rect width="400" height="600" fill="#301b29"/><g transform="translate(-300 0) scale(.84)">'+scene+'</g><path d="M20 30Q200 120 380 30V570Q200 480 20 570Z" stroke="#ffe1a4" stroke-width="4" fill="none"/>':scene);
}
function kingdoms(card) {
  const defs='<linearGradient id="sky"><stop stop-color="#112f4a"/><stop offset=".5" stop-color="#120d24"/><stop offset="1" stop-color="#52233b"/></linearGradient><radialGradient id="portal"><stop stop-color="#fff4c7" stop-opacity=".74"/><stop offset=".35" stop-color="#ba9cde" stop-opacity=".32"/><stop offset="1" stop-color="#120d24" stop-opacity="0"/></radialGradient>';
  let scene='<rect width="1200" height="720" fill="url(#sky)"/><circle cx="600" cy="260" r="320" fill="url(#portal)"/>'+stars(1200,720,"#e4d3fa",80);
  scene+=city(115,625,1.1)+city(345,660,.95)+crystal(75,700,1.2)+fern(450,700,1.2)+tower(1080,625,1.1)+tower(855,660,.95)+coral(1120,700,1.3)+bell(970,245,1.2);
  scene+='<g transform="translate(600 300)" fill="none"><ellipse rx="196" ry="250" stroke="#f4d79a" stroke-width="5"/><ellipse rx="180" ry="234" stroke="#b6a1e5" stroke-width="2"/><ellipse rx="160" ry="214" stroke="#e5d7ff" stroke-width="2" stroke-dasharray="5 15"/>'+range(12).map(i=>'<path d="M0 -244L7 -230 0 -216 -7 -230Z" fill="#f8e1a0" transform="rotate('+i*30+')"/>').join("")+'<path d="M-102 0C-102 -100 102 -100 102 0S-102 100 -102 0Z" stroke="#f7d59e" stroke-width="5"/><path d="M0 -125L59 0 0 125 -59 0Z" stroke="#c9b4ff" stroke-width="4"/><circle r="32" fill="#fff0b4" fill-opacity=".28" stroke="#fff0b4" stroke-width="3"/></g>';
  scene+='<path d="M0 80C450 0 180 650 600 380S1000 80 1200 180M1200 80C750 0 1020 650 600 380S200 80 0 180" fill="none" stroke="#efc2e4" stroke-width="4" opacity=".6"/><path d="M0 680Q300 590 600 690T1200 680V720H0Z" fill="#080d1d"/>';
  return svg(card?400:1200,card?600:720,defs,card?'<rect width="400" height="600" fill="#181126"/><g transform="translate(-300 0) scale(.84)">'+scene+'</g><rect x="10" y="10" width="380" height="580" rx="25" stroke="#f9df9b" stroke-width="5" fill="none"/><rect x="20" y="20" width="360" height="560" rx="20" stroke="#d6b9ef" stroke-width="2" fill="none"/>':scene);
}
export function eternalArtwork(id,card=false) {
  if(id==="eternal-hallownest")return hallownest(card);
  if(id==="eternal-pharloom")return pharloom(card);
  if(id==="eternal-kingdoms")return kingdoms(card);
  throw new Error("Unknown Eternal theme");
}
