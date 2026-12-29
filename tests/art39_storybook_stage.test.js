import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeStorybook} from '../src/three_storybook.js';

const shots='dawn book smile open ink pot voice mistake turn hello hear invite name return question skill request give yes end'.split(' ');
const empty={crew:{helper:{hired:false}},inventory:{chicken:2},service:{time:17},nfStory:{active:{cursor:0}}};
const hired={crew:{helper:{hired:true,ldId:'raccoon',station:0}}};
const visible=(object)=>{
 assert.ok(object);
 for(let p=object;p;p=p.parent)if(!p.visible)return false;
 return true;
};
function check(fn){
 const stage=makeStorybook(T);
 try{
  fn(stage,name=>stage.scene.getObjectByName(name),(shot,time=1.8,calm=false,w=390,h=844)=>{
   const state=structuredClone(shot==='end'?hired:empty);
   assert.equal(stage.play(state,shot,time,calm,w,h),true,shot);
   stage.scene.updateMatrixWorld(true);
   assert.deepEqual(state,shot==='end'?hired:empty);
  });
 }finally{stage.dispose()}
}
test('ART39 | the visitor cannot work before joining or appear before the voice has been answered',()=>{
 check((stage,get,show)=>{
  assert.equal(stage.play(empty,'end',0,false,390,844),false);
  assert.equal(stage.play({crew:{helper:{hired:true,ldId:'rabbit'}}},'end',0,false,390,844),false);
  assert.equal(stage.play(empty,'lesson',0,false,390,844),false);
  for(const shot of ['voice','mistake','turn','hello','name','return','give','yes','end','book','ink','voice']){
   show(shot);
   assert.equal(visible(get('ld-crew-raccoon')),shots.indexOf(shot)>=8,shot);
   assert.equal(visible(get('shared-ladle')),['give','yes','end'].includes(shot),shot);
   assert.equal(visible(get('blank-journal')),['book','ink'].includes(shot),shot);
   assert.equal(visible(get('quill')),shot==='ink',shot);
   assert.equal(get('inn-half-door').rotation.y===0,['ink','voice','mistake','turn','hello','name'].includes(shot),shot);
  }
 });
});

test('ART39 | the turning leaf, double ring, arrival and handoff are driven solely by the current shot',()=>{
 check((stage,get,show)=>{
  show('book',0);
  assert.equal(get('turning-leaf').rotation.z,0);
  show('book',.55);
  assert.ok(Math.abs(get('turning-leaf').rotation.z-Math.PI*.5)<.15);
  show('book',0,true);
  assert.ok(get('turning-leaf').rotation.z>3);
  show('return',0);
  const outside=get('ld-crew-raccoon').position.z;
  show('return',1.6);
  assert.ok(get('ld-crew-raccoon').position.z-outside>1);
  for(const shot of ['skill','hear']){
   for(const time of [.604,.947]){
    show(shot,time);assert.ok(get('pot-lid').position.y>.287);
    show(shot,time,true);assert.equal(get('pot-lid').position.y,.279);
   }
   show(shot,.798);assert.equal(get('pot-lid').position.y,.279);
  }
  show('give',0);
  const before=get('shared-ladle').position.x;
  show('give',1.5);
  assert.ok(get('shared-ladle').position.x>before+.08);
  show('yes',2);
  const owner=get('shared-ladle').position.clone();
  show('end',0);
  assert.ok(get('shared-ladle').position.distanceTo(owner)<.01);
  show('end',2.8);
  assert.ok(get('shared-ladle').position.x>owner.x+.14);
 });
});

test('ART39 | the same spoon stays in the offering hand, then in the paw as it rises',()=>{
 check((stage,get,show)=>{
  const spoon=get('shared-ladle');
  const inSpoon=name=>spoon.worldToLocal(get(name).getWorldPosition(new T.Vector3()));
  for(const shot of ['give','yes','end'])for(let i=0;i<=56;i++){
   const t=i/20;
   show(shot,t);
   if(shot!=='end')assert.ok(inSpoon('offering-hand').length()<.001);
   const {x,y,z}=inSpoon('receiving-paw');
   if(shot==='give')assert.ok(x>.375);
   if(shot==='end'||(shot==='yes'&&t>=1.1)){
    assert.ok(x>.23&&x<.279,shot+' handle at '+t);
    assert.ok(Math.hypot(y,z)<.025,shot+' contact at '+t);
   }
  }
 });
});

test('ART39 | a reduced-motion hold does not drift, and the closing reaction uses the real report',()=>{
 check((stage,get,show)=>{
  const matrices=()=>{
   const result=[];
   stage.scene.traverseVisible(o=>result.push(o.matrixWorld.toArray()));
   return result;
  };
  for(const shot of ['book','hello','return','skill','yes','end']){
   show(shot,0,true);
   const first=matrices();
   show(shot,318,true);
   assert.deepEqual(matrices(),first,shot);
  }
  for(const [served,profit,mood] of [[0,0,'sad'],[1,-3,'sad'],[1,1,'joy']]){
   const state={report:{served,profit}};
   assert.ok(stage.play(state,'ink',2.5,false,390,844));
   assert.equal(get('Kett').userData.emotion,mood);
   assert.deepEqual(state,{report:{served,profit}});
  }
 });
});

test('ART39 | every shot composes in the upper part of tall, short, and compact screens, including a cold resume',()=>{
 check((stage,get,show)=>{
  for(const [w,h] of [[320,568],[390,844],[430,624]]){
   for(const shot of [...shots].reverse()){
    for(const t of [0,.481,2.67]){
     show(shot,t,false,w,h);
     let meshes=0,triangles=0;
     stage.scene.traverseVisible(o=>{
      assert.ok(o.matrixWorld.elements.every(Number.isFinite),shot+' '+o.name);
      if(o.isMesh){meshes++;triangles+=(o.geometry.index??o.geometry.attributes.position).count/3}
     });
     assert.ok(meshes<170&&triangles<53000,shot);
     const framed=object=>{
      const p=object.getWorldPosition(new T.Vector3()).project(stage.camera);
      assert.ok(Math.abs(p.x)<.98&&p.y>-.12&&p.y<.946&&Math.abs(p.z)<1,shot+' '+object.name+' '+p.toArray());
     };
     if(shot==='book')framed(get('blank-journal'));
     else if(shots.indexOf(shot)<8)framed(get('chef-eye'));
     if(shots.indexOf(shot)>=8&&(!['hello','turn'].includes(shot)||t>1))framed(get('ld-crew-raccoon').getObjectByName('eye'));
     if(['yes','give','end'].includes(shot))framed(get('shared-ladle'));
    }
   }
  }
 });
});

test('ART39B | the selected recording articulates only the cook, follows audio time, and releases on silence',()=>{
 check((stage,get)=>{
  const mouth=get('chef-smile'),attr=mouth.geometry.attributes.position;
  const draw=(shot,at,calm=false)=>{
   assert.ok(stage.play(empty,shot,1.45,calm,390,844,at));
   assert.equal(mouth.geometry.attributes.position,attr);
   assert.ok(attr.array.every(Number.isFinite));
   return attr.array.slice();
  };
  for(const [shot,open,rest] of [['dawn',1.67,1.1],['pot',1.34,2.62],['mistake',1.4,.3],['give',1.11,1.95]]){
   const base=draw(shot,-1);
   assert.notDeepEqual(draw(shot,open),base);
   assert.deepEqual(draw(shot,rest),base);
   assert.deepEqual(draw(shot,open,true),draw(shot,-1,true));
   assert.notDeepEqual(draw(shot,open),base);
   assert.deepEqual(draw(shot,-1),base);
  }
  const wide=draw('give',1.12),round=draw('give',1.38),closed=draw('give',6.11);
  const values=(xyz,axis)=>xyz.filter((_,i)=>i%3===axis);
  const span=(xyz,axis)=>Math.max(...values(xyz,axis))-Math.min(...values(xyz,axis));
  assert.ok(span(wide,0)>span(round,0));
  assert.ok(span(closed,1)<span(wide,1)*.5);
  assert.deepEqual(draw('give',1.12),wide);
  for(const shot of ['turn','hear','hello','yes'])assert.deepEqual(draw(shot,1.12),draw(shot,-1));
 });
});
