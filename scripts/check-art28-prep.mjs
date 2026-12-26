// Against a locally served build. Use an isolated mobile context per viewport.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {newCB3Trial} from '../src/engine.js';
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined,args:['--enable-unsafe-swiftshader']});
try{
 for(const [width,height,render] of [[320,568,'2d'],[390,844,'3d'],[430,900,'3d']]){
  const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width,height}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const s=newCB3Trial();
  s.phase='prep';s.day=2;s.inventory.mushroom=5;
  s.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure','hearth.day1.field',
    'hearth.day1.research','hearth.day1.menu','hearth.day1.prep','hearth.day1.service','hearth.day1.report','hearth.day1.closing'],active:null};
  // Isolate the rendering case. Don't alter the actual production rarity table.
  Object.assign(s.cbBuild.collection.find(c=>c.recipeId==='mushroom_stir'),{rarity:4,baseTier:3});
  await p.addInitScript(state=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(state)),s);
  await p.goto('http://127.0.0.1:'+(Number(process.argv[2])||5297)+'/?cb3=1&title=skip&render='+render);
  await p.locator('[data-act="ui2-prep"]').first().click();
  const card=p.locator('.prep-item').nth(1);
  const image=card.locator('[data-base-tier="3"][data-rarity="4"][data-art-ready=true] .art22b-base');
  await image.waitFor({state:'visible'});
  await card.evaluate(e=>e.scrollIntoView({block:'center'}));
  await p.waitForFunction(()=>[...document.querySelectorAll('.prep-item img.art22b-base')].every(i=>i.complete&&i.naturalWidth));
  assert.ok(await image.evaluate(e=>{
   window.before={image:e,top:e.closest('.sheet-body').scrollTop,loads:0};
   document.addEventListener('load',event=>{if(event.target.matches?.('.art22b-base'))window.before.loads++},true);
   return getComputedStyle(e).filter==='none'&&getComputedStyle(e.parentElement.querySelector('.art22b-steam')).display==='none';
  }));
  for(let n=1;n<=5;n++){
   await image.tap();
   await card.locator('small').filter({hasText:'已备 '+n}).waitFor();
  }
  const actual=await image.evaluate(e=>{
   const state=JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1'));
   return {retained:e===window.before.image,loads:window.before.loads,drift:Math.abs(window.before.top-e.closest('.sheet-body').scrollTop),
    consumed:5-state.inventory.mushroom,prepared:state.prep.mushroom_stir,disabled:[...document.querySelectorAll('.prep-item')].every(x=>x.disabled)};
  });
  assert.equal(actual.retained,true);assert.equal(actual.loads,0);assert.ok(actual.drift<3);
  assert.equal(actual.consumed,5);assert.equal(actual.prepared,5);assert.equal(actual.disabled,true);
  assert.deepEqual(errors,[]);console.log(render,width,actual);
  await p.close();
 }
}finally{await browser.close()}
