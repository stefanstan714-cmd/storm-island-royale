'use strict';
// Storm Island Royale — multiplayer server. No npm install needed: run `node server.js`.
// Works on your own computer (LAN) or on a host like Render (uses the PORT it gives).
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const {MAPS,createGame,PCOLS,HATS,WRAPS,BACKS}=require('./game.js');
// Google ads (H5 Games Ads). Set ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX when starting the server. ADS_TEST=on shows Google test ads.
// Easiest: put your ID in config.json next to this file: { "adsenseClient": "ca-pub-1234567890123456", "adsTest": false }
let CFG={};try{CFG=JSON.parse(fs.readFileSync(path.join(__dirname,'config.json'),'utf8'))}catch(e){}
const ADS_RAW=String(process.env.ADSENSE_CLIENT||CFG.adsenseClient||'').trim();
const ADS_CLIENT=/^ca-pub-\d{6,20}$/.test(ADS_RAW)?ADS_RAW:'',ADS_TEST=(process.env.ADS_TEST==='on'||CFG.adsTest===true)?'on':'';
const ADS_HEAD=ADS_CLIENT?'<meta name="google-adsense-account" content="'+ADS_CLIENT+'">\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS_CLIENT+'" crossorigin="anonymous"'+(ADS_TEST?' data-adbreak-test="on"':'')+'></script>':'';
const PRIVACY='<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Privacy policy · Storm Island Royale</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 20px;color:#1d1f26}h1{font-size:28px}</style></head><body><h1>Privacy policy</h1><p>Storm Island Royale is a free browser game. We do not ask for your email or real name. The nickname you type is only shown to other players in your match and is not stored on our server after you leave.</p><p>Your coins and cosmetics are saved in your own browser (local storage) and can be deleted by clearing your browser data.</p><h2>Ads</h2><p>This site uses Google AdSense to show ads, including optional reward ads. Google and its partners may use cookies to show ads based on your visits to this and other sites. You can learn how Google uses data at <a href="https://policies.google.com/technologies/partner-sites">policies.google.com/technologies/partner-sites</a> and turn off personalised ads at <a href="https://adssettings.google.com">adssettings.google.com</a>.</p><h2>Contact</h2><p>Questions about this policy: use the contact address listed on this site.</p><p><a href="/">Back to the game</a></p></body></html>';
const PORT=+process.env.PORT||3000;
const PAGE=path.join(__dirname,'public','index.html');
const ACC=require('./accounts.js')(path.join(__dirname,'data'));
const ADMINS=[...new Set(['Stefan714','TooGoodAtLife'].concat(String(process.env.ADMINS||'').split(','),Array.isArray(CFG.admins)?CFG.admins:[]).map(x=>String(x).trim()).filter(Boolean))];
const isAdminName=n=>!!n&&ADMINS.some(a=>a.toLowerCase()===String(n).toLowerCase());
const ARC=require('./arcade.js')(ACC,isAdminName);
const HUB=require('./hub.js')(path.join(__dirname,'data'),ACC,ADMINS);
const SOC=require('./social.js')(path.join(__dirname,'data'),ACC,HUB.GAMES,isAdminName);
const isAdmin=tok=>{const k=ACC.keyOfToken(tok);return !!k&&ADMINS.some(n=>n.toLowerCase()===String(ACC.nameOfKey(k)).toLowerCase())};
const STARTED=Date.now();
const slot=k=>/^\d{6,14}$/.test(String(CFG[k]||''))?String(CFG[k]):'';const ADS_SLOT_SIDE=slot('adSlotSide')||slot('adSlotHub'),ADS_SLOT_MOBILE=slot('adSlotMobile')||slot('adSlotGame')||ADS_SLOT_SIDE,ADS_BREAKS=CFG.adBreaks===true;
const PARTY_TAG='<script src="/js/ui.js"></script><script src="/js/art.js"></script><script src="/js/juice.js"></script><script src="/js/party.js"></script>';
const adTag=()=>'<script>window.P2D_ADCFG='+JSON.stringify({c:ADS_CLIENT,t:ADS_TEST,side:ADS_SLOT_SIDE,mob:ADS_SLOT_MOBILE,br:ADS_BREAKS})+'</script><script src="/js/ads.js"></script>';
const withParty=h=>h.includes('/js/party.js')?h:h.replace(/<head[^>]*>/i,m=>m+adTag()+PARTY_TAG);
const SITE_NAME=String(process.env.SITE_NAME||CFG.siteName||'play2d').slice(0,40);
const HUB_PAGE=path.join(__dirname,'public','hub.html');
const ipOf=req=>String(req.headers['cf-connecting-ip']||req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();
const tries=new Map();setInterval(()=>tries.clear(),10*60*1000).unref();
function limited(req){const ip=String(req.headers['cf-connecting-ip']||req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();const n=(tries.get(ip)||0)+1;tries.set(ip,n);return n>30}
function api(req,res,u){
 const send=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
 if(req.method!=='POST')return send(405,{err:'POST only'});
 const lim=u==='/api/hub/savenote'?120000:20000;let body='';req.on('data',c=>{body+=c;if(body.length>lim)req.destroy()});
 req.on('end',async()=>{let m={};try{m=JSON.parse(body||'{}')}catch(e){return send(400,{err:'Bad request'})}
  const tok=String((req.headers.authorization||'').replace(/^Bearer /,''));let r;
  try{
   if(u==='/api/register'){if(limited(req))return send(429,{err:'Too many tries. Wait a few minutes.'});r=ACC.register(m.user,m.pass,m.prof)}
   else if(u==='/api/login'){if(limited(req))return send(429,{err:'Too many tries. Wait a few minutes.'});r=ACC.login(m.user,m.pass)}
   else if(u==='/api/me')r=ACC.me(tok);
   else if(u==='/api/leaderboard')r=ACC.leaderboard(m.by);
   else if(u==='/api/save')r=ACC.saveProf(tok,m.prof);
   else if(u==='/api/logout')r=ACC.logout(tok);
   else if(u==='/api/hub/live')r={live:SOC.live()};
   else if(u==='/api/poll')r=HUB.poll(m.q,m.pick);
   else if(u==='/api/polls')r={polls:HUB.polls()};
   else if(u==='/api/dev/stats'){if(!isAdmin(tok))return send(403,{err:'Admins only'});r=devStats()}
   else if(u==='/api/dev/player'){if(!isAdmin(tok))return send(403,{err:'Admins only'});r=ACC.modInfo(m.name);if(!r.err){r.admin=isAdminName(r.name);r.scores=HUB.scoresOf(r.name)}}
   else if(u==='/api/dev/mod'){if(!isAdmin(tok))return send(403,{err:'Admins only'});const by=ACC.nameOfKey(ACC.keyOfToken(tok));
    if(m.act==='reset'){r=HUB.resetScores(m.name,m.game||'all')}else{if(isAdminName(m.name))return send(400,{err:'You can\'t ban or mute an admin'});r=ACC.setFlag(m.name,m.act);if(r.ok&&(m.act==='ban')){ARC.kickName(m.name,'Your account was banned');kickStorm(m.name,'Your account was banned')}}
    if(r.ok)SOC.log('mod',by+': '+m.act+' '+m.name+(m.game&&m.act==='reset'?' ('+m.game+')':''))}
   else if(u==='/api/dev/room'){if(!isAdmin(tok))return send(403,{err:'Admins only'});const by=ACC.nameOfKey(ACC.keyOfToken(tok));
    if(m.act==='kick')r=ARC.kick(m.code,m.name)||(kickStorm(m.name,'Removed by an admin',m.code)?{ok:true}:{err:'Player not found in that room'});
    else if(m.act==='end')r=ARC.endMatch(m.code);else if(m.act==='close')r=ARC.closeRoom(m.code)||closeStorm(m.code);else r={err:'Unknown action'};
    if(r&&r.ok)SOC.log('mod',by+': '+m.act+' room '+m.code+(m.name?' '+m.name:''))}
   else if(u==='/api/dev/announce'){if(!isAdmin(tok))return send(403,{err:'Admins only'});SOC.announce(m.txt,m.mins);r={ok:true}}
   else if(u.startsWith('/api/hub/')&&Object.prototype.hasOwnProperty.call(HUB.api,u.slice(9)))r=HUB.api[u.slice(9)](m,tok,ipOf(req));
   else return send(404,{err:'Not found'});
  }catch(e){console.error('api error',e);return send(500,{err:'Server error'})}
  if(u==='/api/register'&&r&&r.token){SOC.EV('signup','New account: '+r.user.name);SOC.dayRec().signups++}
  if(u==='/api/hub/score'&&r&&r.better){SOC.EV('score','New best in '+m.id+(m.mode?' ('+String(m.mode).slice(0,16)+')':'')+': '+r.best);SOC.dayRec().scores++}
  if(r&&r.user)r.user.admin=ADMINS.some(n=>n.toLowerCase()===String(r.user.name).toLowerCase());
  send(r.err?(u==='/api/me'||u==='/api/save'?401:400):200,r)})}
const escH=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function serveHub(res,title,desc){fs.readFile(HUB_PAGE,(err,data)=>{if(err){res.writeHead(500);return res.end('hub.html missing')}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
 res.end(withParty(data.toString('utf8')).replace(/%%SITE%%/g,escH(SITE_NAME)).replace(/%%TITLE%%/g,escH(title)).replace(/%%DESC%%/g,escH(desc)).replace('<!--ADS_HEAD-->',ADS_HEAD))})}
const SITE_OWNER=process.env.SITE_OWNER||CFG.siteOwner||'the Storm Island Royale team',SITE_EMAIL=process.env.SITE_EMAIL||CFG.siteEmail||'(add your email in config.json)';
const MAX_PLAYERS=16,MODES=['solo','duos','squads'],TSZ={solo:1,duos:2,squads:4},COUNTDOWN=15;
const VARS=['royale','box','ctf','siege','hide','creative'],varOf=v=>VARS.includes(v)?v:'royale';
const mapOf=v=>MAPS[v]?v:'island',pubSize=r=>{const v=r.variant||'royale';return v==='royale'?MAPS[r.map].size:v==='box'?TSZ[r.mode]*2:{ctf:8,siege:4,hide:10,creative:8}[v]};

function lanIps(){if(process.env.RENDER||process.env.HIDE_IPS)return[];const out=[];for(const list of Object.values(os.networkInterfaces()))for(const a of list||[])if((a.family==='IPv4'||a.family===4)&&!a.internal)out.push(a.address);return out}

// ---------- HTTP ----------
const server=http.createServer((req,res)=>{
 const u=req.url.split('?')[0];
 if(u==='/'){const q=new URLSearchParams(req.url.split('?')[1]||'');if(q.get('party')){res.writeHead(302,{Location:'/game/storm-island?party='+encodeURIComponent(q.get('party').slice(0,16))});return res.end()}serveHub(res,SITE_NAME+' · Free online games','Free browser games you can play right away, with friends, no download.')}
 else if(u==='/dev'){fs.readFile(path.join(__dirname,'public','devdash.html'),(err,data)=>{if(err){res.writeHead(500);return res.end('devdash.html missing')}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(data)})}
 else if(u==='/index.html'){res.writeHead(301,{Location:'/'});res.end()}
 else if(/^\/game\/[a-z0-9-]+$/.test(u)){const g=HUB.GAMES.find(x=>'/game/'+x.id===u);if(!g){res.writeHead(404,{'Content-Type':'text/plain'});return res.end('Game not found')}serveHub(res,g.title+' · Play free on '+SITE_NAME,g.short)}
 else if(u==='/devnotes'||/^\/devnotes\/[a-f0-9]{10}$/.test(u)){const t=u.length>10&&HUB.noteTitle(u.slice(10));serveHub(res,(t?t+' · ':'')+'Dev notes · '+SITE_NAME,'News and updates from the '+SITE_NAME+' developers.')}
 else if(u==='/words.txt'){fs.readFile(path.join(__dirname,'public','words.txt'),(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=604800'});res.end(data)})}
 else if(/^\/js\/[a-z-]+\.js$/.test(u)){fs.readFile(path.join(__dirname,'public',u),(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache'});res.end(data)})}
 else if(/^\/vid\/[A-Za-z0-9_.-]+\.mp4$/.test(u)){const vp=path.join(__dirname,'public',u);fs.stat(vp,(e,st)=>{if(e||!st.isFile()){res.writeHead(404);return res.end('Not found')}const range=req.headers.range;if(range){const m=/bytes=(\d*)-(\d*)/.exec(range);let a=m&&m[1]?parseInt(m[1]):0,b=m&&m[2]?parseInt(m[2]):st.size-1;if(isNaN(a)||a<0)a=0;if(isNaN(b)||b>=st.size)b=st.size-1;if(a>b){res.writeHead(416,{'Content-Range':'bytes */'+st.size});return res.end()}res.writeHead(206,{'Content-Type':'video/mp4','Content-Length':(b-a+1),'Content-Range':`bytes ${a}-${b}/${st.size}`,'Accept-Ranges':'bytes','Cache-Control':'public, max-age=86400'});fs.createReadStream(vp,{start:a,end:b}).pipe(res)}else{res.writeHead(200,{'Content-Type':'video/mp4','Content-Length':st.size,'Accept-Ranges':'bytes','Cache-Control':'public, max-age=86400'});fs.createReadStream(vp).pipe(res)}})}
 else if(/^\/thumbs\/[a-z0-9-]+\.(jpg|png|webp)$/.test(u)){fs.readFile(path.join(__dirname,'public',u),(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':u.endsWith('.png')?'image/png':u.endsWith('.webp')?'image/webp':'image/jpeg','Cache-Control':'public, max-age=86400'});res.end(data)})}
 else if(/^\/play\/[a-z0-9-]+\/?$/.test(u)&&HUB.GAMES.some(g=>'/play/'+g.id===u.replace(/\/$/,''))){const gm=HUB.GAMES.find(g=>'/play/'+g.id===u.replace(/\/$/,''));fs.readFile(path.join(__dirname,'public',gm.file),(err,data)=>{if(err){res.writeHead(500);return res.end('index.html missing')}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(withParty(data.toString('utf8')).replace('%%ADS_CLIENT%%',ADS_CLIENT).replace('%%ADS_TEST%%',ADS_TEST).replace('<!--ADS_HEAD-->',ADS_HEAD))})}
 else if(u==='/ads.txt'){res.writeHead(ADS_CLIENT?200:404,{'Content-Type':'text/plain'});res.end(ADS_CLIENT?'google.com, '+ADS_CLIENT.replace('ca-','')+', DIRECT, f08c47fec0942fa0\n':'not set')}
 else if(u==='/privacy'||u==='/about'){fs.readFile(path.join(__dirname,'public',u.slice(1)+'.html'),(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(data.toString('utf8').replace(/%%OWNER%%/g,esc(SITE_OWNER)).replace(/%%EMAIL%%/g,esc(SITE_EMAIL)).replace('%%DATE%%',new Date().toISOString().slice(0,10)))})}
 else if(u.startsWith('/api/'))api(req,res,u);
 else if(u==='/health'){res.writeHead(200,{'Content-Type':'text/plain'});res.end('ok')}
 else{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found')}
});

// ---------- dev dashboard data (admins only) ----------
let cpuPrev=process.cpuUsage(),cpuAt=Date.now(),cpuPct=0;setInterval(()=>{const u=process.cpuUsage(cpuPrev),now=Date.now();cpuPct=Math.round((u.user+u.system)/1000/(now-cpuAt)*100);cpuPrev=process.cpuUsage();cpuAt=now},5000).unref();
function devStats(){const mem=process.memoryUsage();
 const storm=[...rooms.values()].map(r=>({kind:'storm',code:r.code,pub:r.public,mode:r.mode,map:r.map,humans:r.members.length,names:r.members.map(id=>(clients.get(id)||{}).name),bots:r.state==='game'&&r.game?Math.max(0,(r.public?pubSize(r):r.members.length+r.bots)-r.members.length):(r.public?0:r.bots),state:r.state}));
 return{now:Date.now(),social:SOC.stats(),arcade:ARC.rooms(),storm,stormOnline:clients.size,accounts:ACC.adminStats(),hub:HUB.adminStats(),
  server:{uptime:Math.round((Date.now()-STARTED)/1000),rss:mem.rss,heap:mem.heapUsed,load:os.loadavg(),cpus:os.cpus().length,cpu:cpuPct,node:process.version,host:os.hostname(),freemem:os.freemem(),totalmem:os.totalmem()}}}

// ---------- tiny WebSocket implementation ----------
function frame(str){const p=Buffer.from(str);let h;
 if(p.length<126)h=Buffer.from([0x81,p.length]);
 else if(p.length<65536){h=Buffer.alloc(4);h[0]=0x81;h[1]=126;h.writeUInt16BE(p.length,2)}
 else{h=Buffer.alloc(10);h[0]=0x81;h[1]=127;h.writeBigUInt64BE(BigInt(p.length),2)}
 return Buffer.concat([h,p])}
server.on('upgrade',(req,socket)=>{
 const key=req.headers['sec-websocket-key'];
 const wpath=req.url.split('?')[0];if((wpath!=='/ws'&&wpath!=='/ws/arcade'&&wpath!=='/ws/social')||!key){socket.destroy();return}
 const acc=crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
 socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\n\r\n');
 socket.setNoDelay(true);
 const c={socket,buf:Buffer.alloc(0),open:true,id:'p'+crypto.randomBytes(4).toString('hex'),name:'Player',col:PCOLS[0],room:null,msgs:0,
  arcade:wpath==='/ws/arcade',social:wpath==='/ws/social',send(o){if(this.open)try{socket.write(frame(typeof o==='string'?o:JSON.stringify(o)))}catch(e){}}};
 socket.on('data',d=>{c.buf=Buffer.concat([c.buf,d]);if(c.buf.length>1<<20){socket.destroy();return}parse(c)});
 const bye=()=>{if(!c.open)return;c.open=false;if(c.social)SOC.close(c);else if(c.arcade)ARC.close(c);else onClose(c)};
 socket.on('close',bye);socket.on('end',bye);socket.on('error',bye);
 if(c.social)SOC.open(c);else if(c.arcade)ARC.open(c);else onOpen(c);
});
function parse(c){
 while(c.buf.length>=2){
  const b0=c.buf[0],b1=c.buf[1],op=b0&15,masked=b1&128;let len=b1&127,off=2;
  if(len===126){if(c.buf.length<4)return;len=c.buf.readUInt16BE(2);off=4}
  else if(len===127){if(c.buf.length<10)return;len=Number(c.buf.readBigUInt64BE(2));off=10}
  if(len>65536){c.socket.destroy();return}
  const mo=off;if(masked)off+=4;if(c.buf.length<off+len)return;
  const data=Buffer.from(c.buf.subarray(off,off+len));
  if(masked){const m=c.buf.subarray(mo,mo+4);for(let i=0;i<data.length;i++)data[i]^=m[i&3]}
  c.buf=c.buf.subarray(off+len);
  if(op===8){try{c.socket.end(Buffer.from([0x88,0]))}catch(e){}c.socket.destroy();return}
  if(op===9){try{c.socket.write(Buffer.concat([Buffer.from([0x8a,data.length]),data]))}catch(e){}continue}
  if(op===1){const nowM=Date.now();if(nowM-(c.msgT||0)>=1000){c.msgT=nowM;c.msgs=0}if(++c.msgs>200)continue;let m;try{m=JSON.parse(data.toString('utf8'))}catch(e){continue}if(m&&typeof m==='object')try{if(c.social)SOC.msg(c,m);else if(c.arcade)ARC.msg(c,m);else onMsg(c,m)}catch(e){console.error(e)}}
 }
}
setInterval(()=>{for(const c of clients.values())c.msgs=0},1000);

// ---------- rooms ----------
const clients=new Map(),rooms=new Map();
const clean=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
function newCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let c;do{c='';for(let i=0;i<4;i++)c+=A[Math.random()*A.length|0]}while(rooms.has(c));return c}
function newRoom(host,mode,pub,map,variant){const r={code:newCode(),host,public:pub,mode,map:mapOf(map),variant:varOf(variant),members:[],teams:new Map(),bots:pub?0:24,diff:1,state:'lobby',game:null,inGame:new Set(),cd:0};rooms.set(r.code,r);return r}
function teamCounts(r){const n=new Map();for(const id of r.members){const t=r.teams.get(id);n.set(t,(n.get(t)||0)+1)}return n}
function autoTeam(r,id){const ts=TSZ[r.mode],n=teamCounts(r);for(let t=0;t<16;t++)if((n.get(t)||0)<ts){r.teams.set(id,t);return}}
function reteam(r){r.teams=new Map();for(const id of r.members)autoTeam(r,id)}
function roomView(r){return{t:'room',code:r.code,host:r.host,public:r.public,mode:r.mode,map:r.map,variant:r.variant,size:pubSize(r),bots:r.public?Math.max(0,pubSize(r)-r.members.length):r.bots,diff:r.diff,state:r.state,cd:r.cd,
 players:r.members.map(id=>{const c=clients.get(id);return{id,name:c.name,acct:!!c.acct,col:c.col,hat:c.hat||'none',wrap:c.wrap||'plain',back:c.back||'none',team:r.teams.get(id),inGame:!!(r.game&&r.inGame.has(id))}})}}
function sendRoom(r){const v=JSON.stringify(roomView(r));for(const id of r.members)clients.get(id).send(v)}
function roomsList(){return{t:'rooms',list:[...rooms.values()].filter(r=>r.public).map(r=>({code:r.code,mode:r.mode,map:r.map,variant:r.variant,size:pubSize(r),n:r.members.length,state:r.state,cd:r.cd}))}}
function kickStorm(name,msg,code){const nm=String(name||'').toLowerCase();for(const c of clients.values()){if(!c.room||(code&&c.room!==code))continue;if(String(c.name||'').replace('🛡️','').toLowerCase()!==nm)continue;leave(c);c.send({t:'left'});c.send({t:'err',msg:msg||'Removed by an admin'});return true}return false}
function closeStorm(code){const r=rooms.get(code);if(!r)return{err:'Room not found'};for(const id of [...r.members]){const c=clients.get(id);if(c){leave(c);c.send({t:'left'});c.send({t:'err',msg:'An admin closed this room'})}}return{ok:true}}
function sendRoomsList(){const l=JSON.stringify(roomsList());for(const c of clients.values())if(!c.room)c.send(l)}
function sysChat(r,txt){for(const id of r.members)clients.get(id).send({t:'chat',name:'',col:'',txt})}
function uniqueCol(c,r){const used=r.members.filter(id=>id!==c.id).map(id=>clients.get(id).col);if(used.includes(c.col)){const f=PCOLS.find(x=>!used.includes(x));if(f){c.col=f;c.send({t:'col',col:f})}}}
function leave(c){
 const r=c.room&&rooms.get(c.room);c.room=null;if(!r)return;
 r.members=r.members.filter(id=>id!==c.id);r.teams.delete(c.id);
 if(r.game&&r.inGame.has(c.id)){r.game.dropPlayer(c.id);r.inGame.delete(c.id)}
 if(!r.members.length){rooms.delete(r.code)}
 else{if(r.host===c.id)r.host=r.members[0];sysChat(r,c.name+' left');sendRoom(r)}
 sendRoomsList();
}
function join(c,r){
 if(r.members.length>=MAX_PLAYERS)return c.send({t:'err',msg:'That room is full'});
 leave(c);c.room=r.code;uniqueCol(c,r);r.members.push(c.id);autoTeam(r,c.id);
 if(r.public&&r.state==='lobby'&&!r.cd)r.cd=COUNTDOWN;
 sendRoom(r);sysChat(r,c.name+' joined'+(r.state!=='lobby'?' (plays next round)':''));sendRoomsList();
}
function startGame(r){
 r.inGame=new Set(r.members);
 const V=r.variant||'royale',fill=Math.max(0,pubSize(r)-r.members.length);
 const bots=V==='creative'?0:r.public?fill:V==='royale'?r.bots:V==='box'?fill:r.bots>0?fill:0;
 r.game=createGame({variant:V,map:r.map,mode:r.mode,players:r.members.map(id=>{const c=clients.get(id);return{id,name:c.name,col:c.col,hat:c.hat,wrap:c.wrap,back:c.back,team:r.teams.get(id)}}),bots,diff:r.diff});
 r.state='game';r.tick=0;r.endSent=false;r.cd=0;
 for(const id of r.members)clients.get(id).send(r.game.init(id));
 sendRoom(r);sendRoomsList();
}
function backToLobby(r){if(r.state==='lobby')return;
 if(r.public){clearTimeout(r.timer);for(const id of [...r.members]){const c=clients.get(id);if(c){c.room=null;c.send({t:'left'});c.send(roomsList())}}rooms.delete(r.code);sendRoomsList();return}r.state='lobby';r.game=null;r.inGame=new Set();clearTimeout(r.timer);if(r.public)r.cd=COUNTDOWN;sendRoom(r);sendRoomsList()}
const byName=n=>{n=String(n||'').trim().toLowerCase();if(!n)return null;for(const x of clients.values())if(x.name&&x.name.toLowerCase()===n)return x;return null};
function onOpen(c){clients.set(c.id,c);c.send({t:'welcome',id:c.id,ips:lanIps(),port:PORT,cols:PCOLS});c.send(roomsList())}
function onClose(c){leave(c);clients.delete(c.id)}
function onMsg(c,m){
 const r=c.room&&rooms.get(c.room),isHost=r&&!r.public&&r.host===c.id;
 switch(m.t){
  case'hi':{let k=ACC.keyOfToken(m.tok);if(k&&ACC.flagsOf(k).ban)k=null;c.acct=k;c.admin=!!k&&isAdminName(ACC.nameOfKey(k));c.name=k?(c.admin?'🛡️':'')+ACC.nameOfKey(k):'Guest'+(/^\d{4}$/.test(String(m.gn))?m.gn:String(1000+Math.floor(Math.random()*9000)));c.send({t:'me',name:c.name,acct:!!k})}c.col=PCOLS.includes(m.col)?m.col:PCOLS[0];c.hat=HATS.includes(m.hat)?m.hat:'none';c.wrap=WRAPS.includes(m.wrap)?m.wrap:'plain';c.back=BACKS.includes(m.back)?m.back:'none';if(r){uniqueCol(c,r);sendRoom(r)}break;
  case'quick':{const mode=MODES.includes(m.mode)?m.mode:'solo',map=mapOf(m.map),vr=varOf(m.variant);
   let t=[...rooms.values()].find(x=>x.public&&x.mode===mode&&x.map===map&&(x.variant||'royale')===vr&&x.state==='lobby'&&x.members.length<Math.min(MAX_PLAYERS,pubSize(x))&&x!==r);
   if(!t)t=newRoom(null,mode,true,map,vr);join(c,t);break}
  case'create':{if(r)leave(c);const nr=newRoom(c.id,MODES.includes(m.mode)?m.mode:'solo',false,m.map,m.variant);join(c,nr);break}
  case'join':{const q=clean(m.code,16);let t=q.length===4?rooms.get(q.toUpperCase()):null;
   if(!t){const f=byName(q);if(!f)return c.send({t:'err',msg:'No party code or online player called "'+q+'"'});if(f===c)return c.send({t:'err',msg:"That's you!"});const fr=f.room&&rooms.get(f.room);if(!fr||fr.public)return c.send({t:'err',msg:f.name+' is not in a party right now'});t=fr}
   if(t!==r)join(c,t);break}
  case'invite':{if(!r||r.public)return c.send({t:'err',msg:'Create a party first'});if(c.invT&&Date.now()-c.invT<2500)return;c.invT=Date.now();
   const f=byName(clean(m.name,16));if(!f)return c.send({t:'err',msg:'No player online called "'+clean(m.name,16)+'"'});if(f===c)return c.send({t:'err',msg:"You can't invite yourself"});if(r.members.includes(f.id))return c.send({t:'err',msg:f.name+' is already in your party'});
   f.send({t:'invite',from:c.name,code:r.code,mode:r.mode,map:r.map,n:r.members.length});c.send({t:'info',msg:'Invite sent to '+f.name});break}
  case'kick':{if(!isHost)return;const f=clients.get(m.id);if(!f||f===c||!r.members.includes(f.id))return;leave(f);f.send({t:'left'});f.send({t:'err',msg:'The host removed you from the party'});f.send(roomsList());break}
  case'lead':{if(!isHost)return;const f=clients.get(m.id);if(!f||f===c||!r.members.includes(f.id))return;r.host=f.id;sysChat(r,f.name+' is now the party leader');sendRoom(r);break}
  case'leave':leave(c);c.send({t:'left'});c.send(roomsList());break;
  case'set':if(isHost&&r.state==='lobby'){if(m.bots!=null)r.bots=Math.max(0,Math.min(79,m.bots|0));if(m.diff!=null)r.diff=Math.max(0,Math.min(2,m.diff|0));if(m.map&&MAPS[m.map])r.map=m.map;if(m.variant&&VARS.includes(m.variant))r.variant=m.variant;if(MODES.includes(m.mode)&&m.mode!==r.mode){r.mode=m.mode;reteam(r)}sendRoom(r)}break;
  case'team':if(r&&r.state==='lobby'&&TSZ[r.mode]>1){const t=m.v|0,n=teamCounts(r);if(t>=0&&t<16&&(n.get(t)||0)<TSZ[r.mode]){r.teams.set(c.id,t);sendRoom(r)}}break;
  case'start':if(isHost&&r.state==='lobby'){const V=r.variant||'royale';if(V!=='creative'&&V!=='siege'&&r.members.length+r.bots<2)return c.send({t:'err',msg:'Add at least one bot or friend'});if(V==='royale'&&new Set(r.members.map(id=>r.teams.get(id))).size<2&&r.bots===0&&TSZ[r.mode]>1)return c.send({t:'err',msg:'Everyone is on one team — add bots or split up'});startGame(r)}break;
  case'lobby':if(isHost&&r.state==='ended')backToLobby(r);break;
  case'chat':if(r){const txt=clean(m.txt,140);if(txt)for(const id of r.members)clients.get(id).send({t:'chat',name:c.name,col:c.col,txt})}break;
  case'in':if(r&&r.game&&r.inGame.has(c.id))r.game.input(c.id,m);break;
  case'act':if(r&&r.game&&r.inGame.has(c.id))r.game.action(c.id,m);break;
  case'list':c.send(roomsList());break;
  case'ping':c.send({t:'pong',c:+m.c||0});break;
 }
}

// public lobby countdowns
setInterval(()=>{for(const r of rooms.values())if(r.public&&r.state==='lobby'&&r.members.length){r.cd=Math.max(0,r.cd-1);if(r.cd===0)startGame(r);else sendRoom(r)}sendRoomsList()},1000);

// ---------- game loop: 30 ticks/s, 15 snapshots/s ----------
const DT=1/30;
setInterval(()=>{
 for(const r of rooms.values()){
  if(r.state!=='game'||!r.game)continue;
  try{r.game.step(DT)}catch(err){console.error('[game error, match kept running]',err&&err.stack||err)}r.tick++;
  if(r.tick%2===0){
   const shared=r.game.snapShared(),head=shared.slice(0,-1);
   for(const id of r.inGame){const c=clients.get(id);if(!c)continue;
    if(c.socket.writableLength>2e6)continue;
    c.send(head+r.game.snapPart(id)+',"you":'+JSON.stringify(r.game.you(id))+'}')}
  }
  if(r.game.over&&!r.endSent){r.endSent=true;r.state='ended';const res={t:'end',res:r.game.results(),mode:r.mode};
   res.variant=r.variant||'royale';if(res.variant==='royale'){for(const p of res.res)if(!p.bot&&p.id){const c=clients.get(p.id);if(c&&c.acct){ACC.addMatch(c.acct,p);res.saved=1}}ACC.clearLb()}
   for(const id of r.members)clients.get(id).send(res);sendRoom(r);sendRoomsList();
   r.timer=setTimeout(()=>backToLobby(r),r.public?12000:20000)}
 }
},1000*DT);

process.on('uncaughtException',err=>{console.error('[server error, kept running]',err&&err.stack||err);try{SOC.EV('error',String(err&&err.message||err))}catch(e){}});
server.listen(PORT,'0.0.0.0',()=>{
 const ips=lanIps();
 console.log('\n  Storm Island Royale server is running!\n');
 console.log('  On this computer:      http://localhost:'+PORT);
 for(const ip of ips)console.log('  Friends on your Wi-Fi: http://'+ip+':'+PORT);
 console.log('  Accounts: '+ACC.count+' saved · Admins: '+(ADMINS.length?ADMINS.join(', '):'none (add "admins": ["YourName"] to config.json to post dev notes)'));console.log('  Game page: /play/storm-island · Hub: /');console.log(ADS_CLIENT?'\n  Google ads ON for '+ADS_CLIENT+(ADS_TEST?' (TEST MODE)':''):'\n  Google ads OFF (placeholder ads). Put your ID in config.json to turn them on.');
 console.log('\n  Keep this window open while you play. Press Ctrl+C to stop.\n');
});
server.on('error',e=>{if(e.code==='EADDRINUSE')console.error('\n  Port '+PORT+' is busy. Close the other server or use another port, e.g.  PORT=3001 node server.js\n');else console.error(e);process.exit(1)});
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{ACC.flush();HUB.flush();SOC.flush();process.exit(0)});
