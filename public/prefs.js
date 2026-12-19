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

  const css = document.createElement("style");
  css.textContent = `
html[data-theme=dark]{--bg:#14110f;--panel:#1e1a17;--panel2:#27221e;--line:#3a332d;--ink:#f3ece4;--mute:#a99d90;--orange:#f07c2a;--orange2:#ffb070;--tint:#2a221b;color-scheme:dark}
html[data-theme=dark] body{background:var(--bg)!important}
html[data-theme=dark] .card{background:linear-gradient(135deg,color-mix(in srgb,var(--acc,#e0661a) 22%,var(--panel)) 0,var(--panel) 55%)!important}
html[data-theme=dark] #installCard{background:var(--panel)!important}
html[data-theme=dark] .tab.on{color:var(--bg)!important}
html[data-theme=light]{--bg:#f7f5f1;--panel:#ffffff;--panel2:#f1ede6;--line:#e3ddd2;--ink:#231c14;--mute:#7a7064;--orange:#e0661a;--orange2:#a8490a;--good:#2f8a3b;--bad:#c0392b;--on:#ffffff;color-scheme:light}
#uiBtn{all:unset;position:fixed;left:14px;bottom:14px;z-index:49;cursor:pointer;width:40px;height:40px;border-radius:50%;background:var(--panel,#fff);border:1px solid var(--line,#ddd);color:var(--ink,#222);font-weight:700;font-size:15px;text-align:center;line-height:40px;box-shadow:0 4px 16px rgba(0,0,0,.12)}
#uiPanel{position:fixed;left:14px;bottom:62px;z-index:49;background:var(--panel,#fff);border:1px solid var(--line,#ddd);color:var(--ink,#222);border-radius:14px;padding:12px 14px;box-shadow:0 6px 20px rgba(0,0,0,.18);font-size:14px;line-height:1.5}
#uiPanel b{display:block;margin:4px 0;font-size:13px;color:var(--mute,#666)}
#uiPanel .r{display:flex;gap:6px;margin-bottom:8px}
#uiPanel button{all:unset;cursor:pointer;padding:5px 11px;border-radius:999px;border:1px solid var(--line,#ddd);font-size:14px}
#uiPanel button.on{background:var(--orange,#e0661a);border-color:var(--orange,#e0661a);color:#fff;font-weight:700}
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
  addEventListener("storage", e => { if (e.key === KEY_T || e.key === KEY_F) apply() });
})();
