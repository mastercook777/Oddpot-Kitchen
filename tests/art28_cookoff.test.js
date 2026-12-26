import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,ensureCrew,beginLiveResearch,dropLiveIngredient,stepLiveResearch,finishLiveResearch,confirmFormalCBCraft,
 setFormalCBDeck,prepDish,cookoffCandidates,markCookoffDish,createService,setServicePaused,tick} from '../src/engine.js';
function kitchen(){
 const s=newCB3Trial(20261009);
 s.phase='research';s.day=3;
 assert.ok(beginLiveResearch(s,['chicken','chili'],'WOK'));
 for(const id of s.cook.ids)assert.ok(dropLiveIngredient(s,id));
 for(let i=0;i<90;i++)stepLiveResearch(s,.1);
 const result=finishLiveResearch(s);
 assert.ok(result.sellable&&confirmFormalCBCraft(s));
 s.researchReceipt=false;s.phase='menu';
 const deck=s.cbBuild.chapters.hearth.deck.slice();
 deck[2]=result.cbCandidate.variantId;
 assert.ok(setFormalCBDeck(s,deck));
 s.phase='prep';return s;
}
test('cookoff uses a single actual matching plate and can be undone before opening',()=>{
 const s=kitchen();
 assert.equal(markCookoffDish(s,'chili_meat'),false);
 assert.ok(prepDish(s,'chili_meat'));
 assert.equal(markCookoffDish(s,'mushroom_stir'),false);
 const inventory=structuredClone(s.inventory),cost=s.prepCost;
 assert.ok(markCookoffDish(s,'chili_meat'));
 assert.equal(cookoffCandidates(s)[0].selected,true);
 assert.ok(markCookoffDish(s,'chili_meat'));
 assert.equal(cookoffCandidates(s)[0].selected,false);
 assert.deepEqual(s.inventory,inventory);assert.equal(s.prepCost,cost);
 assert.equal(s.prep.chili_meat,1);
 s.cycle=2;assert.equal(markCookoffDish(s,'chili_meat'),false);
});
test('last plate survives regular orders, opening and resume, then is consumed once',()=>{
 let s=kitchen();
 // Match the third-night story roster so plates actually reach the tables.
 const staff=ensureCrew(s);
 for(const role of ['helper','waiter'])Object.assign(staff[role],{hired:true,onDuty:true});
 for(const id of ['chili_meat','mushroom_stir','mushroom_stir','chicken_stew','chicken_stew','chicken_stew'])assert.ok(prepDish(s,id));
 assert.equal(s.inventory.chili,0);
 assert.ok(markCookoffDish(s,'chili_meat'));
 s.phase='service';assert.ok(createService(s,{walkable:true}));
 assert.equal(markCookoffDish(s,'chili_meat'),false);
 const judge=s.service.judgeOrderId||s.service.orders[6].id;
 assert.equal(s.service.judgePlate.forOrder,judge);
 setServicePaused(s,false);
 for(let i=0;i<200&&!s.service.done;i++){
  if(i===15){s=JSON.parse(JSON.stringify(s));assert.equal(s.prep.chili_meat,1)}
  tick(s,1);
 }
 assert.ok(s.service.done);assert.ok(s.service.judgePlate.taken,JSON.stringify(s.service.orders.map(o=>[o.id,o.status,o.recipeId,o.rejectReason])));
 assert.equal(s.prep.chili_meat,0);
 const used=s.service.events.filter(x=>x.type==='prep_used'&&x.recipeId==='chili_meat');
 assert.deepEqual(used.map(x=>x.order),[judge]);assert.equal(s.inventory.chili,0);
});
