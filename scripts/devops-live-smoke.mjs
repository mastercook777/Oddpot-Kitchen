import {checkPortraitCapture} from './check-portrait-capture.mjs';
import {assertCelestialPixels} from './check-celestial-pixels.mjs';
// No route interception, test server, player save or credentials. Actual public Pages only.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile,appendFile} from 'node:fs/promises';
import {publishedBuild} from './published-build.mjs';
const origin='https://mastercook777.github.io/Oddpot-Kitchen/';
const version=publishedBuild(),sha=process.env.GITHUB_SHA;
const out='release-evidence';
await mkdir(out,{recursive:true});
const report={schema:1,kind:'published',version,commit:sha,pagesRunId:process.env.PAGES_RUN_ID,runId:process.env.GITHUB_RUN_ID,checkedAt:new Date().toISOString(),entry:origin,files:[],scenes:[],passed:false};
const hash=b=>createHash('sha256').update(b).digest('hex');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let browser;
try{
 assert.ok(sha&&/^[a-f0-9]{40}$/.test(sha),'expected deployed commit');
 assert.ok(report.pagesRunId,'matching successful Pages deployment is required');
 for(const path of ['portrait-capture.html','src/portrait_capture_nf02a.js','src/three_y2b_chef.js','src/three_y6_guests.js','developer.html','src/devtools_01.js','index.html','src/app.js','src/formal_ui_v2.css','standalone.html','src/three_t1_exterior.js','src/three_ld02_weather.js','src/three_y3_forest.js','src/three_z2c3_departure.js','src/celestial_clock.js','src/engine.js','src/narrative_nf01.js','src/nf_portrait_art.js','assets/portraits/kett_bust_neutral_v1.webp','assets/portraits/ami_bust_neutral_v1.webp','assets/portraits/boro_bust_neutral_v1.webp','assets/portraits/bobo_bust_neutral_v1.webp','assets/portraits/raccoon_bust_neutral_v1.webp','assets/portraits/rabbit_bust_neutral_v1.webp','assets/portraits/boar_bust_neutral_v1.webp','assets/portraits/otter_bust_neutral_v1.webp','assets/portraits/owl_bust_neutral_v1.webp','assets/portraits/mushroom_bust_neutral_v1.webp','src/cb_build_rules.js','src/diner_ambience_v077.js','src/three_ld01_crew.js','src/restaurant_scene_v075.js','src/home_kitchen_v013j.js','src/three_y2_diner.js','src/three_y4a_service.js','src/three_y3d_pose.js','src/pixels_v041.js','src/scenes_v04.js','src/field_v04.js']){
  const expected=hash(await readFile(path));let actual,status;
  for(let attempt=0;attempt<6;attempt++){
   const u=new URL(path,origin);u.searchParams.set('verify',sha+'-'+attempt);
   try{const res=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(20000)});status=res.status;if(res.ok){actual=hash(Buffer.from(await res.arrayBuffer()));if(actual===expected)break;}}catch(e){console.warn(path,String(e));}
   await pause(5000);
  }
  report.files.push({path,expected,actual,status,passed:actual===expected});
  assert.equal(actual,expected,'published file differs from checked-out commit: '+path);
 }
 const app=await readFile('src/app.js','utf8'),build=app.match(/entry.searchParams.get\('build'\)!=='([^']+)'/)?.[1];
 assert.ok(build,'cache key exists');
 const url=new URL(origin);url.searchParams.set('render','3d');url.searchParams.set('cb3','1');url.searchParams.set('build',build);url.searchParams.set('verify',sha);
 report.entry=url.href;
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 async function boot(page,u){await page.goto(u,{waitUntil:'domcontentloaded',timeout:45000});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:45000});assert.equal(await page.evaluate(()=>globalThis.__oddpotAppVersion),version);assert.equal(await page.evaluate(()=>globalThis.__oddpotBuild.version),version);}
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   const entry=new URL(url);if(width===320)entry.searchParams.set('build','cb3-t23');await boot(page,entry.href);assert.equal(new URL(page.url()).searchParams.get('build'),build);
   await page.locator('canvas[data-oddpot-title="3d"]').waitFor({state:'visible',timeout:45000});
   assert.equal(await page.evaluate(()=>localStorage.getItem('oddpot-cb3-trial-v1')),null);
   assert.ok(await page.locator('[data-t1="continue"]').isDisabled());
   const celestial=await assertCelestialPixels(page,'sun',out+'/title-'+width+'.png');
   await page.locator('[data-t1="new"]').click();
   await page.waitForFunction(()=>document.documentElement.dataset.oddpot3d==='active',null,{timeout:45000});
   const story=page.locator('[data-nf-story="hearth.day1.opening"]');await story.waitFor({timeout:45000});assert.equal(await story.getAttribute('data-nf-step'),'0');await assertRaster(page,'kett');const beforeStory=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));await page.keyboard.press('Escape');assert.equal(await story.getAttribute('data-nf-step'),'0');await page.screenshot({path:out+'/opening-'+width+'.png'});for(let i=0;i<4;i++){assert.equal(await story.getAttribute('data-nf-step'),String(i));await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await page.locator('.nf-passage').click();}await story.waitFor({state:'hidden'});const afterStory=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.deepEqual(afterStory.inventory,beforeStory.inventory);assert.equal(afterStory.coins,beforeStory.coins);assert.deepEqual(afterStory.ledger,beforeStory.ledger);assert.deepEqual(afterStory.nfStory.completed,['hearth.day1.opening']);
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.ok(saved?.cb3Trial);assert.equal(await page.evaluate(()=>localStorage.getItem('oddpot-prototype-v04')),null);
   await page.screenshot({path:out+'/restaurant-'+width+'.png'});
   assert.equal(await page.locator('.dock .t3a-prop').count(),4);assert.equal(await page.locator('[data-act="crew"]').count(),0);assert.equal(await page.locator('.stage .ui2-spot').count(),0);assert.equal(await page.locator('.r45-wallet small').count(),0);assert.equal(await page.locator('.ld-morning-tasks').count(),0);
    const board=page.locator('.ld-noticeboard-object[data-act="ui2-forecast"]');assert.equal(await board.count(),1);assert.equal(await board.getAttribute('data-ld-notice-unread'),'1');assert.ok(await page.locator('.ld-noticeboard-title').isVisible());
    await page.waitForFunction(()=>document.querySelector('canvas[data-ld-mailbox="1"][data-ld-mailbox-halo="1"][data-ld-noticeboard="1"][data-ld-noticeboard-halo="1"]'),null,{timeout:45000});
    const framing=await page.evaluate(()=>{const stage=document.querySelector('.stage'),host=stage.querySelector('.ui2-room-host'),layer=stage.querySelector('.ui2-room-mode'),canvas=stage.querySelector('canvas[data-ld-noticeboard="1"]'),board=stage.querySelector('.ld-noticeboard-object'),mail=stage.querySelector('[data-act="ld-mailbox"]'),dock=document.querySelector('.dock'),hud=document.querySelector('.r45-hud'),r=e=>e.getBoundingClientRect(),b=r(board),m=r(mail),c=r(canvas),p=JSON.parse(canvas.dataset.ldNoticeboardProjection);return {same:r(host).top===r(layer).top&&r(host).height===r(layer).height,free:r(host).bottom<=r(dock).top+2&&r(host).top>=r(hud).bottom-2,board:b.width>=44&&b.height>=44&&b.right<=m.left&&b.top>=c.top&&b.bottom<=c.bottom&&Math.abs(b.left+b.width/2-c.left-p[0])<2&&Math.abs(b.top+b.height/2-c.top-p[1])<2};});
    assert.ok(Object.values(framing).every(Boolean),JSON.stringify(framing));
    await board.click();assert.ok(await page.locator('.sheet .ui2-summary').isVisible());assert.match(await page.locator('[data-nf-day1="forecast"]').innerText(),/库存/);await page.keyboard.press('Escape');
    await page.locator('[data-act="ld-mailbox"]').click();assert.match(await page.locator('.sheet').innerText(),/今天没有新来信/);await page.keyboard.press('Escape');
   assert.ok(await page.locator('.dock .t3-utility').evaluateAll(es=>es.length>=3&&es.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'&&!!e.querySelector('svg'))));
   assert.ok(await page.locator('.r45-hud .ui2-hud-chip').evaluateAll(es=>es.length===3&&es.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)')));

   await boot(page,url.href);assert.ok(await page.locator('[data-t1="continue"]').isEnabled());await page.locator('[data-t1="continue"]').click();await page.locator('.stage.forecast').waitFor();
   const resumed=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.equal(resumed.day,saved.day);assert.equal(resumed.coins,saved.coins);assert.deepEqual(errors,[]);
   const nf03dFinish=async(id,count)=>{const lesson=page.locator('[data-nf-story="'+id+'"]');await lesson.waitFor({timeout:45000});for(let i=0;i<count;i++){assert.equal(await lesson.getAttribute('data-nf-step'),String(i));await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await page.locator('.nf-passage').click();}await lesson.waitFor({state:'hidden'});};
   await page.locator('[data-act="ui2-depart"]').click();await nf03dFinish('hearth.day1.departure',2);assert.equal(await page.locator('[data-region="spring"]').count(),0);assert.equal(await page.locator('[data-route]').count(),2);await page.waitForFunction(()=>{const c=document.querySelector('canvas[data-oddpot-departure="landscape"]');return c?.dataset.ldWeather==='clear'&&c.dataset.ldWeatherFx==='clear'&&Number(c.dataset.frames)>0;},null,{timeout:45000});
   assert.equal(await page.locator('.z2ed3-departure > .ld-weather-note').count(),0);assert.match(await page.locator('[data-nf-day1="departure"]').innerText(),/路线/);assert.equal(await page.locator('.nf04d4-loadout [data-act="bento"]').count(),1);assert.equal(await page.locator('.z2c4-hero,canvas[data-oddpot-departure="equipment"]').count(),0);
   await page.locator('[data-act="nf04d2-weapon"]').click();await page.locator('[data-act="nf04d2-pick:POT"]').click();await page.locator('[data-act="nf04d2-confirm"]').click();await page.waitForFunction(()=>document.querySelector('canvas[data-oddpot-departure="landscape"]')?.dataset.selected==='POT',null,{timeout:45000});
   await page.screenshot({path:out+'/departure-'+width+'.png'});assert.deepEqual(errors,[]);
   // NF03D real public first-day field and service; no simulated tutorial fixture.
   if(width===375){
    const readJourney=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));
    await page.locator('[data-route="safe"]').click();await page.locator('[data-act="t3-depart"]').click();
    await page.locator('[data-nf-story="hearth.day1.field"]').waitFor({timeout:45000});const fieldBefore=await readJourney();await page.waitForTimeout(1800);const fieldHeld=await readJourney();assert.equal(fieldHeld.field.elapsed,fieldBefore.field.elapsed);assert.equal(fieldHeld.field.hp,fieldBefore.field.hp);await page.screenshot({path:out+'/nf03d-field-dialogue.png'});await nf03dFinish('hearth.day1.field',3);
    await page.waitForFunction(t=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')).field.elapsed>t,fieldBefore.field.elapsed,{timeout:15000});
    await page.locator('[data-act="retreat"]').click();await page.locator('[data-act="harvest-confirm"]').waitFor({timeout:45000});await page.locator('[data-act="harvest-confirm"]').click();await nf03dFinish('hearth.day1.research',2);
    await page.locator('[data-act="to-menu"]').click();await nf03dFinish('hearth.day1.menu',2);await page.locator('[data-act="to-prep"]').click();await nf03dFinish('hearth.day1.prep',3);
    await page.locator('[data-act="open"]').click();await page.locator('[data-nf-story="hearth.day1.service"]').waitFor({timeout:45000});const serviceBefore=await readJourney();await page.waitForTimeout(1800);assert.equal((await readJourney()).service.time,serviceBefore.service.time);await page.screenshot({path:out+'/nf03d-service-dialogue.png'});await nf03dFinish('hearth.day1.service',3);await page.waitForFunction(t=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')).service.time>t,serviceBefore.service.time,{timeout:15000});report.nf03dFieldAndService=true;assert.deepEqual(errors,[]);
   }
   report.scenes.push({width,height,title3d:true,restaurant3d:true,noticeboard:true,mailbox:true,framing,continue:true,isolatedSave:true,departureWeather:true,celestial,errors});
  }catch(e){await page.screenshot({path:out+'/failure-'+width+'.png'}).catch(()=>{});throw e;}finally{await ctx.close();}
 }
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const page=await ctx.newPage();
 const legacy=new URL(origin);legacy.searchParams.set('render','3d');legacy.searchParams.set('build',build);legacy.searchParams.set('verify',sha);
 await boot(page,legacy.href);await page.locator('.stage.forecast').waitFor();assert.equal(await page.locator('.t1-screen').count(),0);assert.equal(await page.evaluate(()=>localStorage.getItem('oddpot-cb3-trial-v1')),null);await page.waitForFunction(()=>document.documentElement.dataset.oddpot3d==='active',null,{timeout:45000});await page.screenshot({path:out+'/legacy-390.png'});await ctx.close();
 report.legacy=true;
 async function assertRaster(p,id){const img=p.locator('img[data-nf-asset="'+id+'"]');await img.waitFor({state:'visible'});await img.evaluate(e=>e.decode());const info=await img.evaluate(e=>{const c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const x=c.getContext('2d');x.drawImage(e,0,0);const a=x.getImageData(0,0,c.width,c.height).data;let transparent=0,visible=0;for(let i=3;i<a.length;i+=4){if(a[i]===0)transparent++;if(a[i]>32)visible++;}return {w:c.width,h:c.height,transparent,visible};});assert.equal(info.w,768);assert.equal(info.h,1024);assert.ok(info.transparent>0&&info.visible>0);assert.equal(await p.locator('.nf-raster-fallback:visible').count(),0);}
 // The real public console launches production dialogue without test injection.
 const devctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});const devpage=await devctx.newPage(),devErrors=[];devpage.on('pageerror',e=>devErrors.push(String(e)));
 await devpage.goto(new URL('developer.html',origin).href,{waitUntil:'domcontentloaded'});await devpage.waitForFunction(()=>document.documentElement.dataset.devReady==='1',null,{timeout:45000});assert.equal(await devpage.locator('[data-dev-case]').count(),34);
 await devpage.locator('#dev-render').selectOption('2d');await devpage.locator('[data-dev-case="guest-family"]').click();await devpage.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:45000});assert.equal(await devpage.evaluate(()=>globalThis.__oddpotAppVersion),version);
 const dialogue=devpage.locator('[data-ld-life-offer="regular_visit"]');await dialogue.waitFor({timeout:45000});assert.equal(await dialogue.getAttribute('data-nf-step'),'1');await assertRaster(devpage,'ami');assert.ok(await devpage.locator('#oddpot-dev-return').isVisible());assert.equal(await devpage.locator('.z2c13-sheet .sheet-close,[data-act="nf-skip"]').count(),0);assert.ok((await devpage.locator('.nf-panel').boundingBox()).height<=156);await devpage.locator('.sheet-backdrop').click({position:{x:150,y:80}});assert.equal(await dialogue.getAttribute('data-nf-step'),'1');
 const devBefore=await devpage.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-devtools-v1')));await devpage.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await devpage.locator('.nf-passage').click();await assertRaster(devpage,'kett');assert.equal(await devpage.locator('[data-nf-side="left"][data-nf-active="1"]').count(),1);assert.equal(await devpage.locator('[data-nf-side="right"][data-nf-active="0"]').count(),1);assert.equal(await devpage.locator('.nf-listening').evaluate(e=>getComputedStyle(e).opacity),'1');await devpage.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await devpage.screenshot({path:out+'/devtools-dialogue.png'});assert.equal(await devpage.locator('[data-act="ld-life-accept"],[data-act="ld-life-skip"]').count(),0);await devpage.locator('.nf-passage').click();await dialogue.waitFor({state:'hidden'});
 const devAfter=await devpage.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-devtools-v1')));assert.equal(devAfter.inventory.mushroom,devBefore.inventory.mushroom+1);assert.deepEqual(await devpage.evaluate(()=>[localStorage.getItem('oddpot-cb3-trial-v1'),localStorage.getItem('oddpot-prototype-v04')]),[null,null]);assert.deepEqual(devErrors,[]);for(const [segment,id] of [['adventurer','boro'],['regular','bobo']]){const u=new URL('index.html',origin);for(const [k,v] of Object.entries({render:'2d',cb3:'1',dev:'1',devCase:'guest-'+segment,devReset:'1'}))u.searchParams.set(k,v);await boot(devpage,u.href);await assertRaster(devpage,id);await devpage.screenshot({path:out+'/devtools-'+id+'.png'});}for(const id of ['raccoon','rabbit','boar','otter','owl','mushroom']){const u=new URL('index.html',origin);for(const [k,v] of Object.entries({render:'2d',cb3:'1',dev:'1',devCase:'staff-'+id,devReset:'1'}))u.searchParams.set(k,v);await boot(devpage,u.href);await assertRaster(devpage,id);await devpage.screenshot({path:out+'/devtools-'+id+'.png'});}const arrival=new URL('index.html',origin);for(const [k,v] of Object.entries({render:'2d',cb3:'1',dev:'1',devCase:'visit-family',devReset:'1'}))arrival.searchParams.set(k,v);await boot(devpage,arrival.href);await devpage.locator('[data-nf-crew-actor="home-regular-visitor"]').waitFor({state:'visible',timeout:15000});await dialogue.waitFor({timeout:30000});assert.equal(await dialogue.getAttribute('data-nf-step'),'0');await devpage.screenshot({path:out+'/devtools-full-visit.png'});assert.deepEqual(devErrors,[]);await devctx.close();
 report.developer={cases:30,realDialogue:true,realReward:true,isolatedSaves:true};report.portraitCapture=await checkPortraitCapture(browser,origin,out+'/portrait-capture');report.passed=true;
}catch(e){report.error=String(e.stack||e);console.error(e);process.exitCode=1;}
finally{
 await browser?.close();
 await writeFile(out+'/release-manifest.json',JSON.stringify(report,null,2)+'\n');
 const summary='## Published verification — '+(report.passed?'PASS':'FAILED')+'\n- Version: '+version+'\n- Commit: '+sha+'\n- Pages run: '+report.pagesRunId+'\n- Entry: '+report.entry+'\n- Real browser widths passed: '+report.scenes.length+'/3\n- Legacy: '+(report.legacy?'pass':'not verified')+'\n'+(report.error?'\nVerification failed; inspect artifact/logs.\n':'');
 console.log(summary);if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,summary);
}
