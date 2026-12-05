import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,ensureKitchen,buyGrill,cookwareUpgradeCost,buyCookwareUpgrade,totalBusinessDay} from '../src/engine.js';
import {nfStoryInit,nfStorySchedule,nfStoryActive,nfStoryAdvance} from '../src/narrative_nf01.js';
const state=()=>{const s=newCB3Trial(42);nfStoryInit(s);s.nfStory.wanwei=true;s.cycle=4;s.day=1;s.nfStory.completed.push('hearth.day1.opening');return s;};
function finish(s){while(nfStoryActive(s))assert.ok(nfStoryAdvance(s));}
test('NF10B appraisal two stages: rules, persisted cursor, actual result, no duplicate or premature star',()=>{
 let s=state();s.phase='service';s.chapterProgress.stars=1;s.service={secondStarStage:1,done:false};
 let d=nfStorySchedule(s);assert.equal(d.id,'hearth.appraiser.second.attempt');assert.match(d.lines[0].text,/七十/);assert.ok(nfStoryAdvance(s));s=JSON.parse(JSON.stringify(s));assert.equal(nfStorySchedule(s).cursor,1);finish(s);assert.equal(nfStorySchedule(s),null);
 s.phase='report';s.chapterProgress.secondAppraisal={lastAttemptDay:'4-1',stage:2};s.report={absoluteDay:totalBusinessDay(s),secondRating:{stage:1,passed:true,score:77,target:70,served:8,coverage:80}};
 d=nfStorySchedule(s);assert.equal(d.id,'hearth.appraiser.second.result');assert.match(d.lines[0].text,/第一阶段通过/);finish(s);assert.equal(s.chapterProgress.stars,1);assert.equal(nfStorySchedule(s),null);
 s.day=2;s.phase='service';s.service={secondStarStage:2};d=nfStorySchedule(s);assert.match(d.lines[0].text,/八十四/);finish(s);
 s.phase='report';s.report={absoluteDay:totalBusinessDay(s),secondRating:{stage:2,passed:false,score:91,target:84,served:8,coverage:80,diversity:1}};s.chapterProgress.secondAppraisal.lastAttemptDay='4-2';d=nfStorySchedule(s);assert.match(d.lines[0].text,/两种/);finish(s);
 s.day=3;assert.equal(nfStorySchedule(s),null);
});
test('NF10B third appraisal actual feast, result without mutating stars or ledger',()=>{
 const s=state();s.chapterProgress.stars=2;s.phase='service';s.service={thirdStarJudgeIds:['a','b','c']};assert.equal(nfStorySchedule(s).id,'hearth.appraiser.third.attempt');finish(s);
 s.phase='report';s.report={absoluteDay:totalBusinessDay(s),thirdRating:{passed:false,recognized:2,served:7,profit:-2}};s.chapterProgress.thirdAppraisal={lastAttemptDay:'4-1'};
 const ledger=JSON.stringify(s.ledger);let d=nfStorySchedule(s);assert.equal(d.id,'hearth.appraiser.third.result');assert.match(d.lines[1].text,/亏损/);finish(s);assert.equal(JSON.stringify(s.ledger),ledger);assert.equal(s.chapterProgress.stars,2);
});
test('NF10B purchased grill cannot upgrade same day, new day allows, old ownership unaffected',()=>{
 const s=state();s.phase='upgrade';s.chapterProgress.stars=2;s.nfStory.boarRescued=true;s.nfStory.boarJoined=true;s.coins=1000;ensureKitchen(s).thirdUnlocked=true;
 assert.ok(buyGrill(s));const coins=s.coins;assert.equal(cookwareUpgradeCost(s,'GRILL'),null);assert.equal(buyCookwareUpgrade(s,'GRILL'),false);assert.equal(s.coins,coins);
 const old=JSON.parse(JSON.stringify(s));delete old.kitchen.grillPurchasedDay;assert.equal(cookwareUpgradeCost(old,'GRILL'),90);
 const restored=JSON.parse(JSON.stringify(s));restored.day++;assert.equal(cookwareUpgradeCost(restored,'GRILL'),90);assert.ok(buyCookwareUpgrade(restored,'GRILL'));assert.equal(restored.coins,coins-90);
});
