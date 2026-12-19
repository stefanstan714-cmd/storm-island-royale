'use strict';
// TANK ROYALE — 12 tanks, bouncing shells, power-up crates, a closing ring. Last tank wins. (kind 'tankr')
const G=require('./io-arena.js');const {R,clamp}=G;
module.exports=function(X){
 const W=2600,H=2600,TR=24,SPD=200,SHELL=560;
 const COLS=['#ff5d5d','#4fa8ff','#ffd23f','#3fd27c','#b57cff','#ff8a3d','#3fe0d0','#ff6ad5','#9be564','#f4f4f4','#c79a5b','#5b7cff'];
 const PW=['tri','spd','shd','hp','mega'];
 function free(r,x,y,rad){if(x<rad+20||y<rad+20||x>W-rad-20||y>H-rad-20)return false;for(const q of r.G.walls)if(G.inRect(x,y,q,rad))return false;for(const c of r.G.crates)if(c.hp>0&&Math.hypot(c.x-x,c.y-y)<rad+30)return false;return true}
 function spot(r,rad,cx=W/2,cy=H/2,maxd=W){for(let k=0;k<200;k++){const a=R(0,6.283),d=Math.sqrt(Math.random())*maxd,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(free(r,x,y,rad))return[x,y]}return[W/2,H/2]}
 function zoneAt(z,now){const t=clamp((now-z.t0)/(z.t1-z.t0),0,1);return{x:z.x+(z.tx-z.x)*t,y:z.y+(z.ty-z.y)*t,r:z.r+(z.tr-z.r)*t}}
 const S={kind:'tankr',pre:'t',tick:50,snapEvery:2,maxH:12,min:2,waitMs:9000,maxMs:300000,endMs:10000,
  size:()=>12,
  botCos:()=>({sk:Math.random()<.5?['camo','tiger','neon','candy','ice','gold','pixel'][Math.floor(Math.random()*7)]:'def',tr:Math.random()<.3?['sparkle','fire','star','bubble'][Math.floor(Math.random()*4)]:''}),
  start(r){const th=['grass','desert','snow'][Math.floor(Math.random()*3)];const walls=th==='desert'?G.blocks(W,H,46,50,150):th==='snow'?thin():G.blocks(W,H,30,70,230);
   const g=r.G={th,walls,crates:[],shells:[],pw:[],sid:1,wid:1,t0:Date.now(),zl:[],alive:0};
   // ring schedule
   let x=W/2,y=H/2,rad=1900,t=Date.now()+25000;const steps=[[1300,18,14],[820,18,14],[430,16,10],[150,20,10],[0,25,0]];
   for(const [nr,dur,hold] of steps){const a=R(0,6.283),d=R(0,Math.max(0,rad-nr)*.6);const nx=clamp(x+Math.cos(a)*d,400,W-400),ny=clamp(y+Math.sin(a)*d,400,H-400);g.zl.push({x,y,r:rad,tx:nx,ty:ny,tr:nr,t0:t,t1:t+dur*1000});x=nx;y=ny;rad=nr;t+=dur*1000+hold*1000}
   g.z0={x:W/2,y:H/2,r:1900};
   for(let k=0;k<34;k++){const [cx,cy]=spot(r,40);g.crates.push({i:k,x:Math.round(cx),y:Math.round(cy),hp:40})}
   let ci=0;const used=new Set();for(const p of r.pl.values()){const [px,py]=spot(r,TR+20,W/2,H/2,1150);
    let col=p.col&&COLS.includes(p.col)&&!used.has(p.col)?p.col:COLS.find(c=>!used.has(c))||COLS[ci%12];used.add(col);ci++;
    Object.assign(p,{x:px,y:py,a:R(0,6.283),ta:0,hp:100,sh:0,cd:1,alive:!p.spec,kills:0,place:0,tri:0,spd:0,mega:0,vx:0,vy:0,mx:0,my:0,fire:false,col,hit:0});if(p.alive)g.alive++}},
  map(r){return{W,H,th:r.G.th,walls:r.G.walls,crates:r.G.crates.map(c=>[c.i,c.x,c.y]),cols:COLS}},
  zone(r,now){const g=r.G;let z=g.z0;for(const q of g.zl){if(now<q.t0)break;z=zoneAt(q,now)}return z},
  input(r,p,m){p.mx=clamp(+m.mx||0,-1,1);p.my=clamp(+m.my||0,-1,1);if(Number.isFinite(+m.a))p.ta=+m.a;p.fire=!!m.f},
  takeBot(r,p){return false},
  drop(r,p,A){if(p.alive){kill(r,p,null,A)}return'gone'},
  bot(r,p,dt,A){if(!p.alive)return;const now=Date.now();const g=r.G;
   if(!p.th||now>p.th){p.th=now+R(180,300);const z=S.zone(r,now);
    let tgt=null,bd=620;for(const o of r.pl.values()){if(o===p||!o.alive)continue;const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd&&G.los(p.x,p.y,o.x,o.y,g.walls,24)){bd=d;tgt=o}}
    let gx=null,gy=null,cr=null;p.fire=false;
    const dz=Math.hypot(p.x-z.x,p.y-z.y);
    if(dz>z.r-120){gx=z.x;gy=z.y}
    if(tgt){const lead=bd/SHELL*(.4+p.skill*.6);const ax=tgt.x+tgt.vx*lead,ay=tgt.y+tgt.vy*lead;p.ta=Math.atan2(ay-p.y,ax-p.x)+R(-.3,.3)*(1.25-p.skill);p.fire=Math.random()<.35+p.skill*.35;
     if(gx==null){const side=p.side||(p.side=Math.random()<.5?1:-1);if(Math.random()<.08)p.side=-side;const ang=Math.atan2(tgt.y-p.y,tgt.x-p.x)+Math.PI/2*side;const want=bd>420?.6:bd<250?-.6:0;
      gx=p.x+Math.cos(ang)*150+Math.cos(ang-Math.PI/2*side)*want*150;gy=p.y+Math.sin(ang)*150+Math.sin(ang-Math.PI/2*side)*want*150;if(p.hp<35&&bd<400){gx=p.x-(tgt.x-p.x);gy=p.y-(tgt.y-p.y)}}}
    else{let best=null,bv=1e9;for(const w of g.pw){const d=Math.hypot(w.x-p.x,w.y-p.y);if(d<600&&d<bv&&Math.hypot(w.x-z.x,w.y-z.y)<z.r-60){bv=d;best=w}}
     if(best&&gx==null){gx=best.x;gy=best.y}
     else{let cd=450;for(const c of g.crates){if(c.hp<=0)continue;const d=Math.hypot(c.x-p.x,c.y-p.y);if(d<cd&&G.los(p.x,p.y,c.x,c.y,g.walls,24)){cd=d;cr=c}}
      if(cr){p.ta=Math.atan2(cr.y-p.y,cr.x-p.x);p.fire=true;if(gx==null&&cd>200){gx=cr.x;gy=cr.y}}}
     if(gx==null){if(!p.wp||Math.hypot(p.wp[0]-p.x,p.wp[1]-p.y)<80||Math.random()<.02)p.wp=spot(r,40,z.x,z.y,Math.max(100,z.r*.7));gx=p.wp[0];gy=p.wp[1];if(!cr&&!tgt)p.ta=Math.atan2(gy-p.y,gx-p.x)}}
    // steer with feelers
    const da=Math.atan2(gy-p.y,gx-p.x);let ba=da,bs=-1e9;for(const o of [0,.4,-.4,.8,-.8,1.3,-1.3,2,-2,3.1]){const a=da+o;let sc=-Math.abs(o)*10;for(const L of [40,80,120]){if(!free(r,p.x+Math.cos(a)*L,p.y+Math.sin(a)*L,TR-4)){sc-=400/L*10;break}}if(sc>bs){bs=sc;ba=a}}
    p.mx=Math.cos(ba);p.my=Math.sin(ba);if(Math.hypot(gx-p.x,gy-p.y)<30){p.mx=p.my=0}}},
  step(r,dt,A){const g=r.G,now=Date.now();const z=S.zone(r,now);g.zc=z;
   for(const p of r.pl.values()){if(!p.alive)continue;const sp=(now<p.spd?SPD*1.45:SPD);const ox=p.x,oy=p.y;
    if(p.mx||p.my){const ta=Math.atan2(p.my,p.mx);p.a+=clamp(G.angD(p.a,ta),-7*dt,7*dt);const al=Math.max(.35,Math.cos(G.angD(p.a,ta)));p.x+=p.mx*sp*dt*al;p.y+=p.my*sp*dt*al}
    p.x=clamp(p.x,TR,W-TR);p.y=clamp(p.y,TR,H-TR);G.pushOut(p,TR,g.walls);for(const c of g.crates)if(c.hp>0){const dx=p.x-c.x,dy=p.y-c.y,d=Math.hypot(dx,dy);if(d<TR+24&&d>0){p.x=c.x+dx/d*(TR+24);p.y=c.y+dy/d*(TR+24)}}
    for(const o of r.pl.values()){if(o===p||!o.alive)continue;const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy);if(d<TR*2&&d>0){const push=(TR*2-d)/2;p.x+=dx/d*push;p.y+=dy/d*push;o.x-=dx/d*push;o.y-=dy/d*push}}
    p.vx=(p.x-ox)/dt;p.vy=(p.y-oy)/dt;
    p.cd-=dt;if(p.fire&&p.cd<=0&&g.shells.filter(s=>s.o===p.i).length<5){p.cd=.55;const mega=p.mega>0;if(mega)p.mega--;const n=now<p.tri?3:1;
     for(let k=0;k<n;k++){const a=p.ta+(k-(n-1)/2)*.2;g.shells.push({i:g.sid++,x:p.x+Math.cos(a)*34,y:p.y+Math.sin(a)*34,vx:Math.cos(a)*SHELL,vy:Math.sin(a)*SHELL,b:mega?1:2,life:2.4,o:p.i,dmg:mega?55:22,r:mega?9:5,t:0})}
     A.fx(r,{k:'fire',i:p.i,x:Math.round(p.x),y:Math.round(p.y),a:G.r1(p.ta),m:mega?1:0})}
    // zone
    if(Math.hypot(p.x-z.x,p.y-z.y)>z.r){p.zt=(p.zt||0)+dt;hurt(r,p,(8+Math.min(20,p.zt*1.2))*dt,null,A,true)}else p.zt=0;
    for(let k=g.pw.length-1;k>=0;k--){const w=g.pw[k];if(Math.hypot(w.x-p.x,w.y-p.y)<TR+18){g.pw.splice(k,1);take(r,p,w.k,A)}}}
   // shells
   for(let k=g.shells.length-1;k>=0;k--){const s=g.shells[k];s.life-=dt;s.t+=dt;let dead=s.life<=0;
    for(let sub=0;sub<2&&!dead;sub++){const sx=s.vx*dt/2,sy=s.vy*dt/2;
     s.x+=sx;if(s.x<0||s.x>W||g.walls.some(q=>G.inRect(s.x,s.y,q,s.r))){s.x-=sx;s.vx=-s.vx;s.b--;A.fx(r,{k:'bnc',x:Math.round(s.x),y:Math.round(s.y)})}
     s.y+=sy;if(s.y<0||s.y>H||g.walls.some(q=>G.inRect(s.x,s.y,q,s.r))){s.y-=sy;s.vy=-s.vy;s.b--;A.fx(r,{k:'bnc',x:Math.round(s.x),y:Math.round(s.y)})}
     if(s.b<0){dead=true;break}
     for(const c of g.crates){if(c.hp>0&&Math.hypot(c.x-s.x,c.y-s.y)<24+s.r){c.hp-=s.dmg;dead=true;if(c.hp<=0){A.fx(r,{k:'crate',x:c.x,y:c.y});g.pw.push({i:g.wid++,x:c.x,y:c.y,k:PW[Math.floor(R(0,PW.length))]})}break}}
     if(dead)break;
     for(const p of r.pl.values()){if(!p.alive)continue;if(p.i===s.o&&s.t<.3)continue;if(Math.hypot(p.x-s.x,p.y-s.y)<TR+s.r){hurt(r,p,s.dmg,r.pl.get(s.o),A);A.fx(r,{k:'hit',x:Math.round(s.x),y:Math.round(s.y)});dead=true;break}}}
    if(dead)g.shells.splice(k,1)}
   for(let k=g.shells.length-1;k>=0;k--){const s=g.shells[k];for(let j=k-1;j>=0;j--){const o=g.shells[j];if(o.o!==s.o&&Math.hypot(o.x-s.x,o.y-s.y)<s.r+o.r){A.fx(r,{k:'bnc',x:Math.round(s.x),y:Math.round(s.y)});g.shells.splice(k,1);g.shells.splice(j,1);k--;break}}}
   if(r.t%120===0&&g.pw.length<14){const [x,y]=spot(r,30,z.x,z.y,Math.max(60,z.r*.8));g.pw.push({i:g.wid++,x:Math.round(x),y:Math.round(y),k:PW[Math.floor(R(0,PW.length))]})}
   const al=[...r.pl.values()].filter(p=>p.alive);if(al.length<=1&&!r.res&&r.t>10){if(al[0])al[0].place=1;r.res=res(r)}},
  devKill(r,A){for(const p of r.pl.values())if(p.bot&&p.alive)kill(r,p,null,A)},
  devWin(r,me,A){for(const p of r.pl.values())if(p!==me&&p.alive)kill(r,p,me,A)},
  timeUp(r){const al=[...r.pl.values()].filter(p=>p.alive).sort((a,b)=>b.hp-a.hp);al.forEach((p,k)=>p.place=k+1);return res(r)},
  view(r,me){const g=r.G,now=Date.now();const z=g.zc||S.zone(r,now);let nz=null;for(const q of g.zl){if(now<q.t1){nz={x:Math.round(q.tx),y:Math.round(q.ty),r:Math.round(q.tr),in:Math.max(0,Math.round((q.t0-now)/1000)),sh:now>=q.t0?1:0};break}}
   return{tk:[...r.pl.values()].filter(p=>p.alive).map(p=>({i:p.i,x:Math.round(p.x),y:Math.round(p.y),a:G.r1(p.a)/1,ta:Math.round(p.ta*100)/100,hp:Math.round(p.hp),sh:Math.round(p.sh),c:p.col,n:p.name,k:p.ck||'',f:(now<p.tri?'t':'')+(now<p.spd?'s':'')+(p.mega>0?'m':'')})),
    sh:g.shells.map(s=>({i:s.i,x:Math.round(s.x),y:Math.round(s.y),r:s.r})),cr:g.crates.filter(c=>c.hp>0).map(c=>c.i),pw:g.pw.map(w=>[w.i,w.x,w.y,w.k]),
    z:{x:Math.round(z.x),y:Math.round(z.y),r:Math.round(z.r)},nz,al:g.alive,me:me?{al:me.alive?1:0,k:me.kills,hp:Math.round(me.hp||0),t:Math.max(0,Math.ceil(((me.tri||0)-now)/1000)),s:Math.max(0,Math.ceil(((me.spd||0)-now)/1000)),m:me.mega||0,sp:me.spec?1:0,pl:me.place}:null}}};
 function thin(){const out=[];for(let k=0;k<400&&out.length<34;k++){const hz=Math.random()<.5,len=Math.round(G.R(180,420)/10)*10,t=34;const x=Math.round(G.R(80,W-80-(hz?len:t))),y=Math.round(G.R(80,H-80-(hz?t:len)));const q=hz?[x,y,len,t]:[x,y,t,len];
   if(out.some(o=>q[0]<o[0]+o[2]+90&&q[0]+q[2]+90>o[0]&&q[1]<o[1]+o[3]+90&&q[1]+q[3]+90>o[1]))continue;out.push(q)}return out}
 function take(r,p,k,A){const now=Date.now();if(k==='tri')p.tri=now+10000;else if(k==='spd')p.spd=now+9000;else if(k==='shd')p.sh=60;else if(k==='hp')p.hp=Math.min(100,p.hp+50);else if(k==='mega')p.mega=3;A.fx(r,{k:'pw',i:p.i,w:k,x:Math.round(p.x),y:Math.round(p.y)})}
 function hurt(r,p,d,by,A,zone){if(!p.alive||p.god)return;if(p.sh>0&&!zone){const a=Math.min(p.sh,d);p.sh-=a;d-=a}p.hp-=d;if(p.hp<=0)kill(r,p,by,A,zone)}
 function kill(r,p,by,A,zone){const g=r.G;p.alive=false;p.place=g.alive;g.alive--;if(by&&by!==p)by.kills++;
  A.feed(r,zone?p.name+' was caught by the ring':by&&by!==p?by.name+' 💥 '+p.name:p.name+' hit their own shell 🙃');A.fx(r,{k:'boom',x:Math.round(p.x),y:Math.round(p.y),i:p.i,by:by?by.i:0});
  if(Math.random()<.6)g.pw.push({i:g.wid++,x:Math.round(p.x),y:Math.round(p.y),k:'hp'})}
 function res(r){const rk=[...r.pl.values()].filter(p=>p.place).sort((a,b)=>a.place-b.place).map(p=>({i:p.i,n:p.name,pl:p.place,k:p.kills,b:p.bot?1:0}));const n=rk.length;
  for(const x of rk)x.sc=x.k*100+(n-x.pl)*20+(x.pl===1?500:0);return{rk,win:rk[0]?rk[0].n:'',n}}
 return G.make(X,S)};
