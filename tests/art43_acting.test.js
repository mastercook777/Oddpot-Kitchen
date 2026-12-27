import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeStorybook} from '../src/three_storybook.js';
import {makeLivingCrew} from '../src/three_ld01_crew.js';
import {roundedFactory} from '../src/three_y1_models.js';

const scenes=[
 ['mushroom','pack','pan'],
 ['knock','recognize','parcel','rest','warm','tomorrow'],
 ['early','delivery','home','roles','carry','welcome','together']
];
const crew=Object.freeze({helper:Object.freeze({hired:true,ldId:'raccoon'}),waiter:Object.freeze({hired:true,ldId:'rabbit'})});
function stageTest(run){
 const stage=makeStorybook(T),{scene,camera}=stage;
 const get=id=>scene.getObjectByName(id);
 const point=(o,...xyz)=>o.localToWorld(new T.Vector3(...xyz));
 function draw(shot,t,opt={}){
  const {helper=true,met=true,at=t,still=false,waiting=false,w=390,h=844,variant=shot}=opt;
  const script=Object.freeze({shot,helper,met,variant});
  const game=Object.freeze({crew});
  assert.ok(stage.play(game,shot,t,still,w,h,at,true,variant,waiting,script),shot);
  scene.updateMatrixWorld(true);
 }
 try{run({stage,draw,get,point,camera})}finally{stage.dispose()}
}

test('ART43 | every scene begins from the last real image, including a hurried page turn',()=>{
 stageTest(({draw,camera,get})=>{
  draw('yes',.5);
  assert.equal(get('ld-crew-rabbit'),undefined);
  for(const pages of scenes){
   let prev;
   for(const shot of pages){
    draw(shot,0);
    if(prev)assert.ok(camera.matrixWorld.equals(prev),shot);
    draw(shot,.317);
    prev=camera.matrixWorld.clone();
   }
  }
  draw('pot',1.2);
  assert.equal(get('third-place').visible,false);
  assert.equal(get('ld-crew-raccoon').visible,false);
  assert.equal(get('inn-half-door').rotation.y,0);
  assert.equal(get('cleaning-cloth').visible,true);
 });
});

test('ART43 | a cold resume allows missing the night and never invents a helper or a job',()=>{
 stageTest(({draw,stage,get})=>{
  for(const met of [false,true])for(const helper of [false,true]){
   for(const shot of scenes[2]){
    const variant=!met&&['early','delivery'].includes(shot)?shot+'-new':
     !helper&&['roles','welcome'].includes(shot)?shot+'-alone':shot;
    draw(shot,1.7,{helper,met,variant});
    assert.equal(get('ld-crew-raccoon').visible,helper,shot);
    assert.equal(get('ld-crew-rabbit').visible,true);
   }
  }
  for(const waiter of [undefined,{ldId:'rabbit',hired:false},{ldId:'boar',hired:true}]){
   assert.equal(stage.play({crew:{waiter}},'together',.5,false,390,844),false);
  }
  for(const shot of scenes[1]){
   assert.equal(stage.play({},shot,1.8,false,390,844),true);
   assert.equal(get('service-tray').visible,false);
  }
 });
});

test('ART43 | the rabbit articulates only in a speaking performance and returns to her original smile',()=>{
 const actor=makeLivingCrew(T,roundedFactory(T),'rabbit');
 const pos=actor.root.getObjectByName('friendly-smile').geometry.attributes.position;
 function shape(opt){
  actor.update(1.56,{facing:'front',emotion:'neutral',...opt});
  return pos.array.slice();
 }
 const base=shape({});
 for(const viseme of 'mieaou'){
  const spoken=shape({viseme,storytelling:true});
  assert.notDeepEqual(spoken,base);
  assert.ok(spoken.every(Number.isFinite));
  for(const extra of [{storytelling:false},{calm:true},{field:{}},{hearth:true},{viseme:''}]){
   assert.deepEqual(shape({viseme,storytelling:true,...extra}),base);
  }
 }
 assert.equal(actor.rig.ears.length,2);
 for(const ear of actor.rig.ears)assert.equal(ear.parent,actor.rig.head);
});

test('ART43 | the field pan follows the raised paw. A knock brings the camera and ears toward the gate',()=>{
 stageTest(({draw,get,point,camera})=>{
  draw('pan',1.88);
  const pan=get('travel-pan'),hand=get('pan-paw');
  assert.equal(get('ld-crew-rabbit').visible,false);
  const start=point(pan,0,.304,0);
  assert.ok(start.y>.87);
  for(let i=0;i<20;i++){
   draw('pan',1.88+.037*i);
   assert.ok(point(pan).distanceTo(point(hand))<.001);
  }
  assert.ok(point(pan,0,.304,0).distanceTo(start)>.218);
  draw('knock',.4);
  const startDoor=camera.matrixWorld.clone();
  draw('knock',2.2);
  assert.ok(!camera.matrixWorld.equals(startDoor));
  const ear=get('rabbit-ear').parent;
  draw('parcel',.934);
  const alert=Math.abs(ear.rotation.z);
  draw('parcel',2.042);
  assert.ok(Math.abs(ear.rotation.z)>alert+.135);
  assert.equal(get('inn-half-door').rotation.y,0);
  draw('parcel',4.53);
  assert.ok(get('inn-half-door').rotation.y>1.43);
  draw('rest',0);
  assert.ok(get('inn-half-door').rotation.y>1.43);
  assert.ok(get('ld-crew-rabbit').position.z<-1.065);
  draw('rest',3.39);
  assert.ok(get('ld-crew-rabbit').position.z>-.15);
 });
});

test('ART43 | an uninterrupted transfer keeps the tray on the counter until both paws have it',()=>{
 stageTest(({draw,get,point})=>{
  draw('roles',2.55);
  const tray=get('service-tray'),paws=[get('tray-left'),get('tray-right')];
  const hand=()=>point(get('offering-hand')).distanceTo(point(tray,-.217,.027,-.062));
  const paw=i=>point(paws[i]).distanceTo(point(tray,(i?1:-1)*.177,.051,-.112));
  const level=tray.position.y;
  assert.ok(hand()<.01);
  for(let i=0;i<=126;i++){
   const t=i/30;
   draw('carry',t);
   assert.equal(tray,get('service-tray'));
   if(t<.743){
    assert.ok(hand()<.01);
    assert.equal(tray.position.y,level);
   }
   if(t>=.695)assert.ok(paw(0)<.01&&paw(1)<.01,'both paws at '+t);
  }
  assert.ok(tray.position.y>level+.09&&hand()>.22);
  for(const shot of ['welcome','together']){
   draw(shot,2.04);
   assert.ok(paw(0)<.01&&paw(1)<.01,shot);
  }
 });
});

test('ART43 | a held breath, a quiet fallback, and reduced motion have independent clocks',()=>{
 stageTest(({draw,get,camera})=>{
  draw('home',1);
  const start=camera.matrixWorld.clone();
  draw('home',5,{at:1});
  assert.ok(camera.matrixWorld.equals(start));
  draw('home',7.91,{at:3.91});
  assert.ok(!camera.matrixWorld.equals(start));
  draw('roles',2.5,{at:-1,waiting:true});
  assert.ok(get('service-tray').position.x<.42);
  draw('roles',3.6,{at:1.1});
  assert.ok(get('service-tray').position.x>.452);
  draw('carry',1.9,{at:-1});
  assert.ok(get('service-tray').position.y>.61);
  for(const shot of scenes.flat()){
   draw(shot,.21,{still:true});
   const frame=()=>[camera,get('Kett'),get('ld-crew-rabbit'),get('service-tray'),get('travel-pan')]
    .map(o=>o.matrixWorld.elements.slice());
   const prev=frame();
   draw(shot,44,{still:true});
   assert.deepEqual(frame(),prev,shot);
  }
 });
});

test('ART43 | pan stays above the counter on the forward swing and clears both head and torso',()=>{
 stageTest(({draw,get})=>{
  const p=new T.Vector3(),v=new T.Vector3(),head=new T.Matrix4(),body=new T.Matrix4();
  for(const shot of scenes[0]){
   for(let tick=0;tick<=187;tick++){
    draw(shot,tick/30);
    const bowl=get('camp-skillet'),vertices=bowl.geometry.attributes.position;
    const face=get('ld-crew-raccoon').getObjectByName('nose').parent;
    head.copy(face.matrixWorld).invert();
    body.copy(face.parent.matrixWorld).invert();
    for(let i=0;i<vertices.count;i++){
     p.fromBufferAttribute(vertices,i).applyMatrix4(bowl.matrixWorld);
     if(p.z>.168)assert.ok(p.y>.535,'counter at '+shot+' '+tick);
     v.copy(p).applyMatrix4(head);
     assert.ok(Math.hypot(v.x/.348,v.y/.259,v.z/.305)>1,'muzzle at '+shot+' '+tick);
     v.copy(p).applyMatrix4(body);
     assert.ok(Math.hypot(v.x/.247,(v.y-.478)/.29,v.z/.208)>1,'apron at '+shot+' '+tick);
    }
   }
  }
 });
});

test('ART43 | the pot clears Ahu’s reply and the cook takes the real handle before the group waves',()=>{
 stageTest(({draw,get,point,camera})=>{
  const ray=new T.Raycaster();ray.camera=camera;
  for(const [w,h] of [[320,568],[390,844],[520,832]]){
   for(const shot of ['recognize','roles']){
    for(const t of [.73,1.84,2.87,4.14,5.91]){
     draw(shot,t,{w,h});
     const lip=get('ld-crew-raccoon').getObjectByName('friendly-smile');
     const mouth=point(lip,...lip.geometry.boundingSphere.center.toArray());
     const v=mouth.clone().sub(camera.position);
     ray.far=v.length();
     ray.set(camera.position,v.normalize());
     assert.equal(ray.intersectObject(get('singing-pot')).filter(hit=>!hit.object.isSprite).length,0);
     assert.ok(Math.abs(mouth.project(camera).x)<1);
    }
   }
  }
  draw('welcome',9.13);
  const pot=get('singing-pot'),palm=get('wiping-hand'),paw=get('pan-paw');
  const low=point(paw).y;
  for(let i=0;i<=84;i++){
   draw('together',i/30);
   assert.ok(point(pot,.246,.224,0).distanceTo(point(palm))<.001);
  }
  assert.ok(point(paw).y>low+.136);
  assert.equal(get('ld-crew-raccoon').userData.emotion,'neutral');
 });
});

test('ART43 | the group portrait stays inside the room at both edges of a short display',()=>{
 stageTest(({draw,camera})=>{
  const ray=new T.Raycaster(),hit=new T.Vector3();
  const wall=new T.Plane(new T.Vector3(0,0,1),1.17);
  const floor=new T.Plane(new T.Vector3(0,1,0),0);
  // The app centres a narrow canvas on the 568×320 and 844×390 screens.
  for(const [w,h] of [[278,320],[338,390],[390,844],[568,320],[844,390]]){
   for(const helper of [true,false])for(const still of [false,true]){
    for(const t of still?[0]:[0,.68,1.38,2.03,2.81]){
     draw('together',t,{w,h,helper,still});
     for(const x of [-1,1])for(let i=0;i<=24;i++){
      ray.setFromCamera({x,y:1-i/20},camera);
      ray.ray.intersectPlane(wall,hit);
      if(hit.y<0)ray.ray.intersectPlane(floor,hit);
      assert.ok(hit.x> -3.26&&hit.x<3.20,[w,h,t,x,hit.x].join(' '));
     }
    }
   }
  }
 });
});

test('ART43 | each of the nineteen lines moves only its own mouth on the decoded clock',()=>{
 const cues={
  mushroom:['raccoon',.61],pack:['chef',.63],pan:['raccoon',.814],
  knock:['rabbit',.837],recognize:['raccoon',.82],parcel:['rabbit',.52],rest:['chef',1.23],
  warm:['rabbit',.813],tomorrow:['chef',1.025],early:['rabbit',.77],delivery:['chef',.823],
  home:['rabbit',3.36],roles:['raccoon',1.97],carry:['rabbit',.61],welcome:['chef',9.25],
  'early-new':['rabbit',1.47],'delivery-new':['chef',1.21],'roles-alone':['chef',1.67],'welcome-alone':['chef',1.33]
 };
 stageTest(({draw,get})=>{
  for(const [variant,[actor,at]] of Object.entries(cues)){
   const shot=variant.split('-')[0];
   const opt={helper:!variant.endsWith('-alone'),met:!variant.endsWith('-new'),variant};
   function mouths(at){
    draw(shot,9.95,{...opt,at});
    const lip=name=>get('ld-crew-'+name).getObjectByName('friendly-smile');
    const shape=o=>o.geometry.attributes.position.array.slice();
    return {chef:shape(get('chef-smile')),rabbit:shape(lip('rabbit')),raccoon:shape(lip('raccoon'))};
   }
   const active=mouths(at),idle=mouths(-1);
   for(const id in active){
    if(id===actor)assert.notDeepEqual(active[id],idle[id],variant);
    else assert.deepEqual(active[id],idle[id],variant+' listener '+id);
   }
  }
 });
});
