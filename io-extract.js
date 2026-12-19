'use strict';
// GRAB & EXTRACT — smash crates for loot, dodge guards and rival players, reach an open exit to keep your bag. (kind 'extract')
const G=require('./io-arena.js');const {R,clamp}=G;
module.exports=function(X){
 const W=2400,H=2400,PR=20,MATCH=240,OPEN1=55,OPEN2=140,EXT=4;
 const COLS=['#ffd23f','#3fa9ff','#ff6ad5','#2fd47c','#ff8a3d','#b57cff','#3fe0d0','#f4f4f4'];
 const LOOT={coin:[10,30],gem:[70,110],relic:[350,500],med:[0,0]};
 function free(r,x,y,rad){if(x<rad+30||y<rad+30||x>W-rad-30||y>H-rad-30)return false;for(const q of r.G.walls)if(G.inRect(x,y,q,rad))return false;return true}
 function spot(r,rad){for(let k=0;k<300;k++){const x=R(80,W-80),y=R(80,H-80);if(free(r,x,y,rad)&&!r.G.crates.some(c=>Math.hypot(c.x-x,c.y-y)<60))return[x,y]}return[W/2,H/2]}
 function drop(r,x,y,k,v){const g=r.G;let px=x,py=y;for(let t=0;t<8;t++){px=x+R(-40,40);py=y+R(-40,40);if(free(r,px,py,8))break;px=x;py=y}g.loot.push({i:g.lid++,x:Math.round(px),y:Math.round(py),k,v})}
 function lootRoll(){const q=Math.random();if(q<.05)return'relic';if(q<.3)return'gem';if(q<.4)return'med';return'coin'}
 const S={kind:'extract',pre:'e',tick:50,snapEvery:2,maxH:8,min:1,waitMs:8000,maxMs:MATCH*1000+3000,endMs:10000,
  names:['Sneaky Pete','Loot Goblin','Shadow','Magpie','Fox','Nimble Nell','Grabby','Whisper','Penny','Dodger','Raccoon Ray','Swift'],
  size:()=>8,
  botCos:()=>({sk:Math.random()<.55?['ninja','camo','hoodie','astro','robot','santa','gold'][Math.floor(Math.random()*7)]:'def',tr:Math.random()<.25?['ghost','sparkle','star'][Math.floor(Math.random()*3)]:''}),
  start(r){const g=r.G={st:Math.random()<.5?'compound':'warehouse',walls:[],crates:[],loot:[],bul:[],gu:[],pads:[],lid:1,bid:1,t0:Date.now()};
   if(g.st==='warehouse'){for(let y=420;y<H-380;y+=260)for(let x=380;x<W-380;x+=360)if(Math.random()<.82)g.walls.push([x,y,Math.round(R(200,260)/10)*10,34])}
   // compound: room-like wall segments
   for(let k=0;k<400&&g.st==='compound'&&g.walls.length<44;k++){const horiz=Math.random()<.5,len=Math.round(R(120,360)/10)*10,th=30;const x=Math.round(R(150,W-150-(horiz?len:th))),y=Math.round(R(150,H-150-(horiz?th:len)));const q=horiz?[x,y,len,th]:[x,y,th,len];
    if(g.walls.some(o=>q[0]<o[0]+o[2]+90&&q[0]+q[2]+90>o[0]&&q[1]<o[1]+o[3]+90&&q[1]+q[3]+90>o[1]))continue;g.walls.push(q)}
   const pads=[[230,230],[W-230,230],[230,H-230],[W-230,H-230]].sort(()=>Math.random()-.5);for(const [x,y] of pads){g.walls=g.walls.filter(q=>!G.inRect(x,y,q,170));g.pads.push({x,y,open:0})}
   for(let k=0;k<55;k++){const [x,y]=spot(r,34);g.crates.push({i:k,x:Math.round(x),y:Math.round(y),hp:30,big:Math.random()<.15})}
   for(let k=0;k<16;k++){const [x,y]=spot(r,PR+10);g.gu.push({i:1000+k,x,y,a:R(0,6.283),hp:60,al:true,wp:null,cd:1,aggro:0,vx:0,vy:0})}
   const used=new Set();let n=0;for(const p of r.pl.values()){let x,y;for(let k=0;k<200;k++){[x,y]=spot(r,PR+10);if(g.gu.every(q=>Math.hypot(q.x-x,q.y-y)>500)&&[...r.pl.values()].every(o=>o===p||o.x==null||Math.hypot(o.x-x,o.y-y)>500))break}
    let col=p.col&&COLS.includes(p.col)&&!used.has(p.col)?p.col:COLS.find(c=>!used.has(c))||COLS[n%8];used.add(col);n++;
    Object.assign(p,{x,y,a:0,hp:100,alive:!p.spec,out:false,bag:0,items:0,kills:0,cd:0,mag:30,rl:0,col,mx:0,my:0,f:false,et:0,vx:0,vy:0})}},
  map(r){const g=r.G;return{W,H,st:g.st,walls:g.walls,crates:g.crates.map(c=>[c.i,c.x,c.y,c.big?1:0]),pads:g.pads.map(p=>[p.x,p.y])}},
  input(r,p,m){p.mx=clamp(+m.mx||0,-1,1);p.my=clamp(+m.my||0,-1,1);if(Number.isFinite(+m.a))p.a=+m.a;p.f=!!m.f},
  drop(r,p,A){if(p.alive&&!p.out)die(r,p,null,A);return'gone'},
  bot(r,p,dt,A){if(!p.alive||p.out)return;const now=Date.now(),g=r.G,el=(now-g.t0)/1000;
   if(!p.th||now>p.th){p.th=now+R(170,280);
    let tgt=null,bd=470+p.skill*120;for(const q of g.gu){if(!q.al)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd&&G.los(p.x,p.y,q.x,q.y,g.walls,22)){bd=d;tgt=q}}
    for(const o of r.pl.values()){if(o===p||!o.alive||o.out)continue;const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd*(o.hitMe===p.i?1.4:.75)&&G.los(p.x,p.y,o.x,o.y,g.walls,22)){bd=d;tgt=o}}
    let gx=null,gy=null;const open=g.pads.filter(q=>q.open);const leave=open.length&&(p.bag>=150+p.skill*300||el>MATCH-55||p.hp<35&&p.bag>60);
    if(leave){let b=null,bv=1e9;for(const q of open){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bv){bv=d;b=q}}gx=b.x;gy=b.y}
    else{let best=null,bv=1e9;for(const l of g.loot){const d=Math.hypot(l.x-p.x,l.y-p.y)*(l.k==='med'&&p.hp>80?3:1);if(d<bv){bv=d;best=l}}
     for(const c of g.crates){if(c.hp<=0)continue;const d=Math.hypot(c.x-p.x,c.y-p.y)+120;if(d<bv){bv=d;best=c}}
     if(best){gx=best.x;gy=best.y;if(best.hp!=null&&bv-120<150&&!tgt){p.a=Math.atan2(best.y-p.y,best.x-p.x);p.f=true}else if(!tgt)p.f=false}}
    if(tgt){p.a=Math.atan2(tgt.y+(tgt.vy||0)*bd/850*.6-p.y,tgt.x+(tgt.vx||0)*bd/850*.6-p.x)+R(-.12,.12)*(1.3-p.skill);p.f=Math.random()<.6+p.skill*.35;if(!leave&&bd<250){gx=p.x-(tgt.x-p.x);gy=p.y-(tgt.y-p.y)}}
    if(gx==null){if(!p.wp||Math.hypot(p.wp[0]-p.x,p.wp[1]-p.y)<60)p.wp=spot(r,30);gx=p.wp[0];gy=p.wp[1]}
    const da=Math.atan2(gy-p.y,gx-p.x);let ba=da,bs=-1e9;for(const o of [0,.4,-.4,.8,-.8,1.3,-1.3,2,-2,3]){const a=da+o;let sc=-Math.abs(o)*10;for(const L of [30,65,100]){if(!free(r,p.x+Math.cos(a)*L,p.y+Math.sin(a)*L,PR-2)){sc-=400/L*10;break}}if(sc>bs){bs=sc;ba=a}}
    if(Math.hypot(gx-p.x,gy-p.y)<18){p.mx=p.my=0}else{p.mx=Math.cos(ba);p.my=Math.sin(ba)}}},
  step(r,dt,A){const g=r.G,now=Date.now(),el=(now-g.t0)/1000;
   if(el>=OPEN1&&!g.o1){g.o1=1;g.pads[0].open=1;g.pads[1].open=1;A.fx(r,{k:'open'});A.feed(r,'🚁 Two exits are open!')}
   if(el>=OPEN2&&!g.o2){g.o2=1;g.pads[2].open=1;g.pads[3].open=1;A.fx(r,{k:'open'});A.feed(r,'🚁 All exits are open. Hurry!')}
   for(const p of r.pl.values()){if(!p.alive||p.out)continue;const ox=p.x,oy=p.y;const sp=230*(p.f?.8:1);p.x+=p.mx*sp*dt;p.y+=p.my*sp*dt;p.x=clamp(p.x,PR,W-PR);p.y=clamp(p.y,PR,H-PR);G.pushOut(p,PR,g.walls);
    for(const c of g.crates)if(c.hp>0){const dx=p.x-c.x,dy=p.y-c.y,d=Math.hypot(dx,dy),rr=PR+(c.big?28:22);if(d<rr&&d>0){p.x=c.x+dx/d*rr;p.y=c.y+dy/d*rr}}
    p.vx=(p.x-ox)/dt;p.vy=(p.y-oy)/dt;
    p.cd-=dt;if(p.rl>0){p.rl-=dt;if(p.rl<=0)p.mag=30}else if(p.f&&p.cd<=0){p.cd=.12;p.mag--;const a=p.a+R(-.06,.06);g.bul.push({i:g.bid++,x:p.x+Math.cos(a)*24,y:p.y+Math.sin(a)*24,vx:Math.cos(a)*850,vy:Math.sin(a)*850,d:600,dmg:9,o:p.i,g:0});A.fx(r,{k:'shot',i:p.i});if(p.mag<=0)p.rl=1.4}
    for(let k=g.loot.length-1;k>=0;k--){const l=g.loot[k];if(Math.hypot(l.x-p.x,l.y-p.y)<PR+16){if(l.k==='med'){if(p.hp>=100)continue;p.hp=Math.min(100,p.hp+40)}else{p.bag+=l.v;p.items++}g.loot.splice(k,1);A.fx(r,{k:'pick',i:p.i,w:l.k,v:l.v})}}
    const pad=g.pads.find(q=>q.open&&Math.hypot(q.x-p.x,q.y-p.y)<90);if(pad){p.et+=dt;if(p.et>=EXT){p.out=true;A.feed(r,'🚁 '+p.name+' extracted with $'+p.bag+'!');A.fx(r,{k:'ext',i:p.i,x:Math.round(p.x),y:Math.round(p.y),v:p.bag})}}else p.et=Math.max(0,p.et-dt*2)}
   // guards
   for(const q of g.gu){if(!q.al)continue;q.cd-=dt;let tgt=null,bd=480;for(const p of r.pl.values()){if(!p.alive||p.out)continue;const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<(q.aggro>0?700:bd)&&G.los(q.x,q.y,p.x,p.y,g.walls,22)){bd=d;tgt=p}}
    const ox=q.x,oy=q.y;let mx=0,my=0;
    if(tgt){q.aggro=3;const to=Math.atan2(tgt.y-q.y,tgt.x-q.x);q.a=to;if(bd>300){mx=Math.cos(to);my=Math.sin(to)}if(q.cd<=0){q.cd=R(.7,1.1);const a=to+R(-.12,.12);g.bul.push({i:g.bid++,x:q.x+Math.cos(a)*24,y:q.y+Math.sin(a)*24,vx:Math.cos(a)*650,vy:Math.sin(a)*650,d:620,dmg:8,o:q.i,g:1});A.fx(r,{k:'gshot'})}}
    else{q.aggro-=dt;if(!q.wp||Math.hypot(q.wp[0]-q.x,q.wp[1]-q.y)<30||Math.random()<.003){q.wp=[clamp(q.x+R(-400,400),80,W-80),clamp(q.y+R(-400,400),80,H-80)]}const to=Math.atan2(q.wp[1]-q.y,q.wp[0]-q.x);q.a+=G.angD(q.a,to)*.2;mx=Math.cos(q.a)*.45;my=Math.sin(q.a)*.45}
    q.x+=mx*150*dt;q.y+=my*150*dt;q.x=clamp(q.x,PR,W-PR);q.y=clamp(q.y,PR,H-PR);if(G.pushOut(q,PR,g.walls)&&!tgt)q.wp=null;q.vx=(q.x-ox)/dt;q.vy=(q.y-oy)/dt}
   // bullets
   for(let k=g.bul.length-1;k>=0;k--){const b=g.bul[k];let dead=false;for(let s=0;s<3&&!dead;s++){b.x+=b.vx*dt/3;b.y+=b.vy*dt/3;b.d-=Math.hypot(b.vx,b.vy)*dt/3;if(b.d<=0){dead=true;break}
     if(g.walls.some(q=>G.inRect(b.x,b.y,q))||b.x<0||b.y<0||b.x>W||b.y>H){dead=true;A.fx(r,{k:'wall',x:Math.round(b.x),y:Math.round(b.y)});break}
     for(const c of g.crates){if(c.hp>0&&Math.hypot(c.x-b.x,c.y-b.y)<(c.big?28:22)){dead=true;if(!b.g){c.hp-=b.dmg;if(c.hp<=0){const n=c.big?4:Math.floor(R(1,3.99));for(let j=0;j<n;j++){const kk=c.big&&j===0&&Math.random()<.5?'relic':lootRoll();const lv=LOOT[kk];drop(r,c.x,c.y,kk,Math.round(R(lv[0],lv[1])))}A.fx(r,{k:'crate',x:c.x,y:c.y,big:c.big?1:0})}}break}}
     if(dead)break;
     if(!b.g)for(const q of g.gu){if(q.al&&Math.hypot(q.x-b.x,q.y-b.y)<PR+4){q.hp-=b.dmg;q.aggro=3;q.a=Math.atan2(-b.vy,-b.vx);dead=true;A.fx(r,{k:'hit',x:Math.round(b.x),y:Math.round(b.y)});if(q.hp<=0){q.al=false;const by=r.pl.get(b.o);if(by)by.kills++;drop(r,q.x,q.y,'coin',Math.round(R(25,45)));if(Math.random()<.4)drop(r,q.x,q.y,Math.random()<.5?'gem':'med',Math.round(R(70,110)));A.fx(r,{k:'gdown',x:Math.round(q.x),y:Math.round(q.y)})}break}}
     if(dead)break;
     for(const p of r.pl.values()){if(!p.alive||p.out||p.i===b.o)continue;if(Math.hypot(p.x-b.x,p.y-b.y)<PR+4){if(!p.god)p.hp-=b.dmg;if(!b.g)p.hitMe=b.o;dead=true;A.fx(r,{k:'hit',x:Math.round(b.x),y:Math.round(b.y),i:p.i});if(p.hp<=0)die(r,p,b.g?null:r.pl.get(b.o),A);break}}}
    if(dead)g.bul.splice(k,1)}
   const live=[...r.pl.values()].filter(p=>p.alive&&!p.out);if(!r.res&&r.t>10&&!live.some(p=>!p.bot))r.res=res(r);if(!r.res&&!live.length)r.res=res(r)},
  devKill(r,A){for(const q of r.G.gu)q.al=false;for(const p of r.pl.values())if(p.bot&&p.alive&&!p.out)die(r,p,null,A)},
  devWin(r,me,A){me.out=true;A.feed(r,'🚁 '+me.name+' extracted with $'+me.bag+'!')},
  timeUp(r,A){for(const p of r.pl.values())if(p.alive&&!p.out){p.alive=false;p.lost=true}return res(r)},
  view(r,me){const g=r.G,now=Date.now(),el=(now-g.t0)/1000;const cx=me&&me.x!=null?me.x:W/2,cy=me&&me.y!=null?me.y:H/2;
   return{p:[...r.pl.values()].filter(p=>p.alive&&!p.out).map(p=>({i:p.i,x:Math.round(p.x),y:Math.round(p.y),a:Math.round(p.a*100)/100,hp:Math.round(p.hp),n:p.name,c:p.col,k:p.ck||'',bag:p.bag,e:p.et>0?Math.round(p.et/EXT*100):0})),
    gu:g.gu.filter(q=>q.al).map(q=>({i:q.i,x:Math.round(q.x),y:Math.round(q.y),a:Math.round(q.a*100)/100,hp:q.hp,ag:q.aggro>0?1:0})),
    b:g.bul.map(b=>({i:b.i,x:Math.round(b.x),y:Math.round(b.y),g:b.g})),cr:g.crates.filter(c=>c.hp>0).map(c=>c.i),l:g.loot.map(l=>[l.i,l.x,l.y,l.k]),pd:g.pads.map(q=>q.open),
    tl:Math.max(0,Math.ceil(MATCH-el)),no:el<OPEN1?Math.ceil(OPEN1-el):el<OPEN2?Math.ceil(OPEN2-el):-1,in:[...r.pl.values()].filter(p=>p.alive&&!p.out).length,
    me:me?{al:me.alive?1:0,out:me.out?1:0,hp:Math.round(me.hp||0),bag:me.bag||0,it:me.items||0,mag:me.mag,rl:me.rl>0?1:0,k:me.kills||0,sp:me.spec?1:0}:null}}};
 function die(r,p,by,A){p.alive=false;if(by&&by!==p)by.kills++;if(p.bag>0)drop(r,p.x,p.y,'bag',p.bag);p.lostBag=p.bag;p.bag=0;A.feed(r,(by?by.name+' 🔫 ':'💀 ')+p.name+(p.lostBag?' (dropped $'+p.lostBag+')':''));A.fx(r,{k:'die',x:Math.round(p.x),y:Math.round(p.y),i:p.i,by:by?by.i:0})}
 function res(r){const rk=[...r.pl.values()].filter(p=>!p.spec).map(p=>({i:p.i,n:p.name,v:p.out?p.bag:0,lost:p.out?0:(p.lostBag||p.bag||0),x:p.out?1:0,k:p.kills||0,b:p.bot?1:0}));rk.sort((a,b)=>b.v-a.v||b.k-a.k);return{rk}}
 return G.make(X,S)};
