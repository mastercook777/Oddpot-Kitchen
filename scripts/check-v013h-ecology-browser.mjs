import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {expectedOfflineTitle} from './published-build.mjs';
import {mkdir} from 'node:fs/promises';
import {newGame,enterField,completeFieldSegment} from '../src/engine.js';

const out='docs/screenshots/v013h-ecology-routes';
await mkdir(out,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5173','--strictPort'],{stdio:'ignore'});
const pause=n=>new Promise(r=>setTimeout(r,n)), key='oddpot-prototype-v04',url='http://127.0.0.1:5173/';
const setup=(seed=20261015)=>{const s=newGame(seed);s.phase='field';s.inventory.cabbage=1;s.inventory.mushroom=2;return s;};
let browser;
try{
 let ready=false;
 for(let i=0;i<60;i++){try{if((await fetch(url+'index.html')).ok){ready=true;break}}catch{}await pause(250);}
 assert.ok(ready,'Vite route preview unavailable');
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  const errors=[];
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'zh-CN'});
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(([k,state])=>localStorage.setItem(k,JSON.stringify(state)),[key,setup()]);
  await page.goto(url+'index.html',{waitUntil:'networkidle'});
  // Keep the Android canvas-to-canvas GPU regression guard. ART20 uses
  // decoded HTMLImageElement assets; verify all real IDs AND direct fallback.
  const opaque=await page.evaluate(async()=>{
   const {drawHerbPixelNode}=await import('/src/field_pixel_herb_v011c.js?v=0.13.0-alpha.9');
   const {ART20_ICON_URLS}=await import('/src/ingredient_icon_art20.js?v=cb3-art20');
   const {ING}=await import('/src/data.js');
   const items=Object.keys(ING);
   const render=(id,fallback)=>{
    const cv=document.createElement('canvas');cv.width=100;cv.height=100;
    const c=cv.getContext('2d',{willReadFrequently:true});c.scale(38,38);
    const native=c.drawImage.bind(c);let images=0;
    c.drawImage=(source,...args)=>{
     if(fallback||!(source instanceof HTMLImageElement)||source.src!==ART20_ICON_URLS[id]||source.naturalWidth!==128||source.naturalHeight!==128)
      throw Error('material painter used invalid raster source: '+id);
     images++;native(source,...args);
    };
    drawHerbPixelNode(c,{key:'real-drop',id,n:1,type:'gather',claimed:false,x:1.4,y:1.4},3,false,38);
    const pixels=c.getImageData(0,0,100,100).data;let colored=0;
    for(let p=0;p<pixels.length;p+=4)if(pixels[p+3]>200)colored++;
    return {id,colored,images};
   };
   // First prove the old direct-paint route independently, including missing
   // Image support, without allowing a canvas blit or any other drawImage.
   const NativeImage=window.Image;let fallback;
   try{window.Image=undefined;fallback=items.map(id=>render(id,true));}
   finally{window.Image=NativeImage;}
   // Prime real cache, then wait only for its asynchronously decoded images.
   items.forEach(id=>render(id,false));let decoded=[];
   for(let i=0;i<100;i++){
    decoded=items.map(id=>render(id,false));
    if(decoded.every(x=>x.images===1))break;
    await new Promise(resolve=>setTimeout(resolve,20));
   }
   return {fallback,decoded,ids:items};
  });
  assert.equal(opaque.ids.length,17);
  assert.ok(opaque.fallback.every(x=>x.colored>=80&&x.images===0),JSON.stringify(opaque.fallback));
  assert.ok(opaque.decoded.every(x=>x.colored>=80&&x.images===1),JSON.stringify(opaque.decoded));

  assert.equal(await page.locator('[data-target]').count(),0,'no selectable material target is allowed');
  assert.equal(await page.locator('.target-scroller').count(),0,'obsolete target strip must not render');
  await page.locator('[data-act="departure-notebook"]').click();
  assert.match(await page.locator('.sheet .v013h-supply-hint').innerText(),/库存偏低/);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('[data-route]').count(),2);
  assert.match(await page.locator('[data-route="safe"]').innerText(),/采集路线/);
  assert.match(await page.locator('[data-route="risk"]').innerText(),/狩猎路线/);
  await page.screenshot({path:out+'/forest-routes-'+width+'.png',fullPage:true});
  await page.locator('[data-region="spring"]').click();
  assert.match(await page.locator('[data-route="spring_safe"]').innerText(),/采集路线/);
  assert.match(await page.locator('[data-route="spring_risk"]').innerText(),/狩猎路线/);
  await page.screenshot({path:out+'/spring-routes-'+width+'.png',fullPage:true});
  await page.locator('[data-route="spring_risk"]').click();
  const snap=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert.equal(snap.field.targetMode,'ecology');
  assert.equal(snap.field.dailyTarget,null);
  assert.equal(snap.field.biome.zoneId,'ember_edge','hunting enters actual ember ecology');
  assert.equal(snap.field.nodes.find(n=>n.key==='target').id,'chili');
  assert.equal(await page.locator('#forest-canvas').count(),1);
  assert.deepEqual(errors,[],'phone '+width+' JS errors');
  await page.close();
 }
 const fork=setup(27015);assert.equal(enterField(fork,'safe'),true);
 fork.field.nodes.find(n=>n.key==='target').claimed=true;assert.equal(completeFieldSegment(fork),true);
 const branch=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,locale:'zh-CN'});
 const errors=[];branch.on('pageerror',e=>errors.push(e.message));
 await branch.addInitScript(([k,state])=>localStorage.setItem(k,JSON.stringify(state)),[key,fork]);
 await branch.goto(url+'index.html',{waitUntil:'networkidle'});
 assert.equal(await branch.locator('[data-branch]').count(),2);
 assert.match(await branch.locator('[data-branch]').first().innerText(),/野蔬采集圃/);
 await branch.screenshot({path:out+'/branch-choice-320.png'});
 await branch.locator('[data-branch]').first().click();
 const state=await branch.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.equal(state.field.biome.zoneId,'forest_garden');
 assert.equal(state.field.nodes.find(n=>n.key==='target').id,'cabbage');
 assert.deepEqual(errors,[]);
 await branch.close();
 const offline=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true,locale:'zh-CN'});
 offline.on('pageerror',e=>errors.push(e.message));
 await offline.addInitScript(([k,state])=>localStorage.setItem(k,JSON.stringify(state)),[key,setup()]);
 await offline.goto(url+'standalone.html',{waitUntil:'networkidle'});
 assert.equal(await offline.title(),expectedOfflineTitle(),'offline release must match production build');
 assert.equal(await offline.locator('[data-target]').count(),0);
 assert.equal(await offline.locator('[data-route]').count(),2);
 await offline.locator('[data-route="risk"]').click();
 const actual=await offline.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.equal(actual.field.biome.zoneId,'old_tree_edge');
 assert.equal(actual.field.targetMode,'ecology');
 assert.deepEqual(errors,[]);
 await offline.screenshot({path:out+'/offline-hunting-375.png'});
 await offline.close();
 console.log('v0.13-H real Chrome 320/375/390, 14 ecological branches, no target selector, in-game and standalone routes passed');
}finally{if(browser)await browser.close();server.kill('SIGTERM');}
