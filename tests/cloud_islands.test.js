import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,completeFieldSegment,settleField} from '../src/engine.js';
import {fieldTilePath,hearthCoverStop} from '../src/field_rules_v011a.js';
import {portAtlas,portCourse,crossWind} from '../src/cloud_voyage.js';
import {leeForecast} from '../src/cloud_navigation.js';
import {cloudBanks,cloudBeds,coastOutline,windHeight} from '../src/cloud_islands.js';
import {portDeckModel} from '../src/three_cloud_voyage.js';
import {stepActionField} from '../src/field_v04.js';
import {start,head,harvest,stepPad,touch,fight,chamber,reload} from './helpers/cloud_voyage.js';
import * as T from '../vendor/three-r170.module.min.js';

function boat(route,seed=42){
 const s=newCB3Trial(seed);
 s.phase='field';s.activeWorld='cloud';
 s.cloudProgress={harbor:1,flags:{risk:true,ruins:true},charts:[],stars:1,localCrew:true,explored:true};
 start(s,route);
 return s;
}

function coverCheck(f){
 const beds=cloudBeds(f);
 assert.equal(beds.flatMap(b=>b.tiles).length,f.obstacles.filter(o=>o.coverKind).length);
 for(const o of f.obstacles.filter(o=>o.coverKind)){
  assert.ok(hearthCoverStop(f,{x:o.x-.2,y:o.y+.5},{x:o.x+1.2,y:o.y+.5})<1);
  const joins=[[1,0,1],[0,1,2],[-1,0,4],[0,-1,8]].reduce((a,[dx,dy,bit])=>
   a+(f.obstacles.some(p=>p.x===o.x+dx&&p.y===o.y+dy&&p.coverKind)?bit:0),0);
  assert.equal(o.joins,joins);
 }
 for(const p of [...f.nodes,...f.voyage.levers,...(f.voyage.shelters||[]),...(f.voyage.bonus?[f.voyage.bonus]:[])]){
  assert.ok(fieldTilePath(f,f.spawn,p).length,f.zoneId+' '+(p.key||p.label));
 }
}
function modelCheck(f){
 const root=new T.Group(),snapshot=JSON.stringify(f),scene=portDeckModel(T,root,f,.82);
 try{
  const surface=root.getObjectByName('cloud-cliff-top');
  assert.ok(surface?.isMesh&&surface.geometry.index.count>30);
  const animate=t=>{
   scene.update(t,f,true);
   const parts=root.children.filter(o=>o.isInstancedMesh);
   for(const o of parts)assert.ok(o.instanceMatrix.array.every(Number.isFinite));
   return parts.filter(o=>o.name.includes('motion')).map(o=>[...o.instanceMatrix.array]);
  };
  assert.deepEqual(animate(0),animate(2.7),'reduced motion freezes the wind');
  assert.equal(JSON.stringify(f),snapshot);
 }finally{for(const item of scene.resources)item.dispose();}
}

test('fourteen asymmetric banks keep all daily cargo, levers and downwind supplies on the playable shore',()=>{
 const edges=new Set();
 for(const {id} of portAtlas()){
  const map=portCourse({seed:42,day:1,cycle:1},id);
  assert.deepEqual([map.worldW,map.worldH],[15,19]);
  edges.add(JSON.stringify(coastOutline(cloudBanks(map))));
  for(let seed=1;seed<=12;seed++)coverCheck(portCourse({seed,day:2,cycle:4},id));
  assert.ok((map.voyage.bonus.x-map.spawn.x)*map.voyage.wind<0);
  modelCheck(map);
 }
 assert.equal(edges.size,14);
});

test('the sail changes travel and shots on the same curved wind lane once, survives load and never duplicates the windfall',()=>{
 let s=boat('cloud_safe');
 const sample=()=>{
  const f=s.field,shot={x:4.42,y:windHeight(f,4.42),vx:0};
  const on={...f,moving:true,pos:{...shot},projectiles:[shot]};
  let dx=0;
  crossWind(on,.05,(_,x)=>{dx=x;});
  assert.equal(Math.sign(dx),Math.sign(shot.vx));
  assert.ok(dx);
  return dx;
 };
 const before=sample();
 stepPad(s,s.field.voyage.levers[0]);s=reload(s);
 assert.equal(sample(),-before);
 const pos=s.field.spawn;
 touch(s,pos,()=>s.field.pos.y>pos.y-.64);
 touch(s,s.field.voyage.levers[0],()=>s.field.voyage.sign===1);
 assert.equal(sample(),before);
 assert.equal(s.field.nodes.filter(n=>n.key==='windfall').length,1);
});

test('a CLOUD01 active bank keeps its original pickup and wind, then enters a new bank with the same cargo',()=>{
 let s=boat('cloud_safe');
 // Legacy slice: no terrain generation, no windRow, ungrouped old obstacles.
 const f=s.field;
 delete f.biome.generation;
 Object.assign(f,{worldW:11,worldH:13,pos:{x:5.5,y:11.5},spawn:{x:5.5,y:11.5},x:5.5,y:11.5,
  obstacles:[{x:2,y:2},{x:3,y:2},{x:7,y:4},{x:7,y:5},{x:4,y:8},{x:5,y:8},{x:2,y:10},{x:8,y:11}],
  enemies:[],nodes:[{key:'target',id:'cloud_rice',n:2,x:4.5,y:9.5,type:'gather',claimed:false}],
  voyage:{tower:false,history:[],wind:1,sign:-1,levers:[{label:'转帆',role:'turn',x:2.5,y:9.5}]}});
 s=reload(s);
 assert.equal(s.field.worldW,11);
 assert.equal(windHeight(s.field,2),6.5);assert.equal(s.field.voyage.sign,-1);
 modelCheck(s.field);harvest(s);head(s,1);
 assert.equal(s.field.worldW,15);assert.equal(s.field.bag.cloud_rice,2);
 assert.equal(s.field.zoneId,'canal');assert.ok(settleField(s));
 assert.deepEqual(s.cloudProgress.charts,['terrace']);
});

test('the tower uses individually routed chambers, recoverable sails and a real two-stage guard',()=>{
 let s=boat('cloud_ruins');
 const rooms=new Set(),paths=new Set();
 function inspect(){
  const f=s.field;
  coverCheck(f);modelCheck(f);rooms.add(f.zoneId);
  if(f.voyage.order)paths.add(JSON.stringify(f.voyage.levers.slice(0,3).map(p=>[p.x,p.y])));
 }
 inspect();
 for(const i of [2,1,0]){
  stepPad(s,s.field.voyage.levers[i]);
  for(let j=0;j<3;j++){inspect();chamber(s);}
 }
 stepPad(s,s.field.voyage.levers.find(p=>p.to==='balcony'));inspect();chamber(s);inspect();
 assert.equal(rooms.size,12);assert.ok(paths.size>=8);
 const doomed=reload(s);
 for(let j=0;j<29;j++)stepActionField(doomed,0,-1,.05);
 for(let j=0;j<1800&&doomed.phase==='field';j++)stepActionField(doomed,0,0,.05);
 assert.equal(doomed.field.reason,'faint');
 assert.equal(reload(doomed).cloudProgress.relays.length,10);
 assert.ok(!doomed.cloudProgress.beacon);
 stepPad(s,s.field.voyage.levers[0]);s=reload(s);
 touch(s,s.field.enemies[0],()=>s.field.voyage.shield===2);s=reload(s);
 assert.equal(s.field.enemies[0].hp,8);
 fight(s);assert.ok(completeFieldSegment(s));assert.ok(s.cloudProgress.beacon);
});

test('the pilot’s two windbreaks interrupt committed attacks once each across all four dangerous landings',()=>{
 for(let i=0;i<4;i++){
  let s=boat('cloud_risk');
  assert.equal(s.field.voyage.shelters,undefined);
  harvest(s);head(s,i>>1);harvest(s);head(s,i%2);harvest(s);
  const f=s.field,boss=f.enemies.find(e=>e.isBoss),lamps=f.voyage.shelters;
  assert.equal(lamps.length,2);assert.ok(lamps.every(p=>!p.spent));
  touch(s,{x:7.5,y:5.5},()=>boss.bossAttack?.kind==='wall');
  const lanes=leeForecast(f,boss);
  assert.equal(lanes.length,5);assert.ok(lanes.every(p=>p.radius===.38&&Number.isFinite(p.end.x)));
  touch(s,lamps[0],()=>lamps[0].spent);
  assert.equal(boss.warning,0);assert.equal(boss.bossAttack,null);assert.equal(f.skillCd,0);
  assert.ok(boss.stagger.ttl>1.75);assert.ok(!lamps[1].spent);
  s=reload(s);
  const [first,second]=s.field.voyage.shelters;
  assert.ok(first.spent);assert.ok(!second.spent);
  touch(s,second,()=>second.spent);
  assert.equal(s.field.enemies.find(e=>e.isBoss).bossAttack,null);
  assert.equal(s.field.skillCd,0);
  fight(s);
  assert.ok(completeFieldSegment(s));assert.ok(s.cloudProgress.gust);
 }
});
