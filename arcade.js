'use strict';
// Arcade multiplayer: Snake Online (arena) and Blockfall Versus. Runs on the /ws/arcade WebSocket.
const crypto=require('crypto');
const B=require('./public/js/blocks-engine.js');
const BOTN=['Noodle','Wiggles','Sir Hiss','Zigzag','Slinky','Pretzel','Taco','Bolt','Pixel','Mochi','Gizmo','Biscuit','Rocket','Sprout','Ziggy','Nimbus'];
const COLS=['#5b7cff','#ff5d8f','#ffc531','#2fd47c','#b57cff','#ff8a3d','#3fd0ff','#ff4d4d','#9be564','#f5f5f5'];
const code4=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)];return s};
const R=(a,b)=>a+Math.random()*(b-a);
module.exports=function makeArcade(ACC,isAdminName){isAdminName=isAdminName||(()=>false);
 const rooms=new Map();   // code -> room
 const clients=new Map();
 const nameFor=(m)=>{const k=ACC.keyOfToken(m.tok);if(k&&!(ACC.flagsOf&&ACC.flagsOf(k).ban)){const nm=ACC.nameOfKey(k),adm=isAdminName(nm);return{name:(adm?'🛡️':'')+nm,acct:k,adm}}return{name:'Guest'+(/^\d{4}$/.test(String(m.gn))?m.gn:String(1000+Math.floor(Math.random()*9000))),acct:null}};
 function newCode(){let c;do c=code4();while(rooms.has(c));return c}

 // =================== SNAKE ONLINE ===================
 const SN={N:40,TICK:115,MAXP:10};
 function snakeRoom(pub){const r={kind:'snake',code:newCode(),pub,members:new Set(),snakes:new Map(),food:[],nid:1,t:0,feed:[]};rooms.set(r.code,r);return r}
 function freeCell(r,margin){const occ=new Set();for(const s of r.snakes.values())for(const p of s.body)occ.add(p.x+','+p.y);for(const f of r.food)occ.add(f.x+','+f.y);
  for(let t=0;t<400;t++){const x=margin+Math.floor(Math.random()*(SN.N-2*margin)),y=margin+Math.floor(Math.random()*(SN.N-2*margin));if(occ.has(x+','+y))continue;
   let ok=true;if(margin>2)for(const s of r.snakes.values())if(s.alive&&s.body[0]&&Math.abs(s.body[0].x-x)+Math.abs(s.body[0].y-y)<7){ok=false;break}if(ok)return{x,y}}return{x:5+Math.floor(Math.random()*30),y:5+Math.floor(Math.random()*30)}}
 function spawnSnake(r,s){const p=freeCell(r,5);const d=Math.abs(p.x-SN.N/2)>Math.abs(p.y-SN.N/2)?(p.x<SN.N/2?'r':'l'):(p.y<SN.N/2?'d':'u');const v={u:[0,1],d:[0,-1],l:[1,0],r:[-1,0]}[d];
  s.body=[0,1,2,3].map(i=>({x:p.x+v[0]*i,y:p.y+v[1]*i}));s.dir=d;s.q=[];s.alive=true;s.grow=0;s.prot=1.2}
 function addSnake(r,o){const s=Object.assign({i:r.nid++,kills:0,best:4,deaths:0,alive:false,respawn:0,body:[]},o);
  const used=new Set([...r.snakes.values()].map(x=>x.col));s.col=o.col&&!used.has(o.col)?o.col:(COLS.find(c=>!used.has(c))||COLS[s.i%COLS.length]);r.snakes.set(s.i,s);spawnSnake(r,s);return s}
 function fillSnakeBots(r){const humans=[...r.snakes.values()].filter(s=>!s.bot).length,want=r.pub?Math.max(0,5-humans):(r.bots?Math.max(0,4-humans):0);
  const bots=[...r.snakes.values()].filter(s=>s.bot);
  while(bots.length<want){const used=new Set([...r.snakes.values()].map(s=>s.name));const n=BOTN.find(x=>!used.has(x))||('Bot'+r.nid);bots.push(addSnake(r,{name:n,bot:true}))}
  while(bots.length>want){const b=bots.pop();r.snakes.delete(b.i)}}
 const DV={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]},OPP={u:'d',d:'u',l:'r',r:'l'};
 function botDir(r,s){const h=s.body[0];const occ=new Set();for(const o of r.snakes.values())if(o.alive)o.body.forEach((p,i)=>{if(i<o.body.length-1||o.grow)occ.add(p.x+','+p.y)});
  // also avoid cells next to other heads (they might move there)
  const danger=new Set();for(const o of r.snakes.values())if(o.alive&&o!==s){const oh=o.body[0];for(const v of Object.values(DV))danger.add((oh.x+v[0])+','+(oh.y+v[1]))}
  let tgt=null,bd=1e9;for(const f of r.food){const d=Math.abs(f.x-h.x)+Math.abs(f.y-h.y)-(f.v>1?6:0);if(d<bd){bd=d;tgt=f}}
  let best=s.dir,bs=-1e9;for(const d of ['u','d','l','r']){if(d===OPP[s.dir])continue;const nx=h.x+DV[d][0],ny=h.y+DV[d][1];
   if(nx<0||ny<0||nx>=SN.N||ny>=SN.N||occ.has(nx+','+ny))continue;
   // flood fill room
   let room=0;const seen=new Set([nx+','+ny]),st=[[nx,ny]];while(st.length&&room<60){const [a,b]=st.pop();room++;for(const v of Object.values(DV)){const ax=a+v[0],ay=b+v[1],k=ax+','+ay;if(ax<0||ay<0||ax>=SN.N||ay>=SN.N||occ.has(k)||seen.has(k))continue;seen.add(k);st.push([ax,ay])}}
   let sc=room*2-(danger.has(nx+','+ny)?40:0);if(tgt)sc-=Math.abs(tgt.x-nx)+Math.abs(tgt.y-ny);sc+=Math.random()*1.5;if(room<s.body.length)sc-=200;
   if(sc>bs){bs=sc;best=d}}return best}
 function snakeStep(r){r.t++;const now=Date.now();
  for(const s of r.snakes.values()){if(!s.alive&&s.respawn&&now>=s.respawn){spawnSnake(r,s);s.respawn=0}}
  const alive=[...r.snakes.values()].filter(s=>s.alive);
  for(const s of alive){if(s.bot)s.dir=botDir(r,s);else if(s.q.length)s.dir=s.q.shift();if(s.prot>0)s.prot-=SN.TICK/1000}
  const heads=new Map();for(const s of alive){const h=s.body[0];heads.set(s.i,{x:h.x+DV[s.dir][0],y:h.y+DV[s.dir][1]})}
  // eat
  const ate=new Map();for(const s of alive){const nh=heads.get(s.i);const fi=r.food.findIndex(f=>f.x===nh.x&&f.y===nh.y);if(fi>=0){ate.set(s.i,r.food[fi].v);r.food.splice(fi,1)}}
  // bodies after moving
  const occ=new Map();for(const s of alive){const grows=s.grow>0||ate.has(s.i);const keep=grows?s.body.length:s.body.length-1;for(let k=0;k<keep;k++)occ.set(s.body[k].x+','+s.body[k].y,s.i)}
  const dead=[];
  for(const s of alive){const nh=heads.get(s.i);let killer=null,die=false;
   if(nh.x<0||nh.y<0||nh.x>=SN.N||nh.y>=SN.N)die=true;
   else if(occ.has(nh.x+','+nh.y)&&!(s.prot>0)){die=true;const o=occ.get(nh.x+','+nh.y);if(o!==s.i)killer=o}
   else for(const o of alive)if(o!==s&&heads.get(o.i).x===nh.x&&heads.get(o.i).y===nh.y&&!(s.prot>0)){die=true}
   if(die)dead.push([s,killer])}
  for(const s of alive){if(dead.some(d=>d[0]===s))continue;const nh=heads.get(s.i);s.body.unshift(nh);const g=ate.get(s.i);if(g)s.grow+=g;if(s.grow>0)s.grow--;else s.body.pop();s.best=Math.max(s.best,s.body.length)}
  for(const [s,k] of dead){s.alive=false;s.deaths++;s.respawn=now+2500;
   s.body.forEach((p,i)=>{if(i%2===0&&p.x>=0&&p.y>=0&&p.x<SN.N&&p.y<SN.N&&r.food.length<160)r.food.push({x:p.x,y:p.y,v:1})});
   const ks=k&&r.snakes.get(k);if(ks)ks.kills++;r.feed.push(ks?ks.name+' got '+s.name:s.name+' crashed');if(r.feed.length>4)r.feed.shift();
   for(const c of r.members)if(c.sid===s.i)c.send({t:'died',by:ks?ks.name:null,len:s.body.length})}
  const want=10+r.snakes.size*2;while(r.food.length<want){const p=freeCell(r,1);r.food.push({x:p.x,y:p.y,v:Math.random()<.08?3:1})}
  const ss=[...r.snakes.values()].map(s=>{const b=[];for(const p of s.body)b.push(p.x,p.y);return{i:s.i,n:s.name,c:s.col,a:s.alive?1:0,d:s.dir,b,k:s.kills,bt:s.bot?1:0,p:s.prot>0?1:0}});
  const msg=JSON.stringify({t:'s',tk:r.t,ms:SN.TICK,sn:ss,f:r.food.flatMap(f=>[f.x,f.y,f.v]),feed:r.feed});
  for(const c of r.members)c.send(msg)}
 setInterval(()=>{for(const r of rooms.values())if(r.kind==='snake'&&r.members.size)try{snakeStep(r)}catch(e){console.error('snake room',e)}},SN.TICK).unref();

 // =================== BLOCKFALL VERSUS ===================
 function blocksRoom(pub){const r={kind:'blocks',code:newCode(),pub,members:new Set(),players:[],state:'wait',seed:0,countT:0,waitT:Date.now(),host:null,bots:0,boardsT:0};rooms.set(r.code,r);return r}
 function bPlayers(r){return r.players.map(p=>({i:p.i,n:p.name,bot:p.bot?1:0,host:p.c&&r.host===p.c?1:0,acct:p.acct?1:0}))}
 function bLobby(r){const m={t:'lobby',code:r.code,pub:r.pub,state:r.state,players:bPlayers(r),count:r.state==='count'?Math.max(0,Math.ceil((r.countT-Date.now())/1000)):0};for(const c of r.members)c.send(Object.assign({you:c.pid,host:r.host===c?1:0},m))}
 let pidN=1;
 function addBot(r){if(r.players.length>=4)return;const used=new Set(r.players.map(p=>p.name));const n=BOTN.find(x=>!used.has(x))||'Bot';r.players.push({i:pidN++,name:n,bot:true,skill:R(.3,.65),alive:true,lines:0,sent:0,b:'',game:null,next:0})}
 function startBlocks(r){r.state='play';r.seed=(Math.random()*1e9)|0;r.startAt=Date.now();r.place=r.players.length;
  for(const p of r.players){p.alive=true;p.lines=0;p.sent=0;p.b='0'.repeat(200);p.rank=0;if(p.bot){p.game=new B.Game({seed:r.seed});p.next=Date.now()+1500}}
  for(const c of r.members)c.send({t:'start',seed:r.seed,you:c.pid,players:bPlayers(r)})}
 function bAttack(r,from,n){if(n<=0)return;const opp=r.players.filter(p=>p!==from&&p.alive);if(!opp.length)return;const to=opp[Math.floor(Math.random()*opp.length)];const hole=Math.floor(Math.random()*10);
  from.sent+=n;if(to.bot)to.game.receive(n,hole);else if(to.c)to.c.send({t:'garb',n,hole,from:from.i});
  for(const c of r.members)c.send({t:'atk',from:from.i,to:to.i,n})}
 function bKO(r,p){if(!p.alive)return;p.alive=false;p.rank=r.place--;for(const c of r.members)c.send({t:'ko',i:p.i,rank:p.rank});
  const left=r.players.filter(x=>x.alive);if(left.length<=1){for(const w of left)w.rank=1;r.state='end';
   const res=r.players.map(p=>({i:p.i,n:p.name,rank:p.rank||1,lines:p.lines,sent:p.sent,bot:p.bot?1:0})).sort((a,b)=>a.rank-b.rank);
   for(const c of r.members)c.send({t:'end',res});
   setTimeout(()=>{if(!rooms.has(r.code))return;if(r.pub){for(const c of r.members){c.room=null;c.send({t:'left'})}rooms.delete(r.code)}else{r.state='wait';r.players=r.players.filter(p=>p.bot||(p.c&&r.members.has(p.c)));bLobby(r)}},6500)}}
 setInterval(()=>{const now=Date.now();for(const r of rooms.values()){if(r.kind!=='blocks')continue;
  if(r.state==='wait'&&r.pub){const humans=r.players.filter(p=>!p.bot).length;if(humans&&(now-r.waitT>9000||r.players.length>=4)){while(r.players.length<Math.max(3,Math.min(4,humans+2)))addBot(r);r.state='count';r.countT=now+3500;bLobby(r)}}
  if(r.state==='count'){if(now>=r.countT)startBlocks(r);else if(now-(r.lastC||0)>900){r.lastC=now;bLobby(r)}}
  if(r.state==='play'){
   for(const p of r.players){if(!p.bot||!p.alive)continue;const g=p.game;g.update(.05);
    if(now>=p.next){const m=B.bestMove(g,p.skill);if(m){if(m.hold)g.holdPiece();g.cur.r=m.r;g.cur.x=m.x;if(!g.fits(g.cur.p,g.cur.r,g.cur.x,g.cur.y)){g.cur.r=0;g.cur.x=3}}const s=g.hardDrop();p.lines=g.lines;if(s)bAttack(r,p,s);
     const el=(now-r.startAt)/1000;p.next=now+Math.max(330,(1300-el*5)*(1.45-p.skill)+R(-120,200))}
    if(g.over)bKO(r,p);else p.b=g.snapshot()}
   const el=(now-r.startAt)/1000;if(el>60&&now-(r.surgeT||0)>(el>120?3500:5500)){r.surgeT=now;const hole=Math.floor(Math.random()*10),n=el>150?2:1;for(const p of r.players){if(!p.alive)continue;if(p.bot)p.game.receive(n,hole);else if(p.c)p.c.send({t:'garb',n,hole,from:0})}}
   if(now-r.boardsT>200){r.boardsT=now;const msg=JSON.stringify({t:'boards',l:r.players.map(p=>({i:p.i,b:p.b,a:p.alive?1:0,ln:p.lines,s:p.sent,pd:p.bot&&p.game?p.game.pendingCount():(p.pd||0)}))});for(const c of r.members)c.send(msg)}}}},50).unref();


 // =================== SKY CLIMB ONLINE ===================
 // Everyone climbs the same tower; the server just relays positions. Public rooms get bot climbers.
 const CW=require('./public/js/climb-world.js');const CPL=CW.genWorld();
 const CPATH=CPL.filter(p=>!p.deco&&p.k!=='ground').sort((a,b)=>b.y-a.y);
 const CL={MAXP:12,TICK:100};
 const cCenter=p=>(p.ax!=null?p.ax:p.x)+p.w/2;
 function climbRoom(pub){const r={kind:'climb',code:newCode(),pub,members:new Set(),cl:new Map(),feed:[]};rooms.set(r.code,r);return r}
 let clN=1;
 function clAdd(r,o){const used=new Set([...r.cl.values()].map(x=>x.col));const col=o.col&&!used.has(o.col)?o.col:(COLS.find(c=>!used.has(c))||COLS[clN%COLS.length]);
  const p=Object.assign({i:clN++,x:0,y:0,f:1,pl:-1,ox:0,zone:0,evT:0},o);p.col=col;r.cl.set(p.i,p);return p}
 function clFeed(r,s){r.feed.push(s);if(r.feed.length>4)r.feed.shift()}
 function botPlace(b,k){b.k=k;const p=k<0?null:CPATH[k];b.ox=p?R(-p.w/4,p.w/4):0;b.x=p?cCenter(p)+b.ox:R(-250,250);b.y=p?p.y:0;b.pl=p&&p.k==='move'?p.n:-1;b.st='stand';b.zone=CW.zoneOf(-b.y/CW.PX)}
 function botReset(b,spread){botPlace(b,spread?Math.floor(R(-1,Math.min(70,CPATH.length-2))):-1);b.lastZ=b.zone;b.until=Date.now()+R(500,2500)}
 function clBots(r){const humans=[...r.cl.values()].filter(p=>!p.bot).length;const want=r.pub?Math.max(0,4-humans):0;const bots=[...r.cl.values()].filter(p=>p.bot);
  while(bots.length<want){const used=new Set([...r.cl.values()].map(p=>p.name));const n=BOTN.find(x=>!used.has(x))||'Bot';const b=clAdd(r,{name:n,bot:true,skill:R(.75,1.25)});botReset(b,true);bots.push(b)}
  while(bots.length>want)r.cl.delete(bots.pop().i)}
 function botStep(r,b,now){
  if(b.st==='stand'){if(now<b.until)return;
   if(b.k>=CPATH.length-1){clFeed(r,b.name+' starts a new climb');botReset(b,false);return}
   const cur=b.k<0?null:CPATH[b.k],from={x:b.pl>=0?cCenter(cur)+b.ox:b.x,y:b.y};
   const z=CW.zoneOf(-b.y/CW.PX);const fall=b.k>3&&Math.random()<.045+z*.012;
   let k2=fall?Math.max(-1,b.k-Math.floor(R(3,16))):b.k+1;const tp=k2<0?null:CPATH[k2];
   const ox=tp?R(-tp.w/4,tp.w/4):R(-60,60),to={x:tp?cCenter(tp)+ox:from.x+R(-200,200),y:tp?tp.y:0};
   const dy=Math.abs(to.y-from.y);
   b.hop={from,to,k2,ox,fall,t0:now,d:fall?(Math.sqrt(2*dy/1800)+.3)*1000:(.45+Math.abs(to.x-from.x)/750+(cur&&cur.k==='bounce'?.35:0))*1000,H:dy/2+55};b.st='air';b.pl=-1;return}
  const h=b.hop,t=Math.min(1,(now-h.t0)/h.d);
  b.x=h.from.x+(h.to.x-h.from.x)*t;b.f=h.to.x>=h.from.x?1:-1;
  b.y=h.fall?h.from.y+(h.to.y-h.from.y)*t*t:h.from.y+(h.to.y-h.from.y)*t-h.H*4*t*(1-t);
  if(t>=1){const fell=(h.to.y-h.from.y)/CW.PX;botPlace(b,h.k2);b.ox=h.ox;b.x=h.to.x;
   if(h.fall&&fell>40)clFeed(r,b.name+' fell '+Math.round(fell)+' m'+(fell>150?' 😱':''));
   const z=CW.zoneOf(-b.y/CW.PX);if(z>b.lastZ&&z>=2)clFeed(r,b.name+' reached '+CW.ZONES[z].n);b.lastZ=Math.max(b.lastZ||0,z);
   if(b.k===CPATH.length-1){clFeed(r,'🏆 '+b.name+' reached the top!');b.until=now+10000;b.lastZ=0}
   else b.until=now+(Math.random()<.1?R(2500,5000):R(700,2600)/b.skill)}}
 function botKnock(r,b,dir){if(b.k<1)return;const from={x:b.x,y:b.y},k2=Math.max(-1,b.k-Math.floor(R(2,6))),tp=k2<0?null:CPATH[k2],to={x:tp?cCenter(tp):b.x+dir*120,y:tp?tp.y:0};
  b.hop={from,to,k2,ox:0,fall:true,t0:Date.now(),d:(Math.sqrt(2*Math.abs(to.y-from.y)/1800)+.45)*1000,H:0};b.st='air';b.pl=-1}
 function climbStep(r){const now=Date.now();for(const p of r.cl.values())if(p.bot)botStep(r,p,now);
  for(const b of r.cl.values()){if(!b.bot||b.st!=='stand'||now-(b.pushT||0)<9000)continue;for(const h of r.cl.values()){if(h.bot||Math.abs(h.x-b.x)>70||Math.abs(h.y-b.y)>40)continue;b.pushT=now;if(Math.random()<.5)break;const dir=h.x>=b.x?1:-1;clFeed(r,b.name+' pushed '+h.name+'! 💥');for(const o of r.members){if(o.cid===h.i)o.send({t:'pushed',by:b.name,dir});o.send({t:'cpushfx',from:b.i,to:h.i,dir})}break}}
  const msg=JSON.stringify({t:'cl',p:[...r.cl.values()].map(p=>({i:p.i,n:p.name,c:p.col,x:Math.round(p.x),y:Math.round(p.y),f:p.f,pl:p.pl,ox:Math.round(p.ox),bt:p.bot?1:0})),feed:r.feed});
  for(const c of r.members)c.send(msg)}
 setInterval(()=>{for(const r of rooms.values())if(r.kind==='climb'&&r.members.size)try{climbStep(r)}catch(e){console.error('climb room',e)}},CL.TICK).unref();


 // =================== TURBO LAPS ONLINE ===================
 // Each client simulates its own car; the room host also simulates the bot cars. The server relays states,
 // keeps the finish order and decides when the race is over.
 const RC={MAXP:6,NT:3,WAIT:8000};
 const RCOLS=['#ff3d5a','#3fa9ff','#ffd23f','#2fd47c','#b57cff','#ff8a3d'];
 const RBOTN=['Blaze','Turbo Tina','Mr. Drift','Zoomer','Nitro Nick','Skid Kid'];
 function raceRoom(pub){const r={kind:'race',code:newCode(),pub,members:new Set(),players:[],state:'wait',track:Math.floor(Math.random()*RC.NT),bots:true,host:null,waitT:Date.now(),fin:[],prog:{}};rooms.set(r.code,r);return r}
 const rHumans=r=>r.players.filter(p=>!p.bot);
 function rPlayers(r){return r.players.map(p=>({i:p.i,n:p.name,c:p.col,sk:p.sk||'classic',bot:p.bot?1:0,host:p.c&&r.host===p.c?1:0}))}
 function rLobby(r){const m={t:'rlobby',code:r.code,pub:r.pub,state:r.state,track:r.track,bots:r.bots,players:rPlayers(r),count:r.pub&&r.state==='wait'&&rHumans(r).length?Math.max(0,Math.ceil((r.waitT+RC.WAIT-Date.now())/1000)):0};
  for(const c of r.members)c.send(Object.assign({you:c.pid,host:r.host===c?1:0},m))}
 function rFreeCol(r){const used=new Set(r.players.map(p=>p.col));return RCOLS.find(c=>!used.has(c))||RCOLS[0]}
 function joinRace(c,r){leave(c);if(rHumans(r).length>=RC.MAXP)return c.send({t:'err',msg:'That room is full'});
  c.room=r.code;r.members.add(c);const p={i:pidN++,name:c.name,acct:c.acct,c,bot:false,col:rFreeCol(r),sk:c.skin||'classic'};c.pid=p.i;r.players.push(p);if(!r.host)r.host=c;
  if(r.pub&&rHumans(r).length===1)r.waitT=Date.now();c.send({t:'joined',g:'race',code:r.code,pub:r.pub,you:p.i});rLobby(r)}
 function startRaceRoom(r){r.players=r.players.filter(p=>!p.bot);
  if(r.bots)while(r.players.length<RC.MAXP){const used=new Set(r.players.map(p=>p.name));r.players.push({i:pidN++,name:RBOTN.find(n=>!used.has(n))||'Bot',bot:true,col:rFreeCol(r)})}
  const slots=[...Array(r.players.length).keys()].sort(()=>Math.random()-.5);
  r.state='play';r.startAt=Date.now();r.fin=[];r.prog={};r.endBy=0;
  const grid=r.players.map((p,k)=>({i:p.i,n:p.name,c:p.col,sk:p.sk||'classic',bot:p.bot?1:0,slot:slots[k]}));
  const host=r.players.find(p=>p.c===r.host);
  for(const c of r.members)c.send({t:'rstart',track:r.track,grid,host:host?host.i:-1,you:c.pid,laps:3})}
 function endRace(r){if(r.state!=='play')return;r.state='end';
  const done=new Map(r.fin.map((f,k)=>[f.i,{time:f.time,place:k+1}]));
  const rest=r.players.filter(p=>!done.has(p.i)).sort((a,b)=>(r.prog[b.i]||0)-(r.prog[a.i]||0));
  const res=[...r.players.filter(p=>done.has(p.i)).sort((a,b)=>done.get(a.i).place-done.get(b.i).place),...rest].map((p,k)=>({i:p.i,n:p.name,c:p.col,bot:p.bot?1:0,time:done.has(p.i)?done.get(p.i).time:null,place:k+1}));
  for(const c of r.members)c.send({t:'rend',res});
  setTimeout(()=>{if(!rooms.has(r.code))return;if(r.pub){for(const c of r.members){c.room=null;c.send({t:'left'})}rooms.delete(r.code)}
   else{r.state='wait';r.players=r.players.filter(p=>!p.bot&&p.c&&r.members.has(p.c));rLobby(r)}},7000)}
 function rOwns(r,c,i){const p=r.players.find(p=>p.i===i);if(!p)return false;return p.c===c||(p.bot&&r.host===c)}
 setInterval(()=>{const now=Date.now();for(const r of rooms.values()){if(r.kind!=='race')continue;
  if(r.state==='wait'&&r.pub&&rHumans(r).length){if(now-r.waitT>=RC.WAIT||rHumans(r).length>=RC.MAXP)startRaceRoom(r);else if(now-(r.lastL||0)>900){r.lastL=now;rLobby(r)}}
  if(r.state==='play'){const hs=rHumans(r).filter(p=>p.c);if(!hs.length||now-r.startAt>6*60*1000||(r.endBy&&now>=r.endBy))endRace(r)}}},250).unref();


 // =================== SPORTS ISLAND PARTY ===================
 // Board + minigame party for up to 4. The rules live in public/js/party-core.js (shared with the offline mode).
 const PC=require('./public/js/party-core.js');
 const PTY={MAXP:4,WAIT:8000},PBOT=['Pip','Kiki','Momo','Bolt','Taco','Mochi'],PCOL=['#ffd23f','#3fa9ff','#ff5d8f','#2fd47c'];
 function partyRoom(pub){const r={kind:'party',code:newCode(),pub,members:new Set(),players:[],state:'wait',host:null,rounds:5,waitT:Date.now(),core:null};rooms.set(r.code,r);return r}
 const pHumans=r=>r.players.filter(p=>!p.bot);
 function pLobby(r){const m={t:'plobby',code:r.code,pub:r.pub,state:r.state,rounds:r.rounds,players:r.players.map(p=>({i:p.i,n:p.name,c:p.col,host:p.c&&r.host===p.c?1:0})),count:r.pub&&r.state==='wait'&&pHumans(r).length?Math.max(0,Math.ceil((r.waitT+PTY.WAIT-Date.now())/1000)):0};
  for(const c of r.members)c.send(Object.assign({you:c.pid,host:r.host===c?1:0},m))}
 function pFreeCol(r){const used=new Set(r.players.map(p=>p.col));return PCOL.find(c=>!used.has(c))||PCOL[0]}
 function joinParty(c,r){leave(c);if(pHumans(r).length>=PTY.MAXP)return c.send({t:'err',msg:'That party is full'});
  c.room=r.code;r.members.add(c);const p={i:pidN++,name:c.name,c,bot:false,col:pFreeCol(r)};c.pid=p.i;r.players.push(p);if(!r.host)r.host=c;
  if(r.pub&&pHumans(r).length===1)r.waitT=Date.now();c.send({t:'joined',g:'party',code:r.code,pub:r.pub,you:p.i});pLobby(r)}
 function startParty(r){r.players=r.players.filter(p=>!p.bot);while(r.players.length<PTY.MAXP){const used=new Set(r.players.map(p=>p.name));r.players.push({i:pidN++,name:PBOT.find(n=>!used.has(n))||'Bot',bot:true,col:pFreeCol(r)})}
  r.state='play';r.endT=0;r.core=PC.PartyCore({rounds:r.rounds,emit:m=>{const s=JSON.stringify(m);for(const c of r.members)c.send(s)}});
  for(const p of r.players)r.core.add({i:p.i,name:p.name,col:p.col,bot:p.bot});r.core.start(Date.now())}
 setInterval(()=>{const now=Date.now();for(const r of rooms.values()){if(r.kind!=='party')continue;
  if(r.state==='wait'&&r.pub&&pHumans(r).length){if(now-r.waitT>=PTY.WAIT||pHumans(r).length>=PTY.MAXP)startParty(r);else if(now-(r.lastL||0)>900){r.lastL=now;pLobby(r)}}
  if(r.state==='play'){try{r.core.tick(now)}catch(e){console.error('party',e)}
   if(r.core.S.state==='end'&&!r.endT)r.endT=now+12000;
   if(r.endT&&now>=r.endT){if(r.pub){for(const c of r.members){c.room=null;c.send({t:'left'})}rooms.delete(r.code)}else{r.state='wait';r.core=null;r.players=r.players.filter(p=>!p.bot&&p.c&&r.members.has(p.c));pLobby(r)}}}}},100).unref();

 // =================== IO GAMES (own files) ===================
 const IO={turf:require('./io-turf.js')({rooms,newCode,BOTN,leave:c=>leave(c)}),slither:require('./io-slither.js')({rooms,newCode,BOTN,leave:c=>leave(c)})};
 for(const k of ['tankr','pirate','gemr','extract','wobble','draw','trivia','crew','craft']){try{IO[k]=require('./io-'+k+'.js')({rooms,newCode,BOTN,leave:c=>leave(c)})}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;console.error('io module missing: '+k)}}

 // =================== connection handling ===================
 function leave(c){const r=c.room&&rooms.get(c.room);c.room=null;if(!r)return;r.members.delete(c);
  if(IO[r.kind])IO[r.kind].leave(c,r);
  else if(r.kind==='snake'){r.snakes.delete(c.sid);c.sid=null;if(!r.members.size)rooms.delete(r.code);else fillSnakeBots(r)}
  else if(r.kind==='party'){const p=r.players.find(p=>p.c===c);if(p){if(r.state==='play'){p.c=null;p.bot=true;r.core&&r.core.remove(p.i)}else r.players=r.players.filter(x=>x!==p)}
   if(r.host===c)r.host=[...r.members][0]||null;if(!r.members.size)rooms.delete(r.code);else if(r.state!=='play')pLobby(r)}
  else if(r.kind==='race'){const p=r.players.find(p=>p.c===c);if(p){if(r.state==='play'){p.c=null;p.gone=true;for(const m of r.members)m.send({t:'rleft',i:p.i})}else r.players=r.players.filter(x=>x!==p)}
   if(r.host===c){r.host=[...r.members][0]||null;if(r.state==='play'&&r.host){const hp=r.players.find(x=>x.c===r.host);for(const m of r.members)m.send({t:'rhost',host:hp?hp.i:-1})}}
   if(!r.members.size)rooms.delete(r.code);else if(r.state!=='play')rLobby(r)}
  else if(r.kind==='climb'){r.cl.delete(c.cid);c.cid=null;if(!r.members.size)rooms.delete(r.code);else clBots(r)}
  else{const p=r.players.find(p=>p.c===c);if(p){if(r.state==='play'&&p.alive)bKO(r,p);if(r.state!=='play')r.players=r.players.filter(x=>x!==p);else p.c=null}
   if(r.host===c)r.host=[...r.members][0]||null;if(!r.members.size)rooms.delete(r.code);else if(r.state!=='play')bLobby(r)}}
 function joinSnake(c,r){leave(c);c.room=r.code;r.members.add(c);const s=addSnake(r,{name:c.name,bot:false,col:c.col});c.sid=s.i;fillSnakeBots(r);c.send({t:'joined',g:'snake',code:r.code,pub:r.pub,you:s.i,n:SN.N})}
 function joinClimb(c,r){leave(c);c.room=r.code;r.members.add(c);const p=clAdd(r,{name:c.name,bot:false,col:c.col});c.cid=p.i;clBots(r);clFeed(r,c.name+' joined');c.send({t:'joined',g:'climb',code:r.code,pub:r.pub,you:p.i})}
 function joinBlocks(c,r){leave(c);if(r.players.filter(p=>!p.bot).length>=4)return c.send({t:'err',msg:'That room is full'});if(r.players.length>=4){const bi=r.players.findIndex(p=>p.bot);if(bi>=0)r.players.splice(bi,1)}
  c.room=r.code;r.members.add(c);const p={i:pidN++,name:c.name,acct:c.acct,c,alive:false,lines:0,sent:0,b:''};c.pid=p.i;r.players.push(p);if(!r.host&&!r.pub)r.host=c;
  if(r.pub&&r.players.filter(x=>!x.bot).length===1)r.waitT=Date.now();c.send({t:'joined',g:'blocks',code:r.code,pub:r.pub,you:p.i});bLobby(r)}
 const num2=v=>Number.isFinite(+v)?+v:0;
 function onMsg(c,m){const r=c.room&&rooms.get(c.room);
  if(r&&IO[r.kind]&&/^[a-z]+$/.test(m.t)&&m.t[0]===r.kind[0]&&m.t!=='leave'){IO[r.kind].msg(c,r,m);return}
  switch(m.t){
   case'hi':{const n=nameFor(m);c.name=n.name;c.acct=n.acct;c.admin=!!n.adm;c.col=typeof m.col==='string'&&/^#[0-9a-f]{6}$/i.test(m.col)?m.col:null;c.skin=typeof m.sk==='string'&&/^[a-z]{2,12}$/.test(m.sk)?m.sk:'classic';c.send({t:'me',name:c.name});break}
   case'quick':{if(IO[m.g]){IO[m.g].quick(c);break}if(m.g==='snake'){let t=[...rooms.values()].find(x=>x.kind==='snake'&&x.pub&&x.members.size<SN.MAXP);if(!t)t=snakeRoom(true);joinSnake(c,t)}
    else if(m.g==='blocks'){let t=[...rooms.values()].find(x=>x.kind==='blocks'&&x.pub&&x.state==='wait'&&x.players.length<4);if(!t)t=blocksRoom(true);joinBlocks(c,t)}
    else if(m.g==='climb'){let t=[...rooms.values()].find(x=>x.kind==='climb'&&x.pub&&x.members.size<CL.MAXP);if(!t)t=climbRoom(true);joinClimb(c,t)}
    else if(m.g==='party'){let t=[...rooms.values()].find(x=>x.kind==='party'&&x.pub&&x.state==='wait'&&pHumans(x).length<PTY.MAXP);if(!t)t=partyRoom(true);joinParty(c,t)}
    else if(m.g==='race'){let t=[...rooms.values()].find(x=>x.kind==='race'&&x.pub&&x.state==='wait'&&rHumans(x).length<RC.MAXP);if(!t)t=raceRoom(true);joinRace(c,t)}break}
   case'create':{if(IO[m.g]){IO[m.g].create(c,m);break}if(m.g==='snake'){const t=snakeRoom(false);t.bots=m.bots!==false;joinSnake(c,t)}else if(m.g==='blocks'){const t=blocksRoom(false);joinBlocks(c,t)}else if(m.g==='climb'){const t=climbRoom(false);joinClimb(c,t)}else if(m.g==='party'){const t=partyRoom(false);joinParty(c,t);if(m.bots){t.rounds=[3,5,10].includes(m.rounds)?m.rounds:5;startParty(t)}}else if(m.g==='race'){const t=raceRoom(false);if(Number.isInteger(m.track)&&m.track>=0&&m.track<RC.NT)t.track=m.track;joinRace(c,t)}break}
   case'join':{const t=rooms.get(String(m.code||'').toUpperCase().slice(0,4));if(!t||t.kind!==m.g)return c.send({t:'err',msg:'No room with that code'});if(t.kind==='blocks'&&t.state==='play')return c.send({t:'err',msg:'That game already started — try again in a minute'});
    if(IO[t.kind]){IO[t.kind].join(c,t);break}
    if(t.kind==='party'){if(t.state!=='wait')return c.send({t:'err',msg:'That party already started.'});joinParty(c,t);break}
    if(t.kind==='race'){if(t.state!=='wait')return c.send({t:'err',msg:'That race already started. Try again in a moment.'});joinRace(c,t);break}
    if(t.kind==='climb'){if(t.members.size>=CL.MAXP)return c.send({t:'err',msg:'That room is full'});joinClimb(c,t);break}
    if(t.kind==='snake'){if(t.members.size>=SN.MAXP)return c.send({t:'err',msg:'That room is full'});joinSnake(c,t)}else joinBlocks(c,t);break}
   case'leave':leave(c);c.send({t:'left'});break;
   case'dir':{if(!r||r.kind!=='snake')break;const s=r.snakes.get(c.sid);if(!s||!s.alive)break;const d=m.d;if(!DV[d])break;const last=s.q.length?s.q[s.q.length-1]:s.dir;if(d!==last&&d!==OPP[last]&&s.q.length<2)s.q.push(d);break}
   case'cp':{if(!r||r.kind!=='climb')break;const p=r.cl.get(c.cid);if(!p)break;const num=(v,lo,hi)=>Number.isFinite(+v)?Math.max(lo,Math.min(hi,+v)):0;
    p.x=num(m.x,-800,800);p.y=num(m.y,-15000,300);p.f=m.f<0?-1:1;p.pl=Number.isInteger(m.pl)&&m.pl>=0&&m.pl<CPL.length?m.pl:-1;p.ox=num(m.ox,-200,200);break}
   case'cev':{if(!r||r.kind!=='climb')break;const p=r.cl.get(c.cid);if(!p)break;const now=Date.now();if(now-p.evT<800)break;p.evT=now;
    if(m.e==='fall'){const f=Math.round(num2(m.m));if(f>40&&f<1500)clFeed(r,p.name+' fell '+f+' m'+(f>150?' 😱':''))}
    else if(m.e==='zone'){const z=m.z|0;if(z>=1&&z<CW.ZONES.length)clFeed(r,p.name+' reached '+CW.ZONES[z].n)}
    else if(m.e==='top')clFeed(r,'🏆 '+p.name+' reached the top!');break}
   case'pset':{if(!r||r.kind!=='party'||r.host!==c||r.state!=='wait'||r.pub)break;if([3,5,10].includes(m.rounds))r.rounds=m.rounds;pLobby(r);break}
   case'pgo':{if(!r||r.kind!=='party'||r.host!==c||r.state!=='wait')break;startParty(r);break}
   case'proll':case'pp':case'pf':{if(!r||r.kind!=='party'||r.state!=='play'||!r.core)break;r.core.msg(c.pid,m,Date.now());break}
   case'cpush':{if(!r||r.kind!=='climb')break;const me=r.cl.get(c.cid),to=r.cl.get(m.to|0),now=Date.now();if(!me||!to||to===me||now-(me.pushT||0)<800)break;
    if(Math.abs(me.x-to.x)>90||Math.abs(me.y-to.y)>70)break;me.pushT=now;const dir=to.x>=me.x?1:-1;clFeed(r,me.name+' pushed '+to.name+'! 💥');
    if(to.bot){botKnock(r,to,dir)}else for(const o of r.members)if(o.cid===to.i)o.send({t:'pushed',by:me.name,dir});
    for(const o of r.members)o.send({t:'cpushfx',from:me.i,to:to.i,dir});break}
   case'rset':{if(!r||r.kind!=='race'||r.host!==c||r.state!=='wait'||r.pub)break;if(Number.isInteger(m.track)&&m.track>=0&&m.track<RC.NT)r.track=m.track;if(typeof m.bots==='boolean')r.bots=m.bots;rLobby(r);break}
   case'rgo':{if(!r||r.kind!=='race'||r.host!==c||r.state!=='wait')break;if(!r.bots&&rHumans(r).length<2)return c.send({t:'err',msg:'Turn bots on or invite a friend first'});startRaceRoom(r);break}
   case'rs':{if(!r||r.kind!=='race'||r.state!=='play'||!Array.isArray(m.c)||m.c.length>RC.MAXP)break;const ok=[];
    for(const e of m.c){if(!Array.isArray(e)||e.length!==10||!e.every(Number.isFinite))continue;if(!rOwns(r,c,e[0]))continue;ok.push(e.map(v=>Math.round(v)));r.prog[e[0]]=e[8]*100000+e[9]}
    if(!ok.length)break;const out=JSON.stringify({t:'rs',c:ok});for(const o of r.members)if(o!==c)o.send(out);break}
   case'rfin':{if(!r||r.kind!=='race'||r.state!=='play')break;const i=m.i;if(!rOwns(r,c,i)||r.fin.some(f=>f.i===i))break;const time=Math.max(0,Math.min(3600,+m.time||0));r.fin.push({i,time});
    for(const o of r.members)o.send({t:'rfin',i,place:r.fin.length,time});
    const hs=rHumans(r).filter(p=>p.c);if(hs.every(p=>r.fin.some(f=>f.i===p.i)))r.endBy=Date.now()+2500;else if(!r.endBy&&!r.players.find(p=>p.i===i).bot)r.endBy=Date.now()+30000;break}
   case'snakebots':{if(!r||r.kind!=='snake'||r.pub)break;r.bots=!!m.on;fillSnakeBots(r);break}
   case'addbot':{if(!r||r.kind!=='blocks'||r.host!==c||r.state!=='wait')break;addBot(r);bLobby(r);break}
   case'kick':{if(!r||r.kind!=='blocks'||r.host!==c||r.state!=='wait')break;const i=r.players.findIndex(p=>p.i===m.i&&p.bot);if(i>=0)r.players.splice(i,1);bLobby(r);break}
   case'start':{if(!r||r.kind!=='blocks'||r.host!==c||r.state!=='wait')break;if(r.players.length<2)return c.send({t:'err',msg:'Add a bot or invite a friend first'});r.state='count';r.countT=Date.now()+3500;bLobby(r);break}
   case'bd':{if(!r||r.kind!=='blocks'||r.state!=='play')break;const p=r.players.find(p=>p.c===c);if(!p||!p.alive)break;if(typeof m.b==='string'&&/^[0-8]{200}$/.test(m.b))p.b=m.b;p.lines=Math.max(0,Math.min(9999,m.ln|0));p.pd=Math.max(0,Math.min(99,m.pd|0));break}
   case'atk':{if(!r||r.kind!=='blocks'||r.state!=='play')break;const p=r.players.find(p=>p.c===c);if(!p||!p.alive)break;const n=Math.max(0,Math.min(14,m.n|0));bAttack(r,p,n);break}
   case'ko':{if(!r||r.kind!=='blocks'||r.state!=='play')break;const p=r.players.find(p=>p.c===c);if(p)bKO(r,p);break}
  }}
 function roomsInfo(){return[...rooms.values()].map(r=>{let humans=r.members.size,bots=0,state=r.state||'live';
   if(r.kind==='snake')bots=[...r.snakes.values()].filter(s=>s.bot).length;else if(r.kind==='climb')bots=[...r.cl.values()].filter(p=>p.bot).length;
   else if(r.players)bots=r.players.filter(p=>p.bot).length;else if(r.botCount)bots=r.botCount();
   return{kind:r.kind,code:r.code,pub:!!r.pub,humans,bots,state,names:[...r.members].map(c=>c.name)}})}
 const clean=n=>String(n||'').replace('🛡️','').toLowerCase();
 function kickC(c,r,msg){leave(c);try{c.send({t:'left'});c.send({t:'err',msg:msg||'Removed by an admin'})}catch(e){}}
 function kick(code,name){const r=rooms.get(code);if(!r)return null;for(const c of [...r.members])if(clean(c.name)===clean(name)){kickC(c,r);return{ok:true}}return null}
 function kickName(name,msg){for(const r of rooms.values())for(const c of [...r.members])if(clean(c.name)===clean(name))kickC(c,r,msg)}
 function closeRoom(code){const r=rooms.get(code);if(!r)return null;for(const c of [...r.members])kickC(c,r,'An admin closed this room');return{ok:true}}
 function endMatch(code){const r=rooms.get(code);if(!r)return{err:'Room not found'};const io=IO[r.kind];if(io&&io._S&&r.state==='play'){r.res=io._S.timeUp(r,io._A);return{ok:true}}return{err:'Only arena games (Tank, Pirate, Gem Rush, Extract, Wobble) mid-match can be ended'}}
 return{kick,kickName,closeRoom,endMatch,rooms:roomsInfo,open(c){clients.set(c.id,c)},msg:onMsg,close(c){leave(c);clients.delete(c.id)},stats(){return{rooms:rooms.size,players:clients.size}}};
};
