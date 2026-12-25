window.NE_APP=function(){
(function(){
'use strict';
var C=window.COURSE, V=window.VOCAB;
var $=function(s,r){return (r||document).querySelector(s)};
var KEY='nativeEnglish.v1';
var S=load();
function load(){try{return Object.assign({done:{},known:{},box:{},writing:{},allzh:false,last:null,voice:'',rate:0.95,level:0,sn:{},sc:{},test:{},stat:{r:0,t:0},notes:[]},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return {done:{},known:{},box:{},writing:{},allzh:false,last:null,voice:'',rate:0.95,level:0,sn:{},sc:{},test:{},stat:{r:0,t:0}}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(save.w)return;save.w=1;var d=document.createElement('div');d.className='upd';d.innerHTML='<span>Your progress could not be saved on this device (storage is full or blocked). Export a backup in Settings to keep it.<br><small>进度没能保存在这台设备上（存储已满或被禁止）。请到“设置”导出备份。</small></span><button class="btn sm">Settings</button><button class="btn sm">✕</button>';var bs=d.querySelectorAll('button');bs[0].onclick=function(){d.remove();location.hash='settings'};bs[1].onclick=function(){d.remove()};document.body.appendChild(d)}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function md(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/`(.+?)`/g,'<code>$1</code>')}
function el(html){var d=document.createElement('div');d.innerHTML=html;return d.firstElementChild}

/* ---------- index ---------- */
var LESSONS=[],BYID={},NUMC=0;
C.stages.forEach(function(st,si){st.units.forEach(function(u){u.lessons.forEach(function(l){l.stage=st;l.unit=u;l.idx=LESSONS.length;if(!l.rd)l.num=++NUMC;LESSONS.push(l);BYID[l.id]=l})})});

/* ---------- speech ---------- */
var synth=window.speechSynthesis,voices=[];
function loadVoices(){if(!synth)return;voices=synth.getVoices().filter(function(v){return /^en/i.test(v.lang)})}
if(synth){loadVoices();synth.onvoiceschanged=loadVoices}
function pickVoice(){if(!voices.length)loadVoices();var off=navigator.onLine===false;var v=voices.find(function(v){return v.name===S.voice&&!(off&&v.localService===false)});if(v)return v;if(off){var lv=voices.find(function(v){return /en-US/i.test(v.lang)&&v.localService!==false})||voices.find(function(v){return /^en/i.test(v.lang)&&v.localService!==false});if(lv)return lv}return voices.find(function(v){return /en-US/i.test(v.lang)&&/Samantha|Ava|Allison|Google US/i.test(v.name)})||voices.find(function(v){return /en-US/i.test(v.lang)})||voices[0]}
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
  else if(p[0]==='review')reviewView();
  else if(p[0]==='patterns')patternsView();
  else if(p[0]==='pattern')patternView(p[1]);
  else if(p[0]==='freq')freqView(p[1]);
  else if(p[0]==='mean')meanView(p[1]);
  else if(p[0]==='test')testView(p[1],p[2]);
  else if(p[0]==='notes')notesView(p[1]);
  else homeView();
  if(p[0]!=='notes'&&p[0]!=='lesson')PREV_CTX={key:'page_'+h,route:h,where:$('#ttl').textContent};
  applyZh();badge();
}
function setTitle(t){$('#ttl').textContent=t}
function setTab(t){var map={home:'home',review:'home',patterns:'home',pattern:'home',test:'home',freq:'vocab',mean:'vocab',stage:'home',lesson:'home',vocab:'vocab',cards:'vocab',vquiz:'vocab',search:'search',settings:'settings',notes:'notes'};[].forEach.call(document.querySelectorAll('.tabbar button'),function(b){b.classList.toggle('act',b.dataset.go===map[t])})}

/* ---------- views ---------- */
function stageStats(st){var n=0,d=0,rn=0,rd=0;st.units.forEach(function(u){u.lessons.forEach(function(l){if(l.rd){rn++;if(S.done[l.id])rd++}else{n++;if(S.done[l.id])d++}})});return {n:n,d:d,rn:rn,rd:rd}}
function homeView(){
  setTitle('Native English');
  var m=$('main'),CORE=LESSONS.filter(function(l){return !l.rd}),RDS=LESSONS.filter(function(l){return l.rd}),tot=CORE.length,dn=CORE.filter(function(l){return S.done[l.id]}).length,rdn=RDS.filter(function(l){return S.done[l.id]}).length;
  var far=-1;LESSONS.forEach(function(l,i){if(!l.rd&&S.done[l.id])far=i});var nxt=(S.last&&BYID[S.last])||LESSONS.find(function(l,i){return !S.done[l.id]&&!(l.rd&&i<far)})||LESSONS.find(function(l){return !S.done[l.id]})||LESSONS[0];
  var h='<div class="hero card"><div class="muted small">From first words to university English</div><h1>Learn English the way native speakers grow up with it</h1>'+
  withZh('<p class="muted" style="margin:4px 0">For adults who learned English at school and university and want it back, the way native speakers use it. Most of the course sits at middle and high school level: clauses, tenses, word forms, real conversations, discussion and clear writing. Grammar is shown, not translated: timelines, scenes, sliders and role-plays you can try.</p>','给在中学和大学学过英语、想重新拾起来的成年人，按母语者的方式来用英语。课程主体是初中和高中水平：从句、时态、词性转换、真实对话、讨论和清晰写作。语法用看得见的方式呈现，而不是靠翻译：可操作的时间线、场景、滑块和情景对话。')+
  '<div class="bar"><i style="width:'+(tot?dn/tot*100:0)+'%"></i></div><div class="small muted" style="margin-top:4px">'+dn+' of '+tot+' lessons done'+(RDS.length?' · '+rdn+' of '+RDS.length+' Review Days':'')+(function(){var un=0,ud=0;C.stages.forEach(function(st){st.units.forEach(function(u){var c=u.lessons.filter(function(l){return !l.rd});if(!c.length)return;un++;if(c.every(function(l){return S.done[l.id]}))ud++})});return ' · '+ud+' of '+un+' units finished'})()+'</div>'+
  '<div class="row"><button class="btn primary" id="cont">Continue: '+esc(nxt.title)+'</button></div></div>'+dashboard()+'<div class="grid">';
  C.stages.forEach(function(st){var s=stageStats(st);h+='<div class="card stage" data-st="'+st.id+'"><div class="age">'+esc(st.age)+'</div><h3>'+esc(st.title)+'</h3><div class="small muted">'+esc(st.blurb||'')+'</div><div class="zh">'+esc(st.zh||'')+'</div><div class="bar"><i style="width:'+(s.n?s.d/s.n*100:0)+'%"></i></div><div class="small muted">'+s.d+' / '+s.n+' lessons'+(s.rn?' · '+s.rd+' / '+s.rn+' Review Days':'')+'</div></div>'});
  h+='</div><div class="card"><b>Vocabulary</b><div class="small muted">'+V.length.toLocaleString()+' high-frequency words in 7 levels, with definitions, examples and flashcards.</div><div class="row"><button class="btn" onclick="location.hash=\'vocab\'">Open word list</button><button class="btn" onclick="location.hash=\'cards/'+(S.level||0)+'\'">Flashcards</button></div></div>';
  m.innerHTML=h;
  $('#cont').onclick=function(){go('lesson/'+nxt.id)};
  [].forEach.call(m.querySelectorAll('.stage'),function(c){c.onclick=function(){go('stage/'+c.dataset.st)}});
}
function stageView(id){
  var st=C.stages.find(function(s){return s.id===id})||C.stages[0];setTitle(st.title);
  var h='<div class="card"><div class="muted small">'+esc(st.age)+'</div><h1 style="margin:2px 0;font-size:24px">'+esc(st.title)+'</h1>'+withZh('<div>'+md(st.intro||st.blurb||'')+'</div>',st.introZh||st.zh)+'</div>';
  st.units.forEach(function(u,ui){var si=C.stages.indexOf(st),hasT=u.lessons.some(function(l){return (l.lab&&l.lab.length)||l.hq||(l.blocks&&l.blocks.some(function(b){return b.t==='q'}))});h+='<div class="unit"><h2>'+esc(u.title)+' <span class="zh" style="display:inline;border:0;padding:0">'+''+'</span></h2>'+(u.zh?'<div class="zh">'+esc(u.zh)+'</div>':'')+(hasT?'<div class="row" style="margin:4px 0 8px"><a class="btn small" href="#test/'+si+'/'+ui+'">Unit test'+(S.test[si+'.'+ui]!=null?' · best '+S.test[si+'.'+ui]+'%':'')+'</a></div>':'');
    u.lessons.forEach(function(l){h+='<div class="lesson-row" data-l="'+l.id+'"><span class="n">'+(l.rd?'↻':l.num)+'</span><span class="t">'+esc(l.title)+(l.zt?'<div class="zh" style="margin:0">'+esc(l.zt)+'</div>':'')+'</span>'+(lessonScore(l.id)!=null?'<span class="sc">'+lessonScore(l.id)+'%</span>':'')+(S.done[l.id]?'<span class="ok">✓</span>':'')+'</div>'});h+='</div>'});
  $('main').innerHTML=h;
  [].forEach.call(document.querySelectorAll('.lesson-row'),function(r){r.onclick=function(){go('lesson/'+r.dataset.l)}});
}
function needBlocks(st,fn){if(st.units.every(function(u){return u.lessons.every(function(l){return l.blocks})}))return false;$('main').innerHTML='<div class="card muted">Opening the lessons…</div>';(window.NE_BLOCKS?window.NE_BLOCKS(st.id):Promise.resolve()).then(fn,function(){$('main').innerHTML='<div class="card">This part of the course could not be read. Reload the page.</div>'});return true}
function lessonView(id){
  var l=BYID[id];if(!l){homeView();return}
  if(needBlocks(l.stage,function(){if(location.hash.slice(1)==='lesson/'+id)lessonView(id)}))return;
  S.last=id;save();setTitle(l.stage.title);
  var h='<div class="lesson"><div class="muted small"><a href="#stage/'+l.stage.id+'">'+esc(l.stage.title)+'</a> · '+esc(l.unit.title)+'</div><h1>'+esc(l.title)+'</h1>'+(l.zt?'<div class="zh">'+esc(l.zt)+'</div>':'')+linksRow(l);
  if(l.mins){var pn=l.pair&&BYID[l.pair];h+='<div class="small muted" style="margin:4px 0">'+(pn?withZh('About '+l.mins+' minutes. This one is short, so today, go on to the next lesson too: <b>'+esc(pn.title)+'</b> (about '+(l.mins+(pn.mins||0))+' minutes for both).','本课大约 '+l.mins+' 分钟。这一课比较短，今天可以接着学下一课：'+esc(pn.title)+'（两课合计约 '+(l.mins+(pn.mins||0))+' 分钟）。'):l.paired?withZh('About '+l.mins+' minutes. This is the second part of today\'s study.','本课大约 '+l.mins+' 分钟。这是今天学习的第二部分。'):l.gap?withZh('About '+l.mins+' minutes. Do this one about '+l.gap+' days after the one before it. The gaps get longer on purpose, so the meanings stay in long-term memory.','大约 '+l.mins+' 分钟。请在上一个复习日之后大约 '+l.gap+' 天再做这一个。间隔有意越来越长，这样义项能留在长期记忆里。'):withZh('About '+l.mins+' minutes.','本课大约 '+l.mins+' 分钟。'))+'</div>'}
  if(l.goal)h+='<div class="goal">'+withZh('<b>Goal:</b> '+md(l.goal[0]),l.goal[1])+'</div>';
  h+='<div id="blks"></div><div class="row" style="margin-top:20px"><button class="btn primary" id="done">'+(S.done[id]?'✓ Completed':'Mark lesson complete')+'</button></div>';
  var prev=LESSONS[l.idx-1],next=LESSONS[l.idx+1];
  h+='<div class="navbtns">'+(prev?'<button class="btn" id="prev">← '+esc(prev.title)+'</button>':'<span></span>')+(next?'<button class="btn" id="next">'+esc(next.title)+' →</button>':'')+'</div></div>';
  $('main').innerHTML=h;
  var box=$('#blks'),tot=0;l.blocks.forEach(function(b,i){var n=render(b,id+'_'+i);if(n){box.appendChild(n);box.appendChild(nrow(n,{key:id+'_'+i,route:'lesson/'+id,where:l.title+' · part '+(i+1)}));if(/\bprac\b/.test(n.className)&&b.t!=='say'&&b.t!=='w')tot++}});
  var psx=patSection(l);if(psx)box.parentNode.insertBefore(psx,box.nextSibling);
  if((l.lab&&l.lab.length)||(l.rd&&l.rev&&l.rev.length)){var ls=labSection(l);box.parentNode.insertBefore(ls,box.nextSibling);ls.parentNode.insertBefore(nrow(ls,{key:id+'_lab',route:'lesson/'+id,where:l.title+' · Word Lab',snip:''}),ls.nextSibling)}
  PREV_CTX={key:id+'_gen',route:'lesson/'+id,where:l.title};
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
function nvar(s){var b=norm(s),e=b.replace(/(^| )'(m|re|ve|ll|d)\b/g,"$1'$2").replace(/\bwon't\b/g,'will not').replace(/\bcan't\b/g,'cannot').replace(/\bcan not\b/g,'cannot').replace(/\bshan't\b/g,'shall not').replace(/\b(\w+)n't\b/g,'$1 not').replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/'ve\b/g,' have').replace(/'ll\b/g,' will');var t=function(x){return x.replace(/\s+/g,' ').trim()};return [b,t(e.replace(/'d\b/g,' would')),t(e.replace(/'d\b/g,' had'))]}
function same(a,b){var A=nvar(a),B=nvar(b);for(var i=0;i<3;i++)for(var j=0;j<3;j++)if(A[i]===B[j])return true;return false}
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
  opts.forEach(function(o){var bt=el('<button class="opt">'+md(o.text)+'</button>');bt.onclick=function(){if(n.dataset.done)return;n.dataset.done=1;[].forEach.call(box.children,function(c,i){if(opts[i].ok)c.classList.add('right')});if(!o.ok)bt.classList.add('wrong');[].slice.call(box.querySelectorAll('button.opt')).forEach(function(c,i){var w=opts[i].why;if(w)c.insertAdjacentHTML('afterend','<div class="ow '+(opts[i].ok?'okw':'badw')+'"><b>'+(opts[i].ok?'✓ ':'✗ ')+'</b>'+md(w)+(opts[i].zh?' <button class="zhbtn" data-zh style="display:inline-block">中</button>'+zhBlock(opts[i].zh):'')+'</div>')});n.querySelector('.why').classList.add('show');applyZh();ACT(n)};box.appendChild(bt)});
  return n;
}
function fill(b){
  var parts=b.s.split('___');
  var n=el('<div class="blk prac">'+pracHead('Fill the gap')+withZh('<div>'+md(parts[0])+'<input class="fill" style="width:9em;display:inline-block;padding:3px 8px" autocapitalize="off" autocomplete="off" spellcheck="false">'+md(parts.slice(1).join('___'))+'</div>',b.qzh)+'<div class="row"><button class="btn small">Check</button><button class="btn small">Show answer</button></div><div class="fb"></div><div class="why">'+md(b.why||'')+zhBlock(b.zh)+(b.zh?' <button class="zhbtn" data-zh style="display:inline-block">中</button>':'')+'</div></div>');
  var inp=n.querySelector('input'),bs=n.querySelectorAll('button.btn'),fb=n.querySelector('.fb');
  function check(){var ok=b.ans.some(function(a){return same(a,inp.value)});fb.className='fb '+(ok?'good':'bad');fb.textContent=ok?'✓ Yes!':'Not quite. Try again or show the answer.';if(ok){n.querySelector('.why').classList.add('show');ACT(n)}}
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
  bs[0].onclick=function(){var got=[].map.call(ans.children,function(c){return c.dataset.w}).join(' ');var ok=same(got,b.s)||(b.alt||[]).some(function(a){return same(a,got)});fb.className='fb '+(ok?'good':'bad');fb.textContent=ok?'✓ Natural!':'Not quite natural yet.';if(ok){speak(b.s);ACT(n);sayAloud(n,b.s)}};
  bs[1].onclick=function(){ans.innerHTML='';draw();fb.textContent=''};
  bs[2].onclick=function(){fb.className='fb';fb.textContent=b.s;speak(b.s)};
  return n;
}
function say(b){
  var n=el('<div class="blk prac">'+pracHead('Say it')+withZh('<div>'+md(b.prompt||'Listen, then say it aloud with the same rhythm.')+'</div>',b.zh)+'<div class="model show" style="font-weight:600">'+md(b.s)+'</div><div class="row"><button class="btn small">🔊 Listen</button><button class="btn small">🐢 Slow</button>'+(Rec?'<button class="btn small">🎙 Record me</button>':'')+'</div><div class="fb"></div></div>');
  var bs=n.querySelectorAll('.row .btn'),fb=n.querySelector('.fb'),plain=b.s.replace(/\*/g,'');
  bs[0].onclick=function(){speak(plain)};
  bs[1].onclick=function(){var r=S.rate;S.rate=0.6;speak(plain);S.rate=r};
  if(Rec)bs[2].onclick=function(){recCheck(plain,fb)};
  return n;
}
function recCheck(plain,fb){
    if(navigator.onLine===false){fb.className='fb bad';fb.innerHTML=esc('Speech checking needs an internet connection on most devices. Listening and everything else still work offline.')+'<div class="zh show">大多数设备上，语音识别需要联网。听读和其他功能断网也能用。</div>';return}
    try{var r=new Rec();r.lang='en-US';r.interimResults=false;r.maxAlternatives=1;fb.className='fb rec';fb.textContent='Listening…';
      r.onresult=function(e){var heard=e.results[0][0].transcript;var want=norm(plain).split(' '),got=norm(heard).split(' ');var hit=0;var html=want.map(function(w){var ok=got.indexOf(w)>=0;if(ok)hit++;return '<span class="'+(ok?'hl-ok':'hl-miss')+'">'+esc(w)+'</span>'}).join(' ');fb.className='fb';fb.innerHTML='Heard: “'+esc(heard)+'”<br>'+html+'<br>'+Math.round(hit/want.length*100)+'% of the words matched.'};
      r.onerror=function(e){fb.className='fb bad';fb.textContent=e.error==='network'?'Speech checking needs an internet connection on most devices. Listening and everything else still work offline.':'Could not listen ('+e.error+'). Check microphone permission.'};
      r.start()}catch(e){fb.textContent='Speech recognition is not available here.'}
}
function sayAloud(n,s){
  if(n.querySelector('.aloud'))return;var plain=s.replace(/\*/g,'');
  var a=el('<div class="aloud"><div class="small" style="margin-top:8px"><b>Now say it aloud</b>, with the same rhythm.</div><div class="zh">现在把这句话大声说出来，节奏和录音一样。</div><div class="row"><button class="btn small">🔊 Again</button><button class="btn small">🐢 Slow</button>'+(Rec?'<button class="btn small">🎙 Record me</button>':'')+'<button class="btn small">✓ I said it</button></div><div class="fb"></div></div>');
  var bs=a.querySelectorAll('.btn'),fb=a.querySelector('.fb');
  bs[0].onclick=function(){speak(plain)};
  bs[1].onclick=function(){var r=S.rate;S.rate=0.6;speak(plain);S.rate=r};
  if(Rec)bs[2].onclick=function(){recCheck(plain,fb)};
  bs[bs.length-1].onclick=function(){fb.className='fb good';fb.textContent='✓ Nice. Saying it out loud helps it stick.';this.disabled=true};
  n.appendChild(a);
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
  var h=vocabModes('vocab')+'<div class="card"><b>'+V.length.toLocaleString()+' high-frequency words</b>'+withZh('<div class="small muted">These are everyday words for home, school and work, ranked roughly by how often people use them. Learn them in context: read the definition in English first, say the example aloud, then check the Chinese only if you need it.</div>','这些是家庭、学校和工作中的常用词，大致按使用频率排序。建议先读英文释义、朗读例句，确实需要时再看中文。')+'<div class="seg">';
  for(var i=0;i<7;i++)h+='<button data-lv="'+i+'" class="'+(i===lv?'act':'')+'">L'+(i+1)+'</button>';
  h+='</div><div class="small">'+esc(LV[lv])+' · '+kn+' / '+ws.length+' known</div><div class="bar"><i style="width:'+(kn/ws.length*100)+'%"></i></div><div class="row"><button class="btn primary" id="fc">Flashcards</button><button class="btn" id="vq">Quiz</button></div></div><input class="search" id="vs" placeholder="Search all '+V.length+' words…"><div class="card" style="padding:0" id="wl"></div>';
  $('main').innerHTML=h;
  bindModes();[].forEach.call(document.querySelectorAll('.seg button[data-lv]'),function(b){b.onclick=function(){go('vocab/'+b.dataset.lv)}});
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
  var ss=BYW[e[0]]||[];var ov=el('<div style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;display:flex;align-items:flex-end;justify-content:center"><div class="card flash" style="width:100%;max-width:620px;margin:0;border-radius:18px 18px 0 0;padding-bottom:calc(env(safe-area-inset-bottom) + 20px);max-height:88vh;overflow:auto"><div>'+wordCard(e,false)+'</div>'+(ss.length?'<div class="msenses"><div class="kind">'+ss.length+(ss.length>1?' meanings':' meaning')+' taught in this course</div>'+ss.map(function(i){return senseRow(i,true)}).join('')+'</div>':'')+'<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-say="'+esc(e[0])+'">🔊 Say</button><button class="btn" id="kn">'+(S.known[e[0]]?'✓ Known':'Mark as known')+'</button><button class="btn" id="cl">Close</button></div></div></div>');
  document.body.appendChild(ov);applyZh();
  ov.onclick=function(ev){if(ev.target===ov||ev.target.closest('a'))ov.remove()};
  ov.querySelector('#cl').onclick=function(){ov.remove()};
  var wn=nrow(null,{key:'word_'+e[0],route:'vocab',where:'Word: '+e[0],snip:e[4]||''});ov.querySelector('.flash').appendChild(wn);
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
/* ---------- Word Lab: senses, practice, mastery, scores ---------- */
var SEN=C.senses||[],SL={},BYW={},LEADS={};
function sw(sid){return V[SEN[sid][0]-1][0]}
SEN.forEach(function(s,i){var w=V[s[0]-1][0];(BYW[w]=BYW[w]||[]).push(i)});
LESSONS.forEach(function(l){(l.lab||[]).forEach(function(sid){SL[sid]=l.id});(l.pre||[]).forEach(function(p){(LEADS[p]=LEADS[p]||[]).push(l.id)})});
var INT=[0,1,3,7,16,35,70];
function today(){return Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)}
function sn(sid){return S.sn[sid]||[0,0,0,0]}
function grade(sid,ok){if(sid<0){S.stat.r+=ok?1:0;S.stat.t++;save();return}var s=sn(sid).slice(),t=today();
  if(ok){s[2]++;if(s[1]<=t){s[0]=Math.min(INT.length-1,s[0]+1);s[1]=t+INT[s[0]]}}
  else{s[3]++;s[0]=Math.max(0,s[0]-1);s[1]=t}
  S.sn[sid]=s;S.stat.r+=ok?1:0;S.stat.t++;save()}
function seen(sid){var s=S.sn[sid];return !!s&&(s[2]+s[3])>0}
function learned(sid){return sn(sid)[0]>=1}
function mastered(sid){return sn(sid)[0]>=3}
function isDue(sid){var s=S.sn[sid];return !!s&&(s[2]+s[3])>0&&s[1]<=today()}
function dueList(){var o=[];for(var k in S.sn)if(isDue(+k)&&SEN[+k])o.push(+k);return o}
function hl(ex,form){if(!form)return md(ex);var i=ex.toLowerCase().indexOf(form.toLowerCase());if(i<0)return md(ex);return md(ex.slice(0,i))+'<b class="hw">'+esc(ex.slice(i,i+form.length))+'</b>'+md(ex.slice(i+form.length))}
function gapEx(ex,form){var re=new RegExp((/^['’]/.test(form)?'()':'(^|[^A-Za-z])')+form.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z])','i');var m=ex.match(re);if(!m)return null;var i=m.index+m[1].length;return md(ex.slice(0,i))+'<span class="gap">'+form[0]+'_____</span>'+md(ex.slice(i+form.length))}
function EX(sid,k){var e=SEN[sid][4];return e[(k||0)%e.length]}
function senseNo(sid){var w=sw(sid),a=BYW[w];return a.length>1?'meaning '+(a.indexOf(sid)+1)+' of '+a.length:''}
function senseRow(sid,showLesson){var s=SEN[sid],w=sw(sid),m=sn(sid);
  return '<div class="sense'+(mastered(sid)?' mastered':learned(sid)?' learned':'')+'"><div class="sh"><button class="spk" data-say="'+esc(w)+'">🔊</button><b class="w">'+esc(w)+'</b> <span class="tag">'+esc(s[1])+'</span>'+(senseNo(sid)?' <span class="small muted">'+senseNo(sid)+'</span>':'')+'<span class="dots" title="mastery">'+[1,2,3].map(function(i){return '<i class="'+(m[0]>=i?'on':'')+'"></i>'}).join('')+'</span></div>'+
  withZh('<div>'+md(s[3])+'</div>'+s[4].map(function(e,j){return '<div class="ex'+(j?' small':'')+'"><button class="spk" data-say="'+esc(e[0])+'">🔊</button> <i>'+hl(e[0],e[1]||w)+'</i></div>'}).join(''),s[5])+
  (showLesson?'<div class="small muted">Meaning rank #'+senseRank()[sid]+' of '+SEN.length.toLocaleString()+' · tier '+SEN[sid][6]+(SL[sid]&&BYID[SL[sid]]?' · taught in: <a href="#lesson/'+SL[sid]+'">'+esc(BYID[SL[sid]].title)+'</a>':'')+'</div>':'')+'</div>'}
/* question builders */
function pickDistinct(list,n,not){var o=[],seen={};not.forEach(function(x){seen[x]=1});shuffle(list).forEach(function(x){if(o.length<n&&!seen[x]){seen[x]=1;o.push(x)}});return o}
function poolDefs(pool,sid){var pos=SEN[sid][1];var same=pool.filter(function(i){return i!==sid&&SEN[i][1]===pos&&sw(i)!==sw(sid)}),other=pool.filter(function(i){return i!==sid&&sw(i)!==sw(sid)});return same.concat(other)}
function qMeaning(sid,pool,k){var s=SEN[sid],w=sw(sid),e=EX(sid,k);
  var sib=BYW[w].filter(function(i){return i!==sid}).map(function(i){return SEN[i][3]});
  var d=pickDistinct(sib,3,[s[3]]);if(d.length<3)d=d.concat(pickDistinct(poolDefs(pool,sid).map(function(i){return SEN[i][3]}),3-d.length,[s[3]].concat(d)));
  if(d.length<3)d=d.concat(pickDistinct(SEN.map(function(x){return x[3]}).slice(0,3000),3-d.length,[s[3]].concat(d)));
  return {sid:sid,ex:k,k:'Meaning',p:'<div class="ex big"><i>'+hl(e[0],e[1]||w)+'</i></div><div>What does <b>'+esc(w)+'</b> mean in this sentence?</div>',opts:shuffle([s[3]].concat(d)),ans:s[3],say:e[0],poly:sib.length>0}}
function qWord(sid,pool,k){var s=SEN[sid],w=sw(sid),e=EX(sid,k);
  var ws=poolDefs(pool,sid).map(function(i){return sw(i)});var d=pickDistinct(ws,3,[w]);
  if(d.length<3){var r=s[0];d=d.concat(pickDistinct(V.slice(Math.max(0,r-60),r+60).filter(function(e){return e[2]===s[1]}).map(function(e){return e[0]}),3-d.length,[w].concat(d)))}
  if(d.length<3){var r2=s[0];d=d.concat(pickDistinct(V.slice(Math.max(0,r2-150),r2+150).map(function(e){return e[0]}),3-d.length,[w].concat(d)))}
  return {sid:sid,ex:k,k:'Word',p:'<div class="small muted">'+esc(s[1])+'</div><div class="big">'+md(s[3])+'</div><div>Which word has this meaning?</div>',opts:shuffle([w].concat(d)),ans:w,after:'<i>'+hl(e[0],e[1]||w)+'</i>',say:e[0]}}
function qSpell(sid,k){var s=SEN[sid],w=sw(sid),e=EX(sid,k),f=e[1],g=f&&gapEx(e[0],f);
  if(!g){f=w;g='<span class="gap">'+w[0]+'_____</span>'}
  return {sid:sid,ex:k,k:'Spell',p:'<div class="ex big">'+g+'</div><div class="small muted">Meaning: '+md(s[3])+'</div><div>Type the missing word'+(f.toLowerCase()!==w.toLowerCase()?' (the right form of <b>'+esc(w[0])+'…</b>)':'')+'.</div>',type:true,ans:f,alt:[f,f.replace(/’/g,"'")].concat(/^['’]/.test(f)?[w]:[]),after:'<i>'+hl(e[0],e[1]||w)+'</i>',say:e[0]}}
function qFor(sid,pool,k,x){return k==='m'?qMeaning(sid,pool,x):k==='w'?qWord(sid,pool,x):qSpell(sid,x)}
function mixedKind(sid){var b=sn(sid)[0];return b<=1?'m':b===2?'w':'s'}
/* runner */
function runner(box,qs,opts){
  var i=0,right=0,res=[];opts=opts||{};
  function fin(){var pct=qs.length?Math.round(right/qs.length*100):0;if(opts.done)opts.done(pct,right,qs.length);
    box.innerHTML='<div class="result"><div class="score '+(pct>=80?'good':pct>=60?'mid':'low')+'">'+pct+'%</div><div>'+right+' of '+qs.length+' right</div>'+
    (res.filter(function(r){return !r.ok&&r.sid>=0}).length?'<div class="small muted" style="margin-top:8px">Review these:</div>'+res.filter(function(r){return !r.ok&&r.sid>=0}).map(function(r){return senseRow(r.sid,false)}).join(''):'<div class="small muted">Every answer right.</div>')+
    '<div class="row"><button class="btn" data-again>Try again</button>'+(opts.next?'<button class="btn primary" data-nx>'+esc(opts.next[0])+'</button>':'')+'</div></div>';applyZh();
    box.querySelector('[data-again]').onclick=function(){qs=shuffle(qs).map(function(q){return q.sid<0?q:q.type?qSpell(q.sid,q.ex):q.k==='Word'?qWord(q.sid,opts.pool||[],q.ex):qMeaning(q.sid,opts.pool||[],q.ex)});i=0;right=0;res=[];draw()};
    if(opts.next)box.querySelector('[data-nx]').onclick=opts.next[1]}
  function draw(){if(i>=qs.length){fin();return}var q=qs[i];window.__q=q;
    box.innerHTML='<div class="qhead"><span class="kind">'+esc(q.k)+(q.poly?' · one word, many meanings':'')+'</span><span class="small muted">'+(i+1)+' / '+qs.length+' · '+right+' right</span></div><div class="bar"><i style="width:'+(i/qs.length*100)+'%"></i></div><div class="qp">'+q.p+'</div>'+
    (q.type?'<div class="row"><input class="search" style="flex:1;margin:0" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="btn primary" data-ck>Check</button></div>':'<div class="opts"></div>')+'<div class="fb"></div><div class="aft"></div><div class="row"><button class="btn" data-nx style="display:none">Next →</button></div>';
    var fb=box.querySelector('.fb'),nx=box.querySelector('[data-nx]'),tries=0;
    function finish(ok){res.push({sid:q.sid,ok:ok});if(ok)right++;if(q.g)q.g(ok);else grade(q.sid,ok);fb.className='fb '+(ok?'good':'bad');fb.innerHTML=ok?'✓ Right':'✗ The answer is <b>'+esc(q.ans)+'</b>';if(q.after)box.querySelector('.aft').innerHTML=q.after;if(q.say)speak(q.say);nx.style.display='';nx.focus&&nx.focus()}
    nx.onclick=function(){i++;draw()};
    if(q.type){var inp=box.querySelector('input'),ck=box.querySelector('[data-ck]');
      function check(){if(box.dataset.lock==i)return;var ok=q.alt.some(function(a){return same(a,inp.value)});if(ok||tries>=1){box.dataset.lock=i;ck.disabled=true;finish(ok)}else{tries++;fb.className='fb bad';fb.innerHTML='Not quite. Hint: '+q.ans.length+' letters, starts with <b>'+esc(q.ans.slice(0,2))+'</b>. One more try.'}}
      ck.onclick=check;inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();if(nx.style.display==='')nx.click();else check()}};setTimeout(function(){try{inp.focus()}catch(e){}},30)}
    else{var ob=box.querySelector('.opts');q.opts.forEach(function(o){var b=el('<button class="opt">'+md(o)+'</button>');b.onclick=function(){if(ob.dataset.d)return;ob.dataset.d=1;[].forEach.call(ob.children,function(c,j){if(q.opts[j]===q.ans)c.classList.add('right')});if(o!==q.ans)b.classList.add('wrong');finish(o===q.ans)};ob.appendChild(b)})}
  }
  draw();
}
/* lesson word lab */
var ROUNDS=[['m','1 · Meaning','See the word in a sentence. Choose what it means there. If the word has other meanings, they appear as wrong answers, so you learn to tell them apart.'],['w','2 · Word','Read a meaning. Choose the word. This trains recall: getting from an idea to the English word.'],['s','3 · Spell','Type the missing word in the right form. This is the hardest step and the one that makes a word yours.'],['v','4 · Review','Meanings from earlier lessons come back here on a fixed plan, often in a new sentence or a new situation. Common and flexible meanings come back more often. Meanings you personally got wrong and that are due again today are added too.']];
function lessonScore(id){var s=S.sc[id];if(!s)return null;var v=[];['m','w','s','v'].forEach(function(k){if(s[k]!=null)v.push(s[k])});return v.length?Math.round(v.reduce(function(a,b){return a+b},0)/v.length):null}
function labSection(l){
  var ids=l.lab||[],n=ids.length,RDAY=!n,RR=RDAY?ROUNDS.filter(function(r){return r[0]==='v'}):ROUNDS;
  var wrap=el('<div class="lab card"><div class="labh"><div><div class="kind">Word Lab</div><b>'+(RDAY?(l.rev||[]).length+' meanings from earlier lessons come back today':n+' word meanings in this lesson')+'</b><div class="small muted" id="labst"></div></div></div>'+
    withZh('<div class="small muted">Each card is one meaning of one word. Many common words have several meanings, and each one is taught separately. Learn the cards and practise them in three rounds. The fourth round brings back meanings from earlier lessons on a fixed plan: common and flexible meanings return more often. A meaning counts as <b>mastered</b> when you get it right on three different days.</div>','每张卡是一个词的一个义项。很多常用词有好几个意思，每个意思单独教。先看卡片，再分三轮练习。第四轮按固定计划复习前面课程的义项，常用和灵活的义项复习次数更多。一个义项在三个不同的日子都答对，才算“掌握”。')+
    '<div class="seg labtabs">'+(RDAY?'':'<button data-r="learn" class="act">Learn</button>')+RR.map(function(r){return '<button data-r="'+r[0]+'">'+r[1].split(' · ')[1]+(r[0]==='v'&&l.rev&&l.rev.length?' ('+l.rev.length+')':'')+'<span class="rs" data-rs="'+r[0]+'"></span></button>'}).join('')+'</div><div class="labbody"></div></div>');
  var body=wrap.querySelector('.labbody');
  function st(){if(RDAY){var sc0=lessonScore(l.id),P0=(S.rp||{})[l.id];wrap.querySelector('#labst').innerHTML=(P0&&P0.i?'Sets done: '+P0.i+' of '+P0.n:'')+(sc0!=null?(P0&&P0.i?' · ':'')+'score <b>'+sc0+'%</b>':'');var s0=S.sc[l.id]||{};[].forEach.call(wrap.querySelectorAll('[data-rs]'),function(x){var v=s0[x.dataset.rs];x.textContent=v!=null?' '+v+'%':''});return}
    var ms=ids.filter(mastered).length,ln=ids.filter(learned).length,sc=lessonScore(l.id);wrap.querySelector('#labst').innerHTML='<span class="bar"><i style="width:'+(ms/n*100)+'%"></i></span> '+ms+' mastered · '+ln+' learned · '+n+' total'+(sc!=null?' · lesson score <b>'+sc+'%</b>':'');
    var s=S.sc[l.id]||{};[].forEach.call(wrap.querySelectorAll('[data-rs]'),function(x){var v=s[x.dataset.rs];x.textContent=v!=null?' '+v+'%':''})}
  function tab(r){[].forEach.call(wrap.querySelectorAll('.labtabs button'),function(b){b.classList.toggle('act',b.dataset.r===r)});
    if(r==='learn'){body.innerHTML='<div class="small muted" style="margin:8px 0">Read the meaning, say the example aloud, then press a round above.</div>'+ids.map(function(i){return senseRow(i,false)}).join('');applyZh();return}
    var R=ROUNDS.find(function(x){return x[0]===r}),qs;
    var setInfo='',SETD=null;if(r==='v'){var rvAll=l.rev||[],inr={};rvAll.forEach(function(x){inr[x[0]]=1});ids.forEach(function(i){inr[i]=1});
      // reviewer batch 59-60: all sets in one sitting; the round is scored only when every set is answered
      var RS=25,ns=Math.max(1,Math.ceil(rvAll.length/RS));S.rp=S.rp||{};var P=S.rp[l.id];if(!P||typeof P!=='object'||P.n!==ns||P.i>=ns)P={i:0,r:0,t:0,n:ns};S.rp[l.id]=P;
      var rv=rvAll.slice(P.i*RS,P.i*RS+RS);if(ns>1)setInfo=' Set '+(P.i+1)+' of '+ns+'. Do all '+ns+' sets in one sitting: the round gets its score when every set is done.';
      var due=P.i===ns-1?dueList().filter(function(i){return !inr[i]}):[];due.sort(function(a,b){return sn(a)[1]-sn(b)[1]});due=due.slice(0,10);
      var pool=ids.concat(rvAll.map(function(x){return x[0]}),due);
      qs=shuffle(rv.map(function(x){return qFor(x[0],pool,x[1],x[2])}).concat(due.map(function(i){return qFor(i,pool,mixedKind(i),sn(i)[2])})));
      if(!qs.length&&ids.length)qs=shuffle(ids).slice(0,12).map(function(i){return qFor(i,ids,mixedKind(i),1)});SETD=P}
    else qs=shuffle(ids).map(function(i){return qFor(i,ids,r)});
    body.innerHTML='<div class="small muted" style="margin:8px 0">'+esc(R[2]+setInfo)+'</div><div class="run"></div>';
    var nextR=RR[RR.indexOf(R)+1],ro={pool:ids,next:nextR?['Next round: '+nextR[1],function(){tab(nextR[0])}]:null},cnt=false;
    ro.done=function(p,rt,tt){var s=S.sc[l.id]=S.sc[l.id]||{};
      if(SETD&&SETD.n>1){if(!cnt){cnt=true;SETD.r+=rt;SETD.t+=tt;SETD.i++;
          if(SETD.i>=SETD.n){s[r]=Math.max(s[r]||0,SETD.t?Math.round(SETD.r/SETD.t*100):0);S.rp[l.id]={i:0,r:0,t:0,n:SETD.n}}}
        if(SETD.i<SETD.n)ro.next=['Continue: set '+(SETD.i+1)+' of '+SETD.n,function(){tab('v')}];else ro.next=nextR?ro.next:null}
      else s[r]=Math.max(s[r]||0,p);save();st()};
    runner(body.querySelector('.run'),qs,ro)}
  [].forEach.call(wrap.querySelectorAll('.labtabs button'),function(b){b.onclick=function(){tab(b.dataset.r)}});
  st();tab(RDAY?'v':'learn');return wrap;
}
function linksRow(l){var pre=(l.pre||[]).filter(function(p){return BYID[p]}),nx=(LEADS[l.id]||[]).filter(function(p){return BYID[p]});if(!pre.length&&!nx.length)return '';
  return '<div class="links small">'+(pre.length?'<div><span class="muted">Builds on:</span> '+pre.map(function(p){return '<a href="#lesson/'+p+'">'+(S.done[p]?'✓ ':'')+esc(BYID[p].title)+'</a>'}).join(' · ')+'</div>':'')+(nx.length?'<div><span class="muted">Leads to:</span> '+nx.map(function(p){return '<a href="#lesson/'+p+'">'+esc(BYID[p].title)+'</a>'}).join(' · ')+'</div>':'')+'</div>'}
/* review and unit tests */
function reviewView(){setTitle('Review');var due=dueList(),pd=pDue();var m=$('main');
  if(!due.length&&!pd.length){m.innerHTML='<div class="card"><b>Nothing is due today.</b><div class="small muted">Meanings and pattern sentences come back for review 1, 3, 7, 16, 35 and 70 days after you get them right. Finish a lesson\'s Word Lab or drill a sentence pattern to add more.</div><div class="row"><a class="btn" href="#home">Home</a></div></div>';return}
  due.sort(function(a,b){return sn(a)[1]-sn(b)[1]});pd.sort(function(a,b){return pn(a)[1]-pn(b)[1]});var set=shuffle(due.slice(0,30)),pset=pd.slice(0,12);
  m.innerHTML='<div class="card"><b>Review · '+(due.length?due.length+' meanings':'')+(due.length&&pd.length?' and ':'')+(pd.length?pd.length+' pattern sentences':'')+' due</b><div class="small muted">This session has '+(set.length+pset.length)+'. Question types get harder as a meaning gets stronger.</div><div class="run"></div></div>';
  runner(m.querySelector('.run'),shuffle(set.map(function(i){return qFor(i,due,mixedKind(i))}).concat(pset.map(function(k){var x=pItem(k);return pQ(x[0],x[1])}))),{pool:due,next:['Back home',function(){go('home')}]})}
function unitOf(si,ui){var st=C.stages[si];return st&&st.units[ui]}
function testView(si,ui){var u=unitOf(+si,+ui);if(!u){homeView();return}if(needBlocks(C.stages[+si],function(){testView(si,ui)}))return;var key=si+'.'+ui;setTitle('Unit test');
  var ids=[];u.lessons.forEach(function(l){ids=ids.concat(l.lab||[])});
  var qb=[];u.lessons.forEach(function(l){l.blocks.forEach(function(b){if(b.t==='q')qb.push(b)})});
  var qs=shuffle(ids).slice(0,18).map(function(i,k){return qFor(i,ids,['m','w','s'][k%3])});
  shuffle(qb).slice(0,Math.max(0,25-qs.length)).forEach(function(b){var o=b.opts.map(function(x){return x.text}),a=b.opts.find(function(x){return x.ok}).text;qs.push({sid:-1,k:'Check',p:'<div>'+md(b.q)+'</div>',opts:shuffle(o),ans:a,after:(b.why?md(b.why):'')+b.opts.filter(function(x){return x.why}).map(function(x){return '<div class="ow '+(x.ok?'okw':'badw')+'"><b>'+(x.ok?'✓ ':'✗ ')+md(x.text)+':</b> '+md(x.why)+'</div>'}).join('')})});
  qs=shuffle(qs);
  var m=$('main');m.innerHTML='<div class="card"><div class="small muted">'+esc(C.stages[si].title)+'</div><b>Unit test · '+esc(u.title)+'</b><div class="small muted">'+qs.length+' questions on the meanings and patterns from this unit. Your best score is saved'+(S.test[key]!=null?' (best so far: '+S.test[key]+'%)':'')+'.</div><div class="run"></div></div>';
  runner(m.querySelector('.run'),qs,{pool:ids,done:function(p){S.test[key]=Math.max(S.test[key]||0,p);save()},next:['Back to '+C.stages[si].title,function(){go('stage/'+C.stages[si].id)}]})}
function dashboard(){var tot=SEN.length;if(!tot)return '';var ln=0,ms=0;for(var k in S.sn){if(!SEN[+k])continue;if(S.sn[k][0]>=1)ln++;if(S.sn[k][0]>=3)ms++}
  var due=dueList().length+pDue().length,ps=pSum(),sc=LESSONS.map(function(l){return lessonScore(l.id)}).filter(function(x){return x!=null}),av=sc.length?Math.round(sc.reduce(function(a,b){return a+b},0)/sc.length):null;
  var tk=Object.keys(S.test),ta=tk.length?Math.round(tk.reduce(function(a,k){return a+S.test[k]},0)/tk.length):null,acc=S.stat.t?Math.round(S.stat.r/S.stat.t*100):null;
  var words=Object.keys(BYW).length;
  return '<div class="card dash"><b>Your progress</b><div class="stats">'+
  '<div><span class="n">'+ms.toLocaleString()+'</span><span class="l">meanings mastered</span></div><div><span class="n">'+ln.toLocaleString()+'</span><span class="l">meanings learned</span></div><div><span class="n">'+(av==null?'–':av+'%')+'</span><span class="l">average lesson score</span></div><div><span class="n">'+(acc==null?'–':acc+'%')+'</span><span class="l">answers right</span></div><div><span class="n">'+(ta==null?'–':ta+'%')+'</span><span class="l">unit tests ('+tk.length+')</span></div><div><span class="n">'+due+'</span><span class="l">due for review</span></div></div>'+
  '<div class="small muted">Mastered meanings: '+ms+' of '+tot.toLocaleString()+' (all everyday meanings of '+words.toLocaleString()+' words)</div><div class="bar"><i style="width:'+(ms/tot*100)+'%"></i></div>'+
  '<div class="small muted">Pattern sentences strong: '+ps.m+' of '+ps.n+'</div><div class="bar"><i style="width:'+(ps.n?ps.m/ps.n*100:0)+'%"></i></div>'+'<div class="row">'+(due?'<button class="btn primary" onclick="location.hash=\'review\'">Review '+due+' now</button>':'')+'<a class="btn" href="#patterns">Sentence patterns</a></div></div>'}
/* frequency lists (JC 12-18): words by frequency with POS filter; all meanings ranked by estimated frequency */
var WF=C.wf||[],WP=C.wpos||[],POSF=[['all','All'],['noun','Nouns'],['verb','Verbs'],['adjective','Adjectives'],['adverb','Adverbs'],['other','Other']];
var MAIN4={noun:1,verb:1,adjective:1,adverb:1};
function posOk(list,p){if(p==='all')return true;if(p==='other')return list.some(function(x){return !MAIN4[x]});return list.indexOf(p)>=0}
var SRANK=null;function senseRank(){if(!SRANK){var o=SEN.map(function(s,i){return i}).sort(function(a,b){return SEN[b][7]-SEN[a][7]});SRANK={};o.forEach(function(i,k){SRANK[i]=k+1});SRANK.order=o}return SRANK}
function fmtPM(x){return x>=100?Math.round(x).toLocaleString():x>=1?x.toFixed(1):x.toFixed(2)}
function vocabModes(cur){return '<div class="seg vmodes">'+[['vocab','Levels'],['freq','Words by frequency'],['mean','Meanings by frequency']].map(function(m){return '<button data-vm="'+m[0]+'" class="'+(m[0]===cur?'act':'')+'">'+m[1]+'</button>'}).join('')+'</div>'}
function bindModes(){[].forEach.call(document.querySelectorAll('.vmodes button'),function(b){b.onclick=function(){go(b.dataset.vm==='vocab'?'vocab':b.dataset.vm+'/all')}})}
function posSeg(cur,base){return '<div class="seg possel">'+POSF.map(function(p){return '<button data-p="'+p[0]+'" class="'+(p[0]===cur?'act':'')+'">'+p[1]+'</button>'}).join('')+'</div>'}
function dirSeg(k){var r=S.sortd&&S.sortd[k]===-1;return '<div class="seg dirsel"><button data-d="1" class="'+(r?'':'act')+'">Most frequent first ↓</button><button data-d="-1" class="'+(r?'act':'')+'">Rarest first ↑</button></div>'}
function bindDir(k,again){[].forEach.call(document.querySelectorAll('.dirsel button'),function(b){b.onclick=function(){S.sortd=S.sortd||{};S.sortd[k]=+b.dataset.d;save();again()}})}
function isRev(k){return !!(S.sortd&&S.sortd[k]===-1)}
function listPager(box,items,row,step){var n=0;function more(){var h=items.slice(n,n+step).map(row).join('');n+=step;var b=box.querySelector('.more');if(b)b.remove();box.insertAdjacentHTML('beforeend',h+(n<items.length?'<button class="btn more" style="margin:10px">Show more ('+(items.length-n).toLocaleString()+' left)</button>':''));var mb=box.querySelector('.more');if(mb)mb.onclick=more}box.innerHTML='';more()}
function freqView(p){p=p||'all';setTitle('Words by frequency');
  function fq(i){var w=V[i][0],ss=BYW[w];if(p==='all'||!ss)return WF[i]||0;return ss.filter(function(k){return posOk([SEN[k][1]],p)}).reduce(function(a,k){return a+SEN[k][7]},0)}
  var FQ={};var idx=V.map(function(e,i){return i}).filter(function(i){return posOk(WP[i]||[V[i][2]],p)});idx.forEach(function(i){FQ[i]=fq(i)});idx.sort(function(a,b){return FQ[b]-FQ[a]});
  var pos={};idx.forEach(function(i,k){pos[i]=k+1});if(isRev('freq'))idx.reverse();
  var h=vocabModes('freq')+'<div class="card"><b>'+idx.length.toLocaleString()+' '+(p==='all'?'words':POSF.find(function(x){return x[0]===p})[1].toLowerCase())+(isRev('freq')?', rarest first':', most frequent first')+'</b>'+withZh('<div class="small muted">Frequency is how many times the word appears per million words of everyday English, counting all its forms (take, takes, took, taken, taking). A word with two parts of speech, like <i>change</i>, appears under both, ranked by how often it is used as that part of speech.</div>','频率是这个词在每一百万词的日常英语里出现的次数，同一个词的各种形式（take、takes、took、taken、taking）合并计算。有两种词性的词（比如 change）在两个词性下都会出现，并按它作该词性使用的频率排名。')+posSeg(p)+dirSeg('freq')+'</div><input class="search" id="fs" placeholder="Find a word in this list…"><div class="card" style="padding:0" id="fl"></div>';
  $('main').innerHTML=h;bindModes();
  [].forEach.call(document.querySelectorAll('.possel button'),function(b){b.onclick=function(){go('freq/'+b.dataset.p)}});bindDir('freq',function(){freqView(p)});
  function row(i){var e=V[i];return '<div class="word'+(S.known[e[0]]?' known':'')+'" data-w="'+e[1]+'"><span class="fr">'+pos[i]+'</span><button class="spk" data-say="'+esc(e[0])+'">🔊</button><span class="w">'+esc(e[0])+'</span><span class="d">'+esc((WP[i]||[e[2]]).join(', '))+' · <b>'+fmtPM(FQ[i])+'</b> per million'+(p!=='all'&&BYW[e[0]]&&(WP[i]||[]).length>1?' as '+esc(p==='other'?'other':p):'')+' · '+esc(e[3]||'')+'</span></div>'}
  var fl=$('#fl');listPager(fl,idx,row,300);
  $('#fs').oninput=function(){var q=this.value.trim().toLowerCase();listPager(fl,q?idx.filter(function(i){return V[i][0].toLowerCase().indexOf(q)===0}):idx,row,300)};
  fl.onclick=function(e){if(e.target.closest('.spk')||e.target.closest('.more'))return;var r=e.target.closest('.word');if(r&&r.dataset.w)wordModal(V[+r.dataset.w-1])};
}
function meanView(p){p=p||'all';setTitle('Meanings by frequency');var R=senseRank();
  var idx=R.order.filter(function(i){return posOk([SEN[i][1]],p)});if(isRev('mean'))idx=idx.slice().reverse();
  var h=vocabModes('mean')+'<div class="card"><b>'+idx.length.toLocaleString()+' meanings, '+(isRev('mean')?'rarest first':'most frequent first')+'</b>'+withZh('<div class="small muted">Each line is one meaning of one word, ranked on its own. The first meaning of a word can be near the top while its other meanings are far down. The number is an estimate: the word\'s frequency times the share of its uses that have this meaning. Tiers show how often the course plans to practise it, counting the three rounds in its own lesson and the reviews in later lessons and Review Days: <b>A</b> 13 times (the most common meanings 15), <b>B</b> 8, <b>C</b> 5.</div>','每一行是一个词的一个义项，单独排名。一个词的第一个意思可能排在很前面，其他意思排得很后。数字是估算值：词频乘以这个意思在该词用法里的占比。等级表示课程计划练习它的次数，包括它所在课的三轮练习和之后课程、复习日里的复习：A 13 次（最常用的义项 15 次），B 8 次，C 5 次。')+posSeg(p)+dirSeg('mean')+'</div><input class="search" id="ms" placeholder="Find a word…"><div class="card" style="padding:0 12px" id="ml"></div>';
  $('main').innerHTML=h;bindModes();
  [].forEach.call(document.querySelectorAll('.possel button'),function(b){b.onclick=function(){go('mean/'+b.dataset.p)}});bindDir('mean',function(){meanView(p)});
  function row(i){var s=SEN[i],w=sw(i);return '<div class="mrow"><span class="fr">'+R[i]+'</span><div style="flex:1"><button class="spk" data-say="'+esc(w)+'">🔊</button> <b>'+esc(w)+'</b> <span class="tag">'+esc(s[1])+'</span> <span class="tag">'+(BYW[w].length>1?'meaning '+(BYW[w].indexOf(i)+1)+' of '+BYW[w].length:'one meaning')+'</span> <span class="tag tier'+s[6]+'">'+s[6]+'</span><div>'+md(s[3])+' <span class="small muted">· about '+fmtPM(s[7])+' per million</span></div><div class="small"><i>'+hl(s[4][0][0],s[4][0][1]||w)+'</i>'+(SL[i]&&BYID[SL[i]]?' · <a href="#lesson/'+SL[i]+'">'+esc(BYID[SL[i]].title)+'</a>':'')+'</div></div></div>'}
  var ml=$('#ml');listPager(ml,idx,row,200);
  $('#ms').oninput=function(){var q=this.value.trim().toLowerCase();listPager(ml,q?idx.filter(function(i){return sw(i).toLowerCase().indexOf(q)===0}):idx,row,200)};
}

/* ---------- Pattern Lab: high-frequency sentence patterns, drills, spaced review (JC 12-18 13:54, 14:01, 14:05) ---------- */
var PAT=C.patterns||[],PBY={},PHOME={};
PAT.forEach(function(p,i){p.ix=i;PBY[p.id]=p;(PHOME[p.h]=PHOME[p.h]||[]).push(p)});
var FAM=[['time','Time and tense','时间与时态'],['ask','Questions, requests and modal verbs','提问、请求和情态动词'],['link','Linking ideas: reasons, conditions and clauses','连接想法：原因、条件和从句']];
var TIER={S:['Top','最高频','Used all day by native speakers. Drilled most.'],A:['Common','常用','Common in daily life and work.'],B:['Useful','有用','Good to have; drilled less.'],R:['Recognize','认得就行','Rare in speech. Know it when you see it; no drill.']};
function pk(p,i){return p.id+'.'+i}
function pn(k){return (S.pn||{})[k]||[0,0,0,0]}
function pgrade(k,ok){S.pn=S.pn||{};var s=pn(k).slice(),t=today();
  if(ok){s[2]++;if(s[1]<=t){s[0]=Math.min(INT.length-1,s[0]+1);s[1]=t+INT[s[0]]}}else{s[3]++;s[0]=Math.max(0,s[0]-1);s[1]=t}
  S.pn[k]=s;S.stat.r+=ok?1:0;S.stat.t++;save()}
function pItem(k){var a=k.split('.'),p=PBY[a[0]];return p&&p.it[+a[1]]?[p,+a[1]]:null}
function pDue(){var o=[],t=today();for(var k in (S.pn||{})){var s=S.pn[k];if(pItem(k)&&(s[2]+s[3])>0&&s[1]<=t)o.push(k)}return o}
function pStats(p){var l=0,m=0;p.it.forEach(function(x,i){var s=pn(pk(p,i));if(s[0]>=1)l++;if(s[0]>=3)m++});return {n:p.it.length,l:l,m:m}}
function pVariants(a){var v=[a],rep=[[/\b(\w+)'m\b/i,'$1 am'],[/n't\b/i,' not'],[/'re\b/i,' are'],[/'ve\b/i,' have'],[/'ll\b/i,' will'],[/'s\b/i,' is'],[/'s\b/i,' has'],[/'d\b/i,' would'],[/'d\b/i,' had']];
  var b=a.replace(/’/g,"'");v.push(b);
  rep.forEach(function(r){var x=b.replace(r[0],r[1]).replace(/\s+/g,' ');if(x!==b){v.push(x);rep.forEach(function(r2){var y=x.replace(r2[0],r2[1]).replace(/\s+/g,' ');if(y!==x)v.push(y)})}});
  v.push(b.replace(/\bcan't\b/i,'cannot'),b.replace(/\bwon't\b/i,'will not'),b.replace(/\bdoesn't\b/i,'does not'));
  if(/^(even though|although)$/i.test(b))v.push('even though','although');
  return v}
function pQ(p,i){var it=p.it[i],s=it[0],key=it[1],a=s.toLowerCase().indexOf(key.toLowerCase());if(a<0)a=0;var b=a+key.length;
  if(/^['’]/.test(key))while(a>0&&/[A-Za-z]/.test(s[a-1]))a--;
  var ans=s.slice(a,b),k=pk(p,i);
  return {sid:-2,pk:k,k:p.ti.split(':')[0],p:withZh('<div class="ex big">'+md(s.slice(0,a))+'<span class="gap">_____</span>'+(it[2]?' <span class="phint">'+esc(it[2])+'</span>':'')+md(s.slice(b))+'</div>',it[3])+'<div class="small muted">Type the missing words. <a href="#pattern/'+p.id+'">'+esc(p.ti)+'</a></div>',
    type:true,ans:ans,alt:pVariants(ans),after:'<i>'+esc(s)+'</i>',say:s,g:function(ok){pgrade(k,ok)}}}
function pPick(p,n){var t=today(),un=[],due=[],rest=[];p.it.forEach(function(x,i){var s=S.pn&&S.pn[pk(p,i)];if(!s)un.push(i);else if(s[1]<=t)due.push(i);else rest.push(i)});
  rest.sort(function(a,b){return pn(pk(p,a))[0]-pn(pk(p,b))[0]});return shuffle(un.concat(due,rest).slice(0,n))}
function pSum(){var n=0,l=0,m=0;PAT.forEach(function(p){if(p.t==='R')return;var s=pStats(p);n+=s.n;l+=s.l;m+=s.m});return {n:n,l:l,m:m}}
function tierTag(t){return '<span class="ptier t'+t+'">'+esc(TIER[t][0])+'</span>'}
function patternsView(){setTitle('Sentence patterns');var due=pDue().length,su=pSum();
  var h='<div class="card"><b>Sentence patterns</b>'+withZh('<div class="small muted">Native speakers build most of what they say from a small set of frames: <i>I\'ve been meaning to…</i>, <i>Is it OK if…?</i>, <i>The thing is…</i>. Each pattern below says why it works and when people use it, then drills it in real sentences. Sentences you get right come back after 1, 3, 7, 16, 35 and 70 days. A sentence is strong after three right answers on different days.</div>','母语者说的话大多由一小套句型拼成：I\'ve been meaning to…、Is it OK if…?、The thing is…。下面每个句型都讲清为什么这样说、什么时候用，再放到真实句子里练。答对的句子会在 1、3、7、16、35、70 天后再出现。一个句子在不同的日子答对三次就算掌握。')+
    '<div class="bar" style="margin-top:8px"><i style="width:'+(su.n?su.m/su.n*100:0)+'%"></i></div><div class="small muted">'+su.m+' of '+su.n+' drill sentences strong · '+su.l+' started</div>'+
    (due?'<div class="row"><a class="btn primary" href="#review">Review '+due+' sentences now</a></div>':'')+'</div>';
  FAM.forEach(function(f){var ps=PAT.filter(function(p){return p.f===f[0]});if(!ps.length)return;
    h+='<div class="card"><b>'+esc(f[1])+'</b> <span class="small muted">'+esc(f[2])+'</span><div class="plist">'+ps.map(function(p){var s=pStats(p);
      return '<a class="prow" href="#pattern/'+p.id+'">'+tierTag(p.t)+'<span class="pt">'+esc(p.ti)+'<span class="small muted zhinline"> '+esc(p.zt)+'</span></span><span class="small muted">'+(p.t==='R'?'read only':s.m+'/'+s.n)+'</span></a>'}).join('')+'</div></div>'});
  h+='<div class="card small muted">'+Object.keys(TIER).map(function(t){return tierTag(t)+' '+esc(TIER[t][2])}).join('<br>')+'</div>';
  $('main').innerHTML=h}
function patternView(id){var p=PBY[id];if(!p){patternsView();return}setTitle('Pattern');var s=pStats(p),hl=BYID[p.h];
  var h='<div class="card"><div class="small muted"><a href="#patterns">Sentence patterns</a> · '+tierTag(p.t)+'</div><h1 style="margin:6px 0">'+esc(p.ti)+'</h1><div class="small muted">'+esc(p.zt)+'</div>'+
    [['Why it works',p.why],['When people use it',p.use],['Everyday habit',p.habit]].filter(function(x){return x[1]}).map(function(x){return '<div class="psec"><div class="kind">'+x[0]+'</div>'+withZh('<div>'+md(x[1][0])+'</div>',x[1][1])+'</div>'}).join('')+
    (hl?'<div class="small" style="margin-top:8px">Taught in: <a href="#lesson/'+hl.id+'">'+esc(hl.title)+'</a></div>':'')+'</div>';
  h+='<div class="card"><b>'+(p.t==='R'?'Examples':'Examples to listen to')+'</b><ul class="notice">'+p.it.slice(0,p.t==='R'?p.it.length:4).map(function(x){return '<li><button class="say" data-say="'+esc(x[0])+'">🔊</button><span>'+withZh(md(x[0]),x[3])+'</span></li>'}).join('')+'</ul></div>';
  if(p.t!=='R'&&p.it.length)h+='<div class="card"><b>Drill</b><div class="small muted">'+s.m+' of '+s.n+' sentences strong · '+s.l+' started. Each round has 8 sentences: new ones first, then ones that are due, then your weakest.</div><div class="row"><button class="btn primary" id="pgo">Practice 8 sentences</button></div><div class="run"></div></div>';
  $('main').innerHTML=h;
  var g=$('#pgo');if(g)g.onclick=function(){g.parentNode.style.display='none';var run=$('main .run');
    runner(run,pPick(p,8).map(function(i){return pQ(p,i)}),{next:['All patterns',function(){go('patterns')}]})}}
function patSection(l){var ps=PHOME[l.id];if(!ps||!ps.length)return null;
  return el('<div class="blk card"><div class="kind">Sentence patterns from this lesson</div>'+withZh('<div class="small muted">Drill these until they come out without thinking. They return for review on a fixed plan.</div>','反复练这些句型，直到不假思索就能说出来。之后会按固定计划复习。')+'<div class="plist">'+ps.map(function(p){var s=pStats(p);return '<a class="prow" href="#pattern/'+p.id+'">'+tierTag(p.t)+'<span class="pt">'+esc(p.ti)+'</span><span class="small muted">'+(p.t==='R'?'read only':s.m+'/'+s.n)+'</span></a>'}).join('')+'</div></div>')}

/* ---------- question notes ---------- */
if(!Array.isArray(S.notes))S.notes=[];
var PREV_CTX=null,SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function noteTxt(n){var c=n.cloneNode(true);[].forEach.call(c.querySelectorAll('.zh,button,.nrow,input,textarea,select,.qopts'),function(x){x.remove()});var tw=document.createTreeWalker(c,4),a=[],t;while((t=tw.nextNode()))a.push(t.nodeValue);return a.join(' ').replace(/\s+/g,' ').replace(/ ([.,!?;:])/g,'$1').trim()}
function clip(s,n){s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s}
function selIn(node){try{var s=window.getSelection();if(!s||s.isCollapsed)return '';var r=s.getRangeAt(0);if(node&&!node.contains(r.commonAncestorContainer))return '';return s.toString().replace(/\s+/g,' ').trim()}catch(e){return ''}}
function notesFor(key){return S.notes.filter(function(n){return n.key===key})}
function openCount(){return S.notes.filter(function(n){return !n.done}).length}
function badge(){var b=document.querySelector('.tabbar [data-go="notes"] .nb');if(!b)return;var c=openCount();b.textContent=c||'';b.style.display=c?'':'none'}
function fmtD(t){var d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function nrow(node,ctx){
  var r=el('<div class="nrow"><button class="nbtn" type="button" title="Write down a question about this part">✎ Question'+(notesFor(ctx.key).length?' · '+notesFor(ctx.key).length:'')+'</button></div>');
  r.firstChild.onclick=function(){var c=Object.assign({},ctx);c.snip=selIn(node)||c.snip||(node?clip(noteTxt(node),220):'');noteEditor(c,function(){r.firstChild.textContent='✎ Question · '+notesFor(ctx.key).length})};
  return r;
}
function noteEditor(ctx,done){
  var old=notesFor(ctx.key);
  var ov=el('<div class="nov"><div class="card nsheet"><div class="kind">Write down your question</div><div class="small muted">'+esc(ctx.where)+'</div>'+(ctx.snip?'<blockquote class="nsnip">'+esc(ctx.snip)+'</blockquote>':'')+
    (old.length?'<div class="small muted" style="margin-top:6px">Your earlier questions here:</div>'+old.map(function(n){return '<div class="nold">'+(n.done?'✓ ':'')+esc(n.q)+'</div>'}).join(''):'')+
    '<textarea id="nq" rows="5" placeholder="Anything you wonder about: another angle, a doubt, an example you want checked. Chinese or English is fine."></textarea>'+
    (SR?'<div class="row nmic"><button class="btn small" data-lang="zh-CN" type="button">🎤 中文</button><button class="btn small" data-lang="en-US" type="button">🎤 English</button><span class="small muted" id="nmst"></span></div>':'')+'<div class="row"><button class="btn primary" id="nsave">Save question</button><button class="btn" id="ncl">Cancel</button><a class="btn small" href="#notes" id="nall">All my questions</a></div></div></div>');
  document.body.appendChild(ov);var ta=ov.querySelector('#nq');setTimeout(function(){ta.focus()},50);
  var rec=null;function stopRec(){if(rec){try{rec.stop()}catch(e){}rec=null}[].forEach.call(ov.querySelectorAll('.nmic button'),function(b){b.classList.remove('primary')});var st=ov.querySelector('#nmst');if(st)st.textContent=''}
  [].forEach.call(ov.querySelectorAll('.nmic button'),function(b){b.onclick=function(){var on=b.classList.contains('primary');stopRec();if(on)return;
    try{rec=new SR();rec.lang=b.dataset.lang;rec.continuous=true;rec.interimResults=true;var base=ta.value;
      rec.onresult=function(ev){var fin='',tmp='';for(var i=0;i<ev.results.length;i++){if(ev.results[i].isFinal)fin+=ev.results[i][0].transcript;else tmp+=ev.results[i][0].transcript}ta.value=base+(base&&!/\s$/.test(base)?' ':'')+fin+tmp};
      rec.onerror=function(ev){var st=ov.querySelector('#nmst');stopRec();if(st)st.textContent=ev.error==='not-allowed'?'Microphone not allowed. You can still use the keyboard mic.':(ev.error==='network'||navigator.onLine===false)?'Voice input needs internet here. The keyboard mic may work offline. 此处语音输入需要联网，键盘自带的麦克风可能离线可用。':'Voice input stopped.'};
      rec.onend=function(){if(rec)stopRec()};
      rec.start();b.classList.add('primary');ov.querySelector('#nmst').textContent='Listening… tap again to stop'}catch(e){ov.querySelector('#nmst').textContent='Voice input is not available here. Use the keyboard mic.'}}});
  function close(){stopRec();ov.remove()}
  ov.onclick=function(e){if(e.target===ov)close()};
  ov.querySelector('#ncl').onclick=close;ov.querySelector('#nall').onclick=close;
  ov.querySelector('#nsave').onclick=function(){stopRec();var q=ta.value.trim();if(!q){ta.focus();return}
    S.notes.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:Date.now(),key:ctx.key,route:ctx.route,where:ctx.where,snip:ctx.snip||'',q:q,a:'',done:false});save();badge();close();toast('Question saved. Find it under Notes.');if(done)done()};
}
function toast(m){var t=el('<div class="toast">'+esc(m)+'</div>');document.body.appendChild(t);setTimeout(function(){t.remove()},2200)}
function notesText(list){
  var h='Native English · my questions ('+list.length+')\n';
  list.forEach(function(n,i){h+='\n'+(i+1)+'. ['+n.where+'] '+fmtD(n.t)+(n.done?' · solved':'')+'\n';if(n.snip)h+='   Text: "'+n.snip+'"\n';h+='   Q: '+n.q.replace(/\n/g,'\n      ')+'\n';if(n.a)h+='   A: '+n.a.replace(/\n/g,'\n      ')+'\n'});
  return h;
}
function copyText(s){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(s).then(function(){return true},function(){return fb()});return Promise.resolve(fb());
  function fb(){var t=document.createElement('textarea');t.value=s;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();return ok}}
function notesView(f){
  setTitle('My questions');f=f||'open';
  var all=S.notes,list=all.filter(function(n){return f==='all'?true:f==='done'?n.done:!n.done});
  var m=$('main');
  var h='<div class="card"><h1 style="margin:0 0 4px;font-size:22px">My questions</h1><div class="small muted">Tap ✎ Question under any part of a lesson, in the Word Lab or on a word, and the place and the sentence are saved with your question. Everything stays on this device. To ask me, use Share or Copy and send the text.</div>'+
    '<div class="seg" style="margin-top:10px"><button data-f="open" class="'+(f==='open'?'act':'')+'">Open · '+all.filter(function(n){return !n.done}).length+'</button><button data-f="done" class="'+(f==='done'?'act':'')+'">Solved · '+all.filter(function(n){return n.done}).length+'</button><button data-f="all" class="'+(f==='all'?'act':'')+'">All · '+all.length+'</button></div>'+
    '<div class="row"><button class="btn primary" id="nnew">+ New question</button><button class="btn" id="nshare"'+(list.length?'':' disabled')+'>Share</button><button class="btn" id="ncopy"'+(list.length?'':' disabled')+'>Copy</button><button class="btn" id="ndl"'+(list.length?'':' disabled')+'>Save as file</button></div></div>';
  if(!list.length)h+='<div class="card muted">'+(all.length?'Nothing here.':'No questions yet. When something in a lesson makes you wonder, tap ✎ Question under that part.')+'</div>';
  list.forEach(function(n){h+='<div class="card nitem'+(n.done?' done':'')+'" data-id="'+n.id+'"><div class="small muted">'+fmtD(n.t)+' · '+(n.route?'<a href="#'+esc(n.route)+'">'+esc(n.where)+'</a>':esc(n.where))+'</div>'+(n.snip?'<blockquote class="nsnip">'+esc(n.snip)+'</blockquote>':'')+'<div class="nq">'+esc(n.q).replace(/\n/g,'<br>')+'</div>'+
    '<textarea class="na" rows="2" placeholder="Answer or what you found out (optional)">'+esc(n.a||'')+'</textarea>'+
    '<div class="row"><button class="btn small nd">'+(n.done?'↺ Reopen':'✓ Mark solved')+'</button><button class="btn small ne">Edit question</button><button class="btn small nx">Delete</button></div></div>'});
  m.innerHTML=h;
  [].forEach.call(m.querySelectorAll('.seg button'),function(b){b.onclick=function(){go('notes/'+b.dataset.f)}});
  $('#nnew').onclick=function(){var c=PREV_CTX||{key:'general',route:'',where:'General'};noteEditor({key:c.key,route:c.route,where:c.where,snip:''},function(){notesView(f)})};
  var txt=function(){return notesText(list)};
  $('#nshare').onclick=function(){var s=txt();if(navigator.share)navigator.share({title:'My English questions',text:s}).catch(function(){});else copyText(s).then(function(ok){toast(ok?'Copied. Paste it anywhere to send.':'Copy failed. Use Save as file.')})};
  $('#ncopy').onclick=function(){copyText(txt()).then(function(ok){toast(ok?'Copied. Paste it anywhere to send.':'Copy failed. Use Save as file.')})};
  $('#ndl').onclick=function(){var b=new Blob([txt()],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='english-questions-'+fmtD(Date.now())+'.txt';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)};
  [].forEach.call(m.querySelectorAll('.nitem'),function(c){var n=S.notes.find(function(x){return x.id===c.dataset.id});
    c.querySelector('.na').onchange=function(){n.a=this.value.trim();save()};
    c.querySelector('.nd').onclick=function(){n.done=!n.done;save();badge();notesView(f)};
    c.querySelector('.ne').onclick=function(){var q=prompt('Edit your question',n.q);if(q!=null&&q.trim()){n.q=q.trim();save();notesView(f)}};
    c.querySelector('.nx').onclick=function(){if(confirm('Delete this question?')){S.notes=S.notes.filter(function(x){return x!==n});save();badge();notesView(f)}};
  });
}

/* ---------- search & settings ---------- */
function searchView(){
  setTitle('Find a lesson');
  $('main').innerHTML='<input class="search" id="q" placeholder="Search lessons: commas, present perfect, sonnet…"><div id="res"></div>';
  var all='<div class="card toc">'+C.stages.map(function(st){return '<b>'+esc(st.title)+'</b>'+st.units.map(function(u){return '<div class="small muted" style="margin-top:6px">'+esc(u.title)+'</div>'+u.lessons.map(function(l){return '<a href="#lesson/'+l.id+'">'+(S.done[l.id]?'✓ ':'')+esc(l.title)+'</a>'}).join('')}).join('')}).join('<hr style="border:0;border-top:1px solid var(--line)">')+'</div>';
  $('#res').innerHTML=all;
  LESSONS.forEach(function(l){if(l._lc==null)l._lc=(l.title+' '+(l.zt||'')+' '+l.text).toLowerCase()});
  var tm=0;$('#q').oninput=function(){var inp=this;clearTimeout(tm);tm=setTimeout(function(){find(inp.value)},150)};
  function find(v){var q=v.trim().toLowerCase();if(!q){$('#res').innerHTML=all;return}
    var hits=LESSONS.filter(function(l){return l._lc.indexOf(q)>=0}).slice(0,60);
    $('#res').innerHTML='<div class="card toc">'+(hits.length?hits.map(function(l){return '<a href="#lesson/'+l.id+'">'+esc(l.title)+' <span class="small muted">· '+esc(l.stage.title)+'</span></a>'}).join(''):'No lessons found.')+'</div>'}
}
function offlineStatus(){
  var o=$('#offst'),pb=$('#pst');if(!o)return;
  if(window.NE_INLINE||location.protocol.indexOf('http')!==0){o.textContent='This is the single-file version. It works offline as it is, and progress is stored in this browser.';return}
  var F=window.NE_FILES||[],tot=0;F.forEach(function(f){tot+=f.n});
  var mb=function(n){return (n/1048576).toFixed(1)+' MB'};
  if(!('caches' in window)){o.textContent='This browser cannot save the lessons for offline use.';return}
  caches.open('native-english-'+window.NE_VER).then(function(c){return Promise.all(F.map(function(f){return c.match(f.u)}))}).then(function(r){
    var n=r.filter(Boolean).length;
    var line=n===F.length?'✓ All lessons are saved on this device ('+mb(tot)+'). The app works without internet.':'Saving lessons for offline use: '+n+' of '+F.length+' files.';
    line+=' Version '+String(window.NE_VER||'').slice(0,7)+'.';
    if(!(navigator.storage&&navigator.storage.persisted)){o.textContent=line;return}
    navigator.storage.persisted().then(function(p){
      o.textContent=line+(p?' Storage is protected.':' The browser may clear this data if the device runs low on space.');
      if(!p&&pb){pb.style.display='';pb.onclick=function(){navigator.storage.persist().then(function(ok){if(!ok)alert('The browser did not allow it. Adding the app to your Home Screen usually helps.');offlineStatus()})}}
      else if(pb)pb.style.display='none';
    });
  }).catch(function(){o.textContent='Offline status could not be checked.'});
}
function settingsView(){
  setTitle('Settings');loadVoices();
  var h='<div class="card"><b>Voice</b><div class="small muted">Choose the English voice used for listening practice. Voices come from your device.</div><select id="vc" class="search" style="margin-top:8px"><option value="">Automatic (US English)</option>'+voices.map(function(v){return '<option '+(v.name===S.voice?'selected':'')+' value="'+esc(v.name)+'">'+esc(v.name+' · '+v.lang)+'</option>'}).join('')+'</select><div class="row"><span class="small">Speed</span><input type="range" id="rt" min="0.5" max="1.3" step="0.05" value="'+S.rate+'"><button class="btn small" data-say="The quick brown fox jumps over the lazy dog.">Test</button></div></div>';
  h+='<div class="card"><b>Chinese explanations</b>'+withZh('<div class="small muted">Every explanation is written in English. A Chinese version is hidden under each “中” button. You can also show all Chinese at once.</div>','所有讲解都是英文的。每段讲解旁边的“中”按钮可以单独显示中文，也可以一次全部显示。')+'<div class="row"><button class="btn" id="zt">'+(S.allzh?'Hide all Chinese':'Show all Chinese')+'</button></div></div>';
  h+='<div class="card"><b>Progress</b><div class="small muted">Progress and writing are stored only on this device.</div><div class="row"><button class="btn" id="ex">Export backup</button><label class="btn">Import backup<input type="file" id="im" accept=".json" style="display:none"></label><button class="btn" id="rs" style="color:var(--bad)">Reset everything</button></div></div>';
  h+='<div class="card"><b>Offline use</b><div id="offst" class="small" style="margin:6px 0">Checking…</div>'+withZh('<div class="small muted">Add the app to your Home Screen so it opens like an app and the browser keeps its data. <b>iPhone/iPad:</b> Safari → Share → Add to Home Screen. <b>Android:</b> Chrome menu → Install app. <b>Computer:</b> the install icon in the Chrome or Edge address bar. Safari can clear data of websites you have not opened for a few weeks, so on iPhone and iPad the Home Screen app is the safe choice. Export a backup now and then.</div>','把本应用添加到主屏幕，它会像普通 App 一样打开，浏览器也会保留它的数据。<b>iPhone/iPad：</b>Safari → 分享 → 添加到主屏幕。<b>安卓：</b>Chrome 菜单 → 安装应用。<b>电脑：</b>Chrome 或 Edge 地址栏里的安装图标。Safari 会清除几周没打开的网站数据，所以在 iPhone 和 iPad 上用主屏幕 App 最稳妥。建议不时导出备份。')+'<div class="row"><button class="btn" id="pst" style="display:none">Protect saved data</button></div></div>';
  h+='<div class="card small muted">The word list was chosen by hand for everyday life and work, using frequency data from wordfreq (CC BY-SA 4.0) as a guide. Every English definition and example sentence was written for this app. Chinese glosses and phonetics are adapted from ECDICT (MIT License). Literary passages come from public-domain works.</div>';
  $('main').innerHTML=h;
  $('#vc').onchange=function(){S.voice=this.value;save()};
  $('#rt').oninput=function(){S.rate=+this.value;save()};
  $('#zt').onclick=function(){S.allzh=!S.allzh;save();applyZh();this.textContent=S.allzh?'Hide all Chinese':'Show all Chinese'};
  $('#ex').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='native-english-progress.json';a.click()};
  $('#im').onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{S=Object.assign(load(),JSON.parse(r.result));save();alert('Progress restored.');route()}catch(e){alert('That file could not be read.')}};r.readAsText(f)};
  offlineStatus();
  $('#rs').onclick=function(){if(confirm('Delete all progress and writing on this device?')){localStorage.removeItem(KEY);S=load();route()}};
}
/* ---------- boot ---------- */
function boot(){
  $('#zhAll').onclick=function(){S.allzh=!S.allzh;save();applyZh()};
  $('#back').onclick=function(){history.length>1?history.back():go('home')};
  [].forEach.call(document.querySelectorAll('.tabbar button'),function(b){b.onclick=function(){go(b.dataset.go)}});
  route();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

};
