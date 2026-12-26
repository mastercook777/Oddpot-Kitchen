import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,enterField} from '../src/engine.js';
import {startActionField,stepActionField,useFieldSkill} from '../src/field_v04.js';
import {drawFieldActorIndicators} from '../src/field_effects_v011e2.js';
import {fieldTelegraphs3D,fieldFx3D} from '../src/three_y3c_fx.js';
import {hearthEnemyPose} from '../src/three_y3b_feedback.js';
import {hearthEncounterPose} from '../src/three_y3d_pose.js';

function departure(){
 const s=newCB3Trial(20261009);s.onboarding.enabled=false;s.phase='field';
 s.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure'],active:null};
 assert.ok(enterField(s,'risk'));assert.ok(startActionField(s));
 return s;
}
const step=(s,n,x=0,y=0,dt=.05)=>{for(let i=0;i<n;i++)stepActionField(s,x,y,dt);};
const mob=(kind,x,y)=>({id:kind,kind,x,y,home:{x,y},brainVersion:'0.11-B2',groupId:0,warning:0,
 hp:8,maxHp:8,cooldown:kind==='boar'?0:9});
function setup(){
 const s=departure(),f=s.field;
 const b=mob('boar',4,5.5);
 Object.assign(f,{x:6,y:5.5,pos:{x:6,y:5.5},enemies:[b],nodes:[],hazards:[],obstacles:[{x:7,y:5,coverKind:'timber'}],attackCd:20});
 return {s,f,b};
}
function sidestep(s){
 step(s,1);step(s,9,0,-1);
 for(let i=0;i<40&&!s.field.enemies[0].stagger;i++)step(s,1);
}

test('ART27: a real forest route, normal movement, sidestep, collision, skill and exactly one drop',()=>{
 for(const dt of [1/60,1/30,.05,.06]){
  const s=departure(),f=s.field;
  const bull=f.enemies.find(e=>e.kind==='boar'&&e.y>7);
  assert.ok(f.hearthStep.borrowRush);
  for(const [x,y,t] of [[-1,0,.75],[0,-1,1.15],[0,0,.30],[1,0,.4]])step(s,Math.round(t/dt),x,y,dt);
  for(let i=0;i<160&&!bull.warning;i++)step(s,1,0,0,dt);
  const lane=fieldTelegraphs3D(f).find(o=>o.kind==='charge');
  assert.ok(lane);assert.ok(bull.ecologyAttack.wall);
  assert.deepEqual(lane.end,bull.ecologyAttack.end);
  step(s,Math.ceil(.37/dt),0,-1,dt);
  for(let i=0;i<200&&!bull.stagger;i++)step(s,1,0,0,dt);
  assert.ok(bull.stagger?.open);
  assert.ok(Math.hypot(bull.x-lane.end.x,bull.y-lane.end.y)<.022);
  assert.equal(f.hp,3);assert.equal(f.shieldCharge,true);
  assert.equal(bull.hp,3);
  assert.ok(useFieldSkill(s));assert.equal(bull.hp,0);
  assert.ok(f.popFx.some(x=>x.critical&&x.text.endsWith('-3')));
  step(s,12);
  assert.equal(f.nodes.filter(n=>n.key.startsWith(bull.id+'-drop')).length,1);
 }
});

test('ART27: the player must actually leave the lane. No reward for standing, missing cover or touching a map edge',()=>{
 for(const variant of ['stand','old-save','blank','edge','interrupt']){
  const {s,f,b}=setup();
  if(variant==='old-save')delete f.hearthStep.borrowRush;
  if(['blank','edge'].includes(variant))f.obstacles=[];
  if(variant==='edge')f.worldW=7;
  if(variant==='stand'){
   f.facing={x:-1,y:0};step(s,50);assert.equal(f.shieldCharge,false);assert.equal(f.hp,3);
  }else if(variant==='interrupt'){
   step(s,1);step(s,3,-1,0);assert.ok(b.warning>0);assert.ok(useFieldSkill(s));
   assert.equal(b.ecologyAttack,null);step(s,20);assert.equal(b.hp,6);
  }else sidestep(s);
  assert.equal(b.stagger,undefined,variant);
 }
});

test('ART27: a mixed encounter can interrupt a shooter, while bosses and airborne shots remain independent',()=>{
 const {s,f,b}=setup();f.obstacles=[];
 const enemy=mob('sporeling',6.95,5.5);
 Object.assign(enemy,{warning:2.4,windupTotal:2.4,attackOrigin:{...enemy.home},aim:{...f.pos}});
 f.enemies.push(enemy);
 f.projectiles.push({x:4,y:2,vx:1,vy:0,ownerId:enemy.id,life:3,source:'spore'});
 sidestep(s);
 assert.ok(b.stagger?.open);assert.ok(enemy.stagger?.open);
 assert.equal(enemy.warning,0);assert.equal(f.projectiles.length,1);
 assert.ok(f.projectiles[0].x>5);
 assert.equal(b.hp,8);assert.equal(enemy.hp,8);
 const {s:other,f:g,b:bull}=setup();g.obstacles=[];
 const boss={...mob('boss_spore',6.95,5.5),isBoss:true};
 // A distinct archetype outside the ecology controller is not a pinball target.
 g.enemies.push({...boss,brainVersion:null,warning:0,cooldown:20,phase:1});
 sidestep(other);assert.ok(!bull.stagger);assert.ok(!g.enemies[1].stagger);
});

test('ART27: an opening survives a save, cannot be consumed by the helper, and only empowers one hit',()=>{
 const {s,f,b}=setup();sidestep(s);
 assert.ok(b.stagger.open);
 f.companionId='raccoon';
 f.companion={id:'raccoon',x:b.x-.65,y:b.y,attackFx:.28,cooldown:1.35,swing:{time:.21,id:b.id}};
 step(s,1);assert.equal(b.hp,7);assert.equal(b.stagger.open,true);
 f.activeEvent='pause';
 const left=b.stagger.ttl;step(s,6);
 assert.equal(b.stagger.ttl,left);
 f.activeEvent=null;
 const resumed=JSON.parse(JSON.stringify(s));
 const victim=resumed.field.enemies[0];
 assert.ok(useFieldSkill(resumed));
 assert.equal(victim.hp,4);assert.equal(victim.stagger.open,false);
 resumed.field.attackCd=0;
 step(resumed,6,0,1);
 assert.equal(victim.hp,3);assert.equal(victim.stagger.open,false);
 step(resumed,24);assert.equal(victim.stagger,undefined);
});

test('ART27: a close auto-attack still reports the actual exploit when it lands on contact',()=>{
 const {s,f,b}=setup();sidestep(s);
 f.pos={x:b.x-.86,y:b.y};f.attackCd=0;
 step(s,1);
 assert.equal(b.hp,6);
 assert.equal(b.stagger.open,false);
 assert.ok(b.stagger.spark>0);
 assert.match(f.actionMessage,/额外伤害/);
 step(s,6);assert.equal(b.stagger.spark,0);
});

test('ART27: missed counter times out and restores the original skill damage',()=>{
 const {s,b}=setup();
 sidestep(s);assert.ok(b.stagger.open);
 step(s,30);assert.equal(b.stagger,undefined);
 assert.equal(useFieldSkill(s),true);assert.equal(b.hp,6);
});

test('ART27: genuine grazing accelerates the next normal attack only in a new segment',()=>{
 for(const legacy of [false,true]){
  const {s,f}=setup();f.enemies=[];f.obstacles=[];
  if(legacy)delete f.hearthStep.borrowRush;
  f.attackCd=.9;f.skillCd=4;
  f.projectiles=[{x:5.55,y:5.5,ownerX:3,ownerY:5.5,source:'spore',life:2,vx:2.8,vy:0}];
  step(s,4,0,1);
  assert.ok(Math.abs(f.attackCd-(legacy?.7:.12))<1e-6);
  assert.ok(Math.abs(f.skillCd-2.8)<1e-6);
  assert.equal(f.hp,3);
 }
});

test('ART27: feedback reads actual state without mutating aim, in motion, still frames and Canvas',()=>{
 const {s,f,b}=setup();
 step(s,1);step(s,9,0,-1);step(s,16);
 assert.ok(b.ecologyRush);
 let rush=fieldTelegraphs3D(f).find(x=>x.kind==='charge');
 assert.deepEqual(rush.p,{x:b.x,y:b.y});
 assert.deepEqual(rush.end,b.ecologyRush.end);
 for(let i=0;i<30&&!b.stagger;i++)step(s,1);
 assert.ok(b.stagger);
 const json=JSON.stringify(f),base=hearthEnemyPose(b,f.pos,1);
 for(const reduced of [true,false]){
  const v=hearthEncounterPose(base,b,.819,reduced);
  assert.ok(Number.isFinite(v.yaw));assert.equal(v.stride,0);assert.ok(v.sy<base.sy);
 }
 assert.ok(fieldFx3D(f).some(x=>x.kind==='wave'&&x.x===b.x&&x.y===b.y));
 const calls=[];
 drawFieldActorIndicators(new Proxy({},{get:(o,k)=>(...args)=>calls.push([k,...args])}),b,45);
 assert.ok(calls.some(a=>a[0]==='ellipse'));
 assert.equal(JSON.stringify(f),json);
});
