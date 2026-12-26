// v0.11-B1: expand freshly generated 9x11 ecology maps without migrating
// already-running 0.11-A/B0 saves. All simulation entities share tile space.
import {fieldTilePath} from './field_rules_v011a.js?v=hl7';
const seedNext=n=>(Math.imul(1664525,n>>>0)+1013904223)>>>0;
const worldKey=(x,y)=>x+','+y;
const worldTileX=x=>Math.max(1,Math.min(10,Math.round(x*1.29+.2)));
const worldTileY=y=>Math.max(1,Math.min(14,Math.round(y*1.42+.15)));
const worldTilePoint=p=>({x:worldTileX(p.x),y:worldTileY(p.y)});
const worldSpawnPos=p=>({x:Math.min(11.4,worldTileX(Math.floor(p.x))+.5),y:Math.min(15.4,worldTileY(Math.floor(p.y))+.5)});

export function expandFieldMap(source,seed=0,art16=false){
 if(art16&&source&&source.worldVersion!=='0.11-B1'&&source.worldW===9&&source.worldH===11&&source.region!=='cloud')return art16ExpandFieldMap(source,seed);
 if(!source||source.worldVersion==='0.11-B1'||source.worldW!==9||source.worldH!==11)return source;
 const map={...source,worldVersion:'0.11-B1',worldW:12,worldH:16,
  nodes:source.nodes.map(n=>({...n,...worldTilePoint(n)})),
  obstacles:source.obstacles.map(worldTilePoint),hazards:source.hazards.map(worldTilePoint),
  spawn:worldSpawnPos(source.spawn),bossSpawn:worldSpawnPos(source.bossSpawn),
  biome:{...source.biome}};
 map.x=Math.floor(map.spawn.x);map.y=Math.floor(map.spawn.y);
 // Layout variants are not just decoration. Add physical rock/tree clumps while
 // retaining a safe lane from spawn to *each* harvest and boss location.
 const occupied=new Set([...map.nodes,...map.obstacles,...map.hazards,
  {x:Math.floor(map.spawn.x),y:Math.floor(map.spawn.y)},
  {x:Math.floor(map.bossSpawn.x),y:Math.floor(map.bossSpawn.y)}]
  .map(p=>worldKey(p.x,p.y)));
 const entropy=seedNext(seedNext(seed)+seedNext(map.biome.encounterSeed||1));
 const layout=entropy%3;
 const candidates=[];
 for(let y=2;y<=13;y++)for(let x=1;x<=10;x++){
  const k=worldKey(x,y);
  if(occupied.has(k)||Math.hypot(x+.5-map.spawn.x,y+.5-map.spawn.y)<2.1)continue;
  // Two bands/lanes create distinct silhouette and detours; keep central
  // thoroughfare mostly clear so an expanded map does not become a maze.
  const band=layout===0?(x<=4||x>=8):layout===1?(y%4<=1):(x<=3||y<=5);
  if(!band)continue;
  candidates.push({x,y,score:seedNext(entropy+x*383+y*1301)});
 }
 candidates.sort((a,b)=>a.score-b.score);
 const checkpoints=[...map.nodes.map(n=>({x:n.x+.5,y:n.y+.5})),map.bossSpawn];
 let added=0;
 for(const candidate of candidates){
  if(added>=6+layout)break;
  if(map.obstacles.some(o=>Math.hypot(o.x-candidate.x,o.y-candidate.y)<1.15))continue;
  const trial={...map,obstacles:[...map.obstacles,{x:candidate.x,y:candidate.y}]};
  if(checkpoints.some(p=>fieldTilePath(trial,map.spawn,p).length===0))continue;
  // Every checkpoint must stay safely accessible around *static* hazard cells.
  if(checkpoints.some(p=>fieldTilePath(trial,map.spawn,p,{avoidHazards:true}).length===0))continue;
  map.obstacles=trial.obstacles;added++;
 }
 map.biome.layoutVariant=layout;
 map.biome.expanded=true;
 map.scenery=buildFieldScenery(map,entropy);
 return map;
}

export function buildFieldScenery(map,entropy=0){
 const occupied=new Set([...map.obstacles,...map.hazards,...map.nodes].map(p=>worldKey(p.x,p.y)));
 const props=[];
 for(let y=1;y<map.worldH-1;y++)for(let x=0;x<map.worldW;x++){
  const h=seedNext(entropy+x*7357+y*4817);
  if(h%7>2||occupied.has(worldKey(x,y)))continue;
  props.push({x:x+.24+(h%5)*.12,y:y+.25+((h>>>5)%5)*.11,
   kind:(h>>>10)%5,scale:.65+(h%4)*.14});
 }
 return props;
}

export function fieldEnemySpawnCandidates(f,seed,count=4){
 if(!f?.worldVersion||!f.nodes?.length)return [];
 const target=f.nodes.find(n=>n.key==='target')||f.nodes[0];
 const path=fieldTilePath(f,f.spawn,{x:target.x+.5,y:target.y+.5},{avoidHazards:true});
 const blocked=new Set([...f.obstacles,...f.hazards].map(p=>worldKey(p.x,p.y)));
 const chosen=[];
 const random=n=>seedNext(seed+n*7919);
 for(let i=0;i<count;i++){
  const along=path.length?path[Math.min(path.length-1,Math.floor(path.length*(.25+.57*(i+.5)/count)))]:f.bossSpawn;
  const origin={x:Math.floor(along.x),y:Math.floor(along.y)};
  const offsets=[[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,1],[1,-1],[-1,-1],[1,0],[-1,0]];
  const shift=random(i+11)%offsets.length;
  let found=null;
  for(let k=0;k<offsets.length;k++){
   const [dx,dy]=offsets[(shift+k)%offsets.length],x=origin.x+dx,y=origin.y+dy;
   const p={x:x+.5,y:y+.5};
   if(x<1||x>=f.worldW-1||y<1||y>=f.worldH-1||blocked.has(worldKey(x,y)))continue;
   if(Math.hypot(p.x-f.spawn.x,p.y-f.spawn.y)<2.7)continue;
   if(chosen.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<1.7))continue;
   found=p;break;
  }
  if(!found){
   // Never fall back onto a blocked tile: a distant enemy in a wall can be
   // impossible to fight and break a Boss / nearby guarded pickup encounter.
   for(let y=2;y<f.worldH-2&&!found;y++)for(let x=1;x<f.worldW-1;x++){
    const p={x:x+.5,y:y+.5};
    if(!blocked.has(worldKey(x,y))&&Math.hypot(p.x-f.spawn.x,p.y-f.spawn.y)>2.7
       &&chosen.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>1.7)){found=p;break}
   }
  }
  if(found)chosen.push(found);
 }
 return chosen;
}


// ART16: procedural placement in the actual larger tile space, not a scaled
// copy of the old collection clusters. The marker is stored in the biome;
// already-running expeditions keep their original geometry.
const art16Hash=n=>{let h=n>>>0;h=Math.imul(h^(h>>>16),0x21f0aaad);h=Math.imul(h^(h>>>15),0x735a2d97);return (h^(h>>>15))>>>0;};
const art16TileDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// Silhouettes are authored in cells; a gap in a formation is a walkable tile.
// Replace part of the old scatter budget, never pile extra rocks on top.
const HEARTH_FORMATIONS=[
 [[-1,0],[0,0],[1,0]],                    // fallen trunk
 [[-1,0],[0,0],[0,1]],                    // hooked blind corner
 [[-2,0],[-1,0],[1,0],[2,0]],             // centre passage
 [[-1,-1],[-1,0],[1,0],[1,1]]             // staggered channel
];
// The first cell carries the recognisable silhouette. Paired lines are
// openings at floor level, never imaginary walk-through arches. The second
// list is the space a runner needs to get around the corner or across a cut.
const TRAIL_WORKS={
 wheel:[[[0,0],[-1,0],[1,0],[1,-1]],[[0,1],[0,-1],[-2,0],[2,0]]],
 canopy:[[[-1,0],[-1,-1],[1,0],[1,1]],[[0,-1],[0,0],[0,1]]],
 hollow:[[[0,0],[-1,0],[0,-1],[1,-1]],[[0,1],[-1,-1],[1,0]]],
 orchard:[[[0,0],[-1,0],[-1,1],[1,0],[1,1]],[[0,1],[0,2],[-2,1],[2,1]]],
 baths:[[[0,0],[0,-1],[1,-1],[1,-2]],[[0,1],[1,0],[-1,0],[-1,-1]]],
 lotus:[[[-1,0],[-1,-1],[1,-1],[1,0]],[[0,-1],[0,0],[0,1],[0,-2]]],
 still:[[[0,0],[0,-1],[0,1],[1,-1]],[[1,0],[1,1],[-1,0],[-1,1]]],
 kiln:[[[-1,0],[-2,0],[1,0],[2,0]],[[0,-1],[0,0],[0,1]]],
 grotto:[[[-1,-1],[-2,-1],[1,0],[2,0]],[[0,-1],[0,0],[-1,0],[1,-1]]],
 arch:[[[-1,0],[-2,0],[-1,-1],[1,0],[1,-1]],[[0,1],[0,0],[0,-1]]],
 market:[[[0,0],[-1,0],[1,0],[0,-1]],[[-1,-1],[1,-1],[0,1]]],
 flue:[[[-1,0],[-1,1],[1,-1],[1,0],[2,-1]],[[0,1],[0,0],[0,-1]]],
 carts:[[[0,0],[-1,0],[1,-2],[0,-2]],[[0,-1],[-1,-1],[1,-1],[1,0]]]
};
const TRAIL_PLACES={meadow:'wheel',glow:'canopy',roots:'hollow',garden:'orchard',spring:'baths',oasis:'lotus',steam:'still',ember:'kiln'};
const TRAIL_SUBZONES={forest_secret:'grotto',spore_gate:'arch',spring_market:'market',ember_gate:'flue',ember_side:'carts'};
const TRAIL_SIDES=[[1,0,1],[0,1,2],[-1,0,4],[0,-1,8]];

function trailPlacement(map,sites,free,reserved,checkpoints,target,place){
 const [solid,lane]=TRAIL_WORKS[place];
 const {spawn}=map;
 const score=p=>Math.abs(p.x+.5-spawn.x)*.84+Math.abs(p.y+.5-spawn.y+3.84)+p.score/4294967296*1.26;
 const order=[...sites].sort((a,b)=>score(a)-score(b));
 const vacant=(x,y)=>free.has(worldKey(x,y))&&map.obstacles.every(o=>Math.hypot(o.x-x,o.y-y)>1.05);
 const open=(x,y)=>x>=1&&y>=1&&x<map.worldW-1&&y<map.worldH-1&&
  !map.obstacles.some(o=>o.x===x&&o.y===y)&&!map.hazards.some(h=>h.x===x&&h.y===y);
 for(const p of order){
  if(score(p)>6)break;
  const sign=p.score%2?1:-1;
  for(const side of [sign,-sign]){
   const tile=([x,y])=>({x:p.x+x*side,y:p.y+y});
   const cells=solid.map(tile),space=lane.map(tile);
   if(!cells.every(q=>vacant(q.x,q.y))||!space.every(q=>open(q.x,q.y)))continue;
   const trial={...map,obstacles:map.obstacles.concat(cells)};
   const safe=c=>fieldTilePath(trial,spawn,c,{avoidHazards:true}).length;
   if((target&&safe(target)>12)||checkpoints.some(c=>!safe(c))||space.some(c=>!safe(c)))continue;
   for(const c of space)reserved.add(worldKey(c.x,c.y));
   return cells;
  }
 }
 return null;
}
function placeHearthCover(map,sites,entropy,checkpoints,reserved){
 const {style}=map.biome;
 const kind=({glow:'fungus',roots:'fungus',spring:'quartz',oasis:'quartz',steam:'quartz',ember:'cinder'})[style]||'timber';
 const cell=(x,y)=>worldKey(x,y);
 const free=new Set(sites.map(p=>cell(p.x,p.y)));
 const byDistance=(p,a)=>Math.hypot(p.x+.5-a.x,p.y+.5-a.y);
 const guard=map.nodes.find(n=>n.type==='danger')||map.nodes.at(-1);
 const far=guard?{x:guard.x+.5,y:guard.y+.5}:map.bossSpawn;
 const target=checkpoints[map.nodes.findIndex(n=>n.key==='target')];
 const away=p=>map.obstacles.every(o=>art16TileDist(o,p)>1.05);
 const place=TRAIL_SUBZONES[map.biome.zoneId]||TRAIL_PLACES[style];
 let added=0;
 for(let group=0;group<2;group++){
  const anchor=group?far:map.spawn,shape=(entropy+group*3)%4;
  const score=p=>Math.abs(byDistance(p,anchor)-(group?2.6:3.4))+p.score/4294967296*1.7;
  const candidates=[...sites].sort((a,b)=>score(a)-score(b));
  // Keep the established first bull encounter's charge and sidestep intact.
  // In a crowded layout, dress the ordinary safe formation instead.
  const custom=!group&&place&&map.biome.zoneId!=='old_tree_edge'&&
   trailPlacement(map,sites,free,reserved,checkpoints,target,place);
  for(const p of candidates){
   const turn=p.score&1,s=(p.score&2)?1:-1;
   const cells=custom||HEARTH_FORMATIONS[shape].map(([a,b])=>({
    x:p.x+(turn?b*s:a),y:p.y+(turn?a:b*s)
   }));
   const batch=cells.map(o=>({...o,coverKind:kind,coverGroup:group}));
   if(!batch.every(q=>free.has(cell(q.x,q.y))&&!reserved.has(cell(q.x,q.y))&&away(q)))continue;
   // Preserve both entrances to a channel and leave the inner corner open.
   if(!custom&&shape>=2&&(!away(p)||![-1,1].every(d=>free.has(cell(p.x+(turn?d:0),p.y+(turn?0:d))))))continue;
   if(!custom){
    const trial={...map,obstacles:map.obstacles.concat(batch)};
    if(checkpoints.some(c=>!fieldTilePath(trial,map.spawn,c,{avoidHazards:true}).length))continue;
    if(target&&fieldTilePath(trial,map.spawn,target,{avoidHazards:true}).length>12)continue;
   }
   for(const q of batch){
    // Bit mask stores joined ends in E/S/W/N order; the *same* ends
    // extend the projectile collider and connect the rendered pieces.
    q.joins=0;
    for(const [dx,dy,bit] of TRAIL_SIDES)
     if(batch.some(r=>r.x===q.x+dx&&r.y===q.y+dy))q.joins|=bit;
   }
   if(!group&&place){
    for(const [i,q] of batch.entries()){
     q.landmark=place;q.landmarkOrder=i;
    }
    if(custom)batch.sort((a,b)=>a.y-b.y);
   }
   if(!custom&&shape>=2)for(const d of [-1,0,1])reserved.add(cell(p.x+(turn?d:0),p.y+(turn?0:d)));
   map.obstacles.push(...batch);added+=batch.length;break;
  }
 }
 map.biome.hearthCover=kind;
 return added;
}
export function art16ExpandFieldMap(source,seed=0){
 const w=14,h=19,entropy=art16Hash((seed||0)^source.biome.encounterSeed),layout=entropy%4;
 const tile=p=>({x:Math.max(1,Math.min(w-2,Math.round(p.x*1.5+.25))),y:Math.max(1,Math.min(h-2,Math.round(p.y*1.65+.25)))});
 const center=p=>{const q=tile({x:Math.floor(p.x),y:Math.floor(p.y)});return {x:q.x+.5,y:q.y+.5};};
 const map={...source,worldVersion:'0.11-B1',worldW:w,worldH:h,
  nodes:[],obstacles:source.obstacles.map(tile),hazards:source.hazards.map(tile),spawn:center(source.spawn),bossSpawn:center(source.bossSpawn),
  biome:{...source.biome,layoutVariant:layout,expanded:true,generation:'art16'}};
 map.x=Math.floor(map.spawn.x);map.y=Math.floor(map.spawn.y);
 const occupied=new Set([...map.obstacles,...map.hazards,map.spawn,map.bossSpawn].map(p=>worldKey(Math.floor(p.x),Math.floor(p.y))));
 const sites=[];
 for(let y=1;y<h-2;y++)for(let x=1;x<w-1;x++){
  const p={x,y},c={x:x+.5,y:y+.5};
  if(occupied.has(worldKey(x,y))||art16TileDist(c,map.spawn)<3.2||art16TileDist(c,map.bossSpawn)<2.4)continue;
  const steps=fieldTilePath(map,map.spawn,c,{avoidHazards:true}).length-1;
  if(steps<0)continue;
  sites.push({...p,steps,noise:art16Hash(entropy+x*37819+y*91771)/4294967296});
 }
 // Target is reachable within a short walk; later pockets spread across
 // the map, with seeded preferences rather than always using the far corners.
 const ordered=source.nodes.slice().sort((a,b)=>Number(b.key==='target')-Number(a.key==='target'));
 for(const [i,node] of ordered.entries()){
  const isTarget=node.key==='target';
  const choices=sites.filter(p=>!occupied.has(worldKey(p.x,p.y))&&map.nodes.every(q=>art16TileDist(p,q)>=2.6)&&(!isTarget||(p.steps>=4&&p.steps<=10)));
  const score=p=>isTarget?p.noise:(Math.min(6,Math.min(...map.nodes.map(q=>art16TileDist(p,q))))*.24+p.noise*1.3);
  choices.sort((a,b)=>score(b)-score(a));
  const p=choices[0];
  if(!p)return expandFieldMap(source,seed,false);
  map.nodes.push({...node,x:p.x,y:p.y});occupied.add(worldKey(p.x,p.y));
 }
 const candidates=[],coverSites=[];
 for(let y=2;y<h-2;y++)for(let x=1;x<w-1;x++){
  const c={x:x+.5,y:y+.5};
  if(occupied.has(worldKey(x,y))||art16TileDist(c,map.spawn)<2.5||art16TileDist(c,map.bossSpawn)<2.3)continue;
  if(map.nodes.some(n=>art16TileDist(n,{x,y})<1.4))continue;
  const pattern=layout===0?(x<=4||x>=10):layout===1?(y%6<=2):layout===2?(x<=4&&y<11||x>=8&&y>7):(Math.abs(x-(w/2+Math.sin(y*.5)*2.8))<2.4);
  const site={x,y,score:art16Hash(entropy+x*33113+y*19391+17)};
  coverSites.push(site);
  if(pattern)candidates.push(site);
 }
 candidates.sort((a,b)=>a.score-b.score);
 const checkpoints=[...map.nodes.map(n=>({x:n.x+.5,y:n.y+.5})),map.bossSpawn],target=map.nodes.find(n=>n.key==='target');
 const reserved=new Set();
 let added=placeHearthCover(map,coverSites,entropy,checkpoints,reserved);
 if(map.obstacles.some(o=>o.landmark))map.biome.landmarkVersion=1;
 for(const p of candidates){
  if(added>=9+layout)break;
  if(reserved.has(worldKey(p.x,p.y)))continue;
  if(map.obstacles.some(o=>art16TileDist(o,p)<1.05))continue;
  const trial={...map,obstacles:[...map.obstacles,{x:p.x,y:p.y}]};
  if(checkpoints.some(c=>!fieldTilePath(trial,map.spawn,c,{avoidHazards:true}).length))continue;
  if(target&&fieldTilePath(trial,map.spawn,{x:target.x+.5,y:target.y+.5},{avoidHazards:true}).length>12)continue;
  map.obstacles=trial.obstacles;added++;
 }
 // Mark the sheltered bend or central cut, leaving the open approaches bare.
 // A later encounter node can sit on a plank without closing the lane.
 const thresholds=new Set();
 for(const o of map.obstacles)if(o.landmark)for(const [dx,dy,bit] of TRAIL_SIDES){
  const key=worldKey(o.x+dx,o.y+dy);
  if(!reserved.has(key)||occupied.has(key)||thresholds.has(key))continue;
  const walls=map.obstacles.filter(q=>q.landmark&&Math.abs(q.x-o.x-dx)+Math.abs(q.y-o.y-dy)===1);
  if(walls.length<2&&!(o.landmark==='wheel'&&o.landmarkOrder===0&&dy===1))continue;
  thresholds.add(key);o.thresholds=(o.thresholds||0)|bit;
 }
 // Visual ground cover follows coherent patches rather than a uniform spray.
 const phase=entropy/4294967296*Math.PI*2;
 map.scenery=buildFieldScenery(map,entropy).filter(p=>!thresholds.has(worldKey(Math.floor(p.x),Math.floor(p.y)))&&
  Math.sin(p.x*.83+p.y*.46+phase)+.65*Math.cos(p.y*.77-p.x*.32-phase)>-.38);
 return map;
}
