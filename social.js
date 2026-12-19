'use strict';
// play2d social layer on the /ws/social WebSocket:
// - presence: which page/game every open tab is on (feeds the dev dashboard)
// - site-wide parties: friends join with a code, chat, follow the leader into games and online rooms
// - dev announcements: a banner pushed to every open page
// Also keeps simple daily stats (visits per game, unique visitors) in data/stats.json.
const fs=require('fs'),path=require('path'),crypto=require('crypto');

module.exports=function makeSocial(dir,ACC,GAMES,isAdminName){isAdminName=isAdminName||(()=>false);
 const FILE=path.join(dir,'stats.json');
 let st={days:{},peak:{n:0,at:0}};try{Object.assign(st,JSON.parse(fs.readFileSync(FILE,'utf8')))}catch(e){}
 let saveT=null;const save=()=>{if(saveT)return;saveT=setTimeout(()=>{saveT=null;try{fs.writeFileSync(FILE+'.tmp',JSON.stringify(st));fs.renameSync(FILE+'.tmp',FILE)}catch(e){console.error('Could not save stats:',e.message)}},2000)};
 const flush=()=>{if(saveT){clearTimeout(saveT);saveT=null}try{fs.writeFileSync(FILE,JSON.stringify(st))}catch(e){}};
 const today=()=>new Date().toISOString().slice(0,10);
 const uniqToday=new Set();let uniqDay=today();
 function dayRec(){const d=today();if(d!==uniqDay){uniqDay=d;uniqToday.clear()}const r=st.days[d]=st.days[d]||{visits:{},uniq:0,signups:0,scores:0,parties:0,peak:0};
  const keys=Object.keys(st.days).sort();while(keys.length>60)delete st.days[keys.shift()];return r}
 dayRec();

 const GIDS=new Set(GAMES.map(g=>g.id));
 const conns=new Map();     // conn id -> c
 const people=new Map();    // pid -> {pid,name,acct,conns:Set,party,page,room,offT}
 const parties=new Map();   // code -> {code,leader,members:[pid],chat:[],at}
 const events=[];const EV=(type,txt)=>{events.push({at:Date.now(),type,txt:String(txt).slice(0,160)});if(events.length>200)events.shift()};
 const hist=[];             // [ts, online] every minute, 24 h
 const clean=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
 const code4=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let s;do{s='';for(let i=0;i<4;i++)s+=A[crypto.randomInt(A.length)]}while(parties.has(s));return s};
 const send=(pid,o)=>{const p=people.get(pid);if(!p)return;const s=typeof o==='string'?o:JSON.stringify(o);for(const c of p.conns)c.send(s)};
 const pageOf=p=>{let best=null;for(const c of p.conns)if(!best||c.seen>best.seen)best=c;return best?best.page:'hub'};

 function view(pt){return{code:pt.code,leader:pt.leader,members:pt.members.map(id=>{const p=people.get(id);return p?{pid:id,name:p.name,adm:p.acct&&isAdminName(p.name)?1:0,g:pageOf(p),room:p.room||null,on:p.conns.size>0}:null}).filter(Boolean)}}
 function push(pt){const v=JSON.stringify({t:'party',party:view(pt)});for(const id of pt.members)send(id,v)}
 function sys(pt,txt){const m={t:'pchat',name:'',txt,at:Date.now()};pt.chat.push(m);if(pt.chat.length>40)pt.chat.shift();const s=JSON.stringify(m);for(const id of pt.members)send(id,s)}
 function leaveParty(p,why){const pt=p.party&&parties.get(p.party);p.party=null;if(!pt)return;pt.members=pt.members.filter(x=>x!==p.pid);
  send(p.pid,{t:'party',party:null});
  if(!pt.members.length){parties.delete(pt.code);return}
  if(pt.leader===p.pid){pt.leader=pt.members.find(id=>{const q=people.get(id);return q&&q.conns.size})||pt.members[0];const L=people.get(pt.leader);sys(pt,p.name+(why||' left')+'. '+(L?L.name:'Someone')+' is the leader now.')}
  else sys(pt,p.name+(why||' left'));push(pt)}
 function joinParty(p,pt){if(p.party===pt.code)return;if(pt.members.length>=8)return send(p.pid,{t:'perr',msg:'That party is full (8 max)'});
  if(p.party){const old=parties.get(p.party);if(old)leaveParty(p)}
  p.party=pt.code;pt.members.push(p.pid);send(p.pid,{t:'pchatlog',list:pt.chat});sys(pt,p.name+' joined the party 🎉');push(pt);
  const L=people.get(pt.leader);if(L&&L!==p&&L.room)send(p.pid,{t:'proom',g:L.room.g,code:L.room.code,by:L.name})}

 // members who closed every tab for a while drop out (page changes reconnect within a second or two)
 setInterval(()=>{const now=Date.now();
  for(const p of people.values())if(!p.conns.size&&p.offT&&now-p.offT>90000){if(p.party)leaveParty(p,' went offline');people.delete(p.pid)}
  const n=onlineCount();const d=dayRec();if(n>d.peak)d.peak=n;if(n>st.peak.n){st.peak={n,at:now};save()}
 },5000).unref();
 setInterval(()=>{hist.push([Date.now(),onlineCount()]);if(hist.length>1440)hist.shift()},60000).unref();
 const onlineCount=()=>{let n=0;for(const p of people.values())if(p.conns.size)n++;return n};

 function onMsg(c,m){const p=c.pid&&people.get(c.pid);
  if(m.t==='hello'){
   const pid=/^[a-f0-9]{16}$/.test(String(m.pid))?m.pid:crypto.randomBytes(8).toString('hex');
   const k=ACC.keyOfToken(m.tok);const name=k?ACC.nameOfKey(k):'Guest'+(/^\d{4}$/.test(String(m.gn))?m.gn:String(1000+crypto.randomInt(9000)));
   let q=people.get(pid);if(!q){q={pid,name,acct:k,conns:new Set(),party:null,room:null,offT:0};people.set(pid,q)}const wasOff=!q.conns.size&&(!q.offT||Date.now()-q.offT>60000);
   q.name=name;q.acct=k;q.offT=0;
   if(c.pid&&c.pid!==pid){const o=people.get(c.pid);if(o){o.conns.delete(c);if(!o.conns.size)o.offT=Date.now()}}
   c.pid=pid;q.conns.add(c);c.page=GIDS.has(m.g)?m.g:'hub';c.seen=Date.now();
   const d=dayRec();d.visits[c.page]=(d.visits[c.page]||0)+1;if(!uniqToday.has(pid)){uniqToday.add(pid);d.uniq++}save();
   c.send({t:'hi',pid,name,acct:!!k,ann:ann&&Date.now()<ann.until?ann:null});
   if(q.party){const pt=parties.get(q.party);if(pt){c.send({t:'pchatlog',list:pt.chat});push(pt)}else q.party=null}
   else c.send({t:'party',party:null});
   sendFriends(q);if(k&&wasOff&&byAcct(k).length===1)friendsOnline(q);
   return}
  if(!p)return;
  const pt=p.party&&parties.get(p.party),lead=pt&&pt.leader===p.pid;
  switch(m.t){
   case'pcreate':{if(pt)leaveParty(p);const n={code:code4(),leader:p.pid,members:[],chat:[],at:Date.now()};parties.set(n.code,n);joinParty(p,n);dayRec().parties++;save();EV('party',p.name+' made party '+n.code);break}
   case'pjoin':{const code=clean(m.code,8).toUpperCase();let t=parties.get(code);
    if(!t){const f=[...people.values()].find(x=>x.name.toLowerCase()===code.toLowerCase()&&x.party);if(f)t=parties.get(f.party)}
    if(!t)return c.send({t:'perr',msg:'No party with the code "'+code+'"'});joinParty(p,t);break}
   case'pleave':leaveParty(p);break;
   case'pchat':{if(!pt)break;if(p.acct&&ACC.flagsOf(p.acct).mute)return c.send({t:'perr',msg:'You are muted'});const now=Date.now();if(now-(p.chatT||0)<600)break;p.chatT=now;const txt=clean(m.txt,160);if(!txt)break;
    const msg={t:'pchat',name:p.name,pid:p.pid,adm:p.acct&&isAdminName(p.name)?1:0,txt,at:now};pt.chat.push(msg);if(pt.chat.length>40)pt.chat.shift();const s=JSON.stringify(msg);for(const id of pt.members)send(id,s);break}
   case'pkick':{if(!lead)break;const q=people.get(m.pid);if(!q||q===p||q.party!==pt.code)break;leaveParty(q,' was removed');send(q.pid,{t:'perr',msg:'The leader removed you from the party'});break}
   case'plead':{if(!lead)break;const q=people.get(m.pid);if(!q||q.party!==pt.code)break;pt.leader=q.pid;sys(pt,q.name+' is the party leader now 👑');push(pt);break}
   case'pgo':{if(!lead)break;const g=GIDS.has(m.g)?m.g:null;if(!g)break;const title=(GAMES.find(x=>x.id===g)||{}).title||g;
    sys(pt,p.name+' is taking everyone to '+title);for(const id of pt.members)if(id!==p.pid)send(id,{t:'pgo',g,by:p.name,room:p.room});break}
   case'proom':{const old=p.room;p.room=m.code&&GIDS.has(m.g)?{g:m.g,code:clean(m.code,8).toUpperCase()}:null;
    if(pt&&JSON.stringify(old)!==JSON.stringify(p.room)){push(pt);if(lead&&p.room)for(const id of pt.members)if(id!==p.pid)send(id,{t:'proom',g:p.room.g,code:p.room.code,by:p.name})}break}
   case'pscore':{if(!pt)break;const g=GAMES.find(x=>x.id===m.g);if(!g)break;const sc=clean(m.s,20);if(!sc)break;sys(pt,'🏆 '+p.name+' scored '+sc+' in '+g.title+(m.best?' (new best!)':''));break}
   case'pinvite':{if(!pt)break;const now=Date.now();if(now-(p.invT||0)<2500)break;p.invT=now;const nm=clean(m.name,16).toLowerCase();
    const q=[...people.values()].find(x=>x.name.toLowerCase()===nm&&x.conns.size);if(!q)return c.send({t:'perr',msg:'Nobody called "'+clean(m.name,16)+'" is online'});
    if(q===p)break;send(q.pid,{t:'pinv',from:p.name,code:pt.code});c.send({t:'pinfo',msg:'Invite sent to '+q.name});break}
   case'flist':sendFriends(p);break;
   case'fadd':case'facc':case'fdec':case'frem':{if(!p.acct)return c.send({t:'perr',msg:'Log in to use friends'});const now=Date.now();if(now-(p.frT||0)<400)break;p.frT=now;
    const r=m.t==='fadd'?ACC.frAdd(p.acct,m.name):m.t==='facc'?ACC.frAccept(p.acct,m.name):ACC.frDrop(p.acct,m.name);
    if(r.err){c.send({t:'perr',msg:r.err});break}
    if(r.sent){c.send({t:'pinfo',msg:'Friend request sent to '+r.name});for(const q of byAcct(r.to))send(q.pid,{t:'fnote',k:'req',from:p.name})}
    if(r.accepted){c.send({t:'pinfo',msg:'You and '+r.name+' are friends now 🎉'});for(const q of byAcct(r.to))send(q.pid,{t:'fnote',k:'acc',from:p.name})}
    sendFriends(p);if(r.to)for(const q of byAcct(r.to))sendFriends(q);break}
   case'finv':{if(!p.acct)break;const now=Date.now();if(now-(p.invT||0)<2500)break;p.invT=now;const tk=String(m.name||'').toLowerCase().slice(0,16);
    if(!ACC.isFriend(p.acct,tk))return c.send({t:'perr',msg:'You can only invite friends this way'});const tq=byAcct(tk);if(!tq.length)return c.send({t:'perr',msg:'Your friend is offline'});
    let ptx=p.party&&parties.get(p.party);if(!ptx){const n={code:code4(),leader:p.pid,members:[],chat:[],at:now};parties.set(n.code,n);joinParty(p,n);dayRec().parties++;ptx=n}
    if(tq.some(q=>q.party===ptx.code))return c.send({t:'pinfo',msg:'They are already in your party'});
    for(const q of tq)send(q.pid,{t:'pinv',from:p.name,code:ptx.code,g:pageOf(p),friend:1});c.send({t:'pinfo',msg:'Invite sent to '+ACC.nameOfKey(tk)});break}
   case'page':{c.page=GIDS.has(m.g)?m.g:'hub';c.seen=Date.now();if(pt)push(pt);break}
  }}
 function byAcct(k){const o=[];for(const q of people.values())if(q.acct===k&&q.conns.size)o.push(q);return o}
 function sendFriends(p){if(!p.acct){send(p.pid,{t:'friends',login:1});return}const f=ACC.friends(p.acct);
  const list=f.list.map(x=>{const on=byAcct(x.key);let best=null;for(const q of on)if(!best||q.party||q.room)best=q;const pt=best&&best.party&&parties.get(best.party);
   return{name:x.name,on:on.length>0,g:best?pageOf(best):null,room:best&&best.room||null,party:pt?pt.code:null,pn:pt?pt.members.length:0}}).sort((a,b)=>(b.on-a.on)||a.name.localeCompare(b.name));
  send(p.pid,{t:'friends',list,inc:f.inc,out:f.out})}
 function friendsOnline(p){if(!p.acct)return;const now=Date.now();if(now-(p.onT||0)<120000)return;p.onT=now;for(const f of ACC.friends(p.acct).list)for(const q of byAcct(f.key)){send(q.pid,{t:'fnote',k:'on',from:p.name});sendFriends(q)}}
 let ann=null;
 return{
  open(c){conns.set(c.id,c)},
  close(c){conns.delete(c.id);const p=c.pid&&people.get(c.pid);if(!p)return;p.conns.delete(c);if(!p.conns.size){p.offT=Date.now();p.room=null;const pt=p.party&&parties.get(p.party);if(pt)setTimeout(()=>{if(parties.has(pt.code))push(pt)},3000)}},
  msg:onMsg,EV,flush,
  live(){const o={};for(const p of people.values())if(p.conns.size){const g=pageOf(p);if(g!=='hub')o[g]=(o[g]||0)+1}return o},
  dayRec,
  announce(txt,mins){ann=txt?{txt:clean(txt,200),until:Date.now()+Math.max(1,Math.min(1440,mins|0||10))*60000}:null;const s=JSON.stringify({t:'ann',ann});for(const c of conns.values())c.send(s);EV('dev',ann?'Announcement: '+ann.txt:'Announcement cleared')},
  stats(){const byGame={};for(const p of people.values())if(p.conns.size){const g=pageOf(p);byGame[g]=(byGame[g]||0)+1}
   return{online:onlineCount(),tabs:conns.size,byGame,peak:st.peak,hist,events:events.slice(-80).reverse(),ann:ann&&Date.now()<ann.until?ann:null,
    parties:[...parties.values()].map(pt=>({code:pt.code,age:Date.now()-pt.at,members:view(pt).members.map(m=>({name:m.name,g:m.g,on:m.on,leader:m.pid===pt.leader}))})),
    days:Object.entries(st.days).sort((a,b)=>a[0]<b[0]?-1:1).slice(-30).map(([d,r])=>({d,uniq:r.uniq,signups:r.signups||0,scores:r.scores||0,parties:r.parties||0,peak:r.peak||0,visits:Object.values(r.visits).reduce((a,b)=>a+b,0),top:r.visits}))}}
 };
};
