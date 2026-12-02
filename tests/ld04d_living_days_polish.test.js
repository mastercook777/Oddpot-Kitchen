import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,createService,setServicePaused,tick,resumeBreak,closeService,advanceDay,ldServiceEventFamily,ldServiceEventRecent,ldMailboxState,readLDMailbox,serviceDayPlan} from '../src/engine.js';
test('LD04D same save over 30 nights: context families cool down, fixed events absent on ordinary nights, unique ledger',()=>{
 const s=newCB3Trial(20261009);s.onboarding.enabled=false;s.dining.tableCount=4;let dynamic=0,quiet=0;const times=new Set(),families=new Set();
 for(let day=1;day<=30;day++){
  // Deliberate fixture replenishment isolates event scheduling from starvation.
  for(const id of Object.keys(s.inventory))s.inventory[id]=100;s.coins=Math.max(s.coins,1000);
  s.phase='service';assert.ok(createService(s));setServicePaused(s,false);const v=s.service;
  const recent=ldServiceEventRecent(s,v);
  for(let i=0;i<160&&!v.done;i++){if(v.breakAt)assert.ok(resumeBreak(s));tick(s,1);}
  assert.ok(v.done);const report=closeService(s);assert.ok(report);
  assert.equal(v.events.filter(e=>e.type==='wave_break').length,0);if(Array.isArray(v.ldEventSchedule)&&day!==1&&day!==3){dynamic++;assert.ok(!v.events.some(x=>x.type==='wave_break'));if(!report.ldEvents.length)quiet++;for(const ev of report.ldEvents){const family=ldServiceEventFamily(ev.id);assert.ok(!recent.has(family));recent.add(family);families.add(family);times.add(ev.time);}}
  assert.equal(new Set(s.ledger.map(x=>x.id)).size,s.ledger.length);assert.ok(Object.values(s.inventory).every(n=>n>=0));s.phase='upgrade';assert.ok(advanceDay(s));
 }
 assert.ok(dynamic>=27);assert.ok(quiet>0);assert.ok(times.size>=5);assert.ok(families.size>=3);
});
test('LD04D read mailbox persists separately from real wish fulfillment and transactions',()=>{
 const s=newCB3Trial(15741);s.onboarding.enabled=false;s.dining.tableCount=4;for(const id of Object.keys(s.inventory))s.inventory[id]=100;s.phase='service';assert.ok(createService(s));setServicePaused(s,false);for(let i=0;i<160&&!s.service.done;i++){if(s.service.breakAt)resumeBreak(s);tick(s,1);}closeService(s);s.phase='upgrade';assert.ok(advanceDay(s));const before=ldMailboxState(s);assert.ok(before.unread);const ledger=s.ledger.length,inventory=JSON.stringify(s.inventory),relations=JSON.stringify(s.guestRelationships);assert.ok(readLDMailbox(s));const copy=structuredClone(s);assert.equal(ldMailboxState(copy).unread,false);assert.deepEqual(ldMailboxState(copy).request,before.request);assert.deepEqual(serviceDayPlan(copy).dailyRequest,before.request);assert.equal(copy.ledger.length,ledger);assert.equal(JSON.stringify(copy.inventory),inventory);assert.equal(JSON.stringify(copy.guestRelationships),relations);
});