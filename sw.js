const CACHE='native-english-dca0ac148a';
const SHELL=["./","index.html","app.css","app.js","viz.js","boot.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
const DATA=["data/found.679adfbee9.json","data/core1.9ba86b3bb2.json","data/core2.a8dafb26bd.json","data/uni.258dd6c24b.json","data/meta.1f059a33dc.json","data/senses.66553f1739.json","data/vocab.ab51f3d96b.json"];
function fresh(c,u){return fetch(new Request(u,{cache:'reload'})).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return c.put(u,r)})}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fresh(c,u)).concat(DATA.map(u=>caches.match(u).then(h=>h?c.put(u,h):fresh(c,u)))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.indexOf('native-english-')===0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;if(new URL(q.url).origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?c.match('index.html'):null)).then(r=>r||fetch(q).then(res=>{if(res.ok&&/\/data\//.test(q.url))c.put(q,res.clone());return res}))).catch(()=>caches.match('index.html')))});
