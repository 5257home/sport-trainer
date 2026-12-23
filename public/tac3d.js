/* 3D 戰術觀看：把戰術動畫資料（c = {bg, dur, e, m, caps}）用立體球場播放。
   使用方式：Tac3D.open(c, {title, desc, steps, cfg})
   cfg（各頁 SPORT.three）：{m: 每公尺幾個座標單位, tex: 球場底圖 SVG 字串, vb: 底圖範圍 "x y w h", goals: [[籃框x, 籃框y, 籃板x], ...]}
   three.js 放在 vendor/three，按下 3D 按鈕才載入。 */
(()=>{
const THREE_URL=new URL("vendor/three/three.module.min.js",document.currentScript?document.currentScript.src:location.href).href;
let T=null;
const load=()=>T?Promise.resolve(T):import(THREE_URL).then(m=>T=m);
const COL={A:"#f07c2a",B:"#3b82f6",R:"#ffd166"};
const VIEWS=[["free","🖐 自由"],["side","📺 邊線"],["top","⬇️ 俯視"],["end","🏀 底線"],["hold","👀 持球者"]];

function pos(p,t){
  if(t<=p[0][0])return [p[0][1],p[0][2]];
  for(let i=1;i<p.length;i++){if(t<=p[i][0]){const a=p[i-1],b=p[i],f=(t-a[0])/((b[0]-a[0])||1);return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}}
  const l=p[p.length-1];return [l[1],l[2]];
}
function css(){if(document.getElementById("t3dCss"))return;const s=document.createElement("style");s.id="t3dCss";s.textContent=`
#t3d{position:fixed;inset:0;z-index:120;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:10px}
#t3d .w{background:var(--panel,#fff);color:var(--ink,#222);border-radius:16px;width:min(1000px,100%);max-height:100%;overflow:auto;padding:12px 14px;box-shadow:0 10px 40px rgba(0,0,0,.45)}
#t3d .h{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
#t3d .h h3{margin:0;font-size:1.05rem}
#t3d .x{all:unset;cursor:pointer;font-size:1.3rem;padding:2px 10px;border-radius:8px}
#t3d .cv{position:relative;width:100%;height:min(62vh,62vw);min-height:240px;border-radius:12px;overflow:hidden;background:#20262f;touch-action:none;cursor:grab}
#t3d .cv canvas{display:block;width:100%;height:100%}
#t3d .cv .ld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700}
#t3d .cv .t3h{position:absolute;left:10px;bottom:8px;color:#fff;font-size:.75rem;opacity:.75;pointer-events:none;text-shadow:0 1px 2px #000}
@media (max-width:640px){#t3d{padding:0}#t3d .w{border-radius:0;height:100%;padding:10px}#t3d .cv{height:52vh}}
#t3d .cap{min-height:1.5em;margin:8px 2px 4px;font-weight:700}
#t3d .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}
#t3d .row input[type=range]{flex:1;min-width:140px}
#t3d .lb{font-size:.85rem;opacity:.75;margin-right:2px}
#t3d ol{margin:8px 0 0;padding-left:1.4em;font-size:.92rem}
#t3d ol li.on{font-weight:700;color:var(--orange,#1e4fa3)}
#t3d .d{font-size:.88rem;opacity:.8;margin:6px 0 0}`;document.head.appendChild(s)}

/* 球場底圖 SVG → 貼圖 */
function svgTex(cfg){return new Promise(res=>{
  const [x,y,w,h]=cfg.vb.split(/\s+/).map(Number),W=2048,H=Math.round(W*h/w);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${cfg.vb}">${cfg.tex}</svg>`;
  const img=new Image();img.onload=()=>{const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.drawImage(img,0,0,W,H);g.globalCompositeOperation="screen";g.fillStyle="#6a4a2c";g.fillRect(0,0,W,H);res(c)};
  img.onerror=()=>res(null);img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
})}
function labelTex(txt,col){
  const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");
  g.beginPath();g.arc(64,64,58,0,Math.PI*2);g.fillStyle=col;g.fill();g.lineWidth=8;g.strokeStyle="#14110f";g.stroke();
  g.fillStyle=col===COL.R?"#1a0f06":"#fff";g.font="900 "+(txt.length>2?44:60)+"px 'Noto Sans TC',system-ui,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(txt,64,68);
  return c;
}

async function open(c,o){
  o=o||{};const cfg=o.cfg;if(!c||!cfg)return;
  css();const old=document.getElementById("t3d");if(old&&old.__close)old.__close();
  const box=document.createElement("div");box.id="t3d";
  box.innerHTML=`<div class="w" role="dialog" aria-modal="true"><div class="h"><h3></h3><button class="x" aria-label="關閉">✕</button></div>
  <div class="cv"><div class="ld">⏳ 載入 3D 球場…</div><div class="t3h">拖曳旋轉視角　滾輪或兩指縮放</div></div>
  <div class="cap"></div>
  <div class="row"><button class="btn sm" data-a="pp">▶ 播放</button><button class="btn sm ghost" data-a="pv">⏮ 上一步</button><button class="btn sm ghost" data-a="nx">下一步 ⏭</button><input type="range" data-a="sc" min="0" max="${c.dur}" step="0.01" value="0"><span class="kbd" data-a="tl"></span></div>
  <div class="row"><span class="lb">視角</span>${VIEWS.map(([k,n])=>`<button class="chip" data-v="${k}">${n}</button>`).join("")}</div>
  <div class="row" data-pov-row><span class="lb">球員視角</span></div>
  <div class="row"><span class="lb">速度</span>${[1,0.75,0.5,0.25].map(s=>`<button class="chip" data-s="${s}">${s===1?"正常":s+"×"}</button>`).join("")}<span class="lb" style="margin-left:10px">顯示</span><button class="chip on" data-t="path">跑位路線</button><button class="chip on" data-t="mark">箭頭與掩護</button></div>
  <ol></ol><p class="d"></p></div>`;
  box.querySelector("h3").textContent="🧊 3D｜"+(o.title||"戰術");
  box.querySelector(".d").textContent=o.desc||"";
  const capsList=(c.caps||[]).filter(k=>k[2]);
  box.querySelector("ol").innerHTML=capsList.map(k=>`<li>${String(k[2]).replace(/[<>&]/g,"")}</li>`).join("");
  document.body.appendChild(box);
  const $=s=>box.querySelector(s);
  let alive=true,raf=0,ro=null;
  const close=()=>{alive=false;cancelAnimationFrame(raf);if(ro)ro.disconnect();document.removeEventListener("keydown",onKey);if(R.r){R.r.dispose();R.r.forceContextLoss&&R.r.forceContextLoss()}box.remove()};
  const onKey=e=>{if(e.key==="Escape")close();else if(e.key===" "){e.preventDefault();toggle()}};
  box.__close=close;$(".x").onclick=close;box.onclick=e=>{if(e.target===box)close()};document.addEventListener("keydown",onKey);
  const R={};
  let THREE;try{THREE=await load()}catch(e){$(".ld").textContent="無法載入 3D（瀏覽器可能不支援 WebGL）";return}
  if(!alive)return;

  /* ---------- 座標 ---------- */
  const M=cfg.m||18.6, [vx,vy,vw,vh]=cfg.vb.split(/\s+/).map(Number);
  const bvb=(o.vb||cfg.vb).split(/\s+/).map(Number);          /* 目前畫面（半場／全場） */
  const CX=bvb[0]+bvb[2]/2, CZ=bvb[1]+bvb[3]/2, SPAN=Math.max(bvb[2],bvb[3]);
  const goals=cfg.goals||[];
  const near=(x,y,d)=>goals.find(g=>Math.hypot(g[0]-x,g[1]-y)<d);
  const rimH=(cfg.rim||3.05)*M;

  /* ---------- 場景 ---------- */
  const cv=$(".cv");
  let r;try{r=new THREE.WebGLRenderer({antialias:true});}catch(e){$(".ld").textContent="這台裝置不支援 3D 顯示（WebGL）";return}
  R.r=r;r.setPixelRatio(Math.min(2,devicePixelRatio||1));cv.prepend(r.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color("#20262f");scene.fog=new THREE.Fog("#20262f",SPAN*2.2,SPAN*5);
  const cam=new THREE.PerspectiveCamera(45,1,1,SPAN*20);
  scene.add(new THREE.HemisphereLight("#ffffff","#445",1.6));
  const sun=new THREE.DirectionalLight("#ffffff",1.6);sun.position.set(CX-200,600,CZ+300);scene.add(sun);
  /* 地板 */
  const big=new THREE.Mesh(new THREE.PlaneGeometry(vw*3,vh*4),new THREE.MeshLambertMaterial({color:"#3a3027"}));big.rotation.x=-Math.PI/2;big.position.set(vx+vw/2,-0.5,vy+vh/2);scene.add(big);
  const texC=await svgTex(cfg);if(!alive)return;
  const fm=new THREE.MeshLambertMaterial({color:"#c98a4b"});
  if(texC){const tx=new THREE.CanvasTexture(texC);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=r.capabilities.getMaxAnisotropy();fm.map=tx;fm.color.set("#ffffff")}
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(vw,vh),fm);floor.rotation.x=-Math.PI/2;floor.position.set(vx+vw/2,0,vy+vh/2);scene.add(floor);
  /* 籃框 */
  goals.forEach(([gx,gz,bx])=>{
    const dir=Math.sign(bx-gx)||1, g=new THREE.Group();
    const white=new THREE.MeshLambertMaterial({color:"#f4f4f4",transparent:true,opacity:.85}),org=new THREE.MeshLambertMaterial({color:"#f07c2a"}),gray=new THREE.MeshLambertMaterial({color:"#555c66"});
    const board=new THREE.Mesh(new THREE.BoxGeometry(0.05*M,1.05*M,1.8*M),white);board.position.set(bx,(2.9+0.525)*M,gz);g.add(board);
    const sq=new THREE.Mesh(new THREE.BoxGeometry(0.06*M,0.45*M,0.59*M),new THREE.MeshBasicMaterial({color:"#c8202f",wireframe:true}));sq.position.set(bx-dir*0.01*M,(2.9+0.15+0.225)*M,gz);g.add(sq);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(0.225*M,0.02*M,8,32),org);rim.rotation.x=Math.PI/2;rim.position.set(gx,rimH,gz);g.add(rim);
    const arm=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(bx-gx),0.04*M,0.06*M),org);arm.position.set((bx+gx)/2+dir*0.0,rimH,gz);g.add(arm);
    const net=new THREE.Mesh(new THREE.CylinderGeometry(0.225*M,0.14*M,0.42*M,16,1,true),new THREE.MeshBasicMaterial({color:"#ffffff",wireframe:true,transparent:true,opacity:.7}));net.position.set(gx,rimH-0.21*M,gz);g.add(net);
    const px=bx+dir*1.4*M;
    const pole=new THREE.Mesh(new THREE.BoxGeometry(0.25*M,3.4*M,0.25*M),gray);pole.position.set(px,1.7*M,gz);g.add(pole);
    const top=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(px-bx),0.15*M,0.15*M),gray);top.position.set((px+bx)/2,3.3*M,gz);g.add(top);
    const base=new THREE.Mesh(new THREE.BoxGeometry(1.2*M,0.9*M,1.2*M),new THREE.MeshLambertMaterial({color:"#1e4fa3"}));base.position.set(px+dir*0.5*M,0.45*M,gz);g.add(base);
    scene.add(g);
  });

  /* ---------- 球員與球 ---------- */
  const ents=(c.e||[]).filter(e=>e.p&&e.p.length);
  const people=ents.filter(e=>e.k==="A"||e.k==="B"||e.k==="R"), ballE=ents.find(e=>e.k==="ball");
  const shadowM=new THREE.MeshBasicMaterial({color:"#000",transparent:true,opacity:.28,depthWrite:false});
  const shadowG=new THREE.CircleGeometry(0.42*M,20);
  const P=people.map(e=>{
    const col=e.c||COL[e.k]||"#888", mat=new THREE.MeshLambertMaterial({color:col}),skin=new THREE.MeshLambertMaterial({color:"#c99a74"}),dark=new THREE.MeshLambertMaterial({color:"#222831"});
    const g=new THREE.Group();
    const torso=new THREE.Mesh(new THREE.CylinderGeometry(0.21*M,0.17*M,0.62*M,14),mat);torso.position.y=1.22*M;g.add(torso);
    const shorts=new THREE.Mesh(new THREE.CylinderGeometry(0.18*M,0.19*M,0.22*M,14),mat);shorts.position.y=0.86*M;g.add(shorts);
    const head=new THREE.Mesh(new THREE.SphereGeometry(0.12*M,16,12),skin);head.position.y=1.68*M;g.add(head);
    const legs=[-1,1].map(s=>{const pv=new THREE.Group();pv.position.set(0,0.82*M,s*0.09*M);const l=new THREE.Mesh(new THREE.CylinderGeometry(0.065*M,0.055*M,0.8*M,8),skin);l.position.y=-0.4*M;pv.add(l);const sh=new THREE.Mesh(new THREE.BoxGeometry(0.26*M,0.08*M,0.11*M),dark);sh.position.set(0.05*M,-0.8*M,0);pv.add(sh);g.add(pv);return pv});
    const arms=[-1,1].map(s=>{const pv=new THREE.Group();pv.position.set(0,1.48*M,s*0.25*M);const a=new THREE.Mesh(new THREE.CylinderGeometry(0.05*M,0.045*M,0.62*M,8),skin);a.position.y=-0.31*M;pv.add(a);g.add(pv);return pv});
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(labelTex(e.lab||"",col)),depthTest:false}));sp.scale.set(0.5*M,0.5*M,1);sp.position.y=2.15*M;sp.renderOrder=9;g.add(sp);
    const sh=new THREE.Mesh(shadowG,shadowM);sh.rotation.x=-Math.PI/2;sh.position.y=0.3;
    scene.add(g);scene.add(sh);
    return {e,g,legs,arms,sh,lab:sp,face:e.k==="B"?Math.PI:0};
  });
  let ball=null,ballSh=null;
  if(ballE){ball=new THREE.Mesh(new THREE.SphereGeometry(0.15*M,20,14),new THREE.MeshLambertMaterial({color:"#e0782a"}));scene.add(ball);ballSh=new THREE.Mesh(new THREE.CircleGeometry(0.16*M,16),shadowM);ballSh.rotation.x=-Math.PI/2;ballSh.position.y=0.35;scene.add(ballSh)}

  /* 誰持球（離球最近、18 單位內的進攻球員） */
  const holderAt=t=>{if(!ballE)return null;const b=pos(ballE.p,t);let h=null,bd=18;P.forEach(p=>{if(p.e.k!=="A")return;const q=pos(p.e.p,t);const d=Math.hypot(q[0]-b[0],q[1]-b[1]);if(d<bd){bd=d;h=p}});return h};
  /* 球的高度：傳球、投籃畫拋物線；運球時上下彈 */
  const segs=[];
  if(ballE){const p=ballE.p;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=Math.hypot(b[1]-a[1],b[2]-a[2]);
    const hA=holderAt(a[0]+1e-3),hB=holderAt(b[0]-1e-3),rA=near(a[1],a[2],0.6*M),rB=near(b[1],b[2],0.6*M);
    let k="carry",h0=1.1*M,h1=1.1*M,ap=0;
    if(rB&&!rA&&d>2){k="air";h0=(hA?2.1:1.3)*M;h1=rimH;ap=Math.max(h0,h1)+(d/M>3?1.1:0.45)*M}
    else if(rA&&!rB&&d>2){k="air";h0=rimH;h1=(hB?1.6:1.0)*M;ap=rimH+0.4*M}
    else if(rA&&rB){k="rim"}
    else if(d>7&&!(hA&&hA===hB)){k="air";h0=1.3*M;h1=1.3*M;ap=1.3*M+Math.min(1.6,0.3+0.09*d/M)*M}
    segs.push({t0:a[0],t1:b[0],k,h0,h1,ap})}}
  const parab=(s,f)=>(1-f)*s.h0+f*s.h1+4*(s.ap-(s.h0+s.h1)/2)*f*(1-f);
  function ballH(t,hold,moving){
    const s=segs.find(s=>t>=s.t0&&t<=s.t1);
    if(s&&s.k==="air"){const f=(t-s.t0)/((s.t1-s.t0)||1);return parab(s,f)}
    const b=pos(ballE.p,t);if(near(b[0],b[1],0.6*M))return rimH;
    if(hold&&moving)return (0.16+0.85*Math.abs(Math.cos(t*Math.PI*2.2)))*M;
    return hold?1.05*M:0.15*M;
  }

  /* 路線（淡色虛線）與傳球軌跡 */
  const paths=new THREE.Group(),marks=new THREE.Group();scene.add(paths);scene.add(marks);
  P.forEach(p=>{const e=p.e;if(e.p.length<2)return;const pts=[];for(let t=0;t<=c.dur+1e-6;t+=0.05){const q=pos(e.p,t);pts.push(new THREE.Vector3(q[0],0.6,q[1]))}
    const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineDashedMaterial({color:p.e.c||COL[e.k],dashSize:5,gapSize:4,transparent:true,opacity:.75}));ln.computeLineDistances();paths.add(ln)});
  segs.filter(s=>s.k==="air").forEach(s=>{const pts=[];for(let i=0;i<=24;i++){const f=i/24,t=s.t0+(s.t1-s.t0)*f,q=pos(ballE.p,t);pts.push(new THREE.Vector3(q[0],parab(s,f),q[1]))}
    const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineDashedMaterial({color:"#ffd166",dashSize:4,gapSize:3}));ln.computeLineDistances();paths.add(ln)});
  /* 箭頭、掩護（依時間出現） */
  const MK=(c.m||[]).filter(m=>m.k==="arrow"||m.k==="line").map(m=>{
    const a=new THREE.Vector3(m.x,1.2,m.y),b=new THREE.Vector3(m.x2,1.2,m.y2),len=a.distanceTo(b);if(len<1)return null;
    const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:m.c||"#ffd166",transparent:true,opacity:.92,depthWrite:false});
    if(m.k==="line"){const w=(m.w||2)*0.9;const bar=new THREE.Mesh(new THREE.BoxGeometry(len,2,w),mat);bar.position.copy(a).lerp(b,.5);bar.position.y=1.5;bar.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);g.add(bar)}
    else{const head=Math.min(9,len*.4),shaft=new THREE.Mesh(new THREE.PlaneGeometry(len-head,2.2),mat);shaft.rotation.x=-Math.PI/2;const sg=new THREE.Group();shaft.position.x=(len-head)/2;sg.add(shaft);
      const tri=new THREE.Shape();tri.moveTo(0,-4.5);tri.lineTo(head,0);tri.lineTo(0,4.5);tri.lineTo(0,-4.5);const hm=new THREE.Mesh(new THREE.ShapeGeometry(tri),mat);hm.rotation.x=-Math.PI/2;hm.position.x=len-head;sg.add(hm);
      sg.position.copy(a);sg.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);g.add(sg)}
    marks.add(g);return {m,g};
  }).filter(Boolean);

  /* ---------- 相機 ---------- */
  const tgt=new THREE.Vector3(CX,1.0*M,CZ);
  const orb={az:0,el:0.62,dist:SPAN*1.25};
  let view="side";
  const goalNear=()=>goals.slice().sort((a,b)=>Math.hypot(a[0]-CX,a[1]-CZ)-Math.hypot(b[0]-CX,b[1]-CZ))[0];
  function setView(v,pi){view=v;if(v==="pov")povIdx=pi;box.querySelectorAll("[data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===v));box.querySelectorAll("[data-pov]").forEach(b=>b.classList.toggle("on",v==="pov"&&+b.dataset.pov===povIdx));
    P.forEach((p,i)=>{const hid=v==="pov"&&i===povIdx;p.g.visible=!hid;p.sh.visible=!hid;const k=(v==="pov"||v==="hold")?0.3:0.5;p.lab.scale.set(k*M,k*M,1)});cam.fov=v==="pov"?62:45;cam.updateProjectionMatrix();lookT=null;
    const g=goalNear();tgt.set(CX,1.0*M,CZ);
    if(v==="side"){if(cam.aspect<1.1&&g&&bvb[2]<vw*0.8){const s=Math.sign(g[0]-CX)||1;orb.az=-s*Math.PI/2;orb.el=0.62;orb.dist=SPAN*1.05;tgt.x=CX+s*SPAN*0.12}else{orb.az=0;orb.el=0.6;orb.dist=SPAN*1.05}}
    else if(v==="top"){orb.az=0;orb.el=1.45;orb.dist=SPAN*1.25}
    else if(v==="end"&&g){const s=Math.sign(g[0]-CX)||1;orb.az=s>0?Math.PI/2:-Math.PI/2;orb.el=0.62;orb.dist=SPAN*0.9;tgt.set(g[0]-s*7.5*M,0.5*M,g[1])}
    else if(v==="free"){}
    place(curT);draw()}
  function orbitCam(){const d=orb.dist;cam.position.set(tgt.x+d*Math.cos(orb.el)*Math.sin(orb.az),tgt.y+d*Math.sin(orb.el),tgt.z+d*Math.cos(orb.el)*Math.cos(orb.az));cam.lookAt(tgt)}
  let povIdx=-1,lookT=null;
  function povCam(t){const p=P[povIdx];if(!p||!ball){orbitCam();return}
    const q=pos(p.e.p,t),bp=ball.position,dx=bp.x-q[0],dz=bp.z-q[1],d=Math.hypot(dx,dz)||1;
    const far=Math.max(d,4*M),want=new THREE.Vector3(q[0]+dx/d*far,(d<4*M?0.6*M:Math.max(bp.y,0.9*M)),q[1]+dz/d*far);
    if(!lookT||!playing)lookT=want.clone();else lookT.lerp(want,0.3);
    cam.position.set(q[0]-dx/d*0.35*M,1.65*M,q[1]-dz/d*0.35*M);cam.lookAt(lookT)}
  function holdCam(t){const h=holderAt(t),g=goalNear();if(!h||!g){orbitCam();return}
    const q=pos(h.e.p,t),dx=g[0]-q[0],dz=g[1]-q[1],d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
    cam.position.set(q[0]-ux*4.5*M,3.6*M,q[1]-uz*4.5*M);cam.lookAt(q[0]+ux*4*M,1.0*M,q[1]+uz*4*M)}
  /* 拖曳旋轉、縮放 */
  const pts=new Map();let pinch=0;
  cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(view==="hold"||view==="pov")setView("free");else if(view!=="free"){view="free";box.querySelectorAll("[data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v==="free"))}cv.style.cursor="grabbing"});
  cv.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;const o2=pts.get(e.pointerId);
    if(pts.size===1){orb.az-=(e.clientX-o2[0])*0.008;orb.el=Math.max(0.08,Math.min(1.5,orb.el+(e.clientY-o2[1])*0.006))}
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2){const [p1,p2]=[...pts.values()],d=Math.hypot(p1[0]-p2[0],p1[1]-p2[1]);if(pinch)orb.dist=Math.max(SPAN*0.25,Math.min(SPAN*3,orb.dist*pinch/d));pinch=d}
    draw()});
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=0;cv.style.cursor="grab"};
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",e=>{e.preventDefault();if(view==="hold"||view==="pov")setView("free");orb.dist=Math.max(SPAN*0.25,Math.min(SPAN*3,orb.dist*(1+Math.sign(e.deltaY)*0.1)));draw()},{passive:false});

  /* ---------- 擺位 ---------- */
  let curT=0;
  function place(t){
    const hold=holderAt(t), bq=ballE?pos(ballE.p,t):null;
    P.forEach(p=>{const e=p.e,q=pos(e.p,t),q2=pos(e.p,Math.min(c.dur,t+0.08)),q0=pos(e.p,Math.max(0,t-0.08));
      const vx=q2[0]-q0[0],vz=q2[1]-q0[1],sp=Math.hypot(vx,vz)/0.16/M; /* 公尺／秒 */
      let ang=p.face;
      if(sp>0.4)ang=Math.atan2(-vz,vx);
      else if(bq&&p!==hold){ang=Math.atan2(-(bq[1]-q[1]),bq[0]-q[0])}
      else if(p===hold){const g=goalNear();if(g)ang=Math.atan2(-(g[1]-q[1]),g[0]-q[0])}
      if(Math.abs(Math.atan2(Math.sin(ang-p.face),Math.cos(ang-p.face)))>1e-3)p.face=ang;
      let y=0;if(e.air!=null&&t>=e.air&&(e.airEnd==null||t<=e.airEnd)){const a0=e.air,a1=e.airEnd!=null?e.airEnd:e.air+0.6,f=Math.min(1,(t-a0)/((a1-a0)||1));y=4*f*(1-f)*0.55*M}
      p.g.position.set(q[0],y,q[1]);p.g.rotation.y=p.face;
      const sw=Math.min(1,sp/4)*0.7*Math.sin(t*Math.PI*2*Math.max(1.2,sp*0.55));
      p.legs[0].rotation.z=sw;p.legs[1].rotation.z=-sw;p.arms[0].rotation.z=-sw*0.8;p.arms[1].rotation.z=sw*0.8;
      if(e.k==="B"&&sp<0.4){p.arms[0].rotation.x=-0.9;p.arms[1].rotation.x=0.9}else{p.arms[0].rotation.x=0;p.arms[1].rotation.x=0}
      p.sh.position.set(q[0],0.3,q[1]);p.sh.scale.setScalar(1-y/(2*M));
    });
    if(ball){const mv=hold&&(()=>{const a=pos(hold.e.p,Math.max(0,t-0.1)),b=pos(hold.e.p,Math.min(c.dur,t+0.1));return Math.hypot(a[0]-b[0],a[1]-b[1])/0.2/M>0.5})();
      ball.position.set(bq[0],ballH(t,!!hold,mv),bq[1]);ballSh.position.set(bq[0],0.35,bq[1]);}
    MK.forEach(k=>{k.g.visible=showMark&&t>=k.m.t&&(k.m.te==null||t<=k.m.te)});
    paths.visible=showPath;
    if(view==="hold")holdCam(t);else if(view==="pov")povCam(t);else orbitCam();
    /* 球員視角：離鏡頭很近的人變半透明，不擋住視線 */
    P.forEach(p=>{const near=(view==="pov"||view==="hold")&&Math.hypot(p.g.position.x-cam.position.x,p.g.position.z-cam.position.z)<2.2*M;
      if(p.fade!==near){p.fade=near;p.g.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=near?0.22:1;o.material.depthWrite=!near}})}});
  }
  function draw(){if(!alive)return;r.render(scene,cam)}
  let sized=false;function resize(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!sized){sized=true;setView(view)}place(curT);draw()}
  ro=new ResizeObserver(resize);ro.observe(cv);

  /* ---------- 播放控制 ---------- */
  let playing=false,last=0,speed=+(localStorage.getItem("tacSpeed")||1)||1,showPath=true,showMark=true;
  const pp=$('[data-a="pp"]'),sc=$('[data-a="sc"]'),tl=$('[data-a="tl"]'),cap=$(".cap"),lis=[...box.querySelectorAll("ol li")];
  function ui(){const k=capsList.filter(k=>curT>=k[0]&&curT<=k[1]).pop();cap.textContent=k?k[2]:"";lis.forEach((li,i)=>li.classList.toggle("on",capsList[i]===k));
    sc.value=curT;tl.textContent=curT.toFixed(1)+" / "+c.dur.toFixed(1)+" 秒";pp.textContent=playing?"❚❚ 暫停":(curT>=c.dur?"↺ 重播":(curT>0?"▶ 繼續":"▶ 播放"))}
  function frame(now){if(!alive||!playing)return;curT=Math.min(c.dur,curT+(now-last)/1000*speed);last=now;if(curT>=c.dur)playing=false;place(curT);draw();ui();if(playing)raf=requestAnimationFrame(frame)}
  function toggle(){if(playing){playing=false;cancelAnimationFrame(raf);ui();return}if(curT>=c.dur)curT=0;playing=true;last=performance.now();ui();raf=requestAnimationFrame(frame)}
  function seek(t){playing=false;cancelAnimationFrame(raf);curT=Math.max(0,Math.min(c.dur,t));place(curT);draw();ui()}
  const bounds=[0,...capsList.map(k=>k[0]),c.dur].filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>a-b);
  pp.onclick=toggle;sc.oninput=e=>seek(+e.target.value);
  $('[data-a="pv"]').onclick=()=>seek([...bounds].reverse().find(b=>b<curT-0.05)||0);
  $('[data-a="nx"]').onclick=()=>{const b=bounds.find(b=>b>curT+0.05);const k=capsList.find(k=>k[0]>=curT-0.05&&k[0]<=curT+0.05);seek(k?k[1]:(b!=null?b:c.dur))};
  box.querySelectorAll("[data-s]").forEach(b=>{b.classList.toggle("on",+b.dataset.s===speed);b.onclick=()=>{speed=+b.dataset.s;try{localStorage.setItem("tacSpeed",speed)}catch(e){}box.querySelectorAll("[data-s]").forEach(x=>x.classList.toggle("on",x===b))}});
  box.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>setView(b.dataset.v));
  const prow=box.querySelector("[data-pov-row]");
  if(!P.length||!ball)prow.remove();else{prow.insertAdjacentHTML("beforeend",P.map((p,i)=>`<button class="chip" data-pov="${i}" style="border-color:${p.e.c||COL[p.e.k]||"#888"}">${p.e.k==="A"?"🟠":p.e.k==="B"?"🔵":"🟡"} ${String(p.e.lab||"?").replace(/[<>&]/g,"")}</button>`).join("")+'<span class="lb" style="margin-left:4px;font-size:.78rem">站在該球員位置、看著球</span>');
    prow.querySelectorAll("[data-pov]").forEach(b=>b.onclick=()=>setView("pov",+b.dataset.pov))}
  box.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{b.classList.toggle("on");if(b.dataset.t==="path")showPath=b.classList.contains("on");else showMark=b.classList.contains("on");place(curT);draw()});
  lis.forEach((li,i)=>{li.style.cursor="pointer";li.onclick=()=>seek(capsList[i][0]+0.001)});
  $(".ld").remove();
  resize();setView(view);ui();
  if(o.autoplay!==false)setTimeout(()=>{if(alive&&!playing)toggle()},400);
}
window.Tac3D={open,load};
})();
