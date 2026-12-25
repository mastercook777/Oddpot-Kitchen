import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeT1World} from '../src/three_t1_exterior.js';

test('ART24 title breakfast survives batching, pauses for reduced motion, releases the door and restores framing',()=>{
 const w=makeT1World(T);
 w.resize(390,844);
 const get=name=>w.scene.getObjectByName('art24-'+name);
 w.compactStatic();
 const update=(t,reduced=false)=>w.update(t,0,reduced,{mode:'title',hour:7.2});
 update(0);
 const pan=get('griddle'),cake=get('honeycake'),sails=get('sails'),rest=cake.position.y;
 assert.equal(pan.parent,w.chef.rig.grips[1]);
 assert.ok(pan.visible&&get('flowering-verge').geometry.index.count>0);
 const angle=sails.rotation.z;
 update(1.89);
 assert.ok(cake.position.y>rest+.7&&w.slime.position.y>.5);
 assert.notEqual(angle,sails.rotation.z);
 update(2.58);
 assert.ok(Math.abs(cake.position.y-rest)<.001);
 for(let t=0;t<=8;t+=.1){
  update(t);
  for(const [o,r] of [[w.slime,.36],[w.mushroom,.32]])assert.ok(w.patrolSafe(o.position.x,o.position.z,r));
 }
 update(3,true);
 const pose=[sails.rotation.z,w.chef.root.rotation.y,cake.position.y,w.slime.position.y];
 update(6,true);
 assert.deepEqual([sails.rotation.z,w.chef.root.rotation.y,cake.position.y,w.slime.position.y],pose);
 w.update(7,0,false,{mode:'enter',hour:7.2,progress:.62});
 assert.ok(w.door.rotation.y>.5&&!pan.visible&&w.camera.zoom===1);
 w.update(8,1,false,{mode:'title',hour:20.5});
 assert.ok(pan.visible&&w.moonOrb.visible&&!w.sunOrb.visible);
 assert.ok(w.camera.zoom>1);
});
