'use strict';
// GEM RUSH — 3v3 hero arena. Gems pop from the mine; a team holding 10 for 15 s wins. Go down and you drop them. (kind 'gemr')
const G=require('./io-arena.js');const {R,clamp}=G;
module.exports=function(X){
 const W=1800,H=1200,PR=22,WIN=10,HOLD=15,RESP=4;
 const HERO={blaster:{hp:110,sp:235,rl:1.1,rng:620,opt:430},brawler:{hp:170,sp:245,rl:1.15,rng:300,opt:150},sniper:{hp:80,sp:220,rl:1.6,rng:950,opt:680},slinger:{hp:100,sp:240,rl:1.0,rng:720,opt:480}};
 const HK=Object.keys(HERO);
 const base=t=>t===0?{x:110,y:H/2}:{x:W-110,y:H/2};
 function free(r,x,y,rad){if(x<rad||y<rad||x>W-rad||y>H-rad)return false;for(const q of r.G.walls)if(G.inRect(x,y,q,rad))return false;return true}
 const S={kind:'gemr',pre:'g',tick:50,snapEvery:2,maxH:6,min:2,waitMs:8000,maxMs:180000,endMs:9000,
  names:['Sparky','Blitz','Rex','Nova','Pip','Fang','Jinx','Moxie','Tank','Zippy','Echo','Comet'],
  size:()=>6,
  botCos:()=>({sk:Math.random()<.55?['cap','cat','bandana','ninja','robot','shades','crown'][Math.floor(Math.random()*7)]:'def',tr:Math.random()<.3?['sparkle','star','fire','heart'][Math.floor(Math.random()*4)]:''}),
  start(r){const g=r.G={st:Math.random()<.5?'mine':'jungle',walls:[],gems:[],bul:[],gid:1,bid:1,spawnT:3,cd:-1,cdT:0,score:[0,0],t0:Date.now()};
   // point-symmetric walls
   const half=G.blocks(W/2-40,H,g.st==='jungle'?11:7,g.st==='jungle'?40:50,g.st==='jungle'?120:170,q=>Math.hypot(q[0]+q[2]/2-W/2,q[1]+q[3]/2-H/2)>300&&!(q[0]<260&&Math.abs(q[1]+q[3]/2-H/2)<260));
   for(const q of half){g.walls.push(q);g.walls.push([W-q[0]-q[2],H-q[1]-q[3],q[2],q[3]])}
   g.walls.push([W/2-140,H/2-240,280,36],[W/2-140,H/2+204,280,36]);
   const ps=[...r.pl.values()];const hum=ps.filter(p=>!p.bot),bots=ps.filter(p=>p.bot);let k=0;const c=[0,0];
   for(const p of hum){p.team=(k++)%2;c[p.team]++}for(const p of bots){p.team=c[0]<=c[1]?0:1;c[p.team]++}
   for(const p of ps){if(p.bot&&!p.opt.hero)p.opt={hero:HK[Math.floor(R(0,HK.length))]};spawn(r,p);p.kills=0;p.gt=0}},
  map(r){return{W,H,st:r.G.st,walls:r.G.walls}},
  opt(r,p,o){if(HK.includes(o.hero)){p.opt.hero=o.hero;if(r.state==='play'&&p.alive&&r.G&&Date.now()-p.sp0<4000){const gm=p.gems;spawn(r,p);p.gems=gm}}},
  takeBot:()=>true,
  onJoin(r,p){if(r.state==='play'&&p&&p.x==null){p.team=[0,1].sort((a,b)=>cnt(r,a)-cnt(r,b))[0];spawn(r,p);p.kills=0;p.gt=0}},
  drop(r,p,A){return'bot'},
  input(r,p,m){p.mx=clamp(+m.mx||0,-1,1);p.my=clamp(+m.my||0,-1,1);if(Number.isFinite(+m.a))p.a=+m.a;p.f=!!m.f;
   if(m.fs!==undefined&&m.fs!==p.fs){if(p.fs!==undefined)p.fq=1;p.fs=m.fs}if(m.ss!==undefined&&m.ss!==p.ss){if(p.ss!==undefined)p.sq=1;p.ss=m.ss}},
  bot(r,p,dt,A){if(!p.alive)return;const now=Date.now(),g=r.G,h=HERO[p.hk];
   if(!p.th||now>p.th){p.th=now+R(150,260);let tgt=null,bd=1e9;for(const o of r.pl.values()){if(!o.alive||o.team===p.team)continue;const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd&&G.los(p.x,p.y,o.x,o.y,g.walls,20)){bd=d;tgt=o}}
    let gx,gy;const mine=g.score[p.team],theirs=g.score[1-p.team];const b=base(p.team);
    const lowGo=(p.gems>=3&&p.hp<p.mh*.45)||(g.cd>=0&&g.cdTeam===p.team&&p.gems>=2&&p.hp<p.mh*.7);
    let gem=null,gd=1e9;for(const q of g.gems){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<gd){gd=d;gem=q}}
    if(lowGo){gx=b.x+R(-60,60);gy=b.y+R(-120,120)}
    else if(tgt&&bd<h.rng*1.3){const side=p.side||(p.side=Math.random()<.5?1:-1);if(Math.random()<.06)p.side=-side;const to=Math.atan2(tgt.y-p.y,tgt.x-p.x);const want=bd>h.opt?1:bd<h.opt*.7?-1:0;
     gx=p.x+Math.cos(to)*want*120+Math.cos(to+Math.PI/2*side)*90;gy=p.y+Math.sin(to)*want*120+Math.sin(to+Math.PI/2*side)*90;if(gem&&gd<160){gx=gem.x;gy=gem.y}}
    else if(gem&&(gd<700||p.skill>.5)){gx=gem.x;gy=gem.y}
    else{gx=W/2+(p.team?150:-150);gy=H/2+R(-200,200)}
    // shoot
    if(tgt&&bd<h.rng*.95){const lead=bd/(p.hk==='sniper'?1400:850);p.a=Math.atan2(tgt.y+(tgt.vy||0)*lead-p.y,tgt.x+(tgt.vx||0)*lead-p.x)+R(-.15,.15)*(1.2-p.skill);if(p.am>=1&&Math.random()<.5+p.skill*.4)p.fq=1;
     if(p.sc>=100&&bd<(p.hk==='brawler'?320:h.rng)&&Math.random()<.5)p.sq=1}
    const da=Math.atan2(gy-p.y,gx-p.x);let ba=da,bs=-1e9;for(const o of [0,.4,-.4,.8,-.8,1.3,-1.3,2,-2]){const a=da+o;let sc=-Math.abs(o)*10;for(const L of [30,60,95]){if(!free(r,p.x+Math.cos(a)*L,p.y+Math.sin(a)*L,PR-2)){sc-=400/L*10;break}}if(sc>bs){bs=sc;ba=a}}
    if(Math.hypot(gx-p.x,gy-p.y)<20){p.mx=p.my=0}else{p.mx=Math.cos(ba);p.my=Math.sin(ba)}}},
  step(r,dt,A){const g=r.G,now=Date.now();
   g.spawnT-=dt;if(g.spawnT<=0&&g.gems.length<30){g.spawnT=6;const a=R(0,6.283),d=R(60,170);g.gems.push({i:g.gid++,x:Math.round(W/2+Math.cos(a)*d),y:Math.round(H/2+Math.sin(a)*d)});A.fx(r,{k:'mine'})}
   for(const p of r.pl.values()){if(!p.alive){if(p.x!=null&&now>=p.rT)spawn(r,p,A);continue}const h=HERO[p.hk];
    const ox=p.x,oy=p.y;let sp=h.sp;if(p.dash>0){p.dash-=dt;p.x+=Math.cos(p.da)*900*dt;p.y+=Math.sin(p.da)*900*dt;for(const o of r.pl.values()){if(!o.alive||o.team===p.team||p.dhit.has(o.i))continue;if(Math.hypot(o.x-p.x,o.y-p.y)<PR*2+6){p.dhit.add(o.i);hurt(r,o,48,p,A);o.x+=Math.cos(p.da)*70;o.y+=Math.sin(p.da)*70;G.pushOut(o,PR,g.walls)}}}
    else{p.x+=p.mx*sp*dt;p.y+=p.my*sp*dt}
    p.x=clamp(p.x,PR,W-PR);p.y=clamp(p.y,PR,H-PR);G.pushOut(p,PR,g.walls);p.vx=(p.x-ox)/dt;p.vy=(p.y-oy)/dt;
    p.am=Math.min(3,p.am+dt/h.rl);p.fcd-=dt;if((p.f||p.fq)&&p.fcd<=0&&p.am>=1){p.am-=1;p.fcd=.3;shoot(r,p,A)}p.fq=0;
    if(p.sq&&p.sc>=100){p.sc=0;superA(r,p,A)}p.sq=0;
    if(now-p.hurtT>3000&&p.hp<p.mh)p.hp=Math.min(p.mh,p.hp+p.mh*.13*dt);
    for(let k=g.gems.length-1;k>=0;k--){const q=g.gems[k];if(Math.hypot(q.x-p.x,q.y-p.y)<PR+14){g.gems.splice(k,1);p.gems++;p.gt++;A.fx(r,{k:'gem',i:p.i})}}}
   // bullets
   const blk=(x,y)=>x<0||y<0||x>W||y>H||g.walls.some(q=>G.inRect(x,y,q));
   for(let k=g.bul.length-1;k>=0;k--){const b=g.bul[k];const st=Math.hypot(b.vx,b.vy)*dt,n=Math.ceil(st/16);let dead=false;
    for(let s=0;s<n&&!dead;s++){b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;b.d-=st/n;if(b.d<=0){dead=true;if(b.k==='rkt')boom(r,b,A);break}
     if(b.bn>0&&blk(b.x,b.y)){const px=b.x-b.vx*dt/n,py=b.y-b.vy*dt/n;const hx=blk(b.x,py),hy=blk(px,b.y);if(hx)b.vx=-b.vx;if(hy)b.vy=-b.vy;if(!hx&&!hy){b.vx=-b.vx;b.vy=-b.vy}b.x=px;b.y=py;b.bn--;A.fx(r,{k:'wall',x:Math.round(b.x),y:Math.round(b.y)});continue}
     if(b.x<0||b.y<0||b.x>W||b.y>H||g.walls.some(q=>G.inRect(b.x,b.y,q))){dead=true;if(b.k==='rkt')boom(r,b,A);else A.fx(r,{k:'wall',x:Math.round(b.x),y:Math.round(b.y)});break}
     for(const p of r.pl.values()){if(!p.alive||p.team===b.t||(b.hit&&b.hit.has(p.i)))continue;if(Math.hypot(p.x-b.x,p.y-b.y)<PR+b.r){if(b.k==='rkt'){boom(r,b,A);dead=true;break}hurt(r,p,b.dmg,r.pl.get(b.o),A);A.fx(r,{k:'hit',x:Math.round(b.x),y:Math.round(b.y)});if(b.k==='beam'){b.hit.add(p.i)}else{dead=true;break}}}}
    if(dead)g.bul.splice(k,1)}
   // team gems + countdown
   g.score=[0,1].map(t=>[...r.pl.values()].filter(p=>p.team===t&&p.alive).reduce((s,p)=>s+p.gems,0));
   const lead=g.score[0]>=WIN&&g.score[0]>g.score[1]?0:g.score[1]>=WIN&&g.score[1]>g.score[0]?1:-1;
   if(lead>=0){if(g.cdTeam!==lead||g.cd<0){g.cdTeam=lead;g.cd=HOLD;A.fx(r,{k:'cd',t:lead})}g.cd-=dt;if(g.cd<=0&&!r.res)r.res=res(r,lead)}else if(g.cd>=0){g.cd=-1;g.cdTeam=-1;A.fx(r,{k:'cdx'})}},
  devKill(r,A){for(const p of r.pl.values())if(p.bot&&p.alive)hurt(r,p,9999,null,A)},
  devWin(r,me,A){r.res=res(r,me.team)},
  timeUp(r){const g=r.G;return res(r,g.score[0]>g.score[1]?0:g.score[1]>g.score[0]?1:-1)},
  view(r,me){const g=r.G,now=Date.now();
   return{p:[...r.pl.values()].filter(p=>p.x!=null).map(p=>({i:p.i,x:Math.round(p.x),y:Math.round(p.y),a:Math.round((p.a||0)*100)/100,hp:Math.round(p.hp),mh:p.mh,t:p.team,h:p.hk,g:p.gems,n:p.name,al:p.alive?1:0,sc:p.sc>=100?1:0,ds:p.dash>0?1:0,k:p.ck||''})),
    b:g.bul.map(b=>({i:b.i,x:Math.round(b.x),y:Math.round(b.y),t:b.t,k:b.k})),gm:g.gems.map(q=>[q.i,q.x,q.y]),s:g.score,cd:g.cd>=0?Math.ceil(g.cd):-1,ct:g.cdTeam,tl:Math.max(0,Math.ceil((S.maxMs-(now-r.t0))/1000)),
    me:me?{am:Math.round((me.am||0)*100)/100,sc:Math.round(me.sc||0),rs:me.alive?0:Math.max(0,Math.ceil(((me.rT||0)-now)/1000)),t:me.team,sp:me.spec?1:0,h:me.opt.hero}:null}}};
 const cnt=(r,t)=>[...r.pl.values()].filter(p=>p.team===t&&!p.spec).length;
 function spawn(r,p,A){p.hk=HERO[p.opt.hero]?p.opt.hero:'blaster';const h=HERO[p.hk];const b=base(p.team);let x=b.x,y=b.y;for(let k=0;k<30;k++){x=b.x+R(-50,50);y=b.y+R(-160,160);if(free(r,x,y,PR+4))break}
  Object.assign(p,{x,y,hp:h.hp,mh:h.hp,alive:!p.spec,am:3,fcd:0,sc:p.sc||0,gems:0,mx:0,my:0,f:false,a:p.team?Math.PI:0,dash:0,hurtT:0,sp0:Date.now()})}
 function shoot(r,p,A){const g=r.G,a=p.a,hk=p.hk;const add=(an,sp,d,dmg,k,rr)=>g.bul.push({i:g.bid++,x:p.x+Math.cos(an)*26,y:p.y+Math.sin(an)*26,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,d,dmg,t:p.team,o:p.i,k,r:rr||6});
  if(hk==='blaster'){for(let k=0;k<3;k++)add(a+(k-1)*.09,900,620,14,'b')}else if(hk==='brawler'){for(let k=0;k<6;k++)add(a+(k-2.5)*.11,760,300,10,'p',7)}else if(hk==='slinger'){add(a,950,720,30,'st',7);g.bul[g.bul.length-1].bn=1}else add(a,1500,950,40,'s',5);
  A.fx(r,{k:'shot',i:p.i,h:hk})}
 function superA(r,p,A){const g=r.G,a=p.a,hk=p.hk;
  if(hk==='blaster'){for(let k=0;k<5;k++){const an=a+(k-2)*.14;g.bul.push({i:g.bid++,x:p.x,y:p.y,vx:Math.cos(an)*700,vy:Math.sin(an)*700,d:520+k%2*60,dmg:34,t:p.team,o:p.i,k:'rkt',r:9})}}
  else if(hk==='brawler'){p.dash=.42;p.da=a;p.dhit=new Set()}
  else if(hk==='slinger'){for(let k=0;k<7;k++){const an=a+(k-3)*.08;g.bul.push({i:g.bid++,x:p.x+Math.cos(an)*26,y:p.y+Math.sin(an)*26,vx:Math.cos(an)*1000,vy:Math.sin(an)*1000,d:760,dmg:22,t:p.team,o:p.i,k:'st',r:7,bn:2})}}
  else g.bul.push({i:g.bid++,x:p.x,y:p.y,vx:Math.cos(a)*1900,vy:Math.sin(a)*1900,d:1300,dmg:80,t:p.team,o:p.i,k:'beam',r:12,hit:new Set()});
  A.fx(r,{k:'super',i:p.i,h:hk,x:Math.round(p.x),y:Math.round(p.y),a:Math.round(a*100)/100})}
 function boom(r,b,A){A.fx(r,{k:'boom',x:Math.round(b.x),y:Math.round(b.y)});for(const p of r.pl.values()){if(!p.alive||p.team===b.t)continue;if(Math.hypot(p.x-b.x,p.y-b.y)<90)hurt(r,p,b.dmg,r.pl.get(b.o),A)}}
 function hurt(r,p,d,by,A){if(!p.alive||p.god)return;p.hp-=d;p.hurtT=Date.now();if(by&&by.team!==p.team)by.sc=Math.min(100,(by.sc||0)+d*(by.hk==='sniper'?.75:by.hk==='brawler'?.55:by.hk==='slinger'?.7:.6));
  if(p.hp<=0){p.alive=false;p.rT=Date.now()+RESP*1000;if(by)by.kills++;const g=r.G;const n=p.gems;p.gems=0;
   for(let k=0;k<n;k++){const a=R(0,6.283),dd=R(20,80);let x=clamp(p.x+Math.cos(a)*dd,20,W-20),y=clamp(p.y+Math.sin(a)*dd,20,H-20);if(!free(r,x,y,8)){x=p.x;y=p.y}g.gems.push({i:g.gid++,x:Math.round(x),y:Math.round(y)})}
   A.feed(r,(by?by.name+' ⚔️ ':'')+p.name+(n?' (dropped '+n+' 💎)':''));A.fx(r,{k:'ko',x:Math.round(p.x),y:Math.round(p.y),i:p.i,by:by?by.i:0,n})}}
 function res(r,win){const g=r.G;const rk=[...r.pl.values()].filter(p=>!p.spec).map(p=>({i:p.i,n:p.name,t:p.team,k:p.kills||0,g:p.gt||0,h:p.hk,b:p.bot?1:0}));
  for(const x of rk)x.sc=x.k*100+x.g*50+(x.t===win?500:0);rk.sort((a,b)=>b.sc-a.sc);return{rk,win,s:g.score}}
 return G.make(X,S)};
