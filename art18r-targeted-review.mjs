import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {readFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {stageCB3Migration,activateCB3,newGame,beginLiveResearch} from './src/engine.js';
const out='art18r-evidence';await mkdir(out,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5191','--strictPort'],{stdio:'inherit'});await wait(900);
const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let page=null;
try{
 for(const [v,ids,tech] of [['WOK',['garlic','mushroom'],'flip'],['POT',['chicken','mushroom'],'gentle'],['GRILL',['beef','garlic'],'brush'],['STEAM',['cloud_rice','chicken'],'vent']]){
  if(page)await page.close();page=await browser.newPage({viewport:{width:375,height:667},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async r=>{const name=new URL(r.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\.js$/.test(name))return r.abort();await r.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
  const state=newGame(15742);state.onboarding.enabled=false;
  if(v==='GRILL')state.kitchen.grillOwned=true;
  if(v==='STEAM'){state.activeWorld='cloud';state.cloudProgress={localCrew:true};state.menu=['cloud_rice_chicken','sour_rice','cloud_potato_rice'];state.recipes=Object.fromEntries(state.menu.map(id=>[id,72]));state.kitchen.steamerOwned=true;}
  for(const id of ids)state.inventory[id]=10;
  assert.equal(stageCB3Migration(state).status,'staged');assert.ok(activateCB3(state));state.phase='research';assert.ok(beginLiveResearch(state,ids,v));
  await page.addInitScript(s=>localStorage.setItem('oddpot-prototype-v04',JSON.stringify(s)),state);
  await page.goto('http://127.0.0.1:5191/?render=3d',{waitUntil:'domcontentloaded'});
  const art=page.locator('canvas[data-oddpot-research="3d"][data-workbench="cb2-r2b"]');await art.waitFor({state:'visible',timeout:20000});assert.equal(await art.getAttribute('data-cookware'),v);
  if(v==='GRILL'){for(const id of ids)await page.locator('[data-grill-thread="'+id+'"]').click();await page.locator('[data-grill-lane="middle"]').click();}else{for(const id of ids)await page.locator('[data-live-drop="'+id+'"]').click();}
  await page.locator('[data-act="live-action:'+tech+'"]').click();await wait(700);await page.screenshot({path:out+'/live-'+v+'.png'});
  await page.waitForFunction(()=>{const c=document.querySelector('#v063-clock,#v014c-clock');return c&&parseFloat(c.textContent)>=8.5},null,{timeout:90000});
  await page.locator('[data-act="live-finish"]').click();const plated=page.locator('.r43-hero canvas[data-plated-type]');await plated.waitFor({state:'visible',timeout:20000});assert.equal(await plated.getAttribute('data-plated-type'),v);assert.ok(Number(await plated.getAttribute('data-plated-pieces'))>=6);assert.equal(await plated.getAttribute('data-plated-liquid'),String(v==='POT'));await wait(700);await page.screenshot({path:out+'/receipt-'+v+'.png'});
  await page.locator('[data-act="cb3-collect"]').click();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('oddpot-prototype-v04')).lastCook?.cbCollected===true);const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-prototype-v04')));for(const id of ids)assert.equal(saved.inventory[id],9);assert.deepEqual(errors,[]);console.log('PASS',v,ids.join(','), 'inventory 10 -> 9');
 }
 console.log('ART18R ALL FOUR COOKWARE PASS');
}catch(e){console.error(e);if(page)await page.screenshot({path:out+'/failure.png'}).catch(()=>{});process.exitCode=1;}finally{await browser.close();server.kill();}
