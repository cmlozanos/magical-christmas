const assert=require('node:assert/strict'),draw=require('../draw.js');
const people=[1,2,3].map((count,i)=>({name:'Grupo '+i,shared:true,count}));
for(const rule of ['random','balanced','rounds','order','last']){
  const c={people,rule,mode:'kings',order:[2,1,0,2,1,2],last:0};
  assert.equal(draw.validate(c),6);
  for(let i=0;i<500;i++){
    const h=[],counts=[0,0,0];
    for(let t=0;t<6;t++){
      const id=draw.choose(c,h),available=counts.map((n,k)=>k).filter(k=>counts[k]<people[k].count);
      if(rule==='balanced'&&t&&available.length>1)assert.notEqual(id,h[t-1].id);
      if(rule==='rounds')assert.equal(counts[id],Math.min(...available.map(k=>counts[k])));
      if(rule==='order')assert.equal(id,c.order[t]);
      if(rule==='last'&&t===5)assert.equal(id,0);
      counts[id]++;h.push({id});
    }
    assert.deepEqual(counts,[1,2,3]);assert.equal(draw.choose(c,h),null);
  }
}
assert.throws(()=>draw.validate({mode:'kings',people,rule:'order',order:[1,1,1,1,1,1]}));
assert.throws(()=>draw.validate({mode:'kings',people,rule:'last',last:5}));
assert.equal(draw.phrase(['a','b','c'],['a','c']),'b');
console.log('2500 sorteos, órdenes inválidos, reserva e historial de mensajes OK');
