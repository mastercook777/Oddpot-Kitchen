import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {prepareDinner} from './helpers/cloud_diner.js';
import {newCB3Trial,travelPortal,nextPhase,createService,setServicePaused,tick,advanceWalkableInteraction} from '../src/engine.js';
import {pierCablePose,pierCableAnchors,dinerFloor,dinerBlocked,dinerGuestRoute,dinerSeatPoint,dinerWaiterRoute,ldRoutePoint,
  dinerSpot,dinerWalk,dinerGuide,PIER_FRAMES,pierSides} from '../src/restaurant_scene_v075.js';
import {restaurantActorsV075} from '../src/scenes_v04.js';
import {newServiceHero} from '../src/walkable_restaurant_v07.js';
import {y2Layout,y2CameraFrame,y2Art12Camera,y2ApplyCamera,dinerWorldZ} from '../src/three_y2_diner.js';
import {RECIPES} from '../src/data.js';
import {drawHarborCable} from '../src/cloud_diner_assets_v015e.js';
import {mealCable} from '../src/three_cloud_boathouse.js';
import {atelier} from '../src/three_finale_props.js';
import {makeDishFactory} from '../src/three_y6_dishes.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {makeCloudDiner} from '../src/three_cloud_diner.js';

function firstVisit(){
 const s=newCB3Trial(711);
 s.chapterProgress.stars=3;
 s.chapterOne={stage:'complete',defeated:true,stable:true,day:18};
 assert.ok(travelPortal(s,'cloud'));
 return s;
}
function port(tables){
 const s=firstVisit();
 s.phase='service';s.dining.tableCount=tables;
 s.service={walkable:true,time:1,hero:newServiceHero(),stations:{},crew:{},orders:[],
  kitchenSnapshot:[{type:'WOK'},{type:'POT'},{type:'STEAM'}]};
 return s;
}
function walk(s,...points){
 const h=s.service.hero;
 for(const p of points){
  for(let i=0;i<160;i++){
   const dx=p.x-h.x,dy=p.y-h.y;
   if(Math.hypot(dx,dy)<.008)break;
   assert.ok(dinerWalk(h,dx/.016,dy/.012,.04,s),'stuck at '+JSON.stringify([h.x,h.y,p]));
   assert.ok(!dinerBlocked(h.x,h.y,s));
   if(s.service.clockAccumulator!==undefined)step(s);
  }
  assert.ok(Math.hypot(p.x-h.x,p.y-h.y)<.01,'cannot reach '+JSON.stringify(p));
 }
}
const open=(s,p)=>!dinerBlocked(p.x,p.y,s);

test('Cloud landing alone uses a fan of stoves, staggered seats and a hull-shaped walkable boundary',()=>{
 const s=port(4),f=dinerFloor(s);
 assert.equal(f.pier,true);
 assert.ok(!dinerFloor({...s,cb3Trial:false}).pier);
 assert.ok(!dinerFloor({...s,activeWorld:'hearth'}).pier);
 assert.ok(!dinerFloor({...s,cloudProgress:{}}).pier);
 assert.equal(new Set(f.tables.map(p=>p.y)).size,4);
 assert.ok(f.stoveLeft.y-f.stoveRight.y>.08);
 assert.ok(!open(s,f.passFurniture));assert.ok(open(s,f.pass));
 for(const p of [f.stoveLeft,f.stoveRight,f.reservedStove,...f.tables])assert.ok(!open(s,p));
 for(const y of [.25,.38,.55,.72,.94]){
  const [x,X]=pierSides(y);
  assert.ok(!dinerBlocked(f.waitLane.x,Math.max(y,.34),s));
  assert.ok(dinerBlocked(x,y,s));assert.ok(dinerBlocked(X,y,s));
 }
 assert.ok(dinerBlocked(.255,.206,s));assert.ok(dinerBlocked(.483,.221,s));
 for(const h of [{x:.893,y:.924},{x:.703,y:.725},{x:.142,y:.304}]){
  h.carryOrderId='meal';h.energy=4;h.dwell=.2;
  dinerWalk(h,.47,.12,.017,s);
  assert.ok(open(s,h));assert.equal(h.carryOrderId,'meal');assert.equal(h.energy,4);assert.equal(h.dwell,.2);
 }
});

test('All service stations and both sides of every serving lane are reachable on foot',()=>{
 for(const n of [2,3,4]){
  const s=port(n),f=dinerFloor(s),h=s.service.hero;
  const centre={x:.482,y:.365},junction={x:.351,y:.379};
  for(const [name,p] of [['WOK',f.left],['CENTER',f.centre],['POT',f.right]]){
   const via=name==='WOK'?[junction]:[];
   walk(s,centre,...via,p);assert.equal(dinerSpot(h,s),name);
   walk(s,...via,centre);
  }
  for(let i=0;i<n;i++){
   walk(s,f.waitLane,f.pass);assert.equal(dinerSpot(h,s),'PASS');
   const o={id:'parcel',status:'carried',recipeId:'moss_soup',tableId:i};
   h.carryOrderId=o.id;s.service.orders=[o];
   const edge={x:f.waitLane.x,y:f.tableWork[i].y};
   walk(s,f.waitLane,edge,f.tableWork[i]);
   assert.equal(dinerSpot(h,s),'TABLE'+i);assert.ok(dinerGuide(s).near);
   h.carryOrderId=null;s.service.orders=[];walk(s,edge,f.waitLane);
  }
 }
});

// Apply proximity and production in the same order and at the same
// delta as the active frame callback. Do not teleport a plate to a table.
function step(s){
 const v=s.service;
 advanceWalkableInteraction(s,.04);
 v.clockAccumulator+=.04;
 if(v.clockAccumulator>=1){v.clockAccumulator-=1;assert.ok(tick(s,1));}
}

test('A first shift order moves from real stock to hand to the right table and posts exactly one sale',()=>{
 const s=firstVisit();
 prepareDinner(s);
 nextPhase(s,'service');
 assert.ok(createService(s,{walkable:true}));
 assert.ok(setServicePaused(s,false));
 const f=dinerFloor(s),v=s.service,h=v.hero;
 v.clockAccumulator=0;
 assert.ok(!v.crew.waiter?.hired);
 for(let i=0;i<700&&!v.orders.some(o=>o.status==='pickup');i++)step(s);
 const order=v.orders.find(o=>o.status==='pickup');
 assert.ok(order);
 // A straight stroke from the initial centre line already reaches the pass.
 walk(s,{x:h.x,y:f.pass.y});
 assert.equal(dinerSpot(h,s),'PASS');
 for(let i=0;i<12&&!h.carryOrderId;i++)step(s);
 assert.equal(h.carryOrderId,order.id);
 const seat=f.tableWork[order.tableId];
 walk(s,f.waitLane,{x:f.waitLane.x,y:seat.y},seat);
 assert.equal(dinerSpot(h,s),'TABLE'+order.tableId);
 for(let i=0;i<16&&h.carryOrderId;i++)step(s);
 assert.equal(h.carryOrderId,null);
 assert.equal(order.deliveryMode,'hero');
 for(let i=0;i<55;i++)step(s);
 assert.equal(h.delivered,1);
 assert.equal(s.ledger.filter(x=>x.type==='sale').length,1);
 assert.ok(v.income>0);
});

test('Either cook can round the projecting left stove, even when the hero shares a station',()=>{
 const s=port(4),v=s.service,f=dinerFloor(s);
 for(const role of ['helper','helper2']){
  for(const hero of [f.left,f.centre,f.right]){
   Object.assign(v.hero,hero);
   for(const moveFrom of [0,1,2])for(const moveTo of [0,1,2])if(moveFrom!==moveTo){
    v.crew={[role]:{hired:true,currentStation:moveFrom,moveFrom,moveTo,moveStart:0,moveUntil:2}};
    for(let i=0;i<40;i++){
     const actor=restaurantActorsV075(s,i*.05).find(a=>a.id===role);
     assert.ok(actor?.walk||i===0);
     assert.ok(open(s,actor),'blocked helper '+JSON.stringify([moveFrom,moveTo,i,actor]));
    }
   }
  }
 }
});

test('Eight real stool routes and both crew paths avoid the other tables and rails',()=>{
 const s=port(4),f=dinerFloor(s);
 for(let i=0;i<4;i++){
  for(const seat of [0,1]){
   const points=dinerGuestRoute(i,seat,s);
   assert.deepEqual(points.at(-1),dinerSeatPoint(i,seat,s));
   for(let j=0;j<=100;j++){
    const p=ldRoutePoint(points,j/100),[L,R]=pierSides(p.y);
    assert.ok(p.x>L+.023&&p.x<R-.023,'over rail '+JSON.stringify([i,seat,p]));
    for(const [k,q] of f.tables.entries())assert.ok(Math.abs(p.y-q.y)>.052||Math.abs(p.x-q.x)>(i===k?.092:.149));
   }
  }
  for(const role of ['waiter','waiter2']){
   s.service.orders=[{tableId:i,deliveryRole:role,status:'delivering',deliveryAt:0}];
   for(let j=0;j<=100;j++){
    const p=dinerWaiterRoute(s,3*j/100,role);
    assert.ok(open(s,p),'blocked waiter '+JSON.stringify(p));
    if(j===100)assert.equal(dinerSpot({...p,carryOrderId:1},s),'TABLE'+i);
   }
  }
 }
});

test('A single ticket rig carries the ordered dish, freezes with the clock and retires at landing',()=>{
 const s=port(4),v=s.service;
 const root=new T.Scene(),dishes=makeDishFactory(T,roundedFactory(T),RECIPES);
 const draw=mealCable(atelier(T),root,dishes.create);
 const rig=root.getObjectByName('pier-service-line');
 const flat=new Proxy({},{get:(target,key)=>target[key]||(()=>{})});
 const project=(x,y,h)=>({x:x*320,y:y*450-h*24});
 for(const [tableId,table] of dinerFloor(s).tables.entries())for(const seatId of [0,1]){
  const order={id:'ferry',status:'cooking',recipeId:'moss_soup',tableId,seatId};
  v.orders=[order];v.cloudCable={orderId:order.id,tableId,launchedAt:null};
  const armed=pierCablePose(s);
  assert.equal(armed.flying,false);draw(armed);
  assert.equal(rig.getObjectByName('express-pennant').parent.visible,true);
  assert.equal(pierCableAnchors(armed,project).length,1);
  drawHarborCable(flat,armed,project,()=>assert.fail('signal cannot show a second plate'));
  order.status='flying';order.deliveryMode='cable';v.cloudCable.launchedAt=v.time;
  let calm,last;
  for(const elapsed of [0,.11,.29,.5,.8,.95,.999]){
   v.clockAccumulator=elapsed;
   const before=structuredClone(v),p=pierCablePose(s),held=pierCablePose(s,true);
   assert.ok(p.flying);assert.equal(p.recipeId,order.recipeId);
   assert.ok((last?.u||0)<=p.u);last=p;
   if(calm)assert.deepEqual(calm,held);
   calm=held;
   assert.equal(pierCableAnchors(p,project).length,2);
   draw(p);root.updateMatrixWorld(true);
   const center=new T.Vector3();
   rig.getObjectByName('express-basket').getWorldPosition(center);
   assert.ok(Math.abs(center.x-10*p.x)<1e-6&&Math.abs(center.z-dinerWorldZ(p.y))<1e-6);
   assert.equal(center.y,p.height);
   let plates=0;
   drawHarborCable(flat,p,project,(x,y)=>{plates++;assert.ok(Number.isFinite(x+y));});
   assert.equal(plates,1);
   assert.deepEqual(v,before);
  }
  assert.ok(Math.abs(last.height-.88)<.001);
  assert.ok(Math.abs(calm.x-(table.x+(seatId?.04:-.04)))<1e-6);
  assert.ok(Math.abs(dinerWorldZ(calm.y)-dinerWorldZ(table.y)-.04)<1e-6);
  v.time++;v.clockAccumulator=0;
  assert.equal(pierCablePose(s),null);draw(null);
  assert.equal(rig.visible,false);
 }
});

test('Projected flat and 3D ranges stay independent; all four structural tiers remain batched',()=>{
 const s=port(4),layout=y2Layout(s);
 for(const [w,h] of [[320,568],[390,844],[480,390]]){
  const frame=y2Art12Camera(y2CameraFrame('scene-first',w,h,layout),layout);
  const camera=new T.PerspectiveCamera(22,w/h,.1,200);y2ApplyCamera(camera,frame);
  const pts=layout.stoves.map(p=>new T.Vector3(10*p.x,1,dinerWorldZ(p.z)).project(camera));
  for(const a of pts){
   assert.ok(Math.abs(a.x)<.92&&Math.abs(a.y)<.91);
   for(const b of pts)if(a!==b)assert.ok(Math.hypot(w*(a.x-b.x),h*(a.y-b.y))*.5>=46);
  }
 }
 const stage=new T.Scene();stage.background=new T.Color();
 const pier=makeCloudDiner(T,stage);
 assert.equal(PIER_FRAMES,dinerFloor(s).frames);
 let count=0;
 for(const tier of [1,2,3,4]){
  pier.update(1,{tier},.8,1,true);
  const visible=[];pier.root.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
  assert.ok(visible.length>count&&visible.length<130,visible.length);count=visible.length;
  for(const key of ['ferry-deck','arc-counter','wind-furl','passenger-envelope','ticket-quay'])
   assert.ok(visible.some(o=>o.name===key),key);
 }
});
