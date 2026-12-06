/* Millonario TV 2.0 — cambiar VERSION con cada publicación de recursos. */
const VERSION="trivia-0.2.0";
const SCOPE=self.registration.scope;
const CACHE_PREFIX="millonario-trivia:"+SCOPE+":";
const CACHE_NAME=CACHE_PREFIX+VERSION;
const CORE=[
  "index.html",
  "style.css",
  "game.js",
  "fullscreen.js",
  "manifest.json",
  "pwa.js",
  "pwa.css",
  "editor.html",
  "editor.css",
  "editor.js",
  "question-format.js",
  "trivia-history.js",
  "img/logo-millonario.png",
  "img/icon-192.png",
  "img/icon-512.png",
  "preguntas.json",
  "preguntas/01.json",
  "preguntas/02.json",
  "preguntas/03.json"
];
const AUDIO=[
  "audio/01-facil.ogg",
  "audio/02-medio.mp3",
  "audio/03-dificil.mp3",
  "audio/No01.ogg",
  "audio/No06.mp3",
  "audio/No07.mp3",
  "audio/No08.mp3",
  "audio/No09.mp3",
  "audio/No10.mp3",
  "audio/No11.mp3",
  "audio/No12.mp3",
  "audio/No13.mp3",
  "audio/No14.mp3",
  "audio/No15.mp3",
  "audio/Q11_Lets_Play.ogg",
  "audio/Q6_Lets_Play.ogg",
  "audio/Yes01.ogg",
  "audio/Yes06.ogg",
  "audio/Yes07.ogg",
  "audio/Yes08.ogg",
  "audio/Yes09.ogg",
  "audio/Yes10.mp3",
  "audio/Yes11.ogg",
  "audio/Yes12.ogg",
  "audio/Yes13.ogg",
  "audio/Yes14.ogg",
  "audio/Yes99.ogg",
  "audio/intro_theme.mp3"
];
const ALL=[...CORE,...AUDIO];
const url=path=>new URL(path,SCOPE).href;
const AUDIO_URLS=new Set(AUDIO.map(url));
const CORE_URLS=new Set(CORE.map(url));
const ALL_URLS=new Set([...CORE_URLS,...AUDIO_URLS]);
let preparation=null;
const listeners=new Set();
function valid(response){return response&&response.status===200&&response.type!=="opaque"&&response.type!=="opaqueredirect"&&!response.headers.get("Content-Range");}
async function download(cache,path){
  const request=new Request(url(path),{cache:"reload",credentials:"same-origin"});
  const response=await fetch(request);
  if(!valid(response))throw Error(path+" — HTTP "+response.status);
  // Un servidor que devuelve una página HTML como error no debe marcar un audio como listo.
  const type=response.headers.get("Content-Type")||"";
  if(path.startsWith("audio/")&&type.includes("text/html"))throw Error("Formato de audio inválido: "+path);
  await cache.put(url(path),response);
}
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await cache.addAll(CORE.map(path=>new Request(url(path),{cache:"reload",credentials:"same-origin"})));
    // No se fuerza una actualización mientras otra versión está en uso.
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(n=>n!==CACHE_NAME&&(n.startsWith(CACHE_PREFIX))).map(n=>caches.delete(n)));
    await self.clients.claim();
  })());
});
async function snapshot(){
  const cache=await caches.open(CACHE_NAME);
  const checks=await Promise.all(ALL.map(async path=>({path,ok:valid(await cache.match(url(path)))})));
  const missing=checks.filter(x=>!x.ok).map(x=>x.path);
  return {version:VERSION,total:ALL.length,done:ALL.length-missing.length,ready:missing.length===0,missing};
}
function send(port,payload){try{port.postMessage(payload);}catch{}}
function broadcast(payload){for(const port of listeners)send(port,payload);}
async function prepare(){
  const cache=await caches.open(CACHE_NAME);
  const before=await snapshot();
  let done=before.done;
  const failed=[];
  broadcast({type:"progress",done,total:ALL.length});
  // Dos descargas simultáneas; los archivos ya completos no se descargan de nuevo.
  const queue=before.missing.slice();
  async function worker(){
    while(queue.length){
      const path=queue.shift();
      try{await download(cache,path);done++;}
      catch(error){failed.push(path);}
      broadcast({type:"progress",done,total:ALL.length,path,failed:failed.length});
    }
  }
  await Promise.all([worker(),worker()]);
  const final=await snapshot();
  return {...final,failed};
}
self.addEventListener("message",event=>{
  const data=event.data||{};
  if(data.type==="MILLONARIO_SKIP_WAITING"){event.waitUntil(self.skipWaiting());return;}
  const port=event.ports&&event.ports[0];
  if(!port)return;
  if(data.type==="MILLONARIO_STATUS"){
    event.waitUntil(snapshot().then(s=>send(port,{type:"done",...s}),e=>send(port,{type:"error",message:String(e)})));
  }else if(data.type==="MILLONARIO_PREPARE"){
    listeners.add(port);
    if(!preparation)preparation=prepare().finally(()=>{preparation=null;});
    event.waitUntil(preparation.then(s=>send(port,{type:"done",...s}),e=>send(port,{type:"error",message:String(e)})).finally(()=>listeners.delete(port)));
  }
});
// HTMLMediaElement usa solicitudes Range. La caché almacena archivos completos,
// no respuestas 206; se generan rangos válidos para reproducir y buscar offline.
async function rangeResponse(request,response){
  const value=request.headers.get("Range");
  if(!value)return response;
  const match=/^bytes=(\d*)-(\d*)$/i.exec(value.trim());
  const blob=await response.blob();
  const length=blob.size;
  const headers=new Headers(response.headers);
  headers.delete("Content-Encoding");
  headers.delete("Transfer-Encoding");
  headers.set("Accept-Ranges","bytes");
  function invalid(){headers.set("Content-Range","bytes */"+length);headers.set("Content-Length","0");return new Response(null,{status:416,headers});}
  if(!match||(!match[1]&&!match[2])||!length)return invalid();
  let start,end;
  if(!match[1]){
    const suffix=Number(match[2]);
    if(!Number.isSafeInteger(suffix)||suffix<=0)return invalid();
    start=Math.max(0,length-suffix);end=length-1;
  }else{
    start=Number(match[1]);end=match[2]?Number(match[2]):length-1;
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=length||end<start)return invalid();
    end=Math.min(end,length-1);
  }
  const size=end-start+1;
  headers.set("Content-Range","bytes "+start+"-"+end+"/"+length);
  headers.set("Content-Length",String(size));
  return new Response(blob.slice(start,end+1),{status:206,headers});
}
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET")return;
  const parsed=new URL(req.url);
  if(parsed.origin!==new URL(SCOPE).origin||!parsed.href.startsWith(SCOPE))return;
  const canonical=parsed.origin+parsed.pathname;
  const key=canonical===SCOPE?url("index.html"):canonical;
  if(!ALL_URLS.has(key))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const hit=await cache.match(key);
    if(valid(hit)){
      if(AUDIO_URLS.has(key)&&req.headers.has("Range"))return rangeResponse(req,hit);
      return hit;
    }
    // Mientras se prepara el modo offline, el audio normal sigue usando la red.
    // Nunca guardar automáticamente fragmentos de una descarga parcial.
    return fetch(req);
  })());
});
