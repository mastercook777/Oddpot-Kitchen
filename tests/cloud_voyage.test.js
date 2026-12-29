import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,enterField,completeFieldSegment,settleField,selectFieldWeapon} from '../src/engine.js';
import {startActionField,stepActionField} from '../src/field_v04.js';
import {portAtlas} from '../src/cloud_voyage.js';
import {fieldTilePath} from '../src/field_rules_v011a.js';
import {start,head,harvest,fight,stepPad,chamber,deck,touch,reload} from './helpers/cloud_voyage.js';
import {y3Eligible} from '../src/three_y3_forest.js';


function boat(seed=12530,tool='WOK',flags={risk:true,ruins:true}){
 const s=newCB3Trial(seed);s.phase='field';s.activeWorld='cloud';
 s.cloudProgress={harbor:1,flags,charts:[],stars:1,localCrew:true,explored:true};
 if(tool==='STEAM')s.kitchen.steamerOwned=true;
 if(tool==='GRILL')s.kitchen.grillOwned=true;
 assert.ok(selectFieldWeapon(s,tool));
 return s;
}
test('CB3 voyages are unavailable before their introduction, legacy cloud still uses old fields',()=>{
 const s=boat(78,'WOK',{});
 for(const route of ['cloud_risk','cloud_ruins','risk','ruins','bogus'])assert.equal(enterField(s,route),false);
 assert.equal(s.field,null);
 s.cb3Trial=false;
 assert.equal(enterField(s,'cloud_ruins'),false);
 assert.ok(enterField(s,'cloud_risk'));assert.ok(startActionField(s));
 assert.equal(s.field.voyage,undefined);assert.equal(y3Eligible(s),false);
});

test('all eight three-leg courses cover 14 distinct islands with real harvests and clean retreat',()=>{
 const ids=new Set();
 for(const route of ['cloud_safe','cloud_risk'])for(let a=0;a<2;a++)for(let b=0;b<2;b++){
  const s=boat(12340+a*2+b);start(s,route);
  const f=s.field;
  for(let i=0;i<3;i++){
   ids.add(f.zoneId);
   deck(f);
   assert.equal(f.region,'cloud');
   for(const p of [...f.nodes,...f.voyage.levers,...f.enemies])assert.ok(fieldTilePath(f,f.spawn,p).length,f.zoneId);
   harvest(s);
   if(i<2)head(s,i===0?a:b);
  }
  if(route==='cloud_risk')assert.equal(completeFieldSegment(s),false);
  assert.ok(settleField(s));assert.equal(settleField(s),false);
  assert.equal(s.cloudProgress.charts.length,3);
  assert.equal(s.ledger.filter(x=>x.type==='exploration').length,1);
 }
 assert.equal(ids.size,14);
 const atlas=portAtlas();
 assert.deepEqual(new Set(atlas.map(p=>p.id)),ids);
 assert.ok(atlas.every(p=>p.next.every(id=>ids.has(id))));
 atlas[0].next.pop();assert.equal(portAtlas()[0].next.length,2);
});
test('the windlass flips the live current and floats a second harvest to shore',()=>{
 const s=boat();start(s,'cloud_safe');
 const f=s.field,v=f.voyage;
 stepPad(s,v.levers[0]);assert.equal(v.sign,-1);
 const food=f.nodes.find(n=>n.key==='windfall');assert.ok(food);
 touch(s,food,()=>food.claimed);
 assert.equal(f.bag[food.id],1);
 assert.ok(settleField(s));assert.deepEqual(s.cloudProgress.charts,[]);
});
test('the risky ending guards a real crystal drop',()=>{
 const s=boat();start(s,'cloud_risk');
 harvest(s);head(s,1);harvest(s);head(s,1);harvest(s);
 fight(s);
 const f=s.field,core=f.nodes.find(n=>n.id==='gale_core');
 touch(s,core,()=>core.claimed);
 assert.ok(completeFieldSegment(s));assert.ok(s.cloudProgress.gust);
 assert.equal(f.winnings.gale_core,2);
});
test('the three wings can be restored out of order and the final storm beaten with movement and attacks',()=>{
 let s=boat();start(s,'cloud_ruins');
 const seen=new Set();
 for(const wing of [2,0,1]){
  assert.equal(s.field.zoneId,'compass');
  stepPad(s,s.field.voyage.levers[wing]);
  for(let n=0;n<3;n++){
   const f=s.field;
   assert.equal(f.voyage.wing,wing);assert.equal(f.voyage.tier,n);
   deck(f);
   seen.add(f.zoneId);
   chamber(s);
   assert.ok(s.cloudProgress.relays.includes([...seen].at(-1)));
  }
  if(wing===2){
   const next=reload(s);assert.ok(next);
   assert.deepEqual(next.field.voyage,s.field.voyage);
   s=next;
  }
 }
 assert.equal(seen.size,9);
 stepPad(s,s.field.voyage.levers.find(p=>p.to==='balcony'));
 chamber(s);
 assert.equal(s.field.zoneId,'summit');
 assert.equal(completeFieldSegment(s),false);
 fight(s);
 assert.equal(s.cloudProgress.beacon,undefined);
 assert.ok(completeFieldSegment(s));assert.ok(s.cloudProgress.beacon);
 assert.equal(s.ledger.filter(x=>x.type==='exploration').length,1);
});

test('returning with no cargo does not create a chart or an exploration qualification',()=>{
 const s=boat();
 s.cloudProgress.explored=false;
 start(s,'cloud_safe');
 assert.ok(settleField(s));
 assert.equal(s.cloudProgress.explored,false);
 assert.deepEqual(s.cloudProgress.charts,[]);
});

test('an unfinished lamp circuit survives a return and the next entry resumes at the broken link',()=>{
 const s=boat();start(s,'cloud_ruins');
 stepPad(s,s.field.voyage.levers[1]);chamber(s);
 assert.equal(s.field.zoneId,'coil');
 const p=s.field.voyage.levers.find(p=>p.role==='relay'&&p.to===2);
 stepPad(s,p);
 const restored=reload(s);
 assert.equal(restored.field.voyage.held,1);
 assert.deepEqual(restored.cloudProgress.relays,['cistern']);
 assert.ok(settleField(restored));
 assert.equal(restored.cloudProgress.beacon,undefined);
 const tomorrow=boat();
 tomorrow.cloudProgress=structuredClone(restored.cloudProgress);
 start(tomorrow,'cloud_ruins');
 stepPad(tomorrow,tomorrow.field.voyage.levers[1]);
 assert.equal(tomorrow.field.zoneId,'coil');
 assert.equal(tomorrow.field.voyage.held,0);
});

test('the steamer, grill and stockpot can each clear the tower with regular attacks',()=>{
 for(const tool of ['STEAM','GRILL','POT']){
  const s=boat(73,tool);start(s,'cloud_ruins');
  assert.equal(s.field.weapon.type,tool);
  for(let i=0;i<3;i++){
   stepPad(s,s.field.voyage.levers[i]);
   for(let j=0;j<3;j++)chamber(s);
  }
  stepPad(s,s.field.voyage.levers.find(p=>p.to==='balcony'));
  chamber(s);
  const e=s.field.enemies.find(o=>o.cloudCrown);
  for(let n=0;n<15;n++)stepActionField(s,0,0,.05);
  assert.equal(e.hp,e.maxHp);
  fight(s);
  assert.ok(completeFieldSegment(s));assert.ok(s.cloudProgress.beacon);
 }
});
