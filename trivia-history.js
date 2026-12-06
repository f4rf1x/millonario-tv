/* Historial de preguntas mostradas, aislado por banco. */
(() => {
  "use strict";
  const STORAGE="millonario-trivia-history-v1";
  const F=QuestionFormat;
  let persisted=true;
  let data=Object.create(null);
  try{
    const raw=JSON.parse(localStorage.getItem(STORAGE)||"{}");
    if(raw&&typeof raw==="object"&&!Array.isArray(raw))Object.assign(data,raw);
  }catch{persisted=false;}
  function save(){
    try{localStorage.setItem(STORAGE,JSON.stringify(data));persisted=true;}
    catch{persisted=false;}
  }
  function read(qs){return F.cleanSeen(qs,data[F.bankKey(qs)]);}
  function mark(qs,q){data[F.bankKey(qs)]=F.remember(qs,read(qs),q);save();}
  function reset(){data=Object.create(null);save();}
  globalThis.TriviaHistory={read,mark,reset,isPersistent:()=>persisted};
})();
