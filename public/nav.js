/* 手機版底部選單：首頁、練習、球隊、我的（螢幕寬度 560px 以下才出現）
   - 由 prefs.js 自動載入，每一頁都有，不用另外加 script
   - 手機上原本的浮動按鈕（Aa、💬、登入列）收進「我的」頁
   - 球隊的紅色數字＝還沒做的作業＋沒看過的公告（登入後才算，10 分鐘更新一次） */
(function () {
  const q = new URLSearchParams(location.search);
  if (q.get("embed") === "1" || q.get("listmodes") || window !== window.top) return;
  const page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  const TABS = [["index", "🏠", "首頁"], ["practice", "📝", "練習"], ["teams", "👥", "球隊"], ["me", "👤", "我的"]];
  const cur = TABS.some(t => t[0] === page) ? page : (page === "feedback-admin" ? "me" : "index");
  const css = document.createElement("style");
  css.textContent = `
#tabBar{display:none}
@media (max-width:560px){
  #tabBar{display:grid;grid-template-columns:repeat(4,1fr);position:fixed;left:0;right:0;bottom:0;z-index:55;background:var(--panel,#fff);
    border-top:1px solid var(--line,#ddd);padding:4px 0 calc(4px + env(safe-area-inset-bottom));box-shadow:0 -2px 12px rgba(0,0,0,.06)}
  #tabBar a{display:flex;flex-direction:column;align-items:center;gap:1px;text-decoration:none;color:var(--mute,#888);font-size:.72rem;font-weight:700;padding:4px 0;position:relative}
  #tabBar a .ti{font-size:1.35rem;line-height:1.2;filter:grayscale(1);opacity:.6}
  #tabBar a.on{color:var(--orange,#1e4fa3)}#tabBar a.on .ti{filter:none;opacity:1}
  #tabBar .bd{position:absolute;top:0;left:calc(50% + 6px);min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;background:#c8202f;color:#fff;font-size:.7rem;line-height:18px;text-align:center}
  body{padding-bottom:calc(70px + env(safe-area-inset-bottom))!important}
  #uiBtn,#uiPanel,#fbBtn,#rhBox{display:none!important}
  body[data-view=quiz] #tabBar,body[data-view=board] #tabBar{display:none}
  body[data-view=quiz],body[data-view=board]{padding-bottom:16px!important}
}
@media print{#tabBar{display:none!important}}`;
  document.head.appendChild(css);

  const BKEY = "nav:badge";
  const getBadge = () => { try { const b = JSON.parse(localStorage.getItem(BKEY) || "null"); return b && b.uid ? b : null } catch (e) { return null } };
  function paint() {
    const bar = document.getElementById("tabBar"); if (!bar) return;
    const b = getBadge(), u = window.RH && RH.user, n = b && u && b.uid === u.uid ? b.n : 0;
    const a = bar.querySelector('[data-t="teams"]'); let el = a.querySelector(".bd");
    if (n > 0) { if (!el) { el = document.createElement("span"); el.className = "bd"; a.appendChild(el) } el.textContent = n > 99 ? "99+" : n; }
    else if (el) el.remove();
  }
  function mount() {
    if (document.getElementById("tabBar")) return;
    const bar = document.createElement("nav"); bar.id = "tabBar"; bar.setAttribute("aria-label", "主選單");
    bar.innerHTML = TABS.map(([k, ic, n]) => `<a href="${k === "index" ? "index.html" : k + ".html"}" data-t="${k}" class="${k === cur ? "on" : ""}"${k === cur ? ' aria-current="page"' : ""}><span class="ti">${ic}</span>${n}</a>`).join("");
    document.body.appendChild(bar); paint();
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", mount) : mount();

  /* 球隊紅色數字：未完成作業（沒過期）＋比上次打開球隊頁更新的公告 */
  const seenKey = uid => "nav:postsSeen:" + uid;
  async function count(force) {
    const u = window.RH && RH.user, F = window.RH && RH.fb; if (!u || !F) { paint(); return }
    if (page === "teams") { try { localStorage.setItem(seenKey(u.uid), String(Date.now())) } catch (e) { } }
    const old = getBadge();
    if (!force && old && old.uid === u.uid && Date.now() - old.at < 10 * 60e3) { paint(); return }
    try {
      const prof = await F.getDoc(F.doc(F.db, "users", u.uid));
      const teams = prof.exists() ? prof.data().teams || [] : [];
      const seen = +(localStorage.getItem(seenKey(u.uid)) || 0), today = new Date().toISOString().slice(0, 10);
      const ms = t => t && t.toMillis ? t.toMillis() : 0;
      let n = 0;
      for (const tid of teams.slice(0, 10)) {
        try {
          const hw = await F.getDocs(F.collection(F.db, "teams", tid, "hw"));
          for (const d of hw.docs) {
            const h = d.data(); if (h.due && h.due < today) continue;
            const mine = await F.getDoc(F.doc(F.db, "teams", tid, "hw", d.id, "done", u.uid));
            if (!mine.exists()) n++;
          }
        } catch (e) { }
        try {
          const ps = await F.getDocs(F.collection(F.db, "teams", tid, "posts"));
          ps.docs.forEach(d => { const p = d.data(); if (p.by !== u.uid && ms(p.at) > seen) n++ });
        } catch (e) { }
      }
      localStorage.setItem(BKEY, JSON.stringify({ uid: u.uid, n, at: Date.now() }));
    } catch (e) { console.warn("[選單] 球隊通知更新失敗", e) }
    paint();
  }
  document.addEventListener("rh:user", e => { if (e.detail) count(page === "teams"); else paint() });
  window.navBadgeRefresh = () => count(true);
})();
