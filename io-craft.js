// Craft Lab rooms — a shared discovery board. Everyone pools what they find,
// and whoever gets to an item first is credited with it.
module.exports=({rooms,newCode})=>{
 const MAXP=10;
 const CRAFT=require('./public/js/craft.js');
 const now=()=>Date.now();
 const send=(c,o)=>{try{c.send(o)}catch(e){}};
 const all=(r,o)=>{for(const c of r.members)send(c,o)};
 const keyOf=c=>c.pid||c.id||c.name;

 function mk(pub){
  const r={kind:'craft',code:newCode(),pub,members:new Set(),host:null,
   found:new Map(),      // item -> {by, at}
   pl:new Map(),         // key -> {name, score, firsts}
   feed:[],timer:null};
  for(const b of CRAFT.BASE)r.found.set(b,{by:null,at:0});
  rooms.set(r.code,r);
  r.timer=setInterval(()=>{
   if(!r.members.size){
    if(r.emptyAt&&now()-r.emptyAt>60000){clearInterval(r.timer);rooms.delete(r.code)}
    else if(!r.emptyAt)r.emptyAt=now()}
   else r.emptyAt=0},5000);
  return r}

 function board(r){
  return [...r.pl.entries()].map(([k,p])=>({k,name:p.name,score:p.score,firsts:p.firsts}))
   .sort((a,b)=>b.score-a.score)}
 function lobby(r){
  all(r,{t:'cl',code:r.code,players:board(r),total:r.found.size})}

 function join(c,r){
  if(r.members.size>=MAXP)return send(c,{t:'err',msg:'That lab is full'});
  r.members.add(c);c.room=r.code;
  const k=keyOf(c);
  if(!r.pl.has(k))r.pl.set(k,{name:c.name||'Guest',score:0,firsts:0});
  if(!r.host)r.host=k;
  send(c,{t:'joined',code:r.code,kind:'craft',host:r.host===k,me:k,
   items:[...r.found.keys()],feed:r.feed.slice(-25)});
  lobby(r)}

 return{
  quick(c){
   let t=[...rooms.values()].find(x=>x.kind==='craft'&&x.pub&&x.members.size<MAXP);
   if(!t)t=mk(true);
   join(c,t)},
  create(c){join(c,mk(false))},
  join(c,r){join(c,r)},
  leave(c,r){
   r.members.delete(c);
   if(r.host===keyOf(c))r.host=r.members.size?keyOf([...r.members][0]):null;
   lobby(r)},
  msg(c,r,m){
   const p=r.pl.get(keyOf(c));if(!p)return;
   if(m.t==='cmix'){
    const a=String(m.a||''),b=String(m.b||'');
    // you can only mix things the room has actually found
    if(!r.found.has(a)||!r.found.has(b))return;
    const res=CRAFT.combine(a,b);
    const fresh=!r.found.has(res);
    if(fresh){
     r.found.set(res,{by:p.name,at:now()});
     p.firsts++;p.score+=10+Math.min(40,Math.floor(r.found.size/25));
     const line={who:p.name,a,b,res};
     r.feed.push(line);if(r.feed.length>60)r.feed.shift();
     // send the discoverer's key too, so each client can tell whether the
     // find was theirs — matching on nickname failed for guests, who have none
     all(r,{t:'cfound',a,b,res,who:p.name,byKey:keyOf(c),total:r.found.size});
     lobby(r)}
    else send(c,{t:'cmix',a,b,res,fresh:false});
    return}
   if(m.t==='cchat'){
    const txt=String(m.m||'').slice(0,160);
    if(!txt.trim())return;
    all(r,{t:'cchat',name:p.name,m:txt});
    return}
  }};
};
