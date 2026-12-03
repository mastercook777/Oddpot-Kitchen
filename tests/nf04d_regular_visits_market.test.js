import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,prepareLDLife,ldLifeOffer,REGULAR_GUESTS,nfMarketUnlocked,nfMarketNextEncounter,ldCrewMarket,ldCrewCanPlace} from '../src/engine.js';
import {nfVisitSync,nfVisitAdvance,nfRegularVisitIdentity,nfSceneLifeEvent,nfDialogueOpen,nfDialogueActive,nfDialogueStep,nfCompleteCrewLife,nfStoryInit,nfStorySchedule,nfStoryActive,nfStoryAdvance} from '../src/narrative_nf01.js';
import {homeKitchenActors,ldHomeActors} from '../src/home_kitchen_v013j.js';
import {ldFurnitureBlocked} from '../src/restaurant_scene_v075.js';
function fixture(g){
 for(let seed=1;seed<1000;seed++){
  const s=newCB3Trial(seed);s.day=2;s.phase='forecast';s.guestRelationships[g.id]={guestId:g.id,segment:g.segment,name:g.name,happyMeals:1,lastMeal:{day:1,recipeId:'chicken_stew',sat:84}};
  const e=prepareLDLife(s);if(e?.id==='regular_visit')return [s,e];
 }throw Error('no seeded visit');
}
for(const g of Object.values(REGULAR_GUESTS))test('NF04D physical visit, persisted dialogue, single gift and exit: '+g.id,()=>{
 let [s,e]=fixture(g);const before=s.inventory.mushroom,coins=s.coins;
 assert.equal(nfRegularVisitIdentity(s,e).id,g.id);assert.equal(nfSceneLifeEvent(s,e),true);
 for(const tables of [2,3,4]){
  s.dining.tableCount=tables;delete s.nfVisit;nfVisitSync(s,e,ldHomeActors(s,0)[0]);
  assert.equal(s.nfVisit.stage,'arrival');assert.equal(s.inventory.mushroom,before);
  for(let i=0;i<30;i++){
   const actors=homeKitchenActors(s,i*.1),hero=actors.find(a=>a.kind==='chef'),visitor=actors.find(a=>a.guestId===g.id);
   assert.ok(visitor);assert.equal(visitor.kind,g.segment);assert.ok(!visitor.order);assert.equal(ldFurnitureBlocked(s,hero.x,hero.y),false);
   if(visitor.y<=.945)assert.equal(ldFurnitureBlocked(s,visitor.x,visitor.y),false);
   nfVisitAdvance(s,e,.1);
  }
  assert.equal(s.nfVisit.stage,'talk');const poses=homeKitchenActors(s,4);
  assert.equal(poses.find(a=>a.kind==='chef').direction,'down');assert.equal(poses.find(a=>a.guestId===g.id).direction,'up');
 }
 assert.ok(nfDialogueOpen(s,e));assert.equal(nfDialogueActive(s,e).linear,true);assert.ok(nfDialogueStep(s,e));
 s=JSON.parse(JSON.stringify(s));assert.equal(nfDialogueActive(s,e).cursor,1);assert.equal(nfCompleteCrewLife(s,e),false);
 assert.ok(nfDialogueStep(s,e));assert.ok(nfCompleteCrewLife(s,e));assert.equal(s.inventory.mushroom,before+1);assert.equal(s.coins,coins);
 assert.equal(s.ledger.filter(x=>x.id===e.key).length,1);assert.equal(nfCompleteCrewLife(s,e),false);assert.equal(s.nfVisit.stage,'leave');
 assert.equal(nfVisitAdvance(s,null,2.5),'left');assert.equal(s.nfVisit,undefined);assert.equal(ldLifeOffer(s),null);
});
test('NF04D unrecognized actor cannot impersonate a guest; old known pending restores without guestId',()=>{
 const [s,e]=fixture(REGULAR_GUESTS.family);const old=JSON.parse(JSON.stringify(e));delete old.actor.guestId;
 assert.equal(nfRegularVisitIdentity(s,old).id,'mushroom_ami');assert.equal(nfRegularVisitIdentity(s,{...e,actor:{name:'陌生人',sprite:'family'}}),null);
 assert.equal(nfRegularVisitIdentity({...s,activeWorld:'cloud'},e),null);assert.equal(nfRegularVisitIdentity({...s,phase:'prep'},e),null);
 nfVisitSync(s,e,ldHomeActors(s,0)[0]);assert.equal(nfVisitAdvance(s,e,0,true),'talk');s.nfVisit.stage='waiting';
 assert.equal(nfVisitAdvance(s,e,10),'');assert.equal(nfVisitAdvance(s,e,0,true),'talk');assert.equal(s.ledger.some(x=>x.id===e.key),false);
});
test('NF04D narrative talent eligibility is met-only for newly unlocked market and old market does not regress',()=>{
 const s=newCB3Trial(17);nfStoryInit(s);s.nfStory.completed.push('hearth.day1.opening','hearth.crew.raccoon','hearth.crew.rabbit','hearth.crew.boar.rumor');
 s.day=3;s.cycle=4;s.crew.helper.hired=true;s.crew.waiter.hired=true;s.chapterProgress.stars=2;
 assert.equal(nfMarketUnlocked(s),false);assert.deepEqual(ldCrewMarket(s),[]);assert.equal(ldCrewCanPlace(s,'helper','otter'),false);
 assert.equal(nfStorySchedule(s).id,'hearth.market.open');while(nfStoryActive(s))assert.ok(nfStoryAdvance(s));
 assert.equal(nfMarketUnlocked(s),true);assert.deepEqual(ldCrewMarket(s),[]);
 assert.equal(nfStorySchedule(s).id,'hearth.market.meet.otter');while(nfStoryActive(s))assert.ok(nfStoryAdvance(s));
 assert.deepEqual(ldCrewMarket(s),['otter']);assert.equal(nfMarketNextEncounter(s),null);assert.equal(ldCrewCanPlace(s,'helper','mushroom'),false);
 const old=JSON.parse(JSON.stringify(s));delete old.nfStory.marketGate;old.nfStory.completed=old.nfStory.completed.filter(id=>!id.startsWith('hearth.market.meet.'));
 assert.ok(ldCrewMarket(old).length>0);assert.equal(nfMarketNextEncounter(old),null);
});
