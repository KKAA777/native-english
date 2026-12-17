(function(){
'use strict';
var C=window.COURSE, V=window.VOCAB;
var $=function(s,r){return (r||document).querySelector(s)};
var KEY='nativeEnglish.v1';
var S=load();
function load(){try{return Object.assign({done:{},known:{},box:{},writing:{},allzh:false,last:null,voice:'',rate:0.95,level:0},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return {done:{},known:{},box:{},writing:{},allzh:false,last:null,voice:'',rate:0.95,level:0}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function md(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/`(.+?)`/g,'<code>$1</code>')}
function el(html){var d=document.createElement('div');d.innerHTML=html;return d.firstElementChild}

/* ---------- index ---------- */
var LESSONS=[],BYID={};
C.stages.forEach(function(st,si){st.units.forEach(function(u){u.lessons.forEach(function(l){l.stage=st;l.unit=u;l.idx=LESSONS.length;LESSONS.push(l);BYID[l.id]=l})})});

/* ---------- speech ---------- */
var synth=window.speechSynthesis,voices=[];
function loadVoices(){if(!synth)return;voices=synth.getVoices().filter(function(v){return /^en/i.test(v.lang)})}
if(synth){loadVoices();synth.onvoiceschanged=loadVoices}
function pickVoice(){if(!voices.length)loadVoices();var v=voices.find(function(v){return v.name===S.voice});if(v)return v;return voices.find(function(v){return /en-US/i.test(v.lang)&&/Samantha|Ava|Allison|Google US/i.test(v.name)})||voices.find(function(v){return /en-US/i.test(v.lang)})||voices[0]}
function speak(t){if(!synth){alert('Speech is not available on this device.');return}synth.cancel();var u=new SpeechSynthesisUtterance(String(t).replace(/\*|_/g,''));var v=pickVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-US';u.rate=S.rate||0.95;synth.speak(u)}
window.__speak=speak;
window.__h={esc:esc,md:function(x){return md(x)},el:el,speak:function(t){speak(t)}};
var Rec=window.SpeechRecognition||window.webkitSpeechRecognition;

/* ---------- zh toggles ---------- */
function zhBlock(zh){return zh?'<div class="zh">'+md(zh)+'</div>':''}
function withZh(inner,zh){if(!zh)return inner;return '<div class="zhwrap"><div style="flex:1">'+inner+zhBlock(zh)+'</div><button class="zhbtn" data-zh>中</button></div>'}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-zh]');if(b){var z=b.parentNode.querySelector('.zh');if(z)z.classList.toggle('show');return}
  var s=e.target.closest('[data-say]');if(s){speak(s.getAttribute('data-say'));return}
});
function applyZh(){document.body.classList.toggle('allzh',!!S.allzh);var b=$('#zhAll');if(b){b.classList.toggle('on',!!S.allzh);b.textContent=S.allzh?'中文 ✓':'中文'}}

/* ---------- router ---------- */
function go(h){location.hash=h}
window.addEventListener('hashchange',route);
function route(){
  if(synth)synth.cancel();
  var h=location.hash.slice(1)||'home',p=h.split('/');
  var m=$('main');m.innerHTML='';window.scrollTo(0,0);
  setTab(p[0]);
  if(p[0]==='stage')stageView(p[1]);
  else if(p[0]==='lesson')lessonView(p[1]);
  else if(p[0]==='vocab')vocabView(p[1]);
  else if(p[0]==='cards')cardsView(p[1]);
  else if(p[0]==='vquiz')vquizView(p[1]);
  else if(p[0]==='settings')settingsView();
  else if(p[0]==='search')searchView();
  else homeView();
  applyZh();
}
function setTitle(t){$('#ttl').textContent=t}
function setTab(t){var map={home:'home',stage:'home',lesson:'home',vocab:'vocab',cards:'vocab',vquiz:'vocab',search:'search',settings:'settings'};[].forEach.call(document.querySelectorAll('.tabbar button'),function(b){b.classList.toggle('act',b.dataset.go===map[t])})}

/* ---------- views ---------- */
function stageStats(st){var n=0,d=0;st.units.forEach(function(u){u.lessons.forEach(function(l){n++;if(S.done[l.id])d++})});return {n:n,d:d}}
function homeView(){
  setTitle('Native English');
  var m=$('main'),tot=LESSONS.length,dn=LESSONS.filter(function(l){return S.done[l.id]}).length;
  var nxt=(S.last&&BYID[S.last])||LESSONS.find(function(l){return !S.done[l.id]})||LESSONS[0];
  var h='<div class="hero card"><div class="muted small">From first words to university English</div><h1>Learn English the way native speakers grow up with it</h1>'+
  withZh('<p class="muted" style="margin:4px 0">For adults who learned English at school and university and want it back, the way native speakers use it. Most of the course sits at middle and high school level: clauses, tenses, word forms, real conversations, discussion and clear writing. Grammar is shown, not translated: timelines, scenes, sliders and role-plays you can try.</p>','给在中学和大学学过英语、想重新拾起来的成年人，按母语者的方式来用英语。课程主体是初中和高中水平：从句、时态、词性转换、真实对话、讨论和清晰写作。语法用看得见的方式呈现，而不是靠翻译：可操作的时间线、场景、滑块和情景对话。')+
  '<div class="bar"><i style="width:'+(tot?dn/tot*100:0)+'%"></i></div><div class="small muted" style="margin-top:4px">'+dn+' of '+tot+' lessons done</div>'+
  '<div class="row"><button class="btn primary" id="cont">Continue: '+esc(nxt.title)+'</button></div></div><div class="grid">';
  C.stages.forEach(function(st){var s=stageStats(st);h+='<div class="card stage" data-st="'+st.id+'"><div class="age">'+esc(st.age)+'</div><h3>'+esc(st.title)+'</h3><div class="small muted">'+esc(st.blurb||'')+'</div><div class="zh">'+esc(st.zh||'')+'</div><div class="bar"><i style="width:'+(s.n?s.d/s.n*100:0)+'%"></i></div><div class="small muted">'+s.d+' / '+s.n+' lessons</div></div>'});
  h+='</div><div class="card"><b>Vocabulary</b><div class="small muted">'+V.length.toLocaleString()+' high-frequency words in 7 levels, with definitions, examples and flashcards.</div><div class="row"><button class="btn" onclick="location.hash=\'vocab\'">Open word list</button><button class="btn" onclick="location.hash=\'cards/'+(S.level||0)+'\'">Flashcards</button></div></div>';
  m.innerHTML=h;
  $('#cont').onclick=function(){go('lesson/'+nxt.id)};
  [].forEach.call(m.querySelectorAll('.stage'),function(c){c.onclick=function(){go('stage/'+c.dataset.st)}});
}
function stageView(id){
  var st=C.stages.find(function(s){return s.id===id})||C.stages[0];setTitle(st.title);
  var h='<div class="card"><div class="muted small">'+esc(st.age)+'</div><h1 style="margin:2px 0;font-size:24px">'+esc(st.title)+'</h1>'+withZh('<div>'+md(st.intro||st.blurb||'')+'</div>',st.introZh||st.zh)+'</div>';
  st.units.forEach(function(u){h+='<div class="unit"><h2>'+esc(u.title)+' <span class="zh" style="display:inline;border:0;padding:0">'+''+'</span></h2>'+(u.zh?'<div class="zh">'+esc(u.zh)+'</div>':'');
    u.lessons.forEach(function(l){h+='<div class="lesson-row" data-l="'+l.id+'"><span class="n">'+(l.idx+1)+'</span><span class="t">'+esc(l.title)+(l.zt?'<div class="zh" style="margin:0">'+esc(l.zt)+'</div>':'')+'</span>'+(S.done[l.id]?'<span class="ok">✓</span>':'')+'</div>'});h+='</div>'});
  $('main').innerHTML=h;
  [].forEach.call(document.querySelectorAll('.lesson-row'),function(r){r.onclick=function(){go('lesson/'+r.dataset.l)}});
}
function lessonView(id){
  var l=BYID[id];if(!l){homeView();return}
  S.last=id;save();setTitle(l.stage.title);
  var h='<div class="lesson"><div class="muted small"><a href="#stage/'+l.stage.id+'">'+esc(l.stage.title)+'</a> · '+esc(l.unit.title)+'</div><h1>'+esc(l.title)+'</h1>'+(l.zt?'<div class="zh">'+esc(l.zt)+'</div>':'');
  if(l.goal)h+='<div class="goal">'+withZh('<b>Goal:</b> '+md(l.goal[0]),l.goal[1])+'</div>';
  h+='<div id="blks"></div><div class="row" style="margin-top:20px"><button class="btn primary" id="done">'+(S.done[id]?'✓ Completed':'Mark lesson complete')+'</button></div>';
  var prev=LESSONS[l.idx-1],next=LESSONS[l.idx+1];
  h+='<div class="navbtns">'+(prev?'<button class="btn" id="prev">← '+esc(prev.title)+'</button>':'<span></span>')+(next?'<button class="btn" id="next">'+esc(next.title)+' →</button>':'')+'</div></div>';
  $('main').innerHTML=h;
  var box=$('#blks'),tot=0;l.blocks.forEach(function(b,i){var n=render(b,id+'_'+i);if(n){box.appendChild(n);if(/\bprac\b/.test(n.className)&&b.t!=='say'&&b.t!=='w')tot++}});
  var prog=el('<div class="actprog small muted"></div>'),got=0;box.parentNode.insertBefore(prog,box);
  function sp(){prog.innerHTML=tot?'<span class="bar"><i style="width:'+Math.round(got/tot*100)+'%"></i></span> '+got+' of '+tot+' activities done':'';if(tot&&got===tot)prog.innerHTML+=' ✓'}sp();
  box.addEventListener('act',function(){got=Math.min(tot,got+1);sp()});
  $('#done').onclick=function(){S.done[id]=!S.done[id];save();this.textContent=S.done[id]?'✓ Completed':'Mark lesson complete';if(S.done[id]&&next)setTimeout(function(){go('lesson/'+next.id)},350)};
  if(prev)$('#prev').onclick=function(){go('lesson/'+prev.id)};
  if(next)$('#next').onclick=function(){go('lesson/'+next.id)};
}

/* ---------- block renderers ---------- */
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function norm(s){return String(s).toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim()}
function render(b,key){
  var t=b.t,d;
  if(window.VIZ&&VIZ[t])return VIZ[t](b,key);
  if(t==='h')return el('<div class="blk"><h3>'+md(b.en)+'</h3>'+zhBlock(b.zh)+'</div>');
  if(t==='p')return el('<div class="blk">'+withZh('<div>'+md(b.en)+'</div>',b.zh)+'</div>');
  if(t==='tip')return el('<div class="blk tip">'+withZh('<b class="lbl">'+esc(b.label||'Native instinct')+'</b>'+md(b.en),b.zh)+'</div>');
  if(t==='vs')return el('<div class="blk">'+withZh('<div class="vs"><div class="a"><b>Rule-book thinking</b>'+md(b.a)+'</div><div class="b"><b>Native thinking</b>'+md(b.b)+'</div></div>',b.zh)+'</div>');
  if(t==='ex'){var h='<ul class="ex blk">';b.items.forEach(function(x){h+='<li><button class="spk" data-say="'+esc(x.s.replace(/\*/g,''))+'">🔊</button><div style="flex:1"><div class="s">'+md(x.s)+'</div>'+(x.note?'<div class="note">'+md(x.note)+'</div>':'')+zhBlock(x.zh)+'</div>'+(x.zh?'<button class="zhbtn" data-zh>中</button>':'')+'</li>'});return el(h+'</ul>')}
  if(t==='table'){var h2='<div class="blk" style="overflow-x:auto"><table class="t">';b.rows.forEach(function(r,i){h2+='<tr>'+r.map(function(c){return i===0?'<th>'+md(c)+'</th>':'<td>'+md(c)+'</td>'}).join('')+'</tr>'});h2+='</table>'+(b.zh?withZh('',b.zh):'')+'</div>';return el(h2)}
  if(t==='read'){return el('<div class="blk"><div class="read">'+(b.title?'<b>'+esc(b.title)+'</b>\n':'')+md(b.text)+'<span class="src">'+esc(b.src||'')+'</span></div><div class="row"><button class="btn small" data-say="'+esc(b.text)+'">🔊 Listen</button>'+(b.zh?'<button class="btn small" data-zh>中 Chinese note</button>'+zhBlock(b.zh):'')+'</div></div>')}
  if(t==='notice')return notice(b);
  if(t==='q')return quiz(b);
  if(t==='f')return fill(b);
  if(t==='o')return order(b);
  if(t==='say')return say(b);
  if(t==='w')return write(b,key);
  return null;
}
function ACT(n){if(!n.dataset.acted){n.dataset.acted=1;n.dispatchEvent(new CustomEvent('act',{bubbles:true}))}}
function pracHead(kind,zh){return '<div class="kind">'+kind+'</div>'}
function notice(b){
  var h='<div class="blk prac notice">'+pracHead('Notice first')+'<div class="small muted">Read and listen before any rule. What do you notice?</div><ul class="ex">';
  b.items.forEach(function(x){h+='<li><button class="spk" data-say="'+esc(x.replace(/\*/g,''))+'">🔊</button><div class="s" style="flex:1">'+md(x)+'</div></li>'});
  h+='</ul><div style="font-weight:600;margin:6px 0">'+md(b.q)+'</div><textarea rows="2" placeholder="Your guess, in your own words (optional)"></textarea><div class="row"><button class="btn small">Show the pattern</button></div><div class="model">'+md(b.a)+(b.zh?'<div class="zh">'+md(b.zh)+'</div> <button class="zhbtn" data-zh style="display:inline-block">中</button>':'')+'</div></div>';
  var n=el(h);n.querySelector('.row .btn').onclick=function(){n.querySelector('.model').classList.add('show');ACT(n)};return n;
}
function quiz(b){
  var opts=shuffle(b.opts);
  var n=el('<div class="blk prac">'+pracHead('Check')+withZh('<div>'+md(b.q)+'</div>',b.qzh)+'<div class="opts"></div><div class="why">'+md(b.why||'')+zhBlock(b.zh)+(b.zh?' <button class="zhbtn" data-zh style="display:inline-block">中</button>':'')+'</div></div>');
  var box=n.querySelector('.opts');
  opts.forEach(function(o){var bt=el('<button class="opt">'+md(o.text)+'</button>');bt.onclick=function(){if(n.dataset.done)return;n.dataset.done=1;[].forEach.call(box.children,function(c,i){if(opts[i].ok)c.classList.add('right')});if(!o.ok)bt.classList.add('wrong');n.querySelector('.why').classList.add('show');ACT(n)};box.appendChild(bt)});
  return n;
}
function fill(b){
  var parts=b.s.split('___');
  var n=el('<div class="blk prac">'+pracHead('Fill the gap')+withZh('<div>'+md(parts[0])+'<input class="fill" style="width:9em;display:inline-block;padding:3px 8px" autocapitalize="off" autocomplete="off" spellcheck="false">'+md(parts.slice(1).join('___'))+'</div>',b.qzh)+'<div class="row"><button class="btn small">Check</button><button class="btn small">Show answer</button></div><div class="fb"></div><div class="why">'+md(b.why||'')+zhBlock(b.zh)+(b.zh?' <button class="zhbtn" data-zh style="display:inline-block">中</button>':'')+'</div></div>');
  var inp=n.querySelector('input'),bs=n.querySelectorAll('button.btn'),fb=n.querySelector('.fb');
  function check(){var ok=b.ans.some(function(a){return norm(a)===norm(inp.value)});fb.className='fb '+(ok?'good':'bad');fb.textContent=ok?'✓ Yes!':'Not quite. Try again or show the answer.';if(ok){n.querySelector('.why').classList.add('show');ACT(n)}}
  bs[0].onclick=check;inp.onkeydown=function(e){if(e.key==='Enter')check()};
  bs[1].onclick=function(){fb.className='fb';fb.textContent='Answer: '+b.ans.join(' / ');n.querySelector('.why').classList.add('show')};
  return n;
}
function order(b){
  var words=b.s.split(/\s+/),pool=shuffle(words.map(function(w,i){return {w:w,i:i}}));
  if(pool.map(function(x){return x.w}).join(' ')===b.s&&words.length>1)pool.push(pool.shift());
  var n=el('<div class="blk prac">'+pracHead('Build the sentence')+(b.zh?withZh('<div class="small muted">Tap the words in a natural order.</div>',b.zh):'<div class="small muted">Tap the words in a natural order.</div>')+'<div class="chips answer"></div><div class="chips pool"></div><div class="row"><button class="btn small">Check</button><button class="btn small">Reset</button><button class="btn small">Show answer</button></div><div class="fb"></div></div>');
  var ans=n.querySelector('.answer'),pl=n.querySelector('.pool'),fb=n.querySelector('.fb');
  function draw(){pl.innerHTML='';pool.forEach(function(x){var c=el('<button class="chip">'+esc(x.w)+'</button>');c.onclick=function(){ans.appendChild(mk(x));c.remove()};pl.appendChild(c)})}
  function mk(x){var c=el('<button class="chip">'+esc(x.w)+'</button>');c.dataset.w=x.w;c.onclick=function(){c.remove();var p=el('<button class="chip">'+esc(x.w)+'</button>');p.onclick=function(){ans.appendChild(mk(x));p.remove()};pl.appendChild(p)};return c}
  draw();var bs=n.querySelectorAll('.row .btn');
  bs[0].onclick=function(){var got=[].map.call(ans.children,function(c){return c.dataset.w}).join(' ');var ok=norm(got)===norm(b.s)||(b.alt||[]).some(function(a){return norm(a)===norm(got)});fb.className='fb '+(ok?'good':'bad');fb.textContent=ok?'✓ Natural!':'Not quite natural yet.';if(ok){speak(b.s);ACT(n)}};
  bs[1].onclick=function(){ans.innerHTML='';draw();fb.textContent=''};
  bs[2].onclick=function(){fb.className='fb';fb.textContent=b.s;speak(b.s)};
  return n;
}
function say(b){
  var n=el('<div class="blk prac">'+pracHead('Say it')+withZh('<div>'+md(b.prompt||'Listen, then say it aloud with the same rhythm.')+'</div>',b.zh)+'<div class="model show" style="font-weight:600">'+md(b.s)+'</div><div class="row"><button class="btn small">🔊 Listen</button><button class="btn small">🐢 Slow</button>'+(Rec?'<button class="btn small">🎙 Record me</button>':'')+'</div><div class="fb"></div></div>');
  var bs=n.querySelectorAll('.row .btn'),fb=n.querySelector('.fb'),plain=b.s.replace(/\*/g,'');
  bs[0].onclick=function(){speak(plain)};
  bs[1].onclick=function(){var r=S.rate;S.rate=0.6;speak(plain);S.rate=r};
  if(Rec)bs[2].onclick=function(){
    try{var r=new Rec();r.lang='en-US';r.interimResults=false;r.maxAlternatives=1;fb.className='fb rec';fb.textContent='Listening…';
      r.onresult=function(e){var heard=e.results[0][0].transcript;var want=norm(plain).split(' '),got=norm(heard).split(' ');var hit=0;var html=want.map(function(w){var ok=got.indexOf(w)>=0;if(ok)hit++;return '<span class="'+(ok?'hl-ok':'hl-miss')+'">'+esc(w)+'</span>'}).join(' ');fb.className='fb';fb.innerHTML='Heard: “'+esc(heard)+'”<br>'+html+'<br>'+Math.round(hit/want.length*100)+'% of the words matched.'};
      r.onerror=function(e){fb.className='fb bad';fb.textContent='Could not listen ('+e.error+'). Check microphone permission.'};
      r.start()}catch(e){fb.textContent='Speech recognition is not available here.'}
  };
  return n;
}
function write(b,key){
  var n=el('<div class="blk prac">'+pracHead(b.kind||'Write')+withZh('<div>'+md(b.prompt)+'</div>',b.zh)+'<textarea placeholder="Write here. Your writing is saved on this device."></textarea><div class="row"><button class="btn small">Show model answer</button><span class="small muted wc"></span></div><div class="model">'+md(b.model||'')+(b.check&&b.check.length?'<div style="margin-top:8px"><b>Check your own writing:</b><br>'+b.check.map(function(c){return '☐ '+md(c)}).join('<br>')+'</div>':'')+'</div></div>');
  var ta=n.querySelector('textarea'),wc=n.querySelector('.wc');ta.value=S.writing[key]||'';
  function cnt(){var k=ta.value.trim()?ta.value.trim().split(/\s+/).length:0;wc.textContent=k+' words'}
  ta.oninput=function(){S.writing[key]=ta.value;save();cnt()};cnt();
  n.querySelector('.row .btn').onclick=function(){n.querySelector('.model').classList.toggle('show')};
  return n;
}

/* ---------- vocabulary ---------- */
var LB=[0,700,1500,2400,3300,4200,4900,V.length];
var LV=['Core everyday','Everyday','Everyday · wider','Work and study','Work and study · wider','Educated adult','Educated adult · wider'].map(function(n,i){return 'Level '+(i+1)+' · words '+(LB[i]+1)+'–'+LB[i+1]+' · '+n});
function lvWords(lv){return V.slice(LB[lv],LB[lv+1])}
function wordRow(e){return '<div class="word'+(S.known[e[0]]?' known':'')+'" data-w="'+e[1]+'"><button class="spk" data-say="'+esc(e[0])+'">🔊</button><span class="w">'+esc(e[0])+'</span><span class="d">'+esc(e[3]||e[2])+'</span></div>'}
function vocabView(lv){
  lv=lv==null||lv===''?(S.level||0):+lv;S.level=lv;save();setTitle('Vocabulary');
  var ws=lvWords(lv),kn=ws.filter(function(e){return S.known[e[0]]}).length;
  var h='<div class="card"><b>'+V.length.toLocaleString()+' high-frequency words</b>'+withZh('<div class="small muted">These are everyday words for home, school and work, ranked roughly by how often people use them. Learn them in context: read the definition in English first, say the example aloud, then check the Chinese only if you need it.</div>','这些是家庭、学校和工作中的常用词，大致按使用频率排序。建议先读英文释义、朗读例句，确实需要时再看中文。')+'<div class="seg">';
  for(var i=0;i<7;i++)h+='<button data-lv="'+i+'" class="'+(i===lv?'act':'')+'">L'+(i+1)+'</button>';
  h+='</div><div class="small">'+esc(LV[lv])+' · '+kn+' / '+ws.length+' known</div><div class="bar"><i style="width:'+(kn/ws.length*100)+'%"></i></div><div class="row"><button class="btn primary" id="fc">Flashcards</button><button class="btn" id="vq">Quiz</button></div></div><input class="search" id="vs" placeholder="Search all '+V.length+' words…"><div class="card" style="padding:0" id="wl"></div>';
  $('main').innerHTML=h;
  [].forEach.call(document.querySelectorAll('.seg button'),function(b){b.onclick=function(){go('vocab/'+b.dataset.lv)}});
  $('#fc').onclick=function(){go('cards/'+lv)};$('#vq').onclick=function(){go('vquiz/'+lv)};
  var wl=$('#wl');function show(list){wl.innerHTML=list.slice(0,400).map(wordRow).join('')+(list.length>400?'<div class="word muted small">Showing first 400. Search to find others.</div>':'')}
  show(ws);
  $('#vs').oninput=function(){var q=this.value.trim().toLowerCase();if(!q){show(ws);return}show(V.filter(function(e){return e[0].toLowerCase().indexOf(q)===0}).concat(V.filter(function(e){return e[0].toLowerCase().indexOf(q)>0})).slice(0,200))};
  wl.onclick=function(e){if(e.target.closest('.spk'))return;var r=e.target.closest('.word');if(r&&r.dataset.w)wordModal(V[+r.dataset.w-1])};
}
function wordCard(e,front){
  return '<div class="big">'+esc(e[0])+'</div><div class="ph">'+(e[5]?'/'+esc(e[5])+'/ ':'')+'<span class="tag">'+esc(e[2])+'</span> <span class="tag">#'+e[1]+'</span></div>'+
  (front?'':'<p style="margin:10px 0 4px">'+md(e[3]||'')+'</p>'+(e[6]?'<p class="small muted" style="margin:0">'+md(e[6])+'</p>':'')+(e[4]?'<p style="margin:8px 0"><button class="spk" data-say="'+esc(e[4])+'">🔊</button> <i>'+md(e[4])+'</i></p>':'')+(e[7]?'<div class="zh">'+esc(e[7])+'</div><button class="btn small" data-zh>中 Chinese</button>':''));
}
function wordModal(e){
  var ov=el('<div style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;display:flex;align-items:flex-end;justify-content:center"><div class="card flash" style="width:100%;max-width:620px;margin:0;border-radius:18px 18px 0 0;padding-bottom:calc(env(safe-area-inset-bottom) + 20px)"><div>'+wordCard(e,false)+'</div><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-say="'+esc(e[0])+'">🔊 Say</button><button class="btn" id="kn">'+(S.known[e[0]]?'✓ Known':'Mark as known')+'</button><button class="btn" id="cl">Close</button></div></div></div>');
  document.body.appendChild(ov);applyZh();
  ov.onclick=function(ev){if(ev.target===ov)ov.remove()};
  ov.querySelector('#cl').onclick=function(){ov.remove()};
  ov.querySelector('#kn').onclick=function(){if(S.known[e[0]])delete S.known[e[0]];else S.known[e[0]]=1;save();this.textContent=S.known[e[0]]?'✓ Known':'Mark as known';var r=document.querySelector('.word[data-w="'+e[1]+'"]');if(r)r.classList.toggle('known',!!S.known[e[0]])};
}
function cardsView(lv){
  lv=+lv||0;setTitle('Flashcards · L'+(lv+1));
  var ws=lvWords(lv);
  function nextWord(){var due=ws.filter(function(e){return !S.known[e[0]]});if(!due.length)return null;
    var boxes=due.map(function(e){return S.box[e[0]]||0}),min=Math.min.apply(null,boxes);var c=due.filter(function(e){return (S.box[e[0]]||0)===min});return c[Math.floor(Math.random()*Math.min(c.length,40))]}
  var m=$('main');
  function draw(){var e=nextWord();if(!e){m.innerHTML='<div class="card">All words in this level are marked known. 🎉 <a href="#vocab/'+lv+'">Back to list</a></div>';return}
    m.innerHTML='<div class="card"><div class="seg">'+[0,1,2,3,4,5,6].map(function(i){return '<button data-lv="'+i+'" class="'+(i===lv?'act':'')+'">L'+(i+1)+'</button>'}).join('')+'</div><div class="small muted">Say what the word means, then flip. “Know it” removes it from the deck; “Again” brings it back sooner.</div></div><div class="card flash"><div id="fcb">'+wordCard(e,true)+'</div><div class="row" style="justify-content:center;margin-top:16px" id="fcr"><button class="btn" data-say="'+esc(e[0])+'">🔊</button><button class="btn primary" id="flip">Flip</button></div></div>';
    [].forEach.call(m.querySelectorAll('.seg button'),function(b){b.onclick=function(){go('cards/'+b.dataset.lv)}});
    speak(e[0]);
    $('#flip').onclick=function(){$('#fcb').innerHTML=wordCard(e,false);applyZh();$('#fcr').innerHTML='<button class="btn" id="ag">Again</button><button class="btn" id="hd">Getting there</button><button class="btn primary" id="kw">Know it</button>';
      $('#ag').onclick=function(){S.box[e[0]]=0;save();draw()};
      $('#hd').onclick=function(){S.box[e[0]]=(S.box[e[0]]||0)+1;if(S.box[e[0]]>=3)S.known[e[0]]=1;save();draw()};
      $('#kw').onclick=function(){S.known[e[0]]=1;save();draw()}}
  }
  draw();
}
function vquizView(lv){
  lv=+lv||0;setTitle('Word quiz · L'+(lv+1));var ws=lvWords(lv).filter(function(e){return e[3]});var score=0,count=0,m=$('main');
  function draw(){var e=ws[Math.floor(Math.random()*ws.length)];var opts=shuffle([e].concat(shuffle(ws.filter(function(x){return x!==e&&x[2]===e[2]})).slice(0,3)));
    m.innerHTML='<div class="card"><div class="small muted">Which word matches this meaning? Score: '+score+' / '+count+'</div><p style="font-size:19px"><b>'+md(e[3])+'</b></p><div class="opts"></div><div class="fb"></div><div class="row"><button class="btn" id="nx">Next →</button><a class="btn" href="#vocab/'+lv+'">Done</a></div></div>';
    var box=m.querySelector('.opts');opts.forEach(function(o){var b=el('<button class="opt">'+esc(o[0])+'</button>');b.onclick=function(){if(box.dataset.d)return;box.dataset.d=1;count++;if(o===e){score++;b.classList.add('right')}else{b.classList.add('wrong');[].forEach.call(box.children,function(c,i){if(opts[i]===e)c.classList.add('right')})}speak(e[0]);m.querySelector('.fb').innerHTML=e[4]?'<i>'+md(e[4])+'</i>':''};box.appendChild(b)});
    $('#nx').onclick=draw}
  draw();
}
/* ---------- search & settings ---------- */
function searchView(){
  setTitle('Find a lesson');
  $('main').innerHTML='<input class="search" id="q" placeholder="Search lessons: commas, present perfect, sonnet…"><div id="res"></div>';
  var all='<div class="card toc">'+C.stages.map(function(st){return '<b>'+esc(st.title)+'</b>'+st.units.map(function(u){return '<div class="small muted" style="margin-top:6px">'+esc(u.title)+'</div>'+u.lessons.map(function(l){return '<a href="#lesson/'+l.id+'">'+(S.done[l.id]?'✓ ':'')+esc(l.title)+'</a>'}).join('')}).join('')}).join('<hr style="border:0;border-top:1px solid var(--line)">')+'</div>';
  $('#res').innerHTML=all;
  $('#q').oninput=function(){var q=this.value.trim().toLowerCase();if(!q){$('#res').innerHTML=all;return}
    var hits=LESSONS.filter(function(l){return (l.title+' '+(l.zt||'')+' '+l.text).toLowerCase().indexOf(q)>=0}).slice(0,60);
    $('#res').innerHTML='<div class="card toc">'+(hits.length?hits.map(function(l){return '<a href="#lesson/'+l.id+'">'+esc(l.title)+' <span class="small muted">· '+esc(l.stage.title)+'</span></a>'}).join(''):'No lessons found.')+'</div>'};
}
function settingsView(){
  setTitle('Settings');loadVoices();
  var h='<div class="card"><b>Voice</b><div class="small muted">Choose the English voice used for listening practice. Voices come from your device.</div><select id="vc" class="search" style="margin-top:8px"><option value="">Automatic (US English)</option>'+voices.map(function(v){return '<option '+(v.name===S.voice?'selected':'')+' value="'+esc(v.name)+'">'+esc(v.name+' · '+v.lang)+'</option>'}).join('')+'</select><div class="row"><span class="small">Speed</span><input type="range" id="rt" min="0.5" max="1.3" step="0.05" value="'+S.rate+'"><button class="btn small" data-say="The quick brown fox jumps over the lazy dog.">Test</button></div></div>';
  h+='<div class="card"><b>Chinese explanations</b>'+withZh('<div class="small muted">Every explanation is written in English. A Chinese version is hidden under each “中” button. You can also show all Chinese at once.</div>','所有讲解都是英文的。每段讲解旁边的“中”按钮可以单独显示中文，也可以一次全部显示。')+'<div class="row"><button class="btn" id="zt">'+(S.allzh?'Hide all Chinese':'Show all Chinese')+'</button></div></div>';
  h+='<div class="card"><b>Progress</b><div class="small muted">Progress and writing are stored only on this device.</div><div class="row"><button class="btn" id="ex">Export backup</button><label class="btn">Import backup<input type="file" id="im" accept=".json" style="display:none"></label><button class="btn" id="rs" style="color:var(--bad)">Reset everything</button></div></div>';
  h+='<div class="card small muted">The word list was chosen by hand for everyday life and work, using frequency data from wordfreq (CC BY-SA 4.0) as a guide. Every English definition and example sentence was written for this app. Chinese glosses and phonetics are adapted from ECDICT (MIT License). Literary passages come from public-domain works.</div>';
  $('main').innerHTML=h;
  $('#vc').onchange=function(){S.voice=this.value;save()};
  $('#rt').oninput=function(){S.rate=+this.value;save()};
  $('#zt').onclick=function(){S.allzh=!S.allzh;save();applyZh();this.textContent=S.allzh?'Hide all Chinese':'Show all Chinese'};
  $('#ex').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='native-english-progress.json';a.click()};
  $('#im').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{S=Object.assign(load(),JSON.parse(r.result));save();alert('Progress restored.');route()}catch(e){alert('That file could not be read.')}};r.readAsText(f)};
  $('#rs').onclick=function(){if(confirm('Delete all progress and writing on this device?')){localStorage.removeItem(KEY);S=load();route()}};
}
/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded',function(){
  $('#zhAll').onclick=function(){S.allzh=!S.allzh;save();applyZh()};
  $('#back').onclick=function(){history.length>1?history.back():go('home')};
  [].forEach.call(document.querySelectorAll('.tabbar button'),function(b){b.onclick=function(){go(b.dataset.go)}});
  route();
  if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(function(){});
});
})();
