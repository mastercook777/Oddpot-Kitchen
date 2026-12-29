import {test} from 'node:test';
import {bookDinner,prepareDinner,serve,improveDinner,cookForHarbor} from './helpers/cloud_diner.js';
import assert from 'node:assert/strict';
import * as e from '../src/engine.js';
import {RECIPES} from '../src/data.js';
import {cloudDinerBooking,cloudReviewOffer,cloudBasketQuote,bookCloudDiner,cloudTicketTally} from '../src/cloud_diner.js';
import {cloudDinerAction,cloudDinerPanel,cloudDinerLine,cloudDinerReport} from '../src/cloud_diner_ui.js';

// The previous chapter and signed lease are fixtures. Enter through the
// real portal. Never inject money, food, seating, crafts or earned receipts.
function openHarbor(seed=42){
  const s=e.newCB3Trial(seed);
  s.chapterProgress.stars=3;
  s.chapterOne={stage:'complete',defeated:true,stable:true,day:18};
  assert.equal(e.travelPortal(s,'cloud'),true);
  s.cloudProgress.flags.lease=true;
  s.cloudProgress.flags.stove=true;
  return s;
}
test('Cloud lease grants only local starter recipes and two matched stoves, never copies stars or bypasses story gates',()=>{
  const s=openHarbor();
  assert.equal(s.coins,120);
  assert.equal(s.dining.tableCount,2);
  assert.equal(e.localStars(s),0);
  assert.deepEqual(s.menu,['cloud_rice_chicken','moss_soup','sour_rice']);
  assert.ok(e.canMenu(s)&&e.kitchenHasMenuCoverage(s));
  const c=e.formalCBChapter(s),deck=e.formalCBDeck(s,c.deck);
  assert.equal(deck.limit,7);
  assert.equal(deck.used,3);
  assert.ok(deck.variants.every(v=>v.world==='cloud'&&v.legacySnapshot.quality===72));
  assert.equal(e.setFormalCBDeck(s,s.cbBuild.chapters.hearth.deck),false);
  const snap=structuredClone(s);
  assert.doesNotMatch(cloudDinerPanel(s),/蒸笼|接单|约今夜|跑堂送餐|货梯/);
  assert.deepEqual(s,snap);
  assert.equal(cloudDinerBooking(s),null);
  assert.equal(cloudReviewOffer(s),null);
  assert.equal(bookCloudDiner(s,'voyage','dock'),false);
  s.cloudProgress.explored=true;
  s.phase='upgrade';
  assert.equal(e.buySteamer(s),false);
  assert.equal(e.hireCrew(s,'waiter'),false);
  assert.equal(e.hireCrew(s,'waiter2'),false);
  assert.equal(e.buyThirdKitchenBundle(s),false);
  assert.equal(e.travelPortal(s,'hearth'),true);
  assert.equal(e.localStars(s),3);
  assert.equal(cloudDinerPanel(s),'');
  assert.equal(e.travelPortal(s,'cloud'),true);
  assert.deepEqual(s.menu,snap.menu);
  assert.equal(e.localStars(s),0);
});

test('Three ticket holders use genuine arrival slots, the physical pass and completed sales even after restoring a shift',()=>{
  const s=openHarbor(71);
  const before=e.serviceDayPlan(s,{walkable:true});
  s.cloudProgress.flags.orders=true;
  assert.equal(bookCloudDiner(s,'voyage','__proto__'),false);
  assert.equal(bookCloudDiner(s,'voyage','steam'),false);
  assert.equal(bookCloudDiner(s,'voyage','dock'),true);
  assert.equal(bookCloudDiner(s,'cancel'),true);
  assert.equal(bookCloudDiner(s,'voyage','dock'),true);
  const plan=e.serviceDayPlan(s,{walkable:true});
  assert.equal(plan.count,before.count);
  assert.equal(plan.sailing.seats.length,3);
  s.phase='prep';
  for(let i=0;i<3;i++)for(const id of s.menu)assert.ok(e.prepDish(s,id));
  s.phase='service';
  assert.ok(e.createService(s,{walkable:true}));
  assert.equal(bookCloudDiner(s,'cancel'),false);
  assert.deepEqual(s.service.orders.filter(o=>o.cloudCourse).map(o=>o.wave),[0,1,2]);
  assert.ok(e.setServicePaused(s,false));
  e.tick(s,12);
  assert.equal(cloudTicketTally(s.service).signed,0);
  const saved=JSON.parse(JSON.stringify(s));
  for(const state of [s,saved]){
    e.tick(state,100);
    assert.ok(state.service.done);
    assert.match(cloudDinerLine(state),/卸货驳船/);
    const report=e.closeService(state);
    assert.ok(report.cloud.voyage.passed);
    assert.equal(state.cloudProgress.stamps.dock,1);
    assert.equal(state.ledger.filter(x=>x.type==='cloud_voyage').length,1);
    assert.equal(e.localStars(state),0);
    assert.match(cloudDinerReport(state),/船酬/);
  }
  assert.equal(saved.coins,s.coins);
  assert.deepEqual(saved.report.cloud,s.report.cloud);
  assert.deepEqual(saved.inventory,s.inventory);
});

test('Out of stock, missed voyage, on-credit emergency basket and one repayment from the next payroll',()=>{
  const s=openHarbor();
  s.inventory={};
  s.coins=0;
  s.cloudProgress.flags.orders=true;
  assert.ok(bookCloudDiner(s,'voyage','loom'));
  const missed=serve(s);
  assert.equal(missed.served,0);
  assert.equal(missed.cloud.voyage.fee,0);
  assert.equal(missed.cloud.voyage.passed,false);
  assert.equal(s.cloudProgress.stamps,undefined);
  s.phase='upgrade';
  assert.ok(e.advanceDay(s));
  assert.ok(cloudBasketQuote(s).credit);
  assert.ok(e.buyCloudBasket(s));
  assert.equal(e.buyCloudBasket(s),false);
  assert.equal(s.coins,0);
  assert.equal(s.cloudProgress.supplyDebt,30);
  s.phase='prep';
  assert.ok(e.prepDish(s,'cloud_rice_chicken'));
  assert.ok(e.prepDish(s,'cloud_rice_chicken'));
  const rescue=serve(s);
  assert.equal(rescue.served,2);
  assert.equal(rescue.cloud.repaid,30);
  assert.equal(s.cloudProgress.supplyDebt,0);
  assert.equal(s.ledger.filter(x=>x.type==='cloud_repayment').length,1);
});

test('Heat, punctuality and the woven cover count measured seconds only on served seats',()=>{
  const first={wave:0,cloudCourse:'hot',status:'served',recipeId:'steam_cloud_rice',pickupAt:5,landedAt:14};
  const second={wave:1,cloudCourse:'filling',status:'served',recipeId:'sour_rice',orderedAt:18,landedAt:43};
  const v={orders:[first,second]};
  assert.equal(cloudTicketTally(v).signed,0);
  v.cloudKeepsakes=['waiter'];
  assert.equal(cloudTicketTally(v).signed,1);
  first.status='pickup';
  assert.equal(cloudTicketTally(v).signed,0);
  first.status='served';
  delete first.pickupAt;
  assert.equal(cloudTicketTally(v).signed,0);
  second.landedAt=42;
  assert.equal(cloudTicketTally(v).signed,1);
});

// Economy-only run: no adventure rewards, no marketing, no active hero,
// no imported crates, no rare ingredients, and no manually injected food.
// Explicit story gates isolate diner progression from the field simulation.
function runHarbor(seed){
  const s=openHarbor(seed),p=s.cloudProgress;
  p.explored=true;
  const stats=[];
  for(let day=1;day<=18;day++){
    assert.equal(e.totalBusinessDay(s),day);
    Object.assign(p.flags,{
      orders:day>=2,waiter:day>=2,steam:day>=3,star1:day>=4,
      waiter2:day>=5,helper2:day>=6,star2:day>=8,wake:day>=9,star3:day>=12
    });
    bookDinner(s);
    const booking=cloudDinerBooking(s);
    e.nextPhase(s,'field');
    assert.ok(e.skipField(s));
    prepareDinner(s);
    const r=serve(s),result=r.cloud.voyage||r.cloud.review;
    e.nextPhase(s,'upgrade');
    improveDinner(s);
    stats.push([day,booking?.id||'-',r.served,r.profit,s.coins,p.stars||0,result?.signed||0,result?.unmet||'']);
    if(p.stars===3)break;
    assert.ok(e.advanceDay(s));
  }
  return {s,stats};
}
test('Real portal → native steam research → three independent local appraisals on a continuous walkable ledger',t=>{
  for(const seed of [42,20261009,71]){
    const {s,stats}=runHarbor(seed);
    t.diagnostic('seed '+seed+' [day,booking,served,profit,cash,stars,signed,missed] '+JSON.stringify(stats));
    assert.equal(e.localStars(s),3);
    assert.ok(stats.length>=12);
    assert.equal(s.ledger.filter(x=>x.type==='restaurant_star').length,3);
    assert.equal(e.formalCBDeck(s,e.formalCBChapter(s).deck).limit,10);
    assert.equal(s.chapterProgress.stars,3);
    assert.equal(s.worlds.hearth.ledger.length,0);
    assert.ok(s.kitchen.thirdUnlocked&&s.kitchen.steamerOwned&&s.crew.waiter2.hired);
    assert.ok(e.travelPortal(s,'hearth'));
    assert.equal(e.localStars(s),3);
    assert.equal(e.formalCBDeck(s,e.formalCBChapter(s).deck).limit,9);
    assert.ok(e.travelPortal(s,'cloud'));
    assert.equal(e.localStars(s),3);
  }
});

test('After the ending, the two-harbor ferry needs real exports and all three signed courses',()=>{
  const {s}=runHarbor(42);
  const p=s.cloudProgress;
  p.flags.freight=true;
  // A keeper and two ordinary Hearth ingredients are already in the
  // previous chapter. This test never credits ingredients to the port.
  const old=s.worlds.hearth;
  old.crew.helper.hired=true;
  const garlic=old.inventory.garlic,chili=old.inventory.chili;
  assert.ok(e.advanceDay(s));
  assert.equal(bookCloudDiner(s,'voyage','twin'),false);
  p.flags.ending=true;
  assert.match(cloudDinerPanel(s),/双港班船/);
  assert.match(cloudDinerAction(s,'cloud-diner:freight:spice'),/香辛航线/);
  for(let i=0;i<2;i++){
    assert.ok(bookCloudDiner(s,'voyage','twin'));
    s.phase='research';
    prepareDinner(s);
    const result=serve(s).cloud.voyage;
    assert.ok(!result.passed);
    assert.equal(result.fee,0);
    assert.equal(p.stamps.twin,undefined);
    s.phase='upgrade';
    assert.ok(e.advanceDay(s));
  }
  assert.equal(old.inventory.garlic,garlic-2);
  assert.equal(old.inventory.chili,chili-Math.min(3,chili));
  assert.match(cloudDinerAction(s,'cloud-diner:claim'),/入库/);
  assert.equal(e.claimManagedFreight(s),false);
  assert.equal(s.inventory.garlic,2);
  assert.equal(s.inventory.chili,Math.min(3,chili));
  assert.match(cloudDinerAction(s,'cloud-diner:voyage:twin'),/双港班船/);
  s.phase='research';
  assert.ok(e.buyCloudBasket(s));
  const first=cookForHarbor(s,'cloud_chili_rice',['chili','cloud_rice'],'WOK');
  const second=cookForHarbor(s,'cloud_garlic_egg',['garlic','storm_egg'],'STEAM');
  const third=s.cbBuild.collection.find(v=>v.recipeId==='steam_cloud_rice').variantId;
  s.phase='menu';
  assert.ok(e.setFormalCBDeck(s,[first,second,third]));
  s.phase='prep';
  for(const id of s.menu)assert.ok(e.prepDish(s,id));
  const result=serve(s).cloud.voyage;
  assert.equal(result.signed,3);
  assert.equal(result.fee,64);
  assert.equal(p.stamps.twin,1);
  assert.equal(e.localStars(s),3);
  assert.equal(s.ledger.filter(x=>x.type==='restaurant_star').length,3);
  assert.deepEqual(result.lines.map(x=>x.recipeId),s.menu);
});

test('Three-stove refit rescue never spends phantom cash or pays for a lateral change',()=>{
  const {s}=runHarbor(71);
  e.advanceDay(s);
  s.phase='prep';
  s.coins=12;
  assert.deepEqual(s.kitchen.slots.map(x=>x.type),['STEAM','POT','WOK']);
  assert.ok(e.configureKitchenSlot(s,0,'WOK'));
  assert.ok(e.configureKitchenSlot(s,1,'WOK'));
  assert.equal(s.coins,0);
  assert.deepEqual(e.kitchenPreview(s).risk,['POT','STEAM']);
  assert.ok(e.configureKitchenSlot(s,0,'STEAM'));
  assert.equal(e.configureKitchenSlot(s,0,'POT'),false);
  assert.ok(e.configureKitchenSlot(s,1,'POT'));
  assert.ok(e.kitchenHasMenuCoverage(s));
  assert.equal(e.configureKitchenSlot(s,1,'WOK'),false);
  assert.equal(s.coins,0);
});

test('Shift snapshots bind prepared portions to passengers, freeze keepsakes and apply their real timing',()=>{
  const {s}=runHarbor(42);
  e.advanceDay(s);
  assert.ok(bookCloudDiner(s,'voyage','steam'));
  s.phase='research';
  prepareDinner(s);
  assert.ok(e.prepDish(s,'steam_cloud_rice'));
  const alt=structuredClone(s);
  alt.cloudProgress.keepsakes=['helper','helper2','waiter','waiter2'];
  for(const run of [s,alt]){
    const start=structuredClone(run.inventory);
    run.phase='service';
    assert.ok(e.createService(run,{walkable:true}));
    assert.deepEqual(run.inventory,start);
    const held=Object.values(run.prepVariants).flat().filter(v=>v.cloudHold);
    const seats=run.service.orders.filter(x=>x.cloudCourse);
    assert.equal(held.length,3);
    for(const o of seats)assert.equal(held.find(x=>x.cloudHold===o.id).variantId,o.cloudHeldVariant);
    assert.ok(e.setServicePaused(run,false));
    e.tick(run,5);
  }
  alt.cloudProgress.keepsakes=[];
  assert.equal(alt.service.orders[0].patience-s.service.orders[0].patience,7);
  const duration=run=>e.stationDuration(run,'WOK',RECIPES.steam_cloud_rice,run.service);
  assert.equal(duration(s)-duration(alt),1);
  assert.ok(alt.service.cloudKeepsakes.includes('waiter'));
});
