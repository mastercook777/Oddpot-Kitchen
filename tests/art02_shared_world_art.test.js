import test from 'node:test';
import assert from 'node:assert/strict';
import {artRockData,leafCrownData} from '../src/three_y5d_landscape.js';
test('ART02 stones are deterministic, grounded, asymmetrical, nondegenerate and bounded',()=>{
 for(let v=0;v<3;v++){
  const d=artRockData(v);assert.deepEqual(d,artRockData(v));assert.equal(d.positions.length,34*3);assert.equal(d.indices.length,64*3);
  assert.ok(d.positions.every(Number.isFinite));assert.ok(d.shades.every(s=>s>=.7&&s<=1.1));
  const y=d.positions.filter((_,i)=>i%3===1);assert.equal(Math.min(...y),-1);assert.ok(Math.max(...y)<.9);
  for(let i=0;i<d.indices.length;i+=3){const pts=d.indices.slice(i,i+3).map(j=>d.positions.slice(j*3,j*3+3));assert.ok(pts.every(p=>p.length===3));const u=pts[1].map((x,j)=>x-pts[0][j]),w=pts[2].map((x,j)=>x-pts[0][j]);assert.ok(Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])>.001);}
 }
 assert.notDeepEqual(artRockData(0),artRockData(1));assert.notDeepEqual(artRockData(1),artRockData(2));
});
test('ART02 shrub reuses a complete independent ART01C branch tuft',()=>{
 const d=leafCrownData(0,true);const a=d.indices.slice(0,17*48);assert.equal(a.length,816);assert.ok(a.every(i=>i<17*14));assert.ok(new Set(d.tones.slice(0,17*14)).size>=3);
});
