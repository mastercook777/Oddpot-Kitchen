// CHECKPOINT ONLY: dedicated visual probe, NOT full release regression.
// Original complete 3D suite runs separately at checkpoint/3d/art01b.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir,readFile} from 'node:fs/promises';
import {newGame,enterField} from '../src/engine.js';
import {startActionField} from '../src/field_v04.js';
import {makeOrganicCanopy} from '../src/three_y5d_landscape.js';
import * as T from 'three';
for(const v of [0,1,2])for(const far of [false,true]){
 const g=makeOrganicCanopy(T,v,far);
 assert.equal(g.attributes.position.count,(far?102:132)*14);
 assert.ok(g.attributes.normal.array.every(Number.isFinite));
 g.dispose();
}
const url='http://127.0.0.1:5189/',out='docs/screenshots/art01b-visual';await mkdir(out,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5189','--strictPort'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const [width,height] of [[320,568],[390,844],[720,900]]){
  const f=newGame(15742);f.onboarding.enabled=false;f.phase='field';assert.ok(enterField(f,'safe'));startActionField(f);
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
  try{
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
   await page.addInitScript(s=>localStorage.setItem('oddpot-prototype-v04',JSON.stringify(s)),f);
   await page.goto(url+'?render=3d',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.documentElement.dataset.oddpotForest3d==='active',null,{timeout:25000});
   const canvas=page.locator('canvas[data-oddpot-forest="3d"]');assert.equal(await canvas.getAttribute('data-biome'),'herb_path');
   const shot=await page.locator('.action-forest').screenshot({path:out+'/forest-'+width+'.jpeg',type:'jpeg',quality:70,scale:'css'});
   const data=shot.toString('base64');console.log('ART01B_IMAGE_BEGIN '+width);
   for(let i=0;i<data.length;i+=3000)console.log('ART01B_IMAGE_PART '+data.slice(i,i+3000));
   console.log('ART01B_IMAGE_END '+width);assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 console.log('Dedicated ART01B visual probe only; not release gate');
}finally{await browser?.close();server.kill();}
