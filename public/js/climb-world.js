// Sky Climb world: the same tower for everyone (fixed seed). Shared by the browser and the server (online bots).
(function(root){
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const PX=10;  // pixels per metre
const ZONES=[{to:150,n:'City Rooftops',sky:['#7ec8ff','#cfeaff']},{to:400,n:'Junk Heap',sky:['#6fb3f2','#bfe0ff']},{to:700,n:'Cloud Kingdom',sky:['#8aa6ff','#ffd9c2']},{to:1000,n:'Floating Islands',sky:['#ff9a7a','#ffd38a']},{to:1300,n:'Edge of Space',sky:['#1a1446','#4a2f8a']},{to:1e9,n:'The Top',sky:['#05051a','#1a1446']}];
const TOP=1400,G=1800,JV=700,RUN=290;
const zoneOf=m=>ZONES.findIndex(z=>m<z.to);
function maxReach(dy){const d=JV*JV-2*G*dy;if(d<=0)return 0;const t=(JV+Math.sqrt(d))/G;return RUN*t}
function genWorld(){const R=rng(20261204);const plats=[{x:-700,y:0,w:1400,h:40,k:'ground',z:0}];
 let x=0,y=0,w=160,i=0,lastBounce=false,check=0,dx;
 while(-y/PX<TOP-10){const m=-y/PX,z=zoneOf(m),hard=Math.min(1,m/1300);
  let type='plain';const r=R();
  if(r<.12+hard*.08&&m>40)type='move';else if(r<.2+hard*.1&&m>80)type='crumble';else if(r<.27+hard*.1&&m>60)type='bounce';else if(r<.33+hard*.1&&z>=2&&z<=3&&m>500)type='ice';
  const dy=lastBounce?R()*90+190:(type==='bounce'?R()*35+65:R()*(30+hard*25)+65);
  const nw=Math.max(54,(type==='move'?110:150)-hard*70-R()*40);
  const reach=maxReach(Math.min(dy,lastBounce?120:dy))*(.62-hard*.08);
  let gap=R()*reach,dir=R()<.5?-1:1;if(Math.abs(x)>520)dir=-Math.sign(x);
  let nx=x+dir*(w/2+nw/2+gap*.9);if(Math.abs(dx=nx-x)<20)nx+=dir*40;
  y-=dy;x=nx;w=nw;i++;lastBounce=type==='bounce';
  const p={x:x-w/2,y,w,h:type==='bounce'?16:18,k:type,z,i};
  if(type==='move'){p.ax=x-w/2;p.amp=60+R()*80;p.sp=.6+R()*.6;p.ph=R()*6.28}
  plats.push(p);
  if(z>check&&type==='plain'){check=z;p.flag=true}
  if(R()<.45){const side=R()<.5?-1:1;plats.push({x:x+side*(220+R()*160)-40,y:y+R()*60-30,w:60+R()*60,h:16,k:'plain',z,deco:true})}}
 plats.push({x:x-80,y:y-90,w:160,h:24,k:'top',z:5});
 plats.forEach((p,n)=>p.n=n);  // index in the array (used online to ride moving platforms)
 return plats}
const W={PX,ZONES,TOP,G,JV,RUN,zoneOf,genWorld,rng};
if(typeof module!=='undefined'&&module.exports)module.exports=W;else root.ClimbWorld=W;
})(this);
