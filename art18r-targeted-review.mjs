import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {readFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {newCB3Trial} from './src/engine.js';
const out='art18r-evidence';await mkdir(out,{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5191','--strictPort'],{stdio:'inherit'});await wait(900);
const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const state=newCB3Trial(15742);state.onboarding.enabled=false;state.phase='research';state.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure','hearth.day1.research','hearth.day1.menu'],active:null};
const page=await browser.newPage({viewport:{width:375,height:667},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const errors=[],results=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('browser',m.type(),m.text().slice(0,250))});
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async r=>{const name=new URL(r.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\.js$/.test(name))return r.abort();await r.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
await page.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),state);
try{
 await page.goto('http://127.0.0.1:5191/?render=3d&cb3=1&title=skip&build=cb3-art18r',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});await page.waitForSelector('canvas[data-research-stage="prep"]',{timeout:20000});
 for(const [w,h] of [[375,667],[320,568],[390,844],[430,932]]){
  await page.setViewportSize({width:w,height:h});await wait(700);
  const g=await page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),stage=r('.stage'),world=r('.r42a-world'),tray=r('.r42a-tray'),shelf=r('.r42a-shelf'),dock=r('.r42a-actions'),items=[...document.querySelectorAll('.r42a-shelf>button')],c=document.querySelector('canvas[data-research-stage="prep"]');return {w:innerWidth,h:innerHeight,ratio:world.height/stage.height,worldBottom:world.bottom,trayTop:tray.top,trayBottom:tray.bottom,shelfTop:shelf.top,shelfBottom:shelf.bottom,dockTop:dock.top,dockBottom:dock.bottom,fullyVisible:items.filter(b=>{const q=b.getBoundingClientRect();return q.top>=shelf.top-1&&q.bottom<=shelf.bottom+1;}).length,selected:items.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.ingredient),framed:c.dataset.researchWindowFramed,pose:c.dataset.researchCameraPose,items:items.length,buttonMin:Math.min(...items.map(x=>x.getBoundingClientRect().height))}});
  console.log('PREP',JSON.stringify(g));results.push(g);await page.screenshot({path:out+'/prep-'+w+'.png'});
 }
 await page.setViewportSize({width:375,height:667});await wait(500);
 await page.locator('.z2b-selected-tray [data-ingredient="chili"]').click();assert.ok(await page.locator('[data-act="start-research"]').isDisabled());await page.locator('.r42a-shelf [data-ingredient="chili"]').click();
 await page.locator('[data-act="r42a-filter:meat"]').click();assert.equal(await page.locator('.r42a-shelf [data-ingredient="chili"]').count(),0);assert.ok(await page.locator('.z2b-selected-tray [data-ingredient="chili"]').count());await page.locator('[data-act="r42a-filter:all"]').click();
 await page.locator('[data-act="start-research"]').click();await page.waitForSelector('canvas[data-research-stage="live"]',{timeout:20000});await wait(800);await page.screenshot({path:out+'/live-before-375.png'});
 await page.locator('[data-live-drop="chicken"]').click();await page.waitForFunction(()=>document.querySelector('canvas[data-research-stage="live"]')?.dataset.researchTray==='["chili"]',null,{timeout:10000});
 await page.locator('[data-live-drop="chili"]').click();await page.waitForFunction(()=>document.querySelector('canvas[data-research-stage="live"]')?.dataset.researchTray==='[]',null,{timeout:10000});await wait(600);await page.screenshot({path:out+'/live-after-375.png'});
 await page.waitForFunction(()=>parseFloat(document.querySelector('#v063-clock')?.textContent)>=8.5,null,{timeout:90000});await page.locator('[data-act="live-finish"]').click();await page.waitForSelector('.r43-hero canvas[data-plated-type="WOK"]',{timeout:20000});await wait(1200);
 for(const [w,h] of [[375,667],[320,568],[390,844]]){
  await page.setViewportSize({width:w,height:h});await wait(500);const q=await page.evaluate(()=>{const hero=document.querySelector('.r43-hero'),modal=hero.closest('.cb3-result-modal'),stage=modal.closest('.stage'),art=hero.querySelector('canvas'),ribbon=hero.querySelector('.cb3-card-ribbon'),cost=hero.querySelector('.cb3-cost'),button=modal.querySelector('[data-act="cb3-collect"]'),r=e=>{const a=e.getBoundingClientRect();return {x:a.x,y:a.y,w:a.width,h:a.height,bottom:a.bottom,right:a.right}},cs=e=>getComputedStyle(e);return {modal:r(modal),stage:r(stage),art:r(art),button:r(button),cardBorder:cs(hero).borderTopColor,ribbonBorder:cs(ribbon).borderTopColor,ribbonColor:cs(ribbon).color,cardBackground:cs(hero).backgroundImage,modalRadius:parseFloat(cs(modal).borderTopLeftRadius),cost:cost.textContent,costCount:hero.querySelectorAll('[aria-label^="Cost "]').length,rarity:art.dataset.platedRarity,buttonHit:button.contains(document.elementFromPoint(r(button).x+r(button).w/2,r(button).y+r(button).h/2))}});
  console.log('RECEIPT',w,JSON.stringify(q));await page.screenshot({path:out+'/receipt-'+w+'.png'});
  assert.ok(q.modal.w<q.stage.w-12&&q.modal.h<=q.stage.h-8&&q.modalRadius>=10);assert.match(q.cardBackground,/gradient/);assert.ok(q.art.h>=115&&q.art.w>=200&&q.art.bottom<=q.button.y+1&&q.button.h>=44&&q.buttonHit);
 }
 await page.locator('[data-act="cb3-collect"]').click();assert.equal(await page.locator('.cb3-result-modal').count(),0);const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));console.log('COLLECT',saved.lastCook?.cbCollected,saved.inventory.chicken,state.inventory.chicken);assert.ok(saved.lastCook.cbCollected);assert.equal(saved.inventory.chicken,state.inventory.chicken-1);assert.deepEqual(errors,[]);
 for(const g of results){assert.equal(g.framed,'true');assert.ok(g.ratio>=.45&&g.worldBottom<=g.trayTop+1&&g.trayBottom<=g.shelfTop+1&&g.shelfBottom<=g.dockTop+1&&g.dockBottom<=g.h+1,JSON.stringify(g));assert.ok(g.fullyVisible>=Math.min(8,g.items),JSON.stringify(g));assert.ok(g.buttonMin>=44);}
 console.log('ART18R TARGETED REVIEW PASS');
}catch(e){console.error(e);await page.screenshot({path:out+'/failure.png'}).catch(()=>{});process.exitCode=1;}
finally{await browser.close();server.kill();}
