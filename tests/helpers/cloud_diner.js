import assert from 'node:assert/strict';
import * as e from '../../src/engine.js';
import {cloudReviewOffer,cloudBasketQuote,bookCloudDiner,cloudVoyageOpen} from '../../src/cloud_diner.js';
import {hearthBeats} from '../../src/hearth_cooking.js';

export function serve(s){
  e.nextPhase(s,'service');
  assert.ok(e.createService(s,{walkable:true}));
  assert.ok(e.setServicePaused(s,false));
  const v=s.service;
  for(let t=0;t<105&&!v.done;t++){
    assert.equal(v.breakAt,0);
    assert.ok(e.tick(s,1));
  }
  assert.ok(v.done);
  const report=e.closeService(s);
  assert.ok(report);
  const after=structuredClone(s);
  assert.equal(e.closeService(s),false);
  assert.deepEqual(s,after);
  assert.equal(report.served,s.ledger.filter(x=>x.type==='sale'&&x.day===s.day&&x.cycle===s.cycle).length);
  assert.equal(report.revenue,s.ledger.filter(x=>['sale','cloud_voyage'].includes(x.type)&&x.day===s.day&&x.cycle===s.cycle).reduce((sum,x)=>sum+x.amount,0));
  assert.equal(report.finance.cashChange,s.coins-s.management.openingCoins);
  return report;
}

export function cookForHarbor(s,recipeId,ids,vessel){
  assert.equal(e.beginLiveResearch(s,ids,vessel),true);
  for(const id of s.cook.ids)assert.ok(e.dropLiveIngredient(s,id));
  const until=t=>{
    while(s.cook&&s.cook.elapsed<t-1e-6)e.stepLiveResearch(s,Math.min(.1,t-s.cook.elapsed));
  };
  for(const [i,action] of (vessel==='STEAM'?['seal','vent']:['flip','toss']).entries()){
    let target=0,level=-1;
    for(let t=0;t<8;t+=.1){
      const beat=hearthBeats(s.cook,t)[i];
      if(beat.level>level){level=beat.level;target=t;}
    }
    until(target);
    assert.ok(e.performLiveAction(s,action));
  }
  until(8);
  const dish=e.finishLiveResearch(s);
  assert.equal(dish.cbCandidate?.recipeId,recipeId);
  assert.ok(e.confirmFormalCBCraft(s));
  s.researchReceipt=false;
  return dish.cbCandidate.variantId;
}

export function bookDinner(s){
  const p=s.cloudProgress,steamId=s.cbBuild.collection.find(v=>v.recipeId==='steam_cloud_rice')?.variantId;
  const review=cloudReviewOffer(s);
  if(review?.ready){
    assert.ok(bookCloudDiner(s,'review',review.rank));
  }else if(p.flags.orders){
    const preferred=(steamId?['dock','loom','steam']:['dock','loom']).find(id=>!p.stamps?.[id]);
    const id=preferred||(s.kitchen.thirdUnlocked&&cloudVoyageOpen(s,'night')?'night':'dock');
    assert.ok(bookCloudDiner(s,'voyage',id));
  }
}

export function prepareDinner(s){
  const p=s.cloudProgress;
  let steamId=s.cbBuild.collection.find(v=>v.recipeId==='steam_cloud_rice')?.variantId;
  if(s.kitchen.steamerOwned&&!steamId){
    if(!s.inventory.chicken||!s.inventory.cloud_rice)assert.ok(e.buyCloudBasket(s));
    steamId=cookForHarbor(s,'steam_cloud_rice',['cloud_rice','chicken'],'STEAM');
  }
  e.nextPhase(s,'menu');
  if(steamId){
    const deck=[s.kitchen.thirdUnlocked?'sour_rice':'cloud_rice_chicken','moss_soup'].map(id=>s.cbBuild.collection.find(v=>v.recipeId===id).variantId);
    assert.ok(e.setFormalCBDeck(s,[...deck,steamId]));
  }
  e.nextPhase(s,'prep');
  if(!s.crew.waiter.hired&&p.flags.waiter)assert.ok(e.hireCrew(s,'waiter'));
  if(!s.crew.waiter2.hired&&p.flags.waiter2&&p.stars&&s.coins>=170)assert.ok(e.hireCrew(s,'waiter2'));
  if(steamId&&s.kitchen.slots[0].type!=='STEAM')assert.ok(e.configureKitchenSlot(s,0,'STEAM'));
  assert.ok(e.kitchenHasMenuCoverage(s));
  if(cloudBasketQuote(s))assert.ok(e.buyCloudBasket(s),'day '+e.totalBusinessDay(s)+' · coins '+s.coins);
  for(let i=0;i<2;i++)for(const id of s.menu)e.prepDish(s,id);
}

export function improveDinner(s){
  if(e.roomExpansionAvailable(s)&&s.coins>=(s.dining.tableCount===2?160:220)+105)e.expandDiningRoom(s);
  if(e.steamerAvailable(s)&&s.coins>=190)e.buySteamer(s);
  if(e.thirdKitchenBundleAvailable(s)&&s.coins>=365)e.buyThirdKitchenBundle(s);
}
