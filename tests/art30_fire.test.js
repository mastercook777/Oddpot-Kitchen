import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,newGame,stageCB3Migration,activateCB3,beginLiveResearch,dropLiveIngredient,
 threadGrillIngredient,placeGrillSkewer,performLiveAction,stepLiveResearch,finishLiveResearch,save,load} from '../src/engine.js';
import {hearthCookPanel,hearthCookAction,hearthTasteAction,hearthCookSeconds,hearthFocusRemaining,
 chooseWindStove,stoveWindAt,hearthCookReview} from '../src/hearth_cooking.js';

const dishes={
 WOK:['chicken','chili'],POT:['chicken','mushroom'],
 GRILL:['beef','garlic'],STEAM:['cloud_rice','chicken']
};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
function start(vessel,autoGuide=true){
 const s=vessel==='STEAM'?newGame(15742):newCB3Trial(15742);
 if(vessel==='STEAM'){
  s.activeWorld='cloud';s.cloudProgress={localCrew:true};s.menu=['cloud_rice_chicken','sour_rice','cloud_potato_rice'];
  s.recipes=Object.fromEntries(s.menu.map(id=>[id,72]));s.kitchen.steamerOwned=true;
  assert.equal(stageCB3Migration(s).status,'staged');assert.ok(activateCB3(s));s.cb3Trial=true;
 }
 s.phase='research';s.kitchen.grillOwned=true;
 for(const id of dishes[vessel])s.inventory[id]=5;
 assert.ok(beginLiveResearch(s,dishes[vessel],vessel,{autoGuide}));
 return s;
}
function drop(s){
 const c=s.cook;
 for(const id of c.ids)assert.ok((c.vessel==='GRILL'?threadGrillIngredient:dropLiveIngredient)(s,id));
 if(c.vessel==='GRILL')assert.ok(placeGrillSkewer(s,'middle'));
}
function run(s,dt,hz=30){
 while(s.cook&&dt>1e-8){
  const frame=Math.min(dt,1/hz);
  stepLiveResearch(s,hearthCookSeconds(s.cook,frame));
  dt-=frame;
 }
}

for(const vessel of Object.keys(dishes))test('ART30 '+vessel+' opens with automatic timing and spends its only focus in two active seconds',()=>{
 const s=start(vessel),c=s.cook;
 assert.match(hearthCookPanel(c),/data-guide aria-pressed="true"/);
 assert.equal(c.hearthSpoon.focusAt,undefined);
 drop(s);
 assert.equal(hearthCookPanel(c).match(/data-beat="/g)?.length,2);
 assert.match(hearthCookPanel(c),/定神 ×1/);
 run(s,1);
 assert.ok(hearthCookAction(c));
 assert.match(hearthCookPanel(c),/data-charge="slow".*?disabled/);
 run(s,1.15);
 close(c.elapsed,1+.4*1.15);
 close(hearthFocusRemaining(c),.85);
 assert.ok(hearthTasteAction(c));assert.ok(hearthTasteAction(c));assert.ok(!hearthCookAction(c));
 run(s,.85);
 close(c.elapsed,1.8);close(hearthFocusRemaining(c),0);
 assert.match(hearthCookPanel(c),/data-charge="spent".*?已用完/);
 assert.ok(!hearthCookAction(c));
 run(s,1.5);
 close(c.elapsed,3.3);
});
test('ART30 a cold opt-out remains optional and old saves keep their original heat window',()=>{
 const fresh=start('WOK');
 assert.ok(hearthCookAction(fresh.cook));
 assert.match(hearthCookPanel(fresh.cook),/data-guide aria-pressed="false"/);
 drop(fresh);
 assert.doesNotMatch(hearthCookPanel(fresh.cook),/data-charge|data-beat/);
 assert.equal(hearthCookAction(fresh.cook),false);
 const old=start('POT',false);
 assert.ok(hearthCookAction(old.cook));drop(old);assert.ok(hearthCookAction(old.cook));
 assert.equal(old.cook.hearthSpoon.focusUntil,undefined);
 run(old,2.75);close(old.cook.elapsed,1.1);run(old,.3);close(old.cook.elapsed,1.4);
});

test('ART30 all gust boundaries use the same focus budget at 30, 60 and 120 Hz',()=>{
 const base=start('POT');assert.ok(chooseWindStove(base.cook));drop(base);
 for(let seed=1;seed<=5;seed++){
  base.cook.hearthSpoon.wind=seed;
  const firstSwitch=stoveWindAt(base.cook,0).until;
  for(const at of [firstSwitch-.05,firstSwitch-.5,firstSwitch,5.91,6.1]){
   const s=structuredClone(base),c=s.cook;c.elapsed=at;
   const control=structuredClone(s);run(control,.8,60);
   assert.ok(hearthCookAction(c));
   close(hearthFocusRemaining(c),2);
   close(c.hearthSpoon.focusUntil,control.cook.elapsed);
   run(control,.25,60);
   const expected=control.cook.elapsed;
   close(at+hearthCookSeconds(c,2.25),expected);
   for(const hz of [30,60,120]){
    const sim=structuredClone(s);
    run(sim,.55,hz);close(hearthFocusRemaining(sim.cook),1.45);
    run(sim,1.7,hz);close(sim.cook.elapsed,expected);close(hearthFocusRemaining(sim.cook),0);
    assert.equal(hearthCookAction(sim.cook),false);
   }
  }
 }
});
test('ART30 reload preserves a partly spent charge and identical heat events retain score and inventory',()=>{
 const s=start('WOK');drop(s);
 const control=structuredClone(s);
 run(s,1);assert.ok(hearthCookAction(s.cook));run(s,.5);
 const key='art30-fire-reload',previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),m=new Map();
 try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)}});
  save(s,key);const resumed=load(key);
  close(hearthFocusRemaining(resumed.cook),1.5);
  assert.ok(!hearthCookAction(resumed.cook));
  run(resumed,1.5);save(resumed,key);
  const restored=load(key);assert.equal(hearthCookAction(restored.cook),false);
  run(control,1.8);
  for(const g of [restored,control]){
   run(g,1.3);assert.ok(performLiveAction(g,'flip'));
   run(g,1.9);assert.ok(performLiveAction(g,'toss'));run(g,2.5);
  }
  const a=finishLiveResearch(restored),b=finishLiveResearch(control);
  assert.ok(a.cbCandidate);assert.match(hearthCookReview(a),/铜勺手记/);
  assert.deepEqual(a.cbVerdict,b.cbVerdict);assert.deepEqual(a.cbCandidate,b.cbCandidate);
  assert.deepEqual(restored.inventory,control.inventory);
  for(const id of dishes.WOK)assert.equal(restored.inventory[id],4);
 }finally{if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage;}
});
