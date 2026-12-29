import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeLivingCrew,LD_BODY} from '../src/three_ld01_crew.js';
import {roundedFactory} from '../src/three_y1_models.js';

const rounded=roundedFactory(T);
function create(species){
 const actor=makeLivingCrew(T,rounded,species);
 actor.update(0,{id:species,hearth:true,calm:true,facing:'front'});
 actor.root.updateMatrixWorld(true);
 return actor;
}
function visibleFromFront(root,node){
 const origin=node.getWorldPosition(new T.Vector3());
 origin.z+=2;
 return new T.Raycaster(origin,new T.Vector3(0,0,-1)).intersectObject(root,true)[0]?.object;
}

test('Both eye highlights stay visible through curved masks, hair, feather discs and spectacles',()=>{
 for(const id of [...Object.keys(LD_BODY),'appraiser']){
  const {root}=create(id);
  const glints=root.getObjectsByProperty('name','eye-glint');
  assert.equal(glints.length,2,id);
  for(const glint of glints){
   const hit=visibleFromFront(root,glint);
   assert.ok(hit===glint,`${id}: light hidden behind ${hit?.name}`);
  }
 }
});

test('Visible species details stay attached to the rig within the mobile draw budget',()=>{
 const details={
  raccoon:['eye-mask','cap-crown','raccoon-tapered-snout','tail-ring'],
  rabbit:['rabbit-ear','rabbit-incisors','cotton-tail'],
  boar:['tusk','heat-band','snout','front-mane','curled-tail'],
  red_panda:['white-brow','tail-ring'],
  otter:['whisker','otter-tail'],
  owl:['owl-eye-disc','beak'],
  deer:['antler','cotton-tail'],
  mushroom:['cap-rim','mushroom-cap'],
  dwarf:['smith-cap','beard-lock'],
 };
 for(const [id,names] of Object.entries(details)){
  const {root,rig}=create(id);
  for(const name of names)assert.ok(root.getObjectByName(name),id+' '+name);
  const bounds=new T.Box3().setFromObject(root,true);
  assert.ok(Math.abs(bounds.min.y)<.001&&bounds.max.y<1.61,id);
  assert.ok(rig.head.getObjectByName('species-head').geometry.hasAttribute('color'));
  for(const joint of [...rig.legs,...rig.grips])assert.ok(joint.getObjectByName('paw'),id);
  let draws=0,triangles=0;
  root.traverseVisible(o=>{
   if(!o.isMesh)return;
   draws++;
   triangles+=(o.geometry.index??o.geometry.attributes.position).count/3;
  });
  assert.ok(draws<=40&&triangles<=12000,`${id}: ${draws} meshes, ${triangles} triangles`);
 }
});

test('Rabbit haunches do not protrude through either side of the standing apron',()=>{
 const {root,rig}=create('rabbit');
 for(const side of [-1,1])for(const y of [.28,.30,.32,.34])for(const z of [-.06,-.03,0,.03]){
  const origin=new T.Vector3(side,y,z);
  const hit=new T.Raycaster(origin,new T.Vector3(-side,0,0)).intersectObject(root,true)[0];
  assert.ok(hit&&hit.object.parent===rig.body,`side ${side} at ${y},${z}`);
 }
});

test('Both ring tails carry contrasting stripes on a continuous curved mesh',()=>{
 for(const id of ['raccoon','red_panda']){
  const {root}=create(id);
  const tail=root.getObjectByName('tail-ring');
  const {color}=tail.geometry.attributes;
  let transitions=0;
  for(let i=1;i<color.count;i++)if(Math.abs(color.getX(i)-color.getX(i-1))>.15)transitions++;
  assert.ok(transitions>=5,id);
  const box=new T.Box3().setFromObject(tail,true);
  assert.ok(box.min.z<-.50&&box.max.y>.66,id);
 }
});
