import assert from 'node:assert/strict';
import {enterField,completeFieldSegment,chooseFieldBranch,save,load} from '../../src/engine.js';
import {stepActionField,startActionField,useFieldSkill} from '../../src/field_v04.js';
import {fieldTilePath} from '../../src/field_rules_v011a.js';
import {portDeckModel} from '../../src/three_cloud_voyage.js';
import {y3Eligible} from '../../src/three_y3_forest.js';
import * as THREE from '../../vendor/three-r170.module.min.js';

function start(s,route){
 assert.ok(enterField(s,route));assert.ok(startActionField(s));
 assert.ok(y3Eligible(s));
}
function reload(s){
 const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),storage=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  setItem:(key,value)=>storage.set(key,value),getItem:key=>storage.get(key)
 }});
 try{save(s,'harbor-test');return load('harbor-test');}
 finally{if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage;}
}
function deck(f){
 const root=new THREE.Group(),snapshot=JSON.stringify(f);
 const model=portDeckModel(THREE,root,f,.82);
 model.update(0,f,false);model.update(.5,f,true);
 assert.equal(JSON.stringify(f),snapshot);
 const batches=root.children.filter(o=>o.isInstancedMesh);
 assert.ok(batches.length>2);
 for(const o of batches)assert.ok(o.instanceMatrix.array.every(Number.isFinite));
 for(const r of model.resources)r.dispose();
}
function head(s,id){
 const f=s.field;
 assert.ok(completeFieldSegment(s));assert.equal(f.segmentStatus,'choice');
 assert.ok(chooseFieldBranch(s,f.choices[id].choiceId));
 assert.ok(startActionField(s));
}
const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
function advance(s,p,skill=true){
 const f=s.field;
 let x=0,y=0;
 if(p&&distance(p,f.pos)>.09){
  const a=fieldTilePath(f,f.pos,p);
  assert.ok(a.length,'path '+f.zoneTitle);
  const target=a.length>1?a[1]:p;
  x=target.x-f.pos.x;y=target.y-f.pos.y;
 }
 if(skill&&f.enemies.some(e=>e.hp&&!f.voyage.shield&&distance(f.pos,e)<1.7))useFieldSkill(s);
 stepActionField(s,x,y,.05);
}
function touch(s,point,done){
 const f=s.field;
 for(let i=0;i<440&&s.phase==='field'&&!done();i++)advance(s,point);
 assert.ok(done(),f.zoneTitle+': '+point.label+' '+JSON.stringify({pos:f.pos,point,hp:f.hp,m:f.actionMessage,zone:f.zoneId,held:f.voyage.held}));
}
function stepPad(s,pad){
 assert.ok(pad,s.field.zoneTitle);
 const before=s.field.voyage;
 touch(s,pad,()=>s.field.voyage!==before||pad.role==='done'||(pad.role==='turn'&&!before.bonus));
}
function harvest(s){
 const n=s.field.nodes.find(o=>o.key==='target');
 touch(s,n,()=>n.claimed);
}
function fight(s){
 const f=s.field,e=f.enemies.find(o=>o.isBoss);
 assert.ok(e);
 for(let i=0;i<1300&&s.phase==='field'&&e.hp;i++){
  if(f.voyage.shield){
   stepPad(s,f.voyage.levers.find(p=>p.role==='break'));continue;
  }
  // Sidestep a locked hit, then close in again.
  const cells=e.squall?.cells;
  const avoid=cells&&cells.some(p=>distance(f.pos,p)<.64);
  const aim=avoid?{x:e.x+1,y:e.y+1}:e;
  advance(s,aim);
 }
 assert.equal(e.hp,0,f.zoneTitle+' HP '+f.hp+' Boss '+e.hp);
 assert.ok(f.hp>0);
 return e;
}
function chamber(s){
 const f=s.field,v=f.voyage;
 while(!v.complete){
  const current=v.order[v.held];
  stepPad(s,v.levers.find(p=>p.role==='relay'&&p.to===current));
 }
 stepPad(s,v.levers.find(p=>p.role==='gate'&&p.label!=='折返'));
}

export {start,head,harvest,fight,stepPad,chamber,deck,touch,reload};
