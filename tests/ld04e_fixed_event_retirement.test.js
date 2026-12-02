import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,newGame,createService,setServicePaused,tick,resumeBreak,closeService,currentServiceEvent,chooseServiceEvent,load,save,ensureSecondAppraisal,ensureThirdAppraisal,SERVICE_EVENT_POOL} from '../src/engine.js';
function fresh(){const s=newCB3Trial(15741);s.onboarding.enabled=false;s.dining.tableCount=4;for(const id of Object.keys(s.inventory))s.inventory[id]=100;s.phase='service';return s;}
function run(s){assert.ok(createService(s));assert.ok(setServicePaused(s,false));return s.service;}
function quiet(s){const v=run(s);assert.deepEqual(v.ldEventSchedule,[]);for(let i=0;i<160&&!v.done;i++){assert.equal(v.breakAt,0);assert.equal(currentServiceEvent(s),null);tick(s,1);}assert.ok(v.done);assert.equal(v.events.filter(e=>e.type==='wave_break').length,0);return closeService(s);}
function reload(s){const map=new Map(),before=globalThis.localStorage;globalThis.localStorage={setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)||null};try{save(s,'ld04e');return load('ld04e');}finally{if(before===undefined)delete globalThis.localStorage;else globalThis.localStorage=before;}}
test('LD04E first day and chef challenge have no forced wave or random interruption',()=>{for(const day of [1,3]){const s=fresh();s.day=day;const r=quiet(s);assert.ok(r);assert.deepEqual(r.ldEvents,[]);}});
test('LD04E all three rating tiers have no forced events while preserving judge snapshots',()=>{
 for(const stars of [0,1,2]){const s=fresh();s.cycle=4;s.day=1;s.chapterProgress.stars=stars;
 if(stars===0)s.chapterProgress.requestDay='4-1';else if(stars===1)ensureSecondAppraisal(s).requestDay='4-1';else ensureThirdAppraisal(s).requestDay='4-1';
 const r=quiet(s);assert.ok(r);assert.ok(s.service.ratingAttempt||s.service.secondStarStage||s.service.thirdStarJudgeIds.length,'actual rating fixture');}
});
test('LD04E screenshot legacy pending event migrates without advancing time, changing orders or spending',()=>{
 const s=fresh();s.day=2;const v=run(s);delete v.ldEventSchedule;delete v.ldEventHistory;v.time=20;v.breakAt=1;v.breakSeen=[20];v.eventPlan={1:SERVICE_EVENT_POOL[1].find(e=>e.id==='market')};v.events.push({t:20,type:'wave_break',wave:1});const before=structuredClone(s);const copy=reload(s);assert.ok(copy);assert.equal(copy.service.breakAt,0);assert.equal(copy.service.time,20);assert.equal(currentServiceEvent(copy),null);assert.deepEqual(copy.service.orders,before.service.orders);assert.deepEqual(copy.inventory,before.inventory);assert.deepEqual(copy.ledger,before.ledger);assert.equal(copy.coins,before.coins);assert.equal(copy.service.paused,before.service.paused);assert.equal(chooseServiceEvent(copy,'kitchen'),false);
 for(let i=0;i<160&&!copy.service.done;i++){assert.equal(copy.service.breakAt,0);tick(copy,1);}assert.ok(copy.service.done);assert.equal(copy.service.events.filter(e=>e.type==='wave_break').length,1);
});
test('LD04E preserve prior paid effect and manual pause, expire at old wave boundary without popup',()=>{
 const s=fresh();s.day=2;const v=run(s);delete v.ldEventSchedule;delete v.ldEventHistory;v.time=21;v.breakSeen=[20];v.eventChoiceMade=[1];v.eventEffects.WOK=3;v.eventExpense=6;v.paused=true;s.coins-=6;const copy=reload(s);assert.equal(copy.coins,s.coins);assert.equal(copy.service.eventExpense,6);assert.equal(copy.service.eventEffects.WOK,3);assert.equal(copy.service.paused,true);assert.ok(setServicePaused(copy,false));while(copy.service.time<41&&!copy.service.done)tick(copy,1);assert.equal(copy.service.breakAt,0);assert.equal(copy.service.eventEffects.WOK,0);assert.equal(copy.service.ldLegacyEffectUntil,undefined);
});
test('LD04E existing dynamic event stays identical across reload; ordinary future nights use lottery',()=>{
 const s=fresh();s.day=2;const v=run(s);for(let i=0;i<100&&!v.breakAt&&!v.done;i++)tick(s,1);assert.ok(v.ldEventActive);const copy=reload(s);assert.deepEqual(copy.service.ldEventSchedule,v.ldEventSchedule);assert.deepEqual(currentServiceEvent(copy),currentServiceEvent(s));assert.equal(copy.service.breakAt,v.breakAt);
});
