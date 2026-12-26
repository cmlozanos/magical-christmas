'use strict';
const Draw=(()=>{
  const pick=xs=>xs[Math.floor(Math.random()*xs.length)];
  function validate(c){
    if(!['kings','santa','birthday','family'].includes(c.mode)||!['random','balanced','rounds','order','last'].includes(c.rule))throw Error('Tema o tipo de sorteo no válido.');
    if(!Array.isArray(c.people)||!c.people.length)throw Error('Añade un participante.');
    const unique=new Set();
    for(const p of c.people){
      if(typeof p.name!=='string'||!p.name.trim()||typeof p.shared!=='boolean')throw Error('Revisa los nombres y los grupos.');
      const id=p.name.trim().toLowerCase();
      if(unique.has(id))throw Error('Nombre repetido. Suma sus papeletas en una sola fila.');
      unique.add(id);
      if(!Number.isSafeInteger(p.count)||p.count<1)throw Error('Cada fila necesita al menos una papeleta entera.');
    }
    const total=c.people.reduce((sum,p)=>sum+p.count,0);
    if(!Number.isSafeInteger(total))throw Error('Cantidad de papeletas no válida.');
    if(c.rule==='order'){
      const left=c.people.map(p=>p.count);
      if(!Array.isArray(c.order)||c.order.length!==total||c.order.some(i=>!Number.isInteger(i)||!left[i]--))throw Error('El orden debe incluir cada fila tantas veces como papeletas tenga.');
    }
    if(c.rule==='last'&&(!Number.isInteger(c.last)||!c.people[c.last]))throw Error('Selecciona el último regalo.');
    return total;
  }
  function choose(c,history){
    const used=c.people.map(()=>0);
    for(const {id} of history)used[id]++;
    const left=c.people.map((p,i)=>p.count-used[i]);
    if(!left.some(Boolean))return null;
    if(c.rule==='order')return c.order[history.length];
    if(c.rule==='last'){
      left[c.last]--;
      if(!left.some(Boolean))return c.last;
    }
    let ids=left.map((_,i)=>i).filter(i=>left[i]>0);
    if(c.rule==='balanced'&&history.length&&ids.length>1)ids=ids.filter(i=>i!==history[history.length-1].id);
    if(c.rule==='rounds'){
      const min=ids.reduce((m,i)=>Math.min(m,used[i]),Infinity);
      return pick(ids.filter(i=>used[i]===min));
    }
    let ticket=Math.random()*ids.reduce((sum,i)=>sum+left[i],0);
    for(const i of ids)if((ticket-=left[i])<0)return i;
  }
  function phrase(lines,previous){
    let available=lines;
    for(const line of previous.slice().reverse()){
      const rest=available.filter(x=>x!==line);
      if(!rest.length)break;
      available=rest;
    }
    return pick(available);
  }
  return {validate,choose,phrase,pick};
})();
if(typeof module!=='undefined')module.exports=Draw;
