import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,ensureCrew,createService,setServicePaused,tick,closeService,
 hearthRelayOffer,requestHearthRelay,walkableSpecial,activateWalkableSpecial,save,load} from '../src/engine.js';
import {dinerWalk,dinerGuide} from '../src/restaurant_scene_v075.js';
import {restaurantActorsV075} from '../src/scenes_v04.js';
import {hearthGuideCopy,hearthTeaReport} from '../src/hearth_diner.js';

// From the actual day-three menu and queue. The first two seats order different cookware.
function shift(seconds=4){
 const s=newCB3Trial(20261009);
 s.day=3;
 const crew=ensureCrew(s);
 for(const role of ['helper','waiter'])Object.assign(crew[role],{hired:true,onDuty:true});
 s.phase='service';
 assert.ok(createService(s,{walkable:true}));
 assert.ok(setServicePaused(s,false));
 for(let i=0;i<12;i++)dinerWalk(s.service.hero,1,0,.05,s);
 tick(s,seconds);
 return s;
}

test('ART27 swapping two occupied stoves moves actual staff, costs energy and leaves the first pan waiting',()=>{
 const s=shift(),v=s.service,w=v.crew.helper;
 const before=structuredClone(s),offer=hearthRelayOffer(s);
 assert.deepEqual(s,before);
 assert.equal(offer.swap,true);
 assert.equal(offer.from,'WOK');assert.equal(offer.to,'POT');
 assert.equal(offer.until,6);
 assert.equal(walkableSpecial(s).kind,'burst');
 assert.equal(requestHearthRelay(s,offer.token),true);
 assert.equal(requestHearthRelay(s,offer.token),false);
 assert.equal(v.hero.energy,before.service.hero.energy-1);
 assert.equal(walkableSpecial(s),null);assert.equal(activateWalkableSpecial(s),false);
 assert.equal(s.coins,before.coins);assert.deepEqual(s.inventory,before.inventory);
 assert.deepEqual(v.stations,before.service.stations);
 assert.equal(dinerGuide(s).station,'WOK');
 const helper=t=>restaurantActorsV075(s,t).find(a=>a.id==='helper');
 assert.ok(helper(4).x<helper(5).x&&helper(5).x<helper(5.9).x);
 assert.equal(helper(5).working,false);assert.ok(helper(5).walk);
 tick(s,1);
 assert.equal(v.stations.WOK.left,before.service.stations.WOK.left);
 assert.equal(v.stations.POT.left,before.service.stations.POT.left-1);
 for(let i=0;i<22;i++)dinerWalk(v.hero,-1,0,.05,s);
 assert.equal(dinerGuide(s).near,true);
 tick(s,1);
 assert.equal(w.currentStation,1);assert.equal(w.moveUntil,0);
 assert.equal(helper(6).working,true);
 assert.equal(v.stations.WOK.left,before.service.stations.WOK.left-1);
 assert.equal(v.stations.POT.left,before.service.stations.POT.left-2);
 assert.equal(v.events.filter(e=>e.type==='crew_move'&&e.relayOrder===offer.order).length,1);
 assert.equal(v.events.filter(e=>e.type==='crew_arrived'&&e.station==='POT').length,1);
});

test('ART27 a burst or a change in job, energy or on-duty staff invalidates the relay action',()=>{
 const initial=shift(),token=hearthRelayOffer(initial).token;
 for(const change of [
  s=>activateWalkableSpecial(s),s=>{s.day=2;},s=>{s.cb3Trial=false;},
  s=>{s.activeWorld='cloud';},s=>{s.service.crew.waiter.hired=false;},
  s=>{s.service.crew.helper.hired=false;},s=>{s.service.hero.energy=0;},
  s=>{s.service.hero.carryOrderId='busy';},s=>{s.service.done=true;},
  s=>{s.service.breakAt=1;},s=>setServicePaused(s,true),s=>{s.service.ratingAttempt=true;},
  s=>{s.service.secondStarStage=1;},s=>{s.service.thirdStarJudgeIds=['one'];},
  s=>{s.service.crew.helper.moveUntil=7;},s=>{s.service.hero.x=.5;},s=>tick(s,3)
 ]){
  const s=structuredClone(initial);change(s);
  const before=structuredClone(s);
  assert.equal(requestHearthRelay(s,token),false,change.toString());
  assert.deepEqual(s,before);
 }
});

test('ART27 an idle cook can cover a queued supper and a reload cannot dispatch twice',()=>{
 let s=shift(11);
 s.service.clockAccumulator=.81;
 const offer=hearthRelayOffer(s);
 assert.equal(offer.swap,false);assert.equal(offer.until,14);
 assert.ok(requestHearthRelay(s,offer.token));
 const {POT}=s.service.stations;
 assert.match(hearthGuideCopy(s,dinerGuide(s)).title,/左侧取餐/);
 assert.ok(setServicePaused(s,true));
 tick(s,9);assert.equal(s.service.time,11);
 const previous=globalThis.localStorage;
 try{
  const storage=new Map();
  globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,x)=>storage.set(k,x)};
  for(let i=0;i<2;i++){save(s,'relay');s=load('relay');}
 }finally{if(previous)globalThis.localStorage=previous;else delete globalThis.localStorage;}
 assert.ok(setServicePaused(s,false));
 assert.equal(s.service.hero.energy,5);
 assert.equal(requestHearthRelay(s,offer.token),false);
 for(let i=0;i<11;i++)dinerWalk(s.service.hero,-1,0,.05,s);
 tick(s,2);
 assert.equal(s.service.stations.POT.left,POT.left);
 tick(s,1);
 assert.equal(s.service.stations.POT.left,POT.left-1);
 assert.match(hearthGuideCopy(s,dinerGuide(s)).title,/阿火守右灶/);
 for(let i=0;i<135&&!s.service.done;i++)tick(s,1);
 assert.ok(closeService(s));
 assert.equal(s.service.events.filter(e=>e.relayOrder).length,1);
 assert.match(hearthTeaReport(s),/换灶 1 次/);
 assert.equal(s.service.orders.filter(o=>o.hearthRelay).length,1);
});

test('ART27 a helper arriving at the shared stove stays readable beside the chef without changing gameplay coordinates',()=>{
 const s=shift(),v=s.service;
 assert.ok(requestHearthRelay(s,hearthRelayOffer(s).token));
 const helper=t=>restaurantActorsV075(s,t).find(a=>a.id==='helper');
 const arriving=helper(5.999);
 tick(s,2);
 const before=structuredClone(s),working=helper(6);
 assert.ok(Math.abs(arriving.x-working.x)<.003);
 assert.ok(Math.abs(working.x-v.hero.x)>.065);
 assert.equal(working.working,true);
 assert.equal(restaurantActorsV075(s,6).find(a=>a.id==='hero').working,true);
 assert.deepEqual(s,before);
});
