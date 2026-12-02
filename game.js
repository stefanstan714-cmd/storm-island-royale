'use strict';
// Storm Island Royale — server-side game simulation (no dependencies)
const R=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),TAU=Math.PI*2,pick=a=>a[Math.random()*a.length|0];
const CX=1600,CY=1600,ISL=1500,G=96;
const GUNS={
 pistol:{n:'Pistol',dmg:24,rate:.3,spr:.04,spd:1000,rng:700,mag:12,rl:1.1,pel:1,len:18},
 smg:{n:'Buzz SMG',dmg:14,rate:.085,spr:.11,spd:1000,rng:550,mag:30,rl:1.6,pel:1,len:24},
 burst:{n:'Tri-Burst',dmg:19,rate:.42,spr:.03,spd:1150,rng:800,mag:8,rl:1.9,pel:3,stag:1,len:30},
 rifle:{n:'Ranger Rifle',dmg:20,rate:.13,spr:.05,spd:1150,rng:850,mag:25,rl:1.8,pel:1,len:32},
 shotgun:{n:'Thunder Pump',dmg:12,rate:.85,spr:.26,spd:900,rng:380,mag:5,rl:2,pel:8,len:30},
 sniper:{n:'Longshot',dmg:95,rate:1.3,spr:.008,spd:2000,rng:1500,mag:1,rl:2.1,pel:1,len:42},
 rocket:{n:'Boom Tube',dmg:85,rate:1.1,spr:.01,spd:650,rng:900,mag:1,rl:2.4,pel:1,ex:1,len:36}
};
const GK=Object.keys(GUNS),IK=['gun','med','shield','nade','mats'];
const LOOT=['smg','smg','burst','rifle','rifle','shotgun','shotgun','sniper','rocket'];
const RN=['Common','Rare','Epic','Legendary'],RC=['#b8bec6','#4aa3ff','#b56cff','#ffb020'],RM=[1,1.1,1.22,1.35];
const DIFF=[{err:.32,reac:.7,view:480,spd:190},{err:.17,reac:.4,view:620,spd:210},{err:.08,reac:.22,view:760,spd:225}];
const PH=[{r:1050,wait:45,shr:25,dps:1},{r:700,wait:30,shr:20,dps:2},{r:430,wait:25,shr:18,dps:4},{r:230,wait:20,shr:15,dps:7},{r:90,wait:15,shr:12,dps:10},{r:0,wait:10,shr:15,dps:15}];
const NA=['Pickle','Turbo','Mossy','Sneaky','Wobbly','Crispy','Noodle','Biscuit','Pixel','Rusty','Fizzy','Cosmic','Grumpy','Lucky','Zippy','Soggy'];
const NB=['Llama','Taco','Ninja','Badger','Muffin','Goose','Yeti','Otter','Waffle','Gecko','Panda','Nacho','Moose','Bean'];
const BCOLS=['#ff6b6b','#6bcb77','#4d96ff','#c77dff','#ff9f1c','#2ec4b6','#f15bb5','#9b5de5','#00bbf9','#fb5607','#e76f51','#90be6d'];
const PCOLS=['#ffd23f','#ff6b6b','#6bcb77','#4d96ff','#c77dff','#ff9f1c','#2ec4b6','#f15bb5','#ffffff','#00bbf9','#fb5607','#a0e426'];
const BUILDS=['wall','floor','ramp','box'];
const inRect=(x,y,r,m)=>x>r.x-m&&x<r.x+r.w+m&&y>r.y-m&&y<r.y+r.h+m;
const blocks=w=>!(w.kind=='door'&&w.open);
const num=(v,d)=>typeof v=='number'&&isFinite(v)?v:d;

function createGame(opt){
 const D=DIFF[opt.diff]||DIFF[1],TS={solo:1,duos:2,squads:4}[opt.mode]||1;
 let ents=[],obs=[],walls=[],pads=[],bullets=[],nades=[],items=[],chests=[],houses=[],bushes=[],vends=[],jumps=[],drops=[],storm,time=0,skyT=6,blimp,ev=[],over=false,overAt=0,rosterDirty=false;
 const dirty={w:1,p:1,i:1,c:1,o:1};
 const byId=new Map();

 function freeSpot(r,tries){for(let i=0;i<tries;i++){const a=R(0,TAU),d=Math.sqrt(Math.random())*(ISL-r-60),x=CX+Math.cos(a)*d,y=CY+Math.sin(a)*d;
  if(obs.every(o=>(o.x-x)**2+(o.y-y)**2>(o.r+r+26)**2)&&chests.every(c=>(c.x-x)**2+(c.y-y)**2>(r+40)**2)&&houses.every(h=>!inRect(x,y,h,r+30))&&vends.every(v=>(v.x-x)**2+(v.y-y)**2>(r+50)**2)&&jumps.every(v=>(v.x-x)**2+(v.y-y)**2>(r+50)**2))return{x,y}}return null}
 function gunItem(x,y,lo,hi){const g=pick(LOOT),rar=Math.min(3,lo+Math.floor(Math.random()*(hi-lo+1)));return{x,y,k:'gun',g,rar,mag:GUNS[g].mag}}
 function randItem(x,y){const r=Math.random();if(r<.42)return gunItem(x,y,0,Math.random()<.6?0:1);if(r<.58)return{x,y,k:'shield'};if(r<.72)return{x,y,k:'med'};if(r<.84)return{x,y,k:'nade',n:2};return{x,y,k:'mats',n:30}}
 function wallEdge(cx,cy,dx,dy){return dx?{x:(dx>0?cx+1:cx)*G-6,y:cy*G,w:12,h:G}:{x:cx*G,y:(dy>0?cy+1:cy)*G-6,w:G,h:12}}
 function gen(){
  for(let t=0;houses.length<9&&t<300;t++){const w=3+(Math.random()*2|0),h=2+(Math.random()*2|0),a=R(0,TAU),d=Math.sqrt(Math.random())*(ISL-420),cx=Math.floor((CX+Math.cos(a)*d)/G),cy=Math.floor((CY+Math.sin(a)*d)/G);
   const r={x:cx*G,y:cy*G,w:w*G,h:h*G};if(houses.some(o=>r.x<o.x+o.w+G*1.5&&r.x+r.w>o.x-G*1.5&&r.y<o.y+o.h+G*1.5&&r.y+r.h>o.y-G*1.5))continue;
   houses.push(r);const ds=pick(['t','b','l','r']),di=ds=='t'||ds=='b'?Math.random()*w|0:Math.random()*h|0;
   const add=(e,door)=>walls.push({...e,hp:door?250:400,max:door?250:400,kind:door?'door':'house',open:false});
   for(let i=0;i<w;i++){add(wallEdge(cx+i,cy,0,-1),ds=='t'&&di==i);add(wallEdge(cx+i,cy+h-1,0,1),ds=='b'&&di==i)}
   for(let j=0;j<h;j++){add(wallEdge(cx,cy+j,-1,0),ds=='l'&&di==j);add(wallEdge(cx+w-1,cy+j,1,0),ds=='r'&&di==j)}
   chests.push({x:r.x+r.w/2,y:r.y+r.h/2,open:false});items.push(randItem(r.x+R(30,r.w-30),r.y+R(30,r.h-30)))}
  for(let i=0;i<6;i++){const p=freeSpot(24,80);if(p)vends.push({x:p.x,y:p.y})}
  for(let i=0;i<7;i++){const p=freeSpot(24,80);if(p)jumps.push({x:p.x,y:p.y})}
  for(let i=0;i<190;i++){const t=Math.random()<.7?'tree':'rock',r=t=='tree'?R(22,36):R(22,40),p=freeSpot(r,60);if(p)obs.push({x:p.x,y:p.y,r,t,hp:100,max:100})}
  for(let i=0;i<45;i++){const p=freeSpot(24,80);if(p&&chests.every(c=>Math.hypot(c.x-p.x,c.y-p.y)>140))chests.push({x:p.x,y:p.y,open:false})}
  for(let i=0;i<50;i++){const p=freeSpot(14,60);if(p)items.push(randItem(p.x,p.y))}
  for(let i=0;i<45;i++){const p=freeSpot(30,40);if(p)bushes.push({x:p.x,y:p.y,r:R(30,42),s:Math.random()*9})}
 }
 function mkEnt(name,col,bot,x,y,id,team){return{i:ents.length,id,team,mate:null,x,y,r:16,hp:100,sh:0,ang:R(0,TAU),slots:['pistol',null,null],mags:[12,0,0],rars:[0,0,0],cur:0,cool:0,rl:0,mats:bot?40:30,nades:1,alive:true,kills:0,bot,name,col,hit:0,sw:0,bcd:0,ncd:0,el:false,alt:1,fly:0,fvx:0,fvy:0,tx:x,ty:y,bush:false,place:0,
  inp:{mx:0,my:0,ang:0,fire:0,sp:0,b:null,ax:0},ai:{t:R(0,.5),st:0,strafe:1,wx:x,wy:y,wt:0,lx:x,ly:y,sk:1,uns:0,ux:0,uy:0,tgt:null,goal:null}}}

 // ----- setup -----
 gen();
 {const a=R(0,TAU),dx=Math.cos(a),dy=Math.sin(a);blimp={a,dx,dy};
  const spot=()=>{const t=R(-1300,1300),o=R(-120,120);return[CX+dx*t-dy*o,CY+dy*t+dx*o]};
  const spots=new Map(),spotFor=t=>{if(!spots.has(t))spots.set(t,spot());const [x,y]=spots.get(t);return[x+R(-50,50),y+R(-50,50)]};
  const teamN=new Map();
  for(const p of opt.players){const t=TS>1?(p.team|0):1000+ents.length;const [x,y]=spotFor(t);const e=mkEnt(p.name,p.col,false,x,y,p.id,t);ents.push(e);byId.set(p.id,e);teamN.set(t,(teamN.get(t)||0)+1)}
  const fill=[];if(TS>1)for(const [t,n] of teamN)for(let k=n;k<TS;k++)fill.push(t);
  let nextT=2000,curT=-1,curN=TS;
  const used=new Set(ents.map(e=>e.name));
  for(let i=0;i<opt.bots;i++){let n;do{n=pick(NA)+pick(NB)}while(used.has(n)&&used.size<200);used.add(n);
   let t;if(TS===1)t=nextT++;else if(fill.length)t=fill.shift();else{if(curN>=TS){curT=nextT++;curN=0}t=curT;curN++}
   const [x,y]=spotFor(t);
   const b=mkEnt(n,BCOLS[i%BCOLS.length],true,x,y,null,t);if(Math.random()<.5){const it=gunItem(0,0,0,1);b.slots[1]=it.g;b.mags[1]=it.mag;b.rars[1]=it.rar}
   b.mate=TS>1?ents.find(o=>!o.bot&&o.team===t)||null:null;
   const c=pick(chests),p=Math.random()<.6&&c?{x:c.x+R(-60,60),y:c.y+R(-60,60)}:freeSpot(16,40)||{x:CX,y:CY};b.tx=p.x;b.ty=p.y;ents.push(b)}
  storm={x:CX,y:CY,r:ISL+120,ph:0,state:'wait',t:PH[0].wait,T:1,dps:1,nx:CX,ny:CY,nr:PH[0].r,fx:0,fy:0,fr:0};pickNext();}

 function pickNext(){const p=PH[storm.ph];for(let i=0;i<30;i++){const a=R(0,TAU),d=R(0,Math.max(0,storm.r-p.r)*.85),x=storm.x+Math.cos(a)*d,y=storm.y+Math.sin(a)*d;if(Math.hypot(x-CX,y-CY)<ISL-p.r-40||i==29){storm.nx=x;storm.ny=y;break}}storm.nr=p.r}
 const E=o=>ev.push(o);
 const snd=(n,x,y,o)=>E({t:'s',n,x:Math.round(x),y:Math.round(y),o:o?o.i:-1});
 function updStorm(dt){
  storm.t-=dt;const p=PH[storm.ph];
  if(storm.state=='wait'&&storm.t<=0){storm.state='shrink';storm.t=storm.T=p.shr;storm.fx=storm.x;storm.fy=storm.y;storm.fr=storm.r;storm.dps=p.dps;
   if(storm.ph<4){const a=R(0,TAU),d=Math.sqrt(Math.random())*Math.max(60,p.r*.7);drops.push({x:storm.nx+Math.cos(a)*d,y:storm.ny+Math.sin(a)*d,t:8,open:false});E({t:'ban',txt:'Storm closing — supply drop incoming!'})}
   else E({t:'ban',txt:'The storm is closing in!'});E({t:'s',n:'st',x:0,y:0,o:-2})}
  else if(storm.state=='shrink'){const k=1-Math.max(0,storm.t)/storm.T;storm.x=storm.fx+(storm.nx-storm.fx)*k;storm.y=storm.fy+(storm.ny-storm.fy)*k;storm.r=storm.fr+(storm.nr-storm.fr)*k;
   if(storm.t<=0){storm.ph++;if(storm.ph<PH.length){storm.state='wait';storm.t=PH[storm.ph].wait;pickNext()}else storm.state='done'}}
 }
 function collide(e){
  for(const o of obs){const dx=e.x-o.x,dy=e.y-o.y,m=e.r+o.r;if(Math.abs(dx)>m||Math.abs(dy)>m)continue;const d=Math.hypot(dx,dy);if(d<m&&d>0){e.x=o.x+dx/d*m;e.y=o.y+dy/d*m}}
  for(const w of walls){if(!blocks(w)||!inRect(e.x,e.y,w,e.r))continue;const nx=clamp(e.x,w.x,w.x+w.w),ny=clamp(e.y,w.y,w.y+w.h),dx=e.x-nx,dy=e.y-ny,d=Math.hypot(dx,dy);
   if(d<e.r){if(d>0){e.x=nx+dx/d*e.r;e.y=ny+dy/d*e.r}else if(w.w>w.h)e.y=e.y<w.y+w.h/2?w.y-e.r:w.y+w.h+e.r;else e.x=e.x<w.x+w.w/2?w.x-e.r:w.x+w.w+e.r}}
  clampIsl(e);
 }
 function clampIsl(e){const dc=Math.hypot(e.x-CX,e.y-CY);if(dc>ISL-20){e.x=CX+(e.x-CX)/dc*(ISL-20);e.y=CY+(e.y-CY)/dc*(ISL-20)}}
 function move(e,mx,my,spd,dt){const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}e.x+=mx*spd*dt;e.y+=my*spd*dt;if(e.alt>0)clampIsl(e);else collide(e)}
 const burst=(x,y,c,n,s)=>E({t:'p',x:Math.round(x),y:Math.round(y),c,n,s});
 const pop=(e,txt,c)=>{if(!e.bot)E({t:'pop',to:e.i,txt,c})};
 function fire(e){
  if(e.rl>0||e.cool>0||e.sw>0||e.alt>0)return;const k=e.slots[e.cur];if(!k)return;const g=GUNS[k];
  if(e.mags[e.cur]<=0){reload(e);return}
  e.mags[e.cur]--;e.cool=g.rate;const err=e.bot?D.err:0,mult=RM[e.rars[e.cur]]*(e.el?1.15:1);
  for(let i=0;i<g.pel;i++){const a=e.ang+R(-g.spr,g.spr)+R(-err,err),back=g.stag?i*28:0,c=Math.cos(e.ang),s=Math.sin(e.ang);
   bullets.push({x:e.x+c*(g.len+8-back),y:e.y+s*(g.len+8-back),vx:Math.cos(a)*g.spd,vy:Math.sin(a)*g.spd,dmg:g.dmg*mult,life:(g.rng+back)/g.spd,own:e,c:g.ex?1:k=='sniper'?2:0,hi:e.el,ex:g.ex})}
  E({t:'f',o:e.i,k:GK.indexOf(k),x:Math.round(e.x),y:Math.round(e.y)});
  if(e.mags[e.cur]==0)reload(e);
 }
 function reload(e){const k=e.slots[e.cur];if(!k||e.rl>0||e.mags[e.cur]>=GUNS[k].mag)return;e.rl=GUNS[k].rl;if(!e.bot)snd('rl',e.x,e.y,e)}
 function swapTo(e,i){if(i<0||i>2||!e.slots[i]||i==e.cur)return;e.cur=i;e.rl=0;e.cool=Math.max(e.cool,.15)}
 function hurt(e,d,src){
  if(!e.alive||e.alt>0)return;if(src&&src!==e&&src.team===e.team)return;let r=d;const hadSh=e.sh>0;if(e.sh>0){const a=Math.min(e.sh,r);e.sh-=a;r-=a}e.hp-=r;e.hit=.15;
  E({t:'h',x:Math.round(e.x),y:Math.round(e.y),d:Math.round(d),by:src?src.i:-1,to:e.i,s:hadSh?1:0});
  if(e.hp<=0)kill(e,src);
 }
 function explode(x,y,r,dmg,own){
  E({t:'x',x:Math.round(x),y:Math.round(y),r});
  for(const e of ents)if(e.alive&&e!=own){const d=Math.hypot(e.x-x,e.y-y);if(d<r+e.r)hurt(e,dmg*Math.max(.35,1-d/(r+e.r)),own)}
  for(const w of walls){const nx=clamp(x,w.x,w.x+w.w),ny=clamp(y,w.y,w.y+w.h);if(Math.hypot(x-nx,y-ny)<r){w.hp-=220;dirty.w=1}}
  for(const p of pads)if(inRect(x,y,p,r)){p.hp-=220;dirty.p=1}
  for(let i=obs.length-1;i>=0;i--){const o=obs[i];if(Math.hypot(o.x-x,o.y-y)<r+o.r){o.hp-=50;dirty.o=1;if(o.hp<=0)obs.splice(i,1)}}
 }
 function aliveTeams(){const s=new Set();for(const e of ents)if(e.alive)s.add(e.team);return s}
 function kill(e,src){
  e.alive=false;e.hp=0;burst(e.x,e.y,e.col,26,260);
  if(src&&src!=e)src.kills++;
  E({t:'feed',txt:src?src.name+' eliminated '+e.name:e.name+' was lost in the storm',m:[e.i,src?src.i:-1]});
  e.slots.forEach((k,i)=>{if(k)items.push({x:e.x+R(-24,24),y:e.y+R(-24,24),k:'gun',g:k,rar:e.rars[i],mag:e.mags[i]})});
  if(e.mats>0)items.push({x:e.x+R(-20,20),y:e.y+R(-20,20),k:'mats',n:Math.min(60,e.mats)});
  if(e.nades>0)items.push({x:e.x+R(-20,20),y:e.y+R(-20,20),k:'nade',n:e.nades});
  if(Math.random()<.6)items.push({x:e.x+R(-20,20),y:e.y+R(-20,20),k:Math.random()<.5?'shield':'med'});
  dirty.i=1;const at=aliveTeams();
  if(!at.has(e.team)){const pl=at.size+1;for(const x of ents)if(x.team===e.team)x.place=pl}
  E({t:'dead',i:e.i,by:src?src.i:-1,place:e.place||0});
  if(!overAt){if(at.size<=1)overAt=time+2.5;else if(!ents.some(x=>x.alive&&!x.bot))overAt=time+4}
 }
 // ----- building -----
 function facing(e){const c=Math.cos(e.ang),s=Math.sin(e.ang);return Math.abs(c)>Math.abs(s)?[Math.sign(c)||1,0]:[0,Math.sign(s)||1]}
 function addWall(r){if(Math.hypot(r.x+r.w/2-CX,r.y+r.h/2-CY)>ISL-10)return false;if(walls.some(o=>o.x<r.x+r.w-4&&o.x+o.w>r.x+4&&o.y<r.y+r.h-4&&o.y+o.h>r.y+4))return false;walls.push({...r,hp:150,max:150,kind:'build'});dirty.w=1;return true}
 function build(e,type){
  if(e.mats<10||e.bcd>0||e.alt>0)return;
  const [dx,dy]=facing(e),cx=Math.floor(e.x/G),cy=Math.floor(e.y/G);let n=0;
  if(type=='wall')n=addWall(wallEdge(cx,cy,dx,dy))?1:0;
  else if(type=='box'){for(const [a,b] of [[dx,dy],[1,0],[-1,0],[0,1],[0,-1]])if(e.mats>=(n+1)*10&&addWall(wallEdge(cx,cy,a,b)))n++}
  else{const x=(cx+dx)*G,y=(cy+dy)*G;if(Math.hypot(x+G/2-CX,y+G/2-CY)<ISL-30&&!pads.some(p=>p.x==x&&p.y==y)&&!houses.some(h=>inRect(x+G/2,y+G/2,h,0))){pads.push({x,y,w:G,h:G,type,dx,dy,hp:120,max:120});dirty.p=1;n=1}}
  if(!n)return;e.mats-=n*10;e.bcd=e.bot?1.2:type=='box'?.5:.16;
  snd('b',e.x,e.y,e);
  for(const o of ents)if(o.alive&&!o.alt)collide(o);
 }
 function throwNade(e,tx,ty){if(e.nades<=0||e.ncd>0||e.alt>0)return;const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1,L=Math.min(d,380);
  nades.push({sx:e.x,sy:e.y,ex:e.x+dx/d*L,ey:e.y+dy/d*L,t:0,T:.35+L/900,own:e});e.nades--;e.ncd=.7;snd('nt',e.x,e.y,e)}
 function harvest(e){
  if(e.sw>0||e.alt>0)return;e.sw=.25;const c=Math.cos(e.ang),s=Math.sin(e.ang),hx=e.x+c*30,hy=e.y+s*30;
  for(const o of ents)if(o!=e&&o.alive&&!o.alt&&o.team!==e.team&&Math.hypot(o.x-hx,o.y-hy)<o.r+16){hurt(o,20,e);return}
  for(const w of walls)if(blocks(w)&&inRect(hx,hy,w,10)){w.hp-=60;dirty.w=1;burst(hx,hy,w.kind=='build'?'#c28a4a':'#9fa8b8',8,120);if(w.kind!='build'){e.mats=Math.min(999,e.mats+8);pop(e,'+8 mats','#f0b673')}snd('hw',e.x,e.y,e);return}
  let best=null;for(const o of obs)if(Math.hypot(o.x-hx,o.y-hy)<o.r+14){best=o;break}
  if(best){best.hp-=34;dirty.o=1;const g=best.t=='tree'?12:9;e.mats=Math.min(999,e.mats+g);burst(hx,hy,best.t=='tree'?'#4cb35a':'#9aa3ad',8,140);pop(e,'+'+g+' mats','#f0b673');snd(best.t=='tree'?'ht':'hr',e.x,e.y,e);
   if(best.hp<=0){obs.splice(obs.indexOf(best),1);burst(best.x,best.y,best.t=='tree'?'#2f8f45':'#7d8590',22,220)}}
 }
 // ----- interaction -----
 function nearest(list,e,r,f){let b=null,bd=r;for(const c of list)if(!f||f(c)){const d=Math.hypot((c.x+(c.w||0)/2)-e.x,(c.y+(c.h||0)/2)-e.y);if(d<bd){bd=d;b=c}}return b}
 const nearChest=(e,r)=>nearest(chests,e,r,c=>!c.open),nearDrop=(e,r)=>nearest(drops,e,r,d=>!d.open&&d.t<=0),nearDoor=(e,r)=>nearest(walls,e,r,w=>w.kind=='door'),nearGun=(e,r)=>nearest(items,e,r,i=>i.k=='gun'),nearVend=(e,r)=>nearest(vends,e,r);
 function openChest(c,e){c.open=true;dirty.c=1;dirty.i=1;burst(c.x,c.y,'#ffd23f',24,200);
  items.push(gunItem(c.x-26,c.y+24,1,2));items.push({x:c.x+26,y:c.y+24,k:pick(['shield','med','nade']),n:2});items.push({x:c.x,y:c.y+34,k:'mats',n:20});snd('ch',c.x,c.y,e)}
 function openDrop(d,e){d.open=true;dirty.i=1;burst(d.x,d.y,'#5fc8ff',30,240);
  items.push(gunItem(d.x-30,d.y+26,3,3));items.push({x:d.x+30,y:d.y+26,k:'shield'});items.push({x:d.x,y:d.y+38,k:'nade',n:3});items.push({x:d.x,y:d.y-30,k:'mats',n:50});snd('ch',d.x,d.y,e)}
 function toggleDoor(w,e){w.open=!w.open;dirty.w=1;snd('dr',w.x,w.y,e);if(!w.open)for(const o of ents)if(o.alive&&!o.alt)collide(o)}
 function buyVend(v,e){if(e.mats<100){pop(e,'Need 100 mats','#ff6b6b');snd('no',e.x,e.y,e);return}e.mats-=100;items.push(gunItem(v.x,v.y+40,2,3));dirty.i=1;burst(v.x,v.y,'#7cf',20,180);snd('v',v.x,v.y,e)}
 function use(e){
  if(!e.alive||e.alt>0)return;let t;
  if(t=nearDrop(e,56))return openDrop(t,e);if(t=nearChest(e,50))return openChest(t,e);if(t=nearVend(e,56))return buyVend(t,e);
  const it=nearGun(e,46);if(it){let s=e.slots.indexOf(null);
   if(s<0){s=e.cur;items.push({x:e.x+R(-10,10),y:e.y+18,k:'gun',g:e.slots[s],rar:e.rars[s],mag:e.mags[s]})}
   e.slots[s]=it.g;e.mags[s]=it.mag;e.rars[s]=it.rar;items.splice(items.indexOf(it),1);dirty.i=1;e.cur=s;e.rl=0;snd('pk',e.x,e.y,e);return}
  if(t=nearDoor(e,62))toggleDoor(t,e);
 }
 function promptFor(e){
  if(!e.alive||e.alt>0)return 0;let v,dr;const it=nearGun(e,46);
  if(nearDrop(e,56))return['open supply drop',0];if(nearChest(e,50))return['open chest',0];
  if(v=nearVend(e,56))return['buy Epic+ weapon (100 mats)',e.mats<100?1:0];
  if(it)return['grab '+RN[it.rar]+' '+GUNS[it.g].n,0];
  if(dr=nearDoor(e,62))return[(dr.open?'close':'open')+' door',0];return 0}
 function pickups(e){
  for(let i=items.length-1;i>=0;i--){const it=items[i];if((it.x-e.x)**2+(it.y-e.y)**2>30*30)continue;
   if(it.k=='mats'){e.mats=Math.min(999,e.mats+it.n);items.splice(i,1);dirty.i=1;pop(e,'+'+it.n+' mats','#f0b673')}
   else if(it.k=='nade'&&e.nades<6){e.nades=Math.min(6,e.nades+it.n);items.splice(i,1);dirty.i=1;pop(e,'+'+it.n+' grenades','#ff8a3d')}
   else if(it.k=='med'&&e.hp<100){e.hp=Math.min(100,e.hp+40);items.splice(i,1);dirty.i=1;pop(e,'+40 health','#8cff7a')}
   else if(it.k=='shield'&&e.sh<100){e.sh=Math.min(100,e.sh+50);items.splice(i,1);dirty.i=1;pop(e,'+50 shield','#7cc8ff')}
   else if(it.k=='gun'){const s=e.slots.indexOf(null);if(s>=0&&!e.slots.includes(it.g)){e.slots[s]=it.g;e.mags[s]=it.mag;e.rars[s]=it.rar;items.splice(i,1);dirty.i=1;pop(e,RN[it.rar]+' '+GUNS[it.g].n,RC[it.rar]);snd('pk',e.x,e.y,e)}
    else if(e.bot&&e.slots.includes(it.g)){const s2=e.slots.indexOf(it.g);if(e.rars[s2]<it.rar){e.rars[s2]=it.rar;e.mags[s2]=it.mag;items.splice(i,1);dirty.i=1}}}
  }
 }
 function los(x1,y1,x2,y2){
  const mnx=Math.min(x1,x2),mxx=Math.max(x1,x2),mny=Math.min(y1,y2),mxy=Math.max(y1,y2);
  const cO=obs.filter(o=>o.x+o.r>mnx&&o.x-o.r<mxx&&o.y+o.r>mny&&o.y-o.r<mxy),cW=walls.filter(w=>blocks(w)&&w.x+w.w>mnx&&w.x<mxx&&w.y+w.h>mny&&w.y<mxy);
  if(!cO.length&&!cW.length)return true;const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/20);
  for(let i=1;i<n;i++){const x=x1+(x2-x1)*i/n,y=y1+(y2-y1)*i/n;for(const o of cO)if((x-o.x)**2+(y-o.y)**2<o.r*o.r*.8)return false;for(const w of cW)if(x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.h)return false}
  return true;
 }
 // ----- bots -----
 function botPick(e,d){let best=-1,sc=-9;e.slots.forEach((k,i)=>{if(!k)return;let s={pistol:1,smg:d<350?4:2,burst:d<650?3.6:3,rifle:d<500?3:4.5,shotgun:d<220?6:.5,sniper:d>480?5:.8,rocket:d>160&&d<600?4.6:.3}[k]+e.rars[i]*.3;if(e.mags[i]==0)s-=1.5;if(s>sc){sc=s;best=i}});if(best>=0)swapTo(e,best)}
 function bot(e,dt){
  const A=e.ai;A.t-=dt;A.st-=dt;A.wt-=dt;A.uns-=dt;A.sk-=dt;
  if(e.alt>0){if(e.mate&&e.mate.alive){e.tx=e.mate.x+40;e.ty=e.mate.y+40}const dx=e.tx-e.x,dy=e.ty-e.y,d=Math.hypot(dx,dy);if(d>10)move(e,dx/d,dy/d,420,dt);return}
  if(A.t<=0){A.t=D.reac+R(0,.25);let best=null,bd=D.view;
   for(const o of ents)if(o!=e&&o.alive&&!o.alt&&o.team!==e.team){const d=dist(e,o);if(d<bd&&!(o.bush&&d>140&&o.cool<-.8)&&los(e.x,e.y,o.x,o.y)){bd=d;best=o}}
   A.tgt=best;if(best)botPick(e,bd)}
  let mx=0,my=0;const T=A.tgt&&A.tgt.alive?A.tgt:null;
  const gx=storm.nx,gy=storm.ny,gr=storm.state=='done'?0:storm.nr,toG=Math.hypot(gx-e.x,gy-e.y)||1;
  const urgent=Math.hypot(e.x-storm.x,e.y-storm.y)>storm.r-50,needMove=toG>Math.max(gr*.75,40)&&(storm.state=='shrink'||storm.t<20||urgent);
  if(T&&!urgent){
   const dx=T.x-e.x,dy=T.y-e.y,d=Math.hypot(dx,dy)||1;e.ang=Math.atan2(dy,dx);
   const g=GUNS[e.slots[e.cur]]||GUNS.pistol,want=Math.min(g.rng*.55,420),f=d>want+60?1:d<want-90?-1:0;
   if(A.st<=0){A.st=R(.5,1.5);A.strafe=Math.random()<.5?-1:1}
   mx=dx/d*f-dy/d*A.strafe*.9;my=dy/d*f+dx/d*A.strafe*.9;
   if(needMove){mx+=(gx-e.x)/toG*.7;my+=(gy-e.y)/toG*.7}
   if(d<g.rng*.95)fire(e);
   if(e.nades>0&&d>130&&d<380&&Math.random()<dt*.25)throwNade(e,T.x,T.y);
   if(e.hp+e.sh<70&&e.mats>=10&&Math.random()<dt*1.2)build(e,Math.random()<.45&&e.mats>=40?'box':'wall');
   else if(T.el&&!e.el&&e.mats>=10&&d<300&&Math.random()<dt*.6)build(e,'ramp');
  }else{
   const md=e.mate&&e.mate.alive&&!e.mate.alt?Math.hypot(e.mate.x-e.x,e.mate.y-e.y):0;
   if(urgent||needMove){mx=(gx-e.x)/toG;my=(gy-e.y)/toG}
   else if(md>320){mx=(e.mate.x-e.x)/md;my=(e.mate.y-e.y)/md}
   else{let c=A.goal;if(!c||c.open){c=null;let bd=650;for(const h of drops)if(!h.open&&h.t<=0&&Math.hypot(h.x-e.x,h.y-e.y)<900){c=h;bd=0;break}
     if(!c)for(const h of chests)if(!h.open){const d=Math.hypot(h.x-e.x,h.y-e.y);if(d<bd&&Math.hypot(h.x-gx,h.y-gy)<Math.max(gr,200)){bd=d;c=h}}A.goal=c}
    if(c){const d=Math.hypot(c.x-e.x,c.y-e.y)||1;mx=(c.x-e.x)/d;my=(c.y-e.y)/d;if(d<40){if(drops.includes(c))openDrop(c,e);else openChest(c,e)}}
    else{if(A.wt<=0||Math.hypot(A.wx-e.x,A.wy-e.y)<40){const a=R(0,TAU),r=Math.sqrt(Math.random())*Math.max(gr*.8,60);A.wx=gx+Math.cos(a)*r;A.wy=gy+Math.sin(a)*r;A.wt=R(3,6)}
     const d=Math.hypot(A.wx-e.x,A.wy-e.y)||1;mx=(A.wx-e.x)/d*.75;my=(A.wy-e.y)/d*.75}}
   if(mx||my)e.ang=Math.atan2(my,mx);
   const k=e.slots[e.cur];if(k&&e.mags[e.cur]<GUNS[k].mag)reload(e);
  }
  const dr=nearDoor(e,48);if(dr&&!dr.open)toggleDoor(dr,e);
  if(A.uns>0){mx=A.ux;my=A.uy}
  if(A.sk<=0){A.sk=.8;if((mx||my)&&Math.hypot(e.x-A.lx,e.y-A.ly)<25){const a=R(0,TAU);A.ux=Math.cos(a);A.uy=Math.sin(a);A.uns=.6;A.wt=0;A.goal=null}A.lx=e.x;A.ly=e.y}
  move(e,mx,my,D.spd,dt);
 }
 function human(e,dt){
  const p=e.inp;
  if(e.alt>0){move(e,p.mx,p.my,420,dt);if(p.mx||p.my)e.ang=Math.atan2(p.my,p.mx);return}
  move(e,p.mx,p.my,p.sp?300:235,dt);e.ang=p.ang;
  if(p.fire)fire(e);if(p.b)build(e,p.b);if(p.ax)harvest(e);
 }
 // ----- step -----
 function step(dt){
  if(over)return;time+=dt;
  if(skyT>0){skyT-=dt;if(skyT<=0)for(const e of ents){e.alt=0;collide(e);burst(e.x,e.y,'#fff',10,120);if(!e.bot)snd('ld',e.x,e.y,e)}}
  updStorm(dt);
  for(const d of drops)if(d.t>0){d.t-=dt;if(d.t<=0){burst(d.x,d.y,'#fff',20,200);snd('dl',d.x,d.y,null)}}
  for(const e of ents){if(!e.alive)continue;
   e.cool-=dt;e.bcd-=dt;e.ncd-=dt;e.hit=Math.max(0,e.hit-dt);e.sw=Math.max(0,e.sw-dt);
   if(e.rl>0){e.rl-=dt;if(e.rl<=0){e.rl=0;const k=e.slots[e.cur];if(k)e.mags[e.cur]=GUNS[k].mag}}
   if(e.alt<=0&&e.fly<=0&&Math.hypot(e.x-storm.x,e.y-storm.y)>storm.r){e.hp-=storm.dps*dt;if(e.hp<=0){kill(e,null);continue}}
   if(e.fly>0){e.fly-=dt;e.x+=e.fvx*dt;e.y+=e.fvy*dt;clampIsl(e);
    if(e.fly<=0){e.alt=0;collide(e);burst(e.x,e.y,'#fff',8,100)}
    if(!e.bot){e.ang=e.inp.ang;if(e.inp.fire){const a=e.alt;e.alt=0;fire(e);e.alt=a}}continue}
   if(e.bot)bot(e,dt);else human(e,dt);
   if(e.alt>0)continue;
   e.el=pads.some(p=>inRect(e.x,e.y,p,0));e.bush=bushes.some(b=>Math.hypot(b.x-e.x,b.y-e.y)<b.r);
   for(const j of jumps)if(Math.hypot(j.x-e.x,j.y-e.y)<24){let a=e.ang;if(e.bot)a=Math.atan2(storm.ny-e.y,storm.nx-e.x)+R(-.5,.5);e.fly=1.1;e.alt=.01;e.fvx=Math.cos(a)*620;e.fvy=Math.sin(a)*620;burst(j.x,j.y,'#ff4f9a',14,200);snd('jp',j.x,j.y,e);break}
   pickups(e)}
  for(const b of bullets){
   for(let s=0;s<3&&!b.dead;s++){b.x+=b.vx*dt/3;b.y+=b.vy*dt/3;
    for(const o of obs)if((b.x-o.x)**2+(b.y-o.y)**2<o.r*o.r){b.dead=1;burst(b.x,b.y,o.t=='tree'?'#2f8f45':'#9aa3ad',4,90);break}
    if(b.dead)break;
    for(const w of walls)if(blocks(w)&&!(b.hi&&w.kind=='build')&&inRect(b.x,b.y,w,0)){if(!b.ex){w.hp-=b.dmg;dirty.w=1}b.dead=1;burst(b.x,b.y,w.kind=='build'?'#c28a4a':'#9fa8b8',4,90);break}
    if(b.dead)break;
    for(const e of ents)if(e.alive&&!e.alt&&e!=b.own&&(b.x-e.x)**2+(b.y-e.y)**2<(e.r+2)**2){if(!b.ex)hurt(e,b.dmg,b.own);b.dead=1;burst(b.x,b.y,'#ff5a5a',5,120);break}}
   b.life-=dt;if(b.life<=0)b.dead=1;
   if(b.dead&&b.ex&&!b.boom){b.boom=1;explode(b.x,b.y,95,b.dmg,b.own)}}
  bullets=bullets.filter(b=>!b.dead);
  for(const n of nades){n.t+=dt;if(n.t>=n.T&&!n.done){n.done=1;explode(n.ex,n.ey,115,75,n.own)}}nades=nades.filter(n=>!n.done);
  const wl=walls.length;walls=walls.filter(w=>{if(w.hp>0)return true;burst(w.x+w.w/2,w.y+w.h/2,w.kind=='build'?'#b27a3e':'#9fa8b8',16,200);return false});if(walls.length!=wl)dirty.w=1;
  const pl=pads.length;pads=pads.filter(p=>{if(p.hp>0)return true;burst(p.x+G/2,p.y+G/2,'#c9935a',18,200);return false});if(pads.length!=pl)dirty.p=1;
  if(overAt&&time>=overAt){over=true;const at=aliveTeams();if(at.size===1){const t=[...at][0];for(const e of ents)if(e.team===t)e.place=1}}
 }
 // ----- networking views -----
 const r=Math.round;
 function init(id){const e=byId.get(id);return{t:'init',me:e?e.i:-1,ro:roster(),houses:houses.map(h=>[h.x,h.y,h.w,h.h]),bushes:bushes.map(b=>[r(b.x),r(b.y),r(b.r),+b.s.toFixed(2)]),vends:vends.map(v=>[r(v.x),r(v.y)]),jumps:jumps.map(v=>[r(v.x),r(v.y)]),blimp:[+blimp.a.toFixed(3)]}}
 function roster(){return ents.map(e=>[e.name,e.col,e.bot?1:0,e.team])}
 function snapShared(){
  const o={t:'s',tm:+time.toFixed(2),sky:skyT>0?1:0,
   e:ents.map(e=>e.alive?[r(e.x),r(e.y),+e.ang.toFixed(2),Math.ceil(e.hp),Math.ceil(e.sh),e.alt>0?1:0,e.el?1:0,e.fly>0?1:0,e.slots[e.cur]?GK.indexOf(e.slots[e.cur]):-1,e.rars[e.cur],+e.sw.toFixed(2),e.hit>0?1:0]:0),
   bl:bullets.map(b=>[r(b.x),r(b.y),r(b.vx),r(b.vy),b.c]),
   n:nades.map(n=>[r(n.sx),r(n.sy),r(n.ex),r(n.ey),+(n.t/n.T).toFixed(2)]),
   st:[r(storm.x),r(storm.y),r(storm.r),r(storm.nx),r(storm.ny),r(storm.nr),storm.state=='wait'?0:storm.state=='shrink'?1:2,+storm.t.toFixed(1)],
   d:drops.map(d=>[r(d.x),r(d.y),+Math.max(0,d.t).toFixed(2),d.open?1:0]),ev};
  if(dirty.w)o.w=walls.map(w=>[r(w.x),r(w.y),w.w,w.h,w.kind=='build'?0:w.kind=='house'?1:2,r(100*w.hp/w.max),w.open?1:0]);
  if(dirty.p)o.p=pads.map(p=>[p.x,p.y,p.type=='ramp'?1:0,p.dx,p.dy,r(100*p.hp/p.max)]);
  if(dirty.i)o.i=items.map(it=>[r(it.x),r(it.y),IK.indexOf(it.k),it.g?GK.indexOf(it.g):0,it.rar||0]);
  if(dirty.c)o.c=chests.map(c=>[r(c.x),r(c.y),c.open?1:0]);
  if(dirty.o)o.o=obs.map(b=>[r(b.x),r(b.y),r(b.r),b.t=='tree'?0:1,r(b.hp)]);
  if(rosterDirty)o.ro=roster();
  const s=JSON.stringify(o);ev=[];dirty.w=dirty.p=dirty.i=dirty.c=dirty.o=0;rosterDirty=false;return s;
 }
 function you(id){const e=byId.get(id);if(!e)return null;const k=e.slots[e.cur];
  return{i:e.i,sl:e.slots.map(k=>k?GK.indexOf(k):-1),mg:e.mags,rr:e.rars,cur:e.cur,mats:e.mats,nd:e.nades,rl:e.rl>0&&k?+(1-e.rl/GUNS[k].rl).toFixed(2):0,k:e.kills,pr:promptFor(e)}}
 function input(id,m){const e=byId.get(id);if(!e||e.bot)return;const p=e.inp;
  p.mx=clamp(num(m.mx,0),-1,1);p.my=clamp(num(m.my,0),-1,1);p.ang=num(m.ang,p.ang);p.fire=!!m.f;p.sp=!!m.sp;p.ax=!!m.ax;p.b=BUILDS.includes(m.b)?m.b:null}
 function action(id,m){const e=byId.get(id);if(!e||e.bot||!e.alive||over)return;
  switch(m.a){case'use':use(e);break;case'reload':reload(e);break;case'slot':swapTo(e,num(m.v,0)|0);break;
   case'cyc':{const d=m.v>0?1:-1;for(let i=1;i<3;i++){const j=(e.cur+d*i+3)%3;if(e.slots[j]){swapTo(e,j);break}}break}
   case'nade':throwNade(e,num(m.x,e.x),num(m.y,e.y));break}}
 function dropPlayer(id){const e=byId.get(id);if(!e)return;byId.delete(id);e.bot=true;e.name+=' (bot)';rosterDirty=true;
  if(!overAt&&!ents.some(x=>x.alive&&!x.bot))overAt=time+1}
 function results(){return ents.map(e=>({name:e.name,col:e.col,bot:e.bot?1:0,kills:e.kills,place:e.place||0,alive:e.alive?1:0,i:e.i,team:e.team})).sort((a,b)=>((a.place||0.5)-(b.place||0.5))||(a.team-b.team)||(b.kills-a.kills))}
 return{mode:opt.mode||'solo',step,input,action,init,snapShared,you,dropPlayer,results,get over(){return over}};
}
module.exports={createGame,PCOLS};
