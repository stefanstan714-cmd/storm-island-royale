'use strict';
// WOBBLE ROYALE — 20 wobbly players, 3 rounds: obstacle race, falling tiles, spinning final. Last one standing wins the crown. (kind 'wobble')
const G=require('./io-arena.js');const {R,clamp}=G;
module.exports=function(X){
 const PR=18,ACC=1700,MAXV=270,CW=760,CL=5800,FIN=170,TN=13,TS=80,PRAD=440,BS=760;
 const COLS=['#ff5d8f','#4fa8ff','#ffd23f','#3fd27c','#b57cff','#ff8a3d','#3fe0d0','#ff6ad5','#9be564','#f4f4f4','#ff4d4d','#5b7cff','#c79a5b','#00c2a8','#ffb3c6','#a0e426','#ffa94d','#74c0fc','#e599f7','#63e6be'];
 const NAMES=['Wiggles','Jellybean','Bean Boy','Wobbles','Squishy','Pudding','Marshmallow','Gummy','Bouncy','Tumble','Noodle','Fluffy','Blob Ross','Jiggly','Mochi','Pickle','Sir Flops','Dumpling','Tofu','Waffle','Sprinkles','Bubbles','Captain Bean','Lil Wob'];
 // ---------- layouts ----------
 function course(){const ob=[];let y=CL-500;
  while(y>FIN+380){const k=Math.floor(R(0,5));
   if(k===0){ob.push({k:'spin',x:CW/2+R(-80,80),y,L:Math.round(R(420,560)),w:G.r1(R(1.3,2.1)*(Math.random()<.5?1:-1)),a0:G.r1(R(0,3))})}
   else if(k===1){for(const s of [-1,1])ob.push({k:'spin',x:CW/2+s*190,y,L:300,w:G.r1(1.8*s),a0:s>0?1.57:0})}
   else if(k===2){for(let j=0;j<3;j++)ob.push({k:'push',y:y-60+j*60,w:150,h:34,amp:CW/2-110,cx:CW/2,f:G.r1(R(1.2,2.2)),ph:G.r1(R(0,6))})}
   else if(k===3){for(let j=0;j<7;j++)ob.push({k:'bump',x:Math.round(70+((j+(Math.floor(y/10)%2)*.5)*CW/7)%(CW-80)),y:Math.round(y+(j%2?50:-50)),r:38})}
   else{const gap=Math.round(R(120,CW-120-130));ob.push({k:'wall',x:0,y:y-20,w:gap,h:40},{k:'wall',x:gap+130,y:y-20,w:CW-gap-130,h:40});const g2=Math.round(R(120,CW-250));ob.push({k:'wall',x:0,y:y-170,w:g2,h:40},{k:'wall',x:g2+130,y:y-170,w:CW-g2-130,h:40});y-=150}
   y-=R(430,520)}return ob}
 function obPos(o,t){if(o.k==='spin')return{a:o.a0+o.w*t};if(o.k==='push')return{x:o.cx+Math.sin(t*o.f+o.ph)*o.amp-o.w/2};return{}}
 function bars(t){const a=.9*t+t*t*.012;const out=[a];if(t>25)out.push(-a*1.15+1.3);return out}
 const prad=t=>Math.max(140,PRAD-Math.max(0,t-8)*4.2);
 const S={kind:'wobble',pre:'w',tick:50,snapEvery:2,maxH:20,min:2,waitMs:9000,maxMs:420000,endMs:10000,names:NAMES,
  size:()=>20,
  botCos:()=>({sk:Math.random()<.6?['party','cowboy','cat','chef','halo','horns','banana'][Math.floor(Math.random()*7)]:'def',tr:Math.random()<.3?['heart','rainbow','sparkle','bubble'][Math.floor(Math.random()*4)]:''}),
  start(r,A){r.G={rd:0,lay:null};const used=new Set();let k=0;for(const p of r.pl.values()){let col=p.col&&COLS.includes(p.col)&&!used.has(p.col)?p.col:COLS.find(c=>!used.has(c))||COLS[k%20];used.add(col);k++;Object.assign(p,{col,st:p.spec?2:0,qd:0,mx:0,my:0})}
   round(r,1,A)},
  map(r){return{}},
  onJoin(r,p,A){if(r.state==='play'&&r.G&&r.G.lay&&p&&p.c)p.c.send(JSON.stringify(r.G.lay))},
  input(r,p,m){p.mx=clamp(+m.mx||0,-1,1);p.my=clamp(+m.my||0,-1,1);if(m.d!==undefined&&m.d!==p.ds){if(p.ds!==undefined)p.dq=1;p.ds=m.d}},
  drop(r,p,A){if(p.st===0){p.st=2;A.feed(r,p.name+' left')}return'gone'},
  bot(r,p,dt,A){const g=r.G;if(p.st!==0||g.ph!=='go')return;const now=Date.now();if(p.th&&now<p.th)return;p.th=now+(g.type==='tiles'?R(60,110):R(90,170))/(.6+p.skill*.6);const t=g.rt+.25+(1-p.skill)*.2;
   if(g.type==='race'){let best=0,bs=-1e9;for(const dx of [0,-60,60,-130,130,-220,220]){const x=p.x+dx,y=p.y-90;if(x<PR||x>CW-PR)continue;let sc=-Math.abs(dx)*.4;
     for(const o of g.ob){if(Math.abs(o.y-y)>320)continue;if(o.k==='spin'){const a=o.a0+o.w*t;for(const yy of [y,p.y-40]){const d=segD(x,yy,o.x,o.y,a,o.L/2);if(d<PR+40)sc-=400}}
      else if(o.k==='push'){const ox=o.cx+Math.sin(t*o.f+o.ph)*o.amp;if(Math.abs(o.y-y)<60&&Math.abs(ox-x)<o.w/2+40)sc-=300}
      else if(o.k==='bump'){if(Math.hypot(o.x-x,o.y-y)<o.r+30)sc-=200}
      else if(o.k==='wall'){if(G.inRect(x,y,[o.x,o.y,o.w,o.h],PR+6)||G.inRect(x,p.y-40,[o.x,o.y,o.w,o.h],PR+6))sc-=600;const gx=o.x===0?o.x+o.w+65:o.x-65;if(o.y<p.y&&p.y-o.y<300)sc-=Math.abs(gx-x)*.25}}
     sc+=R(-30,30)*(1.2-p.skill);if(sc>bs){bs=sc;best=dx}}
    const wantStop=bs<-250;p.mx=clamp(best/90,-1,1);p.my=wantStop?.2:-1;const l=Math.hypot(p.mx,p.my);p.mx/=l;p.my/=l;if(!wantStop&&bs>-20&&Math.random()<.04*p.skill)p.dq=1}
   else if(g.type==='tiles'){const ci=Math.floor(p.x/TS),cj=Math.floor(p.y/TS);const C=(TN-1)/2,o=(p.lv||0)*TN*TN;
    const here=cj*TN+ci,atT=p.tg===here&&Math.hypot((ci+.5)*TS-p.x,(cj+.5)*TS-p.y)<30;
    if(atT&&g.tl[o+here]===1&&g.tt[o+here]-g.rt>.55+(1-p.skill)*.2){p.mx=-p.vx/300;p.my=-p.vy/300;const l=Math.hypot(p.mx,p.my);if(l>1){p.mx/=l;p.my/=l}return}
    const keep=p.tg!=null&&p.tg!==here&&g.tl[o+p.tg]===0;
    if(!keep){let best=null,bs=-1e9;const va=Math.atan2(p.vy,p.vx),vs=Math.hypot(p.vx,p.vy);
     for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]])for(let st=1;st<=3;st++){const i=ci+di*st,j=cj+dj*st;if(i<0||j<0||i>=TN||j>=TN)break;const tv=g.tl[o+j*TN+i];if(tv===2)break;if(tv!==0)continue;
      let sc=-Math.abs(st-1.5)*1.1-(Math.min(i,j,TN-1-i,TN-1-j)===0?1.5:0)+R(0,.7)*(1.3-p.skill);for(let q=1;q<st;q++)if(g.tl[o+(cj+dj*q)*TN+ci+di*q]===1)sc-=1;
      let nb=0;for(const [ei,ej] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+ei,y=j+ej;if(x>=0&&y>=0&&x<TN&&y<TN&&g.tl[o+y*TN+x]===0)nb++}sc+=nb*.35;
      for(const o of r.pl.values())if(o!==p&&o.st===0){const od=Math.hypot(o.x-(i+.5)*TS,o.y-(j+.5)*TS);if(od<170)sc-=(170-od)/40}
      if(sc>bs){bs=sc;best=j*TN+i}}
     p.tg=best}
    if(p.tg!=null){const tx=(p.tg%TN+.5)*TS,ty=(Math.floor(p.tg/TN)+.5)*TS,d=Math.hypot(tx-p.x,ty-p.y);const sp=Math.min(MAXV,60+d*2.5);let ux=(tx-p.x)/(d||1)*sp-p.vx*.7,uy=(ty-p.y)/(d||1)*sp-p.vy*.7;const ul=Math.hypot(ux,uy)||1;p.mx=ux/ul;p.my=uy/ul}
    else{const c=TN*TS/2,d=Math.hypot(c-p.x,c-p.y)||1;p.mx=(c-p.x)/d;p.my=(c-p.y)/d}}
   else if(g.type==='balls'){let best=null,bs=-1e9;const C=BS/2;for(let k=-1;k<16;k++){const tx=k<0?p.x:p.x+Math.cos(k/16*6.283)*130,ty=k<0?p.y:p.y+Math.sin(k/16*6.283)*130;let sc=-Math.max(0,Math.hypot(tx-C,ty-C)-250)*2.2-(k<0?0:8);
     if(tx<60||ty<60||tx>BS-60||ty>BS-60)sc-=900;for(const b of g.bl)for(const h of (p.skill>.75?[.25,.5,.8]:p.skill>.5?[.25,.5]:[.3])){const bx=b.x+b.vx*h,by=b.y+b.vy*h;const d=Math.hypot(tx-bx,ty-by)-b.r-PR;if(d<60)sc-=(60-d)*(4-h*3)}
     sc+=R(-15,15)*(1.3-p.skill);if(sc>bs){bs=sc;best=[tx,ty]}}
    const dx=best[0]-p.x,dy=best[1]-p.y,d=Math.hypot(dx,dy);if(d<12){p.mx=-p.vx/400;p.my=-p.vy/400}else{let ux=dx/d*270-p.vx*.6,uy=dy/d*270-p.vy*.6;const ul=Math.hypot(ux,uy)||1;p.mx=ux/ul;p.my=uy/ul}}
   else{const pr=prad(t),bs2=bars(t);const ma=Math.atan2(p.y,p.x),md=Math.hypot(p.x,p.y);let tgtA=ma;let danger=false;
    for(const a of bs2){const d=G.angD(a,ma);const dir=Math.sign(.9);if(d>0&&d<.9){danger=true;tgtA=ma+.6}if(d<0&&d>-.5){danger=true;tgtA=ma+.5}}
    const tr=Math.min(pr*.45,danger?pr*.6:pr*.35);const tx=Math.cos(tgtA)*tr,ty=Math.sin(tgtA)*tr;const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);p.mx=dx/(d||1);p.my=dy/(d||1);if(md>pr-60){p.mx=-p.x/md;p.my=-p.y/md}
    if(d<20){p.mx*=.2;p.my*=.2}}},
  step(r,dt,A){const g=r.G,now=Date.now();g.rt=(now-g.go)/1000;
   if(g.ph==='intro'){if(now>=g.go){g.ph='go';A.fx(r,{k:'go'})}else return}
   if(g.ph==='done'){if(now>=g.next){const alive=[...r.pl.values()].filter(p=>p.st===1);if(g.rd>=3||alive.length<=1){finish(r,alive,A);return}for(const p of alive)p.st=0;round(r,g.rd+1,A)}return}
   const t=g.rt;const live=[...r.pl.values()].filter(p=>p.st===0);
   for(const p of live){if(p.stun>0)p.stun-=dt;p.dcd=(p.dcd||0)-dt;
    if(p.dq&&p.dcd<=0&&p.stun<=0){const l=Math.hypot(p.mx,p.my);const fx=l>.2?p.mx/l:Math.cos(p.fa||-1.57),fy=l>.2?p.my/l:Math.sin(p.fa||-1.57);p.vx=fx*520;p.vy=fy*520;p.stun=.45;p.dcd=1.3;p.dv=.45;A.fx(r,{k:'dive',i:p.i})}p.dq=0;if(p.dv>0)p.dv-=dt;
    if(p.stun<=0){p.vx+=p.mx*ACC*dt;p.vy+=p.my*ACC*dt;const sp=Math.hypot(p.vx,p.vy);if(sp>MAXV){p.vx*=MAXV/sp;p.vy*=MAXV/sp}if(!p.mx&&!p.my){p.vx*=Math.max(0,1-8*dt);p.vy*=Math.max(0,1-8*dt)}if(p.mx||p.my)p.fa=Math.atan2(p.my,p.mx)}
    else{p.vx*=Math.max(0,1-2.2*dt);p.vy*=Math.max(0,1-2.2*dt)}
    p.x+=p.vx*dt;p.y+=p.vy*dt}
   for(let a=0;a<live.length;a++)for(let b=a+1;b<live.length;b++){const p=live[a],o=live[b];if((p.lv||0)!==(o.lv||0))continue;const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy);if(d<PR*2&&d>0){const k=(PR*2-d)/2,nx=dx/d,ny=dy/d;p.x+=nx*k;p.y+=ny*k;o.x-=nx*k;o.y-=ny*k;
     const rel=(p.vx-o.vx)*nx+(p.vy-o.vy)*ny;if(rel<0){const imp=-rel*(p.dv>0||o.dv>0?1.6:.9);p.vx+=nx*imp/2;p.vy+=ny*imp/2;o.vx-=nx*imp/2;o.vy-=ny*imp/2;if(p.dv>0&&o.stun<=0){o.stun=.4}if(o.dv>0&&p.stun<=0){p.stun=.4}}}}
   if(g.type==='race'){for(const p of live){p.x=clamp(p.x,PR,CW-PR);if(p.y>CL-PR){p.y=CL-PR;p.vy=Math.min(0,p.vy)}
     for(const o of g.ob){if(Math.abs(o.y-p.y)>300)continue;
      if(o.k==='spin'){const a=o.a0+o.w*t,h=o.L/2,c=Math.cos(a),s=Math.sin(a);const rx=p.x-o.x,ry=p.y-o.y;const along=clamp(rx*c+ry*s,-h,h);const qx=o.x+c*along,qy=o.y+s*along;const dx=p.x-qx,dy=p.y-qy,d=Math.hypot(dx,dy);
       if(d<PR+9){const nx=d?dx/d:-s,ny=d?dy/d:c;p.x=qx+nx*(PR+9);p.y=qy+ny*(PR+9);const tv=Math.abs(o.w*along);const k=280+tv*1.3;p.vx=nx*k;p.vy=ny*k;p.stun=.3;if(!p.bonk||now-p.bonk>400){p.bonk=now;A.fx(r,{k:'bonk',x:Math.round(p.x),y:Math.round(p.y)})}}
       const pd=Math.hypot(p.x-o.x,p.y-o.y);if(pd<PR+16){p.x=o.x+(p.x-o.x)/(pd||1)*(PR+16);p.y=o.y+(p.y-o.y)/(pd||1)*(PR+16)}}
      else if(o.k==='push'){const ox=o.cx+Math.sin(t*o.f+o.ph)*o.amp-o.w/2;const q=[ox,o.y-o.h/2,o.w,o.h];if(G.pushOut(p,PR,[q])){const v=Math.cos(t*o.f+o.ph)*o.f*o.amp;p.vx+=v*.8*dt*10;p.vy+=(p.y<o.y?-1:1)*60}}
      else if(o.k==='bump'){const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy);if(d<o.r+PR){const nx=dx/(d||1),ny=dy/(d||1);p.x=o.x+nx*(o.r+PR);p.y=o.y+ny*(o.r+PR);p.vx=nx*460;p.vy=ny*460;p.stun=.25;A.fx(r,{k:'boing',x:Math.round(o.x),y:Math.round(o.y)})}}
      else if(o.k==='wall'){G.pushOut(p,PR,[[o.x,o.y,o.w,o.h]])}}
     if(p.y<FIN){p.st=1;g.q++;A.fx(r,{k:'q',i:p.i,n:g.q});if(p.c||!p.bot)A.feed(r,'✅ '+p.name+' qualified ('+g.q+'/'+g.quota+')')}}
    if(g.q>=g.quota||t>110||![...r.pl.values()].some(p=>p.st===0))endRound(r,A)}
   else if(g.type==='tiles'){const ts=g.tl,N2=TN*TN;for(const p of live){p.x=clamp(p.x,PR*.6,TN*TS-PR*.6);p.y=clamp(p.y,PR*.6,TN*TS-PR*.6);const i=Math.floor(p.x/TS),j=Math.floor(p.y/TS);const k=(p.lv||0)*N2+j*TN+i;if(ts[k]===2&&p.dv<=0){if(!p.lv){p.lv=1;p.tg=null;p.vx*=.3;p.vy*=.3;A.fx(r,{k:'drop',i:p.i,x:Math.round(p.x),y:Math.round(p.y)});continue}out(r,p,A);continue}if(ts[k]===0&&p.dv<=0){ts[k]=1;g.tt[k]=t+1.6}}
    for(let k=0;k<ts.length;k++)if(ts[k]===1&&t>=g.tt[k])ts[k]=2;
    if(t>40&&r.t%8===0){const s=[];for(let k=N2;k<ts.length;k++)if(ts[k]===0)s.push(k);if(s.length){const k=s[Math.floor(R(0,s.length))];ts[k]=1;g.tt[k]=t+1}}
    const alive=[...r.pl.values()].filter(p=>p.st===0).length;if(alive<=g.quota||t>90){for(const p of r.pl.values())if(p.st===0)p.st=1;endRound(r,A)}}
   else if(g.type==='balls'){g.bT-=dt;if(g.bT<=0){g.bT=Math.max(.22,.8-t*.012);const side=Math.floor(R(0,4)),rad=R(45,82),sp=R(300,460)+t*4,o=R(60,BS-60);
     const b={i:g.bid++,r:Math.round(rad)};if(side===0){b.x=-rad;b.y=o;b.vx=sp;b.vy=0}else if(side===1){b.x=BS+rad;b.y=o;b.vx=-sp;b.vy=0}else if(side===2){b.y=-rad;b.x=o;b.vx=0;b.vy=sp}else{b.y=BS+rad;b.x=o;b.vx=0;b.vy=-sp}g.bl.push(b)}
    for(let k=g.bl.length-1;k>=0;k--){const b=g.bl[k];b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<-200||b.y<-200||b.x>BS+200||b.y>BS+200)g.bl.splice(k,1)}
    for(const p of live){for(const b of g.bl){const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy);if(d<b.r+PR){const nx=dx/(d||1),ny=dy/(d||1);p.x=b.x+nx*(b.r+PR);p.y=b.y+ny*(b.r+PR);const k2=480+Math.hypot(b.vx,b.vy)*.8;p.vx=nx*k2+b.vx*.5;p.vy=ny*k2+b.vy*.5;p.stun=.4;if(!p.bonk||now-p.bonk>400){p.bonk=now;A.fx(r,{k:'bonk',x:Math.round(p.x),y:Math.round(p.y)})}}}
     if((p.x<0||p.y<0||p.x>BS||p.y>BS)&&p.dv<=0)out(r,p,A)}
    const alive=[...r.pl.values()].filter(p=>p.st===0).length;if(alive<=g.quota||t>75){for(const p of r.pl.values())if(p.st===0)p.st=1;endRound(r,A)}}
   else{const pr=prad(t),bs=bars(t);for(const p of live){for(const a of bs){const c=Math.cos(a),s=Math.sin(a);const along=clamp(p.x*c+p.y*s,0,pr);const qx=c*along,qy=s*along,dx=p.x-qx,dy=p.y-qy,d=Math.hypot(dx,dy);
      if(d<PR+12){let nx=d?dx/d:-s,ny=d?dy/d:c;const sw=a>0?1:1;p.x=qx+nx*(PR+12);p.y=qy+ny*(PR+12);const k=330+along*.9;p.vx=nx*k+c*120;p.vy=ny*k+s*120;p.stun=.35;if(!p.bonk||now-p.bonk>400){p.bonk=now;A.fx(r,{k:'bonk',x:Math.round(p.x),y:Math.round(p.y)})}}}
     if(Math.hypot(p.x,p.y)>pr+PR*.4)out(r,p,A)}
    const alive=[...r.pl.values()].filter(p=>p.st===0);if(alive.length<=1){if(alive[0])alive[0].st=1;endRound(r,A)}}},
  devKill(r,A){for(const p of r.pl.values())if(p.bot&&p.st===0){p.god=false;out(r,p,A)}},
  devWin(r,me,A){for(const p of r.pl.values())if(p!==me&&p.st===0){p.god=false;out(r,p,A)}},
  timeUp(r,A){const alive=[...r.pl.values()].filter(p=>p.st<=1);return res(r,alive.length===1?alive[0]:null)},
  view(r,me){const g=r.G;if(!g||!g.type)return{};const o={rd:g.rd,ty:g.type,ph:g.ph,rt:Math.round(g.rt*1000),q:g.q,qu:g.quota,
    p:[...r.pl.values()].filter(p=>p.x!=null&&(p.st===0||(g.ph==='done'&&p.st===1))).map(p=>({i:p.i,x:Math.round(p.x),y:Math.round(p.y),c:p.col,n:p.name,st:p.st,dv:p.dv>0?1:0,s:p.stun>0?1:0,fa:G.r1(p.fa||-1.57),lv:p.lv||0,k:p.ck||''})),
    al:[...r.pl.values()].filter(p=>p.st===0).length,me:me?{st:me.st,sp:me.spec?1:0,lv:me.lv||0}:null};
   if(g.type==='tiles')o.tl=g.tl.join('');if(g.type==='balls')o.bl=g.bl.map(b=>({i:b.i,x:Math.round(b.x),y:Math.round(b.y),r:b.r}));if(g.type==='final'){o.pr=Math.round(prad(Math.max(0,g.rt)));o.ba=bars(Math.max(0,g.rt)).map(a=>Math.round(a*1000)/1000)}return o}};
 function segD(x,y,cx,cy,a,h){const c=Math.cos(a),s=Math.sin(a);const al=clamp((x-cx)*c+(y-cy)*s,-h,h);return Math.hypot(x-(cx+c*al),y-(cy+s*al))}
 function out(r,p,A){if(p.god){const g=r.G;p.vx=p.vy=0;p.stun=0;if(g.type==='race'){p.x=CW/2}else if(g.type==='tiles'){p.lv=0;const k=g.tl.findIndex((v,i)=>i<TN*TN&&v===0);if(k>=0){p.x=(k%TN+.5)*TS;p.y=(Math.floor(k/TN)+.5)*TS}}else if(g.type==='balls'){p.x=BS/2;p.y=BS/2}else{p.x=0;p.y=0}return}p.st=2;A.fx(r,{k:'fall',i:p.i,x:Math.round(p.x),y:Math.round(p.y)});if(!p.bot)A.feed(r,'💨 '+p.name+' is out')}
 function round(r,n,A){const g=r.G;const ps=[...r.pl.values()].filter(p=>p.st===0);const N=ps.length;g.rd=n;g.q=0;g.ph='intro';g.go=Date.now()+4000;g.rt=-4;
  if(n===1){g.type='race';g.ob=course();g.quota=clamp(Math.ceil(N*.6),1,Math.max(1,N-1));ps.forEach((p,k)=>{const row=Math.floor(k/7),col=k%7;p.x=CW/2+(col-3)*90+R(-8,8);p.y=CL-90-row*55})}
  else if(n===2&&(g.forceBalls||(!g.forceTiles&&Math.random()<.5))){g.type='balls';g.bl=[];g.bid=1;g.bT=1.5;g.quota=Math.max(1,Math.floor(N/2));ps.forEach((p,k)=>{const a=k/N*6.283;p.x=BS/2+Math.cos(a)*150;p.y=BS/2+Math.sin(a)*150})}
  else if(n===2){g.type='tiles';g.tl=new Array(2*TN*TN).fill(0);g.tt=new Array(2*TN*TN).fill(0);g.quota=Math.max(1,Math.floor(N/2));const cells=[];for(let i=1;i<TN-1;i+=2)for(let j=1;j<TN-1;j+=2)cells.push([i,j]);cells.sort(()=>Math.random()-.5);ps.forEach((p,k)=>{const c=cells[k%cells.length];p.x=(c[0]+.5)*TS;p.y=(c[1]+.5)*TS})}
  else{g.type='final';g.quota=1;ps.forEach((p,k)=>{const a=k/N*6.283+.3;p.x=Math.cos(a)*PRAD*.55;p.y=Math.sin(a)*PRAD*.55})}
  for(const p of ps){p.vx=p.vy=0;p.stun=0;p.dv=0;p.mx=p.my=0;p.lv=0;p.tg=null}
  g.lay={t:'wr',rd:n,ty:g.type,ob:g.ob,CW,CL,FIN,TN,TS,PRAD,BS,quota:g.quota,n:N};A.send(r,g.lay);A.feed(r,'Round '+n+': '+(n===1?'The Race':g.type==='balls'?'Ball Dodge':n===2?'Falling Tiles':'The Final')+' · '+(n===3?'last one standing wins':g.quota+' qualify'))}
 function endRound(r,A){const g=r.G;if(g.ph==='done')return;g.ph='done';g.next=Date.now()+3500;for(const p of r.pl.values())if(p.st===0){p.st=2}for(const p of r.pl.values())if(p.st===1)p.qd=g.rd;A.fx(r,{k:'end',rd:g.rd})}
 function finish(r,alive,A){const w=alive.length===1?alive[0]:null;if(w)A.feed(r,'👑 '+w.name+' wins the crown!');r.res=res(r,w)}
 function res(r,w){const rk=[...r.pl.values()].filter(p=>!p.spec).map(p=>({i:p.i,n:p.name,c:p.col,rq:p===w?3:Math.min(2,p.qd||0),w:p===w?1:0,b:p.bot?1:0}));
  for(const x of rk)x.sc=x.w?1000:x.rq*200;rk.sort((a,b)=>b.sc-a.sc);return{rk,win:w?w.name:''}}
 return G.make(X,S)};
