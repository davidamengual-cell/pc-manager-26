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
