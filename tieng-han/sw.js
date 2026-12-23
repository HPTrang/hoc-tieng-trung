// Chỉ quản lý bộ nhớ đệm có tiền tố tieng-han-, không đụng tới app tiếng Trung
const P = 'tieng-han-', C = P + 'v1';
const F = ['./', 'style.css', 'app.js', 'data/hangul.js', 'data/bai-01.js', 'data/bai-02.js', 'data/bai-03.js', 'manifest.webmanifest', 'icon-192.png'];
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
