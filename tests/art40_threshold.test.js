import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeT1World} from '../src/three_t1_exterior.js';

function lightCount(scene){
 let n=0;
 scene.traverseVisible(o=>{if(o.isLight)n++});
 return n;
}

test('ART40 follows the cook from the exact title framing through the open arch to a full portrait frame',()=>{
 const w=makeT1World(T),{scene,camera,chef,door}=w;
 w.compactStatic();
 for(const [width,height] of [[320,780],[390,844],[520,832]]){
  w.resize(width,height);
  w.update(2,0,false,{mode:'title'});
  const origin=camera.position.clone(),rotation=camera.quaternion.clone(),lights=lightCount(scene);
  const insideCanvas={width,height};
  const frame=p=>w.update(2+p*3.25,0,false,{mode:'enter',progress:p,followInside:true,insideCanvas:p<.3?null:insideCanvas});
  frame(0);
  assert.ok(camera.position.distanceTo(origin)<1e-10&&camera.quaternion.angleTo(rotation)<1e-6);
  const pane=scene.getObjectByName('art40-threshold'),{room,reveal}=pane.material.uniforms;
  assert.ok(pane.visible&&pane.position.z<door.position.z&&!pane.material.toneMapped);
  assert.equal(room.value,null);
  let zoom=camera.zoom,doorAngle=0;
  for(let i=1;i<=100;i++){
   frame(i/100);
   assert.ok(camera.zoom>=zoom&&door.rotation.y>=doorAngle);
   zoom=camera.zoom;doorAngle=door.rotation.y;
   assert.ok(new T.Vector3(0,-1,-1).unproject(camera).y>0,'bottom rays start above ground');
   assert.ok(!(chef.root.visible&&reveal.value>0),'the two cooks never overlap');
   if(i===60)assert.ok(chef.root.visible&&doorAngle>Math.PI/2);
   if([12,42,70,98].includes(i))assert.equal(lightCount(scene),lights);
  }
  assert.ok(doorAngle>Math.PI/2&&!chef.root.visible);
  assert.equal(reveal.value,1);
  assert.equal(room.value.image,insideCanvas);
  assert.equal(room.value.colorSpace,T.SRGBColorSpace);
  assert.ok(camera.position.distanceTo(origin)>40&&camera.zoom>10);
  assert.ok(camera.getWorldDirection(new T.Vector3()).z<-.9999);
  for(const u of [-1,1])for(const v of [-1,1]){
   const point=new T.Vector3(u,v,0).unproject(camera);
   assert.ok(point.x>-.28&&point.x<.47&&point.y>.36&&point.y<1.66,'all corners clear the awning, produce, jambs and sill');
  }
  const texture=room.value,version=texture.version;
  let disposed=false;
  texture.addEventListener('dispose',()=>{disposed=true});
  frame(1);
  assert.equal(room.value,texture);
  assert.equal(texture.version,version);
  w.update(6,0,false,{mode:'title'});
  assert.ok(disposed&&!pane.visible&&room.value===null);
  assert.ok(camera.position.distanceTo(origin)<1e-10&&camera.quaternion.angleTo(rotation)<1e-6);
  assert.equal(door.rotation.y,0);
 }
});

test('ART40 leaves the normal, reduced-motion and daily T1 paths intact, including a mid-shot cancellation',()=>{
 const w=makeT1World(T);
 w.resize(390,844);
 const present=(mode,followInside,reduced=false,progress=1)=>w.update(1,0,reduced,{mode,progress,followInside});
 present('title',true);
 present('enter',undefined);
 const base=w.camera.position.clone(),rotation=w.camera.quaternion.clone();
 assert.equal(w.scene.getObjectByName('art40-threshold'),undefined);
 present('enter',true,false,.7);
 const pane=w.scene.getObjectByName('art40-threshold');
 assert.ok(pane.visible&&w.door.rotation.y>1&&w.camera.zoom>1);
 assert.equal(pane.material.uniforms.reveal.value,0);
 for(const [mode,follow,reduced] of [['enter',true,true],['enter',false],['enter',1],['depart',true],['noon',true],['dusk',true],['dawn',true]]){
  present(mode,follow,reduced);
  assert.ok(!pane.visible&&w.door.rotation.y===0&&w.camera.zoom===1);
  assert.ok(w.camera.position.distanceTo(base)<1e-10&&w.camera.quaternion.angleTo(rotation)<1e-6);
 }
});
