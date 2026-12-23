/* 顯示設定：淺色／深色、字體大小（存在這台裝置，所有頁面共用）
   放在 <head> 最前面載入，頁面一打開就套用，不會先閃一下原本的顏色。 */
(function () {
  const KEY_T = "ui:theme", KEY_F = "ui:fs";
  const FS = { s: "93.75%", m: "100%", l: "112.5%", xl: "125%" };
  const FS_NAME = { s: "小", m: "標準", l: "大", xl: "特大" };
  const T_NAME = { "": "原本", light: "淺色", dark: "深色" };
  const get = k => { try { return localStorage.getItem(k) || "" } catch (e) { return "" } };
  const set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch (e) { } };
  const html = document.documentElement;
  function apply() {
    const t = get(KEY_T), f = get(KEY_F);
    t ? html.setAttribute("data-theme", t) : html.removeAttribute("data-theme");
    html.style.fontSize = FS[f] || "";
  }
  apply();
  window.UIPrefs = { T_NAME, FS_NAME, get: () => ({ t: get(KEY_T), f: get(KEY_F) || "m" }), setTheme: v => { set(KEY_T, v); apply() }, setFont: v => { set(KEY_F, v === "m" ? "" : v); apply() } };

  const css = document.createElement("style");
  css.textContent = `
html[data-theme=dark]{--bg:#0f1420;--panel:#171e2e;--panel2:#1f2840;--line:#2e3a55;--ink:#eef2fa;--mute:#9aa6bd;--tint:#2a221b;color-scheme:dark}
html[data-theme=dark] body{background:var(--bg)!important}
html[data-theme=dark] .card{background:linear-gradient(135deg,color-mix(in srgb,var(--acc,#1e4fa3) 22%,var(--panel)) 0,var(--panel) 55%)!important}
html[data-theme=dark] #installCard{background:var(--panel)!important}
html[data-theme=dark] .tab.on{color:var(--bg)!important}
/* 深色模式：主題色（各頁 --orange）當文字時調亮，避免深藍、深棕字貼在深色底上看不見 */
html[data-theme=dark]{--oText:color-mix(in srgb,var(--orange) 45%,#fff);--o2Text:color-mix(in srgb,var(--orange2) 42%,#fff)}
html[data-theme=dark] :is(.best,.cap,.rh,.gl-cat,.mk .t,.note a,.rules a,.tag,.timer){color:var(--o2Text)!important}
html[data-theme=dark] :is(#tabBar a.on,.score,.exlv b,#quickBar button.has,span.go,.resume .go,.tourbtn,.smode button.on,.stat b,a:not([class]),a[class=""],.kbd a,p a,li a){color:var(--oText)!important}
html[data-theme=dark] .tourbtn{border-color:var(--oText)!important}
html[data-theme=light]{--bg:#f4f7fc;--panel:#ffffff;--panel2:#e9eff8;--line:#d5deec;--ink:#14213d;--mute:#5f6b80;--good:#2f8a3b;--bad:#c0392b;color-scheme:light}
#uiBtn{all:unset;position:fixed;left:14px;bottom:14px;z-index:49;cursor:pointer;width:40px;height:40px;border-radius:50%;background:var(--panel,#fff);border:1px solid var(--line,#ddd);color:var(--ink,#222);font-weight:700;font-size:15px;text-align:center;line-height:40px;box-shadow:0 4px 16px rgba(0,0,0,.12)}
#uiPanel{position:fixed;left:14px;bottom:62px;z-index:49;background:var(--panel,#fff);border:1px solid var(--line,#ddd);color:var(--ink,#222);border-radius:14px;padding:12px 14px;box-shadow:0 6px 20px rgba(0,0,0,.18);font-size:14px;line-height:1.5}
#uiPanel b{display:block;margin:4px 0;font-size:13px;color:var(--mute,#666)}
#uiPanel .r{display:flex;gap:6px;margin-bottom:8px}
#uiPanel button{all:unset;cursor:pointer;padding:5px 11px;border-radius:999px;border:1px solid var(--line,#ddd);font-size:14px}
#uiPanel button.on{background:var(--orange,#1e4fa3);border-color:var(--orange,#1e4fa3);color:#fff;font-weight:700}
body{padding-bottom:64px} /* 右下登入列與左下 Aa 不會蓋住頁尾內容 */
@media print{#uiBtn,#uiPanel{display:none}}`;
  document.head.appendChild(css);

  function mount() {
    if (new URLSearchParams(location.search).get("embed") === "1") return;
    const btn = document.createElement("button");
    btn.id = "uiBtn"; btn.textContent = "Aa"; btn.title = "顯示設定（深色模式、字體大小）"; btn.setAttribute("aria-label", btn.title);
    const panel = document.createElement("div"); panel.id = "uiPanel"; panel.hidden = true;
    function draw() {
      const t = get(KEY_T), f = get(KEY_F) || "m";
      panel.innerHTML = `<b>外觀</b><div class="r">${Object.entries(T_NAME).map(([k, n]) => `<button data-t="${k}" class="${k === t ? "on" : ""}">${n}</button>`).join("")}</div>` +
        `<b>字體大小</b><div class="r">${Object.entries(FS_NAME).map(([k, n]) => `<button data-f="${k}" class="${k === f ? "on" : ""}">${n}</button>`).join("")}</div>`;
      panel.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { set(KEY_T, b.dataset.t); apply(); draw() });
      panel.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { set(KEY_F, b.dataset.f === "m" ? "" : b.dataset.f); apply(); draw() });
    }
    btn.onclick = e => { e.stopPropagation(); panel.hidden = !panel.hidden; if (!panel.hidden) draw() };
    document.addEventListener("click", e => { if (!panel.hidden && !e.composedPath().includes(panel) && e.target !== btn) panel.hidden = true });
    document.body.append(btn, panel);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", mount) : mount();
  /* 手機版底部選單（首頁、練習、團隊、我的） */
  if (!document.querySelector('script[src="nav.js"]')) { const n = document.createElement("script"); n.src = "nav.js"; n.defer = true; document.head.appendChild(n); }
  /* 換頁不跳動：樣式、選單、圖示都準備好之前先不顯示，準備好後一起淡入（最多等 1.2 秒） */
  if (!/[?&]embed=1/.test(location.search) && window === window.top) {
    document.documentElement.classList.add("ui2-wait");
    const st = document.createElement("style"); st.textContent = "html.ui2-wait body{opacity:0}html body{transition:opacity .12s ease-out}"; document.head.appendChild(st);
    window.__ui2Show = () => document.documentElement.classList.remove("ui2-wait");
    setTimeout(window.__ui2Show, 1200);
  }
  /* 活潑運動風樣式（ui2.css／ui2.js），每一頁都套用 */
  if (!document.querySelector('link[href="ui2.css"]')) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "ui2.css"; document.head.appendChild(l); const u = document.createElement("script"); u.src = "ui2.js"; u.defer = true; document.head.appendChild(u); }
  addEventListener("storage", e => { if (e.key === KEY_T || e.key === KEY_F) apply() });
})();
