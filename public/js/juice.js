/* play2d juice layer — shared game feel, injected on every game page.
   Safe by design: it never touches game logic, only adds effects on top.
   Games can call JUICE.shake / flash / burst / confetti / pop directly. */
(function(){
if(window.JUICE)return;
var RM=false;
try{RM=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}

/* ---------- styles ---------- */
var CSS=`
@keyframes j-pop{0%{transform:scale(1)}38%{transform:scale(1.38)}100%{transform:scale(1)}}
@keyframes j-in{from{opacity:0;transform:scale(.82) translateY(14px)}to{opacity:1;transform:none}}
@keyframes j-fade{from{opacity:0}to{opacity:1}}
@keyframes j-shake{
 10%{transform:translate(calc(var(--js) * -1),calc(var(--js) * .6)) rotate(-.4deg)}
 25%{transform:translate(var(--js),calc(var(--js) * -.7))}
 40%{transform:translate(calc(var(--js) * -.7),var(--js)) rotate(.35deg)}
 60%{transform:translate(calc(var(--js) * .6),calc(var(--js) * .5))}
 78%{transform:translate(calc(var(--js) * -.4),calc(var(--js) * -.3))}
 100%{transform:none}}
.j-pop{animation:j-pop .34s cubic-bezier(.34,1.56,.64,1)}
.j-shake{animation:j-shake var(--jd,.42s) cubic-bezier(.36,.07,.19,.97)}
#j-flash{position:fixed;inset:0;z-index:99998;pointer-events:none;opacity:0}
#j-cv{position:fixed;inset:0;z-index:99999;pointer-events:none}

/* ---------------------------------------------------------------
   Shared game chrome. Every one of the 53 games draws its own art but
   shares these: the HUD pills, the overlay card, the buttons. Left plain
   they are what makes the whole site look templated, so they get real
   depth here and every game inherits it.
   ---------------------------------------------------------------- */
#hud .pill, #hud a, #hud > a, #hud > div {
 background:linear-gradient(180deg,rgba(32,38,62,.92),rgba(12,15,30,.94))!important;
 border:1px solid rgba(255,255,255,.10)!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.18),
            inset 0 -1px 0 rgba(0,0,0,.4),
            0 3px 10px rgba(0,0,0,.4)!important;
 letter-spacing:.02em;
 backdrop-filter:blur(8px);
}
#hud a:hover{border-color:rgba(255,255,255,.26)!important}
#hud b{text-shadow:0 0 10px currentColor}

/* the overlay card: layered edge, inner glow and a textured ground
   instead of a flat panel with a 1px border */
#ov .panel, #ov .card, #ov .tk{
 position:relative;
 background:
   radial-gradient(120% 90% at 50% -10%,rgba(255,255,255,.10),transparent 60%),
   linear-gradient(180deg,rgba(34,40,70,.98),rgba(14,17,34,.99))!important;
 border:1px solid rgba(255,255,255,.14)!important;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.22),
            inset 0 0 44px rgba(90,130,255,.09),
            0 26px 60px rgba(0,0,0,.65),
            0 0 0 1px rgba(0,0,0,.5)!important;
 border-radius:24px!important;
}
#ov .panel::after, #ov .card::after, #ov .tk::after{
 content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;
 background-image:radial-gradient(rgba(255,255,255,.035) 1px,transparent 1px);
 background-size:4px 4px;mix-blend-mode:overlay;
}
#ov h1{letter-spacing:-.015em;text-shadow:0 3px 0 rgba(0,0,0,.35)}

/* buttons get a real lip and press into it */
#ov button, #hud button{
 position:relative;
 border:1px solid rgba(255,255,255,.16)!important;
 text-shadow:0 1px 0 rgba(0,0,0,.35);
}
#ov button::before{
 content:'';position:absolute;left:0;right:0;top:0;height:42%;
 border-radius:inherit;pointer-events:none;
 background:linear-gradient(180deg,rgba(255,255,255,.26),rgba(255,255,255,0));
}

/* every overlay card springs in instead of appearing */
#ov:not(.hide) .panel,#ov:not(.hide) .card,#ov:not(.hide)>div{animation:j-in .4s cubic-bezier(.34,1.56,.64,1)}
#ov:not(.hide){animation:j-fade .22s ease}

/* squishy buttons in every game */
#ov button,.pill button,#hud button{
 transition:transform .15s cubic-bezier(.34,1.56,.64,1),filter .15s,box-shadow .15s}
#ov button:hover,#hud button:hover{transform:translateY(-2px) scale(1.03);filter:brightness(1.08)}
#ov button:active,#hud button:active{transform:translateY(2px) scale(.98)}

@media(prefers-reduced-motion:reduce){
 .j-pop,.j-shake,#ov:not(.hide) .panel,#ov:not(.hide) .card,#ov:not(.hide)>div,#ov:not(.hide){animation:none!important}
 #ov button:hover,#hud button:hover,#ov button:active,#hud button:active{transform:none!important}}
`;
function addCSS(){var s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)}
if(document.head)addCSS();else addEventListener('DOMContentLoaded',addCSS);

/* ---------- particle canvas ---------- */
var cv=null,cx=null,parts=[],raf=0,dpr=Math.min(2,window.devicePixelRatio||1);
function ensure(){
 if(cv)return;
 cv=document.createElement('canvas');cv.id='j-cv';
 document.body.appendChild(cv);cx=cv.getContext('2d');size();
 addEventListener('resize',size)
}
function size(){
 if(!cv)return;
 cv.width=Math.floor(innerWidth*dpr);cv.height=Math.floor(innerHeight*dpr);
 cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';
 cx.setTransform(dpr,0,0,dpr,0,0)
}
function tick(){
 raf=0;
 if(!cx)return;
 cx.clearRect(0,0,innerWidth,innerHeight);
 var alive=0;
 for(var i=0;i<parts.length;i++){
  var p=parts[i];
  if(p.life<=0)continue;
  alive++;
  p.life-=1/60;
  p.vy+=p.g;p.vx*=p.fr;p.vy*=p.fr;
  p.x+=p.vx;p.y+=p.vy;p.a+=p.sp;
  var t=Math.max(0,Math.min(1,p.life/p.max));
  cx.globalAlpha=t;
  cx.fillStyle=p.c;
  if(p.sq){
   cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);
   cx.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);cx.restore();
  }else{
   cx.beginPath();cx.arc(p.x,p.y,p.r*t,0,6.2832);cx.fill();
  }
 }
 cx.globalAlpha=1;
 if(alive){raf=requestAnimationFrame(tick)}
 else{parts.length=0;if(cx)cx.clearRect(0,0,innerWidth,innerHeight)}
}
function run(){if(!raf)raf=requestAnimationFrame(tick)}

var PAL=['#ffd23f','#ff5d8f','#5b8cff','#2fd47c','#a863ff','#ff9a3d','#7fe3ff'];

/* ---------- public API ---------- */
var J={
 /* shake the whole view. n is pixels (default 7) */
 shake:function(n,ms){
  if(RM)return;
  var b=document.body;if(!b)return;
  b.style.setProperty('--js',(n||7)+'px');
  b.style.setProperty('--jd',((ms||420)/1000)+'s');
  b.classList.remove('j-shake');void b.offsetWidth;b.classList.add('j-shake');
  clearTimeout(J._st);J._st=setTimeout(function(){b.classList.remove('j-shake')},(ms||420)+40)
 },
 /* full-screen colour flash */
 flash:function(col,ms){
  if(RM)return;
  var f=document.getElementById('j-flash');
  if(!f){f=document.createElement('div');f.id='j-flash';document.body.appendChild(f)}
  f.style.background=col||'rgba(255,255,255,.55)';
  f.style.transition='none';f.style.opacity='1';
  requestAnimationFrame(function(){
   f.style.transition='opacity '+((ms||220)/1000)+'s ease';f.style.opacity='0'})
 },
 /* particle burst at a screen point */
 burst:function(x,y,col,n){
  if(RM)return;
  ensure();n=n||18;
  for(var i=0;i<n;i++){
   var a=Math.random()*6.2832,s=1.5+Math.random()*6.5;
   parts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:.16,fr:.965,
    r:2+Math.random()*4,c:col||PAL[(Math.random()*PAL.length)|0],
    life:.5+Math.random()*.6,max:1.1,a:0,sp:0,sq:false})
  }
  run()
 },
 /* confetti from the top of the screen */
 confetti:function(n){
  if(RM)return;
  ensure();n=n||90;
  for(var i=0;i<n;i++){
   parts.push({x:Math.random()*innerWidth,y:-20-Math.random()*220,
    vx:(Math.random()-.5)*3.4,vy:2+Math.random()*4,g:.11,fr:.995,
    r:3+Math.random()*4,c:PAL[(Math.random()*PAL.length)|0],
    life:2.4+Math.random()*1.6,max:4,a:Math.random()*6.28,
    sp:(Math.random()-.5)*.3,sq:true})
  }
  run()
 },
 /* make an element pop */
 pop:function(el){
  if(RM||!el)return;
  el.classList.remove('j-pop');void el.offsetWidth;el.classList.add('j-pop')
 },
 /* the big one: a new personal best */
 celebrate:function(){
  J.confetti(120);J.flash('rgba(255,210,63,.3)',340);J.shake(5,380)
 }
};
window.JUICE=J;

/* ---------- automatic effects ---------- */

/* 1. HUD numbers pop when they change.
      Anything that changes faster than ~5x a second is a timer, so it is
      left alone — otherwise a running clock would strobe the whole HUD. */
function watchHud(){
 var hud=document.getElementById('hud');
 if(!hud||typeof MutationObserver!=='function')return;
 var hits=new WeakMap(),blocked=new WeakSet();
 new MutationObserver(function(ms){
  var now=performance.now();
  for(var i=0;i<ms.length;i++){
   var el=ms[i].target;
   if(el.nodeType===3)el=el.parentNode;
   if(!el||el.nodeType!==1||blocked.has(el))continue;
   var h=hits.get(el)||{n:0,t:now,last:0};
   h.n++;
   if(now-h.t>1000){
    if(h.n>5){blocked.add(el);continue}
    h.n=0;h.t=now
   }
   if(now-h.last<340){hits.set(el,h);continue}
   h.last=now;hits.set(el,h);
   J.pop(el)
  }
 }).observe(hud,{childList:true,characterData:true,subtree:true})
}

/* 2. A new personal best anywhere on the site throws confetti.
      Mirrors the hook ui.js uses for the coin toast. */
function watchScore(){
 var F=window.fetch;if(!F)return;
 window.fetch=function(u,o){
  var r=F.apply(this,arguments);
  try{
   var url=typeof u==='string'?u:(u&&u.url)||'';
   if(url.indexOf('/api/hub/score')>=0&&o&&o.method==='POST'){
    r.then(function(res){return res.clone().json()}).then(function(j){
     if(j&&j.better)setTimeout(J.celebrate,160)
    }).catch(function(){})
   }
  }catch(e){}
  return r
 }
}

/* 3. A small kick when a run ends, on the event games already fire. */
addEventListener('p2d:break',function(){J.shake(6,420)});

function boot(){watchHud();watchScore()}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else boot();
})();
