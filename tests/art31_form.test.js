import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeChefY2} from '../src/three_y2b_chef.js';
import {createServiceRig} from '../src/three_y4a_service.js';
import {makeDishFactory} from '../src/three_y6_dishes.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {RECIPES} from '../src/data.js';

const round=roundedFactory(T);
const box=node=>new T.Box3().setFromObject(node,true);
const size=node=>box(node).getSize(new T.Vector3());

test('The chef has a larger face, a shorter apron and boots that retain the original contact frame',()=>{
 const {root,rig,update}=makeChefY2(T,round);
 update(0,{id:1,hearth:true,facing:'front',calm:true});
 root.updateMatrixWorld(true);
 const height=size(root).y,waist=root.getObjectByName('chef-apron-waist');
 const face=size(root.getObjectByName('chef-continuous-face'));
 assert.ok(height>1.62&&height<1.74);
 assert.ok(face.x/height>.375&&face.y/height>.285);
 assert.ok(face.x/size(waist).x>1.28);
 assert.ok(size(rig.cap).y/height<.34);
 assert.ok(box(waist).min.y>.392);
 assert.ok(Math.abs(box(root).min.y)<.01);
 assert.ok(size(rig.kit).x<face.x*.84);
 for(const joint of [rig.pouch,rig.scarf,rig.kit,...rig.ribbons])assert.ok(joint.parent===rig.body||joint.parent===rig.scarf);
 assert.equal(rig.cap.parent,rig.head);
});

test('The cap, bangs and badge leave the eyes visible at front, three-quarter and steep playing angles',()=>{
 const {root,update}=makeChefY2(T,round);
 update(0,{id:1,hearth:true,facing:'front',calm:true});
 root.updateMatrixWorld(true);
 const glints=root.getObjectsByProperty('name','chef-eye-glint');
 assert.equal(glints.length,2);
 for(const [pitch,yaw] of [[0,0],[.1,.62],[.1,-.62],[.92,0],[1.07,0]]){
  const dir=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  for(const glint of glints){
   const origin=glint.getWorldPosition(new T.Vector3()).addScaledVector(dir,2);
   const hit=new T.Raycaster(origin,dir.clone().negate()).intersectObject(root,true)[0];
   assert.ok(hit?.object===glint,`occluded at ${pitch}, ${yaw} by ${hit?.object.name}`);
  }
 }
});

function eachVertex(root,relative,visit){
 const inverse=new T.Matrix4().copy(relative.matrixWorld).invert(),v=new T.Vector3();
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  const matrix=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld);
  const positions=o.geometry.attributes.position;
  for(let i=0;i<positions.count;i++)visit(v.fromBufferAttribute(positions,i).applyMatrix4(matrix));
 });
}

test('Kett clears the actual stew rim and ingredients from pickup, through a turn, to the handoff',()=>{
 const hero=makeChefY2(T,round),{root,rig}=hero;
 const service=createServiceRig(T,hero,round);
 const soup=makeDishFactory(T,round,RECIPES).create(rig.body,0,0,0);
 soup.userData.setDish('chicken_stew');
 root.scale.setScalar(.84);
 root.updateMatrixWorld(true);
 let rim=0,contents=0,radius=0;
 eachVertex(soup,soup,p=>{
  const r=Math.hypot(p.x,p.z);
  if(r>=.18)rim=Math.max(rim,p.y);
  radius=Math.max(radius,r);
  contents=Math.max(contents,p.y);
 });
 assert.ok(contents>rim&&rim>.13&&radius>.20);
 for(let i=-2;i<=66;i++){
  const t=i/60,carrying=i>=0,moving=i<42;
  root.position.z=3*Math.min(.7,t);
  hero.update(t,{id:1,hearth:true,facing:'front',moving,carrying,targetYaw:t<.43?0:1.3});
  service.update({mode:carrying?'carry':'idle',liftPlate:carrying,serve:Math.max(0,(i-42)/24)},t,moving,soup);
  if(!carrying)continue;
  root.updateMatrixWorld(true);
  let gap=Infinity;
  eachVertex(rig.head,soup,p=>{
   const r=Math.hypot(p.x,p.z);
   if(r<radius+.005)gap=Math.min(gap,p.y-(r<.18?contents:rim));
  });
  assert.ok(gap>.007,`head at frame ${i}, gap ${gap}`);
 }
});
