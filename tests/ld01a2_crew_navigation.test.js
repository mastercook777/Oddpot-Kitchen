import test from 'node:test';
import assert from 'node:assert/strict';
import {dinerFloor,ldFurnitureBlocked,ldGuestPath,ldWaiterPath,ldRoutePoint,ldStationPoint,dinerWaiterRoute} from '../src/restaurant_scene_v075.js';
import {homeKitchenActors} from '../src/home_kitchen_v013j.js';
import {restaurantActorsV075} from '../src/scenes_v04.js';
import {LD_BODY,makeLivingCrew} from '../src/three_ld01_crew.js';
const state=(count=4,phase='forecast')=>({cb3Trial:true,activeWorld:'hearth',cycle:1,day:3,phase,dining:{tableCount:count},kitchen:{thirdUnlocked:true},crew:{helper:{hired:true,station:0},helper2:{hired:true,station:2},waiter:{hired:true}}});
test('LD01A2 every home actor avoids padded furniture on all room sizes and phases',()=>{
 for(const n of [2,3,4])for(const phase of ['forecast','menu','prep','research','report','upgrade'])for(let t=0;t<30;t+=.13)for(const a of homeKitchenActors(state(n,phase),t))assert.equal(ldFurnitureBlocked(state(n,phase),a.x,a.y),false,phase+' '+n+' '+a.id);
});
test('LD01A2 waiter path and reverse avoid padded table and chair footprints',()=>{
 for(const n of [2,3,4])for(let table=0;table<n;table++){
 const s=state(n,'service'),path=ldWaiterPath(s,table);
 for(let i=0;i<=200;i++){const p=ldRoutePoint(path,i/200);assert.equal(ldFurnitureBlocked(s,p.x,p.y),false,JSON.stringify(p));}
 s.service={orders:[{status:'delivering',tableId:table,deliveryAt:0}],events:[]};
 for(let i=0;i<=300;i++){const p=dinerWaiterRoute(s,i/100);assert.equal(ldFurnitureBlocked(s,p.x,p.y),false);}
 s.service={orders:[],events:[{type:'waiter_return',table,t:3}]};
 for(let i=0;i<200;i++){const p=dinerWaiterRoute(s,3+i/100);assert.equal(ldFurnitureBlocked(s,p.x,p.y),false);}
 }
});
test('LD01A2 all guest approaches avoid other furniture; final step is intentional seating',()=>{
 for(const n of [2,3,4])for(let table=0;table<n;table++)for(const seat of [0,1]){
 const s=state(n),path=ldGuestPath(s,table,seat),walk=path.slice(0,-1);
 for(let i=0;i<=200;i++){const p=ldRoutePoint(walk,i/200);assert.equal(ldFurnitureBlocked(s,p.x,p.y),false,JSON.stringify({n,table,seat,p}));}
 const end=path.at(-1),g=dinerFloor(s);assert.equal(end.x,g.tables[table].x+(seat===0?-.102:.102));assert.equal(end.y,g.tables[table].y+.002);
 }
});
test('LD01A2 actual service helper traverses safe stove fronts',()=>{
 const s=state(4,'service');s.service={orders:[],stations:{},crew:{helper:{hired:true,station:0,currentStation:0,moveStart:0,moveUntil:2,moveFrom:0,moveTo:1}}};
 for(let t=0;t<2;t+=.01){const a=restaurantActorsV075(s,t).find(a=>a.kind==='helper');assert.ok(a);assert.equal(ldFurnitureBlocked(s,a.x,a.y),false);}
});
test('LD01A2 nine distinct skeletons with narrow rabbit and low, long otter',()=>{
 assert.equal(Object.keys(LD_BODY).length,9);assert.equal(new Set(Object.values(LD_BODY).map(p=>JSON.stringify([p.shoulder,p.torso,p.leg,p.arm,p.gait]))).size,9);
 assert.ok(LD_BODY.rabbit.shoulder<.16&&LD_BODY.rabbit.paw<.06);
 assert.ok(LD_BODY.otter.torso[1]>LD_BODY.raccoon.torso[1]);
 assert.ok(LD_BODY.red_panda.torso[0]>LD_BODY.raccoon.torso[0]);
 assert.ok(LD_BODY.rabbit.hip>LD_BODY.rabbit.shoulder);
});
