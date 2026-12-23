/* 我的身份與運動：第一次進入時選，之後到「我的」修改。
   存在 localStorage：refHub:roles（身份）、refHub:favs（運動，基礎 id）、refHub:favsAt（最後修改時間）、refHub:setup（"1" 已設定／"skip" 略過）。
   登入後同步到 users/{uid}.roles / favs / favsAt，以最後修改的一邊為準。 */
(()=>{
const ROLES=[["ref","🧑‍⚖️","裁判","判決、罰則、手勢，準備裁判證照"],["player","🏃","運動員","術語、戰術動畫、運動員角度的規則"],["coach","🧑‍🏫","教練","臨場決策、帶隊規則、練習規劃"],["table","⏱️","紀錄台","計時、進攻計時、記錄表"]];
const GROUPS=[["common","📚 考照共同科目","各運動的 C／B／A 級教練、裁判講習都會上的共同科目"],["bb","🏀 籃球"],["fb","⚽ 足球"],["base","⚾ 棒壘球"],["vb","🏐 排球"],["hand","🤾 手持球類"],["racket","🏸 球拍類"],["club","🏒 球桿類"],["ath","🏃 田徑體操游泳"],["combat","🥋 技擊類"],["target","🎯 射準與力量"],["water","🚣 水上運動"],["ice","⛸️ 冬季・冰上運動"],["snow","⛷️ 冬季・雪上運動"],["sled","🛷 冬季・雪橇類"],["urban","🛹 滑板攀岩街舞"],["folk","🪢 民俗與休閒運動"],["other","🤼 其他"],["lele","🧒 樂樂類","沒有國際比賽、或台灣校園自訂的簡易運動"],["pball","♿ 帕拉林球類"],["pracket","♿ 帕拉林球拍類"],["pice","♿ 帕拉林冬季・冰上"],["psnow","♿ 帕拉林冬季・雪上"],["pwater","♿ 帕拉林水上"],["pcombat","♿ 帕拉林技擊"],["ptarget","♿ 帕拉林射準與力量"],["pother","♿ 帕拉林田徑與其他"]];
function groupOf(id){if(/^(exam-common|athletic-trainer|strength-coach)$/.test(id))return "common";if(/^para-/.test(baseOf(id))){const b=baseOf(id).slice(5);if(/^(icehockey|curling)$/.test(b))return "pice";if(/^(alpineskiing|crosscountry|biathlon|snowboard)$/.test(b))return "psnow";if(/^(wheelchair-tennis|tabletennis|badminton)$/.test(b))return "pracket";if(/^(wheelchair-basketball|sitting-volleyball|boccia|goalball|blind-football|wheelchair-rugby)$/.test(b))return "pball";if(/^(swimming|rowing|canoe)$/.test(b))return "pwater";if(/^(judo|taekwondo|wheelchair-fencing)$/.test(b))return "pcombat";if(/^(archery|shooting|powerlifting|bowling)$/.test(b))return "ptarget";return "pother"}id=baseOf(id);
  if(/^lele-|^kickball/.test(id))return "lele"; if(/^(ropeskipping|jianqiu|diabolo|cupstacking)$/.test(id))return "folk"; if(/^(speedskating|shorttrack|figureskating|icehockey|curling)$/.test(id))return "ice"; if(/^(alpineskiing|crosscountry|skijumping|nordiccombined|biathlon|snowboard|freestyleski|freeride|skimo)$/.test(id))return "snow"; if(/^(luge|bobsleigh|skeleton)$/.test(id))return "sled"; if(/^(skateboarding|climbing|breaking|rollerskating|artisticskating|inlinefreestyle|inlinehockey)$/.test(id))return "urban"; if(/^(flagfootball|americanfootball|netball)$/.test(id))return "hand"; if(/basketball/.test(id))return "bb"; if(/football|futsal|beachsoccer|teqball|footvolley|sepaktakraw/.test(id))return "fb"; if(/baseball|softball|^cricket$|^slowpitch$/.test(id))return "base";
  if(/volleyball/.test(id))return "vb"; if(/handball|dodgeball|tchoukball|^rugby$|^korfball$/.test(id))return "hand"; if(/badminton|tabletennis|tennis|pickleball|padel|sandpaper|^squash$/.test(id))return "racket"; if(/^(kabaddi|ultimate|cycling|trackcycling|equestrian|bmx|mtb|orienteering)$/.test(id))return "other"; if(/^(athletics|swimming|gymnastics|triathlon|modernpentathlon|rhythmic|trampoline|cheerleading|aerobic)$/.test(id))return "ath"; if(/^(rowing|canoe|canoe-slalom|beachsprint|dragonboat|waterpolo|diving|sailing|surfing|openwater|artisticswimming|lifesaving|finswimming|canoepolo)$/.test(id))return "water"; if(/^(taekwondo|judo|karate|wrestling|fencing|boxing|wushu|poomsae|beach-wrestling|wushu-taolu|kickboxing|muaythai|jiujitsu|sumo|kuoshu)$/.test(id))return "combat"; if(/^(archery|weightlifting|tugofwar|bowling|shooting|shotgun|powerlifting|bodybuilding|darts|petanque)$/.test(id))return "target"; return "club"}
const baseOf=id=>String(id).replace(/^(player|coach)-/,"").replace(/-table$/,"");

/* 奧運／帕運正式項目（2024 巴黎、2026 米蘭冬奧、2028 洛杉磯任一屆有列入） */
const OLY=new Set("basketball basketball3x3 volleyball beach-volleyball football baseball-intl baseball-tw softball-intl softball-tw badminton tabletennis tennis handball athletics swimming taekwondo judo archery weightlifting rugby golf hockey wrestling fencing boxing shooting shotgun gymnastics rhythmic trampoline rowing beachsprint canoe canoe-slalom waterpolo flagfootball cycling trackcycling bmx mtb diving triathlon equestrian sailing skateboarding climbing breaking surfing modernpentathlon artisticswimming openwater lacrosse cricket squash speedskating shorttrack figureskating icehockey curling alpineskiing crosscountry skijumping nordiccombined biathlon snowboard freestyleski luge bobsleigh skeleton skimo para-wheelchair-basketball para-sitting-volleyball para-boccia para-wheelchair-tennis para-tabletennis para-goalball para-blind-football para-badminton para-archery para-shooting para-powerlifting para-athletics para-swimming para-judo para-taekwondo para-wheelchair-fencing para-curling para-triathlon para-wheelchair-rugby para-icehockey para-alpineskiing para-crosscountry para-biathlon para-snowboard para-rowing para-canoe para-cycling para-equestrian para-climbing".split(" "));
const isOly=id=>OLY.has(baseOf(id));
const isWinter=id=>["ice","snow","sled","pice","psnow"].includes(groupOf(id));
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}};
const arr=k=>{try{const a=JSON.parse(LS(k)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}};
function get(){return {roles:arr("refHub:roles").filter(r=>ROLES.some(x=>x[0]===r)),sports:arr("refHub:favs"),setup:LS("refHub:setup")||""}}
function save(roles,sports,at){LS("refHub:roles",JSON.stringify(roles));LS("refHub:favs",JSON.stringify(sports));LS("refHub:favsAt",String(at||Date.now()));LS("refHub:setup","1");
  if(roles.length===1)LS("refHub:tab",roles[0]);else if(roles.length&&!roles.includes(LS("refHub:tab")))LS("refHub:tab",roles[0]);
  document.dispatchEvent(new CustomEvent("prof:change",{detail:get()}))}
/* 清單：首頁直接用全域變數；其他頁從 index.html 讀 */
let CAT=null;
async function catalog(){
  if(CAT)return CAT;
  try{const t=await (await fetch("index.html")).text(),out={};
    for(const v of ["SPORTS","PLAYERS","COACHES","TABLES"]){const m=t.match(new RegExp("const "+v+"=(\\[.*?\\]);\\n"));out[v]=m?JSON.parse(m[1]):[]}
    return out}catch(e){return {SPORTS:[],PLAYERS:[],COACHES:[],TABLES:[]}}
}
/* 帳號同步 */
async function push(){const u=window.RH&&RH.user,F=window.RH&&RH.fb;if(!u||!F)return;const p=get();
  try{await F.setDoc(F.doc(F.db,"users",u.uid),{roles:p.roles,favs:p.sports,favsAt:+(LS("refHub:favsAt")||Date.now())},{merge:true})}catch(e){console.warn("[我的身份與運動] 同步失敗",e)}}
document.addEventListener("rh:user",async e=>{const u=e.detail,F=window.RH&&RH.fb;if(!u||!F)return;
  try{const d=await F.getDoc(F.doc(F.db,"users",u.uid)),c=d.exists()?d.data():{},localAt=+(LS("refHub:favsAt")||0);
    if(Array.isArray(c.favs)&&(c.favsAt||0)>localAt){
      const roles=Array.isArray(c.roles)&&c.roles.length?c.roles:(get().roles.length?get().roles:ROLES.map(r=>r[0]));
      save(roles,c.favs,c.favsAt);const dl=document.getElementById("profDlg");if(dl&&!dl.hidden&&dl.dataset.first)dl.hidden=true,document.body.style.overflow=""}
    else if(localAt>(c.favsAt||0))push();
  }catch(err){console.warn("[我的身份與運動] 讀取失敗",err)}});
/* 樣式 */
const css=`#profDlg .psq{width:100%;box-sizing:border-box;padding:10px 14px;border:1px solid #d5deec;border-radius:12px;font-size:1rem;margin:0 0 10px}#profDlg small.cnt{color:#1e4fa3;font-weight:600}#profDlg{position:fixed;inset:0;z-index:80;background:rgba(10,16,30,.6);display:flex;align-items:center;justify-content:center;padding:16px}
#profDlg[hidden]{display:none}
#profDlg .pb{background:var(--panel,#fff);color:var(--ink,#0c1a3a);border-radius:20px;width:100%;max-width:680px;max-height:calc(100vh - 32px);display:flex;flex-direction:column;box-shadow:0 14px 44px rgba(0,0,0,.3)}
#profDlg .ph{padding:20px 22px 8px}#profDlg .ph .st{font-size:.8rem;color:var(--mute,#4a5677);font-weight:700;letter-spacing:.05em}
#profDlg .ph h2{margin:4px 0 0;font-size:1.25rem}#profDlg .ph p{margin:6px 0 0;color:var(--mute,#4a5677);font-size:.88rem;line-height:1.5}
#profDlg .pl{overflow:auto;padding:6px 22px 10px;flex:1}
#profDlg .roles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}
#profDlg .role{all:unset;cursor:pointer;border:2px solid var(--line,#ccd);border-radius:16px;padding:14px;display:flex;gap:10px;align-items:flex-start;background:var(--panel,#fff)}
#profDlg .role .ic{font-size:1.8rem;line-height:1}#profDlg .role b{display:block;font-size:1.05rem}#profDlg .role small{color:var(--mute,#4a5677);font-size:.8rem;line-height:1.4}
#profDlg .role.on{border-color:var(--orange,#1e4fa3);background:var(--panel2,#e9eff8)}#profDlg .role.on b::after{content:" ✓";color:var(--orange,#1e4fa3)}
#profDlg .fg{font-size:.86rem;color:var(--mute,#4a5677);margin:14px 0 6px;font-weight:700}
#profDlg .fo{display:flex;flex-wrap:wrap;gap:6px}
#profDlg .fo button{all:unset;cursor:pointer;padding:7px 13px;border-radius:999px;border:1px solid var(--line,#ccd);font-size:.92rem;user-select:none}
#profDlg .fo button.on{background:var(--orange,#1e4fa3);border-color:var(--orange,#1e4fa3);color:#fff;font-weight:700}
#profDlg .fo img{width:1em;height:1em;vertical-align:-.12em}
#profDlg .pa{display:flex;gap:8px;align-items:center;padding:12px 22px;border-top:1px solid var(--line,#ccd);flex-wrap:wrap}
#profDlg .pa span{flex:1;color:var(--mute,#4a5677);font-size:.86rem;min-width:120px}
#profDlg .pa button{all:unset;cursor:pointer;padding:9px 20px;border-radius:999px;font-weight:700}
#profDlg .pa .ok{background:var(--orange,#1e4fa3);color:#fff}#profDlg .pa .ok[disabled]{opacity:.4;cursor:not-allowed}
#profDlg .pa .cl{color:var(--mute,#4a5677);padding:9px 10px}
#profDlg .note{font-size:.8rem;color:var(--mute,#4a5677);margin:10px 0 0}
@media(max-width:560px){#profDlg{padding:0;align-items:stretch}#profDlg .pb{max-height:none;height:100%;border-radius:0}#profDlg .roles{grid-template-columns:1fr}}`;
function addCss(){if(document.getElementById("profCss"))return;const s=document.createElement("style");s.id="profCss";s.textContent=css;document.head.appendChild(s)}
/* 對話框：第 1 步身份，第 2 步運動 */
async function open(opt={}){
  addCss();const C=await catalog();
  let d=document.getElementById("profDlg");
  if(!d){d=document.createElement("div");d.id="profDlg";d.hidden=true;d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");document.body.appendChild(d)}
  if(opt.first)d.dataset.first="1";else delete d.dataset.first;
  const cur=get(),roles=new Set(cur.roles.length?cur.roles:[]),sel=new Set(cur.sports);
  const lists={ref:C.SPORTS,player:C.PLAYERS,coach:C.COACHES,table:C.TABLES};
  let step=opt.step||1;
  const close=()=>{d.hidden=true;document.body.style.overflow=""};
  function sportsFor(){const all=[...roles].flatMap(r=>lists[r]||[]).filter(s=>s.live),seen=new Map();
    all.forEach(s=>{const b=baseOf(s.id);if(!seen.has(b))seen.set(b,C.SPORTS.find(x=>x.id===b)||s)});
    /* 已選但目前身份沒有的也留著（之後可能會有內容） */
    return seen}
  function render(){
    if(step===1){
      d.innerHTML=`<div class="pb"><div class="ph"><div class="st">${opt.first?"第 1 步，共 2 步":"我的身份"}</div><h2>${opt.first?"👋 歡迎！你是哪一種身份？":"我的身份"}</h2><p>可以複選。首頁只會顯示你選的身份分頁。</p></div>
        <div class="pl"><div class="roles">${ROLES.map(([k,ic,n,t])=>`<button class="role ${roles.has(k)?"on":""}" data-r="${k}" aria-pressed="${roles.has(k)}"><span class="ic">${ic}</span><span><b>${n}</b><small>${t}</small><small class="cnt">${(()=>{const L=(lists[k]||[]).filter(x=>x.live);return L.length<=3?"目前有："+L.map(x=>x.name).join("、")+"（其他運動即將推出）":"目前有 "+L.length+" 項運動"})()}</small></span></button>`).join("")}</div>
        <p class="note">運動員、教練版目前有籃球、排球、足球，紀錄台目前只有籃球，其他運動陸續製作中。</p></div>
        <div class="pa"><span>${roles.size?`已選 ${roles.size} 種身份`:"至少選一種"}</span>${opt.first?`<button class="cl" id="pSkip">先略過，看全部</button>`:`<button class="cl" id="pCancel">取消</button>`}<button class="ok" id="pNext" ${roles.size?"":"disabled"}>下一步 →</button></div></div>`;
      d.querySelectorAll(".role").forEach(b=>b.onclick=()=>{const k=b.dataset.r;roles.has(k)?roles.delete(k):roles.add(k);render()});
      document.getElementById("pNext").onclick=()=>{if(roles.size){step=2;render()}};
    }else{
      const seen=sportsFor();
      const byG=GROUPS.map(g=>[g,[...seen.entries()].filter(([b])=>groupOf(b)===g[0])]).filter(([g,l])=>l.length);
      const n=[...sel].filter(b=>seen.has(b)).length;
      d.innerHTML=`<div class="pb"><div class="ph"><div class="st">${opt.first?"第 2 步，共 2 步":"我的運動"}</div><h2>你練哪些運動？</h2><p>可以複選。首頁只顯示這些運動；之後到下方「我的」就能修改。${window.RH&&RH.user?"已登入：會存到你的帳號，換裝置也一樣。":"登入後會存到帳號，換裝置也一樣。"}</p></div>
        <div class="pl">${seen.size>12?`<input class="psq" type="search" placeholder="🔍 搜尋運動，例如：滑、球、帕拉" aria-label="搜尋運動">`:""}${byG.map(([g,l])=>`<div class="fg">${g[1]}</div><div class="fo">${l.map(([b,s])=>`<button class="${sel.has(b)?"on":""}" data-b="${b}" aria-pressed="${sel.has(b)}">${s.ic} ${s.name}</button>`).join("")}</div>`).join("")}</div>
        <div class="pa"><span>${n?`已選 ${n} 項`:"至少選一項"}</span><button class="cl" id="pBack">← 上一步</button><button class="ok" id="pOk" ${n?"":"disabled"}>完成 ✓</button></div></div>`;
      d.querySelectorAll(".fo button").forEach(b=>b.onclick=()=>{const k=b.dataset.b;sel.has(k)?sel.delete(k):sel.add(k);b.classList.toggle("on",sel.has(k));b.setAttribute("aria-pressed",sel.has(k));
        const m=[...sel].filter(x=>seen.has(x)).length;d.querySelector(".pa span").textContent=m?`已選 ${m} 項`:"至少選一項";document.getElementById("pOk").disabled=!m});
      const q=d.querySelector(".psq");if(q)q.oninput=()=>{const v=q.value.trim().toLowerCase();
        d.querySelectorAll(".fo").forEach(fo=>{let k=0;fo.querySelectorAll("button").forEach(b=>{const ok=!v||b.textContent.toLowerCase().includes(v)||b.dataset.b.includes(v);b.style.display=ok?"":"none";if(ok)k++});fo.style.display=k?"":"none";fo.previousElementSibling.style.display=k?"":"none"})};
      document.getElementById("pBack").onclick=()=>{step=1;render()};
      document.getElementById("pOk").onclick=()=>{const s=[...sel].filter(x=>seen.has(x)||!C.SPORTS.some(y=>y.id===x));const r=ROLES.map(x=>x[0]).filter(x=>roles.has(x));save(r,s);push();close();opt.onDone&&opt.onDone(get())};
    }
    const sk=document.getElementById("pSkip");if(sk)sk.onclick=()=>{LS("refHub:setup","skip");close();document.dispatchEvent(new CustomEvent("prof:change",{detail:get()}))};
    const cc=document.getElementById("pCancel");if(cc)cc.onclick=close;
    d.onclick=e=>{if(e.target===d&&!opt.first)close()};
    const f=d.querySelector(".pl button");if(f)setTimeout(()=>f.focus({preventScroll:true}),0);
  }
  render();d.hidden=false;document.body.style.overflow="hidden";
}
window.Prof={ROLES,GROUPS,groupOf,baseOf,isOly,isWinter,get,save,push,open,catalog,setCatalog:c=>{CAT=c}};
})();
