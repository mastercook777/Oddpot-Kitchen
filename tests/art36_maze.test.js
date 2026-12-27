import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,nextPhase,enterField,completeFieldSegment,selectFieldWeapon,settleField} from '../src/engine.js';
import {nfStoryInit} from '../src/narrative_nf01.js';
import {fieldTilePath} from '../src/field_rules_v011a.js';
import {startActionField,stepActionField,requestFieldSkill,ruinAction,useRuinMechanism} from '../src/field_v04.js';
import {mazeRoom,mazeAtlas,mazePlan} from '../src/kiln_maze.js';
import {walkMaze} from './art36_maze_route.js';

const loadAgain=s=>JSON.parse(JSON.stringify(s));
function arrive(id='entry',weapon='WOK'){
 const s=newCB3Trial();
 nfStoryInit(s);nextPhase(s,'field');
 s.chapterProgress.stars=3;s.chapterOne={stage:'survey'};
 if(weapon==='GRILL')s.kitchen.grillOwned=true;
 assert.ok(selectFieldWeapon(s,weapon));
 assert.ok(enterField(s,'ruins'));
 // Individual fixtures for deliberately wrong interactions.
 if(id!=='entry')Object.assign(s.field,mazeRoom(id));
 assert.ok(startActionField(s));
 return s;
}
const prop=(f,id)=>f.ruin.props.find(o=>o.id===id);
const door=(f,id)=>f.ruin.doors.find(o=>o.to===id);
function stand(f,at){
 f.pos={x:at.x,y:at.y};f.x=at.x;f.y=at.y;
}
function waitHere(s,n){
 for(let i=0;i<n;i++)stepActionField(s,0,0,.05);
}
test('ART36 | hand-authored atlas, spawn tiles and all encounter origins agree with collision',()=>{
 const rooms=mazeAtlas();
 assert.equal(rooms.length,11);
 assert.equal(new Set(rooms.map(r=>r.col+'-'+r.row)).size,11);
 let creatures=0,elites=0;
 const kinds=new Set();
 for(const room of rooms){
  const f=mazeRoom(room.id);
  if(room.id==='boss')continue;
  assert.ok(f.worldW>=21&&f.worldH>=21);
  assert.equal(f.zoneTitle,room.name);
  assert.ok(mazePlan(f).tip);
  for(const d of f.ruin.doors){
   assert.ok(room.links.includes(d.to));
   assert.equal(d.name,rooms.find(o=>o.id===d.to).name);
  }
  for(const p of [...f.enemies,...f.ruin.props,...f.ruin.doors]){
   const blocked=point=>f.obstacles.some(o=>o.x===Math.floor(point.x)&&o.y===Math.floor(point.y));
   assert.equal(blocked(p),p.kind==='cart',room.id+' '+(p.id||p.to));
   if(p.body)assert.ok(blocked(p.body),room.id+' body '+(p.id||p.to));
  }
  for(const e of f.enemies){creatures++;kinds.add(e.kind);if(e.isBoss)elites++;}
 }
 assert.ok(creatures>=40);assert.equal(elites,2);assert.ok(kinds.size>=7);
});
for(const [weapon,east,optional] of [['WOK',false,true],['WOK',true,true],['GRILL',true,false],['POT',false,true]]){
 test('ART36 | '+weapon+' '+(east?'east':'west')+' first, actual player steps and '+(optional?'both optional rooms':'no optional rooms'),()=>{
  const s=arrive('entry',weapon),f=s.field;
  const accounts=structuredClone([s.ledger,s.inventory]);
  const visited=[],both=[];
  let deaths=0;
  const seq=walkMaze(s,{east,optional,observe(step,game){
   assert.ok(!completeFieldSegment(game));
   assert.deepEqual([game.ledger,game.inventory],accounts);
   const current=game.field;
   if(step.action==='door'){
    visited.push(current.maze.id);
    if(current.maze.id==='hub'&&current.maze.flags.shortcut){
     assert.ok(door(current,'gallery').open);
     assert.ok(fieldTilePath(current,current.pos,door(current,'gallery')).length);
    }
    if(current.maze.id==='forge'||current.maze.id==='cistern'){
     const flag=current.maze.id==='forge'?'moon':'sun';
     const exit=door(current,flag==='moon'?'vault':'garden');
     assert.equal(!!current.maze.flags[flag],exit.open);
     assert.equal(fieldTilePath(current,current.pos,exit).length>0,exit.open);
     both.push(exit.open);
    }
   }
   assert.ok(current.maze.falls>=deaths);deaths=current.maze.falls;
   // Recreate all nested arrays after every input, as an actual save would.
   Object.assign(current,loadAgain(current));
  }});
  assert.ok(seq.some(k=>k.action==='skill'));
  assert.ok(seq.filter(k=>k.ms).length>1000);
  assert.equal(f.maze.id,'boss');
  assert.ok(f.maze.kills>=9);
  assert.equal(f.segmentIndex,3);assert.equal(f.hp,3);
  assert.ok(both.includes(true)&&both.includes(false));
  assert.equal(new Set(visited).size,optional?10:8);
  assert.equal(f.maze.flags.rang,true);assert.equal(f.maze.flags.sun,true);assert.equal(f.maze.flags.moon,true);
  assert.equal(f.ruin.choice,optional?'flame':null);
  assert.equal(f.ruin.reserve,optional?'rest':undefined);
  assert.deepEqual([...f.ruinNotes].sort(),optional?[1,2]:[]);
  assert.equal(f.enemies[0].ruinBoss,true);
  assert.ok(!f.ruin.defeated);assert.equal(s.chapterOne.stage,'survey');
 });
}
test('ART36 | sealed rooms, shortcut and pressure bars cannot be skipped from their far sides',()=>{
 for(const [id,next] of [['entry','hub'],['mill','forge'],['hub','gallery'],['pond','cistern'],['forge','vault'],['cistern','garden'],['gallery','heart'],['heart','boss']]){
  const s=arrive(id),f=s.field,d=door(f,next);
  assert.ok(!d.open);assert.ok(d.why);
  stand(f,d);assert.equal(useRuinMechanism(s),false);
  assert.equal(f.maze.id,id);assert.equal(completeFieldSegment(s),false);
 }
 for(const [id,item] of [['forge','hammer'],['heart','bell'],['gallery','thaw'],['gallery','cool']]){
  const s=arrive(id),f=s.field;
  stand(f,prop(f,item));
  assert.equal(ruinAction(f),null);
  assert.equal(useRuinMechanism(s),false);
 }
});
test('ART36 | parked coal car survives reload, wrong shove can be reset without unsealing a door',()=>{
 let s=arrive('mill');
 const original=prop(s.field,'cart');
 stand(s.field,{x:original.x+1,y:original.y});
 assert.equal(ruinAction(s.field).dir,'w');assert.ok(useRuinMechanism(s));
 s=loadAgain(s);
 assert.notEqual(prop(s.field,'cart').x,original.x);
 stand(s.field,prop(s.field,'reset'));assert.ok(useRuinMechanism(s));
 assert.deepEqual(prop(s.field,'cart'),original);
 assert.ok(!door(s.field,'forge').open);
});
test('ART36 | a missed wave repeats, the moon pool grants real passage after a save',()=>{
 let s=arrive('cistern'),f=s.field;
 stand(f,prop(f,'valve'));assert.ok(useRuinMechanism(s));waitHere(s,134);
 assert.ok(!f.maze.flags.sluice);assert.ok(f.ruin.wave.warning>0);
 assert.equal(fieldTilePath(f,f.pos,prop(f,'ladle')).length,0);
 stand(f,prop(f,'moon'));s=loadAgain(s);f=s.field;waitHere(s,140);
 assert.equal(f.maze.flags.sluice,true);assert.equal(f.ruin.wave,undefined);
 assert.ok(fieldTilePath(f,f.pos,prop(f,'ladle')).length>0);
});
test('ART36 | a lethal projectile returns the chef to the landing with no shop settlement or restored guards',()=>{
 const s=arrive('mill','POT'),f=s.field;
 const ledger=structuredClone(s.ledger);
 f.enemies[0].hp=0;f.hp=1;
 stand(f,prop(f,'reset'));
 f.projectiles.push({x:f.pos.x,y:f.pos.y,vx:0,vy:0,life:2,source:'pepper',ownerX:f.pos.x+1,ownerY:f.pos.y});
 waitHere(s,2);
 assert.equal(f.maze.falls,1);assert.deepEqual(f.pos,f.spawn);
 assert.equal(f.hp,3);assert.ok(f.damageCd>2);
 assert.equal(f.enemies[0].hp,0);assert.equal(f.projectiles.length,0);
 assert.deepEqual(s.ledger,ledger);assert.equal(s.phase,'field');
 assert.ok(settleField(s,'retreat'));assert.ok(!settleField(s,'retreat'));
});
test('ART36 | room loot stays on the floor across door travel, then goes into the actual bag exactly once',()=>{
 const s=arrive('entry'),f=s.field;
 stand(f,prop(f,'sun'));assert.ok(useRuinMechanism(s));
 stand(f,{x:f.enemies[0].x+.5,y:f.enemies[0].y});assert.ok(requestFieldSkill(s));
 assert.equal(f.maze.kills,1);assert.equal(f.nodes.length,1);
 const drop=f.nodes[0];assert.equal(drop.id,'chicken');
 function loop(){
  stand(f,door(f,'hub'));assert.ok(useRuinMechanism(s));
  stand(f,door(f,'entry'));assert.ok(useRuinMechanism(s));
 }
 loop();assert.equal(f.nodes[0].key,drop.key);assert.equal(f.enemies[0].hp,0);
 stand(f,drop);waitHere(s,23);assert.equal(f.bag.chicken,1);
 loop();assert.equal(f.nodes.length,0);assert.equal(f.bag.chicken,1);
});
test('ART36 | a successful technique can scatter close shots and interrupt a wind-up without triggering again on cooldown',()=>{
 const s=arrive('gallery'),f=s.field;
 f.maze.flags.sun=true;f.maze.flags.moon=true;
 const e=f.enemies[0];stand(f,{x:e.x+1,y:e.y});
 e.warning=.5;f.projectiles=[{x:e.x,y:e.y},{x:e.x+5,y:e.y}];
 assert.ok(requestFieldSkill(s));
 assert.equal(f.projectiles.length,1);assert.ok(e.slowTime>1);
 assert.equal(e.warning,0);assert.ok(e.stagger);
 f.projectiles.push({x:e.x,y:e.y});assert.ok(!requestFieldSkill(s));
 assert.equal(f.projectiles.length,2);
});
test('ART36 | both stoves are optional, can combo after a restore and cannot be reused',()=>{
 const s=arrive('entry');
 let combined=false;
 walkMaze(s,{optional:false,combo:true,observe(step,game){
  if(step.room!=='heart'||step.action!=='use')return;
  const f=game.field;
  if(step.id==='moon'){
   assert.ok(f.ruin.steamTime>0);Object.assign(f,loadAgain(f));
  }
  if(step.id==='sun'){
   assert.ok(f.ruin.combo);assert.ok(f.ruin.flareTime>0);
   const e=f.enemies.find(o=>o.isBoss);
   assert.ok(e.hp<=e.maxHp-3);assert.ok(!ruinAction(f));combined=true;
  }
 }});
 assert.ok(combined);
});
test('ART36 | waiting out the evaporation window leaves a single stun, never free damage',()=>{
 const s=arrive('heart'),f=s.field,boss=f.enemies.find(e=>e.isBoss);
 stand(f,prop(f,'moon'));assert.ok(useRuinMechanism(s));
 stand(f,prop(f,'well'));waitHere(s,190);
 stand(f,prop(f,'sun'));assert.ok(useRuinMechanism(s));
 assert.equal(boss.hp,boss.maxHp);assert.equal(f.ruin.combo,false);
 assert.ok(boss.stagger);assert.equal(ruinAction(f),null);
});
