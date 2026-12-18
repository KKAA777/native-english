(function(){
'use strict';
var VER='dca0ac148a',CACHE='native-english-'+VER,F=[{"k":"stage","u":"data/found.679adfbee9.json","n":229138},{"k":"stage","u":"data/core1.9ba86b3bb2.json","n":407340},{"k":"stage","u":"data/core2.a8dafb26bd.json","n":171482},{"k":"stage","u":"data/uni.258dd6c24b.json","n":92451},{"k":"meta","u":"data/meta.1f059a33dc.json","n":88910},{"k":"senses","u":"data/senses.66553f1739.json","n":560908},{"k":"vocab","u":"data/vocab.ab51f3d96b.json","n":833425}];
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
function load(){
  got=0;prog();
  openCache().then(function(cache){
    return Promise.all(F.map(function(f){return getOne(f,cache)}));
  }).then(function(texts){
    var C={stages:[]},V=null;
    F.forEach(function(f,i){
      var d=JSON.parse(texts[i]);
      if(f.k==='stage')C.stages.push(d);
      else if(f.k==='vocab')V=d;
      else if(f.k==='meta'){for(var k in d)C[k]=d[k]}
      else C[f.k]=d;
    });
    window.COURSE=C;window.VOCAB=V;window.NE_LOADMS=Date.now()-t0;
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
