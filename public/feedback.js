/* 使用者回饋：左下角「💬」按鈕開表單；練習題解說的「🚩 回報這題」會自動帶入題目。
   送到 Firestore 的 feedback 集合（不用登入也能送）；只有管理員能在 feedback-admin.html 看。 */
(function () {
  if (new URLSearchParams(location.search).get("embed") === "1") return;
  const TYPES = [["bug", "🚩 題目或答案有錯"], ["site", "🐞 網站壞掉、不能用"], ["idea", "💡 建議、想要的功能"], ["other", "💬 其他"]];
  const esc = s => String(s == null ? "" : s).replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
  const css = document.createElement("style");
  css.textContent = `
#fbBtn{all:unset;position:fixed;left:62px;bottom:14px;z-index:49;cursor:pointer;height:40px;padding:0 14px;border-radius:999px;background:var(--panel,#fff);border:1px solid var(--line,#ddd);color:var(--ink,#222);font-weight:700;font-size:14px;line-height:40px;box-shadow:0 4px 16px rgba(0,0,0,.12)}
#fbDlg{position:fixed;inset:0;z-index:70;background:rgba(10,16,30,.55);display:flex;align-items:center;justify-content:center;padding:16px}
#fbDlg[hidden]{display:none}
#fbDlg .fb{background:var(--panel,#fff);color:var(--ink,#222);border-radius:18px;width:100%;max-width:480px;max-height:calc(100vh - 32px);overflow:auto;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,.3);font-size:15px;line-height:1.5}
#fbDlg h2{margin:0 0 4px;font-size:1.15rem}#fbDlg .m{color:var(--mute,#666);font-size:.85rem;margin:0 0 12px}
#fbDlg label{display:block;font-weight:700;font-size:.88rem;margin:10px 0 4px}
#fbDlg .ty{display:flex;flex-wrap:wrap;gap:6px}
#fbDlg .ty button{all:unset;cursor:pointer;padding:6px 12px;border-radius:999px;border:1px solid var(--line,#ddd);font-size:.88rem}
#fbDlg .ty button.on{background:var(--orange,#1e4fa3);border-color:var(--orange,#1e4fa3);color:#fff;font-weight:700}
#fbDlg textarea,#fbDlg input{width:100%;box-sizing:border-box;font:inherit;padding:8px 10px;border-radius:10px;border:1px solid var(--line,#ccc);background:var(--bg,#fff);color:var(--ink,#222)}
#fbDlg .q{background:var(--panel2,#eef);border-radius:10px;padding:8px 10px;font-size:.85rem;color:var(--mute,#555);max-height:90px;overflow:auto}
#fbDlg .act{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;align-items:center}
#fbDlg .act button{all:unset;cursor:pointer;padding:8px 18px;border-radius:999px;font-weight:700}
#fbDlg .act .send{background:var(--orange,#1e4fa3);color:#fff}#fbDlg .act .send[disabled]{opacity:.5;cursor:default}
#fbDlg .act .cancel{color:var(--mute,#666)}#fbDlg .st{flex:1;font-size:.85rem;color:var(--mute,#666)}
.fbq{all:unset;cursor:pointer;font-size:.82rem;color:var(--mute,#666);text-decoration:underline;margin-top:8px;display:inline-block}
@media (max-width:560px){#fbBtn{width:40px;padding:0;text-align:center;font-size:0}#fbBtn::before{content:"💬";font-size:17px}}
@media print{#fbBtn,#fbDlg{display:none}}`;
  document.head.appendChild(css);

  let ctx = {}, type = "bug";
  function build() {
    const d = document.createElement("div"); d.id = "fbDlg"; d.hidden = true; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = `<div class="fb"><h2>💬 意見回饋</h2><p class="m">發現題目有錯、網站有問題，或有任何建議，都歡迎告訴我們。</p>
      <label>類型</label><div class="ty">${TYPES.map(([k, n]) => `<button type="button" data-t="${k}">${n}</button>`).join("")}</div>
      <div id="fbQ"></div>
      <label for="fbMsg">內容</label><textarea id="fbMsg" rows="5" maxlength="2000" placeholder="請描述哪裡有問題，或你的建議。題目有錯的話，可以附上規則條文或你的理由。"></textarea>
      <label for="fbContact">聯絡方式（選填）</label><input id="fbContact" maxlength="100" placeholder="Email 或 LINE ID，需要回覆你時才會用到">
      <div class="act"><span class="st" id="fbSt"></span><button type="button" class="cancel" id="fbCancel">取消</button><button type="button" class="send" id="fbSend">送出</button></div></div>`;
    document.body.appendChild(d);
    d.onclick = e => { if (e.target === d) close() };
    d.querySelector("#fbCancel").onclick = close;
    d.querySelectorAll(".ty button").forEach(b => b.onclick = () => { type = b.dataset.t; paint() });
    d.querySelector("#fbSend").onclick = send;
    addEventListener("keydown", e => { if (!d.hidden && e.key === "Escape") close() });
    return d;
  }
  let dlg = null;
  function paint() {
    dlg.querySelectorAll(".ty button").forEach(b => b.classList.toggle("on", b.dataset.t === type));
    dlg.querySelector("#fbQ").innerHTML = ctx.qtext ? `<label>回報的題目</label><div class="q">${esc(ctx.qtext)}${ctx.answer ? `<br>本站答案：${esc(ctx.answer)}` : ""}</div>` : "";
  }
  function open(c) {
    if (!dlg) dlg = build();
    ctx = c || {}; type = ctx.qtext ? "bug" : (ctx.type || "idea");
    dlg.querySelector("#fbMsg").value = ""; dlg.querySelector("#fbSt").textContent = ""; dlg.querySelector("#fbSend").disabled = false;
    paint(); dlg.hidden = false; setTimeout(() => dlg.querySelector("#fbMsg").focus(), 50);
  }
  function close() { if (dlg) dlg.hidden = true }
  async function send() {
    const msg = dlg.querySelector("#fbMsg").value.trim(), st = dlg.querySelector("#fbSt"), btn = dlg.querySelector("#fbSend");
    if (!msg) { st.textContent = "請先寫一下內容。"; return }
    btn.disabled = true; st.textContent = "送出中…";
    try {
      if (!window.RH || !RH.ready) throw new Error("no-firebase");
      await RH.ready; if (!RH.fb) throw new Error("no-firebase");
      const F = RH.fb, u = RH.user;
      const cut = (s, n) => String(s || "").slice(0, n);
      await F.addDoc(F.collection(F.db, "feedback"), {
        type, msg: cut(msg, 2000), contact: cut(dlg.querySelector("#fbContact").value.trim(), 100),
        page: cut(location.pathname.split("/").pop() || "index.html", 80), title: cut(document.title, 100),
        qkey: cut(ctx.qkey, 300), qtext: cut(ctx.qtext, 1000), answer: cut(ctx.answer, 300),
        uid: u ? u.uid : null, name: u ? cut(u.displayName, 60) : "", ua: cut(navigator.userAgent, 300),
        status: "new", at: F.serverTimestamp()
      });
      st.textContent = "✅ 已送出，謝謝你的回饋！"; setTimeout(close, 1400);
    } catch (e) {
      console.warn("[回饋] 送出失敗", e); btn.disabled = false;
      st.textContent = "送出失敗，請檢查網路後再試一次。";
    }
  }
  window.openFeedback = open;
  function mount() {
    const b = document.createElement("button"); b.id = "fbBtn"; b.type = "button"; b.textContent = "💬 回饋"; b.title = "意見回饋、回報錯誤";
    b.onclick = () => open(window.fbContext ? window.fbContext() : {});
    document.body.appendChild(b);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", mount) : mount();
})();
