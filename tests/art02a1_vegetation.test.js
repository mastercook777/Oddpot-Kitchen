import test from 'node:test';
import assert from 'node:assert/strict';
import {needleCrownData,vegetationKind,vegetationPocketPlan,landscapePlan} from '../src/three_y5d_landscape.js';
test('ART02A.1 needle sprays are deterministic, nondegenerate, tapered and LOD bounded',()=>{
 for(let v=0;v<3;v++)for(const far of [false,true]){
  const d=needleCrownData(v,far);assert.deepEqual(d,needleCrownData(v,far));assert.equal(d.positions.length,(far?6:10)*5*8*3);
  assert.ok(d.positions.every(Number.isFinite));assert.ok(new Set(d.tones).size>=3);assert.ok(d.indices.every(i=>i>=0&&i<d.tones.length));
  for(let j=0;j<d.indices.length;j+=3){const [a,b,c]=d.indices.slice(j,j+3).map(i=>d.positions.slice(i*3,i*3+3));const u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]);assert.ok(Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])>1e-5);}
  const ring=t=>Math.max(...Array.from({length:(far?6:10)*8},(_,i)=>{const j=(t*(far?6:10)*8+i)*3;return Math.hypot(d.positions[j],d.positions[j+2]);}));assert.ok(ring(0)>ring(4)*2.5);
 }
 assert.notDeepEqual(needleCrownData(0),needleCrownData(1));
});
test('ART02A.1 vegetation is position coherent, with protected special biomes and bounded understory',()=>{
 const sites=[{x:1,y:1},{x:2,y:2},{x:8,y:8}],allowed=(x,y)=>x<4&&y>0,p=vegetationPocketPlan(sites,42,allowed);
 assert.deepEqual(p,vegetationPocketPlan(sites,42,allowed));assert.ok(p.length>0&&p.length<=9);
 for(const a of p){assert.ok(allowed(a.x,a.y));assert.ok(sites.every(b=>Math.hypot(a.x-b.x,a.y-b.y)>=.52));}
 let pine=0,same=0;for(let x=0;x<20;x++)for(let y=0;y<20;y++){const k=vegetationKind(42,x,y);if(k==='pine')pine++;if(k===vegetationKind(42,x+.1,y+.1))same++;assert.equal(vegetationKind(42,x,y,'glow'),'broadleaf');}
 assert.ok(pine>10&&pine<200);assert.ok(same>350);
 const field={worldW:12,worldH:16,biome:{zoneId:'herb_path',encounterSeed:42}};assert.deepEqual(landscapePlan(field,'meadow'),landscapePlan(field,'meadow'));
});