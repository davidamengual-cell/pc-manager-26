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
