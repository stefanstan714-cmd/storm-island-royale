// play2d shared client for round-based online games (menu, lobby, results, input, interpolation).
'use strict';
window.ARENA=function(S){
 const A={S,cur:null,prev:null,at:0,ms:100,you:0,ON:false,state:'menu',pl:new Map(),cam:{x:0,y:0,z:1},in:{mx:0,my:0,aim:0,fire:false,b:{}},keys:new Set(),mouse:{x:0,y:0,down:false,in:false},map:null,feedL:[]};
 const $=id=>document.getElementById(id);
 const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};A.store=store;
 const touch=matchMedia('(pointer:coarse)').matches;A.touch=touch;
 const acc=S.accent||'#ffc531';
 const css=`*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;overflow:hidden;background:${S.bg||'#0b1026'};font:800 14px Nunito,system-ui,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;touch-action:none}
#cv{position:fixed;inset:0;width:100%;height:100%;cursor:crosshair}.hide{display:none!important}
.btn{border:0;border-radius:14px;padding:12px 18px;font:900 16px Nunito,sans-serif;cursor:pointer;color:#fff;background:#5b7cff;box-shadow:0 4px 0 rgba(0,0,0,.3)}
.btn:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(0,0,0,.3)}.btn.y{background:${acc};color:#2a1d00}.btn.g{background:#2fd47c;color:#073b20}.btn.gh{background:rgba(255,255,255,.12);box-shadow:none}
.ov{position:fixed;inset:0;display:flex;align-items:flex-start;overflow:auto;padding:10px;background:rgba(5,8,22,.55);z-index:6}
.box{margin:auto;background:rgba(18,23,52,.97);border:2px solid rgba(255,255,255,.12);border-radius:24px;padding:22px 24px;width:min(430px,94vw);text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.5)}
h1{margin:0;font:400 46px/1 'Lilita One',sans-serif;background:${S.grad||'linear-gradient(90deg,#ffd23f,#ff8a3d)'};-webkit-background-clip:text;background-clip:text;color:transparent}
h2{margin:0 0 6px;font:400 32px/1.1 'Lilita One',sans-serif}
.sub{margin:6px 0 12px;opacity:.78;line-height:1.35}.row{display:flex;gap:8px;margin-top:8px}.row>*{flex:1}
input{border:2px solid rgba(255,255,255,.15);background:rgba(0,0,0,.3);color:#fff;border-radius:12px;padding:10px;font:900 16px Nunito,sans-serif;text-transform:uppercase;text-align:center;min-width:0;letter-spacing:3px}
#err{color:#ff8fa3;min-height:18px;margin-top:8px;font-size:13px}#me{opacity:.6;font-size:13px;margin-top:6px}
.pick{display:flex;gap:6px;margin:8px 0 4px}.pick button{flex:1;border:2px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;border-radius:14px;padding:8px 4px;font:900 13px Nunito,sans-serif;cursor:pointer;line-height:1.2}
.pick button b{display:block;font-size:22px}.pick button.on{border-color:${acc};background:rgba(255,255,255,.14)}.pdesc{font-size:12px;opacity:.7;min-height:16px}
#topL{position:fixed;left:10px;top:10px;z-index:4}#topL a{background:rgba(255,255,255,.12);border-radius:999px;padding:6px 12px;color:#fff;text-decoration:none;font:900 13px Nunito,sans-serif}
#feed{position:fixed;left:10px;top:46px;z-index:3;font-size:13px;pointer-events:none}#feed div{background:rgba(0,0,0,.45);border-radius:10px;padding:4px 10px;margin-bottom:4px;width:max-content;max-width:62vw;transition:opacity .5s}
#roomT{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:3;background:rgba(255,255,255,.1);border-radius:999px;padding:4px 12px;font:900 11px Nunito,sans-serif;opacity:.75;pointer-events:none}
#ban{position:fixed;left:50%;top:22%;transform:translate(-50%,-50%);z-index:4;text-align:center;pointer-events:none;font:400 44px/1.05 'Lilita One',sans-serif;text-shadow:0 4px 0 rgba(0,0,0,.45);transition:opacity .3s}#ban small{display:block;font:900 16px Nunito,sans-serif;opacity:.85;margin-top:6px}
.plist{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0;max-height:34vh;overflow:auto}.plist span{background:rgba(255,255,255,.09);border-radius:999px;padding:5px 10px;font-size:13px}.plist span.me{background:${acc};color:#2a1d00}.plist span.b{opacity:.55}
.big{font:400 40px 'Lilita One',sans-serif}.stats{display:flex;justify-content:space-around;margin:10px 0}.stats div span{display:block;font-size:12px;opacity:.6}
table.rk{width:100%;border-collapse:collapse;font-size:13px;margin:8px 0}table.rk td{padding:4px 6px;border-bottom:1px solid rgba(255,255,255,.07);text-align:left}table.rk tr.me td{color:${acc}}table.rk td:last-child{text-align:right}
#saveT{font-size:13px;opacity:.8;min-height:18px}
.stk{position:fixed;bottom:0;z-index:3;width:50%;height:62%;display:none}body.touch.playing .stk{display:block}#stL{left:0}#stR{right:0}
.knob{position:fixed;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:3px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);pointer-events:none;z-index:4;display:none}.knob i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.45)}
.tb{position:fixed;z-index:5;width:84px;height:84px;border-radius:50%;border:3px solid rgba(255,255,255,.5);background:rgba(255,255,255,.14);color:#fff;font:900 13px Nunito,sans-serif;display:none;touch-action:none}
body.touch.playing .tb{display:block}.tb.on{background:rgba(255,255,255,.45)}.tb.dim{opacity:.4}
.coinT{font:900 15px Nunito,sans-serif;color:#ffd23f;margin:8px 0 0}
#locker .box{width:min(560px,96vw)}.ltabs{display:flex;gap:6px;margin:8px 0}.ltabs button{flex:1;border:0;border-radius:12px;padding:9px;font:900 14px Nunito,sans-serif;color:#fff;background:rgba(255,255,255,.08);cursor:pointer}.ltabs button.on{background:${acc};color:#2a1d00}
.lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;max-height:52vh;overflow:auto;padding:2px}.lc{border:2px solid rgba(255,255,255,.12);border-radius:14px;background:rgba(255,255,255,.05);padding:6px;cursor:pointer;color:#fff;font:900 12px Nunito,sans-serif}.lc canvas{width:100%;aspect-ratio:1;display:block;border-radius:10px;background:rgba(0,0,0,.25)}.lc.eq{border-color:${acc}}.lc .pr{display:block;margin-top:3px;font-size:11px;opacity:.85}.lc.lock .pr{color:#ffd23f}
#emoB{position:fixed;right:12px;top:50%;z-index:5;width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(0,0,0,.35);font-size:22px;display:none;cursor:pointer}body.playing #emoB,body.resS #emoB{display:block}
#emoW{position:fixed;right:66px;top:50%;transform:translateY(-50%);z-index:6;display:none;grid-template-columns:repeat(4,48px);gap:6px;background:rgba(10,14,34,.92);padding:8px;border-radius:16px;border:2px solid rgba(255,255,255,.15)}#emoW.on{display:grid}#emoW button{height:48px;border:0;border-radius:12px;background:rgba(255,255,255,.08);font:900 20px Nunito,sans-serif;color:#fff;cursor:pointer}#emoW button small{display:block;font-size:9px;opacity:.7}
body.touch.playing #roomT{display:none}
body.touch #emoB{top:auto;bottom:calc(62% + 8px);right:14px}
@media(max-width:520px){#feed{top:auto;bottom:42%;font-size:11px}#feed div{max-width:70vw}}
@media(max-height:500px){h1{font-size:34px}.box{padding:14px 18px}.sub{margin:4px 0 6px;font-size:13px}}`;
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const pk=(S.pickers||[]).map(p=>`<div class="pick" data-k="${p.key}">${p.opts.map(o=>`<button data-v="${o[0]}"><b>${o[1]}</b>${o[2]}</button>`).join('')}</div><div class="pdesc" data-k="${p.key}"></div>`).join('');
 document.body.insertAdjacentHTML('afterbegin',`<canvas id="cv"></canvas><div id="topL"><a href="/" target="_top">‹ play2d</a></div><div id="feed"></div><div id="roomT" class="hide"></div><div id="ban" class="hide"></div>
<div id="stL" class="stk"></div><div id="stR" class="stk"></div><div class="knob" id="kL"><i></i></div><div class="knob" id="kR"><i></i></div>
${(S.buttons||[]).map((b,k)=>`<button class="tb" id="tb_${b[0]}" style="right:${b[2]!=null?b[2]:20}px;bottom:${b[3]!=null?b[3]:20+k*90}px">${b[1]}</button>`).join('')}
<div id="menu" class="ov"><div class="box"><h1>${S.title}</h1><p class="sub">${S.sub}</p>${pk}
<button class="btn y" id="quickB" style="width:100%;font-size:20px;padding:14px;margin-top:6px">▶ PLAY</button>
<div class="row"><button class="btn" id="createB">Private room</button><button class="btn" id="lockB" style="background:#8d5bff">🎨 Locker</button></div><div class="coinT" id="coinM"></div>
<div class="row"><input id="codeI" maxlength="4" placeholder="CODE"><button class="btn g" id="joinB">Join room</button></div>
<label style="display:flex;gap:6px;justify-content:center;align-items:center;margin-top:10px;font-size:13px"><input type="checkbox" id="botsC" checked style="width:auto;letter-spacing:0"> Bots in private rooms</label>
<p style="opacity:.6;font-size:12px;margin:10px 0 0">${touch?S.helpT||S.help:S.help}</p>${S.menuX||''}<div id="err"></div><div id="me"></div></div></div>
<div id="lobby" class="ov hide"><div class="box"><h2 id="lT">Waiting for players</h2><div id="lS" class="sub"></div>${pk}<div class="plist" id="lP"></div>
<div class="row" id="lHost"><button class="btn y" id="goB" style="font-size:18px">▶ START</button></div>
<label id="lBots" style="display:flex;gap:6px;justify-content:center;align-items:center;margin-top:8px;font-size:13px"><input type="checkbox" id="botsL" style="width:auto"> Fill with bots</label>
<div class="row"><button class="btn" id="lockL" style="background:#8d5bff">🎨 Locker</button><button class="btn gh" id="leaveL">Leave room</button></div></div></div>
<div id="locker" class="ov hide"><div class="box"><h2>🎨 Locker</h2><div class="coinT" id="lkC"></div><div class="ltabs"><button data-t="sk" class="on">Skins</button><button data-t="tr">Trails</button></div><div class="lgrid" id="lkG"></div><div class="sub" id="lkM" style="min-height:18px;margin:8px 0 0"></div><div class="row"><button class="btn gh" id="lkX">Done</button></div></div></div>
<button id="emoB" title="Emotes (keys 1-8)">😀</button><div id="emoW"></div>
<div id="res" class="ov hide"><div class="box"><div id="rB"></div><div id="saveT"></div><div class="sub" id="rN"></div><div class="row"><button class="btn gh" id="leaveR">Back to menu</button></div></div></div>`);
 const cv=$('cv'),g=cv.getContext('2d');A.g=g;
 if(touch)document.body.classList.add('touch');
 // ---------- pickers ----------
 A.opt={};for(const p of S.pickers||[]){const v=store.get(S.id+'_'+p.key);A.opt[p.key]=p.opts.some(o=>o[0]===v)?v:p.opts[0][0]}
 function paintPick(){document.querySelectorAll('.pick').forEach(el=>{const k=el.dataset.k;el.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.v===A.opt[k]);b.onclick=()=>{A.opt[k]=b.dataset.v;store.set(S.id+'_'+k,b.dataset.v);paintPick();wsend({t:S.pre+'opt',o:A.opt})}})});
  document.querySelectorAll('.pdesc').forEach(el=>{const p=S.pickers.find(x=>x.key===el.dataset.k);const o=p.opts.find(o=>o[0]===A.opt[p.key]);el.textContent=o&&o[3]||''})}paintPick();
 // ---------- wallet (shared play2d coins, synced to the account) ----------
 const tok0=()=>store.get('sir_tok')||'';
 A.prof={coins:0,owned:[]};try{const p=JSON.parse(store.get('sir_prof')||'null');if(p&&typeof p==='object')A.prof=Object.assign(A.prof,p)}catch(e){}
 if(!Array.isArray(A.prof.owned))A.prof.owned=[];if(!A.prof.ar||typeof A.prof.ar!=='object')A.prof.ar={};
 let acctProf=null,saveT=0;
 function saveProf(){store.set('sir_prof',JSON.stringify(A.prof));paintCoins();if(!tok0())return;clearTimeout(saveT);saveT=setTimeout(()=>fetch('/api/save',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok0()},body:JSON.stringify({prof:Object.assign({},acctProf||{},A.prof)})}).catch(()=>{}),700)}
 A.addCoins=n=>{A.prof.coins=Math.max(0,(A.prof.coins|0)+n);saveProf()};
 function paintCoins(){const t='🪙 '+(A.prof.coins|0).toLocaleString('en-US')+' coins';for(const id of ['coinM','lkC']){const e=$(id);if(e)e.textContent=t}}
 if(tok0())fetch('/api/me',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok0()},body:'{}'}).then(r=>r.json()).then(r=>{const u=r.user;if(!u||!u.prof)return;acctProf=u.prof;const p=u.prof;
  A.prof.coins=Math.max(p.coins|0,0);if(Array.isArray(p.owned))for(const x of p.owned)if(!A.prof.owned.includes(x))A.prof.owned.push(x);if(p.ar)A.prof.ar=Object.assign({},p.ar,A.prof.ar);store.set('sir_prof',JSON.stringify(A.prof));paintCoins();loadCos()}).catch(()=>{});
 // ---------- locker: skins (per game) + trails (shared by all the arena games) ----------
 const TRAILS=[['none','No trail',0],['sparkle','Sparkles',200],['bubble','Bubbles',250],['heart','Hearts',300],['fire','Fire',350],['star','Stars',450],['rainbow','Rainbow',600],['ghost','Ghost',500]];
 const SK=(S.skins||[['def','Classic',0]]);const LP=S.lp||S.id.slice(0,3);
 const owns=(t,id,price)=>price===0||A.prof.owned.includes((t==='sk'?LP:'trl')+':'+id);
 function loadCos(){const e=A.prof.ar[S.id]||{};A.opt.sk=SK.some(x=>x[0]===e.sk&&owns('sk',x[0],x[2]))?e.sk:SK[0][0];A.opt.tr=TRAILS.some(x=>x[0]===e.tr&&owns('tr',x[0],x[2]))?e.tr:'none';if(A.ON)wsend({t:S.pre+'opt',o:A.opt})}
 let lkTab='sk';
 function paintLocker(){paintCoins();const g=$('lkG');g.textContent='';const list=lkTab==='sk'?SK:TRAILS;const cur=lkTab==='sk'?A.opt.sk:A.opt.tr;
  document.querySelectorAll('#locker .ltabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===lkTab));
  for(const [id,name,price] of list){const own=owns(lkTab,id,price);const c=document.createElement('button');c.className='lc'+(id===cur?' eq':'')+(own?'':' lock');const cv=document.createElement('canvas');cv.width=cv.height=192;c.appendChild(cv);
   c.appendChild(document.createTextNode(name));const pr=document.createElement('span');pr.className='pr';pr.textContent=id===cur?'✔ Equipped':own?'Owned · tap to use':'🪙 '+price;c.appendChild(pr);g.appendChild(c);
   const cg=cv.getContext('2d');cg.scale(2,2);try{if(lkTab==='sk'){S.preview&&S.preview(cg,96,96,id)}else{if(S.preview)S.preview(cg,96,96,A.opt.sk||SK[0][0],true);trailPreview(cg,id)}}catch(e){}
   c.onclick=()=>{if(!own){if((A.prof.coins|0)<price){$('lkM').textContent='Not enough coins yet. Play matches to earn more!';return}if(!confirm('Unlock '+name+' for '+price+' coins?'))return;A.prof.coins-=price;A.prof.owned.push((lkTab==='sk'?LP:'trl')+':'+id);A.sfx(880,.15,'triangle',.06,400)}
    if(lkTab==='sk')A.opt.sk=id;else A.opt.tr=id;A.prof.ar[S.id]={sk:A.opt.sk,tr:A.opt.tr};saveProf();if(A.ON)wsend({t:S.pre+'opt',o:A.opt});$('lkM').textContent=name+' equipped!';paintLocker()}}}
 function trailPreview(g,id){if(id==='none')return;const pts=[];for(let k=0;k<9;k++)pts.push([4+k*3.4,93-k*3.4]);pts.forEach(([x,y],k)=>drawTrailBit(g,id,x,y,.35+k*.07,k*1.3))}
 function drawTrailBit(g,id,x,y,a,ph){g.globalAlpha=Math.max(0,a);if(id==='sparkle'){g.fillStyle='#fff6b0';g.beginPath();g.arc(x,y,2.5,0,6.283);g.fill()}else if(id==='bubble'){g.strokeStyle='#9be7ff';g.lineWidth=1.5;g.beginPath();g.arc(x,y,4,0,6.283);g.stroke()}
  else if(id==='heart'){g.fillStyle='#ff6b9a';g.font='10px sans-serif';g.textAlign='center';g.fillText('❤',x,y+3)}else if(id==='fire'){g.fillStyle=ph%2<1?'#ffb347':'#ff5d3d';g.beginPath();g.arc(x,y,3.5,0,6.283);g.fill()}
  else if(id==='star'){g.fillStyle='#ffd23f';g.font='10px sans-serif';g.textAlign='center';g.fillText('★',x,y+3)}else if(id==='rainbow'){g.fillStyle='hsl('+((ph*60)%360)+',90%,62%)';g.beginPath();g.arc(x,y,4,0,6.283);g.fill()}
  else if(id==='ghost'){g.fillStyle='rgba(220,230,255,.7)';g.beginPath();g.arc(x,y,5,0,6.283);g.fill()}g.globalAlpha=1}
 const TP=[];let tPh=0;
 // games call A.trails(g, entities, dt) inside their world transform; entities need {i,x,y,k:'skin|trail'}
 A.trails=(g,ents,dt)=>{tPh+=dt;for(const e of ents){const tr=e.k&&e.k.split('|')[1];if(!tr||tr==='none')continue;const last=e._lt||(A._lt||(A._lt={}))[e.i];const L=A._lt;
   if(!L[e.i]||Math.hypot(L[e.i][0]-e.x,L[e.i][1]-e.y)>9){L[e.i]=[e.x,e.y];TP.push({x:e.x+(Math.random()-.5)*10,y:e.y+(Math.random()-.5)*10,t:tr,l:.9,ph:Math.random()*6+tPh*3})}}
  for(let k=TP.length-1;k>=0;k--){const p=TP[k];p.l-=dt;if(p.l<=0){TP.splice(k,1);continue}p.y-=dt*(p.t==='bubble'||p.t==='fire'||p.t==='ghost'?14:4);g.save();g.translate(p.x,p.y);g.scale(2.2,2.2);drawTrailBit(g,p.t,0,0,p.l,p.ph);g.restore()}if(TP.length>600)TP.splice(0,200)};
 // ---------- emotes ----------
 const EMO=[['👋','Hi'],['👍','GG'],['😂','LOL'],['😡','Grr'],['🔥','Fire'],['😎','Cool'],['💀','Oof'],['❤️','Love']];A.EMO=EMO;
 const emos={};A.emos=emos;
 function emoUI(){const w=$('emoW');EMO.forEach(([e,t],k)=>{const b=document.createElement('button');b.innerHTML=e+'<small>'+t+'</small>';b.onclick=ev=>{ev.stopPropagation();sendEmo(k);w.classList.remove('on')};w.appendChild(b)});
  $('emoB').onclick=ev=>{ev.stopPropagation();w.classList.toggle('on')};document.addEventListener('pointerdown',ev=>{if(!w.contains(ev.target)&&ev.target!==$('emoB'))w.classList.remove('on')})}
 let emT=0;function sendEmo(k){const now=performance.now();if(now-emT<1200)return;emT=now;wsend({t:S.pre+'emo',e:k})}
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(/^Digit[1-8]$/.test(e.code)&&(A.state==='play'||A.state==='res'))sendEmo(+e.code.slice(5)-1)});
 A.drawEmos=(g,ents)=>{const now=performance.now();for(const e of ents){const m=emos[e.i];if(!m||now-m.t>2600)continue;const k=Math.min(1,(now-m.t)/150),f=now-m.t>2200?1-(now-m.t-2200)/400:1;g.save();g.globalAlpha=f;g.translate(e.x,e.y-(e.oy||62));g.scale(k,k);
   g.fillStyle='#fff';g.beginPath();g.arc(0,0,22,0,6.283);g.fill();g.beginPath();g.moveTo(-6,18);g.lineTo(0,30);g.lineTo(6,18);g.fill();g.font='24px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(EMO[m.e][0],0,1);g.textBaseline='alphabetic';g.restore()}};
 // ---------- haptics ----------
 A.buzz=ms=>{if(touch&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
 // ---------- net ----------
 let ws=null;const tok=()=>store.get('sir_tok')||'';
 function wsend(o){if(ws&&ws.readyState===1)ws.send(JSON.stringify(o))}A.send=wsend;
 function connect(then){$('err').textContent='';if(ws&&ws.readyState===1){then();return}
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws/arcade');
  ws.onopen=()=>{wsend({t:'hi',tok:tok(),gn:store.get('sir_gn')||'',col:S.col?S.col():null});then()};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}onMsg(m)};
  ws.onclose=()=>{if(A.ON){A.ON=false;$('err').textContent='Lost connection to the server.';showMenu()}ws=null};
  ws.onerror=()=>{$('err').textContent='Could not connect to the server.'}}
 A.connect=connect;
 function show(id){for(const o of ['menu','lobby','res'])$(o).classList.toggle('hide',o!==id);if(id)$('locker').classList.add('hide')}
 function showMenu(){document.body.classList.remove('resS');A.state='menu';A.ON=false;A.cur=A.prev=null;show('menu');$('roomT').classList.add('hide');document.body.classList.remove('playing');ban('');S.onMenu&&S.onMenu()}
 A.showMenu=showMenu;
 let lob=null;
 function onMsg(m){
  if(m.t==='me')$('me').textContent='Playing as '+m.name;
  else if(m.t==='joined'&&m.g===S.kind){A.ON=true;A.you=m.you;A.code=m.code;A.pub=m.pub;$('roomT').textContent=(m.pub?'Public room ':'Private room ')+m.code;$('roomT').classList.remove('hide');wsend({t:S.pre+'opt',o:A.opt});show('lobby');A.state='lobby'}
  else if(m.t==='al'){lob=m;A.pl.clear();for(const p of m.pl)A.pl.set(p.i,p);if(m.st==='wait'){if(A.state!=='res'){show('lobby');A.state='lobby';A.cur=A.prev=null;document.body.classList.remove('playing')}paintLobby()}S.onLobby&&S.onLobby(m)}
  else if(m.t==='ago'){document.body.classList.remove('resS');A.map=m;A.cur=A.prev=null;A.state='play';show(null);document.body.classList.add('playing');ban('');S.onMap&&S.onMap(m)}
  else if(m.t==='as'){A.prev=A.cur;A.cur=m;A.at=performance.now();A.ms=m.ms||100;if(m.ev)for(const e of m.ev){if(e.k==='emo'){emos[e.i]={e:e.e,t:performance.now()};if(e.i===A.you)A.sfx(700,.08,'sine',.04,200);continue}S.onEv&&S.onEv(e)}S.onSnap&&S.onSnap(m)}
  else if(m.t==='aem'){feedAdd((A.pl.get(m.i)&&A.pl.get(m.i).b?'🤖 ':'')+m.n+': '+EMO[m.e][0]+' '+EMO[m.e][1])}
  else if(m.t==='af')feedAdd(m.x);
  else if(m.t==='ae')results(m);
  else if(m.t==='left'){showMenu()}
  else if(S.onMsg&&S.onMsg(m)){}
  else if(m.t==='err'){$('err').textContent=m.msg;if(A.state==='lobby'){$('lS').textContent=m.msg}else showMenu()}}
 function paintLobby(){if(!lob)return;const m=lob;const isHost=!m.pub&&m.host===A.you;
  $('lT').textContent=m.pub?(m.cd?'Match starts in '+m.cd:'Waiting for players'):'Room '+m.code;
  $('lS').innerHTML=m.pub?'Bots fill the empty spots. Up to '+m.max+' players.':(isHost?'Send the code <b>'+m.code+'</b> to friends, then press START.':'Waiting for the host to start. Code: <b>'+m.code+'</b>');
  $('lP').innerHTML=m.pl.map(p=>`<span class="${p.i===A.you?'me':''}${p.b?' b':''}">${p.b?'🤖 ':''}${esc(p.n)}${S.tag?S.tag(p):''}</span>`).join('');
  $('lHost').classList.toggle('hide',!isHost);$('lBots').classList.toggle('hide',!isHost);$('botsL').checked=m.bots}
 setInterval(()=>{if(A.state==='lobby'&&lob&&lob.pub&&lob.cd>0){lob.cd--;paintLobby()}},1000);
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));A.esc=esc;
 let resT=0;
 function results(m){try{dispatchEvent(new CustomEvent('p2d:break',{detail:S.id+'-end'}))}catch(e){}A.state='res';document.body.classList.remove('playing');setTimeout(()=>{if(A.state!=='res')return;show('res')},S.resDelay||1400);
  $('rB').innerHTML=S.results(m.res,A.you);$('saveT').textContent='';let n=m.next||9;$('rN').textContent='Next match in '+n+'s…';clearInterval(resT);resT=setInterval(()=>{n--;$('rN').textContent=n>0?'Next match in '+n+'s…':'Starting…';if(n<=0){clearInterval(resT);if(A.state==='res'){A.state='lobby';A.cur=A.prev=null;show('lobby');paintLobby()}}},1000);
  const sc=S.score&&S.score(m.res,A.you);{const amt=Math.max(5,Math.min(150,Math.round(((sc&&sc.score)||0)/15)));const meIn=JSON.stringify(m.res).includes('"i":'+A.you+',');if(meIn){A.addCoins(amt);$('rB').insertAdjacentHTML('beforeend','<div class="coinT">+'+amt+' 🪙 coins · spend them in the 🎨 Locker</div>')}}document.body.classList.add('resS');if(sc&&sc.score>0){if(!tok())$('saveT').textContent='Log in on play2d to put your score on the leaderboard.';
   else fetch('/api/hub/score',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok()},body:JSON.stringify(Object.assign({id:S.id},sc))}).then(r=>r.json()).then(r=>{$('saveT').textContent=r.err?r.err:r.better?'🏆 New best on the leaderboard! (#'+r.rank+')':'Your best: '+Number(r.best).toLocaleString('en-US')}).catch(()=>{})}}
 $('quickB').onclick=()=>connect(()=>wsend({t:'quick',g:S.kind}));
 $('createB').onclick=()=>connect(()=>wsend({t:'create',g:S.kind,bots:$('botsC').checked}));
 $('joinB').onclick=()=>{const c=$('codeI').value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c)){$('err').textContent='Enter the 4-letter room code';return}connect(()=>wsend({t:'join',g:S.kind,code:c}))};
 $('codeI').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('joinB').onclick()});
 $('lockB').onclick=$('lockL').onclick=()=>{lkPrev=$('lobby').classList.contains('hide')?'menu':'lobby';show(null);$('locker').classList.remove('hide');paintLocker()};let lkPrev='menu';
 $('lkX').onclick=()=>{$('locker').classList.add('hide');if(lkPrev==='lobby'&&A.state==='lobby')show('lobby');else if(A.state==='menu')show('menu');else if(A.state==='lobby')show('lobby')};
 document.querySelectorAll('#locker .ltabs button').forEach(b=>b.onclick=()=>{lkTab=b.dataset.t;$('lkM').textContent='';paintLocker()});
 emoUI();loadCos();paintCoins();
 $('goB').onclick=()=>wsend({t:S.pre+'go'});$('botsL').onchange=()=>wsend({t:S.pre+'bot',on:$('botsL').checked});
 $('leaveL').onclick=$('leaveR').onclick=()=>{wsend({t:'leave'});clearInterval(resT);showMenu()};
 // ---------- feed / banner ----------
 function feedAdd(t){const d=document.createElement('div');d.textContent=t;$('feed').appendChild(d);while($('feed').children.length>5)$('feed').firstChild.remove();setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),600)},5000)}A.feed=feedAdd;
 let banT=0;function ban(t,sub,ms){const b=$('ban');clearTimeout(banT);if(!t){b.classList.add('hide');return}b.innerHTML=esc(t)+(sub?'<small>'+esc(sub)+'</small>':'');b.classList.remove('hide');b.style.opacity=1;if(ms)banT=setTimeout(()=>{b.style.opacity=0;banT=setTimeout(()=>b.classList.add('hide'),300)},ms)}A.ban=ban;
 // ---------- input ----------
 const KM={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;A.keys.add(e.code);if(KM[e.code]||e.code==='Space')e.preventDefault();for(const b of S.buttons||[])if((b[4]||[]).includes(e.code))A.in.b[b[0]]=true});
 addEventListener('keyup',e=>{A.keys.delete(e.code);for(const b of S.buttons||[])if((b[4]||[]).includes(e.code))A.in.b[b[0]]=false});
 addEventListener('blur',()=>{A.keys.clear();A.mouse.down=false;for(const k in A.in.b)A.in.b[k]=false});
 cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){A.mouse.x=e.clientX;A.mouse.y=e.clientY;A.mouse.in=true}});
 cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;A.mouse.x=e.clientX;A.mouse.y=e.clientY;A.mouse.in=true;if(e.button===0)A.mouse.down=true;if(e.button===2&&S.rclick)A.in.b[S.rclick]=true});
 addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')return;if(e.button===0)A.mouse.down=false;if(e.button===2&&S.rclick)A.in.b[S.rclick]=false});
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 // sticks
 const stick={L:{id:null,ox:0,oy:0,x:0,y:0,t:0},R:{id:null,ox:0,oy:0,x:0,y:0,t:0}};A.stick=stick;
 function bindStick(el,k,knob){el.addEventListener('pointerdown',e=>{e.preventDefault();const s=stick[k];s.id=e.pointerId;s.ox=e.clientX;s.oy=e.clientY;s.x=s.y=0;s.t=performance.now();s.used=false;knob.style.display='block';knob.style.left=s.ox+'px';knob.style.top=s.oy+'px';knob.firstChild.style.transform='';el.setPointerCapture(e.pointerId);if(k==='R'&&S.onAimDown)S.onAimDown()});
  el.addEventListener('pointermove',e=>{const s=stick[k];if(e.pointerId!==s.id)return;let dx=e.clientX-s.ox,dy=e.clientY-s.oy;const d=Math.hypot(dx,dy),mx=50;if(d>mx){dx*=mx/d;dy*=mx/d}s.x=dx/mx;s.y=dy/mx;if(d>14)s.used=true;knob.firstChild.style.transform=`translate(${dx}px,${dy}px)`});
  const up=e=>{const s=stick[k];if(e.pointerId!==s.id)return;s.id=null;knob.style.display='none';if(k==='R'&&S.onAimUp)S.onAimUp(s.used,performance.now()-s.t,Math.atan2(s.y,s.x));s.x=s.y=0};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
 bindStick($('stL'),'L',$('kL'));if(S.aimStick!==false)bindStick($('stR'),'R',$('kR'));else $('stR').style.display='none';
 for(const b of S.buttons||[]){const el=$('tb_'+b[0]);el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();A.in.b[b[0]]=true;el.classList.add('on')});
  for(const ev of ['pointerup','pointercancel','pointerleave'])el.addEventListener(ev,()=>{A.in.b[b[0]]=false;el.classList.remove('on')})}
 A.w2s=(x,y)=>[(x-A.cam.x)*A.cam.z+A.W/2,(y-A.cam.y)*A.cam.z+A.H/2];
 A.s2w=(x,y)=>[(x-A.W/2)/A.cam.z+A.cam.x,(y-A.H/2)/A.cam.z+A.cam.y];
 function readInput(){let mx=0,my=0;for(const k of A.keys)if(KM[k]){mx+=KM[k][0];my+=KM[k][1]}const l=Math.hypot(mx,my);if(l>0){mx/=l;my/=l}
  if(stick.L.id!=null&&Math.hypot(stick.L.x,stick.L.y)>.18){mx=stick.L.x;my=stick.L.y}
  A.in.mx=mx;A.in.my=my;
  if(touch){if(stick.R.id!=null&&Math.hypot(stick.R.x,stick.R.y)>.25){A.in.aim=assist(Math.atan2(stick.R.y,stick.R.x));A.in.aiming=true;A.in.fire=S.holdFire!==false}else{A.in.aiming=false;A.in.fire=false}}
  else{if(A.me&&A.mouse.in){const [sx,sy]=A.w2s(A.me.x,A.me.y);A.in.aim=Math.atan2(A.mouse.y-sy,A.mouse.x-sx)}A.in.aiming=true;A.in.fire=A.mouse.down||(S.spaceFire&&A.keys.has('Space'))}}
 // phone aim assist: nudge the stick angle onto the nearest enemy within ~17 degrees
 function assist(a){if(!S.targets||!A.me)return a;let best=null,bd=.3;for(const t of S.targets()){const d=Math.hypot(t.x-A.me.x,t.y-A.me.y);if(d>(S.assistRange||750))continue;const ta=Math.atan2(t.y-A.me.y,t.x-A.me.x);const da=Math.abs(((ta-a)%6.283+9.425)%6.283-3.1416);if(da<bd){bd=da;best=ta}}return best==null?a:best}
 A.assist=assist;
 let lastS='',lastT=0;
 setInterval(()=>{if(A.state!=='play'||!A.ON)return;readInput();const o=S.input(A.in);if(!o)return;const s=JSON.stringify(o);const now=performance.now();if(s!==lastS||now-lastT>300){lastS=s;lastT=now;wsend(Object.assign({t:S.pre+'in'},o))}},50);
 // ---------- interpolation ----------
 A.alpha=()=>A.prev?Math.min(1.2,(performance.now()-A.at)/A.ms):1;
 const AF=['a','ta','h'];
 A.ip=(key,id='i')=>{const out=[];if(!A.cur||!A.cur[key])return out;const t=A.alpha();const pm=new Map();if(A.prev&&A.prev[key])for(const e of A.prev[key])pm.set(e[id],e);
  for(const e of A.cur[key]){const p=pm.get(e[id]);if(!p){out.push(e);continue}const o=Object.assign({},e);o.x=p.x+(e.x-p.x)*t;o.y=p.y+(e.y-p.y)*t;for(const f of AF)if(typeof e[f]==='number'&&typeof p[f]==='number'){let d=((e[f]-p[f])%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;o[f]=p[f]+d*t}out.push(o)}return out};
 // ---------- render loop ----------
 let last=performance.now();
 function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const dpr=Math.min(2,devicePixelRatio||1);const W=innerWidth,H=innerHeight;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}A.W=W;A.H=H;A.dpr=dpr;
  g.setTransform(dpr,0,0,dpr,0,0);try{S.draw(g,W,H,now,dt)}catch(e){console.error(e)}requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 // ---------- tiny synth sfx ----------
 let AC=null;A.sfx=(f=440,d=.08,type='square',v=.06,slide=0)=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,AC.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),AC.currentTime+d);gn.gain.setValueAtTime(v,AC.currentTime);gn.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(gn);gn.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}};
 A.noise=(d=.2,v=.08,f=800)=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const n=Math.floor(AC.sampleRate*d),b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource();s.buffer=b;const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f;const gn=AC.createGain();gn.gain.value=v;s.connect(fl);fl.connect(gn);gn.connect(AC.destination);s.start()}catch(e){}};
 // particles
 A.parts=[];A.burst=(x,y,col,n=14,sp=160,life=.6,size=4)=>{for(let k=0;k<n;k++){const a=Math.random()*6.283,s=sp*(.3+Math.random()*.7);A.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:life*(.6+Math.random()*.4),L:life,c:col,s:size})}};
 A.drawParts=(g,dt)=>{for(let k=A.parts.length-1;k>=0;k--){const p=A.parts[k];p.l-=dt;if(p.l<=0){A.parts.splice(k,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92;g.globalAlpha=Math.max(0,p.l/p.L);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.s,0,6.283);g.fill()}g.globalAlpha=1};
 A.shake=0;
 // ---------- admin cheats (dev.js shows them only to admins; the server checks too) ----------
 setTimeout(()=>{if(!window.DEV)return;A.god=false;const dv=o=>wsend(Object.assign({t:S.pre+'dev'},o));
  DEV.toggle("God mode (can't be hurt)",()=>A.god,v=>{A.god=v;dv({c:'god',on:v})});
  DEV.add('Remove all bots',()=>dv({c:'kb'}));DEV.add('Win this match',()=>dv({c:'win'}));DEV.add('End the match now',()=>dv({c:'end'}));
  DEV.add('+10,000 coins',()=>A.addCoins(10000));
  DEV.add('Unlock all skins & trails',()=>{for(const [id] of SK)if(!A.prof.owned.includes(LP+':'+id))A.prof.owned.push(LP+':'+id);for(const [id] of TRAILS)if(!A.prof.owned.includes('trl:'+id))A.prof.owned.push('trl:'+id);saveProf()})},0);
 return A};
