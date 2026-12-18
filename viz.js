/* Interactive and visual lesson blocks. Each block arrives as {t, raw, lab}. */
(function(){
'use strict';
var H=function(){return window.__h};
function esc(s){return H().esc(s)}
function md(s){return H().md(s)}
function el(h){return H().el(h)}
function say(t){H().speak(t)}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function sp(s,d){return String(s||'').split(d).map(function(x){return x.trim()})}
function F(raw){return sp(raw,'||')}
function done(node){if(!node.dataset.acted){node.dataset.acted=1;node.dispatchEvent(new CustomEvent('act',{bubbles:true}))}}
var NS='http://www.w3.org/2000/svg';
function head(kind,title){return '<div class="kind">'+kind+'</div>'+(title?'<div class="vtitle">'+md(title)+'</div>':'')}
function zh(z){return z?'<div class="zhline"><button class="zhbtn" data-zh>中 Chinese</button><div class="zh">'+md(z)+'</div></div>':''}

/* ===== timeline ===== */
function parseMarks(s){return sp(s,' ').filter(Boolean).map(function(tok){var m=tok.match(/^(\w+)@(-?\d+(?:\.\d+)?)(?:\.\.(-?\d+(?:\.\d+)?))?(?::(.+))?$/);if(!m)return null;return {k:m[1],a:+m[2],b:m[3]!=null?+m[3]:null,lab:m[4]?m[4].replace(/_/g,' '):''}}).filter(Boolean)}
function tlSVG(marks,opt){
  opt=opt||{};var W=opt.w||340,Hh=opt.h||96,L=22,R=W-22,y=opt.small?40:56;
  var X=function(v){return L+(v+10)/20*(R-L)};
  var s='<svg class="tl" viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="timeline">';
  s+='<line x1="'+L+'" y1="'+y+'" x2="'+(R+8)+'" y2="'+y+'" class="ax"/><path d="M'+(R+8)+' '+(y-5)+' L'+(R+16)+' '+y+' L'+(R+8)+' '+(y+5)+'z" class="axh"/>';
  if(!opt.small){s+='<text x="'+L+'" y="'+(y+26)+'" class="lb">past</text><text x="'+(R-30)+'" y="'+(y+26)+'" class="lb">future</text>'}
  s+='<line x1="'+X(0)+'" y1="'+(y-30)+'" x2="'+X(0)+'" y2="'+(y+14)+'" class="now"/><text x="'+(X(0)-12)+'" y="'+(y+28)+'" class="nowt">now</text>';
  (marks||[]).forEach(function(m){
    var a=X(m.a),b=m.b!=null?X(m.b):a;
    if(m.k==='pt')s+='<circle cx="'+a+'" cy="'+y+'" r="7" class="mk pt"/>';
    else if(m.k==='span')s+='<rect x="'+Math.min(a,b)+'" y="'+(y-6)+'" width="'+Math.abs(b-a)+'" height="12" rx="6" class="mk span"/>';
    else if(m.k==='prog'){var d='M'+a+' '+y,st=(b-a)/Math.max(4,Math.round(Math.abs(b-a)/9));for(var x=a,i=0;x<b-0.1;x+=st,i++){d+=' Q'+(x+st/2)+' '+(y+(i%2?9:-9))+' '+(x+st)+' '+y}s+='<path d="'+d+'" class="mk prog"/>'}
    else if(m.k==='rep'){for(var x2=a;x2<=b+0.1;x2+=(b-a)/Math.max(1,Math.round((m.b-m.a)/1.5)))s+='<text x="'+(x2-4)+'" y="'+(y+5)+'" class="mk rep">×</text>'}
    else if(m.k==='arrow')s+='<line x1="'+a+'" y1="'+(y-16)+'" x2="'+b+'" y2="'+(y-16)+'" class="mk arr"/><path d="M'+b+' '+(y-21)+' L'+(b+(b>=a?8:-8))+' '+(y-16)+' L'+b+' '+(y-11)+'z" class="mk arrh"/>';
    else if(m.k==='ref')s+='<path d="M'+(a-6)+' '+(y-24)+' L'+(a+6)+' '+(y-24)+' L'+a+' '+(y-14)+'z" class="mk ref"/>';
    else if(m.k==='q')s+='<text x="'+(a-5)+'" y="'+(y+6)+'" class="mk qm">?</text>';
    if(m.lab&&!opt.small)s+='<text x="'+(((a+b)/2)-m.lab.length*3.2)+'" y="'+(y-30)+'" class="mlab">'+esc(m.lab)+'</text>';
  });
  return s+'</svg>';
}
function tl(b){
  var f=F(b.raw),items=sp(f[1],';;').map(function(it){var p=it.split(' = '),q=(p[1]||'').split(' # ');return {s:p[0].trim(),m:parseMarks(q[0]),c:(q[1]||'').trim()}});
  var n=el('<div class="blk prac viz">'+head('See it on a timeline',f[0])+'<div class="tabs"></div><div class="tlbox"></div><div class="tlcap"></div>'+zh(f[2])+'</div>');
  var tabs=n.querySelector('.tabs'),box=n.querySelector('.tlbox'),cap=n.querySelector('.tlcap');
  function show(i){[].forEach.call(tabs.children,function(c,j){c.classList.toggle('on',i===j)});var it=items[i];box.innerHTML=tlSVG(it.m);cap.innerHTML='<b>'+md(it.s)+'</b> <button class="spk" data-say="'+esc(it.s.replace(/\*/g,''))+'">🔊</button>'+(it.c?'<div class="small muted">'+md(it.c)+'</div>':'');box.firstChild.classList.add('pop')}
  items.forEach(function(it,i){var bt=el('<button class="chip">'+md(it.s)+'</button>');bt.onclick=function(){show(i);if(i)done(n)};tabs.appendChild(bt)});
  show(0);return n;
}
function tlq(b){
  var f=F(b.raw),opts=sp(f[1],' | ').map(function(o){var ok=o.charAt(0)==='*';return {m:parseMarks(ok?o.slice(1):o),ok:ok}});opts=shuffle(opts);
  var n=el('<div class="blk prac">'+head('Pick the timeline')+'<div>'+md(f[0])+' <button class="spk" data-say="'+esc(f[0].replace(/\*|"/g,''))+'">🔊</button></div><div class="tlopts"></div><div class="why">'+md(f[2]||'')+zh(f[3])+'</div></div>');
  var box=n.querySelector('.tlopts');
  opts.forEach(function(o){var bt=el('<button class="tlopt">'+tlSVG(o.m,{small:true,h:62})+'</button>');bt.__ok=o.ok;bt.onclick=function(){if(n.dataset.done)return;n.dataset.done=1;[].forEach.call(box.children,function(c,i){if(opts[i].ok)c.classList.add('right')});if(!o.ok)bt.classList.add('wrong');n.querySelector('.why').classList.add('show');done(n)};box.appendChild(bt)});
  return n;
}

/* ===== grid (e.g. tense map, conditionals) ===== */
function grid(b){
  var f=F(b.raw),cols=sp(f[1],' | '),rows=sp(f[2],';;').map(function(r){var p=r.split(' = ');return {h:p[0].trim(),c:sp(p.slice(1).join(' = '),' | ')}});
  var h='<div class="blk prac viz">'+head('Tap a box',f[0])+'<div style="overflow-x:auto"><table class="vgrid"><tr><th></th>'+cols.map(function(c){return '<th>'+md(c)+'</th>'}).join('')+'</tr>';
  rows.forEach(function(r,ri){h+='<tr><th>'+md(r.h)+'</th>'+r.c.map(function(c,ci){var t=c.split(' ~ ')[0];return '<td><button class="gcell" data-r="'+ri+'" data-c="'+ci+'">'+md(t.split(' ^ ')[0])+'</button></td>'}).join('')+'</tr>'});
  h+='</table></div><div class="gdet small muted">Tap any box to see how it works.</div>'+zh(f[3])+'</div>';
  var n=el(h),det=n.querySelector('.gdet');
  [].forEach.call(n.querySelectorAll('.gcell'),function(bt){bt.onclick=function(){[].forEach.call(n.querySelectorAll('.gcell'),function(x){x.classList.remove('on')});bt.classList.add('on');var raw=rows[+bt.dataset.r].c[+bt.dataset.c],p=raw.split(' ~ '),tx=p[0].split(' ^ ');det.className='gdet';det.innerHTML='<div><b>'+md(rows[+bt.dataset.r].h)+' · '+md(cols[+bt.dataset.c])+'</b></div><div style="font-size:18px;margin:4px 0">'+md(tx[0])+' <button class="spk" data-say="'+esc(tx[0].replace(/\*/g,''))+'">🔊</button></div>'+(tx[1]?'<div class="small muted">'+md(tx[1])+'</div>':'')+(p[1]?tlSVG(parseMarks(p[1])):'');done(n)}});
  return n;
}

/* ===== beat / stress ===== */
function beat(b){
  var f=F(b.raw),lines=sp(f[0],' / ');
  var n=el('<div class="blk prac viz">'+head('Hear the beat')+'<div class="beats"></div><div class="small muted">'+md(f[1]||'Big = strong beat. Small = squeezed. Tap ▶ and follow the dots.')+'</div>'+zh(f[2])+'</div>');
  var box=n.querySelector('.beats');
  lines.forEach(function(line){
    var tune='';line=line.replace(/\s*([↗↘])\s*$/,function(m,a){tune=a;return ''});
    var row=el('<div class="beatrow"><button class="spk">▶</button><div class="ws"></div></div>'),ws=row.querySelector('.ws');
    line.split(/\s+/).forEach(function(w){var strong=/[A-Z]{2,}/.test(w)||/^[A-Z]$/.test(w.replace(/\W/g,''))&&w!=='I'&&w!=='A';ws.appendChild(el('<span class="w '+(strong?'st':'wk')+'">'+esc(w)+'</span>'))});
    if(tune)ws.appendChild(el('<span class="tune">'+tune+'</span>'));
    row.querySelector('.spk').onclick=function(){var plain=line.toLowerCase().replace(/(^\w|[.!?]\s+\w)/g,function(c){return c.toUpperCase()}).replace(/\bi\b/g,'I');say(plain);var st=[].filter.call(ws.children,function(c){return c.classList.contains('st')}),i=0;[].forEach.call(ws.children,function(c){c.classList.remove('hit')});var gap=Math.max(380,Math.min(700,line.length*55/Math.max(1,st.length)));(function tick(){if(i>0)st[i-1].classList.remove('hit');if(i<st.length){st[i].classList.add('hit');i++;setTimeout(tick,gap)}})();done(n)};
    box.appendChild(row);
  });
  return n;
}

/* ===== scale (certainty, politeness, formality...) ===== */
function scale(b){
  var f=F(b.raw),ends=sp(f[1],' | '),items=sp(f[2],';;').map(function(x){var m=x.match(/^(.*?)@(\d+)\s*=\s*(.*)$/);return m?{w:m[1].trim(),p:+m[2],e:m[3].trim()}:null}).filter(Boolean);
  var n=el('<div class="blk prac viz">'+head('Slide to compare',f[0])+'<div class="scl"><div class="sbar"></div><div class="smk"></div></div><div class="sends small muted"><span>'+md(ends[0]||'')+'</span><span>'+md(ends[1]||'')+'</span></div><input type="range" min="0" max="100" value="'+(items[0]?items[0].p:0)+'" class="srange" aria-label="scale"><div class="sout"></div>'+zh(f[3])+'</div>');
  var mk=n.querySelector('.smk'),rg=n.querySelector('.srange'),out=n.querySelector('.sout');
  items.forEach(function(it,i){var d=el('<button class="sdot" style="left:'+it.p+'%"><i></i><span>'+esc(it.w.replace(/\*/g,''))+'</span></button>');d.onclick=function(){rg.value=it.p;upd()};mk.appendChild(d)});
  var moved=0;
  function upd(){var v=+rg.value,best=0;items.forEach(function(it,i){if(Math.abs(it.p-v)<Math.abs(items[best].p-v))best=i});[].forEach.call(mk.children,function(c,i){c.classList.toggle('on',i===best)});var it=items[best];out.innerHTML='<div style="font-size:19px;font-weight:600">'+md(it.w)+' <button class="spk" data-say="'+esc(it.w.replace(/\*/g,''))+'">🔊</button></div><div>'+md(it.e)+'</div>';if(++moved>2)done(n)}
  rg.oninput=upd;upd();return n;
}

/* ===== swap: same slot, different filler ===== */
function swap(b){
  var f=F(b.raw),labs=sp(f[1],' | '),sents=sp(f[2],';;'),notes=sp(f[3]||'',' | ');
  var n=el('<div class="blk prac viz">'+head('Switch and compare',f[0])+'<div class="tabs"></div><div class="swaps"></div><div class="swnote small muted"></div>'+zh(f[4])+'</div>');
  var tabs=n.querySelector('.tabs'),box=n.querySelector('.swaps'),note=n.querySelector('.swnote'),cnt=0;
  function show(k){[].forEach.call(tabs.children,function(c,j){c.classList.toggle('on',j===k)});box.innerHTML='';sents.forEach(function(s){var t=s.replace(/\{([^}]*)\}/g,function(m,g){var o=g.split('|');return '\u0001'+(o[k]!=null?o[k]:o[0])+'\u0002'});var plain=t.replace(/[\u0001\u0002*]/g,'');var h=md(t).replace(/\u0001/g,'<span class="slot">').replace(/\u0002/g,'</span>');box.appendChild(el('<div class="swrow"><button class="spk" data-say="'+esc(plain)+'">🔊</button><div>'+h+'</div></div>'))});note.innerHTML=notes[k]?md(notes[k]):'';if(++cnt>1)done(n)}
  labs.forEach(function(l,k){var bt=el('<button class="chip">'+md(l)+'</button>');bt.onclick=function(){show(k)};tabs.appendChild(bt)});
  show(0);return n;
}

/* ===== sort into groups ===== */
function sort(b){
  var f=F(b.raw),bk=sp(f[1],' | '),items=shuffle(sp(f[2],';;').map(function(x){var p=x.split('>');return {w:p[0].trim(),g:(+p[1]||1)-1,why:(p[2]||'').trim()}}));
  var n=el('<div class="blk prac">'+head('Sort it',f[0])+'<div class="small muted">Tap a word, then tap the group it belongs to.</div><div class="chips pool"></div><div class="bins"></div><div class="fb"></div>'+(f.length>4&&f[3]?'<div class="small muted shint">'+md(f[3])+'</div>':'')+zh(f.length>4?f[4]:f[3])+'</div>');
  var pool=n.querySelector('.pool'),bins=n.querySelector('.bins'),fb=n.querySelector('.fb'),sel=null,left=items.length,miss=0;
  bins.style.gridTemplateColumns=bk.length>3?'repeat(auto-fit,minmax(130px,1fr))':'repeat('+bk.length+',1fr)';
  var B=bk.map(function(name,i){var d=el('<div class="bin"><div class="bh">'+md(name)+'</div><div class="bb"></div></div>');d.onclick=function(){if(!sel)return;var it=sel.__it;if(it.g===i){d.querySelector('.bb').appendChild(el('<span class="chip ok">'+md(it.w)+'</span>'));sel.remove();sel=null;left--;fb.className='fb good';fb.innerHTML='✓ '+(it.why?md(it.why):'Right.');if(!left){fb.innerHTML='✓ All sorted'+(miss?' ('+miss+' wrong tries).':' with no mistakes!');done(n)}}else{miss++;sel.classList.add('shake');var s=sel;setTimeout(function(){s.classList.remove('shake')},400);fb.className='fb bad';fb.innerHTML='Not that group. '+(it.why?md(it.why):'Try another.')}};bins.appendChild(d);return d});
  items.forEach(function(it){var c=el('<button class="chip">'+md(it.w)+'</button>');c.__it=it;c.onclick=function(){if(sel)sel.classList.remove('sel');sel=c;c.classList.add('sel');if(/[a-z]/i.test(it.w)&&it.w.length<60)say(it.w.replace(/\*/g,''))};pool.appendChild(c)});
  return n;
}

/* ===== match pairs ===== */
function match(b){
  var f=F(b.raw),pairs=sp(f[1],';;').map(function(x,i){var p=x.split(' = ');return {l:p[0].trim(),r:p.slice(1).join(' = ').trim(),i:i}});
  var n=el('<div class="blk prac">'+head('Match the pairs',f[0])+'<div class="small muted">Tap one on the left, then its partner on the right.</div><div class="mcols"><div class="mc ml"></div><div class="mc mr"></div></div><div class="fb"></div>'+zh(f[2])+'</div>');
  var ml=n.querySelector('.ml'),mr=n.querySelector('.mr'),fb=n.querySelector('.fb'),sel=null,left=pairs.length;
  shuffle(pairs).forEach(function(p){var c=el('<button class="mitem">'+md(p.l)+'</button>');c.onclick=function(){if(c.classList.contains('ok'))return;if(sel)sel.classList.remove('sel');sel=c;c.classList.add('sel');say(p.l.replace(/\*/g,''))};c.__i=p.i;ml.appendChild(c)});
  shuffle(pairs).forEach(function(p){var c=el('<button class="mitem">'+md(p.r)+'</button>');c.__i=p.i;c.onclick=function(){if(!sel||c.classList.contains('ok'))return;if(sel.__i===p.i){sel.classList.remove('sel');sel.classList.add('ok');c.classList.add('ok');sel=null;left--;fb.className='fb good';fb.textContent=left?'✓ Match!':'✓ All matched!';if(!left)done(n)}else{c.classList.add('shake');setTimeout(function(){c.classList.remove('shake')},400);fb.className='fb bad';fb.textContent='Not a pair. Try again.'}};mr.appendChild(c)});
  return n;
}

/* ===== chat: role-play with choices ===== */
function chat(b){
  var f=F(b.raw),steps=sp(f[1],';;').map(function(x){var m=x.match(/^([^:]+):\s*(.*)$/);if(!m)return null;if(m[1].trim()==='?'){var p=m[2].split(' = ');return {ch:sp(p[0],' | ').map(function(o){var q=o.split(' ~ '),x=q[0].trim(),ok=x.charAt(0)==='*';return {t:ok?x.slice(1):x,ok:ok,w:(q[1]||'').trim(),z:(q[2]||'').trim()}}),fb:(p[1]||'').trim()}}return {who:m[1].trim(),t:m[2].trim()}}).filter(Boolean);
  var n=el('<div class="blk prac">'+head('Role-play',f[0])+'<div class="chat"></div><div class="choices"></div><div class="fb"></div><div class="row"><button class="btn small rs">↺ Start again</button></div>'+zh(f[2])+'</div>');
  var log=n.querySelector('.chat'),chs=n.querySelector('.choices'),fb=n.querySelector('.fb'),i=0;
  function bub(who,t,me){log.appendChild(el('<div class="bub'+(me?' me':'')+'"><div class="who">'+esc(who)+'</div>'+md(t)+' <button class="spk" data-say="'+esc(t.replace(/\*/g,''))+'">🔊</button></div>'))}
  function next(){chs.innerHTML='';while(i<steps.length&&!steps[i].ch){bub(steps[i].who,steps[i].t,steps[i].who==='You');i++}
    if(i>=steps.length){fb.className='fb good';fb.textContent='✓ Conversation complete. Read it aloud, taking both parts.';done(n);return}
    var st=steps[i];shuffle(st.ch).forEach(function(o){var bt=el('<button class="opt">'+md(o.t)+'</button>');bt.__ok=o.ok;bt.onclick=function(){if(o.ok){fb.className='fb good';fb.innerHTML='✓ '+md(st.fb||'Natural and polite.');bub('You',o.t,true);i++;next()}else{bt.classList.add('wrong');bt.disabled=true;fb.className='fb bad';fb.innerHTML=o.w?'✗ '+md(o.w)+(o.z?' '+zh(o.z):'')+'<div class="small muted">Try another.</div>':md(st.fb?'Not the best choice. Hint: '+st.fb:'Not the best choice. Try another.')}};chs.appendChild(bt)})}
  n.querySelector('.rs').onclick=function(){log.innerHTML='';fb.textContent='';i=0;next()};
  next();return n;
}

/* ===== flow: decision tree ===== */
function flow(b){
  var f=F(b.raw),N={},first=null;
  sp(f[1],';;').forEach(function(x){var m=x.match(/^(\w+):\s*(.*)$/);if(!m)return;var id=m[1],body=m[2];if(!first)first=id;if(body.charAt(0)==='='){N[id]={a:body.slice(1).trim()}}else{var p=body.split(' ? ');N[id]={q:p[0].trim(),o:sp(p[1]||'',' | ').map(function(o){var q=o.split('>');return {l:q[0].trim(),to:(q[1]||'').trim()}})}}});
  var n=el('<div class="blk prac viz">'+head('Decide step by step',f[0])+'<div class="path"></div><div class="node"></div><div class="row"><button class="btn small rs">↺ Start again</button></div>'+zh(f[2])+'</div>');
  var path=n.querySelector('.path'),node=n.querySelector('.node');
  function go(id){var d=N[id];if(!d){node.innerHTML='';return}
    if(d.a){node.innerHTML='<div class="leaf">'+md(d.a)+'</div>';done(n);return}
    node.innerHTML='<div class="fq">'+md(d.q)+'</div>';var r=el('<div class="row"></div>');d.o.forEach(function(o){var bt=el('<button class="btn">'+md(o.l)+'</button>');bt.onclick=function(){path.appendChild(el('<div class="step"><span class="muted">'+md(d.q)+'</span> → <b>'+md(o.l)+'</b></div>'));go(o.to)};r.appendChild(bt)});node.appendChild(r)}
  n.querySelector('.rs').onclick=function(){path.innerHTML='';go(first)};
  go(first);return n;
}

/* ===== prepositions of place and movement ===== */
var PLACE={
 'in':{x:170,y:108,back:0,s:'The ball is in the box.'},'inside':{x:170,y:108,s:'The ball is inside the box.'},
 'on':{x:170,y:58,s:'The ball is on the box.'},'on top of':{x:170,y:58,s:'The ball is on top of the box.'},
 'under':{x:170,y:157,r:10,s:'The ball is under the box.'},'underneath':{x:170,y:157,r:10,s:'The ball is underneath the box.'},
 'above':{x:170,y:18,s:'The ball is above the box.'},'over':{x:170,y:18,s:'The ball is over the box.'},
 'below':{x:170,y:157,r:10,s:'The ball is below the box.'},
 'next to':{x:262,y:160,s:'The ball is next to the box.'},'beside':{x:262,y:160,s:'The ball is beside the box.'},'by':{x:262,y:160,s:'The ball is by the box.'},
 'near':{x:300,y:160,s:'The ball is near the box.'},'against':{x:236,y:126,s:'The ball is against the box.'},
 'behind':{x:185,y:100,back:1,ghost:1,r:14,s:'The ball is behind the box.'},'in front of':{x:150,y:176,r:19,front:1,s:'The ball is in front of the box.'},
 'between':{x:170,y:160,two:1,s:'The ball is between the boxes.'},'far from':{x:330,y:160,r:10,s:'The ball is far from the box.'}
};
var MOVE={
 'into':{glass:1,p:[[40,160],[90,60],[150,40],[170,108]],s:'The ball goes into the box.'},'out of':{glass:1,p:[[170,108],[150,40],[90,60],[40,160]],s:'The ball comes out of the box.'},
 'onto':{p:[[40,160],[100,40],[170,58]],s:'The ball jumps onto the box.'},'off':{p:[[170,58],[240,40],[300,160]],s:'The ball rolls off the box.'},
 'over':{p:[[40,160],[110,10],[230,10],[300,160]],s:'The ball flies over the box.'},'under':{r:10,p:[[30,162],[170,162],[310,162]],s:'The ball rolls under the box.'},
 'through':{p:[[30,108],[170,108],[310,108]],tunnel:1,s:'The ball goes through the box.'},'past':{p:[[30,180],[170,180],[320,180]],s:'The ball rolls past the box.'},
 'around':{loop:1,s:'The ball goes around the box.'},'across':{p:[[170,198],[170,150]],road:1,s:'The ball rolls across the road.'},'along':{p:[[40,176],[320,176]],road:1,s:'The ball rolls along the road.'},
 'toward':{p:[[330,160],[262,160]],s:'The ball rolls toward the box.'},'away from':{p:[[262,160],[330,160]],s:'The ball rolls away from the box.'},
 'up':{p:[[262,160],[262,30]],s:'The ball goes up.'},'down':{p:[[262,30],[262,160]],s:'The ball comes down.'}
};
function scene(opt){
  var s='<svg class="scene" viewBox="0 0 340 210" role="img" aria-label="scene">';
  if(opt.road)s+='<rect x="0" y="150" width="340" height="50" class="road"/><line x1="0" y1="175" x2="340" y2="175" class="roadl"/>';
  s+='<line x1="0" y1="'+(opt.road?150:172)+'" x2="340" y2="'+(opt.road?150:172)+'" class="floor"/>';
  s+='<g class="ballback"></g>';
  function box(cx){return '<g class="box'+(opt.tunnel?' tunnel':'')+'"><path d="M'+(cx-60)+' 70 L'+(cx-40)+' 52 L'+(cx+60)+' 52 L'+(cx+40)+' 70z" class="bt"/><path d="M'+(cx+40)+' 70 L'+(cx+60)+' 52 L'+(cx+60)+' 132 L'+(cx+40)+' 150z" class="bs"/><rect x="'+(cx-60)+'" y="70" width="100" height="80" class="bf"/><line x1="'+(cx-55)+'" y1="150" x2="'+(cx-55)+'" y2="172" class="leg"/><line x1="'+(cx+35)+'" y1="150" x2="'+(cx+35)+'" y2="172" class="leg"/><line x1="'+(cx+55)+'" y1="132" x2="'+(cx+55)+'" y2="160" class="leg"/></g>'}
  if(!opt.road){if(opt.two){s+=box(80)+box(270).replace(/class="box/,'class="box b2')}else s+=box(170)}
  else s+='<text x="10" y="144" class="lb">road</text>';
  s+='<g class="ballfront"><circle class="ball" cx="40" cy="160" r="15"/></g>';
  return s+'</svg>';
}
function prep(b){
  var f=F(b.raw),mv=(b.lab||'')==='move',words=sp(f[0],',').filter(function(w){return w&&(mv?MOVE:PLACE)[w]});
  var n=el('<div class="blk prac viz">'+head(mv?'Watch the movement':'Where is the ball?',f[1]||'')+'<div class="stage"></div><div class="psent"></div><div class="tabs"></div><div class="row"><button class="btn small tm">🎯 Test me</button></div><div class="ptest"></div>'+zh(f[2])+'</div>');
  var stg=n.querySelector('.stage'),ps=n.querySelector('.psent'),tabs=n.querySelector('.tabs'),pt=n.querySelector('.ptest'),anim=0,score=0,tries=0;
  function draw(w,cb){var d=(mv?MOVE:PLACE)[w];if(!d)return;var two=(!mv&&d.two);stg.innerHTML=scene({two:two,tunnel:d.tunnel,road:d.road});var svg=stg.firstChild,ball=svg.querySelector('.ball');
    if(d.back)svg.querySelector('.ballback').appendChild(ball);if(d.ghost){var gh=document.createElementNS(NS,'circle');gh.setAttribute('class','ghost');gh.setAttribute('cx',d.x);gh.setAttribute('cy',d.y+15-(d.r||15));gh.setAttribute('r',d.r||15);svg.querySelector('.ballfront').appendChild(gh)}
    if(!mv){var r=d.r||15;ball.setAttribute('r',r);ball.setAttribute('cx',d.x);ball.setAttribute('cy',(d.y+15-r));ball.classList.add('drop');if(d.x===170&&d.y===108&&!two){svg.querySelector('.bf').classList.add('glass')}if(cb)cb();return}
    if(d.tunnel||d.glass)svg.querySelector('.bf').classList.add('glass');if(d.r)ball.setAttribute('r',d.r);
    var my=++anim,t0=null,dur=d.loop?2400:1500,P=d.p;
    if(d.loop){P=[];for(var k=0;k<=24;k++){var a=Math.PI/2+k/24*Math.PI*2;P.push([170+135*Math.cos(a),160+26*Math.sin(a)])}}
    function pos(t){var segs=P.length-1,x=t*segs,i=Math.min(segs-1,Math.floor(x)),u=x-i;return [P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u]}
    if(d.loop){var front=svg.querySelector('.ballfront'),back=svg.querySelector('.ballback')}
    function step(ts){if(my!==anim)return;if(!t0)t0=ts;var t=Math.min(1,(ts-t0)/dur),p=pos(t);ball.setAttribute('cx',p[0]);ball.setAttribute('cy',p[1]);if(d.loop){(p[1]<160?back:front).appendChild(ball)}if(t<1)requestAnimationFrame(step);else if(cb)cb()}
    requestAnimationFrame(step)}
  function pick(w){[].forEach.call(tabs.children,function(c){c.classList.toggle('on',c.dataset.w===w)});var d=(mv?MOVE:PLACE)[w];draw(w);ps.innerHTML=md(d.s.replace(new RegExp('\\b('+w.replace(/ /g,'\\s')+')\\b'),'**$1**'))+' <button class="spk" data-say="'+esc(d.s)+'">🔊</button>';pt.innerHTML='';done(n)}
  words.forEach(function(w){var bt=el('<button class="chip">'+esc(w)+'</button>');bt.dataset.w=w;bt.onclick=function(){pick(w)};tabs.appendChild(bt)});
  n.querySelector('.tm').onclick=function(){var w=words[Math.floor(Math.random()*words.length)];[].forEach.call(tabs.children,function(c){c.classList.remove('on')});ps.innerHTML='<i>'+(mv?'What did the ball do?':'Where is the ball?')+'</i>';draw(w);var opts=shuffle([w].concat(shuffle(words.filter(function(x){var a=(mv?MOVE:PLACE)[x],c=(mv?MOVE:PLACE)[w];return x!==w&&JSON.stringify([a.x,a.y,a.p,a.loop,a.two])!==JSON.stringify([c.x,c.y,c.p,c.loop,c.two])})).slice(0,3)));pt.innerHTML='';var r=el('<div class="row"></div>');opts.forEach(function(o){var bt=el('<button class="btn">'+esc(o)+'</button>');bt.onclick=function(){if(r.dataset.done)return;r.dataset.done=1;tries++;if(o===w){score++;bt.classList.add('right')}else{bt.classList.add('wrong');[].forEach.call(r.children,function(x){if(x.textContent===w)x.classList.add('right')})}var d=(mv?MOVE:PLACE)[w];pt.appendChild(el('<div class="fb '+(o===w?'good':'bad')+'">'+(o===w?'✓ ':'')+md(d.s)+' · Score '+score+'/'+tries+'</div>'));say(d.s);done(n)};r.appendChild(bt)});pt.appendChild(r)};
  pick(words[0]);n.dataset.acted='';return n;
}

/* ===== at / on / in for time ===== */
var TP=[['7 o\'clock','at'],['noon','at'],['midnight','at'],['night','at'],['the end of the day','at'],['lunchtime','at'],['Monday','on'],['my birthday','on'],['5 May','on'],['Christmas Day','on'],['the weekend (US)','on'],['Friday morning','on'],['May','in'],['2026','in'],['the summer','in'],['the morning','in'],['the 1990s','in'],['the 21st century','in'],['two weeks','in'],['the evening','in']];
function timeprep(b){
  var f=F(b.raw);
  var n=el('<div class="blk prac viz">'+head('Zoom in on time',f[0]||'IN, ON, AT: from big to small')+
   '<div class="tzoom"><div class="zin" data-z="in"><b>IN</b> <span>long periods: months, years, seasons, parts of the day</span><div class="zon" data-z="on"><b>ON</b> <span>days and dates</span><div class="zat" data-z="at"><b>AT</b> <span>exact points: clock times, noon, night</span></div></div></div></div>'+
   '<div class="small muted">Think of a camera zooming in: IN holds the big container, ON is one day inside it, AT is one point inside the day.</div><div class="row"><button class="btn small primary go">🎯 Play: which word?</button></div><div class="tq"></div>'+zh(f[1]||'IN 用于大段时间（月、年、季节、一天中的时段），ON 用于具体某一天或日期，AT 用于精确的时间点。像镜头逐级拉近：IN 是大容器，ON 是其中的一天，AT 是一天里的一个点。')+'</div>');
  var q=n.querySelector('.tq'),z=n.querySelector('.tzoom'),deck=[],sc=0,k=0;
  function hl(w){[].forEach.call(z.querySelectorAll('[data-z]'),function(d){d.classList.toggle('hi',d.dataset.z===w)})}
  [].forEach.call(z.querySelectorAll('[data-z]'),function(d){d.onclick=function(e){e.stopPropagation();hl(d.dataset.z)}});
  function ask(){if(k>=deck.length){q.innerHTML='<div class="fb good">Done: '+sc+' / '+deck.length+' right.</div>';hl('');done(n);return}var it=deck[k];q.innerHTML='<div style="font-size:20px;margin:8px 0">___ <b>'+esc(it[0])+'</b></div>';var r=el('<div class="row"></div>');['at','on','in'].forEach(function(w){var bt=el('<button class="btn">'+w+'</button>');bt.onclick=function(){if(r.dataset.done)return;r.dataset.done=1;var ok=w===it[1];if(ok)sc++;bt.classList.add(ok?'right':'wrong');hl(it[1]);var s=it[1]+' '+it[0].replace(/ \(US\)/,'');say(s);q.appendChild(el('<div class="fb '+(ok?'good':'bad')+'">'+(ok?'✓ ':'')+esc(s.charAt(0).toUpperCase()+s.slice(1))+(it[0]==='night'?' (but: in the night = during one particular night)':'')+(it[0]==='Friday morning'?' (a specific day wins: on)':'')+(it[0]==='two weeks'?' (= two weeks from now)':'')+'</div>'));setTimeout(function(){k++;ask()},1300)};r.appendChild(bt)});q.appendChild(r)}
  n.querySelector('.go').onclick=function(){deck=shuffle(TP).slice(0,10);sc=0;k=0;ask()};
  return n;
}

window.VIZ={tl:tl,tlq:tlq,grid:grid,beat:beat,scale:scale,swap:swap,sort:sort,match:match,chat:chat,flow:flow,prep:prep,timeprep:timeprep};
window.VIZ_PRACTICE={tlq:1,sort:1,match:1,chat:1,prep:1,timeprep:1};
})();
