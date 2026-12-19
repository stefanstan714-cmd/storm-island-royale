'use strict';
// NOODLE ARENA — smooth snake io game on /ws/arcade (kind 'slither').
// Steer toward the pointer, boost (costs length), eat glowing food. Hit another noodle's body and you pop into food.
module.exports=function makeSlither(X){
 const {rooms,newCode,BOTN}=X;
 const RAD=2200,TICK=50,SEG=9,MAXH=12,FILL_PUB=14,FOOD=750,SPD=185,BOOST=370,VIEW=1300;
 const COLS=['#ff4d6d','#3fa9ff','#ffd23f','#2fd47c','#b57cff','#ff8a3d','#3fe0d0','#ff6ad5','#9be564','#ffffff','#ff9f43','#54a0ff'];
 const R=(a,b)=>a+Math.random()*(b-a);
 function room(pub){const r={kind:'slither',code:newCode(),pub,members:new Set(),sn:new Map(),food:new Map(),fid:1,sid:1,t:0,fa:[],fr:[],feed:[],bots:true,botCount(){return[...this.sn.values()].filter(s=>s.bot).length}};
  rooms.set(r.code,r);for(let k=0;k<FOOD;k++)addFood(r);r.fa=[];return r}
 function addFood(r,x,y,v,c){if(x==null){const a=R(0,Math.PI*2),d=Math.sqrt(Math.random())*(RAD-40);x=Math.cos(a)*d;y=Math.sin(a)*d}
  const f={id:r.fid++,x:Math.round(x),y:Math.round(y),v:v||(Math.random()<.1?2:1),c:c==null?Math.floor(R(0,COLS.length)):c};r.food.set(f.id,f);r.fa.push(f.id,f.x,f.y,f.v,f.c);return f}
 function rmFood(r,f){r.food.delete(f.id);r.fr.push(f.id)}
 const radOf=s=>8+Math.min(22,Math.sqrt(s.len)*1.15);
 function spawn(r,s){let x=0,y=0;for(let k=0;k<40;k++){const a=R(0,Math.PI*2),d=R(200,RAD-400);x=Math.cos(a)*d;y=Math.sin(a)*d;let ok=true;for(const o of r.sn.values())if(o.alive&&o!==s&&Math.hypot(o.x-x,o.y-y)<450){ok=false;break}if(ok)break}
  const ang=Math.atan2(-y,-x)+R(-1,1);Object.assign(s,{x,y,ang,tang:ang,len:10,pts:[],alive:true,boost:false,kills:0,born:Date.now(),best:10,dropT:0,prot:1.5});
  for(let i=0;i<10;i++)s.pts.push([x-Math.cos(ang)*i*SEG,y-Math.sin(ang)*i*SEG])}
 function add(r,o){const used=new Set([...r.sn.values()].map(s=>s.col));const s=Object.assign({i:r.sid++},o);s.col=o.col&&COLS.includes(o.col)&&!used.has(o.col)?o.col:(COLS.find(c=>!used.has(c))||COLS[s.i%COLS.length]);s.ci=COLS.indexOf(s.col);r.sn.set(s.i,s);spawn(r,s);return s}
 function feed(r,t){r.feed.push(t);if(r.feed.length>4)r.feed.shift()}
 function die(r,s,by){if(!s.alive)return;s.alive=false;s.respawn=s.bot?Date.now()+2500:0;
  const total=s.len*.75,step=Math.max(1,Math.floor(s.pts.length/40));let left=total;for(let i=0;i<s.pts.length&&left>0;i+=step){const v=Math.min(6,Math.max(2,Math.round(total/Math.ceil(s.pts.length/step)/.4)));left-=v*.4;const p=s.pts[i];addFood(r,p[0]+R(-12,12),p[1]+R(-12,12),v,s.ci)}
  if(by){by.kills++;feed(r,by.name+' popped '+s.name)}else feed(r,s.name+' '+(Math.hypot(s.x,s.y)>RAD-5?'hit the edge':'crashed'));
  if(s.c)s.c.send({t:'sdied',by:by?by.name:null,len:Math.floor(s.best*10),kills:s.kills,time:Math.round((Date.now()-s.born)/1000)})}
 // spatial hash of body points
 function hash(r){const H=new Map();for(const s of r.sn.values()){if(!s.alive)continue;const rad=radOf(s);for(let i=2;i<s.pts.length;i+=1){const p=s.pts[i];const k=((p[0]+RAD)/80|0)*1000+((p[1]+RAD)/80|0);let a=H.get(k);if(!a)H.set(k,a=[]);a.push(p[0],p[1],s.i,rad)}}return H}
 function bodyNear(H,x,y,rr,self){const cx=(x+RAD)/80|0,cy=(y+RAD)/80|0;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const a=H.get((cx+dx)*1000+cy+dy);if(!a)continue;for(let k=0;k<a.length;k+=4){if(a[k+2]===self)continue;const d=Math.hypot(a[k]-x,a[k+1]-y);if(d<rr+a[k+3])return a[k+2]}}return 0}
 function botThink(r,s,H){if(!s.th||Date.now()>s.th){s.th=Date.now()+R(80,220);
  const rad=radOf(s);let best=null,bs=-1e9;
  for(const da of [0,-.45,.45,-.9,.9,-1.5,1.5,Math.PI]){const a=s.ang+da;let sc=-Math.abs(da)*25;
   for(const dist of [40,90,150,230]){const x=s.x+Math.cos(a)*dist,y=s.y+Math.sin(a)*dist;if(Math.hypot(x,y)>RAD-60){sc-=600/dist*40;break}if(bodyNear(H,x,y,rad+6,s.i)){sc-=900/dist*40;break}}
   if(s.tf){const ta=Math.atan2(s.tf.y-s.y,s.tf.x-s.x);let d=Math.abs(((ta-a)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI);sc-=d*60}
   if(sc>bs){bs=sc;best=a}}
  s.tang=best;
  // food target: biggest value per distance nearby
  const now=Date.now();if(s.tf&&s.tf.id>=0&&now-s.tfT>3000)s.tf=null;
  if(!s.tf||(s.tf.id>=0&&!r.food.has(s.tf.id))||Math.random()<.15){let bf=null,bv=-1;for(const f of r.food.values()){const dx=f.x-s.x,dy=f.y-s.y,d=Math.hypot(dx,dy);if(d>520)continue;const ahead=Math.cos(Math.atan2(dy,dx)-s.ang);if(d<70&&ahead<.3)continue;const v=f.v/(d+40)*(.3+.7*Math.max(0,ahead));if(v>bv){bv=v;bf=f}}
   if(!s.tf||!bf||s.tf.id!==bf.id)s.tfT=now;s.tf=bf||{id:-1,x:R(-RAD/2,RAD/2),y:R(-RAD/2,RAD/2)}}
  // hunt: boost to cut in front of a nearby smaller head
  s.boost=false;if(s.len>20&&Math.random()<s.aggr){for(const o of r.sn.values()){if(o===s||!o.alive||o.len>s.len||Date.now()-o.born<8000)continue;const d=Math.hypot(o.x-s.x,o.y-s.y);if(d<260){s.tf={id:-1,x:o.x+Math.cos(o.ang)*120,y:o.y+Math.sin(o.ang)*120};s.boost=true;break}}}
  if(bs<-300)s.boost=false}}
 function fill(r){const humans=[...r.sn.values()].filter(s=>!s.bot).length;const want=r.pub?Math.max(0,FILL_PUB-humans):(r.bots?Math.max(0,9-humans):0);const bots=[...r.sn.values()].filter(s=>s.bot);
  while(bots.length<want){const used=new Set([...r.sn.values()].map(s=>s.name));const n=BOTN.find(x=>!used.has(x))||('Noodle'+bots.length);const b=add(r,{name:n,bot:true,aggr:R(.05,.35)});b.len=R(10,60);b.best=b.len;bots.push(b)}
  while(bots.length>want){const b=bots.pop();r.sn.delete(b.i)}}
 function step(r){r.t++;const dt=TICK/1000,now=Date.now();
  for(const s of r.sn.values())if(!s.alive&&s.bot&&s.respawn&&now>=s.respawn){spawn(r,s);s.len=R(10,40)}
  const H=hash(r);
  for(const s of r.sn.values()){if(!s.alive)continue;if(s.bot)botThink(r,s,H);
   const rad=radOf(s),turn=(4.2-Math.min(2.4,s.len/120))*dt;let d=((s.tang-s.ang)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;s.ang+=Math.max(-turn,Math.min(turn,d));
   const boosting=s.boost&&s.len>11;const sp=(boosting?BOOST:SPD)*dt;s.x+=Math.cos(s.ang)*sp;s.y+=Math.sin(s.ang)*sp;
   if(boosting){s.len-=2.6*dt;s.dropT+=dt;if(s.dropT>.16){s.dropT=0;const t=s.pts[s.pts.length-1];addFood(r,t[0],t[1],1,s.ci)}}
   s.pts[0]=[s.x,s.y];const want=Math.max(6,Math.floor(Math.min(s.len,260)));while(s.pts.length<want){const t=s.pts[s.pts.length-1];s.pts.push([t[0],t[1]])}if(s.pts.length>want)s.pts.length=want;
   const sg=SEG*(1+Math.max(0,s.len-260)/600);for(let i=1;i<s.pts.length;i++){const a=s.pts[i-1],b=s.pts[i];const dx=b[0]-a[0],dy=b[1]-a[1],dd=Math.hypot(dx,dy);if(dd>sg){b[0]=a[0]+dx/dd*sg;b[1]=a[1]+dy/dd*sg}}
   s.prot=Math.max(0,s.prot-dt);
   // eat
   const er=rad+14;for(const f of r.food.values()){if(Math.abs(f.x-s.x)>er+8||Math.abs(f.y-s.y)>er+8)continue;if(Math.hypot(f.x-s.x,f.y-s.y)<er+f.v*2){s.len+=f.v*.4;rmFood(r,f)}}
   s.best=Math.max(s.best,s.len)}
  for(const s of r.sn.values()){if(!s.alive)continue;if(Math.hypot(s.x,s.y)>RAD){die(r,s,null);continue}if(s.prot>0||s.god)continue;const hit=bodyNear(H,s.x,s.y,radOf(s)*.55,s.i);if(hit)die(r,s,r.sn.get(hit))}
  let nat=0;for(const f of r.food.values())if(f.v<=2)nat++;for(let k=0;k<Math.min(25,FOOD-nat);k++)addFood(r);
  if(r.t%2===0)snap(r)}
 function snap(r){const fa=r.fa,fr=r.fr;r.fa=[];r.fr=[];
  for(const c of r.members){const me=r.sn.get(c.sid);const cx=me?me.x:0,cy=me?me.y:0;const vr=VIEW+(me?radOf(me)*12:0);const out=[];
   for(const s of r.sn.values()){if(!s.alive)continue;let vis=Math.hypot(s.x-cx,s.y-cy)<vr+300;if(!vis)for(let i=0;i<s.pts.length;i+=8){const p=s.pts[i];if(Math.abs(p[0]-cx)<vr&&Math.abs(p[1]-cy)<vr){vis=true;break}}if(!vis)continue;
    const pts=[];for(let i=0;i<s.pts.length;i+=2)pts.push(Math.round(s.pts[i][0]),Math.round(s.pts[i][1]));const l=s.pts[s.pts.length-1];if((s.pts.length-1)%2)pts.push(Math.round(l[0]),Math.round(l[1]));
    out.push([s.i,Math.round(s.ang*100),Math.round(radOf(s)*10),s.boost&&s.len>11?1:0,pts])}
   c.send(JSON.stringify({t:'ss',ms:TICK*2,s:out,fa,fr,me:me&&me.alive?Math.floor(me.len*10):0}))}
  if(r.t%20===0){const lb=[...r.sn.values()].map(s=>({i:s.i,n:s.name,c:s.col,b:s.bot?1:0,l:s.alive?Math.floor(s.len*10):0,k:s.kills,x:s.alive?Math.round(s.x):null,y:s.alive?Math.round(s.y):null}));const m=JSON.stringify({t:'sp',pl:lb,feed:r.feed,rad:RAD});for(const c of r.members)c.send(m)}}
 setInterval(()=>{for(const r of rooms.values())if(r.kind==='slither'&&r.members.size)try{step(r)}catch(e){console.error('slither room',e)}},TICK).unref();
 function joinRoom(c,r){X.leave(c);c.room=r.code;r.members.add(c);const s=add(r,{name:c.name,bot:false,col:c.col,c});c.sid=s.i;fill(r);
  c.send({t:'joined',g:'slither',code:r.code,pub:r.pub,you:s.i,rad:RAD});const f=[];for(const x of r.food.values())f.push(x.id,x.x,x.y,x.v,x.c);c.send({t:'sfood',f,cols:COLS});
  const lb=[...r.sn.values()].map(s=>({i:s.i,n:s.name,c:s.col,b:s.bot?1:0,l:Math.floor(s.len*10),k:s.kills,x:Math.round(s.x),y:Math.round(s.y)}));c.send({t:'sp',pl:lb,feed:r.feed,rad:RAD})}
 return{
  quick(c){let t=[...rooms.values()].find(x=>x.kind==='slither'&&x.pub&&[...x.sn.values()].filter(s=>!s.bot).length<MAXH);if(!t)t=room(true);joinRoom(c,t)},
  create(c,m){const t=room(false);t.bots=m.bots!==false;joinRoom(c,t)},
  join(c,t){if([...t.sn.values()].filter(s=>!s.bot).length>=MAXH)return c.send({t:'err',msg:'That room is full'});joinRoom(c,t)},
  leave(c,r){r.sn.delete(c.sid);c.sid=null;if(!r.members.size)rooms.delete(r.code);else fill(r)},
  msg(c,r,m){const s=r.sn.get(c.sid);if(!s)return;
   if(m.t==='sin'){if(Number.isFinite(+m.a))s.tang=+m.a;s.boost=!!m.b}
   else if(m.t==='sspawn'){if(!s.alive)spawn(r,s)}
   else if(m.t==='sdev'&&c.admin){if(m.c==='god')s.god=!!m.on;else if(m.c==='grow'&&s.alive)s.len+=150;else if(m.c==='kb'){for(const o of r.sn.values())if(o.bot&&o.alive)die(r,o,null)}}}};
};
