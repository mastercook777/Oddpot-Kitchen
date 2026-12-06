import test from 'node:test';
import assert from 'node:assert/strict';
import {leafCrownData} from '../src/three_y5d_landscape.js';
test('ART01B folded leaf geometry deterministic, independent, bounded and nondegenerate',()=>{
 for(let v=0;v<3;v++)for(const far of [false,true]){
  const d=leafCrownData(v,far);
  assert.deepEqual(d,leafCrownData(v,far));
  assert.equal(d.leafCount,far?102:132);
  assert.equal(d.positions.length,d.leafCount*42);
  assert.equal(d.indices.length,d.leafCount*48);
  assert.equal(d.tones.length,d.leafCount*14);
  assert.ok(new Set(d.tones).size>=3);
  assert.ok(d.positions.every(Number.isFinite));
  for(let j=0;j<d.positions.length;j+=3)assert.ok(Math.hypot(...d.positions.slice(j,j+3))<1.45);
  for(let i=0;i<d.indices.length;i+=3){
   const [a,b,c]=d.indices.slice(i,i+3);
   assert.ok(a>=0&&b>=0&&c>=0&&a<d.tones.length&&b<d.tones.length&&c<d.tones.length);
   assert.equal(Math.floor(a/14),Math.floor(b/14));assert.equal(Math.floor(a/14),Math.floor(c/14));
   const p=d.positions.slice(a*3,a*3+3),q=d.positions.slice(b*3,b*3+3),r=d.positions.slice(c*3,c*3+3);
   const u=q.map((x,j)=>x-p[j]),w=r.map((x,j)=>x-p[j]);
   assert.ok(Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])>.0001);
  }
  for(let i=0;i<d.tones.length;i+=14){assert.ok(d.shades[i+2]>d.shades[i+1]);assert.ok(d.shades[i+5]>d.shades[i+4]);}
 }
 assert.notDeepEqual(leafCrownData(0),leafCrownData(1));
});
