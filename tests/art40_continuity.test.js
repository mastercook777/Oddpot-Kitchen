import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeStorybook} from '../src/three_storybook.js';

const same=(a,b)=>a.elements.every((x,i)=>Math.abs(x-b.elements[i])<1e-8);
const view=c=>c.projectionMatrix.clone().multiply(c.matrixWorldInverse);

test('ART40 | a page turn inherits the photographed position, even mid-travel',()=>{
 const set=makeStorybook(T);
 try{
  for(const shots of [['dawn','book','smile','open'],['ink','pot','voice','mistake','turn','hello','hear','invite','name'],['return','question','skill','request','give','yes','end']]){
   let old;
   for(const page of shots){
    const play=(age,calm=false)=>set.play({crew:{helper:{hired:true,ldId:'raccoon'}}},page,age,calm,390,844,-1,true);
    assert.ok(play(0));
    if(old)assert.ok(same(old,view(set.camera)),page);
    assert.ok(play(.37));
    old=view(set.camera);
   }
  }
  set.play({},'dawn',2,false,390,844,-1,true);
  const wide=view(set.camera);
  set.play({},'book',0,true,390,844,-1,true);
  assert.ok(!same(wide,view(set.camera)));
 }finally{set.dispose()}
});

test('ART40 | the camera rises to the live perspective and Kett clears the service counter on either route',()=>{
 for(const [width,height,x] of [[320,545,2.25],[390,844,7.75],[520,832,5]]){
  const set=makeStorybook(T),stage=new T.Scene(),player=new T.Group();
  player.position.set(x,0,5.872);player.rotation.y=Math.PI;
  const canvas={dataset:{},getContext:()=>({drawImage(){}})};
  const target=[5,0,8.35],pitch=50*Math.PI/180,dist=54;
  const frame={target,position:[5,Math.sin(pitch)*dist,8.35+Math.cos(pitch)*dist],fov:22,aspect:width/(height-112)};
  const final=new T.PerspectiveCamera(22,frame.aspect,.035,200);
  final.position.set(...frame.position);final.lookAt(...frame.target);final.updateMatrixWorld(true);
  let lens,feet,old;
  const renderer={domElement:{width,height},render(scene,camera){
   scene.updateMatrixWorld(true);
   feet=scene.getObjectByName('Kett').getWorldPosition(new T.Vector3());
   assert.ok(scene.getObjectByName('blank-journal'));
   lens=camera.clone();
  }};
  try{
   for(let i=0;i<=80;i++){
    const p=i/80;
    Object.assign(canvas,{clientWidth:width,clientHeight:height-Math.round(112*p)});
    set.play({},'open',1.95+p*2.51,false,width,canvas.clientHeight,-1,true);
    assert.ok(set.morning(canvas,p,{scene:stage,renderer,player,frame,sun:{intensity:1},hemi:{intensity:1}}));
    assert.equal(stage.children.length,0);
    assert.ok(set.scene.getObjectByName('Kett'));
    assert.ok(set.scene.getObjectByName('blank-journal'));
    assert.ok(feet.z<4.59||feet.z>5.2||feet.x>4&&feet.x<6);
    if(old)assert.ok(old.distanceTo(feet)<.36);
    old=feet;
   }
   assert.ok(same(view(lens),view(final)));
   assert.ok(feet.distanceTo(player.position)<1e-6);
   renderer.render=()=>{throw Error('context lost')};
   assert.throws(()=>set.morning(canvas,1,{scene:stage,renderer,player,frame,sun:{},hemi:{}}),/context lost/);
   assert.equal(stage.children.length,0);
   assert.ok(set.scene.getObjectByName('Kett'));
  }finally{set.dispose()}
 }
});
