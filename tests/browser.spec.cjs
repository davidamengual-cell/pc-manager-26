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
