import assert from 'node:assert/strict';

// Exercise the same isolated sample a player can open. Do not inject a save,
// bypass a dialogue, modify the clock or reuse the chapter-one browser context.
export async function checkHarbor(browser,entry,version,out){
 const url=new URL(entry);
 url.searchParams.set('cb3','1');
 url.searchParams.set('sample','harbor');
 const isolated='oddpot-harbor-sample-v1';
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.setDefaultTimeout(45000);
 const tap=async act=>page.locator('button[data-act="'+act+'"]:visible').first().tap();
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),isolated);
 const boot=async()=>{
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>globalThis.__oddpotAppVersion&&(!globalThis.__oddpotBuild||globalThis.__oddpotBuild.boot==='ready'));
  assert.equal(await page.evaluate(()=>globalThis.__oddpotAppVersion),version);
 };
 try{
  await boot();
  await page.locator('[data-t1="new"]').tap();
  const pass=page.locator('[data-act="portal-travel"]');
  await pass.waitFor();
  assert.equal((await saved()).chapterOne.stage,'complete');
  assert.equal((await saved()).worlds?.cloud,undefined);
  await pass.tap();
  await page.locator('[data-tale="lease"]').waitFor();
  await tap('port-turn:next');
  await boot();
  await page.locator('[data-t1="continue"]').tap();
  await page.locator('[data-tale="lease"]').waitFor();
  assert.equal((await saved()).cloudProgress.scene.cursor,1);
  await tap('port-turn:skip');
  await tap('port-turn:skip');
  await tap('port-turn:baker');
  const state=await saved();
  assert.equal(state.cloudProgress.stars,0);
  assert.equal(state.dining.tableCount,2);
  assert.equal(state.activeWorld,'cloud');
  assert.ok(state.cbBuild.chapters.cloud.active);
  assert.equal(state.cloudProgress.choices.first,'baker');
  if(url.searchParams.get('render')==='3d'){
   await page.waitForFunction(()=>document.querySelector('[data-harbor-tier="1"]'));
  }
  await page.screenshot({path:out+'/harbor-dawn.png'});
  await tap('port-office');
  await page.locator('.cloud-bill').waitFor();
  await tap('close-sheet');
  await tap('port-journal');
  await tap('port-passage');
  await tap('portal-travel');
  assert.equal((await saved()).activeWorld,'hearth');
  await tap('port-passage');
  await tap('portal-travel');
  assert.deepEqual((await saved()).inventory,state.inventory);
  await tap('ui2-depart');
  assert.equal(await page.locator('[data-route="cloud_ruins"]').count(),0);
  await page.locator('[data-route="cloud_safe"]').tap();
  await page.locator('[data-weapon="POT"]').tap();
  await tap('t3-depart');
  await page.locator('#forest-canvas').waitFor();
  const field=(await saved()).field;
  assert.equal(field.zoneId,'terrace');
  assert.equal(field.weapon.type,'POT');
  assert.ok(field.voyage);
  await page.screenshot({path:out+'/harbor-paddy.png'});
  assert.deepEqual(await page.evaluate(()=>['oddpot-cb3-trial-v1','oddpot-prototype-v04','oddpot-cb3-encore-35'].map(k=>localStorage.getItem(k))),[null,null,null]);
  assert.deepEqual(errors,[]);
  return {sample:true,isolated:true,zone:field.zoneId,localStars:0,errors};
 }finally{await page.close()}
}
