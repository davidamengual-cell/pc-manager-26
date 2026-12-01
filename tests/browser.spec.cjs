const {test,expect}=require('@playwright/test');
const path=require('node:path');
const url='file://'+path.resolve(__dirname,'../Beta.html');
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
