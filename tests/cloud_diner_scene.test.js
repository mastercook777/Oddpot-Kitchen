import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {newGame} from '../src/engine.js';
import {y2Eligible,y2Layout} from '../src/three_y2_diner.js';
import {restaurantActorsV075} from '../src/scenes_v04.js';
import {drawCloudReunion} from '../src/cloud_diner_assets_v015e.js';
import {makeCloudDiner,harborFrame} from '../src/three_cloud_diner.js';
import {makePortPerson,portOutfit} from '../src/three_cloud_people.js';
import {makeGuestFactory} from '../src/three_y6_guests.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {atelier} from '../src/three_finale_props.js';
import {createServiceRig} from '../src/three_y4a_service.js';

const port=()=>({...newGame(),cb3Trial:true,activeWorld:'cloud',phase:'forecast',cloudProgress:{harbor:1,tier:1,flags:{}}});
const roles=['helper','helper2','waiter','waiter2','pilot','grain','judge'];
const transforms=root=>{
 root.updateMatrixWorld(true);
 const out=[];
 root.traverseVisible(o=>{
  assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name);
  out.push(...o.matrixWorld.elements);
 });
 return out;
};

test('Cloud pier uses only the chapter save and keeps the playable room and shift intact',()=>{
 const s=port();
 assert.ok(y2Eligible(s));
 assert.ok(!y2Eligible({...s,cb3Trial:false}));
 assert.ok(!y2Eligible({...s,cloudProgress:{}}));
 assert.ok(!y2Eligible({...s,phase:'field'}));
 assert.ok(!y2Eligible({...s,phase:'service'}));
 s.kitchen.thirdUnlocked=true;
 for(const role of ['helper','helper2','waiter','waiter2'])s.crew[role]={hired:true};
 s.cloudProgress.scene={id:'lease',npc:'grain'};
 assert.deepEqual(restaurantActorsV075(s,0).map(a=>a.kind),['cloud_grain','chef']);
 s.cloudProgress.flags.stove=true;
 for(const npc of roles){
  s.cloudProgress.scene={npc};
  const before=structuredClone(s);
  const actors=restaurantActorsV075(s,1);
  assert.equal(actors.filter(a=>a.kind==='cloud_'+npc).length,1,npc);
  assert.equal(actors.filter(a=>a.kind==='chef').length,1);
  assert.ok(actors.every(a=>Number.isFinite(a.x+a.y)));
  assert.equal(actors.find(a=>a.kind==='cloud_'+npc).direction,'left');
  assert.deepEqual(s,before);
 }
 s.phase='upgrade';
 s.cloudProgress.scene=null;
 const cleanup=restaurantActorsV075(s,0);
 assert.equal(cleanup.length,5);
 assert.ok(cleanup.every(a=>a.y>.45&&a.y<.53));
 assert.equal(new Set(cleanup.map(a=>a.x)).size,5);
 s.phase='service';
 s.service={walkable:true,orders:[],time:10,stations:{},kitchenSnapshot:[{type:'STEAM'},{type:'WOK'}]};
 assert.ok(y2Eligible(s));
 assert.equal(y2Layout(s).stoves[0].type,'STEAM');
 assert.ok(!restaurantActorsV075(s,10).some(a=>a.kind==='cloud_judge'));
});

test('The last shift gathers eight friends around eight bowls without adding tickets or extra seats',()=>{
 const s=port();
 const scene=new T.Scene();scene.background=new T.Color();
 const {root,update}=makeCloudDiner(T,scene);
 for(const [id,npc] of [['return','waiter2'],['supper','pilot']]){
  Object.assign(s.cloudProgress,{scene:{id,npc},tier:4,stars:3});
  const before=structuredClone(s),cast=restaurantActorsV075(s,0);
  assert.equal(cast.length,8);
  assert.equal(new Set(cast.map(a=>a.kind)).size,8);
  assert.equal(cast.filter(a=>a.order).length,0);
  assert.equal(cast.filter(a=>a.kind==='cloud_'+npc).length,1);
  assert.ok(!s.service);
  update(0,s.cloudProgress,1,1,true);
  assert.equal(root.getObjectByName('eight-suppers').parent.visible,true);
  assert.equal(root.getObjectByName('harbor-star-3').visible,true);
  assert.deepEqual(s,before);
  const frame=harborFrame({aspect:.5},s.cloudProgress.scene);
  assert.equal(frame.view,'ferry-table');
 }
 s.cloudProgress.scene=null;s.cloudProgress.stars=1;
 update(0,s.cloudProgress,1,1,true);
 assert.equal(root.getObjectByName('eight-suppers').parent.visible,false);
 assert.equal(root.getObjectByName('harbor-star-2').visible,false);
 const base={view:'restaurant'};
 assert.equal(harborFrame(base,null),base);
});

test('Fallback reunion frames all eight friends together and keeps the speaker above the choice paper',()=>{
 const s=port();
 for(const [id,npc] of [['return','waiter2'],['supper','pilot']]){
  s.cloudProgress.scene={id,npc};
  const before=structuredClone(s);
  for(const [w,h] of [[320,545],[390,844],[844,390]]){
   const cast=restaurantActorsV075(s,0);
   let bowls=0;
   const ctx={save(){},restore(){},translate(){},beginPath(){},fill(){},stroke(){},
    roundRect(x,y,width,height){if(width===18&&height===10)bowls++;}};
   drawCloudReunion(ctx,w,h,cast);
   assert.equal(bowls,8);
   assert.equal(cast.length,8);
   assert.ok(cast.every(a=>a.x>.08&&a.x<.92&&a.y>.3&&a.y<.68));
   assert.ok(cast.find(a=>a.kind==='cloud_'+npc).y<.58);
   assert.ok(cast.find(a=>a.kind==='chef').y<.5);
   assert.deepEqual(s,before);
  }
 }
});

test('Pier growth has four real construction states and freezes the ship and lift in reduced motion',()=>{
 const scene=new T.Scene();scene.background=new T.Color();
 const {root,parts,update}=makeCloudDiner(T,scene);
 assert.deepEqual(parts.map(o=>o.name),['lent-deck','trade-sign','freight-lift','last-ferry']);
 for(const tier of [1,2,3,4,1]){
  const data=Object.freeze({tier});
  update(1,data,0,0,true);
  assert.deepEqual(parts.map(o=>o.visible),parts.map((o,i)=>i<tier));
  const fixed=transforms(root);
  update(7,data,0,0,true);
  assert.deepEqual(transforms(root),fixed);
  update(8,data,1,1,false);
  assert.notDeepEqual(transforms(root),fixed);
 }
 let lamps=0;
 update(0,{tier:4},1,1,true,{add(){lamps++;}});
 assert.equal(lamps,10);
 root.traverse(o=>{
  assert.ok(!o.isLight);
  if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);
 });
});

test('Seven port visitors, including the original baker, keep grounded feet and usable working hands',()=>{
 const a=atelier(T),ink=new Set();
 for(const role of roles){
  const m=makePortPerson(a,role);
  m.update(0,{calm:true,id:role});
  const bounds=new T.Box3().setFromObject(m.root,true);
  assert.ok(Math.abs(bounds.min.y)<.03,role+' feet '+bounds.min.y);
  assert.ok(bounds.max.y>1.1&&bounds.max.y<1.67,role+' height '+bounds.max.y);
  const still=transforms(m.root);
  m.update(4,{calm:true,id:role});
  assert.deepEqual(transforms(m.root),still);
  if(role==='grain'){
   assert.ok(m.root.getObjectByName('millet'));continue;
  }
  const {rig}=m;
  ink.add(m.root.getObjectByName('port-'+role).geometry.attributes.color.count);
  const work=createServiceRig(T,m,a.rounded);
  const tray=new T.Group();rig.body.add(tray);
  for(const mode of ['idle','cook','carry','ambient']){
   m.root.position.z+=.05;
   m.update(4.1,{id:role,moving:true});
   work.update({mode,type:'STEAM',activity:'inspect'},4.1,false,tray,new T.Vector3(.12,.89,.36),role);
   transforms(m.root);
   if(mode==='carry'){
    const level=tray.getWorldQuaternion(new T.Quaternion());
    assert.ok(new T.Vector3(0,1,0).applyQuaternion(level).y>.999);
   }
  }
 }
 assert.ok(ink.size>=5);
});

test('Dockers and weavers keep their independent identity during the actual meal and review cycle',()=>{
 const a=atelier(T),factory=makeGuestFactory(T,roundedFactory(T),kind=>portOutfit(a,kind));
 for(const [kind,model] of [['cloud_docker','docker'],['cloud_weaver','weaver']]){
  const m=factory.create(kind);
  assert.ok(m.root.getObjectByName('travelling-'+model));
  for(const [t,status,expected] of [[3,'ordering','order'],[5.6,'eating','eat'],[8.5,'review','review']]){
   const order={segment:kind,status,landedAt:5,reviewAt:8,sat:92};
   const v=m.update(t,{order,id:'seat-3',seated:true,hearth:true});
   assert.equal(v.mode,expected);
   transforms(m.root);
  }
 }
});
