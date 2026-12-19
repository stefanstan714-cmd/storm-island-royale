// Scribble Night — one player draws, everyone else guesses.
// Room kind 'draw', so every client message starting with 'd' lands in msg().
module.exports=({rooms,newCode,BOTN,leave})=>{
 const MAXP=8,TURNS=6,DRAW_MS=60000,GAP_MS=6000,PICK_MS=10000;
 const WORDS=['apple','rocket','castle','guitar','penguin','bicycle','volcano','octopus','lighthouse','sandwich',
  'dragon','umbrella','snowman','pirate','robot','cactus','hamburger','tractor','jellyfish','windmill','campfire',
  'telescope','butterfly','skateboard','pineapple','mermaid','tornado','wizard','anchor','beehive','cupcake',
  'dinosaur','fountain','helicopter','igloo','kangaroo','lantern','mailbox','narwhal','parachute','rainbow',
  'scarecrow','treehouse','unicorn','violin','waterfall','zebra','ladder','mushroom','submarine','giraffe'];
 const BOTNAMES=['Doodle','Sketchy','Crayon','Smudge','Pencil','Inky','Dash'];
 const now=()=>Date.now();
 const R=(a,b)=>a+Math.random()*(b-a);
 const send=(c,o)=>{try{c.send(o)}catch(e){}};
 const all=(r,o)=>{for(const c of r.members)send(c,o)};
 function mk(pub){
  const r={kind:'draw',code:newCode(),pub,members:new Set(),state:'wait',host:null,
   players:new Map(),      // key -> {name,score,bot,guessed,c}
   bots:[],turn:0,drawer:null,word:'',strokes:[],until:0,phase:'',hints:0,timer:null};
  rooms.set(r.code,r);
  r.timer=setInterval(()=>tick(r),250);
  return r}
 function keyOf(c){return c.pid||c.id||c.name}
 function pub(r){
  return{t:'dl',code:r.code,state:r.state,turn:r.turn,turns:TURNS,
   players:[...r.players.values()].map(p=>({name:p.name,score:p.score,bot:!!p.bot,
     drawing:r.drawer===p,guessed:!!p.guessed})).sort((a,b)=>b.score-a.score)}}
 function lobby(r){all(r,pub(r))}
 function addBots(r,n){
  for(let i=0;i<n&&r.players.size<MAXP;i++){
   const name=BOTNAMES[(r.bots.length+i)%BOTNAMES.length]+' '+(1+Math.floor(Math.random()*89));
   const p={name,score:0,bot:true,guessed:false,wait:0};
   r.players.set('bot'+Math.random(),p);r.bots.push(p)}}
 function humans(r){return [...r.players.values()].filter(p=>!p.bot)}
 function start(r){
  if(r.state==='play')return;
  const hs=humans(r);
  if(!hs.length)return;
  if(r.players.size<3)addBots(r,3-r.players.size);
  r.state='play';r.turn=0;
  for(const p of r.players.values())p.score=0;
  nextTurn(r)}
 function nextTurn(r){
  r.turn++;
  if(r.turn>TURNS)return finish(r);
  const hs=humans(r);
  if(!hs.length)return finish(r);
  r.drawer=hs[(r.turn-1)%hs.length];
  r.word=WORDS[Math.floor(Math.random()*WORDS.length)];
  r.strokes=[];r.hints=0;
  for(const p of r.players.values()){p.guessed=false;p.wait=R(7,34)+Math.random()*18}
  r.phase='draw';r.until=now()+DRAW_MS;
  for(const c of r.members){
   const p=r.players.get(keyOf(c));
   send(c,{t:'dstart',turn:r.turn,turns:TURNS,drawer:r.drawer.name,
    you:p===r.drawer,word:p===r.drawer?r.word:null,len:r.word.length,ms:DRAW_MS})}
  lobby(r)}
 function hint(r){
  const shown=r.hints;
  if(shown>=Math.min(3,r.word.length-2))return;
  r.hints++;
  const idx=[];
  for(let i=0;i<r.word.length;i++)idx.push(i);
  const pick=idx.sort(()=>Math.random()-0.5).slice(0,r.hints);
  all(r,{t:'dhint',idx:pick,letters:pick.map(i=>r.word[i])})}
 function endTurn(r,why){
  if(r.phase!=='draw')return;
  r.phase='gap';r.until=now()+GAP_MS;
  const got=[...r.players.values()].filter(p=>p.guessed).length;
  if(got&&r.drawer)r.drawer.score+=Math.round(40+got*25);
  all(r,{t:'dreveal',word:r.word,why:why||'time',
   scores:[...r.players.values()].map(p=>({name:p.name,score:p.score})).sort((a,b)=>b.score-a.score)});
  lobby(r)}
 function finish(r){
  r.state='end';r.phase='';r.until=now()+12000;
  const board=[...r.players.values()].map(p=>({name:p.name,score:p.score,bot:!!p.bot})).sort((a,b)=>b.score-a.score);
  all(r,{t:'dover',board});
  lobby(r)}
 function tick(r){
  if(!r.members.size){
   if(r.emptyAt&&now()-r.emptyAt>20000){clearInterval(r.timer);rooms.delete(r.code)}
   else if(!r.emptyAt)r.emptyAt=now();
   return}
  r.emptyAt=0;
  if(r.state!=='play')
   {if(r.state==='end'&&now()>r.until){r.state='wait';lobby(r)}return}
  const leftMs=r.until-now();
  if(r.phase==='draw'){
   // hints as time runs down
   const frac=leftMs/DRAW_MS;
   if(frac<.6&&r.hints<1)hint(r);
   if(frac<.4&&r.hints<2)hint(r);
   if(frac<.22&&r.hints<3)hint(r);
   // bots guess
   for(const p of r.players.values()){
    if(!p.bot||p.guessed||p===r.drawer)continue;
    p.wait-=0.25;
    if(p.wait<=0&&r.strokes.length>4){
     if(Math.random()<.55){scoreGuess(r,p,r.word)}
     else p.wait=R(6,20)}}
   const live=[...r.players.values()].filter(p=>p!==r.drawer);
   if(live.length&&live.every(p=>p.guessed))return endTurn(r,'all');
   if(leftMs<=0)return endTurn(r,'time');
   all(r,{t:'dtime',ms:Math.max(0,leftMs)});
  }else if(r.phase==='gap'&&leftMs<=0){nextTurn(r)}}
 function scoreGuess(r,p,word){
  p.guessed=true;
  const leftMs=Math.max(0,r.until-now());
  p.score+=Math.round(60+ (leftMs/DRAW_MS)*140);
  all(r,{t:'dchat',name:p.name,msg:null,got:true});
  lobby(r)}
 function join(c,r){
  if(r.members.size>=MAXP)return send(c,{t:'err',msg:'That room is full'});
  r.members.add(c);c.room=r.code;
  if(!r.players.has(keyOf(c)))r.players.set(keyOf(c),{name:c.name||'Guest',score:0,bot:false,guessed:false});
  if(!r.host)r.host=keyOf(c);
  send(c,{t:'joined',code:r.code,kind:'draw',host:r.host===keyOf(c)});
  if(r.state==='play'&&r.phase==='draw'){
   const p=r.players.get(keyOf(c));
   send(c,{t:'dstart',turn:r.turn,turns:TURNS,drawer:r.drawer?r.drawer.name:'',
    you:p===r.drawer,word:p===r.drawer?r.word:null,len:r.word.length,ms:Math.max(0,r.until-now())});
   send(c,{t:'dfull',strokes:r.strokes})}
  lobby(r)}
 return{
  quick(c){
   let t=[...rooms.values()].find(x=>x.kind==='draw'&&x.pub&&x.members.size<MAXP);
   if(!t)t=mk(true);
   join(c,t)},
  create(c,m){const t=mk(false);t.wantBots=m.bots!==false;join(c,t)},
  join(c,r){join(c,r)},
  leave(c,r){
   r.members.delete(c);
   const k=keyOf(c);
   const p=r.players.get(k);
   r.players.delete(k);
   if(r.drawer===p&&r.phase==='draw')endTurn(r,'left');
   if(r.host===k)r.host=r.members.size?keyOf([...r.members][0]):null;
   if(!humans(r).length&&r.state==='play')finish(r);
   lobby(r)},
  msg(c,r,m){
   const p=r.players.get(keyOf(c));if(!p)return;
   if(m.t==='dgo'){if(keyOf(c)===r.host||r.pub)start(r);return}
   if(m.t==='dbot'){if(keyOf(c)===r.host&&r.state!=='play'){addBots(r,1);lobby(r)}return}
   if(m.t==='dstroke'){
    if(p!==r.drawer||r.phase!=='draw')return;
    const s={c:String(m.c||'#ffffff').slice(0,9),w:Math.max(1,Math.min(40,+m.w||4)),
     p:(Array.isArray(m.p)?m.p:[]).slice(0,400).map(v=>Math.round(+v||0))};
    if(s.p.length<2)return;
    if(r.strokes.length<900)r.strokes.push(s);
    for(const o of r.members)if(o!==c)send(o,{t:'ds',s});
    return}
   if(m.t==='dclear'){
    if(p!==r.drawer||r.phase!=='draw')return;
    r.strokes=[];all(r,{t:'dclear'});return}
   if(m.t==='dguess'){
    if(r.phase!=='draw'||p===r.drawer||p.guessed)return;
    const g=String(m.v||'').toLowerCase().trim().slice(0,40);
    if(!g)return;
    if(g===r.word)return scoreGuess(r,p,g);
    // near miss?
    const close=g.length>3&&(r.word.includes(g)||g.includes(r.word)||lev(g,r.word)<=1);
    all(r,{t:'dchat',name:p.name,msg:g,close});
    return}
  }};
 function lev(a,b){
  const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;
  const d=Array.from({length:m+1},(_,i)=>[i,...Array(n).fill(0)]);
  for(let j=0;j<=n;j++)d[0][j]=j;
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)
   d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return d[m][n]}
};
