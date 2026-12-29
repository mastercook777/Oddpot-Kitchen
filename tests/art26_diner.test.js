import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,createService,setServicePaused,tick,advanceWalkableInteraction,resumeBreak,closeService,ensureCrew} from '../src/engine.js';
import {dinerGuide,dinerWalk,dinerSpot,dinerBlocked,dinerFloor,hearthGuidePath} from '../src/restaurant_scene_v075.js';
import {hearthGuideCopy,hearthTeaReport} from '../src/hearth_diner.js';
import {restaurantActorsV075} from '../src/scenes_v04.js';
import {servicePose} from '../src/three_y4a_service.js';
import {diningSpeechCue} from '../src/diner_ambience_v077.js';

function openShift(waiter=false){
 const s=newCB3Trial(20261009);
 if(waiter)Object.assign(ensureCrew(s).waiter,{hired:true,onDuty:true});
 s.phase='service';
 assert.ok(createService(s,{walkable:true}));
 assert.ok(setServicePaused(s,false));
 return s;
}
function walk(s,dx,dy,n){
 const v=s.service;
 for(let i=0;i<n;i++){
  if(v.breakAt)resumeBreak(s);
  dinerWalk(v.hero,dx,dy,.05,s);
  advanceWalkableInteraction(s,.05);
  v.clockAccumulator=(v.clockAccumulator||0)+.05;
  if(v.clockAccumulator>=1){v.clockAccumulator-=1;tick(s,1);}
 }
}
function finish(s){
 const v=s.service;
 for(let i=0;i<110&&!v.done;i++){
  if(v.breakAt)resumeBreak(s);
  tick(s,1);
 }
 assert.equal(v.done,true);assert.ok(closeService(s));return s.report;
}
function firstPlate(waiter=false){
 const s=openShift(waiter),v=s.service;
 walk(s,0,0,60);
 const before=structuredClone(s),g=dinerGuide(s);
 assert.equal(g.station,'POT');assert.equal(g.work,12);assert.equal(g.near,false);
 assert.match(hearthGuideCopy(s,g).title,/前往右灶/);
 assert.ok(hearthGuidePath(s,g).length>=3);assert.deepEqual(s,before);
 walk(s,1,0,12);
 assert.ok(dinerGuide(s).near);
 while(!v.orders.some(o=>o.status==='pickup')&&v.time<23)walk(s,0,0,1);
 const pass=dinerGuide(s);
 assert.equal(pass.mode,'pickup');assert.ok(pass.viaGap);assert.ok(pass.hotLeft>4.9);
 const route=hearthGuidePath(s,pass);
 assert.ok(route.length>4&&route.every(p=>!dinerBlocked(p.x,p.y,s)));
 return s;
}
function collectPlate(s){
 walk(s,-1,0,12);walk(s,0,1,7);walk(s,-1,0,8);walk(s,0,0,8);
 assert.ok(s.service.hero.carryOrderId);
 return s.service.orders.find(o=>o.id===s.service.hero.carryOrderId);
}

test('Real first ticket reaches the correct table inside five seconds, one sale and one capped review',()=>{
 const s=firstPlate(),o=collectPlate(s);
 const same=JSON.parse(JSON.stringify(s));
 const control=same.service.orders.find(a=>a.id===o.id);
 delete control.pickupAt; // Simulate a pre-timestamp carried plate at the exact same moment.
 for(const run of [s,same]){
  walk(run,1,0,o.tableId===0?4:13);walk(run,0,1,14);
  assert.ok(dinerGuide(run).near);walk(run,0,0,12);
  assert.equal(run.service.hero.carryOrderId,null);
  assert.equal(run.service.hero.delivered,1);
  assert.equal(run.service.events.filter(e=>e.type==='delivered'&&e.order===o.id).length,1);
 }
 assert.ok(o.hearthHot.at-o.pickupAt<5);assert.equal(o.hearthHot.chain,1);
 assert.equal(diningSpeechCue(o,o.hearthHot.at+.25)?.kind,'eating');
 assert.equal(control.hearthHot,undefined);
 assert.match(hearthGuideCopy(s,dinerGuide(s)).title,/亲送热菜/);
 const r=finish(s),base=finish(same);
 assert.equal(o.sat,Math.min(100,control.sat+4));assert.equal(o.hearthHot.bonus,o.sat-control.sat);
 assert.equal(r.revenue,base.revenue);assert.equal(r.cost,base.cost);
 assert.deepEqual(s.inventory,same.inventory);assert.equal(s.coins,same.coins);
 assert.match(hearthTeaReport(s),/亲送热菜 1 份/);assert.equal(hearthTeaReport(same),'');
 assert.equal(closeService(s),false);
});

test('The completing movement frame counts toward the five-second deadline, never a pause',()=>{
 const s=firstPlate(),o=collectPlate(s),v=s.service;
 Object.assign(v.hero,dinerFloor(s).tableWork[o.tableId]);
 v.hero.dwellZone='serve:'+o.id;v.hero.dwell=.44;
 v.time=o.pickupAt+4;v.clockAccumulator=.95;
 const late=structuredClone(s);late.service.clockAccumulator=.951;
 assert.ok(setServicePaused(s,true));
 assert.equal(advanceWalkableInteraction(s,.05),false);assert.equal(o.status,'carried');
 assert.ok(setServicePaused(s,false));
 assert.equal(advanceWalkableInteraction(s,.05),true);
 assert.equal(o.hearthHot.at-o.pickupAt,5);
 assert.equal(advanceWalkableInteraction(late,.05),true);
 assert.equal(late.service.orders.find(x=>x.id===o.id).hearthHot,undefined);
});

test('Every open side works with a plate, walls, doorway, other tables and pass cannot serve it',()=>{
 const s=firstPlate(),o=collectPlate(s),h=s.service.hero;
 for(const count of [2,3,4]){
  s.dining.tableCount=count;
  for(const [i,p] of dinerFloor(s).tables.entries()){
   for(const [dx,dy] of [[-.15,0],[.15,0],[0,.08],[0,-.076]]){
    const q={...h,x:p.x+dx,y:p.y+dy};
    const zone=dinerSpot(q,s);
    assert.equal(zone,i===2&&dy<0?'PASS':'TABLE'+i);
   }
   assert.equal(dinerSpot({...h,...p},s),null);
  }
 }
 s.dining.tableCount=2;
 for(const [x,y] of [[.5,.745],[.48,.919],[.33,.466],[o.tableId===0?.65:.35,.75]]){
  Object.assign(h,{x,y});walk(s,0,0,12);assert.equal(o.status,'carried');
 }
 Object.assign(h,{x:o.tableId===0?.4:.6,y:.83});walk(s,0,0,4);
 assert.ok(dinerGuide(s).progress>0);assert.equal(o.status,'carried');
 h.x=.5;walk(s,0,0,25);assert.equal(dinerGuide(s).progress,0);
 h.x=o.tableId===0?.4:.6;walk(s,0,0,11);
 assert.equal(o.deliveryMode,'hero');assert.equal(o.hearthHot,undefined);
});

test('No duplicate rewards for self-service or waiter, and abandoned pans cannot stall a finished room',()=>{
 for(const waiter of [false,true]){
  const s=firstPlate(waiter),o=s.service.orders.find(x=>x.status==='pickup');
  finish(s);
  assert.equal(o.deliveryMode,waiter?'waiter':'self');assert.equal(o.hearthHot,undefined);
 }
 const s=openShift(),r=finish(s);
 assert.ok(s.service.time<100);assert.equal(r.served,0);assert.equal(r.revenue,0);
 assert.ok(Object.values(s.service.stations).every(x=>!x));
 assert.ok(s.service.events.some(e=>e.type==='waste'));
});

test('Guest turns and sits during the real two-second entry, serving pose extends the tray',()=>{
 const s=openShift();tick(s,1);
 const v=s.service,o=v.orders.find(o=>o.status==='entering');
 assert.ok(o);
 const points=Array.from({length:41},(_,i)=>restaurantActorsV075(s,o.doorAt+i/20).find(a=>a.id===o.id));
 assert.ok(points.some(p=>p.seatBlend>.05&&p.seatBlend<.95));
 assert.ok(points.every((p,i)=>Number.isFinite(p.yaw)&&(!i||p.stride>points[i-1].stride)));
 assert.equal(points.at(-1).seatBlend,1);
 const tray=serve=>servicePose({mode:'carry',liftPlate:true,serve},1,false).tray;
 assert.ok(tray(1)[2]>tray(0)[2]&&tray(1)[1]<tray(0)[1]);
});
