import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,switchWorkstation,skipField} from '../src/engine.js';
import {nfStoryInit,nfStorySchedule,nfStoryActive,nfStoryAdvance,nfDay1Cue} from '../src/narrative_nf01.js';
function fresh(){const s=newCB3Trial(17);assert.ok(nfStoryInit(s));assert.equal(nfDay1Cue(s),'');while(nfStorySchedule(s))assert.ok(nfStoryAdvance(s));return s;}
test('NF03C cues follow real phases, preserve economy and allow skip',()=>{
 const s=fresh(),before=structuredClone(s);assert.match(nfDay1Cue(s),/库存/);assert.deepEqual(s,before);assert.ok(switchWorkstation(s,'field'));assert.match(nfDay1Cue(s,'departure'),/路线/);assert.ok(skipField(s));assert.equal(nfDay1Cue(s),'先用库存试做');assert.ok(switchWorkstation(s,'menu'));assert.equal(nfDay1Cue(s),'先定今晚三道菜');assert.deepEqual(s.inventory,before.inventory);assert.equal(s.coins,before.coins);
});
test('NF03C actual harvest and research result have distinct narration',()=>{
 const s=fresh();s.phase='research';s.field={settled:true,reason:'faint',winnings:{chicken:1}};assert.match(nfDay1Cue(s,'harvest'),/剩下/);s.field.reason='retreat';assert.match(nfDay1Cue(s,'harvest'),/新鲜/);s.field.winnings={};assert.match(nfDay1Cue(s,'harvest'),/空手/);s.lastCook={sellable:false};assert.match(nfDay1Cue(s),/再试/);s.researchReceipt=true;assert.match(nfDay1Cue(s,'receipt'),/旧菜/);s.lastCook={sellable:true};assert.match(nfDay1Cue(s,'receipt'),/收藏工艺/);s.lastCook.cbCollected=true;s.researchReceipt=false;assert.equal(nfDay1Cue(s),'新工艺已收藏');
});
test('NF03C closing follows real report; resumes and completes once, no economy effects',()=>{
 for(const served of [0,3]){let s=fresh();s.phase='upgrade';assert.equal(nfStorySchedule(s),null);s.report={absoluteDay:1,served,profit:served?10:-5};const before=structuredClone(s);const d=nfStorySchedule(s);assert.equal(d.id,'hearth.day1.closing');assert.match(d.lines[0].text,served?/重新开起来/:/难/);assert.ok(nfStoryAdvance(s));s=structuredClone(s);assert.equal(nfStoryActive(s).cursor,1);assert.ok(nfStoryAdvance(s));assert.equal(nfStorySchedule(s)?.id,'hearth.crew.raccoon.meet');while(nfStoryActive(s))assert.ok(nfStoryAdvance(s));assert.equal(nfStorySchedule(s),null);assert.equal(s.nfStory.completed.filter(x=>x==='hearth.day1.closing').length,1);delete before.nfStory;delete s.nfStory;assert.deepEqual(s,before);}
});
test('NF03C no hints in old save, later day, cloud or live action',()=>{const s=fresh();assert.equal(nfDay1Cue(newCB3Trial()),'');s.phase='field';s.field={action:true};assert.equal(nfDay1Cue(s,'departure'),'');s.phase='forecast';s.onboarding.enabled=false;assert.equal(nfDay1Cue(s),'');s.onboarding.enabled=true;s.day=2;assert.equal(nfDay1Cue(s),'');s.day=1;s.activeWorld='cloud';assert.equal(nfDay1Cue(s),'');});
