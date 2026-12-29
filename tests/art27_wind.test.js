import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,beginLiveResearch,dropLiveIngredient,performLiveAction,stepLiveResearch,finishLiveResearch} from '../src/engine.js';
import {hearthCookAction,hearthCookSeconds,chooseWindStove,stoveWindAt,stoveWindText,hearthCookReview,hearthCookPanel} from '../src/hearth_cooking.js';
import {growTrail} from '../src/three_art27_trail.js';
import {rangeInlay,innJoinery,planeWood} from '../src/three_artisan.js';
import * as T from '../vendor/three-r170.module.min.js';

function kitchen(){
 const s=newCB3Trial(15742);s.phase='research';
 assert.ok(beginLiveResearch(s,['chicken','chili'],'WOK'));
 return s;
}
test('ART27 cold stove offers a reversible choice, retaining normal and old cooks',()=>{
 const s=kitchen(),c=s.cook;
 assert.equal(chooseWindStove(c),false);
 hearthCookAction(c);
 assert.match(hearthCookPanel(c),/wind-stove/);
 const old=structuredClone(c);delete old.hearthSpoon.damper;
 assert.equal(chooseWindStove(old),false);
 assert.doesNotMatch(hearthCookPanel(old),/wind-stove/);
 assert.equal(chooseWindStove(c),true);
 assert.match(stoveWindText(c),/秒后转/);
 assert.equal(hearthCookSeconds(c,.2),.2);
 const mode=c.hearthSpoon.wind;
 assert.ok(chooseWindStove(c));assert.equal(stoveWindAt(c),null);
 chooseWindStove(c);assert.equal(c.hearthSpoon.wind,mode);
 assert.ok(hearthCookAction(c));assert.equal(stoveWindAt(c),null);
});
test('ART27 wind integrates heat across gust changes and focus at the same rate on 30, 60 and 120 Hz devices',()=>{
 const s=kitchen(),c=s.cook;
 hearthCookAction(c);chooseWindStove(c);dropLiveIngredient(s,'chicken');
 assert.equal(chooseWindStove(c),false);
 for(let wind=1;wind<=5;wind++){
  c.hearthSpoon.wind=wind;
  assert.notEqual(stoveWindAt(c,0).hot,stoveWindAt(c,6).hot);
  for(const focus of [false,true]){
   c.elapsed=1.66;
   if(focus)c.hearthSpoon.focusAt=c.elapsed;else delete c.hearthSpoon.focusAt;
   const end=c.elapsed+hearthCookSeconds(c,9);
   for(const fps of [30,60,120]){
    const sim=structuredClone(c);
    for(let i=0;i<9*fps;i++)sim.elapsed+=hearthCookSeconds(sim,1/fps);
    assert.ok(Math.abs(end-sim.elapsed)<1e-6);
   }
  }
 }
});
test('ART27 wind uses the regular assessment, spends only the actual ingredients and keeps a receipt',()=>{
 const s=kitchen(),c=s.cook;
 hearthCookAction(c);chooseWindStove(c);
 const stock={...s.inventory};
 for(const id of c.ids)dropLiveIngredient(s,id);
 for(const [t,a] of [[2.9,'flip'],[4.8,'toss'],[7.2,null]]){
  while(c.elapsed<t)stepLiveResearch(s,hearthCookSeconds(c,1/50));
  if(a)assert.ok(performLiveAction(s,a));
 }
 const result=finishLiveResearch(s);
 assert.ok(result.cbCandidate);assert.match(hearthCookReview(result),/风炉手记/);
 for(const id of c.ids)stock[id]--;
 assert.deepEqual(s.inventory,stock);
});
test('ART27 low border stays in one indexed draw, deterministic and clear of eye height',()=>{
 const f={obstacles:[{x:4,y:5},{x:5,y:6}]},before=JSON.stringify(f);
 for(const st of ['meadow','glow','steam','ember']){
  const make=()=>growTrail(T,new T.Group(),f,st,71,.82);
  const mesh=make(),v=mesh.geometry.attributes.position;
  assert.ok(mesh.geometry.index&&mesh.geometry.boundingSphere.radius>0);
  assert.deepEqual(v.array,make().geometry.attributes.position.array);
  for(let i=0;i<v.count;i++)assert.ok(v.getY(i)>=0&&v.getY(i)<.69);
 }
 assert.equal(JSON.stringify(f),before);
 const inn=innJoinery(T,new T.Group(),y=>12*y);
 const inlay=rangeInlay(T,new T.Group(),new T.Group());
 for(const obj of [inn,...inlay]){
  assert.ok(obj.geometry.attributes.position.array.every(Number.isFinite));
  assert.ok(obj.geometry.index.count<30000);
 }
 const materials=[1,2,3,4].map(()=>new T.MeshStandardMaterial());
 const maps=planeWood(T,materials);assert.equal(maps.length,4);
 assert.equal(maps[0].source,maps[2].source);
});
