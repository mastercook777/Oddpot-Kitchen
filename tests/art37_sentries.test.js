import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {mazeAtlas,mazeRoom} from '../src/kiln_maze.js';
import {spawnSentry,stepSentry,sentryReach,bindSentry} from '../src/kiln_sentries.js';
import {createStationSentinel} from '../src/three_sentries.js';
import {newCB3Trial,nextPhase,selectFieldWeapon,enterField} from '../src/engine.js';
import {nfStoryInit} from '../src/narrative_nf01.js';
import {startActionField,stepActionField} from '../src/field_v04.js';

const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const copy=x=>JSON.parse(JSON.stringify(x));
const roles=['clay','jelly','porter','scarab','coal','tide','foreman'];
test('ART37 | unique station sentries in every old kiln post, including both elite encounters',()=>{
 const seen=new Set(),elites=[];
 for(const {id} of mazeAtlas()){
  if(id==='boss')continue;
  const f=mazeRoom(id);
  for(const e of f.enemies){
   assert.equal(e.kind,'station_'+e.sentry);
   assert.ok(e.name&&e.home&&e.hp===e.maxHp);
   assert.equal(distance(e,e.home),0);
   if(e.isBoss)elites.push(e.sentry);
   seen.add(e.sentry);
  }
 }
 assert.deepEqual(seen,new Set(roles));
 assert.deepEqual(elites.sort(),['foreman','tide']);
});
test('ART37 | pre-station save converts in place, without another enemy or a restored supply',()=>{
 const f=mazeRoom('entry');
 f.pos={...f.spawn};
 const e=f.enemies[0];
 const id=e.id;
 Object.assign(e,{kind:'chicken',hp:1,lootDropped:true,warning:.6,rush:{x:1}});
 delete e.sentry;delete e.name;
 for(let i=0;i<2;i++)bindSentry(f,()=>false);
 assert.equal(e.id,id);assert.equal(e.sentry,'clay');
 assert.equal(e.hp,1);assert.equal(e.lootDropped,true);
 assert.equal(e.warning,0);assert.equal(e.rush,undefined);
});
function windUp(role,y=1.1,turn=0,wall=20){
 const f={pos:{x:.5,y:.5+y},projectiles:[]};
 let e=spawnSentry('entry',role,0,0,0);
 Object.assign(e,{cooldown:0,turn});
 const hit={damage:0,dizzy:0,bursts:0};
 const game={blocked:(map,p,r)=>p.y+r>wall,clear:()=>true,
  hurt:n=>hit.damage+=n,burst:()=>hit.bursts++,dizzy:()=>hit.dizzy++};
 stepSentry(f,e,.05,game);
 assert.ok(e.order&&e.warning>0);
 assert.equal(hit.damage,0);
 e=copy(e);
 const order=copy(e.order);
 function finish(){
  for(let i=0;i<80&&(e.order||e.drive);i++)stepSentry(f,e,.05,game);
  assert.equal(e.order,null);assert.ok(!e.drive);
  assert.equal(e.turn,turn+1);
  assert.deepEqual(order.origin,{x:.5,y:.5});
 }
 return {f,e,order,finish,hit};
}
test('ART37 | saved warning geometry controls damage, a dodge earns a stagger and a blocked charge stops short',()=>{
 for(const [role,shape] of [['clay','sweep'],['coal','blast'],['foreman','bomb'],['scarab','magnet']]){
  const a=windUp(role,role==='scarab'?2:1.1);
  assert.equal(a.order.shape,shape);
  a.finish();assert.equal(a.hit.damage,1);
  if(role==='scarab')assert.ok(a.f.pos.y<2);
  const b=windUp(role);
  b.f.pos.x+=2.2;b.finish();
  assert.equal(b.hit.damage,0);
  if(role==='clay'||role==='coal')assert.equal(b.hit.dizzy,1);
 }
 const b=windUp('porter',1.9,0,2.9);
 assert.equal(b.order.shape,'drive');
 b.f.pos.x+=2;b.finish();
 assert.equal(b.hit.dizzy,1);assert.equal(b.hit.damage,0);
 assert.ok(b.e.y+sentryReach(b.e)<=2.9);
 assert.ok(distance(b.e,b.order.end)<.001);
});
test('ART37 | jets follow every telegraphed ray, elites alternate techniques',()=>{
 for(const [role,turn,count] of [['jelly',0,2],['tide',0,5],['foreman',1,3]]){
  const a=windUp(role,3,turn);
  assert.equal(a.order.shape,'fan');assert.equal(a.order.rays.length,count);
  a.f.pos.x+=2;a.finish();
  assert.equal(a.f.projectiles.length,count);
  a.f.projectiles.forEach((p,i)=>{
   const ray=a.order.rays[i];
   assert.ok(p.station&&Math.abs(p.vx*p.life-ray.x*ray.len)<.001);
   assert.ok(Math.abs(p.vy*p.life-ray.y*ray.len)<.001);
   assert.equal(p.salvoRadius,a.order.width);
  });
 }
 assert.equal(windUp('tide',2,1).order.shape,'bomb');
 assert.equal(windUp('tide',2,2).order.shape,'drive');
 assert.equal(windUp('foreman',1,1).order.shape,'blast');
});
test('ART37 | posed models keep feet on the floor and own every mesh, without mutating combat data',()=>{
 const silhouettes=new Set();
 for(const role of roles){
  const e=spawnSentry('entry',role,0,0,0);
  const actor=createStationSentinel(T,new T.Group(),e,Math.sin(55*Math.PI/180));
  const {ownedGeos,ownedMats,pose}=actor.userData;
  assert.equal(actor.name,'station-'+role);
  silhouettes.add(ownedGeos.reduce((total,g)=>total+g.index.count/3,0));
  for(let i=0;i<16;i++){
   e.order=i>=8?{wind:1}:null;
   e.warning=e.order?(16-i)/8:0;e.moving=!e.order;
   const gap=sentryReach(e);
   const f={obstacles:[{x:1,y:0},{x:-1,y:0}]};
   const x=1-gap;e.x=x;
   const prior=copy(e);
   pose(e,i<4?{}:f,i*.08,i===15);
   assert.deepEqual(e,prior);
   actor.updateWorldMatrix(true,true);
   const v=new T.Vector3();
   actor.traverse(o=>{
    if(!o.isMesh)return;
    assert.ok(ownedGeos.includes(o.geometry)&&ownedMats.includes(o.material));
    const p=o.geometry.attributes.position;
    for(let j=0;j<p.count;j++){
     v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);
     assert.ok(Number.isFinite(v.x+v.y+v.z));
     if(i>=4&&o.name)assert.ok(v.x+x>=0&&v.x+x<=1,role+' in wall at '+v.x);
     assert.ok(v.y>=-.005,role+' below floor at '+v.y);
    }
   });
  }
  for(const obj of [...ownedGeos,...ownedMats])obj.dispose();
 }
 assert.equal(silhouettes.size,roles.length);
 assert.ok(Math.max(...silhouettes)<5000);
});

test('ART37 | walking into walls, elites and the keeper cannot push actors through each other',()=>{
 const gap=(p,f)=>Math.min(...f.obstacles.map(o=>Math.hypot(
  Math.max(Math.abs(p.x-o.x-.5)-.5,0),Math.max(Math.abs(p.y-o.y-.5)-.5,0))));
 for(const room of ['entry','mill','pond','forge','heart','boss']){
  const s=newCB3Trial();nfStoryInit(s);nextPhase(s,'field');
  s.chapterProgress.stars=3;s.chapterOne={stage:'survey'};
  selectFieldWeapon(s,'WOK');enterField(s,'ruins');
  const f=s.field;Object.assign(f,mazeRoom(room));f.companionId='raccoon';
  assert.ok(startActionField(s));
  for(let i=0;i<290;i++){
   const live=f.enemies.filter(e=>e.hp>0).sort((a,b)=>distance(a,f.pos)-distance(b,f.pos));
   assert.ok(live.length);
   f.damageCd=2;f.attackCd=2;f.companion.cooldown=2;
   const a=live[Math.floor(i/93)%live.length];
   stepActionField(s,a.x-f.pos.x,a.y-f.pos.y,.05);
   assert.ok(distance(f.pos,f.companion)>=.689);
   assert.ok(gap(f.pos,f)>=.339&&gap(f.companion,f)>=.339);
   for(const e of live){
    const r=sentryReach(e);
    assert.ok(gap(e,f)>=r-.001);
    assert.ok(distance(e,f.pos)>=r+(e.ruinBoss?0:.35)-.001);
    assert.ok(distance(e,f.companion)>=r-.001);
    for(const b of live)if(b!==e)assert.ok(distance(e,b)>=r+sentryReach(b)-.001);
   }
  }
 }
});
