(()=>{'use strict';
const status=document.getElementById('status'),back=document.getElementById('back');
const show=(message,allowReturn=false)=>{status.textContent=message;back.hidden=!allowReturn;};
if(location.pathname!=='/app/google-callback.html') {show('Página no encontrada. Vuelve a Mi Mundo TEA. / Page not found. Return to Mi Mundo TEA.',true);return;}
const p=new URLSearchParams(location.search),state=p.get('state'),code=p.get('code'),cancel=p.has('error');
try{history.replaceState(null,'',location.pathname);}catch(_){}
if(!/^[a-f0-9]{64}$/.test(state||'')||(!cancel&&(!code||code.length>4096))){show('Solicitud inválida. Vuelve a Mi Mundo TEA. / Invalid request. Return to Mi Mundo TEA.',true);return;}
fetch('https://qvsnuhtvgaxbqvncrgzw.supabase.co/functions/v1/mimundotea',{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({action:'googleCallback',state,code,cancel}),cache:'no-store',credentials:'omit',redirect:'error'}).then(async r=>{const d=await r.json();if(r.ok&&d.ok&&!cancel){show('Google verificado. Vuelve a la pestaña o aplicación original de Mi Mundo TEA para continuar. / Google verified. Return to the original Mi Mundo TEA tab or app to continue.');}else{show('Acceso cancelado o no verificado. Vuelve a la aplicación original e inténtalo nuevamente. / Sign-in canceled or not verified. Return to the original app and try again.');}}).catch(()=>show('No se pudo conectar. Vuelve a la aplicación original e inténtalo nuevamente. / Connection failed. Return to the original app and try again.'));
})();