import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {newCB3Trial,enterField,buildFieldMap} from '../src/engine.js';
import {startActionField,stepActionField,useFieldSkill} from '../src/field_v04.js';
import {fieldTilePath,hearthCoverStop} from '../src/field_rules_v011a.js';
import {expandFieldMap} from '../src/field_world_v011b1.js';
import {makeTrailLandmark} from '../src/three_art28_landmarks.js';
import {drawHearthCover} from '../src/field_effects_v011e2.js';

const zones={
 herb_path:'wheel',glow_mushroom:'canopy',old_tree_edge:'hollow',forest_garden:'orchard',
 forest_secret:'grotto',spore_gate:'arch',spore_roots:'hollow',hot_spring_shallows:'baths',
 steam_crack:'still',ember_edge:'kiln',steam_lake:'lotus',spring_market:'market',ember_gate:'flue',ember_side:'carts'
};
const side=[[1,0,1,4],[0,1,2,8],[-1,0,4,1],[0,-1,8,2]];
const center=p=>({x:p.x+.5,y:p.y+.5});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const safe=(f,p)=>fieldTilePath(f,f.spawn,p,{avoidHazards:true});
function fresh(){
 const s=newCB3Trial(15742);s.onboarding.enabled=false;s.phase='field';
 s.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure'],active:null};
 assert.ok(enterField(s,'safe'));return s;
}
function map(s,fieldZoneId){
 const route=/^(steam|ember|spring|hot_spring)/.test(fieldZoneId)?'spring_risk':'safe';
 return buildFieldMap({...s,fieldZoneId},route,'mushroom');
}

test('ART28: two real cover groups, open lanes, reachable pickups and a short first objective in all 14 locations',()=>{
 const s=fresh();
 for(const [zone,kind] of Object.entries(zones))for(const seed of [s.seed,181,20261009]){
  const f=map({...s,seed},zone),cells=f.obstacles.filter(o=>o.landmark);
  assert.ok(cells.length>=3&&cells.length<=5,zone);
  assert.ok(f.obstacles.some(o=>o.coverGroup===1));
  assert.equal(cells.filter(o=>o.landmarkOrder===0).length,1);
  for(const o of cells){
   assert.equal(o.landmark,kind);assert.equal(o.coverGroup,0);
   assert.ok(distance(center(o),f.spawn)>=2.5&&distance(center(o),f.bossSpawn)>=2.3);
   assert.ok(o.joins);assert.equal((o.thresholds||0)&o.joins,0);
   for(const [dx,dy,bit,other] of side){
    const x=o.x+dx,y=o.y+dy;
    if(o.joins&bit)assert.ok(cells.some(q=>q.x===x&&q.y===y&&(q.joins&other)));
    if(!(o.thresholds&bit))continue;
    const p=center({x,y});
    assert.ok(safe(f,p).length,zone+' threshold');
    assert.equal(hearthCoverStop(f,p,p),Infinity);
    assert.ok(hearthCoverStop(f,p,center(o))<1);
   }
  }
  assert.ok(safe(f,f.bossSpawn).length);
  for(const n of f.nodes){
   const path=safe(f,center(n));assert.ok(path.length);
   if(n.key==='target')assert.ok(path.length<=12);
  }
  const copy=JSON.parse(JSON.stringify(f));
  assert.equal(expandFieldMap(copy,seed+1,true),copy);
  assert.deepEqual(copy.obstacles,f.obstacles);
 }
});

test('ART28: one static 3D mesh per site, only the mill adds a rotor. Canvas and 3D never change the saved map',()=>{
 const s=fresh(),kinds=new Set();
 for(const [zone,kind] of Object.entries(zones)){
  const f=map(s,zone),before=JSON.stringify(f),parent=new T.Group();
  const landmark=makeTrailLandmark(T,parent,f,.82);
  assert.equal(landmark.kind,kind);kinds.add(kind);
  assert.equal(parent.children.length,kind==='wheel'?2:1);
  const rotor=parent.getObjectByName('mill-paddles');
  landmark.update(1,true);const first=rotor?.rotation.z;
  landmark.update(2,true);assert.equal(rotor?.rotation.z,first);
  landmark.update(3,false);if(rotor)assert.notEqual(rotor.rotation.z,first);
  let faces=0;
  for(const m of landmark.parts){
   for(const data of Object.values(m.geometry.attributes))assert.ok(data.array.every(Number.isFinite));
   faces+=m.geometry.index.count/3;
   m.geometry.dispose();m.material.dispose();
  }
  assert.ok(faces>100&&faces<12000,kind+' geometry '+faces);
  let paths=0,stack=0;
  const c=new Proxy({}, {get:(t,k)=>(...values)=>{
   if(k==='save')stack++;if(k==='restore')stack--;if(k==='beginPath')paths++;
   assert.ok(values.every(Number.isFinite));
  }});
  for(const o of f.obstacles.filter(o=>o.landmark))drawHearthCover(c,o);
  assert.equal(stack,0);assert.ok(paths>20);
  assert.equal(JSON.stringify(f),before);
  for(const o of f.obstacles){delete o.landmark;delete o.landmarkOrder;delete o.thresholds;}
  assert.equal(makeTrailLandmark(T,parent,f,.82),null);
  assert.equal(expandFieldMap(f,12345,true),f);
  assert.ok(!f.obstacles.some(o=>o.landmark));
 }
 assert.equal(kinds.size,13);
});

test('ART28: a bull can hit the new mill and open exactly one counter on the generated map',()=>{
 const s=fresh();
 Object.assign(s.field,map(s,'herb_path'));
 assert.ok(startActionField(s));
 const f=s.field,wall=f.obstacles.find(o=>o.landmarkOrder===0);
 assert.equal(wall.landmark,'wheel');
 const x=wall.x+.5,y=wall.y+.5;
 const bull={id:'test-bull',kind:'boar',x,y:y+3.0,home:{x,y:y+3.0},hp:8,maxHp:8,
  brainVersion:'0.11-B2',groupId:0,warning:0,cooldown:0};
 Object.assign(f,{pos:{x,y:y+1},x,y:y+1,attackCd:999,enemies:[bull]});
 const advance=(axis=0)=>stepActionField(s,axis,0,.05);
 advance();
 assert.ok(bull.ecologyAttack.wall);
 const end=bull.ecologyAttack.end;
 assert.ok(end.y>y+.57&&end.y<y+.65);
 for(let i=0;i<8;i++)advance(-1);
 for(let i=0;i<65&&!bull.stagger;i++)advance();
 assert.equal(f.hp,3);assert.ok(bull.stagger?.open);
 assert.ok(useFieldSkill(s));assert.equal(bull.hp,5);assert.equal(bull.stagger.open,false);
});
