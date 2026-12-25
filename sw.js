const CACHE='native-english-33adfccfa8';
const SHELL=["./","index.html","app.css","app.js","viz.js","boot.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png"];
const DATA=["data/found.44850397e4.json","data/core1.db3ba0dffa.json","data/core2.dbcafea870.json","data/uni.173c2e24cc.json","data/blocks-found.4182e3025e.json","data/blocks-core1.9581c260b8.json","data/blocks-core2.29978563e0.json","data/blocks-uni.c4f348d3d5.json","data/meta.c02e4aa1fb.json","data/senses.633a52c2fa.json","data/patterns.b4b42c8b18.json","data/vocab.16192bb47b.json"];
function fresh(c,u){return fetch(new Request(u,{cache:'reload'})).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return c.put(u,r)})}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fresh(c,u)).concat(DATA.map(u=>caches.match(u).then(h=>h?c.put(u,h):fresh(c,u)))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.indexOf('native-english-')===0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;if(new URL(q.url).origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?c.match('index.html'):null)).then(r=>r||fetch(q).then(res=>{if(res.ok&&/\/data\//.test(q.url))c.put(q,res.clone());return res}))).catch(()=>caches.match('index.html')))});
