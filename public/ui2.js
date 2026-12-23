/* UI 試做 v2：線條圖示取代 emoji（只在 ui-trial 分支） */
(function(){
const P={home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',practice:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
teams:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.6a3.2 3.2 0 010 6.4M18 14.4c1.8.9 3 2.9 3 5.6"/>',
me:'<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7"/>',
rules:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
"exam-common":'<path d="M4 5h6a2 2 0 012 2v13a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v13a2 2 0 012-2h6z"/>',
tour:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.1-1.5 2.2M12 17h.01"/>'};
const svg=k=>`<svg class="ui2-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
const LOGO='<img class="ui2-logo" src="icons/icon-192.png" alt="">';
const EMO=/(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[\u{1F3FB}-\u{1F3FF}\u200d\ufe0f\u20e3])+\s*/gu;
const strip=root=>{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.replace(EMO,"");if(t!==n.nodeValue)n.nodeValue=t}};
const SEL=".hrow h1,.tourbtn,.smode button,.tab,.gchip,.ghead,.welcome,.favhint,.minebar,.resume,.mode h3,#quickBar button,header .chip,.label,.srch,.parasep";
const nav=()=>{
 document.querySelectorAll("#tabBar a[data-t] .ti").forEach(e=>{const k=e.parentNode.dataset.t.replace(/^index$/,'home');if(P[k]&&!e.querySelector("svg"))e.innerHTML=svg(k)});
 document.querySelectorAll("#sideNav a.sn").forEach(a=>{const k=(a.dataset.t||(/tour/.test(a.href)?"tour":"")).replace(/^index$/,"home");const s=a.querySelector("span");if(P[k]&&s&&!s.querySelector("svg"))s.innerHTML=svg(k)});
 const h=document.querySelector(".hrow h1");if(h&&!h.querySelector(".ui2-logo"))h.insertAdjacentHTML("afterbegin",LOGO);
 const sq=document.querySelector(".srch input");if(sq)sq.placeholder=sq.placeholder.replace(EMO,"");
 document.querySelectorAll(SEL).forEach(strip);
 const hr=document.querySelector(".wrap>.hrow");
 if(hr&&!document.querySelector(".ui2-hero")){const d=document.createElement("div");d.className="ui2-hero";hr.before(d);const sb=hr.nextElementSibling;d.append(hr);if(sb&&sb.classList.contains("sub"))d.append(sb);
  let n=0,q=0;try{n=SPORTS.length;q=SPORTS.reduce((a,s)=>a+(s.nq||0),0)}catch(e){}
  d.insertAdjacentHTML("beforeend",`<div class="ui2-stats"><div><b>${n}</b><small>項運動</small></div><div><b>${q.toLocaleString()}</b><small>題練習題</small></div><div><b>4</b><small>種身份</small></div></div>`)}
 const sh=document.querySelector("body.ui2-sport header .logo circle");if(sh)document.body.style.setProperty("--sacc",sh.getAttribute("fill"))};
const go=()=>{document.body.classList.add(document.querySelector(".hrow")?"ui2-home":"ui2-sport");nav();
 let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(nav,30)}).observe(document.body,{childList:true,subtree:true})};
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",go):go();
})();
