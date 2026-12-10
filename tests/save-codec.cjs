// Run with: node tests/save-codec.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../Beta.html'),'utf8');
const names=['packDictionary','unpackDictionary','packSave','unpackSave'];
const code=names.map(n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);return html.slice(i,html.indexOf('\n',i));}).join('\n');
const ctx=vm.createContext({});vm.runInContext(code,ctx);
const cases=[{}, {name:'Peña ⚽ 日本語', special:'~0~ \u0001'}, {players:Array.from({length:250},(_,i)=>({name:'Jugador '+i,club:'Barcelona',worldStats:{2026:{pj:38,min:3420,g:i%20,y:3,r:0}}}))}];
for(let i=0;i<100;i++)cases.push({year:2026+i,history:Array.from({length:i},(_,j)=>({club:'Club '+j%7,score:[j%5,j%3],name:'José ~abc~'}))});
for(const x of cases){const raw=JSON.stringify(x);assert.equal(ctx.unpackSave(ctx.packSave(raw)),raw);assert.equal(ctx.unpackSave(raw),raw);assert.equal(ctx.unpackDictionary(ctx.packDictionary(raw)),raw);}
for(const x of ['PCM2\n\x01','PCM2\n\x01\x05\x04','PCM1\n[]\n~0~'])assert.throws(()=>ctx.unpackSave(x));
console.log('PASS: '+cases.length+' round trips and 3 corrupt inputs');

const validationNames=['rc161Valid','rc163Valid','rc117ValidateStats'];
for(const n of validationNames){const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);vm.runInContext(html.slice(i,html.indexOf('\n',i)),ctx);}
const oldSave={players:[{name:'Veterano',age:35,q:75}]};
const newSave={players:[{name:'Veterano',age:35,q:75,aging163:[0,0,0,-4,-2,0,-4],development162:1234}],englishRosters:{Test:[['Keeper','GK',75,{aging163:[0,0,0,-2,0,0,-2]}]]}};
for(const save of [oldSave,newSave]){const raw=JSON.stringify(save);const restored=JSON.parse(ctx.unpackSave(ctx.packSave(raw)));assert.deepEqual(restored,save);assert.equal(ctx.rc117ValidateStats(restored),true);}
for(const invalid of [null,[],[0,0,0,-13,0,0,0],[0,0,0,1,0,0,0],[0,0,0,-1.5,0,0,0]]){assert.equal(ctx.rc117ValidateStats({players:[{aging163:invalid}]}),false);assert.equal(ctx.rc117ValidateStats({englishRosters:{Test:[['Keeper','GK',75,{aging163:invalid}]]}}),false);}
console.log('PASS: legacy and aging save round trips, malformed aging rejected');
