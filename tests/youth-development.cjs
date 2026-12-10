const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../Beta.html'),'utf8');
const start=html.indexOf('function rc162Develop('),end=html.indexOf('function rc161Valid(',start);
assert.ok(start>=0&&end>start);
const ctx=vm.createContext({potential:p=>p.youthPotential||p.potential||(p.potential=Math.min(99,p.q+Math.max(0,Math.min(18,Math.round((29-p.age)*1.25))))),rc77English:r=>({...r[3],q:r[2],age:r[3].age??25})});
vm.runInContext(html.slice(start,end),ctx);
const develop=(p,c='ES',g=7)=>ctx.rc162Develop(p,c,g);
const young={age:17,q:60,potential:85},older={age:25,q:60,potential:85},low={age:17,q:60,potential:62};
for(let i=0;i<100;i++){develop(young);develop(older);develop(low);}
assert.ok(young.q>older.q&&older.q>60);assert.ok(low.q<=62&&low.q<young.q);
const capped={age:17,q:80,potential:80};assert.equal(develop(capped),0);
const veteran={age:30,q:60,potential:85};assert.equal(develop(veteran),0);
const inactive={age:17,q:60,potential:85};assert.equal(develop(inactive,'ES',0),0);assert.equal(inactive.development162,undefined);
const en=['Test','MF',60,{age:17,potential:85}];for(let i=0;i<100;i++)develop(en,'EN');assert.equal(en[2],young.q);
const legacy={age:17,q:60};develop(legacy);const cap=legacy.potential;assert.ok(Number.isFinite(cap));const saved=JSON.parse(JSON.stringify(legacy));for(let i=0;i<100;i++){develop(legacy);develop(saved);}assert.deepEqual(saved,legacy);assert.equal(legacy.potential,cap);
console.log('PASS: youth development age, potential, English roster and save round-trip');

const aging=html.match(/function rc163AgeDelta\(age,pos\)\{[^\n]+\}/);
assert.ok(aging);vm.runInContext(aging[0],ctx);
for(const [pos,peak] of Object.entries({POR:32,DEF:30,MED:29,DEL:28})){
 assert.equal(ctx.rc163AgeDelta(peak,pos),1);
 assert.equal(ctx.rc163AgeDelta(peak+2,pos),0);
 assert.equal(ctx.rc163AgeDelta(peak+3,pos),-1);
 assert.equal(ctx.rc163AgeDelta(peak+6,pos),-2);
}
assert.equal(ctx.rc163AgeDelta(31,'POR'),1);
assert.equal(ctx.rc163AgeDelta(31,'DEL'),-1);
console.log('PASS: position-specific annual aging curves');

const physical=html.match(/function rc163AttributeAging\(p,delta\)\{[^\n]+\}/);
assert.ok(physical);vm.runInContext(physical[0],ctx);
const field={pos:'DEL'},keeper={pos:'POR'};
ctx.rc163AttributeAging(field,-2);ctx.rc163AttributeAging(keeper,-2);
assert.deepEqual(Array.from(field.aging163),[0,0,0,-4,-2,0,-4]);
assert.deepEqual(Array.from(keeper.aging163),[0,0,0,-2,0,0,-2]);
for(let i=0;i<20;i++)ctx.rc163AttributeAging(field,-2);
assert.equal(field.aging163[3],-12);assert.equal(field.aging163[0],0);
console.log('PASS: differentiated physical aging and penalty cap');
