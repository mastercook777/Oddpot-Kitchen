import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,reassignIdleCooks,nf09DemandReport,serviceDayPlan,createService,selectArrivalDish} from '../src/engine.js';
import {nfPortraitAsset,nfPortraitMarkup} from '../src/nf_portrait_art.js';
import {nfDialogueCast} from '../src/narrative_nf01.js';
import {nf09ResidentActor,nf09AppraiserActor} from '../src/home_kitchen_v013j.js';
import {ldFurnitureBlocked} from '../src/restaurant_scene_v075.js';
import {dinerAction} from '../src/three_y4a_service.js';
test('NF09 anonymous actor identity does not expose speaker or alias other boars',()=>{
 const d={cursor:0,lines:[{speaker:'？？？',sprite:'boar',actorId:'boar'}]},a=nfDialogueCast(d)[0];
 assert.equal(a.speaker,'？？？');assert.equal(nfPortraitAsset(a.sprite,a.speaker,a.actorId),'boar');assert.match(nfPortraitMarkup(a.sprite,a.speaker,a.actorId),/data-nf-asset="boar"/);assert.equal(nfPortraitAsset('boar','其他野猪'),null);assert.equal(nfPortraitAsset('rabbit','？？？','boar'),null);
});
test('NF09 two real hearth benches support with travel delay, not double staffing',()=>{
 const s=newCB3Trial(42),v={walkable:true,crewDispatch:false,crew:{helper:{hired:true,station:0}},stations:{WOK:null,POT:{orderId:'o'}},kitchenSnapshot:[{type:'WOK'},{type:'POT'}],orders:[],queued:[],time:8,events:[]};
 reassignIdleCooks(v,s);assert.equal(v.crew.helper.moveTo,1);assert.equal(v.crew.helper.currentStation,0);assert.equal(v.crew.helper.moveUntil,11);
 v.time=10;reassignIdleCooks(v,s);assert.equal(v.crew.helper.currentStation,0);v.time=11;reassignIdleCooks(v,s);assert.equal(v.crew.helper.currentStation,1);assert.equal(v.crew.helper.moveUntil,0);
});
test('NF09 resident and appraiser are read only, safe, animated, and not working',()=>{
 const s=newCB3Trial(42);s.nfStory={boarRescued:true};s.phase='service';s.service={ratingAttempt:true};const before=JSON.stringify(s),activities=new Set();
 for(let t=0;t<30;t+=.1){for(const a of [nf09ResidentActor(s,t),nf09AppraiserActor(s,t)]){assert.ok(a&&!a.working);assert.equal(ldFurnitureBlocked(s,a.x,a.y),false);if(!a.walk)assert.equal(dinerAction(a,{stoves:[]},s.service).mode,'ambient');activities.add(a.activity);}}
 assert.ok(activities.has('prep')&&activities.has('inspect')&&activities.has('rest')&&activities.has('walk'));assert.equal(JSON.stringify(s),before);s.service.ratingAttempt=false;assert.equal(nf09AppraiserActor(s,0),null);s.kitchen.thirdUnlocked=true;assert.equal(nf09ResidentActor(s,0),null);
});
test('NF09 demand diagnosis counts only actual candidates and served orders',()=>{
 const v={events:[{type:'nf09_dish_choice',candidates:[{id:'a',reason:'budget'},{id:'b',reason:'selected'}]},{type:'nf09_dish_choice',candidates:[{id:'a',reason:'alternative'},{id:'b',reason:'selected'}]}],orders:[{recipeId:'b',status:'served'},{recipeId:'b',status:'left'}]};
 const [a,b]=nf09DemandReport(v);assert.equal(a.sold,0);assert.equal(a.considered,2);assert.equal(a.budget,1);assert.equal(a.alternative,1);assert.equal(b.selected,2);assert.equal(b.sold,1);assert.deepEqual(nf09DemandReport({}),[]);
});

test('NF09 ordinary established visitors vary across seeds; same seed is repeatable and first appearance stays guaranteed',()=>{
 const counts=new Set();
 for(let seed=1;seed<=100;seed++){const s=newCB3Trial(seed);s.cycle=3;s.day=2;s.chapterProgress.stars=1;s.guestDex.seenSegments.stargazer=true;const plan=serviceDayPlan(s);assert.deepEqual(plan,serviceDayPlan(s));counts.add(plan.guests.filter(x=>x==='stargazer').length);}
 assert.ok(counts.has(0)&&counts.size>2,'established guest can be absent or recur');
 const s=newCB3Trial(42);s.cycle=3;s.day=2;s.chapterProgress.stars=1;assert.ok(serviceDayPlan(s).guests.includes('stargazer'));
});
test('NF09 records real selection candidates without forcing a premium sale',()=>{
 const s=newCB3Trial(42);s.phase='service';for(const id of Object.keys(s.inventory))s.inventory[id]=30;assert.ok(createService(s,{walkable:true}));
 const o=s.service.orders[0];const chosen=selectArrivalDish(s,o);assert.ok(chosen);const trace=s.service.events.find(e=>e.type==='nf09_dish_choice'&&e.order===o.id);assert.ok(trace?.candidates.length);assert.equal(trace.selected,o.fit>=45?o.recipeId:null);assert.equal(nf09DemandReport(s.service).reduce((n,r)=>n+r.sold,0),0);
});
