import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {ruinRoomMap,stepKilnGuardian,onKilnHit} from '../src/hearth_ruin.js';
import {makeRuinGuardian} from '../src/three_hearth_ruin.js';
import {makeRitualFire,makeHearthBeast} from '../src/three_guardian.js';
import {ritualTimeline,ritualParticles,ritualWave,firePainting,castPoint,ritualCurrent,homeward} from '../src/guardian_fx.js';

function setup(kind){
 const f=ruinRoomMap(3,'rest',35),e=f.enemies[0];
 Object.assign(f,{hp:3,pos:{x:6.17,y:8.54},popFx:[]});
 if(kind==='roar'){
  e.hp=Math.floor(e.maxHp/2);onKilnHit(f,e);
 }else{
  e.cooldown=0;e.phase=kind==='cross'?1:0;
  stepKilnGuardian(f,e,.016,{});
 }
 assert.equal(e.kilnAttack.kind,kind);
 return {f,e,attack:e.kilnAttack};
}
function canvas(){
 const arcs=[],rects=[],moves=[],noop=()=>{},gradient=()=>({addColorStop:noop});
 const c=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
  arc:(x,y,r)=>arcs.push([x,y,r]),rect:(...p)=>rects.push(p),translate:(...p)=>moves.push(p)},
 {get:(obj,key)=>obj[key]??noop});
 return {arcs,rects,moves,c};
}

test('ART35 • both echoes draw their own locked point until the first impact cools',()=>{
 const {f,e,attack}=setup('echo');
 e.kilnPhase=2;f.pos={x:8.5,y:7.86};
 stepKilnGuardian(f,e,attack.windup,{});
 const before=structuredClone(f),layers=ritualTimeline(e);
 assert.deepEqual(layers.map(p=>p.impact),[true,false]);
 assert.deepEqual(layers[0].attack.aim,attack.aim);
 assert.deepEqual(layers[1].attack.aim,f.pos);
 f.pos.x=2;assert.notEqual(layers[1].attack.aim.x,f.pos.x);f.pos.x=8.5;
 for(const {attack:a} of layers){
  const [x,h,y]=castPoint(a,1);assert.deepEqual([x,y],[a.aim.x,a.aim.y]);assert.ok(h>0&&h<.2);
  const {moves,c}=canvas();firePainting(c,f,a);
  assert.deepEqual(moves[0],[x,y]);
 }
 assert.deepEqual(f,before);
 assert.deepEqual(ritualTimeline({...e,hp:0}),[]);
});

test('ART35 • all cross jets stay inside the four locked flues; motion reduction retains the full contact mark',()=>{
 const {f,e,attack:a}=setup('cross'),{c,moves,rects}=canvas();
 firePainting(c,f,a);
 const {x,y}=a.aim;
 assert.deepEqual(moves[0],[x,y]);
 assert.deepEqual(rects,[f.worldW-x,f.worldH-y,x,y].map(d=>[0,-a.width,d,2*a.width]));
 for(const impact of [false,true]){
  const layer={...ritualTimeline(e)[0],impact,q:.7},jets=[];
  ritualParticles(f,layer,1,false,(kind,px,h,py,w,dy)=>{
   if(kind!=='flame')return;
   assert.ok(h>0&&dy>0&&w>0);jets.push([px,py]);
  });
  assert.ok(jets.length>=35);
  for(const [px,py] of jets)assert.ok(Math.min(Math.abs(x-px),Math.abs(y-py))<=a.width);
  ritualParticles(f,layer,1,true,()=>assert.fail('no burst for reduced motion'));
 }
});

test('ART35 • only the moon stove shields in the rehearsal and in the trial; cooling and fracture run from opposite sides',()=>{
 const {f,e,attack}=setup('roar'),cave=ruinRoomMap(2,'rest',35);
 assert.deepEqual(ritualWave(cave),[]);
 const wave=cave.ruin.wave={warning:2.5,windup:5,radius:1.75,ttl:0};
 const [tide]=ritualWave(cave);
 assert.equal(tide.q,.5);assert.equal(tide.impact,false);
 wave.warning=0;wave.ttl=.25;
 assert.equal(ritualWave(cave)[0].impact,true);
 for(const [room,a] of [[f,attack],[cave,tide.attack]]){
  const {c,arcs}=canvas(),moon=room.ruin.braziers.find(b=>b.kind==='moon');
  firePainting(c,room,a);
  assert.deepEqual(arcs,[[moon.x,moon.y,a.radius]]);
  ritualParticles(room,{attack:a,q:.32},2,false,(kind,x,h,y)=>{
   if(kind==='flame')assert.ok(Math.hypot(x-moon.x,y-moon.y)>=a.radius);
  });
 }
 const moon=f.ruin.braziers[1];f.pos={x:moon.x,y:moon.y};
 stepKilnGuardian(f,e,attack.windup,{});
 const current=[];
 ritualCurrent(f,e,1,false,x=>current.push(x));
 assert.ok(current.length>0&&current.every(x=>x>=e.x&&x<=moon.x));
 const pulse=[];
 ritualCurrent(f,{...e,kilnBreak:1.12,kilnExposed:false},1,false,x=>pulse.push(x));
 assert.ok(pulse.length>0&&pulse.every(x=>x<=e.x&&x>=f.ruin.braziers[0].x));
});

test('ART35 • 3D shell splits, valves pivot and the pacified guardian offers a bowl without vanishing',()=>{
 const {e,f}=setup('roar'),stage=new T.Group(),boss=makeHearthBeast(T,stage,makeRuinGuardian);
 const rig=boss.userData,pose=(a,t=1)=>rig.pose(a,f,t,false);
 const before=structuredClone(f);pose(e);
 assert.deepEqual(f,before);
 const shells=boss.getObjectsByProperty('name','quenched-shell');
 assert.equal(shells.length,2);assert.ok(shells.every(o=>o.visible));
 const valve=boss.getObjectByName('pressure-valve'),start=valve.rotation.z;
 pose({...e,kilnAttack:null,kilnShell:false,kilnBreak:1.14});
 assert.ok(shells[0].position.x<0&&shells[1].position.x>0);
 assert.notEqual(valve.rotation.z,start);
 pose({...e,hp:0,deathFx:.02,kilnAttack:null,kilnShell:false});
 assert.ok(boss.scale.x>.8&&shells.every(o=>!o.visible));
 const bowl=boss.getObjectByName('offered-bowl');
 assert.ok(bowl.visible&&bowl.position.z>1.7&&boss.getObjectByName('resting-eyes').visible);
 pose({...e,hp:0,deathFx:0,kilnAttack:null,kilnShell:false});
 assert.ok(bowl.visible&&boss.scale.x>.8);
 boss.updateMatrixWorld();
 boss.traverse(o=>{
  assert.ok(o.matrixWorld.elements.every(Number.isFinite));
  if(!o.isMesh)return;
  assert.ok(rig.ownedGeos.includes(o.geometry)&&rig.ownedMats.includes(o.material));
 });
});

test('ART35 • 3D draws one shield, reuses the mark while winding up, and clears after the wave',()=>{
 const prev=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>canvas().c})};
 try{
  const {f,e,attack}=setup('roar'),stage=new T.Group();
  const fx=makeRitualFire(T,stage,f,.8);
  fx.update(1,f,false);
  const bells=stage.getObjectsByProperty('name','water-bell').filter(g=>g.visible);
  assert.equal(bells.length,1);assert.equal(bells[0].position.x,f.ruin.braziers[1].x);
  assert.equal(bells[0].scale.x,attack.radius);
  const texture=stage.getObjectByName('fired-enamel').material.map;
  assert.ok(fx.resources.includes(texture));
  const frame=texture.version;
  e.warning*=.55;fx.update(1.5,f,false);
  assert.equal(texture.version,frame);
  stage.traverse(o=>{
   if(!o.isMesh)return;
   assert.ok(fx.resources.includes(o.geometry)&&fx.resources.includes(o.material));
   if(o.isInstancedMesh)assert.ok(fx.resources.includes(o));
  });
  e.kilnAttack=null;fx.update(2,f,false);
  assert.equal(bells[0].visible,false);
  const cave=ruinRoomMap(2,'rest',35),room=new T.Group(),wave=makeRitualFire(T,room,cave,.8);
  wave.update(0,cave,true);assert.equal(room.children[0].visible,false);
  cave.ruin.wave={windup:5,warning:3,radius:1.75,ttl:0};
  wave.update(2,cave,true);assert.equal(room.getObjectByName('water-bell').visible,true);
  delete cave.ruin.wave;wave.update(4,cave,true);assert.equal(room.children[0].visible,false);
  for(const res of [...fx.resources,...wave.resources])res.dispose();
 }finally{if(prev)globalThis.document=prev;else delete globalThis.document;}
});

test('ART35 • a single sprout returns to the real gate, including after a mid-flight resume',()=>{
 const {f,e}=setup('echo');e.hp=0;onKilnHit(f,e);
 function seedAt(left){
  const points=[];
  homeward(f,{...e,deathFx:left},false,(x,h,y,r,color,tip)=>{if(tip)points.push({x,y});});
  assert.ok(points.length<=1);return points[0];
 }
 assert.equal(seedAt(1.8),undefined);
 assert.ok(seedAt(1.4).y>seedAt(.92).y);
 assert.ok(Math.abs(seedAt(.47).y-f.ruin.gate.y)<.4);
 assert.equal(seedAt(0),undefined);
 homeward(f,{...e,deathFx:.93},true,()=>assert.fail('reduced motion retains the gate itself'));
});
