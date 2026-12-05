import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,newGame,nfSpringUnlocked,serviceDayPlan,serviceGoalResult,createService,closeService} from '../src/engine.js';
import {nfStoryInit} from '../src/narrative_nf01.js';
function story(seed){const s=newCB3Trial(seed);nfStoryInit(s);s.nfStory.mapGate=true;return s;}
test('NF06 narrative goal pool does not require canyon ingredients before or after unlock',()=>{
 const kinds=new Set();
 for(let seed=1;seed<=80;seed++){
  const s=story(seed);assert.equal(nfSpringUnlocked(s),false);
  for(let day=1;day<=3;day++){
   s.day=day;const before=serviceDayPlan(s).goal;kinds.add(before.kind);
   assert.notEqual(before.kind,'flavor');assert.doesNotMatch(before.label,/辛辣|辣椒|火椒/);
   s.inventory.chili=0;s.inventory.mushroom=0;
   assert.deepEqual(serviceDayPlan(s).goal,before);
   assert.deepEqual(serviceDayPlan(JSON.parse(JSON.stringify(s))).goal,before);
  }
  s.nfStory.completed.push('hearth.crew.boar.rumor');assert.equal(nfSpringUnlocked(s),true);
  assert.notEqual(serviceDayPlan(s).goal.kind,'flavor');
 }
 assert.deepEqual([...kinds].sort(),['comfort','pair','served','variety']);
});
test('NF06 preserves legacy spicy goal and cloud local goal',()=>{
 const kinds=new Set(Array.from({length:80},(_,i)=>serviceDayPlan(newGame(i+1)).goal.kind));
 assert.ok(kinds.has('flavor'));const s=newGame();s.activeWorld='cloud';assert.equal(serviceDayPlan(s).goal.kind,'cloud_local');
});
test('NF06 variety counts distinct served recipe IDs only',()=>{
 const goal={kind:'variety',target:2,label:'卖出至少 2 种不同料理'};
 const orders=[{status:'served',recipeId:'mushroom_stir',craft:{variantId:'a'}},{status:'served',recipeId:'mushroom_stir',craft:{variantId:'b'}},{status:'left',recipeId:'chicken_stew'},{status:'queued',recipeId:'veg_stir'},{status:'served',recipeId:null}];
 const v={goal,orders};assert.equal(serviceGoalResult(v).value,1);assert.equal(serviceGoalResult(v).success,false);
 orders[2].status='served';assert.equal(serviceGoalResult(v).value,2);assert.equal(serviceGoalResult(v).success,true);
 assert.deepEqual(serviceGoalResult(JSON.parse(JSON.stringify(v))),serviceGoalResult(v));
 const old={goal:{kind:'flavor',target:2,label:'旧辛辣目标'},orders:[{status:'served',recipeId:'chili_meat'},{status:'served',recipeId:'spicy_mushroom'}]};
 assert.equal(serviceGoalResult(old).success,true);
});
test('NF06 actual service freezes its goal, settlement rewards it only once',()=>{
 let s;for(let seed=1;seed<=80;seed++){const candidate=story(seed);if(serviceDayPlan(candidate).goal.kind==='variety'){s=candidate;break;}}
 assert.ok(s);const goal=serviceDayPlan(s).goal;s.phase='service';assert.ok(createService(s));assert.deepEqual(s.service.goal,goal);
 s=JSON.parse(JSON.stringify(s));assert.deepEqual(s.service.goal,goal);
 s.service.done=true;s.service.orders.forEach(o=>{o.status='left';o.leftReason='等待超时';});
 Object.assign(s.service.orders[0],{status:'served',recipeId:'mushroom_stir',sat:80});
 Object.assign(s.service.orders[1],{status:'served',recipeId:'chicken_stew',sat:80});
 const report=closeService(s);assert.equal(report.goal.success,true);
 assert.equal(s.ledger.filter(e=>e.type==='goal_reward').length,1);closeService(s);assert.equal(s.ledger.filter(e=>e.type==='goal_reward').length,1);
});
