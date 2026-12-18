const CACHE='native-english-a2f25be767';
const SHELL=["./","index.html","app.css","app.js","viz.js","boot.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png"];
const DATA=["data/found.2f25328af5.json","data/core1.8652deafcc.json","data/core2.861c5ca34d.json","data/uni.a42ff73b6d.json","data/blocks-found.9e1e267a52.json","data/blocks-core1.d5fc49290e.json","data/blocks-core2.2087ecf031.json","data/blocks-uni.c4f348d3d5.json","data/meta.c02e4aa1fb.json","data/senses.719c3d79f0.json","data/patterns.f60ea9f770.json","data/vocab.33ee81e773.json"];
function fresh(c,u){return fetch(new Request(u,{cache:'reload'})).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return c.put(u,r)})}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fresh(c,u)).concat(DATA.map(u=>caches.match(u).then(h=>h?c.put(u,h):fresh(c,u)))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.indexOf('native-english-')===0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;if(new URL(q.url).origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?c.match('index.html'):null)).then(r=>r||fetch(q).then(res=>{if(res.ok&&/\/data\//.test(q.url))c.put(q,res.clone());return res}))).catch(()=>caches.match('index.html')))});
