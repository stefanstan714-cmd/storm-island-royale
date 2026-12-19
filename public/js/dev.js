// play2d DEV MODE — only appears for admin accounts (the "admins" list in config.json).
// Games add cheats with DEV.add(label, fn) and DEV.toggle(label, getter, setter).
// Once any cheat is used, leaderboard submissions from this page are blocked so the boards stay fair.
(function(){
 const D=window.DEV={on:false,used:false,items:[],
  add(label,fn){D.items.push({label,fn});paint()},
  toggle(label,get,set){D.items.push({label,get,set});paint()},
  note(t){toast(t)}};
 const realFetch=window.fetch.bind(window);
 window.fetch=function(u,o){
  if(D.used&&typeof u==='string'&&u.indexOf('/api/hub/score')>=0)
   return Promise.resolve(new Response(JSON.stringify({err:'Dev mode was used, so this score was not saved'}),{status:200,headers:{'Content-Type':'application/json'}}));
  return realFetch(u,o)};
 const tok=()=>{try{return localStorage.getItem('sir_tok')||''}catch(e){return''}};
 let lastTok=null,btn=null,panel=null,tt=0;
 async function check(){const t=tok();if(t===lastTok)return;lastTok=t;
  let admin=false;if(t){try{const r=await (await realFetch('/api/me',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:'{}'})).json();admin=!!(r.user&&r.user.admin)}catch(e){}}
  D.on=admin;if(admin)build();if(btn)btn.style.display=admin?'':'none';if(!admin&&panel)panel.style.display='none'}
 function css(){const s=document.createElement('style');s.textContent=`
#devB{position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:9998;border:2px solid #7dff9a;background:rgba(10,20,15,.85);color:#7dff9a;font:900 12px Nunito,system-ui,sans-serif;border-radius:999px;padding:4px 12px;cursor:pointer;letter-spacing:.5px}
#devB.used{border-color:#ffb020;color:#ffb020}
#devP{position:fixed;left:50%;top:38px;transform:translateX(-50%);z-index:9999;background:rgba(10,14,24,.96);border:2px solid #7dff9a;border-radius:14px;padding:10px;width:min(320px,92vw);max-height:70vh;overflow:auto;display:none;font:800 13px Nunito,system-ui,sans-serif;color:#fff}
#devP h4{margin:0 0 4px;color:#7dff9a;font-size:14px}#devP p{margin:0 0 8px;font-size:11px;opacity:.75}
#devP button{display:block;width:100%;text-align:left;margin:4px 0;border:0;border-radius:9px;padding:8px 10px;background:rgba(255,255,255,.1);color:#fff;font:800 13px Nunito,system-ui,sans-serif;cursor:pointer}
#devP button.on{background:#2f8f4e}
#devT{position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:10000;background:#2f8f4e;color:#fff;font:900 13px Nunito,system-ui,sans-serif;border-radius:10px;padding:6px 12px;pointer-events:none;transition:opacity .3s;opacity:0}`;document.head.appendChild(s)}
 function build(){if(btn)return;css();
  btn=document.createElement('button');btn.id='devB';btn.textContent='🛠 DEV';
  panel=document.createElement('div');panel.id='devP';
  const t=document.createElement('div');t.id='devT';
  btn.onclick=e=>{e.stopPropagation();panel.style.display=panel.style.display==='block'?'none':'block';paint()};
  for(const ev of ['keydown','pointerdown','touchstart'])panel.addEventListener(ev,e=>e.stopPropagation());
  document.body.append(btn,panel,t);paint()}
 function paint(){if(!panel)return;panel.textContent='';
  const h=document.createElement('h4');h.textContent='Dev mode';const p=document.createElement('p');p.textContent=D.used?'Cheats used: scores from this session are not saved.':'Using a cheat stops this session\'s scores from being saved.';panel.append(h,p);
  if(!D.items.length){const n=document.createElement('p');n.textContent='No dev tools in this game yet.';panel.appendChild(n)}
  for(const it of D.items){const b=document.createElement('button');const on=it.get?!!it.get():false;b.textContent=(it.get?(on?'✅ ':'⬜ '):'▶ ')+it.label;if(on)b.classList.add('on');
   b.onclick=()=>{D.used=true;btn.classList.add('used');try{if(it.get)it.set(!it.get());else it.fn()}catch(e){console.error(e)}toast(it.label);paint()};panel.appendChild(b)}}
 function toast(m){const t=document.getElementById('devT');if(!t)return;t.textContent='🛠 '+m;t.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>t.style.opacity=0,1400)}
 const start=()=>{check();setInterval(check,3000);addEventListener('storage',check)};
 if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else start();
})();
