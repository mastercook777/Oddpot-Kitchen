import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,ensureCrew,createService,reassignIdleCooks,selectArrivalDish,stationDuration} from '../src/engine.js';
import {nfStoryInit,nfDialogueCast} from '../src/narrative_nf01.js';
import {nfPortraitMarkup} from '../src/nf_portrait_art.js';
import {nf09BoarResident,nf09AppraiserActor} from '../src/home_kitchen_v013j.js';
import {ldFurnitureBlocked} from '../src/restaurant_scene_v075.js';
import {RECIPES} from '../src/data.js';
import {dinerAction} from '../src/three_y4a_service.js';
const state=()=>{const s=newCB3Trial(42);nfStoryInit(s);return s;};
test('NF09 anonymous boar identity uses approved portrait without leaking display name',()=>{
 const d={cursor:0,lines:[{sprite:'boar',speaker:'？？？',actorId:'boar',text:'救命！'}]};
 const a=nfDialogueCast(d)[0];assert.equal(a.speaker,'？？？');assert.equal(a.actorId,'boar');
 assert.match(nfPortraitMarkup(a.sprite,a.speaker,a.actorId),/data-nf-asset="boar"/);
 assert.match(nfPortraitMarkup('boar','陌生野猪'),/^<svg/);
 assert.match(nfPortraitMarkup('boar','？？？','rabbit'),/^<svg/);
});
test('NF09 real two-bench shift: helper travels for 3 seconds and cannot boost either bench while moving',()=>{
 const s=state(),h=ensureCrew(s).helper;h.hired=true;h.onDuty=true;h.station=0;
 s.phase='service';assert.ok(createService(s,{walkable:true}));const v=s.service;
 v.time=8;v.hero.x=.5;v.hero.y=.85;
 const o=v.orders[0];o.status='queued';o.recipeId='chicken_stew';v.queued=[o.id];
 const old=stationDuration(s,'WOK',RECIPES.mushroom_stir,v);
 reassignIdleCooks(v,s);assert.equal(v.crew.helper.moveTo,1);
 assert.equal(v.crew.helper.moveUntil,11);
 assert.ok(stationDuration(s,'WOK',RECIPES.mushroom_stir,v)>old);
 const transit=stationDuration(s,'POT',RECIPES.chicken_stew,v);
 v.time=10;reassignIdleCooks(v,s);assert.equal(v.crew.helper.currentStation,0);
 v.time=11;reassignIdleCooks(v,s);assert.equal(v.crew.helper.currentStation,1);
 assert.ok(stationDuration(s,'POT',RECIPES.chicken_stew,v)<transit);
 assert.equal(s.crew.helper.station,0);
});
test('NF09 resident is not a worker; appraisal observer does not consume an order or chair',()=>{
 const s=state();s.nfStory.boarRescued=true;
 for(const count of [2,3,4]){s.dining.tableCount=count;
 for(const phase of ['research','menu','prep','service','report','upgrade']){
  s.phase=phase;const snapshot=JSON.stringify(s);const acts=new Set();
  for(let t=0;t<100;t+=.25){const a=nf09BoarResident(s,t);assert.ok(a&&!a.working);assert.equal(ldFurnitureBlocked(s,a.x,a.y),false);acts.add(a.activity);}
  assert.ok(acts.size>=3);assert.equal(JSON.stringify(s),snapshot);
 }}
 s.phase='service';s.service={time:10,ratingAttempt:true,orders:[]};
 const snapshot=JSON.stringify(s),a=nf09AppraiserActor(s,10);assert.ok(a&&!a.order&&!a.seat);
 assert.equal(dinerAction({...a,activity:'inspect'},{},s.service).mode,'ambient');
 assert.equal(JSON.stringify(s),snapshot);s.service.ratingAttempt=false;assert.equal(nf09AppraiserActor(s,10),null);
 s.phase='report';s.service=null;s.report={rating:{passed:true}};assert.equal(nf09AppraiserActor(s,10).activity,'chat');
 s.kitchen.thirdUnlocked=true;assert.equal(nf09BoarResident(s,0),null);
});
test('NF09 logs actual dish choices without forcing extra customers or sales',()=>{
 const s=state();s.phase='service';assert.ok(createService(s,{walkable:true}));const v=s.service, count=v.orders.length,coins=s.coins,inventory=JSON.stringify(s.inventory);
 for(const o of v.orders.slice(0,4))selectArrivalDish(s,o);
 const audit=v.events.filter(e=>e.type==='dish_choice_audit');assert.equal(audit.length,4);
 for(const e of audit){assert.ok(e.rows.length);assert.ok(e.rows.filter(r=>r.reason==='chosen').length<=1);}
 assert.equal(v.orders.length,count);assert.equal(s.coins,coins);assert.equal(JSON.stringify(s.inventory),inventory);
});
