import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {ruinRoomMap} from '../src/hearth_ruin.js';
import {makeRuinCourt} from '../src/three_hearth_ruin.js';
// Match the import URL used by three_hearth_ruin so both paths share its cache.
import {drawCourt2D,paintCourtPaving} from '../src/field_hearth_ruin.js?v=cb3-art37';
import {drawFieldActorIndicators} from '../src/field_effects_v011e2.js';

function recordingCanvas(){
 const fills=[],gradient={addColorStop(){}};
 const c=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient,fill(){fills.push(this.fillStyle);}},{
  get:(o,k)=>k in o?o[k]:(...values)=>{
   if(!['drawImage','roundRect'].includes(k))for(const v of values)if(typeof v==='number')assert.ok(Number.isFinite(v),k);
  }
 });
 return {getContext:()=>c,fills};
}
function stage(room,verify){
 const previous=globalThis.document;
 try{
  globalThis.document={createElement:recordingCanvas};
  const f=ruinRoomMap(room),before=structuredClone(f),root=new T.Group();
  const c=recordingCanvas().getContext();
  drawCourt2D(c,f,1.1);
  const texture=paintCourtPaving(f);
  const layer=makeRuinCourt(T,root,f,Math.sin(55*Math.PI/180));
  const obj=name=>root.getObjectByName(name);
  layer.update(1.1,f,false);
  assert.deepEqual(f,before);
  assert.equal(obj('glazed-paving').material.map.image,texture);
  assert.ok(obj('stage-verge'));
  verify(f,obj,layer);
  drawCourt2D(c,f,2.05);root.updateMatrixWorld(true);
  const owned=new Set(layer.resources);
  root.traverse(o=>{
   assert.ok(o.matrixWorld.elements.every(Number.isFinite));
   if(o.isMesh){assert.ok(owned.has(o.material),o.name);assert.ok(owned.has(o.geometry),o.name);}
   if(o.isInstancedMesh)assert.ok(owned.has(o),o.name);
  });
  for(const item of owned)item.dispose();
 }finally{
  if(previous)globalThis.document=previous;else delete globalThis.document;
 }
}
for(const [room,deck,landmark] of [[1,'cedar-planks','valley-ruins'],[2,'sluice-plates','blue-geodes']]){
 test('ART35 crossing '+room+' follows actual traversal and discovery without rebuilding',()=>stage(room,(f,obj,layer)=>{
  const m=f.ruin.mechanism;
  assert.ok(obj(landmark));
  assert.ok(obj(deck));
  assert.equal(obj('connected-rail').visible,false);
  assert.equal(obj('copper-memory').visible,true);
  const frame=obj(deck).parent;
  m.active=true;m.elapsed=.49;
  if(room===2)f.ruin.valve.open=true;
  layer.update(1.8,f,false);
  assert.equal(obj('conducting-fire').visible,true);
  assert.equal(obj('bridge-cross').visible,false);
  if(room===1)assert.ok(Math.abs(frame.rotation.x)>.01);
  else{assert.ok(frame.scale.z<1);assert.equal(obj('spillway').visible,true);}
  m.passable=true;m.elapsed=.8;f.ruin.keepsake.found=true;f.ruin.gate.open=true;
  layer.update(2.05,f,true);
  assert.equal(obj('bridge-cross').visible,true);
  assert.equal(obj('copper-memory').visible,false);
  assert.equal(obj('engraving-glints').visible,false);
  assert.equal(obj('passage').visible,true);
  assert.ok(Math.abs(frame.rotation.x)<1e-8);assert.equal(frame.scale.z,1);
 }));
}
test('ART35 kiln floor has two active stove cues, an unlit gate and no crossing',()=>stage(3,(f,obj,layer)=>{
 assert.ok(obj('lava-crust'));
 assert.equal(obj('bridge-cross'),undefined);
 assert.equal(obj('passage').visible,false);
 f.ruin.braziers[0].active=true;f.ruin.braziers[1].lit=true;
 layer.update(3.15,f,false);
 assert.equal(obj('sun-call').visible,true);
 assert.equal(obj('moon-flame').visible,true);
 f.ruin.gate.open=true;
 layer.update(4.15,f,false);assert.equal(obj('passage').visible,true);
}));
test('ART35 HUD replaces the old boss bar only for a new ritual',()=>{
 const canvas=recordingCanvas(),ctx=canvas.getContext(),e=ruinRoomMap(3).enemies[0];
 drawFieldActorIndicators(ctx,e,48,true);assert.equal(canvas.fills.length,0);
 drawFieldActorIndicators(ctx,e,48);assert.ok(canvas.fills.length>0);
});
