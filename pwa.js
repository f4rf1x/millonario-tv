/* Instalación y preparación offline, sin tocar la lógica del juego. */
(() => {
  "use strict";
  const actions=document.getElementById("pwa-actions");
  const offline=document.getElementById("pwa-offline-btn");
  const install=document.getElementById("pwa-install-btn");
  const update=document.getElementById("pwa-update-btn");
  const status=document.getElementById("pwa-status");
  if(!actions||!offline||!update||!status)return;
  let registration=null,promptEvent=null,busy=false,reloadRequested=false,noticeTimer=null;
  const notify=(message,temporary=false)=>{
    clearTimeout(noticeTimer);
    status.textContent=message;status.hidden=!message;
    if(temporary)noticeTimer=setTimeout(()=>{status.hidden=true;},8000);
  };
  // La versión clásica puede controlar inicialmente una página de /trivia/.
  // Enviar mensajes sólo al registro propio, nunca al controlador padre.
  const serviceWorker=()=>registration?.active?.state==="activated"?registration.active:null;
  function render(result){
    offline.textContent=result.ready?"Sin conexión: listo":"Preparar sin conexión";
    offline.dataset.ready=String(Boolean(result.ready));
    offline.title=result.ready?"Verificar de nuevo los archivos guardados":"Guardar el juego, editor y todos los sonidos en este navegador";
  }
  function ask(worker,type,progress){
    return new Promise((resolve,reject)=>{
      if(!worker){reject(Error("El Service Worker aún no está activo. Recarga la página."));return;}
      const channel=new MessageChannel();
      let timer;
      function close(){clearTimeout(timer);channel.port1.close();}
      function arm(){clearTimeout(timer);timer=setTimeout(()=>{close();reject(Error("El navegador no respondió. Puedes intentar nuevamente."));},type==="MILLONARIO_STATUS"?10000:180000);}
      channel.port1.onmessage=event=>{
        const data=event.data||{};
        if(data.type==="progress"){arm();progress?.(data);}
        else if(data.type==="done"){close();resolve(data);}
        else if(data.type==="error"){close();reject(Error(data.message));}
      };
      channel.port1.onmessageerror=()=>{close();reject(Error("No se pudo leer la respuesta del Service Worker."));};
      arm();
      try{worker.postMessage({type},[channel.port2]);}catch(error){close();reject(error);}
    });
  }
  async function refresh(){
    if(busy)return;
    if(!serviceWorker()){offline.disabled=true;return;}
    try{render(await ask(serviceWorker(),"MILLONARIO_STATUS"));offline.disabled=false;if(status.textContent==="Inicializando modo sin conexión…")notify("");}
    catch(error){offline.disabled=false;notify("No se pudo verificar el modo offline. "+error.message);}
  }
  function showUpdate(){
    update.hidden=!registration?.waiting;
    if(registration?.waiting)notify("Hay una actualización disponible. Aplícala cuando no estés jugando o editando.");
  }
  function watchInstalling(worker){
    if(!worker)return;
    worker.addEventListener("statechange",()=>{if(worker.state==="installed")showUpdate();if(worker.state==="activated")refresh();});
  }
  if(install){
    window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();promptEvent=event;install.hidden=false;});
    install.addEventListener("click",async()=>{
      if(!promptEvent)return;
      const event=promptEvent;promptEvent=null;install.hidden=true;
      try{await event.prompt();await event.userChoice;}
      catch{notify("No se pudo abrir la instalación. Usa el menú del navegador.");}
    });
    window.addEventListener("appinstalled",()=>{promptEvent=null;install.hidden=true;notify("Aplicación instalada.",true);});
  }
  if(!("serviceWorker" in navigator)){
    actions.hidden=false;
    offline.disabled=true;
    offline.title="Se requiere HTTPS o localhost y un navegador compatible";
    if(location.protocol==="file:")notify("Abre mediante localhost o HTTPS para instalar y guardar sin conexión.");
    else notify("Este navegador no permite preparar el modo offline.");
    return;
  }
  actions.hidden=false;
  notify("Inicializando modo sin conexión…");
  offline.addEventListener("click",async()=>{
    if(busy)return;
    busy=true;offline.disabled=true;
    try{
      notify("Verificando archivos guardados…");
      const worker=serviceWorker();
      const previous=await ask(worker,"MILLONARIO_STATUS");
      if(previous.ready){render(previous);notify("Todos los archivos están guardados. Puedes jugar y editar sin conexión.",true);return;}
      notify("Guardando recursos: "+previous.done+" / "+previous.total+"…");
      const result=await ask(worker,"MILLONARIO_PREPARE",data=>{
        offline.textContent="Guardando "+data.done+"/"+data.total;
        notify("Guardando recursos: "+data.done+" / "+data.total+(data.failed?" · "+data.failed+" pendientes":"")+"…");
      });
      render(result);
      if(result.ready)notify("Listo sin conexión: juego, editor y todos los sonidos guardados.",true);
      else notify("Descarga incompleta ("+result.done+"/"+result.total+"). Comprueba la conexión y el espacio disponible; vuelve a presionar el botón.");
    }catch(error){offline.textContent="Preparar sin conexión";notify("No se completó la preparación. "+error.message);}
    finally{busy=false;offline.disabled=false;}
  });
  update.addEventListener("click",()=>{
    if(!registration?.waiting)return;
    if(!confirm("Se recargará esta página para actualizar la aplicación. ¿Continuar?"))return;
    reloadRequested=true;update.disabled=true;
    registration.waiting.postMessage({type:"MILLONARIO_SKIP_WAITING"});
  });
  navigator.serviceWorker.addEventListener("controllerchange",()=>{
    if(reloadRequested){location.reload();return;}
    if(registration){showUpdate();refresh();}
  });
  navigator.serviceWorker.register("service-worker.js").then(async reg=>{
    registration=reg;
    showUpdate();watchInstalling(reg.installing);
    reg.addEventListener("updatefound",()=>watchInstalling(reg.installing));
    // navigator.serviceWorker.ready puede resolver con el registro padre.
    await refresh();
  }).catch(error=>{
    offline.disabled=true;
    notify("No se pudo activar el modo offline. "+error.message);
  });
})();
