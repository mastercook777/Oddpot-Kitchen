import {webkit} from 'playwright';
// Loading intentionally keeps a module request open, so document.fonts.ready can
// remain pending until the load event. Check the actual system font explicitly
// for this screenshot; wait for the whole font set once startup has completed.
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
const port=Number(process.env.ODDPOT_WEBKIT_PORT||5191);
assert.ok(Number.isInteger(port)&&port>1024&&port<65536);
const base='http://127.0.0.1:'+port+'/',out='docs/screenshots/art21-webkit';
await mkdir(out,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'ignore'});
let browser;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const sizes=[[320,568],[375,667],[390,690],[390,844],[430,740],[430,932]];
const transparentEnd=s=>/(?:transparent|rgba\(0,0,0,0\))100%\)$/.test(s.replace(/\s+/g,''));
try{
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(base)).ok){ready=true;break}}catch{}await wait(250)}assert.ok(ready,'Vite server ready');
 browser=await webkit.launch({headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Real WebKit negative path: no WebGL available. Deliberately hold the optional title module
 // while inspecting the production Loading layout, then release and observe real fallback.
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(/^webgl/.test(type)||type==='experimental-webgl')return null;return get.call(this,type,...args);};});
 let release;const gate=new Promise(r=>release=r);
 await page.route('**/src/three_t1_exterior.js?*',async route=>{await gate;await route.continue();});
 try{
  await page.goto(base+'?render=3d&cb3=1',{waitUntil:'domcontentloaded'});
  await page.locator('#oddpot-boot').waitFor({state:'visible',timeout:15000});
  await page.locator('#art21-keyart').evaluate(img=>img.decode());
   await page.locator('#art21-boot-logo').evaluate(img=>img.decode());
   await page.waitForFunction(()=>document.fonts.check('13px system-ui')&&document.fonts.check('11px system-ui'),null,{timeout:10000});
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   const g=await page.evaluate(()=>{const stage=document.querySelector('.art21-boot-stage'),art=document.getElementById('art21-keyart'),logo=document.getElementById('art21-boot-logo'),info=document.querySelector('.art21-boot-info'),p=document.getElementById('oddpot-boot-progress');const s=stage.getBoundingClientRect(),a=art.getBoundingClientRect(),l=logo.getBoundingClientRect(),i=info.getBoundingClientRect(),q=p.getBoundingClientRect(),css=getComputedStyle(art);return {top:a.top-s.top,left:a.left-s.left,w:a.width,sw:s.width,h:a.height,sh:s.height,logoTop:l.top-s.top,logoBottom:l.bottom-s.top,infoTop:i.top-s.top,infoBottom:i.bottom-s.top,progress:q.height,ratio:art.naturalWidth/art.naturalHeight,mask:css.maskImage||css.webkitMaskImage};});
   assert.ok(Math.abs(g.top)<=1&&Math.abs(g.left)<=1&&Math.abs(g.w-g.sw)<=1,JSON.stringify(g));
   assert.ok(Math.abs(g.w/g.h-g.ratio)<.005&&g.h<=g.sh+1&&g.logoTop>=0&&g.logoBottom<g.h,JSON.stringify(g));
   assert.ok(g.infoTop>g.logoBottom&&g.infoBottom<=g.sh+1&&g.progress>0,JSON.stringify(g));
   assert.ok(transparentEnd(g.mask),g.mask);
   await page.screenshot({path:out+'/loading-'+width+'x'+height+'.png'});
  }
 }finally{release();}
 await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:30000});
 await page.waitForFunction(()=>document.fonts.status==='loaded',null,{timeout:15000});
 await page.evaluate(()=>document.fonts.ready.then(()=>true));
 assert.equal(await page.evaluate(()=>globalThis.__oddpotBuild.titleMode),'static');
 assert.equal(await page.locator('#oddpot-boot').isVisible(),false);
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  // WebKit updates compositor hit regions on subsequent animation frames after resizing.
  await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h&&Math.abs(visualViewport.width-w)<=1&&Math.abs(visualViewport.height-h)<=1,[width,height],{timeout:10000});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await page.locator('[data-t1="new"]').click({trial:true,timeout:10000});
  await page.locator('[data-t1="settings"]').click({trial:true,timeout:10000});
  await page.waitForFunction(()=>[...document.querySelectorAll('[data-art21-fallback] [data-t1="new"],[data-art21-fallback] [data-t1="settings"]')].length===2&&[...document.querySelectorAll('[data-art21-fallback] [data-t1="new"],[data-art21-fallback] [data-t1="settings"]')].every(x=>{const r=x.getBoundingClientRect();return x.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),null,{timeout:10000});
  const layout=await page.locator('[data-art21-fallback]').evaluate(el=>{const b=el.getBoundingClientRect(),s=getComputedStyle(el,'::before'),buttons=[...el.querySelectorAll('[data-t1="new"],[data-t1="settings"]')];return {stageW:b.width,stageH:b.height,top:s.top,left:s.left,w:parseFloat(s.width),h:parseFloat(s.height),mask:s.maskImage||s.webkitMaskImage,buttons:buttons.map(x=>{const r=x.getBoundingClientRect();return {w:r.width,h:r.height,visible:r.top>=b.top-1&&r.bottom<=b.bottom+1,hit:x.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};})};});
  assert.equal(layout.top,'0px');assert.equal(layout.left,'0px');assert.ok(Math.abs(layout.w-layout.stageW)<=1&&Math.abs(layout.w/layout.h-.75)<.005&&layout.h<=layout.stageH+1,JSON.stringify(layout));
  assert.ok(transparentEnd(layout.mask),layout.mask);
  assert.equal(layout.buttons.length,2);assert.ok(layout.buttons.every(x=>x.w>=44&&x.h>=44&&x.visible&&x.hit),JSON.stringify(layout));
  await page.screenshot({path:out+'/fallback-'+width+'x'+height+'.png'});
 }
 await page.locator('[data-t1="settings"]').click();await page.locator('[data-t1="back"]').click();
 assert.ok(await page.locator('[data-t1="new"]').isEnabled());
 assert.equal(await page.evaluate(()=>localStorage.getItem('oddpot-cb3-trial-v1')),null);
 assert.deepEqual(errors,[]);await context.close();
 console.log('Real Playwright WebKit: six Loading and fallback layouts, actual settings interaction, fresh save isolation. Not physical iOS Safari.');
}finally{await browser?.close();server.kill();}
