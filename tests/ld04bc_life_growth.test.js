import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,newGame,stageCB3Migration,activateCB3,formalCBChapter,formalCBDeck,setFormalCBDeck,ldChapterCost,canMenu,createService,save,load,advanceDay,ldLifeOffer,prepareLDLife,resolveLDLife,ldRestaurantGrowth} from '../src/engine.js';
import {evaluateCBDeck} from '../src/cb_build_rules.js';
function fixture(seed){const s=newCB3Trial(seed);s.day=2;s.crew.helper.hired=true;s.guestRelationships.mushroom_ami={guestId:'mushroom_ami',segment:'family',name:'阿米',visits:2,happyMeals:2,lastMeal:{day:1,recipeId:'chicken_stew',sat:84},wishStage:2};s.field={settled:true,winnings:{mushroom:1}};s.report={absoluteDay:2,served:7,sat:84,regularGuests:[{name:'阿米',sat:84}]};return s;}
function locateOffer(id){for(let seed=1;seed<2000;seed++){const s=fixture(seed);if(id!=='regular_visit')s.guestRelationships={};s.ldWeatherView='rain';for(const phase of ['forecast','research','prep','upgrade']){s.phase=phase;const q=ldLifeOffer(s);if(q?.id===id)return {s,q};}}throw Error('missing '+id);}
test('LD04BC formal first-world stars unlock exact Cost thresholds without changing slots or workshop rules',()=>{
 const s=newCB3Trial(42),c=formalCBChapter(s),deck=c.deck;
 assert.equal(ldChapterCost(s),7);
 // Controlled collection variants exercise the actual formal validator, not a UI mock.
 const variants=deck.map(id=>s.cbBuild.collection.find(v=>v.variantId===id));variants[0].rarity=4;variants[1].rarity=3;variants[2].rarity=1;s.phase='menu';
 assert.equal(formalCBDeck(s,deck).valid,false);assert.equal(setFormalCBDeck(s,deck),false);
 s.chapterProgress.stars=1;assert.equal(ldChapterCost(s),8);assert.equal(formalCBDeck(s,deck).slots,3);assert.ok(setFormalCBDeck(s,deck));assert.ok(canMenu(s));
 variants[2].rarity=2;assert.equal(formalCBDeck(s,deck).valid,false);
 s.chapterProgress.stars=2;assert.equal(ldChapterCost(s),9);assert.ok(setFormalCBDeck(s,deck));assert.ok(canMenu(s));
 variants[2].rarity=3;assert.equal(formalCBDeck(s,deck).valid,false);s.chapterProgress.stars=3;assert.equal(ldChapterCost(s),9);assert.equal(formalCBDeck(s,deck).valid,false);variants[2].rarity=2;
 s.phase='service';assert.ok(createService(s));assert.equal(s.service.orders.length>0,true);
 const legacy=newGame();stageCB3Migration(legacy);assert.ok(activateCB3(legacy));legacy.chapterProgress.stars=2;assert.equal(ldChapterCost(legacy),null);assert.equal(formalCBDeck(legacy,formalCBChapter(legacy).deck).limit,7);
 assert.equal(evaluateCBDeck([],[],2,()=>true).limit,9);assert.equal(evaluateCBDeck([],[],4,()=>true).slots,4);
});
test('LD04BC 200 non-visit contextual days preserve the general lottery, one transaction and no duplicates',()=>{
 const types=new Set();let total=0;
 for(let seed=1;seed<=200;seed++){const s=fixture(seed);s.guestRelationships={};let n=0;for(const phase of ['forecast','research','prep','upgrade']){s.phase=phase;const e=prepareLDLife(s);if(!e)continue;types.add(e.id);n++;total++;const stock={...s.inventory},coins=s.coins;assert.ok(resolveLDLife(s,'accept',e.key));assert.equal(resolveLDLife(s,'accept',e.key),false);for(const [id,k] of Object.entries(e.items))assert.equal(s.inventory[id],(stock[id]||0)+k);assert.equal(s.coins,coins-e.cost);}
 assert.ok(n<=1);assert.ok(Object.values(s.inventory).every(n=>n>=0));assert.equal(new Set(s.ledger.map(x=>x.id)).size,s.ledger.length);}
 assert.equal(total,89);assert.ok(types.size>=6);
});
test('LD04BC offer snapshot survives reload and cannot be rerolled or received twice; skip has no reward',()=>{
 const {s,q}=locateOffer('regular_visit');assert.deepEqual(prepareLDLife(s),q);const storage=new Map(),prev=globalThis.localStorage;globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
 try{save(s,'ldlife');const copy=load('ldlife');assert.ok(copy);assert.deepEqual(ldLifeOffer(copy),q);const n=copy.inventory.mushroom;assert.ok(resolveLDLife(copy,'skip',q.key));assert.equal(copy.inventory.mushroom,n);assert.equal(ldLifeOffer(copy),null);assert.equal(resolveLDLife(copy,'accept',q.key),false);}
 finally{if(prev===undefined)delete globalThis.localStorage;else globalThis.localStorage=prev;}
});
test('LD04BC actual context gates rain, expedition return and insufficient inventory, old first day unchanged',()=>{
 const {s,q}=locateOffer('rain_shelter');assert.equal(q.phase,'forecast');s.ldWeatherView='clear';assert.notEqual(ldLifeOffer(s)?.id,'rain_shelter');
 const a=locateOffer('neighbor_swap');a.s.field=null;assert.equal(ldLifeOffer(a.s),null);
 const b=locateOffer('neighbor_swap');prepareLDLife(b.s);const give=Object.keys(b.q.items).find(id=>b.q.items[id]<0);b.s.inventory[give]=0;assert.equal(resolveLDLife(b.s,'accept',b.q.key),false);assert.ok(resolveLDLife(b.s,'skip',b.q.key));
 const first=newCB3Trial();for(const phase of ['forecast','research','prep','upgrade']){first.phase=phase;assert.equal(ldLifeOffer(first),null);}first.phase='upgrade';assert.ok(advanceDay(first));assert.equal(first.ldLifePending,undefined);
});
test('LD04BC earned room objects derive only from existing stars, actual histories, boss records and story milestones',()=>{
 const s=newCB3Trial(42);assert.equal(ldRestaurantGrowth(s).filter(x=>x.owned).length,0);s.chapterProgress.stars=2;s.bossCleared={spore_king:true};s.guestRelationships.mushroom_ami={wishStage:2};s.history=Array.from({length:5},()=>({served:6}));const before=JSON.stringify(s);assert.deepEqual(ldRestaurantGrowth(s).filter(x=>x.owned).map(x=>x.id),['star1','star2','spore_king','mushroom_ami','flowers','lantern']);assert.equal(JSON.stringify(s),before);
});
