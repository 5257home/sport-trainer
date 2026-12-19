/* 運動訓練中心：共用練習程式（上半：工具與圖形引擎）。改這裡會套用到所有練習頁。 */

/* ===================== 共用：工具與圖形引擎 ===================== */
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const H=(x,y)=>[[0,x,y]];
const DEFS=`<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#ffd166"/></marker><pattern id="st" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="8" fill="#151515"/><rect x="4" width="4" height="8" fill="#eee"/></pattern></defs>`;
function pos(p,t){
  if(t<=p[0][0])return [p[0][1],p[0][2]];
  for(let i=1;i<p.length;i++){ if(t<=p[i][0]){const a=p[i-1],b=p[i],f=(t-a[0])/((b[0]-a[0])||1);return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]} }
  const l=p[p.length-1];return [l[1],l[2]];
}
const txt=(x,y,s,sz=11,c="#fff")=>`<text x="${x}" y="${y}" font-size="${sz}" fill="${c}" text-anchor="middle" font-weight="700" paint-order="stroke" stroke="#14110f" stroke-width="3">${s}</text>`;
function star(x,y,r){let d="";for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;d+=(i?"L":"M")+(x+rr*Math.cos(a)).toFixed(1)+","+(y+rr*Math.sin(a)).toFixed(1)}return `<path d="${d}Z" fill="#ffd166" stroke="#14110f"/>`}

/* 場景：SPORT.bg[名稱] = {vb, svg, pr(球員半徑), br(球半徑), ball(球顏色)}；SPORT.overlays 為可開關的標示 */
function drawScene(c,t){
  const B=SPORT.bg[c.bg]; let s=DEFS+B.svg;
  Object.entries(SPORT.overlays||{}).forEach(([k,v])=>{if(c[k])s+=v});
  (c.m||[]).forEach(m=>{
    if(t<m.t||(m.te!=null&&t>m.te))return;
    if(m.k==="foot") s+=`<ellipse cx="${m.x}" cy="${m.y}" rx="7" ry="4" fill="rgba(255,255,255,.18)" stroke="#fff" stroke-width="1.4"/>`+txt(m.x,m.y-8,m.s,10,"#ffd166");
    else if(m.k==="star") s+=star(m.x,m.y,m.r||10);
    else if(m.k==="txt") s+=txt(m.x,m.y,m.s,m.sz||11,m.c||"#fff");
    else if(m.k==="arrow") s+=`<line x1="${m.x}" y1="${m.y}" x2="${m.x2}" y2="${m.y2}" stroke="${m.c||"#ffd166"}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#ah)"/>`;
    else if(m.k==="line") s+=`<line x1="${m.x}" y1="${m.y}" x2="${m.x2}" y2="${m.y2}" stroke="${m.c||"#ffd166"}" stroke-width="${m.w||2}" ${m.dash?'stroke-dasharray="5 4"':""}/>`;
    else if(m.k==="num") s+=`<circle cx="${m.x}" cy="${m.y}" r="9" fill="#ffd166"/><text x="${m.x}" y="${m.y+4}" font-size="11" text-anchor="middle" font-weight="900" fill="#1a0f06">${m.s}</text>`;
    else if(m.k==="raw") s+=m.s;
  });
  (c.e||[]).forEach(e=>{
    if(e.vis&&(t<e.vis[0]||t>e.vis[1]))return;
    const [x,y]=pos(e.p,t);
    if(e.air!=null&&t>=e.air&&(e.airEnd==null||t<=e.airEnd)) s+=`<circle cx="${x}" cy="${y}" r="${(B.pr||9)+5}" fill="none" stroke="#fff" stroke-dasharray="3 3"/>`+txt(x,y-(B.pr||9)-9,"騰空",9);
    if(e.k==="ball") s+=`<circle cx="${x}" cy="${y}" r="${e.r||B.br||5}" fill="${B.ball||"#e0782a"}" stroke="#3a1a05" stroke-width="1.5"/>`;
    else{
      const col=e.c||(e.k==="A"?"#f07c2a":e.k==="R"?"#ffd166":"#3b82f6"), r=e.r||(e.k==="hand"?8:(B.pr||9));
      s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="#14110f" stroke-width="1.5"/><text x="${x}" y="${y+r*.37}" font-size="${r*.95}" font-weight="700" text-anchor="middle" fill="${e.k==="R"?"#1a0f06":"#fff"}">${e.lab||""}</text>`;
    }
  });
  if(c.tm&&t>=c.tm.t0){
    const v=(Math.min(t,c.tm.t1)-c.tm.t0).toFixed(1), lim=c.tm.lim||3;
    s+=`<rect x="${c.tm.x-66}" y="${c.tm.y-15}" width="132" height="22" rx="6" fill="#0b0b0b" stroke="#444"/>`+txt(c.tm.x,c.tm.y+1,`${c.tm.lab}：${v} 秒`,11,+v>=lim?"#ff6b6b":"#ffd166");
  }
  if(c.sc){
    let k=c.sc.k[0];for(const kk of c.sc.k)if(t>=kk[0])k=kk;
    const v=k[2]?Math.max(0,k[1]-(t-k[0])):k[1];
    s+=`<rect x="${c.sc.x}" y="${c.sc.y}" width="58" height="30" rx="5" fill="#0b0b0b" stroke="#444"/><text x="${c.sc.x+29}" y="${c.sc.y+23}" font-size="20" font-family="Oswald" font-weight="700" fill="#ff3b30" text-anchor="middle">${v<5?v.toFixed(1):Math.ceil(v)}</text><text x="${c.sc.x+29}" y="${c.sc.y+42}" font-size="8.5" fill="#a99d90" text-anchor="middle">${c.sc.lab||"計時器"}</text>`;
  }
  return s;
}
const sceneSVG=(c,t=99)=>`<svg viewBox="${SPORT.bg[c.bg].vb}" xmlns="http://www.w3.org/2000/svg">${drawScene(c,t)}</svg>`;

/* 特寫圖用 */
function shoe(x1,x2,yc,dash){return `<rect x="${x1}" y="${yc-14}" width="${x2-x1}" height="28" rx="14" fill="${dash?"none":"#3a332d"}" stroke="#fff" stroke-width="2" ${dash?'stroke-dasharray="5 4"':""}/>`}
const floorBg=(c="#c98a4b",o=.35)=>`<rect width="400" height="200" fill="#1a1613"/><rect x="6" y="6" width="388" height="188" rx="8" fill="${c}" opacity="${o}"/>`;

/* ===================== 裁判人形（手指逐一繪製） ===================== */
const SKIN="#e6b48a", SKD="#c98f63", OUT="#6e4329";
const deg=a=>a*Math.PI/180;
function finger(x,y,len,a,w=4.6){
  const ex=x+Math.sin(deg(a))*len, ey=y-Math.cos(deg(a))*len;
  const nx=x+Math.sin(deg(a))*(len-2.2), ny=y-Math.cos(deg(a))*(len-2.2);
  return `<line x1="${x}" y1="${y}" x2="${ex.toFixed(2)}" y2="${ey.toFixed(2)}" stroke="${OUT}" stroke-width="${w+1.3}" stroke-linecap="round"/>`+
         `<line x1="${x}" y1="${y}" x2="${ex.toFixed(2)}" y2="${ey.toFixed(2)}" stroke="${SKIN}" stroke-width="${w}" stroke-linecap="round"/>`+
         `<ellipse cx="${nx.toFixed(2)}" cy="${ny.toFixed(2)}" rx="1.3" ry="1.7" transform="rotate(${a} ${nx.toFixed(2)} ${ny.toFixed(2)})" fill="#f3d2b5" opacity=".9"/>`;
}
/* 手：腕在原點、手指朝 -y；拇指在 +x 側。pose：open flat fist thumb point n2 n3 n4 n5 card:#色 */
function handLocal(pose){
  const FX=[6.6,2.2,-2.2,-6.6], FL=[15,16.5,15,12], FA=[5,1,-2,-6];
  const palm=`<path d="M-7,0 L-9,-17 Q-9.5,-21 -6,-21 L6,-21 Q9.5,-21 9,-17 L7.5,0 Z" fill="${SKIN}" stroke="${OUT}" stroke-width="1.1"/>`+
             `<path d="M-4,-6 Q0,-3 5,-8" stroke="${SKD}" stroke-width=".9" fill="none"/>`;
  const thumbOut=finger(7.5,-6,13,52,5.2), thumbFlat=finger(8,-5,13,20,5.2), thumbUp=finger(7,-15,14,4,5.4);
  const thumbFold=`<line x1="8" y1="-5" x2="-3" y2="-12" stroke="${OUT}" stroke-width="6.4" stroke-linecap="round"/><line x1="8" y1="-5" x2="-3" y2="-12" stroke="${SKIN}" stroke-width="5" stroke-linecap="round"/>`;
  const curl=i=>`<rect x="${FX[i]-2.4}" y="-25" width="4.8" height="9" rx="2.4" fill="${SKIN}" stroke="${OUT}" stroke-width="1"/>`;
  const fistFront=`<path d="M-9,-13 L9,-13 M-9,-8 L8,-8" stroke="${SKD}" stroke-width="1"/>`+FX.map(x=>`<line x1="${x+2.2}" y1="-24" x2="${x+2.2}" y2="-14" stroke="${OUT}" stroke-width=".7"/>`).join("");
  const ext=n=>[0,1,2,3].map(i=>i<n?finger(FX[i],-19,FL[i],FA[i]):curl(i)).join("");
  if(pose.startsWith("card")){const col=pose.split(":")[1]||"#ffd400";
    return `<rect x="-11" y="-52" width="22" height="30" rx="2" fill="${col}" stroke="#333"/>`+palm+[0,1,2,3].map(curl).join("")+fistFront+thumbFold;}
  switch(pose){
    case "open": return [0,1,2,3].map(i=>finger(FX[i],-19,FL[i],FA[i]*1.6)).join("")+palm+thumbOut;
    case "flat": return [0,1,2,3].map(i=>finger(FX[i],-19,FL[i],0)).join("")+palm+thumbFlat;
    case "fist": return palm+[0,1,2,3].map(curl).join("")+fistFront+thumbFold;
    case "thumb": return palm+[0,1,2,3].map(curl).join("")+fistFront+thumbUp;
    case "point": return ext(1)+palm+thumbFold;
    case "n2": return (typeof HAND_N2_ALT!=="undefined"&&HAND_N2_ALT?[finger(FX[0],-19,FL[0],14),finger(FX[1],-19,FL[1],-8),curl(2),curl(3)].join(""):ext(2))+palm+thumbFold;
    case "n3": return ext(3)+palm+thumbFold;
    case "n4": return ext(4)+palm+thumbFold;
    case "n5": return [0,1,2,3].map(i=>finger(FX[i],-19,FL[i],FA[i]*1.6)).join("")+palm+thumbOut;
  }
}
function hand(w,ang,pose,k=1.18){
  const m=w[0]>120?-1:1;
  return `<g transform="translate(${w[0]} ${w[1]}) rotate(${ang}) scale(${m*k} ${k})">${handLocal(pose)}</g>`;
}
function seg(a,b,c,w){return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${OUT}" stroke-width="${w+2}" stroke-linecap="round"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`}
function armDraw(a){
  const U=SPORT.uniform, s=a.s,e=a.e,w=a.w;
  const ang=a.ang!=null?a.ang:Math.atan2(w[0]-e[0],-(w[1]-e[1]))*180/Math.PI;
  const mid=[s[0]+(e[0]-s[0])*(U.sleeve||.5),s[1]+(e[1]-s[1])*(U.sleeve||.5)];
  const extra=a.flag?`<line x1="${w[0]}" y1="${w[1]}" x2="${a.flag[0]}" y2="${a.flag[1]}" stroke="#555" stroke-width="3"/><path d="M${a.flag[0]},${a.flag[1]} l${a.flag[2]||26},4 l-4,16 l-${(a.flag[2]||26)-4},-4 Z" fill="#ffd400" stroke="#b30000" stroke-width="2"/>`:"";
  return seg(s,e,SKIN,13)+seg(e,w,SKIN,11)+seg(s,mid,U.shirt,19)+extra+hand(w,ang,a.p);
}
const L0=[95,94], R0=[145,94];
const LD={s:L0,e:[89,140],w:[88,182],p:"flat",ang:178}, RD={s:R0,e:[151,140],w:[152,182],p:"flat",ang:182};
function ref(arms,extra="",vb="0 -44 240 342"){
  const U=SPORT.uniform;
  const legs=U.shorts
   ?`<path d="M96,168 L119,168 L118,206 L100,206 Z" fill="${U.pants}" stroke="#000"/><path d="M121,168 L144,168 L140,206 L122,206 Z" fill="${U.pants}" stroke="#000"/>
     <rect x="102" y="206" width="14" height="38" fill="${SKIN}" stroke="${OUT}" stroke-width=".8"/><rect x="124" y="206" width="14" height="38" fill="${SKIN}" stroke="${OUT}" stroke-width=".8"/>
     <rect x="101" y="238" width="16" height="48" rx="3" fill="${U.socks||"#111"}"/><rect x="123" y="238" width="16" height="48" rx="3" fill="${U.socks||"#111"}"/>`
   :`<path d="M96,168 L119,168 L117,284 L102,284 Z" fill="${U.pants}" stroke="#000"/><path d="M121,168 L144,168 L138,284 L123,284 Z" fill="${U.pants}" stroke="#000"/>`;
  return `<svg class="fig" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${DEFS}
  <defs><linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="${U.shirtD}"/><stop offset=".25" stop-color="${U.shirt}"/><stop offset=".75" stop-color="${U.shirt}"/><stop offset="1" stop-color="${U.shirtD}"/></linearGradient>
  <radialGradient id="fc" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#f0c39b"/><stop offset="1" stop-color="${SKD}"/></radialGradient>
  <linearGradient id="bgf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a433c"/><stop offset=".82" stop-color="#3a342e"/><stop offset=".82" stop-color="${U.floor||"#6b4a2c"}"/><stop offset="1" stop-color="${U.floor2||"#5a3d24"}"/></linearGradient></defs>
  <rect x="-60" y="-44" width="360" height="342" fill="url(#bgf)"/>
  <ellipse cx="120" cy="292" rx="44" ry="5" fill="#000" opacity=".35"/>
  ${legs}
  <ellipse cx="106" cy="288" rx="13" ry="5.5" fill="${U.shoes||"#0c0c0c"}"/><ellipse cx="134" cy="288" rx="13" ry="5.5" fill="${U.shoes||"#0c0c0c"}"/>
  <rect x="112" y="58" width="16" height="26" rx="5" fill="${SKD}"/>
  <path d="M94,88 Q120,80 146,88 L151,100 L146,172 L94,172 L89,100 Z" fill="url(#sh)" stroke="#3d4247"/>
  <path d="M110,84 L120,98 L130,84" fill="none" stroke="${U.collar||"#222"}" stroke-width="4" stroke-linejoin="round"/>
  <rect x="93" y="164" width="54" height="8" fill="#111"/><rect x="117" y="164" width="7" height="8" fill="#888"/>
  <rect x="99" y="106" width="13" height="9" rx="2" fill="${U.badge||"#2b2f33"}"/><text x="105.5" y="113" font-size="5.5" fill="#ddd" text-anchor="middle" font-family="Oswald">REF</text>
  <ellipse cx="102" cy="48" rx="3.5" ry="6" fill="${SKD}"/><ellipse cx="138" cy="48" rx="3.5" ry="6" fill="${SKD}"/>
  <ellipse cx="120" cy="46" rx="17" ry="20.5" fill="url(#fc)" stroke="${OUT}" stroke-width=".8"/>
  ${U.cap?`<path d="M102,34 Q102,17 120,17 Q138,17 138,34 Z" fill="${U.cap}" stroke="#000"/><path d="M101,34 Q120,37 150,31 L149,35 Q120,41 101,38 Z" fill="${U.cap}" stroke="#000"/>`
         :`<path d="M102,46 Q99,22 120,21 Q141,22 138,46 Q137,33 128,31 Q121,35 110,32 Q104,35 102,46 Z" fill="#2a1c12" stroke="#120b06" stroke-width=".8"/><path d="M110,25 Q120,22 130,26" stroke="#5a3b24" stroke-width="1.2" fill="none"/>`}
  <path d="M109,40 Q112,38 115,40 M125,40 Q128,38 131,40" stroke="#2a1d14" stroke-width="1.4" fill="none"/>
  <ellipse cx="112.5" cy="45" rx="1.6" ry="1.9" fill="#1a1a1a"/><ellipse cx="127.5" cy="45" rx="1.6" ry="1.9" fill="#1a1a1a"/>
  <path d="M120,46 L118,54 L121,55" stroke="${OUT}" stroke-width="1" fill="none"/>
  <path d="M114,59 Q120,62 126,59" stroke="#8a3f2c" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  ${arms.map(armDraw).join("")}${extra}</svg>`;
}

