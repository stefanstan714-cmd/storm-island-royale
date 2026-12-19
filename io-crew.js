// Airlock — hidden saboteur game. Original take: no borrowed names or art.
// Room kind 'crew', so every client message starts with 'c'.
module.exports=({rooms,newCode,leave})=>{
 const MAXP=10,MINP=4;
 const W=2000,H=1400;
 const KILL_CD=26000, KILL_R=120, MEET_TALK=22000, MEET_VOTE=28000, SAB_CD=30000;
 const BOTNAMES=['Rust','Pip','Ваl','Nox','Juno','Kel','Wren','Ada','Six','Toko','Mim','Dex'];
 const COLS=['#ff5d6c','#4aa3ff','#2fd47c','#ffd23f','#a863ff','#ff9a3d','#7fe3ff','#ff7fd0','#9bd14a','#c0c6d8'];

 // --- station map: walkable rects + doorways, shared with the client ---
 const ROOMS=[
  {n:'Medbay',   x:120, y:120, w:380, h:300},
  {n:'Reactor',  x:120, y:520, w:340, h:360},
  {n:'Engine',   x:120, y:980, w:380, h:300},
  {n:'Cafeteria',x:700, y:120, w:520, h:380},
  {n:'Storage',  x:760, y:760, w:420, h:420},
  {n:'Bridge',   x:1440,y:120, w:420, h:320},
  {n:'Lab',      x:1460,y:540, w:400, h:320},
  {n:'Comms',    x:1420,y:960, w:440, h:320},
 ];
 const HALLS=[
  {x:460,y:250,w:260,h:90},{x:440,y:640,w:300,h:90},{x:440,y:1090,w:340,h:90},
  {x:880,y:490,w:110,h:280},{x:1180,y:250,w:270,h:90},{x:1160,y:930,w:270,h:90},
  {x:1600,y:430,w:100,h:120},{x:1600,y:850,w:100,h:120},
  {x:1180,y:630,w:290,h:90},{x:900,y:1170,w:110,h:120},
 ];
 const AREAS=ROOMS.concat(HALLS);
 const STATIONS=[
  {id:0,n:'Reroute power',  x:250, y:230},
  {id:1,n:'Prime coolant',  x:250, y:690},
  {id:2,n:'Align thrust',   x:250, y:1130},
  {id:3,n:'Sort supplies',  x:900, y:300},
  {id:4,n:'Scan manifest',  x:1080,y:380},
  {id:5,n:'Stack crates',   x:900, y:950},
  {id:6,n:'Patch hull',     x:1050,y:1080},
  {id:7,n:'Plot course',    x:1600,y:240},
  {id:8,n:'Run samples',    x:1650,y:650},
  {id:9,n:'Boost signal',   x:1600,y:1080},
  {id:10,n:'Log vitals',    x:400, y:200},
  {id:11,n:'Vent exhaust',  x:1780,y:1150},
 ];
 const SPAWN={x:960,y:300};

 const now=()=>Date.now();
 const R=(a,b)=>a+Math.random()*(b-a);
 const send=(c,o)=>{try{c.send(o)}catch(e){}};
 const all=(r,o)=>{for(const c of r.members)send(c,o)};
 const keyOf=c=>c.pid||c.id||c.name;
 const inArea=(x,y)=>AREAS.some(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h);
 const living=r=>[...r.pl.values()].filter(p=>!p.dead);
 const sabs=r=>living(r).filter(p=>p.sab);
 const crew=r=>living(r).filter(p=>!p.sab);
 const humansIn=r=>[...r.pl.values()].filter(p=>!p.bot);

 // --- navigation: a coarse walkable grid + cached flow fields ---------
 const CS=40, GW=Math.ceil(W/CS), GH=Math.ceil(H/CS);
 const WALK=new Uint8Array(GW*GH);
 for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){
  const x=cx*CS+CS/2,y=cy*CS+CS/2;
  WALK[cy*GW+cx]=inArea(x,y)?1:0}
 const cellOf=(x,y)=>{
  let cx=Math.max(0,Math.min(GW-1,Math.floor(x/CS)));
  let cy=Math.max(0,Math.min(GH-1,Math.floor(y/CS)));
  if(WALK[cy*GW+cx])return cy*GW+cx;
  // nearest walkable cell, searched outward
  for(let rad=1;rad<8;rad++)
   for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){
    const nx=cx+dx,ny=cy+dy;
    if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
    if(WALK[ny*GW+nx])return ny*GW+nx}
  return -1};
 const FIELDS=new Map();
 function field(goalCell){
  let f=FIELDS.get(goalCell);
  if(f)return f;
  f=new Int32Array(GW*GH).fill(-1);
  f[goalCell]=0;
  const q=[goalCell];
  for(let h=0;h<q.length;h++){
   const cur=q[h],d=f[cur],cx=cur%GW,cy=(cur/GW)|0;
   for(let k=0;k<4;k++){
    const nx=cx+(k===0?1:k===1?-1:0),ny=cy+(k===2?1:k===3?-1:0);
    if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
    const ni=ny*GW+nx;
    if(!WALK[ni]||f[ni]>=0)continue;
    f[ni]=d+1;q.push(ni)}}
  if(FIELDS.size>64)FIELDS.clear();
  FIELDS.set(goalCell,f);
  return f}
 // next point a walker at (x,y) should aim for to reach (tx,ty)
 function navStep(x,y,tx,ty){
  if(Math.hypot(tx-x,ty-y)<CS*1.4)return{x:tx,y:ty};
  const gc=cellOf(tx,ty);if(gc<0)return{x:tx,y:ty};
  const f=field(gc);
  const here=cellOf(x,y);if(here<0)return{x:tx,y:ty};
  const hd=f[here];
  if(hd<0)return{x:tx,y:ty};
  let best=-1,bd=hd,cx=here%GW,cy=(here/GW)|0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dy)continue;
   const nx=cx+dx,ny=cy+dy;
   if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
   const ni=ny*GW+nx;
   if(!WALK[ni]||f[ni]<0)continue;
   if(dx&&dy&&(!WALK[cy*GW+nx]||!WALK[ny*GW+cx]))continue; // no corner cutting
   if(f[ni]<bd){bd=f[ni];best=ni}}
  if(best<0)return{x:tx,y:ty};
  return{x:(best%GW)*CS+CS/2,y:(((best/GW)|0))*CS+CS/2}}

 function mk(pub){
  const r={kind:'crew',code:newCode(),pub,members:new Set(),host:null,
   state:'wait',pl:new Map(),phase:'',until:0,votes:new Map(),
   body:null,bodies:[],meetBy:null,meetKind:'',sabOff:0,lights:false,
   taskDone:0,taskTotal:0,timer:null,botN:0,ejected:null};
  rooms.set(r.code,r);
  r.timer=setInterval(()=>tick(r),100);
  return r}

 function pubP(r){
  return [...r.pl.values()].map(p=>({
   id:p.id,name:p.name,col:p.col,bot:!!p.bot,dead:!!p.dead,
   x:Math.round(p.x),y:Math.round(p.y),ready:!!p.ready}))}

 function lobby(r){
  all(r,{t:'cl',code:r.code,state:r.state,pub:r.pub,
   players:pubP(r),host:r.host,min:MINP,max:MAXP})}

 function addBot(r){
  if(r.pl.size>=MAXP)return;
  const used=new Set([...r.pl.values()].map(p=>p.name));
  let nm=BOTNAMES.find(n=>!used.has(n))||('Bot'+(++r.botN));
  const id='b'+Math.random().toString(36).slice(2,8);
  r.pl.set(id,{id,name:nm,bot:true,col:freeCol(r),x:SPAWN.x+R(-80,80),y:SPAWN.y+R(-60,60),
   dead:false,sab:false,tasks:[],done:0,ready:true,tgt:null,think:0,seen:[],susp:{}})}

 function freeCol(r){
  const used=new Set([...r.pl.values()].map(p=>p.col));
  return COLS.find(c=>!used.has(c))||COLS[(Math.random()*COLS.length)|0]}

 function join(c,r){
  if(r.members.size>=MAXP)return send(c,{t:'err',msg:'That crew is full'});
  if(r.state==='play')return send(c,{t:'err',msg:'That round has already started'});
  r.members.add(c);c.room=r.code;
  const k=keyOf(c);
  if(!r.pl.has(k))r.pl.set(k,{id:k,name:c.name||'Guest',bot:false,col:freeCol(r),
   x:SPAWN.x+R(-80,80),y:SPAWN.y+R(-60,60),dead:false,sab:false,tasks:[],done:0,ready:false});
  if(!r.host)r.host=k;
  send(c,{t:'joined',code:r.code,kind:'crew',host:r.host===k,
   map:{W,H,rooms:ROOMS,halls:HALLS,stations:STATIONS,spawn:SPAWN},me:k});
  lobby(r)}

 function start(r){
  if(r.state==='play')return;
  while(r.pl.size<MINP)addBot(r);
  const ps=[...r.pl.values()];
  const nSab=ps.length>=8?2:1;
  for(const p of ps){p.dead=false;p.sab=false;p.done=0;p.tasks=[];p.x=SPAWN.x+R(-90,90);p.y=SPAWN.y+R(-70,70);
   p.seen=[];p.susp={};p.tgt=null;p.think=0}
  const shuffled=ps.slice().sort(()=>Math.random()-.5);
  for(let i=0;i<nSab;i++)shuffled[i].sab=true;
  r.taskTotal=0;
  for(const p of ps){
   if(p.sab)continue;
   const pool=STATIONS.slice().sort(()=>Math.random()-.5).slice(0,5);
   p.tasks=pool.map(s=>({id:s.id,n:s.n,x:s.x,y:s.y,done:false}));
   r.taskTotal+=p.tasks.length}
  r.taskDone=0;r.bodies=[];r.state='play';r.phase='run';r.ejected=null;
  r.lights=false;r.sabOff=0;r.killAt=now()+KILL_CD/2;
  for(const c of r.members){
   const p=r.pl.get(keyOf(c));if(!p)continue;
   send(c,{t:'cstart',role:p.sab?'sab':'crew',tasks:p.tasks,
    mates:p.sab?sabs(r).map(s=>s.id):[],players:pubP(r),total:r.taskTotal})}
  all(r,{t:'cl',code:r.code,state:'play',players:pubP(r),host:r.host,min:MINP,max:MAXP})}

 function snap(r){
  all(r,{t:'cs',p:[...r.pl.values()].map(p=>[p.id,Math.round(p.x),Math.round(p.y),p.dead?1:0]),
   d:r.taskDone,tt:r.taskTotal,lights:r.lights,
   sab:r.sabOff>now()?Math.ceil((r.sabOff-now())/1000):0,
   bodies:r.bodies.map(b=>[b.id,Math.round(b.x),Math.round(b.y)])})}

 function meeting(r,kind,by,bodyId){
  r.phase='talk';r.until=now()+MEET_TALK;r.votes=new Map();
  r.meetKind=kind;r.meetBy=by;r.bodies=[];r.lights=false;r.sabOff=0;
  for(const p of r.pl.values()){if(!p.dead){p.x=SPAWN.x+R(-120,120);p.y=SPAWN.y+R(-90,90)}}
  all(r,{t:'cmeet',kind,by,body:bodyId||null,players:pubP(r),ms:MEET_TALK})}

 function toVote(r){
  r.phase='vote';r.until=now()+MEET_VOTE;
  all(r,{t:'cvote',ms:MEET_VOTE,players:pubP(r)})}

 function tally(r){
  const n=new Map();
  for(const [voter,target] of r.votes){
   const v=r.pl.get(voter);if(!v||v.dead)continue;
   n.set(target,(n.get(target)||0)+1)}
  let best=null,bn=0,tie=false;
  for(const [k,v] of n){if(v>bn){bn=v;best=k;tie=false}else if(v===bn)tie=true}
  const out=(best&&best!=='skip'&&!tie)?r.pl.get(best):null;
  const rows=[...n].map(([k,v])=>[k,v]);
  if(out){out.dead=true;r.ejected={id:out.id,sab:out.sab}}
  all(r,{t:'cout',ejected:out?out.id:null,wasSab:out?!!out.sab:null,
   skipped:!out,rows,players:pubP(r)});
  r.phase='reveal';r.until=now()+5200}

 function resume(r){
  r.phase='run';r.killAt=now()+KILL_CD;r.votes=new Map();
  all(r,{t:'cresume',players:pubP(r)})}

 function over(r,who,why){
  r.state='end';r.phase='';r.until=now()+14000;
  all(r,{t:'cend',winner:who,why,players:pubP(r),
   roles:[...r.pl.values()].map(p=>({id:p.id,name:p.name,sab:!!p.sab}))})}

 function checkWin(r){
  if(r.state!=='play')return false;
  if(r.taskDone>=r.taskTotal&&r.taskTotal>0){over(r,'crew','Every task finished');return true}
  const s=sabs(r).length,c=crew(r).length;
  if(s===0){over(r,'crew','Every saboteur ejected');return true}
  if(s>=c){over(r,'sab','The saboteurs took the station');return true}
  return false}

 // --- bots -------------------------------------------------------------
 function botStep(r,p,dt){
  if(r.phase!=='run'){return}
  const sp=168*dt;
  if(p.dead){
   // ghosts keep working: their repairs still count toward the crew's bar
   if(p.sab)return;
   const gt=p.tasks.find(x=>!x.done);
   if(!gt)return;
   if(Math.hypot(gt.x-p.x,gt.y-p.y)<40){
    p.think+=dt;
    if(p.think>R(2.2,3.6)){p.think=0;finishTask(r,p,gt.id)}
   }else{p.think=0;step(p,gt.x,gt.y,sp*1.25)}
   return}
  if(p.sab){
   // hunt the nearest lone crew member, otherwise drift
   const victims=crew(r).filter(q=>!q.dead);
   let best=null,bd=1e9;
   for(const q of victims){
    const d=Math.hypot(q.x-p.x,q.y-p.y);
    const near=living(r).filter(z=>z!==p&&z!==q&&Math.hypot(z.x-q.x,z.y-q.y)<250).length;
    const sc=d+near*420;
    if(sc<bd){bd=sc;best=q}}
   if(best){
    const d=Math.hypot(best.x-p.x,best.y-p.y);
    if(d<KILL_R&&now()>=(p.kcd||0)&&living(r).filter(z=>z!==p&&z!==best&&Math.hypot(z.x-best.x,z.y-best.y)<250).length===0){
     doKill(r,p,best)}
    else step(p,best.x,best.y,sp)}
   else wander(p,sp,dt);
   return}
  // crew: walk the task list
  const t=p.tasks.find(x=>!x.done);
  if(!t){wander(p,sp,dt);return}
  const d=Math.hypot(t.x-p.x,t.y-p.y);
  if(d<40){
   p.think+=dt;
   if(p.think>R(2.0,3.4)){p.think=0;finishTask(r,p,t.id)}
  }else{p.think=0;step(p,t.x,t.y,sp)}
  // spot a body and go report it
  for(const b of r.bodies){
   const d=Math.hypot(b.x-p.x,b.y-p.y);
   if(d<110){report(r,p,b.id);return}
   if(d<420){step(p,b.x,b.y,sp);return}}
 }
 function wander(p,sp,dt){
  if(!p.tgt||Math.hypot(p.tgt.x-p.x,p.tgt.y-p.y)<40||(p.wt=(p.wt||0)+dt)>6){
   const a=AREAS[(Math.random()*AREAS.length)|0];
   p.tgt={x:a.x+R(30,a.w-30),y:a.y+R(30,a.h-30)};p.wt=0}
  step(p,p.tgt.x,p.tgt.y,sp)}
 function step(p,tx,ty,sp){
  const w=navStep(p.x,p.y,tx,ty);
  const dx=w.x-p.x,dy=w.y-p.y,d=Math.hypot(dx,dy)||1;
  const nx=p.x+dx/d*sp,ny=p.y+dy/d*sp;
  let moved=false;
  if(inArea(nx,p.y)){p.x=nx;moved=true}
  if(inArea(p.x,ny)){p.y=ny;moved=true}
  if(!moved){p.stuck=(p.stuck||0)+1;if(p.stuck>12){p.tgt=null;p.stuck=0}}
  else p.stuck=0}

 function finishTask(r,p,id){
  const t=p.tasks.find(x=>x.id===id&&!x.done);
  if(!t||p.sab)return;
  t.done=true;r.taskDone++;p.done++;
  all(r,{t:'cprog',d:r.taskDone,tt:r.taskTotal});
  checkWin(r)}

 function doKill(r,k,v){
  if(k.dead||v.dead||v.sab)return;
  v.dead=true;k.kcd=now()+KILL_CD;r.killAt=k.kcd;
  r.bodies.push({id:v.id,x:v.x,y:v.y});
  k.x=v.x;k.y=v.y;
  all(r,{t:'ckill',by:null,who:v.id,x:Math.round(v.x),y:Math.round(v.y)});
  for(const c of r.members){
   const p=r.pl.get(keyOf(c));
   if(p&&(p.id===v.id))send(c,{t:'cdead'})}
  checkWin(r)}

 function report(r,by,bodyId){
  if(r.phase!=='run')return;
  meeting(r,'body',by.id,bodyId)}

 function tick(r){
  if(!r.members.size){
   if(r.emptyAt&&now()-r.emptyAt>25000){clearInterval(r.timer);rooms.delete(r.code)}
   else if(!r.emptyAt)r.emptyAt=now();
   return}
  r.emptyAt=0;
  const dt=0.1;
  if(r.state==='wait'){
   if(r.pub&&humansIn(r).length>=1){
    if(!r.autoAt)r.autoAt=now()+20000;
    if(now()>r.autoAt&&r.pl.size>=MINP)start(r)}
   return}
  if(r.state==='end'){if(now()>r.until){r.state='wait';r.autoAt=0;lobby(r)}return}
  if(r.phase==='run'){
   for(const p of r.pl.values())if(p.bot)botStep(r,p,dt);
   if(r.sabOff&&now()>r.sabOff){over(r,'sab','The reactor was never fixed');return}
   if(!r.sn||now()-r.sn>100){r.sn=now();snap(r)}
  }else if(r.phase==='talk'&&now()>r.until){
   for(const p of r.pl.values())if(p.bot&&!p.dead)botVote(r,p);
   toVote(r)
  }else if(r.phase==='vote'){
   const alive=living(r).length;
   if(now()>r.until||r.votes.size>=alive)tally(r)
  }else if(r.phase==='reveal'&&now()>r.until){
   if(!checkWin(r))resume(r)}}

 function botVote(r,p){
  const alive=living(r).filter(q=>q.id!==p.id);
  if(!alive.length)return;
  let pick='skip';
  if(p.sab){
   const c=alive.filter(q=>!q.sab);
   if(c.length&&Math.random()<0.75)pick=c[(Math.random()*c.length)|0].id}
  else if(Math.random()<0.6)pick=alive[(Math.random()*alive.length)|0].id;
  r.votes.set(p.id,pick)}

 return{
  quick(c){
   let t=[...rooms.values()].find(x=>x.kind==='crew'&&x.pub&&x.members.size<MAXP&&x.state==='wait');
   if(!t)t=mk(true);
   join(c,t)},
  create(c){join(c,mk(false))},
  join(c,r){join(c,r)},
  leave(c,r){
   r.members.delete(c);const k=keyOf(c);
   const p=r.pl.get(k);
   if(p){if(r.state==='play')p.bot=true;else r.pl.delete(k)}
   if(r.host===k)r.host=r.members.size?keyOf([...r.members][0]):null;
   if(!humansIn(r).length&&r.state==='play')over(r,'none','Everyone left');
   lobby(r)},
  msg(c,r,m){
   const p=r.pl.get(keyOf(c));if(!p)return;
   switch(m.t){
   case 'cgo': if(keyOf(c)===r.host&&r.pl.size>=MINP)start(r); break;
   case 'cbot': if(keyOf(c)===r.host&&r.state==='wait'){addBot(r);lobby(r)} break;
   case 'cpos': {
    if(r.phase!=='run')break;
    const x=+m.x,y=+m.y;
    if(isFinite(x)&&isFinite(y)&&inArea(x,y)){p.x=x;p.y=y}
    break}
   case 'ctask': {
    if(r.phase!=='run'||p.sab)break;
    finishTask(r,p,m.i|0);break}
   case 'ckill': {
    if(r.phase!=='run'||!p.sab||p.dead)break;
    if(now()<(p.kcd||0))break;
    const v=r.pl.get(m.id);
    if(v&&!v.dead&&!v.sab&&Math.hypot(v.x-p.x,v.y-p.y)<=KILL_R)doKill(r,p,v);
    break}
   case 'creport': {
    if(r.phase!=='run'||p.dead)break;
    const b=r.bodies.find(b=>b.id===m.id);
    if(b&&Math.hypot(b.x-p.x,b.y-p.y)<120)report(r,p,m.id);
    break}
   case 'cmeet': {
    if(r.phase!=='run'||p.dead||p.used)break;
    p.used=true;meeting(r,'button',p.id,null);break}
   case 'csab': {
    if(r.phase!=='run'||!p.sab||p.dead)break;
    if(now()<(r.sabCd||0))break;
    r.sabCd=now()+SAB_CD;
    if(m.k==='lights'){r.lights=true;setTimeout(()=>{r.lights=false},16000)}
    else{r.sabOff=now()+42000}
    all(r,{t:'csab',k:m.k==='lights'?'lights':'reactor'});
    break}
   case 'cfix': {
    if(!r.sabOff||p.dead)break;
    r.sabOff=0;all(r,{t:'cfix'});break}
   case 'cvote': {
    if(r.phase!=='vote'||p.dead)break;
    r.votes.set(p.id,m.id==='skip'?'skip':String(m.id));
    all(r,{t:'cvoted',n:r.votes.size,of:living(r).length});
    break}
   case 'cchat': {
    if(r.phase!=='talk'&&r.phase!=='vote'&&!p.dead)break;
    const txt=String(m.m||'').slice(0,160);
    if(!txt.trim())break;
    all(r,{t:'cchat',name:p.name,col:p.col,m:txt,dead:!!p.dead});
    break}
   }}
 };
};
