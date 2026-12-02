'use strict';
// Storm Island Royale — server-side simulation: big island, 5 biomes, build mode, hotbar, teams.
const R=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),TAU=Math.PI*2,pick=a=>a[Math.random()*a.length|0];
const CX=3200,CY=3200,ISL=3000,G=96;
const GUNS={
 pistol:{n:'Pistol',dmg:24,rate:.28,spr:.04,spd:1000,rng:700,mag:12,rl:1.1,pel:1,len:18,am:'light'},
 smg:{n:'Buzz SMG',dmg:14,rate:.085,spr:.11,spd:1000,rng:550,mag:30,rl:1.6,pel:1,len:24,am:'light'},
 burst:{n:'Tri-Burst',dmg:19,rate:.42,spr:.03,spd:1150,rng:800,mag:8,rl:1.9,pel:3,stag:1,len:30,am:'medium'},
 rifle:{n:'Ranger Rifle',dmg:20,rate:.13,spr:.05,spd:1150,rng:850,mag:25,rl:1.8,pel:1,len:32,am:'medium'},
 shotgun:{n:'Thunder Pump',dmg:12,rate:.85,spr:.26,spd:900,rng:380,mag:5,rl:2,pel:8,len:30,am:'shells'},
 sniper:{n:'Longshot',dmg:95,rate:1.3,spr:.008,spd:2000,rng:1600,mag:1,rl:2.1,pel:1,len:42,am:'heavy'},
 rocket:{n:'Boom Tube',dmg:85,rate:1.1,spr:.01,spd:650,rng:900,mag:1,rl:2.4,pel:1,ex:1,len:36,am:'rockets'}
};
const GK=Object.keys(GUNS);
const LOOT=['pistol','pistol','smg','smg','burst','rifle','rifle','shotgun','shotgun','sniper','rocket'];
const AMMO={light:{n:'Light',box:36},medium:{n:'Medium',box:24},heavy:{n:'Heavy',box:6},shells:{n:'Shells',box:10},rockets:{n:'Rockets',box:3}};
const AK=Object.keys(AMMO);
const USE={med:{n:'Med Kit',t:3.5,max:3},flask:{n:'Shield Flask',t:2.5,max:2},sip:{n:'Shield Sip',t:1,max:6},nade:{n:'Boom Ball',t:0,max:6}};
const UK=Object.keys(USE);
const MATS={wood:{n:'Wood',c:'#c28a4a',hp:150,bt:1.1},stone:{n:'Stone',c:'#a3abb5',hp:280,bt:1.9},metal:{n:'Metal',c:'#8fb3c9',hp:420,bt:3}};
const MK=['wood','stone','metal'],IK=['gun','use','ammo','mats'],WKIND=['build','house','door'],PIECES=['wall','floor','ramp','box'];
const RN=['Common','Rare','Epic','Legendary'],RM=[1,1.1,1.22,1.35];
const DIFF=[{err:.32,reac:.7,view:520,spd:195},{err:.17,reac:.4,view:660,spd:215},{err:.08,reac:.22,view:800,spd:230}];
const PH=[{r:2050,wait:65,shr:35,dps:1},{r:1350,wait:40,shr:30,dps:2},{r:850,wait:32,shr:25,dps:3},{r:480,wait:26,shr:20,dps:5},{r:240,wait:20,shr:16,dps:8},{r:90,wait:15,shr:12,dps:10},{r:0,wait:10,shr:15,dps:15}];
const NA=['Pickle','Turbo','Mossy','Sneaky','Wobbly','Crispy','Noodle','Biscuit','Pixel','Rusty','Fizzy','Cosmic','Grumpy','Lucky','Zippy','Soggy','Frosty','Dusty','Bouncy','Sleepy'];
const NB=['Llama','Taco','Ninja','Badger','Muffin','Goose','Yeti','Otter','Waffle','Gecko','Panda','Nacho','Moose','Bean','Pretzel','Walrus','Cactus','Toast'];
const BCOLS=['#ff6b6b','#6bcb77','#4d96ff','#c77dff','#ff9f1c','#2ec4b6','#f15bb5','#9b5de5','#00bbf9','#fb5607','#e76f51','#90be6d','#f9c74f','#43aa8b'];
const PCOLS=['#ffd23f','#ff6b6b','#6bcb77','#4d96ff','#c77dff','#ff9f1c','#2ec4b6','#f15bb5','#ffffff','#00bbf9','#fb5607','#a0e426'];
const HOUSE={town:{wall:'#d9d4c7',roof:['#c0504d','#4d6fc0','#3f8f6b','#8a5ac0','#c08a3f'],mat:'stone'},meadow:{wall:'#b5473c',roof:['#5a5f66'],mat:'wood'},desert:{wall:'#e2b98a',roof:['#d9a86c'],mat:'stone'},snow:{wall:'#8a5a3a',roof:['#f4f8fb'],mat:'wood'},swamp:{wall:'#5d4a32',roof:['#4a6b3a'],mat:'wood'}};
const OBK={tree:{r:[22,36],m:'wood',yl:12,hp:100},pine:{r:[20,32],m:'wood',yl:12,hp:100},cactus:{r:[13,19],m:'wood',yl:8,hp:70},bigtree:{r:[40,56],m:'wood',yl:16,hp:160},hay:{r:[18,24],m:'wood',yl:10,hp:70},mush:{r:[20,30],m:'wood',yl:10,hp:90},rock:{r:[22,40],m:'stone',yl:10,hp:110},mesa:{r:[44,64],m:'stone',yl:14,hp:200},ice:{r:[22,38],m:'stone',yl:10,hp:110},wreck:{r:[26,26],m:'metal',yl:12,hp:130},fountain:{r:[54,54],m:'stone',yl:0,hp:1e9}};
const OKK=Object.keys(OBK);
const BT={town:{d:.3,k:[['tree',.35],['rock',.15],['wreck',.5]]},meadow:{d:1,k:[['tree',.55],['hay',.25],['rock',.2]]},desert:{d:.6,k:[['cactus',.5],['mesa',.25],['wreck',.25]]},snow:{d:1,k:[['pine',.7],['ice',.3]]},swamp:{d:.9,k:[['bigtree',.45],['mush',.3],['tree',.25]]}};
const BIOK=['town','meadow','desert','snow','swamp'];
const COLK=['#8a5a2b'];// extra wall colours registered on the fly
const inRect=(x,y,r,m)=>x>r.x-m&&x<r.x+r.w+m&&y>r.y-m&&y<r.y+r.h+m;
const blocks=w=>!(w.kind==='door'&&w.open);
const num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
function wallEdge(cx,cy,dx,dy){return dx?{x:(dx>0?cx+1:cx)*G-6,y:cy*G,w:12,h:G}:{x:cx*G,y:(dy>0?cy+1:cy)*G-6,w:G,h:12}}
const colIdx=c=>{let i=COLK.indexOf(c);if(i<0){COLK.push(c);i=COLK.length-1}return i};
for(const b in HOUSE)colIdx(HOUSE[b].wall);
const EMPTY=[];
class Grid{constructor(s){this.s=s;this.m=new Map();this.q=0}
 k(cx,cy){return cx*8192+cy}
 add(o,x0,y0,x1,y1){o._c=[];const s=this.s;for(let cx=Math.floor(x0/s);cx<=Math.floor(x1/s);cx++)for(let cy=Math.floor(y0/s);cy<=Math.floor(y1/s);cy++){const k=this.k(cx,cy);let a=this.m.get(k);if(!a)this.m.set(k,a=[]);a.push(o);o._c.push(a)}}
 remove(o){if(!o._c)return;for(const a of o._c){const i=a.indexOf(o);if(i>=0)a.splice(i,1)}o._c=null}
 at(x,y){return this.m.get(this.k(Math.floor(x/this.s),Math.floor(y/this.s)))||EMPTY}
 query(x0,y0,x1,y1){const out=[],s=this.s,q=++this.q;for(let cx=Math.floor(x0/s);cx<=Math.floor(x1/s);cx++)for(let cy=Math.floor(y0/s);cy<=Math.floor(y1/s);cy++){const a=this.m.get(this.k(cx,cy));if(a)for(const o of a)if(o._q!==q){o._q=q;out.push(o)}}return out}}

function createGame(opt){
 const D=DIFF[opt.diff]||DIFF[1],TS={solo:1,duos:2,squads:4}[opt.mode]||1;
 const P=new Uint8Array(512);{const p=[];for(let i=0;i<256;i++)p.push(i);for(let i=255;i>0;i--){const j=Math.random()*(i+1)|0,t=p[i];p[i]=p[j];p[j]=t}for(let i=0;i<512;i++)P[i]=p[i&255]}
 const hsh=(x,y)=>P[(P[x&255]+(y&255))&511]/255;
 function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hsh(xi,yi),b=hsh(xi+1,yi),c=hsh(xi,yi+1),d=hsh(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
 function biomeAt(x,y){const dx=x-CX,dy=y-CY,d=Math.sqrt(dx*dx+dy*dy);if(d<720+(vn(x/600,y/600)-.5)*320)return'town';let a=Math.atan2(dy,dx)+(vn(x/900+50,y/900+50)-.5)*1.1;a=((a+Math.PI/4)%TAU+TAU)%TAU;return['desert','swamp','meadow','snow'][Math.floor(a/(Math.PI/2))%4]}
 let lakes=[],roads=[];
 function lakeAt(x,y){for(const l of lakes){const dx=x-l.x,dy=y-l.y,d2=dx*dx+dy*dy;if(d2<l.r*l.r*1.3){const k=.88+.24*vn(x/90+l.i*7,y/90);if(d2<(l.r*k)**2)return l}}return null}
 const onRoad=(x,y,m)=>roads.some(r=>inRect(x,y,r,m));
 let ents=[],obs=[],walls=[],pads=[],bullets=[],nades=[],items=[],chests=[],aboxes=[],houses=[],bushes=[],vends=[],jumps=[],drops=[],storm,time=0,blimp,ev=[],over=false,overAt=0,rosterDirty=false,nid=1;
 const OG=new Grid(256),WG=new Grid(256),byId=new Map();
 // delta tracking
 const dW=new Set(),rW=new Set(),dP=new Set(),rP=new Set(),aI=[],rI=new Set(),dO=new Map(),oC=[],oA=[];
 const E=o=>ev.push(o),RD=Math.round;
 const snd=(n,x,y,o)=>E({t:'s',n,x:RD(x),y:RD(y),o:o?o.i:-1});
 const burst=(x,y,c,n,s)=>E({t:'p',x:RD(x),y:RD(y),c,n,s});
 const pop=(e,txt,c)=>{if(!e.bot)E({t:'pop',to:e.i,txt,c})};

 // ---------- generation ----------
 function addWallObj(w){w.id=nid++;walls.push(w);WG.add(w,w.x,w.y,w.x+w.w,w.y+w.h);dW.add(w)}
 function addObs(o){o.id=nid++;obs.push(o);OG.add(o,o.x-o.r,o.y-o.r,o.x+o.r,o.y+o.r)}
 function addItem_(it){it.id=nid++;items.push(it);aI.push(it);return it}
 function freeAt(x,y,r){
  if(Math.hypot(x-CX,y-CY)>ISL-r-60)return false;
  for(const l of lakes)if(Math.hypot(l.x-x,l.y-y)<l.r*1.15+r+10)return false;
  if(onRoad(x,y,r+10))return false;
  for(const h of houses)if(inRect(x,y,h,r+30))return false;
  for(const o of OG.query(x-r-70,y-r-70,x+r+70,y+r+70))if(Math.hypot(o.x-x,o.y-y)<o.r+r+26)return false;
  for(const L of [chests,aboxes,vends,jumps])for(const c of L)if((c.x-x)**2+(c.y-y)**2<(r+46)**2)return false;
  return true}
 function freeSpot(r,b,tries){for(let i=0;i<(tries||80);i++){const a=R(0,TAU),d=Math.sqrt(Math.random())*(ISL-r-80),x=CX+Math.cos(a)*d,y=CY+Math.sin(a)*d;if(b&&biomeAt(x,y)!==b)continue;if(freeAt(x,y,r))return{x,y}}return null}
 function gunItem(x,y,lo,hi){const g=pick(LOOT),rar=Math.min(3,lo+Math.floor(Math.random()*(hi-lo+1)));return{x,y,k:'gun',g,rar,mag:GUNS[g].mag}}
 const ammoFor=(g,x,y)=>({x,y,k:'ammo',a:GUNS[g].am,n:AMMO[GUNS[g].am].box});
 function floorLoot(x,y){const r=Math.random();if(r<.4){const it=gunItem(x,y,0,Math.random()<.6?0:1);addItem_(it);addItem_(ammoFor(it.g,x+22,y+10))}
  else if(r<.6)addItem_({x,y,k:'use',u:pick(['med','sip','sip','flask','nade']),n:Math.random()<.5?2:1});
  else if(r<.85){const a=pick(AK);addItem_({x,y,k:'ammo',a,n:AMMO[a].box})}
  else addItem_({x,y,k:'mats',m:pick(MK),n:30})}
 function tryHouse(cx,cy,w,h,b,gap){
  const r={x:cx*G,y:cy*G,w:w*G,h:h*G};const cs=[[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h],[r.x+r.w/2,r.y+r.h/2]];
  if(cs.some(([x,y])=>Math.hypot(x-CX,y-CY)>ISL-160||lakeAt(x,y)||biomeAt(x,y)!==b))return false;
  if(houses.some(o=>r.x<o.x+o.w+gap&&r.x+r.w>o.x-gap&&r.y<o.y+o.h+gap&&r.y+r.h>o.y-gap))return false;
  if(roads.some(o=>r.x<o.x+o.w+30&&r.x+r.w>o.x-30&&r.y<o.y+o.h+30&&r.y+r.h>o.y-30))return false;
  const H=HOUSE[b];r.b=b;r.roof=pick(H.roof);houses.push(r);
  const ds=pick(['t','b','l','r']),di=ds==='t'||ds==='b'?Math.random()*w|0:Math.random()*h|0,mx=MATS[H.mat].hp*1.4;
  const add=(e,door)=>addWallObj({...e,hp:door?250:mx,max:door?250:mx,kind:door?'door':'house',mat:H.mat,col:door?'#8a5a2b':H.wall,open:false,bt:0,bT:1});
  for(let i=0;i<w;i++){add(wallEdge(cx+i,cy,0,-1),ds==='t'&&di===i);add(wallEdge(cx+i,cy+h-1,0,1),ds==='b'&&di===i)}
  for(let j=0;j<h;j++){add(wallEdge(cx,cy+j,-1,0),ds==='l'&&di===j);add(wallEdge(cx+w-1,cy+j,1,0),ds==='r'&&di===j)}
  chests.push({id:nid++,x:r.x+r.w/2,y:r.y+r.h/2,open:false});floorLoot(r.x+R(30,r.w-30),r.y+R(30,r.h-30));if(w*h>=9)floorLoot(r.x+R(30,r.w-30),r.y+R(30,r.h-30));
  return true}
 {
  const lakeIn=(b,type,n,r0,r1)=>{let k=0;for(let t=0;t<500&&k<n;t++){const a=R(0,TAU),d=Math.sqrt(Math.random())*(ISL-450),x=CX+Math.cos(a)*d,y=CY+Math.sin(a)*d,r=R(r0,r1);
   if([[0,0],[r,0],[-r,0],[0,r],[0,-r]].some(([u,v])=>biomeAt(x+u,y+v)!==b))continue;if(lakes.some(l=>Math.hypot(l.x-x,l.y-y)<l.r+r+150))continue;lakes.push({x:RD(x),y:RD(y),r:RD(r),type,i:lakes.length});k++}};
  lakeIn('snow','ice',3,190,290);lakeIn('swamp','water',7,90,170);lakeIn('meadow','water',2,120,180);lakeIn('desert','water',1,90,120);
  roads=[{x:CX-980,y:CY-40,w:1960,h:80},{x:CX-40,y:CY-980,w:80,h:1960}];
  addObs({x:CX,y:CY,r:54,t:'fountain',m:'stone',yl:0,hp:1e9,max:1e9,rot:0});
  for(let t=0;t<900&&houses.filter(h=>h.b==='town').length<16;t++){const a=R(0,TAU),d=R(180,760),cx=Math.floor((CX+Math.cos(a)*d)/G),cy=Math.floor((CY+Math.sin(a)*d)/G);tryHouse(cx,cy,3+(Math.random()*2|0),3+(Math.random()*2|0),'town',G*.8)}
  for(const [b,n] of [['meadow',7],['snow',6],['desert',5],['swamp',6]]){let k=0;for(let t=0;t<1500&&k<n;t++){const a=R(0,TAU),d=Math.sqrt(Math.random())*(ISL-420),cx=Math.floor((CX+Math.cos(a)*d)/G),cy=Math.floor((CY+Math.sin(a)*d)/G);if(tryHouse(cx,cy,3+(Math.random()*2|0),2+(Math.random()*2|0),b,G*3))k++}}
  for(let i=0;i<4;i++){const p=freeSpot(24,'town');if(p)vends.push(p)}for(let i=0;i<7;i++){const p=freeSpot(24);if(p)vends.push(p)}
  for(let i=0;i<14;i++){const p=freeSpot(26);if(p)jumps.push(p)}
  for(let t=0;t<12000&&obs.length<1000;t++){const a=R(0,TAU),d=Math.sqrt(Math.random())*(ISL-80),x=CX+Math.cos(a)*d,y=CY+Math.sin(a)*d,b=biomeAt(x,y),bt=BT[b];if(Math.random()>bt.d)continue;
   let rr=Math.random(),k=bt.k[0][0];for(const [kk,p] of bt.k){if((rr-=p)<=0){k=kk;break}}const o=OBK[k],r=R(o.r[0],o.r[1]);if(!freeAt(x,y,r))continue;addObs({x,y,r,t:k,m:o.m,yl:o.yl,hp:o.hp,max:o.hp,rot:R(0,TAU)})}
  for(let i=0;i<95;i++){const p=freeSpot(24);if(p)chests.push({id:nid++,x:p.x,y:p.y,open:false})}
  for(let i=0;i<70;i++){const p=freeSpot(18);if(p)aboxes.push({id:nid++,x:p.x,y:p.y,open:false})}
  for(let i=0;i<150;i++){const p=freeSpot(14,null,30);if(p)floorLoot(p.x,p.y)}
  for(let i=0;i<120;i++){const p=freeSpot(32,null,30);if(p)bushes.push({x:p.x,y:p.y,r:R(30,42),s:Math.random()*9,b:biomeAt(p.x,p.y)})}
  dW.clear();aI.length=0;
 }
 // ---------- entities ----------
 function mkEnt(name,col,bot,id,team){return{i:ents.length,id,team,mate:null,x:CX,y:CY,vx:0,vy:0,r:16,hp:100,sh:0,ang:0,inv:[null,null,null,null,null],cur:-1,ammo:{light:0,medium:0,heavy:0,shells:0,rockets:0},mats:{wood:bot?60:30,stone:0,metal:0},mat:'wood',mode:'combat',piece:'wall',rot:-1,
  cool:0,rl:0,rlSlot:-1,using:null,alive:true,kills:0,place:0,bot,name,col,hit:0,sw:0,bcd:0,ncd:0,el:false,alt:0,onB:true,glide:0,fly:0,fvx:0,fvy:0,tx:CX,ty:CY,dropAt:99,bush:false,ads:false,aimX:CX,aimY:CY,
  inp:{mx:0,my:0,ang:0,ax:CX,ay:CY,fire:0,sp:0,ads:0},ai:{t:R(0,.5),st:0,strafe:1,wx:CX,wy:CY,wt:0,lx:0,ly:0,sk:1,uns:0,ux:0,uy:0,tgt:null,goal:null}}}
 {const a=R(0,TAU),dx=Math.cos(a),dy=Math.sin(a),off=R(-700,700);blimp={a,dx,dy,x0:CX-dx*3700-dy*off,y0:CY-dy*3700+dx*off,t:0,T:7400/560};
  const teamN=new Map();
  for(const p of opt.players){const t=TS>1?(p.team|0):1000+ents.length;const e=mkEnt(p.name,p.col,false,p.id,t);ents.push(e);byId.set(p.id,e);teamN.set(t,(teamN.get(t)||0)+1)}
  const fill=[];if(TS>1)for(const [t,n] of teamN)for(let k=n;k<TS;k++)fill.push(t);
  let nextT=2000,curT=-1,curN=TS;const used=new Set(ents.map(e=>e.name));
  for(let i=0;i<opt.bots;i++){let n;do{n=pick(NA)+pick(NB)}while(used.has(n)&&used.size<300);used.add(n);
   let t;if(TS===1)t=nextT++;else if(fill.length)t=fill.shift();else{if(curN>=TS){curT=nextT++;curN=0}t=curT;curN++}
   const b=mkEnt(n,BCOLS[i%BCOLS.length],true,null,t);b.mate=TS>1?ents.find(o=>!o.bot&&o.team===t)||null:null;
   const c=Math.random()<.7?pick(chests):null,p=c?{x:c.x+R(-80,80),y:c.y+R(-80,80)}:freeSpot(16)||{x:CX,y:CY};
   b.tx=p.x;b.ty=p.y;b.dropAt=b.mate?99:clamp(((p.x-blimp.x0)*dx+(p.y-blimp.y0)*dy)/560+R(-1,1),1.2,blimp.T-.3);ents.push(b)}
  storm={x:CX,y:CY,r:ISL+300,ph:0,state:'wait',t:PH[0].wait,T:1,dps:1,nx:CX,ny:CY,nr:PH[0].r,fx:0,fy:0,fr:0};pickNext()}
 function blimpPos(t){return{x:blimp.x0+blimp.dx*560*t,y:blimp.y0+blimp.dy*560*t}}
 function pickNext(){const p=PH[storm.ph];for(let i=0;i<40;i++){const a=R(0,TAU),d=R(0,Math.max(0,storm.r-p.r)*.85),x=storm.x+Math.cos(a)*d,y=storm.y+Math.sin(a)*d;if(Math.hypot(x-CX,y-CY)<ISL-p.r-60||i===39){storm.nx=x;storm.ny=y;break}}storm.nr=p.r}
 function updStorm(dt){
  storm.t-=dt;const p=PH[storm.ph];
  if(storm.state==='wait'&&storm.t<=0){storm.state='shrink';storm.t=storm.T=p.shr;storm.fx=storm.x;storm.fy=storm.y;storm.fr=storm.r;storm.dps=p.dps;
   if(storm.ph<5){const a=R(0,TAU),d=Math.sqrt(Math.random())*Math.max(60,p.r*.7);drops.push({id:nid++,x:storm.nx+Math.cos(a)*d,y:storm.ny+Math.sin(a)*d,t:8,open:false});E({t:'ban',txt:'The storm is closing in!',sub:'Supply drop incoming'})}else E({t:'ban',txt:'The storm is closing in!'});snd('st',0,0,null);ev[ev.length-1].o=-2}
  else if(storm.state==='shrink'){const k=1-Math.max(0,storm.t)/storm.T;storm.x=storm.fx+(storm.nx-storm.fx)*k;storm.y=storm.fy+(storm.ny-storm.fy)*k;storm.r=storm.fr+(storm.nr-storm.fr)*k;
   if(storm.t<=0){storm.ph++;if(storm.ph<PH.length){storm.state='wait';storm.t=PH[storm.ph].wait;pickNext()}else storm.state='done'}}
 }
 function clampIsl(e){const dc=Math.hypot(e.x-CX,e.y-CY);if(dc>ISL-20){e.x=CX+(e.x-CX)/dc*(ISL-20);e.y=CY+(e.y-CY)/dc*(ISL-20)}}
 function collide(e){
  for(const o of OG.query(e.x-e.r,e.y-e.r,e.x+e.r,e.y+e.r)){const dx=e.x-o.x,dy=e.y-o.y,m=e.r+o.r,d=Math.hypot(dx,dy);if(d<m&&d>0){e.x=o.x+dx/d*m;e.y=o.y+dy/d*m}}
  for(const w of WG.query(e.x-e.r,e.y-e.r,e.x+e.r,e.y+e.r)){if(!blocks(w)||!inRect(e.x,e.y,w,e.r))continue;const nx=clamp(e.x,w.x,w.x+w.w),ny=clamp(e.y,w.y,w.y+w.h),dx=e.x-nx,dy=e.y-ny,d=Math.hypot(dx,dy);
   if(d<e.r){if(d>0){e.x=nx+dx/d*e.r;e.y=ny+dy/d*e.r}else if(w.w>w.h)e.y=e.y<w.y+w.h/2?w.y-e.r:w.y+w.h+e.r;else e.x=e.x<w.x+w.w/2?w.x-e.r:w.x+w.w+e.r}}
  clampIsl(e)}
 function move(e,mx,my,spd,dt){const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}
  const L=e.alt>0?null:lakeAt(e.x,e.y);let sp=spd;if(L&&L.type==='water')sp*=.55;if(e.using)sp*=.5;if(e.ads)sp*=.65;
  const k=Math.min(1,(L&&L.type==='ice'?1.6:14)*dt);e.vx+=(mx*sp-e.vx)*k;e.vy+=(my*sp-e.vy)*k;
  e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.alt>0)clampIsl(e);else collide(e)}
 const curItem=e=>e.cur>=0?e.inv[e.cur]:null;
 const curGun=e=>{const it=curItem(e);return it&&it.k==='gun'?it:null};
 // ---------- inventory ----------
 function addItem(e,it){
  if(it.k==='ammo'){e.ammo[it.a]=Math.min(999,e.ammo[it.a]+it.n);return true}
  if(it.k==='mats'){e.mats[it.m]=Math.min(999,e.mats[it.m]+it.n);return true}
  if(it.k==='use'){const max=USE[it.u].max;for(const s of e.inv)if(s&&s.k==='use'&&s.u===it.u&&s.n<max){const t=Math.min(max-s.n,it.n);s.n+=t;it.n-=t;if(!it.n)return true}
   const i=e.inv.indexOf(null);if(i>=0){e.inv[i]={k:'use',u:it.u,n:it.n};return true}return false}
  if(it.k==='gun'){const i=e.inv.indexOf(null);if(i>=0){e.inv[i]={k:'gun',g:it.g,rar:it.rar,mag:it.mag};if(e.bot&&e.cur<0)e.cur=i;return true}return false}
  return false}
 const itemName=it=>it.k==='gun'?RN[it.rar]+' '+GUNS[it.g].n:it.k==='use'?USE[it.u].n+(it.n>1?' ×'+it.n:''):it.k==='ammo'?AMMO[it.a].n+' ammo':MATS[it.m].n;
 function removeItem(it){const i=items.indexOf(it);if(i>=0){items.splice(i,1);rI.add(it.id)}}
 function dropItem(e,slot){const it=e.inv[slot];if(!it)return;e.inv[slot]=null;addItem_({...it,x:e.x+R(-12,12),y:e.y+20,cd:1})}
 function selectSlot(e,i){if(i<-1||i>4)return;if(i===e.cur&&e.mode==='combat')return;e.mode='combat';e.cur=i;e.rl=0;e.using=null;e.cool=Math.max(e.cool,.15)}
 function pickups(e,dt){
  for(let i=items.length-1;i>=0;i--){const it=items[i];if(it.cd>0){it.cd-=dt*.02;continue}if((it.x-e.x)**2+(it.y-e.y)**2>30*30)continue;
   if(it.k==='gun'&&e.inv.indexOf(null)<0){if(e.bot)botSwapGun(e,it);continue}
   const name=itemName(it);if(addItem(e,it)){removeItem(it);pop(e,'+'+name,it.k==='gun'?'#ffe066':'#ffffff');if(!e.bot)snd('pk',e.x,e.y,e)}}}
 function botSwapGun(e,it){let worst=-1,wr=9;e.inv.forEach((s,i)=>{if(s&&s.k==='gun'&&s.rar<wr){wr=s.rar;worst=i}});if(worst>=0&&it.rar>wr){dropItem(e,worst);e.inv[worst]={k:'gun',g:it.g,rar:it.rar,mag:it.mag};removeItem(it)}}
 // ---------- combat ----------
 function action(e){if(e.alt>0||e.onB)return;const it=curItem(e);
  if(e.cur<0)return harvest(e);if(!it)return;if(it.k==='gun')return fire(e,it);if(it.u==='nade')return throwNade(e,e.aimX,e.aimY);startUse(e)}
 function fire(e,it){
  if(e.rl>0||e.cool>0||e.sw>0)return;const g=GUNS[it.g];
  if(it.mag<=0){reload(e);return}
  it.mag--;e.cool=g.rate;const err=e.bot?D.err:0,spr=g.spr*(e.ads?.4:1),mult=RM[it.rar]*(e.el?1.15:1);
  for(let i=0;i<g.pel;i++){const a=e.ang+R(-spr,spr)+R(-err,err),back=g.stag?i*28:0,c=Math.cos(e.ang),s=Math.sin(e.ang);
   bullets.push({x:e.x+c*(g.len+8-back),y:e.y+s*(g.len+8-back),vx:Math.cos(a)*g.spd,vy:Math.sin(a)*g.spd,dmg:g.dmg*mult,life:(g.rng+back)/g.spd,own:e,c:g.ex?1:it.g==='sniper'?2:0,hi:e.el,ex:g.ex})}
  E({t:'f',o:e.i,k:GK.indexOf(it.g),x:RD(e.x),y:RD(e.y)});
  if(it.mag===0)reload(e)}
 function reload(e){const it=curGun(e);if(!it||e.rl>0)return;const g=GUNS[it.g];if(it.mag>=g.mag)return;
  if(!e.bot&&e.ammo[g.am]<=0){if(!e.rlw||time-e.rlw>1){e.rlw=time;pop(e,'No '+AMMO[g.am].n.toLowerCase()+' ammo','#ff6b6b')}return}
  e.rl=g.rl;e.rlSlot=e.cur;if(!e.bot)snd('rl',e.x,e.y,e)}
 function finishReload(e){const it=e.inv[e.rlSlot];e.rl=0;if(!it||it.k!=='gun'||e.cur!==e.rlSlot)return;const g=GUNS[it.g],need=g.mag-it.mag,take=e.bot?need:Math.min(need,e.ammo[g.am]);it.mag+=take;if(!e.bot)e.ammo[g.am]-=take}
 function startUse(e){if(e.using)return;const it=curItem(e);if(!it||it.k!=='use')return;
  const ok=it.u==='med'?e.hp<100:it.u==='flask'?e.sh<100:e.sh<50;if(!ok){if(!e.usw||time-e.usw>1){e.usw=time;pop(e,it.u==='med'?'Health is full':'Shield is full','#ff6b6b')}return}
  e.using={slot:e.cur,t:0,T:USE[it.u].t,u:it.u}}
 function updUse(e,dt){const u=e.using;if(!u)return;const it=e.inv[u.slot];if(e.cur!==u.slot||!it||it.u!==u.u||e.mode!=='combat'){e.using=null;return}
  u.t+=dt;if(u.t<u.T)return;e.using=null;
  if(u.u==='med'){e.hp=Math.min(100,e.hp+50);pop(e,'+50 health','#8cff7a')}else if(u.u==='flask'){e.sh=Math.min(100,e.sh+50);pop(e,'+50 shield','#7cc8ff')}else{e.sh=Math.min(50,e.sh+25);pop(e,'+25 shield','#7cc8ff')}
  if(--it.n<=0)e.inv[u.slot]=null;if(!e.bot)snd('heal',e.x,e.y,e)}
 function hurt(e,d,src){
  if(!e.alive||e.alt>0||e.onB)return;if(src&&src!==e&&src.team===e.team)return;let r=d;const hadSh=e.sh>0;if(e.sh>0){const a=Math.min(e.sh,r);e.sh-=a;r-=a}e.hp-=r;e.hit=.15;
  E({t:'h',x:RD(e.x),y:RD(e.y),d:RD(d),by:src?src.i:-1,to:e.i,s:hadSh?1:0});
  if(e.hp<=0)kill(e,src)}
 function removeObs(o){const i=obs.indexOf(o);if(i>=0)obs.splice(i,1);OG.remove(o);dO.set(o.id,0);burst(o.x,o.y,MATS[o.m].c,22,220)}
 function explode(x,y,r,dmg,own){
  E({t:'x',x:RD(x),y:RD(y),r});
  for(const e of ents)if(e.alive&&e!==own){const d=Math.hypot(e.x-x,e.y-y);if(d<r+e.r)hurt(e,dmg*Math.max(.35,1-d/(r+e.r)),own)}
  for(const w of WG.query(x-r,y-r,x+r,y+r)){const nx=clamp(x,w.x,w.x+w.w),ny=clamp(y,w.y,w.y+w.h);if(Math.hypot(x-nx,y-ny)<r){w.hp-=220;dW.add(w)}}
  for(const p of pads)if(inRect(x,y,p,r)){p.hp-=220;dP.add(p)}
  for(const o of OG.query(x-r,y-r,x+r,y+r))if(Math.hypot(o.x-x,o.y-y)<r+o.r){o.hp-=50;if(o.hp<=0)removeObs(o);else dO.set(o.id,o.hp)}}
 function aliveTeams(){const s=new Set();for(const e of ents)if(e.alive)s.add(e.team);return s}
 function kill(e,src){
  e.alive=false;e.hp=0;e.using=null;burst(e.x,e.y,e.col,26,260);
  if(src&&src!==e)src.kills++;
  E({t:'feed',txt:src?src.name+' eliminated '+e.name:e.name+' was lost in the storm',m:[e.i,src?src.i:-1]});
  e.inv.forEach(it=>{if(it)addItem_({...it,x:e.x+R(-28,28),y:e.y+R(-28,28)})});
  for(const m of MK)if(e.mats[m]>0)addItem_({x:e.x+R(-24,24),y:e.y+R(-24,24),k:'mats',m,n:Math.min(90,e.mats[m])});
  for(const a of AK)if(e.ammo[a]>0)addItem_({x:e.x+R(-24,24),y:e.y+R(-24,24),k:'ammo',a,n:e.ammo[a]});
  if(e.bot)for(const it of e.inv)if(it&&it.k==='gun')addItem_(ammoFor(it.g,e.x+R(-24,24),e.y+R(-24,24)));
  const at=aliveTeams();if(!at.has(e.team)){const pl=at.size+1;for(const x of ents)if(x.team===e.team)x.place=pl}
  E({t:'dead',i:e.i,by:src?src.i:-1,place:e.place||0});
  if(!overAt){if(at.size<=1)overAt=time+2.5;else if(!ents.some(x=>x.alive&&!x.bot))overAt=time+4}}
 function throwNade(e,tx,ty){if(e.ncd>0||e.alt>0||e.onB)return;let slot=e.cur>=0&&e.inv[e.cur]&&e.inv[e.cur].u==='nade'?e.cur:e.inv.findIndex(s=>s&&s.u==='nade');if(slot<0)return;
  const it=e.inv[slot],dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1,L=Math.min(d,400);
  nades.push({sx:e.x,sy:e.y,ex:e.x+dx/d*L,ey:e.y+dy/d*L,t:0,T:.35+L/900,own:e});e.ncd=.7;if(--it.n<=0)e.inv[slot]=null;snd('nt',e.x,e.y,e)}
 function harvest(e){
  if(e.sw>0||e.alt>0)return;e.sw=.28;const c=Math.cos(e.ang),s=Math.sin(e.ang),hx=e.x+c*30,hy=e.y+s*30;
  for(const o of ents)if(o!==e&&o.alive&&!o.alt&&!o.onB&&o.team!==e.team&&Math.hypot(o.x-hx,o.y-hy)<o.r+16){hurt(o,20,e);return}
  for(const w of WG.query(hx-16,hy-16,hx+16,hy+16))if(blocks(w)&&inRect(hx,hy,w,10)){w.hp-=60;dW.add(w);burst(hx,hy,w.kind==='build'?MATS[w.mat].c:w.col,8,120);if(w.kind!=='build'){e.mats[w.mat]=Math.min(999,e.mats[w.mat]+8);pop(e,'+8 '+MATS[w.mat].n.toLowerCase(),MATS[w.mat].c)}snd('hw',e.x,e.y,e);return}
  for(const o of OG.query(hx-70,hy-70,hx+70,hy+70))if(o.t!=='fountain'&&Math.hypot(o.x-hx,o.y-hy)<o.r+14){o.hp-=34;e.mats[o.m]=Math.min(999,e.mats[o.m]+o.yl);burst(hx,hy,MATS[o.m].c,8,140);pop(e,'+'+o.yl+' '+MATS[o.m].n.toLowerCase(),MATS[o.m].c);snd(o.m==='wood'?'ht':o.m==='stone'?'hr':'hm',e.x,e.y,e);if(o.hp<=0)removeObs(o);else dO.set(o.id,o.hp);return}}
 // ---------- building ----------
 function ghost(e){
  const reach=G*2.1;let wx=e.aimX,wy=e.aimY,dx=wx-e.x,dy=wy-e.y,d=Math.hypot(dx,dy)||1;if(d>reach){wx=e.x+dx/d*reach;wy=e.y+dy/d*reach}
  const p=e.piece;let g;
  if(p==='wall'){const cx=Math.floor(wx/G),cy=Math.floor(wy/G),fx=wx/G-cx,fy=wy/G-cy,m=Math.min(fx,1-fx,fy,1-fy);let ex=0,ey=0;if(m===fx)ex=-1;else if(m===1-fx)ex=1;else if(m===fy)ey=-1;else ey=1;g={type:'wall',rs:[wallEdge(cx,cy,ex,ey)]}}
  else if(p==='box'){const cx=Math.floor(e.x/G),cy=Math.floor(e.y/G);g={type:'box',rs:[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>wallEdge(cx,cy,a,b))}}
  else{const cx=Math.floor(wx/G),cy=Math.floor(wy/G);let rdx=0,rdy=0;
   if(p==='ramp'){if(e.rot>=0)[rdx,rdy]=[[1,0],[0,1],[-1,0],[0,-1]][e.rot];else{const ddx=(cx+.5)*G-e.x,ddy=(cy+.5)*G-e.y;if(Math.abs(ddx)>=Math.abs(ddy))rdx=Math.sign(ddx)||1;else rdy=Math.sign(ddy)||1}}
   g={type:p,x:cx*G,y:cy*G,dx:rdx,dy:rdy}}
  g.ok=e.mats[e.mat]>=10&&(g.rs?g.rs.some(wallFree):padFree(g.x,g.y));return g}
 function wallFree(r){if(Math.hypot(r.x+r.w/2-CX,r.y+r.h/2-CY)>ISL-10)return false;for(const o of WG.query(r.x,r.y,r.x+r.w,r.y+r.h))if(o.x<r.x+r.w-4&&o.x+o.w>r.x+4&&o.y<r.y+r.h-4&&o.y+o.h>r.y+4)return false;return true}
 function padFree(x,y){return Math.hypot(x+G/2-CX,y+G/2-CY)<ISL-30&&!pads.some(p=>p.x===x&&p.y===y)&&!houses.some(h=>inRect(x+G/2,y+G/2,h,0))}
 function place(e,g){
  if(!g.ok||e.bcd>0)return false;const M=MATS[e.mat];let n=0;
  if(g.rs){for(const r of g.rs)if(e.mats[e.mat]>=10&&wallFree(r)){addWallObj({...r,hp:M.hp*.15,max:M.hp,kind:'build',mat:e.mat,bt:M.bt,bT:M.bt,col:M.c});e.mats[e.mat]-=10;n++}}
  else{const p={id:nid++,x:g.x,y:g.y,w:G,h:G,type:g.type,dx:g.dx,dy:g.dy,hp:M.hp*.12,max:M.hp*.8,mat:e.mat,bt:M.bt,bT:M.bt};pads.push(p);dP.add(p);e.mats[e.mat]-=10;n=1}
  if(!n)return false;e.bcd=e.bot?1.1:g.type==='box'?.45:.09;
  snd('b'+e.mat[0],e.x,e.y,e);
  for(const o of ents)if(o.alive&&!o.alt&&!o.onB)collide(o);return true}
 function botBuild(e,type,ax,ay){const p=e.piece;e.piece=type;e.aimX=ax;e.aimY=ay;place(e,ghost(e));e.piece=p}
 // ---------- interaction ----------
 function nearest(list,e,r,f){let b=null,bd=r;for(const c of list)if(!f||f(c)){const d=Math.hypot((c.x+(c.w||0)/2)-e.x,(c.y+(c.h||0)/2)-e.y);if(d<bd){bd=d;b=c}}return b}
 const nearChest=(e,r)=>nearest(chests,e,r,c=>!c.open),nearAbox=(e,r)=>nearest(aboxes,e,r,c=>!c.open),nearDrop=(e,r)=>nearest(drops,e,r,d=>!d.open&&d.t<=0),nearDoor=(e,r)=>nearest(WG.query(e.x-r,e.y-r,e.x+r,e.y+r),e,r,w=>w.kind==='door'),nearPick=(e,r)=>nearest(items,e,r,i=>i.k==='gun'||i.k==='use'),nearVend=(e,r)=>nearest(vends,e,r);
 function openChest(c,e){c.open=true;oC.push(c.id);burst(c.x,c.y,'#ffd23f',24,200);const it=gunItem(c.x-26,c.y+26,1,2);
  addItem_(it);addItem_(ammoFor(it.g,c.x+4,c.y+36));addItem_({x:c.x+28,y:c.y+24,k:'use',u:pick(['med','flask','sip','nade']),n:Math.random()<.5?2:1});addItem_({x:c.x,y:c.y-28,k:'mats',m:pick(MK),n:30});snd('ch',c.x,c.y,e)}
 function openAbox(c,e){c.open=true;oA.push(c.id);burst(c.x,c.y,'#8fd86a',14,160);for(let i=0;i<2;i++){const t=pick(AK);addItem_({x:c.x+(i?18:-18),y:c.y+22,k:'ammo',a:t,n:AMMO[t].box})}snd('ab',c.x,c.y,e)}
 function openDrop(d,e){d.open=true;burst(d.x,d.y,'#5fc8ff',30,240);const it=gunItem(d.x-30,d.y+26,3,3);
  addItem_(it);addItem_(ammoFor(it.g,d.x-30,d.y+52));addItem_({x:d.x+30,y:d.y+26,k:'use',u:'flask',n:2});addItem_({x:d.x,y:d.y+40,k:'use',u:'nade',n:3});addItem_({x:d.x,y:d.y-30,k:'mats',m:'metal',n:60});snd('ch',d.x,d.y,e)}
 function toggleDoor(w,e){w.open=!w.open;dW.add(w);snd('dr',w.x,w.y,e);if(!w.open)for(const o of ents)if(o.alive&&!o.alt&&!o.onB)collide(o)}
 function buyVend(v,e){const tot=e.mats.wood+e.mats.stone+e.mats.metal;if(tot<200){pop(e,'Needs 200 mats','#ff6b6b');snd('no',e.x,e.y,e);return}
  let need=200;for(const m of MK){const t=Math.min(need,e.mats[m]);e.mats[m]-=t;need-=t}const it=gunItem(v.x,v.y+40,2,3);addItem_(it);addItem_(ammoFor(it.g,v.x+26,v.y+44));burst(v.x,v.y,'#7cf',20,180);snd('v',v.x,v.y,e)}
 function use(e){
  if(e.onB){if(blimp.t>.8)jump(e);return}if(e.alt>0)return;let t;
  if(t=nearDrop(e,56))return openDrop(t,e);if(t=nearChest(e,50))return openChest(t,e);if(t=nearAbox(e,44))return openAbox(t,e);if(t=nearVend(e,56))return buyVend(t,e);
  const it=nearPick(e,48);if(it){if(addItem(e,it)){removeItem(it);pop(e,'+'+itemName(it),'#ffe066');snd('pk',e.x,e.y,e);return}
   if(e.cur<0){pop(e,'Inventory full — pick a slot to swap','#ff6b6b');return}
   dropItem(e,e.cur);removeItem(it);e.inv[e.cur]=it.k==='gun'?{k:'gun',g:it.g,rar:it.rar,mag:it.mag}:{k:'use',u:it.u,n:it.n};e.rl=0;e.using=null;snd('pk',e.x,e.y,e);return}
  if(t=nearDoor(e,62))toggleDoor(t,e)}
 function promptFor(e){
  if(!e.alive)return 0;if(e.onB)return['jump out',0];if(e.alt>0)return 0;let v,dr,it;
  if(nearDrop(e,56))return['open supply drop',0];if(nearChest(e,50))return['open chest',0];if(nearAbox(e,44))return['open ammo box',0];
  if(v=nearVend(e,56))return['trade 200 mats for an Epic+ weapon',e.mats.wood+e.mats.stone+e.mats.metal<200?1:0];
  if(it=nearPick(e,48)){const full=e.inv.indexOf(null)<0&&!(it.k==='use'&&e.inv.some(s=>s&&s.u===it.u&&s.n<USE[it.u].max));return[(full?'swap for ':'pick up ')+itemName(it),0]}
  if(dr=nearDoor(e,62))return[(dr.open?'close':'open')+' door',0];return 0}
 function jump(e){if(!e.onB)return;const p=blimpPos(Math.min(blimp.t,blimp.T));e.onB=false;e.alt=1;e.glide=6.5;e.x=p.x+R(-20,20);e.y=p.y+R(-20,20);if(!e.bot){snd('jp',e.x,e.y,e);for(const b of ents)if(b.bot&&b.mate===e&&b.onB)b.dropAt=blimp.t+R(.2,.9)}}
 function land(e){e.alt=0;e.glide=0;clampIsl(e);collide(e);burst(e.x,e.y,'#fff',10,120);if(!e.bot)snd('ld',e.x,e.y,e)}
 function los(x1,y1,x2,y2){const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/22);
  for(let i=1;i<n;i++){const x=x1+(x2-x1)*i/n,y=y1+(y2-y1)*i/n;for(const o of OG.at(x,y))if((x-o.x)**2+(y-o.y)**2<o.r*o.r*.8)return false;for(const w of WG.at(x,y))if(blocks(w)&&x>w.x&&x<w.x+w.w&&y>w.y&&y<w.y+w.h)return false}
  return true}
 // ---------- bots ----------
 function botPick(e,d){let best=-1,sc=-9;e.inv.forEach((it,i)=>{if(!it||it.k!=='gun')return;let s={pistol:1.2,smg:d<350?4:2,burst:d<650?3.6:3,rifle:d<500?3:4.5,shotgun:d<220?6:.5,sniper:d>480?5:.8,rocket:d>160&&d<600?4.6:.3}[it.g]+it.rar*.3;if(it.mag===0)s-=1.5;if(s>sc){sc=s;best=i}});
  if(best>=0&&best!==e.cur){e.cur=best;e.rl=0;e.using=null;e.cool=Math.max(e.cool,.2)}return best>=0}
 function bot(e,dt){
  const A=e.ai;A.t-=dt;A.st-=dt;A.wt-=dt;A.uns-=dt;A.sk-=dt;
  if(A.t<=0){A.t=D.reac+R(0,.25);let best=null,bd=D.view;
   for(const o of ents)if(o!==e&&o.alive&&!o.alt&&!o.onB&&o.team!==e.team){const dx=o.x-e.x,dy=o.y-e.y;if(Math.abs(dx)>bd||Math.abs(dy)>bd)continue;const d=Math.hypot(dx,dy);if(d<bd&&!(o.bush&&d>140&&o.cool<-.8)&&los(e.x,e.y,o.x,o.y)){bd=d;best=o}}
   A.tgt=best;if(best)botPick(e,bd)}
  let mx=0,my=0;const T=A.tgt&&A.tgt.alive?A.tgt:null;
  const gx=storm.nx,gy=storm.ny,gr=storm.state==='done'?0:storm.nr,toG=Math.hypot(gx-e.x,gy-e.y)||1;
  const urgent=Math.hypot(e.x-storm.x,e.y-storm.y)>storm.r-60,needMove=toG>Math.max(gr*.75,40)&&(storm.state==='shrink'||storm.t<20||urgent);
  const armed=e.inv.some(s=>s&&s.k==='gun');
  if(T&&!urgent&&(armed||Math.hypot(T.x-e.x,T.y-e.y)<120)){
   const dx=T.x-e.x,dy=T.y-e.y,d=Math.hypot(dx,dy)||1;e.ang=Math.atan2(dy,dx);e.aimX=T.x;e.aimY=T.y;
   if(!armed){e.cur=-1;mx=dx/d;my=dy/d;if(d<46)harvest(e)}
   else{if(!curGun(e))botPick(e,d);const it=curGun(e),g=it?GUNS[it.g]:GUNS.pistol,want=Math.min(g.rng*.55,420),f=d>want+60?1:d<want-90?-1:0;
    if(A.st<=0){A.st=R(.5,1.5);A.strafe=Math.random()<.5?-1:1}
    mx=dx/d*f-dy/d*A.strafe*.9;my=dy/d*f+dx/d*A.strafe*.9;
    if(needMove){mx+=(gx-e.x)/toG*.7;my+=(gy-e.y)/toG*.7}
    if(it&&d<g.rng*.95)fire(e,it);
    if(Math.random()<dt*.25&&d>130&&d<400&&e.inv.some(s=>s&&s.u==='nade'))throwNade(e,T.x,T.y);
    if(e.hp+e.sh<70&&e.mats.wood>=10&&Math.random()<dt*1.2){e.mat='wood';if(Math.random()<.45&&e.mats.wood>=40)botBuild(e,'box',e.x,e.y);else botBuild(e,'wall',e.x+dx/d*60,e.y+dy/d*60)}
    else if(T.el&&!e.el&&e.mats.wood>=10&&d<300&&Math.random()<dt*.6){e.mat='wood';botBuild(e,'ramp',e.x+dx/d*90,e.y+dy/d*90)}}
  }else{
   const md=e.mate&&e.mate.alive&&!e.mate.alt&&!e.mate.onB?Math.hypot(e.mate.x-e.x,e.mate.y-e.y):0;
   if(urgent||needMove){mx=(gx-e.x)/toG;my=(gy-e.y)/toG}
   else if(md>340){mx=(e.mate.x-e.x)/md;my=(e.mate.y-e.y)/md}
   else{
    const hs=e.inv.findIndex(s=>s&&s.k==='use'&&((s.u==='med'&&e.hp<75)||(s.u==='flask'&&e.sh<60)||(s.u==='sip'&&e.sh<40)));
    if(hs>=0&&!e.using){e.cur=hs;startUse(e)}
    if(!e.using){let c=A.goal;if(!c||c.open||(c.k&&!items.includes(c))){c=null;let bd=700;
      for(const h of drops)if(!h.open&&h.t<=0&&Math.hypot(h.x-e.x,h.y-e.y)<1000){c=h;bd=0;break}
      if(!c&&!armed)for(const it of items)if(it.k==='gun'){const d=Math.hypot(it.x-e.x,it.y-e.y);if(d<bd){bd=d;c=it}}
      if(!c)for(const h of chests)if(!h.open){const d=Math.hypot(h.x-e.x,h.y-e.y);if(d<bd&&Math.hypot(h.x-gx,h.y-gy)<Math.max(gr,250)){bd=d;c=h}}
      A.goal=c}
     if(c){const d=Math.hypot(c.x-e.x,c.y-e.y)||1;mx=(c.x-e.x)/d;my=(c.y-e.y)/d;if(d<40){if(drops.includes(c))openDrop(c,e);else if(chests.includes(c))openChest(c,e);A.goal=null}}
     else{if(A.wt<=0||Math.hypot(A.wx-e.x,A.wy-e.y)<40){const a=R(0,TAU),r=Math.sqrt(Math.random())*Math.max(gr*.8,60);A.wx=gx+Math.cos(a)*r;A.wy=gy+Math.sin(a)*r;A.wt=R(3,6)}
      const d=Math.hypot(A.wx-e.x,A.wy-e.y)||1;mx=(A.wx-e.x)/d*.75;my=(A.wy-e.y)/d*.75}}}
   if(mx||my)e.ang=Math.atan2(my,mx);
   const it=curGun(e);if(it&&it.mag<GUNS[it.g].mag)reload(e);
   if(!curItem(e)&&armed&&!e.using)botPick(e,400)}
  const dr=nearDoor(e,48);if(dr&&!dr.open)toggleDoor(dr,e);
  if(A.uns>0){mx=A.ux;my=A.uy}
  if(A.sk<=0){A.sk=.8;if((mx||my)&&Math.hypot(e.x-A.lx,e.y-A.ly)<25){const a=R(0,TAU);A.ux=Math.cos(a);A.uy=Math.sin(a);A.uns=.6;A.wt=0;A.goal=null}A.lx=e.x;A.ly=e.y}
  move(e,mx,my,D.spd,dt)}
 function human(e,dt){
  const p=e.inp;e.aimX=p.ax;e.aimY=p.ay;
  if(e.alt>0){move(e,p.mx,p.my,460,dt);if(p.mx||p.my)e.ang=Math.atan2(p.my,p.mx);return}
  e.ads=!!p.ads&&e.mode==='combat'&&!!curGun(e);
  move(e,p.mx,p.my,p.sp&&!e.ads&&!e.using?300:235,dt);e.ang=p.ang;
  if(p.fire){if(e.mode==='build')place(e,ghost(e));else action(e)}
  if(p.tap){p.tap=0;p.fire=0}}
 // ---------- step ----------
 function step(dt){
  if(over)return;time+=dt;blimp.t+=dt;updStorm(dt);
  const bp=blimpPos(Math.min(blimp.t,blimp.T));
  for(const d of drops)if(d.t>0){d.t-=dt;if(d.t<=0){burst(d.x,d.y,'#fff',20,200);snd('dl',d.x,d.y,null)}}
  for(const e of ents){if(!e.alive)continue;
   if(e.onB){e.x=bp.x;e.y=bp.y;if((e.bot&&blimp.t>=e.dropAt)||blimp.t>=blimp.T)jump(e);continue}
   e.cool-=dt;e.bcd-=dt;e.ncd-=dt;e.hit=Math.max(0,e.hit-dt);e.sw=Math.max(0,e.sw-dt);
   if(e.rl>0){if(e.cur!==e.rlSlot)e.rl=0;else{e.rl-=dt;if(e.rl<=0)finishReload(e)}}
   updUse(e,dt);
   if(e.alt<=0&&e.fly<=0&&Math.hypot(e.x-storm.x,e.y-storm.y)>storm.r){e.hp-=storm.dps*dt;if(e.hp<=0){kill(e,null);continue}}
   if(e.fly>0){e.fly-=dt;e.x+=e.fvx*dt;e.y+=e.fvy*dt;clampIsl(e);if(e.fly<=0)land(e);continue}
   if(e.alt>0){e.glide-=dt;if(e.bot){if(e.mate&&e.mate.alive&&!e.mate.onB){e.tx=e.mate.x+40;e.ty=e.mate.y+40}const dx=e.tx-e.x,dy=e.ty-e.y,d=Math.hypot(dx,dy);if(d>10)move(e,dx/d,dy/d,460,dt)}else human(e,dt);if(e.glide<=0)land(e);continue}
   if(e.bot)bot(e,dt);else human(e,dt);
   e.el=false;for(const p of pads)if(e.x>p.x&&e.x<p.x+p.w&&e.y>p.y&&e.y<p.y+p.h){e.el=true;break}
   e.bush=bushes.some(b=>Math.abs(b.x-e.x)<b.r&&Math.hypot(b.x-e.x,b.y-e.y)<b.r);
   for(const j of jumps)if(Math.abs(j.x-e.x)<26&&Math.hypot(j.x-e.x,j.y-e.y)<24){let a=e.ang;if(e.bot)a=Math.atan2(storm.ny-e.y,storm.nx-e.x)+R(-.5,.5);e.fly=1.1;e.alt=.01;e.fvx=Math.cos(a)*640;e.fvy=Math.sin(a)*640;burst(j.x,j.y,'#ff4f9a',14,200);snd('jp',j.x,j.y,e);break}
   pickups(e,dt)}
  for(const b of bullets){
   for(let s=0;s<3&&!b.dead;s++){b.x+=b.vx*dt/3;b.y+=b.vy*dt/3;
    for(const o of OG.at(b.x,b.y))if((b.x-o.x)**2+(b.y-o.y)**2<o.r*o.r){b.dead=1;burst(b.x,b.y,MATS[o.m].c,4,90);break}
    if(b.dead)break;
    for(const w of WG.at(b.x,b.y))if(blocks(w)&&!(b.hi&&w.kind==='build')&&b.x>w.x&&b.x<w.x+w.w&&b.y>w.y&&b.y<w.y+w.h){if(!b.ex){w.hp-=b.dmg;dW.add(w)}b.dead=1;burst(b.x,b.y,w.kind==='build'?MATS[w.mat].c:w.col,4,90);break}
    if(b.dead)break;
    for(const e of ents)if(e.alive&&!e.alt&&!e.onB&&e!==b.own&&Math.abs(b.x-e.x)<20&&(b.x-e.x)**2+(b.y-e.y)**2<(e.r+2)**2){if(e.team===b.own.team)continue;if(!b.ex)hurt(e,b.dmg,b.own);b.dead=1;burst(b.x,b.y,'#ff5a5a',5,120);break}}
   b.life-=dt;if(b.life<=0)b.dead=1;
   if(b.dead&&b.ex&&!b.boom){b.boom=1;explode(b.x,b.y,95,b.dmg,b.own)}}
  bullets=bullets.filter(b=>!b.dead);
  for(const n of nades){n.t+=dt;if(n.t>=n.T&&!n.done){n.done=1;explode(n.ex,n.ey,115,75,n.own)}}nades=nades.filter(n=>!n.done);
  walls=walls.filter(w=>{if(w.bt>0){w.bt-=dt;w.hp=Math.min(w.max,w.hp+w.max*.85/w.bT*dt);dW.add(w)}if(w.hp>0)return true;WG.remove(w);dW.delete(w);rW.add(w.id);burst(w.x+w.w/2,w.y+w.h/2,w.kind==='build'?MATS[w.mat].c:w.col,16,200);return false});
  pads=pads.filter(p=>{if(p.bt>0){p.bt-=dt;p.hp=Math.min(p.max,p.hp+p.max*.88/p.bT*dt);dP.add(p)}if(p.hp>0)return true;dP.delete(p);rP.add(p.id);burst(p.x+G/2,p.y+G/2,MATS[p.mat].c,18,200);return false});
  if(overAt&&time>=overAt){over=true;const at=aliveTeams();if(at.size===1){const t=[...at][0];for(const e of ents)if(e.team===t)e.place=1}}}
 // ---------- network views ----------
 const encW=w=>[w.id,RD(w.x),RD(w.y),w.w,w.h,WKIND.indexOf(w.kind),MK.indexOf(w.mat),RD(100*w.hp/w.max),w.open?1:0,w.bt>0?RD(100*(1-w.bt/w.bT)):100,colIdx(w.col)];
 const encP=p=>[p.id,p.x,p.y,PIECES.indexOf(p.type),p.dx,p.dy,MK.indexOf(p.mat),RD(100*p.hp/p.max),p.bt>0?RD(100*(1-p.bt/p.bT)):100];
 const encI=it=>[it.id,RD(it.x),RD(it.y),IK.indexOf(it.k),it.k==='gun'?GK.indexOf(it.g):it.k==='use'?UK.indexOf(it.u):it.k==='ammo'?AK.indexOf(it.a):MK.indexOf(it.m),it.k==='gun'?it.rar:it.n];
 const roster=()=>ents.map(e=>[e.name,e.col,e.bot?1:0,e.team]);
 function init(id){const e=byId.get(id);return{t:'init',me:e?e.i:-1,mode:opt.mode||'solo',ro:roster(),P:Array.from(P.slice(0,256)),lakes:lakes.map(l=>[l.x,l.y,l.r,l.type==='ice'?1:0]),roads:roads.map(r=>[r.x,r.y,r.w,r.h]),
  houses:houses.map(h=>[h.x,h.y,h.w,h.h,BIOK.indexOf(h.b),h.roof]),bushes:bushes.map(b=>[RD(b.x),RD(b.y),RD(b.r),+b.s.toFixed(2),BIOK.indexOf(b.b)]),vends:vends.map(v=>[RD(v.x),RD(v.y)]),jumps:jumps.map(v=>[RD(v.x),RD(v.y)]),
  obs:obs.map(o=>[o.id,RD(o.x),RD(o.y),RD(o.r),OKK.indexOf(o.t),+o.rot.toFixed(2),RD(100*o.hp/o.max)]),walls:walls.map(encW),items:items.map(encI),
  chests:chests.map(c=>[c.id,RD(c.x),RD(c.y),c.open?1:0]),aboxes:aboxes.map(c=>[c.id,RD(c.x),RD(c.y),c.open?1:0]),cols:COLK,
  blimp:[+blimp.a.toFixed(4),RD(blimp.x0),RD(blimp.y0)]}}
 function snapShared(){
  const o={t:'s',tm:+time.toFixed(2),bt:+blimp.t.toFixed(2),
   e:ents.map(e=>e.alive?[RD(e.x),RD(e.y),+e.ang.toFixed(2),Math.ceil(e.hp),Math.ceil(e.sh),e.onB?2:e.alt>0?1:0,e.el?1:0,e.fly>0?1:0,
    e.mode==='build'?-2:e.cur<0?-1:(()=>{const it=e.inv[e.cur];return !it?-3:it.k==='gun'?GK.indexOf(it.g):-10-UK.indexOf(it.u)})(),
    (()=>{const it=curGun(e);return it?it.rar:0})(),+e.sw.toFixed(2),e.hit>0?1:0,MK.indexOf(e.mat),e.using?+(e.using.t/e.using.T).toFixed(2):0]:0),
   bl:bullets.map(b=>[RD(b.x),RD(b.y),RD(b.vx),RD(b.vy),b.c]),
   n:nades.map(n=>[RD(n.sx),RD(n.sy),RD(n.ex),RD(n.ey),+(n.t/n.T).toFixed(2)]),
   st:[RD(storm.x),RD(storm.y),RD(storm.r),RD(storm.nx),RD(storm.ny),RD(storm.nr),storm.state==='wait'?0:storm.state==='shrink'?1:2,+storm.t.toFixed(1)],
   d:drops.map(d=>[RD(d.x),RD(d.y),+Math.max(0,d.t).toFixed(2),d.open?1:0]),ev};
  if(dW.size)o.wu=[...dW].map(encW);if(rW.size)o.wr=[...rW];
  if(dP.size)o.pu=[...dP].map(encP);if(rP.size)o.pr=[...rP];
  if(aI.length)o.ia=aI.filter(it=>items.includes(it)).map(encI);if(rI.size)o.ir=[...rI];
  if(dO.size)o.ou=[...dO].map(([id,hp])=>{const ob=obs.find(x=>x.id===id);return[id,ob?RD(100*hp/ob.max):0]});
  if(oC.length)o.co=oC.slice();if(oA.length)o.ao=oA.slice();
  if(rosterDirty)o.ro=roster();
  const s=JSON.stringify(o);ev=[];dW.clear();rW.clear();dP.clear();rP.clear();aI.length=0;rI.clear();dO.clear();oC.length=0;oA.length=0;rosterDirty=false;return s}
 function you(id){const e=byId.get(id);if(!e)return null;const g=curGun(e);
  return{i:e.i,inv:e.inv.map(it=>!it?0:it.k==='gun'?[0,GK.indexOf(it.g),it.rar,it.mag]:[1,UK.indexOf(it.u),it.n]),cur:e.cur,mode:e.mode,piece:e.piece,mat:e.mat,rot:e.rot,mats:e.mats,ammo:e.ammo,
   rl:e.rl>0&&g?+(1-e.rl/GUNS[g.g].rl).toFixed(2):0,use:e.using?[UK.indexOf(e.using.u),+(e.using.t/e.using.T).toFixed(2)]:0,k:e.kills,pr:promptFor(e),ads:e.ads?1:0}}
 function input(id,m){const e=byId.get(id);if(!e||e.bot)return;const p=e.inp;
  p.mx=clamp(num(m.mx,0),-1,1);p.my=clamp(num(m.my,0),-1,1);p.ang=num(m.ang,p.ang);p.ax=num(m.ax,e.x);p.ay=num(m.ay,e.y);p.sp=!!m.sp;p.ads=!!m.ads;
  if(m.f)p.fire=1;else if(!p.tap)p.fire=0;if(m.tap){p.fire=1;p.tap=1}}
 function action(id,m){const e=byId.get(id);if(!e||e.bot||!e.alive||over)return;
  switch(m.a){
   case'use':use(e);break;case'jump':if(e.onB&&blimp.t>.8)jump(e);break;
   case'reload':if(e.mode==='build'){e.rot=e.rot>=3?-1:e.rot+1}else reload(e);break;
   case'slot':if(!e.onB&&e.alt<=0)selectSlot(e,num(m.v,0)|0);break;
   case'cyc':{if(e.onB)break;const d=m.v>0?1:-1;if(e.mode==='build'){e.piece=PIECES[(PIECES.indexOf(e.piece)+d+4)%4];break}let i=e.cur+d;if(i>4)i=-1;if(i<-1)i=4;selectSlot(e,i);break}
   case'nade':throwNade(e,num(m.x,e.x),num(m.y,e.y));break;
   case'build':if(e.onB||e.alt>0)break;e.using=null;e.rl=0;if(PIECES.includes(m.v)){e.mode='build';e.piece=m.v}else e.mode=e.mode==='build'?'combat':'build';break;
   case'piece':if(PIECES.includes(m.v))e.piece=m.v;break;
   case'mat':{const i=MK.indexOf(e.mat);for(let k=1;k<=3;k++){const mm=MK[(i+k)%3];if(e.mats[mm]>0||k===3){e.mat=mm;break}}break}
   case'rot':e.rot=e.rot>=3?-1:e.rot+1;break}}
 function dropPlayer(id){const e=byId.get(id);if(!e)return;byId.delete(id);e.bot=true;e.name+=' (bot)';rosterDirty=true;if(e.onB)e.dropAt=blimp.t+.5;
  if(!overAt&&!ents.some(x=>x.alive&&!x.bot))overAt=time+1}
 function results(){return ents.map(e=>({name:e.name,col:e.col,bot:e.bot?1:0,kills:e.kills,place:e.place||0,alive:e.alive?1:0,i:e.i,team:e.team})).sort((a,b)=>((a.place||0.5)-(b.place||0.5))||(a.team-b.team)||(b.kills-a.kills))}
 return{step,input,action,init,snapShared,you,dropPlayer,results,get over(){return over}};
}
module.exports={createGame,PCOLS};
