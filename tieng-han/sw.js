// Chỉ quản lý bộ nhớ đệm có tiền tố tieng-han-, không đụng tới app tiếng Trung
const P = 'tieng-han-', C = P + 'v5';
const BAI = Array.from({ length: 72 }, (_, i) => `data/bai-${String(i + 1).padStart(2, '0')}.js`);
const F = ['./', 'style.css', 'app.js', 'bai.js', 'bai-tap.js', 'ban-phim.js', 'tro-choi.js', 'topik.js', 'data/topik-1.js', 'data/topik-1b.js', 'data/topik-2.js', 'data/topik-viet.js', 'data/hangul.js', 'manifest.webmanifest', 'icon-192.png'].concat(BAI);
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith(P) && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const cp = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, cp))); }
    return r;
  }).catch(() => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || Response.error())));
});
