'use strict';
const statusLine=document.getElementById('status'),buttons=document.querySelectorAll('button');
const headers={Authorization:'Bearer '+location.hash.slice(1)};
let sending=false,waitingFor=null,deadline=0;
async function poll(){
  try{
    const r=await fetch('status',{method:'POST',headers});
    if(!r.ok)throw Error();
    const s=await r.json();
    if(!sending && !(waitingFor===s.revision && s.online && Date.now()<deadline)){
      waitingFor=null;
      headers['X-Step']=s.revision;
      statusLine.textContent=s.online?`Turnos: ${s.turn}${s.paused?' · Pausa':''}`:'Esperando a la pantalla…';
      document.getElementById('pause').textContent=s.paused?'Continuar':'Pausa';
      buttons.forEach(b=>b.disabled=!s.online||!s.ready||(s.paused&&b.id!=='pause')||(b.id==='undo'&&!parseInt(s.turn)));
    }
  }catch{statusLine.textContent='Sin conexión con la pantalla';buttons.forEach(b=>b.disabled=true)}
  setTimeout(poll,500);
}
buttons.forEach(b=>b.onclick=async()=>{
  if(sending||b.id==='undo'&&!confirm('¿Devolver la última papeleta?'))return;
  sending=true;buttons.forEach(el=>el.disabled=true);
  try{const response=await fetch(b.id==='go'?'next':b.id,{method:'POST',headers});if(response.ok){waitingFor=headers['X-Step'];deadline=Date.now()+3200;}}
  catch{statusLine.textContent='Comprueba la pantalla antes de repetir.';}
  finally{sending=false;}
});
poll();
