/* 肇庆 · 元旦 2 天 · 全量预缓存。缓存名由构建按内容哈希生成，改内容自动失效 */
const CACHE = 'zhaoqing-e399e769';
const CORE = [
  "./",
  "./index.html",
  "./day-1.html",
  "./day-2.html",
  "./spots.html",
  "./spot-dinghushan.html",
  "./spot-qixingyan.html",
  "./spot-songchengqiang.html",
  "./budget.html",
  "./checklist.html",
  "./assets/app.css",
  "./assets/app.js",
  "./assets/apple-touch-icon.png",
  "./assets/photos/cover-dinghushan.jpg",
  "./assets/photos/shot-dinghushan-0.jpg",
  "./assets/photos/shot-dinghushan-1.jpg",
  "./assets/photos/cover-qixingyan.jpg",
  "./assets/photos/shot-qixingyan-0.jpg",
  "./assets/photos/shot-qixingyan-1.jpg",
  "./assets/photos/shot-qixingyan-2.jpg",
  "./assets/photos/cover-songchengqiang.jpg",
  "./assets/photos/shot-songchengqiang-0.jpg",
  "./assets/photos/shot-songchengqiang-1.jpg",
  "./assets/photos/shot-songchengqiang-2.jpg"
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
