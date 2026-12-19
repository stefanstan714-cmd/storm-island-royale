'use strict';
// TURF TAKEOVER — territory io game on /ws/arcade (kind 'turf').
// Leave your land to draw a trail, come back to claim everything you looped. Touch someone's trail to cut them.
// Server-authoritative grid, 9 moves per second. Clients get cell diffs every tick.
module.exports=function makeTurf(X){
 const {rooms,newCode,BOTN}=X;
 const N=90,TICK=110,MAXH=10,FILL_PUB=8,MAXSLOT=40;
 const COLS=['#ff4d6d','#3fa9ff','#ffd23f','#2fd47c','#b57cff','#ff8a3d','#3fe0d0','#ff6ad5','#9be564','#f5f5f5','#ff9f9f','#7fb0ff','#c9a227','#5bd6a0'];
 const DV={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]},OPP={u:'d',d:'u',l:'r',r:'l'},DIRS=['u','d','l','r'];
 const LEFT={u:'l',l:'d',d:'r',r:'u'},RIGHT={u:'r',r:'d',d:'l',l:'u'};
 const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1));
 function room(pub){const r={kind:'turf',code:newCode(),pub,members:new Set(),pl:new Map(),own:new Uint8Array(N*N),trail:new Uint8Array(N*N),diff:new Map(),t:0,feed:[],bots:true,botCount(){return[...this.pl.values()].filter(p=>p.bot).length}};rooms.set(r.code,r);return r}
 const idx=(x,y)=>y*N+x;
 function setOwn(r,i,v){if(r.own[i]!==v){r.own[i]=v;r.diff.set(i,1)}}
 function setTrail(r,i,v){if(r.trail[i]!==v){r.trail[i]=v;r.diff.set(i,1)}}
 function freeSlot(r){for(let s=1;s<MAXSLOT;s++)if(!r.pl.has(s))return s;return 0}
 function feed(r,s){r.feed.push(s);if(r.feed.length>4)r.feed.shift()}
 function area(r,s){let n=0;for(let i=0;i<N*N;i++)if(r.own[i]===s)n++;return n}
 function spawn(r,p){let best=null,bs=-1;
  for(let k=0;k<60;k++){const x=RI(4,N-5),y=RI(4,N-5);let ok=true;for(let dy=-3;dy<=3&&ok;dy++)for(let dx=-3;dx<=3;dx++){const i=idx(x+dx,y+dy);if(r.own[i]||r.trail[i]){ok=false;break}}
   if(!ok)continue;let d=1e9;for(const o of r.pl.values())if(o.alive&&o!==p)d=Math.min(d,Math.abs(o.x-x)+Math.abs(o.y-y));if(d>bs){bs=d;best={x,y}}if(d>25)break}
  if(!best)best={x:RI(4,N-5),y:RI(4,N-5)};
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const i=idx(best.x+dx,best.y+dy);if(r.trail[i]){const o=r.pl.get(r.trail[i]);if(o)kill(r,o,null,'got squished')}setOwn(r,i,p.s)}
  Object.assign(p,{x:best.x,y:best.y,px:best.x,py:best.y,dir:DIRS[RI(0,3)],q:[],alive:true,tr:[],area:25,best:25,kills:0,born:Date.now(),plan:null,home:true});}
 function add(r,o){const s=freeSlot(r);if(!s)return null;const used=new Set([...r.pl.values()].map(p=>p.col));
  const p=Object.assign({s,alive:false,respawn:0,x:0,y:0,px:0,py:0,dir:'r',q:[],tr:[],area:0,best:0,kills:0},o);p.col=o.col&&!used.has(o.col)?o.col:(COLS.find(c=>!used.has(c))||COLS[s%COLS.length]);r.pl.set(s,p);spawn(r,p);return p}
 function clearPlayer(r,p){for(const i of p.tr)if(r.trail[i]===p.s)setTrail(r,i,0);p.tr=[];for(let i=0;i<N*N;i++)if(r.own[i]===p.s)setOwn(r,i,0)}
 function kill(r,p,by,how){if(!p.alive)return;p.alive=false;const pct=p.best/(N*N)*100;clearPlayer(r,p);p.respawn=p.bot?Date.now()+3000:0;
  if(by){by.kills++;feed(r,by.name+' '+(how||'cut')+' '+p.name)}else feed(r,p.name+' '+(how||'crashed'));
  if(p.c)p.c.send({t:'tdied',by:by?by.name:null,how:how||'crashed',pct:Math.round(pct*100)/100,kills:p.kills,time:Math.round((Date.now()-p.born)/1000)})}
 // claim: trail becomes land, then everything the land encloses
 function capture(r,p){const s=p.s;for(const i of p.tr){setTrail(r,i,0);setOwn(r,i,s)}p.tr=[];
  let x0=N,y0=N,x1=-1,y1=-1;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(r.own[idx(x,y)]===s){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return;x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(N-1,x1+1);y1=Math.min(N-1,y1+1);
  const w=x1-x0+1,h=y1-y0+1,seen=new Uint8Array(w*h),st=[];
  const push=(x,y)=>{const k=(y-y0)*w+(x-x0);if(seen[k])return;if(r.own[idx(x,y)]===s)return;seen[k]=1;st.push(x,y)};
  for(let x=x0;x<=x1;x++){push(x,y0);push(x,y1)}for(let y=y0;y<=y1;y++){push(x0,y);push(x1,y)}
  while(st.length){const y=st.pop(),x=st.pop();if(x>x0)push(x-1,y);if(x<x1)push(x+1,y);if(y>y0)push(x,y-1);if(y<y1)push(x,y+1)}
  const hurt=new Set();for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=(y-y0)*w+(x-x0);const i=idx(x,y);if(!seen[k]&&r.own[i]!==s){if(r.own[i])hurt.add(r.own[i]);setOwn(r,i,s)}}
  p.area=area(r,s);p.best=Math.max(p.best,p.area);
  for(const o of hurt){const q=r.pl.get(o);if(q&&q.alive){q.area=area(r,o);if(q.area===0)kill(r,q,p,'took all the land of')}}
  // heads that are now buried inside the new land die
  for(const q of r.pl.values())if(q.alive&&q!==p&&r.own[idx(q.x,q.y)]===s&&q.tr.length===0&&area(r,q.s)===0)kill(r,q,p,'swallowed')}
 // ---------- bots ----------
 function safe(r,p,x,y){if(x<0||y<0||x>=N||y>=N)return false;return r.trail[idx(x,y)]!==p.s}
 function homeStep(r,p){// BFS to nearest own cell over safe cells
  const prev=new Int32Array(N*N).fill(-1),q=[idx(p.x,p.y)];prev[q[0]]=q[0];let hit=-1;
  for(let h=0;h<q.length&&hit<0;h++){const i=q[h],x=i%N,y=(i/N)|0;for(const d of DIRS){if(h===0&&d===OPP[p.dir])continue;const nx=x+DV[d][0],ny=y+DV[d][1];if(nx<0||ny<0||nx>=N||ny>=N)continue;const j=idx(nx,ny);if(prev[j]>=0||r.trail[j]===p.s)continue;prev[j]=i;if(r.own[j]===p.s){hit=j;break}q.push(j)}}
  if(hit<0)return null;let j=hit;while(prev[j]!==idx(p.x,p.y))j=prev[j];const dx=j%N-p.x,dy=((j/N)|0)-p.y;return dx>0?'r':dx<0?'l':dy>0?'d':'u'}
 function botDir(r,p){
  const inHome=r.own[idx(p.x,p.y)]===p.s;
  // threat: enemy head close to my trail or me
  let threat=false;if(p.tr.length){for(const o of r.pl.values()){if(o===p||!o.alive)continue;const dh=Math.abs(o.x-p.x)+Math.abs(o.y-p.y);if(dh<7){threat=true;break}for(let k=p.tr.length-1;k>=0;k-=3){const i=p.tr[k];if(Math.abs(o.x-i%N)+Math.abs(o.y-((i/N)|0))<5){threat=true;break}}if(threat)break}}
  // cut an enemy trail right next to me
  for(const d of DIRS){if(d===OPP[p.dir])continue;const nx=p.x+DV[d][0],ny=p.y+DV[d][1];if(nx<0||ny<0||nx>=N||ny>=N)continue;const t=r.trail[idx(nx,ny)];if(t&&t!==p.s&&Math.random()<.9)return d}
  if(p.tr.length&&(threat||p.tr.length>p.greed)){p.plan=null;const d=homeStep(r,p);if(d)return d}
  if(inHome&&!p.plan){const L1=RI(3,7+Math.round(p.greed/6)),L2=RI(3,8+Math.round(p.greed/5)),turn=Math.random()<.5?LEFT:RIGHT;
   // head outward: prefer a direction that leaves our land soonest
   let out=p.dir,bd=1e9;for(const d of DIRS){if(d===OPP[p.dir])continue;let k=1;while(k<20){const nx=p.x+DV[d][0]*k,ny=p.y+DV[d][1]*k;if(nx<0||ny<0||nx>=N||ny>=N){k=99;break}if(r.own[idx(nx,ny)]!==p.s)break;k++}if(k+Math.random()*3<bd){bd=k+Math.random()*3;out=d}}
   p.plan=[[out,bd+L1],[turn[out],L2],[turn[turn[out]],L1+2],[turn[turn[turn[out]]],L2]];p.pi=0;p.pk=0}
  if(p.plan){const st=p.plan[p.pi];if(st){if(p.pk>=st[1]){p.pi++;p.pk=0}const s2=p.plan[p.pi];if(s2){p.pk++;return s2[0]}}p.plan=null}
  if(p.tr.length){const d=homeStep(r,p);if(d)return d}
  return p.dir}
 function choose(r,p){let d=botDir(r,p);const ok=dd=>dd!==OPP[p.dir]&&safe(r,p,p.x+DV[dd][0],p.y+DV[dd][1]);
  if(!ok(d)){p.plan=null;const opts=DIRS.filter(ok);d=opts.length?(p.tr.length?(homeStep(r,p)||opts[0]):opts[RI(0,opts.length-1)]):p.dir;if(!ok(d)&&opts.length)d=opts[0]}return d}
 function fillBots(r){const humans=[...r.pl.values()].filter(p=>!p.bot).length;const want=r.pub?Math.max(0,FILL_PUB-humans):(r.bots?Math.max(0,6-humans):0);
  const bots=[...r.pl.values()].filter(p=>p.bot);
  while(bots.length<want){const used=new Set([...r.pl.values()].map(p=>p.name));const n=BOTN.find(x=>!used.has(x))||('Bot'+bots.length);const b=add(r,{name:n,bot:true,greed:RI(14,40)});if(!b)break;bots.push(b)}
  while(bots.length>want){const b=bots.pop();clearPlayer(r,b);r.pl.delete(b.s)}}
 // ---------- tick ----------
 function step(r){r.t++;const now=Date.now();
  for(const p of r.pl.values())if(!p.alive&&p.bot&&p.respawn&&now>=p.respawn){spawn(r,p)}
  const alive=[...r.pl.values()].filter(p=>p.alive);
  for(const p of alive){if(p.bot)p.dir=choose(r,p);else if(p.q.length)p.dir=p.q.shift();p.px=p.x;p.py=p.y}
  const nxt=new Map();for(const p of alive)nxt.set(p.s,{x:p.x+DV[p.dir][0],y:p.y+DV[p.dir][1]});
  const dead=new Map();
  for(const p of alive){const n=nxt.get(p.s);if(n.x<0||n.y<0||n.x>=N||n.y>=N){dead.set(p.s,[null,'hit the wall']);continue}
   const t=r.trail[idx(n.x,n.y)];if(t===p.s){dead.set(p.s,[null,'crossed their own trail']);continue}
   if(t&&t!==p.s){const o=r.pl.get(t);if(o&&o.alive&&!dead.has(o.s))dead.set(o.s,[p,'cut'])}}
  // head-on: same cell or swapping cells
  for(const a of alive)for(const b of alive){if(a.s>=b.s)continue;const na=nxt.get(a.s),nb=nxt.get(b.s);
   if((na.x===nb.x&&na.y===nb.y)||(na.x===b.x&&na.y===b.y&&nb.x===a.x&&nb.y===a.y)){
    const aSafe=a.tr.length===0,bSafe=b.tr.length===0;if(aSafe&&!bSafe)dead.set(b.s,[a,'bumped']);else if(bSafe&&!aSafe)dead.set(a.s,[b,'bumped']);else if(!aSafe&&!bSafe){dead.set(a.s,[b,'crashed into']);dead.set(b.s,[a,'crashed into'])}}}
  for(const [s,[by,how]] of dead){const p=r.pl.get(s);if(p)kill(r,p,by,how)}
  for(const p of alive){if(!p.alive)continue;const n=nxt.get(p.s);p.x=n.x;p.y=n.y;const i=idx(p.x,p.y);
   if(r.own[i]===p.s){if(p.tr.length)capture(r,p)}else{setTrail(r,i,p.s);p.tr.push(i)}}
  // send
  const d=[];for(const i of r.diff.keys())d.push(i,r.own[i],r.trail[i]);r.diff.clear();
  const ps=[];for(const p of r.pl.values())ps.push(p.s,p.x,p.y,p.alive?1:0,DIRS.indexOf(p.dir));
  const msg=JSON.stringify({t:'ts',tk:r.t,ms:TICK,p:ps,d});for(const c of r.members)c.send(msg);
  if(r.t%9===0){const lb=[...r.pl.values()].map(p=>({s:p.s,n:p.name,c:p.col,b:p.bot?1:0,a:p.alive?p.area:0,k:p.kills}));const m2=JSON.stringify({t:'tp',pl:lb,feed:r.feed,n:N});for(const c of r.members)c.send(m2)}}
 setInterval(()=>{for(const r of rooms.values())if(r.kind==='turf'&&r.members.size)try{step(r)}catch(e){console.error('turf room',e)}},TICK).unref();
 function full(r){let o='',t='';for(let i=0;i<N*N;i++){o+=String.fromCharCode(48+r.own[i]);t+=String.fromCharCode(48+r.trail[i])}return{t:'tfull',n:N,own:o,trail:t}}
 function joinRoom(c,r){X.leave(c);c.room=r.code;r.members.add(c);const p=add(r,{name:c.name,bot:false,col:c.col,c});
  if(!p){r.members.delete(c);c.room=null;return c.send({t:'err',msg:'That room is full'})}c.tid=p.s;fillBots(r);
  c.send({t:'joined',g:'turf',code:r.code,pub:r.pub,you:p.s,n:N,ms:TICK});c.send(full(r));const lb=[...r.pl.values()].map(p=>({s:p.s,n:p.name,c:p.col,b:p.bot?1:0,a:p.area,k:p.kills}));c.send({t:'tp',pl:lb,feed:r.feed,n:N})}
 return{
  quick(c){let t=[...rooms.values()].find(x=>x.kind==='turf'&&x.pub&&[...x.pl.values()].filter(p=>!p.bot).length<MAXH);if(!t)t=room(true);joinRoom(c,t)},
  create(c,m){const t=room(false);t.bots=m.bots!==false;joinRoom(c,t)},
  join(c,t){if([...t.pl.values()].filter(p=>!p.bot).length>=MAXH)return c.send({t:'err',msg:'That room is full'});joinRoom(c,t)},
  leave(c,r){const p=r.pl.get(c.tid);if(p){clearPlayer(r,p);r.pl.delete(p.s)}c.tid=null;if(!r.members.size)rooms.delete(r.code);else fillBots(r)},
  msg(c,r,m){if(r.kind!=='turf')return;const p=r.pl.get(c.tid);if(!p)return;
   if(m.t==='tdir'){if(!p.alive||!DV[m.d])return;const last=p.q.length?p.q[p.q.length-1]:p.dir;if(m.d!==last&&m.d!==OPP[last]&&p.q.length<2)p.q.push(m.d)}
   else if(m.t==='tspawn'){if(!p.alive)spawn(r,p)}
   else if(m.t==='tbots'&&!r.pub){r.bots=!!m.on;fillBots(r)}}};
};
