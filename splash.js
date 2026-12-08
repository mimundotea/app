/* R70.27 – shared local splash. All platforms: 3000 ms visual minimum; operations unchanged; reduced motion bypasses minimum. */
(()=>{'use strict';
 if(window.MMTSplash)return;
 const script=document.currentScript, mode=script?.dataset.mode||'app';
 const root=document.createElement('div');root.id='mmtOrbitalSplash';root.setAttribute('aria-hidden','true');
 const logo='./logo-mimundo-r57.png';
 root.innerHTML=`<div class="mmt-stage"><div class="mmt-halo"></div><div class="mmt-wave"></div><div class="mmt-wave"></div>
 <div class="mmt-rings"><svg viewBox="0 0 400 400" aria-hidden="true"><defs><linearGradient id="mmtWater" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e9ffff" stop-opacity=".3"/><stop offset=".24" stop-color="#8dd5e5"/><stop offset=".55" stop-color="#25899f"/><stop offset=".8" stop-color="#91dfed"/><stop offset="1" stop-color="#e9ffff" stop-opacity=".3"/></linearGradient><linearGradient id="mmtLight" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#f7ffff"/><stop offset=".5" stop-color="#c2edf2"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient></defs>
 <path d="M200 37 C287 29 350 99 357 181 C366 272 301 356 211 361 C120 365 43 307 40 215 C37 133 88 60 163 42 C181 36 193 35 200 37Z" fill="none" stroke="#468fa5" stroke-opacity=".15" stroke-width="16"/>
 <path d="M200 37 C287 29 350 99 357 181 C366 272 301 356 211 361 C120 365 43 307 40 215 C37 133 88 60 163 42 C181 36 193 35 200 37Z" fill="none" stroke="url(#mmtWater)" stroke-width="8" stroke-linecap="round"/>
 <path d="M70 104 C103 44 188 18 257 43 C326 67 367 132 358 204 M330 293 C290 352 218 375 149 353 C90 335 49 285 43 228" fill="none" stroke="url(#mmtLight)" stroke-width="2.6" stroke-linecap="round"/>
 <path d="M57 151 Q26 197 53 251 M318 94 Q354 116 365 153 M286 344 Q321 337 344 310" fill="none" stroke="#359eb6" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/>
 <circle cx="200" cy="200" r="183" fill="none" stroke="#78aeba" stroke-opacity=".32" stroke-width="1" stroke-dasharray="2 17"/></svg></div>
 <div class="mmt-rings mmt-rings-secondary"><svg viewBox="0 0 400 400" aria-hidden="true"><ellipse cx="200" cy="200" rx="183" ry="149" transform="rotate(28 200 200)" fill="none" stroke="#6cb4c7" stroke-opacity=".44" stroke-width="1.5"/><ellipse cx="200" cy="200" rx="181" ry="144" transform="rotate(-38 200 200)" fill="none" stroke="#90cfd8" stroke-opacity=".55" stroke-width="2"/><path d="M42 198 C36 99 153 45 242 58 C291 66 343 104 360 153 M358 245 C340 319 249 353 169 340 C108 330 68 296 47 251" fill="none" stroke="#238ba4" stroke-width="2.4" stroke-opacity=".6" stroke-linecap="round"/></svg></div>
 <div class="mmt-flow"><svg viewBox="0 0 400 400" aria-hidden="true"><defs><linearGradient id="mmtFlow" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#43b6cb" stop-opacity="0"/><stop offset=".65" stop-color="#279bb6" stop-opacity=".9"/><stop offset="1" stop-color="#e8ffff"/></linearGradient></defs><path d="M34 186 Q29 101 106 47 Q141 24 175 23 M366 219 Q369 295 300 344 Q272 364 238 375" fill="none" stroke="url(#mmtFlow)" stroke-width="4.5" stroke-linecap="round"/><path d="M44 249 Q59 305 119 337 M357 153 Q340 100 286 67" fill="none" stroke="#3e9bb6" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/><circle cx="175" cy="23" r="3.5" fill="#56b6cb"/><circle cx="238" cy="375" r="3" fill="#56b6cb"/></svg></div>
 <div class="mmt-sparks"><svg viewBox="0 0 400 400" fill="#218aa5" aria-hidden="true"><circle cx="72" cy="77" r="2.6"/><circle cx="314" cy="68" r="2"/><circle cx="365" cy="248" r="2.7"/><circle cx="113" cy="350" r="2"/><circle cx="39" cy="239" r="1.7"/><circle cx="260" cy="28" r="1.8"/><circle cx="297" cy="354" r="1.7"/></svg></div>
 <div class="mmt-logo-motion"><img class="mmt-logo" src="${logo}" alt="" width="379" height="450" decoding="async"></div></div>`;
 const progress=document.createElement('span');progress.className='mmt-progress';
 const mark=document.createElement('span');mark.className='mmt-progress-mark';
 const label=document.createElement('span');progress.append(mark,label);root.append(progress);
 const status=document.createElement('span');status.className='mmt-splash-sr';status.setAttribute('role','status');status.setAttribute('aria-live','polite');document.body.append(root,status);
 const nativeBoot=mode==='app'&&window.AndroidVoice?.nativeOrbitalSplash?.()===true;
 const nativeLogin=nativeBoot&&typeof window.AndroidVoice?.loginSplashBegin==='function'&&typeof window.AndroidVoice?.loginSplashEnd==='function'&&typeof window.AndroidVoice?.loginSplashPainted==='function';
 let loginCount=0,loginActive=false,loginId=0,loginStarted=0,loginTimer=0,nativePainted=false,paintPoll=0,paintPromise=Promise.resolve();
 let boot=!nativeBoot,bootTimer=0,finishTimer=0,delay=0,visible=false,serial=0;const pending=new Set();
 let bootStarted=null, profileStill=false; const minBoot=Math.max(0,Math.min(3000,Number(script?.dataset.minBoot ?? 3000)||0));
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let bootReady=false;
 const reduced=()=>!!motion?.matches;
 const applyStill=()=>{
  root.classList.toggle('mmt-still',reduced());
  root.classList.toggle('mmt-soft-progress',profileStill);
 };
 const updateStatus=()=>{
  const message=spanish()?'Cargando…':'Loading…';
  if(label.textContent!==message)label.textContent=message;
  if(status.textContent!==message)status.textContent=message;
 };
 const spanish=()=>!document.documentElement.lang.toLowerCase().startsWith('en');
 function inTopLayer(){if(typeof root.showPopover==='function'){if(!root.hasAttribute('popover'))root.setAttribute('popover','manual');try{if(!root.matches(':popover-open'))root.showPopover();return;}catch(_){root.removeAttribute('popover');}}const dialogs=[...document.querySelectorAll('dialog[open]')];const parent=dialogs[dialogs.length-1]||document.body;if(root.parentNode!==parent)parent.append(root);}
 function paint(){const active=boot||(!nativePainted&&loginActive)||(!loginActive&&pending.size>0);clearTimeout(delay);delay=0;if(!active){visible=false;root.classList.remove('mmt-visible');status.textContent='';const epoch=++serial;setTimeout(()=>{if(epoch!==serial||visible)return;try{if(root.matches(':popover-open'))root.hidePopover();}catch(_){}if(root.parentNode!==document.body)document.body.append(root);},190);return;}
  root.classList.toggle('mmt-boot',boot);root.classList.toggle('mmt-login',loginActive&&!nativePainted);root.classList.toggle('mmt-operation',!boot&&!loginActive);applyStill();
  const show=()=>{if(!boot&&!pending.size&&!loginActive)return;serial++;inTopLayer();visible=true;root.classList.add('mmt-visible');updateStatus();};
  if(boot||visible||loginActive)show();else delay=setTimeout(show,180);
 }
 function begin(){const id=Symbol();pending.add(id);paint();let ended=false;return()=>{if(ended)return;ended=true;pending.delete(id);paint();};}
 function beginLogin(){
  clearTimeout(loginTimer);loginCount++;
  if(!loginActive){loginActive=true;loginStarted=performance.now();loginId++;nativePainted=false;
   const id=loginId;clearInterval(paintPoll);
   if(nativeLogin){try{window.AndroidVoice.loginSplashBegin(id);}catch(_){}
    paintPoll=setInterval(()=>{if(!loginActive||id!==loginId){clearInterval(paintPoll);return;}try{if(window.AndroidVoice.loginSplashPainted(id)){nativePainted=true;clearInterval(paintPoll);paint();}}catch(_){}},40);
   }
   paintPromise=new Promise(resolve=>{let done=false;const ready=()=>{if(!done){done=true;resolve();}};requestAnimationFrame(()=>requestAnimationFrame(ready));setTimeout(ready,250);});
  }
  paint();let ended=false;
  const end=()=>{if(ended)return;ended=true;if(loginCount===0)return;loginCount--;if(loginCount)return;
   const finish=()=>{if(loginCount||!loginActive)return;if(nativeLogin)try{window.AndroidVoice.loginSplashEnd(loginId);}catch(_){}clearInterval(paintPoll);loginActive=false;nativePainted=false;paint();};
   if(nativePainted||reduced())finish();else loginTimer=setTimeout(finish,Math.max(0,3000-(performance.now()-loginStarted)));
  };end.painted=paintPromise;return end;
 }
 function track(p){const end=begin();return Promise.resolve(p).finally(end);}
 function ready(){if(!boot)return;bootReady=true;clearTimeout(finishTimer);
  if(!reduced()&&bootStarted===null)return;
  const remaining=reduced()?0:Math.max(0,minBoot-(performance.now()-bootStarted));
  if(remaining>0){finishTimer=setTimeout(ready,Math.ceil(remaining));return;}
  boot=false;clearTimeout(bootTimer);paint();
 }
 const onMotion=()=>{applyStill();if(boot&&bootReady&&reduced())ready();};
 if(motion?.addEventListener)motion.addEventListener('change',onMotion);else motion?.addListener?.(onMotion);
 window.MMTSplash=Object.freeze({begin,beginLogin,track,ready,setStill(value){profileStill=!!value;onMotion();if(visible)updateStatus();}});
 // A failed script must never leave a permanent splash over the interface.
 if(boot)bootTimer=setTimeout(()=>{if(bootStarted===null)bootStarted=performance.now()-minBoot;ready();},20000);paint();
 // Give the mobile compositor a real visible frame before timing the intro.
 const startClock=()=>{if(bootStarted!==null||!boot)return;bootStarted=performance.now();if(bootReady)ready();};
 requestAnimationFrame(()=>requestAnimationFrame(startClock));
 setTimeout(startClock,1200);
 if(mode!=='app')document.addEventListener('DOMContentLoaded',ready,{once:true});
 window.addEventListener('pagehide',()=>{boot=false;clearTimeout(bootTimer);clearTimeout(finishTimer);pending.clear();clearTimeout(loginTimer);clearInterval(paintPoll);if(nativeLogin&&loginActive)window.AndroidVoice.loginSplashEnd(loginId);loginActive=false;loginCount=0;paint();});
})();
