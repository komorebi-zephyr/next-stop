/* 庐山 · 元旦 2 天 · 全量预缓存。缓存名由构建按内容哈希生成，改内容自动失效 */
const CACHE = 'lushan-f5368589';
const CORE = [
  "./",
  "./index.html",
  "./day-1.html",
  "./day-2.html",
  "./spots.html",
  "./spot-hanpokou.html",
  "./spot-wulaofeng.html",
  "./spot-sandiequan.html",
  "./spot-jinxiugu.html",
  "./spot-huaijing.html",
  "./spot-datianchi.html",
  "./spot-meilu.html",
  "./spot-donglin.html",
  "./backup.html",
  "./budget.html",
  "./checklist.html",
  "./assets/app.css",
  "./assets/app.js",
  "./assets/apple-touch-icon.png",
  "./assets/photos/cover-hanpokou.jpg",
  "./assets/photos/shot-hanpokou-0.jpg",
  "./assets/photos/cover-wulaofeng.jpg",
  "./assets/photos/shot-wulaofeng-0.jpg",
  "./assets/photos/cover-sandiequan.jpg",
  "./assets/photos/shot-sandiequan-0.jpg",
  "./assets/photos/cover-jinxiugu.jpg",
  "./assets/photos/shot-jinxiugu-0.jpg",
  "./assets/photos/shot-jinxiugu-1.jpg",
  "./assets/photos/cover-huaijing.jpg",
  "./assets/photos/shot-huaijing-0.jpg",
  "./assets/photos/shot-huaijing-1.jpg",
  "./assets/photos/cover-datianchi.jpg",
  "./assets/photos/shot-datianchi-0.jpg",
  "./assets/photos/cover-meilu.jpg",
  "./assets/photos/shot-meilu-0.jpg",
  "./assets/photos/cover-donglin.jpg",
  "./assets/photos/shot-donglin-0.jpg",
  "./assets/photos/shot-donglin-1.jpg"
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
