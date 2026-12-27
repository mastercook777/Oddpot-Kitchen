import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeStorybook} from '../src/three_storybook.js';
import {ahuMarks,ahuMouth} from '../src/ahu_performance.js';

function film(run){
 const stage=makeStorybook(T),{scene,camera}=stage;
 const game=Object.freeze({crew:{helper:{ldId:'raccoon',hired:true}}});
 const get=name=>scene.getObjectByName(name);
 const at=(name,x=0,y=0,z=0)=>get(name).localToWorld(new T.Vector3(x,y,z));
 function take(shot,spokenAt,{age=Math.max(0,spokenAt),cue=shot,still=false,waiting=false,w=390,h=844}={}){
  assert.ok(stage.play(game,shot,age,still,w,h,spokenAt,true,cue,waiting));
  scene.updateMatrixWorld(true);
 }
 try{run(take,get,at,camera)}finally{stage.dispose()}
}

test('ART42 | waiting, silent and recorded double rings use their own clocks',()=>{
 for(const [shot,first] of [['skill',3.29],['hear',5.20]])film((take,get)=>{
  const y=()=>get('pot-lid').position.y;
  for(const age of [.604,.947,first]){
   take(shot,-1,{age,waiting:true});
   assert.equal(y(),.279);
  }
  for(const t of [.604,.947,first-.1,first,first+.16,first+.35,first+.52]){
   take(shot,t,{age:8+t});
   if(t===first||t===first+.35)assert.ok(y()>.29);
   else assert.equal(y(),.279);
  }
  // A quiet continuation after the last word cannot replay the short cue.
  take(shot,-1,{age:9+first});
  assert.equal(y(),.279);
  take(shot,first,{age:12,still:true});
  assert.equal(y(),.279);
  for(const age of [.604,.947]){
   take(shot,-1,{age});
   assert.ok(y()>.287);
  }
 });
});

test('ART42 | the camera waits for 你听, holds the pot for two notes, then follows Ahu and his quiet request',()=>{
 film((take,get,at,camera)=>{
  const ear=get('round-ear').parent,pupil=get('pupil');
  const view=()=>camera.matrixWorld.clone();
  // Measure the projected diameter of the round pot. Its local x axis is
  // turned with the handle, and the lid rocks independently of the lens.
  const width=()=>{
   const center=at('pot-lid'),left=center.clone(),right=center.clone();
   left.x-=.17;right.x+=.17;
   return right.project(camera).x-left.project(camera).x;
  };
  take('question',5.95);
  const question=view();
  take('skill',0);
  assert.ok(view().equals(question));
  take('skill',.88);
  const listening=view(),before=width();
  take('skill',1.64);
  assert.ok(view().equals(listening));
  take('skill',3.03);
  const earRest=ear.rotation.z,eyeRest=pupil.position.y;
  take('skill',3.18);
  const close=view();
  assert.ok(width()>before*1.24);
  take('skill',3.23);
  assert.ok(Math.abs(ear.rotation.z-earRest)>.16);
  assert.equal(pupil.position.y,eyeRest);
  take('skill',3.39);
  assert.ok(pupil.position.y<eyeRest-.002);
  take('skill',3.64);
  assert.ok(view().equals(close));
  take('skill',4.37);
  assert.equal(get('ld-crew-raccoon').userData.emotion,'joy');
  assert.ok(!view().equals(close));
  const answer=view();
  take('request',0);
  assert.ok(view().equals(answer));
  take('request',1.6);
  const lively=view(),high=at('nose').y;
  take('request',3);
  assert.ok(view().equals(lively));
  take('request',3.81);
  assert.ok(!view().equals(lively));
  assert.equal(get('ld-crew-raccoon').userData.emotion,'sad');
  assert.ok(at('nose').y<high-.055);
  take('request',5.2);
  assert.notEqual(get('ld-crew-raccoon').userData.emotion,'sad');
 });
});

test('ART42 | suspending an active recording holds the lens without another lid strike',()=>{
 film((take,get,at,camera)=>{
  take('skill',2.86);
  const view=camera.matrixWorld.clone();
  for(const age of [3.29,3.64,5.13]){
   take('skill',-1,{age,waiting:true});
   assert.ok(camera.matrixWorld.equals(view));
   assert.equal(get('pot-lid').position.y,.279);
  }
  take('skill',3.29,{age:5.56});
  assert.ok(!camera.matrixWorld.equals(view));
  assert.ok(get('pot-lid').position.y>.29);
 });
});

test('ART42 | both entrances keep the reply above the rail. The first voice stays off screen',()=>{
 for(const [w,h] of [[320,568],[390,844],[520,832]])film((take,get,at,camera)=>{
  take('voice',.46,{w,h});
  assert.equal(get('ld-crew-raccoon').visible,false);
  for(const [shot,t] of [['turn',.68],['hello',1.44],['hear',.92],['hear',4.52],['name',1.72]]){
   take(shot,t,{w,h});
   const lip=get('friendly-smile'),mouth=lip.localToWorld(lip.geometry.boundingSphere.center.clone());
   const direction=mouth.clone().sub(camera.position);
   const ray=new T.Raycaster(camera.position,direction.clone().normalize(),0,direction.length());
   assert.equal(ray.intersectObject(get('inn-half-door')).length,0,shot);
   const p=mouth.project(camera);
   assert.ok(Math.abs(p.x)<.98&&p.y>-.12&&p.y<.94,shot);
  }
 });
});

test('ART42 | the existing handle stays in both hands through the spoken promise',()=>{
 film((take,get,at)=>{
  take('give',6.3);
  for(let i=0;i<=84;i++){
   take('yes',i/30);
   const grip=at('shared-ladle');
   assert.ok(grip.distanceTo(at('offering-hand'))<.001);
   const paw=get('shared-ladle').worldToLocal(at('receiving-paw'));
   if(i===0)assert.ok(paw.x>.35);
   if(i>=36)assert.ok(paw.x>.23&&paw.x<.28&&Math.hypot(paw.y,paw.z)<.001);
  }
 });
});

test('ART42 | only the matching Ahu cue speaks, decoding delay never offsets the viseme',()=>{
 film((take,get)=>{
  const lips=get('friendly-smile').geometry.attributes.position;
  const shape=()=>lips.array.slice();
  for(const cue of ['hello','skill','stranger']){
   const shot=cue==='stranger'?'return':cue;
   const mark=ahuMarks[cue].find(([,v])=>v==='a'||v==='i');
   assert.ok(mark, cue);
   const t=(mark[0]+1)/1000;
   assert.equal(ahuMouth(cue,t),mark[1]);
   take(shot,t,{cue,age:t+.8});
   const active=shape();
   take(shot,t,{cue,age:t+7});
   assert.deepEqual(shape(),active);
   take(shot,-1,{cue,age:t+7});
   assert.notDeepEqual(shape(),active);
   take(shot,t,{cue,still:true});
   const quiet=shape();
   take(shot,-1,{cue,still:true});
   assert.deepEqual(shape(),quiet);
  }
  take('hello',.67,{cue:'skill',age:1.57});
  const idle=shape();
  take('hello',-1,{age:1.57});
  assert.deepEqual(shape(),idle);
 });
});
