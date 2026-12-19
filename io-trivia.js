// Trivia Night — everyone answers the same question at once; faster correct answers score more.
module.exports=({rooms,newCode,BOTN,leave})=>{
 const MAXP=8,QN=10,ASK_MS=15000,REVEAL_MS=4500;
 const BOTNAMES=['Quizzy','Brainy','Buzzer','Noodle','Trivia Bot','Swotty','Guesser'];
 const Q=[
  ['Which planet is closest to the Sun?',['Mercury','Venus','Mars','Earth'],0,'Science'],
  ['How many strings does a standard violin have?',['Four','Five','Six','Three'],0,'Music'],
  ['What is the capital of Australia?',['Canberra','Sydney','Melbourne','Perth'],0,'Geography'],
  ['Which gas do plants mainly absorb?',['Carbon dioxide','Oxygen','Nitrogen','Helium'],0,'Science'],
  ['In chess, which piece can only move diagonally?',['Bishop','Rook','Knight','Pawn'],0,'Games'],
  ['What is the largest ocean on Earth?',['Pacific','Atlantic','Indian','Arctic'],0,'Geography'],
  ['How many minutes are in a full day?',['1440','1200','960','2400'],0,'Maths'],
  ['Which metal is liquid at room temperature?',['Mercury','Lead','Tin','Zinc'],0,'Science'],
  ['What is the longest river in the world?',['The Nile','The Amazon','The Yangtze','The Danube'],0,'Geography'],
  ['Which country invented paper?',['China','Egypt','Greece','India'],0,'History'],
  ['How many sides does a hexagon have?',['Six','Five','Seven','Eight'],0,'Maths'],
  ['What is the hardest natural substance?',['Diamond','Quartz','Steel','Granite'],0,'Science'],
  ['Which ocean creature has three hearts?',['Octopus','Dolphin','Shark','Turtle'],0,'Nature'],
  ['What does CPU stand for?',['Central Processing Unit','Computer Power Unit','Control Program Utility','Core Platform Unit'],0,'Tech'],
  ['Which element has the symbol Fe?',['Iron','Fluorine','Lead','Silver'],0,'Science'],
  ['How many players are on a football pitch per side?',['Eleven','Ten','Twelve','Nine'],0,'Sport'],
  ['What is the smallest prime number?',['Two','One','Three','Zero'],0,'Maths'],
  ['In which country are the Pyramids of Giza?',['Egypt','Mexico','Peru','Sudan'],0,'Geography'],
  ['What colour do you get mixing blue and yellow?',['Green','Purple','Orange','Brown'],0,'Art'],
  ['How many bones are in the adult human body?',['206','180','230','150'],0,'Science'],
  ['Which planet has the most moons?',['Saturn','Jupiter','Neptune','Mars'],0,'Science'],
  ['What is the currency of Japan?',['Yen','Won','Yuan','Rupee'],0,'Geography'],
  ['Which animal is the fastest on land?',['Cheetah','Lion','Horse','Antelope'],0,'Nature'],
  ['How many continents are there?',['Seven','Six','Five','Eight'],0,'Geography'],
  ['What is frozen water called?',['Ice','Steam','Mist','Frost'],0,'Science'],
  ['Which is the largest mammal?',['Blue whale','Elephant','Giraffe','Hippo'],0,'Nature'],
  ['What does HTML stand for?',['HyperText Markup Language','High Transfer Media Link','Home Tool Markup Language','Hyperlink Text Mode'],0,'Tech'],
  ['How many degrees in a right angle?',['90','45','180','360'],0,'Maths'],
  ['Which country has the most people?',['India','China','USA','Indonesia'],0,'Geography'],
  ['What is the main ingredient in guacamole?',['Avocado','Pea','Courgette','Spinach'],0,'Food'],
  ['Which sea creature can regrow its arms?',['Starfish','Jellyfish','Seahorse','Clam'],0,'Nature'],
  ['How many keys does a standard piano have?',['88','76','96','64'],0,'Music'],
  ['What is the speed of light, roughly?',['300,000 km/s','150,000 km/s','30,000 km/s','3,000 km/s'],0,'Science'],
  ['Which vitamin does sunlight help produce?',['Vitamin D','Vitamin C','Vitamin A','Vitamin K'],0,'Science'],
  ['What is a group of crows called?',['A murder','A pack','A herd','A school'],0,'Nature'],
  ['Which country is home to the kangaroo?',['Australia','New Zealand','South Africa','Brazil'],0,'Nature'],
  ['How many weeks are in a year?',['52','48','50','54'],0,'Maths'],
  ['What is the largest desert on Earth?',['Antarctica','The Sahara','The Gobi','The Arabian'],0,'Geography'],
  ['Which is a programming language?',['Python','Cobra','Viper','Adder'],0,'Tech'],
  ['What is the tallest mountain above sea level?',['Everest','K2','Denali','Kilimanjaro'],0,'Geography'],
  ['Which organ pumps blood?',['The heart','The liver','The lungs','The kidney'],0,'Science'],
  ['How many colours are in a rainbow, traditionally?',['Seven','Six','Five','Eight'],0,'Science'],
  ['What is the chemical symbol for gold?',['Au','Go','Gd','Ag'],0,'Science'],
  ['Which board game uses a checkered board and 16 pieces each?',['Chess','Backgammon','Draughts','Go'],0,'Games'],
  ['What is the capital of Canada?',['Ottawa','Toronto','Vancouver','Montreal'],0,'Geography'],
  ['How long does light from the Sun take to reach Earth?',['About 8 minutes','About 8 seconds','About 8 hours','Instantly'],0,'Science'],
  ['Which instrument has 47 strings and 7 pedals?',['Harp','Piano','Guitar','Cello'],0,'Music'],
  ['What is the study of earthquakes called?',['Seismology','Geology','Meteorology','Ecology'],0,'Science'],
  ['Which number is a baker’s dozen?',['13','12','14','10'],0,'Food'],
  ['What is the largest internal organ?',['The liver','The heart','The stomach','The brain'],0,'Science'],
  ['Which country gifted the Statue of Liberty to the USA?',['France','Britain','Spain','Italy'],0,'History'],
  ['How many squares are on a chessboard?',['64','81','100','49'],0,'Games'],
  ['What is the fear of spiders called?',['Arachnophobia','Acrophobia','Agoraphobia','Claustrophobia'],0,'Words'],
  ['Which blood type is the universal donor?',['O negative','AB positive','A positive','B negative'],0,'Science'],
  ['What is the only mammal that can truly fly?',['The bat','The flying squirrel','The sugar glider','The colugo'],0,'Nature'],
  ['How many players in a basketball team on court?',['Five','Six','Seven','Four'],0,'Sport'],
  ['Which language has the most native speakers?',['Mandarin Chinese','English','Spanish','Hindi'],0,'Words'],
  ['What does WWW stand for?',['World Wide Web','World Web Work','Wide World Web','Web Wide World'],0,'Tech'],
  ['Which shape has no sides?',['Circle','Triangle','Square','Pentagon'],0,'Maths'],
  ['What is the capital of Romania?',['Bucharest','Budapest','Sofia','Belgrade'],0,'Geography'],
 ];
 const now=()=>Date.now();
 const R=(a,b)=>a+Math.random()*(b-a);
 const send=(c,o)=>{try{c.send(o)}catch(e){}};
 const all=(r,o)=>{for(const c of r.members)send(c,o)};
 function keyOf(c){return c.pid||c.id||c.name}
 function mk(pub){
  const r={kind:'trivia',code:newCode(),pub,members:new Set(),state:'wait',host:null,
   players:new Map(),qs:[],qi:0,until:0,phase:'',timer:null};
  rooms.set(r.code,r);
  r.timer=setInterval(()=>tick(r),250);
  return r}
 function lobby(r){
  all(r,{t:'tl',code:r.code,state:r.state,q:r.qi,qn:QN,
   players:[...r.players.values()].map(p=>({name:p.name,score:p.score,bot:!!p.bot,done:p.ans!=null}))
    .sort((a,b)=>b.score-a.score)})}
 function addBots(r,n){
  for(let i=0;i<n&&r.players.size<MAXP;i++){
   const nm=BOTNAMES[(r.botN=(r.botN||0)+1)%BOTNAMES.length]+' '+(1+Math.floor(Math.random()*89));
   r.players.set('bot'+Math.random(),{name:nm,score:0,bot:true,ans:null,skill:R(.45,.85)})}}
 function humans(r){return [...r.players.values()].filter(p=>!p.bot)}
 function start(r){
  if(r.state==='play')return;
  if(!humans(r).length)return;
  if(r.players.size<3)addBots(r,3-r.players.size);
  const idx=[...Q.keys()];
  for(let i=idx.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}
  r.qs=idx.slice(0,QN);
  r.qi=0;r.state='play';
  for(const p of r.players.values())p.score=0;
  ask(r)}
 function ask(r){
  const q=Q[r.qs[r.qi]];
  // shuffle the options, remember where the right one went
  const order=[0,1,2,3];
  for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  r.opts=order.map(i=>q[1][i]);
  r.correct=order.indexOf(q[2]);
  r.phase='ask';r.until=now()+ASK_MS;
  for(const p of r.players.values()){
   p.ans=null;p.at=0;
   if(p.bot)p.botAt=now()+R(1200,10500)}
  all(r,{t:'tq',i:r.qi+1,n:QN,q:q[0],cat:q[3],opts:r.opts,ms:ASK_MS});
  lobby(r)}
 function lockIn(r,p,a){
  if(r.phase!=='ask'||p.ans!=null)return;
  p.ans=a;p.at=now();
  const left=Math.max(0,r.until-now());
  if(a===r.correct)p.gain=Math.round(500+ (left/ASK_MS)*500);
  else p.gain=0;
  lobby(r)}
 function reveal(r){
  r.phase='reveal';r.until=now()+REVEAL_MS;
  for(const p of r.players.values()){p.score+=p.gain||0}
  all(r,{t:'tr',correct:r.correct,
   rows:[...r.players.values()].map(p=>({name:p.name,bot:!!p.bot,ans:p.ans,gain:p.gain||0,score:p.score}))
    .sort((a,b)=>b.score-a.score)});
  lobby(r)}
 function finish(r){
  r.state='end';r.phase='';r.until=now()+15000;
  all(r,{t:'tover',board:[...r.players.values()].map(p=>({name:p.name,score:p.score,bot:!!p.bot}))
   .sort((a,b)=>b.score-a.score)});
  lobby(r)}
 function tick(r){
  if(!r.members.size){
   if(r.emptyAt&&now()-r.emptyAt>20000){clearInterval(r.timer);rooms.delete(r.code)}
   else if(!r.emptyAt)r.emptyAt=now();
   return}
  r.emptyAt=0;
  if(r.state!=='play'){if(r.state==='end'&&now()>r.until){r.state='wait';lobby(r)}return}
  const left=r.until-now();
  if(r.phase==='ask'){
   for(const p of r.players.values()){
    if(!p.bot||p.ans!=null)continue;
    if(now()>=p.botAt){
     const right=Math.random()<p.skill;
     lockIn(r,p,right?r.correct:[0,1,2,3].filter(i=>i!==r.correct)[Math.floor(Math.random()*3)])}}
   if([...r.players.values()].every(p=>p.ans!=null))return reveal(r);
   if(left<=0){return reveal(r)}
   all(r,{t:'tt',ms:Math.max(0,left)});
  }else if(r.phase==='reveal'&&left<=0){
   r.qi++;
   if(r.qi>=QN)return finish(r);
   ask(r)}}
 function join(c,r){
  if(r.members.size>=MAXP)return send(c,{t:'err',msg:'That room is full'});
  r.members.add(c);c.room=r.code;
  if(!r.players.has(keyOf(c)))r.players.set(keyOf(c),{name:c.name||'Guest',score:0,bot:false,ans:null});
  if(!r.host)r.host=keyOf(c);
  send(c,{t:'joined',code:r.code,kind:'trivia',host:r.host===keyOf(c)});
  if(r.state==='play'&&r.phase==='ask'){
   const q=Q[r.qs[r.qi]];
   send(c,{t:'tq',i:r.qi+1,n:QN,q:q[0],cat:q[3],opts:r.opts,ms:Math.max(0,r.until-now())})}
  lobby(r)}
 return{
  quick(c){
   let t=[...rooms.values()].find(x=>x.kind==='trivia'&&x.pub&&x.members.size<MAXP&&x.state!=='play');
   if(!t)t=mk(true);
   join(c,t)},
  create(c,m){join(c,mk(false))},
  join(c,r){join(c,r)},
  leave(c,r){
   r.members.delete(c);const k=keyOf(c);r.players.delete(k);
   if(r.host===k)r.host=r.members.size?keyOf([...r.members][0]):null;
   if(!humans(r).length&&r.state==='play')finish(r);
   lobby(r)},
  msg(c,r,m){
   const p=r.players.get(keyOf(c));if(!p)return;
   if(m.t==='tgo'){if(keyOf(c)===r.host||r.pub)start(r);return}
   if(m.t==='tbot'){if(keyOf(c)===r.host&&r.state!=='play'){addBots(r,1);lobby(r)}return}
   if(m.t==='tans'){const a=m.a|0;if(a>=0&&a<4)lockIn(r,p,a);return}
  }};
};
