// Chỉ dọn bộ nhớ của chính app này, không đụng bộ nhớ của app tiếng Trung cùng địa chỉ
const P='hoc-tieng-anh-',C=P+'v4',F=['./','index.html','data.js','ex.js','app.js','ielts.js','start.js','data/ipa.js','data/a1.js','data/a2.js','data/b1.js','data/b2.js','data/c1.js','data/full1.js','data/full2.js','data/bank.js','data/ielts1.js','data/ielts2.js','data/ielts3.js','data/ieltsx.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)))}return r}).catch(()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('index.html'):Response.error())))))});
