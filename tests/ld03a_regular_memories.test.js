import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,newGame,serviceDayPlan,createService,setServicePaused,tick,resumeBreak,closeService,advanceDay,ldDailyRequest,ldRequestResult,ldWishMatches,ldGiftDecision,ldRememberMeal,selectArrivalDish,guestBookEntries,save,load,recipeCraftSnapshot,ensureSecondAppraisal,ensureThirdAppraisal} from '../src/engine.js';
import {diningSpeechCue} from '../src/diner_ambience_v077.js';
const fresh=(seed=15741)=>{const s=newCB3Trial(seed);s.onboarding.enabled=false;s.dining.tableCount=4;for(const k of Object.keys(s.inventory))s.inventory[k]=100;return s;};
function finish(s){setServicePaused(s,false);for(let i=0;i<160&&!s.service.done;i++){if(s.service.breakAt)resumeBreak(s);tick(s,1);}assert.ok(s.service.done);return closeService(s);}
function night(s){s.phase='service';assert.ok(createService(s));return finish(s);}
function next(s){s.phase='upgrade';assert.ok(advanceDay(s));return serviceDayPlan(s);}
function memoryDay(seed=15741){const s=fresh(seed);assert.equal(serviceDayPlan(s).dailyRequest,undefined);night(s);const plan=next(s);assert.ok(plan.dailyRequest);return {s,plan,q:plan.dailyRequest};}
test('LD03A real two-day guest memory and fulfilled request, with no extra orders or cash payments and one real gift',()=>{
 const {s,plan,q}=memoryDay();assert.equal(q.name,'阿米');assert.equal(q.recipeId,'chicken_stew');assert.equal(q.rememberedDay,1);
 const copy=structuredClone(s);delete copy.guestRelationships[q.guestId].favoriteMeal;const ordinary=serviceDayPlan(copy);assert.deepEqual(plan.guests,ordinary.guests);assert.equal(plan.count,ordinary.count);
 assert.deepEqual(serviceDayPlan(s).dailyRequest,q);s.phase='service';assert.ok(createService(s));assert.equal(s.service.orders.length,plan.count);assert.equal(s.service.orders.filter(o=>o.regularRequest).length,1);
 const order=s.service.orders.find(o=>o.regularRequest);assert.deepEqual(order.regularRequest,q);const cash=s.coins;
 const result=finish(s);assert.equal(result.dailyRequest.status,'fulfilled');assert.equal(result.dailyRequest.sat,84);assert.equal(s.guestRelationships[q.guestId].requestsFulfilled,1);assert.equal(result.revenue,s.service.income);
 assert.ok(s.ledger.filter(x=>x.type==='sale').length>0);assert.equal(s.ledger.filter(x=>x.type==='guest_relationship'&&x.id==='guest-visit-'+order.id).length,1);
 assert.deepEqual(result.dailyRequest.gift,{ingredientId:'mushroom',count:2});const gift=s.ledger.filter(x=>x.type==='regular_gift');assert.equal(gift.length,1);assert.deepEqual(gift[0].items,{mushroom:2});assert.equal(gift[0].amount,0);assert.equal(s.guestRelationships[q.guestId].wishStage,1);assert.equal(closeService(s),false);assert.equal(s.guestRelationships[q.guestId].requestsFulfilled,1);assert.ok(s.coins>=0&&cash>=0);
 const book=guestBookEntries(s).find(x=>x.guestId===q.guestId);assert.equal(book.lastMeal.recipeId,q.recipeId);assert.equal(book.requestsFulfilled,1);assert.equal(book.wishStage,1);assert.equal(book.giftsReceived,1);
});
test('LD03A real low rating remembers the last meal but keeps earlier favorite, no request completion',()=>{
 const {s,q}=memoryDay(15740);assert.equal(q.name,'啵啵');const fav=structuredClone(s.guestRelationships[q.guestId].favoriteMeal);
 const result=night(s);assert.equal(result.dailyRequest.status,'low_rating');assert.equal(result.dailyRequest.sat,73);assert.equal(s.guestRelationships[q.guestId].lastMeal.sat,73);assert.deepEqual(s.guestRelationships[q.guestId].favoriteMeal,fav);assert.equal(s.guestRelationships[q.guestId].requestsFulfilled||0,0);assert.equal(result.dailyRequest.gift,undefined);assert.equal(s.ledger.filter(x=>x.type==='regular_gift').length,0);
});
test('LD03A no fictional history on old or legacy saves; no request on challenge or appraisal',()=>{
 const legacy=newGame(15741);legacy.day=2;legacy.guestRelationships={mushroom_ami:{visits:4,happyMeals:4,segment:'family',name:'阿米'}};assert.equal(serviceDayPlan(legacy).dailyRequest,undefined);
 const s=fresh();s.day=2;s.guestRelationships=structuredClone(legacy.guestRelationships);assert.equal(serviceDayPlan(s).dailyRequest,undefined);
 const real=memoryDay().s;real.day=3;assert.equal(serviceDayPlan(real).dailyRequest,undefined);real.day=1;real.cycle=2;real.chapterProgress.requestDay='2-1';for(const phase of ['forecast','menu','prep','service']){real.phase=phase;assert.equal(ldDailyRequest(real,['family','regular','adventurer']),null);}real.cycle=3;real.chapterProgress.stars=1;ensureSecondAppraisal(real).requestDay='3-1';for(const phase of ['forecast','menu','prep','service']){real.phase=phase;assert.equal(ldDailyRequest(real,['family','regular','adventurer']),null);}real.chapterProgress.stars=2;ensureThirdAppraisal(real).requestDay='3-1';for(const phase of ['forecast','menu','prep','service']){real.phase=phase;assert.equal(ldDailyRequest(real,['family','regular','adventurer']),null);}
});
test('LD03A frozen service request survives save/load, speech and repeated plan queries',()=>{
 const {s,q}=memoryDay();s.phase='service';assert.ok(createService(s));const storage=new Map();const before=globalThis.localStorage;globalThis.localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)||null};
 try{save(s,'ld03-test');const restored=load('ld03-test');assert.ok(restored);assert.deepEqual(restored.service.dailyRequest,q);const o=restored.service.orders.find(x=>x.regularRequest);assert.deepEqual(o.regularRequest,q);const cue=diningSpeechCue({...o,status:'ordering',tableId:0,seatId:0,seatedAt:5},5.1);assert.equal(cue.text,q.arrival);assert.equal(finish(restored).dailyRequest.status,'fulfilled');assert.equal(restored.guestRelationships[q.guestId].requestsFulfilled,1);}finally{if(before===undefined)delete globalThis.localStorage;else globalThis.localStorage=before;}
});
test('LD03A no seat, no meal, alternate dish and missing rating are explicitly distinguished',()=>{
 const {q}=memoryDay();const o={guestId:q.guestId,regularRequest:q,tableId:0,status:'served',recipeId:q.recipeId,sat:80};assert.equal(ldRequestResult(q,[]).status,'not_seated');assert.equal(ldRequestResult(q,[{...o,tableId:null}]).status,'not_seated');assert.equal(ldRequestResult(q,[{...o,status:'left'}]).status,'not_served');assert.equal(ldRequestResult(q,[{...o,recipeId:'veg_stir'}]).status,'other_dish');assert.equal(ldRequestResult(q,[{...o,sat:undefined}]).status,'low_rating');assert.equal(ldRequestResult(q,[o]).status,'fulfilled');
});
test('LD03A unavailable remembered food does not force an unstocked request',()=>{
 const {s,q}=memoryDay();s.phase='service';assert.ok(createService(s));const o=s.service.orders.find(x=>x.regularRequest);const craft=recipeCraftSnapshot(s,q.recipeId);for(const i of craft.ingredientIds)s.inventory[i]=0;const picked=selectArrivalDish(s,o);assert.ok(picked);assert.notEqual(o.recipeId,q.recipeId);
});

test('LD03B two-stage local story: open flavor match, real stock transaction and no Boss items',()=>{
 const {s,q}=memoryDay();const result=night(s);assert.equal(result.dailyRequest.status,'fulfilled');
 s.phase='upgrade';advanceDay(s);s.phase='upgrade';advanceDay(s); // day four, ordinary service
 const rel=s.guestRelationships[q.guestId];const wish=ldDailyRequest(s,[q.segment]);assert.equal(wish.kind,'flavor');assert.equal(wish.storyStage,2);assert.deepEqual(wish.tags,['温和','菌香']);
 assert.equal(ldWishMatches(wish,'chicken_stew'),true);assert.equal(ldWishMatches(wish,'veg_stir'),false);
 const before=s.inventory.starlit_nectar||0;const oldCash=s.coins;
 const o={guestId:q.guestId,recipeId:'chicken_stew',sat:79,regularRequest:wish};ldRememberMeal(s,o,rel);assert.equal(rel.wishStage,1);assert.equal(s.inventory.starlit_nectar||0,before);
 o.sat=90;ldRememberMeal(s,o,rel);assert.equal(rel.wishStage,2);assert.equal(s.inventory.starlit_nectar,before+1);assert.deepEqual(o.regularGift,{ingredientId:'starlit_nectar',count:1});assert.equal(s.coins,oldCash);
 assert.equal(s.ledger.filter(x=>x.id==='ld03b-gift-'+wish.id).length,1);ldRememberMeal(s,o,rel);assert.equal(s.inventory.starlit_nectar,before+1);
});
test('LD03B old in-flight snapshots receive no retroactive gift; repeat roll stable and pity guaranteed',()=>{
 const {s,q}=memoryDay();const rel=s.guestRelationships[q.guestId];const old={...q};delete old.wishVersion;
 ldRememberMeal(s,{guestId:q.guestId,recipeId:q.recipeId,sat:90,regularRequest:old},rel);assert.equal(rel.wishStage,undefined);assert.equal(s.ledger.filter(x=>x.type==='regular_gift').length,0);
 const repeat={...q,storyStage:0};rel.wishStage=2;rel.giftMisses=0;const roll=ldGiftDecision(s,repeat,rel,80);assert.deepEqual(ldGiftDecision(structuredClone(s),repeat,structuredClone(rel),80),roll);
 rel.giftMisses=3;assert.deepEqual(ldGiftDecision(s,repeat,rel,80),{ingredientId:'mushroom',count:1});assert.equal(ldGiftDecision(s,repeat,rel,79),null);
});
