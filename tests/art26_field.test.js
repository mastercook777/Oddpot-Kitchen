import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {newCB3Trial,enterField} from '../src/engine.js';
import {startActionField,stepActionField,fieldSkillState,requestFieldSkill,cancelFieldSkill,fieldPotTarget} from '../src/field_v04.js';
import {hearthFooting,meleePose} from '../src/three_y3d_pose.js';
import {hearthEnemyPose} from '../src/three_y3b_feedback.js';
import {makeChefY2} from '../src/three_y2b_chef.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {createWeaponRig} from '../src/three_y3b_weapon_pose.js';

function field(){
 const s=newCB3Trial(15742);s.onboarding.enabled=false;s.phase='field';
 s.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure'],active:null};
 assert.ok(enterField(s,'safe'));assert.ok(startActionField(s));
 Object.assign(s.field,{x:5,y:5,pos:{x:5,y:5},hazards:[],obstacles:[],enemies:[],nodes:[],
  weapon:{type:'WOK',level:1},attackCd:999,skillCd:.18});
 return s;
}
const enemy=(x=6,y=5)=>({id:'test',kind:'chicken',x,y,home:{x,y},brainVersion:'0.11-B2',hp:8,maxHp:8,cooldown:10});
const step=(s,n=1,x=0,y=0,dt=.05)=>{for(let i=0;i<n;i++)stepActionField(s,x,y,dt);};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

test('ART26: only one early press, no early damage or guard, no saved intent',()=>{
 const s=field(),f=s.field;
 f.enemies.push(enemy());f.skillCd=.181;
 assert.equal(fieldSkillState(s),'cooldown');assert.equal(requestFieldSkill(s),false);
 f.skillCd=.18;
 assert.equal(fieldSkillState(s),'window');const before=JSON.stringify(s);
 assert.equal(requestFieldSkill(s),true);assert.equal(requestFieldSkill(s),false);
 assert.equal(fieldSkillState(s),'queued');assert.equal(JSON.stringify(s),before);
 const restored=JSON.parse(before);assert.equal(fieldSkillState(restored),'window');
 step(s,3,1);close(f.skillCd,.03);assert.equal(f.enemies[0].hp,8);assert.equal(f.guardTime,0);
 step(s,1,1);assert.equal(f.skillCd,6.5);assert.equal(f.enemies[0].hp,6);close(f.guardTime,.45);
 close(f.skillOrigin.x,f.pos.x);assert.ok(f.skillOrigin.x>5);close(f.skillOrigin.dx,1);
 step(s,1);assert.equal(f.enemies[0].hp,6);close(f.skillCd,6.45);
 step(restored,4);assert.equal(restored.field.enemies[0].hp,8);assert.equal(fieldSkillState(restored),'ready');
});

test('ART26: input is discarded on pause, overlay, completion, weapon or segment change',()=>{
 for(const mode of ['blur','event','choice','exit','weapon','segment','finish']){
  const s=field(),f=s.field;
  assert.ok(requestFieldSkill(s));
  if(mode==='blur')cancelFieldSkill(f);
  if(mode==='event')f.activeEvent='rest';
  if(mode==='choice')f.segmentStatus='choice';
  if(mode==='exit')s.phase='menu';
  if(mode==='weapon')f.weapon.type='GRILL';
  if(mode==='segment')f.segmentIndex++;
  if(mode==='finish')f.finished=true;
  step(s);
  Object.assign(f,{activeEvent:null,segmentStatus:'active',finished:false});s.phase='field';
  step(s,4);assert.equal(fieldSkillState(s),'ready',mode);assert.ok(!f.skillFx);
 }
 for(const legacy of [{cb3Trial:false},{region:'cloud'}]){
  const s=field();
  if(legacy.region)s.field.region=legacy.region;else s.cb3Trial=false;
  assert.equal(requestFieldSkill(s),false);
  s.field.skillCd=0;assert.ok(requestFieldSkill(s));
 }
});

test('ART26: soup launch needs a valid target at dispatch, not at input time',()=>{
 const s=field(),f=s.field;f.weapon.type='POT';f.enemies.push(enemy());
 assert.ok(requestFieldSkill(s));f.enemies.length=0;step(s,4);
 assert.equal(fieldSkillState(s),'ready');assert.ok(!f.potBurst);
 f.skillCd=.15;assert.ok(requestFieldSkill(s));f.enemies.push(enemy());step(s,4);
 assert.ok(f.potBurst);assert.ok(f.skillCd>6);
});

test('ART26: soup reticle tracks an actual ready target and respects cover, ties and range',()=>{
 const s=field(),f=s.field;f.weapon.type='POT';
 // Aim through the wall tile, not along its lower boundary at y = 5.
 const hidden=enemy(7,5.7),open=enemy(5,8),equal=enemy(5,2);
 f.enemies=[hidden,open,equal,enemy(5,9),{...enemy(5,5),hp:0}];
 assert.equal(fieldPotTarget(f),null);f.skillCd=0;
 assert.equal(fieldPotTarget(f),hidden);
 f.obstacles=[{x:6,y:5,coverKind:'timber'}];
 assert.equal(fieldPotTarget(f),open);
 f.activeEvent='pause';assert.equal(fieldPotTarget(f),null);f.activeEvent=null;
 assert.ok(requestFieldSkill(s));assert.equal(fieldPotTarget(f),null);
 close(f.potBurst.x,open.x);close(f.potBurst.y,open.y);
 f.enemies=[enemy(5,9)];f.skillCd=0;
 assert.equal(fieldPotTarget(f),null);assert.equal(requestFieldSkill(s),false);
});

test('ART26: alternate the cleave after an actual attack with unchanged cooldown and damage',()=>{
 const s=field(),f=s.field;f.enemies.push(enemy());f.attackCd=.13;
 step(s);assert.ok(f.hearthStep.wind>0);assert.equal(f.enemies[0].hp,8);
 step(s,2);close(f.attackCd,.70);assert.equal(f.enemies[0].hp,7);
 assert.equal(f.attackFx.reverse,false);const out=meleePose(f);
 step(s,13);assert.equal(f.enemies[0].hp,7);step(s,1);
 assert.equal(f.enemies[0].hp,6);assert.equal(f.attackFx.reverse,true);
 const back=meleePose(f);assert.ok(out.direction[0]<0&&back.direction[0]>0);
});

test('ART26: sole stays planted while moving diagonally and tracking a target behind',()=>{
 const f={moving:true,hearthStep:{moveX:.6,moveY:.8,steps:0}},sine=.82;
 const aim=Math.PI+.28;
 const poses=[.01,.09,.19,.3,.38].map(steps=>{
  f.hearthStep.steps=steps;
  const before=JSON.stringify(f),gait=hearthFooting(f,aim,sine),foot=gait.feet[0];
  assert.equal(JSON.stringify(f),before);assert.ok(gait.retreat);
  close(Math.cos(gait.root+gait.torso),Math.cos(aim));
  const c=Math.cos(foot.pitch),s=Math.sin(foot.pitch);
  close(foot.height-.265*c-.045*s-Math.hypot(.09*c,.17*s),0);
  return foot.z-.265*s+.045*c-steps*Math.hypot(.6,.8/sine)/.82;
 });
 for(const z of poses)close(z,poses[0]);
});

test('ART26: real chef rig retains both grips and the bird snaps its own head into the peck',()=>{
 const rounded=roundedFactory(T),hero=makeChefY2(T,rounded,true),rig=createWeaponRig(T,hero,rounded);
 assert.equal(hero.rig.legs.length,2);
 for(const name of ['forge-slotted-blade','forge-copper-lid']){
  const mesh=hero.root.getObjectByName(name);assert.ok(mesh?.geometry.attributes.position.array.every(Number.isFinite));
 }
 for(const type of ['WOK','GRILL'])for(let i=0;i<=12;i++){
  const f={weapon:{type},attackFx:{duration:.33,ttl:.33*(1-i/12),reverse:i%2===0},moving:true,hearthStep:{steps:i*.055,moveX:1,moveY:0}};
  const gait=hearthFooting(f,Math.PI);
  hero.update(gait.time,{moving:true,facing:'right'});rig.update(f,gait.time);
  hero.rig.body.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),gait.torso));
  if(type==='GRILL')assert.ok(rig.forkGripError()<.006);
  else close(rig.bladeWorld().base.distanceTo(rig.bladeWorld().tip),.35);
 }
 const chicken=enemy(),player={x:5,y:5};
 assert.ok(hearthEnemyPose({...chicken,warning:.05,windupTotal:.45},player,1).head<0);
 assert.ok(hearthEnemyPose({...chicken,strikeFx:{dx:-1,dy:0,ttl:.14,duration:.20}},player,1).head>0);
});
