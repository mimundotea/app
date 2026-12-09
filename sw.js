/* Mi Mundo TEA — R70.43: carga bajo demanda, control de solicitudes y HTTP 429.
   No cambia autenticación, datos de usuarios ni la Edge Function. */
const CACHE='mimundo-github-r70.43-demand';
const PREVIOUS='mimundo-github-r70.42-child-sheets';
const MAX_PARALLEL=4;
const RECENT_MS=60000;
const scope=new URL(self.registration.scope);
const cooldownKey=new URL('__mmt_local_rate_limit__',scope).href;
let blockedUntil=0, running=0, loadedCooldown=null, cooldownWrite=Promise.resolve();
const queue=[], inflight=new Map(), recent=new Map();

function openCache(name=CACHE){return caches.open(name).catch(()=>null);}
async function readCache(req,name=CACHE){
  const c=await openCache(name);
  try{return c?await c.match(req):undefined;}catch(_){return undefined;}
}
async function writeCache(req,res){
  const c=await openCache();
  try{if(c)await c.put(req,res);}catch(_){/* Storage pressure must not break the app. */}
}
function loadCooldown(){
  if(!loadedCooldown)loadedCooldown=(async()=>{
    try{const r=await readCache(cooldownKey);if(r)blockedUntil=Math.max(blockedUntil,Number(await r.text())||0);}catch(_){}
  })();
  return loadedCooldown;
}
function waitMs(res){
  const v=res.headers.get('Retry-After');
  let duration=60000;
  if(v&&/^\d+$/.test(v.trim()))duration=Number(v)*1000;
  else if(v&&Number.isFinite(Date.parse(v)))duration=Date.parse(v)-Date.now();
  return Number.isFinite(duration)?Math.max(30000,duration):60000;
}
async function setCooldown(res){
  blockedUntil=Math.max(blockedUntil,Date.now()+waitMs(res));
  cooldownWrite=cooldownWrite.then(()=>writeCache(cooldownKey,new Response(String(blockedUntil))));
  await cooldownWrite;
}
function limited(){
  const sec=Math.max(1,Math.ceil((blockedUntil-Date.now())/1000));
  return new Response('Mi Mundo TEA: limite temporal de solicitudes. Vuelve a intentarlo en '+sec+' segundos. / Temporary rate limit.',{
    status:429,headers:{'Content-Type':'text/plain; charset=utf-8','Retry-After':String(sec),'Cache-Control':'no-store'}
  });
}
function pump(){
  while(running<MAX_PARALLEL&&queue.length){
    const job=queue.shift();running++;
    Promise.resolve().then(job.fn).then(job.resolve,job.reject).finally(()=>{running--;pump();});
  }
}
function schedule(fn){return new Promise((resolve,reject)=>{queue.push({fn,resolve,reject});pump();});}
function isMedia(path){return /^(?:media-[a-f0-9]+\.(?:jpg|jpeg|png|webp|gif|svg)|pic-[\w-]+\.png|voice-en-mobile\/[a-f0-9]+\.mp3)$/i.test(path);}
function isVersioned(url,path){return /\.(?:js|css)$/i.test(path)&&url.searchParams.has('r')&&[...url.searchParams.keys()].every(k=>k==='r');}
function navFallback(url){
  const path=url.pathname.slice(scope.pathname.length);
  if(path===''||path==='index.html')return new URL('index.html',scope).href;
  if(path==='app.html')return new URL('app.html',scope).href;
  return null;
}
async function cachedFallback(req,url){
  const hit=await readCache(req)||await readCache(req,PREVIOUS);
  if(hit)return hit;
  if(req.mode==='navigate'){
    const canonical=navFallback(url);
    if(canonical){
      return await readCache(canonical)||await readCache(canonical,PREVIOUS)||
        (canonical.endsWith('/app.html')?await readCache(new URL('app.html?r=70.32-google-english-loader',scope).href,PREVIOUS):undefined);
    }
  }
}
function mayCache(req,res){
  // Only complete, public static resources from the same site.
  return res.status===200&&!res.redirected&&res.type!=='opaque'&&res.type!=='opaqueredirect'&&
    !/\b(?:no-store|private)\b/i.test(res.headers.get('Cache-Control')||'')&&
    res.headers.get('Vary')!=='*'&&
    (!res.url||new URL(res.url).origin===scope.origin);
}
function markRecent(key){
  recent.set(key,Date.now());
  if(recent.size>512)recent.delete(recent.keys().next().value);
}

self.addEventListener('install',event=>{
  // Zero requests at installation: no bulk prefetch and no forced reloads.
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  try{
    const keys=await caches.keys();
    // Retain the previous version for offline recovery and reuse of downloaded audio/images.
    await Promise.all(keys.filter(k=>k.startsWith('mimundo-github-')&&k!==CACHE&&k!==PREVIOUS).map(k=>caches.delete(k)));
  }catch(_){}
  await self.clients.claim();
})()));

async function load(req,url,path){
  const key=req.url,media=isMedia(path),versioned=isVersioned(url,path);
  const hit=await readCache(req);
  if(hit&&(media||versioned||Date.now()-(recent.get(key)||0)<RECENT_MS))return hit;
  // Reuse already downloaded, unchanged media from R70.42 without contacting GitHub.
  if(media&&!hit){const old=await readCache(req,PREVIOUS);if(old)return old;}
  await loadCooldown();
  if(Date.now()<blockedUntil)return hit||await cachedFallback(req,url)||limited();
  return schedule(async()=>{
    // Recheck after waiting: a preceding request may have triggered the limiter.
    if(Date.now()<blockedUntil)return hit||await cachedFallback(req,url)||limited();
    try{
      // Respect the browser's HTTP cache instead of forcing no-store/reload.
      const res=await fetch(req,{cache:'default'});
      if(res.status===429||(res.status===503&&res.headers.has('Retry-After'))){
        await setCooldown(res);
        return hit||await cachedFallback(req,url)||res;
      }
      if(mayCache(req,res)){
        await writeCache(req,res.clone());
        markRecent(key);
        return res;
      }
      if(res.status>=500)return hit||await cachedFallback(req,url)||res;
      return res;
    }catch(_){return hit||await cachedFallback(req,url)||Response.error();}
  });
}
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  const path=url.pathname.slice(scope.pathname.length);
  // Do not interfere with OAuth redirects, update manifests, range requests or external APIs.
  if(/(?:^|\/)(?:actualizaciones\.json|google-callback\.html|google-callback\.js|404\.html|sw\.js)$/i.test(path))return;
  if([...url.searchParams.keys()].some(k=>k!=='r')||req.headers.has('Authorization')||req.headers.has('range')||/\.mp4$/i.test(path))return;
  if(req.mode!=='navigate'&&!/\.(?:html|js|css|webmanifest|jpg|jpeg|png|webp|gif|svg|ico|mp3|woff2?|json)$/i.test(path))return;
  // Avoid sharing response variants across credentials modes, destinations or request modes.
  const key=[req.url,req.mode,req.credentials,req.destination].join('|');
  let task=inflight.get(key);
  if(!task){
    task=load(req,url,path);
    inflight.set(key,task);
    task.finally(()=>{if(inflight.get(key)===task)inflight.delete(key);}).catch(()=>{});
  }
  event.respondWith(task.then(res=>res.clone()));
});
self.addEventListener('notificationclick',event=>{const data=event.notification.data||{};event.notification.close();if(typeof data.id!=='string'||!/^call_[A-Za-z0-9_-]{43,44}={0,2}$/.test(data.id))return;event.waitUntil((async()=>{const scope=new URL(self.registration.scope),all=await self.clients.matchAll({type:'window',includeUncontrolled:true});const client=all.find(c=>{const u=new URL(c.url);return u.origin===scope.origin&&u.pathname.startsWith(scope.pathname)&&/\/(?:app|index)\.html$/.test(u.pathname);});if(client){await client.focus();client.postMessage({type:'tea-call-action',id:data.id,action:event.action||'open'});}else await self.clients.openWindow(new URL('app.html',scope).href);})());});
