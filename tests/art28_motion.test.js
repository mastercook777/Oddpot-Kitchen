import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {makeChefY2} from '../src/three_y2b_chef.js';
import {makeLivingCrew,LD_BODY} from '../src/three_ld01_crew.js';
import {hearthFooting} from '../src/three_y3d_pose.js';
import {createWeaponRig} from '../src/three_y3b_weapon_pose.js';
import {createServiceRig} from '../src/three_y4a_service.js';

const rounded=roundedFactory(T);
const close=(a,b,epsilon=1e-6)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b);
const world=q=>q.getWorldPosition(new T.Vector3());
const shoe=(leg,p)=>leg.localToWorld(new T.Vector3(0,p?.045-p.leg:-.265,p?.05:.045));
const sole=leg=>{
 const a=leg.rotation.x,c=Math.cos(a),s=Math.sin(a);
 return leg.position.y-.265*c-.045*s-Math.hypot(.09*c,.17*s);
};

test('Dining crew plant a paw independent of speed and scale, settle in two beats, then turn',()=>{
 for(const kind of ['chef','staff',...Object.keys(LD_BODY)]){
  const p=LD_BODY[kind];
  const actor=p?makeLivingCrew(T,rounded,kind):makeChefY2(T,rounded,kind==='chef');
  const {legs}=actor.rig;
  const s={id:kind,hearth:true,facing:'front',moving:true};
  actor.root.scale.setScalar(.84);
  let i=0,planted;
  for(const z of [0,.013,.040,.064,.086]){
   actor.root.position.z=z*.84;
   actor.update(i++/60,s);
   const pt=shoe(legs[0],p);
   planted??=pt.clone();
   close(pt.x,planted.x);close(pt.z,planted.z);
  }
  s.moving=false;
  const t=i/60;
  actor.update(t,s);actor.update(t+.061,s);
  close(shoe(legs[0],p).z,planted.z);
  actor.update(t+.14,s);
  assert.ok(shoe(legs[0],p).z>planted.z);
  actor.update(t+.22,s);
  close(shoe(legs[0],p).z,shoe(legs[1],p).z);
  actor.update(t+.24,{...s,targetYaw:1.4});
  assert.ok(actor.root.rotation.y>0&&actor.root.rotation.y<1.4);
  assert.ok(actor.rig.head.rotation.y>0);
  actor.update(t+.25,{...s,targetYaw:-.9,calm:true});
  close(actor.root.rotation.y,-.9);
  close(actor.rig.head.rotation.y,0);
  close(actor.rig.body.position.y,0);
 }
});

test('Real service poses keep the tray level and the empty hands travel back to rest',()=>{
 for(const kind of ['chef','rabbit','boar']){
  const m=kind==='chef'?makeChefY2(T,rounded):makeLivingCrew(T,rounded,kind);
  const service=createServiceRig(T,m,rounded),tray=new T.Group();
  const {body,grips}=m.rig;
  body.add(tray);
  const run=(t,mode,calm=false,id=kind)=>{
   const s={id,hearth:true,calm,moving:mode==='carry',carrying:mode==='carry',targetYaw:t*4};
   m.update(t,s);
   service.update({mode,liftPlate:kind==='chef',serve:t},t,s.moving,tray,null,kind,1,calm,id);
   m.root.updateMatrixWorld(true);
   return world(grips[0]);
  };
  run(0,'idle');
  let a;
  for(let i=1;i<15;i++){
   a=run(i/60,'carry');
   close(new T.Vector3(0,1,0).applyQuaternion(tray.getWorldQuaternion(new T.Quaternion())).y,1);
   for(const hand of grips){
    const h=tray.worldToLocal(world(hand));
    assert.ok(Math.hypot(h.x,h.z)<.325);
    assert.ok(h.y<-.055&&h.y>-.14);
   }
  }
  const b=run(.24,'idle'),c=run(.46,'idle');
  assert.ok(a.distanceTo(b)<.026);
  assert.ok(a.y-c.y>.085,kind+" hand height "+(a.y-c.y));
  run(.48,'carry');run(.49,'idle',true,'reused');
  assert.ok(body.quaternion.toArray().every(Number.isFinite));
 }
});

function fieldRig(){
 const hero=makeChefY2(T,rounded),rig=createWeaponRig(T,hero,rounded);
 hero.root.scale.setScalar(.82);
 const frame=(f,t,yaw=0,calm=false)=>{
  const gait=hearthFooting(f,yaw);
  const phase=gait.walking?gait.time:t;
  hero.update(phase,{moving:f.moving,facing:'front',calm});
  hero.root.rotation.y=gait.root;
  rig.update(f,phase,t,calm,gait);
  hero.rig.body.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),gait.torso));
  hero.root.updateMatrixWorld(true);
 };
 return {hero,rig,frame};
}

test('Combat turns preserve attack bearings and hold a planted foot through a stop',()=>{
 const {hero,rig,frame}=fieldRig(),legs=hero.rig.legs;
 const f={moving:true,hearthStep:{moveX:1,moveY:0,steps:0},weapon:{type:'WOK'}};
 let first;
 for(let i=0;i<9;i++){
  hero.root.position.x=f.hearthStep.steps=i*.031;
  frame(f,i/60,Math.PI/2);
  first??=shoe(legs[0]);
  close(shoe(legs[0]).x,first.x);
  close(sole(legs[0]),0);
 }
 f.moving=false;
 frame(f,.16,Math.PI/2);
 frame(f,.20,Math.PI/2);
 close(shoe(legs[0]).x,first.x);
 frame(f,.24,Math.PI/2);
 frame(f,.36,Math.PI/2);
 close(sole(legs[0]),0);
 f.weapon.type='GRILL';
 f.attackFx={forkThrust:true,duration:.3,ttl:.19};
 for(const yaw of [0,-2.4,2.8]){
  frame(f,.39,yaw);
  assert.ok(rig.forkGripError()<.006);
  const {axis,locked}=rig.forkWorld();
  assert.ok(locked);
  close(axis.x,Math.sin(yaw));close(axis.z,Math.cos(yaw));close(axis.y,0);
 }
});

test('Every weapon releases into its travel grip, including a reverse cut and reduced motion',()=>{
 const {hero,rig,frame}=fieldRig();
 for(const type of ['WOK','POT','GRILL','STEAM'])for(const calm of [true,false]){
  const f={moving:false,hearthStep:{steps:0},weapon:{type,level:2}};
  const hands=[];
  for(let i=0;i<=50;i++){
   f.attackFx=i===50?null:{duration:.33,ttl:.33*(1-i/50),reverse:calm,forkThrust:type==='GRILL'};
   const before=JSON.stringify(f);
   frame(f,i*.0066,0,calm);
   hands.push(hero.rig.grips.map(world));
   if(type==='GRILL')assert.ok(rig.forkGripError()<.006);
   if(type==='WOK'){
    assert.ok(rig.bladeWorld().tip.y>0);
    const blade=hero.root.getObjectByName('forge-slotted-blade');
    assert.ok(new T.Box3().setFromObject(blade,true).min.y>0,'edge clearance '+i);
   }
   assert.equal(JSON.stringify(f),before);
  }
  for(let i=0;i<2;i++){
   const jump=hands.at(-1)[i].distanceTo(hands.at(-2)[i]);
   assert.ok(jump<.012,type+' hand '+i+' end jump '+jump);
  }
  assert.ok(hands.some(([a])=>a.distanceTo(hands.at(-1)[0])>.063),type);
 }
});
