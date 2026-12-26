import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {hearthBearing,hearthCompass,hearthKey,hearthPhase,hearthRoute} from '../src/hearth_ui.js';
import {makeHearthTrailhead} from '../src/three_hearth_trailhead.js';

test('HL1 red needle tracks the actual target, defenders, then remaining boss, never a phantom goal',()=>{
 const target={key:'target',type:'combat',x:9,y:4};
 const boss={isBoss:true,x:2,y:0,hp:3};
 const f={pos:{x:2,y:4},nodes:[target],enemies:[{x:9,y:4,hp:1},boss],segmentIndex:3};
 assert.equal(hearthBearing(f).degrees,90);
 assert.equal(hearthBearing(f).label,'清除守卫');
 f.enemies[0].hp=0;
 assert.equal(hearthBearing(f).label,'寻找目标');
 target.claimed=true;
 assert.deepEqual(hearthBearing(f),{degrees:0,label:'击败头领'});
 boss.hp=0;
 assert.equal(hearthBearing(f),null);
 assert.equal(hearthCompass(f),'');
 assert.equal(hearthCompass({}),'');
 assert.notEqual(hearthRoute(true),hearthRoute(false));
 assert.notEqual(hearthPhase('forecast'),hearthPhase('upgrade'));
});

test('HL1 keyboard sends one click only to active visible controls, never through an overlay',()=>{
 let actions=0,hidden=false,blocked=false;
 const button={getClientRects:()=>hidden?[]:[{}],closest:()=>null,click(){actions++}};
 const shell={dataset:{ui2Mode:'field'},querySelector:q=>q.includes('.sheet')?blocked:q.includes('skill')?button:null};
 const app={querySelector:q=>q==='.game-shell'?shell:null};
 const e={code:'Space',preventDefault(){}};
 hearthKey(e,app);
 assert.equal(actions,1);
 hearthKey({...e,repeat:true},app);hearthKey({...e,isComposing:true},app);
 blocked=true;hearthKey(e,app);
 blocked=false;hidden=true;hearthKey(e,app);
 hidden=false;button.disabled=true;hearthKey(e,app);
 assert.equal(actions,1);
});

test('HL1 regional trailheads use bounded batches and reproducible reduced-motion poses',()=>{
 for(const spring of [false,true]){
  const root=new T.Group(),land=makeHearthTrailhead(T,root,spring);
  const air=root.getObjectByName(spring?'rising-vapour':'meadow-butterflies');
  assert.ok(air?.isInstancedMesh);
  assert.ok(root.children[0].children.length<=5);
  land.animate(0,true);
  const pose=air.instanceMatrix.array.slice();
  assert.ok(pose.every(Number.isFinite));
  land.animate(2,true);assert.deepEqual(air.instanceMatrix.array,pose);
  land.animate(1,false);assert.notDeepEqual(air.instanceMatrix.array,pose);
  land.dispose();assert.equal(root.children.length,0);
 }
});
