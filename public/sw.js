/* 運動訓練中心：離線快取
   - 安裝時先存好首頁、所有練習頁（清單來自 rules-docs.js 的 PAGE_SET）與共用程式，球場上沒網路也能開
   - 網頁與程式：先連網路（3 秒內沒回應就用快取），拿到新版會順便更新快取
   - 圖片與字型：先用快取，背景再更新
   - 規則 PDF 很大，不放進快取 */
const CACHE = "sport-trainer-v147";
const CORE = ["/", "/index.html", "/rules.html", "/teams.html", "/exam-common.html", "/me.html", "/practice.html", "/nav.js", "/profile.js", "/kickball.html", "/engine.css", "/engine-a.js", "/engine-b.js",
  "/rules-docs.js", "/prefs.js", "/ui2.css", "/ui2.js", "/plan.html", "/train.js", "/photos.js", "/icons/icon-192.png", "/feedback.js", "/auth.js", "/firebase-config.js", "/manifest.webmanifest",
  "/icons/icon-192.png", "/icons/favicon.png", "/icons/pickleball.svg", "/icons/woodball.svg"];
let PAGES = [];
try { importScripts("/rules-docs.js"); PAGES = Object.keys(self.RULE_PAGE_SET || {}).map(p => "/" + p + ".html"); } catch (e) { }

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([...CORE, ...PAGES].map(u => c.add(new Request(u, { cache: "reload" })).catch(() => { })))));
});
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const put = (r, res) => { if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; };
const fromCache = r => caches.match(r, { ignoreSearch: true });

function networkFirst(e, r) {
  const net = fetch(r).then(res => put(r, res));
  const timeout = new Promise(ok => setTimeout(ok, 3000));
  return Promise.race([net.catch(() => null), timeout.then(() => fromCache(r))]).then(res => res
    || net.catch(() => null).then(x => x || fromCache(r))
  ).then(res => res || (r.mode === "navigate" ? fromCache("/index.html") : Response.error()));
}
function cacheFirst(e, r) {
  return fromCache(r).then(hit => {
    const net = fetch(r).then(res => put(r, res)).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return net.then(res => res || Response.error());
  });
}
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  const same = u.origin === location.origin;
  const fonts = /^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  if (!same && !fonts) return;
  if (u.pathname.endsWith(".pdf")) return;
  if (fonts || /\.(png|jpe?g|webp|gif|svg|woff2?)$/i.test(u.pathname)) { e.respondWith(cacheFirst(e, r)); return; }
  e.respondWith(networkFirst(e, r));
});
