import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {makeChefY2} from '../src/three_y2b_chef.js';
import {createWeaponRig} from '../src/three_y3b_weapon_pose.js';
import {makeFieldChefMotion} from '../src/three_y3_forest.js';

const rounded=roundedFactory(T);
const sine=Math.sin(55*Math.PI/180);
const point=o=>o.getWorldPosition(new T.Vector3());
const types=['WOK','POT','GRILL','STEAM'];
function sample(type){
 const hero=makeChefY2(T,rounded,true),weapon=createWeaponRig(T,hero,rounded);
 const update=makeFieldChefMotion(T,hero,weapon);
 const f={weapon:{type,level:2},facing:{x:0,y:1},pos:{x:0,y:0},moving:false,elapsed:0,
  hearthStep:{steps:0,moveX:0,moveY:1},enemies:[]};
 const frame=(t,calm=false)=>{
  f.elapsed=t;
  const snapshot=JSON.stringify(f);
  const {gait}=update(f,t,calm);
  assert.equal(JSON.stringify(f),snapshot);
  hero.root.updateMatrixWorld(true);
  return gait;
 };
 return {f,hero,weapon,frame,...hero.rig};
}

test('ART31 loaded idle shifts weight, looks ahead and steadies in reduced motion',()=>{
 for(const type of types){
  const {f,frame,head,body,grips,legs}=sample(type);
  frame(0);
  const start=point(head),palm=point(grips[0]);
  assert.ok(Math.abs(legs[0].position.z-legs[1].position.z)>.10);
  assert.ok(head.rotation.x<0);
  frame(.63);
  assert.ok(start.distanceTo(point(head))>.005);
  assert.ok(palm.distanceTo(point(grips[0]))>.005);
  f.enemies=[{hp:1,x:.6,y:.3}];frame(1,true);
  const fixed=[point(head),point(body),...grips.map(point)];
  frame(4,true);
  [head,body,...grips].forEach((p,i)=>assert.ok(point(p).distanceTo(fixed[i])<1e-6));
 }
});

test('ART31 the shoulders follow a braking stride without snapping the chef or either grip',()=>{
 for(const type of types){
  const {f,frame,head,grips,weapon}=sample(type);
  let last;
  for(let i=0;i<=108;i++){
   f.moving=i<60;
   if(f.moving){f.pos.y+=2.8/60;f.hearthStep.steps+=2.8/60;}
   const g=frame(i/60);
   if(i===60)assert.ok(g.run>.6);
   if(i===84)assert.equal(g.run,0);
   const now=[head,...grips].map(point);
   if(i>=60)now.forEach((p,j)=>assert.ok(p.distanceTo(last[j])<.075,type+' '+i+' '+j));
   if(type==='GRILL')assert.ok(weapon.forkGripError()<1e-5);
   last=now;
  }
 }
});

test('ART31 the travelling two-hand fork still has a straight thrust and both hands hold throughout',()=>{
 const {f,frame,weapon}=sample('GRILL');
 f.moving=true;
 const aim={x:.6,y:.8},target=new T.Vector3(aim.x,0,aim.y/sine).normalize();
 for(const skill of [false,true]){
  const tips=[];
  for(let i=0;i<=60;i++){
   f.pos.y+=.01;f.hearthStep.steps+=.01;
   const fx={duration:.3,dx:aim.x,dy:aim.y};
   if(skill){f.skillOrigin={...fx,type:'GRILL'};f.skillFx=(60-i)*.005;}
   else f.attackFx={...fx,ttl:(60-i)*.005,forkThrust:true};
   frame((skill?.5:0)+i*.005);
   assert.ok(weapon.forkGripError()<1e-5);
   const pose=weapon.forkWorld();
   if(pose.locked&&i<34){
    assert.ok(pose.axis.dot(target)>.99999);
    tips.push(pose.tip);
   }
  }
  assert.ok(tips.length>6);
  const offsets=tips.map(q=>q.clone().sub(tips[0]));
  for(const d of offsets)assert.ok(d.clone().cross(target).length()<1e-5);
  if(!skill)assert.ok(Math.max(...offsets.map(d=>d.dot(target)))>.12);
 }
});

function lowestPoint(objects){
 let lowest=Infinity;
 for(const root of objects)root.traverseVisible(o=>{
  if(!o.isMesh)return;
  const p=o.geometry.attributes.position,m=o.matrixWorld.elements;
  for(let i=0;i<p.count;i++){
   lowest=Math.min(lowest,m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13]);
  }
 });
 return lowest;
}
test('ART31 loaded cookware clears the floor during a run, a swing and a sidestep',()=>{
 for(const type of types){
  const {hero,f,frame,grips,body,weapon}=sample(type);
  f.moving=true;
  for(let i=0;i<135;i++){
   f.pos.y+=2.8/60;f.hearthStep.steps+=2.8/60;
   if(i===60)f.attackFx={duration:1/3,dx:0,dy:1,forkThrust:type==='GRILL'};
   if(f.attackFx)f.attackFx.ttl=Math.max(0,(80-i)/60);
   if(i>=90)f.hearthStep.fx={ttl:Math.max(0,(114-i)/60),duration:.4,dx:1,dy:0};
   frame(i/60);
   if(i<50)continue;
   const implements3d=grips.flatMap(q=>q.children.filter(c=>c.isGroup&&c.visible));
   if(type==='GRILL'){
    assert.ok(weapon.forkGripError()<1e-5);
    implements3d.push(...body.children.filter(o=>o.name==='battle-fork'));
   }
   assert.ok(implements3d.length);
   const low=lowestPoint(implements3d);
   assert.ok(low>0&&Number.isFinite(low),type+' '+i+' '+low);
  }
 }
});

test('ART31 the first chop out of a run starts at the moving grip, with no cold wrist snap',()=>{
 const {f,frame,grips,weapon}=sample('WOK');
 f.moving=true;
 for(let i=0;i<28;i++){
  f.pos.y+=2.8/60;
  f.hearthStep.steps+=2.8/60;
  frame(i/60);
 }
 const before=point(grips[0]);
 f.attackFx={duration:.33,ttl:.33,dx:0,dy:1,reverse:true};
 frame(28/60);
 assert.ok(before.distanceTo(point(grips[0]))<.055);
 const start=weapon.bladeWorld().tip;
 // A returning blade can already be back at the original x after 110 ms.
 // Measure the bow of the whole sweep in between, rather than its chord.
 const sweep=[];
 for(let i=1;i<=9;i++){
  f.attackFx.ttl=.33-i/60;
  f.pos.y+=2.8/60;f.hearthStep.steps+=2.8/60;
  frame((28+i)/60);
  sweep.push(weapon.bladeWorld().tip.distanceTo(start));
 }
 assert.ok(Math.max(...sweep)>.28,JSON.stringify(sweep));
});
