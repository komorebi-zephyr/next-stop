/* 呼伦贝尔 · 元旦 5 天 · 全量预缓存。缓存名由构建按内容哈希生成，改内容自动失效 */
const CACHE = 'hulunbuir-5d996cb8';
const CORE = [
  "./",
  "./index.html",
  "./day-1.html",
  "./day-2.html",
  "./day-3.html",
  "./day-4.html",
  "./day-5.html",
  "./spots.html",
  "./spot-morigele.html",
  "./spot-manzhouli.html",
  "./spot-ergun.html",
  "./spot-baihualin.html",
  "./spot-aoluguya.html",
  "./spot-xuecun.html",
  "./spot-budonghe.html",
  "./spot-aershan.html",
  "./budget.html",
  "./checklist.html",
  "./assets/app.css",
  "./assets/app.js",
  "./assets/apple-touch-icon.png",
  "./assets/photos/cover-morigele.jpg",
  "./assets/photos/shot-morigele-0.jpg",
  "./assets/photos/shot-morigele-1.jpg",
  "./assets/photos/cover-manzhouli.jpg",
  "./assets/photos/shot-manzhouli-0.jpg",
  "./assets/photos/shot-manzhouli-1.jpg",
  "./assets/photos/shot-manzhouli-2.jpg",
  "./assets/photos/cover-ergun.jpg",
  "./assets/photos/shot-ergun-0.jpg",
  "./assets/photos/shot-ergun-1.jpg",
  "./assets/photos/cover-baihualin.jpg",
  "./assets/photos/shot-baihualin-0.jpg",
  "./assets/photos/cover-aoluguya.jpg",
  "./assets/photos/shot-aoluguya-0.jpg",
  "./assets/photos/shot-aoluguya-1.jpg",
  "./assets/photos/cover-xuecun.jpg",
  "./assets/photos/shot-xuecun-0.jpg",
  "./assets/photos/cover-budonghe.jpg",
  "./assets/photos/shot-budonghe-0.jpg",
  "./assets/photos/cover-aershan.jpg",
  "./assets/photos/shot-aershan-0.jpg",
  "./assets/photos/shot-aershan-1.jpg",
  "./assets/photos/shot-aershan-2.jpg"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    const network = fetch(req).catch(() => null);
    const timeout = new Promise((r) => setTimeout(r, 1500));
    e.respondWith(
      Promise.race([network, timeout])
        .then((res) => res || caches.match(req, { ignoreSearch: true }))
        .then((res) => res || caches.match('./index.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
