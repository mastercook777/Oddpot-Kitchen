import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,requestFirstStar,firstStarAvailable,createService,nextPhase,closeService,advanceDay,prepDish,setServicePaused,resumeBreak,tick} from '../src/engine.js';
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
 s.coins=600;for(const k of Object.keys(s.inventory))s.inventory[k]=50;s.phase='prep';for(const id of s.menu)for(let i=0;i<3;i++)prepDish(s,id);
 s.phase='service';assert.ok(createService(s));finish(s,'hearth.appraiser.attempt');setServicePaused(s,false);for(let i=0;i<180&&!s.service.done;i++){if(s.service.breakAt)resumeBreak(s);tick(s,1);}
 assert.ok(s.service.done);const success=closeService(s);assert.ok(success.rating.passed,JSON.stringify(success.rating));assert.equal(s.chapterProgress.stars,1);assert.equal(s.ledger.filter(e=>e.id==='chapter-hearth-star-1').length,1);finish(s,'hearth.appraiser.result');
 s.phase='forecast';s.day=3;s.service=null;s.report=null;finish(s,'hearth.crew.boar.rumor');finish(s,'hearth.wanwei.oldfriend');assert.equal(nfWanweiPages(s).length,2);assert.equal(s.chapterProgress.stars,1);assert.equal(nfStorySchedule(s),null);
});
test('NF05A older star holder receives historical conversation, non-story and cloud excluded',()=>{
 const s=state();s.chapterProgress.stars=2;s.nfStory.completed.push('hearth.crew.boar.rumor','hearth.market.open');s.nfStory.marketGate=false;const story=nfStorySchedule(s);assert.equal(story.id,'hearth.wanwei.oldfriend');assert.match(story.lines[0].text,/听说/);assert.equal(nfWanweiPages(s).length,1);finish(s,'hearth.wanwei.oldfriend');assert.equal(nfWanweiPages(s).length,2);
 s.activeWorld='cloud';assert.equal(nfStorySchedule(s),null);assert.deepEqual(nfWanweiPages(s),[]);const legacy=newCB3Trial(42);assert.equal(nfStorySchedule(legacy),null);assert.deepEqual(nfWanweiPages(legacy),[]);
});

test('NF05B emblem follows the oldfriend on a later day, persists once and changes no economy',()=>{
 let s=state();assert.equal(nfWanweiPages(s).length,1);s.chapterProgress.stars=1;s.nfStory.completed.push('hearth.crew.boar.rumor');finish(s,'hearth.wanwei.oldfriend');assert.equal(s.nfStory.wanweiOldfriendDay,4);assert.equal(nfStorySchedule(s),null);s.day=2;
 const before={coins:s.coins,inventory:structuredClone(s.inventory),stars:s.chapterProgress.stars,ledger:structuredClone(s.ledger)};
 const story=nfStorySchedule(s);assert.equal(story.id,'hearth.wanwei.emblem');assert.equal(nfWanweiPages(s).length,2);assert.equal(nfStoryVisitReady(s,story,{x:.4,y:.47}),false);assert.equal(nfVisitAdvance(s,null,3),'story');assert.ok(nfStoryAdvance(s));s=JSON.parse(JSON.stringify(s));assert.equal(nfStoryActive(s).cursor,1);assert.equal(nfWanweiPages(s).length,2);finish(s,'hearth.wanwei.emblem');assert.equal(nfWanweiPages(s).length,3);assert.match(nfWanweiPages(s)[2].title,/徽记/);assert.match(nfWanweiPages(s)[2].source,/待考/);assert.equal(nfStorySchedule(s),null);nfVisitAdvance(s,null,3);s.day=3;assert.equal(nfStorySchedule(s),null);assert.equal(s.coins,before.coins);assert.deepEqual(s.inventory,before.inventory);assert.equal(s.chapterProgress.stars,before.stars);assert.deepEqual(s.ledger,before.ledger);
});
test('NF05B older two-star saves can restore the clue without replaying the oldfriend',()=>{const s=state();s.chapterProgress.stars=2;s.nfStory.completed.push('hearth.crew.boar.rumor','hearth.market.open','hearth.wanwei.oldfriend');s.nfStory.marketGate=false;finish(s,'hearth.wanwei.emblem');assert.equal(nfWanweiPages(s).length,3);assert.equal(s.chapterProgress.stars,2);s.activeWorld='cloud';assert.deepEqual(nfWanweiPages(s),[]);});

test('NF05C archive requires the earlier clue and two stars; investigation requires three; narrative is read-only',()=>{
 let s=state();s.nfStory.completed.push('hearth.crew.boar.rumor','hearth.market.open','hearth.wanwei.oldfriend');s.nfStory.marketGate=false;s.nfStory.wanweiOldfriendDay=4;
 s.day=2;s.chapterProgress.stars=1;assert.equal(nfStorySchedule(s).id,'hearth.wanwei.emblem');finish(s,'hearth.wanwei.emblem');assert.equal(nfStorySchedule(s),null);assert.equal(nfWanweiPages(s).length,3);
 s.chapterProgress.stars=2;s.day=3;
 const before=()=>({coins:s.coins,inventory:structuredClone(s.inventory),stars:s.chapterProgress.stars,ledger:structuredClone(s.ledger)});
 let snapshot=before();const archive=nfStorySchedule(s);assert.equal(archive.id,'hearth.wanwei.archive');assert.equal(nfStoryVisitReady(s,archive),false);assert.equal(nfVisitAdvance(s,null,3),'story');assert.ok(nfStoryAdvance(s));s=JSON.parse(JSON.stringify(s));assert.equal(nfStoryActive(s).cursor,1);assert.equal(nfWanweiPages(s).length,3);finish(s,'hearth.wanwei.archive');assert.equal(nfWanweiPages(s).length,4);assert.match(nfWanweiPages(s).at(-1).title,/公会旧档/);assert.deepEqual(before(),snapshot);assert.equal(nfStorySchedule(s),null);nfVisitAdvance(s,null,3);assert.equal(nfStorySchedule(s),null);
 s.chapterProgress.stars=3;s.cycle=3;s.day=1;snapshot=before();const investigation=nfStorySchedule(s);assert.equal(investigation.id,'hearth.wanwei.investigation');assert.equal(nfStoryVisitReady(s,investigation),false);assert.equal(nfVisitAdvance(s,null,3),'story');finish(s,'hearth.wanwei.investigation');assert.equal(nfWanweiPages(s).length,5);assert.match(nfWanweiPages(s).at(-1).source,/尚未调查/);assert.deepEqual(before(),snapshot);nfVisitAdvance(s,null,3);assert.equal(nfStorySchedule(s),null);s=JSON.parse(JSON.stringify(s));assert.equal(nfStorySchedule(s),null);
 s.activeWorld='cloud';assert.deepEqual(nfWanweiPages(s),[]);assert.equal(nfStorySchedule(s),null);
});
test('NF05C existing three-star story save reconstructs missing clues in order without a historical report',()=>{
 const s=state();s.chapterProgress.stars=3;s.nfStory.marketGate=false;s.nfStory.completed.push('hearth.crew.boar.rumor','hearth.market.open','hearth.wanwei.oldfriend');s.nfStory.wanweiOldfriendDay=3;
 assert.equal(nfWanweiPages(s).length,2);finish(s,'hearth.wanwei.emblem');finish(s,'hearth.wanwei.archive');finish(s,'hearth.wanwei.investigation');assert.equal(nfWanweiPages(s).length,5);assert.equal(s.chapterProgress.stars,3);assert.equal(s.report,null);
});
