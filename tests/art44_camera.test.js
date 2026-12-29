import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeStorybook} from '../src/three_storybook.js';

const state={crew:{helper:{hired:true,ldId:'raccoon'},waiter:{hired:true,ldId:'rabbit'}}};
const tracks=[
 ['dawn','book','smile','open'],['ink','pot','voice','mistake','hello','hear','invite','name'],
 ['return','question','skill','request','give','yes','end'],['mushroom','pack','pan'],
 ['knock','recognize','parcel','rest','warm','tomorrow'],
 ['early','delivery','home','roles','carry','welcome','together']
];
const pitch=cam=>Math.asin(-cam.getWorldDirection(new T.Vector3()).y);
const projected=(camera,...p)=>new T.Vector3(...p).project(camera);
test('ART44 | notes, letters and faces stay at room scale through dialogue, pauses and interrupted moves',()=>{
 const stage=makeStorybook(T);
 try{
  for(const [w,h] of [[320,690],[390,844],[430,624],[278,320]]){
   for(const group of tracks)for(const shot of group){
    for(const t of [0,.36,1.97,3.21,3.81,4.73,8]){
     assert.ok(stage.play(state,shot,t,false,w,h,t,true,shot,false,{helper:true,met:true,variant:shot}));
     const lens=stage.camera;
     assert.ok(pitch(lens)>.54&&pitch(lens)<.725,shot+' tilt');
     // A metre at the worktop must leave room for the other actors.
     const span=(projected(lens,.5,1,0).x-projected(lens,-.5,1,0).x)/2;
     assert.ok(span>.118&&span<.27,shot+' '+t+' '+span);
     if(group!==tracks[0]){
      for(const k of [-1.28,1.28]){
       const p=projected(lens,k,.53,.51);
       assert.ok(Math.abs(p.x)<.9&&p.y>-.28&&p.y<.8,shot+' worktop');
      }
     }
    }
   }
  }
 }finally{stage.dispose()}
});

test('ART44 | the shared diner view keeps the whole work area around the journal through all four opening pages',()=>{
 const stage=makeStorybook(T),scene=new T.Scene(),player=new T.Group();
 const w=390,h=844,p=.873;
 const frame={target:[5,0,8.35],position:[5,54*Math.sin(p),8.35+54*Math.cos(p)],fov:22};
 const canvas={clientWidth:w,clientHeight:h,dataset:{},getContext:()=>({drawImage(){}})};
 const renderer={domElement:{width:w,height:h},render(_,lens){
  assert.ok(pitch(lens)>.63&&pitch(lens)<.72);
  const center=projected(lens,6.6,1.01,4.9);
  assert.ok(center.x>0&&center.x<.56&&center.y>.12&&center.y<.53);
  for(const x of [3.1,8.43])assert.ok(Math.abs(projected(lens,x,1.01,4.9).x)<.99);
 }};
 try{
  for(const shot of tracks[0])for(const t of [0,.35,1.94,4]){
   stage.play(state,shot,t,false,w,h,t,true);
   assert.ok(stage.morning(canvas,0,{scene,renderer,frame,player,sun:{},hemi:{}}));
  }
 }finally{stage.dispose()}
});

test('ART44 | both visits play across the restaurant floor and leave its renderer free of actors',()=>{
 const stage=makeStorybook(T,true),scene=new T.Scene(),doors=[new T.Group(),new T.Group()];
 scene.add(...doors);
 const frontZ=14.048,canvas={dataset:{},getContext:()=>({drawImage(){}})};
 try{
  for(const [clientWidth,clientHeight] of [[390,844],[278,320],[320,568]]){
   Object.assign(canvas,{clientWidth,clientHeight});
   for(const group of tracks.slice(1))for(const page of group){
    for(const age of [0,1,2.43,5]){
     const night=group===tracks[1]||group===tracks[4];
     stage.play(state,page,age,false,clientWidth,clientHeight,age,true,page,false,{helper:true,met:true,variant:page});
     const renderer={domElement:{width:clientWidth,height:clientHeight},render(room,lens){
      assert.equal(room,scene);
      assert.equal(room.getObjectByName('inn-half-door'),undefined);
      assert.ok(room.getObjectByName('offering-hand'));
      if(['turn','hello','knock','parcel'].includes(page)&&age===5){
       for(const [x,y,z] of [[5,.68,frontZ+.46],[6.58,1.62,4.38]]){
        const q=projected(lens,x,y,z),height=.5-.5*q.y;
        assert.ok(Math.abs(q.x)<.93&&height>.01&&height<(clientHeight===320?.49:.63),
         page+' '+clientWidth+' '+q.x+' '+height);
       }
      }
     }};
     assert.ok(stage.inHouse(canvas,page,age,false,{scene,renderer,doors,frontZ}));
     assert.equal(canvas.dataset.lens,night?'diner-night':'diner-day');
     assert.deepEqual(scene.children,doors);
     assert.ok(stage.scene.getObjectByName('offering-hand'));
    }
   }
  }
 }finally{stage.dispose()}
});
