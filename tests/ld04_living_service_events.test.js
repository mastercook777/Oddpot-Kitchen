import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,newGame,createService,setServicePaused,tick,resumeBreak,closeService,ldServiceEventSchedule,ldServiceEventOptions,currentServiceEvent,chooseServiceEvent,save,load,ensureSecondAppraisal,ensureThirdAppraisal} from '../src/engine.js';
const fresh=(seed=42)=>{const s=newCB3Trial(seed);s.onboarding.enabled=false;s.day=2;s.dining.tableCount=4;for(const k of Object.keys(s.inventory))s.inventory[k]=100;s.phase='service';return s;};
function open(s){assert.ok(createService(s));assert.ok(setServicePaused(s,false));return s.service;}
function finish(s,choose=true){const v=s.service;for(let i=0;i<160&&!v.done;i++){if(v.breakAt){const e=currentServiceEvent(s);if(choose&&e&&v.ldEventActive)assert.ok(chooseServiceEvent(s,e.choices[0].id));assert.ok(resumeBreak(s));}tick(s,1);}assert.ok(v.done);return closeService(s);}
test('LD04 real 150-night distribution, changing time, no fixed breaks, no duplicate transactions',()=>{
 const counts=[0,0,0],types=new Set(),times=new Set();
 for(let seed=1;seed<=150;seed++){const s=fresh(seed);const schedule=ldServiceEventSchedule(s);assert.deepEqual(schedule,ldServiceEventSchedule(structuredClone(s)));const v=open(s);assert.deepEqual(v.ldEventSchedule,schedule);const r=finish(s);counts[r.ldEvents.length]++;for(const e of r.ldEvents){types.add(e.id);times.add(e.time);assert.notEqual(e.time,20);assert.notEqual(e.time,41);}assert.equal(v.orders.length,r.totalOrders);assert.equal(new Set(s.ledger.map(x=>x.id)).size,s.ledger.length);assert.ok(Object.values(s.inventory).every(n=>n>=0));assert.deepEqual(s.history.at(-1).ldEvents,r.ldEvents);}
 assert.ok(counts[0]>15&&counts[1]>50&&counts[2]>15);assert.ok(types.size>=6);assert.ok(times.size>=12);
});
test('LD04 paused actual offer, save/load, real stock purchase once, explicit cash and chronicle',()=>{
 const s=fresh(15741);const v=open(s);for(let i=0;i<100&&!v.breakAt&&!v.done;i++)tick(s,1);assert.ok(v.breakAt);const e=currentServiceEvent(s);assert.ok(e);const t=v.time;assert.equal(tick(s,10),false);assert.equal(v.time,t);
 const storage=new Map(),before=globalThis.localStorage;globalThis.localStorage={setItem:(k,x)=>storage.set(k,x),getItem:k=>storage.get(k)||null};
 try{save(s,'ld04');const copy=load('ld04');assert.deepEqual(currentServiceEvent(copy),e);assert.equal(copy.service.time,t);const ch=e.choices[0],cash=copy.coins,stock=copy.inventory[e.target.ingredientId]||0;assert.ok(chooseServiceEvent(copy,ch.id));assert.equal(copy.coins,cash-ch.cost);if(ch.id==='ld_buy')assert.equal(copy.inventory[e.target.ingredientId],stock+2);assert.equal(chooseServiceEvent(copy,ch.id),false);assert.equal(copy.service.ldEventHistory.length,1);assert.ok(resumeBreak(copy));assert.equal(copy.service.ldEventActive,null);finish(copy,false);assert.ok(copy.report.ldEvents.length>=1);}finally{if(before===undefined)delete globalThis.localStorage;else globalThis.localStorage=before;}
});
test('LD04 context targets actual orders, rain gate and low-cash skip',()=>{
 const s=fresh();const v=open(s);v.time=12;v.orders=[{id:'real',segment:'family',status:'queued',arrival:0,patience:20},{id:'future',segment:'regular',status:'waiting',arrival:23,patience:27},{id:'named',segment:'family',guestId:'mushroom_ami',regularRequest:{id:'wish'},status:'waiting',arrival:21,patience:32}];v.weatherId='clear';v.stations={WOK:null,POT:null};
 const pool=ldServiceEventOptions(s,v);assert.ok(!pool.some(e=>e.id==='rain_wait'));assert.ok(!pool.some(e=>e.id==='stove'));assert.equal(pool.find(e=>e.id==='arrival_shift').target.orderId,'future');v.weatherId='rain';assert.equal(ldServiceEventOptions(s,v).find(e=>e.id==='rain_wait').target.orderId,'real');
 const set=e=>{v.ldEventActive={...e,slot:1,at:v.time};v.breakAt=1;v.breakUsed=false;v.eventChoiceMade=[];};
 set(pool.find(e=>e.id==='restless'));s.coins=0;assert.equal(chooseServiceEvent(s,'ld_snack'),false);assert.ok(chooseServiceEvent(s,'ld_reassure'));assert.equal(v.orders[0].patience,24);assert.equal(v.orders[2].patience,32);assert.ok(resumeBreak(s));
});
test('LD04 legacy and appraisal retain old schedule, old in-flight without dynamic fields retains break',()=>{
 const first=fresh();first.day=1;assert.ok(createService(first));assert.equal(first.service.ldEventSchedule,undefined);
 const appraisal=fresh();appraisal.cycle=2;appraisal.day=1;appraisal.chapterProgress.requestDay='2-1';assert.ok(createService(appraisal));assert.ok(appraisal.service.ratingAttempt);assert.equal(appraisal.service.ldEventSchedule,undefined);
 const old=fresh();const v=open(old);delete v.ldEventSchedule;delete v.ldEventHistory;for(let i=0;i<30&&!v.breakAt;i++)tick(old,1);assert.equal(v.time,20);assert.equal(v.breakAt,1);assert.ok(currentServiceEvent(old));
});
test('LD04 supplier is real stock, stove changes actual remaining time and future arrival preserves identity',()=>{
 const s=fresh();const v=open(s);v.time=12;v.orders=[{id:'cook',segment:'family',status:'cooking',arrival:0,patience:30},{id:'future',segment:'regular',status:'waiting',arrival:23,patience:27}];v.stations={WOK:{orderId:'cook',left:7},POT:null};const pool=ldServiceEventOptions(s,v);const run=(id,choice,slot)=>{v.ldEventActive={...pool.find(e=>e.id===id),slot,at:v.time};v.breakAt=slot;v.breakUsed=false;assert.ok(chooseServiceEvent(s,choice));assert.ok(resumeBreak(s));};
 const vendor=pool.find(e=>e.id==='vendor'),ing=vendor.target.ingredientId,before=s.inventory[ing],cash=s.coins;run('vendor','ld_buy',1);assert.equal(s.inventory[ing],before+2);assert.equal(s.coins,cash-vendor.choices[0].cost);assert.equal(v.eventExpense,0);
 run('stove','ld_slow',2);assert.equal(v.stations.WOK.left,10);
 run('arrival_shift','ld_early',3);assert.equal(v.orders[1].arrival,19);assert.equal(v.orders[1].id,'future');assert.equal(v.orders[1].segment,'regular');
});
