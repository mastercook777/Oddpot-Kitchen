import assert from 'node:assert/strict';

async function checkSpeaker(page,tale,speaker,expression,file){
 const dialog=page.locator('.port-dialogue[data-tale="'+tale+'"][data-speaker="'+speaker+'"]');
 const face=dialog.locator('.port-portrait-dialogue[data-port-portrait="'+speaker+'"]');
 await face.waitFor({state:'visible'});
 assert.equal(await face.getAttribute('data-expression'),expression);
 const photo=await face.locator('img').evaluate(async img=>{
  await img.decode();
  const c=document.createElement('canvas');c.width=96;c.height=128;
  const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);
  const px=g.getImageData(0,0,c.width,c.height).data;
  let clear=0,ink=0;
  for(let i=3;i<px.length;i+=4){if(px[i]<8)clear++;if(px[i]>235)ink++;}
  const r=img.getBoundingClientRect(),paper=img.closest('.port-dialogue').querySelector('.port-dialogue-paper').getBoundingClientRect();
  return {file:img.currentSrc.startsWith('data:image/webp')?'inline':new URL(img.currentSrc).pathname.split('/').pop(),
   width:img.naturalWidth,height:img.naturalHeight,clear,ink,abovePaper:Math.min(paper.top,r.bottom)-Math.max(0,r.top)};
 });
 if(photo.file!=='inline')assert.equal(photo.file,file);
 assert.deepEqual([photo.width,photo.height],[768,1024]);
 assert.ok(photo.clear>200&&photo.ink>500&&photo.abovePaper>100,'transparent speaking portrait above the dialogue');
 return {tale,speaker,expression,...photo};
}

async function checkChart(page){
 const route=page.locator('.port-archipelago .port-pin[data-route="cloud_safe"]');
 await route.waitFor({state:'visible'});
 assert.equal(await route.getAttribute('aria-pressed'),'true');
 const map=await route.evaluate(async pin=>{
  const root=pin.closest('.port-archipelago'),style=getComputedStyle(root);
  const src=style.backgroundImage.match(/^url\("([^"]+)"\)$/)?.[1];
  if(!src)throw Error('Missing route map artwork');
  const image=new Image();image.src=src;await image.decode();
  const rect=pin.getBoundingClientRect(),hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
  const path=root.querySelector('svg path.sailed');
  return {image:src.startsWith('data:image/webp')?'inline':new URL(src).pathname.split('/').pop(),
   width:image.naturalWidth,height:image.naturalHeight,display:root.getBoundingClientRect().width,
   trace:path&&getComputedStyle(path).stroke!=='none'?path.getTotalLength():0,
   fog:root.querySelectorAll('.port-fog').length,
   touch:pin.contains(hit)&&rect.width>=44&&rect.height>=44};
 });
 if(map.image!=='inline')assert.equal(map.image,'skyways-cloud02.webp');
 assert.ok(map.width>=1024&&map.width===map.height&&map.display>250);
 assert.ok(map.trace>0&&map.fog>0&&map.touch,'painted route, obscured destinations and an unobstructed landing');
 return map;
}

// Exercise the same isolated sample a player can open. Do not inject a save,
// bypass a dialogue, modify the clock or reuse the chapter-one browser context.
export async function checkHarbor(browser,entry,version,out){
 const url=new URL(entry);
 url.searchParams.set('cb3','1');
 url.searchParams.set('sample','harbor');
 const isolated='oddpot-harbor-sample-v1';
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const errors=[],portraits=[];
 let diner=null;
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
  portraits.push(await checkSpeaker(page,'lease','grain','joy','mailli_delight_bust_v1.webp'));
  await tap('port-turn:next');
  await boot();
  await page.locator('[data-t1="continue"]').tap();
  await page.locator('[data-tale="lease"]').waitFor();
  assert.equal((await saved()).cloudProgress.scene.cursor,1);
  portraits.push(await checkSpeaker(page,'lease','chef','wonder','kett_wonder_bust_v1.webp'));
  await tap('port-turn:skip');
  portraits.push(await checkSpeaker(page,'stove','helper','neutral','port_alan_bust_neutral_v1.webp'));
  await page.screenshot({path:out+'/harbor-lease.png'});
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
   const packet=page.locator('canvas[data-harbor-plan="packet"][data-harbor-tier="1"]');
   await packet.waitFor({state:'visible'});
   diner=await packet.evaluate(el=>({
    plan:el.dataset.harborPlan,tables:Number(el.dataset.tableCount),cast:el.dataset.harborActors.split(','),
    calls:Number(el.dataset.nf11DrawCalls),triangles:Number(el.dataset.nf11Triangles)
   }));
   assert.equal(diner.tables,state.dining.tableCount);
   assert.ok(diner.cast.includes('chef')&&diner.cast.includes('cloud_helper'));
   assert.ok(diner.calls>0&&diner.triangles>0,'the working pier rendered in WebGL');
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
  const chart=await checkChart(page);
  await page.screenshot({path:out+'/harbor-chart.png'});
  await tap('t3-depart');
  await page.locator('#forest-canvas').waitFor();
  const field=(await saved()).field;
  assert.equal(field.zoneId,'terrace');
  assert.equal(field.weapon.type,'POT');
  assert.ok(field.voyage);
  assert.equal(field.biome.generation,'cloud02');
  assert.equal(field.biome.terrain,'paddy');
  if(url.searchParams.get('render')==='3d'){
   await page.locator('canvas[data-region="cloud"][data-landscape="paddy"]').waitFor({state:'visible'});
  }
  await page.screenshot({path:out+'/harbor-paddy.png'});
  assert.deepEqual(await page.evaluate(()=>['oddpot-cb3-trial-v1','oddpot-prototype-v04','oddpot-cb3-encore-35'].map(k=>localStorage.getItem(k))),[null,null,null]);
  assert.deepEqual(errors,[]);
  return {sample:true,isolated:true,zone:field.zoneId,localStars:0,portraits,diner,chart,terrain:field.biome.terrain,errors};
 }finally{await page.close()}
}
