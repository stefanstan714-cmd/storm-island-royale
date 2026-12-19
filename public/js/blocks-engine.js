// Blockfall engine: shared by the browser game and the server bots.
// Board is 10 wide x 22 tall (top 2 rows are hidden). Cells: 0 empty, 1-7 piece colours, 8 garbage.
(function(root){
'use strict';
const W=10,H=22,VIS=20;
const NAMES='IOTSZJL';
const BASE={I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
const BOX={I:4,O:4,T:3,S:3,Z:3,J:3,L:3};
// SHAPES[piece][rotation] = list of [x,y] (y grows downwards)
const SHAPES={};
for(const p of NAMES){const n=BOX[p];let s=BASE[p];SHAPES[p]=[s];for(let r=1;r<4;r++){s=p==='O'?s:s.map(([x,y])=>[n-1-y,x]);SHAPES[p].push(s)}}
// SRS wall kicks (written y-up as in the guideline, converted when used)
const K_JLSTZ={'01':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'10':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'12':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'21':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
 '23':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],'32':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'30':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'03':[[0,0],[1,0],[1,1],[0,-2],[1,-2]]};
const K_I={'01':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'10':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'12':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]],'21':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
 '23':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'32':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'30':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'03':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]]};
const ATTACK=[0,0,1,2,4],COMBO=[0,0,1,1,2,2,3,3,4,4,4,5];
const LINE_SCORE=[0,100,300,500,800];
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gravity(level){level=Math.min(level,15);return Math.pow(0.8-(level-1)*0.007,level-1)}  // seconds per row

function Game(o){o=o||{};
 this.rand=rng(o.seed==null?(Math.random()*1e9)|0:o.seed);this.grand=rng((o.seed||7)+99);
 this.board=new Array(W*H).fill(0);this.bag=[];this.queue=[];this.hold=null;this.canHold=true;
 this.score=0;this.lines=0;this.level=o.level||1;this.combo=-1;this.b2b=false;this.over=false;this.pending=[];this.sent=0;this.time=0;
 this.lockT=0;this.lockMoves=0;this.fallT=0;this.softDrop=false;this.lastClear=null;this.cur=null;this.events=[];
 this.noLevel=!!o.noLevel;this.fill();this.spawn()}
Game.prototype.fill=function(){while(this.queue.length<7){if(!this.bag.length){this.bag=NAMES.split('');for(let i=6;i>0;i--){const j=(this.rand()*(i+1))|0;[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]]}}this.queue.push(this.bag.pop())}};
Game.prototype.cells=function(p,r,x,y){return SHAPES[p][r].map(([a,b])=>[x+a,y+b])};
Game.prototype.fits=function(p,r,x,y){for(const [a,b] of SHAPES[p][r]){const cx=x+a,cy=y+b;if(cx<0||cx>=W||cy>=H)return false;if(cy>=0&&this.board[cy*W+cx])return false}return true};
Game.prototype.spawn=function(p){this.fill();p=p||this.queue.shift();this.fill();const x=p==='O'?3:3,y=p==='I'?-1:0;
 this.cur={p,r:0,x,y};this.lockT=0;this.lockMoves=0;this.fallT=0;
 if(!this.fits(p,0,x,y)){this.over=true;this.events.push({t:'over'})}else if(this.fits(p,0,x,y+1)){this.cur.y++}};
Game.prototype.grounded=function(){const c=this.cur;return !this.fits(c.p,c.r,c.x,c.y+1)};
Game.prototype.touch=function(){if(this.grounded()&&this.lockMoves<15){this.lockT=0;this.lockMoves++}};
Game.prototype.move=function(dx){if(this.over)return false;const c=this.cur;if(this.fits(c.p,c.r,c.x+dx,c.y)){c.x+=dx;this.touch();this.lastRot=false;return true}return false};
Game.prototype.rotate=function(dir){if(this.over)return false;const c=this.cur;if(c.p==='O')return false;const nr=(c.r+(dir>0?1:3))%4,tab=c.p==='I'?K_I:K_JLSTZ,k=tab[''+c.r+nr];
 for(const [kx,ky] of k){if(this.fits(c.p,nr,c.x+kx,c.y-ky)){c.x+=kx;c.y-=ky;c.r=nr;this.touch();this.lastRot=true;return true}}return false};
Game.prototype.ghostY=function(){const c=this.cur;let y=c.y;while(this.fits(c.p,c.r,c.x,y+1))y++;return y};
Game.prototype.hardDrop=function(){if(this.over)return;const y=this.ghostY(),d=y-this.cur.y;this.cur.y=y;this.score+=2*d;this.lock()};
Game.prototype.holdPiece=function(){if(this.over||!this.canHold)return false;const p=this.cur.p;if(this.hold){const h=this.hold;this.hold=p;this.spawn(h)}else{this.hold=p;this.spawn()}this.canHold=false;return true};
Game.prototype.isTspin=function(){const c=this.cur;if(c.p!=='T'||!this.lastRot)return false;let n=0;for(const [a,b] of [[0,0],[2,0],[0,2],[2,2]]){const x=c.x+a,y=c.y+b;if(x<0||x>=W||y>=H||(y>=0&&this.board[y*W+x]))n++}return n>=3};
Game.prototype.lock=function(){const c=this.cur,col=NAMES.indexOf(c.p)+1,ts=this.isTspin();let top=H;
 for(const [x,y] of this.cells(c.p,c.r,c.x,c.y)){if(y<0){this.over=true;continue}this.board[y*W+x]=col;top=Math.min(top,y)}
 const full=[];for(let y=0;y<H;y++){let f=true;for(let x=0;x<W;x++)if(!this.board[y*W+x]){f=false;break}if(f)full.push(y)}
 for(const y of full){this.board.splice(y*W,W);this.board.unshift(...new Array(W).fill(0))}
 const n=full.length;let atk=0,b2bBonus=false;
 if(n){this.combo++;const hard=n===4||ts;const b2b=hard&&this.b2b;b2bBonus=b2b;
  atk=(ts?[0,2,4,6][n]:ATTACK[n])+(COMBO[Math.min(this.combo,COMBO.length-1)]||0)+(b2b?1:0);
  if(this.board.every(v=>!v))atk+=6;
  this.b2b=hard?true:false;this.lines+=n;this.score+=((ts?[400,800,1200,1600][n]:LINE_SCORE[n])*(b2b?1.5:1)|0)*this.level+50*Math.max(0,this.combo)*this.level;
  if(!this.noLevel)this.level=Math.max(this.level,1+Math.floor(this.lines/10))}
 else{this.combo=-1;if(ts)this.score+=400*this.level}
 // incoming garbage: your attack cancels it first, the rest rises up when you don't clear
 let send=atk;while(send>0&&this.pending.length){const g=this.pending[0];const k=Math.min(g.n,send);g.n-=k;send-=k;if(!g.n)this.pending.shift()}
 if(!n&&this.pending.length){let budget=8;while(budget>0&&this.pending.length){const g=this.pending[0];const k=Math.min(g.n,budget);this.addGarbage(k,g.hole);g.n-=k;budget-=k;if(!g.n)this.pending.shift()}}
 this.sent+=send;this.lastClear={n,ts,atk,send,combo:this.combo,b2b:b2bBonus};
 this.events.push({t:'lock',n,ts,send,rows:full});
 this.canHold=true;if(!this.over)this.spawn();else this.events.push({t:'over'});return send};
Game.prototype.addGarbage=function(n,hole){if(hole==null)hole=(this.grand()*W)|0;for(let i=0;i<n;i++){for(let x=0;x<W;x++)if(this.board[x])this.over=true;this.board.splice(0,W);const row=new Array(W).fill(8);row[hole]=0;this.board.push(...row)}
 if(this.cur&&!this.fits(this.cur.p,this.cur.r,this.cur.x,this.cur.y)){let y=this.cur.y;while(y>-3&&!this.fits(this.cur.p,this.cur.r,this.cur.x,y))y--;this.cur.y=y}};
Game.prototype.receive=function(n,hole){if(n>0)this.pending.push({n,hole:hole==null?(this.grand()*W)|0:hole})};
Game.prototype.pendingCount=function(){return this.pending.reduce((a,g)=>a+g.n,0)};
Game.prototype.update=function(dt){if(this.over)return;this.time+=dt;const g=this.softDrop?Math.min(gravity(this.level),0.05):gravity(this.level);
 if(this.grounded()){this.lockT+=dt;if(this.lockT>=0.5)this.lock()}
 else{this.fallT+=dt;while(this.fallT>=g&&!this.grounded()){this.fallT-=g;this.cur.y++;if(this.softDrop)this.score+=1;this.lastRot=false}if(this.grounded())this.fallT=0}};
// board as a string of 200 chars (visible rows) with the falling piece drawn in
Game.prototype.snapshot=function(){const b=this.board.slice();if(this.cur&&!this.over)for(const [x,y] of this.cells(this.cur.p,this.cur.r,this.cur.x,this.cur.y))if(y>=0)b[y*W+x]=NAMES.indexOf(this.cur.p)+1;return b.slice((H-VIS)*W).join('')};

// ---------- bot: tries every rotation and column, scores the result ----------
function evalBoard(board){let agg=0,holes=0,bump=0,prev=-1,maxH=0;
 for(let x=0;x<W;x++){let h=0,seen=false;for(let y=0;y<H;y++){const v=board[y*W+x];if(v&&!seen){seen=true;h=H-y}else if(!v&&seen)holes++}
  agg+=h;maxH=Math.max(maxH,h);if(prev>=0)bump+=Math.abs(h-prev);prev=h}
 return{agg,holes,bump,maxH}}
function bestMove(g,skill){skill=skill==null?1:skill;const c=g.cur;let best=null;
 const tryPiece=(p,useHold)=>{for(let r=0;r<4;r++){if(p==='O'&&r)break;for(let x=-2;x<W;x++){if(!g.fits(p,r,x,c.y))continue;let y=c.y;while(g.fits(p,r,x,y+1))y++;
  const b=g.board.slice();let bad=false;for(const [a,bb] of SHAPES[p][r]){const cy=y+bb;if(cy<0){bad=true;break}b[cy*W+x+a]=1}if(bad)continue;
  let lines=0;for(let yy=0;yy<H;yy++){let f=true;for(let xx=0;xx<W;xx++)if(!b[yy*W+xx]){f=false;break}if(f){lines++;b.splice(yy*W,W);b.unshift(...new Array(W).fill(0))}}
  const e=evalBoard(b);const danger=e.maxH>11;let s=-0.51*e.agg+(danger?0.76*lines:[0,0.15,1.6,2.8,6][lines])-0.36*e.holes*1.4-0.18*e.bump-(e.maxH>14?3*(e.maxH-14):0);
  s+=(Math.random()-.5)*(1-skill)*6;
  if(!best||s>best.s)best={s,r,x,y,hold:useHold}}}};
 tryPiece(c.p,false);const hp=g.hold||g.queue[0];if(g.canHold&&hp&&hp!==c.p)tryPiece(hp,true);return best}

const api={W,H,VIS,NAMES,SHAPES,Game,bestMove,gravity,rng};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Blocks=api;
})(this);
