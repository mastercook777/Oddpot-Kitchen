import test from 'node:test';
import assert from 'node:assert/strict';
import {homeKitchenActors,homeKitchenChatter,ldHomeRoutine} from '../src/home_kitchen_v013j.js';
import {ldFurnitureBlocked} from '../src/restaurant_scene_v075.js';
import {dinerAction} from '../src/three_y4a_service.js';
const state=(n=4,phase='prep',slots=[0,2])=>({cb3Trial:true,activeWorld:'hearth',seed:23,cycle:1,day:2,phase,dining:{tableCount:n},kitchen:{thirdUnlocked:true},crew:{helper:{hired:true,station:slots[0]},helper2:{hired:true,station:slots[1]},waiter:{hired:true}}});
const d=(a,b)=>Math.hypot((a.x-b.x)*10,(a.y-b.y)*16);
test('LD01C hero walks a real route, then stands still for a task',()=>{
 const s=state(),xs=[],activities=new Set();let moving=0,stopped=0;
 for(let t=0;t<60;t+=.1){const a=homeKitchenActors(s,t)[0],b=homeKitchenActors(s,t+.001)[0];xs.push(a.x);activities.add(a.activity);
  if(a.walk){moving++;assert.ok(d(a,b)>0&&d(a,b)<.003);}else{stopped++;assert.ok(d(a,b)<.003);}
 }
 assert.ok(Math.max(...xs)-Math.min(...xs)>.5);assert.ok(moving>100&&stopped>100);assert.ok(activities.has('inspect'));
});
test('LD01C all routes continuous, safe and separate even with duplicate stove assignments',()=>{
 for(const n of [2,3,4])for(const phase of ['forecast','menu','prep','research','report','upgrade'])for(const slots of [[0,2],[1,2],[0,0],[1,1],[2,2],[0,1]]){
  const s=state(n,phase,slots);let prev=homeKitchenActors(s,0);for(let t=.1;t<45;t+=.1){
   const a=homeKitchenActors(s,t);
   for(let i=0;i<a.length;i++){assert.ok(!ldFurnitureBlocked(s,a[i].x,a[i].y),JSON.stringify({n,phase,t,a:a[i]}));assert.ok(d(a[i],prev[i])<=.141,JSON.stringify({n,phase,t,a:a[i],prev:prev[i]}));for(let j=0;j<i;j++)assert.ok(d(a[i],a[j])>.64,'staff separation');}
   prev=a;
  }
 }
});
test('LD01C phase jobs, actual chat and reduced motion preserve save and business',()=>{
 const s=state(),before=JSON.stringify(s),seen=new Set();let chats=0;
 for(let t=0;t<180;t+=.1){const actors=homeKitchenActors(s,t);actors.forEach(a=>seen.add(a.activity));const cue=homeKitchenChatter(s,t);if(cue){const who=actors.find(a=>a.id===cue.actor);assert.ok(who&&!who.walk);assert.ok(['chat','greet'].includes(who.activity));if(who.activity==='chat'){assert.equal(actors[0].activity,'chat');chats++;}}}
 assert.ok(chats>0);for(const k of ['practice','prep','arrange','inspect','greet','walk'])assert.ok(seen.has(k),k);
 const closing=new Set();for(let t=0;t<60;t+=.1)homeKitchenActors({...s,phase:'report'},t).forEach(a=>closing.add(a.activity));assert.ok(closing.has('wipe')&&closing.has('rest'));
 assert.deepEqual(homeKitchenActors(s,0,true),homeKitchenActors(s,900,true));assert.ok(homeKitchenActors(s,0,true).every(a=>!a.walk&&!a.working));assert.equal(homeKitchenChatter(s,0,true),null);
 assert.equal(JSON.stringify(s),before);
});
test('LD01C tasks use actual station visuals without a service order',()=>{
 const layout={stoves:[{id:'WOK',type:'WOK',unlocked:true},{id:'POT',type:'POT',unlocked:true},{id:'CENTER',type:'GRILL',unlocked:false}]};
 assert.deepEqual(dinerAction({activity:'practice',working:true,homeStation:1},layout,null),{mode:'cook',type:'POT',station:layout.stoves[1],ambient:true});
 assert.equal(dinerAction({activity:'practice',working:true,homeStation:2},layout,null).mode,'ambient');
 assert.equal(dinerAction({activity:'wipe',walk:false},layout,null).mode,'ambient');
 assert.equal(dinerAction({activity:'walk',walk:true},layout,null).mode,'idle');
 assert.equal(dinerAction({working:true},layout,{stations:{WOK:{}}}).mode,'cook');
});
