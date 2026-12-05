import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {newCB3Trial,newGame,createService,setServicePaused,tick,resumeBreak,closeService,ROOM_EXPANSION_COST,completeFieldSegment,enterField,chooseFieldBranch,nfBoarSpawn,nfBoarContact} from '../src/engine.js';

import {startActionField} from '../src/field_v04.js';
import {nfStoryInit,nfStorySchedule,nfStoryActive,nfStoryAdvance} from '../src/narrative_nf01.js';
const storageKey='oddpot-prototype-v04';
const url='http://127.0.0.1:5173/';
const output='docs/screenshots/v014-full-ui';
await mkdir(output,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5173','--strictPort'],{stdio:'ignore'});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const fixture=phase=>{
 const s=newGame(15742);s.onboarding.enabled=false;s.phase=phase;
 if(phase==='forecast'){s.crew.helper.hired=true;s.crew.helper.xp=6;}
 if(phase==='upgrade'){s.day=3;s.reputation=2;s.coins=500;}
 if(phase==='service'){assert.ok(createService(s,{walkable:true}));setServicePaused(s,false);}
 if(phase==='report'){
  s.phase='service';assert.ok(createService(s,{walkable:true}));setServicePaused(s,false);
  for(let t=0;t<160&&!s.service.done;t++){if(s.service.breakAt)resumeBreak(s);tick(s,1);}
  assert.ok(s.service.done);assert.ok(closeService(s));
 }
 return s;
};

async function auditSheet(page,label){
 const result=await page.evaluate(()=>{
  const sheet=document.querySelector('.z2c13-sheet'),body=sheet?.querySelector('.sheet-body');if(!body)return {error:'missing sheet'};
  const rect=e=>e.getBoundingClientRect(),b=rect(body),h=rect(sheet.querySelector('.sheet-header')),nav=sheet.querySelector(':scope > .z2c13-book-nav');
  const leaks=[...body.querySelectorAll('button')].filter(e=>!e.closest('[hidden]')&&e.getClientRects().length&&rect(e).width>0&&(rect(e).left<b.left-2||rect(e).right>b.right+2)).map(e=>e.textContent.trim().slice(0,30));
  return {head:h.bottom,body:b.top,nav:nav?rect(nav).bottom:null,leaks,scrollWidth:body.scrollWidth,clientWidth:body.clientWidth};
 });
 assert.ok(!result.error&&result.head<=result.body+2&&(result.nav===null||result.nav<=result.body+2),label+' header geometry '+JSON.stringify(result));
 assert.ok(result.scrollWidth<=result.clientWidth+2&&result.leaks.length===0,label+' horizontal containment '+JSON.stringify(result));
}
async function contrast(page,selector){
 return page.locator(selector).first().evaluate(el=>{
  const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
  const lum=a=>a.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  let bg=el;while(bg){const c=rgb(getComputedStyle(bg).backgroundColor);if(c.length>=3&&(c.length===3||c[3]>=.95)){const a=lum(rgb(getComputedStyle(el).color)),b=lum(c);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}bg=bg.parentElement;}return 0;
 });
}

 // T3c targeted text audit: inspect actual computed foreground and each opaque gradient stop.
 // For transparent text wrappers walk upward; opaque backgrounds terminate the search.
 async function auditHearthText(page,selectors,label){
  for(const selector of selectors){
   const results=await page.locator(selector).evaluateAll(es=>{
    const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
    const lum=a=>a.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
    const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
    return es.filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&e.textContent.trim()).map(e=>{
     const fg=rgb(getComputedStyle(e).color);let backgrounds=[];
     for(let p=e;p;p=p.parentElement){
      const s=getComputedStyle(p),base=rgb(s.backgroundColor);
      const stops=(s.backgroundImage.match(/rgba?\([^)]*\)/g)||[]).map(rgb).filter(c=>c.length===3||c[3]>=.95);
      if(stops.length){backgrounds=stops;if(base.length===3||base[3]>=.95)backgrounds.push(base);break}
      if(base.length===3||base[3]>=.95){backgrounds=[base];break}
     }
     return {text:e.textContent.trim().slice(0,42),color:getComputedStyle(e).color,ratio:backgrounds.length?Math.min(...backgrounds.map(b=>ratio(fg,b))):0};
    });
   });
   assert.ok(results.length>0,label+' missing '+selector);
   assert.ok(results.every(r=>r.ratio>=4.5),label+' contrast '+selector+' '+JSON.stringify(results));
  }
 }
let browser;
try{
 let ready=false;
 for(let i=0;i<60;i++){try{if((await fetch(url+'index.html')).ok){ready=true;break;}}catch{}await wait(250);}
 assert.ok(ready,'Vite server starts');
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  for(const phase of ['forecast','field','research','menu','prep','service','report','upgrade']){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'zh-CN'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.addInitScript(([key,state])=>localStorage.setItem(key,JSON.stringify(state)),[storageKey,fixture(phase)]);
   await page.goto(url,{waitUntil:'networkidle'});
   await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:22000});
   assert.equal(await page.locator(`.stage.${phase}`).count(),1,`${phase} stage exists at ${width}`);
   const layout=await page.evaluate(()=>{
    const shell=document.querySelector('.game-shell').getBoundingClientRect(),stage=document.querySelector('.stage').getBoundingClientRect();
    return {shellBottom:shell.bottom,stageBottom:stage.bottom,stageHeight:stage.height};
   });
   assert.ok(layout.shellBottom<=height+1&&layout.stageBottom<=height+1&&layout.stageHeight>120,`${phase} fits ${width}×${height}: ${JSON.stringify(layout)}`);
   if(['forecast','menu','prep','upgrade'].includes(phase)){
    const hud=await page.evaluate(()=>{const chips=[...document.querySelectorAll('.ui2-hud-chip')].map(e=>e.getBoundingClientRect()),gear=document.querySelector('.ui2-hud .hud-gear').getBoundingClientRect();return {chips:chips.map(r=>({x:r.x,y:r.y,right:r.right,bottom:r.bottom})),gear:{x:gear.x,y:gear.y,right:gear.right,bottom:gear.bottom,width:gear.width,height:gear.height}};});
    assert.equal(hud.chips.length,3);assert.ok(hud.chips.every((r,i)=>Math.abs((r.y+r.bottom)/2-(hud.chips[0].y+hud.chips[0].bottom)/2)<2&&(i===0||r.x>=hud.chips[i-1].right-1)));assert.ok(hud.gear.x>=hud.chips[2].right-1&&hud.gear.right<=width&&hud.gear.width>=44&&hud.gear.height>=44&&Math.abs(hud.gear.y+hud.gear.height/2-(hud.chips[0].y+hud.chips[0].bottom)/2)<3,'compact HUD '+JSON.stringify(hud));
   }
   if(['forecast','menu'].includes(phase)){const hotspot=page.locator('.ui2-spot[data-act="'+(phase==='forecast'?'ui2-forecast':'ui2-menu')+'"]');assert.equal((await hotspot.getAttribute('data-ui2-anchor')).split(',')[0],'0.5');const b=await hotspot.boundingBox();assert.ok(Math.abs(b.x+b.width/2-width/2)<3);}
   if(width!==375&&['prep','report'].includes(phase))await page.screenshot({path:`${output}/${phase}-${width}.png`});
   if(phase==='forecast'){
    assert.ok(await page.locator('.z2c-hud').isVisible());assert.equal(await page.locator('.day-strip').count(),0);assert.ok(await page.locator('.z2c-hud [data-game-icon="coin"]').isVisible());
    const scene=page.locator('.ui2-room-host');
    assert.equal(await scene.count(),1,'border home uses the scene-first layout');
    const rect=await scene.boundingBox();
    assert.ok(rect.height>=layout.stageHeight*.98,'scene occupies at least 60% of stage');
    assert.equal(await scene.locator('#diner-canvas').count(),1);await page.evaluate(()=>{globalThis.__ui2Shell=document.querySelector('.game-shell');globalThis.__ui2Room=document.querySelector('.ui2-room-host');globalThis.__ui2Canvas=document.querySelector('#diner-canvas')});
    await page.waitForFunction(async()=>{const art=await import('/src/hearth_assets_v016a21.js?v=0.16-a21');return art.a21AtlasReady();});
    assert.ok(await page.evaluate(async()=>{const a=await import('/src/hearth_assets_v016a21.js?v=0.16-a21');const c=document.createElement('canvas');c.width=44;c.height=36;const ctx=c.getContext('2d');if(!a.a21Sprite(ctx,'table',0,0,44,36))return false;const pixels=ctx.getImageData(0,0,44,36).data;return pixels.some((v,i)=>i%4===3&&v===255)&&pixels.some((v,i)=>i%4===3&&v===0);}), 'transparent table sprite actually decodes and draws');

    for(const act of ['stock','book','bento','crew']){
     await page.locator('.ui2-room-dock [data-act="'+act+'"]').click();
     assert.ok(await page.locator('.sheet').isVisible(),act+' uses the existing sheet');
     assert.equal(await page.locator('.z2c13-sheet .sheet-header h2').count(),1);
     assert.equal(await page.locator('.z2c13-sheet').getAttribute('data-sheet-kind'),act);
     assert.ok(await page.evaluate(()=>document.activeElement.matches('.sheet-close')&&[...document.querySelector('.game-shell').children].filter(e=>!e.matches('.sheet,.sheet-backdrop')).every(e=>e.inert)), 'drawer focuses close and isolates background');
     await page.keyboard.press('Shift+Tab');assert.ok(await page.evaluate(()=>document.activeElement.closest('.z2c13-sheet')&&!document.activeElement.matches('.sheet-close')));
     await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>document.activeElement.matches('.sheet-close')));
     const head=await page.locator('.sheet-header').boundingBox(),body=await page.locator('.sheet-body').boundingBox(),windowBox=await page.locator('.sheet').boundingBox();assert.ok(head.y+head.height<=body.y+1);assert.ok(Math.abs(windowBox.y+windowBox.height/2-height/2)<3);assert.ok(await page.evaluate(()=>globalThis.__ui2Shell===document.querySelector('.game-shell')&&globalThis.__ui2Room===document.querySelector('.ui2-room-host')&&globalThis.__ui2Canvas===document.querySelector('#diner-canvas')));if(['stock','book','crew'].includes(act))assert.ok(await page.locator('.ui2-slots .ui2-slot').count()>0);
     await auditSheet(page,phase+'/'+act+'/'+width);
     if(act==='crew'){for(const selector of ['.staff-person-head b','.staff-person-head span','.staff-buff','.staff-person>p'])if(await page.locator(selector).first().isVisible())assert.ok(await contrast(page,selector)>=4.5,selector+' paper text contrast');}
     if(act==='book'){
      assert.ok(await page.locator('.z2c13-atlas-count').isVisible());
      await page.locator('[data-book-region="all"]').click();assert.ok(await page.evaluate(()=>document.activeElement.dataset.bookRegion==='all'));assert.ok((await page.locator('[data-book-region="all"]').boundingBox()).height>=44);
      for(const type of ['WOK','POT','STEAM','GRILL']){await page.locator('[data-recipe-type="'+type+'"]').click();assert.equal(await page.locator('[data-recipe-type="'+type+'"]').getAttribute('aria-selected'),'true');assert.ok(await page.locator('.z2c13-atlas-count').isVisible());assert.ok(await page.locator('.book-item[data-book],.z2c13-empty').count()>0);}
      await page.locator('[data-book-tab="guests"]').click();assert.ok(await page.locator('.v102-guest-card').count()>0);assert.match(await page.locator('.sheet-header h2').innerText(),/客人图鉴/);
      await page.screenshot({path:output+'/z2c13-guest-'+width+'.png'});
      await page.locator('[data-book-tab="recipes"]').click();await page.locator('[data-recipe-type="WOK"]').click();await page.screenshot({path:output+'/z2c13-atlas-'+width+'.png'});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
     }
     if(act==='book')await page.keyboard.press('Escape');else await page.locator('[data-act="close-sheet"]').last().click();
     assert.equal(await page.locator('.sheet').count(),0);assert.ok(await page.evaluate(a=>document.activeElement.dataset.act===a,act),'focus returns to original scene action');
    }
    await page.locator('[data-act="settings"]').first().click();assert.equal(await page.locator('[data-act="stick-mode:floating"]').getAttribute('aria-pressed'),'true');await page.locator('[data-act="stick-mode:fixed"]').click();assert.equal(await page.locator('[data-act="stick-mode:fixed"]').getAttribute('aria-pressed'),'true');assert.equal(await page.evaluate(()=>localStorage.getItem('oddpot-ui-joystick-mode')),'fixed');await page.keyboard.press('Escape');await page.reload({waitUntil:'networkidle'});await page.locator('[data-act="settings"]').first().click();assert.equal(await page.locator('[data-act="stick-mode:fixed"]').getAttribute('aria-pressed'),'true');await page.locator('[data-act="stick-mode:floating"]').click();await page.keyboard.press('Escape');
    const door=page.locator('.ui2-spot[data-act="to-field"]');assert.ok(await door.isVisible());assert.equal(await scene.locator('.v076-home-primary').count(),0);assert.ok((await door.boundingBox()).height>=44);await page.screenshot({path:`${output}/z2c2-home-${width}.png`});
    await door.click();assert.ok(await page.locator('.z2c-hud').isVisible());assert.equal(await page.locator('.z2c4-routes [data-route]').count(),2);assert.equal(await page.locator('.z2c2-map-art').count(),1);assert.equal(await page.locator('.region-tabs,.route-options').count(),0);const map=await page.locator('.z2c2-map').boundingBox();assert.ok(map.height>=125,`departure map ${width}×${height}: ${map.height}px; expected readable minimum`);await page.locator('[data-region="spring"]').click();assert.ok(await page.locator('[data-route="spring_safe"]').isVisible());await page.locator('[data-weapon="POT"]').click();assert.equal(await page.locator('[data-weapon="POT"]').getAttribute('aria-pressed'),'true');await page.screenshot({path:output+'/z2c2-expedition-'+width+'.png'});
    assert.equal(await page.locator('.stage.field').count(),1,'door opens the real field preparation');
    const departure=page.locator('.z2ed3-departure');assert.ok(await departure.isVisible());const travelLayout=await departure.evaluate(el=>({client:el.clientHeight,scroll:el.scrollHeight}));assert.ok(travelLayout.scroll<=travelLayout.client+2,JSON.stringify(travelLayout));for(const act of ['back-from-departure','departure-notebook','bento','skip-field'])assert.ok(await page.locator('[data-act="'+act+'"]').isVisible());await page.locator('[data-act="departure-notebook"]').click();assert.ok(await page.locator('.sheet .v013h-supply-hint').isVisible());assert.ok(await page.locator('.sheet .z2ed3-travel-details').isVisible());await page.keyboard.press('Escape');await page.locator('[data-act="back-from-departure"]').click();assert.equal(await page.locator('.stage.forecast').count(),1);await page.locator('.ui2-spot[data-act="to-field"]').click();assert.equal(await page.locator('[data-weapon="POT"]').getAttribute('aria-pressed'),'true');
    await page.locator('[data-route="spring_safe"]').click();
    await page.locator('[data-act="settings"]').click();await page.locator('[data-act="stick-mode:fixed"]').click();await page.keyboard.press('Escape');
    const geometry=await page.evaluate(()=>{const box=s=>document.querySelector(s)?.getBoundingClientRect();const a=box('#field-stick'),b=box('.field-skill'),d=box('.field-compact-dock');return {stick:a?.bottom,dock:d?.top,skill:b?.bottom};});
    assert.ok(geometry.stick<=geometry.dock&&geometry.skill<=geometry.dock,'player screenshot regression: field controls must not overlap dock '+JSON.stringify(geometry));
    await page.screenshot({path:output+'/ui2-field-controls-'+width+'.png'});
    assert.deepEqual(errors,[],`A1 home runtime errors at ${width}`);
    await page.close();
    continue;
   }
   if(phase==='field')assert.equal(await page.locator('[data-route]').count(),2);
   if(['research','menu','prep'].includes(phase)){assert.equal(await page.locator('.z2b-hud').count(),1);assert.equal(await page.locator('.brand,.day-strip').count(),0);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
   if(phase==='research'){
    assert.equal(await page.locator('.v063-food-picker button').count(),12);
    assert.equal(await page.locator('.z2b-tray-slot').count(),3);
    assert.equal(await page.locator('.z2b-tray-slot.filled').count(),2);
    const id=await page.locator('.z2b-tray-slot.filled').first().getAttribute('data-ingredient');
    await page.locator('.z2b-tray-slot.filled').first().click();
    assert.equal(await page.locator('.z2b-tray-slot.filled').count(),1);
    assert.ok(await page.locator('[data-act="start-research"]').isDisabled());
    await page.locator('.z2b-pantry [data-ingredient="'+id+'"]').click();
    assert.equal(await page.locator('.z2b-tray-slot.filled').count(),2);
    await page.locator('[data-act="method:stew"]').click();
    assert.equal(await page.locator('[data-act="method:stew"]').getAttribute('aria-pressed'),'true');
    assert.ok(await page.locator('.z2b-bench-vessel svg[data-game-icon="pot"]').count());
    await page.screenshot({path:output+'/z2b-bench-'+width+'.png'});
    await page.locator('[data-act="start-research"]').click();
    assert.ok(await page.locator('.v063-live-pan').isVisible());
    assert.equal(await page.locator('.v063-live-actions .action-row').count(),1);
    await page.locator('[data-live-drop="'+id+'"]').click();
    const feedback=await page.evaluate(()=>{const f=document.querySelector('.r3-research-feedback'),h=document.querySelector('.v063-live-head'),p=document.querySelector('.v063-live-pan');return {head:h.getBoundingClientRect().bottom,top:f.getBoundingClientRect().top,bottom:f.getBoundingClientRect().bottom,pan:p.getBoundingClientRect().top,toast:!!document.querySelector('.game-toast')};});assert.ok(!feedback.toast&&feedback.head<=feedback.top+1&&feedback.bottom<=feedback.pan+1,'research feedback is in layout '+JSON.stringify(feedback));
    assert.ok(await page.locator('[data-live-drop="'+id+'"]').isDisabled());
    assert.ok(await page.locator('[data-act="live-action:gentle"]').isEnabled());
    await page.screenshot({path:output+'/z2b-live-'+width+'.png'});
   }
   if(phase==='menu'){
    await page.evaluate(()=>globalThis.__menuRoom=document.querySelector('#diner-canvas'));await page.locator('.ui2-spot[data-act="ui2-menu"]').click();
    assert.equal(await page.locator('.menu-line').count(),3);
    assert.equal(await page.locator('.v014-menu-value').count(),3);
    assert.equal(await page.locator('.menu-line .z2b-dish-art').count(),3);
    await page.locator('.menu-line').first().click();assert.ok(await page.locator('.sheet').isVisible());assert.ok(await page.locator('.z2b-menu-group').count()>0);
    const before=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).menu[0],storageKey);
    const choices=await page.locator('[data-menu-pick]:enabled').evaluateAll(es=>es.map(e=>e.dataset.menuPick));
    const picked=choices.find(x=>x.split(':')[1]!==before)||choices[0];assert.ok(picked);
    const allPicks=await page.locator('[data-menu-pick]').evaluateAll(es=>es.map(e=>e.dataset.menuPick));await page.locator('.ui2-slots .ui2-slot').nth(allPicks.indexOf(picked)).click();await page.locator('[data-menu-pick="'+picked+'"]').click();assert.equal(await page.locator('.sheet').getAttribute('data-sheet-kind'),'ui2-menu');
    assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).menu[0],storageKey),picked.split(':')[1]);await page.keyboard.press('Escape');assert.ok(await page.evaluate(()=>globalThis.__menuRoom===document.querySelector('#diner-canvas')));await page.locator('[data-act="to-prep"]').click();assert.equal(await page.locator('.stage.prep').count(),1);assert.ok(await page.evaluate(()=>globalThis.__menuRoom===document.querySelector('#diner-canvas')),'same canvas from menu into preparation');
   }
   if(phase==='prep'){
    assert.ok(await page.locator('[data-act="open"]').isVisible());
    const scene=page.locator('.ui2-room-host'),a=await scene.boundingBox();assert.ok(a.height>=layout.stageHeight*.98);await page.locator('.ui2-room-dock [data-act="ui2-prep"]').click();const d=await page.locator('.sheet').boundingBox();assert.ok(d.y>a.y&&d.y+d.height<a.y+a.height);
    assert.equal(await page.locator('.kitchen-config-slot').count(),2);
    const stock=await page.locator('.ui2-room-dock [data-act="stock"]').count();assert.equal(stock,1);
    const dish=page.locator('.prep-item:enabled').first();if(await dish.count()){
      const id=(await dish.getAttribute('data-act')).split(':')[1],before=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
      await dish.click();const after=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
      assert.equal(after.prep[id],(before.prep[id]||0)+1);assert.ok(Object.keys(before.inventory).some(i=>(after.inventory[i]||0)<before.inventory[i]));
      const a2=await scene.boundingBox();assert.ok(Math.abs(a2.y-a.y)<1&&Math.abs(a2.height-a.height)<1,'preparation remains separated after action');
    }
    await page.screenshot({path:output+'/z2b-prep-'+width+'.png'});
    await page.locator('.v014-marketing summary').click();
    await page.locator('[data-act="promo:flyer"]').click();
    assert.ok(await page.locator('.v014-marketing').getAttribute('open')!==null,'campaign choice stays expanded');
   }
   if(phase==='service'){assert.ok(await page.locator('#diner-canvas').isVisible());
    const geometry=await page.evaluate(()=>{const n=document.querySelector('#ingame-notice');n.hidden=false;n.textContent='厨具已经调整，继续营业。';const a=n.getBoundingClientRect(),h=document.querySelector('.z2a-hud').getBoundingClientRect(),band=document.querySelector('.r3-service-band').getBoundingClientRect(),room=document.querySelector('.ui2-room-host').getBoundingClientRect();const goal=document.querySelector('.v075-goal')?.getBoundingClientRect();return {noticeTop:a.top,hudBottom:h.bottom,goalBottom:goal?.bottom||0,roomBottom:room.bottom,roomTop:room.top,stageTop:document.querySelector('.stage').getBoundingClientRect().top,stageBottom:document.querySelector('.stage').getBoundingClientRect().bottom,bandTop:band.top,bandBottom:band.bottom,bandHeight:band.height};});assert.ok(geometry.noticeTop>=Math.max(geometry.hudBottom,geometry.goalBottom)-1,'service notice never overlays HUD or goal '+JSON.stringify(geometry));assert.ok(Math.abs(geometry.roomTop-geometry.stageTop)<=1&&Math.abs(geometry.roomBottom-geometry.stageBottom)<=1,'full room projection restored '+JSON.stringify(geometry));assert.ok(geometry.bandBottom<=geometry.stageBottom+1&&geometry.stageBottom-geometry.bandBottom<40&&geometry.bandHeight<=76,'compact edge HUD '+JSON.stringify(geometry));
    const guideRect=await page.locator('.v4d-service-guide').boundingBox();assert.ok(guideRect&&guideRect.height<=60,'player screenshot regression: service guidance cannot stretch vertically');await page.locator('[data-act="service-ledger"]').click();await page.locator('.sheet [data-act="settings"]').click();await page.locator('[data-act="stick-mode:fixed"]').click();await page.keyboard.press('Escape');assert.equal(await page.locator('.sheet').getAttribute('data-sheet-kind'),'service-ledger');await page.keyboard.press('Escape');const pad=page.locator('#diner-stick');await pad.waitFor({state:'visible'});assert.ok(await pad.evaluate(e=>e.classList.contains('z2ed0-fixed')));const box=await pad.boundingBox();const center={x:box.x+box.width/2,y:box.y+box.height/2};const skill=page.locator('#diner-special');await skill.waitFor({state:'visible'});const sk=await skill.boundingBox(),world=await page.locator('.diner-world').boundingBox(),band=await page.locator('.r3-service-band').boundingBox();assert.ok(Math.abs(sk.y+sk.height/2-center.y)<=1,'mirrored thumb center y');assert.ok(Math.abs(center.x+sk.x+sk.width/2-(2*world.x+world.width))<=1,'mirrored thumb center x');assert.ok(sk.y+sk.height<=band.y&&box.y+box.height<=band.y,'controls above strip');assert.equal(await skill.evaluate(e=>!!e.closest('.r3-service-band')),false);assert.ok(await skill.isDisabled(),'no available skill is disabled');await page.mouse.move(center.x,center.y);await page.mouse.down();await page.mouse.move(center.x+30,center.y-15);assert.notEqual(await page.locator('#diner-stick-knob').evaluate(e=>e.style.transform),'translate(0px, 0px)');await page.mouse.up();assert.ok(await pad.evaluate(e=>e.classList.contains('z2ed0-fixed')));assert.equal(await page.locator('#diner-stick-knob').evaluate(e=>e.style.transform),'translate(0px, 0px)');}
   if(phase==='report'){
    const sceneBox=await page.locator('.z2d2-report-stage').boundingBox(),ledgerBox=await page.locator('.z2d2-report-layout .z2c10-ledger').boundingBox();
    const resultBox=await page.locator('.z2ed1-result').boundingBox(),actions=await page.locator('.z2ed1-result-actions').boundingBox();assert.ok(sceneBox.height>=layout.stageHeight*.90&&resultBox.y>=sceneBox.y&&resultBox.y+resultBox.height<=sceneBox.y+sceneBox.height+1&&ledgerBox.y+ledgerBox.height<=actions.y+1&&actions.height>=44,'mandatory result overlays full restaurant, scroll body separate from actions');assert.equal(await page.locator('.z2ed1-result').getAttribute('role'),'dialog');assert.ok(resultBox.height<=layout.stageHeight*.66,'compact result must leave scene visible');assert.equal(await page.locator('.z2a-hud').isVisible(),false,'no HUD over mandatory result');await page.evaluate(()=>globalThis.__d1Canvas=document.querySelector('#diner-canvas'));await page.keyboard.press('Escape');assert.equal(await page.locator('.stage.report').count(),1);
    assert.equal(await page.locator('.ui2-room-host #diner-canvas').count(),1);
    assert.ok(await page.locator('.z2c10-paper .report-stats').isVisible());
    const title=await page.locator('.z2c10-paper .report-header').evaluate(el=>({color:getComputedStyle(el).color,weight:Number(getComputedStyle(el).fontWeight),size:parseFloat(getComputedStyle(el).fontSize)}));assert.equal(title.color,'rgb(69, 51, 40)');assert.ok(title.weight>=700&&title.size>=17);
    assert.equal(await page.locator('.z2c10-hud').count(),1);assert.equal(await page.locator('.brand,.day-strip').count(),0);
    assert.equal(await page.locator('.z2c10-paper .report-stats>div').count(),4);
    const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
    assert.equal((await page.locator('.report-stats b').first().textContent()).trim(),String(saved.report.revenue));
    assert.equal(await page.locator('.z2c10-feedback .daily-goal-result').count(),1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.equal(await page.locator('.v014-report-more').getAttribute('open'),null);
    await page.locator('.v014-report-more summary').click();
    assert.ok(await page.locator('.v12c-finance').isVisible());
    assert.equal(await page.locator('.report-scene > .v063-craft-report').count(),0);
    await page.locator('[data-act="details"]').click();assert.ok(await page.locator('.sheet').isVisible());
    await page.locator('[data-act="close-sheet"]').last().click();
    assert.notEqual(await page.locator('.v014-report-more').getAttribute('open'),null);
    await page.screenshot({path:output+'/z2c10-report-'+width+'.png'});
    await page.locator('[data-act="to-upgrade"]').click();assert.equal(await page.locator('.stage.upgrade').count(),1);if(await page.locator('[data-act="ui2-star-confirm"]').count())await page.locator('[data-act="ui2-star-confirm"]').click();assert.ok(await page.evaluate(()=>globalThis.__d1Canvas===document.querySelector('#diner-canvas')),'same canvas survives report to growth');
   }
   if(phase==='upgrade'){
    assert.equal(await page.locator('.z2c11-hud').count(),1);
    const scene=page.locator('.z2c11-growth-scene'),work=page.locator('.z2ed1-growth-tools');
    const a=await scene.boundingBox(),d=await work.boundingBox();assert.ok(a.height>=layout.stageHeight*.90&&d.y>=a.y&&d.y+d.height<=a.y+a.height+1);
    const layers=await page.evaluate(()=>{const r=s=>document.querySelector(s)?.getBoundingClientRect();return {hud:r('.ui2-hud-stack').bottom,caption:r('.z2c11-scene-caption').top,tools:r('.z2ed1-growth-tools').bottom,dock:r('.dock').top}});assert.ok(layers.hud<=layers.caption&&layers.tools<=layers.dock+1,'growth HUD/controls do not overlap '+JSON.stringify(layers));
    assert.equal(await page.locator('.ui2-room-host #diner-canvas').count(),1);
    await page.evaluate(()=>globalThis.__growthRoom=document.querySelector('#diner-canvas'));
    assert.equal(await page.locator('.z2c11-growth-group').count(),0);await page.locator('[data-act="growth-overview"]').click();assert.equal(await page.locator('.z2c11-growth-group').count(),3);await page.keyboard.press('Escape');
    const before=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
    await page.locator('[data-act="growth-offer:table"]').click();assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).coins,storageKey),before.coins);await page.locator('[data-act="growth-buy:expand-room"]').click();
    const after=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
    assert.equal(after.dining.tableCount,3);assert.equal(after.coins,before.coins-ROOM_EXPANSION_COST);
    assert.match(await page.locator('.z2c11-scene-caption').innerText(),/3 桌 · 6 席/);
    const a2=await scene.boundingBox();assert.ok(Math.abs(a2.y-a.y)<1&&Math.abs(a2.height-a.height)<1);
    await page.locator('[data-act="growth-offer:bag"]').click();await page.locator('[data-act="growth-buy:upgrade-bag"]').click();
    const bag=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),storageKey);
    assert.equal(bag.bagSlots,(after.bagSlots||8)+2);
    assert.equal(bag.coins,after.coins-60);
    await page.screenshot({path:output+'/z2c11-growth-'+width+'.png'});
    await page.locator('[data-act="next-day"]').click();assert.equal(await page.locator('.stage.forecast').count(),1);assert.ok(await page.evaluate(()=>globalThis.__growthRoom===document.querySelector('#diner-canvas')),'same room across new business day');
   }
   assert.deepEqual(errors,[],`${phase} runtime errors at ${width}`);
   if(width!==375)await page.screenshot({path:`${output}/${phase}${['prep','report'].includes(phase)?'-details':''}-${width}.png`});
   await page.close();
  }
 }
 // Z2d3: real intermission at a viewport shorter than the smallest normal phone.
 const eventState=newGame(15742);eventState.onboarding.enabled=false;eventState.coins=500;eventState.phase='service';
 assert.ok(createService(eventState,{walkable:true}));setServicePaused(eventState,false);
 for(let t=0;t<160&&!eventState.service.breakAt&&!eventState.service.done;t++)tick(eventState,1);
 assert.ok(eventState.service.breakAt,'real intermission fixture');
 const short=await browser.newPage({viewport:{width:320,height:420},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'zh-CN'});
 await short.addInitScript(([key,state])=>localStorage.setItem(key,JSON.stringify(state)),[storageKey,eventState]);
 await short.goto(url+'index.html',{waitUntil:'domcontentloaded'});
 const card=short.locator('.v075-event-card'),choices=card.locator('[data-choice]');await card.waitFor({state:'visible'});
 assert.ok(await choices.count()>=2);
 const geometry=await card.evaluate(el=>{const a=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect(),s=getComputedStyle(el);return {bounded:a.top>=p.top-1&&a.bottom<=p.bottom+1,scroll:s.overflowY,ink:getComputedStyle(el.querySelector('p')).color,buttons:[...el.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)};});
 assert.ok(geometry.bounded);assert.equal(geometry.scroll,'auto');assert.equal(geometry.ink,'rgb(99, 74, 49)');assert.ok(geometry.buttons.every(h=>h>=44));
 const last=card.locator('[data-choice]:not(:disabled)').last();await last.scrollIntoViewIfNeeded();
 assert.ok(await last.evaluate(el=>{const a=el.getBoundingClientRect(),p=el.closest('.v075-event-card').getBoundingClientRect();return a.top>=p.top-1&&a.bottom<=p.bottom+1;}));
 assert.ok(await short.evaluate(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',cancelable:true,bubbles:true}))), 'event allows native arrow scrolling, not movement capture');
 await short.screenshot({path:output+'/z2d3-event-short.png'});
 await last.click();await card.waitFor({state:'detached'});assert.ok(await short.evaluate(k=>!JSON.parse(localStorage.getItem(k)).service.breakAt,storageKey));
 await short.close();
 const offline=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});
 await offline.addInitScript(([key,state])=>localStorage.setItem(key,JSON.stringify(state)),[storageKey,fixture('menu')]);
 await offline.goto(url+'standalone.html',{waitUntil:'networkidle'});
 await offline.locator('.ui2-room-dock [data-act="ui2-menu"]').click();assert.equal(await offline.locator('.v014-menu-value').count(),3,'offline menu uses same UI');
 await offline.close();
 const offlineHome=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});
 await offlineHome.addInitScript(([key,state])=>localStorage.setItem(key,JSON.stringify(state)),[storageKey,fixture('forecast')]);
 await offlineHome.goto(url+'standalone.html',{waitUntil:'networkidle'});
 assert.equal(await offlineHome.locator('.ui2-room-host').count(),1,'offline uses same permanent world');
 await offlineHome.locator('.ui2-room-dock [data-act="stock"]').click();
 assert.ok(await offlineHome.locator('.sheet').isVisible(),'offline scene action works');
 await offlineHome.close();
 console.log('v0.14 real Chrome: eight stages at 320/375/390, sheets, marketing, ledger and offline menu passed');

 // R4.5 actual CB3 phase HUD, three widths.
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  for(const phase of ['forecast','menu','prep','upgrade']){
   const s=newCB3Trial(15742);s.phase=phase;s.onboarding.enabled=false;if(phase==='prep'){s.crew.helper.hired=true;s.crew.helper.onDuty=true;s.crew.helper.xp=1;s.coins=0;}
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'});
   await page.addInitScript(v=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(v)),s);
   await page.goto(url+'?cb3=1&title=skip',{waitUntil:'networkidle'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');
   const hud=page.locator('.r45-hud');assert.equal(await hud.count(),1);
   const g=await hud.evaluate(e=>{const r=x=>x.getBoundingClientRect();return {chips:[...e.querySelectorAll('.ui2-hud-chip')].map(x=>({left:r(x).left,right:r(x).right,top:r(x).top,bottom:r(x).bottom})),gear:{left:r(e.querySelector('.hud-gear')).left,right:r(e.querySelector('.hud-gear')).right,height:r(e.querySelector('.hud-gear')).height},title:e.querySelector('.r45-phase b').textContent}});
   assert.equal(g.title,({forecast:'开店前',menu:'今晚菜单',prep:'开店准备',upgrade:'扩建食堂'})[phase]);assert.equal(g.chips.length,3);assert.ok(g.chips.every((x,i)=>x.left>=0&&x.right<=width&&(i===0||x.left>=g.chips[i-1].right-1)&&Math.abs(x.top-g.chips[0].top)<2));assert.ok(g.gear.left>=g.chips[2].right-1&&g.gear.right<=width&&g.gear.height>=44);
   if(phase!=='upgrade'){
    assert.match(await hud.locator('.r45-phase small').innerText(),phase==='forecast'?/07:12/:phase==='menu'?/12:00/:/16:30/);
    const look=await page.locator('.dock .t3a-prop').evaluateAll(es=>es.map(b=>{const r=b.getBoundingClientRect(),c=getComputedStyle(b),icon=b.querySelector('svg');return {kind:b.dataset.timeAction,act:b.dataset.act,left:r.left,right:r.right,bottom:r.bottom,w:r.width,h:r.height,bg:c.backgroundImage,fill:c.backgroundColor,shadow:c.boxShadow,icon:!!icon}}));
    assert.equal(look.length,5);assert.ok(look.every(r=>r.left>=0&&r.right<=width+1&&r.bottom<=height+1&&r.w>=44&&r.h>=44&&r.icon));
    assert.ok(look.filter(r=>r.kind==='utility').every(r=>r.fill==='rgba(0, 0, 0, 0)'&&r.bg==='none'&&r.shadow==='none'),'loose prop icons '+JSON.stringify(look));
    assert.ok(look.filter(r=>['advance','core','navigate'].includes(r.kind)&&r.shadow!=='none').every(r=>r.bg.includes('gradient')));
    assert.ok(await hud.locator('.ui2-hud-chip').evaluateAll(es=>es.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(e).boxShadow==='none')));
    await page.screenshot({path:output+'/cb3-t3a-'+phase+'-'+width+'.png'});
   }
   if(phase==='upgrade'){
    assert.match(await hud.locator('.r45-phase small').innerText(),/02:00/);
    assert.ok(await hud.locator('.ui2-hud-chip').evaluateAll(es=>es.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)')));
    assert.equal(await page.locator('.t3b-growth-dock [data-act="next-day"]').getAttribute('data-time-action'),'advance');
    assert.ok(await page.locator('.t3b-growth-dock .t3-tool').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})));
    assert.ok(await page.locator('.z2ed1-growth-hotspot').evaluateAll(es=>es.every(e=>getComputedStyle(e).borderRadius==='50%')));
    await page.screenshot({path:output+'/cb3-t3b-upgrade-'+width+'.png'});
    const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));
    await page.locator('[data-act="growth-overview"]').click();await auditSheet(page,'CB3 growth overview '+width);await page.keyboard.press('Escape');
    const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));for(const k of ['phase','day','step','coins','inventory','menu','ledger'])assert.deepEqual(after[k],before[k]);
   }
   if(phase==='prep'){
    const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));
    assert.equal(await page.locator('.dock [data-act="open"]').getAttribute('data-time-action'),'advance');
    assert.equal(await page.locator('.dock [data-act="ui2-prep"]').getAttribute('data-time-action'),'core');
    assert.equal(await page.locator('.stage.prep .ui2-spot').count(),2);
    assert.ok(await page.locator('.stage.prep .ui2-spot').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&getComputedStyle(e).borderRadius==='50%'})));
    await page.locator('.dock [data-act="ui2-prep"]').click();assert.ok(await page.locator('.sheet .kitchen-config-slot').count()>0);await page.keyboard.press('Escape');
    const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));for(const k of ['phase','day','step','coins','inventory','menu','ledger'])assert.deepEqual(after[k],before[k],'prep tool retains '+k);
    await page.locator('.dock [data-act="crew"]').click();
    await auditHearthText(page,['.staff-person-head b','.staff-person-head span','.staff-buff','.staff-person>p','.v12d-staff-profile strong','.v12d-staff-profile small','.v12d-tier','.v12c-progress span','.v12c-duty button','.staff-assign button','.v12c-promote:disabled'], 'CB3 crew '+width);
    if(await page.locator('.staff-feed-list button').count())await auditHearthText(page,['.staff-feed-list button','.staff-feed-list button small'],'CB3 staff meal '+width);
    await page.screenshot({path:output+'/cb3-t3c-crew-'+width+'.png'});await page.keyboard.press('Escape');
   }
   if(phase==='menu'){
    const back=page.locator('.ui2-room-dock [data-act="back-to-research"]');assert.ok(await back.isVisible());assert.equal(await page.locator('.ui2-room-dock .ui2-tool').first().getAttribute('data-act'),'back-to-research');const box=await back.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width&&box.width>=44);
    const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1'))),baseline=await saved();
    for(let i=0;i<2;i++){await page.locator('.ui2-room-dock [data-act="back-to-research"]').click();assert.equal(await page.locator('.stage.research').count(),1);assert.equal(await page.locator('.t3-research-dock .t3a-prop').count(),2);assert.equal(await page.locator('.t3-research-dock [data-act="start-research"]').getAttribute('data-time-action'),'core');if(i===0)await page.screenshot({path:output+'/cb3-t3a-research-'+width+'.png'});await page.locator('[data-act="to-menu"]').click();assert.equal(await page.locator('.stage.menu').count(),1);assert.equal(await page.locator('.t1-screen').count(),0);}
    const after=await saved();for(const k of ['step','day','cycle','coins','inventory','cbBuild','menu','ledger','lastCook','researchReceipt','premiumMenu','prep'])assert.deepEqual(after[k],baseline[k],'same period retains '+k);
    await page.locator('.dock [data-act="ui2-menu"]').click();
    await auditHearthText(page,['.r31-cap-head strong','.r31-cap-head>b','.r31-cap-status','.r3-menu-hint','.cb3-card-name','.cb3-card-ribbon b','.cb3-cost','.cb3-card-stats span','.cb3-card-ingredients','.cb3-card-affixes small','.r3-effective','.r3-stock-count span','.r3-stock-count b','.v010-premium-entry span','.v010-premium-entry strong'],'CB3 menu '+width);
    await page.screenshot({path:output+'/cb3-t3c-menu-'+width+'.png'});
    await page.locator('[data-edit-slot]').first().click();
    await auditHearthText(page,['.r44-filter-row button','.r44-picker-count','.cb3-card-name','.cb3-card-ribbon b','.cb3-card-stats span','.r44-craft-status span','.r3-effective'],'CB3 picker '+width);
    await page.screenshot({path:output+'/cb3-t3c-picker-'+width+'.png'});await page.keyboard.press('Escape');assert.equal(await page.locator('.sheet').getAttribute('data-sheet-kind'),'ui2-menu');await page.keyboard.press('Escape');assert.equal(await page.locator('.sheet').count(),0);
   }
   await hud.locator('[data-act="settings"]').click();assert.ok(await page.locator('.sheet').isVisible());await page.close();
  }
 }

 // T3b actual CB3 evening UI and committed report -> growth boundary, three widths.
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  const state=newCB3Trial(15742);state.onboarding.enabled=false;state.phase='service';assert.ok(createService(state,{walkable:true}));setServicePaused(state,false);
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(v=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(v)),state);
  await page.goto(url+'?cb3=1&title=skip',{waitUntil:'networkidle'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');
  assert.ok(await page.locator('.game-shell.t3b-hearthcraft').count());assert.equal(await page.locator('.game-shell.t3-temporal').count(),0);
  assert.ok(await page.locator('.z2a-service-hud').evaluate(e=>getComputedStyle(e).backgroundImage.includes('gradient')));
  assert.ok(await page.locator('.r3-service-band').evaluate(e=>getComputedStyle(e).backgroundImage.includes('gradient')));
  assert.equal(await page.locator('#diner-special').evaluate(e=>getComputedStyle(e).borderRadius),'50%');
  assert.ok(await page.locator('.v075-status button').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.right<=innerWidth+1})));
  await page.screenshot({path:output+'/cb3-t3b-service-'+width+'.png'});await page.close();
  for(let i=0;i<180&&!state.service.done;i++){if(state.service.breakAt)resumeBreak(state);tick(state,1);}
  assert.ok(state.service.done);
  const finish=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'});
  finish.on('pageerror',e=>errors.push(e.message));
  await finish.addInitScript(v=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(v)),state);
  await finish.goto(url+'?cb3=1&title=skip',{waitUntil:'networkidle'});await finish.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');
  assert.ok(await finish.locator('.v075-finish').isVisible());
  await auditHearthText(finish,['.v075-finish h2','.v075-finish p','.v075-finish strong','.v075-finish button'],'CB3 finish '+width);
  await finish.screenshot({path:output+'/cb3-t3c-finish-'+width+'.png'});
  await finish.locator('.v075-finish [data-act="close"]').click();assert.ok(await finish.locator('.z2ed1-result').isVisible());await finish.close();
  assert.ok(closeService(state));
  const report=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'});
  report.on('pageerror',e=>errors.push(e.message));
  await report.addInitScript(v=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(v)),state);
  await report.goto(url+'?cb3=1&title=skip',{waitUntil:'networkidle'});await report.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');
  assert.match(await report.locator('.r45-phase small').textContent(),/02:00/);
  assert.ok(await report.locator('.z2ed1-result-heading small').isVisible());
  assert.match(await report.locator('.z2ed1-result-heading small').innerText(),/02:00/);
  assert.equal(await report.locator('[data-act="to-upgrade"]').getAttribute('data-time-action'),'navigate');
  assert.equal(await report.locator('[data-act="details"]').getAttribute('data-time-action'),'utility');
  assert.equal(await report.locator('.report-stats>div').count(),4);
  const saved=()=>report.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1'))),before=await saved();
  await report.screenshot({path:output+'/cb3-t3b-report-'+width+'.png'});
  await report.locator('[data-act="to-upgrade"]').click();assert.equal(await report.locator('.stage.upgrade').count(),1);
  assert.match(await report.locator('.r45-phase small').innerText(),/02:00/);
  const after=await saved();for(const k of ['day','cycle','coins','inventory','menu','ledger','report'])assert.deepEqual(after[k],before[k],'report to growth retains '+k);
  assert.equal(await report.locator('[data-act="next-day"]').getAttribute('data-time-action'),'advance');
  assert.deepEqual(errors,[]);await report.close();
 }
 // T1 title and real committed dawn transition (2D fallback).
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  const s=newCB3Trial(15742);s.phase='upgrade';s.coins=321;s.onboarding.enabled=false;
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'});
  await page.addInitScript(v=>{localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(v));localStorage.setItem('oddpot-prototype-v04','sentinel');},s);
  await page.goto(url+'?cb3=1',{waitUntil:'networkidle'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');
  assert.equal(await page.locator('.t1-screen[data-mode="title"]').count(),1);assert.ok(await page.locator('[data-t1="continue"]').isEnabled());assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')).coins),321);
  for(const b of await page.locator('.t1-menu button').all()){const r=await b.boundingBox();assert.ok(r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1&&r.height>=44);}
  await page.locator('[data-t1="settings"]').click();await page.locator('[data-t1="stick:fixed"]').click();await page.locator('[data-t1="back"]').click();await page.locator('[data-t1="continue"]').click();
  await page.locator('.t1-screen[data-mode="enter"]').waitFor();await page.locator('.stage.upgrade').waitFor({timeout:12000});assert.equal(await page.locator('.stage.upgrade').count(),1);await page.locator('[data-act="next-day"]').first().click();await page.locator('.t1-screen[data-mode="dawn"]').waitFor();
  const committed=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.equal(committed.phase,'forecast');assert.equal(committed.day,2);assert.equal(committed.coins,321);
  await page.locator('[data-t1="skip"]').click();assert.equal(await page.locator('.stage.forecast').count(),1);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')).day),2);assert.equal(await page.evaluate(()=>localStorage.getItem('oddpot-prototype-v04')),'sentinel');
  const checkT3Dock=async(min=5)=>{const boxes=await page.locator('.dock .t3-tool').evaluateAll(es=>es.map(b=>{const r=b.getBoundingClientRect();return {left:r.left,right:r.right,bottom:r.bottom,width:r.width,height:r.height}}));assert.ok(boxes.length>=min&&boxes.every(r=>r.left>=0&&r.right<=width+1&&r.bottom<=height+1&&r.width>=44&&r.height>=44),'T3 dock '+width+' '+JSON.stringify(boxes));};
  await checkT3Dock();await page.locator('[data-act="ui2-depart"]').click();await checkT3Dock(4);assert.equal(await page.locator('.t3-dock .t3a-prop').count(),4);const bento=page.locator('.nf04d4-loadout [data-act="bento"]');assert.equal(await bento.count(),1);const br=await bento.boundingBox();assert.ok(br&&br.width>=44&&br.height>=44&&br.x>=0&&br.x+br.width<=width+1&&br.y+br.height<=height+1,'relocated bento remains touchable');assert.equal(await page.locator('.t3-dock [data-act="bento"]').count(),0);await page.screenshot({path:output+'/cb3-t3a-departure-'+width+'.png'});
  await page.locator('[data-act="back-from-departure"]').click();
  if(width===375){
   const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));
   const morning=await saved();for(let i=0;i<2;i++){
    await page.locator('[data-act="ui2-depart"]').click();assert.equal(await page.locator('.t1-screen').count(),0);await page.locator('[data-act="back-from-departure"]').click();assert.equal(await page.locator('.stage.forecast').count(),1);
   }const backHome=await saved();for(const k of ['step','day','cycle','coins','inventory','market','bento','menu','ledger','field','route'])assert.deepEqual(backHome[k],morning[k],'same morning retains '+k);
   await page.locator('[data-act="ui2-depart"]').click();
   assert.match(await page.locator('.r45-phase').innerText(),/07:12/);assert.ok(await page.locator('[data-act="t3-depart"]').isDisabled());
   await page.locator('[data-route]').first().click();assert.equal(await page.locator('[data-route]').first().getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('.t1-screen').count(),0);assert.equal((await saved()).field,morning.field);assert.ok(await page.locator('[data-act="t3-depart"]').isEnabled());
   await page.locator('[data-act="t3-depart"]').click();await page.locator('.t1-screen[data-mode="depart"]').waitFor();
   const field=await saved();assert.equal(field.phase,'field');assert.ok(field.field&&!field.field.settled);assert.equal(field.day,2);
   await page.locator('[data-t1="skip"]').click();await page.locator('.stage.field').waitFor();assert.equal((await saved()).day,2);
   // Fixture starts at the real completed-segment choice. Collection itself
   // is covered by existing exploration tests. No production test-only action.
   const target=field.field.nodes.find(n=>n.key==='target');assert.ok(target);target.claimed=true;assert.ok(completeFieldSegment(field));
   const returning=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'});
   try{
    await returning.addInitScript(v=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(v)),field);
    await returning.goto(url+'?cb3=1',{waitUntil:'networkidle'});await returning.locator('[data-t1="continue"]').click();
    await returning.locator('[data-t1="skip"]').click();await returning.locator('.stage.field').waitFor();
    await returning.locator('[data-act="retreat"]').click();await returning.locator('.t1-screen[data-mode="noon"]').waitFor();
    const returned=await returning.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.equal(returned.phase,'research');assert.ok(returned.field?.settled);assert.equal(returned.day,2);
    await returning.locator('[data-t1="skip"]').click();await returning.locator('.stage.research').waitFor();const after=await returning.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.equal(after.day,2);assert.deepEqual(after.inventory,returned.inventory);
    await returning.locator('[data-act="harvest-confirm"]').click();assert.equal(await returning.locator('.sheet').count(),0);await returning.locator('[data-act="to-menu"]').click();await returning.locator('.stage.menu').waitFor();await returning.locator('[data-act="back-to-research"]').click();await returning.locator('.stage.research').waitFor();const again=await returning.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.equal(again.step,after.step);assert.deepEqual(again.inventory,after.inventory);assert.deepEqual(again.ledger,after.ledger);assert.deepEqual(again.field,after.field);assert.equal(await returning.locator('.t1-screen').count(),0);
   }finally{await returning.close();}
  }
  await page.close();
 }


 // T2 desktop portrait frame must not stretch into a landscape banner.
 {const desktop=await browser.newPage({viewport:{width:1440,height:900}});await desktop.goto(url+'?cb3=1',{waitUntil:'networkidle'});await desktop.locator('.t22-lockup').waitFor();assert.equal(await desktop.locator('#t22grain').count(),1);const frame=await desktop.locator('.t1-screen').boundingBox();assert.ok(frame.width/frame.height<=.64,'portrait aspect '+JSON.stringify(frame));assert.ok(Math.abs(frame.x+frame.width/2-720)<3,'centered desktop stage');await desktop.screenshot({path:output+'/cb3-t23a-desktop.png'});await desktop.close();}
 // New CB3 atlas: actual independent save, scroll tabs in normal flow, paper/dark contrast.
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  const s=newCB3Trial(15742);s.phase='research';
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'zh-CN'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(v=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(v)),s);
  await page.goto(url+'?cb3=1&title=skip',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');
  // The authoritative trial key can differ across migrations: start from real home if seed is absent.
  if(await page.locator('.stage.forecast').count()){await page.locator('[data-act="ui2-depart"]').click();await page.locator('[data-act="skip-field"]').click();}
  await page.locator('[data-act="book"]').click();await auditSheet(page,'CB3 atlas '+width);
  const geometry=await page.evaluate(()=>{const t=document.querySelector('.cb3-atlas-tabs'),f=document.querySelector('.cb3-quality-filter'),g=document.querySelector('.cb3-atlas-grid'),b=document.querySelector('.sheet-body');const r=e=>e.getBoundingClientRect();const before={tabBottom:r(t).bottom,filterTop:r(f).top,filterBottom:r(f).bottom,gridTop:r(g).top,position:getComputedStyle(t).position};b.scrollTop=100;return {...before,afterTop:r(t).top,bodyTop:r(b).top};});
  assert.equal(geometry.position,'static');assert.ok(geometry.tabBottom<=geometry.filterTop+1&&geometry.filterBottom<=geometry.gridTop+1,'CB3 tabs and filter do not overlap '+JSON.stringify(geometry));
  await page.locator('[data-act="cb3-filter:all"]').click();await auditSheet(page,'CB3 atlas refreshed '+width);
  if(await page.locator('.cb3-atlas-entry h3').isVisible())assert.ok(await contrast(page,'.cb3-atlas-entry h3')>=4.5,'atlas title contrast');
  await page.screenshot({path:output+'/cb3-r2-atlas-'+width+'.png'});assert.deepEqual(errors,[]);await page.close();
 }
 // NF03B: first-day story save conceals secondary UI, not just dock entries.
 for(const phase of ['prep','upgrade']){
  const s=newCB3Trial(15742);s.phase=phase;s.onboarding.enabled=false;s.nfStory={version:1,completed:['hearth.day1.opening'],active:null};
  const page=await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true,locale:'zh-CN'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(v=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(v)),s);
   await page.goto(url+'?cb3=1&title=skip',{waitUntil:'networkidle'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');
   assert.equal(await page.locator('.stage.'+phase).count(),1);
   assert.equal(await page.locator('.dock [data-act="crew"]').count(),0);
   if(phase==='prep'){
    await page.locator('.dock [data-act="ui2-prep"]').click();assert.equal(await page.locator('.staff-open-prep').count(),0);
    assert.equal(await page.locator('.v12c-marketing-title span').count(),0);
   }else{
    await page.locator('[data-act="growth-overview"]').click();assert.equal(await page.locator('[data-ld-growth-item]').count(),0);
    assert.equal(await page.locator('[data-act^="growth-buy:"]').count(),0);
   }
   assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 // NF04D4: scene-first departure, all four required viewports, true touch bounds, modal draft and cancellation.
 for(const [width,height] of [[320,568],[375,667],[390,844],[1280,900]]){
  let baseline=null;
  for(const recruited of [false,true]){
   const s=newCB3Trial(15742);s.day=1;s.cycle=recruited?2:1;s.phase='field';s.onboarding.enabled=false;s.crew.helper.hired=recruited;if(recruited){s.crew.helper.ldId='raccoon';s.kitchen.grillOwned=true;}
   s.nfStory={version:1,completed:['hearth.day1.opening','hearth.crew.raccoon','hearth.crew.raccoon.travel','hearth.crew.boar.travel'],active:null,boarJoined:recruited};
   const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500,locale:'zh-CN'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    await page.addInitScript(v=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(v)),s);
    await page.goto(url+'?cb3=1&title=skip',{waitUntil:'networkidle'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');
    const panel=page.locator('.nf04d2-departure');await panel.waitFor();
    const party=page.locator('[data-act="nf04d2-party"]'),weapon=page.locator('[data-act="nf04d2-weapon"]'),hero=page.locator('.z2c2-map[data-nf04d4-scene]'),depart=page.locator('[data-act="t3-depart"]');
    assert.equal(await party.count(),recruited?1:0);assert.equal(await hero.getAttribute('data-nf04d2-companion'),'');assert.equal(await depart.isEnabled(),false);
    assert.equal(await panel.locator('.z2c4-hero,canvas[data-oddpot-departure="equipment"]').count(),0);
    const g=await panel.evaluate(el=>{
     const b=el.getBoundingClientRect(),children=[...el.children].map(c=>c.getBoundingClientRect()),map=el.querySelector('.z2c2-map').getBoundingClientRect(),hero=el.querySelector('.nf04d4-loadout').getBoundingClientRect(),widths=[...el.querySelector('.nf04d4-loadout').children].map(c=>c.getBoundingClientRect().width);
     const buttons=[...el.querySelectorAll('button')].map(c=>{const q=c.getBoundingClientRect(),hit=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);return {label:c.getAttribute('aria-label'),h:q.height,inside:q.top>=b.top-1&&q.bottom<=b.bottom+1,hit:c.contains(hit)}});
     return {client:el.clientHeight,scroll:el.scrollHeight,blank:b.bottom-children.at(-1).bottom,map:map.height,hero:hero.height,routeHeight:el.querySelector('.z2c4-route-card').getBoundingClientRect().height,mapArea:map.width*map.height,heroArea:hero.width*hero.height,widths,overlap:children.some((c,i)=>i>0&&c.top<children[i-1].bottom-1),horizontal:el.scrollWidth>el.clientWidth+2,buttons};
    });
    assert.ok(g.map>=99&&g.hero>=60&&g.routeHeight>=80&&!g.overlap&&!g.horizontal&&g.scroll<=g.client+2&&g.blank<=14,JSON.stringify({width,height,recruited,g}));
    assert.ok(g.buttons.every(b=>b.h>=43&&b.inside&&b.hit),JSON.stringify(g.buttons));
    const spacing=await panel.evaluate(el=>{const shell=el.closest('.ui2-shell'),dock=shell.querySelector('.t3-dock'),d=dock.getBoundingClientRect(),load=el.querySelector('.nf04d4-loadout').getBoundingClientRect(),card=el.querySelector('.z2c4-route-card'),c=card.getBoundingClientRect(),head=card.querySelector('.z2c4-route-head').getBoundingClientRect(),food=card.querySelector('.z2c4-route-food').getBoundingClientRect(),detail=card.querySelector('small').getBoundingClientRect();return {dockHeight:d.height,gap:d.top-load.bottom,cardHeight:c.height,headInset:head.top-c.top,detailInset:c.bottom-detail.bottom,foodGap:food.top-head.bottom,detailGap:detail.top-food.bottom,buttonHeights:[...dock.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)};});
    assert.ok(spacing.gap>=7&&spacing.dockHeight>=64&&spacing.buttonHeights.every(h=>h>=64)&&spacing.headInset>=4&&spacing.detailInset>=4&&spacing.foodGap>=0&&spacing.detailGap>=0,JSON.stringify({width,height,spacing}));
    const oldMap=({320:274,375:359.61,390:512,1280:568})[width];assert.ok(g.map<oldMap&&g.map>=oldMap*.85,JSON.stringify({width,height,map:g.map,oldMap}));console.log('NF04D6 departure spacing',JSON.stringify({width,height,spacing,map:g.map}));
    assert.equal(g.widths.length,recruited?3:2);assert.ok(Math.max(...g.widths)-Math.min(...g.widths)<=1);if(baseline){assert.ok(Math.abs(g.map-baseline.map)<=1&&Math.abs(g.hero-baseline.hero)<=1);}else baseline=g;const share=g.map/g.client;assert.ok(g.map>g.hero,JSON.stringify({width,height,recruited,share,g}));console.log('NF04D4 layout',JSON.stringify({width,height,recruited,share,g}));
    for(const act of ['back-from-departure','departure-notebook','bento','skip-field','t3-depart']){const b=await page.locator('[data-act="'+act+'"]').boundingBox();assert.ok(b&&b.height>=44&&b.y>=0&&b.y+b.height<=height+1,act);}
    const first=await hero.getAttribute('data-nf04d2-weapon'),other=first==='WOK'?'POT':'WOK';
    await weapon.click();await page.locator('[data-act="nf04d2-pick:'+other+'"]').click();assert.equal(await hero.getAttribute('data-nf04d2-weapon'),first);await page.keyboard.press('Escape');assert.equal(await hero.getAttribute('data-nf04d2-weapon'),first);
    await weapon.click();await page.locator('[data-act="nf04d2-pick:'+other+'"]').click();await page.locator('[data-act="nf04d2-confirm"]').click();assert.equal(await hero.getAttribute('data-nf04d2-weapon'),other);assert.ok(await page.evaluate(()=>document.activeElement.dataset.act==='nf04d2-weapon'));
    if(recruited){
     await party.click();assert.equal(await page.locator('[data-act^="nf04d2-pick:"]').count(),3);await page.locator('[data-act="nf04d2-pick:raccoon"]').click();assert.equal(await hero.getAttribute('data-nf04d2-companion'),'');await page.keyboard.press('Escape');assert.equal(await hero.getAttribute('data-nf04d2-companion'),'');
     await party.click();await page.locator('[data-act="nf04d2-pick:raccoon"]').click();await page.locator('[data-act="nf04d2-confirm"]').click();assert.equal(await hero.getAttribute('data-nf04d2-companion'),'raccoon');await page.locator('[data-route="safe"]').click();assert.ok(await depart.isEnabled());assert.match(await depart.innerText(),/阿火同行/);
     await party.click();await page.locator('[data-act="nf04d2-pick:boar"]').click();await page.locator('[data-act="nf04d2-confirm"]').click();assert.equal(await hero.getAttribute('data-nf04d2-companion'),'boar');assert.match(await depart.innerText(),/小炭同行/);
     const actors=await hero.locator('.nf04d4-map-fallback>span').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,h:r.height}}));assert.equal(actors.length,2);assert.ok(actors[0].right<=actors[1].x+1&&Math.abs(actors[0].bottom-actors[1].bottom)<=1&&actors.every(a=>a.h>=40),JSON.stringify(actors));
     await page.screenshot({path:output+'/nf04d4-'+width+'-boar.png'});
     await party.click();await page.locator('[data-act="nf04d2-pick:solo"]').click();await page.locator('[data-act="nf04d2-confirm"]').click();assert.equal(await hero.getAttribute('data-nf04d2-companion'),'');assert.match(await depart.innerText(),/单独出发/);
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);await page.screenshot({path:output+'/nf04d4-'+width+'-'+(recruited?'party':'solo')+'.png'});
   }finally{await page.close();}
  }
 }
 // NF05A real game UI: isolated acceptance state, actual request/cancel, old book, reload.
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const u=new URL(width===320?'standalone.html':'index.html',url);for(const [k,v] of Object.entries({render:'2d',cb3:'1',dev:'1',devCase:'story-appraiser',devReset:'1'}))u.searchParams.set(k,v);
   await page.goto(u.href,{waitUntil:'domcontentloaded'});
   const story=page.locator('[data-nf-story="hearth.appraiser.intro"]');await story.waitFor({timeout:30000});assert.equal(await story.getAttribute('data-nf-step'),'0');
   const portrait=page.locator('img[data-nf-asset="hearth_appraiser"]');await portrait.waitFor({state:'visible'});await portrait.evaluate(e=>e.decode());assert.ok(await portrait.isVisible());assert.equal(await page.locator('img[data-nf-asset="owl"]').count(),0);
   const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-devtools-v1'))),before=await read();
   await page.screenshot({path:output+'/nf05a-appraiser-'+width+'.png'});
   for(let i=0;i<3;i++){assert.equal(await story.getAttribute('data-nf-step'),String(i));await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await page.locator('.nf-passage').click();if(i===0&&width===375){await page.reload({waitUntil:'domcontentloaded'});await story.waitFor({timeout:30000});assert.equal(await story.getAttribute('data-nf-step'),'1');}}
   await story.waitFor({state:'hidden'});await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('oddpot-devtools-v1')).nfVisit?.storyAppraiser,null,{timeout:20000});
   const after=await read();assert.equal(after.coins,before.coins);assert.deepEqual(after.inventory,before.inventory);assert.equal(after.chapterProgress.stars,0);assert.equal(after.chapterProgress.requestDay,null);
   await page.locator('.dock [data-act="book"]').click();assert.equal(await page.locator('[data-book-tab="story"]').count(),0);assert.equal(await page.locator('[data-book-tab="recipes"]').count(),1);assert.equal(await page.locator('[data-book-tab="guests"]').count(),1);await page.locator('.nf05b-notebook > summary').click();assert.match(await page.locator('.nf05a-book').innerText(),/师傅的旧食谱/);assert.doesNotMatch(await page.locator('.nf05a-book').innerText(),/评鉴师的旧识/);await auditSheet(page,'NF05A cookbook '+width);await page.keyboard.press('Escape');
   await page.locator('[data-act="ui2-forecast"]').click();const request=page.locator('[data-act="first-star-request"]');await request.click();assert.equal((await read()).chapterProgress.requestDay,'2-1');await request.click();assert.equal((await read()).chapterProgress.requestDay,null);
   assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('oddpot-cb3-trial-v1'),localStorage.getItem('oddpot-prototype-v04')]),[null,null]);assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 // NF05B: inherited notebook and the subsequent historical clue, actual dialogue and reload.
 for(const [width,height] of [[320,568],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const u=new URL(width===320?'standalone.html':'index.html',url);for(const [k,v] of Object.entries({render:'2d',cb3:'1',dev:'1',devCase:'story-emblem',devReset:'1'}))u.searchParams.set(k,v);
   await page.goto(u.href,{waitUntil:'domcontentloaded'});const story=page.locator('[data-nf-story="hearth.wanwei.emblem"]');await story.waitFor({timeout:30000});
   const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-devtools-v1'))),before=await read();assert.equal(before.chapterProgress.stars,1);
   for(let i=0;i<4;i++){assert.equal(await story.getAttribute('data-nf-step'),String(i));await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await page.locator('.nf-passage').click();if(i===0&&width===390){await page.reload({waitUntil:'domcontentloaded'});await story.waitFor({timeout:30000});}}
   await story.waitFor({state:'hidden'});await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('oddpot-devtools-v1')).nfVisit?.storyAppraiser,null,{timeout:20000});const after=await read();assert.equal(after.nfStory.completed.filter(id=>id==='hearth.wanwei.emblem').length,1);assert.equal(after.coins,before.coins);assert.deepEqual(after.inventory,before.inventory);assert.equal(after.chapterProgress.stars,1);
   await page.locator('.dock [data-act="book"]').click();assert.equal(await page.locator('[data-book-tab="story"]').count(),0);await page.locator('.nf05b-notebook > summary').click();assert.equal(await page.locator('.nf05a-book article').count(),3);assert.match(await page.locator('.nf05a-book').innerText(),/页角的旧徽记/);await auditSheet(page,'NF05B notebook '+width);await page.screenshot({path:output+'/nf05b-notebook-'+width+'.png'});await page.locator('.nf05b-notebook > summary').click();await page.locator('[data-book-tab="guests"]').click();assert.match(await page.locator('.v102-guest-list').innerText(),/未遇见|熟客|偏好/);await page.locator('[data-book-tab="recipes"]').click();assert.equal(await page.locator('.nf05b-notebook').count(),1);await page.keyboard.press('Escape');await page.reload({waitUntil:'domcontentloaded'});await page.locator('.dock [data-act="book"]').waitFor({timeout:30000});assert.equal(await story.count(),0);assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('oddpot-cb3-trial-v1'),localStorage.getItem('oddpot-prototype-v04')]),[null,null]);assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 // NF05C: real scene visits and evidence pages, online + generated offline.
 for(const [width,height,devCase,event,steps,pages,stars] of [[320,568,'story-archive','archive',5,4,2],[375,667,'story-investigation','investigation',4,5,3],[390,844,'story-archive','archive',5,4,2]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const u=new URL(width===320?'standalone.html':'index.html',url);for(const [k,v] of Object.entries({render:'2d',cb3:'1',dev:'1',devCase,devReset:'1'}))u.searchParams.set(k,v);
   await page.goto(u.href,{waitUntil:'domcontentloaded'});const id='hearth.wanwei.'+event,story=page.locator('[data-nf-story="'+id+'"]');await story.waitFor({timeout:30000});
   const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-devtools-v1'))),before=await read();assert.equal(before.chapterProgress.stars,stars);
   for(let i=0;i<steps;i++){assert.equal(await story.getAttribute('data-nf-step'),String(i));await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await page.locator('.nf-passage').click();if(i===0&&width===375){await page.reload({waitUntil:'domcontentloaded'});await story.waitFor({timeout:30000});}}
   await story.waitFor({state:'hidden'});await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('oddpot-devtools-v1')).nfVisit?.storyAppraiser,null,{timeout:20000});const after=await read();assert.equal(after.nfStory.completed.filter(k=>k===id).length,1);assert.equal(after.coins,before.coins);assert.deepEqual(after.inventory,before.inventory);assert.equal(after.chapterProgress.stars,stars);
   await page.locator('.dock [data-act="book"]').click();await page.locator('.nf05b-notebook > summary').click();assert.equal(await page.locator('.nf05a-book article').count(),pages);assert.match(await page.locator('.nf05a-book').innerText(),event==='archive'?/公会旧档抄本/:/镇外旧址调查线索/);await auditSheet(page,'NF05C notebook '+width);await page.screenshot({path:output+'/nf05c-'+event+'-'+width+'.png'});await page.keyboard.press('Escape');
   assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('oddpot-cb3-trial-v1'),localStorage.getItem('oddpot-prototype-v04')]),[null,null]);assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 // NF02B: real named guest dialogue, three mobile widths, local online and standalone.
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  for(const mode of ['online','offline']){
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   try{
    async function check(id){
     const img=page.locator('img[data-nf-asset="'+id+'"]');await img.waitFor({state:'visible',timeout:30000});await img.evaluate(e=>e.decode());
     const info=await img.evaluate(e=>{const c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const x=c.getContext('2d');x.drawImage(e,0,0);const a=x.getImageData(0,0,c.width,c.height).data;let transparent=0,visible=0,minY=c.height,maxY=-1;for(let i=3;i<a.length;i+=4){if(a[i]===0)transparent++;if(a[i]>32)visible++;if(a[i]>=8){const y=Math.floor((i-3)/4/c.width);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}}const r=e.getBoundingClientRect();return {w:c.width,h:c.height,transparent,visible,minY,maxY,left:r.left,right:r.right,top:r.top,bottom:r.bottom,src:e.getAttribute('src')};});
     assert.equal(info.w,768);assert.equal(info.h,1024);assert.ok(info.transparent>0&&info.visible>0);const bounds={red_panda:[72,1008],dwarf:[152,1007],deer:[16,1008],hearth_appraiser:[68,1008]}[id];if(bounds){assert.ok(Math.abs(info.minY-bounds[0])<=8&&Math.abs(info.maxY+1-bounds[1])<=8,JSON.stringify({id,minY:info.minY,maxY:info.maxY,bounds}));}assert.ok(info.left>=-2&&info.right<=width+2&&info.top>=-2&&info.bottom<=height+2,JSON.stringify({id,width,mode,left:info.left,right:info.right,top:info.top,bottom:info.bottom}));assert.equal(info.src.startsWith('data:image/webp;base64,'),mode==='offline');assert.equal(await page.locator('.nf-raster-fallback:visible').count(),0);
     await page.screenshot({path:output+'/nf02b-'+mode+'-'+id+'-'+width+'.png'});
    }
    for(const [segment,id] of [['family','ami'],['adventurer','boro'],['regular','bobo']]){
     const u=new URL(mode==='offline'?'standalone.html':'index.html',url);for(const [k,v] of Object.entries({render:'2d',cb3:'1',dev:'1',devCase:'guest-'+segment,devReset:'1'}))u.searchParams.set(k,v);
     await page.goto(u.href,{waitUntil:'domcontentloaded'});await check(id);
     if(id==='ami'){
      assert.equal(await page.locator('[data-nf-side="right"][data-nf-active="1"]').count(),1);assert.equal(await page.locator('.z2c13-sheet .sheet-close,[data-act="nf-skip"]').count(),0);const short=await page.locator('.nf-panel').boundingBox();assert.ok(short.height<=156,'short line compact '+short.height);await page.locator('.sheet-backdrop').click({position:{x:150,y:80}});assert.equal(await page.locator('.nf-stage-dialogue').getAttribute('data-nf-step'),'1');
      await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();
      const tap=await page.locator('.nf-passage').evaluate(e=>{e.click();const d=document.querySelector('.nf-stage-dialogue'),p=d.querySelector('.nf-passage');const height=d.querySelector('.nf-panel').getBoundingClientRect().height;const before={step:d.dataset.nfStep,revealed:d.dataset.nfRevealed,choices:d.querySelectorAll('.nf-choices').length};p.click();return {before,after:{step:d.dataset.nfStep,revealed:d.dataset.nfRevealed,choices:d.querySelectorAll('.nf-choices').length},stable:Math.abs(height-d.querySelector('.nf-panel').getBoundingClientRect().height)<1};});assert.deepEqual(tap,{before:{step:'2',revealed:'0',choices:0},after:{step:'2',revealed:'1',choices:0},stable:true});await check('kett');
      assert.equal(await page.locator('[data-nf-side="left"][data-nf-active="1"]').count(),1);assert.equal(await page.locator('[data-nf-side="right"][data-nf-active="0"]').count(),1);
      await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();
      const layout=await page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),l=r('.nf-left'),rr=r('.nf-right'),w=r('.nf-words'),p=r('.nf-panel');return {separated:l.right<=rr.left+2,overlap:Math.min(l.bottom,rr.bottom)>=p.top+12,above:Math.max(l.bottom,rr.bottom)<=w.top+12,opaque:getComputedStyle(document.querySelector('.nf-listening')).opacity==='1',fittings:document.querySelectorAll('.nf-fitting').length===4,wide:w.width>=p.width-42,bottom:p.bottom<=innerHeight+1,top:l.top>=0};});assert.ok(Object.values(layout).every(Boolean),JSON.stringify(layout));
     }
    }
    // Real resource exchange still has a meaningful choice; retain NF02D inert/reveal and layout checks.
    {const u=new URL(mode==='offline'?'standalone.html':'index.html',url);for(const [k,v] of Object.entries({render:'2d',cb3:'1',dev:'1',devCase:'event-neighbor_swap',devReset:'1'}))u.searchParams.set(k,v);
     await page.goto(u.href,{waitUntil:'domcontentloaded'});await page.locator('[data-ld-life-offer="neighbor_swap"][data-nf-step="1"]').waitFor({timeout:30000});await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();
     const tap=await page.locator('.nf-passage').evaluate(e=>{e.click();const d=document.querySelector('.nf-stage-dialogue'),p=d.querySelector('.nf-passage'),choices=d.querySelector('.nf-choices');const height=d.querySelector('.nf-panel').getBoundingClientRect().height;const before={step:d.dataset.nfStep,revealed:d.dataset.nfRevealed,hidden:choices.inert&&getComputedStyle(choices).visibility==='hidden'};p.click();return {before,after:{step:d.dataset.nfStep,revealed:d.dataset.nfRevealed,hidden:choices.inert&&getComputedStyle(choices).visibility==='hidden'},stable:Math.abs(height-d.querySelector('.nf-panel').getBoundingClientRect().height)<1,enabled:!choices.inert&&getComputedStyle(choices).visibility==='visible'};});assert.deepEqual(tap,{before:{step:'2',revealed:'0',hidden:true},after:{step:'2',revealed:'1',hidden:false},stable:true,enabled:true});
    }
    for(const id of ['raccoon','rabbit','boar','otter','owl','mushroom','red_panda','dwarf','deer']){const u=new URL(mode==='offline'?'standalone.html':'index.html',url);for(const [k,v] of Object.entries({render:'2d',cb3:'1',dev:'1',devCase:'staff-'+id,devReset:'1'}))u.searchParams.set(k,v);await page.goto(u.href,{waitUntil:'domcontentloaded'});await check(id);}
    const u=new URL(mode==='offline'?'standalone.html':'index.html',url);for(const [k,v] of Object.entries({render:'2d',cb3:'1',dev:'1',devCase:'story-appraiser',devReset:'1'}))u.searchParams.set(k,v);
    await page.goto(u.href,{waitUntil:'domcontentloaded'});await check('hearth_appraiser');assert.equal(await page.locator('img[data-nf-asset="owl"]').count(),0);
    assert.deepEqual(errors,[]);
   }finally{await page.close();}
  }
 }
 // NF09: actual rescue dialog and return-to-menu browser path, including a smaller visual viewport.
 {
 const makeRescue=()=>{const s=newCB3Trial(42);nfStoryInit(s);s.onboarding.enabled=false;s.cycle=3;s.day=2;s.phase='field';s.chapterProgress.stars=1;s.nfStory.completed.push('hearth.day1.opening','hearth.crew.raccoon','hearth.crew.rabbit','hearth.crew.boar.rumor');assert.ok(enterField(s,'spring_risk'));assert.ok(startActionField(s));for(let i=0;i<2;i++){s.field.nodes.find(n=>n.key==='target').claimed=true;assert.ok(completeFieldSegment(s));const branch=s.field.choices.find(q=>q.danger)||s.field.choices[0];assert.ok(chooseFieldBranch(s,branch.choiceId));assert.ok(startActionField(s));}assert.equal(s.field.nfRescue.status,'trapped');return s;};
 const closeStory=async(page,id)=>{const story=page.locator('[data-nf-story="'+id+'"]');await story.waitFor({timeout:20000});for(let i=0;i<20&&await story.count();i++){await page.locator('.nf-passage').click();}assert.equal(await story.count(),0,id+' finished');};
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const s=makeRescue();nfStorySchedule(s);await page.addInitScript(x=>{if(!localStorage.getItem('oddpot-cb3-trial-v1'))localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x));},s);
   await page.goto(url+'?cb3=1&title=skip',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');const distress=page.locator('[data-nf-story="hearth.crew.boar.distress"]');await distress.waitFor();assert.match(await distress.locator('.nf-chapter').innerText(),/？？？/);const art=distress.locator('img[data-nf-asset="boar"]');await art.waitFor();await art.evaluate(e=>e.decode());await closeStory(page,'hearth.crew.boar.distress');
   // Controlled battle result fixture; escort, withdrawal and return are real UI actions.
   nfStorySchedule(s);while(nfStoryActive(s))assert.ok(nfStoryAdvance(s));const f=s.field,boss=f.enemies.find(e=>e.kind==='boss_ember');assert.ok(boss);boss.hp=0;f.bossDefeated=boss.id;assert.ok(nfBoarSpawn(s,boss));f.pos={x:f.nfRescue.x,y:f.nfRescue.y};assert.ok(nfBoarContact(s));nfStorySchedule(s);
   await page.evaluate(x=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x)),s);await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');await closeStory(page,'hearth.crew.boar.rescue');
   await page.locator('[data-act="retreat"]').first().click();await page.locator('[data-act="harvest-confirm"]').click();await closeStory(page,'hearth.crew.boar.join');
   await page.locator('[data-act="to-menu"]').click();await page.locator('.stage.menu').waitFor();
   for(const h of [height,Math.max(420,height-100),height]){
    await page.setViewportSize({width,height:h});
    await page.waitForFunction(()=>Math.abs(parseFloat(document.documentElement.style.getPropertyValue('--nf09-viewport-height'))-Math.min(innerHeight,visualViewport.height))<=1);
    const bounds=await page.evaluate(()=>{const h=visualViewport.height;return [...document.querySelectorAll('.dock .t3-tool')].map(e=>{const r=e.getBoundingClientRect();return {text:e.textContent,top:r.top,bottom:r.bottom,left:r.left,right:r.right,h,w:visualViewport.width};});});
    assert.ok(bounds.length>=5&&bounds.every(b=>b.top>=0&&b.bottom<=b.h+1&&b.left>=0&&b.right<=b.w+1),'complete visible menu dock '+JSON.stringify(bounds));
   }
   await page.locator('.dock [data-act="ui2-menu"]').click();await auditSheet(page,'NF09 rescued menu '+width);await page.keyboard.press('Escape');await page.locator('.dock [data-act="to-prep"]').click();await page.locator('.stage.prep').waitFor();
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.ok(saved.nfStory.boarRescued&&saved.nfStory.boarJoined);assert.equal(!!saved.crew?.helper2?.hired,false);await page.screenshot({path:output+'/nf09-rescued-prep-'+width+'.png'});assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 }
}finally{if(browser)await browser.close();server.kill('SIGTERM');}
