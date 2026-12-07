import test from 'node:test';
import assert from 'node:assert/strict';
import {generateBiomeMap,getFieldBiome} from '../src/field_biomes_v081.js';
import {expandFieldMap} from '../src/field_world_v011b1.js';
import {fieldTilePath} from '../src/field_rules_v011a.js';
import {createEcologyEnemies,stepEcologyEnemy,ecologyChargeEnd} from '../src/field_ecology_v011b2.js';
import {makeSpecialEncounterPlan,previewSpecialEncounter} from '../src/field_encounters_v011c.js';
import {insertPlannedFieldEncounter} from '../src/field_encounter_plan_v011b.js';
import {fieldTelegraphs3D} from '../src/three_y3c_fx.js';
import {newCB3Trial,enterField,completeFieldSegment,chooseFieldBranch} from '../src/engine.js';
import {startActionField} from '../src/field_v04.js';

const zones=[['herb_path','safe'],['glow_mushroom','safe'],['old_tree_edge','risk'],['forest_garden','safe'],['hot_spring_shallows','spring_safe'],['steam_crack','spring_risk'],['ember_edge','spring_risk'],['steam_lake','spring_safe']];
const center=p=>({x:p.x+.5,y:p.y+.5});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const path=(f,p)=>fieldTilePath(f,f.spawn,p,{avoidHazards:true});
const supply=f=>f.nodes.filter(n=>n.type!=='event').reduce((n,p)=>n+p.n,0);
test('ART16: seeded expanded ecology, separated deposits, viable routes and distinct threat territories',()=>{
 for(const [zone,route] of zones){
  const layouts=new Set();
  for(let i=1;i<=16;i++){
   const s={seed:20261009+101*i,day:2,cycle:1,cb3Trial:true,fieldZoneId:zone};
   const old=generateBiomeMap(s,route,getFieldBiome(zone,route).primary);
   const f=expandFieldMap(old,s.seed,true);
   assert.equal(f.worldW,14);assert.equal(f.worldH,19);assert.equal(f.biome.generation,'art16');
   assert.equal(supply(f),supply(old));
   assert.deepEqual(f,expandFieldMap(old,s.seed,true));assert.equal(expandFieldMap(f,s.seed,true),f);
   assert.ok(path(f,f.bossSpawn).length);
   for(let j=0;j<f.nodes.length;j++){
    assert.ok(path(f,center(f.nodes[j])).length);
    for(let k=j+1;k<f.nodes.length;k++)assert.ok(dist(f.nodes[j],f.nodes[k])>=2.6);
   }
   const targetPath=path(f,center(f.nodes.find(n=>n.key==='target')));
   assert.ok(targetPath.length<=12);
   const plan=makeSpecialEncounterPlan(s,route),discovery=plan.encounters.find(n=>n.kind==='ecology');
   assert.ok(discovery);
   const before=supply(f);insertPlannedFieldEncounter(f,discovery,discovery.segment);
   const node=f.nodes.find(n=>n.art16Discovery);
   assert.ok(node);assert.ok(path(f,center(node)).length);
   assert.ok(targetPath.every(p=>dist(p,center(node))>=2.6));
   assert.ok(supply(f)+Object.values(node.offer.gain).reduce((a,b)=>a+b,0)<=before+1);
   const once=JSON.stringify(f);insertPlannedFieldEncounter(f,discovery,discovery.segment);assert.equal(JSON.stringify(f),once);
   const state={coins:100,ledger:[],field:{...f,hp:3,bag:{},capacity:8}};
   assert.ok(previewSpecialEncounter(state,node,'observe').ok);
   assert.equal(previewSpecialEncounter(state,node,'forage').hp,1);
   const risk=/risk/.test(route),field={...f,route,segmentIndex:2};
   const enemies=createEcologyEnemies(field,s.seed);assert.ok(enemies.length>=2);
   assert.deepEqual(enemies,createEcologyEnemies(field,s.seed));
   assert.equal(enemies.filter(e=>e.art16Leader).length,risk?1:0);
   for(let j=0;j<enemies.length;j++){
    const e=enemies[j];assert.ok(path(f,e).length);
    if(!risk)assert.ok(targetPath.every(p=>dist(p,e)>=4.4));
    for(let k=j+1;k<enemies.length;k++)assert.ok(dist(e,enemies[k])>=1.7);
   }
   const guard=f.nodes.find(n=>n.type==='danger'||n.type==='combat');
   if(risk&&guard)assert.ok(enemies.some(e=>dist(e,center(guard))<=3));
   layouts.add(JSON.stringify(f.nodes.map(n=>[n.x,n.y])));
  }
  assert.ok(layouts.size>=14,zone+' varies across seeds');
 }
});
test('ART16 leader uses real three-lane telegraph and three projectiles, boar retains collision limits',()=>{
 const f={worldW:14,worldH:19,pos:{x:5.5,y:7.5},obstacles:[],projectiles:[],enemies:[],elapsed:0,finished:false};
 const e={id:'leader',kind:'sporeling',x:5.5,y:5.5,hp:2,maxHp:2,home:{x:5.5,y:5.5},brainVersion:'0.11-B2',groupId:0,cooldown:0,art16Leader:true};f.enemies=[e];
 const cb={blocked:()=>false,hurt(){}};
 stepEcologyEnemy(f,e,0,true,cb);assert.equal(e.ecologyAttack.kind,'art16_fan');
 assert.equal(fieldTelegraphs3D(f).filter(t=>t.kind==='aim').length,3);
 stepEcologyEnemy(f,e,1,true,cb);assert.equal(f.projectiles.length,3);
 const boar={x:4.5,y:4.5,art16Leader:true};const aim={x:4.5,y:8.5};
 assert.ok(dist(boar,ecologyChargeEnd(f,boar,aim,()=>false))>1.8);
 assert.ok(ecologyChargeEnd(f,boar,aim,(_f,p)=>p.y>5.5).y<=5.5);
});
test('ART16 real CB3 departure, save resume and three-segment branch preserve plan',()=>{
 const s=newCB3Trial(15742);s.onboarding.enabled=false;s.phase='field';
 s.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure'],active:null};
 assert.ok(enterField(s,'safe'));const plan=structuredClone(s.field.encounterPlan);
 for(let i=1;i<=3;i++){
  assert.equal(s.field.worldW,14);assert.equal(s.field.worldH,19);assert.ok(startActionField(s));
  const saved=JSON.parse(JSON.stringify(s));assert.equal(startActionField(saved),false);assert.deepEqual(saved,s);
  if(i<3){s.field.nodes.find(n=>n.key==='target').claimed=true;assert.ok(completeFieldSegment(s));assert.ok(chooseFieldBranch(s,s.field.choices[0].choiceId));assert.deepEqual(s.field.encounterPlan,plan);}
 }
});
