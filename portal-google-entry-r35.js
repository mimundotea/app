/* R70.35: web-only entry; reuse the existing Google flow and saved-session restore. */
(()=>{'use strict';
const url=new URL(location.href);if(url.searchParams.get('entrada')!=='google')return;
// The existing same-tab OAuth code only supports these official web URLs.
if(location.origin!=='https://mimundotea.github.io'||!['/app/app.html','/app/aplicacion/','/app/aplicacion/index.html'].includes(location.pathname))return;
if(typeof r724Start!=='function'||typeof r51Restoring==='undefined')return;
url.searchParams.delete('entrada');try{history.replaceState(history.state,'',url.href)}catch(_){return;}
// Never replace a current/pending session, nor start an extra transaction after callback.
if(r51Restoring||r42Session||r724Flow||r42Busy)return;
const btn=document.getElementById('r724Google');if(btn&&!btn.disabled)void r724Start();
})();
