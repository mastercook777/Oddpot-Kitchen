import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeStorybook} from '../src/three_storybook.js';

function film(run){
 const stage=makeStorybook(T);
 const state=Object.freeze({crew:{helper:{hired:true,ldId:'raccoon'}}});
 const get=name=>stage.scene.getObjectByName(name);
 const point=(name,x=0,y=0,z=0)=>get(name).localToWorld(new T.Vector3(x,y,z));
 const show=(shot,t,spoken=-1,still=false)=>{
  assert.equal(stage.play(state,shot,t,still,390,844,spoken,true),true);
  stage.scene.updateMatrixWorld(true);
 };
 try{run(show,get,point,stage.camera)}finally{stage.dispose()}
}

test('ART41 | the towel follows the free hand until Kett lets go, both possible glances keep it on the counter',()=>{
 for(const glance of ['turn','hello'])film((show,get,point)=>{
  let start;
  for(const [page,t] of [['pot',0],['pot',.79],['pot',1.6],['voice',1],['mistake',1.77]]){
   show(page,t);
   const cloth=point('cleaning-cloth'),hand=point('wiping-hand');
   assert.ok(cloth.x<-.33&&Math.abs(cloth.y-.557)<.001);
   assert.ok(cloth.distanceTo(hand)<.083);
   if(t===0)start=cloth;
   if(t===.79)assert.ok(cloth.distanceTo(start)>.12);
  }
  const rest=point('cleaning-cloth');
  for(const t of [0,.18,.25,.55,1]){
   show(glance,t);
   assert.ok(point('cleaning-cloth').distanceTo(rest)<.001);
  }
  assert.ok(point('wiping-hand').distanceTo(rest)>.15);
 });
});

test('ART41 | the wrist drives the pot by its actual handle, then picks up the ladle',()=>film((show,get,point)=>{
 show('skill',2);
 const hand=point('offering-hand'),paw=point('receiving-paw'),door=point('inn-half-door');
 show('request',0);
 assert.ok(hand.distanceTo(point('offering-hand'))<1e-5);
 assert.ok(paw.distanceTo(point('receiving-paw'))<1e-5);
 const from=point('singing-pot');
 for(let frame=34;frame<=107;frame++){
  show('request',frame/100);
  const handle=point('singing-pot',-.246,.225,0);
  assert.ok(point('offering-hand').distanceTo(handle)<.004,'frame '+frame);
  assert.equal(get('shared-ladle').visible,false);
  assert.ok(door.distanceTo(point('inn-half-door'))<1e-5);
 }
 assert.ok(from.x-point('singing-pot').x>.62);
 show('request',2.36);
 const last=point('offering-hand'),yaw=get('Kett').rotation.y;
 show('give',0);
 assert.ok(point('offering-hand').distanceTo(last)<.009);
 assert.ok(Math.abs(get('Kett').rotation.y-yaw)<.01);
}));

test('ART41 | turn on the pronoun, offer with the question, wait for the paw, then release',()=>film((show,get,point,camera)=>{
 const pose=t=>{
  show('give',t+.07,t);
  const grip=point('shared-ladle');
  assert.ok(grip.distanceTo(point('offering-hand'))<.001);
  return {grip,angle:get('shared-ladle').rotation.z,view:camera.position.clone()};
 };
 const first=pose(1.28),before=pose(2.46),turn=pose(3.66),ask=pose(6.17);
 assert.ok(first.grip.y>before.grip.y+.02);
 assert.ok(turn.angle>before.angle+.28);
 assert.ok(ask.grip.x>turn.grip.x+.055);
 assert.ok(turn.view.distanceTo(ask.view)>.35);
 show('yes',0);
 assert.ok(point('receiving-paw').distanceTo(point('shared-ladle',.257))>.045);
 for(const page of ['yes','end'])for(let f=page==='yes'?36:5;f<=55;f++){
  show(page,f/30);
  const line=new T.Line3(point('shared-ladle'),point('shared-ladle',.321));
  const paw=point('receiving-paw');
  assert.ok(line.closestPointToPoint(paw,true,new T.Vector3()).distanceTo(paw)<.001);
 }
 assert.ok(point('offering-hand').distanceTo(point('shared-ladle'))>.1);
 for(const page of ['request','give','yes','end']){
  show(page,0,-1,true);
  const at=point('shared-ladle',.237);
  show(page,5,1.2,true);
  assert.ok(point('shared-ladle',.237).distanceTo(at)<1e-6);
 }
}));

test('ART41 | late voice decoding cannot turn the spoon back after the name',()=>film((show,get,point)=>{
 show('give',0);
 show('give',3.95);
 const angle=get('shared-ladle').rotation.z;
 const handle=point('shared-ladle',.321);
 show('give',3.97,.01);
 assert.ok(Math.abs(angle-get('shared-ladle').rotation.z)<.001);
 assert.ok(handle.distanceTo(point('shared-ladle',.321))<.01);
 show('give',6.34,2.38);
 assert.ok(point('shared-ladle').x>-.16);
}));
