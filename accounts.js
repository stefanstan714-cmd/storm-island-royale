'use strict';
// Player accounts: username + password.
// Everything is kept in data/accounts.json next to the server (about 1 KB per player).
const fs=require('fs'),path=require('path'),crypto=require('crypto');

module.exports=function makeAccounts(dir){
 fs.mkdirSync(dir,{recursive:true});
 const FILE=path.join(dir,'accounts.json');
 let db={users:{},tokens:{}};
 try{db=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch(e){}
 db.users=db.users||{};db.tokens=db.tokens||{};
 const TOKEN_DAYS=90;
 // drop expired logins on start
 for(const [t,v] of Object.entries(db.tokens))if(Date.now()-v.at>TOKEN_DAYS*864e5)delete db.tokens[t];

 let timer=null;
 function save(){if(timer)return;timer=setTimeout(()=>{timer=null;try{const tmp=FILE+'.tmp';fs.writeFileSync(tmp,JSON.stringify(db));fs.renameSync(tmp,FILE)}catch(e){console.error('Could not save accounts:',e.message)}},400)}
 function flush(){if(timer){clearTimeout(timer);timer=null}try{fs.writeFileSync(FILE,JSON.stringify(db))}catch(e){}}

 const hash=(pass,salt)=>crypto.scryptSync(pass,salt,32).toString('hex');
 const keyOf=name=>String(name).toLowerCase();
 const NAME_OK=/^[A-Za-z0-9_]{3,16}$/;
 function newToken(key){const t=crypto.randomBytes(24).toString('hex');db.tokens[t]={u:key,at:Date.now()};save();return t}
 function userOf(token){const v=db.tokens[String(token||'')];if(!v)return null;if(Date.now()-v.at>TOKEN_DAYS*864e5){delete db.tokens[token];save();return null}return db.users[v.u]||null}
 const ST0=()=>({matches:0,wins:0,elims:0,dmg:0,top5:0,best:0});
 const pub=u=>({name:u.name,prof:u.prof||null,since:u.created,stats:Object.assign(ST0(),u.stats||{})});

 function cleanProf(p){if(!p||typeof p!=='object')return null;const s=v=>typeof v==='string'?v.slice(0,24):undefined;
  const out={coins:Math.max(0,Math.min(1e7,Math.floor(+p.coins||0))),owned:Array.isArray(p.owned)?p.owned.filter(x=>typeof x==='string').slice(0,300).map(x=>x.slice(0,24)):[],hat:s(p.hat),wrap:s(p.wrap),back:s(p.back),emote:s(p.emote),car:s(p.car)};
  if(p.set&&typeof p.set==='object'){const j=JSON.stringify(p.set);if(j.length<2000)out.set=p.set}
  if(typeof p.col==='string'&&/^#[0-9a-fA-F]{6}$/.test(p.col))out.col=p.col;
  if(typeof p.nick==='string')out.nick=p.nick.slice(0,16);
  if(p.ar&&typeof p.ar==='object'){const j=JSON.stringify(p.ar);if(j.length<1500)out.ar=p.ar}
  return out}

 function register(name,pass,prof){
  name=String(name||'').trim();pass=String(pass||'');
  if(!NAME_OK.test(name))return{err:'Username must be 3–16 letters, numbers or _'};
  if(pass.length<6||pass.length>100)return{err:'Password must be at least 6 characters'};
  const k=keyOf(name);if(db.users[k])return{err:'That username is taken'};
  const salt=crypto.randomBytes(16).toString('hex');
  db.users[k]={name,salt,hash:hash(pass,salt),prof:cleanProf(prof),created:Date.now()};save();
  return{token:newToken(k),user:pub(db.users[k])}}

 function login(name,pass){
  const u=db.users[keyOf(String(name||'').trim())];
  if(!u||!u.hash)return{err:'Wrong username or password'};
  const a=Buffer.from(hash(String(pass||''),u.salt),'hex'),b=Buffer.from(u.hash,'hex');
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return{err:'Wrong username or password'};
  if(u.ban)return{err:'This account is banned'};
  return{token:newToken(keyOf(u.name)),user:pub(u)}}

 function keyOf_(token){const v=db.tokens[String(token||'')];return v&&db.users[v.u]&&userOf(token)?v.u:null}
 function nameOfKey(k){return db.users[k]?db.users[k].name:null}
 function addMatch(k,r){const u=db.users[k];if(!u)return;const s=u.stats=Object.assign(ST0(),u.stats||{});s.matches++;if(r.place===1)s.wins++;if(r.place>0&&r.place<=5)s.top5++;s.elims+=r.kills|0;s.dmg+=Math.round(r.dmg||0);s.best=Math.max(s.best,r.kills|0);save()}
 let lbCache={};
 function leaderboard(by){if(!['wins','elims','matches','dmg','best'].includes(by))by='wins';const c=lbCache[by];if(c&&Date.now()-c.at<15000)return c.data;
  const rows=Object.values(db.users).filter(u=>u.stats&&u.stats.matches>0).map(u=>({name:u.name,matches:u.stats.matches,wins:u.stats.wins,elims:u.stats.elims,dmg:u.stats.dmg,best:u.stats.best||0})).sort((a,b)=>(b[by]-a[by])||(b.wins-a.wins)||(b.elims-a.elims));
  const data={by,top:rows.slice(0,50),total:rows.length,rank:Object.fromEntries(rows.map((r,i)=>[r.name.toLowerCase(),i+1]))};lbCache[by]={at:Date.now(),data};return data}
 function me(token){const u=userOf(token);if(u&&u.ban)return{err:'This account is banned'};return u?{user:pub(u)}:{err:'Please log in again'}}
 function addCoins(key,n){const u=db.users[key];if(!u)return null;u.prof=u.prof||{};
  u.prof.coins=Math.max(0,Math.min(9999999,Math.round((u.prof.coins||0)+n)));save();return u.prof.coins}
 function saveProf(token,prof){const u=userOf(token);if(!u)return{err:'Please log in again'};const p=cleanProf(prof);if(p){const old=u.prof||{};if(!p.car&&old.car)p.car=old.car;
  // games that don't know about each other's items must not wipe them
  if(Array.isArray(old.owned))for(const x of old.owned)if(!p.owned.includes(x)&&p.owned.length<300)p.owned.push(x);
  if(!p.set&&old.set)p.set=old.set;if(!p.ar&&old.ar)p.ar=old.ar;else if(p.ar&&old.ar)p.ar=Object.assign({},old.ar,p.ar);if(!p.col&&old.col)p.col=old.col;u.prof=p;save()}return{ok:true}}
 function logout(token){if(db.tokens[token]){delete db.tokens[token];save()}return{ok:true}}

 function adminStats(){const us=Object.values(db.users),now=Date.now(),day=864e5;const t0=new Date();t0.setHours(0,0,0,0);
  const recent=us.filter(u=>u.created).sort((a,b)=>b.created-a.created).slice(0,12).map(u=>({name:u.name,at:u.created,coins:u.prof?u.prof.coins||0:0}));
  const active=new Set(Object.values(db.tokens).filter(t=>now-t.at<7*day).map(t=>t.u)).size;
  return{total:us.length,today:us.filter(u=>u.created>=t0.getTime()).length,week:us.filter(u=>now-(u.created||0)<7*day).length,recent,active7:active,
   rich:us.filter(u=>u.prof&&u.prof.coins).sort((a,b)=>b.prof.coins-a.prof.coins).slice(0,5).map(u=>({name:u.name,coins:u.prof.coins})),
   topStorm:us.filter(u=>u.stats&&u.stats.wins).sort((a,b)=>b.stats.wins-a.stats.wins).slice(0,5).map(u=>({name:u.name,wins:u.stats.wins,matches:u.stats.matches}))}}
 // ---------- moderation ----------
 function flagsOf(k){const u=db.users[k];return u?{ban:!!u.ban,mute:!!u.mute}:{}}
 function setFlag(name,act){const u=db.users[keyOf(String(name||'').trim())];if(!u)return{err:'No player called "'+String(name||'').slice(0,16)+'"'};
  if(act==='ban'){u.ban=true;for(const [t,k] of Object.entries(db.tokens))if(k&&k.u===keyOf(u.name))delete db.tokens[t]}else if(act==='unban')u.ban=false;else if(act==='mute')u.mute=true;else if(act==='unmute')u.mute=false;else return{err:'Unknown action'};save();return{ok:true,name:u.name,ban:!!u.ban,mute:!!u.mute}}
 function modInfo(name){const u=db.users[keyOf(String(name||'').trim())];if(!u)return{err:'No player called "'+String(name||'').slice(0,16)+'"'};const p=pub(u);return{name:u.name,since:u.since||u.created||null,ban:!!u.ban,mute:!!u.mute,stats:p.stats,coins:(u.prof&&u.prof.coins)|0,friends:(u.fr||[]).length}}
 // ---------- friends ----------
 const arr=(u,k)=>Array.isArray(u[k])?u[k]:(u[k]=[]);
 const rm=(a,x)=>{const i=a.indexOf(x);if(i>=0)a.splice(i,1)};
 function friends(k){const u=db.users[k];if(!u)return{list:[],inc:[],out:[]};const nm=x=>db.users[x]?db.users[x].name:null;
  return{list:arr(u,'fr').filter(x=>db.users[x]).map(x=>({key:x,name:nm(x)})),inc:arr(u,'fin').map(nm).filter(Boolean),out:arr(u,'fout').map(nm).filter(Boolean)}}
 function frAdd(k,name){const u=db.users[k],t=db.users[keyOf(String(name||'').trim())];if(!u)return{err:'Log in to add friends'};if(!t)return{err:'No player called "'+String(name||'').slice(0,16)+'"'};const tk=keyOf(t.name);
  if(tk===k)return{err:'That\'s you!'};if(arr(u,'fr').includes(tk))return{err:t.name+' is already your friend'};
  if(arr(u,'fr').length>=200)return{err:'Your friends list is full'};
  if(arr(u,'fin').includes(tk))return frAccept(k,t.name);
  if(arr(u,'fout').includes(tk))return{err:'Request already sent to '+t.name};
  arr(u,'fout').push(tk);arr(t,'fin').push(k);if(t.fin.length>100)t.fin.shift();save();return{ok:true,sent:true,to:tk,name:t.name}}
 function frAccept(k,name){const u=db.users[k],tk=keyOf(String(name||'')),t=db.users[tk];if(!u||!t)return{err:'No player called "'+String(name||'').slice(0,16)+'"'};
  if(!arr(u,'fin').includes(tk))return{err:'No request from '+t.name};rm(u.fin,tk);rm(arr(t,'fout'),k);rm(arr(u,'fout'),tk);rm(arr(t,'fin'),k);
  if(!arr(u,'fr').includes(tk))u.fr.push(tk);if(!arr(t,'fr').includes(k))t.fr.push(k);save();return{ok:true,accepted:true,to:tk,name:t.name}}
 function frDrop(k,name){const u=db.users[k],tk=keyOf(String(name||'')),t=db.users[tk];if(!u)return{err:'Log in first'};
  for(const a of ['fr','fin','fout'])rm(arr(u,a),tk);if(t)for(const a of ['fr','fin','fout'])rm(arr(t,a),k);save();return{ok:true,to:tk}}
 const isFriend=(k,o)=>!!(db.users[k]&&arr(db.users[k],'fr').includes(o));
 function publicOf(k){const u=db.users[keyOf(k)];return u?pub(u):null}
 return{flagsOf,setFlag,modInfo,friends,frAdd,frAccept,frDrop,isFriend,publicOf,adminStats,register,login,me,keyOfToken:keyOf_,nameOfKey,addMatch,leaderboard,clearLb(){lbCache={}},saveProf,addCoins,logout,flush,get count(){return Object.keys(db.users).length}};
};
