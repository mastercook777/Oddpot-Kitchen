// v0.11-B0: give each three-segment expedition one *discoverable* old traveler
// until v0.11-C delivers the rare merchants and dedicated ingredients.
// The fixed plan is persisted inside the current field state. No rewards here.
import {fieldTilePath} from './field_rules_v011a.js';

const mix=n=>(Math.imul(1664525,n>>>0)+1013904223)>>>0;
export function makeFieldEncounterPlan(s,route){
 const hot=String(route).startsWith('spring'),region=hot?'spring':'forest';
 const entropy=mix((s.seed||20261009)+s.cycle*1009+s.day*139+(hot?104729:0));
 return {segment:2+(entropy%2),eventId:'traveler-'+s.cycle+'-'+s.day+'-'+region,
  kind:'legacy_traveler',region};
}

const key=(x,y)=>x+','+y;
export function insertPlannedFieldEncounter(map,plan,segment){
 if(plan?.version==='0.11-C'){for(const e of plan.encounters||[])insertPlannedFieldEncounter(map,e,segment);return map;}
 if(!plan||plan.segment!==segment||!map||!Array.isArray(map.nodes))return map;
 if(map.nodes.some(n=>n.key===plan.eventId))return map; // idempotent reload
 const target=map.nodes.find(n=>n.key==='target');
 if(!target)return map;
 const path=fieldTilePath(map,map.spawn,{x:target.x+.5,y:target.y+.5},{avoidHazards:true});
 if(path.length<3)return map;
 if(map.biome?.generation==='art16'&&plan.art16Discovery&&plan.kind==='ecology'&&art16InsertDiscovery(map,plan,path))return map;
 const excluded=new Set([
   ...map.nodes.map(n=>key(n.x,n.y)),
   ...map.obstacles.map(n=>key(n.x,n.y)),
   ...map.hazards.map(n=>key(n.x,n.y)),
   key(Math.floor(map.spawn.x),Math.floor(map.spawn.y)),
   key(Math.floor(map.bossSpawn.x),Math.floor(map.bossSpawn.y))
 ]);
 // Prefer a middle step *on the visible real route* to the mandatory target.
 // Keep the NPC spatially separate from pickup collision and hazard effects.
 let candidates=path.slice(1,-1).map((p,i)=>({x:Math.floor(p.x),y:Math.floor(p.y),i}))
  .filter(p=>!excluded.has(key(p.x,p.y)));
 if(map.biome?.generation==='art16'){const spaced=candidates.filter(p=>map.nodes.every(n=>Math.hypot(n.x-p.x,n.y-p.y)>=1.8));if(spaced.length)candidates=spaced;}
 if(!candidates.length)return map;
 const middle=(path.length-1)/2;
 candidates.sort((a,b)=>Math.abs(a.i+1-middle)-Math.abs(b.i+1-middle));
 const where=candidates[0];
 map.nodes.push({key:plan.eventId,eventId:plan.eventId,kind:plan.kind,region:plan.region,
  ...(plan.offer?{offer:structuredClone(plan.offer),status:'available'}:{}),
  id:plan.region==='spring'?'potato':'mushroom',type:'event',
  x:where.x,y:where.y,n:1,claimed:false});
 return map;
}


// New optional ecology discoveries occupy their own side pocket. If possible,
// convert an existing common harvest into the event, keeping observe yield.
function art16InsertDiscovery(map,plan,path){
 const spare=map.nodes.filter(n=>n.key!=='target'&&n.type==='gather'&&!n.claimed).sort((a,b)=>a.n-b.n)[0];
 const remaining=map.nodes.filter(n=>n!==spare);
 const occupied=new Set([...remaining,...map.obstacles,...map.hazards].map(p=>key(p.x,p.y)));
 const candidates=[],seed=map.biome.encounterSeed||1;
 for(let y=1;y<map.worldH-1;y++)for(let x=1;x<map.worldW-1;x++){
  if(occupied.has(key(x,y)))continue;
  const p={x:x+.5,y:y+.5},dist=q=>Math.hypot(p.x-q.x,p.y-q.y);
  if(dist(map.spawn)<4||dist(map.bossSpawn)<2.5||remaining.some(n=>Math.hypot(x-n.x,y-n.y)<2.6))continue;
  const side=Math.min(...path.map(dist));if(side<2.6)continue;
  const steps=fieldTilePath(map,map.spawn,p,{avoidHazards:true}).length-1;
  if(steps<5||steps>18)continue;
  candidates.push({x,y,score:mix(seed+x*7919+y*104729)/4294967296+Math.min(side,6)*.07});
 }
 candidates.sort((a,b)=>b.score-a.score);const p=candidates[0];if(!p)return false;
 const offer=spare?{coins:0,cost:{},gain:{[spare.id]:spare.n}}:structuredClone(plan.offer);
 const id=Object.keys(offer.gain)[0];
 if(spare)map.nodes=remaining;
 map.nodes.push({key:plan.eventId,eventId:plan.eventId,kind:'ecology',region:plan.region,offer,status:'available',id,type:'event',x:p.x,y:p.y,n:1,claimed:false,art16Discovery:true});
 return true;
}
