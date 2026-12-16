const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../Beta.html'),'utf8');
const names=['rc517Budget','rc517CanBuy','rc125Reserve','financePost','financeYear','worldContractAffordable','worldContractRenew','worldContractSign'];
const code=names.map(n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);return html.slice(i,html.indexOf('\n',i));}).join('\n');
const ledger={entries:{},debt:100000};const pool=[{name:'Free',id:'free',pos:'DEF',wage:1000}];
const ctx=vm.createContext({s:{cash:1000000,year:2026},finance:()=>ledger,worldContractPayroll:a=>a.r.reduce((n,p)=>n+p.wage,0),worldContractTerms:(a,p)=>p,marketWage:()=>1000,worldContractPool:()=>pool,worldMarketPlayer:(a,p)=>p});
vm.runInContext(code,ctx);
assert.equal(ctx.rc517Budget(1000000),600000);
assert.equal(ctx.rc517Budget(-100),0);
assert.equal(ctx.rc125Reserve(1000000,600000,100000),true);
assert.equal(ctx.rc125Reserve(1000000,600001,100000),false);
assert.equal(ctx.rc125Reserve(1000000,600000,100001),false);
for(const fee of [-1,NaN,Infinity,1.5])assert.equal(ctx.rc125Reserve(1000000,fee,1000),false);
ctx.financePost('TV',100000);ctx.financePost('Salarios',-25000);assert.equal(ctx.s.cash,1075000);assert.equal(ledger.entries.TV+ledger.entries.Salarios,75000);ctx.s.year++;ctx.financeYear();assert.equal(ledger.opening,1075000);assert.equal(ledger.debtBase,100000);assert.equal(Object.keys(ledger.entries).length,0);
const a={c:'FR',unit:1,f:{cash:100000},r:[{name:'Player',wage:1000,until:2028}]};
assert.equal(ctx.worldContractRenew(a,0,1000,1),false);assert.equal(ctx.worldContractRenew(a,0,1200,3),true);assert.equal(a.r[0].until,2030);
a.f.cash=100;assert.equal(ctx.worldContractSign(a,0,1000,2),false);assert.equal(pool.length,1);a.f.cash=100000;assert.equal(ctx.worldContractSign(a,0,1000,2),true);assert.equal(pool.length,0);assert.equal(a.r.length,2);
console.log('PASS: finance ledger, transfer reserve and contract checks');


const cpuCode=html.split('\n').find(l=>l.startsWith('function cpuCanBuy('));
assert.ok(cpuCode);
const cpu=vm.createContext({s:{year:2026,week:0,clubs:[{div:1}],career:{assets:[{cash:1000000,stadium:12000}]}},rc517CanBuy:ctx.rc517CanBuy,loanPayroll:()=>1000,contract:p=>p,marketWage:()=>1000,tvIncome:()=>10000,sponsorIncome:()=>10000,merchandise:()=>0,crowd:()=>({revenue:0}),operatingCost:()=>1000});
vm.runInContext(cpuCode,cpu);
assert.equal(cpu.cpuCanBuy(0,{wage:1000},0),true);
assert.equal(cpu.cpuCanBuy(0,{wage:1000},-1),false);
assert.equal(cpu.cpuCanBuy(0,{wage:1000},700000),false);
cpu.s.career.assets[0].cash=100;
assert.equal(cpu.cpuCanBuy(0,{wage:1000},0),false);
console.log('PASS: RC18.1 CPU free-agent affordability and reserve');


const needsCode=html.split('\n').find(l=>l.startsWith('function rc181SquadNeeds('));
assert.ok(needsCode);
vm.runInContext(needsCode,cpu);
const roster=Object.entries({POR:2,DEF:7,MED:7,DEL:4}).flatMap(([pos,n])=>Array.from({length:n},()=>({pos,q:75,age:25})));
const needs=r=>cpu.rc181SquadNeeds(r,75);
assert.equal(needs(roster).every(n=>n.need===0),true);
assert.equal(needs(roster.filter(p=>p.pos!=='POR'))[0].pos,'POR');
assert.equal(needs(roster.filter((p,i)=>i!==2))[0].pos,'DEF');
assert.equal(needs(roster.map(p=>p.pos==='MED'?{...p,age:35}:p))[0].pos,'MED');
assert.equal(needs(roster.map(p=>p.pos==='DEL'?{...p,loan176:true}:p))[0].pos,'DEL');
assert.equal(needs(roster.map(p=>p.pos==='DEF'?{...p,q:60}:p))[0].pos,'DEF');
console.log('PASS: RC18.1 squad depth, missing starters, ageing, loans and quality');


const candidateCode=html.split('\n').find(l=>l.startsWith('function rc182CandidateScore('));
assert.ok(candidateCode);
vm.runInContext(candidateCode,cpu);
const need={pos:'DEF',missing:1,q:0}, player={pos:'DEF',q:75,age:25,potential:80};
const score=(p=player,fee=1000000,wage=2000,n=need)=>cpu.rc182CandidateScore(p,fee,n,75,wage);
assert.equal(score({...player,q:60}),-Infinity);
assert.equal(score({...player,pos:'POR'}),-Infinity);
assert.equal(score(player,-1),-Infinity);
assert.equal(score(player,0,-1),-Infinity);
assert.ok(score(player,0)>score());
assert.ok(score(player,1000000,1000)>score());
assert.ok(score({...player,age:21})>score({...player,age:30}));
assert.ok(score({...player,potential:90})>score());
assert.equal(score(player,0,2000,{pos:'DEF',missing:0,q:75}),-Infinity);
console.log('PASS: RC18.2 candidate quality, age, potential and total cost');
