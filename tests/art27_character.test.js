import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeChefY2} from '../src/three_y2b_chef.js';
import {makeLivingCrew,LD_BODY} from '../src/three_ld01_crew.js';
import {makeGuestFactory} from '../src/three_y6_guests.js';
import {Y6_SPECIES} from '../src/three_y6_life.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {createWeaponRig} from '../src/three_y3b_weapon_pose.js';
import {makeBodyTurn} from '../src/three_character_form.js';

const rounded=roundedFactory(T);
function budget(root,maxDraws,maxTriangles){
 let draws=0,triangles=0;
 root.updateMatrixWorld(true);
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  const g=o.geometry;
  assert.ok(o.matrixWorld.elements.every(Number.isFinite));
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
  draws++;triangles+=(g.index||g.attributes.position).count/3;
 });
 assert.ok(draws>0&&draws<=maxDraws,draws+' mesh submissions');
 assert.ok(triangles>0&&triangles<=maxTriangles,triangles+' triangles');
}

test('Kett keeps the original tool skeleton, has an unbroken apron and fits his old draw budget',()=>{
 const hero=makeChefY2(T,rounded,true),staff=makeChefY2(T,rounded,false);
 for(const name of ['chef-soft-cap-crown','chef-continuous-face','chef-smile','chef-scarf-bib','chef-curved-satchel-strap']){
  assert.ok(hero.root.getObjectByName(name)?.isMesh);
  assert.equal(staff.root.getObjectByName(name),undefined);
 }
 budget(hero.root,38,21000);
 const caster=new T.Raycaster(new T.Vector3(.057,.524,.41),new T.Vector3(0,0,-1));
 const hit=caster.intersectObject(hero.rig.body,true)[0];
 const c=hit.object.geometry.attributes.color;
 assert.ok(c.getX(hit.face.a)>.7&&c.getY(hit.face.a)>.6);
 const rig=createWeaponRig(T,hero,rounded);
 for(const type of ['WOK','POT','GRILL','STEAM'])for(const level of [1,2])for(let i=0;i<12;i++){
  const t=i/12;
  hero.update(t,{moving:true,facing:'right'});
  rig.update({weapon:{type,level},moving:true,facing:{x:1,y:0}},t);
  hero.root.updateMatrixWorld(true);
  if(type==='GRILL')assert.ok(rig.forkGripError()<.01);
  for(const j of [0,1]){
   assert.equal(hero.rig.grips[j].position.y,-.125);
   assert.equal(hero.rig.elbows[j].position.y,-.15);
  }
 }
});

test('Body turns depend on elapsed time, take the shortest route and respect reduced movement',()=>{
 const sample=fps=>{
  const turn=makeBodyTurn();turn(0,{facing:'back'});
  let v;
  for(let i=1;i<=fps/10;i++)v=turn(i/fps,{facing:'left'});
  assert.ok(v>Math.PI&&v<1.5*Math.PI);
  assert.equal(turn(.11,{facing:'front',calm:true}),0);
  assert.equal(turn(0,{facing:'right'}),Math.PI*.5);
  return v;
 };
 assert.ok(Math.abs(sample(30)-sample(120))<1e-8);
});

test('A planted service shoe stays put as the chef crosses the floor at different speeds',()=>{
 const hero=makeChefY2(T,rounded);
 const shoeCenter=new T.Vector3(0,-.265,.045);
 hero.root.scale.setScalar(.84);
 for(const [i,z] of [0,.025,.031,.072,.108,.138].entries()){
  hero.root.position.z=z*.84;
  hero.update(i/30,{id:'kett',hearth:true,moving:true,facing:'front'});
  const p=hero.rig.legs[0].localToWorld(shoeCenter.clone());
  assert.ok(Math.abs(p.z-.045*.84)<1e-6);
 }
});

test('Guest surfaces and the original crew stay within the character envelopes',()=>{
 const guests=makeGuestFactory(T,rounded);
 for(const kind of Y6_SPECIES){
  const guest=guests.create(kind);
  guest.update(.2,{id:'test',moving:false,facing:'front'});
  budget(guest.root,43,7500);
  const bounds=new T.Box3().setFromObject(guest.root,true);
  assert.ok(bounds.min.y>=-.002,kind+' feet above floor');
 }
 for(const kind of Object.keys(LD_BODY)){
  const crew=makeLivingCrew(T,rounded,kind);
  crew.update(.5,{moving:true,facing:'front'});
  budget(crew.root,82,21000);
 }
});
