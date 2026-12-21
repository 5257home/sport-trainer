/* =====================================================================
   Google 登入＋雲端同步（Firebase Auth + Firestore）
   - 沒登入：網站照舊，資料只存在這台裝置的瀏覽器
   - 登入後：每個練習頁的資料同步到 users/{uid}/apps/{頁面}
   - 球隊：成績摘要同步到 teams/{teamId}/stats/{uid}（只有本人、教練、隊長看得到）
   ===================================================================== */
const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
const RH = window.RH = { user: null, ready: null, fb: null };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- 內建瀏覽器（LINE、FB、IG）會被 Google 擋下登入 ---------- */
const UA = navigator.userAgent || "";
const IN_APP = /\bLine\/|FBAN|FBAV|FB_IAB|Instagram|MicroMessenger/i.test(UA);
const IS_LINE = /\bLine\//i.test(UA);
RH.inApp = IN_APP;

/* ---------- 本機資料：哪些 localStorage key 屬於哪個練習頁 ---------- */
const belongs = (key, prefix) => key.startsWith(prefix) && !key.slice(prefix.length).includes(":");
const docIdOf = prefix => prefix.replace(/[^A-Za-z0-9_-]/g, "_");
function localData(prefix) {
  const o = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && belongs(k, prefix)) o[k.slice(prefix.length)] = localStorage.getItem(k);
  }
  return o;
}
const P = v => { try { return JSON.parse(v) } catch (e) { return undefined } };
/* 本機資料屬於哪個帳號；換帳號登入時要清掉的個人資料（介面偏好保留） */
const OWNER_KEY = "refHub:uid";
const KEEP_HUB = new Set(["tab", "smode", "grp", "grpSet", "tourSeen", "favHintX", "uid", "season", "oly"]);
function clearUserData() {
  const del = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i); if (!k) continue;
    if (k.startsWith("refTrainer:") || k.startsWith("__dirty:") || k.startsWith("nav:") || (k.startsWith("refHub:") && !KEEP_HUB.has(k.slice(7)))) del.push(k);
  }
  del.forEach(k => localStorage.removeItem(k));
}
/* 合併規則：本機有未上傳的變更 → 逐項合併；否則以雲端為準 */
function mergeData(local, cloud, dirty) {
  if (!cloud) return { ...local };
  if (!dirty) return { ...cloud };
  const out = { ...cloud };
  for (const [k, lv] of Object.entries(local)) {
    const cv = cloud[k];
    if (cv == null) { out[k] = lv; continue; }
    const a = P(lv), b = P(cv);
    if (k === "best" && a && b && typeof a === "object") {
      const m = { ...b }; for (const [mk, x] of Object.entries(a)) m[mk] = Math.max(x ?? 0, m[mk] ?? 0); out[k] = JSON.stringify(m);
    } else if ((k === "wrongAt" || k === "wrongRm") && a && b && typeof a === "object" && !Array.isArray(a)) {
      const m = { ...b }; for (const [mk, x] of Object.entries(a)) m[mk] = Math.max(x || 0, m[mk] || 0); out[k] = JSON.stringify(m);
    } else if (k === "wrong" && Array.isArray(a) && Array.isArray(b)) {
      out[k] = JSON.stringify([...new Set([...b, ...a])]);
    } else if (k === "daily" && a && b && typeof a === "object") {
      out[k] = (b.last || "") > (a.last || "") ? cv : lv; /* 每日 10 題：以最近一次完成的為準 */
    } else if (k === "myTac" && Array.isArray(a) && Array.isArray(b)) {
      const ids = new Map(); [...b, ...a].forEach(t => t && t.id && ids.set(t.id, t)); out[k] = JSON.stringify([...ids.values()]);
    } else out[k] = lv;
  }
  /* 錯題本：同一題在不同裝置「加入」與「移出」時，以最後一次為準 */
  const rm = P(out.wrongRm || "{}"), at = P(out.wrongAt || "{}") || {}, w = P(out.wrong || "[]");
  if (rm && typeof rm === "object" && !Array.isArray(rm) && Array.isArray(w)) out.wrong = JSON.stringify(w.filter(x => !(rm[x] > (at[x] || 0))));
  return out;
}
function summaryOf(appId) {
  const d = P(localStorage.getItem("refHub:" + appId) || "null"); if (!d) return null;
  const v = Object.values(d.best || {});
  return { avg: v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length) : null, modes: v.length, wrong: d.wrong || 0 };
}

/* ---------- 頁面上的登入小工具 ---------- */
function injectUI() {
  const css = document.createElement("style");
  css.textContent = `
  #rhBox{position:fixed;right:14px;bottom:14px;z-index:50;display:flex;gap:8px;align-items:center;background:var(--panel,#fff);border:1px solid var(--line,#ddd);
    border-radius:999px;padding:6px 8px 6px 12px;box-shadow:0 4px 16px rgba(0,0,0,.12);font-size:.85rem;color:var(--ink,#222);max-width:calc(100vw - 28px)}
  #rhBox img{width:26px;height:26px;border-radius:50%}
  #rhBox button,#rhBox a{all:unset;cursor:pointer;padding:6px 12px;border-radius:999px;background:var(--ink,#222);color:var(--bg,#fff);font-weight:700;white-space:nowrap}
  #rhBox .rh-ghost{background:transparent;color:var(--mute,#666);border:1px solid var(--line,#ddd)}
  #rhBox .rh-st{color:var(--mute,#666);white-space:nowrap}
  #rhBox .rh-tg{display:none}
  /* 手機：收成右下角一顆小按鈕，點頭像才展開；沒登入只留「登入」按鈕 */
  @media (max-width:560px){
    #rhBox{padding:4px;gap:6px}
    #rhBox:has(#rhIn) .rh-st,#rhBox:has(.rh-tg) .rh-st,#rhBox .rh-nm{display:none}
    #rhBox.open .rh-st{display:inline}
    #rhBox #rhIn{padding:7px 14px}
    #rhBox:has(.rh-tg):not(.open)>:not(.rh-tg){display:none}
    #rhBox:has(.rh-tg).open>img{display:none}
    #rhBox .rh-tg{display:flex;align-items:center;justify-content:center;position:relative;width:32px;height:32px;padding:0;border-radius:50%;background:transparent;font-size:18px}
    #rhBox .rh-tg img{width:32px;height:32px}
    #rhBox .rh-dot{position:absolute;right:0;top:0;width:9px;height:9px;border-radius:50%;background:#c8202f}
  }
  #rhWarn{position:fixed;left:0;right:0;top:0;z-index:60;background:#fff4d6;border-bottom:1px solid #e8c66a;padding:10px 14px;font-size:.9rem;color:#5a4300;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
  #rhWarn button,#rhWarn a{all:unset;cursor:pointer;padding:6px 12px;border-radius:999px;background:#5a4300;color:#fff;font-weight:700}`;
  document.head.appendChild(css);
  const box = document.createElement("div"); box.id = "rhBox"; document.body.appendChild(box);
  return box;
}
function showInAppWarning() {
  const w = document.createElement("div"); w.id = "rhWarn";
  const ext = location.href + (location.href.includes("?") ? "&" : "?") + "openExternalBrowser=1";
  w.innerHTML = `<span>⚠️ 你正在 App 內建的瀏覽器裡，Google 不允許在這裡登入。請改用 Chrome 或 Safari 開啟這個網址（不登入也可以照常練習）。</span>
    ${IS_LINE ? `<a href="${esc(ext)}">用外部瀏覽器開啟</a>` : ""}<button id="rhCopy">複製網址</button><button id="rhX" style="background:transparent;color:#5a4300">✕</button>`;
  document.body.appendChild(w);
  const pad = () => document.body.style.paddingTop = w.isConnected ? w.offsetHeight + "px" : "";
  pad(); addEventListener("resize", pad);
  w.querySelector("#rhCopy").onclick = e => { try { navigator.clipboard.writeText(location.href).then(() => e.target.textContent = "✅ 已複製").catch(() => {}) } catch (x) {} };
  w.querySelector("#rhX").onclick = () => { w.remove(); pad(); };
}
function renderBox(box, state) {
  const u = RH.user;
  if (!u) {
    box.innerHTML = IN_APP ? `<span class="rh-st">在 Chrome／Safari 開啟才能登入</span>` : `<span class="rh-st">登入後可跨裝置同步</span><button id="rhIn">用 Google 登入</button>`;
    const b = box.querySelector("#rhIn"); if (b) b.onclick = () => RH.signIn();
    return;
  }
  const pic = u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : "";
  box.innerHTML = `<button class="rh-tg" aria-label="帳號選單" title="${esc(state || "已同步")}">${pic || "👤"}${state && state.startsWith("⚠️") ? '<i class="rh-dot"></i>' : ""}</button>${pic}<span class="rh-nm"></span><span class="rh-st">${state || "☁️ 已同步"}</span>
    <a href="teams.html" class="rh-ghost">👥 球隊</a><button id="rhOut" class="rh-ghost">登出</button>`;
  box.querySelector(".rh-nm").textContent = (u.displayName || "").split(" ")[0];
  box.querySelector("#rhOut").onclick = () => RH.signOut();
  box.querySelector(".rh-tg").onclick = e => { e.stopPropagation(); box.classList.toggle("open") };
}

/* ---------- 主程式 ---------- */
async function main() {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.apiKey) { console.info("[登入] 尚未設定 firebase-config.js，維持本機模式"); return; }
  if (IN_APP) showInAppWarning();
  const box = injectUI(); renderBox(box);
  const [appM, authM, fsM] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js")]);
  const app = appM.initializeApp(cfg);
  const auth = authM.getAuth(app);
  const db = fsM.getFirestore(app);
  RH.fb = { auth, db, ...authM, ...fsM };
  const { doc, getDoc, setDoc, updateDoc, getDocs, collection, serverTimestamp, FieldPath } = fsM;

  RH.signIn = async () => {
    const pv = new authM.GoogleAuthProvider(); pv.setCustomParameters({ prompt: "select_account" });
    try { await authM.signInWithPopup(auth, pv); }
    catch (e) {
      if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/cancelled-popup-request"].includes(e.code)) await authM.signInWithRedirect(auth, pv);
      else if (e.code !== "auth/popup-closed-by-user") alert("登入失敗：" + (e.code || e.message));
    }
  };
  RH.signOut = () => authM.signOut(auth);
  try { await authM.getRedirectResult(auth); } catch (e) { }

  /* 上傳某個練習頁的資料（也更新所屬球隊的成績摘要） */
  const timers = {};
  RH.push = async (prefix, appId) => {
    const u = RH.user; if (!u) return;
    renderBox(box, "⏳ 同步中");
    try {
      const data = localData(prefix), summary = appId ? summaryOf(appId) : null;
      await setDoc(doc(db, "users", u.uid, "apps", docIdOf(prefix)), { prefix, appId: appId || null, data, summary, updatedAt: serverTimestamp() });
      localStorage.removeItem("__dirty:" + prefix);
      if (appId && summary) {
        const prof = await getDoc(doc(db, "users", u.uid));
        for (const tid of (prof.exists() ? prof.data().teams || [] : [])) {
          try { await setDoc(doc(db, "teams", tid, "stats", u.uid), { apps: { [appId]: { ...summary, at: Date.now() } }, lastAt: serverTimestamp(), displayName: u.displayName || "" }, { merge: true }); } catch (e) { }
        }
      }
      renderBox(box);
    } catch (e) { console.warn("[同步] 上傳失敗", e); renderBox(box, "⚠️ 稍後再同步"); }
  };
  RH.schedule = (prefix, appId) => { localStorage.setItem("__dirty:" + prefix, "1"); clearTimeout(timers[prefix]); timers[prefix] = setTimeout(() => RH.push(prefix, appId), 1500); };
  /* 下載並合併；回傳本機資料是否有變 */
  RH.pull = async (prefix, cloudDoc) => {
    const u = RH.user; if (!u) return false;
    const snap = cloudDoc || await getDoc(doc(db, "users", u.uid, "apps", docIdOf(prefix)));
    const exists = cloudDoc ? true : snap.exists();
    const cloud = exists ? (cloudDoc ? cloudDoc.data : snap.data().data) || {} : null;
    const local = localData(prefix), dirty = !!localStorage.getItem("__dirty:" + prefix) || !exists;
    const merged = mergeData(local, cloud, dirty);
    let changed = false;
    for (const k of Object.keys(local)) if (!(k in merged)) { localStorage.removeItem(prefix + k); changed = true; }
    for (const [k, v] of Object.entries(merged)) if (local[k] !== v) { origSet.call(localStorage, prefix + k, v); changed = true; }
    return { changed, needPush: dirty };
  };

  /* 監聽本頁對 localStorage 的寫入，自動排程上傳 */
  const isApp = typeof S !== "undefined" && S && S.storeKey;
  const origSet = Storage.prototype.setItem;
  if (isApp) {
    Storage.prototype.setItem = function (k, v) {
      origSet.call(this, k, v);
      if (this === localStorage && RH.user && belongs(k, S.storeKey) && !k.slice(S.storeKey.length).startsWith("vid")) RH.schedule(S.storeKey, S.id);
    };
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && localStorage.getItem("__dirty:" + S.storeKey)) RH.push(S.storeKey, S.id); });
  }

  authM.onAuthStateChanged(auth, async u => {
    RH.user = u; renderBox(box);
    if (!u) { document.dispatchEvent(new CustomEvent("rh:user", { detail: null })); return; }
    renderBox(box, "⏳ 同步中");
    /* 換帳號：本機資料是上一個帳號的，先清掉，改用這個帳號的雲端資料（避免兩個帳號互相覆蓋） */
    const prevUid = localStorage.getItem(OWNER_KEY);
    let switched = false;
    if (prevUid && prevUid !== u.uid) { clearUserData(); switched = true; }
    origSet.call(localStorage, OWNER_KEY, u.uid);
    if (switched) document.dispatchEvent(new CustomEvent("prof:change", { detail: window.Prof ? Prof.get() : null }));
    try {
      await setDoc(doc(db, "users", u.uid), { displayName: u.displayName || "", lastAt: serverTimestamp() }, { merge: true });
      if (isApp) {
        const r = await RH.pull(S.storeKey);
        if (r.needPush) await RH.push(S.storeKey, S.id);
        if ((r.changed || switched) && !sessionStorage.getItem("__rhReloaded")) { sessionStorage.setItem("__rhReloaded", "1"); location.reload(); return; }
        sessionStorage.removeItem("__rhReloaded");
      } else {
        /* 首頁／球隊頁：把所有練習頁的雲端資料抓回來，更新各卡片的進度 */
        const all = await getDocs(collection(db, "users", u.uid, "apps"));
        for (const d of all.docs) {
          const x = d.data(); if (!x.prefix) continue;
          const r = await RH.pull(x.prefix, { data: x.data || {} });
          if (x.appId) {
            if (r.needPush) await RH.push(x.prefix, x.appId);
            const best = P(localStorage.getItem(x.prefix + "best") || "{}") || {}, wrong = (P(localStorage.getItem(x.prefix + "wrong") || "[]") || []).length;
            const old = P(localStorage.getItem("refHub:" + x.appId) || "null") || {};
            origSet.call(localStorage, "refHub:" + x.appId, JSON.stringify({ ...old, wrong, best, key: x.prefix }));
          }
        }
        if (typeof draw === "function") draw();
      }
      renderBox(box);
    } catch (e) { console.warn("[同步] 失敗", e); renderBox(box, "⚠️ 同步失敗"); }
    document.dispatchEvent(new CustomEvent("rh:user", { detail: u }));
  });
}
RH.ready = main().catch(e => console.warn("[登入] 無法載入 Firebase，維持本機模式", e));
