import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {mazeRoom} from '../src/kiln_maze.js';
import {makeMazeCourt,mazeLighting} from '../src/three_maze.js';
import {paintMaze2D,drawMazeHints} from '../src/field_maze.js?v=cb3-art37';

function testCanvas(){
 const gradient={addColorStop(){}};
 const ctx=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient},{
  get(target,k){
   if(k in target)return target[k];
   return (...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),k)};
  }
 });
 return {getContext:()=>ctx};
}
function testFixtures(id,f,obj,layer){
 const tick=()=>layer.update(1.9,f,true);
 if(id==='hub'||id==='mill'||id==='gallery'){
  const carriage=obj('funicular-coach'),initial=carriage.position.x;
  layer.update(1.21,f,false);
  assert.equal(carriage.position.x,initial);
  f.maze.flags.coal=true;layer.update(1.22,f,false);
  assert.notEqual(carriage.position.x,initial);
 }
 if(id==='forge'||id==='cistern'){
  const kind=id==='forge'?'sun':'moon',lights=obj('pressure-lamps-'+kind);
  const dim=lights.material.color.getHex(),gear=obj('copper-reduction-wheel'),initial=gear.rotation.z;
  f.maze.flags[kind]=true;layer.update(2.8,f,false);
  assert.notEqual(gear.rotation.z,initial);assert.notEqual(lights.material.color.getHex(),dim);
 }
 if(id==='entry'){
  const arch=obj('way-hub'),lit=arch.getObjectByName('lit-lamps'),lock=arch.getObjectByName('portcullis');
  assert.ok(lock.visible&&!lit.visible);
  f.ruin.doors.find(d=>d.to==='hub').open=true;tick();
  assert.ok(!lock.visible&&lit.visible&&obj('enter-hub').visible);
 }else if(id==='pond'){
  const valves=f.ruin.props.filter(p=>p.kind==='pipe');
  const loose=valves.find(o=>o.active),fixed=valves.find(o=>!o.active);
  const socket=obj('socket-'+loose.id),wheel=socket.getObjectByName('rotating-collar');
  assert.ok(wheel.visible);
  assert.equal(obj('socket-'+fixed.id).getObjectByName('rotating-collar').visible,false);
  const flow=socket.getObjectByName('water-in-pipe').material,initial=flow.color.getHex();
  loose.lit=!loose.lit;loose.active=false;
  loose.links=[...loose.links].map(d=>'eswn'['nesw'.indexOf(d)]).join('');
  tick();
  assert.equal(wheel.visible,false);
  assert.notEqual(flow.color.getHex(),initial);
  assert.ok(Math.abs(Math.sin(obj('pipe-'+loose.id).rotation.y)+1)<1e-6);
 }else if(id==='mill'){
  const cart=f.ruin.props.find(p=>p.kind==='cart'),m=obj('coal-cart');
  assert.equal(m.position.x,cart.x);
  cart.x+=3;layer.update(1.25,f,false);
  assert.ok(m.position.x<cart.x&&m.position.x>cart.x-3);
  tick();assert.equal(m.position.x,cart.x);
 }else if(id==='heart'){
  const rain=obj('moon-shower'),flash=obj('sun-flare');
  assert.ok(!rain.visible&&!flash.visible);
  f.ruin.steamTime=4;tick();assert.ok(rain.visible&&!flash.visible);
  f.ruin.steamTime=0;f.ruin.flareTime=1;tick();assert.ok(!rain.visible&&flash.visible);
 }
}
for(const id of ['entry','hub','mill','forge','pond','cistern','gallery','vault','garden','heart']){
 test('ART36 '+id+' has shared paving, owned resources and state-driven props',()=>{
  const previous=globalThis.document;
  try{
   globalThis.document={createElement:testCanvas};
   const f=mazeRoom(id),before=structuredClone(f),root=new T.Group();
   const obj=name=>root.getObjectByName(name),c=testCanvas().getContext();
   const image=paintMaze2D(f);
   assert.ok(Math.max(image.width,image.height)<=1536);
   const layer=makeMazeCourt(T,root,f,Math.sin(55*Math.PI/180));
   drawMazeHints(c,f,1.2);
   layer.update(1.2,f,false);
   assert.deepEqual(f,before);
   assert.equal(obj('maze-paving').material.map.image,image);
   assert.ok(mazeLighting(id).key>0);
   for(const d of f.ruin.doors){
    const gate=obj('way-'+d.to);
    assert.equal(gate.getObjectByName('portcullis').visible,!d.open);
    assert.equal(obj('enter-'+d.to).visible,!!d.open);
   }
   testFixtures(id,f,obj,layer);
   drawMazeHints(c,f,1.9);
   root.updateMatrixWorld(true);
   const owned=new Set(layer.resources);
   root.traverse(o=>{
    assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name);
    if(o.isMesh){
     assert.ok(owned.has(o.material),o.name);assert.ok(owned.has(o.geometry),o.name);
     if(o.material.map)assert.ok(owned.has(o.material.map));
    }
    if(o.isInstancedMesh){
     assert.ok(owned.has(o),o.name);
     assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name);
    }
   });
   for(const item of owned)item.dispose();
  }finally{
   if(previous)globalThis.document=previous;else delete globalThis.document;
  }
 });
}
