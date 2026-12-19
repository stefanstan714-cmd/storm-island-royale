// play2d PARTY — loaded on every page (the server adds it). Friends join a party with a code or link,
// see which game everyone is on, chat, follow the leader into games and join the same online rooms.
// It watches the game's own WebSocket for "joined room X" messages, so games need no party code of their own;
// a game only has to accept ?room=CODE&auto=1 (or ?party=CODE for Storm Island) to auto-join.
(function(){
 if(window.P2D_PARTY)return;
 const PAGE=(location.pathname.match(/^\/play\/([a-z0-9-]+)/)||[])[1]||'hub';
 const KIND2PAGE={snake:'snake',blocks:'blocks',climb:'climb',race:'race',party:'island',turf:'turf',slither:'snakeio',tankr:'tankroyale',pirate:'pirates',gemr:'gemrush',extract:'extract',wobble:'wobble'};
 const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
 let pid=ls.get('p2d_pid');if(!/^[a-f0-9]{16}$/.test(pid||'')){pid=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');ls.set('p2d_pid',pid)}
 if(!/^\d{4}$/.test(ls.get('sir_gn')||''))ls.set('sir_gn',String(1000+Math.floor(Math.random()*9000)));
 const P=window.P2D_PARTY={party:null,me:null,name:'',room:null,chat:[],unread:0,titles:{},follow:ls.get('p2d_follow')!=='0',acct:false,fr:null,tab:'party',prof:null};

 // ---------- watch the game's own sockets for room joins ----------
 const WS0=window.WebSocket;
 function watch(ws,kind){
  ws.addEventListener('message',e=>{const d=e.data;if(typeof d!=='string'||d.charCodeAt(0)!==123)return;const h=d.slice(0,24);
   if(kind==='storm'){if(h.startsWith('{"t":"room"')){const m=d.match(/"code":"([A-Z]{4})"/);if(m)setRoom('storm-island',m[1])}else if(h.startsWith('{"t":"left"'))setRoom(null)}
   else{if(h.startsWith('{"t":"joined"')){try{const m=JSON.parse(d);if(m.code&&KIND2PAGE[m.g])setRoom(KIND2PAGE[m.g],m.code)}catch(x){}}else if(h.startsWith('{"t":"left"'))setRoom(null)}});
  ws.addEventListener('close',()=>{if(P.room&&P.room.ws===ws)setRoom(null)})}
 function WSW(url,prot){const ws=prot!==undefined?new WS0(url,prot):new WS0(url);
  try{const u=new URL(url,location.href);if(u.pathname==='/ws/arcade')watch(ws,'arcade');else if(u.pathname==='/ws')watch(ws,'storm')}catch(e){}return ws}
 WSW.prototype=WS0.prototype;for(const k of ['CONNECTING','OPEN','CLOSING','CLOSED'])WSW[k]=WS0[k];window.WebSocket=WSW;
 function setRoom(g,code){const r=g?{g,code}:null;if(JSON.stringify(r)===JSON.stringify(P.room&&{g:P.room.g,code:P.room.code}))return;P.room=r;send({t:'proom',g:r&&r.g,code:r&&r.code});paint()}

 // ---------- share scores with the party ----------
 const F0=window.fetch.bind(window);
 const TIME_GAMES=['race','mines','solitaire'];let lastScoreT=0;
 const fmt=(g,mode,v)=>{if(TIME_GAMES.includes(g)){const cs=v%100,s=Math.floor(v/100);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+'.'+String(cs).padStart(2,'0')}if(g==='brain'&&(mode==='reaction'||mode==='aim'))return v+' ms';if(g==='turf')return (v/100).toFixed(1)+'% of the map';return Number(v).toLocaleString('en-US')};
 window.fetch=function(u,o){const pr=F0(u,o);
  if(typeof u==='string'&&u.indexOf('/api/hub/score')>=0&&P.party)pr.then(r=>r.clone().json()).then(r=>{if(!r||r.err)return;let b={};try{b=JSON.parse(o&&o.body||'{}')}catch(e){}
   const now=Date.now();if(!r.better&&now-lastScoreT<30000)return;lastScoreT=now;send({t:'pscore',g:b.id,s:fmt(b.id,b.mode,+b.score),best:!!r.better})}).catch(()=>{});
  return pr};

 // ---------- connection ----------
 let sock=null,retry=800,lastTok=null;
 const tok=()=>ls.get('sir_tok')||'';
 function send(o){if(sock&&sock.readyState===1)sock.send(JSON.stringify(o))}
 function hello(){lastTok=tok();send({t:'hello',pid,tok:lastTok,gn:ls.get('sir_gn')||'',g:PAGE})}
 function connect(){try{sock=new WS0((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws/social')}catch(e){return}
  sock.onopen=()=>{retry=800;hello();if(P.room)send({t:'proom',g:P.room.g,code:P.room.code});
   const uq=new URLSearchParams(location.search).get('u');if(uq&&/^[A-Za-z0-9_]{3,16}$/.test(uq)&&!P._u){P._u=1;openProf(uq)}
   const q=new URLSearchParams(location.search).get('p');if(q&&/^[A-Za-z]{4}$/.test(q)){send({t:'pjoin',code:q});try{const u=new URL(location.href);u.searchParams.delete('p');history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(e){}open_(true)}};
  sock.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}onMsg(m)};
  sock.onclose=()=>{sock=null;setTimeout(connect,retry);retry=Math.min(15000,retry*1.7)}}
 setInterval(()=>{if(tok()!==lastTok)hello()},3000);

 function joinUrl(g,code){return g==='storm-island'?'/play/storm-island?party='+code:'/play/'+g+(code?'?room='+code+'&auto=1':'')}
 const inRoom=code=>P.room&&P.room.code===code;
 let pend=null;
 function goSoon(url,msg){if(pend)clearTimeout(pend.t);let n=3;const tick=()=>{if(n<=0){pend=null;hideToast('go');location.href=url;return}
   toast(msg+' in '+n+'…','go',[['Stay',()=>{clearTimeout(pend&&pend.t);pend=null;hideToast('go')}],['Go now',()=>{location.href=url}]],true);n--;pend={t:setTimeout(tick,1000)}};tick()}

 function onMsg(m){switch(m.t){
  case'hi':P.me=m.pid;P.name=m.name;P.acct=!!m.acct;if(m.ann)ann(m.ann);break;
  case'friends':P.fr=m.login?null:m;paint();break;
  case'fnote':if(m.k==='req')toast('📨 '+m.from+' sent you a friend request','fr'+m.from,[['Accept',()=>{send({t:'facc',name:m.from});hideToast('fr'+m.from)}],['Later',()=>hideToast('fr'+m.from)]],true);
   else if(m.k==='acc')toast('🎉 '+m.from+' accepted your friend request');else if(m.k==='on'&&PAGE==='hub')toast('🟢 '+m.from+' is online','on'+m.from,[['Invite',()=>{send({t:'finv',name:m.from});hideToast('on'+m.from)}]]);break;
  case'party':{const was=P.party;P.party=m.party;if(!m.party){P.chat=[];P.unread=0}
   if(m.party&&!was)toast('You are in party '+m.party.code+' 🎉');paint();break}
  case'pchatlog':P.chat=m.list||[];paint();break;
  case'pchat':P.chat.push(m);if(P.chat.length>40)P.chat.shift();if(!panelOpen&&m.pid!==P.me){P.unread++;toast(m.name?m.name+': '+m.txt:m.txt,'chat')}paint();break;
  case'perr':toast('⚠️ '+m.msg);break;
  case'pinfo':toast(m.msg);break;
  case'pinv':toast('📨 '+m.from+(m.friend?' wants to play'+(m.g&&m.g!=='hub'?' '+title(m.g):'')+' with you!':' invited you to a party'),'inv',[['Join',()=>{send({t:'pjoin',code:m.code});hideToast('inv')}],['No thanks',()=>hideToast('inv')]],true);break;
  case'pgo':{const url=m.room&&m.room.g===m.g?joinUrl(m.g,m.room.code):'/play/'+m.g;if(m.g===PAGE&&(!m.room||inRoom(m.room.code)))break;
   if(P.follow)goSoon(url,m.by+' is taking the party to '+title(m.g));else toast(m.by+' went to '+title(m.g),'go',[['Follow',()=>location.href=url]],true);break}
  case'proom':{if(inRoom(m.code))break;const url=joinUrl(m.g,m.code);
   if(P.follow)goSoon(url,'Joining '+m.by+"'s room in "+title(m.g));else toast(m.by+' joined room '+m.code+' in '+title(m.g),'go',[['Join',()=>location.href=url]],true);break}
  case'ann':ann(m.ann);break}}

 // ---------- UI ----------
 let btn,panel,tbox,panelOpen=false,built=false;
 const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
 const title=g=>g==='hub'?'the games list':(P.titles[g]||g.replace(/-/g,' '));
 function css(){const s=el('style');s.textContent=`
#p2dB{position:fixed;left:6px;z-index:9990;width:44px;height:44px;border-radius:50%;transition:transform .2s cubic-bezier(.34,1.56,.64,1);border:2px solid rgba(255,255,255,.8);background:linear-gradient(160deg,#8d5bff,#5b3fd6);color:#fff;font:22px/40px system-ui;text-align:center;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.35);touch-action:none;user-select:none;-webkit-user-select:none;opacity:.88;padding:0}
#p2dB:hover{opacity:1}#p2dB.hdr{position:static;width:42px;height:42px;opacity:1;flex:none;border:1px solid rgba(255,255,255,.25);box-shadow:none;font-size:20px;line-height:38px}#p2dB.hdr i{display:none!important}#p2dB.game{width:38px;height:38px;font-size:18px;line-height:34px;opacity:.75}#p2dB.inp{background:linear-gradient(160deg,#2fd47c,#14935a)}
#p2dB:hover{transform:scale(1.12) rotate(-8deg)}
#p2dB b{position:absolute;right:-4px;top:-4px;min-width:18px;height:18px;border-radius:9px;background:#ff3d5a;color:#fff;font:900 11px/18px Nunito,system-ui,sans-serif;padding:0 4px;display:none}
#p2dB i{position:absolute;left:-2px;bottom:-6px;background:#0f1530;color:#fff;font:900 9px/12px Nunito,system-ui,sans-serif;border-radius:6px;padding:0 4px;font-style:normal;display:none}
#p2dP{position:fixed;left:58px;z-index:9991;width:min(330px,calc(100vw - 70px));max-height:min(560px,86vh);overflow:auto;background:rgba(16,18,40,.97);border:3px solid #8d5bff;border-radius:20px;padding:12px;color:#fff;font:700 13px/1.35 Nunito,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5);display:none}
#p2dP b.adm{color:#ffd23f}
#p2dP .tabs{display:flex;gap:6px;margin:0 0 10px;align-items:center}#p2dP .tabs button{flex:1;padding:8px 6px;background:rgba(255,255,255,.07)}#p2dP .tabs button.on{background:linear-gradient(160deg,#8d5bff,#5b3fd6)}#p2dP .tabs button.x{flex:none;background:none}
#p2dP .sec{font:900 11px Nunito,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;opacity:.55;margin:12px 0 4px}
#p2dP .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}#p2dP .grid div{background:rgba(255,255,255,.07);border-radius:10px;padding:6px;text-align:center}#p2dP .grid b{display:block;font:900 18px Nunito,system-ui,sans-serif;color:#ffd23f}#p2dP .grid span{font-size:10px;opacity:.7}
#p2dP .cmp{display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:9px;background:rgba(255,255,255,.05);margin:3px 0;font-size:12px}#p2dP .cmp .gn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#p2dP .cmp .v{width:72px;text-align:right;font-weight:900}#p2dP .cmp .v.w{color:#2fd47c}#p2dP .cmp .v.l{opacity:.6}
#p2dP h3{margin:0 0 6px;font:900 18px Nunito,system-ui,sans-serif;display:flex;align-items:center;gap:8px}#p2dP h3 span{flex:1}
#p2dP p{margin:4px 0 10px;opacity:.75;font-size:12px}
#p2dP button{border:0;border-radius:12px;padding:8px 12px;font:900 13px Nunito,system-ui,sans-serif;cursor:pointer;background:rgba(255,255,255,.12);color:#fff;box-shadow:0 3px 0 rgba(0,0,0,.28);transition:transform .15s cubic-bezier(.34,1.56,.64,1),box-shadow .14s,background .14s}
#p2dP button:hover{transform:translateY(-2px);box-shadow:0 5px 0 rgba(0,0,0,.28)}
#p2dP button:active{transform:translateY(3px);box-shadow:0 0 0 rgba(0,0,0,.28)}
#p2dP button.big{display:block;width:100%;padding:12px;font-size:15px;background:linear-gradient(160deg,#8d5bff,#5b3fd6);margin:6px 0}
#p2dP button.ok{background:#2fd47c;color:#0b2d1a}#p2dP button.x{background:none;font-size:18px;padding:2px 6px;opacity:.7}
#p2dP input{border:2px solid rgba(255,255,255,.2);background:rgba(0,0,0,.3);color:#fff;border-radius:10px;padding:8px 10px;font:800 13px Nunito,system-ui,sans-serif;min-width:0;flex:1}
#p2dP .row{display:flex;gap:6px;align-items:center;margin:6px 0}
#p2dP .code{font:900 30px 'Lilita One',Nunito,system-ui,sans-serif;letter-spacing:4px;color:#ffd23f}
#p2dP .mem{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.06);margin:4px 0}
#p2dP .mem .dot{width:9px;height:9px;border-radius:50%;background:#2fd47c;flex:none}#p2dP .mem.off .dot{background:#777}
#p2dP .mem .nm{font-weight:900}#p2dP .mem .wh{font-size:11px;opacity:.7}#p2dP .mem .grow{flex:1;min-width:0}
#p2dP .mem button{padding:4px 8px;font-size:11px}
#p2dP .chat{background:rgba(0,0,0,.28);border-radius:10px;padding:6px 8px;height:130px;overflow:auto;font-size:12px;margin-top:8px}
#p2dP .chat div{margin:2px 0;word-wrap:break-word}#p2dP .chat .sys{opacity:.65;font-style:italic}#p2dP .chat b{color:#ffd23f}
#p2dP label{display:flex;gap:6px;align-items:center;font-size:12px;margin:8px 0;cursor:pointer}
#p2dT{position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:9995;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;width:min(420px,94vw)}
#p2dT .t{background:rgba(16,18,40,.95);border:2px solid #8d5bff;color:#fff;border-radius:12px;padding:8px 12px;font:800 13px Nunito,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.4);pointer-events:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;text-align:center}
#p2dT .t button{border:0;border-radius:8px;padding:5px 10px;font:900 12px Nunito,system-ui,sans-serif;background:#8d5bff;color:#fff;cursor:pointer}
#p2dA{position:fixed;left:0;right:0;top:0;z-index:9996;background:linear-gradient(90deg,#ff3d5a,#ff8a3d);color:#fff;font:900 14px Nunito,system-ui,sans-serif;text-align:center;padding:7px 40px;box-shadow:0 2px 10px rgba(0,0,0,.3)}
#p2dA button{position:absolute;right:8px;top:4px;border:0;background:none;color:#fff;font-size:18px;cursor:pointer}`;document.head.appendChild(s)}
 function build(){if(built)return;built=true;css();
  btn=el('button');btn.id='p2dB';if(PAGE!=='hub')btn.className='game';btn.title='Party & Friends';btn.innerHTML='👥<b></b><i></i>';
  panel=el('div');panel.id='p2dP';tbox=el('div');tbox.id='p2dT';
  for(const ev of ['keydown','keyup','keypress','pointerdown','mousedown','touchstart','wheel'])panel.addEventListener(ev,e=>e.stopPropagation());
  document.body.append(btn,panel,tbox);
  const slot=PAGE==='hub'&&document.getElementById('thmB');if(slot){slot.parentNode.insertBefore(btn,slot);btn.classList.remove('game');btn.classList.add('hdr');panel.style.left='auto';panel.style.right='12px';panel.style.top='70px'}
  else if(PAGE!=='hub')btn.style.display='none';
  let y=+ls.get('p2d_by');if(!(y>0&&y<1))y=PAGE==='hub'?.82:.42;place(y);
  let drag=null;
  btn.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();drag={y0:e.clientY,moved:false};btn.setPointerCapture(e.pointerId)});
  btn.addEventListener('pointermove',e=>{if(!drag)return;if(Math.abs(e.clientY-drag.y0)>6)drag.moved=true;if(drag.moved){y=Math.max(.08,Math.min(.92,e.clientY/innerHeight));place(y)}});
  btn.addEventListener('pointerup',e=>{e.stopPropagation();if(drag&&!drag.moved)open_(!panelOpen);else ls.set('p2d_by',y);drag=null});
  for(const ev of ['click','touchstart','mousedown'])btn.addEventListener(ev,e=>e.stopPropagation());
  addEventListener('resize',()=>place(y));
  F0('/api/hub/games',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(r=>r.json()).then(r=>{for(const g of r.games||[])P.titles[g.id]=g.title;paint()}).catch(()=>{});
  paint()}
 function place(y){if(btn.classList.contains('hdr'))return;const top=Math.round(y*innerHeight-22);btn.style.top=top+'px';if(panel){panel.style.top=Math.max(8,Math.min(innerHeight-Math.min(560,innerHeight*.86)-8,top-120))+'px';if(PAGE!=='hub')panel.style.left='66px'}}
 function open_(v){if(!built)return;panelOpen=v;panel.style.display=v?'block':'none';if(v){P.unread=0;paint();const c=panel.querySelector('.chat');if(c)c.scrollTop=1e6}}
 document.addEventListener('pointerdown',e=>{if(panelOpen&&!panel.contains(e.target)&&e.target!==btn&&!btn.contains(e.target)&&!e.target.closest('#p2dDock'))open_(false)},true);

 function paint(){if(!built)return;const pt=P.party;
  btn.classList.toggle('inp',!!pt);btn.classList.toggle('game',PAGE!=='hub'&&!btn.classList.contains('hdr'));if(window.P2D_UI&&P2D_UI.paint)P2D_UI.paint();const b=btn.querySelector('b'),i=btn.querySelector('i');
  const nb=P.unread+(P.fr&&P.fr.inc?P.fr.inc.length:0);b.style.display=nb?'block':'none';b.textContent=nb>9?'9+':nb;
  i.style.display=pt?'block':'none';i.textContent=pt?pt.members.length:'';
  if(!panelOpen&&panel.childNodes.length)return;const keep={};for(const q of panel.querySelectorAll('input[placeholder]'))keep[q.placeholder]={v:q.value,f:document.activeElement===q,s:q.selectionStart};const sc=panel.scrollTop;panel.textContent='';try{paintIn(pt)}finally{panel.scrollTop=sc;for(const q of panel.querySelectorAll('input[placeholder]')){const k=keep[q.placeholder];if(k){q.value=k.v;if(k.f){q.focus();try{q.setSelectionRange(k.s,k.s)}catch(e){}}}}}}
 function paintIn(pt){
  const h=el('div','tabs');const inc=P.fr&&P.fr.inc?P.fr.inc.length:0;
  for(const [k,l] of [['party','👥 Party'],['friends','⭐ Friends'+(inc?' ('+inc+')':'')]]){const b=el('button',P.tab===k||(k==='friends'&&P.tab==='prof')?'on':'',l);b.onclick=()=>{P.tab=k;if(k==='friends')send({t:'flist'});paint()};h.appendChild(b)}
  const x=el('button','x','✕');x.onclick=()=>open_(false);h.appendChild(x);panel.appendChild(h);
  if(P.tab==='friends')return paintFriends();if(P.tab==='prof')return paintProf();
  if(!pt){panel.append(el('p',null,'Play with friends! Everyone in your party can see which game the others are playing, chat, and join the same online rooms.'));
   const mk=el('button','big','✨ Create a party');mk.onclick=()=>send({t:'pcreate'});panel.appendChild(mk);
   const r=el('div','row'),inp=el('input');inp.placeholder='Party code or friend\'s name';inp.maxLength=16;const j=el('button','ok','Join');
   const go=()=>{const v=inp.value.trim();if(v)send({t:'pjoin',code:v})};j.onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()};r.append(inp,j);panel.appendChild(r);
   panel.appendChild(el('p',null,'Playing as '+(P.name||'…')+'. Log in on the games page to use your account name.'));return}
  const me=pt.members.find(m=>m.pid===P.me),lead=pt.leader===P.me;
  const cr=el('div','row');cr.append(el('span','code',pt.code));const cp=el('button',null,'🔗 Copy invite link');
  cp.onclick=()=>{const link=location.origin+'/?p='+pt.code;(navigator.clipboard?navigator.clipboard.writeText(link):Promise.reject()).then(()=>toast('Link copied! Send it to your friends.')).catch(()=>prompt('Copy this link:',link))};cr.appendChild(cp);panel.appendChild(cr);
  for(const m of pt.members){const row=el('div','mem'+(m.on?'':' off'));row.appendChild(el('span','dot'));const g=el('div','grow');
   g.appendChild(el('div','nm',(m.pid===pt.leader?'👑 ':'')+(m.adm?'🛡️ ':'')+m.name+(m.adm?' · ADMIN':'')+(m.pid===P.me?' (you)':'')));
   g.appendChild(el('div','wh',!m.on?'offline':m.g==='hub'?'browsing games':'playing '+title(m.g)+(m.room?' · room '+m.room.code:'')));row.appendChild(g);
   if(m.pid!==P.me&&m.on){if(m.room&&!inRoom(m.room.code)){const jb=el('button','ok','Join');jb.onclick=()=>location.href=joinUrl(m.room.g,m.room.code);row.appendChild(jb)}
    else if(m.g!=='hub'&&m.g!==PAGE){const gb=el('button',null,'Go');gb.onclick=()=>location.href='/play/'+m.g;row.appendChild(gb)}}
   if(lead&&m.pid!==P.me){const lb=el('button',null,'👑');lb.title='Make leader';lb.onclick=()=>send({t:'plead',pid:m.pid});const kb=el('button',null,'✕');kb.title='Remove';kb.onclick=()=>{if(confirm('Remove '+m.name+' from the party?'))send({t:'pkick',pid:m.pid})};row.append(lb,kb)}
   panel.appendChild(row)}
  if(lead&&PAGE!=='hub'&&pt.members.length>1){const bb=el('button','big','📣 Bring everyone to '+title(PAGE));bb.onclick=()=>send({t:'pgo',g:PAGE});panel.appendChild(bb)}
  if(!lead){const lab=el('label'),cb=el('input');cb.type='checkbox';cb.checked=P.follow;cb.style.flex='none';cb.onchange=()=>{P.follow=cb.checked;ls.set('p2d_follow',cb.checked?'1':'0')};lab.append(cb,el('span',null,'Follow the leader into games and rooms'));panel.appendChild(lab)}
  const ir=el('div','row'),ii=el('input');ii.placeholder='Invite an online player by name';ii.maxLength=16;const ib=el('button',null,'Invite');const inv=()=>{if(ii.value.trim()){send({t:'pinvite',name:ii.value.trim()});ii.value=''}};ib.onclick=inv;ii.onkeydown=e=>{if(e.key==='Enter')inv()};ir.append(ii,ib);panel.appendChild(ir);
  const ch=el('div','chat');for(const c of P.chat){const d=el('div',c.name?null:'sys');if(c.name){d.append(el('b',c.adm?'adm':null,(c.adm?'🛡️ ':'')+c.name+': '),document.createTextNode(c.txt))}else d.textContent=c.txt;ch.appendChild(d)}
  if(!P.chat.length)ch.appendChild(el('div','sys','Say hi to your party!'));panel.appendChild(ch);
  const cr2=el('div','row'),ci=el('input');ci.placeholder='Message your party';ci.maxLength=160;const cs=el('button','ok','Send');
  const say=()=>{const v=ci.value.trim();if(v){send({t:'pchat',txt:v});ci.value=''}};cs.onclick=say;ci.onkeydown=e=>{if(e.key==='Enter')say()};cr2.append(ci,cs);panel.appendChild(cr2);
  const lv=el('button',null,'Leave party');lv.style.marginTop='6px';lv.onclick=()=>send({t:'pleave'});panel.appendChild(lv);
  ch.scrollTop=1e6}
 const fmtS=(f,v)=>{if(v==null)return'—';if(f==='time'){const cs=v%100,s=Math.floor(v/100);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+'.'+String(cs).padStart(2,'0')}if(f==='ms')return v+' ms';if(f==='pct')return(v/100).toFixed(1)+'%';return Number(v).toLocaleString('en-US')};
 function loginRow(msg){panel.appendChild(el('p',null,msg));const b=el('button','big','🔑 Log in / create account');b.onclick=()=>{if(PAGE==='hub'&&typeof window.openAuth==='function'){open_(false);window.openAuth('login')}else location.href='/?login=1'};panel.appendChild(b)}
 function paintFriends(){
  if(!P.acct){loginRow('Friends are saved to your account. Log in to add friends, see when they are online and what they are playing, invite them into your games and compare stats.');return}
  const f=P.fr||{list:[],inc:[],out:[]};
  const r=el('div','row'),inp=el('input');inp.placeholder="Add a friend by username";inp.maxLength=16;const ab=el('button','ok','Add');
  const add=()=>{const v=inp.value.trim();if(v){send({t:'fadd',name:v});inp.value=''}};ab.onclick=add;inp.onkeydown=e=>{if(e.key==='Enter')add()};r.append(inp,ab);panel.appendChild(r);
  if(f.inc.length){panel.appendChild(el('div','sec','Friend requests'));for(const n of f.inc){const row=el('div','mem');row.appendChild(el('span','dot'));row.appendChild(el('div','grow nm',n));const a=el('button','ok','Accept');a.onclick=()=>send({t:'facc',name:n});const d=el('button',null,'✕');d.title='Decline';d.onclick=()=>send({t:'fdec',name:n});row.append(a,d);panel.appendChild(row)}}
  const on=f.list.filter(x=>x.on).length;panel.appendChild(el('div','sec',f.list.length?'Friends · '+on+' online':'Friends'));
  if(!f.list.length)panel.appendChild(el('p',null,'No friends yet. Add someone by their play2d username, or share your profile link so they can add you.'));
  const myParty=P.party&&P.party.code;
  for(const x of f.list){const row=el('div','mem'+(x.on?'':' off'));row.appendChild(el('span','dot'));const g=el('div','grow');g.appendChild(el('div','nm',x.name));
   g.appendChild(el('div','wh',!x.on?'offline':(x.g&&x.g!=='hub'?'playing '+title(x.g):'browsing games')+(x.party?(x.party===myParty?' · in your party':' · in a party'):'')));row.appendChild(g);
   if(x.on&&x.party&&x.party!==myParty){const j=el('button','ok','Join');j.onclick=()=>send({t:'pjoin',code:x.party});row.appendChild(j)}
   else if(x.on&&x.room&&!inRoom(x.room.code)){const j=el('button','ok','Join');j.onclick=()=>location.href=joinUrl(x.room.g,x.room.code);row.appendChild(j)}
   if(x.on&&x.party!==myParty||x.on&&!myParty){const iv=el('button',null,'Invite');iv.onclick=()=>send({t:'finv',name:x.name});row.appendChild(iv)}
   const st=el('button',null,'📊');st.title='Stats';st.onclick=()=>openProf(x.name);row.appendChild(st);panel.appendChild(row)}
  if(f.out.length)panel.appendChild(el('p',null,'Waiting for: '+f.out.join(', ')));
  const sh=el('button','big','🔗 Share my profile');sh.onclick=()=>shareProf(P.name);panel.appendChild(sh);
  const me=el('button',null,'📊 My stats');me.onclick=()=>openProf(P.name);panel.appendChild(me)}
 function shareProf(n){const link=location.origin+'/?u='+encodeURIComponent(n);const done=()=>toast('Profile link copied! Send it to your friends.');
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:n+' on play2d',text:'Add me on play2d and compare stats!',url:link}).catch(()=>{});
  else(navigator.clipboard?navigator.clipboard.writeText(link):Promise.reject()).then(done).catch(()=>prompt('Copy this link:',link))}
 function openProf(n){P.tab='prof';P.prof={name:n,load:1};open_(true);paint();
  F0('/api/hub/profile',{method:'POST',headers:Object.assign({'Content-Type':'application/json'},tok()?{Authorization:'Bearer '+tok()}:{}),body:JSON.stringify({name:n})}).then(r=>r.json()).then(r=>{P.prof=r.err?{name:n,err:r.err}:r;paint()}).catch(()=>{P.prof={name:n,err:'Could not load stats'};paint()})}
 P.openProf=openProf;
 function paintProf(){const d=P.prof||{};const bk=el('button',null,'‹ Friends');bk.onclick=()=>{P.tab='friends';paint()};panel.appendChild(bk);
  const h=el('h3');h.style.marginTop='8px';h.append(el('span',null,'📊 '+(d.name||'')));panel.appendChild(h);
  if(d.load){panel.appendChild(el('p',null,'Loading…'));return}if(d.err){panel.appendChild(el('p',null,d.err));return}
  if(d.since)panel.appendChild(el('p',null,'Playing since '+new Date(d.since).toLocaleDateString(undefined,{month:'long',year:'numeric'})));
  const s=d.stats||{};const gr=el('div','grid');for(const [k,l] of [['wins','Storm wins'],['matches','Matches'],['elims','Eliminations']]){const c=el('div');c.append(el('b',null,Number(s[k]||0).toLocaleString('en-US')),el('span',null,l));gr.appendChild(c)}panel.appendChild(gr);
  const cmp=!d.self&&d.login;let w=0,l=0;
  const rows=(d.bests||[]).filter(b=>b.s!=null||cmp);
  if(cmp)for(const b of rows){if(b.s==null||b.me==null)continue;if(b.lo?b.me<b.s:b.me>b.s)w++;else if(b.me!==b.s)l++}
  panel.appendChild(el('div','sec',cmp?'Best scores · them vs you':'Best scores'));
  if(cmp&&(w||l))panel.appendChild(el('p',null,w>l?'🏆 You beat '+d.name+' in '+w+' of '+(w+l)+((w+l)===1?' game!':' games!'):w<l?d.name+' is ahead in '+l+' of '+(w+l)+((w+l)===1?' game':' games')+'. Time to practice 😅':'Dead even: '+w+(w===1?' game':' games')+' each!'));
  if(!rows.length)panel.appendChild(el('p',null,'No scores on the leaderboards yet.'));
  for(const b of rows.slice(0,30)){const r=el('div','cmp');r.appendChild(el('span','gn',b.title+(b.mn?' · '+b.mn:'')+(b.rank?' (#'+b.rank+')':'')));
   const their=el('span','v',fmtS(b.fmt,b.s));r.appendChild(their);
   if(cmp){const mine=el('span','v',fmtS(b.fmt,b.me));const tw=b.s!=null&&(b.me==null||(b.lo?b.s<b.me:b.s>b.me)),mw=b.me!=null&&(b.s==null||(b.lo?b.me<b.s:b.me>b.s));their.classList.add(tw?'w':'l');mine.classList.add(mw?'w':'l');r.appendChild(mine)}
   panel.appendChild(r)}
  if(cmp){const hd=el('div','cmp');hd.style.background='none';hd.append(el('span','gn',''),el('span','v',d.name.slice(0,9)),el('span','v','You'));panel.insertBefore(hd,panel.querySelector('.cmp'))}
  if(!d.self&&d.login&&!d.friend){const a=el('button','big','➕ Add '+d.name+' as a friend');a.onclick=()=>send({t:'fadd',name:d.name});panel.appendChild(a)}
  if(!d.login){const a=el('button','big','🔑 Log in to add friends and compare');a.onclick=()=>{if(PAGE==='hub'&&typeof window.openAuth==='function'){open_(false);window.openAuth('login')}else location.href='/?login=1'};panel.appendChild(a)}
  const sh=el('button',null,'🔗 Share this profile');sh.style.marginTop='8px';sh.onclick=()=>shareProf(d.name);panel.appendChild(sh)}
 setInterval(()=>{if(panelOpen&&P.tab==='friends')send({t:'flist'})},8000);
 const toasts={};
 function toast(msg,key,btns,stay){if(!built)return;key=key||('k'+Math.random());let t=toasts[key];if(!t){t=toasts[key]=el('div','t');tbox.appendChild(t)}t.textContent='';t.appendChild(el('span',null,msg));
  for(const [l,f] of btns||[]){const b=el('button',null,l);b.onclick=e=>{e.stopPropagation();f()};t.appendChild(b)}
  clearTimeout(t._h);if(!stay)t._h=setTimeout(()=>hideToast(key),key==='chat'?4000:3200)}
 function hideToast(key){const t=toasts[key];if(t){t.remove();delete toasts[key]}}
 function ann(a){if(!built){setTimeout(()=>ann(a),300);return}let b=document.getElementById('p2dA');if(!a){if(b)b.remove();return}
  if(ls.get('p2d_annx')===a.txt)return;if(!b){b=el('div');b.id='p2dA';document.body.appendChild(b)}b.textContent='📢 '+a.txt;const x=el('button',null,'✕');x.onclick=()=>{ls.set('p2d_annx',a.txt);b.remove()};b.appendChild(x)}
 P.open=open_;P.send=send;
 function autoJoin(){const q=new URLSearchParams(location.search),code=(q.get('room')||'').toUpperCase();if(q.get('auto')!=='1'||!/^[A-Z]{4}$/.test(code))return;
  let n=0;const tryIt=()=>{const i=document.getElementById('codeI'),b=document.getElementById('joinB')||document.getElementById('pJoin');
   if(i&&b&&typeof b.onclick==='function'){i.value=code;b.onclick();try{const u=new URL(location.href);u.searchParams.delete('auto');u.searchParams.delete('room');history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(e){}return}
   if(++n<40)setTimeout(tryIt,150)};setTimeout(tryIt,300)}
 const start=()=>{build();connect();autoJoin()};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else start();
})();
