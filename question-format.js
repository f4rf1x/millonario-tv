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
      const missing=q.difficulty==null||q.difficulty==='';
      if(missing&&source.length!==15) throw Error('Pregunta '+(i+1)+': indica la dificultad en bancos que no sean sets tradicionales de 15 preguntas.');
      const level=missing?levels[Math.floor(i/5)]:difficulty(q.difficulty);
      if(!level) throw Error('Pregunta '+(i+1)+': dificultad desconocida.');
      return {...q,question:q.question.trim(),options:q.options.map(x=>x.trim()),correctIndex:q.correctIndex,difficulty:level};
    });
  }
  function counts(qs) {return Object.fromEntries(levels.map(l=>[l,qs.filter(q=>q.difficulty===l).length]));}
  function ordered(qs) {return levels.flatMap(l=>qs.filter(q=>q.difficulty===l)).map((q,i)=>({...q,id:i+1}));}
  function validate(qs) {const c=counts(qs);return levels.every(l=>c[l]>=5);}
  function key(q) {return q.question.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');}
  function merge(...groups) {
    const map=new Map();
    for(const q of groups.flat()){
      const k=key(q),old=map.get(k);
      if(old){
        const same=old.difficulty===q.difficulty&&old.options[old.correctIndex]===q.options[q.correctIndex]&&JSON.stringify(old.options.slice().sort())===JSON.stringify(q.options.slice().sort());
        if(!same)throw Error('Pregunta duplicada con datos distintos: '+q.question);
      }else map.set(k,q);
    }
    return ordered([...map.values()]);
  }
  function shuffle(xs,rng=Math.random) {
    const copy=xs.slice();
    for(let i=copy.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
    return copy;
  }
  function bank(data) {
    const qs=merge(normalize(data));
    const c=counts(qs);
    if(!validate(qs)) throw Error('Se necesitan al menos 5 preguntas distintas por dificultad (Fácil: '+c.easy+', Medio: '+c.medium+', Difícil: '+c.hard+').');
    return qs;
  }
  function bankKey(qs) {
    // Identidad estable ante cambios de orden, IDs o nombre del archivo.
    const canonical=JSON.stringify(qs.map(q=>q.difficulty+':'+key(q)).sort());
    let a=2166136261,b=0x9e3779b9;
    for(let i=0;i<canonical.length;i++){const c=canonical.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,2246822519);}
    return qs.length+'-'+(a>>>0).toString(16)+'-'+(b>>>0).toString(16);
  }
  function cleanSeen(qs,seen) {
    return Object.fromEntries(levels.map(l=>{
      const allowed=new Set(qs.filter(q=>q.difficulty===l).map(key));
      return [l,[...new Set(Array.isArray(seen?.[l])?seen[l].filter(k=>typeof k==='string'&&allowed.has(k)):[])]];
    }));
  }
  function remember(qs,seen,q) {
    const clean=cleanSeen(qs,seen),l=q.difficulty,k=key(q);
    if(clean[l].length===qs.filter(x=>x.difficulty===l).length)clean[l]=[];
    if(!clean[l].includes(k))clean[l].push(k);
    return clean;
  }
  function playable(data,rng=Math.random,seen={}) {
    const qs=bank(data),history=cleanSeen(qs,seen);
    return levels.flatMap(l=>{
      const group=qs.filter(q=>q.difficulty===l),used=new Set(history[l]);
      const fresh=shuffle(group.filter(q=>!used.has(key(q))),rng).slice(0,5);
      const chosen=new Set(fresh.map(key));
      return fresh.concat(shuffle(group.filter(q=>!chosen.has(key(q))),rng).slice(0,5-fresh.length));
    }).map(q=>{
      const indices=shuffle([0,1,2,3],rng);
      return {...q,options:indices.map(i=>q.options[i]),correctIndex:indices.indexOf(q.correctIndex)};
    });
  }
  globalThis.QuestionFormat={levels,labels,normalize,counts,ordered,validate,playable,merge,key,bank,shuffle,bankKey,cleanSeen,remember};

})();
