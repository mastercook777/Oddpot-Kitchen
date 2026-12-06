import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,nfAppraisalRetry,firstStarAvailable,requestFirstStar,secondStarAvailable,requestSecondStar,thirdStarAvailable,requestThirdStar,createService,tick,setServicePaused,currentServiceEvent,chooseServiceEvent,resumeBreak,closeService,advanceDay,nextPhase} from '../src/engine.js';
import {nfStoryInit} from '../src/narrative_nf01.js';
const state=()=>{const s=newCB3Trial(42);nfStoryInit(s);s.nfStory.wanwei=true;s.cycle=4;s.day=1;return s};
test('C1A advice respects actual failed stage, missing old records and legacy',()=>{
 const s=state();const p=s.chapterProgress;
 assert.equal(nfAppraisalRetry(s),null);
 p.lastResult={passed:false,score:66,target:72,coverage:55,weakest:'craft'};
 assert.match(nfAppraisalRetry(s).advice,/接待率/);
 assert.deepEqual(nfAppraisalRetry(JSON.parse(JSON.stringify(s))),nfAppraisalRetry(s));
 p.stars=1;p.secondAppraisal={stage:2,lastResult:{passed:false,stage:1}};
 assert.equal(nfAppraisalRetry(s),null);
 p.secondAppraisal.lastResult={passed:false,stage:2,score:80,target:84,coverage:70,served:7,diversity:1,weakest:'craft'};
 assert.match(nfAppraisalRetry(s).advice,/两种/);
 p.stars=2;p.thirdAppraisal={lastResult:{passed:false,recognized:2,served:7,profit:-1}};
 assert.match(nfAppraisalRetry(s).advice,/亏损/);
 p.thirdAppraisal.lastResult.passed=true;assert.equal(nfAppraisalRetry(s),null);
 p.thirdAppraisal.lastResult.passed=false;s.cb3Trial=false;assert.equal(nfAppraisalRetry(s),null);
});
test('C1A genuine appraisal report retained across day advance and reload',()=>{
 const s=state();assert.ok(firstStarAvailable(s));assert.ok(requestFirstStar(s));
 // Deliberately run a real empty-stock service; the failed appraisal must persist.
 for(const id of Object.keys(s.inventory))s.inventory[id]=0;
 s.phase='service';assert.ok(createService(s,{walkable:false}));setServicePaused(s,false);
 for(let n=0;n<400&&!s.service.done;n++){if(s.service.breakAt){const event=currentServiceEvent(s),choice=event?.choices[0];if(choice)chooseServiceEvent(s,choice.id);resumeBreak(s);}tick(s,1);}
 assert.ok(s.service.done);const r=closeService(s);assert.equal(r.rating.passed,false);
 assert.deepEqual(s.chapterProgress.lastResult,r.rating);assert.equal(s.chapterProgress.stars,0);
 const ledger=JSON.stringify(s.ledger);assert.equal(closeService(s),false);assert.equal(JSON.stringify(s.ledger),ledger);
 nextPhase(s,'upgrade');assert.ok(advanceDay(s));const restored=JSON.parse(JSON.stringify(s));
 assert.deepEqual(restored.chapterProgress.lastResult,r.rating);assert.ok(firstStarAvailable(restored));assert.ok(nfAppraisalRetry(restored));
});
