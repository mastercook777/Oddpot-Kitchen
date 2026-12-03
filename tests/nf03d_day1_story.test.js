import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,nfSpringUnlocked,enterField,settleField,skipField,switchWorkstation,nextPhase,createService,setServicePaused,tick,closeService,advanceDay} from '../src/engine.js';
import {startActionField} from '../src/field_v04.js';
import {nfStoryInit,nfStorySchedule,nfStoryActive,nfStoryAdvance} from '../src/narrative_nf01.js';

function readStory(s,id){const d=nfStorySchedule(s);assert.equal(d?.id,id);const before=structuredClone(s);let n=0;while(nfStoryActive(s)){assert.ok(nfStoryAdvance(s));n++;assert.ok(n<=5);}assert.equal(s.nfStory.completed.filter(x=>x===id).length,1);delete before.nfStory;const after=structuredClone(s);delete after.nfStory;if(!['hearth.crew.raccoon','hearth.crew.rabbit'].includes(id))assert.deepEqual(after,before);return d;}
function fresh(){const s=newCB3Trial(17);assert.ok(nfStoryInit(s));readStory(s,'hearth.day1.opening');return s;}
test('NF03D first-day real field, resume cursor, return and preparation, no story transactions',()=>{
 let s=fresh();assert.ok(switchWorkstation(s,'field'));
 const d=readStory(s,'hearth.day1.departure');assert.match(d.lines.map(l=>l.text).join(''),/两条.*装备/);assert.equal(nfStorySchedule(s),null);
 assert.equal(nfSpringUnlocked(s),false);assert.equal(enterField(s,'spring_safe'),false);assert.equal(enterField(s,'spring_risk'),false);
 assert.ok(enterField(s,'safe'));assert.ok(startActionField(s));const active=nfStorySchedule(s);assert.equal(active.id,'hearth.day1.field');assert.match(active.lines[0].text,/师傅.*野外/);assert.ok(nfStoryAdvance(s));s=structuredClone(s);assert.equal(nfStoryActive(s).cursor,1);while(nfStoryActive(s))assert.ok(nfStoryAdvance(s));assert.equal(nfStorySchedule(s),null);
 assert.ok(settleField(s,'retreat'));readStory(s,'hearth.day1.research');assert.ok(switchWorkstation(s,'menu'));readStory(s,'hearth.day1.menu');assert.ok(switchWorkstation(s,'research'));assert.equal(nfStorySchedule(s),null);assert.ok(switchWorkstation(s,'menu'));assert.equal(nfStorySchedule(s),null);
 nextPhase(s,'prep');readStory(s,'hearth.day1.prep');nextPhase(s,'service');assert.ok(createService(s,{walkable:false}));readStory(s,'hearth.day1.service');setServicePaused(s,false);
 for(let i=0;i<400&&!s.service.done;i++)tick(s,1);assert.ok(s.service.done);assert.ok(closeService(s));readStory(s,'hearth.day1.report');nextPhase(s,'upgrade');readStory(s,'hearth.day1.closing');readStory(s,'hearth.crew.raccoon.meet');assert.equal(s.crew.helper.hired,false);assert.ok(advanceDay(s));readStory(s,'hearth.crew.raccoon');assert.ok(s.crew.helper.hired);assert.equal(nfStorySchedule(s),null);
});
test('NF03D map access follows actual star and completed rumor, legacy and active field preserved',()=>{
 let s=fresh();assert.ok(switchWorkstation(s,'field'));assert.equal(enterField(s,'spring_safe'),false);s.chapterProgress.stars=1;assert.equal(nfSpringUnlocked(s),false);assert.ok(switchWorkstation(s,'forecast'));s.day=4;s.cycle=2;s.crew.helper.hired=true;s.crew.waiter.hired=true;
 assert.equal(nfStorySchedule(s).id,'hearth.crew.boar.rumor');assert.ok(nfStoryAdvance(s));assert.equal(nfSpringUnlocked(s),false);s=structuredClone(s);assert.ok(nfStoryAdvance(s));assert.equal(nfSpringUnlocked(s),true);assert.ok(switchWorkstation(s,'field'));assert.ok(enterField(s,'spring_safe'));
 const old=newCB3Trial();assert.ok(switchWorkstation(old,'field'));assert.ok(enterField(old,'spring_risk'));
 const earlier=fresh();delete earlier.nfStory.mapGate;assert.equal(nfSpringUnlocked(earlier),true);
});
test('NF03D skipped and failed exploration give different honest research dialogue',()=>{
 const s=fresh();assert.ok(switchWorkstation(s,'field'));readStory(s,'hearth.day1.departure');assert.ok(skipField(s));assert.match(readStory(s,'hearth.day1.research').lines[0].text,/库里/);
 const f=fresh();assert.ok(switchWorkstation(f,'field'));readStory(f,'hearth.day1.departure');assert.ok(enterField(f,'safe'));assert.ok(startActionField(f));readStory(f,'hearth.day1.field');assert.ok(settleField(f,'faint'));assert.match(readStory(f,'hearth.day1.research').lines[0].text,/没丢/);
});
