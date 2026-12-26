import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeHearthGarden,makeServiceAir} from '../src/three_hearth_diner.js';
import {makeGuestFactory,hearthGuestGesture} from '../src/three_y6_guests.js';
import {Y6_SPECIES,guestLife} from '../src/three_y6_life.js';
import {roundedFactory} from '../src/three_y1_models.js';

test('Diner garden is batched and adds no lights or shadow casters, steam resets per frame',()=>{
 const room=new T.Group();
 const garden=makeHearthGarden(T,room);
 assert.ok(garden.bulbs.length>=8);
 assert.ok(room.children.length<=10);
 assert.ok(room.children.every(m=>m.isInstancedMesh&&!m.castShadow&&m.geometry.attributes.position.array.every(Number.isFinite)));
 // Count submitted triangles, including every attached instance. A single
 // batch can otherwise hide a six-figure cost on software and phone GPUs.
 const triangles=room.children.reduce((sum,m)=>sum+m.count*(m.geometry.index??m.geometry.attributes.position).count/3,0);
 assert.ok(triangles>0&&triangles<=7000,`garden geometry: ${triangles} triangles`);
 const air=makeServiceAir(T,room),points=room.getObjectByName('hearth-air');
 air.steam(3,1,5,.5);air.add(1,2,2,1,.8);air.finish(640,3);
 assert.equal(points.geometry.drawRange.count,3);assert.ok(points.visible);
 air.finish(640,4);assert.equal(points.visible,false);
 assert.equal(points.geometry.drawRange.count,0);
});

test('All diner rigs react to the actual tea timestamp, recycle cleanly, and leave orders untouched',()=>{
 const factory=makeGuestFactory(T,roundedFactory(T));
 for(const kind of Y6_SPECIES){
  const rig=factory.create(kind);
  const order={id:'guest',status:'cooking',seatId:1,hearthTea:{kind:'refill',t:7.6}};
  const before=structuredClone(order);
  const cfg={hearth:true,id:order.id,order,seated:true,facing:'left'};
  const life=guestLife(kind,order,8,cfg,order.id);
  assert.equal(hearthGuestGesture(order,7.5,life).tea,0);
  assert.ok(hearthGuestGesture(order,8.34,life).tea>.9);
  assert.equal(hearthGuestGesture(order,10,life).tea,0);
  assert.equal(hearthGuestGesture(order,8.34,life,true).tilt,0);
  for(let i=0;i<20;i++){
   rig.update(7.2+.15*i,cfg);
   rig.root.updateMatrixWorld(true);
   rig.root.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)));
  }
  const reset={...cfg,id:'new guest',seated:false,order:null,moving:true};
  rig.update(10,reset);rig.root.updateMatrixWorld(true);
  const fresh=factory.create(kind);fresh.update(10,reset);fresh.root.updateMatrixWorld(true);
  const matrices=actor=>{const out=[];actor.root.traverse(m=>{if(m.visible)out.push(m.matrixWorld.toArray())});return out;};
  assert.deepEqual(matrices(rig),matrices(fresh));
  assert.deepEqual(order,before);
 }
});
