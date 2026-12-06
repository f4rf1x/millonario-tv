/* Formato compartido por el juego y el editor independiente. */
(() => {
  'use strict';
  const levels = ['easy','medium','hard'];
  const labels = {easy:'Fácil',medium:'Medio',hard:'Difícil'};
  function difficulty(value) {
    const v=String(value??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const map={easy:'easy',facil:'easy',medium:'medium',medio:'medium',media:'medium',hard:'hard',dificil:'hard'};
    return Object.hasOwn(map,v)?map[v]:undefined;
  }
  function normalize(data) {
    if (!data || !Array.isArray(data.questions)) throw Error('El JSON debe contener un arreglo «questions».');
    const source=data.questions.slice();
    if(source.length && source.every(q=>q && Number.isInteger(q.id)) && new Set(source.map(q=>q.id)).size===source.length) source.sort((a,b)=>a.id-b.id);
    return source.map((q,i)=>{
      if(!q || typeof q.question!=='string' || !q.question.trim() || !Array.isArray(q.options) || q.options.length!==4 || q.options.some(x=>typeof x!=='string'||!x.trim()) || !Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>3) throw Error('Pregunta '+(i+1)+': requiere enunciado, cuatro opciones y correctIndex entre 0 y 3.');
      const level=q.difficulty==null||q.difficulty===''?levels[Math.min(2,Math.floor(i/5))]:difficulty(q.difficulty);
      if(!level) throw Error('Pregunta '+(i+1)+': dificultad desconocida.');
      return {...q,question:q.question.trim(),options:q.options.map(x=>x.trim()),correctIndex:q.correctIndex,difficulty:level};
    });
  }
  function counts(qs) {return Object.fromEntries(levels.map(l=>[l,qs.filter(q=>q.difficulty===l).length]));}
  function ordered(qs) {return levels.flatMap(l=>qs.filter(q=>q.difficulty===l)).map((q,i)=>({...q,id:i+1}));}
  function validate(qs) {const c=counts(qs);return qs.length===15&&levels.every(l=>c[l]===5);}
  function playable(data) {const qs=normalize(data);if(!validate(qs))throw Error('El set debe tener 15 preguntas: 5 fáciles, 5 medias y 5 difíciles.');return ordered(qs);}
  globalThis.QuestionFormat={levels,labels,normalize,counts,ordered,validate,playable};
})();
