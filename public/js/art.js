/* play2d art kit — shared canvas materials and lighting.
   The point is that games stop being flat rectangles: everything here adds
   grain, bevels, gradients or depth. Patterns are rendered once into offscreen
   canvases and reused, so using them costs about the same as a fillRect. */
(function(){
if(window.ART)return;
var cache={};
function key(){return Array.prototype.join.call(arguments,'|')}
function off(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function rnd(s){var x=Math.sin(s*9311.7)*43758.5453;return x-Math.floor(x)}

var ART={
 /* ---------- fills you can set as ctx.fillStyle ---------- */

 /* fine film grain, tiled. alpha 0.02-0.06 is plenty. */
 grain:function(ctx,alpha,size){
  alpha=alpha||0.04;size=size||128;
  var k=key('grain',alpha,size);
  if(!cache[k]){
   var c=off(size,size),x=c.getContext('2d'),d=x.createImageData(size,size);
   for(var i=0;i<d.data.length;i+=4){
    var v=(Math.random()*255)|0;
    d.data[i]=d.data[i+1]=d.data[i+2]=v;
    d.data[i+3]=(alpha*255)|0}
   x.putImageData(d,0,0);cache[k]=c}
  return ctx.createPattern(cache[k],'repeat')},

 /* wood: planks with grain lines and knots */
 wood:function(ctx,base,dark,w,h){
  w=w||64;h=h||64;
  var k=key('wood',base,dark,w,h);
  if(!cache[k]){
   var c=off(w,h),x=c.getContext('2d');
   x.fillStyle=base;x.fillRect(0,0,w,h);
   for(var i=0;i<26;i++){
    var y=rnd(i*3.7)*h;
    x.strokeStyle=dark;x.globalAlpha=0.08+rnd(i*5.1)*0.14;
    x.lineWidth=0.6+rnd(i*7.3)*1.5;
    x.beginPath();x.moveTo(0,y);
    for(var xx=0;xx<=w;xx+=8)x.lineTo(xx,y+Math.sin(xx/9+i)*1.9);
    x.stroke()}
   x.globalAlpha=1;
   cache[k]=c}
  return ctx.createPattern(cache[k],'repeat')},

 /* brushed metal: fine horizontal streaks */
 metal:function(ctx,base,light,w,h){
  w=w||64;h=h||64;
  var k=key('metal',base,light,w,h);
  if(!cache[k]){
   var c=off(w,h),x=c.getContext('2d');
   x.fillStyle=base;x.fillRect(0,0,w,h);
   for(var i=0;i<h;i++){
    x.globalAlpha=rnd(i*2.3)*0.12;
    x.fillStyle=light;x.fillRect(0,i,w,1)}
   x.globalAlpha=1;cache[k]=c}
  return ctx.createPattern(cache[k],'repeat')},

 /* stone / concrete: mottled speckle */
 stone:function(ctx,base,dark,light,w,h){
  w=w||72;h=h||72;
  var k=key('stone',base,dark,light,w,h);
  if(!cache[k]){
   var c=off(w,h),x=c.getContext('2d');
   x.fillStyle=base;x.fillRect(0,0,w,h);
   for(var i=0;i<150;i++){
    x.fillStyle=rnd(i*1.7)>0.5?dark:light;
    x.globalAlpha=0.05+rnd(i*3.1)*0.18;
    var r=0.7+rnd(i*5.9)*2.4;
    x.beginPath();x.arc(rnd(i*2.1)*w,rnd(i*4.3)*h,r,0,6.2832);x.fill()}
   x.globalAlpha=1;cache[k]=c}
  return ctx.createPattern(cache[k],'repeat')},

 /* diagonal hazard / fabric hatching */
 hatch:function(ctx,col,gap,wdt,ang){
  gap=gap||10;wdt=wdt||4;
  var k=key('hatch',col,gap,wdt,ang);
  if(!cache[k]){
   var c=off(gap,gap),x=c.getContext('2d');
   x.strokeStyle=col;x.lineWidth=wdt;
   x.beginPath();x.moveTo(-gap,gap);x.lineTo(gap,-gap);
   x.moveTo(0,gap*2);x.lineTo(gap*2,0);x.stroke();
   cache[k]=c}
  return ctx.createPattern(cache[k],'repeat')},

 /* ---------- shapes with material ---------- */

 /* a panel with a lit top edge, shaded bottom and a dark outline:
    the single biggest difference between "rectangle" and "object" */
 panel:function(ctx,x,y,w,h,r,top,bot,edge,lip){
  r=r==null?6:r;lip=lip==null?Math.min(6,h*0.26):lip;
  var g=ctx.createLinearGradient(0,y,0,y+h);
  g.addColorStop(0,top);g.addColorStop(1,bot);
  ctx.save();
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  ctx.fillStyle=g;ctx.fill();
  ctx.clip();
  ctx.fillStyle='rgba(255,255,255,.26)';ctx.fillRect(x,y,w,Math.max(2,lip*0.45));
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(x,y+h-lip*0.6,w,lip*0.6);
  ctx.restore();
  if(edge!==null){
   ctx.strokeStyle=edge||'rgba(0,0,0,.45)';ctx.lineWidth=2;
   ctx.beginPath();ctx.roundRect(x+1,y+1,w-2,h-2,r);ctx.stroke()}},

 /* soft contact shadow under something */
 drop:function(ctx,x,y,w,h,blur,alpha){
  ctx.save();
  ctx.fillStyle='rgba(0,0,0,'+(alpha==null?0.34:alpha)+')';
  ctx.filter='blur('+(blur||6)+'px)';
  ctx.beginPath();ctx.ellipse(x+w/2,y+h,w*0.46,Math.max(3,h*0.18),0,0,6.2832);
  ctx.fill();ctx.restore()},

 /* radial glow, for lights, pickups and impacts */
 glow:function(ctx,x,y,r,col,inner){
  var g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);
  g.addColorStop(inner==null?0.42:inner,col.replace(/[\d.]+\)$/,'0.30)'));
  g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,6.2832);ctx.fill()},

 /* ---------- whole-scene lighting ---------- */

 vignette:function(ctx,w,h,strength){
  var k=key('vig',w,h,strength);
  var g=ctx.createRadialGradient(w/2,h*0.46,Math.min(w,h)*0.26,w/2,h*0.5,Math.max(w,h)*0.78);
  g.addColorStop(0,'rgba(0,0,0,0)');
  g.addColorStop(1,'rgba(0,0,0,'+(strength==null?0.45:strength)+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)},

 /* a light sweep from the top, as if the scene is lit from above */
 toplight:function(ctx,w,h,col,strength){
  var g=ctx.createLinearGradient(0,0,0,h);
  g.addColorStop(0,(col||'rgba(255,245,220,')+(strength==null?0.14:strength)+')');
  g.addColorStop(0.55,(col||'rgba(255,245,220,')+'0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)},

 /* parallax starfield. t scrolls it; layers move at different speeds */
 stars:function(ctx,w,h,t,seed,layers){
  layers=layers||3;seed=seed||1;
  for(var L=0;L<layers;L++){
   var n=40+L*34,sp=0.06+L*0.1,sz=0.7+L*0.75,a=0.3+L*0.22;
   ctx.fillStyle='rgba(200,220,255,'+a+')';
   for(var i=0;i<n;i++){
    var s=seed*97+L*311+i*17;
    var x=(rnd(s)*w+t*sp*40)%w;
    var y=(rnd(s*1.7)*h+t*sp*8)%h;
    ctx.fillRect(x,y,sz,sz)}}},

 /* layered hills / skyline, back to front */
 ridges:function(ctx,w,h,t,cols,base){
  for(var L=0;L<cols.length;L++){
   var amp=16+L*14,per=220-L*52,sp=(L+1)*0.05,y0=base+L*((h-base)*0.16);
   ctx.fillStyle=cols[L];ctx.beginPath();ctx.moveTo(0,h);
   for(var x=0;x<=w;x+=10){
    var yy=y0+Math.sin((x+t*sp*120)/per*6.2832+L)*amp
            +Math.sin((x+t*sp*60)/(per*0.42)*6.2832)*amp*0.35;
    ctx.lineTo(x,yy)}
   ctx.lineTo(w,h);ctx.closePath();ctx.fill()}},

 /* tiled floor with grout lines and a little per-tile shade variation */
 tiles:function(ctx,x,y,w,h,size,base,grout,seed){
  size=size||48;seed=seed||1;
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.fillStyle=base;ctx.fillRect(x,y,w,h);
  var c0=Math.floor(x/size),c1=Math.ceil((x+w)/size);
  var r0=Math.floor(y/size),r1=Math.ceil((y+h)/size);
  for(var r=r0;r<r1;r++)for(var c=c0;c<c1;c++){
   var v=rnd(seed+r*73.1+c*31.7);
   ctx.fillStyle='rgba(255,255,255,'+(v*0.05).toFixed(3)+')';
   ctx.fillRect(c*size,r*size,size,size);
   if(v>0.86){ctx.fillStyle='rgba(0,0,0,.05)';ctx.fillRect(c*size,r*size,size,size)}}
  ctx.strokeStyle=grout||'rgba(0,0,0,.22)';ctx.lineWidth=1.5;
  ctx.beginPath();
  for(var cc=c0;cc<=c1;cc++){ctx.moveTo(cc*size,y);ctx.lineTo(cc*size,y+h)}
  for(var rr=r0;rr<=r1;rr++){ctx.moveTo(x,rr*size);ctx.lineTo(x+w,rr*size)}
  ctx.stroke();ctx.restore()},

 /* text with an outline, so HUD numbers read on any background */
 text:function(ctx,s,x,y,font,fill,edge,lw){
  ctx.font=font;ctx.textAlign=ctx.textAlign||'center';
  ctx.lineWidth=lw||4;ctx.strokeStyle=edge||'rgba(0,0,0,.75)';
  ctx.lineJoin='round';ctx.strokeText(s,x,y);
  ctx.fillStyle=fill;ctx.fillText(s,x,y)}
};
window.ART=ART;
})();
