'use strict';
// PIRATE ROYALE — sail, fire broadsides, loot island chests, outrun the storm. Last ship afloat wins. (kind 'pirate')
const G=require('./io-arena.js');const {R,clamp}=G;
module.exports=function(X){
 const W=3200,H=3200,SR=26,BASE=150,BALL=430;
 const COLS=['#e63946','#3a86ff','#ffbe0b','#06d6a0','#9d4edd','#fb8500','#00b4d8','#ff70a6','#8ac926','#f1faee'];
 const UPS=['cannon','hull','sail','range'];
 function wet(r,x,y,rad){if(x<rad||y<rad||x>W-rad||y>H-rad)return false;for(const s of r.G.isl)if(Math.hypot(s.x-x,s.y-y)<s.r+rad)return false;return true}
 function spot(r,rad,cx=W/2,cy=H/2,maxd=W){for(let k=0;k<300;k++){const a=R(0,6.283),d=Math.sqrt(Math.random())*maxd,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(wet(r,x,y,rad))return[x,y]}return[W/2,H/2]}
 const S={kind:'pirate',pre:'p',tick:50,snapEvery:2,maxH:10,min:2,waitMs:9000,maxMs:330000,endMs:10000,
  names:['Captain Crunch','Salty Sam','Barnacle Bea','One-Eye Ollie','Pickles','Squidbeard','Admiral Mochi','Stormy','Gold Tooth','Peg-Leg Pip','Bilge Rat','Captain Waffles','Seadog Dot','Red Ruby','Kraken Kid'],
  size:()=>10,
  botCos:()=>({sk:Math.random()<.5?['skull','royal','ghost','candy','viking','dark','gold'][Math.floor(Math.random()*7)]:'def',tr:Math.random()<.25?['bubble','sparkle','heart'][Math.floor(Math.random()*3)]:''}),
  start(r){const st=Math.random()<.5?'classic':'arch',tod=['day','sunset','night'][Math.floor(Math.random()*3)];const g=r.G={st,tod,isl:[],ch:[],bar:[],balls:[],bid:1,rid:1,alive:0,zl:[]};const NI=st==='arch'?22:13,R0=st==='arch'?60:90,R1=st==='arch'?135:230,GAP=st==='arch'?200:260;
   for(let k=0;k<300&&g.isl.length<NI;k++){const rad=R(R0,R1),x=R(rad+150,W-rad-150),y=R(rad+150,H-rad-150);if(g.isl.some(s=>Math.hypot(s.x-x,s.y-y)<s.r+rad+GAP))continue;g.isl.push({x:Math.round(x),y:Math.round(y),r:Math.round(rad),s:Math.floor(R(0,1e6))})}
   let ci=0;for(const s of g.isl){const n=s.r>170?2:1;for(let j=0;j<n;j++){const a=R(0,6.283);g.ch.push({i:ci++,x:Math.round(s.x+Math.cos(a)*(s.r+34)),y:Math.round(s.y+Math.sin(a)*(s.r+34)),open:0})}}
   for(let k=0;k<24;k++){const [x,y]=spot(r,20);g.bar.push({i:g.rid++,x:Math.round(x),y:Math.round(y),k:Math.random()<.25?'gold':'rum'})}
   let x=W/2,y=H/2,rad=2300,t=Date.now()+30000;for(const [nr,dur,hold] of [[1600,20,15],[1050,20,15],[600,18,12],[260,18,10],[0,25,0]]){const a=R(0,6.283),d=R(0,Math.max(0,rad-nr)*.6);const nx=clamp(x+Math.cos(a)*d,500,W-500),ny=clamp(y+Math.sin(a)*d,500,H-500);g.zl.push({x,y,r:rad,tx:nx,ty:ny,tr:nr,t0:t,t1:t+dur*1000});x=nx;y=ny;rad=nr;t+=(dur+hold)*1000}
   const used=new Set();let k=0;for(const p of r.pl.values()){const [px,py]=spot(r,60,W/2,H/2,1300);let col=p.col&&COLS.includes(p.col)&&!used.has(p.col)?p.col:COLS.find(c=>!used.has(c))||COLS[k%10];used.add(col);k++;
    Object.assign(p,{x:px,y:py,h:R(0,6.283),v:0,hp:100,mh:100,can:3,sail:0,rng:0,cl:0,cr:0,alive:!p.spec,kills:0,place:0,col,mx:0,my:0,chT:0,chI:-1,gold:0});if(p.alive)g.alive++}},
  map(r){const g=r.G;return{W,H,st:g.st,tod:g.tod,isl:g.isl,ch:g.ch.map(c=>[c.i,c.x,c.y])}},
  zone(r,now){let z={x:W/2,y:H/2,r:2300};for(const q of r.G.zl){if(now<q.t0)break;const t=clamp((now-q.t0)/(q.t1-q.t0),0,1);z={x:q.x+(q.tx-q.x)*t,y:q.y+(q.ty-q.y)*t,r:q.r+(q.tr-q.r)*t}}return z},
  input(r,p,m){p.mx=clamp(+m.mx||0,-1,1);p.my=clamp(+m.my||0,-1,1);if(m.l)fire(r,p,-1);if(m.r)fire(r,p,1)},
  drop(r,p,A){if(p.alive)sink(r,p,null,A);return'gone'},
  bot(r,p,dt,A){if(!p.alive)return;const now=Date.now(),g=r.G;
   if(!p.th||now>p.th){p.th=now+R(200,320);const z=S.zone(r,now);let tgt=null,bd=950;for(const o of r.pl.values()){if(o===p||!o.alive)continue;const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd){bd=d;tgt=o}}
    let da=null;const dz=Math.hypot(p.x-z.x,p.y-z.y);
    if(dz>z.r-150)da=Math.atan2(z.y-p.y,z.x-p.x);
    else if(tgt){const to=Math.atan2(tgt.y-p.y,tgt.x-p.x);const range=BALL*(.95+p.rng*.15)*.9;
     const opts=[to+Math.PI/2,to-Math.PI/2];da=Math.abs(G.angD(p.h,opts[0]))<Math.abs(G.angD(p.h,opts[1]))?opts[0]:opts[1];
     if(bd>range*.85)da=to+G.angD(to,da)*.45;else if(bd<170)da=to+Math.PI+G.angD(to+Math.PI,da)*.5;
     if(p.hp<30&&bd<500&&p.skill<.8)da=to+Math.PI;
     const rel=G.angD(p.h,to);if(bd<range){if(Math.abs(rel-Math.PI/2)<.38+.2*(1-p.skill))p.wantR=1;if(Math.abs(rel+Math.PI/2)<.38+.2*(1-p.skill))p.wantL=1}}
    if(da==null){let best=null,bv=1e9;for(const c of g.ch){if(c.open)continue;const d=Math.hypot(c.x-p.x,c.y-p.y);if(d<bv&&Math.hypot(c.x-z.x,c.y-z.y)<z.r-80){bv=d;best=c}}
     if(p.hp<70)for(const b of g.bar){const d=Math.hypot(b.x-p.x,b.y-p.y)*.7;if(d<bv){bv=d;best=b}}
     if(best)da=Math.atan2(best.y-p.y,best.x-p.x);else da=Math.atan2(z.y-p.y,z.x-p.x)+R(-1,1)}
    let ba=da,bs=-1e9;for(const o of [0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.4,-2.4]){const a=da+o;let sc=-Math.abs(o)*12;for(const L of [60,120,190]){if(!wet(r,p.x+Math.cos(a)*L,p.y+Math.sin(a)*L,SR)){sc-=500/L*10;break}}if(sc>bs){bs=sc;ba=a}}
    p.mx=Math.cos(ba);p.my=Math.sin(ba)}
   if(p.wantL){p.wantL=0;fire(r,p,-1)}if(p.wantR){p.wantR=0;fire(r,p,1)}},
  step(r,dt,A){const g=r.G,now=Date.now();const z=S.zone(r,now);g.zc=z;
   for(const p of r.pl.values()){if(!p.alive)continue;p.cl-=dt;p.cr-=dt;const max=BASE*(1+p.sail*.13);
    const steer=Math.hypot(p.mx,p.my)>.2;const want=steer?max:max*.25;p.v+=clamp(want-p.v,-120*dt,70*dt);
    if(steer){const ta=Math.atan2(p.my,p.mx);const tr=(1.9-Math.min(.8,p.v/400))*dt;p.h+=clamp(G.angD(p.h,ta),-tr,tr)}
    p.x+=Math.cos(p.h)*p.v*dt;p.y+=Math.sin(p.h)*p.v*dt;p.x=clamp(p.x,SR,W-SR);p.y=clamp(p.y,SR,H-SR);
    for(const s of g.isl){const dx=p.x-s.x,dy=p.y-s.y,d=Math.hypot(dx,dy);if(d<s.r+SR){p.x=s.x+dx/d*(s.r+SR);p.y=s.y+dy/d*(s.r+SR);p.v*=.9}}
    for(const o of r.pl.values()){if(o===p||!o.alive)continue;const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy);if(d<SR*2&&d>0){const k=(SR*2-d)/2;p.x+=dx/d*k;p.y+=dy/d*k;o.x-=dx/d*k;o.y-=dy/d*k}}
    if(Math.hypot(p.x-z.x,p.y-z.y)>z.r){p.zt=(p.zt||0)+dt;hurt(r,p,(7+Math.min(18,p.zt))*dt,null,A,true)}else p.zt=0;
    // chests: stay close to open
    let near=-1;for(const c of g.ch)if(!c.open&&Math.hypot(c.x-p.x,c.y-p.y)<75){near=c.i;break}
    if(near>=0&&near===p.chI){p.chT+=dt;if(p.chT>=1.2){const c=g.ch[near];c.open=1;p.chT=0;p.chI=-1;up(r,p,UPS[Math.floor(R(0,4))],A)}}else{p.chI=near;p.chT=0}
    for(let k=g.bar.length-1;k>=0;k--){const b=g.bar[k];if(Math.hypot(b.x-p.x,b.y-p.y)<SR+18){g.bar.splice(k,1);if(b.k==='rum')p.hp=Math.min(p.mh,p.hp+25);else if(b.k==='gold'){p.gold++;}else up(r,p,b.k,A);A.fx(r,{k:'bar',i:p.i,w:b.k,x:b.x,y:b.y})}}}
   for(let k=g.balls.length-1;k>=0;k--){const b=g.balls[k];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let dead=false;
    if(b.life<=0){dead=true;A.fx(r,{k:'spl',x:Math.round(b.x),y:Math.round(b.y)})}
    else{for(const s of g.isl)if(Math.hypot(s.x-b.x,s.y-b.y)<s.r){dead=true;A.fx(r,{k:'thud',x:Math.round(b.x),y:Math.round(b.y)});break}
     if(!dead)for(const p of r.pl.values()){if(!p.alive||p.i===b.o)continue;const dx=b.x-p.x,dy=b.y-p.y;const along=dx*Math.cos(p.h)+dy*Math.sin(p.h),side=-dx*Math.sin(p.h)+dy*Math.cos(p.h);
      if(Math.abs(along)<36&&Math.abs(side)<17){hurt(r,p,b.d,r.pl.get(b.o),A);A.fx(r,{k:'hit',x:Math.round(b.x),y:Math.round(b.y),i:p.i});dead=true;break}}}
    if(dead)g.balls.splice(k,1)}
   if(r.t%140===0&&g.bar.length<30){const [x,y]=spot(r,20,z.x,z.y,Math.max(80,z.r*.8));g.bar.push({i:g.rid++,x:Math.round(x),y:Math.round(y),k:Math.random()<.25?'gold':'rum'})}
   const al=[...r.pl.values()].filter(p=>p.alive);if(al.length<=1&&!r.res&&r.t>10){if(al[0])al[0].place=1;r.res=res(r)}},
  devKill(r,A){for(const p of r.pl.values())if(p.bot&&p.alive)sink(r,p,null,A)},
  devWin(r,me,A){for(const p of r.pl.values())if(p!==me&&p.alive)sink(r,p,me,A)},
  timeUp(r){const al=[...r.pl.values()].filter(p=>p.alive).sort((a,b)=>b.hp-a.hp);al.forEach((p,k)=>p.place=k+1);return res(r)},
  view(r,me){const g=r.G,now=Date.now(),z=g.zc||S.zone(r,now);let nz=null;for(const q of g.zl){if(now<q.t1){nz={x:Math.round(q.tx),y:Math.round(q.ty),r:Math.round(q.tr),in:Math.max(0,Math.round((q.t0-now)/1000)),sh:now>=q.t0?1:0};break}}
   return{sp:[...r.pl.values()].filter(p=>p.alive).map(p=>({i:p.i,x:Math.round(p.x),y:Math.round(p.y),h:Math.round(p.h*100)/100,v:Math.round(p.v),hp:Math.round(p.hp),mh:p.mh,c:p.col,n:p.name,cn:p.can,k:p.ck||''})),
    b:g.balls.map(b=>({i:b.i,x:Math.round(b.x),y:Math.round(b.y),l:Math.round(b.life*100)/100,L:b.L})),op:g.ch.filter(c=>c.open).map(c=>c.i),br:g.bar.map(b=>[b.i,b.x,b.y,b.k]),
    z:{x:Math.round(z.x),y:Math.round(z.y),r:Math.round(z.r)},nz,al:g.alive,
    me:me?{al:me.alive?1:0,k:me.kills,hp:Math.round(me.hp||0),mh:me.mh,cl:Math.max(0,G.r1(me.cl||0)),cr:Math.max(0,G.r1(me.cr||0)),can:me.can,sail:me.sail,rng:me.rng,ch:me.chT?Math.round(me.chT/1.2*100):0,sp:me.spec?1:0,pl:me.place,gold:me.gold}:null}}};
 function fire(r,p,side){if(!p.alive)return;const key=side<0?'cl':'cr';if(p[key]>0)return;p[key]=1.6;const g=r.G;const a=p.h+side*Math.PI/2;const n=p.can,life=.95*(1+p.rng*.15);
  for(let k=0;k<n;k++){const off=n===1?0:(k/(n-1)-.5)*48;const sx=p.x+Math.cos(p.h)*off+Math.cos(a)*20,sy=p.y+Math.sin(p.h)*off+Math.sin(a)*20;const sa=a+R(-.06,.06);
   g.balls.push({i:g.bid++,x:sx,y:sy,vx:Math.cos(sa)*BALL+Math.cos(p.h)*p.v*.6,vy:Math.sin(sa)*BALL+Math.sin(p.h)*p.v*.6,life:life*R(.92,1.05),L:life,o:p.i,d:11})}
  G_fx(r,{k:'fire',i:p.i,x:Math.round(p.x),y:Math.round(p.y),s:side,h:Math.round(p.h*100)/100})}
 let G_fx=()=>{};
 function up(r,p,k,A){if(k==='cannon')p.can=Math.min(6,p.can+1);else if(k==='hull'){p.mh=Math.min(200,p.mh+25);p.hp=p.mh}else if(k==='sail')p.sail=Math.min(5,p.sail+1);else if(k==='range')p.rng=Math.min(5,p.rng+1);A.fx(r,{k:'up',i:p.i,w:k,x:Math.round(p.x),y:Math.round(p.y)})}
 function hurt(r,p,d,by,A,zone){if(!p.alive||p.god)return;p.hp-=d;if(p.hp<=0)sink(r,p,by,A,zone)}
 function sink(r,p,by,A,zone){const g=r.G;p.alive=false;p.place=g.alive;g.alive--;if(by&&by!==p)by.kills++;A.feed(r,zone?p.name+' was lost in the storm 🌪️':by?by.name+' 💥 sank '+p.name:p.name+' sank');
  A.fx(r,{k:'sink',x:Math.round(p.x),y:Math.round(p.y),i:p.i,by:by?by.i:0,c:p.col,h:Math.round(p.h*100)/100});
  for(let k=0;k<3;k++)g.bar.push({i:g.rid++,x:Math.round(p.x+R(-50,50)),y:Math.round(p.y+R(-50,50)),k:k===0?UPS[Math.floor(R(0,4))]:'rum'})}
 function res(r){const rk=[...r.pl.values()].filter(p=>p.place).sort((a,b)=>a.place-b.place).map(p=>({i:p.i,n:p.name,pl:p.place,k:p.kills,b:p.bot?1:0}));const n=rk.length;for(const x of rk)x.sc=x.k*100+(n-x.pl)*20+(x.pl===1?500:0);return{rk,win:rk[0]?rk[0].n:'',n}}
 const api=G.make(X,S);
 // fire() needs the fx helper; hook it once rooms tick (fx just pushes to r.ev)
 G_fx=(r,o)=>r.ev.push(o);
 return api};
