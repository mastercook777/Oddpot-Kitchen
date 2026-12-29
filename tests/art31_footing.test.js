import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeBattleFooting} from '../src/three_art31_footing.js';
import {makeChefY2} from '../src/three_y2b_chef.js';
import {roundedFactory} from '../src/three_y1_models.js';

const sine=Math.sin(55*Math.PI/180);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
const centre=leg=>leg.localToWorld(new T.Vector3(0,-.265,.045));
function sole(leg){
 const c=Math.cos(leg.rotation.x),s=Math.sin(leg.rotation.x);
 return leg.position.y-.265*c-.045*s-Math.hypot(.09*c,.17*s);
}
function runner(type='WOK'){
 const hero=makeChefY2(T,roundedFactory(T),true);
 const {root,rig:{legs}}=hero;
 root.scale.setScalar(.82);
 const h={steps:0,moveX:0,moveY:1};
 const f={moving:false,weapon:{type},pos:{x:1,y:2},hearthStep:h};
 const solve=makeBattleFooting(legs);
 let t=0;
 function frame(dt,moving,travel=0,aim=travel,reduced=false){
  t+=dt;
  const d=moving?dt*2.8:0;
  f.moving=moving;
  h.moveX=Math.sin(travel);h.moveY=Math.cos(travel);
  h.steps+=d;
  f.pos.x+=d*h.moveX;f.pos.y+=d*h.moveY;
  root.position.set(f.pos.x,0,f.pos.y/sine);
  hero.update(t,{field:f,moving,calm:reduced,facing:'front'});
  const before=JSON.stringify(f);
  const gait=solve(f,aim,sine,t,reduced);
  root.rotation.y=gait.root;
  assert.equal(JSON.stringify(f),before);
  close(Math.cos(gait.root+gait.torso),Math.cos(aim));
  close(Math.sin(gait.root+gait.torso),Math.sin(aim));
  return gait;
 }
 return {frame,legs,f};
}

test('ART31 engine distance fixes stride, planted soles stay put, and the knee folds under the apron',()=>{
 for(const hz of [30,60,120]){
  const {legs,frame}=runner();
  for(const [travel,aim] of [[0,0],[Math.PI/2,Math.PI/2],[.65,Math.PI+.3]]){
   const slots=[null,null];
   let paired=0,high=0,tuck=0,air=0;
   const first=frame(.41,true,travel,aim);
   let gait;
   for(let i=1;i<=hz;i++){
    gait=frame(1/hz,true,travel,aim);
    assert.equal(gait.retreat,aim>Math.PI);
    const y=legs.map(sole);
    if(Math.min(...y)>.002)air++;
    for(const [j,leg] of legs.entries()){
     assert.ok(y[j]>=-1e-7);
     high=Math.max(high,y[j]);
     if(y[j]>.1)tuck=Math.max(tuck,-leg.knee.rotation.x);
     assert.ok(leg.rotation.x>-.41&&leg.knee.rotation.x<=0);
     const boot=gait.feet[j].support?centre(leg):null;
     if(boot&&slots[j]){
      close(boot.x,slots[j].x);close(boot.z,slots[j].z);paired++;
     }
     slots[j]=boot;
    }
   }
   const beats=(gait.time-first.time)*11/Math.PI;
   assert.ok(beats>4.2&&beats<4.6);
   assert.ok(paired>hz*.25&&air>hz*.1);
   assert.ok(tuck>.98&&high>.145);
  }
 }
});

test('ART31 stops from every phase return to a stable stagger with no floating hold',()=>{
 for(const type of ['WOK','POT','GRILL','STEAM']){
  const {frame,legs,f}=runner(type);
  for(let i=0;i<22;i++){
   f.hearthStep.steps=i*.061;
   frame(.35,true);
   for(let j=0;j<14;j++){
    const gait=frame(1/60,false);
    assert.ok(Math.min(...legs.map(sole))<1e-6);
    if(j===0)assert.ok(gait.run>.8);
    if(j===13){
     close(gait.run,0);
     legs.forEach(leg=>close(sole(leg),0));
     const p=legs.map(centre);
     assert.ok(p[1].x-p[0].x>.23);
     assert.ok(Math.abs(p[1].z-p[0].z)>.09);
    }
   }
  }
 }
});

test('ART31 a hard turn banks with no crossed feet, a paused redraw repeats the pose, and reduced motion stays level',()=>{
 for(const calm of [false,true]){
  const {frame,legs}=runner('WOK');
  let held=0,lean=0,lift=0;
  for(let i=0;i<90;i++){
   const moving=i>=3&&i<77,travel=i<25?0:i<44?1.49:3.13;
   const aim=i<55?travel:.28;
   const gait=frame(1/60,moving,travel,aim,calm);
   const before=legs.map(centre);
   assert.equal(frame(0,moving,travel,aim,calm),gait);
   legs.forEach((leg,index)=>{
    close(centre(leg).distanceTo(before[index]),0);
    assert.ok(new T.Box3().setFromObject(leg,true).min.y>=-1e-6);
   });
   assert.ok(legs[1].position.x-legs[0].position.x>.249);
   if(calm){
    close(gait.bank,0);close(gait.heave,0);close(gait.weight,0);
   }
   if(gait.run>.99&&Math.abs(gait.heave)>.021)held++;
   lean=Math.max(lean,Math.abs(gait.bank));
   lift=Math.max(lift,...legs.map(sole));
  }
  if(!calm)assert.ok(lean>.037&&held>8);
  else assert.ok(lift<.08);
 }
});
