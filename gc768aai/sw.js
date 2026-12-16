/* 河源 · 元旦 2 天 · 全量预缓存。缓存名由构建按内容哈希生成，改内容自动失效 */
const CACHE = 'heyuan-efae4c1b';
const CORE = [
  "./",
  "./index.html",
  "./day-1.html",
  "./day-2.html",
  "./spots.html",
  "./spot-wanlvhu.html",
  "./spot-guifengta.html",
  "./spot-konglong.html",
  "./budget.html",
  "./checklist.html",
  "./assets/app.css",
  "./assets/app.js",
  "./assets/apple-touch-icon.png",
  "./assets/photos/cover-wanlvhu.jpg",
  "./assets/photos/shot-wanlvhu-0.jpg",
  "./assets/photos/shot-wanlvhu-1.jpg",
  "./assets/photos/shot-wanlvhu-2.jpg",
  "./assets/photos/cover-guifengta.jpg",
  "./assets/photos/shot-guifengta-0.jpg",
  "./assets/photos/shot-guifengta-1.jpg",
  "./assets/photos/cover-konglong.jpg",
  "./assets/photos/shot-konglong-0.jpg",
  "./assets/photos/shot-konglong-1.jpg",
  "./assets/photos/shot-konglong-2.jpg"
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
