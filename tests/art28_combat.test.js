import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,enterField} from '../src/engine.js';
import {startActionField,stepActionField,useFieldSkill} from '../src/field_v04.js';
import {drawEcologyWarning} from '../src/field_ecology_v011b2.js';
import {fieldTelegraphs3D,fieldFx3D} from '../src/three_y3c_fx.js';
import {hearthEnemyPose} from '../src/three_y3b_feedback.js';
import {hearthEncounterPose} from '../src/three_y3d_pose.js';

function departure(day=1){
 const s=newCB3Trial(20261009);
 s.day=day;s.onboarding.enabled=false;s.phase='field';
 s.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure'],active:null};
 assert.ok(enterField(s,'risk'));assert.ok(startActionField(s));
 return s;
}
function step(s,n=1,x=0,y=0,dt=.05){
 for(let i=0;i<n;i++)stepActionField(s,x,y,dt);
}
const mob=(kind,x,y)=>({kind,id:kind,x,y,hp:8,maxHp:8,cooldown:0,home:{x,y},brainVersion:'0.11-B2',
 groupId:0,warning:0,patrolSide:1});
function scene(kind,day){
 const s=departure(day),f=s.field,y=5.5;
 const e=mob(kind,kind==='chicken'?4.45:3.6,y);
 Object.assign(f,{x:6,y,pos:{x:6,y},nodes:[],hazards:[],obstacles:[],enemies:[e],
  shieldCharge:false,shieldCooldown:9,attackCd:99});
 return {s,f,e};
}
const copy=o=>JSON.parse(JSON.stringify(o));
const moves=[['chicken','dive',.78,'橙圈'],['sporeling','bloom',1.28,'紫圈'],['pepper','salvo',.88,'红线']];

test('ART28: the real opening hunt supports moving away from a dive, returning a wok strike and claiming one drop',()=>{
 for(const dt of [1/60,1/30,.05,.06]){
  const s=departure(),f=s.field,e=f.enemies.find(m=>m.kind==='chicken'&&m.y>14);
  assert.ok(f.hearthStep.cadence.firstDay);
  step(s,Math.round(.73/dt),-1,0,dt);
  for(let i=0;i<200&&!e.warning;i++)step(s,1,0,0,dt);
  const a=e.ecologyAttack;
  assert.equal(a.kind,'dive');
  step(s,Math.round(.45/dt),0,-1,dt);
  for(let i=0;i<80&&e.warning>0;i++)step(s,1,0,0,dt);
  assert.equal(e.stagger.move,'dive');assert.equal(e.stagger.open,true);
  assert.ok(Math.hypot(e.x-a.rest.x,e.y-a.rest.y)<.001);
  assert.equal(f.hp,3);assert.ok(f.shieldCharge);
  assert.ok(useFieldSkill(s));assert.equal(e.hp,0);
  assert.ok(f.popFx.some(x=>x.critical&&x.text.endsWith('-3')));
  assert.equal(f.nodes.filter(n=>n.key.startsWith(e.id+'-drop')).length,1);
 }
});

test('ART28: actual locks agree with both renderers throughout pause, reload, dodge and recovery',()=>{
 for(const [kind,move,duration,cue] of moves){
  const {s,f,e}=scene(kind);step(s);
  const lock=copy(e.ecologyAttack);
  assert.equal(lock.kind,move);assert.equal(e.warning,duration);
  assert.ok(f.actionMessage.includes(cue));assert.equal(f.hearthStep.cadence.taught[kind],true);
  step(s,9,0,-1);
  assert.deepEqual(e.ecologyAttack,lock);
  const shapes=fieldTelegraphs3D(f).filter(x=>x.kind===move);
  const calls=[];
  const ctx=new Proxy({},{get:(_,k)=>(...args)=>calls.push([k,...args])});
  const before=copy(e);
  drawEcologyWarning(ctx,e,f);
  if(move==='salvo'){
   assert.equal(shapes.length,2);
   for(let i=0;i<2;i++){
    const {end}=lock.lanes[i];
    assert.equal(shapes[i].width,lock.radius*2);assert.deepEqual(shapes[i].end,end);
    assert.ok(calls.some(([k,x,y])=>k==='lineTo'&&x===end.x&&y===end.y));
   }
  }else{
   assert.equal(shapes.length,1);
   assert.equal(shapes[0].r,lock.radius);assert.deepEqual(shapes[0].p,lock.end);
   assert.ok(calls.some(([k,x,y,r])=>k==='arc'&&x===lock.end.x&&y===lock.end.y&&r===lock.radius));
  }
  assert.ok(shapes[0].q>0&&shapes[0].q<1);
  const actor={...e,warning:move==='dive'?.12:duration*.72};
  const base=hearthEnemyPose(actor,f.pos,f.elapsed);
  const animated=hearthEncounterPose(base,actor),calm=hearthEncounterPose(base,actor,1,true);
  assert.notDeepEqual(animated,calm);
  if(move==='dive')assert.ok(animated.bob>calm.bob+.45);
  if(move==='bloom')assert.ok(fieldFx3D(f).some(x=>x.color==='#efb8ff'));
  assert.deepEqual(copy(e),before);
  f.activeEvent='pause';
  step(s,20);assert.deepEqual(copy(e),before);f.activeEvent=null;
  const resumed=copy(s),g=resumed.field,victim=g.enemies[0];
  for(let i=0;i<40&&e.warning>0;i++){step(s);step(resumed);}
  assert.equal(f.hp,3);assert.equal(g.hp,3);assert.equal(e.stagger.move,move);
  assert.equal(e.stagger.open,true);assert.deepEqual(e.stagger,victim.stagger);
  assert.match(f.actionMessage,/冒星/);
  assert.deepEqual(f.projectiles,g.projectiles);
  assert.equal(f.projectiles.length,move==='salvo'?2:0);
  assert.equal(fieldTelegraphs3D(f).filter(x=>x.kind===move).length,0);
  step(s,25);
  assert.equal(e.stagger,undefined);assert.equal(f.hp,3);
 }
});

test('ART28: standing in the lock still takes damage, and a pepper shot only hits on arrival',()=>{
 for(const [kind,move] of moves){
  const {s,f,e}=scene(kind);step(s);
  for(let i=0;i<36&&e.warning>0;i++)step(s);
  if(move==='salvo'){
   assert.equal(f.hp,3);assert.equal(f.projectiles.length,2);
   step(s,15);
  }
  assert.equal(f.hp,2);assert.equal(e.stagger,undefined);
 }
});

test('ART28: a blocked fork is clipped before the obstacle, and the next salvo covers the opposite flank',()=>{
 const {s,f,e}=scene('pepper');
 f.obstacles=[{x:5,y:6,coverKind:'timber'}];
 step(s);
 const {origin,lanes}=e.ecologyAttack;
 assert.equal(lanes[0].dy,0);assert.ok(lanes[0].end.x>6);
 const lip=f.obstacles[0].x+.10; // The timber is inset by a tenth of a tile.
 assert.ok(lanes[1].dy>0&&lanes[1].end.x<lip&&lanes[1].end.x>lip-.09);
 step(s,18);
 assert.equal(f.projectiles.length,2);
 for(const p of f.projectiles){
  const lane=lanes[p.vy===0?0:1];
  assert.ok(Math.hypot(p.x+p.vx*p.life-lane.end.x,p.y+p.vy*p.life-lane.end.y)<1e-7);
 }
 step(s,24);assert.equal(f.projectiles.length,0);
 for(let i=0;i<50&&!e.warning;i++)step(s);
 assert.ok(e.ecologyAttack.lanes[1].dy<0);
 assert.ok(!f.actionMessage.includes('双发'));
 assert.ok(origin.x<5);
});

test('ART28: first-day packs take turns and later enemies still leave space between windups',()=>{
 for(const day of [1,2]){
  const {s,f}=scene('sporeling',day);
  f.enemies.push(mob('pepper',8.3,5.5),mob('chicken',6,4.1));
  assert.equal(f.hearthStep.cadence.firstDay,day===1);
  const starts=[];
  let peak=0;
  for(let i=0;i<70;i++){
   step(s);
   const active=f.enemies.filter(x=>x.warning>0);
   peak=Math.max(peak,active.length);
   for(const a of active)if(a.warning===a.windupTotal)starts.push(f.elapsed);
  }
  assert.ok(starts.length>=2);
  assert.equal(peak,day===1?1:2);
  for(let i=1;i<starts.length;i++)assert.ok(starts[i]-starts[i-1]>=(day===1?1.31:.45));
 }
});

test('ART28: an existing segment without cadence, a leader volley, and a skill interrupt retain their rules',()=>{
 const {s,f,e}=scene('sporeling');
 delete f.hearthStep.cadence;
 step(s,16);
 assert.equal(e.stagger,undefined);assert.equal(f.projectiles.length,1);
 assert.equal(f.projectiles[0].source,'spore');
 const leader=scene('pepper');leader.e.art16Leader=true;step(leader.s);
 assert.equal(leader.e.ecologyAttack.kind,'art16_fan');
 const chicken=scene('chicken');step(chicken.s);
 assert.equal(chicken.e.ecologyAttack.kind,'dive');
 assert.ok(useFieldSkill(chicken.s));step(chicken.s,18);
 assert.equal(chicken.e.warning,0);assert.equal(chicken.e.ecologyAttack,null);
 assert.equal(chicken.e.stagger,undefined);assert.equal(chicken.f.hp,3);
});
