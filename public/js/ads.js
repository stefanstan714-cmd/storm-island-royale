// play2d ads — rewarded first, never during play.
// 1) Rewarded ads: the player chooses to watch, and always gets the reward even if no ad is available.
// 2) Side rails (wide screens) + one mobile banner: filled by Google when an AdSense ID is set in config.json,
//    otherwise filled by house ads for our own games, so the space is never dead or fake.
// 3) Ad breaks: OFF unless "adBreaks": true, and then only at a natural pause (match over / score saved).
// Rules: no ad in the first 2 minutes of a visit, 3 minutes between ads, only when the tab is visible.
(function(){
 if(window.P2D_ADS)return;
 const C=window.P2D_ADCFG||{};const on=/^ca-pub-\d+$/.test(C.c||'');
 const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};
 const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
 if(!ss.get('p2d_visit'))ss.set('p2d_visit',String(Date.now()));
 const FIRST=120000,GAP=180000;
 const A=window.P2D_ADS={enabled:on,house:!on,last:0,
  ok(){const now=Date.now();return on&&!document.hidden&&now-(+ss.get('p2d_visit')||now)>=FIRST&&now-(+ls.get('p2d_ad_last')||0)>=GAP},
  note(){ls.set('p2d_ad_last',String(Date.now()))},
  brk(name){if(!C.br||!A.ok())return; // ad breaks are OFF unless "adBreaks": true in config.json
   clearTimeout(A.t);A.t=setTimeout(()=>{if(!A.ok())return;A.note();
   try{window.adBreak({type:'next',name:name||'break',beforeAd(){A.mute(true)},afterAd(){A.mute(false)},adBreakDone(){A.mute(false)}})}catch(e){}},1500)},
  mute(v){const U=window.P2D_UI;if(!U)return;try{if(v){A.was=U.muted;if(!U.muted){U.muted=true;U.setMute&&U.setMute(true);U._tmp=1}}else if(U._tmp){U._tmp=0;U.setMute&&U.setMute(A.was||false)}}catch(e){}},

  // ---- rewarded: the only ad that interrupts, and only because the player asked for it ----
  // P2D_ADS.reward({name:'extra-life', label:'Watch an ad for an extra life'}, onReward)
  reward(opt,cb){
   if(typeof opt==='function'){cb=opt;opt={}}
   opt=opt||{};if(A.busy)return;A.busy=true;
   const done=got=>{A.busy=false;A.note();if(got)try{cb&&cb()}catch(e){}};
   A.mute(true);
   if(on&&window.adBreak){let shown=false;
    let bail=setTimeout(()=>{if(!shown){A.mute(false);A.fallback(opt,done)}},2500);
    try{window.adBreak({type:'reward',name:opt.name||'reward',
      beforeReward(show){shown=true;clearTimeout(bail);A.panel(opt,()=>{try{show()}catch(e){A.mute(false);done(true)}})},
      adDismissed(){A.mute(false);done(false)},
      adViewed(){A.mute(false);done(true)},
      adBreakDone(p){clearTimeout(bail);if(!shown){A.mute(false);A.fallback(opt,done)}}})}
    catch(e){clearTimeout(bail);A.mute(false);A.fallback(opt,done)}
   }else A.fallback(opt,done);
  },
  // No ad network, or nothing to show: a short house message, then the reward. The player is never cheated.
  fallback(opt,done){
   const g=A.pick();const box=A.box();
   box.innerHTML='<div class="p2dad-card"><small>House ad · play2d</small>'+
    (g?'<a href="/game/'+g.id+'" target="_top"><img src="'+g.thumb+'" alt=""><b>'+A.esc(g.title)+'</b><span>'+A.esc(g.short||'')+'</span></a>':'<b>Thanks for playing play2d</b>')+
    '<i class="p2dad-bar"><u></u></i><p>Your reward unlocks in <b class="p2dad-n">5</b>s</p></div>';
   let n=5;const nEl=box.querySelector('.p2dad-n');
   const t=setInterval(()=>{n--;if(nEl)nEl.textContent=n;if(n<=0){clearInterval(t);box.remove();A.mute(false);done(true)}},1000);
  },
  // A tiny "your reward is coming" card while Google loads its rewarded ad.
  panel(opt,show){const box=A.box();box.innerHTML='<div class="p2dad-card"><small>Rewarded ad</small><b>'+A.esc(opt.label||'Watch a short ad')+'</b><p>Starting…</p></div>';
   setTimeout(()=>{box.remove();show()},700)},
  box(){let b=document.getElementById('p2dad');if(b)b.remove();
   b=document.createElement('div');b.id='p2dad';document.body.appendChild(b);A.css();return b},
  esc(t){return String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))},
  games:[],pick(){const g=A.games;if(!g.length)return null;
   const here=location.pathname.replace(/^\/(play|game)\//,'').replace(/\/$/,'');
   const list=g.filter(x=>x.id!==here);return (list.length?list:g)[Math.floor(Math.random()*(list.length||g.length))]},
  css(){if(document.getElementById('p2dad-css'))return;const s=document.createElement('style');s.id='p2dad-css';
   s.textContent='#p2dad{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(5,8,20,.82);backdrop-filter:blur(3px);font-family:Nunito,system-ui,sans-serif;color:#fff}'+
   '.p2dad-card{width:min(340px,86vw);background:#141a33;border:1px solid #2b3560;border-radius:16px;padding:16px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.5)}'+
   '.p2dad-card small{display:block;font:800 10px Nunito,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.5;margin-bottom:10px}'+
   '.p2dad-card a{display:block;color:inherit;text-decoration:none}.p2dad-card img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;display:block;margin-bottom:8px}'+
   '.p2dad-card b{display:block;font-size:17px;font-weight:900}.p2dad-card span{display:block;font-size:13px;opacity:.72;margin-top:2px;line-height:1.35}'+
   '.p2dad-bar{display:block;height:4px;border-radius:99px;background:#2b3560;margin:12px 0 8px;overflow:hidden}.p2dad-bar u{display:block;height:100%;width:0;background:linear-gradient(90deg,#5b7cff,#8f5bff);animation:p2dadb 5s linear forwards}'+
   '@keyframes p2dadb{to{width:100%}}.p2dad-card p{margin:0;font-size:13px;opacity:.75}';
   document.head.appendChild(s)}
 };
 if(on&&!window.adBreak){window.adsbygoogle=window.adsbygoogle||[];window.adBreak=window.adConfig=function(o){window.adsbygoogle.push(o)};try{window.adConfig({preloadAdBreaks:'on',sound:'on'})}catch(e){}}
 // our own games, for house ads
 try{fetch('/api/hub/games',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(r=>r.json()).then(r=>{A.games=(r.games||[]).map(g=>({id:g.id,title:g.title,thumb:g.thumb,short:g.short}))}).catch(()=>{})}catch(e){}
 addEventListener('p2d:break',e=>A.brk(e.detail||'round'));
 const F=window.fetch;if(F)window.fetch=function(u,o){try{if(typeof u==='string'&&u.indexOf('/api/hub/score')>=0&&o&&o.method==='POST')A.brk('score')}catch(e){}return F.apply(this,arguments)};
})();
