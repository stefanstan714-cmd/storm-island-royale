// play2d shared UI — added to every page by the server (with party.js).
// - theme: dark by default, light on request (localStorage p2d_theme); pages that support both set <meta name="p2d-theme" content="both">
// - global sound switch: every Web Audio graph is routed through one master gain, so one tap mutes any game
// - in-game dock: a slim edge tab that opens Home / Party / Sound / Fullscreen / Theme
(function(){
 if(window.P2D_UI)return;
 const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
 const PAGE=(location.pathname.match(/^\/play\/([a-z0-9-]+)/)||[])[1]||'hub';
 const UI=window.P2D_UI={muted:ls.get('p2d_mute')==='1',theme:ls.get('p2d_theme')||'dark'};
 document.documentElement.dataset.theme=UI.theme;
 // ---------- master volume ----------
 const ctxs=new Set();
 if(window.AudioNode&&window.AudioDestinationNode){const C=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dest,...a){
   if(dest instanceof AudioDestinationNode){const ctx=dest.context;if(!ctx.__p2dM){const g=ctx.createGain();C.call(g,dest);g.gain.value=UI.muted?0:1;ctx.__p2dM=g;ctxs.add(ctx)}return C.call(this,ctx.__p2dM,...a)}
   return C.call(this,dest,...a)}}
 function applyMute(){for(const c of ctxs)try{c.__p2dM.gain.setValueAtTime(UI.muted?0:1,c.currentTime)}catch(e){}for(const m of document.querySelectorAll('audio,video'))m.muted=UI.muted}
 UI.setMute=v=>{UI.muted=!!v;ls.set('p2d_mute',UI.muted?'1':'0');applyMute();paint()};
 UI.setTheme=t=>{UI.theme=t==='light'?'light':'dark';ls.set('p2d_theme',UI.theme);document.documentElement.dataset.theme=UI.theme;dispatchEvent(new CustomEvent('p2dtheme',{detail:UI.theme}));paint()};
 addEventListener('storage',e=>{if(e.key==='p2d_theme'&&e.newValue){UI.theme=e.newValue;document.documentElement.dataset.theme=UI.theme;dispatchEvent(new CustomEvent('p2dtheme',{detail:UI.theme}));paint()}if(e.key==='p2d_mute'){UI.muted=e.newValue==='1';applyMute();paint()}});
 addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.t==='p2d_theme')UI.setTheme(e.data.theme)});
 const themed=()=>{const m=document.querySelector('meta[name="p2d-theme"]');return !!m&&m.content==='both'};
 // ---------- dock ----------
 let dock,tab,open=false,hideT=0,built=false;
 const isFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
 function fs(){try{if(isFs())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{const e=document.documentElement;(e.requestFullscreen||e.webkitRequestFullscreen).call(e)}}catch(x){}setTimeout(paint,300)}
 function home(){try{if(window.top!==window){window.top.location.href='/';return}}catch(e){}location.href='/'}
 function css(){const s=document.createElement('style');s.textContent=`
#p2dTab{position:fixed;left:0;z-index:9989;width:22px;height:58px;border-radius:0 14px 14px 0;border:0;padding:0;background:rgba(20,24,52,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff;cursor:pointer;box-shadow:2px 2px 10px rgba(0,0,0,.3);touch-action:none;display:flex;align-items:center;justify-content:center;opacity:.8;transition:width .15s,opacity .15s}
#p2dTab:hover{opacity:1;width:26px}#p2dTab i{display:block;width:4px;height:26px;border-radius:2px;background:rgba(255,255,255,.75);box-shadow:6px 0 0 rgba(255,255,255,.35)}
#p2dTab b{position:absolute;right:-6px;top:-6px;min-width:16px;height:16px;border-radius:8px;background:#ff3d5a;color:#fff;font:900 10px/16px Nunito,system-ui,sans-serif;padding:0 3px;display:none;text-align:center}
#p2dTab.inp{background:rgba(25,140,90,.75)}
#p2dDock{position:fixed;left:8px;z-index:9990;display:none;flex-direction:column;gap:7px;padding:9px;border-radius:24px;background:rgba(16,19,42,.94);border:1px solid rgba(255,255,255,.12);box-shadow:0 10px 30px rgba(0,0,0,.45);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
#p2dDock.on{display:flex;animation:p2dIn .14s ease-out}@keyframes p2dIn{from{transform:translateX(-12px);opacity:0}}
#p2dDock button{position:relative;width:46px;height:46px;border:0;border-radius:16px;background:rgba(255,255,255,.08);color:#fff;font-size:21px;cursor:pointer;display:grid;place-items:center;padding:0;box-shadow:0 3px 0 rgba(0,0,0,.3);transition:transform .16s cubic-bezier(.34,1.56,.64,1),background .14s,box-shadow .14s}
#p2dDock button:hover{transform:translateY(-3px) rotate(-3deg);box-shadow:0 6px 0 rgba(0,0,0,.3)}
#p2dDock button:active{transform:translateY(2px);box-shadow:0 0 0 rgba(0,0,0,.3)}
#p2dDock button:hover{background:rgba(255,255,255,.18)}#p2dDock button.act{background:#5b8cff}
#p2dDock button span{position:absolute;left:54px;white-space:nowrap;background:rgba(16,19,42,.94);color:#fff;font:800 12px Nunito,system-ui,sans-serif;padding:4px 9px;border-radius:8px;pointer-events:none;opacity:0;transition:opacity .12s}
#p2dDock button:hover span{opacity:1}#p2dDock button b{position:absolute;right:-3px;top:-3px;min-width:16px;height:16px;border-radius:8px;background:#ff3d5a;color:#fff;font:900 10px/16px Nunito,system-ui,sans-serif;padding:0 3px;display:none}
@media (pointer:coarse){#p2dDock button span{display:none}}`;document.head.appendChild(s)}
 const BTN=[['home','🏠','Back to play2d',home],['party','👥','Party',()=>{close();if(window.P2D_PARTY&&P2D_PARTY.open)P2D_PARTY.open(true)}],['snd','🔊','Sound on/off',()=>UI.setMute(!UI.muted)],['fs','⛶','Fullscreen',fs],['thm','🌙','Light / dark',()=>UI.setTheme(UI.theme==='light'?'dark':'light')]];
 function build(){if(built||PAGE==='hub')return;built=true;css();
  tab=document.createElement('button');tab.id='p2dTab';tab.title='Menu';tab.innerHTML='<i></i><b></b>';
  dock=document.createElement('div');dock.id='p2dDock';
  for(const [k,ic,tt,fn] of BTN){const b=document.createElement('button');b.dataset.k=k;b.innerHTML=ic+'<span>'+tt+'</span><b></b>';b.onclick=e=>{e.stopPropagation();fn();poke()};dock.appendChild(b)}
  for(const el of [tab,dock])for(const ev of ['pointerdown','mousedown','touchstart','click','keydown'])el.addEventListener(ev,e=>e.stopPropagation());
  document.body.append(tab,dock);
  let y=+ls.get('p2d_by');if(!(y>0&&y<1))y=.42;place(y);
  let drag=null;
  tab.addEventListener('pointerdown',e=>{e.preventDefault();drag={y0:e.clientY,m:false};tab.setPointerCapture(e.pointerId)});
  tab.addEventListener('pointermove',e=>{if(!drag)return;if(Math.abs(e.clientY-drag.y0)>6)drag.m=true;if(drag.m){y=Math.max(.08,Math.min(.92,e.clientY/innerHeight));place(y)}});
  tab.addEventListener('pointerup',()=>{if(drag&&!drag.m)toggle();else if(drag)ls.set('p2d_by',y);drag=null});
  addEventListener('resize',()=>place(y));
  document.addEventListener('pointerdown',e=>{if(open&&!dock.contains(e.target))close()},true);
  addEventListener('fullscreenchange',paint);paint()}
 function place(y){const t=Math.round(y*innerHeight);tab.style.top=(t-29)+'px';const h=5*52+16;dock.style.top=Math.max(8,Math.min(innerHeight-h-8,t-h/2))+'px'}
 function poke(){clearTimeout(hideT);hideT=setTimeout(close,5000)}
 function toggle(){open?close():(open=true,dock.classList.add('on'),tab.style.opacity='0',paint(),poke())}
 function close(){open=false;if(dock){dock.classList.remove('on');tab.style.opacity=''}}
 function paint(){if(!built)return;const q=k=>dock.querySelector('[data-k="'+k+'"]');
  const s=q('snd');s.firstChild.nodeValue=UI.muted?'🔇':'🔊';s.classList.toggle('act',UI.muted);
  q('fs').classList.toggle('act',isFs());
  const t=q('thm');t.style.display=themed()?'':'none';t.firstChild.nodeValue=UI.theme==='light'?'🌙':'☀️';
  const P=window.P2D_PARTY,inp=!!(P&&P.party),un=P?P.unread:0;tab.classList.toggle('inp',inp);
  const pb=q('party').querySelector('b');pb.style.display=un?'block':'none';pb.textContent=un;const tb=tab.querySelector('b');tb.style.display=un?'block':'none';tb.textContent=un>9?'9+':un}
 UI.paint=paint;setInterval(paint,1500);
 const start=()=>{build();applyMute()};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else start();
})();

// ---------- coins in every game ----------
// Every game posts to /api/hub/score. The server now pays coins for any run and
// doubles it for a new personal best (120/game/day, 600/day cap). We watch the
// response here so no game needs its own code, keep the shared wallet in step,
// and show one small toast.
(function(){
 if(window.__p2dCoins)return;window.__p2dCoins=1;
 const css=document.createElement('style');
 css.textContent='#p2dcoin{position:fixed;left:50%;transform:translateX(-50%) translateY(-14px);top:14px;z-index:2147482000;'+
  'background:linear-gradient(180deg,#ffd45c,#f0a21c);color:#3a2500;font:900 15px Nunito,system-ui,sans-serif;'+
  'padding:9px 18px;border-radius:999px;box-shadow:0 10px 26px rgba(0,0,0,.45);pointer-events:none;opacity:0;'+
  'transition:opacity .25s,transform .25s;display:flex;gap:7px;align-items:center}'+
  '#p2dcoin.on{opacity:1;transform:translateX(-50%) translateY(0)}'+
  '#p2dcoin small{font-size:11px;opacity:.7;font-weight:800}';
 document.head.appendChild(css);
 let box;
 function toast(n,best){
  if(!box){box=document.createElement('div');box.id='p2dcoin';document.body.appendChild(box)}
  box.innerHTML='<span>🪙 +'+n+' coins</span>'+(best?'<small>new best!</small>':'');
  box.classList.add('on');clearTimeout(toast.h);
  toast.h=setTimeout(()=>box.classList.remove('on'),2600);
 }
 function wallet(total){
  if(total==null)return;
  try{const p=JSON.parse(localStorage.getItem('sir_prof')||'{}');p.coins=total;
   localStorage.setItem('sir_prof',JSON.stringify(p))}catch(e){}
  try{dispatchEvent(new CustomEvent('p2d:coins',{detail:total}))}catch(e){}
 }
 const F=window.fetch;if(!F)return;
 window.fetch=function(u,o){
  const r=F.apply(this,arguments);
  try{
   const url=typeof u==='string'?u:(u&&u.url)||'';
   if(url.indexOf('/api/hub/score')>=0&&o&&o.method==='POST'){
    r.then(res=>res.clone().json()).then(j=>{
     if(j&&j.earned>0){toast(j.earned,!!j.better);wallet(j.coins)}
    }).catch(()=>{});
   }
  }catch(e){}
  return r;
 };
})();
