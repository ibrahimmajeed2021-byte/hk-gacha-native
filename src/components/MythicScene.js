import { memo, useId } from "react";
import { StyleSheet } from "react-native";
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from "react-native-svg";

const range=n=>Array.from({length:n},(_,i)=>i);
const ids=new Set(["eternal-hallownest","eternal-pharloom","eternal-kingdoms","eternal-prosperity","sovereign-of-fortune"]);

export default memo(function MythicScene({themeId,placement="preview"}){
  const lightId="ml"+useId().replace(/[^a-zA-Z0-9]/g,"");
  if(!ids.has(themeId))return null;
  return <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 800 500" preserveAspectRatio={placement==="equipped"?"xMidYMid slice":"xMidYMid meet"}>
    {themeId==="eternal-hallownest"&&<>
      <Defs><RadialGradient id={lightId}><Stop stopColor="#b9ddff" stopOpacity=".24"/><Stop offset="1" stopColor="#b9ddff" stopOpacity="0"/></RadialGradient></Defs>
      <G><Ellipse cx="390" cy="80" rx="320" ry="210" fill={`url(#${lightId})`}/></G>
      <G opacity=".75"><Ellipse cx="160" cy="265" rx="260" ry="86" fill={`url(#${lightId})`}/><Ellipse cx="650" cy="330" rx="280" ry="90" fill={`url(#${lightId})`}/></G>
      <G stroke="#c1e6ff" strokeWidth=".7" opacity=".52">{range(44).map(i=><Path key={i} d={`M${(i*97)%830} ${(i*67)%630-110}l-10 ${25+i%20}`}/>)}</G>
      <G fill="#e0eaff" opacity=".7">{range(15).map(i=><Circle key={i} cx={(i*83+70)%790} cy={70+(i*71)%350} r={i%3*.55+.7}/>)}</G>
    </>}
    {themeId==="eternal-pharloom"&&<>
      <Defs><RadialGradient id={lightId}><Stop stopColor="#ffe6ab" stopOpacity=".26"/><Stop offset="1" stopColor="#ffe6ab" stopOpacity="0"/></RadialGradient></Defs>
      <G opacity=".85"><Ellipse cx="580" cy="45" rx="250" ry="280" transform="rotate(-24 580 45)" fill={`url(#${lightId})`}/><Ellipse cx="180" cy="110" rx="115" ry="235" transform="rotate(-20 180 110)" fill={`url(#${lightId})`}/></G>
      <G fill="none" strokeLinecap="round">
        <Path d="M-140 68Q150 5 310 185T660 145T950 70" stroke="#ffe7b4" strokeWidth="1.2" opacity=".56"/>
        <Path d="M-140 82Q150 18 310 199T660 159T950 84" stroke="#ffd499" strokeWidth=".55" opacity=".42"/>
        <Path d="M-140 110Q130 40 350 232T950 120" stroke="#e5c7b7" strokeWidth=".8" opacity=".44"/>
        <Path d="M-100 165Q150 95 350 287T930 195" stroke="#fff0cf" strokeWidth=".65" opacity=".32"/>
      </G>
      <G fill="#ffe3a5" opacity=".8">{range(24).map(i=><Circle key={i} cx={(i*79+33)%800} cy={(i*49+17)%460} r={i%4*.5+.65}/>)}</G>
      <G fill="#fff1ca" opacity=".6">{range(9).map(i=><Path key={i} d={`M${(i*113+58)%800} ${(i*71+32)%420}l1.8 3.5 -1.8 3.5 -1.8 -3.5Z`}/>)}</G>
    </>}
    {themeId==="eternal-kingdoms"&&<>
      <Defs>
        <RadialGradient id={lightId+"-blue"}><Stop stopColor="#92ccff" stopOpacity=".34"/><Stop offset="1" stopColor="#92ccff" stopOpacity="0"/></RadialGradient>
        <RadialGradient id={lightId+"-gold"}><Stop stopColor="#ffd7a3" stopOpacity=".32"/><Stop offset="1" stopColor="#ffd7a3" stopOpacity="0"/></RadialGradient>
      </Defs>
      <G><Ellipse cx="150" cy="160" rx="250" ry="220" fill={`url(#${lightId}-blue)`}/><Ellipse cx="650" cy="100" rx="250" ry="210" fill={`url(#${lightId}-gold)`}/></G>
      <G stroke="#bce4ff" strokeWidth=".7" opacity=".45">{range(25).map(i=><Path key={i} d={`M${(i*79)%420} ${(i*71)%620-110}l-10 35`}/>)}</G>
      <G fill="none" strokeLinecap="round"><Path d="M-100 170Q155 30 400 175T900 145" stroke="#b9e3ff" strokeWidth="1.2" opacity=".65"/><Path d="M-100 182Q155 42 400 187T900 157" stroke="#b9e3ff" strokeWidth=".5" opacity=".4"/><Path d="M-100 240Q170 390 400 175T900 80" stroke="#ffe2b1" strokeWidth="1.2" opacity=".65"/><Path d="M-100 252Q170 402 400 187T900 92" stroke="#ffe2b1" strokeWidth=".5" opacity=".4"/></G>
      <G>{range(30).map(i=><Circle key={i} cx={(i*83+27)%800} cy={(i*61+23)%440} r={i%3*.55+.7} fill={i%2?"#bce7ff":"#ffe4ad"}/>)}</G>
    </>}
    {themeId==="eternal-prosperity"&&<>
      <Defs><RadialGradient id={lightId}><Stop stopColor="#b9eac6" stopOpacity=".28"/><Stop offset="1" stopColor="#b9eac6" stopOpacity="0"/></RadialGradient></Defs>
      <G><Ellipse cx="530" cy="155" rx="300" ry="220" fill={`url(#${lightId})`}/></G>
      {[{x:95,y:100,r:46},{x:706,y:155,r:60}].map(({x,y,r},i)=><G key={x} transform={`translate(${x} ${y})`}><G fill="none" stroke={i?"#f1cf95":"#bbe9cc"} opacity=".38" strokeWidth="1.2"><Circle r={r} strokeDasharray="7 4"/><Circle r={r-6}/><Circle r={r*.55}/>{range(8).map(j=><Path key={j} d={`M0 ${-r+7}V${-r*.55}`} transform={`rotate(${j*45})`}/>)}</G></G>)}
      <G fill="none" strokeWidth=".85" opacity=".48"><Path d="M-100 200Q130 60 350 190T900 120" stroke="#b6f1d4"/><Path d="M-100 212Q130 72 350 202T900 132" stroke="#f2d397"/></G>
      <G fill="#d9f6cf">{range(20).map(i=><Circle key={i} cx={(i*91+30)%800} cy={(i*57+30)%460} r={.8+i%3*.55}/>)}</G>
    </>}
    {themeId==="sovereign-of-fortune"&&<>
      <Defs><RadialGradient id={lightId}><Stop stopColor="#ffdf9d" stopOpacity=".35"/><Stop offset="1" stopColor="#ffdf9d" stopOpacity="0"/></RadialGradient></Defs>
      <G><Ellipse cx="400" cy="80" rx="340" ry="240" fill={`url(#${lightId})`}/></G>
      <G fill="none" stroke="#ffe1a0" strokeWidth="1.2" opacity=".55"><Path d="M58 91L71 100 84 91 80 112H62Z M716 91L729 100 742 91 738 112H720Z"/><Path d="M58 116H84M716 116H742"/></G>
      <G fill="#ffe0a6" opacity=".85">{range(26).map(i=><Path key={i} d={`M${(i*73+34)%800} ${(i*37+45)%440}l${1+i%3*.5} ${2+i%3} -${1+i%3*.5} ${2+i%3} -${1+i%3*.5} -${2+i%3}Z`}/>)}</G>
      <G fill="#fff4cb">{range(12).map(i=><Circle key={i} cx={(i*103+30)%800} cy={(i*67+20)%410} r="1.2"/>)}</G>
    </>}
  </Svg>;
});
