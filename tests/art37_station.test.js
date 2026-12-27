import test from 'node:test';
import assert from 'node:assert/strict';
import {mazeRoom,mazeAtlas,mazeAction,mazeUse,prepareStation} from '../src/kiln_maze.js?v=cb3-art37';

function station(){
 return {flags:{bridge:true,sun:true,coal:true,moon:true,flow:true,sluice:true,thaw:true,cool:true,shortcut:true,rang:true},
  visited:{},rooms:{},kills:0,falls:0};
}
const hits=(f,a,r=.34)=>f.obstacles.find(o=>Math.abs(o.x+.5-a.x)<r+.5&&Math.abs(o.y+.5-a.y)<r+.5);
const apron=(f,p)=>assert.ok(!hits(f,p),f.maze.id+' '+JSON.stringify([p.x,p.y]));
const body=(f,p)=>assert.ok(hits(f,p),f.maze.id+' '+JSON.stringify([p.x,p.y]));

test('ART37 every default spawn and arrival is clear, and no prop can stand in a doorway',()=>{
 for(const {id,links} of mazeAtlas()){
  const first=mazeRoom(id);apron(first,first.spawn);
  for(const from of [null,...links]){
   const f=mazeRoom(id,station(),from);apron(f,f.spawn);
   for(const e of f.enemies)assert.ok(!hits(f,e,.47),e.id);
   for(const d of f.ruin.doors||[]){apron(f,d);body(f,d.body)}
   for(const p of f.ruin.props||[]){
    if(p.kind==='cart'){body(f,p);continue}
    if(p.body){body(f,p.body);apron(f,p)}
    else if(p.kind!=='plate')apron(f,p);
   }
  }
 }
});
function legacyMap(id){
 const f=mazeRoom(id);
 f.action=true;f.hp=2;f.elapsed=12;
 f.ruin.sign='old';delete f.ruin.stationBodies;
 f.obstacles=f.obstacles.filter(o=>!o.stationBody);
 for(const p of [...(f.ruin.props||[]),...(f.ruin.doors||[])]){
  if(p.body&&!p.to)Object.assign(p,p.body);
  delete p.body;
 }
 return JSON.parse(JSON.stringify(f));
}

test('ART37 an earlier live save migrates once, including the last gate, without respawn or spending progress',()=>{
 for(const {id} of mazeAtlas()){
  const f=legacyMap(id);
  const d=f.ruin.doors?.[0],actor=d?{x:d.x,y:d.y}:{x:6.5,y:1.5};
  f.pos=actor;
  const prop=f.ruin.props?.find(p=>p.kind==='well');
  if(prop){
   f.companion={x:prop.x,y:prop.y};
   const second=f.ruin.props.find(p=>!['pipe','plate','well','bridge'].includes(p.kind));
   if(second)f.nodes.push({id:'dropped',x:second.x,y:second.y,claimed:false});
  }
  f.enemies[0].hp=1;f.maze.kills=8;
  const hp=f.enemies.map(e=>[e.id,e.hp]),memory=structuredClone(f.maze);
  prepareStation(f);
  assert.equal(f.ruin.stationBodies,true);
  assert.deepEqual(f.maze,memory);assert.deepEqual(f.enemies.map(e=>[e.id,e.hp]),hp);
  assert.equal(f.hp,2);assert.equal(f.elapsed,12);
  for(const p of [f.pos,f.spawn,...f.enemies,...f.nodes,f.companion].filter(Boolean))apron(f,p);
  if(!d)body(f,{x:6.5,y:1.5});
  const saved=structuredClone(f);
  prepareStation(f);assert.deepEqual(f,saved);
 }
});

test('ART37 the occupied cart tile in a legacy save can be recovered and pushed using a real interaction',()=>{
 const f=legacyMap('mill');
 const cart=()=>f.ruin.props.find(p=>p.kind==='cart');
 f.pos={x:cart().x,y:cart().y};
 prepareStation(f);
 apron(f,f.pos);body(f,cart());
 const start=cart();
 f.pos={x:start.x,y:start.y+1};apron(f,f.pos);
 assert.equal(mazeAction(f)?.dir,'n');assert.equal(mazeUse(f),true);
 assert.ok(cart().y<start.y);
 apron(f,start);body(f,cart());
 f.pos={x:cart().x-1,y:cart().y};apron(f,f.pos);
 assert.equal(mazeAction(f)?.dir,'e');assert.equal(mazeUse(f),true);
 assert.ok(f.maze.flags.coal);body(f,cart());
});

test('ART37 stair controls stay flush and an active coolant countdown survives a save upgrade',()=>{
 const f=legacyMap('cistern');
 f.ruin.wave={windup:6,warning:3.1,radius:1.75,ttl:0};
 f.pos={x:13.5,y:9.5};
 prepareStation(f);
 assert.ok(f.ruin.valve.open);assert.ok(f.ruin.braziers[0].active);
 assert.equal(f.ruin.wave.warning,3.1);apron(f,f.pos);apron(f,f.ruin.braziers[0]);
});
