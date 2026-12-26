import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {makeChefY2} from '../src/three_y2b_chef.js';
import {makeLivingCrew,LD_BODY} from '../src/three_ld01_crew.js';
import {makeGuestFactory,reviewEmotion} from '../src/three_y6_guests.js';
import {Y6_SPECIES} from '../src/three_y6_life.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {dinerResponse,speakerSeat} from '../src/three_y2_diner.js';
import {createServiceRig} from '../src/three_y4a_service.js';
import {guestReview} from '../src/engine.js';

const rounded=roundedFactory(T);
const face=(root,name)=>Array.from(root.getObjectByName(name).geometry.attributes.position.array);
const mode=m=>m.root.userData.emotion;
const budget=root=>{
 let draws=0,tris=0;
 root.updateMatrixWorld(true);
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  draws++;
  tris+=(o.geometry.index??o.geometry.attributes.position).count/3;
  assert.ok(o.matrixWorld.elements.every(Number.isFinite));
  for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
 });
 return {draws,tris};
};

test('The review face fits beside a speech bubble or yields to actors, the edge and other bubbles',()=>{
 const p={x:45,y:130,width:120,height:36,baseX:112,baseY:166};
 const small={...p,x:5};
 const at=speakerSeat(p,[p],[],320,624);
 assert.ok(at.x<p.x&&at.x>=17);
 const right=speakerSeat(small,[small],[],320,624);
 assert.ok(right.x>small.width+small.x);
 const actor={x:right.x,y:right.y,width:22,height:24};
 assert.equal(speakerSeat(small,[small],[actor],320,624),null);
 assert.equal(speakerSeat(small,[small,{...p,x:161}],[],320,624),null);
});

test('An explicit review overrides a tempting but misleading score, including old saves',()=>{
 const dish={segment:'family',arrival:2,landedAt:19,patience:20,quality:90,fit:92,sat:85};
 const review=guestReview(dish);
 assert.equal(review.type,'late');
 assert.equal(reviewEmotion({...dish,reviewType:review.type}),'cross');
 assert.equal(reviewEmotion({...dish,reviewType:'taste'}),'sad');
 assert.equal(reviewEmotion({...dish,reviewType:'quality',regularGift:{count:1}}),'joy');
 assert.equal(reviewEmotion({...dish,reviewType:'late',reviewText:'多谢',regularRequest:{thanks:'多谢'}}),'joy');
 assert.equal(reviewEmotion({sat:77}),'joy');
 assert.equal(reviewEmotion({sat:46}),'sad');
 assert.equal(reviewEmotion({}),'neutral');
});

test('Six guest rigs react to real order phases and tea, retaining buffer identity and clearing on reuse',()=>{
 const factory=makeGuestFactory(T,rounded);
 for(const kind of Y6_SPECIES){
  const m=factory.create(kind),root=m.root;
  const eye=root.getObjectByName('guest-eye').geometry;
  const run=(order,at,emotion,id='guest')=>{
   const before=structuredClone(order);
   const life=m.update(at,{id,hearth:true,seated:true,calm:true,order});
   assert.equal(mode(m),emotion,kind+' '+order.status);
   assert.deepEqual(order,before);
   assert.equal(root.getObjectByName('guest-eye').geometry,eye);
   return life;
  };
  const initial=budget(root);
  run({status:'pickup'},8,'eager');
  const eager=face(root,'guest-eye');
  run({status:'queued',patience:11,arrival:0},8,'cross');
  run({status:'queued',patience:11,arrival:0,hearthTea:{t:7.6}},8,'joy');
  run({status:'eating',landedAt:7.39},8,'taste');
  run({status:'review',reviewAt:7,sat:87,reviewType:'delicious'},8,'joy');
  const joy=face(root,'guest-eye');
  const verdict=run({status:'review',reviewAt:7,sat:75,reviewType:'taste'},8,'sad');
  assert.equal(verdict.positive,false);
  const sad=face(root,'guest-eye');
  assert.notDeepEqual(joy,sad);
  assert.notDeepEqual(eager,sad);
  run({status:'left',leftAt:7.5},8,'sad');
  run({status:'ordering'},8,'neutral','another');
  assert.deepEqual(budget(root),initial);
  const fresh=factory.create(kind);
  assert.deepEqual(face(root,'guest-eye'),face(fresh.root,'guest-eye'));
 }
});

test('A guest follows the actual courier and the idle chef answers only the nearby table or a personal delivery',()=>{
 const o={id:'a',status:'delivering',deliveryRole:'waiter',deliveryAt:7.2};
 const waiter={kind:'waiter',id:'waiter',x:.54,y:.62};
 const chef={kind:'chef',id:'hero',x:.2,y:.27};
 const guest={kind:'family',id:o.id,x:.5,y:.62,seat:true,order:o};
 const cast=[waiter,guest,chef];
 const before=structuredClone(cast);
 assert.equal(dinerResponse(guest,cast,8).watchYaw,Math.PI/2);
 assert.equal(dinerResponse(waiter,cast,8),null);
 assert.deepEqual(cast,before);
 Object.assign(o,{status:'review',sat:88,reviewType:'delicious',reviewAt:7.28,deliveryMode:'waiter'});
 assert.equal(dinerResponse(chef,cast,8),null);
 assert.equal(dinerResponse(waiter,cast,8).emotion,'joy');
 assert.equal(dinerResponse({...waiter,plate:true},cast,8),null);
 assert.equal(dinerResponse({...waiter,working:true},cast,8),null);
 o.deliveryMode='hero';o.reviewType='late';
 const reaction=dinerResponse(chef,cast,8);
 assert.equal(reaction.emotion,'sad');
 assert.equal(dinerResponse(chef,cast,10),null);
 const actor=makeChefY2(T,rounded),service=createServiceRig(T,actor,rounded);
 const respond=(reaction,calm=false)=>{
  actor.update(8,{id:'hero',hearth:true,emotion:reaction.emotion,calm});
  service.update({mode:'idle',reaction},8,false,null,null,'chef',1,calm);
  actor.root.updateMatrixWorld(true);
  return actor.rig.grips[0].getWorldPosition(new T.Vector3()).y;
 };
 const bow=respond(reaction);
 assert.ok(actor.rig.head.rotation.y>0);
 assert.ok(actor.rig.head.rotation.x>0);
 o.reviewType='delicious';
 const wave=respond(dinerResponse(chef,cast,8));
 assert.ok(wave>bow+.12);
 const quiet=respond(dinerResponse(chef,cast,8,true),true);
 assert.ok(quiet<wave);
});

test('The field chef prioritizes impact, celebrates a block and clears the expression after recovery',()=>{
 const m=makeChefY2(T,rounded);
 const f={hurtFx:.3,shieldFlash:.16,attackFx:{ttl:.14}};
 const forms=[];
 for(const [emotion,key] of [['hurt','hurtFx'],['joy','shieldFlash'],['cross','attackFx'],['neutral',null]]){
  const before=structuredClone(f);
  m.update(.7,{field:f,facing:'front',calm:true});
  assert.equal(mode(m),emotion);
  assert.equal(m.rig.head.rotation.z,0);
  assert.deepEqual(f,before);
  forms.push(face(m.root,'chef-smile'));
  if(key)delete f[key];
 }
 for(let i=1;i<forms.length;i++)assert.notDeepEqual(forms[i],forms[i-1]);
 const b=budget(m.root);
 assert.ok(b.draws<=31&&b.tris<=17632);
});

test('Nine crew keep their model budgets and return to rest after praise or a lost order',()=>{
 for(const species of Object.keys(LD_BODY)){
  const m=makeLivingCrew(T,rounded,species);
  const run=emotion=>{
   m.update(.9,{emotion,calm:true,id:'crew',hearth:true,facing:'front'});
   const b=budget(m.root);
   assert.ok(b.draws<=82&&b.tris<=21000);
   return face(m.root,'eye');
  };
  const start=run('neutral');
  assert.notDeepEqual(run('sad'),run('joy'));
  assert.deepEqual(start,run('neutral'));
 }
});
