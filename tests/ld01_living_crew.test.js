import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,newCB3Trial,LD_CREW,ldCrewEnabled,ldCrewId,ldCrewMarket,ldCrewBench,ldCrewAlumni,ldCrewCanPlace,ldCrewPlace,ldCrewSendHome,hireCrew,crewEffects} from '../src/engine.js';
import {settleCrewExperience} from '../src/restaurant_management_v012c.js';
import {crewAppearance,pixelActor} from '../src/pixels_v041.js';
import {ldCrewSpecies,makeLivingCrew} from '../src/three_ld01_crew.js';
const start=()=>{const s=newCB3Trial(23);s.phase='forecast';s.coins=500;return s;};
test('LD01 nine identities, deterministic ordinary market, legacy excluded',()=>{
 const s=start(),old=newGame();assert.equal(ldCrewEnabled(old),false);assert.deepEqual(ldCrewMarket(old),[]);
 assert.equal(Object.keys(LD_CREW).length,9);const market=ldCrewMarket(s);
 assert.equal(market.length,3);assert.ok(market.every(x=>LD_CREW[x].tier==='普通'));
 assert.deepEqual(ldCrewMarket(JSON.parse(JSON.stringify(s))),market);
 assert.equal(ldCrewId(s,'helper'),'raccoon');assert.equal(ldCrewSpecies(s,'helper'),'raccoon');
 assert.equal(ldCrewSpecies(old,'helper'),null);assert.equal(ldCrewId({...s,activeWorld:'cloud'},'helper'),null);
 assert.ok(!('ldSpecialty' in crewEffects(old).helper));
});
test('LD01 actual gold, stable candidate board, replacement, bench return, guard',()=>{
 const s=start();assert.ok(hireCrew(s,'helper'));s.crew.helper.xp=13;s.crew.helper.level=2;
 const ids=ldCrewMarket(s),id=ids.find(x=>LD_CREW[x].group==='cook'),before=s.coins;
 assert.ok(ldCrewPlace(s,'helper',id));assert.equal(s.coins,before-LD_CREW[id].price);
 assert.deepEqual(ldCrewMarket(s),ids.filter(x=>x!==id));
 assert.equal(ldCrewBench(s)[0].xp,13);assert.equal(ldCrewBench(s)[0].level,2);
 assert.equal(ldCrewCanPlace(s,'waiter',id),false);assert.equal(ldCrewPlace(s,'helper',id),false);
 const paid=s.coins;assert.ok(ldCrewPlace(s,'helper','raccoon'));assert.equal(s.coins,paid);
 assert.equal(s.crew.helper.xp,13);assert.equal(ldCrewSpecies(s,'helper'),'raccoon');
 assert.equal(crewEffects(s).helper.ldSpecialty,'WOK');
 s.phase='service';assert.equal(ldCrewPlace(s,'helper',id),false);
 assert.equal(ldCrewSendHome(s,id),false);
});
test('LD01 first star guarantees all excellent identities rotate in six game days',()=>{
 const s=start();s.chapterProgress.stars=1;const seen=new Set();
 for(let i=0;i<6;i++){s.cycle=Math.floor(i/3)+1;s.day=i%3+1;const m=ldCrewMarket(s);
  assert.equal(m.filter(x=>LD_CREW[x].tier==='优秀').length,1);m.forEach(x=>seen.add(x));}
 for(const id of ['red_panda','dwarf','deer'])assert.ok(seen.has(id),id);
});
test('LD01 capacity and send home preserve personal state without new hire for bench return',()=>{
 const s=start();hireCrew(s,'helper');const [a,b]=ldCrewMarket(s).filter(x=>LD_CREW[x].group==='cook');
 assert.ok(ldCrewPlace(s,'helper',a));s.crew.helper.xp=9;
 assert.ok(ldCrewPlace(s,'helper',b));assert.equal(ldCrewBench(s).length,2);
 assert.ok(ldCrewSendHome(s,a));assert.equal(ldCrewBench(s).length,1);
 assert.equal(ldCrewAlumni(s).find(x=>x.ldId===a).xp,9);
 // No duplicates; if offered again the archived personal XP returns.
 let found=false;for(let i=0;i<8;i++){s.cycle=Math.floor(i/3)+1;s.day=i%3+1;
  if(ldCrewMarket(s).includes(a)){const before=s.coins;assert.ok(ldCrewPlace(s,'helper',a));
   assert.equal(s.coins,before-LD_CREW[a].price);assert.equal(s.crew.helper.xp,9);found=true;break;}}
 assert.ok(found);
});
test('LD01 mastery derives from real finished events and snapshots, not idle days',()=>{
 const s=start();hireCrew(s,'helper');hireCrew(s,'waiter');
 const shift={crew:{helper:{hired:true},waiter:{hired:true}},orders:[{id:'1',status:'served'},{id:'2',status:'left'}],kitchenSnapshot:[{type:'WOK'},{type:'POT'}],
  events:[{type:'helper_finished',role:'helper',station:'WOK',order:'1'},{type:'helper_finished',role:'helper',station:'WOK',order:'1'},{type:'waiter_pickup',role:'waiter',order:'1'},{type:'waiter_pickup',role:'waiter',order:'2'}]};
 settleCrewExperience(s,shift);assert.equal(s.crew.helper.ldMastery.WOK,1);assert.equal(s.crew.waiter.ldMastery.SERVICE,1);
 s.crew.helper.ldMastery.WOK=12;assert.equal(crewEffects(s).helper.ldMastery.WOK,12);
 const baseline=crewEffects(s).waiter.patience;s.crew.waiter.ldMastery.SERVICE=12;assert.equal(crewEffects(s).waiter.patience,baseline+1);
});
test('LD01 all identities construct distinct model landmarks and corresponding pixel portrait',()=>{
 class Vec{constructor(){this.x=this.y=this.z=0;}set(x,y,z){Object.assign(this,{x,y,z});return this;}}
 class Group{constructor(){this.children=[];this.position=new Vec;this.rotation=new Vec;this.scale=new Vec;this.visible=true;}add(x){this.children.push(x);x.parent=this;}}
 class Mesh extends Group{constructor(g,m){super();this.geometry=g;this.material=m;}}
 class Material{constructor(props){Object.assign(this,props);}}
 const T={Group,Mesh,MeshStandardMaterial:Material,SphereGeometry:class{},Vector3:class extends Vec{constructor(x,y,z){super();this.set(x,y,z);}},CatmullRomCurve3:class{constructor(points){this.points=points;}},TubeGeometry:class{constructor(curve){assert.equal(curve.points.length,5);assert.ok(curve.points.every(p=>[p.x,p.y,p.z].every(Number.isFinite)));}}};
 const landmarks={raccoon:'eye-mask',rabbit:'rabbit-ear',boar:'tusk',otter:'otter-tail',mushroom:'mushroom-cap',owl:'beak',red_panda:'white-brow',dwarf:'beard-lock',deer:'antler'};
 const flatten=root=>[root,...root.children.flatMap(flatten)];
 for(const id of Object.keys(LD_CREW)){const m=makeLivingCrew(T,()=>({}),id),all=flatten(m.root);assert.ok(all.some(x=>x.name===landmarks[id]),id);
  assert.equal(m.rig.grips.length,2);m.update(1,{facing:'right',moving:true});assert.ok(Number.isFinite(m.root.rotation.y));
  assert.ok(all.every(x=>[x.position.x,x.position.y,x.position.z].every(Number.isFinite)),id);
  assert.equal(crewAppearance('ld_'+id,2).level,2);let fills=0;
  const ctx={save(){},restore(){},translate(){},scale(){},fillRect(){fills++;}};pixelActor(ctx,'ld_'+id,0,0,1,{level:2});assert.ok(fills>15,id);
 }
});
