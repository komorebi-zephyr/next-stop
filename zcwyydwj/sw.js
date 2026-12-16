/* 清远 · 元旦 2 天 · 全量预缓存。缓存名由构建按内容哈希生成，改内容自动失效 */
const CACHE = 'qingyuan-5043efea';
const CORE = [
  "./",
  "./index.html",
  "./day-1.html",
  "./day-2.html",
  "./spots.html",
  "./spot-dixiehe.html",
  "./spot-wanshan.html",
  "./spot-yaozhai.html",
  "./spot-jinshan.html",
  "./budget.html",
  "./checklist.html",
  "./assets/app.css",
  "./assets/app.js",
  "./assets/apple-touch-icon.png",
  "./assets/photos/cover-dixiehe.jpg",
  "./assets/photos/shot-dixiehe-0.jpg",
  "./assets/photos/shot-dixiehe-1.jpg",
  "./assets/photos/cover-wanshan.jpg",
  "./assets/photos/shot-wanshan-0.jpg",
  "./assets/photos/shot-wanshan-1.jpg",
  "./assets/photos/cover-yaozhai.jpg",
  "./assets/photos/shot-yaozhai-0.jpg",
  "./assets/photos/shot-yaozhai-1.jpg",
  "./assets/photos/shot-yaozhai-2.jpg",
  "./assets/photos/cover-jinshan.jpg",
  "./assets/photos/shot-jinshan-0.jpg",
  "./assets/photos/shot-jinshan-1.jpg"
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
