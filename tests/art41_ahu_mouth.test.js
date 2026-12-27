import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {LD_BODY,makeLivingCrew} from '../src/three_ld01_crew.js';

const rounded=roundedFactory(T);
const actor=(species='raccoon')=>makeLivingCrew(T,rounded,species);
const span=(xyz,axis)=>{
 const a=xyz.filter((_,i)=>i%3===axis);
 return Math.max(...a)-Math.min(...a);
};

test('ART41 阿火 uses his own smile for six spoken shapes and releases to the current expression',()=>{
 const friend=actor(),{root}=friend;
 const mouth=root.getObjectByName('friendly-smile').geometry.attributes.position;
 const eye=root.getObjectByName('eye').geometry.attributes.position;
 const pose=(emotion,viseme,extra={})=>{
  friend.update(1.08,{facing:'front',emotion,viseme,...extra});
  assert.equal(root.userData.emotion,emotion);
  assert.equal(root.getObjectByName('friendly-smile').geometry.attributes.position,mouth);
  assert.ok(mouth.array.every(Number.isFinite));
  return mouth.array.slice();
 };
 for(const mood of ['neutral','eager','joy','sad','focus']){
  const rest=pose(mood),eyes=eye.version;
  const shapes={};
  for(const mark of 'mieaou'){
   shapes[mark]=pose(mood,mark);
   assert.notDeepEqual(shapes[mark],rest);
   assert.equal(eye.version,eyes);
  }
  assert.ok(span(shapes.i,0)>span(shapes.a,0)&&span(shapes.a,0)>span(shapes.o,0)&&span(shapes.o,0)>span(shapes.u,0));
  assert.ok(span(shapes.m,1)<span(shapes.a,1)*.5&&span(shapes.e,1)<span(shapes.a,1));
  assert.deepEqual(pose(mood,'a'),shapes.a);
  const version=mouth.version;
  pose(mood,'a');
  assert.equal(mouth.version,version,'holding one sound should not upload another buffer');
  for(const mark of ['',undefined,null,'other']){
   pose(mood,'u');
   assert.deepEqual(pose(mood,mark),rest);
  }
  for(const extra of [{calm:true},{hearth:true,id:'helper'},{field:{}}]){
   pose(mood,'a');
   assert.deepEqual(pose(mood,'a',extra),rest);
  }
 }
 const listening=pose('focus');
 pose('joy','a');
 assert.deepEqual(pose('focus'),listening);
});

test('ART41 lips stay on the curved muzzle, with the original smile restored at rest',()=>{
 const {root,rig,update}=actor();
 const snout=root.getObjectByName('raccoon-tapered-snout'),mouth=root.getObjectByName('friendly-smile');
 assert.equal(snout.parent,rig.head);assert.equal(mouth.parent,rig.head);
 const positions=mouth.geometry.attributes.position;
 const ray=new T.Raycaster(),point=new T.Vector3(),inward=new T.Vector3(0,0,-1);
 root.updateMatrixWorld(true);
 for(const emotion of ['eager','joy','sad']){
  for(const viseme of 'mieaou'){
   update(.35,{emotion,viseme});
   root.updateMatrixWorld(true);
   const direction=inward.clone().transformDirection(rig.head.matrixWorld);
   for(let i=0;i<positions.count;i++){
    point.fromBufferAttribute(positions,i).applyMatrix4(mouth.matrixWorld);
    ray.set(point.addScaledVector(direction,-1),direction);
    const hit=ray.intersectObject(snout)[0];
    assert.ok(hit&&Math.abs(hit.distance-1)<.009,emotion+' '+viseme+' vertex '+i);
   }
  }
  update(.35,{emotion});
  for(let i=0;i<positions.count;i+=5){
   const x=positions.getX(i);
   assert.ok(Math.abs(positions.getZ(i)-(.307-.006*(x/.053)**2))<1e-6);
  }
 }
});

test('ART41 ear and tail gestures use existing joints and reset between draws',()=>{
 const {rig,update}=actor(),{ears,tail}=rig;
 assert.equal(ears.length,2);
 assert.ok(ears[0].position.x<0&&ears[1].position.x>0);
 for(const ear of ears){
  assert.equal(ear.parent,rig.head);
  assert.equal(ear.getObjectByName('round-ear').parent,ear);
 }
 assert.equal(tail.parent,rig.body);
 assert.equal(tail.getObjectByName('tail-ring').parent,tail);
 const joints=[...ears,tail];
 for(const calm of [false,true]){
  const pose=()=>{
   update(.91,{calm,emotion:'eager'});
   return joints.map(j=>j.rotation.toArray());
  };
  const start=pose();
  for(const j of joints)j.rotation.set(.32,-.15,.18);
  assert.deepEqual(pose(),start);
 }
});

test('ART41 speech marks have no effect on the rest of the staff',()=>{
 for(const id of Object.keys(LD_BODY)){
  if(id==='raccoon')continue;
  const {root,update}=actor(id);
  const pose=viseme=>{
   update(1.1,{emotion:'joy',viseme});
   return root.getObjectByName('friendly-smile')?.geometry.attributes.position.array.slice();
  };
  assert.deepEqual(pose('a'),pose(),id);
 }
});
