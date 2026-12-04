import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,requestFirstStar,firstStarAvailable,createService,nextPhase,closeService,advanceDay} from '../src/engine.js';
import {nfStoryInit,nfStorySchedule,nfStoryActive,nfStoryAdvance,nfStoryVisitReady,nfVisitSync,nfVisitAdvance,nfWanweiPages,nfDialogueCast} from '../src/narrative_nf01.js';
import {nfPortraitMarkup} from '../src/nf_portrait_art.js';
function state(){const s=newCB3Trial(42);nfStoryInit(s);s.nfStory.wanwei=true;s.nfStory.completed.push('hearth.day1.opening','hearth.crew.raccoon','hearth.crew.rabbit');s.crew.helper.hired=true;s.crew.waiter.hired=true;s.cycle=2;s.day=1;return s;}
function finish(s,id){assert.equal(nfStorySchedule(s)?.id,id);while(nfStoryActive(s))assert.ok(nfStoryAdvance(s));}
test('NF05A first-star availability, independent visitor and no economy changes',()=>{
 const s=state(),before={coins:s.coins,inventory:structuredClone(s.inventory),stars:s.chapterProgress.stars};
 assert.ok(firstStarAvailable(s));const story=nfStorySchedule(s);assert.equal(story.id,'hearth.appraiser.intro');assert.equal(nfDialogueCast(story)[0].sprite,'appraiser');assert.equal(nfStoryVisitReady(s,story,{x:.4,y:.47}),false);
 assert.equal(nfVisitSync(s,null,null).guestId,'hearth_appraiser');assert.equal(nfVisitAdvance(s,null,3),'story');assert.equal(nfStoryVisitReady(s,story),true);
 finish(s,'hearth.appraiser.intro');assert.equal(s.nfVisit.stage,'leave');assert.equal(nfStorySchedule(s),null);assert.equal(nfVisitAdvance(s,null,3),'left');assert.equal(s.coins,before.coins);assert.deepEqual(s.inventory,before.inventory);assert.equal(s.chapterProgress.stars,before.stars);assert.equal(s.chapterProgress.requestDay,null);assert.match(nfPortraitMarkup('appraiser','评鉴师'),/data-nf-portrait="appraiser"/);assert.doesNotMatch(nfPortraitMarkup('appraiser','评鉴师'),/data-nf-asset="owl"/);
});
test('NF05A request/cancel, actual failed service, retry and success receipt narrative',()=>{
 let s=state();finish(s,'hearth.appraiser.intro');assert.equal(requestFirstStar(s,true),true);assert.equal(requestFirstStar(s,false),true);assert.equal(nfStorySchedule(s),null);assert.equal(requestFirstStar(s,true),true);
 s.phase='service';assert.ok(createService(s));finish(s,'hearth.appraiser.attempt');s.service.done=true;s.service.orders.forEach(o=>{o.status='left';o.leftReason='等待超时';});const report=closeService(s);assert.equal(report.rating.passed,false);assert.equal(s.chapterProgress.stars,0);
 assert.match(nfStorySchedule(s).lines[0].text,/厨位/);assert.ok(nfStoryAdvance(s));s=JSON.parse(JSON.stringify(s));assert.equal(nfStoryActive(s).cursor,1);assert.ok(nfStoryAdvance(s));assert.equal(nfStorySchedule(s),null);
 s.phase='upgrade';assert.ok(advanceDay(s));assert.equal(requestFirstStar(s,true),true);
 // Historical success receipt fixture tests narrative only; engine scoring is covered by v012a.
 s.phase='report';s.chapterProgress.lastAttemptDay='2-2';s.chapterProgress.lastScore=90;s.report={absoluteDay:5,rating:{score:90,passed:true}};s.chapterProgress.stars=1;finish(s,'hearth.appraiser.result');
 s.phase='forecast';s.day=3;s.service=null;s.report=null;finish(s,'hearth.crew.boar.rumor');finish(s,'hearth.wanwei.oldfriend');assert.equal(nfWanweiPages(s).length,2);assert.equal(s.chapterProgress.stars,1);assert.equal(nfStorySchedule(s),null);
});
test('NF05A older star holder receives historical conversation, non-story and cloud excluded',()=>{
 const s=state();s.chapterProgress.stars=2;s.nfStory.completed.push('hearth.crew.boar.rumor','hearth.market.open');s.nfStory.marketGate=false;const story=nfStorySchedule(s);assert.equal(story.id,'hearth.wanwei.oldfriend');assert.match(story.lines[0].text,/听说/);assert.equal(nfWanweiPages(s).length,1);finish(s,'hearth.wanwei.oldfriend');assert.equal(nfWanweiPages(s).length,2);
 s.activeWorld='cloud';assert.equal(nfStorySchedule(s),null);assert.deepEqual(nfWanweiPages(s),[]);const legacy=newCB3Trial(42);assert.equal(nfStorySchedule(legacy),null);assert.deepEqual(nfWanweiPages(legacy),[]);
});
