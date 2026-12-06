import test from 'node:test';
import assert from 'node:assert/strict';
import {nf09AppraiserActor} from '../src/home_kitchen_v013j.js';
import {ldFurnitureBlocked} from '../src/restaurant_scene_v075.js';
const options=[{ratingAttempt:true},{secondStarStage:1},{secondStarStage:2},{thirdStarJudgeIds:['judge']}];
const fixture=(flag,tableCount)=>({cb3Trial:true,activeWorld:'hearth',phase:'service',dining:{tableCount},service:{time:0,events:[],...flag}});
test('NF11: all appraisal types and room sizes have continuous furniture-safe entry',()=>{
 for(const flag of options)for(const count of [2,3,4]){
  const s=fixture(flag,count),initial=structuredClone(s);
  const origin=nf09AppraiserActor(s,0);
  assert.equal(origin.x,.5);assert.equal(origin.y,.945);assert.equal(origin.direction,'up');assert.ok(origin.walk);
  let prev=origin;
  for(let frame=1;frame<=240;frame++){
   const t=frame/60,p=nf09AppraiserActor(s,t),distance=Math.hypot((p.x-prev.x)*10,(p.y-prev.y)*16);
   assert.ok(distance<=.026,'adjacent frame jump '+distance);
   assert.ok(!ldFurnitureBlocked(s,p.x,p.y),'furniture collision '+JSON.stringify(p));
   assert.equal(p.walk,t<3);
   if(t<3)assert.equal(p.activity,'walk');
   if(p.x<.499&&t<3)assert.equal(p.direction,'left');
   prev=p;
  }
  assert.ok(Math.abs(prev.x-.15)<1e-9);assert.equal(prev.y,.895);assert.equal(prev.direction,'up');
  assert.deepEqual(s,initial);
 }
});
test('NF11: fractional sim time, pause, reload and reduced motion use the same path',()=>{
 const s=fixture({secondStarStage:2},4);s.service.time=1;
 const a=nf09AppraiserActor(s,1.1),b=nf09AppraiserActor(s,1.2);
 assert.ok(a.x>b.x,'movement within a single integer tick');
 assert.deepEqual(nf09AppraiserActor(s,1.2),b);
 assert.deepEqual(nf09AppraiserActor(structuredClone(s),1.2),b);
 const calm=nf09AppraiserActor(s,1.2,true);assert.equal(calm.x,b.x);assert.equal(calm.y,b.y);
 s.service.time=4;s.service.events=[{t:3,type:'served'}];
 const arrived=nf09AppraiserActor(s,4.1);
 assert.equal(arrived.activity,'inspect');assert.equal(arrived.walk,false);
});
test('NF11: report and ordinary service do not replay or fabricate entry',()=>{
 const s=fixture({},2);
 assert.equal(nf09AppraiserActor(s,2),null);
 s.service.ratingAttempt=true;s.activeWorld='cloud';assert.equal(nf09AppraiserActor(s,2),null);
 s.activeWorld='hearth';s.phase='report';s.report={secondRating:{passed:true}};s.service=null;
 const a=nf09AppraiserActor(s,0);assert.ok(Math.abs(a.x-.15)<1e-9);assert.equal(a.y,.895);assert.equal(a.activity,'chat');assert.equal(a.walk,false);
});
