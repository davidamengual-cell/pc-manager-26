const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='file://'+path.resolve(__dirname,'../Beta.html');
// Fail immediately on invalid inline JavaScript instead of waiting for missing UI in every test.
const fs=require('node:fs');
const html=fs.readFileSync(path.resolve(__dirname,'../Beta.html'),'utf8');
for(const script of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)){new Function(script[1]);}

for(const country of ['ES','EN','IT','DE','FR','AR','BR']){
 test('new career '+country,async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.locator('#rc2country').selectOption(country);
  await expect(page.locator('#club option').first()).toBeAttached();
  await page.getByRole('button',{name:'Empezar carrera'}).click();
  await expect(page.getByRole('button',{name:'Avanzar semana'})).toBeVisible({timeout:30000});
  expect(errors).toEqual([]);
 });
}
test('mobile menu and career resume',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(url);
 await page.getByRole('button',{name:'Empezar carrera'}).click();
 await expect(page.locator('#rc95menu')).toBeVisible();
 await page.locator('#rc95menu').click();await expect(page.locator('#rc95menu')).toHaveAttribute('aria-expanded','true');
 await page.reload();await page.getByRole('button',{name:'Continuar partida'}).click();
 await expect(page.getByRole('button',{name:'Avanzar semana'})).toBeVisible();
});

test('English match result and portable save round trip',async({page,context})=>{
 test.setTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.locator('#rc2country').selectOption('EN');
 await page.getByRole('button',{name:'Empezar carrera'}).click();
 const before=await page.evaluate(()=>({year:s.year,week:s.week,club:s.englishManager.club}));
 await page.getByRole('button',{name:'Avanzar semana'}).click();
 const simulate=page.getByRole('button',{name:'Simular resto',exact:true});
 if(await simulate.isVisible()){await simulate.click();const confirm=page.getByRole('button',{name:'Confirmar resultado',exact:true});if(await confirm.isVisible())await confirm.click();}
 await expect.poll(()=>page.evaluate(()=>s.week),{timeout:30000}).toBe(before.week+1);
 const expected=await page.evaluate(()=>({year:s.year,week:s.week,club:s.englishManager.club,results:s.england.leagues.map(l=>l.results.length)}));
 const downloadPromise=page.waitForEvent('download');await page.evaluate(()=>exportGame());const download=await downloadPromise;const file=await download.path();
 const fresh=await context.browser().newContext();try{const p=await fresh.newPage();await p.goto(url);await p.locator('#rc4file').setInputFiles(file);await expect(p.getByRole('button',{name:'Avanzar semana'})).toBeVisible({timeout:30000});expect(await p.evaluate(()=>({year:s.year,week:s.week,club:s.englishManager.club,results:s.england.leagues.map(l=>l.results.length)}))).toEqual(expected);}finally{await fresh.close();}
 expect(errors).toEqual([]);
});

for(const country of ['ES','EN','IT','DE','FR','AR','BR']){
 test('five consecutive weeks '+country,async({page})=>{
  test.setTimeout(180000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.locator('#rc2country').selectOption(country);
  await page.getByRole('button',{name:'Empezar carrera'}).click();
  const initial=await page.evaluate(()=>({year:s.year,week:s.week,club:rc5Data(rc5Country()).club}));
  for(let i=1;i<=5;i++){
   const target=initial.week+i;
   for(let attempt=0;attempt<5;attempt++){
    if(await page.evaluate(()=>s.week)>=target)break;
    await page.getByRole('button',{name:'Avanzar semana',exact:true}).click();
    const simulate=page.getByRole('button',{name:'Simular resto',exact:true});
    if(await simulate.isVisible())await simulate.click();
    const confirm=page.getByRole('button',{name:'Confirmar resultado',exact:true});
    if(await confirm.isVisible())await confirm.click();
    await expect(page.getByRole('button',{name:'Avanzar semana',exact:true})).toBeVisible({timeout:30000});
   }
   expect(await page.evaluate(()=>s.week)).toBe(target);
  }
  await page.reload();await page.getByRole('button',{name:'Continuar partida'}).click();
  expect(await page.evaluate(()=>({year:s.year,week:s.week,club:rc5Data(rc5Country()).club}))).toEqual({...initial,week:initial.week+5});
  expect(errors).toEqual([]);
 });
}

test('Spanish career season rollover and reload',async({page})=>{
 test.setTimeout(300000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.locator('#rc2country').selectOption('ES');
 await page.getByRole('button',{name:'Empezar carrera'}).click();
 const initial=await page.evaluate(()=>({year:s.year,id:s.id,length:seasonLength(),club:s.clubs[s.id].name}));
 // Exercise the real weekly transition directly to avoid waiting through live animation.
 for(let i=0;i<initial.length;i++){
  await page.evaluate(()=>{play();if(!save())throw Error('save failed');});
  expect(await page.evaluate(()=>s.week)).toBe(i+1);
 }
 const old=await page.evaluate(()=>({year:s.year,closed:s.leagueClosed,club:s.clubs[s.id].name}));
 expect(old).toEqual({year:initial.year,closed:true,club:initial.club});
 await page.evaluate(()=>{play();if(!save())throw Error('season save failed');});
 const next=await page.evaluate(()=>({year:s.year,week:s.week,id:s.id,club:s.clubs[s.id].name,clubs:s.clubs.length,top:s.clubs.filter(c=>c.div===1).length,bottom:s.clubs.filter(c=>c.div===2).length,reset:s.clubs.every(c=>['p','w','d','l','gf','ga'].every(k=>c[k]===0))}));
 expect(next).toEqual({year:initial.year+1,week:0,id:initial.id,club:initial.club,clubs:42,top:20,bottom:22,reset:true});
 await page.reload();await page.getByRole('button',{name:'Continuar partida'}).click();
 expect(await page.evaluate(()=>({year:s.year,week:s.week,id:s.id}))).toEqual({year:next.year,week:0,id:initial.id});
 expect(errors).toEqual([]);
});

for(const country of ['EN','IT','DE','FR','AR','BR']){
 test('full career season rollover '+country,async({page})=>{
  test.setTimeout(300000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.locator('#rc2country').selectOption(country);
  await page.getByRole('button',{name:'Empezar carrera'}).click();
  const initial=await page.evaluate(()=>({year:s.year,week:s.week,length:seasonLength(),club:rc5Data(rc5Country()).club}));
  for(let i=initial.week;i<initial.length;i++){
   await page.evaluate(()=>{play();if(!save())throw Error('save failed');});
   expect(await page.evaluate(()=>s.week)).toBe(i+1);
  }
  await page.evaluate(()=>{play();if(!save())throw Error('season save failed');});
  const next=await page.evaluate(()=>({year:s.year,week:s.week,country:rc5Country(),club:rc5Data(rc5Country()).club}));
  expect(next).toEqual({year:initial.year+1,week:0,country,club:initial.club});
  await page.reload();await page.getByRole('button',{name:'Continuar partida'}).click();
  expect(await page.evaluate(()=>({year:s.year,week:s.week,country:rc5Country(),club:rc5Data(rc5Country()).club}))).toEqual(next);
  expect(errors).toEqual([]);
 });
}

test('RC14.5 Spanish live UI, substitution, summary and finance',async({page})=>{
 test.setTimeout(180000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:390,height:844});
 await page.goto(url);await page.locator('#rc2country').selectOption('ES');
 await page.getByRole('button',{name:'Empezar carrera'}).click();
 await page.evaluate(()=>rc5Nav('Clasificación'));
 await expect(page.getByRole('columnheader',{name:'DG',exact:true}).first()).toBeVisible();
 await page.evaluate(()=>rc5Nav('Finanzas'));
 await expect(page.locator('.desk-tile').filter({hasText:'Ingresos registrados'})).toBeVisible();
 await expect(page.locator('.desk-tile').filter({hasText:'Caja final prevista'})).toBeVisible();
 await page.evaluate(()=>rc5Nav('Alineación'));
 await expect(page.locator('.rc81-heading')).toContainText('disponibles');
 await page.evaluate(()=>rc5Nav('Previa'));
 await page.getByRole('button',{name:'Jugar en directo'}).click();
 await expect(page.locator('.rc145-score-team')).toHaveCount(2);
 await expect(page.locator('.rc145-live-pitch')).toBeVisible();
 await expect(page.locator('#live-minute')).toContainText('PAUSA');
 await expect(page.locator('.rc145-stat')).toHaveCount(2);
 await page.evaluate(()=>{for(let i=0;i<20;i++)liveStep(false);liveRefresh();});
 await page.getByRole('button',{name:'Sustituir jugador'}).click();
 const data=await page.evaluate(()=>{const out=+document.getElementById('live-out').value;const options=[...document.getElementById('live-in').options];return {out,positions:options.map(o=>rc84Factor(s.players[+o.value].pos,s.players[out].pos)),inc:+options[0]?.value,text:options[0]?.textContent};});
 expect(data.positions.length).toBeGreaterThan(0);
 expect(data.positions).toEqual(data.positions.slice().sort((a,b)=>b-a));
 expect(data.text).toContain('Recomendado');expect(data.text).toContain('%');
 await page.getByRole('button',{name:'Confirmar cambio'}).click();
 expect(await page.evaluate(({out,inc})=>live.subs===1&&!live.xi.includes(out)&&live.xi.includes(inc),data)).toBe(true);
 await expect(page.locator('#live-minute')).toContainText('1/5');
 await page.getByRole('button',{name:'Simular resto'}).click();
 await expect(page.locator('#rc145-summary')).toBeVisible();
 await expect(page.locator('#rc145-summary')).toContainText('Final del partido');
 await page.locator('#rc145-summary').getByRole('button',{name:'Continuar'}).click();
 await expect(page.locator('#rc145-summary')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Avanzar semana'})).toBeVisible();
 expect(errors).toEqual([]);
});
test('RC14.5 initial rating caps',async({page})=>{
 await page.goto(url);
 expect(await page.evaluate(()=>[17,18,20,22,24].map(a=>rc145InitialRating(94,a)))).toEqual([69,74,79,84,94]);
});


for(const country of ['EN','IT','DE','FR','AR','BR']){
 test('RC14.8 international live scoreboard '+country,async({page})=>{
  test.setTimeout(120000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.locator('#rc2country').selectOption(country);
  await page.getByRole('button',{name:'Empezar carrera'}).click();
  // Some calendars have no league fixture in the first shared week.
  for(let i=0;i<8;i++){
   if(await page.evaluate(c=>!!(c==='EN'?enLiveFixture():euFixture(c)),country))break;
   await page.evaluate(()=>rc952Simulate());
  }
  expect(await page.evaluate(c=>!!(c==='EN'?enLiveFixture():euFixture(c)),country)).toBe(true);
  await page.evaluate(()=>rc5Nav('Previa'));
  await page.getByRole('button',{name:'Jugar en directo',exact:true}).click();
  await expect(page.locator('.rc145-score-team')).toHaveCount(2);
  await expect(page.locator('.rc145-live-pitch')).toBeVisible();
  await expect(page.locator('.rc146-progress')).toHaveJSProperty('value',0);
  await page.evaluate(c=>{for(let i=0;i<20;i++){if(c==='EN')enLiveStep(false);else euStep(false);}if(c==='EN')rc144EnRefresh();else rc144EuRefresh();},country);
  await expect(page.locator('.rc146-progress')).toHaveJSProperty('value',20);
  await expect(page.locator('.rc146-status')).toContainText('Energía:');
  await expect(page.locator('.rc146-shots')).toContainText('Disparos');
  await expect(page.locator('.rc150-possession')).toBeVisible();
  const possession=await page.evaluate(c=>{const m=c==='EN'?enLive:euLive;return {values:rc150Possession(m),minutes:m.possessionMinutes};},country);
  expect(possession.minutes).toBe(20);
  expect(possession.values.reduce((a,b)=>a+b,0)).toBe(100);
  expect(possession.values.every(v=>Number.isInteger(v)&&v>=25&&v<=75)).toBe(true);
  await page.getByRole('button',{name:'Simular resto',exact:true}).click();
  await expect(page.locator('.rc146-progress')).toHaveJSProperty('value',90);
  await expect(page.locator('.rc146-status')).toContainText('Final');
  const summary=page.locator('.rc149-summary');
  await expect(summary).toBeVisible();
  await expect(summary).toContainText('Final del partido');
  const match=await page.evaluate(c=>{const m=c==='EN'?enLive:euLive;return {shots:m.shots.join(' – '),subs:m.subs+'/5'};},country);
  await expect(summary.locator('.desk-tile').filter({hasText:'Disparos local'})).toContainText(match.shots);
  await expect(summary.locator('.desk-tile').filter({hasText:'Cambios'})).toContainText(match.subs);
  await expect(summary).toContainText('Expulsiones del equipo');
  const finalPossession=await page.evaluate(c=>rc150Possession(c==='EN'?enLive:euLive).map(x=>x+'%').join(' – '),country);
  await expect(summary.locator('.desk-tile').filter({hasText:'Posesión local'})).toContainText(finalPossession);
  const ratings=await page.evaluate(c=>{const m=c==='EN'?enLive:euLive;const rows=rc151Ratings(m,c);return {rows,minutes:Object.values(m.minutes||{}).filter(x=>x>0).length,goals:(m.scorers||[]).length};},country);
  expect(ratings.rows.length).toBe(ratings.minutes);
  expect(ratings.rows.length).toBeGreaterThan(0);
  expect(ratings.rows.every(p=>typeof p.name==='string'&&p.name.trim().length>0&&p.name!=='undefined'&&p.name!=='null')).toBe(true);
  const rosterNames=await page.evaluate(c=>{const m=c==='EN'?enLive:euLive;return c==='EN'?englishRoster(m.club).map(p=>p[0]):euConfig(c)[2]()[m.club].map(p=>p.name);},country);
  expect(ratings.rows.every(p=>rosterNames.includes(p.name))).toBe(true);
  expect(ratings.rows.every(p=>Number.isFinite(p.score)&&p.score>=1&&p.score<=10&&p.min>0&&p.min<=90)).toBe(true);
  expect(ratings.rows.reduce((n,p)=>n+p.g,0)).toBe(ratings.goals);
  const individual=await page.evaluate(c=>{const m=c==='EN'?enLive:euLive;const own=m.pair.indexOf(m.club);return {shots:m.shots[own],goals:m.g[own],details:m.goalDetails||[],played:Object.keys(m.minutes||{})};},country);
  expect(ratings.rows.reduce((n,p)=>n+p.shots,0)).toBe(individual.shots);
  expect(individual.details.length).toBe(ratings.goals);
  expect(ratings.rows.reduce((n,p)=>n+p.a,0)).toBe(individual.details.filter(g=>g.assist!==null).length);
  expect(ratings.rows.every(p=>Number.isInteger(p.shots)&&p.shots>=p.g&&Number.isInteger(p.a)&&p.a>=0)).toBe(true);
  expect(individual.details.every(g=>individual.played.includes(String(g.scorer))&&(g.assist===null||(g.assist!==g.scorer&&individual.played.includes(String(g.assist)))))).toBe(true);
  await expect(summary.locator('.rc151-ratings')).toContainText('Asist.');
  await expect(summary.locator('.rc151-ratings')).toContainText('Disparos');
  expect(ratings.rows.map(p=>p.score)).toEqual(ratings.rows.map(p=>p.score).sort((a,b)=>b-a));
  await expect(summary.locator('.rc151-mvp')).toContainText(ratings.rows[0].name);
  await expect(summary.locator('.rc151-ratings tbody tr')).toHaveCount(ratings.rows.length);
  await summary.getByText('Goles e incidencias',{exact:true}).click();
  await expect(summary.locator('details')).toHaveAttribute('open','');
  const seasonBefore=await page.evaluate(c=>{const m=c==='EN'?enLive:euLive;const ps=c==='EN'?englishRoster(m.club):euConfig(c)[2]()[m.club];return {year:s.year,club:m.club,abandoned:!!m.abandoned,rows:ps.map((p,i)=>({id:c==='EN'?i:p.id,z:JSON.parse(JSON.stringify((c==='EN'?p[3]:p)?.worldStats?.[s.year]||{}))}))};},country);
  const before=await page.evaluate(()=>s.week);
  await page.getByRole('button',{name:'Confirmar resultado',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>s.week),{timeout:30000}).toBe(before+1);
  const seasonAfter=await page.evaluate(({c,club,year})=>{const ps=c==='EN'?englishRoster(club):euConfig(c)[2]()[club];return ps.map((p,i)=>({id:c==='EN'?i:p.id,z:(c==='EN'?p[3]:p)?.worldStats?.[year]||{}}));},{c:country,club:seasonBefore.club,year:seasonBefore.year});
  if(!seasonBefore.abandoned){for(const p of ratings.rows){const old=seasonBefore.rows.find(x=>x.id===p.id).z,now=seasonAfter.find(x=>x.id===p.id).z;for(const [k,v] of Object.entries({detailPJ:1,detailG:p.g,assists:p.a,shots:p.shots,rating10:Math.round(p.score*10),mvp:p.id===ratings.rows[0].id?1:0}))expect(now[k]).toBe((old[k]||0)+v);}}
  const saved=await page.evaluate(()=>{const d=decodeCareer(packSave(JSON.stringify(s)));return !!d&&rc117ValidateStats(d);});
  expect(saved).toBe(true);
  if(!seasonBefore.abandoned){for(const p of ratings.rows){const z=seasonAfter.find(x=>x.id===p.id).z,old=seasonBefore.rows.find(x=>x.id===p.id).z;expect(z.recent.length).toBe(Math.min(10,(old.recent||[]).length+1));expect(z.recent.at(-1)).toMatchObject({min:p.min,g:p.g,a:p.a,shots:p.shots,rating10:Math.round(p.score*10),mvp:p.id===ratings.rows[0].id?1:0});}
  const profile=await page.evaluate(c=>{const d=rc5Data(c);return rc72Roster(c,d).find(p=>p.history?.[s.year]?.recent?.length);},country);
  expect(profile).toBeTruthy();
  const panel=await page.evaluate(p=>rc75Panel(p),profile);
  expect(panel).toContain('rc155-form');expect(panel).toContain('Notas de los últimos partidos');}
  const formChecks=await page.evaluate(()=>{const rows=Array.from({length:12},(_,i)=>({rating10:50+i*3}));let recent=[];for(const p of rows)recent=rc155Append(recent,p);return {length:recent.length,first:recent[0].rating10,up:rc155Trend(recent),down:rc155Trend(recent.slice().reverse()),flat:rc155Trend(Array.from({length:4},()=>({rating10:70}))),short:rc155Trend(recent.slice(0,3)),legacy:rc155ValidRecent({}),invalid:rc155ValidRecent({detailPJ:12,recent:rows})};});
  expect(formChecks).toEqual({length:10,first:56,up:'Ascendente',down:'Descendente',flat:'Estable',short:'Datos insuficientes',legacy:true,invalid:false});
  const history=await page.evaluate(c=>rc153History({history:{[s.year]:{pj:1,min:90,g:1,y:0,r:0,detailPJ:1,detailG:1,assists:0,shots:2,rating10:75,mvp:1}}}),country);
  expect(history).toContain('50%');expect(history).toContain('7.50');
  const ranks=await page.evaluate(c=>{const d=rc5Data(c),rows=rc154Rows(c,d,'club');return {club:d.club,rows,rankings:['g','a','shots','avg','mvp'].map(k=>({k,rows:rc154Rank(rows,k)}))};},country);
  expect(ranks.rows.every(p=>p.club===ranks.club)).toBe(true);
  if(!seasonBefore.abandoned){expect(ranks.rows.some(p=>p.detailPJ>0)).toBe(true);}
  for(const {k,rows} of ranks.rankings){expect(rows.length).toBeLessThanOrEqual(30);expect(rows.map(p=>p[k])).toEqual(rows.map(p=>p[k]).sort((a,b)=>b-a));expect(rows.every(p=>k==='g'?p.g>0:p.detailPJ>0&&(k==='avg'||p[k]>0))).toBe(true);}
  await page.evaluate(()=>rc5Nav('Rankings'));
  await expect(page.locator('.rc154-rankings')).toBeVisible();
  await page.getByLabel('Ámbito',{exact:true}).selectOption('club');
  await page.getByLabel('Estadística',{exact:true}).selectOption('avg');
  await expect(page.locator('.rc154-rankings')).toContainText('Nota media');
  expect(errors).toEqual([]);
 });
}

for(const country of ['ES','EN','IT','DE','FR','AR','BR']){
 test('RC16.0 weekly training '+country,async({page})=>{
 test.setTimeout(120000);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.locator('#rc2country').selectOption(country);await page.getByRole('button',{name:'Empezar carrera'}).click();await page.evaluate(()=>rc5Nav('Entrenamiento'));await expect(page.locator('.rc160-training')).toBeVisible();await page.getByLabel('Tipo de entrenamiento',{exact:true}).selectOption('recovery');await page.getByLabel('Intensidad',{exact:true}).selectOption('high');const before=await page.evaluate(()=>s.week);await page.evaluate(()=>rc952Simulate());await expect.poll(()=>page.evaluate(()=>s.week),{timeout:30000}).toBe(before+1);const result=await page.evaluate(()=>{const t=JSON.stringify(s.training160);rc160Apply();return {plan:s.training160,same:t===JSON.stringify(s.training160),saved:decodeCareer(packSave(JSON.stringify(s)))?.training160,injured:rc160Effect({injuryDays:2},'DEL',{focus:'attack',intensity:'high'}),normal:rc160Effect({},'DEL',{focus:'balanced',intensity:'normal'})};});expect(result.plan.focus).toBe('recovery');expect(result.plan.intensity).toBe('high');expect(result.plan.report.count).toBeGreaterThan(0);expect(result.plan.report.energy).toBeGreaterThanOrEqual(0);expect(result.same).toBe(true);expect(result.saved).toEqual(result.plan);expect(result.injured).toEqual({energy:0,morale:0});expect(result.normal).toEqual({energy:0,morale:0});await page.evaluate(()=>rc5Nav('Entrenamiento'));await page.getByLabel('Tipo de entrenamiento',{exact:true}).selectOption('technical');await page.evaluate(()=>rc952Simulate());const progress=await page.evaluate(()=>{const c=rc5Country(),d=rc5Data(c),p=rc72Roster(c,d).find(p=>p.training161);const saved=decodeCareer(packSave(JSON.stringify(s)));const clone={q:70,pos:'MED'},base=rc75Attributes(clone);for(let i=0;i<100;i++)rc161Progress(clone,'MED',{focus:'technical',intensity:'high'});return {p,valid:!!saved&&rc117ValidateStats(saved),base,trained:rc75Attributes(clone),cap:clone.training161,injured:rc161Progress({injuryDays:1},'MED',{focus:'technical',intensity:'high'}),recovery:rc161Progress({},'MED',{focus:'recovery',intensity:'high'}),invalid:rc161Valid([81,0,0,0,0,0,0])};});expect(progress.p).toBeTruthy();expect(progress.p.training161).toEqual([3,3,3,0,0,0,0]);expect(progress.valid).toBe(true);expect(progress.cap).toEqual([80,80,80,0,0,0,0]);expect(progress.trained.slice(0,3).map((a,i)=>a[1]-progress.base[i][1])).toEqual([8,8,8]);expect(progress.injured).toBe(0);expect(progress.recovery).toBe(0);expect(progress.invalid).toBe(false);expect(errors).toEqual([]);
 });
}

test('RC16.3 physical decline, goalkeeper delay, mitigation and annual idempotence',async({page})=>{
 await page.goto(url);await page.locator('#rc2country').selectOption('ES');await page.getByRole('button',{name:'Empezar carrera'}).click();
 const x=await page.evaluate(()=>{const p={q:75,age:34,pos:'DEF',potential:85},g={q:75,age:34,pos:'POR',potential:85},m={q:75,age:34,pos:'DEF',potential:85,physical163:12};const a=rc75Attributes(p);ageCareerPlayer(p);ageCareerPlayer(g);ageCareerPlayer(m);const b=rc75Attributes(p),snap=JSON.stringify(p);ageCareerPlayer(p);return {loss:[rc163Loss(28,'DEF'),rc163Loss(29,'DEF'),rc163Loss(35,'DEF'),rc163Loss(35,'POR')],p:p.decline163,g:g.decline163,m:m.decline163,reset:m.physical163,once:snap===JSON.stringify(p),speed:a[3][1]-b[3][1],stamina:a[6][1]-b[6][1],valid:rc163Valid(undefined)&&!rc163Valid([41,0]),profile:rc163Profile(p)};});
 expect(x.loss).toEqual([[0,0],[1,0],[3,2],[2,1]]);expect(x.p).toEqual([1,0]);expect(x.g).toEqual([1,0]);expect(x.m).toBeUndefined();expect(x.reset).toBe(0);expect(x.once).toBe(true);expect(x.speed).toBe(3);expect(x.stamina).toBe(2);expect(x.valid).toBe(true);expect(x.profile).toContain('Envejecimiento físico');
});
