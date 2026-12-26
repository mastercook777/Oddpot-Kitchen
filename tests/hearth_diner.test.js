import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,newGame,createService,ensureCrew,setServicePaused,tick,resumeBreak,closeService,save,load} from '../src/engine.js';
import {hearthTeaOrders,hearthTeaButton,hearthTeaPause,serveHearthTea,hearthTeaReport} from '../src/hearth_diner.js';
import {diningSpeechCue} from '../src/diner_ambience_v077.js';

// A real shift: no injected guests, plate statuses, coins or satisfaction.
function night(seed=42,day=2,entry=newCB3Trial,{tables=4,waiter=true}={}) {
 const s=entry(seed);s.onboarding.enabled=false;s.day=day;s.dining.tableCount=tables;
 for(const id of Object.keys(s.inventory))s.inventory[id]=100;
 const crew=ensureCrew(s);
 Object.assign(crew.helper,{hired:true,onDuty:true,station:0});
 if(waiter)Object.assign(crew.waiter,{hired:true,onDuty:true});
 s.phase='service';
 assert.ok(createService(s,{walkable:true}));
 Object.assign(s.service.hero,{x:.755,y:.325});
 return s;
}
function until(s,stop) {
 if(s.service.paused)assert.ok(setServicePaused(s,false));
 for(let i=0;i<110&&!s.service.done;i++){
  if(s.service.breakAt)assert.ok(resumeBreak(s));
  if(stop?.(s))return;
  tick(s,1);
 }
 assert.ok(s.service.done);
 return closeService(s);
}
function pauseAtDinner(){
 const s=night();
 until(s,state=>hearthTeaOrders(state).some(c=>c.kind==='pair'));
 assert.ok(setServicePaused(s,true));
 assert.ok(hearthTeaOrders(s).some(c=>c.kind==='refill'));
 return s;
}
test('The tea note and actions only surface on ordinary, formal nights',()=>{
 for(const s of [night(42,1),night(42,3),night(42,2,newGame)]){
  assert.equal(hearthTeaPause(s),'');
  setServicePaused(s,false);assert.equal(hearthTeaButton(s),'');
 }
 const s=pauseAtDinner();
 const {action}=hearthTeaOrders(s)[0];
 for(const change of [{ratingAttempt:true},{secondStarStage:1},{thirdStarJudgeIds:['o']},{breakAt:1},{done:true},{walkable:false}]){
  const old=structuredClone(s);Object.assign(old.service,change);
  assert.equal(hearthTeaPause(old),'');assert.equal(serveHearthTea(old,action),false);
 }
 const before=structuredClone(s);
 assert.match(hearthTeaPause(s),/师傅的手记/);
 assert.match(hearthTeaPause(s),/配茶/);assert.match(hearthTeaPause(s),/续茶/);
 assert.deepEqual(s,before);
 assert.ok(setServicePaused(s,false));assert.match(hearthTeaButton(s),/hearth-pause/);
 assert.equal(serveHearthTea(s,action),false);
 assert.ok(setServicePaused(s,true));
 assert.equal(serveHearthTea(s,action.replace('refill','pair')),false);
 assert.equal(serveHearthTea(s,'hearth-tea:refill:not-an-order'),false);
 assert.equal(serveHearthTea(s,'hearth-tea:refill:'+s.service.orders.at(-1).id),false);
 assert.deepEqual(s,before);
});
test('A refill follows the current guest across save/load, never duplicates tea or creates a sale',()=>{
 const s=pauseAtDinner(),v=s.service,first=hearthTeaOrders(s)[0],other=hearthTeaOrders(s).at(-1);
 const {o}=first,patience=o.patience,ledger=structuredClone(s.ledger),stock=structuredClone(s.inventory),coins=s.coins;
 assert.ok(serveHearthTea(s,first.action));
 assert.equal(o.patience,patience+6);
 assert.deepEqual(s.ledger,ledger);assert.deepEqual(s.inventory,stock);assert.equal(s.coins,coins);
 assert.equal(serveHearthTea(s,other.action),false);
 assert.equal(diningSpeechCue(o,v.time+.2)?.kind,'tea');
 assert.notEqual(diningSpeechCue(o,v.time+3)?.kind,'tea');
 assert.match(hearthTeaPause(s),/已奉茶/);
 const previous=globalThis.localStorage,store=new Map();
 globalThis.localStorage={setItem:(k,t)=>store.set(k,t),getItem:k=>store.get(k)};
 try{
  save(s,'tea');const restored=load('tea');
  assert.equal(restored.service.paused,true);
  assert.equal(serveHearthTea(restored,first.action),false);
  assert.equal(serveHearthTea(restored,other.action),false);
  const r=until(restored);
  assert.equal(r.totalOrders,v.orders.length);
  assert.match(hearthTeaReport(restored),/续茶耐心 \+6 秒/);
  assert.equal(restored.service.events.filter(e=>e.type==='hearth_tea').length,1);
  assert.equal(new Set(restored.ledger.map(e=>e.id)).size,restored.ledger.length);
  assert.equal(closeService(restored),false);
 }finally{if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous;}
});
test('Tea pairing flows through real reviews and the closing report; matched no-tea shift keeps identical sales and stock',()=>{
 const s=pauseAtDinner(),control=structuredClone(s),choice=hearthTeaOrders(s).find(c=>c.kind==='pair');
 assert.ok(serveHearthTea(s,choice.action));
 assert.ok(!serveHearthTea(s,choice.action));
 const actual=until(s),base=until(control);
 const original=control.service.orders.find(o=>o.id===choice.o.id);
 assert.equal(choice.o.status,'served');
 assert.equal(choice.o.sat,original.sat+5);
 assert.equal(s.service.events.find(e=>e.order===choice.o.id&&e.type==='reviewed').sat,choice.o.sat);
 assert.deepEqual(s.inventory,control.inventory);
 assert.equal(actual.revenue,base.revenue);assert.equal(actual.totalOrders,base.totalOrders);
 assert.equal(hearthTeaReport(control),'');
 assert.match(hearthTeaReport(s),new RegExp('满意 '+choice.o.sat));
});

test('Matched 60-seed service sample: choosing a late refill or a pairing affects different outcomes',t=>{
 const totals={};
 for(const policy of ['none','refill','pair']){
  const sum=totals[policy]={orders:0,served:0,revenue:0,satisfactionSum:0,teas:0};
  for(let seed=1;seed<=60;seed++){
   const s=night(seed,2,newCB3Trial,{tables:2,waiter:false});
   const r=until(s,state=>{
    const choice=hearthTeaOrders(state).find(c=>c.kind===policy&&(c.kind==='pair'||c.wait<=6));
    if(choice){
     assert.ok(setServicePaused(state,true));
     assert.ok(serveHearthTea(state,choice.action));
     assert.ok(setServicePaused(state,false));
    }
    return false;
   });
   const pours=s.service.events.filter(e=>e.type==='hearth_tea').length;
   assert.ok(pours<=1);assert.equal(new Set(s.ledger.map(e=>e.id)).size,s.ledger.length);
   sum.orders+=r.totalOrders;sum.served+=r.served;sum.revenue+=r.revenue;sum.satisfactionSum+=r.sat;sum.teas+=pours;
  }
 }
 t.diagnostic(JSON.stringify(totals));
 assert.equal(totals.refill.orders,totals.none.orders);
 assert.equal(totals.pair.orders,totals.none.orders);
 assert.ok(totals.refill.served>totals.none.served);
 assert.ok(totals.pair.satisfactionSum>totals.none.satisfactionSum);
 assert.equal(totals.pair.revenue,totals.none.revenue);
});
