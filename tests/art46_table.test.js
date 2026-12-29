import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeStorybook} from '../src/three_storybook.js';

function diner(run,z=10.208){
 const stage=makeStorybook(T,true),scene=new T.Scene(),doors=[new T.Group(),new T.Group()];
 const state={crew:{helper:{hired:true,ldId:'raccoon'},waiter:{hired:true,ldId:'rabbit'}}};
 const before=JSON.stringify(state);
 const canvas={clientWidth:390,clientHeight:844,dataset:{},getContext:()=>({drawImage(){}})};
 const table={p:new T.Group(),meals:[new T.Group()]},meal=table.meals[0];
 let dish,frame;
 meal.userData.setDish=name=>{dish=name};
 meal.visible=false;table.p.add(meal);table.p.position.set(7.45,0,z);scene.add(table.p);
 const obj=k=>scene.getObjectByName(k);
 const pos=k=>obj(k).getWorldPosition(new T.Vector3());
 const renderer={domElement:{width:390,height:844},render(_,lens){
  const tray=obj('service-tray'),rabbit=obj('ld-crew-rabbit');
  const plate=meal.visible?meal:tray;
  const center=plate.getWorldPosition(new T.Vector3());
  const grip=keys=>Math.max(...keys.map(k=>pos(k).distanceTo(center)));
  frame={center,meal:meal.visible,tray:tray.visible,dish,pan:obj('travel-pan').visible,
   chef:pos('Kett'),bunny:pos(rabbit.name),ahu:pos('ld-crew-raccoon'),
   actor:obj('ld-crew-raccoon').visible,gate:doors[1].rotation.y,
   look:rabbit.getWorldDirection(new T.Vector3()),lens:lens.position.clone(),
   held:pos('travel-pan').distanceTo(pos('pan-paw')),
   chefGrip:grip(['wiping-hand','offering-hand']),paws:grip(['tray-left','tray-right'])};
 }};
 function shoot(k,age,{helper=true,met=true,reduced=false,spoken=age,waiting=false,continuous=true}={}){
  assert.ok(stage.play(state,k,age,reduced,390,844,spoken,continuous,k,waiting,{helper,met,variant:k}));
  assert.ok(stage.inHouse(canvas,k,age,reduced,{scene,renderer,doors,frontZ:14.048,table}));
  assert.equal(meal.parent,table.p);assert.equal(meal.visible,false);
  assert.equal(meal.position.length(),0);
  assert.equal(obj('Kett'),undefined);
  assert.equal(JSON.stringify(state),before);
  return frame;
 }
 try{run(shoot)}finally{stage.dispose()}
}

test('ART46 field pan follows the moving paw and the cook steps clear',()=>diner(shoot=>{
 const a=shoot('mushroom',2),b=shoot('pan',2.35),c=shoot('pan',5.3);
 for(const f of [a,b,c]){
  assert.ok(f.held<1e-6&&f.pan&&!f.meal&&!f.tray);
 }
 assert.ok(b.chef.x<a.chef.x&&b.ahu.x>a.ahu.x&&c.ahu.z<b.ahu.z);
}));

test('ART46 the visitor gets a seat and serves that same place the next morning',()=>{
 for(const z of [10.208,7.168])diner(shoot=>{
  const a=shoot('knock',1),b=shoot('parcel',5);
  assert.ok(a.gate===0&&b.gate>1.4&&b.bunny.z>14);
  const walk=shoot('rest',1.3);
  assert.ok(walk.chefGrip<.24&&walk.meal&&!walk.tray&&walk.chef.x<6.1);
  const c=shoot('warm',1);
  assert.equal(c.dish,'chicken_stew');
  assert.ok(c.bunny.y>.18&&Math.abs(c.bunny.z-z)<.05&&Math.abs(c.bunny.x-6.43)<.1);
  assert.ok(c.gate===0&&c.center.x>6.9&&c.center.z>z-.3);
  const d=shoot('early',3.86);
  assert.ok(!d.meal&&d.tray&&Math.abs(d.bunny.z-z)<.1&&d.bunny.x<c.bunny.x);
  assert.ok(shoot('home',3.8).look.z>.6);
  const waiting=shoot('roles',6.4);
  assert.ok(waiting.chefGrip<.26&&waiting.paws>.32);
  const e=shoot('carry',.49);
  assert.ok(e.chef.x<e.center.x&&e.center.x<e.bunny.x);
  assert.ok(e.chefGrip<.29&&e.paws<.29);
  assert.ok(e.chef.distanceTo(e.bunny)>.95);
  const f=shoot('carry',3.1);
  assert.ok(f.paws<.25&&f.chefGrip>1);
  const g=shoot('welcome',1.25);
  assert.ok(g.center.distanceTo(c.center)<.06&&g.paws>.34);
  for(let t=1.5;t<6;t+=.17){
   const h=shoot('welcome',t);
   assert.ok(h.chef.distanceTo(h.bunny)>.7&&h.ahu.distanceTo(h.chef)>.7,'clear passage '+t);
   assert.ok(h.center.distanceTo(g.center)<1e-5);
  }
  const i=shoot('together',2);
  assert.ok(i.ahu.x<4&&i.chef.x>6&&i.bunny.z>5.5);
 },z);
});

test('ART46 silent, delayed, interrupted and reduced readings keep the route and respect old saves',()=>diner(shoot=>{
 const start=shoot('rest',1.25,{spoken:-1,waiting:true});
 const go=shoot('rest',1.26,{spoken:.01});
 assert.ok(start.bunny.distanceTo(go.bunny)<.01);
 const moving=shoot('rest',1.61,{spoken:-1});
 const cut=shoot('warm',0);
 assert.ok(cut.bunny.distanceTo(moving.bunny)<1e-5&&cut.lens.distanceTo(moving.lens)<1e-5);
 const seated=shoot('warm',2,{spoken:-1});
 assert.ok(seated.bunny.y>.18);
 const old={met:false,helper:false};
 const h=shoot('home',3.8,old);
 assert.ok(!h.actor&&h.look.z<-.9);
 const a=shoot('carry',0,{...old,reduced:true});
 const b=shoot('carry',6,{...old,reduced:true});
 assert.ok(!a.actor&&!b.actor&&a.bunny.equals(b.bunny)&&a.center.equals(b.center));
 const c=shoot('welcome',4.8,old);
 assert.ok(!c.actor&&c.chef.x>6);
}));
