'use strict';
// Shared match engine for the round-based online games on /ws/arcade
// (Tank Royale, Pirate Royale, Gem Rush, Grab & Extract, Wobble Royale).
// Room life: wait (lobby) -> play (match) -> end (results) -> wait ...
// A game module gives a spec S; see the bottom of each io-*.js file.
const G={};
G.R=(a,b)=>a+Math.random()*(b-a);
G.clamp=(v,a,b)=>v<a?a:v>b?b:v;
G.angD=(a,b)=>{let d=((b-a)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;return d};
// push a circle out of axis-aligned rects [x,y,w,h]; returns true if it touched one
G.pushOut=(o,rad,rects)=>{let hit=false;for(const q of rects){const nx=G.clamp(o.x,q[0],q[0]+q[2]),ny=G.clamp(o.y,q[1],q[1]+q[3]);const dx=o.x-nx,dy=o.y-ny,d2=dx*dx+dy*dy;
 if(d2<rad*rad){hit=true;if(d2>1e-6){const d=Math.sqrt(d2);o.x=nx+dx/d*rad;o.y=ny+dy/d*rad}else{const l=o.x-q[0],r=q[0]+q[2]-o.x,t=o.y-q[1],b=q[1]+q[3]-o.y,m=Math.min(l,r,t,b);if(m===l)o.x=q[0]-rad;else if(m===r)o.x=q[0]+q[2]+rad;else if(m===t)o.y=q[1]-rad;else o.y=q[1]+q[3]+rad}}}return hit};
G.inRect=(x,y,q,pad=0)=>x>q[0]-pad&&x<q[0]+q[2]+pad&&y>q[1]-pad&&y<q[1]+q[3]+pad;
// line of sight: no rect crosses the segment (sampled)
G.los=(ax,ay,bx,by,rects,step=18)=>{const d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d/step);for(let k=1;k<n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;for(const q of rects)if(x>q[0]&&x<q[0]+q[2]&&y>q[1]&&y<q[1]+q[3])return false}return true};
// symmetric-ish random block map
G.blocks=(W,H,n,minS,maxS,keep)=>{const out=[];for(let k=0;k<n*6&&out.length<n;k++){const w=Math.round(G.R(minS,maxS)/10)*10,h=Math.round(G.R(minS,maxS)/10)*10;const x=Math.round(G.R(60,W-60-w)),y=Math.round(G.R(60,H-60-h));
 const q=[x,y,w,h];if(keep&&!keep(q))continue;if(out.some(o=>x<o[0]+o[2]+70&&x+w+70>o[0]&&y<o[1]+o[3]+70&&y+h+70>o[1]))continue;out.push(q)}return out};
G.r1=v=>Math.round(v*10)/10;
G.NAMES=['Pixel','Mochi','Gizmo','Biscuit','Rocket','Sprout','Ziggy','Nimbus','Taco','Bolt','Pickle','Waffles','Nugget','Bubbles','Captain Crunch','Jellybean','Noodle','Pretzel','Turbo','Sparky','Muffin','Doodle','Blip','Sunny','Zappy','Coco','Fuzzy','Peanut','Rusty','Ninja Nan','Boomer','Dash'];
G.make=function(X,S){
 const {rooms,newCode}=X;const BOTN=S.names||G.NAMES;const P=S.pre;
 const humans=r=>[...r.pl.values()].filter(p=>!p.bot);
 function room(pub,bots){const r={kind:S.kind,code:newCode(),pub,members:new Set(),pl:new Map(),pid:1,state:'wait',bots:bots!==false,host:0,cd:0,t:0,ev:[],G:null,
  botCount(){return[...this.pl.values()].filter(p=>p.bot).length}};rooms.set(r.code,r);return r}
 function addP(r,o){const p=Object.assign({i:r.pid++,opt:{}},o);r.pl.set(p.i,p);return p}
 function send(r,o){const s=JSON.stringify(o);for(const c of r.members)c.send(s)}
 function lobby(r){const now=Date.now();send(r,{t:'al',st:r.state,cd:r.cd?Math.max(0,Math.ceil((r.cd-now)/1000)):0,host:r.host,pub:r.pub,code:r.code,bots:r.bots,max:S.size(r,true),
  pl:[...r.pl.values()].map(p=>({i:p.i,n:p.name,b:p.bot?1:0,c:p.col||null,o:p.opt}))})}
 function feed(r,txt){send(r,{t:'af',x:txt})}
 function fx(r,o){r.ev.push(o)}
 const API={feed,fx,send,humans,R:G.R};
 function start(r){if(r.state!=='wait')return;const want=r.pub||r.bots?S.size(r,false):0;const used=new Set([...r.pl.values()].map(p=>p.name));let k=0;
  while(r.pl.size<want){const pool=BOTN.filter(x=>!used.has(x));const n=pool.length?pool[Math.floor(Math.random()*pool.length)]:('Bot'+(++k));used.add(n);const b=addP(r,{name:n,bot:true,skill:G.R(.35,1)});if(S.botCos){b.cos=S.botCos();b.ck=(b.cos.sk||'')+(b.cos.tr?'|'+b.cos.tr:'')}}
  r.state='play';r.t=0;r.t0=Date.now();r.res=null;r.ev=[];for(const p of r.pl.values())p.spec=false;
  S.start(r,API);send(r,Object.assign({t:'ago'},S.map(r)));lobby(r)}
 function end(r){for(const p of r.pl.values())if(p.bot&&Math.random()<.25)setTimeout(()=>{if(r.state==='end')send(r,{t:'aem',i:p.i,n:p.name,e:Math.random()<.5?1:Math.floor(G.R(0,6))})},G.R(1500,6000));r.state='end';r.endT=Date.now()+(S.endMs||9000);send(r,{t:'ae',res:r.res,next:Math.round((S.endMs||9000)/1000)})}
 function reset(r){for(const p of [...r.pl.values()])if(p.bot)r.pl.delete(p.i);r.state='wait';r.G=null;r.cd=0;lobby(r)}
 const dt=S.tick/1000;
 setInterval(()=>{const now=Date.now();for(const r of rooms.values()){if(r.kind!==S.kind)continue;try{
   if(r.state==='wait'){const h=humans(r).length;
    if(h&&r.pub){if(!r.cd)r.cd=now+(S.waitMs||8000);if(h>=S.maxH)r.cd=Math.min(r.cd,now+2000);if(now>=r.cd)start(r);else if(now-(r.lt||0)>1000){r.lt=now;lobby(r)}}}
   else if(r.state==='play'){r.t++;for(const p of r.pl.values())if(p.bot&&S.bot)S.bot(r,p,dt,API);S.step(r,dt,API);
    if(now-r.t0>S.maxMs&&!r.res)r.res=S.timeUp(r,API);if(r.res)end(r);
    if(r.t%(S.snapEvery||2)===0){const ev=r.ev;r.ev=[];const ms=S.tick*(S.snapEvery||2);
     for(const c of r.members){const p=r.pl.get(c.pid);try{c.send(JSON.stringify(Object.assign({t:'as',ms,ev},S.view(r,p,API))))}catch(e){}}}}
   else if(r.state==='end'){if(now>=r.endT){reset(r);if(!r.pub)r.cd=0}}
  }catch(e){console.error(S.kind+' room',e)}}},S.tick).unref();
 function joinRoom(c,r){X.leave(c);if(humans(r).length>=S.maxH){if(r.pub)return API_.quick(c,r);return c.send({t:'err',msg:'That room is full'})}
  c.room=r.code;r.members.add(c);
  if(r.state==='play'){const b=S.takeBot&&[...r.pl.values()].find(p=>p.bot&&S.takeBot(r,p));
   if(b){b.bot=false;b.name=c.name;b.c=c;b.col=c.col||b.col;c.pid=b.i}else{const p=addP(r,{name:c.name,c,col:c.col,spec:true});c.pid=p.i}}
  else{const bi=[...r.pl.values()].find(p=>p.bot);if(bi&&r.pl.size>=S.size(r,true))r.pl.delete(bi.i);const p=addP(r,{name:c.name,c,col:c.col});c.pid=p.i}
  if(!r.pub&&!r.host)r.host=c.pid;
  c.send({t:'joined',g:S.kind,code:r.code,pub:r.pub,you:c.pid});
  if(r.state==='play')c.send(Object.assign({t:'ago'},S.map(r)));if(r.state==='end')c.send({t:'ae',res:r.res,next:Math.max(1,Math.round((r.endT-Date.now())/1000))});
  lobby(r);if(S.onJoin)S.onJoin(r,r.pl.get(c.pid),API)}
 const API_={
  quick(c,skip){const list=[...rooms.values()].filter(x=>x.kind===S.kind&&x.pub&&x!==skip&&humans(x).length<S.maxH);
   let t=list.find(x=>x.state==='wait')||list.find(x=>S.takeBot&&x.state==='play'&&[...x.pl.values()].some(p=>p.bot&&S.takeBot(x,p)))||list[0];if(!t)t=room(true);joinRoom(c,t)},
  create(c,m){const t=room(false,m.bots);joinRoom(c,t)},
  join(c,t){joinRoom(c,t)},
  leave(c,r){const p=r.pl.get(c.pid);c.pid=null;
   if(p){if(r.state==='play'&&!p.spec&&S.drop&&S.drop(r,p,API)==='bot'){p.bot=true;p.c=null;p.skill=.6}else{if(r.state==='play'&&S.gone)S.gone(r,p,API);r.pl.delete(p.i)}}
   if(r.host===(p&&p.i)){const h=[...r.members][0];r.host=h?h.pid:0}
   if(!r.members.size){rooms.delete(r.code);return}if(r.state!=='play')lobby(r)},
  msg(c,r,m){const p=r.pl.get(c.pid);if(!p)return;
   if(m.t===P+'in'){if(r.state==='play'&&!p.spec)S.input(r,p,m,API)}
   else if(m.t===P+'go'){if(r.state==='wait'&&!r.pub&&r.host===p.i){const n=r.bots?S.size(r,false):r.pl.size;if(n<(S.min||2))return c.send({t:'err',msg:'Turn bots on or invite friends first'});start(r)}}
   else if(m.t===P+'bot'){if(r.state==='wait'&&!r.pub&&r.host===p.i){r.bots=!!m.on;lobby(r)}}
   else if(m.t===P+'opt'){if(m.o&&typeof m.o==='object'){const cs=v=>typeof v==='string'&&/^[a-z0-9]{1,12}$/.test(v)?v:'';p.cos={sk:cs(m.o.sk),tr:cs(m.o.tr)};p.ck=(p.cos.sk||'')+(p.cos.tr?'|'+p.cos.tr:'');if(S.opt)S.opt(r,p,m.o,API);if(r.state!=='play')lobby(r)}}
   else if(m.t===P+'dev'){if(!c.admin||r.state!=='play')return;const cmd=m.c;let what='';
    if(cmd==='god'){p.god=!!m.on;what=p.god?'turned on god mode':'turned off god mode'}
    else if(cmd==='kb'&&S.devKill){S.devKill(r,API);what='removed the bots'}
    else if(cmd==='win'&&S.devWin){S.devWin(r,p,API);what='won the match'}
    else if(cmd==='end'){r.res=S.timeUp(r,API);what='ended the match'}
    if(what)API.feed(r,'🛡️ Admin '+p.name.replace('🛡️','')+' '+what)}
   else if(m.t===P+'emo'){const now=Date.now(),e=m.e|0;if(r.state!=='play'&&r.state!=='end')return;if(now-(p.emT||0)<1200||e<0||e>7)return;p.emT=now;API.fx(r,{k:'emo',i:p.i,e});if(r.state==='end')send(r,{t:'aem',i:p.i,n:p.name,e})}
   else if(S.msg)S.msg(r,p,m,API)}};
 API_._S=S;API_._A=API;
 return API_};
module.exports=G;
