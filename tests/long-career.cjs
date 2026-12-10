const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../Beta.html'),'utf8');
const names=['rc163AgeDelta','rc163AttributeAging','ageCareerPlayer','retires','simulatedPlayerValue','potential','cpuInvestmentAmount','createLeague','advanceLeague','leagueTable','rc123Exchange'];
const code=names.map(n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);const start=html.slice(i);return start.split(/(?<=})function |\n(?=function |const |let |\/\/)/)[0].trim();}).join('\n');
const ctx=vm.createContext({s:{year:2026}});vm.runInContext(code,ctx);
const players=Array.from({length:100},(_,i)=>({age:16+i%20,q:55+i%35,pos:i%4===0?'POR':'DEL',baseValue:1000000}));
let top=Array.from({length:20},(_,i)=>'A'+i),bottom=Array.from({length:22},(_,i)=>'B'+i),cash=35000000,fixtures=0;
for(let year=2026;year<2036;year++){
 ctx.s.year=year;
 for(const p of players){const age=p.age;ctx.ageCareerPlayer(p);assert.equal(p.age,age+1);ctx.ageCareerPlayer(p);assert.equal(p.age,age+1);assert.ok(!p.aging163||p.aging163.every(v=>Number.isInteger(v)&&v>=-12&&v<=0));assert.ok(p.q>=40&&p.q<=99&&Number.isFinite(p.baseValue)&&p.baseValue>=10000);}
 const tables=[top,bottom].map((clubs,k)=>{const l=ctx.createLeague('L'+k,clubs);while(ctx.advanceLeague(l,()=>[2,1])){}fixtures+=l.results.length;const t=ctx.leagueTable(l);for(const r of t){assert.equal(r.pj,2*(clubs.length-1));assert.equal(r.pts,3*r.w+r.d);}return t;});
 [top,bottom]=ctx.rc123Exchange(top,bottom,{up:tables[1].slice(0,3).map(r=>r.club),down:tables[0].slice(-3).map(r=>r.club)});assert.equal(new Set([...top,...bottom]).size,42);
 cash+=20000000;cash-=ctx.cpuInvestmentAmount(cash,true);assert.ok(cash>=35000000&&cash<100000000);
}
assert.equal(fixtures,8420);assert.equal(ctx.retires({age:43}),true);assert.equal(ctx.retires({age:43,loan:true}),false);
console.log('PASS: ten synthetic seasons, '+fixtures+' fixtures, 1000 annual player updates');
