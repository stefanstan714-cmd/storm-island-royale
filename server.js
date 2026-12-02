'use strict';
// Storm Island Royale — multiplayer server. No npm install needed: run `node server.js`.
// Works on your own computer (LAN) or on a host like Render (uses the PORT it gives).
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const {createGame,PCOLS}=require('./game.js');
const PORT=+process.env.PORT||3000;
const PAGE=path.join(__dirname,'public','index.html');
const MAX_PLAYERS=16,MODES=['solo','duos','squads'],TSZ={solo:1,duos:2,squads:4},PUBLIC_SIZE=40,COUNTDOWN=20;

function lanIps(){if(process.env.RENDER||process.env.HIDE_IPS)return[];const out=[];for(const list of Object.values(os.networkInterfaces()))for(const a of list||[])if((a.family==='IPv4'||a.family===4)&&!a.internal)out.push(a.address);return out}

// ---------- HTTP ----------
const server=http.createServer((req,res)=>{
 const u=req.url.split('?')[0];
 if(u==='/'||u==='/index.html'){fs.readFile(PAGE,(err,data)=>{if(err){res.writeHead(500);return res.end('index.html missing')}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(data)})}
 else if(u==='/health'){res.writeHead(200,{'Content-Type':'text/plain'});res.end('ok')}
 else{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found')}
});

// ---------- tiny WebSocket implementation ----------
function frame(str){const p=Buffer.from(str);let h;
 if(p.length<126)h=Buffer.from([0x81,p.length]);
 else if(p.length<65536){h=Buffer.alloc(4);h[0]=0x81;h[1]=126;h.writeUInt16BE(p.length,2)}
 else{h=Buffer.alloc(10);h[0]=0x81;h[1]=127;h.writeBigUInt64BE(BigInt(p.length),2)}
 return Buffer.concat([h,p])}
server.on('upgrade',(req,socket)=>{
 const key=req.headers['sec-websocket-key'];
 if(req.url.split('?')[0]!=='/ws'||!key){socket.destroy();return}
 const acc=crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
 socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\n\r\n');
 socket.setNoDelay(true);
 const c={socket,buf:Buffer.alloc(0),open:true,id:'p'+crypto.randomBytes(4).toString('hex'),name:'Player',col:PCOLS[0],room:null,msgs:0,
  send(o){if(this.open)try{socket.write(frame(typeof o==='string'?o:JSON.stringify(o)))}catch(e){}}};
 socket.on('data',d=>{c.buf=Buffer.concat([c.buf,d]);if(c.buf.length>1<<20){socket.destroy();return}parse(c)});
 const bye=()=>{if(!c.open)return;c.open=false;onClose(c)};
 socket.on('close',bye);socket.on('end',bye);socket.on('error',bye);
 onOpen(c);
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
  if(op===1){if(++c.msgs>200)continue;let m;try{m=JSON.parse(data.toString('utf8'))}catch(e){continue}if(m&&typeof m==='object')try{onMsg(c,m)}catch(e){console.error(e)}}
 }
}
setInterval(()=>{for(const c of clients.values())c.msgs=0},1000);

// ---------- rooms ----------
const clients=new Map(),rooms=new Map();
const clean=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
function newCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let c;do{c='';for(let i=0;i<4;i++)c+=A[Math.random()*A.length|0]}while(rooms.has(c));return c}
function newRoom(host,mode,pub){const r={code:newCode(),host,public:pub,mode,members:[],teams:new Map(),bots:pub?0:24,diff:1,state:'lobby',game:null,inGame:new Set(),cd:0};rooms.set(r.code,r);return r}
function teamCounts(r){const n=new Map();for(const id of r.members){const t=r.teams.get(id);n.set(t,(n.get(t)||0)+1)}return n}
function autoTeam(r,id){const ts=TSZ[r.mode],n=teamCounts(r);for(let t=0;t<16;t++)if((n.get(t)||0)<ts){r.teams.set(id,t);return}}
function reteam(r){r.teams=new Map();for(const id of r.members)autoTeam(r,id)}
function roomView(r){return{t:'room',code:r.code,host:r.host,public:r.public,mode:r.mode,bots:r.public?Math.max(0,PUBLIC_SIZE-r.members.length):r.bots,diff:r.diff,state:r.state,cd:r.cd,
 players:r.members.map(id=>{const c=clients.get(id);return{id,name:c.name,col:c.col,team:r.teams.get(id),inGame:!!(r.game&&r.inGame.has(id))}})}}
function sendRoom(r){const v=JSON.stringify(roomView(r));for(const id of r.members)clients.get(id).send(v)}
function roomsList(){return{t:'rooms',list:[...rooms.values()].filter(r=>r.public).map(r=>({code:r.code,mode:r.mode,n:r.members.length,state:r.state,cd:r.cd}))}}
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
 const bots=r.public?Math.max(0,PUBLIC_SIZE-r.members.length):r.bots;
 r.game=createGame({mode:r.mode,players:r.members.map(id=>{const c=clients.get(id);return{id,name:c.name,col:c.col,team:r.teams.get(id)}}),bots,diff:r.diff});
 r.state='game';r.tick=0;r.endSent=false;r.cd=0;
 for(const id of r.members)clients.get(id).send(r.game.init(id));
 sendRoom(r);sendRoomsList();
}
function backToLobby(r){if(r.state==='lobby')return;r.state='lobby';r.game=null;r.inGame=new Set();clearTimeout(r.timer);if(r.public)r.cd=COUNTDOWN;sendRoom(r);sendRoomsList()}
function onOpen(c){clients.set(c.id,c);c.send({t:'welcome',id:c.id,ips:lanIps(),port:PORT,cols:PCOLS});c.send(roomsList())}
function onClose(c){leave(c);clients.delete(c.id)}
function onMsg(c,m){
 const r=c.room&&rooms.get(c.room),isHost=r&&!r.public&&r.host===c.id;
 switch(m.t){
  case'hi':c.name=clean(m.name,16)||'Player';c.col=PCOLS.includes(m.col)?m.col:PCOLS[0];if(r){uniqueCol(c,r);sendRoom(r)}break;
  case'quick':{const mode=MODES.includes(m.mode)?m.mode:'solo';
   let t=[...rooms.values()].find(x=>x.public&&x.mode===mode&&x.state==='lobby'&&x.members.length<MAX_PLAYERS&&x!==r);
   if(!t)t=newRoom(null,mode,true);join(c,t);break}
  case'create':{if(r)leave(c);const nr=newRoom(c.id,MODES.includes(m.mode)?m.mode:'solo',false);join(c,nr);break}
  case'join':{const t=rooms.get(clean(m.code,4).toUpperCase());if(!t)return c.send({t:'err',msg:'No party with that code'});if(t!==r)join(c,t);break}
  case'leave':leave(c);c.send({t:'left'});c.send(roomsList());break;
  case'set':if(isHost&&r.state==='lobby'){if(m.bots!=null)r.bots=Math.max(0,Math.min(60,m.bots|0));if(m.diff!=null)r.diff=Math.max(0,Math.min(2,m.diff|0));if(MODES.includes(m.mode)&&m.mode!==r.mode){r.mode=m.mode;reteam(r)}sendRoom(r)}break;
  case'team':if(r&&r.state==='lobby'&&TSZ[r.mode]>1){const t=m.v|0,n=teamCounts(r);if(t>=0&&t<16&&(n.get(t)||0)<TSZ[r.mode]){r.teams.set(c.id,t);sendRoom(r)}}break;
  case'start':if(isHost&&r.state==='lobby'){if(r.members.length+r.bots<2)return c.send({t:'err',msg:'Add at least one bot or friend'});if(new Set(r.members.map(id=>r.teams.get(id))).size<2&&r.bots===0&&TSZ[r.mode]>1)return c.send({t:'err',msg:'Everyone is on one team — add bots or split up'});startGame(r)}break;
  case'lobby':if(isHost&&r.state==='ended')backToLobby(r);break;
  case'chat':if(r){const txt=clean(m.txt,140);if(txt)for(const id of r.members)clients.get(id).send({t:'chat',name:c.name,col:c.col,txt})}break;
  case'in':if(r&&r.game&&r.inGame.has(c.id))r.game.input(c.id,m);break;
  case'act':if(r&&r.game&&r.inGame.has(c.id))r.game.action(c.id,m);break;
  case'list':c.send(roomsList());break;
 }
}

// public lobby countdowns
setInterval(()=>{for(const r of rooms.values())if(r.public&&r.state==='lobby'&&r.members.length){r.cd=Math.max(0,r.cd-1);if(r.cd===0)startGame(r);else sendRoom(r)}sendRoomsList()},1000);

// ---------- game loop: 30 ticks/s, 15 snapshots/s ----------
const DT=1/30;
setInterval(()=>{
 for(const r of rooms.values()){
  if(r.state!=='game'||!r.game)continue;
  r.game.step(DT);r.tick++;
  if(r.tick%2===0){
   const shared=r.game.snapShared(),head=shared.slice(0,-1);
   for(const id of r.inGame){const c=clients.get(id);if(!c)continue;
    if(c.socket.writableLength>2e6)continue;
    c.send(head+',"you":'+JSON.stringify(r.game.you(id))+'}')}
  }
  if(r.game.over&&!r.endSent){r.endSent=true;r.state='ended';const res={t:'end',res:r.game.results(),mode:r.mode};
   for(const id of r.members)clients.get(id).send(res);sendRoom(r);sendRoomsList();
   r.timer=setTimeout(()=>backToLobby(r),r.public?12000:20000)}
 }
},1000*DT);

server.listen(PORT,'0.0.0.0',()=>{
 const ips=lanIps();
 console.log('\n  Storm Island Royale server is running!\n');
 console.log('  On this computer:      http://localhost:'+PORT);
 for(const ip of ips)console.log('  Friends on your Wi-Fi: http://'+ip+':'+PORT);
 console.log('\n  Keep this window open while you play. Press Ctrl+C to stop.\n');
});
server.on('error',e=>{if(e.code==='EADDRINUSE')console.error('\n  Port '+PORT+' is busy. Close the other server or use another port, e.g.  PORT=3001 node server.js\n');else console.error(e);process.exit(1)});
