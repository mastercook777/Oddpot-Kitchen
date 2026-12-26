import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {newCB3Trial,enterField,buildFieldMap} from '../src/engine.js';
import {fieldTilePath,hearthCoverStop} from '../src/field_rules_v011a.js';
import {startActionField,stepActionField,useFieldSkill} from '../src/field_v04.js';
import {fieldTelegraphs3D,fieldFx3D} from '../src/three_y3c_fx.js';
import {hearthEnemyPose,hearthHeroMotion} from '../src/three_y3b_feedback.js';
import {makeHearthCover} from '../src/three_hearth_cover.js';
import {drawFieldHitEffects,drawHearthCover} from '../src/field_effects_v011e2.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
const center=p=>({x:p.x+.5,y:p.y+.5});
function departure(){
 const s=newCB3Trial(15742);s.onboarding.enabled=false;s.phase='field';
 s.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure'],active:null};
 assert.ok(enterField(s,'safe'));return s;
}
test('HL1: joined scenery in both regions leaves the actual trail and all pickups accessible',()=>{
 const kinds=new Set(),geometry=new Set();
 const zones=['herb_path','glow_mushroom','old_tree_edge','forest_garden','forest_secret','spore_gate','spore_roots','hot_spring_shallows','steam_crack','ember_edge','steam_lake','spring_market','ember_gate','ember_side'];
 const s=departure();
 for(const [index,fieldZoneId] of zones.entries())for(const seed of [77,9042,15742,171838]){
  const route=index<7?'safe':'spring_risk',f=buildFieldMap({...s,fieldZoneId,seed},route,'mushroom');
  const cover=f.obstacles.filter(o=>o.coverKind);
  assert.deepEqual(new Set(cover.map(o=>o.coverGroup)),new Set([0,1]));
  assert.ok(cover.every(o=>o.coverKind===f.biome.hearthCover&&o.joins>0));
  assert.ok(f.nodes.every(n=>fieldTilePath(f,f.spawn,center(n),{avoidHazards:true}).length>0));
  assert.ok(fieldTilePath(f,f.spawn,f.bossSpawn,{avoidHazards:true}).length>0);
  for(const c of cover){
   if(c.joins&1)assert.ok(cover.some(o=>o.x===c.x+1&&o.y===c.y&&o.joins&4));
   if(c.joins&2)assert.ok(cover.some(o=>o.y===c.y+1&&o.x===c.x&&o.joins&8));
  }
  geometry.add(cover.map(o=>o.joins).join('-'));
  if(kinds.has(f.biome.hearthCover))continue;
  kinds.add(f.biome.hearthCover);
  const before=JSON.stringify(f),mesh=makeHearthCover(T,f,.82);
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite));
  assert.ok(mesh.geometry.attributes.position.count/3<15000);
  mesh.geometry.dispose();mesh.material.dispose();
  const c=new Proxy({},{get:()=> (...args)=>assert.ok(args.every(v=>typeof v!=='number'||Number.isFinite(v)))});
  for(const o of cover)drawHearthCover(c,o);
  assert.equal(JSON.stringify(f),before);
 }
 assert.deepEqual(kinds,new Set(['timber','fungus','quartz','cinder']));
 assert.ok(geometry.size>=8);
});

function setup(){
 const s=departure();assert.ok(startActionField(s));const f=s.field;
 assert.match(f.actionMessage,/主厨.*擦身/);
 Object.assign(f,{x:5,y:5,pos:{x:5,y:5},obstacles:[],hazards:[],nodes:[],enemies:[],
  weapon:{type:'POT',level:1},attackCd:999,skillCd:4});
 return s;
}
function shot(x=4.55,y=5){return {x,y,ownerX:3,ownerY:y,source:'spore',life:2,vx:2.8,vy:0};}
const move=(s,n,dy=1,dt=.05)=>{for(let i=0;i<n;i++)stepActionField(s,0,dy,dt);};
test('HL1: a moving step out of actual shot range refunds once, persists, never banks a free cast',()=>{
 for(const dt of [.01,.025,.05]){
  const s=setup(),f=s.field;f.projectiles=[shot(),shot()];
  const bag=JSON.stringify(f.bag);move(s,.10/dt,1,dt);const restored=JSON.parse(JSON.stringify(s));
  move(s,.10/dt,1,dt);move(restored,.10/dt,1,dt);
  assert.deepEqual(s,restored);close(f.skillCd,2.8);
  assert.equal(f.hp,3);assert.equal(JSON.stringify(f.bag),bag);
  assert.equal(f.popFx.filter(o=>o.text.includes('擦身')).length,1);
  assert.ok(fieldFx3D(f).some(d=>d.kind==='sidestep'));
  assert.ok(hearthHeroMotion(f,0).lean>=0);
  f.projectiles.push(shot(4.55,f.pos.y));move(s,.20/dt,1,dt);close(f.skillCd,2.6);
 }
 for(const skillCd of [0,.5]){
  const s=setup();s.field.skillCd=skillCd;s.field.projectiles=[shot()];move(s,4);
  assert.equal(s.field.skillCd,0);assert.equal(s.field.hp,3);
 }
});
test('HL1: standing, invincible, blocked or actually hit players do not earn a dodge',()=>{
 for(const mode of ['hit','invincible','wall','stationary','pause']){
  const s=setup(),f=s.field;
  f.projectiles=[shot()];
  if(mode==='invincible')f.damageCd=2;
  if(mode==='wall')f.obstacles.push({x:4.5,y:5.12});
  if(mode==='stationary')f.projectiles=[shot(4.55,5.31)];
  if(mode==='pause')f.activeEvent='waiting';
  move(s,4,mode==='hit'||mode==='stationary'?0:1);
  close(f.skillCd,mode==='pause'?4:3.8);
  assert.equal(f.hearthStep.fx,undefined);
  if(mode==='hit')assert.equal(f.hp,2);
 }
});
test('HL1: committed melee, body and strike use one bearing; actual sidestep works on lunges and charges',()=>{
 for(const rush of [false,true]){
  const s=setup(),f=s.field;
  const e={kind:rush?'boar':'chicken',id:'test',x:rush?4.6:4,y:5,hp:4,brainVersion:'0.11-B2',
   home:{x:4,y:5},aim:{x:5,y:5},attackOrigin:{x:4,y:5},cooldown:2,windupTotal:.68,warning:rush?0:.04};
  f.enemies=[e];
  if(rush){e.ecologyRush={end:{x:6,y:5}};f.pos.y=5.41;}
  else close(fieldTelegraphs3D(f)[0].p.x,4.1);
  close(hearthEnemyPose(e,{x:4,y:2},0).yaw,Math.PI/2);
  stepActionField(s,rush?0:1,rush?1:0,.05);close(f.skillCd,2.95);assert.equal(f.hp,3);
 }
});
test('HL1: joining seams block both sides and clip incoming aim, with real holes left open',()=>{
 const s=setup(),f=s.field;
 f.obstacles=[{x:5,y:5,coverKind:'timber',joins:1},{x:6,y:5,coverKind:'timber',joins:4}];
 const p={x:6,y:4},aim={x:6,y:6.8};
 close(hearthCoverStop(f,p,aim),1.1/2.8);
 assert.equal(hearthCoverStop(f,{x:7,y:4},{x:7,y:7}),Infinity);
 f.pos=aim;f.skillCd=0;f.attackCd=0;
 f.enemies=[{...p,hp:4,id:'test',kind:'sporeling',attackOrigin:{...p},aim:{...aim},warning:2,cooldown:10}];
 close(fieldTelegraphs3D(f)[0].end.y,5.1);
 assert.equal(useFieldSkill(s),false);
 f.projectiles=[{...shot(6,4.99),vx:0,vy:2.8}];move(s,1,0);
 assert.equal(f.projectiles.length,0);assert.equal(f.playerProjectiles.length,0);assert.equal(f.hp,3);
});
test('HL1: shield produces a distinct effect and an old segment does not gain new mechanics mid-trip',()=>{
 const s=setup(),f=s.field;
 f.weapon.type='WOK';f.shieldCharge=true;f.facing={x:-1,y:0};f.projectiles=[shot(4.75)];
 move(s,1,0);assert.equal(f.hp,3);
 assert.ok(fieldFx3D(f).some(d=>d.kind==='parry'));
 drawFieldHitEffects(new Proxy({},{get:()=>()=>{}}),f);
 const old=departure();delete old.field.biome.hearthCover;startActionField(old);
 assert.equal(old.field.hearthStep,undefined);const before=JSON.stringify(old);
 assert.equal(startActionField(old),false);assert.equal(JSON.stringify(old),before);
});
