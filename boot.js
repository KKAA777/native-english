(function(){
'use strict';
var VER='f48f8ffa57',CACHE='native-english-'+VER,F=[{"k":"stage","u":"data/found.44850397e4.json","n":69925},{"k":"stage","u":"data/core1.dc998a6d29.json","n":564654},{"k":"stage","u":"data/core2.de8e2a9f82.json","n":389175},{"k":"stage","u":"data/uni.8df7d12c2a.json","n":26840},{"k":"blocks","u":"data/blocks-found.4182e3025e.json","n":193064},{"k":"blocks","u":"data/blocks-core1.9581c260b8.json","n":1565779},{"k":"blocks","u":"data/blocks-core2.a371a41ee4.json","n":1665941},{"k":"blocks","u":"data/blocks-uni.c4f348d3d5.json","n":61107},{"k":"meta","u":"data/meta.c02e4aa1fb.json","n":89796},{"k":"senses","u":"data/senses.2d50704824.json","n":1192083},{"k":"patterns","u":"data/patterns.8cee2c2b10.json","n":202594},{"k":"vocab","u":"data/vocab.16192bb47b.json","n":833340}];
var http=location.protocol.indexOf('http')===0;
function $(id){return document.getElementById(id)}
function onReady(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);else fn()}
function start(){
  var sp=$('splash');if(sp&&sp.parentNode)sp.parentNode.removeChild(sp);
  window.NE_VER=VER;window.NE_FILES=F;
  window.NE_APP();
  setTimeout(register,1500);
}
/* standalone file: data is already inline */
if(window.COURSE&&window.VOCAB){window.NE_INLINE=true;onReady(start);return}

var total=0,got=0,fresh=false,t0=Date.now();
F.forEach(function(f){total+=f.n});
function mb(n){return (n/1048576).toFixed(1)}
function prog(){
  var b=$('pbar'),t=$('ptxt');
  if(b)b.style.width=Math.min(100,100*got/total).toFixed(1)+'%';
  if(t&&fresh)t.textContent='Saving lessons for offline use: '+mb(got)+' / '+mb(total)+' MB';
}
function openCache(){
  if(!http||!('caches' in window))return Promise.resolve(null);
  return caches.open(CACHE).catch(function(){return null});
}
function readBody(r,f){
  if(!r.body||!r.body.getReader||!window.TextDecoder)return r.text().then(function(t){got+=f.n;prog();return t});
  var rd=r.body.getReader(),dec=new TextDecoder('utf-8'),parts=[],seen=0;
  function pump(){return rd.read().then(function(x){
    if(x.done){parts.push(dec.decode());got+=Math.max(0,f.n-seen);prog();return parts.join('')}
    seen+=x.value.length;got+=x.value.length;prog();parts.push(dec.decode(x.value,{stream:true}));return pump();
  })}
  return pump();
}
function getOne(f,cache){
  var hit=cache?caches.match(f.u).catch(function(){return null}):Promise.resolve(null);
  return hit.then(function(h){
    if(h)return h.text().then(function(t){got+=f.n;prog();return t});
    fresh=true;$('splash')&&$('splash').classList.add('first');
    return fetch(f.u).then(function(r){
      if(!r.ok)throw new Error('HTTP '+r.status);
      return readBody(r,f).then(function(t){
        if(cache)cache.put(f.u,new Response(t,{headers:{'Content-Type':'application/json'}})).catch(function(){});
        return t;
      });
    });
  });
}
function build(P1,texts){
  var C={stages:[]},V=null;
  P1.forEach(function(f,i){
    var d=JSON.parse(texts[i]);
    if(f.k==='stage')C.stages.push(d);
    else if(f.k==='vocab')V=d;
    else if(f.k==='meta'){for(var k in d)C[k]=d[k]}
    else C[f.k]=d;
  });
  window.COURSE=C;window.VOCAB=V;
}
function attach(t){
  var d=JSON.parse(t),st=(window.COURSE.stages||[]).find(function(s){return s.id===d.st});
  if(st)st.units.forEach(function(u){u.lessons.forEach(function(l){if(d.b[l.id])l.blocks=d.b[l.id]})});
}
/* Lesson texts (the part that grows) load after the app starts when they are already saved on this device. */
function load(){
  got=0;prog();
  var P1=F.filter(function(f){return f.k!=='blocks'}),P2=F.filter(function(f){return f.k==='blocks'});
  openCache().then(function(cache){
    var chk=cache?Promise.all(P2.map(function(f){return caches.match(f.u).then(function(h){return !!h},function(){return false})})):Promise.resolve(P2.map(function(){return false}));
    return chk.then(function(have){
      var warm=have.every(Boolean);
      var p1=Promise.all(P1.map(function(f){return getOne(f,cache)}));
      var t2=P2.map(function(f){var p=getOne(f,cache);p.catch(function(){});return p});
      return p1.then(function(texts){
        build(P1,texts);
        var BLP={};
        P2.forEach(function(f,i){var p=t2[i].then(attach);p.catch(function(){});BLP[f.u.replace(/^data\/blocks-|\.[0-9a-f]+\.json$/g,'')]=p});
        window.NE_BLOCKS=function(id){return BLP[id]||Promise.resolve()};
        var all=Promise.all(P2.map(function(f,i){return BLP[f.u.replace(/^data\/blocks-|\.[0-9a-f]+\.json$/g,'')]}));
        return warm?null:all;
      });
    });
  }).then(function(){
    window.NE_LOADMS=Date.now()-t0;
    onReady(start);
  }).catch(function(e){
    onReady(function(){
      var t=$('ptxt'),b=$('pretry');
      if(t)t.textContent=(navigator.onLine===false?'You are offline, and the lessons have not been saved on this device yet. Connect once to download them.':'The lessons could not be downloaded ('+(e&&e.message||'error')+'). Check your connection and try again.');
      if(b){b.style.display='';b.onclick=function(){b.style.display='none';load()}}
      var s=$('splash');if(s)s.classList.add('first','err');
    });
  });
}
load();

/* ---------- service worker: offline cache and updates ---------- */
function register(){
  if(!http||!('serviceWorker' in navigator))return;
  var had=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(function(reg){
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')reg.update().catch(function(){})});
  }).catch(function(){});
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    if(!had){had=true;return}
    if($('upd'))return;
    var d=document.createElement('div');d.id='upd';d.className='upd';
    d.innerHTML='<span>A new version of the lessons is ready.</span><button class="btn small primary" type="button">Reload</button><button class="btn small" type="button" aria-label="Later">Later</button>';
    d.querySelectorAll('button')[0].onclick=function(){location.reload()};
    d.querySelectorAll('button')[1].onclick=function(){d.parentNode.removeChild(d)};
    document.body.appendChild(d);
  });
  try{
    var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
    if(standalone&&navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(function(p){if(!p)navigator.storage.persist()});
  }catch(e){}
}
})();
