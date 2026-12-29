import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../vendor/three-r170.module.min.js';
import {makeFinaleTheatre} from '../src/three_finale.js';
const jobs={
 WOK:['wok_garlic_cabbage','forge-wok','forge-slotted-blade','rinse-lid'],
 POT:['chicken_stew','forge-stewpot','travel-stewpot','rinse-pot'],
 GRILL:['grill_chicken','ember-cradle','battle-fork','rinse-fork']
};
const visible=(root,name)=>{
 const obj=root.getObjectByName(name);
 if(!obj)return false;
 for(let n=obj;n;n=n.parent)if(!n.visible)return false;
 return true;
};
function theatreState(weapon){
 const t=makeFinaleTheatre(T),scene=t.scene;
 const state={finale35:{edition:37,weapon,beat:0,dish:jobs[weapon][0]},chapterOne:{edition:37,weapon}};
 let now=0;
 function show(page,age=1500,beat=0,calm=false){
  Object.assign(state.finale35,{page,beat});
  const before=structuredClone(state);
  for(const dt of [0,age]){
   assert.equal(t.play(state,page,320,545,now+dt,calm),true);
   scene.updateMatrixWorld(true);
   t.camera.updateMatrixWorld(true);
   scene.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name+' finite, '+page));
  }
  assert.deepEqual(state,before);
  now+=2500;
 }
 return {scene,show,dispose:t.dispose};
}
for(const [weapon,[dish,vessel,travel,rinse]] of Object.entries(jobs)){
 test('ART37 • '+weapon+' travels, washes, cooks and shares '+dish,()=>{
  const {scene,show,dispose}=theatreState(weapon);
  try{
   show('rest');
   assert.ok(visible(scene,'rail-interlock'));
   for(const id of ['dinner-bell','offered-bowl','iron-trivet','packet-gondola'])assert.ok(!visible(scene,id));
   show('answer',710);
   assert.ok(!visible(scene,'picnic'));
   show('vista',3400);
   assert.ok(visible(scene,'packet-gondola'));
   assert.ok(visible(scene,'aqua-channel'));
   assert.ok(!visible(scene,'millet'));
   const hero=scene.getObjectByName('Kett');
   assert.ok(visible(hero,travel));
   assert.ok(hero.rotation.y>Math.PI/2);
   const held=hero.getObjectByName(weapon==='POT'?'travel-ladle':travel);
   const floorGap=()=>new T.Box3().setFromObject(held,true).min.y;
   assert.ok(floorGap()>.02);
   assert.ok(!visible(scene,'rail-interlock'));
   for(const page of ['sky','quip']){
    show(page);
    assert.ok(visible(scene,'millet'));
    assert.ok(visible(hero,travel));
    assert.ok(visible(scene,'baker-supply'));
    assert.ok(floorGap()>.02);
    assert.ok(!visible(scene,'washstand'));
   }
   show('wash',530);
   assert.ok(!visible(hero,travel));
   assert.ok(visible(scene,rinse));
   assert.ok(!visible(scene,'campfire'));
   show('pick');
   assert.ok(visible(scene,vessel));
   assert.ok(!visible(scene,'camp-ingredients'));
   for(const beat of [0,1,2]){
    show('fire',360,beat);
    assert.ok(visible(scene,'camp-ingredients'));
    for(const [key,[,name]] of Object.entries(jobs))assert.equal(visible(scene,name),key===weapon);
   }
   show('steam',850,2,true);
   assert.ok(visible(scene,vessel));
   show('gift');
   assert.ok(visible(scene,'picnic')&&!visible(scene,'campfire'));
   assert.ok(visible(scene,'feast-memory')&&visible(scene,'bread-to-share'));
   show('crumb');
   show('home');
   assert.ok(visible(scene,'journal-pen')&&visible(scene,'bread-board'));
   assert.ok(!visible(scene,'the-two-etchings')&&!visible(scene,'dinner-bell'));
   show('memory',0,0,true);
  }finally{dispose()}
 });
}
test('ART37 • first-loaded final page is self-contained and historical scenes still render',()=>{
 const t=makeFinaleTheatre(T);
 try{
  const s={chapterOne:{edition:37,weapon:'GRILL',dish35:'grill_chicken'}};
  assert.ok(t.play(s,'memory',390,700,0,true));
  assert.ok(visible(t.scene,'journal-pen'));
  const legacy={finale35:{dish:'chicken_stew',beat:1}};
  for(const page of ['rest','answer','pick','fire','steam','sky','gift','crumb','home']){
   assert.ok(t.play(legacy,page,390,700,0,true));
   assert.ok(!visible(t.scene,'journal-pen'));
  }
 }finally{t.dispose()}
});
