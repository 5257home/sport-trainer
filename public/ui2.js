/* UI 試做 v2：線條圖示取代 emoji（只在 ui-trial 分支） */
(function(){
const P={home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',practice:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
teams:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.6a3.2 3.2 0 010 6.4M18 14.4c1.8.9 3 2.9 3 5.6"/>',
me:'<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7"/>',
plan:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>',
rules:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
"exam-common":'<path d="M4 5h6a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v13a2 2 0 012-2h6z"/>',
tour:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.1-1.5 2.2M12 17h.01"/>'};
const svg=k=>`<svg class="ui2-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
const LOGO='<img class="ui2-logo" src="icons/icon-192.png" alt="">';
const EMO=/(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[\u{1F3FB}-\u{1F3FF}\u200d\ufe0f\u20e3])+\s*/gu;
const strip=root=>{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.replace(EMO,"");if(t!==n.nodeValue)n.nodeValue=t}};
const I={gen:'<circle cx="12" cy="12" r="8.5" fill="#ff8a3d" stroke="#7a2e00"/><path d="M3.5 12h17M12 3.5v17M6 6c3 3 3 9 0 12M18 6c-3 3-3 9 0 12" stroke="#7a2e00"/>',
para:'<circle cx="10" cy="15" r="6" fill="none" stroke="#2f6bff" stroke-width="2.2"/><circle cx="12" cy="4" r="2" fill="#2f6bff" stroke="none"/><path d="M11.5 7v6h6l2 5" stroke="#2f6bff" stroke-width="2.2" fill="none"/>',
summer:'<circle cx="12" cy="12" r="4.5" fill="#ffb020" stroke="#e07000"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="#e07000"/>',
winter:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" stroke="#2f8bdc" fill="none"/>',
oly:'<path d="M7 2h4l2 6H9zM17 2h-4l-2 6h4z" fill="#d6202f" stroke="#8a1018"/><circle cx="12" cy="15" r="6" fill="#ffc83d" stroke="#a87400"/><path d="M12 12v6M10.5 13l1.5-1" stroke="#a87400"/>',
ref:'<rect x="2" y="5" width="20" height="13" rx="2" fill="#0f1a2e" stroke="#0f1a2e"/><path d="M12 5v13" stroke="#fff" stroke-width="1"/><path d="M5.5 9h3v6h-3zM15.5 9h3v6h-3z" fill="none" stroke="#ff5a1f"/><path d="M7 18v3M17 18v3" stroke="#0f1a2e"/>',
player:'<path d="M8.5 9h7v12h-7z" fill="#ffc83d" stroke="#a87400"/><path d="M2 13h6.5v8H2z" fill="#cfd6e0" stroke="#7b8594"/><path d="M15.5 15H22v6h-6.5z" fill="#e0a46a" stroke="#8a5420"/><path d="M11 13l1-1v5" stroke="#a87400"/><path d="M12 2.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 8.5" fill="none" stroke="#ff5a1f"/>',
coach:'<rect x="2.5" y="3.5" width="19" height="15" rx="1.5" fill="#1f8a4c" stroke="#0d5a2e"/><path d="M5.5 7l3 3M8.5 7l-3 3" stroke="#fff"/><circle cx="16.5" cy="13.5" r="2" fill="none" stroke="#fff"/><path d="M8 13c2 2 4 2 6 0" stroke="#ffe27a" fill="none" stroke-dasharray="1.6 1.4"/><path d="M8 18.5l-2 3M16 18.5l2 3" stroke="#0d5a2e"/>',
table:'<rect x="4" y="3.5" width="16" height="18" rx="1.5" fill="#fff" stroke="#0f1a2e"/><path d="M9 2h6v3H9z" fill="#ff5a1f" stroke="#ff5a1f"/><path d="M7 9h10M7 12.5h10M7 16h10M11 8v10" stroke="#6b7587" stroke-width="1.2"/>'};
const ic2=k=>`<svg class="ui2-fi" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const deco=()=>{
 document.querySelectorAll("#smode button[data-s]").forEach(b=>{const k=b.dataset.s;if(I[k]&&!b.querySelector(".ui2-fi"))b.insertAdjacentHTML("afterbegin",ic2(k))});
 document.querySelectorAll("#season button[data-v]").forEach(b=>{const k=b.dataset.v;if(I[k]&&!b.querySelector(".ui2-fi"))b.insertAdjacentHTML("afterbegin",ic2(k))});
 /* 奧運五環／帕運標誌（Wikimedia Commons，公有領域圖檔；商標屬國際奧會／國際帕委會） */
 const ob=document.querySelector('#oly button[data-v="oly"]');if(ob){const para=/帕運/.test(ob.textContent),src=para?"icons/paralympic-agitos.svg":"icons/olympic-rings.svg",im=ob.querySelector("img.ui2-lg");
  if(!im||im.getAttribute("src")!==src){if(im)im.remove();ob.insertAdjacentHTML("afterbegin",`<img class="ui2-lg${para?" ag":""}" src="${src}" alt="">`)}}
 document.querySelectorAll("#tabs .tab[data-k]").forEach(b=>{const k=b.dataset.k;if(I[k]&&!b.querySelector(".ui2-fi"))b.insertAdjacentHTML("afterbegin",ic2(k))});
};

/* 真實照片：首頁卡片的色帶、運動頁標題區（照片來自 Wikimedia Commons，見 credits.html） */
const baseId=id=>id.replace(/^(player|coach)-/,"").replace(/-table$/,"");
const photo=()=>{const P2=window.SPORT_PHOTOS;if(!P2)return;
 document.querySelectorAll("body.ui2-home a.card[href$='.html']:not([data-ph]),body.ui2-home div.card:not([data-ph])").forEach(c=>{
  const id=baseId(((c.getAttribute("href")||"").replace(/\.html.*$/,""))||"");c.dataset.ph=id;const ph=P2[id],ic=c.querySelector(".ic");
  if(ph&&ic){ic.classList.add("ph");ic.style.backgroundImage=`linear-gradient(180deg,transparent 45%,rgba(0,0,0,.35)),url("${ph.u}")`}});
 if(document.body.classList.contains("ui2-sport")&&!document.body.dataset.ph){const id=baseId((location.pathname.split("/").pop()||"").replace(/\.html$/,""));document.body.dataset.ph=id;
  const ph=P2[id],hd=document.querySelector("header");if(ph&&hd){hd.classList.add("ph");hd.style.setProperty("--ph",`url("${ph.u}")`)}}};

/* 其他頁（練習、我的、團隊、規則、課表…）：標題改成同樣的深藍橫幅 */
const heroOther=()=>{if(!document.body.classList.contains("ui2-other")||document.querySelector(".ui2-hero"))return;
 const w=document.querySelector(".wrap"),h=w&&w.querySelector("h1");if(!h)return;
 let blk=h;while(blk.parentElement&&blk.parentElement!==w)blk=blk.parentElement;
 const d=document.createElement("div");d.className="ui2-hero ui2-sm";blk.before(d);const nx=blk.nextElementSibling;d.append(blk);
 if(nx&&nx.classList.contains("sub"))d.append(nx);strip(h)};
/* 手機版首頁：季節、奧運篩選收進「篩選」按鈕 */
const filt=()=>{const f=document.getElementById("filt");if(!f||f.querySelector(".ui2-fbtn"))return;
 const b=document.createElement("button");b.type="button";b.className="ui2-fbtn";f.querySelector("#smode").after(b);
 b.onclick=()=>{document.body.classList.toggle("ui2-fopen");lab()};lab()};
const lab=()=>{const b=document.querySelector(".ui2-fbtn");if(!b)return;
 const n=[...document.querySelectorAll("#season button.on,#oly button.on")].filter(x=>x.dataset.v!=="all").length;
 const t=`篩選${n?` ${n}`:""} ${document.body.classList.contains("ui2-fopen")?"▴":"▾"}`;if(b.textContent!==t)b.textContent=t;b.classList.toggle("act",n>0)};
const SEL=".hrow h1,.tourbtn,.smode button,#tabs .tab,.welcome,.favhint,.minebar,.resume,.mode h3,#quickBar button,header .chip,.label,.srch,.parasep";
const nav=()=>{
 document.querySelectorAll("#tabBar a[data-t] .ti").forEach(e=>{const k=e.parentNode.dataset.t.replace(/^index$/,'home');if(P[k]&&!e.querySelector("svg"))e.innerHTML=svg(k)});
 document.querySelectorAll("#sideNav a.sn").forEach(a=>{const k=(a.dataset.t||(/tour/.test(a.href)?"tour":"")).replace(/^index$/,"home");const s=a.querySelector("span");if(P[k]&&s&&!s.querySelector("svg"))s.innerHTML=svg(k)});
 const h=document.querySelector(".hrow h1");if(h&&!h.querySelector(".ui2-logo"))h.insertAdjacentHTML("afterbegin",LOGO);
 const sq=document.querySelector(".srch input");if(sq)sq.placeholder=sq.placeholder.replace(EMO,"");
 document.querySelectorAll(SEL).forEach(strip);deco();photo();heroOther();filt();lab();
 const hr=document.querySelector(".wrap>.hrow");
 if(hr&&!document.querySelector(".ui2-hero")){const d=document.createElement("div");d.className="ui2-hero";hr.before(d);const sb=hr.nextElementSibling;d.append(hr);if(sb&&sb.classList.contains("sub"))d.append(sb);
  let n=0,q=0;try{n=SPORTS.length;q=SPORTS.reduce((a,s)=>a+(s.nq||0),0)}catch(e){}
  d.insertAdjacentHTML("beforeend",`<div class="ui2-stats"><div><b>${n}</b><small>項運動</small></div><div><b>${q.toLocaleString()}</b><small>題練習題</small></div><div><b>4</b><small>種身份</small></div></div>`)}
 const sh=document.querySelector("body.ui2-sport header .logo circle");if(sh)document.body.style.setProperty("--sacc",sh.getAttribute("fill"))};
const go=()=>{if(document.querySelector(".wrap>.hrow")||document.querySelector('link[href="engine.css"]')){const s=document.createElement("script");s.src="photos.js";s.onload=()=>photo();document.head.appendChild(s)}
 document.body.classList.add(document.querySelector(".wrap>.hrow")&&document.getElementById("tabs")?"ui2-home":document.querySelector('link[href="engine.css"]')?"ui2-sport":"ui2-other");nav();
 const show=()=>requestAnimationFrame(()=>window.__ui2Show&&window.__ui2Show());
 (document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,500))]):Promise.resolve()).then(show);
 let busy=false;new MutationObserver(()=>{if(busy)return;busy=true;try{nav()}finally{busy=false}}).observe(document.body,{childList:true,subtree:true})};
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",go):go();
})();
