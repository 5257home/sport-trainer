/* 訓練課表與行事曆共用工具：日期、重複規則（每週幾）、哪幾天要練 */
window.TR = (function () {
  const pad = n => String(n).padStart(2, "0");
  const ds = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const pd = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d) };
  const add = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d) };
  const today = () => ds(new Date());
  const DOW = "日一二三四五六";
  const md = s => (+s.slice(5, 7)) + "/" + (+s.slice(8, 10));
  /* 這個項目在某天要不要練：days 空的＝只有開始那天；有勾星期＝開始到結束之間的那幾天 */
  const occurs = (it, s) => !!it.start && s >= it.start && s <= (it.end || it.start)
    && (it.days && it.days.length ? it.days.includes(pd(s).getDay()) : s === it.start);
  const sortDays = a => a.slice().sort((x, y) => ((x + 6) % 7) - ((y + 6) % 7));
  const sched = it => it.days && it.days.length
    ? `每週${sortDays(it.days).map(d => DOW[d]).join("、")}（${md(it.start)}～${md(it.end || it.start)}）`
    : `${md(it.start)}（週${DOW[pd(it.start).getDay()]}）`;
  const occList = (it, from, to) => { const r = []; for (let s = from; s <= to; s = add(s, 1)) if (occurs(it, s)) r.push(s); return r };
  const weekStart = s => { const d = pd(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ds(d) };
  /* 新增表單：名稱、內容、日期、重複星期、結束日期 */
  const form = (id, btn) => `<div class="trf">
    <input type="text" id="${id}T" maxlength="60" placeholder="訓練名稱，例：核心訓練、投籃 100 球">
    <textarea id="${id}D" maxlength="500" placeholder="內容（可不填），例：棒式 3 組×60 秒、側棒式 3 組×30 秒"></textarea>
    <div class="row"><span>開始</span><input type="date" id="${id}S" value="${today()}"><span>結束</span><input type="date" id="${id}E" value="${add(today(), 27)}"></div>
    <div class="row trdays" id="${id}W"><span>重複</span>${[1, 2, 3, 4, 5, 6, 0].map(d => `<button type="button" class="trd" data-d="${d}">${DOW[d]}</button>`).join("")}<span class="kbd">不勾＝只有開始那天</span></div>
    <div class="row">${btn}</div></div>`;
  const readForm = id => {
    const g = k => document.getElementById(id + k);
    const days = [...g("W").querySelectorAll(".trd.on")].map(b => +b.dataset.d);
    const start = g("S").value || today();
    let end = days.length ? (g("E").value || start) : start; if (end < start) end = start;
    return { title: g("T").value.trim().slice(0, 60), detail: g("D").value.trim().slice(0, 500), days, start, end };
  };
  const bindForm = id => { const w = document.getElementById(id + "W"); if (w) w.querySelectorAll(".trd").forEach(b => b.onclick = () => b.classList.toggle("on")) };
  const css = `.trf{display:grid;gap:8px}.trf input[type=text],.trf textarea{width:100%;box-sizing:border-box}
.trd{all:unset;cursor:pointer;width:30px;height:30px;border-radius:50%;border:1px solid var(--line);text-align:center;line-height:30px;font-weight:700;font-size:.85rem}
.trd.on{background:var(--hot,#ff5a1f);border-color:var(--hot,#ff5a1f);color:#fff}
.chk{all:unset;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;min-width:44px;padding:4px 8px;border-radius:10px;border:2px solid var(--line);font-size:.8rem;font-weight:700;line-height:1.25;text-align:center}
.chk.done{background:#2f8a3b;border-color:#2f8a3b;color:#fff}.chk[disabled]{opacity:.45;cursor:default}.chk.today{border-color:var(--hot,#ff5a1f)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-top:8px}
.cal .h{text-align:center;font-size:.78rem;color:var(--mute);font-weight:700}
.cal button{all:unset;cursor:pointer;min-height:58px;border:1px solid var(--line);border-radius:8px;padding:3px 4px;font-size:.72rem;line-height:1.3;background:var(--panel);overflow:hidden;box-sizing:border-box}
.cal button.out{opacity:.4}.cal button.td{border:2px solid var(--hot,#ff5a1f)}.cal button.sel{background:var(--panel2);box-shadow:inset 0 0 0 2px var(--ink)}
.cal b{display:block;font-size:.82rem}.cal .ev{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-radius:4px;padding:0 3px;margin-top:1px;color:#fff}
.k-比賽{background:#d6202f}.k-練習{background:#1d4ea0}.k-集合{background:#7a3cc4}.k-其他{background:#5b6577}.k-訓練{background:#1f8a4c}.k-作業{background:#e07000}
@media(max-width:560px){.cal button{min-height:46px}.cal .ev{font-size:0;height:5px;padding:0}}`;
  if (!document.getElementById("trCss")) { const st = document.createElement("style"); st.id = "trCss"; st.textContent = css; document.head.appendChild(st) }
  return { ds, pd, add, today, DOW, md, occurs, sched, occList, weekStart, form, readForm, bindForm };
})();
