import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,enterField,completeFieldSegment,chooseFieldBranch,nfBoarContact,nfBoarSpawn,nfBoarRescuePending,settleField,ensureCrew,crewEffects,buyThirdKitchenBundle,LD_CREW,ldCrewProfile,ldCrewCanPlace,fieldBagSlotsUsed} from '../src/engine.js';
import {startActionField,stepActionField} from '../src/field_v04.js';
import {nfStoryInit,nfStorySchedule,nfStoryActive,nfStoryAdvance} from '../src/narrative_nf01.js';
import {homeKitchenActors} from '../src/home_kitchen_v013j.js';
import {ldFurnitureBlocked} from '../src/restaurant_scene_v075.js';
const nf08Ready=()=>{const s=newCB3Trial(42);nfStoryInit(s);s.chapterProgress.stars=1;s.nfStory.completed.push('hearth.day1.opening','hearth.crew.raccoon','hearth.crew.rabbit','hearth.crew.boar.rumor');s.cycle=3;s.phase='field';return s;};
function nf08Boss(s){
 assert.ok(enterField(s,'spring_risk'));startActionField(s);
 for(let i=0;i<2;i++){s.field.nodes.find(n=>n.key==='target').claimed=true;assert.ok(completeFieldSegment(s));const branch=s.field.choices.find(q=>q.danger)||s.field.choices[0];assert.ok(chooseFieldBranch(s,branch.choiceId));assert.ok(startActionField(s));}
 return s.field;
}
function nf08Finish(s){while(nfStoryActive(s))assert.ok(nfStoryAdvance(s));}
test('NF08 real three-segment rescue cue freezes simulation, full bag remains eligible, retry retains cue',()=>{
 let s=nf08Ready(),f=nf08Boss(s);
 assert.equal(f.nfRescue.status,'trapped');const before=f.elapsed;
 f.pos={x:f.nfRescue.x,y:f.nfRescue.y};assert.equal(nfBoarContact(s),false);
 assert.equal(stepActionField(s,1,0,.05),'nf_rescue');assert.equal(f.elapsed,before);
 assert.equal(nfStorySchedule(s).id,'hearth.crew.boar.distress');assert.ok(nfStoryAdvance(s));
 s=JSON.parse(JSON.stringify(s));assert.equal(nfStorySchedule(s).cursor,1);nf08Finish(s);f=s.field;
 f.capacity=1;f.bag={mushroom:3};assert.equal(fieldBagSlotsUsed(f),1);
 const boss=f.enemies.find(e=>e.kind==='boss_ember');assert.ok(boss);boss.hp=0;f.bossDefeated=boss.id;
 assert.ok(nfBoarSpawn(s,boss));assert.equal(f.nfRescue.status,'waiting');assert.ok(nfBoarContact(s));assert.equal(nfStorySchedule(s).id,'hearth.crew.boar.rescue');nf08Finish(s);
 assert.ok(settleField(s,'retreat'));assert.equal(s.nfStory.boarRescued,true);assert.equal(s.field.winnings.mushroom,3);
 const retry=nf08Ready();nf08Boss(retry);nfStorySchedule(retry);nf08Finish(retry);assert.ok(settleField(retry,'retreat'));assert.ok(nfBoarRescuePending(retry));assert.equal(retry.nfStory.boarRescued,undefined);
});
test('NF08 resident never adds payroll or production; actual construction grants once',()=>{
 const s=nf08Ready();s.phase='research';s.nfStory.boarRescued=true;s.dining.tableCount=4;
 assert.equal(nfStorySchedule(s).id,'hearth.crew.boar.join');nf08Finish(s);assert.ok(s.nfStory.boarJoined);
 const before=JSON.stringify(s);for(let t=0;t<20;t+=.1){const a=homeKitchenActors(s,t).find(a=>a.kind==='boarResident');assert.ok(a&&!a.working);assert.equal(ldFurnitureBlocked(s,a.x,a.y),false);}assert.equal(JSON.stringify(s),before);
 assert.equal(crewEffects(s).helper2.hired,false);assert.equal(crewEffects(s).helper2.salary,0);
 s.phase='forecast';s.day++;assert.equal(nfStorySchedule(s).id,'hearth.crew.boar.stove');nf08Finish(s);
 s.phase='upgrade';s.coins=500;assert.ok(buyThirdKitchenBundle(s));assert.equal(s.coins,240);assert.equal(homeKitchenActors(s,0).filter(a=>a.kind==='boarResident').length,0);
 assert.equal(ensureCrew(s).helper2.hired,true);assert.equal(nfStorySchedule(s).id,'hearth.crew.boar.onDuty');nf08Finish(s);assert.equal(s.nfStory.boarFirstShiftPending,false);assert.equal(buyThirdKitchenBundle(s),false);
});
test('NF08 service profiles preserve grandfathered active deer cook, active deer waiter adds patience',()=>{
 const s=nf08Ready();s.phase='forecast';const crew=ensureCrew(s);crew.waiter.hired=true;crew.waiter.onDuty=true;crew.waiter.ldId='rabbit';
 const a=crewEffects(s).waiter;assert.equal(a.serviceStyle,'rabbit');crew.waiter.ldId='owl';assert.equal(crewEffects(s).waiter.serviceStyle,'owl');crew.waiter.ldId='deer';assert.equal(crewEffects(s).waiter.patience,a.patience+2);
 assert.equal(LD_CREW.deer.group,'service');crew.helper.hired=true;crew.helper.ldId='deer';assert.equal(ldCrewProfile(s,'helper').specialty,'POT');assert.equal(ldCrewCanPlace(s,'helper','deer'),false);
});
