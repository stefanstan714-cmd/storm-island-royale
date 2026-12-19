// play2d DUEL KIT — shared by the 2-player games.
// Duel({title, sub, colors, names, win, coop, setup(D), update(dt,D), draw(g,D), cpu(D,i)->{u,d,l,r,a}, help, actLabel})
// Keys: P1 = WASD + Space (or F) · P2 = arrows + Enter (or /). On phones each player gets a pad + action button (P2 at the top, upside down).
(function(){
const css=`*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#141a2e;color:#fff;font-family:Nunito,system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}
canvas#dc{position:fixed;inset:0;width:100%;height:100%;display:block}
#dHud{position:fixed;left:0;right:0;top:8px;display:flex;justify-content:center;align-items:center;gap:10px;pointer-events:none;z-index:3}
.ds{background:rgba(10,15,30,.7);border-radius:14px;padding:5px 14px;font:900 14px Nunito,sans-serif;display:flex;align-items:center;gap:8px}.ds b{font:26px 'Lilita One',sans-serif;font-weight:400}.ds i{width:14px;height:14px;border-radius:50%}
#dHome{position:fixed;left:8px;top:8px;z-index:4;text-decoration:none;color:#fff;font:900 14px Nunito,sans-serif;background:rgba(10,15,30,.7);border-radius:12px;padding:9px 12px;display:none}body.solo #dHome{display:block}
#dMenuB{position:fixed;right:8px;top:8px;z-index:4;border:0;width:40px;height:40px;border-radius:12px;background:rgba(10,15,30,.7);color:#fff;font-size:17px;cursor:pointer}
.dov{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(8,12,26,.78);backdrop-filter:blur(3px);text-align:center;padding:18px;z-index:6}
.dov h1{font:clamp(44px,10vw,80px)/1 'Lilita One',sans-serif;margin:0;font-weight:400;text-shadow:0 6px 0 rgba(0,0,0,.35)}.dov p{margin:0;font-weight:800;max-width:560px}
.dgo{font:24px 'Lilita One',sans-serif;border:0;border-radius:999px;padding:12px 34px;background:#ffc531;color:#3a2a00;box-shadow:0 5px 0 #d69c00;cursor:pointer}.dgo.b{background:#3fa9ff;color:#fff;box-shadow:0 5px 0 #1f78c8}.dgo.g{background:rgba(255,255,255,.16);color:#fff;box-shadow:none;font-size:17px;padding:9px 20px}
.drow{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.dk{font-size:12px;font-weight:800;opacity:.85}.dk kbd{background:rgba(255,255,255,.18);border-radius:6px;padding:1px 6px;font:900 11px Nunito,sans-serif}
body.touch .dk{display:none}.hide{display:none!important}
body.two #dHud{top:158px}body.two #dHome,body.two #dMenuB{top:158px}
.dpad{position:fixed;left:0;right:0;height:150px;display:none;justify-content:space-between;align-items:center;padding:0 14px;z-index:5;pointer-events:none}
.dpad.p1{bottom:env(safe-area-inset-bottom)}.dpad.p2{top:0;transform:rotate(180deg)}
body.touch .dpad.on{display:flex}
@media (orientation:landscape){body.touch .dpad{top:0;bottom:0;height:auto;align-items:flex-end;padding:12px 14px calc(12px + env(safe-area-inset-bottom))}
 body.touch .dpad.p2{transform:none}body.two #dHud{top:8px}body.two #dHome,body.two #dMenuB{top:8px}
 body.touch.two .dpad.p1{right:auto;width:190px;flex-direction:column-reverse;justify-content:space-between;align-items:flex-start;padding-top:64px}
 body.touch.two .dpad.p2{left:auto;width:190px;flex-direction:column-reverse;justify-content:space-between;align-items:flex-end;padding-top:64px}}
.dpad .pad{display:grid;grid-template-columns:52px 52px 52px;grid-template-rows:52px 52px;gap:5px}
.dpad button{pointer-events:auto;border:3px solid rgba(255,255,255,.55);background:rgba(10,15,30,.5);color:#fff;border-radius:14px;font:900 20px Nunito,sans-serif;touch-action:none;padding:0}
.dpad .u{grid-column:2}.dpad .l{grid-column:1;grid-row:2}.dpad .d{grid-column:2;grid-row:2}.dpad .r{grid-column:3;grid-row:2}
.dpad .a{width:96px;height:96px;border-radius:50%;font:20px 'Lilita One',sans-serif}
.dpad button.dn{background:#ffc531;color:#3a2a00}`;
window.Duel=function(cfg){
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const touch=matchMedia('(pointer:coarse)').matches;if(touch)document.body.classList.add('touch');if(window.top===window)document.body.classList.add('solo');
 const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
 const C=cfg.colors||['#ff5d6d','#3fa9ff'],N=cfg.names||['Red','Blue'];
 document.body.insertAdjacentHTML('beforeend',`<canvas id="dc"></canvas><a id="dHome" href="/" target="_top">‹ play2d</a><button id="dMenuB">☰</button>
 <div id="dHud" class="hide">${cfg.coop?`<div class="ds" id="dLvl">Level <b>1</b></div>`:`<div class="ds"><i style="background:${C[0]}"></i><span id="dn0">${N[0]}</span><b id="ds0">0</b></div><div class="ds" style="font-size:12px">first to ${cfg.win||3}</div><div class="ds"><b id="ds1">0</b><span id="dn1">${N[1]}</span><i style="background:${C[1]}"></i></div>`}</div>
 <div class="dov" id="dMenu"><h1>${cfg.title}</h1><p>${cfg.sub}</p><div class="drow"><button class="dgo" id="d2p">👥 2 Players</button>${cfg.coop?'<button class="dgo b" id="dcpu">🎮 Solo (swap heroes)</button>':'<button class="dgo b" id="dcpu">🤖 vs CPU</button>'}</div>
 <div class="dk">${cfg.help||'<b>P1</b> <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> + <kbd>Space</kbd> · <b>P2</b> <kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> + <kbd>Enter</kbd>'}</div><p class="dk" style="display:block;opacity:.7">On phones: one player at each end of the screen.</p></div>
 <div class="dov hide" id="dOver"><h1 id="dOverH">Red wins!</h1><p id="dOverP"></p><div class="drow"><button class="dgo" id="dAgain">▶ Play again</button><button class="dgo g" id="dBack">Menu</button></div></div>
 <div class="dpad p1"><div class="pad"><button class="u" data-k="u">▲</button><button class="l" data-k="l">◀</button><button class="d" data-k="d">▼</button><button class="r" data-k="r">▶</button></div><button class="a" data-k="a">${cfg.actLabel||'A'}</button></div>
 <div class="dpad p2"><div class="pad"><button class="u" data-k="u">▲</button><button class="l" data-k="l">◀</button><button class="d" data-k="d">▼</button><button class="r" data-k="r">▶</button></div><button class="a" data-k="a">${cfg.actLabel||'A'}</button></div>`);
 const $=id=>document.getElementById(id),cv=$('dc'),g=cv.getContext('2d');
 let AC=null;const beep=(f,d,type,v)=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),gg=AC.createGain();o.type=type||'square';o.frequency.value=f;gg.gain.value=v||.04;gg.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(gg).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}};
 const mk=()=>({u:0,d:0,l:0,r:0,a:0,ap:0});
 const D={inp:[mk(),mk()],hw:[mk(),mk()],score:[0,0],mode:'cpu',state:'menu',t:0,round:0,C,N,touch,beep,store,cfg,banner:null,level:0};
 const KM={KeyW:[0,'u'],KeyS:[0,'d'],KeyA:[0,'l'],KeyD:[0,'r'],Space:[0,'a'],KeyF:[0,'a'],ArrowUp:[1,'u'],ArrowDown:[1,'d'],ArrowLeft:[1,'l'],ArrowRight:[1,'r'],Enter:[1,'a'],Slash:[1,'a'],ShiftRight:[1,'a'],KeyL:[1,'a']};
 const setK=(e,v)=>{let m=KM[e.code];if(!m)return;e.preventDefault();if(D.mode==='cpu'&&m[0]===1&&!cfg.coop)m=[0,m[1]];if(cfg.coop&&D.mode==='cpu'){m=[D.solo||0,m[1]]}const s=D.hw[m[0]];if(v&&!s[m[1]]&&m[1]==='a')s.ap=1;s[m[1]]=v};
 addEventListener('keydown',e=>{if(e.repeat){if(KM[e.code])e.preventDefault();return}if(cfg.coop&&D.mode==='cpu'&&(e.code==='Tab'||e.code==='KeyQ')){e.preventDefault();D.solo=1-(D.solo||0);beep(700,.05);return}setK(e,1)});addEventListener('keyup',e=>setK(e,0));
 document.querySelectorAll('.dpad').forEach((pad,pi)=>pad.querySelectorAll('button').forEach(b=>{const k=b.dataset.k;const who=()=>cfg.coop&&D.mode==='cpu'?(D.solo||0):pi;
  b.addEventListener('pointerdown',e=>{e.preventDefault();const s=D.hw[who()];if(k==='a'){s.ap=1;if(cfg.coop&&D.mode==='cpu'&&pi===0&&cfg.swapOnA){}}s[k]=1;b.classList.add('dn')});
  const up=()=>{D.hw[who()][k]=0;b.classList.remove('dn')};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up)}));
 function layout(){const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);D.W=cv.width;D.H=cv.height;D.dpr=d;
  if(touch&&innerWidth>innerHeight){const side=(D.mode==='2p'&&!cfg.coop?196:178)*d;D.area={x:side,y:56*d,w:D.W-2*side,h:D.H-68*d};return}
  const top=(touch&&D.mode==='2p'&&!cfg.coop?204:56)*d,bot=(touch?150:12)*d;D.area={x:10*d,y:top,w:D.W-20*d,h:D.H-top-bot}}
 addEventListener('resize',layout);
 function paintHud(){if(cfg.coop){$('dLvl').innerHTML='Level <b>'+(D.level+1)+'</b>'+(D.mode==='cpu'?' · playing '+N[D.solo||0]:'');return}$('ds0').textContent=D.score[0];$('ds1').textContent=D.score[1];$('dn1').textContent=D.mode==='cpu'?'CPU':N[1]}
 D.start=mode=>{D.mode=mode;D.score=[0,0];D.round=0;D.solo=0;D.level=cfg.coop?(+store.get(cfg.id+'_lvl')||0):0;$('dMenu').classList.add('hide');$('dOver').classList.add('hide');$('dHud').classList.remove('hide');
  document.querySelector('.dpad.p1').classList.add('on');document.querySelector('.dpad.p2').classList.toggle('on',mode==='2p');document.body.classList.toggle('two',touch&&mode==='2p'&&!cfg.coop);layout();D.next();paintHud();beep(523,.1);setTimeout(()=>beep(784,.12),110)};
 D.next=()=>{D.round++;D.state='ready';D.t=0;D.banner={text:cfg.coop?'Level '+(D.level+1):'Round '+D.round,t:1.1};cfg.setup(D)};
 D.roundWin=(i,msg)=>{if(D.state!=='play')return;D.state='end';D.t=0;
  if(cfg.coop){D.banner={text:msg||'Level complete!',t:1.8,c:'#7dff9a'};beep(660,.12);setTimeout(()=>beep(990,.2),120);return}
  if(i>=0)D.score[i]++;paintHud();const nm=i<0?'Draw!':(D.mode==='cpu'&&i===1?'CPU':N[i])+' scores!';D.banner={text:msg||nm,t:1.8,c:i>=0?C[i]:'#fff'};beep(i===0||D.mode==='2p'?880:300,.15,i===0||D.mode==='2p'?'square':'sawtooth')};
 D.big=(text,c,y,size)=>{const d=D.dpr;g.font=Math.round((size||52)*d)+"px 'Lilita One',sans-serif";g.textAlign='center';g.textBaseline='middle';g.lineWidth=10*d;g.strokeStyle='rgba(10,15,30,.65)';g.strokeText(text,D.W/2,y||D.H*.42);g.fillStyle=c||'#fff';g.fillText(text,D.W/2,y||D.H*.42);g.textBaseline='alphabetic'};
 function over(){try{dispatchEvent(new CustomEvent('p2d:break',{detail:'duel-end'}))}catch(e){}const w=D.score[0]>D.score[1]?0:1;D.state='over';$('dOverH').textContent=D.mode==='cpu'?(w===0?'🏆 You win!':'🤖 CPU wins!'):'🏆 '+N[w]+' wins!';$('dOverH').style.color=C[w];$('dOverP').textContent=D.score[0]+' – '+D.score[1];$('dOver').classList.remove('hide');
  if(D.mode==='cpu'&&w===0){const k=cfg.id+'_wins';store.set(k,(+store.get(k)||0)+1)}beep(660,.15);setTimeout(()=>beep(880,.15),140);setTimeout(()=>beep(1320,.3),280)}
 function menu(){D.state='menu';document.body.classList.remove('two');$('dMenu').classList.remove('hide');$('dOver').classList.add('hide');$('dHud').classList.add('hide');document.querySelectorAll('.dpad').forEach(p=>p.classList.remove('on'))}
 $('d2p').onclick=()=>D.start('2p');$('dcpu').onclick=()=>D.start('cpu');$('dAgain').onclick=()=>D.start(D.mode);$('dBack').onclick=menu;$('dMenuB').onclick=menu;
 let last=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.033,(t-last)/1000||0);last=t;
  try{for(let i=0;i<2;i++){const h=D.hw[i],I=D.inp[i];const cpu=(D.mode==='cpu'&&i===1&&!cfg.coop)||(window.__cpu2&&!cfg.coop)||(cfg.coop&&window.__coopAuto);
    if(cpu&&cfg.cpu&&(D.state==='play'||D.state==='ready')){const c=cfg.cpu(D,i)||{};const ap=c.a&&!I.a;Object.assign(I,{u:!!c.u,d:!!c.d,l:!!c.l,r:!!c.r,a:!!c.a,ap:ap?1:0})}else{Object.assign(I,{u:h.u,d:h.d,l:h.l,r:h.r,a:h.a,ap:h.ap});h.ap=0}}
   if(D.state!=='menu'&&D.state!=='over'){D.t+=dt;if(D.state==='ready'&&D.t>=1.1){D.state='play';D.t=0}
    if(D.state==='play'||(D.state==='ready'&&cfg.liveReady))cfg.update(dt,D);
    if(D.state==='end'&&D.t>=1.9){if(cfg.coop){D.level++;store.set(cfg.id+'_lvl',Math.min(D.level,(cfg.levels||1)-1));if(D.level>=(cfg.levels||1)){D.level=0;D.state='over';$('dOverH').textContent='🏆 You escaped!';$('dOverH').style.color='#7dff9a';$('dOverP').textContent='All '+cfg.levels+' levels done — great teamwork!';$('dOver').classList.remove('hide');store.set(cfg.id+'_lvl',0)}else{paintHud();D.next()}}
     else if(Math.max(...D.score)>=(cfg.win||3))over();else D.next()}}
   g.setTransform(1,0,0,1,0,0);cfg.draw(g,D);
   if(D.banner){D.banner.t-=dt;if(D.banner.t>0)D.big(D.banner.text,D.banner.c);else D.banner=null}
   if(D.state==='ready'&&D.t>.7)D.big('GO!','#7dff9a',D.H*.55,40)}catch(e){console.error(e)}}
 layout();requestAnimationFrame(loop);window.__duel=D;
 setTimeout(()=>{if(!window.DEV)return;DEV.add('Win this round (player 1)',()=>D.roundWin(0,'Dev win'));DEV.add('Win the match (player 1)',()=>{D.score[0]=Math.max(D.score[0],(cfg.win||3)-1);D.roundWin(0,'Dev win')});DEV.add('Lose this round',()=>D.roundWin(1,'Dev'))},0);
 const dev=()=>{if(!window.DEV)return setTimeout(dev,200);if(!cfg.coop){DEV.add('+1 point for player 1',()=>{D.score[0]++;paintHud()});DEV.add('Win this round',()=>D.roundWin(0))}else{DEV.add('Skip level',()=>D.roundWin(-1,'Skipped!'))}DEV.toggle('CPU plays both sides',()=>!!window.__cpu2,v=>window.__cpu2=v)};dev();
 cfg.setup(D);return D}})();
