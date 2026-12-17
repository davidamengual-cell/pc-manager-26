const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../Beta.html'),'utf8');
const names=['rc163Loss','rc163Valid','rc163Age','ageCareerPlayer','retires','simulatedPlayerValue','potential','cpuInvestmentAmount','createLeague','advanceLeague','leagueTable','rc123Exchange'];
const code=names.map(n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);const start=html.slice(i);return start.split(/(?<=})function |\n(?=function |const |let |\/\/)/)[0].trim();}).join('\n');
const ctx=vm.createContext({s:{year:2026}});vm.runInContext(code,ctx);
const players=Array.from({length:100},(_,i)=>({age:16+i%20,q:55+i%35,pos:i%4===0?'POR':'DEL',baseValue:1000000}));
let top=Array.from({length:20},(_,i)=>'A'+i),bottom=Array.from({length:22},(_,i)=>'B'+i),cash=35000000,fixtures=0;
for(let year=2026;year<2036;year++){
 ctx.s.year=year;
 for(const p of players){const age=p.age;ctx.ageCareerPlayer(p);assert.equal(p.age,age+1);ctx.ageCareerPlayer(p);assert.equal(p.age,age+1);assert.ok(p.q>=40&&p.q<=99&&Number.isFinite(p.baseValue)&&p.baseValue>=10000);}
 const tables=[top,bottom].map((clubs,k)=>{const l=ctx.createLeague('L'+k,clubs);while(ctx.advanceLeague(l,()=>[2,1])){}fixtures+=l.results.length;const t=ctx.leagueTable(l);for(const r of t){assert.equal(r.pj,2*(clubs.length-1));assert.equal(r.pts,3*r.w+r.d);}return t;});
 [top,bottom]=ctx.rc123Exchange(top,bottom,{up:tables[1].slice(0,3).map(r=>r.club),down:tables[0].slice(-3).map(r=>r.club)});assert.equal(new Set([...top,...bottom]).size,42);
 cash+=20000000;cash-=ctx.cpuInvestmentAmount(cash,true);assert.ok(cash>=35000000&&cash<100000000);
}
assert.equal(fixtures,8420);assert.equal(ctx.retires({age:43}),true);assert.equal(ctx.retires({age:43,loan:true}),false);
console.log('PASS: ten synthetic seasons, '+fixtures+' fixtures, 1000 annual player updates');


const reserveCode=html.split('\n').find(l=>l.startsWith('function rc186CpuReserve('));
assert.ok(reserveCode);vm.runInContext(reserveCode,ctx);
const clubs=Array.from({length:42},(_,i)=>({cash:3000000+i*2000000,payroll:50000+i*15000}));
let approved=0,rejected=0;
for(let year=0;year<10;year++){
 for(let i=0;i<clubs.length;i++){
  const buyer=clubs[i],seller=clubs[(i+1)%clubs.length];
  const fee=100000+(i%9)*500000, payroll=buyer.payroll+10000;
  const before=clubs.reduce((n,c)=>n+c.cash,0);
  if(ctx.rc186CpuReserve(buyer.cash,fee,payroll)){
   const oldCash=buyer.cash;buyer.cash-=fee;seller.cash+=fee;buyer.payroll=payroll;approved++;
   assert.ok(fee<=oldCash*.15);assert.ok(buyer.cash>=Math.max(3000000,8*buyer.payroll));
  }else{rejected++;}
  assert.equal(clubs.reduce((n,c)=>n+c.cash,0),before);
 }
 for(const c of clubs){c.cash+=2000000;c.payroll=Math.max(50000,c.payroll-5000);assert.ok(Number.isFinite(c.cash)&&c.cash>=0);}
}
assert.ok(approved>0&&rejected>0);assert.equal(approved+rejected,420);
console.log('PASS: RC18.7 synthetic ten-season CPU reserve stress test, '+approved+' approved and '+rejected+' rejected');
