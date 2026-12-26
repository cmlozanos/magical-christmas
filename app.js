'use strict';
const storageKey='magical-christmas-v1';
let state=null,real=null,trial=false,busy=false,editing='kings',drafts={};
const dialogs=Array.from(document.querySelectorAll('dialog'));
const demo=()=>[{name:'Equipo rojo',count:2,shared:true},{name:'Equipo azul',count:2,shared:true},{name:'Equipo verde',count:1,shared:true}];
function validate(c){
  if(typeof c?.family!=='string'||!Object.prototype.hasOwnProperty.call(themes,c.mode))throw Error('Configuración no válida.');
  for(const k of Object.keys(labels)){
    const lines=c.texts?.[k];
    if(!Array.isArray(lines)||!lines.length||lines.some(x=>typeof x!=='string'||!x.trim()))throw Error('Revisa los textos de '+labels[k]);
  }
  return Draw.validate(c);
}
function save(){
  if(trial)return;
  real=state;
  try{localStorage.setItem(storageKey,JSON.stringify(state));}
  catch{$('warning').hidden=false;$('warning').textContent='No se pudo guardar. Mantén abierta esta ventana.';}
}
try{
  const stored=JSON.parse(localStorage.getItem(storageKey));
  if(stored && stored.total===validate(stored.config)&&Array.isArray(stored.history))real=state=stored;
}catch{$('warning').hidden=false;$('warning').textContent='No se pudo recuperar la sesión anterior.';}
function fill(text,actor,id){
  const {config:c,total,history}=state;
  const turn=history.length+(id===undefined?0:1);
  const fields={personaje:actor,familia:c.family||'familia',nombre:c.people[id]?.name||'',participantes:c.people.map(p=>p.name).join(', '),numero_turno:turn,regalos_restantes:total-turn};
  return text.replace(/\{(\w+)\}/g,(token,k)=>fields[k]??token);
}
function show(scene,tag,title,message,button,shared=false){
  const mode=state?.config.mode||'kings';
  document.body.className=mode+(busy?' shake':'');
  $('copy').className=scene==='letter'?'letter':scene==='end'?'ending':scene==='winner'?'win':'';
  if(title.length>13)$('copy').classList.add('long');
  $('tag').textContent=(trial?'Ensayo · ':'')+tag;
  $('title').textContent=title;$('msg').textContent=message;
  $('go').textContent=button;$('go').disabled=busy;
  $('leave').hidden=!trial||busy;
  $('edit').disabled=busy;$('history').hidden=!state?.history.length||busy;
  $('pause').hidden=!state||busy||scene==='end';
  $('dots').innerHTML=scene==='winner'&&state.total<=36?list(state.total,i=>`<b class="${i<state.history.length?'done':''}"></b>`):'';
  illustrate(mode,scene,shared);
  if(!dialogs.some(d=>d.open))$('go').focus({preventScroll:true});
}
function render(){
  if(!state)return show('welcome','Navidades mágicas','La noche de Reyes','Prepara los nombres y elige cómo repartir los regalos.','Preparar sorteo');
  const {config:c,page,history,total,intro}=state,theme=themes[c.mode];
  const actor=intro.actor;
  if(page==='winner'){
    const turn=history[history.length-1],p=c.people[turn.id];
    return show(page,`${turn.actor} · ${history.length} de ${total}`,`¡${p.name}!`,turn.text,history.length===total?'Despedida':'Siguiente turno',p.shared);
  }
  const title={welcome:theme.title,letter:'¡Querida familia!',ready:'¿Quién empieza?',end:'¡Hasta pronto!'};
  const button={welcome:'Empezar',letter:'Continuar',ready:'Sacar un nombre',end:trial?'Salir del ensayo':'Nuevo sorteo'};
  show(page,page==='ready'?`${total} turnos`:actor,title[page],intro[page],button[page]);
}
function start(c,rehearse){
  const total=validate(c);
  if(!rehearse && real && !confirm('¿Comenzar un sorteo nuevo y sustituir el historial anterior?'))return;
  trial=rehearse;
  state={config:c,page:'welcome',total,history:[],intro:{actor:Draw.pick(themes[c.mode].actors)}};
  for(const k of ['welcome','letter','ready','end'])state.intro[k]=fill(Draw.pick(c.texts[k]),state.intro.actor);
  save();$('panel').close();render();
}
function next(){
  if(busy||dialogs.some(d=>d.open))return;
  if(!state||state.page==='end'){
    if(trial){trial=false;state=real;render();return;}
    return configure();
  }
  if(state.page==='welcome')state.page='letter';
  else if(state.page==='letter')state.page='ready';
  else if(state.history.length===state.total)state.page='end';
  else{
    const {config:c,history:h,total}=state;
    const id=Draw.choose(c,h),actor=Draw.phrase(themes[c.mode].actors,h.map(t=>t.actor));
    const kind=c.people[id].shared?'pair':'solo';
    const line=Draw.phrase(c.texts[kind],h.filter(t=>t.kind===kind).map(t=>t.line));
    const suspense=Draw.phrase(c.texts.busy,h.map(t=>t.suspense));
    const text=fill((h.length===total-1?Draw.pick(c.texts.last)+' ':'')+line,actor,id);
    const hint=fill(suspense,actor,undefined);
    h.push({id,actor,text,kind,line,suspense});state.page='winner';save();
    busy=true;show('busy',actor,'¿A quién le toca?',hint,'Sorteando…');
    setTimeout(()=>{busy=false;render();celebrate();},1800);
    return;
  }
  save();render();
}
function participants(){
  return Array.from($('people').children,row=>({name:row.querySelector('[type=text]').value.trim(),count:Number(row.querySelector('[type=number]').value),shared:row.querySelector('[type=checkbox]').checked}));
}
function refresh(){
  const people=participants(),last=$('last').value;
  const total=people.reduce((n,p)=>n+p.count,0);
  $('total').textContent=total+(total===1?' papeleta':' papeletas');
  $('last').replaceChildren(new Option('Elegir…',''));
  people.forEach((p,i)=>{
    $('people').children[i].firstChild.textContent=i+1;
    $('last').add(new Option(p.name||`Fila ${i+1}`,i));
  });
  $('last').value=last;
  $('orderField').hidden=$('rule').value!=='order';$('lastField').hidden=$('rule').value!=='last';
}
function addPerson(p={name:'',count:1,shared:false}){
  const row=document.createElement('div');row.className='person';
  row.innerHTML='<span></span><input type="text" placeholder="Nombre o grupo" aria-label="Nombre"><input type="number" min="1" step="1" aria-label="Papeletas"><label><input type="checkbox">Grupo</label><button type="button" aria-label="Quitar fila">×</button>';
  const [name,count,shared]=row.querySelectorAll('input');name.value=p.name;count.value=p.count;shared.checked=p.shared;
  row.querySelector('button').onclick=()=>{row.remove();$('last').value='';refresh()};
  $('people').append(row);
}
function loadTexts(texts){
  $('texts').replaceChildren();
  for(const [k,label] of Object.entries(labels)){
    const node=document.createElement('label'),input=document.createElement('textarea');
    node.textContent=label;input.rows=3;input.value=texts[k].join('\n');input.dataset.kind=k;node.append(input);$('texts').append(node);
  }
}
function readTexts(){return Object.fromEntries(Array.from($('texts').querySelectorAll('textarea'),el=>[el.dataset.kind,el.value.split('\n').map(x=>x.trim()).filter(Boolean)]));}
function populate(c){
  $('error').textContent='';drafts={};editing=c?.mode||'kings';$('mode').value=editing;
  $('rule').value=c?.rule||'random';$('family').value=c?.family||'';
  $('people').replaceChildren();if(c)c.people.forEach(addPerson);else addPerson();
  $('order').value=(c?.order||[]).map(i=>i+1).join(', ');
  loadTexts(c?.texts||themes[editing].texts);refresh();$('last').value=c?.last??'';
}
function configure(){if(busy)return;populate(state?.config);$('panel').showModal();$('panel').scrollTop=0;}
function config(rehearse=false){
  let people=participants();
  if(rehearse && people.length===1&&!people[0].name)people=demo();
  const c={mode:editing,rule:$('rule').value,family:$('family').value.trim(),people,texts:readTexts(),
    order:$('rule').value==='order'?$('order').value.trim().split(/[,;\s]+/).map(x=>Number(x)-1):[],last:$('last').value===''?null:Number($('last').value)};
  validate(c);return c;
}
function attempt(fn){try{$('error').textContent='';fn();}catch(e){$('error').textContent=e.message;$('error').scrollIntoView({block:'nearest'});}}
$('leave').onclick=()=>{trial=false;state=real;render()};
$('edit').onclick=configure;$('go').onclick=next;
$('setup').onsubmit=e=>{e.preventDefault();attempt(()=>start(config(),false))};
$('test').onclick=()=>attempt(()=>start(config(true),true));
$('add').onclick=()=>{addPerson();refresh();$('people').lastChild.querySelector('input').focus()};
$('people').oninput=refresh;$('rule').onchange=refresh;
$('mode').onchange=()=>{drafts[editing]=readTexts();editing=$('mode').value;loadTexts(drafts[editing]||themes[editing].texts)};
$('defaults').onclick=()=>{if(confirm('¿Restaurar los textos de este tema?'))loadTexts(themes[editing].texts)};
$('export').onclick=()=>attempt(()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(config(),null,2)],{type:'application/json'}));
  a.download='sorteo.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
$('import').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const text=await file.text();e.target.value='';attempt(()=>{const c=JSON.parse(text);validate(c);populate(c)});
};
function historyPanel(){
  const list=document.createElement('ol');
  for(const t of state.history){const li=document.createElement('li');li.textContent=state.config.people[t.id].name;list.append(li)}
  const left=state.config.people.map(p=>p.count);state.history.forEach(t=>left[t.id]--);
  const pending=document.createElement('p');pending.textContent='Pendientes: '+left.map((n,i)=>n?`${state.config.people[i].name} (${n})`:'').filter(Boolean).join(', ');
  $('list').replaceChildren(list,pending);$('log').showModal();
}
function undo(confirmed=false){
  if(!state?.history.length||busy||(!confirmed&&!confirm('¿Devolver la última papeleta al sorteo?')))return;
  state.history.pop();state.page=state.history.length?'winner':'ready';save();$('log').close();render();
}
$('undo').onclick=()=>undo();$('history').onclick=historyPanel;
$('pause').onclick=()=>$('break').showModal();
for(const b of document.querySelectorAll('.close'))b.onclick=()=>b.closest('dialog').close();
for(const dialog of dialogs)dialog.onclose=()=>$('go').focus({preventScroll:true});
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.();$('go').focus()};
document.addEventListener('keydown',e=>{
  if(dialogs.some(d=>d.open)||e.target.closest('button:not(#go)'))return;
  if(['Enter',' ','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)next()}
});
render();

// Only the host-started screen connects. No names or messages travel to the relay.
if(location.protocol==='http:' && /^#screen=[a-f0-9]{48}$/.test(location.hash)){
  const token=location.hash.slice(8);
  let step=Date.now();
  const changed=()=>{step++};
  document.addEventListener('click',changed,true);
  document.addEventListener('keydown',changed,true);
  async function sync(){
    const before=step;
    try{
      const res=await fetch('screen',{method:'POST',headers:{Authorization:'Bearer '+token,
        'X-Step':String(before),'X-Turn':`${state?.history.length||0}/${state?.total||0}`,
        'X-Paused':$('break').open?'1':'0','X-Ready':state&&!busy&&!$('panel').open&&!$('log').open?'1':'0'}});
      const {action}=await res.json();
      if(action&&before===step&&!busy&&!$('panel').open&&!$('log').open){
        step++;
        if(action==='pause')$('break').open?$('break').close():$('break').showModal();
        else if(!$('break').open){if(action==='next')next();else if(action==='undo')undo(true)}
      }
    }catch{ /* The keyboard works independently if the relay stops. */ }
    setTimeout(sync,350);
  }
  sync();
}else if(location.protocol==='https:' && 'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{$('warning').textContent='No se pudo preparar el modo sin conexión.';$('warning').hidden=false});
}
