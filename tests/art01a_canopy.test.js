import test from 'node:test';
import assert from 'node:assert/strict';
import {organicCanopySample, landscapeSample} from '../src/three_y5d_landscape.js';

test('ART01-A shared canopy is deterministic, finite and bounded',()=>{
 for(let v=0;v<3;v++)for(let k=0;k<=24;k++)for(let j=0;j<=36;j++){
  const a=2*Math.PI*j/36,b=Math.PI*k/24,x=Math.sin(b)*Math.cos(a),y=Math.cos(b),z=Math.sin(b)*Math.sin(a);
  const p=organicCanopySample(x,y,z,v);
  assert.deepEqual(p,organicCanopySample(x,y,z,v));
  for(const n of Object.values(p))assert.ok(Number.isFinite(n));
  assert.ok(Math.hypot(p.x,p.y,p.z)>.65&&Math.hypot(p.x,p.y,p.z)<1.5);
  assert.ok(p.shade>=.63&&p.shade<=1.04);
 }
});
test('ART01-A canopy seam is continuous and silhouettes differ',()=>{
 for(let v=0;v<3;v++)for(let k=0;k<=24;k++){
  const b=Math.PI*k/24,x=Math.sin(b),y=Math.cos(b);
  const p=organicCanopySample(x,y,0,v),q=organicCanopySample(x,y,-1e-12,v);
  assert.ok(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<1e-8);
 }
 assert.notDeepEqual(organicCanopySample(1,0,0,0),organicCanopySample(1,0,0,1));
});
test('ART01-A traversable meadow stays flat including path',()=>{
 const f={worldW:9,worldH:11,biome:{zoneId:'herb_path',encounterSeed:42}};
 for(let x=0;x<=9;x+=.5)for(let y=0;y<=11;y+=.5)assert.equal(landscapeSample(f,'meadow',x,y,[{x:1,y:1},{x:6,y:8}]).height,0);
});
