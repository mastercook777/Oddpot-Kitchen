import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeStorybook} from '../src/three_storybook.js';

function kitchen(run){
 const stage=makeStorybook(T,true),scene=new T.Scene(),doors=[new T.Group(),new T.Group()];
 const state={crew:{helper:{hired:true,ldId:'raccoon'},waiter:{hired:true,ldId:'rabbit'}}};
 const before=JSON.stringify(state);
 const canvas={clientWidth:390,clientHeight:844,dataset:{},getContext:()=>({drawImage(){}})};
 const pot=new T.Group(),lid=new T.Group(),flames=[new T.Group()];
 const wisp=new T.Group();
 wisp.material={uniforms:{time:{},opacity:{}}};
 const right={lid,flames,wisps:[wisp],vessels:{POT:pot}};
 scene.add(pot,...doors);pot.position.set(7.55,0,2.88);pot.add(lid);
 const at=k=>scene.getObjectByName(k).getWorldPosition(new T.Vector3());
 let frame;
 const renderer={domElement:{width:390,height:844},render(_,lens){
  assert.equal(scene.getObjectByName('singing-pot'),undefined);
  const cook=scene.getObjectByName('Kett');
  frame={chef:at('Kett'),yaw:cook.getWorldDirection(new T.Vector3()),
   hand:at('wiping-hand'),cloth:at('cleaning-cloth'),paw:at('receiving-paw'),
   height:lid.position.y,steam:wisp.visible,tip:lid.getWorldPosition(new T.Vector3()).project(lens)};
 }};
 const pose=(shot,t,spoken=t,reduced=false,waiting=false)=>{
  assert.ok(stage.play(state,shot,t,reduced,390,844,spoken,true,shot,waiting,{helper:true,met:true,variant:shot}));
  assert.ok(stage.inHouse(canvas,shot,t,reduced,{scene,renderer,doors,frontZ:14.048,right}));
  assert.deepEqual(scene.children,[pot,...doors]);
  assert.equal(lid.parent,pot);
  assert.deepEqual(pot.position.toArray(),[7.55,0,2.88]);
  return frame;
 };
 try{run(pose);assert.equal(JSON.stringify(state),before)}finally{stage.dispose()}
}

test('ART45 | the cloth reaches the stone, then the cook turns to the real door',()=>kitchen(pose=>{
 const journal=pose('ink',2),a=pose('pot',1.02),b=pose('pot',1.44);
 assert.ok(journal.chef.z-a.chef.z>.7);
 for(const p of [a,b]){
  assert.ok(p.yaw.z<-.5);
  assert.ok(p.cloth.x>6.71&&p.cloth.x<7.17&&p.cloth.z<3.46);
  assert.ok(Math.abs(p.cloth.y-.73)<.03&&p.hand.distanceTo(p.cloth)<.06);
 }
 assert.ok(b.cloth.x-a.cloth.x>.09);
 for(const k of ['voice','mistake'])assert.ok(pose(k,1.1).yaw.z<0);
 for(const k of ['hello','turn'])assert.ok(pose(k,1.2).yaw.z>.84);
 for(const k of ['name','return','question','give','yes','end','mushroom','pan','knock','home','carry','together'])pose(k,2);
}));

test('ART45 | two lid beats on the original stove, held audio, silent and reduced motion',()=>kitchen(pose=>{
 for(const [shot,beat] of [['hear',5.2],['skill',3.29]]){
  assert.equal(pose(shot,beat,-1,false,true).height,1.23);
  const a=pose(shot,beat+.6,beat);
  assert.ok(a.height>1.29&&a.steam&&a.yaw.z<0);
  assert.ok(Math.abs(a.tip.x)<.8&&Math.abs(a.tip.y)<.94);
  assert.equal(pose(shot,beat+.8,beat+.2).height,1.23);
  const b=pose(shot,beat+.95,beat+.35);
  assert.ok(b.height>1.28&&b.height<a.height);
  assert.equal(pose(shot,beat+1.2,beat+.6).height,1.23);
  if(shot==='skill'){
   assert.ok(a.chef.x<7&&a.paw.x>8&&a.paw.z<4);
   for(let i=0;i<12;i++)assert.ok(pose(shot,4.3+i/60,3.36+i/60).yaw.z<0);
  }
  const calm=pose(shot,beat,-1,true);
  assert.equal(calm.height,1.23);assert.equal(calm.steam,false);
  const silent=pose(shot,.604,-1);
  assert.ok(silent.height>1.29&&silent.yaw.z<0);
 }
}));
