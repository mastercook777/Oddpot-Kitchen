import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {makeChefY2} from '../src/three_y2b_chef.js';
import {makeLivingCrew,LD_BODY} from '../src/three_ld01_crew.js';
import {createServiceRig} from '../src/three_y4a_service.js';
import {makeFootwork} from '../src/three_character_form.js';

const rounded=roundedFactory(T);
const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);
const world=q=>q.getWorldPosition(new T.Vector3());

function vertices(node,ref,callback){
 const mat=new T.Matrix4().copy(ref.matrixWorld).invert(),loc=new T.Matrix4(),v=new T.Vector3();
 node.traverseVisible(o=>{
  if(!o.isMesh)return;
  const p=o.geometry.attributes.position;
  loc.multiplyMatrices(mat,o.matrixWorld);
  for(let i=0;i<p.count;i++)callback(v.fromBufferAttribute(p,i).applyMatrix4(loc));
 });
}

function walker(){
 const root=new T.Group(),legs=[new T.Group(),new T.Group()];
 root.add(...legs);
 root.scale.setScalar(.84);
 return {root,legs,walk:makeFootwork(root,legs)};
}
const shoe=leg=>leg.localToWorld(new T.Vector3(0,-.265,.045));
function sole(leg){
 const c=Math.cos(leg.rotation.x),s=Math.sin(leg.rotation.x);
 return leg.position.y-.265*c-.045*s-Math.hypot(.09*c,.17*s);
}

test('Across the stove aisle and the dining room, cadence fits the actual travel at any frame rate',()=>{
 // dinerWalk maps unit input to .4 x 10 horizontally, .3 x 12 above
 // the pass and .3 x 16 below it. A partly open stick should walk.
 for(const [speed,min,max] of [[.88,2,2.4],[3.6,4.8,5.1],[4,5,5.35],[4.8,5.4,5.6]]){
  for(const hz of [30,60,120]){
   const {walk,root,legs}=walker(),slots=[null,null];
   const s={moving:true,id:'chef',facing:'front'};
   let pose,held=0;
   for(let i=0;i<=hz;i++){
    root.position.z=speed*i/hz;
    pose=walk(i/hz,s);
    close(root.position.z,speed*i/hz);
    for(const [index,leg] of legs.entries()){
     const y=sole(leg);
     assert.ok(y>=-1e-6);
     const boot=y<1e-7?shoe(leg):null;
     if(boot&&slots[index]){
      close(boot.z,slots[index].z);
      held++;
     }
     slots[index]=boot;
    }
   }
   const beats=-pose.phase/Math.PI;
   assert.ok(beats>min&&beats<max);
   assert.ok(held>hz*.2);
  }
 }
});

test('Repeat renders, a blocked stick and a turn in place cannot steal steps',()=>{
 const {root,walk,legs}=walker(),s={moving:true,id:1,facing:'front'};
 let pose;
 for(let i=0;i<=22;i++){
  root.position.z=4*i/60;
  pose=walk(i/60,s);
 }
 const z=legs.map(leg=>shoe(leg).z);
 const t=22/60;
 close(walk(t,s).phase,pose.phase);
 legs.forEach((leg,i)=>close(shoe(leg).z,z[i]));
 for(let i=1;i<=25;i++){
  const current=walk(t+i/60,{...s,facing:i<4?'front':'back'});
  close(current.phase,pose.phase);
  if(i>19)close(current.weight,0);
 }
 for(const leg of legs){
  close(leg.rotation.x,0);
  close(sole(leg),0);
 }
 root.position.z=-8;
 const reset=walk(t+.5,{...s,id:2});
 close(reset.weight,0);
 close(reset.phase,0);
});

test('The recovering knee tucks the foot under the apron before a shallow heel strike',()=>{
 const chef=makeChefY2(T,rounded);
 const {root,rig,update}=chef;
 const service=createServiceRig(T,chef,rounded);
 root.scale.setScalar(.84);
 let flex=0,reach=0;
 for(let i=0;i<=90;i++){
  root.position.z=4*i/60;
  update(i/60,{hearth:true,id:1,moving:true,facing:'front'});
  const angles=rig.elbows.map(e=>e.rotation.x);
  service.update({mode:'idle'},i/60,true,null);
  for(const [j,elbow] of rig.elbows.entries())close(elbow.rotation.x,angles[j]);
  for(const leg of rig.legs){
   assert.ok(leg.knee.rotation.x<=0);
   if(sole(leg)>.073)flex=Math.max(flex,-leg.knee.rotation.x);
   reach=Math.max(reach,-leg.rotation.x);
   assert.ok(leg.rotation.x>-.41);
  }
 }
 assert.ok(flex>.66&&reach>.24);
});

test('The level tray touches both palm meshes in motion, without hands breaking through the wood',()=>{
 for(const kind of ['chef',...Object.keys(LD_BODY)]){
  const chef=kind==='chef';
  const m=chef?makeChefY2(T,rounded):makeLivingCrew(T,rounded,kind);
  const {grips,body}=m.rig;
  const service=createServiceRig(T,m,rounded),tray=new T.Group();
  body.add(tray);
  m.root.scale.setScalar(.84);
  let high=-Infinity,low=Infinity;
  for(let i=0;i<=72;i++){
   const t=i/60;
   m.root.position.z=4*Math.min(1,t);
   m.update(t,{hearth:true,id:1,facing:'front',targetYaw:t<.88?0:1.22,
    moving:t<1,carrying:true});
   service.update({mode:'carry',liftPlate:chef,serve:Math.max(0,(t-.95)*4)},t,t<1,tray);
   m.root.updateMatrixWorld(true);
   const h=world(tray).y;
   if(t<.95){high=Math.max(h,high);low=Math.min(h,low);}
   close(new T.Vector3(0,1,0).applyQuaternion(tray.getWorldQuaternion(new T.Quaternion())).y,1);
   for(const hand of grips){
    let top=-Infinity;
    vertices(hand,tray,({x,y,z})=>{
     if(Math.hypot(x,z)<.30)top=Math.max(top,y);
    });
    close(top,-.056,.003);
   }
  }
  assert.ok(high-low<.025);
  service.update({mode:'idle'},1.22,false,tray);
  for(const hand of grips)close(hand.scale.y,1);
 }
});

test('The rabbit haunch stays under the apron and the long toe clears the floor',()=>{
 const {root,rig:{legs,body},update}=makeLivingCrew(T,rounded,'rabbit');
 for(const speed of [1,4.76]){
  for(let i=0;i<=90;i++){
   root.position.z=i*speed/60;
   update(i/60,{hearth:true,id:'rabbit',facing:'front',moving:true});
   root.updateMatrixWorld(true);
   for(const leg of legs){
    let high=-Infinity,low=Infinity;
    vertices(leg,body,({x,y,z})=>{
     if(Math.hypot(x/.251,z/.165)<1)high=Math.max(high,y);
    });
    vertices(leg,root,({y})=>{low=Math.min(low,y);});
    assert.ok(high>.275&&low>=-1e-6);
   }
  }
 }
});
