const C='hoc-tieng-trung-v29',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','data/hsk3-strokes.json','data/hsk4-strokes.json','data/hsk5-strokes.json','data/hsk6-strokes.json','data/hsk7-strokes.json','data/hsk8-strokes.json','data/hsk9-strokes.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hoc-tieng-trung-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
