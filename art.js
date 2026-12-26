const $=id=>document.getElementById(id);
const use=(id,t,color='')=>`<use href="#${id}" transform="${t}" color="${color}"/>`;
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
$('stars').innerHTML=list(136,i=>`<circle cx="${i*457%1440}" cy="${i*137%690}" r="${1+i%3*.6}" fill="#ffefa8" opacity=".65"/>`);
$('lights').innerHTML=list(6,j=>{const x=j*240;return `<path d="M${x} 0q120 123 240 0" stroke="#001c2c" stroke-width="4" fill="none"/>`+list(8,i=>use('light',`translate(${x+i*30} ${246*i/8*(1-i/8)+6})`))});
$('village').innerHTML=list(18,i=>use(i%3?'pine':'house',`translate(${i*86} ${i%3?590+i%4*14:763}) scale(${.54+i%4*.08})`));
$('baubles').innerHTML=list(22,i=>use('light',`translate(${258+Math.sin(i*2.5)*(35+i*4)} ${155+i*12})`));
$('snow').innerHTML=list(54,i=>`<i style="left:${i*43%100}%;opacity:${.22+i%6*.1};width:${i%5+2}px;height:${i%5+2}px;animation-duration:${9+i%12}s;animation-delay:-${i%13}s"></i>`);
function celebrate(){for(let i=0;i<36;i++){const f=document.createElement('span');f.className='burst';f.style.cssText=`--x:${Math.cos(i*2.4)*(13+i%16)}vw;--y:${Math.sin(i*2.4)*(20+i%23)}vh;background:${['#ffd16b','#f5505b','#68e4cb','#fff4d7'][i%4]}`;document.body.append(f);setTimeout(()=>f.remove(),1700)}}
$('east').innerHTML=`<path d="M0 770Q320 605 733 763T1440 699V900H0" fill="#87485e"/>`+
 list(9,i=>`<g transform="translate(${1100+i*43} ${756-i%3*31})"><path d="M-20 66V-29Q-32-48 0-77Q32-48 20-29V66Z" fill="#301e49"/><path d="M0-74V-93M-21-29H21" stroke="#ffc777" stroke-width="3"/><path d="M-5 4V-9Q0-24 5-9V4Z" fill="#ffd382"/></g>`)+
 `<path d="M0 764Q450 920 831 778T1440 825V900H0" fill="#cb7647"/><path d="M0 818Q230 732 806 860T1440 835V900H0" fill="#edb263"/>`;
function king(i){
 const robe=['#b02951','#097773','#5e32a0'][i];
 return `<g transform="translate(${106+i*153} ${i===1?212:246})">
 <path d="M-39 50Q0 19 39 50L78 190Q0 221-78 190Z" fill="${robe}"/>
 <path d="M0 60V201M-47 83L0 137 47 83M-71 176Q0 201 71 176" stroke="url(#gold)" fill="none" stroke-width="8"/>
 <circle r="58" fill="${['#ffcea2','#d59066','#8b4a35'][i]}"/>
 <path d="M-51-15L-61-83-22-52 0-97 22-52 61-83 51-15Z" fill="url(#gold)"/>
 <path d="M0-61L12-42 0-27-12-42Z" fill="${robe}"/>
 <path d="M-53 11Q0 56 53 11Q57 65 0 96Q-57 65-53 11" fill="${['#fff6db','#a74929','#271c2f'][i]}"/>
 <path d="M-27 4q7-10 14 0M13 4q7-10 14 0M-10 21q10 9 20 0" stroke="#301a24" fill="none" stroke-width="5" stroke-linecap="round"/>
 ${use('present','translate(0 165) scale(.61)',robe)}<g fill="#fff3cb"><circle cx="-45" cy="146" r="13"/><circle cx="45" cy="146" r="13"/></g></g>`;
}
const kings=use('star','translate(260 53) scale(1.4)')+list(3,king);
const chest=`<path d="M74 290V185Q74 98 163 98H355Q445 98 445 185V290Z" fill="#672943" stroke="url(#gold)" stroke-width="15"/>
 <path d="M60 264H460L432 439H88Z" fill="#b53340" stroke="url(#gold)" stroke-width="15"/>
 <path d="M146 100L164 436M374 100L355 436" fill="none" stroke="url(#gold)" stroke-width="25"/>
 <path d="M59 248H461" stroke="#fff4b2" stroke-width="28"/><rect x="220" y="217" width="80" height="94" rx="17" fill="url(#gold)"/><circle cx="260" cy="265" r="19" fill="#392145"/>`+list(7,i=>use('light',`translate(${128+i*45} ${204-i%3*26})`));
const cake=`<ellipse cx="260" cy="422" rx="214" ry="48" fill="url(#snowcap)"/>`+list(3,i=>`<g transform="translate(260 ${339-i*80})"><rect x="${-170+35*i}" width="${340-70*i}" height="89" rx="19" fill="${['#d13354','#ec8a44','#b6346c'][i]}"/><path d="M${-170+35*i} 20h${340-70*i}" stroke="#fff1d3" stroke-width="35" stroke-linecap="round"/></g>`)+list(3,i=>`<rect x="${192+i*60}" y="110" width="16" height="70" fill="#72cfcd"/>${use('light',`translate(${200+i*60} 94) scale(1.9)`)}`);
const wheel=list(12,i=>`<g transform="rotate(${i*30} 260 270)"><path d="M260 270L208 77A200 200 0 0 1 312 77Z" fill="${['#b33561','#eba235','#116968','#287ab7'][i%4]}"/>${use('light','translate(260 92)')}</g>`)+`<circle cx="260" cy="270" r="201" fill="none" stroke="url(#gold)" stroke-width="16"/><circle cx="260" cy="270" r="50" fill="#1a3855"/>${use('star','translate(260 270)')}`;
function illustrate(mode,scene,shared){
 const gift=shared?use('present','translate(175 338) rotate(-9) scale(1.6)','#ce2742')+use('present','translate(363 420) rotate(8) scale(1.42)','#088f89'):use('present','translate(257 382) scale(2.94)','#d82d49');
 const icon={kings,santa:use('santa',''),birthday:cake,family:wheel}[mode];
 const container={kings:chest,santa:use('bag','translate(-124 30) scale(1.83)'),birthday:gift,family:wheel}[mode];
 const art={winner:gift,ready:container,busy:container,letter:mode==='santa'?use('snack',''):icon}[scene]||icon;
 $('illustration').innerHTML=art+list(6,i=>use('star',`translate(${[54,53,441,469,118,379][i]} ${[120,312,85,373,40,470][i]}) scale(.48)`));
}
