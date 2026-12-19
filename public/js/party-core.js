// Sports Island PARTY rules. Shared by the server (online rooms) and the browser (party vs bots).
// new PartyCore({emit(msg), rounds, rng}) — emit(msg) sends to every player in the party.
(function(root){
// board: a loop of spaces around the plaza (tile coordinates on the island map)
const LOOP=[];(function(){const pts=[];for(let x=10;x<=34;x+=2)pts.push([x,13]);for(let y=15;y<=19;y+=2)pts.push([34,y]);for(let x=34;x>=10;x-=2)pts.push([x,21]);for(let y=19;y>=15;y-=2)pts.push([10,y]);
 pts.forEach((p,i)=>LOOP.push({x:p[0]+.5,y:p[1]+.5,k:i===0?'start':i%7===4?'red':i%5===2?'lucky':'blue'}))})();
const GAMES=['sprint','archery','dive','bowling'];
const LOWER={sprint:true};
const DUR={sprint:32000,archery:40000,dive:45000,bowling:60000};
const BOTSCORE={sprint:[11.4,13.9],archery:[20,44],dive:[12,27],bowling:[18,50]};
function PartyCore(o){const R=o.rng||Math.random,emit=o.emit;
 const S={players:[],state:'wait',round:0,rounds:o.rounds||5,cur:0,at:0,next:null,starAt:7,mini:null,scores:{},prog:{},gi:Math.floor(R()*GAMES.length),lastBot:0};
 const pub=()=>S.players.map(p=>({i:p.i,n:p.name,c:p.col,bot:p.bot?1:0,coins:p.coins,stars:p.stars,pos:p.pos}));
 const later=(now,ms,fn)=>{S.at=now+ms;S.next=fn};
 const P=i=>S.players.find(p=>p.i===i);
 function add(p){S.players.push(Object.assign({coins:10,stars:0,pos:0,bot:false},p))}
 function remove(i){const k=S.players.findIndex(p=>p.i===i);if(k<0)return;const p=S.players[k];
  if(S.state==='wait'){S.players.splice(k,1);return}p.bot=true;p.name=p.name+' (bot)';emit({t:'pleft',i,players:pub()})}  // a bot takes over
 function start(now){S.state='board';S.round=1;S.cur=0;for(const p of S.players){p.coins=20;p.stars=0;p.pos=0}S.starAt=5+Math.floor(R()*6);
  emit({t:'pstart',players:pub(),rounds:S.rounds,starAt:S.starAt,loop:LOOP.length});later(now,1600,turn)}
 function turn(now){const p=S.players[S.cur];S.phase='roll';emit({t:'pturn',i:p.i,round:S.round,rounds:S.rounds});later(now,p.bot?1400:15000,n=>roll(n,p.i))}
 function roll(now,i){if(S.state!=='board'||S.phase!=='roll'||S.players[S.cur].i!==i)return;S.phase='move';const p=P(i),r=1+Math.floor(R()*6);emit({t:'proll',i,roll:r});
  later(now,1300,n=>move(n,p,r))}
 function move(now,p,r){const path=[];let bought=false,ev='';
  for(let k=0;k<r;k++){p.pos=(p.pos+1)%LOOP.length;path.push(p.pos);if(p.pos===S.starAt&&p.coins>=20){p.coins-=20;p.stars++;bought=true;let s;do s=Math.floor(R()*LOOP.length);while(Math.abs(s-p.pos)<4||s===0);S.starAt=s}}
  const k=LOOP[p.pos].k;
  if(k==='blue'){p.coins+=3;ev='+3 coins'}else if(k==='red'){const l=Math.min(3,p.coins);p.coins-=l;ev='-'+l+' coins'}
  else if(k==='lucky'){const e=Math.floor(R()*4);
   if(e===0){p.coins+=8;ev='Lucky! +8 coins'}
   else if(e===1){const rich=[...S.players].filter(q=>q!==p).sort((a,b)=>b.coins-a.coins)[0];const n=Math.min(5,rich.coins);rich.coins-=n;p.coins+=n;ev='Stole '+n+' coins from '+rich.name+'!'}
   else if(e===2){const q=S.players.filter(x=>x!==p)[Math.floor(R()*(S.players.length-1))];if(q){const t=q.pos;q.pos=p.pos;p.pos=t;ev='Swapped places with '+q.name+'!'}}
   else{const l=Math.min(6,p.coins);p.coins-=l;ev='Oops! Dropped '+l+' coins'}}
  emit({t:'pmove',i:p.i,path,land:p.pos,space:k,ev,bought,starAt:S.starAt,players:pub()});
  later(now,600+path.length*330+(bought?1800:0)+1500,n=>{S.cur++;if(S.cur<S.players.length)turn(n);else mini(n)})}
 function mini(now){S.state='mini';const g=GAMES[S.gi++%GAMES.length];S.mini={g,start:now,end:now+DUR[g]};S.scores={};S.prog={};
  emit({t:'pmini',g,seed:Math.floor(R()*1e9),players:pub(),lower:!!LOWER[g]});
  for(const p of S.players)if(p.bot){const[a,b]=BOTSCORE[g];p.bs=+(a+(b-a)*R()).toFixed(g==='sprint'?2:1);p.bt=g==='sprint'?3000+p.bs*1000:8000+R()*(DUR[g]-20000)}
  later(now,DUR[g],rank)}
 function msg(i,m,now){const p=P(i);if(!p)return;
  if(m.t==='proll')roll(now,i);
  else if(m.t==='pp'&&S.state==='mini'){const v=+m.v;if(Number.isFinite(v)){S.prog[i]=v;emit({t:'pprog',i,v})}}
  else if(m.t==='pf'&&S.state==='mini'&&!(i in S.scores)){const v=+m.v;S.scores[i]=Number.isFinite(v)?v:(LOWER[S.mini.g]?99:0);emit({t:'pdone',i,v:S.scores[i]});if(S.players.every(q=>q.i in S.scores))later(now,1500,rank)}}
 function rank(now){if(S.state!=='mini')return;const g=S.mini.g,lo=LOWER[g];for(const p of S.players)if(!(p.i in S.scores))S.scores[p.i]=p.bot?p.bs:(lo?99:0);
  const order=[...S.players].sort((a,b)=>lo?S.scores[a.i]-S.scores[b.i]:S.scores[b.i]-S.scores[a.i]);const prize=[10,5,2,0];
  const res=order.map((p,k)=>{p.coins+=prize[k];return{i:p.i,n:p.name,c:p.col,v:S.scores[p.i],place:k+1,won:prize[k]}});
  S.state='result';emit({t:'pres',g,res,players:pub()});
  later(now,5200,n=>{if(S.round>=S.rounds)return end(n);S.round++;S.cur=0;S.state='board';turn(n)})}
 function end(now){S.state='end';const order=[...S.players].sort((a,b)=>b.stars-a.stars||b.coins-a.coins);emit({t:'pend',res:order.map((p,k)=>({i:p.i,n:p.name,c:p.col,stars:p.stars,coins:p.coins,place:k+1}))});S.next=null}
 function tick(now){
  if(S.state==='mini'){const t=now-S.mini.start;for(const p of S.players){if(!p.bot)continue;
    if(S.mini.g==='sprint'&&now-S.lastBot>180){const k=Math.max(0,Math.min(1,(t-3000)/(p.bs*1000)));emit({t:'pprog',i:p.i,v:+(100*(k<.08?k*k/.16:k-.04)/.96).toFixed(1)})}
    if(!(p.i in S.scores)&&t>=p.bt){S.scores[p.i]=p.bs;emit({t:'pdone',i:p.i,v:p.bs})}}
   if(S.mini.g==='sprint'&&now-S.lastBot>180)S.lastBot=now;
   if(S.players.every(q=>q.i in S.scores)&&S.next!==rank){later(now,1500,rank)}}
  if(S.next&&now>=S.at){const f=S.next;S.next=null;f(now)}}
 return{S,add,remove,start,msg,tick,pub}}
const API={PartyCore,LOOP,GAMES};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.Party=API;
})(this);
