import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {ruinRoomMap} from '../src/hearth_ruin.js';
import {field3DTheme,y3Eligible} from '../src/three_y3_forest.js';
import {fieldTelegraphs3D} from '../src/three_y3c_fx.js';
import {makeRuinGuardian} from '../src/three_hearth_ruin.js';
import {fluePath,drawKilnWarnings,kilnSignal} from '../src/field_hearth_ruin.js';

const fixture=()=>{
 const f=ruinRoomMap(3,'rest',34),e=f.enemies[0];
 f.pos={...f.spawn};f.action=true;
 const attack={kind:'cross',aim:{x:4.8,y:8.2},origin:{x:e.x,y:e.y},width:.43,radius:1.64,windup:1.5};
 e.kilnAttack=attack;e.warning=.56;e.windupTotal=1.5;
 return {f,e,attack};
};

test('ART34 courtyard • only actual expedition maps use the kiln renderer',()=>{
 for(const room of [1,2,3]){
  const f=ruinRoomMap(room,'moon',34);
  assert.equal(field3DTheme(f),'ruin');
  assert.ok(y3Eligible({phase:'field',field:{...f,action:true}}));
  for(const stove of f.ruin.braziers){
   const pts=fluePath(stove,f.ruin.gate);
   assert.deepEqual(pts[0],[stove.x,stove.y]);
   assert.equal(pts.at(-1)[0],f.ruin.gate.x);
  }
 }
 assert.equal(field3DTheme({biome:{zoneId:'herb_path'}}),'meadow');
 assert.equal(field3DTheme({biome:{zoneId:'steam_crack'}}),'steam');
 assert.equal(field3DTheme({biome:{zoneId:'ruin_echo'}}),null);
});

function capture(f){
 const strokes=[],fills=[];
 const c={
  points:[],save(){},restore(){},beginPath(){this.points=[];},closePath(){},
  moveTo(x,y){this.points.push([x,y]);},lineTo(x,y){this.points.push([x,y]);},
  fill(){fills.push(this.points);},stroke(){strokes.push(this.points);},setLineDash(){}
 };
 drawKilnWarnings(c,f,(x,y)=>({x:x+4,y:y-3}),false);
 return {strokes,fills};
}
test('ART34 telegraphs • projected locked hit area, no spurious aim ray or safe map border',()=>{
 const {f,e,attack:a}=fixture();
 assert.deepEqual(fieldTelegraphs3D(f),[]);
 const {strokes}=capture(f);
 assert.deepEqual(strokes[0][0],[a.aim.x-a.width+4,-3]);
 assert.deepEqual(strokes[0][1],[a.aim.x+a.width+4,-3]);
 assert.equal(strokes[0].length,12);
 assert.equal(kilnSignal(e).q,1-e.warning/a.windup);
 a.kind='roar';
 const safe=capture(f);
 assert.deepEqual(safe.fills[0][0],[4,-3]);
 assert.equal(safe.strokes[0].some(([x,y])=>x===4&&y===-3),false);
 for(const stove of f.ruin.braziers){
  assert.ok(safe.strokes[0].some(([x,y])=>x===stove.x+a.radius+4&&y===stove.y-3));
 }
 e.hp=0;assert.equal(kilnSignal(e),null);
 assert.deepEqual(capture(f).fills,[]);
});

test('ART34 telegraphs • the first impact remains visible under a second locked echo',()=>{
 const {e,attack:a,f}=fixture();
 a.kind='echo';
 e.kilnFlash={...a,aim:{x:2.5,y:5.5},duration:.35,ttl:.21};
 const {fills}=capture(f);
 assert.equal(fills.length,2);
 assert.deepEqual(fills[0][0],[2.5+a.radius+4,2.5]);
 assert.deepEqual(fills[1][0],[a.aim.x+a.radius+4,a.aim.y-3]);
});

test('ART34 guardian • four grounded paws, independent warning poses and owned mesh resources',()=>{
 const {f,e,attack:a}=fixture();
 const parent=new T.Group(),root=makeRuinGuardian(T,parent);
 const paws=root.children.filter(p=>p.name==='guardian-paw');
 const cover=root.getObjectByName('lift-off-lid'),horn=root.getObjectByName('scroll-horn');
 assert.equal(paws.length,4);
 assert.ok(root.getObjectByName('guardian-lion-mask'));
 const pose=(kind,reduced=false)=>{
  a.kind=kind;
  const before=structuredClone(f);
  root.userData.pose(e,f,1.4,reduced);root.updateMatrixWorld(true);
  assert.deepEqual(f,before);
  root.traverse(o=>{
   assert.ok(o.matrixWorld.elements.every(Number.isFinite));
   if(!o.isMesh)return;
   assert.ok(root.userData.ownedMats.includes(o.material));
   assert.ok(root.userData.ownedGeos.includes(o.geometry));
  });
 };
 pose('cross');const ear=horn.rotation.z;
 assert.ok(paws.every(o=>o.position.y===0));
 pose('echo');assert.equal(paws.filter(o=>o.position.y>0).length,2);
 assert.ok(Math.abs(ear-horn.rotation.z)>.25);
 const rest=cover.position.y;
 e.kilnPhase=2;pose('roar');assert.ok(cover.position.y>rest+.28);
 const raised=cover.position.y;
 pose('roar',true);assert.ok(cover.position.y<raised);
 e.hp=0;e.deathFx=.2;pose('echo');assert.ok(root.scale.x<.6);
 for(const v of [...root.userData.ownedMats,...root.userData.ownedGeos])v.dispose();
});
