/* 運動訓練中心：共用練習程式（下半：首頁、出題、影片、戰術板）。改這裡會套用到所有練習頁。
   頁面可用 MODE_HOOKS（自訂模式）與 EXTRA_SECTIONS（額外畫面）擴充。 */
/* ===================== 共用狀態、題庫組裝、規則 ===================== */
/* 各運動內容包須提供：SPORT、SCEN、SIGNALS、FIGS、IMGQ、CLIPS、RULES */
const S=SPORT;
const GL=(typeof GLOSSARY!=="undefined")?GLOSSARY:[];
const TAC=(typeof TACTICS!=="undefined")?TACTICS:[];
let selCats=new Set(S.cats), qCount=10;
let deck=[], idx=0, correct=0, answered=false, log=[], mode=null, tId=null, tLeft=0;
const store={
  get(k,d){try{const v=localStorage.getItem(S.storeKey+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem(S.storeKey+k,JSON.stringify(v));localStorage.setItem("refHub:"+S.id,JSON.stringify({wrong:mem.wrong.length,best:mem.best,name:document.title,key:S.storeKey}))}catch(e){}}
};
let mem={best:store.get("best",{}),wrong:store.get("wrong",[]),hits:store.get("wrongHits",{}),at:store.get("wrongAt",{}),rm:store.get("wrongRm",{}),daily:store.get("daily",{last:"",streak:0,best:0})};
if(Array.isArray(mem.rm))mem.rm={};
/* 錯題本：答錯加入；之後連續答對 2 次才移出。加入／移出時間記在 wrongAt／wrongRm，雲端同步時以最後一次為準 */
const WRONG_NEED=2;
function wrongAdd(k){if(!mem.wrong.includes(k))mem.wrong.push(k);mem.hits[k]=0;mem.at[k]=Date.now();delete mem.rm[k]}
function wrongDrop(keys){const t=Date.now();keys.forEach(k=>{delete mem.hits[k];delete mem.at[k];mem.rm[k]=t});mem.wrong=mem.wrong.filter(x=>!keys.includes(x));
  const e=Object.entries(mem.rm);if(e.length>800)mem.rm=Object.fromEntries(e.sort((x,y)=>y[1]-x[1]).slice(0,800))}
/* 教練指派的作業：網址帶 &hw=團隊.作業，做完自動把成績交給團隊（要登入） */
const HW=(()=>{const v=new URLSearchParams(location.search).get("hw"),m=v&&v.match(/^([A-Za-z0-9_-]{1,40})\.([A-Za-z0-9_-]{1,40})$/);return m?{tid:m[1],hid:m[2]}:null})();
async function submitHw(pct,ok,total){
  const el=$("#resMsg"),say=t=>{el.textContent+=" "+t};
  try{
    if(!window.RH||!RH.ready){say("📝 這頁沒有連上帳號系統，作業成績沒有送出。");return}
    await RH.ready; if(!RH.user){say("📝 要先用 Google 登入（電腦在右下角，手機在下方「我的」），作業成績才能交給教練。");return}
    const F=RH.fb,ref=F.doc(F.db,"teams",HW.tid,"hw",HW.hid,"done",RH.user.uid);
    const old=await F.getDoc(ref),o=old.exists()?old.data():null,tries=((o&&o.tries)||0)+1;
    const best=o&&o.score>pct?{score:o.score,correct:o.correct,total:o.total}:{score:pct,correct:ok,total};
    await F.setDoc(ref,{...best,tries,at:F.serverTimestamp(),displayName:RH.user.displayName||""});
    say(`📝 作業已交給教練（第 ${tries} 次，最佳 ${best.score}%）。`);
    if(window.navBadgeRefresh)navBadgeRefresh();
  }catch(e){console.warn(e);say("📝 作業送出失敗："+(e.code||e.message)+"，請確認你還在這個團隊。")}
}
function wrongSave(){store.set("wrongHits",mem.hits);store.set("wrongAt",mem.at);store.set("wrongRm",mem.rm);store.set("wrong",mem.wrong)}
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[<>&]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;"}[c]));

/* 圖片題中的手勢圖：每個 FIGS 自動成為一題 */
Object.entries(FIGS).forEach(([name,svg])=>{
  const others=typeof sigOthers==="function"?sigOthers(name):shuffle(SIGNALS.map(s=>s[1]).filter(n=>n!==name)).slice(0,3);
  IMGQ.push({key:"fig:"+name,svg,q:"圖中裁判的手勢代表什麼？",opts:[name,...others],exp:"這是「"+name+"」的手勢："+((SIGNALS.find(s=>s[1]===name)||["",""])[0])+"。",art:S.sigArt});
});
function sigQ(){
  return SIGNALS.map(([d,m])=>{
    const others=typeof sigOthers==="function"?sigOthers(m):shuffle(SIGNALS.filter(s=>s[1]!==m)).slice(0,3).map(s=>s[1]);
    return {cat:"手勢",q:"裁判做出這個手勢：「"+d+"」。代表什麼？",opts:[m,...others],exp:"「"+d+"」＝"+m+"。",key:"sig:"+m,art:S.sigArt};
  });
}
const keyOf=q=>q.key||q.q;
const scenPool=cats=>SCEN.filter(q=>!cats||cats.includes(q.cat)).map(q=>({...q,key:q.q}));
const imgPool=()=>IMGQ.map(q=>({...q,cat:"圖片判讀"}));
const clipPool=()=>CLIPS.map(q=>({...q,cat:"動畫片段"}));
function glossQ(){
  const out=[];
  GL.forEach(g=>{
    const same=GL.filter(x=>x!==g&&x.cat===g.cat), other=GL.filter(x=>x!==g&&x.cat!==g.cat);
    const pick=n=>shuffle(same).concat(shuffle(other)).slice(0,n);
    out.push({cat:"術語",key:"gl:"+g.t,q:"「"+g.t+(g.en?"（"+g.en+"）":"")+"」是什麼意思？",opts:[g.d,...pick(3).map(x=>x.d)],exp:"「"+g.t+"」："+g.d+(g.x?"<br>"+g.x:"")});
    out.push({cat:"術語",key:"glr:"+g.t,q:"下面描述的是哪一個術語？\n"+g.d,opts:[g.t,...pick(3).map(x=>x.t)],exp:"這是「"+g.t+(g.en?"（"+g.en+"）":"")+"」。"+(g.x?"<br>"+g.x:"")});
  });
  return out;
}
function tacQ(){
  return TAC.filter(t=>t.c).map(t=>({cat:"戰術動畫",key:"tac:"+t.name,c:t.c,q:"看完這段動畫，這是哪一種戰術或打法？",
    opts:[t.name,...shuffle(TAC.filter(x=>x!==t)).slice(0,3).map(x=>x.name)],exp:"<b>"+t.name+(t.en?"（"+t.en+"）":"")+"</b>："+t.desc+(t.key?"<br>重點："+t.key:""),art:t.art}));
}
const allPool=()=>[...scenPool(),...sigQ(),...imgPool(),...clipPool(),...glossQ(),...tacQ(),...(typeof passQ==="function"?passQ():[])];
/* 難度：題目可自帶 lv:"basic"|"adv"；沒標的依類型自動分（手勢、術語、圖片＝基礎；動畫、判例、新規則、長情境＝進階） */
const LV_NAMES={all:"全部",basic:"基礎",adv:"進階"};
let lvSel=store.get("lv","all");
const ADV_CAT=/進階|判例|解釋|新規|新制|規程|國際規定|職棒|讀防守|臨場|數據|戰術/;
function lvOf(q){
  if(q.lv)return q.lv;
  if(q.c||q.after)return "adv";
  if(/^(sig|fig|gl|glr):/.test(q.key||""))return "basic";
  if(q.cat==="圖片判讀")return "basic";
  if(ADV_CAT.test(q.cat||""))return "adv";
  return lvAdvScen().has(q.q)?"adv":"basic";
}
/* 情境題依「題目＋解說長度＋引用條文數」排序，最複雜的 40% 算進階 */
let _lvAdv=null;
function lvAdvScen(){
  if(_lvAdv)return _lvAdv;
  const sc=q=>String(q.q).length+String(q.exp||"").length*.6+((q.art||[]).length*25);
  const r=SCEN.filter(q=>!q.lv&&!ADV_CAT.test(q.cat||"")).sort((a,b)=>sc(b)-sc(a));
  return _lvAdv=new Set(r.slice(0,Math.round(r.length*.4)).map(q=>q.q));
}
/* 題目改版後，舊的錯題已不存在：載入時清掉，錯題數才準 */
function pruneWrong(){
  const keys=new Set(allPool().map(keyOf)), before=mem.wrong.length;
  mem.wrong=mem.wrong.filter(k=>keys.has(k));
  [mem.hits,mem.at].forEach(o=>Object.keys(o).forEach(k=>{if(!mem.wrong.includes(k))delete o[k]}));
  if(mem.wrong.length!==before)store.set("wrong",mem.wrong);
}

/* 規則依據 */
function artsOf(q){return q.art||(S.artKey&&S.artKey[q.key])||[]}
function ruleBlock(q){
  const arts=artsOf(q); if(!arts.length)return "";
  return `<div class="rules"><div class="rh">📖 規則依據</div>`+arts.map(a=>{const r=RULES[a];return r?`<details><summary>${S.artLabel(a)}　${r.t}</summary><ul>${r.s.map(x=>`<li>${x}</li>`).join("")}</ul></details>`:""}).join("")+
  `<div class="kbd">以上為條文重點整理，非官方原文。${S.docsInline}</div></div>`;
}
function renderRules(filter=""){
  const f=filter.trim();
  const list=Object.entries(RULES).filter(([a,r])=>!f||(S.artLabel(a)+r.t+r.s.join("")).includes(f));
  $("#ruleList").innerHTML=list.length?list.map(([a,r])=>`<details class="rcard"${f?" open":""}><summary><b>${S.artLabel(a)}</b>　${r.t}</summary><ul>${r.s.map(x=>`<li>${x}</li>`).join("")}</ul></details>`).join(""):`<p class="kbd">找不到符合的條文。</p>`;
}

/* ===================== 學習頁（術語與戰術） ===================== */
/* 通用戰術動畫播放器：暫停／繼續、拖曳進度、慢速播放 */
function tacPlayer(c,svg,cap,box){
  const P={t:0,playing:false,last:0,raf:0,speed:+(localStorage.getItem("tacSpeed")||1)||1};
  box.innerHTML=`<div class="ctrl" style="margin-top:6px"><button class="btn sm" data-a="pp">▶ 播放</button><input type="range" data-a="sc" min="0" max="${c.dur}" step="0.01" value="0" style="flex:1;min-width:120px"><span class="kbd" data-a="tl"></span></div>
    <div class="row" style="margin:10px 0 16px;row-gap:10px"><span class="kbd">速度</span>${[1,0.75,0.5,0.25].map(s=>`<button class="chip ${s===P.speed?"on":""}" data-s="${s}">${s===1?"正常":s+"×"}</button>`).join("")}</div>`;
  const pp=box.querySelector('[data-a="pp"]'),sc=box.querySelector('[data-a="sc"]'),tl=box.querySelector('[data-a="tl"]');
  const draw=()=>{svg.innerHTML=drawScene(c,P.t);const k=(c.caps||[]).filter(k=>P.t>=k[0]&&P.t<=k[1]).pop();if(cap)cap.textContent=k?k[2]:"";
    sc.value=P.t;tl.textContent=P.t.toFixed(1)+" / "+c.dur.toFixed(1)+" 秒";pp.textContent=P.playing?"❚❚ 暫停":(P.t>=c.dur?"↺ 重播":(P.t>0?"▶ 繼續":"▶ 播放"))};
  const step=now=>{if(!P.playing)return;P.t=Math.min(c.dur,P.t+(now-P.last)/1000*P.speed);P.last=now;if(P.t>=c.dur)P.playing=false;draw();if(P.playing)P.raf=requestAnimationFrame(step)};
  P.stop=()=>{P.playing=false;cancelAnimationFrame(P.raf)};
  P.toggle=()=>{if(P.playing){P.stop();draw();return}if(P.t>=c.dur)P.t=0;P.playing=true;P.last=performance.now();draw();P.raf=requestAnimationFrame(step)};
  pp.onclick=P.toggle;
  sc.oninput=e=>{P.stop();P.t=+e.target.value;draw()};
  box.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{P.speed=+b.dataset.s;try{localStorage.setItem("tacSpeed",P.speed)}catch(e){}
    box.querySelectorAll("[data-s]").forEach(x=>x.classList.toggle("on",x===b))});
  draw();return P;
}
/* 3D 戰術觀看（SPORT.three 有設定才顯示按鈕；tac3d.js 按下時才載入） */
const HAS3D=!!S.three;
function open3D(c,meta){if(!c||!S.three)return;const go=()=>{const B=S.bg[S.three.bg||"full"]||S.bg[c.bg];
  Tac3D.open(c,Object.assign({cfg:Object.assign({tex:B.svg,vb:B.vb},S.three),vb:(S.bg[c.bg]||B).vb},meta||{}))};
  if(window.Tac3D)return go();const sc=document.createElement("script");sc.src="tac3d.js";sc.onload=go;document.head.appendChild(sc)}
const btn3D=(attr)=>HAS3D?`<button class="btn sm ghost" ${attr}>🧊 3D 觀看</button>`:"";
let LT="gl",LV="全部"; const MINI=[];
function stopMini(){MINI.forEach(m=>m.stop());MINI.length=0}
function playMini(i){
  const t=TAC[i]; if(!t||!t.c)return;
  const P=tacPlayer(t.c,document.getElementById("tsvg"+i),document.getElementById("tcap"+i),document.getElementById("tctl"+i));
  MINI.push(P); P.toggle();
}
function renderLearn(){
  stopMini();
  const f=$("#learnSearch").value.trim();
  const tabs=[["gl","📚 術語"],["tac","🧠 戰術"]].filter(([k])=>k==="gl"?GL.length:TAC.length);
  $("#learnTabs").innerHTML=tabs.map(([k,n])=>`<button class="chip ${k===LT?"on":""}" data-t="${k}">${n}</button>`).join("");
  document.querySelectorAll("#learnTabs .chip").forEach(b=>b.onclick=()=>{LT=b.dataset.t;renderLearn()});
  if(LT==="gl"){
    const list=GL.filter(g=>!f||(g.t+(g.en||"")+g.d+(g.x||"")).toLowerCase().includes(f.toLowerCase()));
    const cats=[...new Set(list.map(g=>g.cat))];
    $("#learnList").innerHTML=list.length?cats.map(c=>`<div class="gl-cat">${c}</div>`+list.filter(g=>g.cat===c).map(g=>`<div class="gl"><b>${g.t}</b>${g.en?`<span class="en">${g.en}</span>`:""}<p>${g.d}</p>${g.x?`<p class="kbd">${g.x}</p>`:""}</div>`).join("")).join(""):`<p class="kbd">找不到符合的術語。</p>`;
  }else{
    const lvOf=t=>t.mine?"我的":(t.lv||"基礎"), lvs=["全部",...["基礎","進階","我的"].filter(l=>TAC.some(t=>lvOf(t)===l))];
    const idxs=TAC.map((t,i)=>i).filter(i=>(LV==="全部"||lvOf(TAC[i])===LV)&&(!f||(TAC[i].name+(TAC[i].en||"")+TAC[i].desc).includes(f)));
    $("#learnList").innerHTML=(lvs.length>2?`<div class="row" style="margin-bottom:10px">${lvs.map(l=>`<button class="chip ${l===LV?"on":""}" data-lv="${l}">${l}</button>`).join("")}</div>`:"")+(idxs.length?idxs.map(i=>{const t=TAC[i];return `<div class="tac"><h4>${t.name}${t.mine?`<span class="mine">我的</span>`:t.lv==="進階"?`<span class="mine" style="background:#7c3aed">進階</span>`:""}${t.en?` <span class="kbd">${t.en}</span>`:""}</h4><p style="margin:0">${t.desc}</p>${t.steps?`<ol>${t.steps.map(x=>`<li>${x}</li>`).join("")}</ol>`:""}${t.key?`<p class="kbd" style="margin:6px 0 0">重點：${t.key}</p>`:""}${t.c?`<svg id="tsvg${i}" viewBox="${S.bg[t.c.bg].vb}">${drawScene(t.c,0)}</svg><div class="cap" id="tcap${i}"></div><div id="tctl${i}"><button class="btn sm" data-p="${i}">▶ 播放動畫</button> ${btn3D(`data-p3="${i}"`)}</div>`:""}</div>`}).join(""):`<p class="kbd">找不到符合的戰術。</p>`);
    document.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>{LV=b.dataset.lv;renderLearn()});
    document.querySelectorAll("[data-p3]").forEach(b=>b.onclick=()=>{const t=TAC[+b.dataset.p3];if(t&&t.c)open3D(t.c,{title:String(t.name).replace(/<[^>]*>/g,""),desc:String(t.key?"重點："+t.key:"").replace(/<[^>]*>/g,"")})});
    document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>playMini(+b.dataset.p));
  }
}
$("#learnSearch").oninput=renderLearn;
$("#learnBack").onclick=()=>{stopMini();renderHome();show("home")};

/* ===================== 首頁 ===================== */
/* 每日 10 題：最多 5 題錯題＋其他隨機題，每天完成一次累積連續天數 */
const dayStr=d=>{d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function dailyStreak(){const D=mem.daily,y=new Date();y.setDate(y.getDate()-1);return (D.last===dayStr()||D.last===dayStr(y))?D.streak:0}
function dailyCard(){
  const D=mem.daily,done=D.last===dayStr(),st=dailyStreak();
  return `<button class="mode daily" data-m="daily"><div class="ic">🔥</div><h3>每日 10 題</h3><p>${done?"今天已完成，明天再來保持連續紀錄！也可以再練一次。":"每天花 3 分鐘：錯題優先，再加上隨機題目。"}</p><div class="best">${st?`已連續 ${st} 天`:"今天開始第 1 天"}${D.best>1?`　最長 ${D.best} 天`:""}</div></button>`;
}
/* 模擬考：像正式筆試，中途不給答案，交卷才看分數、各類別弱點與解說。
   各運動、各級的題數、時間、及格線照協會實施計畫（EXAM_CFG，陣列依序為 C、B、A 級）；協會沒公告的用 EXAM_DEF，並在畫面上註明。
   越高級進階題比例越高；英文術語題來自頁面的 EN_TERMS：[英文, 中文] */
let examEnd=0,examTotal=0,eId=null;
const EXAM_DEF={n:[50,50,50],min:[40,40,40],pass:[70,80,85],src:"這項運動的協會沒有公告筆試題數與時間，暫用預設：50 題、40 分鐘，及格 70／80／85 分（多數協會 C／B／A 級的標準）。"};
const BB_SRC="依籃協 114 年裁判資格檢定實施計畫：C／B／A 級筆試都是 25 題（每題 4 分），A 級含英文試題 2 題，及格 70／80／85 分。作答時間協會沒有公告，暫定 50 分鐘（一節課）。";
const FB_SRC="依足協 115 年裁判資格檢定實施計畫：C／B／A 級及格 70／75／80 分，學科包含規則筆試、影片判例與越位影片測驗。題數與時間沒有公告，暫定 50 題、40 分鐘（影片測驗這裡改用文字與圖片題）。";
const EXAM_CFG={
  "basketball":{n:[25,25,25],min:[50,50,50],en:[0,0,2],src:BB_SRC},
  "basketball3x3":{n:[25,25,25],min:[50,50,50],en:[0,0,2],src:"3x3 裁判由籃協辦理，比照"+BB_SRC.replace("依","")},
  "volleyball":{min:[50,60,60],en:[4,4,4],src:"依排協 114 年裁判資格檢定實施計畫：C 級筆試排 08:30–09:20（50 分鐘），B、A 級 14:00–15:00（60 分鐘），及格 70／80／85 分；題型含是非、選擇、填充、問答與排球術語英翻中。題數沒有公告，暫定 50 題（這裡都改成選擇題）。"},
  "football":{pass:[70,75,80],src:FB_SRC},
  "futsal":{pass:[70,75,80],src:FB_SRC.replace("足協","足協（五人制裁判也由足協辦理）")},
  "pickleball":{min:[50,50,50],src:"依匹克球總會丙級裁判講習會計畫：學科檢定測驗排一節 50 分鐘，學、術科都要 70 分。題數沒有公告，暫定 50 題。總會的丙／乙／甲級對應這裡的 C／B／A 級。"},
  "coach-basketball":{src:"依籃協 114 年教練資格檢定實施計畫：及格 70／80／85 分，C 級學科占 70%、術科 30%；筆試題數與時間沒有公告，暫用預設 50 題、40 分鐘。"},
  "athletic-trainer":{one:true,n:[50,50,50],min:[50,50,50],pass:[60,60,60],src:"依 114 年度運動防護員資格檢定簡章：筆試分基礎科學、專業科學兩科，每科 100 分鐘、60 分及格（題數沒有公告）。這裡把兩科混在一起：50 題、50 分鐘，60 分及格。"},
  "strength-coach":{one:true,src:"台灣沒有政府核發的體能教練證照，所以模擬考不分級：50 題、40 分鐘，70 分及格，基礎與進階題各半。"},
  "exam-common":{src:"共同科目不會單獨考，題目會混在各協會的教練、裁判筆試裡。這裡用預設：50 題、40 分鐘，及格 70／80／85 分。"},
};
/* 台灣沒有裁判證照考試的運動（沒有協會或協會不辦資格檢定）：模擬考不分級，只有一種 */
const NO_LV=/^(teqball|footvolley|air-volleyball|kickball|lele-baseball|lele-football|sandpaper|para-goalball|para-blind-football|coach-para-goalball|coach-para-blind-football|ultimate|cupstacking|freeride|americanfootball|beachtennis)$/.test(S.id)||/^player-/.test(S.id)||!!(EXAM_CFG[S.id]||{}).one;
const EXAM_LV=NO_LV?{exam:{lv:"-",i:0,basic:.5}}:{exam:{lv:"C",i:0,basic:.7},examB:{lv:"B",i:1,basic:.5},examA:{lv:"A",i:2,basic:.3}};
const isEx=id=>!!EXAM_LV[id];
const exName=id=>NO_LV?"模擬考":"模擬考・"+EXAM_LV[id].lv+" 級";
const EN=(typeof EN_TERMS!=="undefined")?EN_TERMS:[];
/* 這頁、這一級的考試設定 */
function exCfg(id){const C={...EXAM_DEF,...(EXAM_CFG[S.id]||{}),...(NO_LV&&!(EXAM_CFG[S.id]||{}).one?{src:"這項運動在台灣沒有裁判證照考試，所以模擬考不分級：50 題、40 分鐘，70 分及格，基礎與進階題各半。"}:{})},i=EXAM_LV[id].i;
  let avail=0;try{avail=allPool().filter(q=>!q.c).length}catch(e){}
  let en=EN.length>=4?(C.en?C.en[i]:(i===2||(typeof EN_ALL!=="undefined"&&EN_ALL)?Math.round(C.n[i]*.08):0)):0;
  const n=Math.min(C.n[i],avail+en);
  return {n,min:C.min[i],pass:C.pass[i],en,short:n<C.n[i],full:C.n[i],src:C.src}}
function enQ(){return EN.map(([e,z])=>({cat:"英文術語",key:"en:"+e,lv:"adv",q:`「${e}」的中文是？`,opts:[z,...shuffle(EN.filter(x=>x[1]!==z)).slice(0,3).map(x=>x[1])],exp:`${e}＝${z}。`}))}
function examPool(id){
  const L0=EXAM_LV[id],K=exCfg(id);
  const en=shuffle(enQ()).slice(0,K.en), max=K.n-en.length;
  const all=allPool().filter(q=>!q.c),nb=Math.round(Math.min(max,all.length)*L0.basic);
  /* 先依基礎／進階比例挑，再各類別平均 */
  const pick=(arr,n)=>{const by={};arr.forEach(q=>{(by[q.cat]=by[q.cat]||[]).push(q)});const L=Object.values(by).map(shuffle),out=[];
    while(out.length<n&&L.some(l=>l.length))L.forEach(l=>{if(l.length&&out.length<n)out.push(l.pop())});return out};
  const B=all.filter(q=>lvOf(q)==="basic"),A=all.filter(q=>lvOf(q)!=="basic");
  let out=pick(B,nb);out=out.concat(pick(A,max-out.length));
  if(out.length<max){const k=new Set(out.map(keyOf));out=out.concat(pick(all.filter(q=>!k.has(keyOf(q))),max-out.length))}
  return shuffle(out.concat(en));
}
function examCard(){
  let n=0;try{n=allPool().filter(q=>!q.c).length}catch(e){return ""} /* 題庫還沒載入完（第一次 renderHome）先不顯示 */
  if(n<20)return `<div class="mode daily exam few"><div class="ic">🌱</div><h3>題目累積中</h3><p>這項運動目前有 ${n} 題，累積到 20 題以上才開放模擬考。發現題目有錯，請按題目下方的 🚩 回報。</p></div>`;
  const H=store.get("exam",[]);
  const btn=id=>{const L=EXAM_LV[id],K=exCfg(id),h=H.filter(x=>(x.lv||"C")===L.lv),last=h[0];
    return `<button class="exlv" data-m="${id}"><b>${NO_LV?"開始考試":L.lv+" 級"}</b><small>${K.n} 題・${K.min} 分鐘</small><small>${K.pass} 分及格${K.en?`・含英文 ${K.en} 題`:""}</small><small>${last?`上次 ${last.pct}${last.pct>=K.pass?" ✓":""}・最佳 ${Math.max(...h.map(x=>x.pct))}`:"還沒考過"}</small></button>`};
  const K=exCfg("exam");
  return `<div class="mode daily exam"><div class="ic">📝</div><h3>模擬考</h3><p>${NO_LV?"綜合測驗：各類別平均出題，中途不給答案，交卷才看分數與弱點分析。":"考照筆試練習：題數、時間、及格線照協會規定，各類別平均出題，交卷才看答案與弱點分析。級數越高，進階題越多。"}</p><div class="exlvs">${Object.keys(EXAM_LV).map(btn).join("")}</div><p class="kbd" style="margin-top:8px;font-size:.78rem">📋 ${esc(K.src)}${K.short?`　（本頁題庫目前只有 ${K.n} 題可出，少於 ${K.full} 題）`:""}</p></div>`;
}
function examTick(){const t=$("#timer"),s=Math.max(0,Math.round((examEnd-Date.now())/1000));
  t.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");t.classList.toggle("low",s<=60);
  if(s<=0){clearInterval(eId);eId=null;finish()}}
/* ===================== 📖 讀書模式 ===================== */
/* 依類別：先讀相關條文重點，再看重點卡（題目＋答案＋解說，可翻面）；讀完一類再測驗那一類 */
let STUDY_CAT=null;
const studyMem=()=>store.get("study",{});
function studyCats(){
  const c=[...new Set(SCEN.map(q=>q.cat))].map(cat=>({cat,qs:SCEN.filter(q=>q.cat===cat)}));
  if(SIGNALS.length)c.push({cat:"手勢",sig:true,qs:SIGNALS.map(([d,m])=>({q:d,ans:m,key:"sig:"+m}))});
  if(GL.length)c.push({cat:"術語",gl:true,qs:GL.map(g=>({q:g.t+(g.en?"（"+g.en+"）":""),ans:g.d,exp:g.x||"",key:"gl:"+g.t}))});
  return c;
}
const studyKey=q=>q.key||q.q;
function studyCard(){
  const C=studyCats(),M=studyMem(),all=C.reduce((n,c)=>n+c.qs.length,0),done=C.reduce((n,c)=>n+c.qs.filter(q=>M[studyKey(q)]).length,0);
  if(!all)return "";
  return `<button class="mode daily study" data-m="study"><div class="ic">📖</div><h3>讀書模式</h3><p>不考試，先讀懂：分類讀條文重點，再翻重點卡看「情境→判決→為什麼」。</p><div class="best">已讀懂 ${done} / ${all} 張</div></button>`;
}
function openStudy(){
  if(!$("#study")){$("#home").insertAdjacentHTML("afterend",`<section id="study" class="hidden">
    <div class="row" style="justify-content:space-between;margin-bottom:10px"><button class="btn ghost sm" id="studyBack">← 回練習首頁</button><span class="kbd" id="studyProg"></span></div>
    <div class="row" id="studyCats" style="margin-bottom:12px"></div><div id="studyBody"></div></section>`);
    $("#studyBack").onclick=()=>{renderHome();show("home")}}
  const C=studyCats();if(!STUDY_CAT||!C.some(c=>c.cat===STUDY_CAT))STUDY_CAT=C[0].cat;
  renderStudy();show("study");
}
function renderStudy(){
  const C=studyCats(),M=studyMem(),c=C.find(x=>x.cat===STUDY_CAT);
  const cnt=x=>x.qs.filter(q=>M[studyKey(q)]).length;
  $("#studyCats").innerHTML=C.map(x=>`<button class="chip ${x.cat===STUDY_CAT?"on":""}" data-c="${esc(x.cat)}">${esc(x.cat)} ${cnt(x)}/${x.qs.length}</button>`).join("");
  $("#studyCats").querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{STUDY_CAT=b.dataset.c;renderStudy();window.scrollTo(0,0)});
  const all=C.reduce((n,x)=>n+x.qs.length,0),done=C.reduce((n,x)=>n+cnt(x),0);
  $("#studyProg").textContent=`全部已讀懂 ${done} / ${all}`;
  /* 這一類相關的條文 */
  const arts=[...new Set(c.qs.flatMap(q=>artsOf(q)))].filter(a=>RULES[a]);
  let h=arts.length?`<div class="card" style="margin-bottom:12px"><div class="label" style="margin-top:0">📚 先讀：這一類的條文重點（${arts.length} 條）</div>`+
    arts.map(a=>{const r=RULES[a];return `<details class="rcard"><summary><b>${S.artLabel(a)}</b>　${r.t}</summary><ul>${r.s.map(x=>`<li>${x}</li>`).join("")}</ul></details>`}).join("")+`</div>`:"";
  h+=`<div class="label">🃏 重點卡：先自己想答案，再點「看答案」（${cnt(c)}/${c.qs.length} 已讀懂）</div><div class="scards">`+c.qs.map((q,i)=>{
    const k=studyKey(q),ok=!!M[k],ans=q.ans||q.opts[0];
    return `<div class="scard ${ok?"ok":""}" data-i="${i}"><div class="sq">${c.sig?"裁判做出這個手勢："+esc(q.q):esc(q.q).replace(/\n/g,"<br>")}</div>
      <div class="sa hidden"><div class="sans">${c.sig?"代表：":c.gl?"意思：":"判決："}<b>${esc(ans)}</b></div>${q.exp?`<div class="kbd">${q.exp}</div>`:""}${c.sig||c.gl?"":ruleBlock(q)}</div>
      <div class="row" style="margin-top:8px"><button class="chip sflip">👀 看答案</button><button class="chip sok ${ok?"on":""}">${ok?"✓ 已讀懂":"我懂了"}</button></div></div>`}).join("")+`</div>`;
  const quiz=c.sig?S.modes.find(m=>m.kind==="sig"):c.gl?S.modes.find(m=>m.kind==="gloss"):S.modes.find(m=>m.kind==="scen");
  if(quiz)h+=`<div class="row" style="margin-top:14px"><button class="btn" id="studyQuiz">讀完了，測驗「${esc(c.cat)}」→</button></div>`;
  $("#studyBody").innerHTML=h;
  $("#studyBody").querySelectorAll(".scard").forEach(el=>{const q=c.qs[+el.dataset.i],k=studyKey(q);
    el.querySelector(".sflip").onclick=()=>{const a=el.querySelector(".sa");a.classList.toggle("hidden");el.querySelector(".sflip").textContent=a.classList.contains("hidden")?"👀 看答案":"🙈 蓋起來"};
    el.querySelector(".sok").onclick=()=>{const m=studyMem();if(m[k])delete m[k];else m[k]=1;store.set("study",m);
      const on=!!m[k];el.classList.toggle("ok",on);const b=el.querySelector(".sok");b.classList.toggle("on",on);b.textContent=on?"✓ 已讀懂":"我懂了";
      const n=c.qs.filter(x=>m[studyKey(x)]).length;$("#studyCats").querySelector(`[data-c="${CSS.escape(c.cat)}"]`).textContent=`${c.cat} ${n}/${c.qs.length}`}});
  const qb=$("#studyQuiz");if(qb)qb.onclick=()=>{if(!c.sig&&!c.gl&&S.cats.includes(c.cat)){selCats=new Set([c.cat])}start(quiz.id)};
}
function renderHome(){
  $("#modeList").innerHTML=dailyCard()+studyCard()+examCard()+S.modes.map(m=>{
    const b=mem.best[m.id];
    return `<button class="mode" data-m="${m.id}"><div class="ic">${m.ic}</div><h3>${m.name}${m.nw?'<span class="new">新</span>':""}</h3><p>${m.desc}</p>${b!=null&&!["vid","rules","learn","board","tool","sigbook"].includes(m.kind)?`<div class="best">最佳正確率 ${b}%</div>`:""}</button>`;
  }).join("");
  document.querySelectorAll(".mode[data-m],.exlv").forEach(b=>b.onclick=()=>start(b.dataset.m));
  $("#countChips").innerHTML=[10,20,"全部"].map(n=>`<button class="chip ${n===qCount?"on":""}" data-n="${n}">${n}${n==="全部"?"":" 題"}</button>`).join("");
  document.querySelectorAll("#countChips .chip").forEach(c=>c.onclick=()=>{qCount=c.dataset.n==="全部"?"全部":+c.dataset.n;renderHome()});
  $("#catChips").innerHTML=S.cats.map(c=>`<button class="chip ${selCats.has(c)?"on":""}" data-c="${c}">${c}</button>`).join("");
  document.querySelectorAll("#catChips .chip").forEach(c=>c.onclick=()=>{
    const k=c.dataset.c; if(selCats.has(k)){if(selCats.size>1)selCats.delete(k)}else selCats.add(k); renderHome();});
  if(!$("#lvChips")){const c=$("#countChips");c.insertAdjacentHTML("afterend",`<div class="label">難度</div><div class="row" id="lvChips"></div>`)}
  $("#lvChips").innerHTML=Object.entries(LV_NAMES).map(([k,n])=>`<button class="chip ${k===lvSel?"on":""}" data-lv="${k}">${n}</button>`).join("")+`<span class="kbd">基礎：手勢、術語、圖片與短情境；進階：判例、新規則、動畫與複雜情境</span>`;
  document.querySelectorAll("#lvChips .chip").forEach(c=>c.onclick=()=>{lvSel=c.dataset.lv;store.set("lv",lvSel);renderHome()});
  if(!$("#quickBar")){$("#modeList").insertAdjacentHTML("beforebegin",`<div id="quickBar"><button id="qbWrong"></button><button id="qbSet">⚙️ 題數・類別・難度</button></div>`);
    $("#qbWrong").onclick=()=>{if(mem.wrong.length)start("review");else $("#wrongCount").scrollIntoView({behavior:"smooth",block:"center"})};
    $("#qbSet").onclick=()=>$("#countChips").scrollIntoView({behavior:"smooth",block:"start"})}
  $("#qbWrong").textContent=mem.wrong.length?`📒 練習錯題（${mem.wrong.length}）`:"📒 錯題本（0）";$("#qbWrong").classList.toggle("has",!!mem.wrong.length);
  $("#wrongCount").textContent=`目前有 ${mem.wrong.length} 題錯題（連續答對 ${WRONG_NEED} 次才會移出）`;
  $("#reviewBtn").style.opacity=mem.wrong.length?1:.4;
}
$("#reviewBtn").onclick=()=>{if(mem.wrong.length)start("review")};
$("#clearWrong").onclick=()=>{if(!mem.wrong.length||!confirm("確定清空全部 "+mem.wrong.length+" 題錯題？"))return;wrongDrop([...mem.wrong]);wrongSave();renderHome()};

/* ===================== 出題 ===================== */
function start(id){
  mode=id;
  const m=S.modes.find(x=>x.id===id)||{kind:id==="daily"?"daily":isEx(id)?"exam":"review",name:isEx(id)?exName(id):undefined};
  if(typeof MODE_HOOKS!=="undefined"&&MODE_HOOKS[m.kind]){MODE_HOOKS[m.kind](m);return}
  if(m.kind==="vid"){show("vid");return}
  if(id==="study"){openStudy();return}
  if(m.kind==="rules"){$("#ruleSearch").value="";renderRules();show("rules");return}
  if(m.kind==="board"){openBoard();return}
  if(m.kind==="learn"){LT=m.tab||"gl";$("#learnSearch").value="";renderLearn();show("learn");return}
  let pool;
  if(m.kind==="scen") pool=scenPool([...selCats]);
  else if(m.kind==="cat") pool=scenPool(m.cats);
  else if(m.kind==="sig") pool=sigQ();
  else if(m.kind==="img") pool=imgPool();
  else if(m.kind==="clip") pool=clipPool();
  else if(m.kind==="gloss") pool=glossQ();
  else if(m.kind==="tac") pool=tacQ();
  else if(m.kind==="pass") pool=passQ();
  else if(m.kind==="blitz") pool=allPool().filter(q=>!q.c);
  else if(m.kind==="daily"){
    const all=allPool(), w=shuffle(all.filter(q=>mem.wrong.includes(keyOf(q)))).slice(0,5), wk=new Set(w.map(keyOf));
    pool=[...w,...shuffle(all.filter(q=>!wk.has(keyOf(q))&&!q.c))].slice(0,10);
  }
  else if(m.kind==="exam") pool=examPool(id);
  else pool=allPool().filter(q=>mem.wrong.includes(keyOf(q)));
  if(lvSel!=="all"&&m.kind!=="review"&&m.kind!=="daily"&&m.kind!=="exam"){const f=pool.filter(q=>lvOf(q)===lvSel);if(f.length)pool=f}
  pool=shuffle(pool);
  try{localStorage.setItem("refHub:last",JSON.stringify({page:location.pathname.split("/").pop()||"index.html",title:document.title,mode:id,name:m.name||(id==="daily"?"每日 10 題":"錯題複習"),at:Date.now()}))}catch(e){}
  const n=(qCount==="全部"||m.kind==="review"||m.kind==="daily"||m.kind==="exam")?pool.length:Math.min(qCount,pool.length);
  deck=pool.slice(0,n).map(q=>({...q,order:shuffle(q.opts.map((t,i)=>({t,ok:i===0})))}));
  idx=0;correct=0;log=[];
  show("quiz");
  if(m.kind==="exam"){if(!deck.length){renderHome();show("home");return}examTotal=exCfg(id).min*60;examEnd=Date.now()+examTotal*1000;$("#timer").classList.remove("hidden");eId=setInterval(examTick,1000)}
  renderQ();if(m.kind==="exam")examTick();
}
function show(id){
  document.body.dataset.view=id;
  stopClip(); clearInterval(tId); if(id!=="quiz"&&eId){clearInterval(eId);eId=null} if(id!=="learn"&&typeof stopMini==="function")stopMini();if(id!=="board"&&typeof bdStop==="function")bdStop();
  if(id!=="vid"){const v=$("#vidEl");if(v)v.pause()}
  ["home","quiz","result","vid","rules","learn","board","study",...(typeof EXTRA_SECTIONS!=="undefined"?EXTRA_SECTIONS:[])].forEach(s=>{const el=$("#"+s);if(el)el.classList.toggle("hidden",s!==id)});window.scrollTo(0,0);
}

/* 動畫播放器 */
const P={c:null,t:0,playing:false,speed:1,last:0,raf:0,done:false};
function stopClip(){P.playing=false;cancelAnimationFrame(P.raf);P.c=null}
function clipFrame(){
  if(!P.c)return;
  $("#clipSvg").innerHTML=drawScene(P.c,P.t);
  const cap=(P.c.caps||[]).filter(k=>P.t>=k[0]&&P.t<=k[1]).pop();
  $("#cap").textContent=cap?cap[2]:"";
  $("#scrub").value=P.t;
  $("#tlab").textContent=P.t.toFixed(1)+" / "+P.c.dur.toFixed(1)+" 秒";
  $("#playBtn").textContent=P.playing?"❚❚ 暫停":(P.t>=P.c.dur?"↺ 重播":"▶ 播放");
}
function clipStep(now){
  if(!P.playing)return;
  P.t=Math.min(P.c.dur,P.t+(now-P.last)/1000*P.speed);P.last=now;
  if(P.t>=P.c.dur){P.playing=false;if(!P.done){P.done=true;revealOpts()}}
  clipFrame(); if(P.playing)P.raf=requestAnimationFrame(clipStep);
}
function togglePlay(){
  if(!P.c)return;
  if(P.playing){P.playing=false;clipFrame();return}
  if(P.t>=P.c.dur)P.t=0;
  P.playing=true;P.last=performance.now();P.raf=requestAnimationFrame(clipStep);
}
function revealOpts(){$("#opts").classList.remove("hidden");$("#clipHint").classList.add("hidden")}
function mountClip(c){
  P.c=c;P.t=0;P.done=false;P.playing=false;
  $("#visual").innerHTML=`<svg id="clipSvg" viewBox="${S.bg[c.bg].vb}" xmlns="http://www.w3.org/2000/svg"></svg>
  <div class="cap" id="cap"></div>
  <div class="ctrl"><button class="btn sm" id="playBtn">▶ 播放</button>
   <input type="range" id="scrub" min="0" max="${c.dur}" step="0.01" value="0">
   <span class="kbd" id="tlab"></span></div>
  <div class="row" style="margin-top:8px" id="spd">${[1,0.5,0.25].map(s=>`<button class="chip ${s===P.speed?"on":""}" data-s="${s}">${s===1?"正常":s+"×"}</button>`).join("")}</div>`;
  $("#playBtn").onclick=togglePlay;
  $("#scrub").oninput=e=>{P.playing=false;P.t=+e.target.value;clipFrame()};
  document.querySelectorAll("#spd .chip").forEach(b=>b.onclick=()=>{P.speed=+b.dataset.s;document.querySelectorAll("#spd .chip").forEach(x=>x.classList.toggle("on",x===b))});
  clipFrame(); setTimeout(togglePlay,400);
}
function renderQ(){
  answered=false; clearInterval(tId); stopClip();
  const q=deck[idx];
  $("#progBar").style.width=(idx/deck.length*100)+"%";
  $("#progTxt").textContent=`${idx+1} / ${deck.length}　答對 ${correct}`;
  $("#qTag").textContent=q.cat;
  $("#opts").classList.remove("hidden"); $("#clipHint").classList.add("hidden");
  if(q.c){ mountClip(q.c); $("#opts").classList.add("hidden"); $("#clipHint").classList.remove("hidden"); }
  else if(q.svg) $("#visual").innerHTML=q.svg;
  else if(q.sc!==undefined) $("#visual").innerHTML=`<div class="shotclock"><div class="led">${q.sc}</div></div><div class="kbd" style="text-align:center">${q.scLab||"事件發生時的計時器"}</div>`;
  else $("#visual").innerHTML="";
  $("#qText").innerHTML=esc(q.q).replace(/\n/g,"<br>");
  $("#opts").innerHTML=q.order.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${i+1}</span><span>${o.t}</span></button>`).join("");
  document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>answer(+b.dataset.i));
  $("#exp").classList.add("hidden"); $("#nextBtn").classList.add("hidden");
  const m=S.modes.find(x=>x.id===mode)||{};
  if(m.kind==="blitz"){
    tLeft=10; $("#timer").classList.remove("hidden"); tick();
    tId=setInterval(()=>{tLeft--;tick();if(tLeft<=0){clearInterval(tId);answer(-1)}},1000);
  } else if(!isEx(mode)) $("#timer").classList.add("hidden");
  if(isEx(mode))$("#progTxt").textContent=`${idx+1} / ${deck.length}`;
}
function tick(){const t=$("#timer");t.textContent=tLeft+"s";t.classList.toggle("low",tLeft<=3)}
function answer(i){
  if(answered)return; answered=true; clearInterval(tId);
  const q=deck[idx], ok=i>=0&&q.order[i].ok;
  if(ok)correct++;
  revealOpts(); if(q.after){mountClip(q.after)}
  document.querySelectorAll(".opt").forEach((b,j)=>{
    b.disabled=true;
    if(q.order[j].ok)b.classList.add("right"); else if(j===i)b.classList.add("wrong");
  });
  const right=q.order.find(o=>o.ok).t;
  const k=keyOf(q);let wn="";
  if(isEx(mode)){ /* 模擬考：不顯示對錯，直接下一題 */
    if(!ok)wrongAdd(k);else if(mem.wrong.includes(k)){mem.hits[k]=(mem.hits[k]||0)+1;if(mem.hits[k]>=WRONG_NEED)wrongDrop([k])}
    wrongSave();log.push({q,ok,picked:i>=0?q.order[i].t:"（未作答）",right});
    document.querySelectorAll(".opt").forEach((b,j)=>{if(j===i)b.classList.add("picked")});
    setTimeout(()=>{if(!$("#quiz").classList.contains("hidden")&&deck[idx]===q)next()},220);return}
  if(!ok){const had=mem.wrong.includes(k);wrongAdd(k);wn=had?"錯題本：重新計算，要再連續答對 "+WRONG_NEED+" 次":"已加入錯題本"}
  else if(mem.wrong.includes(k)){mem.hits[k]=(mem.hits[k]||0)+1;
    if(mem.hits[k]>=WRONG_NEED){wrongDrop([k]);wn="✓ 已從錯題本移出"}else wn="錯題本：再答對 "+(WRONG_NEED-mem.hits[k])+" 次就移出"}
  wrongSave();
  $("#exp").innerHTML=(wn?`<div class="kbd" style="margin-bottom:6px">📒 ${wn}</div>`:"")+(ok?`<b class="ok">正確！</b> `:`<b class="no">${i<0?"時間到。":"不對。"}</b> 正確答案：${right}<br>`)+q.exp+(q.after?`<br><span class="kbd">上方正在播放完整戰術。</span>`:q.c?`<br><span class="kbd">可以拖動上方時間軸再看一次關鍵瞬間。</span>`:"")+ruleBlock(q);
  $("#exp").insertAdjacentHTML("beforeend",`<br><button class="fbq" id="fbqBtn">🚩 回報這題有錯</button>`);$("#fbqBtn").onclick=()=>fbReport(q,right);
  $("#exp").classList.remove("hidden"); $("#nextBtn").classList.remove("hidden");
  $("#nextBtn").textContent=idx===deck.length-1?"看結果 →":"下一題 →";
  log.push({q,ok,picked:i>=0?q.order[i].t:"（逾時）",right});
}
$("#nextBtn").onclick=next;
function next(){ if(idx<deck.length-1){idx++;renderQ()} else finish() }
function finish(){
  if(eId){clearInterval(eId);eId=null}
  if(isEx(mode))for(let j=log.length;j<deck.length;j++){const q=deck[j];log.push({q,ok:false,picked:"（未作答）",right:q.order.find(o=>o.ok).t})}
  const pct=Math.round(correct/deck.length*100);
  if(mode!=="review"&&mode!=="daily"&&!isEx(mode)&&(mem.best[mode]==null||pct>mem.best[mode])){mem.best[mode]=pct;store.set("best",mem.best)}
  let dailyMsg="";
  if(mode==="daily"){const D=mem.daily,t=dayStr();
    if(D.last!==t){D.streak=dailyStreak()+1;D.last=t;D.best=Math.max(D.best||0,D.streak);store.set("daily",D);dailyMsg=`🔥 今日完成！已連續 ${D.streak} 天。`}
    else dailyMsg=`今天已經完成過了（連續 ${D.streak} 天）。`}
  $("#resMode").textContent=(S.modes.find(m=>m.id===mode)||{name:mode==="daily"?"每日 10 題":isEx(mode)?exName(mode):"錯題複習"}).name+"　結果";
  $("#resScore").textContent=pct+"%";
  $("#resMsg").textContent=`答對 ${correct} / ${deck.length} 題。`+(pct>=90?"判得很穩，可以挑戰限時模式！":pct>=70?"不錯，再複習錯題就更扎實了。":"先看下面的解說，再練一次。")+(dailyMsg?" "+dailyMsg:"");
  let examMsg="";
  if(isEx(mode)){const L=EXAM_LV[mode],K=exCfg(mode),H=store.get("exam",[]),used=Math.min(examTotal,Math.round((Date.now()-(examEnd-examTotal*1000))/1000));
    H.unshift({pct,n:deck.length,lv:L.lv,at:Date.now()});store.set("exam",H.slice(0,30));const h=H.filter(x=>(x.lv||"C")===L.lv);
    const LN=NO_LV?"":L.lv+" 級 ";examMsg=`${pct>=K.pass?"✅ 達到 "+LN+K.pass+" 分及格線。":"❌ 未達 "+LN+K.pass+" 分及格線，先看下面最弱的類別。"} 用時 ${Math.floor(used/60)} 分 ${used%60} 秒。答錯的題目已收進錯題本。`+(h.length>1?` ${LN}近 ${Math.min(h.length,5)} 次：${h.slice(0,5).map(x=>x.pct).join("、")} 分。`:"")}
  if(examMsg)$("#resMsg").textContent=`答對 ${correct} / ${deck.length} 題。`+examMsg;
  const by={};
  log.forEach(l=>{by[l.q.cat]=by[l.q.cat]||[0,0];by[l.q.cat][1]++;if(l.ok)by[l.q.cat][0]++});
  $("#resTable").innerHTML="<tr><th>類別</th><th>答對</th><th>正確率</th></tr>"+Object.entries(by).sort((a,b)=>isEx(mode)?a[1][0]/a[1][1]-b[1][0]/b[1][1]:0).map(([c,[a,n]])=>`<tr><td>${c}</td><td>${a}/${n}</td><td>${Math.round(a/n*100)}%</td></tr>`).join("");
  const wrong=log.filter(l=>!l.ok);
  $("#resReview").innerHTML=wrong.length?`<div class="label">答錯的題目</div>`+wrong.map(l=>`<details><summary>${l.q.q}</summary>${l.q.svg?`<div class="media">${l.q.svg}</div>`:""}<p>你的答案：${l.picked}<br>正確答案：<b>${l.right}</b></p><p class="kbd">${l.q.exp}</p>${ruleBlock(l.q)}<button class="fbq" data-fbi="${log.indexOf(l)}">🚩 回報這題有錯</button></details>`).join(""):"";
  document.querySelectorAll("#resReview [data-fbi]").forEach(b=>b.onclick=()=>{const l=log[+b.dataset.fbi];fbReport(l.q,l.right)});
  show("result");
  if(HW&&mode===new URLSearchParams(location.search).get("mode"))submitHw(pct,correct,deck.length);
}
$("#againBtn").onclick=()=>isEx(mode)?start(mode):start(mode==="review"&&!mem.wrong.length?S.modes[0].id:mode);
$("#homeBtn").onclick=()=>{renderHome();show("home")};
$("#quitBtn").onclick=()=>{if(isEx(mode)&&log.length&&!confirm("要離開模擬考嗎？這次作答不會計分。"))return;renderHome();show("home")};
$("#rulesBack").onclick=()=>{renderHome();show("home")};
$("#ruleSearch").oninput=e=>renderRules(e.target.value);
document.addEventListener("keydown",e=>{
  if(e.target.matches&&e.target.matches("input,select,textarea"))return;
  if(!$("#quiz").classList.contains("hidden")){
    if(e.key===" "&&P.c){e.preventDefault();togglePlay();return}
    const optsOpen=!$("#opts").classList.contains("hidden");
    if(!answered&&optsOpen&&/^[1-4]$/.test(e.key))answer(+e.key-1);
    else if(answered&&e.key==="Enter"&&!isEx(mode))next();
  }
});

/* 回報題目錯誤（feedback.js） */
function fbReport(q,right){if(window.openFeedback)openFeedback({qkey:keyOf(q),qtext:String(q.q||""),answer:right||(q.opts||[])[0]||""})}
window.fbContext=()=>{if(!$("#quiz").classList.contains("hidden")&&deck[idx]){const q=deck[idx];return answered?{qkey:keyOf(q),qtext:String(q.q||""),answer:(q.opts||[])[0]}:{}}return {}};

/* ===================== 我的比賽影片 ===================== */
const V={key:null,marks:[]};
const fmt=s=>{const m=Math.floor(s/60),r=(s%60).toFixed(1);return m+":"+(r<10?"0":"")+r};
$("#callSel").innerHTML=S.calls.map(c=>`<option>${c}</option>`).join("");
$("#rateChips").innerHTML=[1,0.5,0.25].map(r=>`<button class="chip ${r===1?"on":""}" data-r="${r}">${r===1?"正常":r+"×"}</button>`).join("");
document.querySelectorAll("#rateChips .chip").forEach(b=>b.onclick=()=>{$("#vidEl").playbackRate=+b.dataset.r;document.querySelectorAll("#rateChips .chip").forEach(x=>x.classList.toggle("on",x===b))});
document.querySelectorAll("[data-step]").forEach(b=>b.onclick=()=>{const v=$("#vidEl");v.pause();v.currentTime=Math.max(0,Math.min(v.duration||0,v.currentTime+ +b.dataset.step))});
$("#vidFile").onchange=e=>{
  const f=e.target.files[0]; if(!f)return;
  const v=$("#vidEl"); try{URL.revokeObjectURL(v.src)}catch(_){}
  v.src=URL.createObjectURL(f); v.classList.remove("hidden"); $("#vidTools").classList.remove("hidden");
  const r=document.querySelector("#rateChips .chip.on"); v.playbackRate=r?+r.dataset.r:1;
  V.key="vid:"+f.name+":"+f.size; V.marks=store.get(V.key,[]); renderMarks();
};
$("#markBtn").onclick=()=>{
  const v=$("#vidEl"); if(!V.key)return; v.pause();
  V.marks.push({t:v.currentTime,c:$("#callSel").value,n:$("#callNote").value.trim()});
  V.marks.sort((a,b)=>a.t-b.t); store.set(V.key,V.marks); $("#callNote").value=""; renderMarks();
};
function renderMarks(){
  $("#markList").innerHTML=V.marks.length?V.marks.map((m,i)=>`<div class="mk"><button class="t" data-i="${i}">${fmt(m.t)}</button><span><b>${esc(m.c)}</b>${m.n?"　"+esc(m.n):""}</span><button class="x" data-d="${i}" aria-label="刪除">✕</button></div>`).join(""):`<p class="kbd">還沒有紀錄。看到要判的瞬間，選好判決後按「記錄」。</p>`;
  document.querySelectorAll(".mk .t").forEach(b=>b.onclick=()=>{const v=$("#vidEl");v.currentTime=V.marks[+b.dataset.i].t;v.pause()});
  document.querySelectorAll(".mk .x").forEach(b=>b.onclick=()=>{V.marks.splice(+b.dataset.d,1);store.set(V.key,V.marks);renderMarks()});
}
$("#copyMarks").onclick=async()=>{
  const s=V.marks.map(m=>`${fmt(m.t)}\t${m.c}${m.n?"\t"+m.n:""}`).join("\n");
  try{await navigator.clipboard.writeText(s);$("#copyMsg").textContent="已複製"}catch(e){$("#copyMsg").textContent="瀏覽器不允許複製，請手動選取上方紀錄"}
};
$("#clearMarks").onclick=()=>{if(!V.key)return;V.marks=[];store.set(V.key,[]);renderMarks()};
$("#vidBack").onclick=()=>{renderHome();show("home")};

/* 入口頁會讀取的進度摘要 */
try{localStorage.setItem("refHub:"+S.id,JSON.stringify({wrong:mem.wrong.length,best:mem.best,name:document.title,key:S.storeKey}))}catch(e){}
const _fin=finish;
renderHome();


/* ===================== 自訂戰術板（SPORT.board 有設定才啟用） ===================== */
const BDC=S.board||null;
const BD={list:store.get("myTac",[]),cur:null,f:0,sel:null,drag:null,raf:0};
const BUILTIN_TAC=TAC.slice();
const STEP=1.3, LEAD=0.8;
/* 誰持球：離球最近、距離 18 以內的進攻球員 */
function bdHolder(t,fr){const b=t.ents.find(e=>e.k==="ball");const bp=b&&fr.p[b.id];if(!bp)return null;let h=null,bd=18;
  t.ents.forEach(e=>{if(e.k!=="A")return;const q=fr.p[e.id];if(!q)return;const d=Math.hypot(q[0]-bp[0],q[1]-bp[1]);if(d<bd){bd=d;h=e.id}});return h}
function bdScr(t,i,id){const fr=t.frames[i],pv=t.frames[i-1]||fr,c=fr.p[id],a=pv.p[id]||c;let dx=c[0]-a[0],dy=c[1]-a[1];
  if(Math.hypot(dx,dy)<4){const g=BDC?BDC.goal:[510,150];dx=g[0]-c[0];dy=g[1]-c[1]}
  const d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,cx=c[0]-ux*11,cy=c[1]-uy*11;
  return {x:Math.round(cx-uy*10),y:Math.round(cy+ux*10),x2:Math.round(cx+uy*10),y2:Math.round(cy-ux*10)}}
function bdConv(t){
  const n=t.frames.length, T=i=>i===0?0:LEAD+i*STEP;
  const e=t.ents.map(en=>{
    const p=[];t.frames.forEach((fr,i)=>{const q=fr.p[en.id]||t.frames[0].p[en.id];if(i===0){p.push([0,...q]);if(n>1)p.push([LEAD,...q])}else p.push([T(i),...q])});
    if(p.length===1)p.push([1,...p[0].slice(1)]);
    return {k:en.k,lab:en.lab,p};
  });
  const m=[], bid=(t.ents.find(x=>x.k==="ball")||{}).id, H=t.frames.map(fr=>bdHolder(t,fr));
  t.frames.forEach((fr,i)=>{
    const s0=i===0?0:LEAD+(i-1)*STEP, s1=i===0?LEAD:T(i);
    (fr.scr||[]).forEach(id=>{if(fr.p[id])m.push({t:i===0?0:s0+STEP*.35,te:s1+STEP*.6,k:"line",w:3.5,c:"#ffd166",...bdScr(t,i,id)})});
    if(i===0)return; const pv=t.frames[i-1];
    t.ents.forEach(en=>{const a=pv.p[en.id],b=fr.p[en.id];if(!a||!b||Math.hypot(a[0]-b[0],a[1]-b[1])<7)return;
      if(en.k==="ball"){if(H[i]&&H[i]===H[i-1])return;m.push({t:s0,te:s1+.4,k:"arrow",x:a[0],y:a[1],x2:b[0],y2:b[1],c:"#ffd166"});return}
      const dr=en.k==="A"&&en.id===H[i-1]&&en.id===H[i];
      m.push({t:s0,te:s1+.4,k:"arrow",x:a[0],y:a[1],x2:b[0],y2:b[1],c:dr?"#ffb066":en.k==="A"?"#ffffff":"#9cc3ff"})});
  });
  const dur=(n>1?T(n-1):1)+0.6;
  const caps=t.frames.map((fr,i)=>i===0?[0,LEAD,fr.cap||""]:[LEAD+(i-1)*STEP,T(i),fr.cap||""]).filter(c=>c[2]);
  return {name:t.mine===false?t.name:esc(t.name),en:t.en||"",desc:t.mine===false?t.desc:esc(t.desc||"（自訂戰術）"),key:t.mine===false?(t.key||""):esc(t.key||""),
    mine:t.mine!==false,lv:t.lv,id:t.id,steps:t.frames.map(f=>f.cap).filter(Boolean).map(x=>t.mine===false?x:esc(x)),c:{bg:t.bg,dur,e,caps,m}};
}
/* 內建進階戰術的簡寫格式 → 戰術板格式：每一步只寫有變動的人；"b":"2" 表示球在 2 號手上；防守者沒寫時自動跟著自己的人 */
function bdNorm(a){
  const f0=a.frames[0].p, ents=[];
  Object.keys(f0).forEach(k=>ents.push(k==="b"?{id:"b",k:"ball",lab:""}:k[0]==="x"?{id:k,k:"B",lab:k,g:k.slice(1)}:{id:k,k:"A",lab:k}));
  const goal=BDC.goal, frames=[]; let hold=null;
  a.frames.forEach((fr,i)=>{
    const prev=i?frames[i-1].p:{}, p={};
    ents.forEach(e=>{if(e.k!=="ball")p[e.id]=(fr.p[e.id]||prev[e.id]).slice()});
    ents.forEach(e=>{if(e.k==="B"&&!fr.p[e.id]&&a.follow!==false&&p[e.g]&&i>0&&fr.p[e.g]){const q=p[e.g],dx=goal[0]-q[0],dy=goal[1]-q[1],d=Math.hypot(dx,dy)||1;p[e.id]=[Math.round(q[0]+dx/d*16),Math.round(q[1]+dy/d*16)]}});
    const b=fr.p.b; if(typeof b==="string")hold=b; else if(b){hold=null;p.b=b.slice()}
    if(hold)p.b=[p[hold][0]+7,p[hold][1]+6]; else if(!p.b)p.b=prev.b.slice();
    frames.push({cap:fr.cap||"",p,scr:fr.scr||[]});
  });
  return {id:"adv:"+a.name,name:a.name,en:a.en,desc:a.desc,key:a.key,lv:"進階",mine:false,bg:a.bg||"half",ents,frames,noPass:a.noPass};
}
const ADV_N=(BDC&&typeof TACTICS_ADV!=="undefined")?TACTICS_ADV.map(bdNorm):[];
if(ADV_N.length)BUILTIN_TAC.push(...ADV_N.map(bdConv));
/* 讀防守：動畫停在傳球前一刻，問球該傳給誰 */
function passQ(){
  const out=[];
  [...ADV_N.filter(t=>!t.noPass),...BD.list].forEach(t=>{
    const H=t.frames.map(fr=>bdHolder(t,fr)), lab=id=>(t.ents.find(e=>e.id===id)||{}).lab;
    const full=bdConv(t);
    for(let i=1;i<t.frames.length;i++){
      if(!H[i-1]||!H[i]||H[i]===H[i-1])continue;
      const others=t.ents.filter(e=>e.k==="A"&&e.id!==H[i]&&e.id!==H[i-1]).map(e=>"傳給 "+esc(e.lab)+" 號");
      if(others.length<1)continue;
      const sub=bdConv({...t,frames:t.frames.slice(0,i)}).c;
      out.push({cat:"讀防守・傳球",key:"pass:"+t.id+":"+i,c:sub,after:full.c,
        q:`【${t.name}】動畫停在傳球前一刻。依照這套戰術，${lab(H[i-1])} 號接下來應該把球傳給誰？`,
        opts:["傳給 "+esc(lab(H[i]))+" 號",...shuffle(others).slice(0,3)],
        exp:`<b>${full.name}</b>${t.frames[i].cap?"："+(t.mine===false?t.frames[i].cap:esc(t.frames[i].cap)):""}${full.key?"<br>重點："+full.key:""}`});
    }
  });
  return out;
}
function syncTac(){TAC.length=0;TAC.push(...BUILTIN_TAC,...BD.list.map(bdConv))}
if(BDC)syncTac();
function bdSave(){store.set("myTac",BD.list);syncTac()}
const bdNew=()=>{
  const ents=[],p={};
  BDC.init.forEach(([k,lab,x,y],i)=>{const id="e"+i;ents.push({id,k,lab});p[id]=[x,y]});
  return {id:"t"+Date.now(),name:"",desc:"",key:"",bg:BDC.bgs[0][0],ents,frames:[{cap:"",p}]};
};
const bdCode=t=>"TAC1:"+btoa(unescape(encodeURIComponent(JSON.stringify(t))));
function bdDecode(s){
  s=s.trim(); if(!s.startsWith("TAC1:"))throw 0;
  const t=JSON.parse(decodeURIComponent(escape(atob(s.slice(5)))));
  if(!t.ents||!t.frames||!t.frames.length||!BDC.bgs.some(b=>b[0]===t.bg))throw 0;
  const num=v=>typeof v==="number"&&isFinite(v), str=v=>typeof v==="string"?v.slice(0,200):"";
  t.ents=t.ents.filter(e=>["A","B","ball"].includes(e.k)&&/^[A-Za-z0-9_]{1,40}$/.test(e.id)).map(e=>({id:e.id,k:e.k,lab:/^x?\d{1,2}$/.test(e.lab)?e.lab:"",...(typeof e.g==="string"&&/^[A-Za-z0-9_]{1,40}$/.test(e.g)?{g:e.g}:{})}));
  t.frames=t.frames.slice(0,30).map(f=>{const p={};t.ents.forEach(e=>{const q=f.p&&f.p[e.id];if(Array.isArray(q)&&num(q[0])&&num(q[1]))p[e.id]=[q[0],q[1]]});return {cap:str(f.cap),p,scr:Array.isArray(f.scr)?f.scr.filter(x=>p[x]):[]}});
  t.ents=t.ents.filter(e=>t.frames[0].p[e.id]);
  t.follow=t.follow!==false; t.name=str(t.name)||"匯入的戰術"; t.desc=str(t.desc); t.key=str(t.key);
  t.id="t"+Date.now(); return t;
}
/* 觀看：跳出影片視窗播放戰術動畫 */
function bdView(i){const t=BD.list[i];if(t)tacModal(t)}
function tacModal(t,embed){
  const old=document.getElementById("tacModal");if(old)old.__close();
  if(!document.getElementById("tacModalCss")){const st=document.createElement("style");st.id="tacModalCss";st.textContent=`
    #tacModal{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:14px}
    #tacModal .tm{background:var(--panel,#fff);color:var(--ink,#222);border-radius:16px;width:min(760px,100%);max-height:100%;overflow:auto;padding:14px 16px;box-shadow:0 10px 40px rgba(0,0,0,.4)}
    #tacModal .tmh{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
    #tacModal .tmh h3{margin:0;font-size:1.1rem}
    #tacModal svg{width:100%;display:block;border-radius:10px;background:#1a1613}
    #tacModal .tmx{all:unset;cursor:pointer;font-size:1.3rem;padding:2px 10px;border-radius:8px}
    body.tacEmbed>*:not(#tacModal):not(#t3d){display:none!important}
    body.tacEmbed #tacModal{background:transparent;padding:0;align-items:flex-start}
    body.tacEmbed #tacModal .tm{box-shadow:none;border-radius:0;width:100%}`;document.head.appendChild(st)}
  const m=document.createElement("div");m.id="tacModal";
  m.innerHTML=`<div class="tm" role="dialog" aria-modal="true"><div class="tmh"><h3></h3><span>${btn3D('data-t3d="1"')}<button class="tmx" aria-label="關閉">✕</button></span></div>
    <svg></svg><div class="cap"></div><div class="tmc"></div><p class="kbd tmd" style="margin:8px 0 0"></p></div>`;
  m.querySelector("h3").textContent="▶ "+(t.name||"戰術");
  m.querySelector(".tmd").textContent=[t.desc,t.key?"重點："+t.key:""].filter(Boolean).join("　");
  document.body.appendChild(m);
  let P=null;
  if(t.frames&&t.frames.length>=2){const c=bdConv(t).c;m.querySelector("svg").setAttribute("viewBox",S.bg[c.bg].vb);P=tacPlayer(c,m.querySelector("svg"),m.querySelector(".cap"),m.querySelector(".tmc"));setTimeout(()=>P.toggle(),250)}
  else m.querySelector(".cap").textContent="這個戰術還沒有動作步驟，沒有動畫可以播放。";
  const b3=m.querySelector("[data-t3d]");if(b3){if(t.frames&&t.frames.length>=2)b3.onclick=()=>{if(P)P.stop();open3D(bdConv(t).c,{title:t.name||"戰術",desc:[t.desc,t.key?"重點："+t.key:""].filter(Boolean).join("　")})};else b3.remove()}
  const onKey=e=>{if(e.key==="Escape")close();else if(e.key===" "&&P){e.preventDefault();P.toggle()}};
  const close=()=>{if(P)P.stop();m.remove();document.removeEventListener("keydown",onKey);if(embed)try{parent.postMessage("tacClose","*")}catch(e){}};
  m.__close=close;
  m.querySelector(".tmx").onclick=close;
  if(!embed)m.onclick=e=>{if(e.target===m)close()};
  document.addEventListener("keydown",onKey);
}
/* 匯出：登入時產生 6 碼戰術碼（存在雲端），沒登入時給長代碼 */
async function bdExport(i,b){
  const t=BD.list[i],long=bdCode(t),box=$("#bdx"+i);
  const copy=(txt,btn)=>{try{navigator.clipboard.writeText(txt).then(()=>{btn.textContent="✅ 已複製"}).catch(()=>{})}catch(e){}};
  const longHtml=`<textarea readonly rows="3" style="width:100%">${long}</textarea>`;
  if(!(window.RH&&RH.user&&RH.fb)){
    box.innerHTML=`<p class="kbd" style="margin:8px 0 4px">把這段代碼傳給隊友，對方在「匯入代碼」貼上即可。<b>登入後可以改用 6 碼的短戰術碼。</b></p>${longHtml}`;copy(long,b);return}
  b.textContent="⏳ 產生中…";
  const F=RH.fb,json=JSON.stringify(t);let map={};try{map=JSON.parse(localStorage.getItem("tacShareMap")||"{}")||{}}catch(e){}
  let code=map[t.id]&&map[t.id].j===json?map[t.id].c:null;
  try{
    if(code&&!(await F.getDoc(F.doc(F.db,"tacShares",code))).exists())code=null;
    if(!code){const A="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
      for(let k=0;k<5&&!code;k++){let c="";for(const x of crypto.getRandomValues(new Uint32Array(6)))c+=A[x%A.length];
        if(!(await F.getDoc(F.doc(F.db,"tacShares",c))).exists())code=c}
      if(!code)throw new Error("code");
      await F.setDoc(F.doc(F.db,"tacShares",code),{tac:json,app:S.id,by:RH.user.uid,at:F.serverTimestamp()});
      map[t.id]={c:code,j:json};localStorage.setItem("tacShareMap",JSON.stringify(map))}
    box.innerHTML=`<p class="kbd" style="margin:8px 0 4px">把這組<b>戰術碼</b>傳給隊友，對方在「匯入代碼」輸入即可：</p>
      <div class="row"><span style="font-family:ui-monospace,monospace;font-size:1.4rem;font-weight:800;letter-spacing:.18em;background:var(--panel2,#f1ede6);padding:4px 14px;border-radius:8px">${code}</span><button class="btn sm ghost" data-cc>複製</button></div>
      <details style="margin-top:6px"><summary class="kbd" style="cursor:pointer">沒有網路時用的長代碼</summary>${longHtml}</details>`;
    box.querySelector("[data-cc]").onclick=e=>copy(code,e.target);copy(code,b);
  }catch(e){console.warn(e);box.innerHTML=`<p class="kbd" style="margin:8px 0 4px">暫時無法產生短戰術碼，請改傳這段長代碼：</p>${longHtml}`;copy(long,b)}
  setTimeout(()=>{b.textContent="📤 匯出代碼"},2500);
}
function openBoard(){BD.cur=null;bdStop();renderBoard();show("board")}
/* 編輯紀錄：復原／重做 */
const BH={u:[],r:[],last:null,obj:null};
function bdTrack(){
  if(!BD.cur){BH.obj=null;return}
  const j=JSON.stringify(BD.cur);
  if(BH.obj!==BD.cur){BH.obj=BD.cur;BH.u=[];BH.r=[];BH.last=j;return}
  if(j!==BH.last){BH.u.push(BH.last);if(BH.u.length>80)BH.u.shift();BH.r=[];BH.last=j}
}
function bdUndoRedo(redo){
  bdTrack();const from=redo?BH.r:BH.u,to=redo?BH.u:BH.r;if(!from.length)return;
  to.push(BH.last);const j=from.pop();BD.cur=JSON.parse(j);BH.obj=BD.cur;BH.last=j;
  BD.f=Math.min(BD.f,BD.cur.frames.length-1);if(BD.sel&&!BD.cur.ents.some(e=>e.id===BD.sel))BD.sel=null;bdStop();renderBoard();
}
function bdHistBtns(){const u=$("#bdUndo"),r=$("#bdRedo");if(!u)return;
  u.disabled=!BH.u.length;u.style.opacity=BH.u.length?1:.4;r.disabled=!BH.r.length;r.style.opacity=BH.r.length?1:.4;}
function renderBoard(){
  const L=$("#bdList"),E=$("#bdEdit");
  bdTrack();
  L.classList.toggle("hidden",!!BD.cur); E.classList.toggle("hidden",!BD.cur);
  if(!BD.cur){
    $("#bdItems").innerHTML=BD.list.length?BD.list.map((t,i)=>`<div class="tac"><h4>${esc(t.name)} <span class="kbd">${t.frames.length} 個步驟</span></h4>${t.desc?`<p style="margin:0">${esc(t.desc)}</p>`:""}
      <div class="row" style="margin-top:8px"><button class="btn sm" data-pv="${i}">▶ 觀看</button><button class="btn sm ghost" data-ed="${i}">✏️ 編輯</button><button class="btn sm ghost" data-ex="${i}">📤 匯出代碼</button><button class="btn sm ghost" data-dl="${i}">🗑 刪除</button></div><div id="bdx${i}"></div></div>`).join("")
      :`<p class="kbd">還沒有自訂戰術。按「＋ 新增戰術」開始：先擺好起始站位，再按「＋ 下一步」把球員拖到新位置，一步一步做成動畫。</p>`;
    document.querySelectorAll("[data-ed]").forEach(b=>b.onclick=()=>{BD.cur=JSON.parse(JSON.stringify(BD.list[+b.dataset.ed]));BD.f=0;BD.sel=null;renderBoard()});
    document.querySelectorAll("[data-pv]").forEach(b=>b.onclick=()=>bdView(+b.dataset.pv));
    document.querySelectorAll("[data-dl]").forEach(b=>b.onclick=()=>{const i=+b.dataset.dl;
      if(b.dataset.sure){BD.list.splice(i,1);bdSave();renderBoard()}else{b.dataset.sure=1;b.textContent="再按一次確認刪除"}});
    document.querySelectorAll("[data-ex]").forEach(b=>b.onclick=()=>bdExport(+b.dataset.ex,b));
    return;
  }
  const t=BD.cur;
  $("#bdName").value=t.name;$("#bdDesc").value=t.desc;$("#bdKey").value=t.key;
  $("#bdBg").innerHTML=BDC.bgs.map(([k,n])=>`<option value="${k}" ${k===t.bg?"selected":""}>${n}</option>`).join("");
  $("#bdFrames").innerHTML=t.frames.map((f,i)=>`<button class="chip ${i===BD.f?"on":""}" data-f="${i}">${i===0?"起始站位":"第 "+i+" 步"}</button>`).join("");
  document.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{bdStop();BD.f=+b.dataset.f;renderBoard()});
  $("#bdCap").value=t.frames[BD.f].cap||"";
  $("#bdCapLab").textContent=BD.f===0?"起始站位說明（可空白）":`第 ${BD.f} 步說明：這一步發生什麼事`;
  $("#bdDelF").disabled=BD.f===0; $("#bdDelF").style.opacity=BD.f===0?.4:1;
  const se=t.ents.find(e=>e.id===BD.sel);
  $("#bdSelInfo").innerHTML=se?`已選取：<b>${se.k==="ball"?"球":esc(se.lab)}</b>　<button class="chip" id="bdDelE">移除</button>`:"點一下球員可選取；拖曳可移動。持球者移動時球會跟著走；選取球員後可標記「這一步做掩護」。";
  if(se&&se.k!=="ball"){const on=(t.frames[BD.f].scr||[]).includes(se.id);$("#bdSelInfo").innerHTML+=` <button class="chip ${on?"on":""}" id="bdScrE">🧱 ${on?"取消掩護":"這一步做掩護"}</button>`;
    $("#bdScrE").onclick=()=>{const fr=t.frames[BD.f];fr.scr=fr.scr||[];fr.scr=on?fr.scr.filter(x=>x!==se.id):[...fr.scr,se.id];renderBoard()}}
  $("#bdFollow").checked=t.follow!==false;
  if(se)$("#bdDelE").onclick=()=>{t.ents=t.ents.filter(e=>e.id!==se.id);t.frames.forEach(f=>delete f.p[se.id]);BD.sel=null;renderBoard()};
  bdDraw();bdHistBtns();
}
function bdDraw(){
  const t=BD.cur,B=S.bg[t.bg],svg=$("#bdSvg"); svg.setAttribute("viewBox",B.vb);
  const fr=t.frames[BD.f],pv=BD.f>0?t.frames[BD.f-1]:null; let m="";
  if(pv)t.ents.forEach(en=>{const a=pv.p[en.id],b=fr.p[en.id];if(!a||!b)return;
    const r=en.k==="ball"?(B.br||5):(B.pr||9);
    m+=`<circle cx="${a[0]}" cy="${a[1]}" r="${r}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-dasharray="2 2"/>`;
    if(Math.hypot(a[0]-b[0],a[1]-b[1])>4)m+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${en.k==="ball"?"#ffd166":"#fff"}" stroke-width="1.6" stroke-dasharray="${en.k==="ball"?"2 3":"5 4"}" marker-end="url(#ah)" opacity=".8"/>`;});
  (fr.scr||[]).forEach(id=>{if(fr.p[id]){const l=bdScr(t,BD.f,id);m+=`<line x1="${l.x}" y1="${l.y}" x2="${l.x2}" y2="${l.y2}" stroke="#ffd166" stroke-width="3.5" stroke-linecap="round"/>`}});
  const se=BD.sel&&fr.p[BD.sel]; if(se)m+=`<circle cx="${se[0]}" cy="${se[1]}" r="${(B.pr||9)+6}" fill="none" stroke="#ffd166" stroke-width="2.5"/>`;
  const e=t.ents.filter(en=>fr.p[en.id]).map(en=>({k:en.k,lab:en.lab,p:[[0,...fr.p[en.id]],[1,...fr.p[en.id]]]}));
  e.sort((a,b)=>(a.k==="ball")-(b.k==="ball"));
  svg.innerHTML=drawScene({bg:t.bg,e,m:[{t:0,k:"raw",s:m}]},0);
}
function bdPt(ev){const svg=$("#bdSvg"),p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());
  const [x0,y0,w,h]=svg.getAttribute("viewBox").split(" ").map(Number);return [Math.round(Math.max(x0+6,Math.min(x0+w-6,q.x))),Math.round(Math.max(y0+6,Math.min(y0+h-6,q.y)))]}
function bdHit(x,y){const fr=BD.cur.frames[BD.f];let best=null,bd=16;
  BD.cur.ents.forEach(en=>{const p=fr.p[en.id];if(!p)return;const d=Math.hypot(p[0]-x,p[1]-y)-(en.k==="ball"?3:0);if(d<bd){bd=d;best=en}});return best}
function bdBallId(){const b=BD.cur.ents.find(e=>e.k==="ball");return b&&b.id}
function bdStop(){cancelAnimationFrame(BD.raf);BD.raf=0;if(BD.pl){BD.pl.stop();BD.pl=null}const c=$("#bdPlayCap");if(c)c.textContent="";const k=$("#bdCtl");if(k)k.innerHTML=""}
function bdPlay(){
  bdStop(); const t=BD.cur; if(t.frames.length<2){$("#bdPlayCap").textContent="至少要有「＋ 下一步」做出一步，才有動畫可播。";return}
  BD.pl=tacPlayer(bdConv(t).c,$("#bdSvg"),$("#bdPlayCap"),$("#bdCtl"));BD.pl.toggle();
}
function bdAdd(k){
  const t=BD.cur,B=S.bg[t.bg];
  if(k==="ball"&&bdBallId())return;
  const n=t.ents.filter(e=>e.k===k).length+1, id="e"+Date.now()+n;
  const lab=k==="A"?String(n):k==="B"?"x"+n:"";
  const [x0,y0,w,h]=B.vb.split(" ").map(Number), pt=[Math.round(x0+w/2+(n%3)*14),Math.round(y0+h-24)];
  t.ents.push({id,k,lab}); t.frames.forEach(f=>f.p[id]=pt.slice()); BD.sel=id; renderBoard();
}
function bdAddDef(){
  const t=BD.cur,fr=t.frames[BD.f]; const att=t.ents.filter(e=>e.k==="A"); const goal=BDC.goal;
  att.forEach(a=>{const lab="x"+a.lab; if(t.ents.some(e=>e.k==="B"&&e.lab===lab))return;
    const id="e"+Date.now()+lab; t.ents.push({id,k:"B",lab,g:a.id});
    t.frames.forEach(f=>{const p=f.p[a.id]||fr.p[a.id];const dx=goal[0]-p[0],dy=goal[1]-p[1],d=Math.hypot(dx,dy)||1;f.p[id]=[Math.round(p[0]+dx/d*16),Math.round(p[1]+dy/d*16)]});});
  renderBoard();
}
if(BDC){
  const svg=$("#bdSvg");
  svg.addEventListener("pointerdown",ev=>{if(!BD.cur)return;bdStop();const [x,y]=bdPt(ev),en=bdHit(x,y);BD.sel=en?en.id:null;
    if(en){const fr=BD.cur.frames[BD.f],bid=bdBallId(),bp=bid&&fr.p[bid],ep=fr.p[en.id];
      const carry=en.k!=="ball"&&bp&&Math.hypot(bp[0]-ep[0],bp[1]-ep[1])<15;
      BD.drag={id:en.id,carry:carry?bid:null,off:carry?[bp[0]-ep[0],bp[1]-ep[1]]:null};svg.setPointerCapture(ev.pointerId)}
    renderBoard();ev.preventDefault()});
  svg.addEventListener("pointermove",ev=>{if(!BD.drag)return;const [x,y]=bdPt(ev),fr=BD.cur.frames[BD.f];fr.p[BD.drag.id]=[x,y];
    if(BD.drag.carry)fr.p[BD.drag.carry]=[x+BD.drag.off[0],y+BD.drag.off[1]];
    if(BD.cur.follow!==false&&BD.f>0)BD.cur.ents.forEach(e=>{if(e.k==="B"&&e.g===BD.drag.id&&fr.p[e.id]){const g=BDC.goal,dx=g[0]-x,dy=g[1]-y,d=Math.hypot(dx,dy)||1;fr.p[e.id]=[Math.round(x+dx/d*16),Math.round(y+dy/d*16)]}});
    bdDraw()});
  const up=()=>{if(!BD.drag)return;const t=BD.cur,fr=t.frames[BD.f],en=t.ents.find(e=>e.id===BD.drag.id);
    if(en&&en.k==="ball"){const p=fr.p[en.id];const h=t.ents.filter(e=>e.k!=="ball"&&fr.p[e.id]).map(e=>[e,Math.hypot(fr.p[e.id][0]-p[0],fr.p[e.id][1]-p[1])]).sort((a,b)=>a[1]-b[1])[0];
      if(h&&h[1]<18){const q=fr.p[h[0].id];fr.p[en.id]=[q[0]+7,q[1]+6]}}
    BD.drag=null;bdDraw();bdTrack();bdHistBtns()};
  svg.addEventListener("pointerup",up);svg.addEventListener("pointercancel",up);
  $("#bdBack").onclick=()=>{bdStop();if(BD.cur){BD.cur=null;renderBoard()}else{renderHome();show("home")}};
  $("#bdNewBtn").onclick=()=>{BD.cur=bdNew();BD.f=0;BD.sel=null;renderBoard()};
  $("#bdImpBtn").onclick=()=>$("#bdImp").classList.toggle("hidden");
  $("#bdImpGo").onclick=async()=>{const v=$("#bdImpTxt").value.trim(),m=$("#bdImpMsg");
    try{let code=v;
      const short=v.replace(/[\s-]/g,"").toUpperCase();
      if(/^[A-Z0-9]{6}$/.test(short)){
        if(!window.RH||!RH.fb){m.textContent="❌ 6 碼戰術碼需要連上網路才能使用，請稍後再試，或請隊友改傳長代碼。";return}
        m.textContent="⏳ 讀取中…";
        const d=await RH.fb.getDoc(RH.fb.doc(RH.fb.db,"tacShares",short));
        if(!d.exists()){m.textContent="❌ 找不到這組戰術碼，請確認有沒有打錯。";return}
        code="TAC1:"+btoa(unescape(encodeURIComponent(d.data().tac)));
        try{bdDecode(code)}catch(e){m.textContent="❌ 這是其他運動的戰術，請到對應的練習頁匯入。";return}
      }
      const t=bdDecode(code);BD.list.push(t);bdSave();$("#bdImpTxt").value="";$("#bdImp").classList.add("hidden");m.textContent="✅ 已匯入「"+t.name+"」";renderBoard()}
    catch(e){m.textContent="❌ 代碼看起來不完整或不是這個運動的戰術，請確認整段都有貼上。"}};
  $("#bdName").oninput=e=>BD.cur.name=e.target.value;
  $("#bdDesc").oninput=e=>BD.cur.desc=e.target.value;
  $("#bdKey").oninput=e=>BD.cur.key=e.target.value;
  $("#bdCap").oninput=e=>BD.cur.frames[BD.f].cap=e.target.value;
  $("#bdFollow").onchange=e=>{BD.cur.follow=e.target.checked};
  $("#bdBg").onchange=e=>{BD.cur.bg=e.target.value;bdStop();bdDraw()};
  $("#bdAddA").onclick=()=>bdAdd("A");$("#bdAddB").onclick=()=>bdAdd("B");$("#bdAddBall").onclick=()=>bdAdd("ball");$("#bdAddDef").onclick=bdAddDef;
  $("#bdNext").onclick=()=>{bdStop();const t=BD.cur,f=t.frames[BD.f];t.frames.splice(BD.f+1,0,{cap:"",p:JSON.parse(JSON.stringify(f.p))});BD.f++;renderBoard();$("#bdCap").focus()};
  $("#bdDelF").onclick=()=>{if(BD.f===0)return;BD.cur.frames.splice(BD.f,1);BD.f--;renderBoard()};
  $("#bdPlay").onclick=bdPlay;
  if(HAS3D&&!$("#bdPlay3")){$("#bdPlay").insertAdjacentHTML("afterend",`<button class="btn sm ghost" id="bdPlay3">🧊 3D 觀看</button>`);$("#bdPlay3").onclick=()=>{const t=BD.cur;if(!t||t.frames.length<2){$("#bdPlayCap").textContent="至少要有「＋ 下一步」做出一步，才有動畫可播。";return}bdStop();open3D(bdConv(t).c,{title:t.name||"我的戰術",desc:t.desc||""})}}
  $("#bdUndo").onclick=()=>bdUndoRedo(false);$("#bdRedo").onclick=()=>bdUndoRedo(true);
  document.addEventListener("keydown",e=>{
    if(!BD.cur||$("#bdEdit").classList.contains("hidden")||document.getElementById("tacModal"))return;
    if(/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||""))&&!(e.ctrlKey||e.metaKey))return;
    const k=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&k==="z"&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();bdUndoRedo(e.shiftKey)}
    else if((e.ctrlKey||e.metaKey)&&k==="y"&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();bdUndoRedo(true)}
  });
  $("#bdCancel").onclick=()=>{bdStop();BD.cur=null;renderBoard()};
  $("#bdSaveBtn").onclick=()=>{const t=BD.cur;t.name=t.name.trim();
    if(!t.name){$("#bdMsg").textContent="請先幫戰術取個名字。";$("#bdName").focus();return}
    if(BUILTIN_TAC.some(x=>x.name===t.name))t.name+="（自訂）";
    const i=BD.list.findIndex(x=>x.id===t.id); if(i>=0)BD.list[i]=t; else BD.list.push(t);
    bdSave(); bdStop(); BD.cur=null; $("#bdMsg").textContent=""; $("#bdImpMsg").textContent="✅ 已儲存「"+t.name+"」，也會出現在學習頁和戰術動畫測驗裡。"; renderBoard()};
}

/* 載入完成後清掉已不存在的舊錯題（要等所有題庫函式都準備好） */
pruneWrong();renderHome();
/* 網址帶 ?mode=模式代號（可加 &n=題數）會直接開始該模式：首頁的「繼續上次練習」、新規則專區與教練作業都用這個 */
/* 團隊頁要列出本頁可指派的練習模式時，用隱藏框架開 ?listmodes=1 */
if(new URLSearchParams(location.search).get("listmodes")&&parent!==window){
  try{parent.postMessage({type:"rhModes",app:S.id,modes:[["daily","每日 10 題"],...Object.keys(EXAM_LV).map(k=>[k,exName(k)]),...S.modes.filter(m=>!["vid","rules","learn","board","tool","sigbook"].includes(m.kind)).map(m=>[m.id,m.name])]},location.origin)}catch(e){}
}
(()=>{const q=new URLSearchParams(location.search),id=q.get("mode");if(!id||q.get("tac")||q.get("listmodes"))return;
  if(id!=="daily"&&id!=="review"&&id!=="study"&&!isEx(id)&&!S.modes.some(m=>m.id===id))return;
  const n=q.get("n");if(n)qCount=n==="all"?"全部":Math.max(1,+n||10);
  start(id);})();
