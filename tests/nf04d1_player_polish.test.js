import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,REGULAR_GUESTS,ldRegularVisitOffer,ldLifeOffer,prepareLDLife,resolveLDLife,advanceDay,totalBusinessDay,enterField,switchWorkstation} from '../src/engine.js';
import {nfStoryInit,nfVisitSync,nfVisitAdvance,nfDialogueOpen,nfDialogueActive,nfDialogueStep,nfCompleteCrewLife} from '../src/narrative_nf01.js';
import {startActionField,stepActionField,NF_BOAR_SWING,nfBoarThrustPose,nfBoarGait} from '../src/field_v04.js';
import {solveArm} from '../src/three_y3d_pose.js';
import {devConfig,devMakeState} from '../src/devtools_01.js';
const next=s=>{s.phase='upgrade';assert.ok(advanceDay(s));};
const day=(s,d)=>{s.cycle=Math.floor((d-1)/3)+1;s.day=(d-1)%3+1;s.phase='forecast';};
function happy(s,g,d=1){s.guestRelationships[g.id]={guestId:g.id,name:g.name,segment:g.segment,visits:1,happyMeals:1,lastMeal:{day:d,recipeId:'chicken_stew',sat:84}};}
test('NF04D1 default and 100 other seeds guarantee first qualifying morning, not a generic lottery',()=>{
 for(const seed of [20261009,...Array.from({length:100},(_,i)=>i+1)]){const s=newCB3Trial(seed);nfStoryInit(s);const g=REGULAR_GUESTS.family;happy(s,g);s.crew.helper.hired=true;s.ldWeatherView='rain';
  assert.equal(ldRegularVisitOffer(s),null);day(s,2);const before=JSON.stringify(s),e=ldLifeOffer(s);assert.equal(e?.id,'regular_visit');assert.equal(e.actor.guestId,g.id);assert.equal(JSON.stringify(s),before);assert.deepEqual(prepareLDLife(s),e);
  const copy=JSON.parse(JSON.stringify(s));assert.deepEqual(ldLifeOffer(copy),e);copy.phase='prep';assert.equal(ldLifeOffer(copy),null);assert.equal(copy.inventory.mushroom,s.inventory.mushroom);
 }
});
test('NF04D1 skip first challenge, no unfamiliar guests or cloud visits, unfinished gifts are deferred',()=>{
 const s=newCB3Trial(20261009),g=REGULAR_GUESTS.family;day(s,2);assert.equal(ldRegularVisitOffer(s),null);happy(s,g,2);assert.equal(ldRegularVisitOffer(s),null);next(s);assert.equal(totalBusinessDay(s),3);assert.equal(ldLifeOffer(s),null);next(s);assert.equal(totalBusinessDay(s),4);
 const e=prepareLDLife(s),before=s.inventory.mushroom;assert.equal(e.id,'regular_visit');assert.equal(ldRegularVisitOffer({...s,activeWorld:'cloud'}),null);assert.equal(ldRegularVisitOffer({...s,cb3Trial:false}),null);assert.equal(ldRegularVisitOffer({...s,phase:'research'}),null);
 nfVisitSync(s,e,{x:.5,y:.474});assert.equal(nfVisitAdvance(s,e,3),'talk');assert.ok(nfDialogueOpen(s,e));assert.equal(nfCompleteCrewLife(s,e),false);next(s);assert.equal(s.inventory.mushroom,before);const newOffer=ldLifeOffer(s);assert.equal(newOffer.id,'regular_visit');assert.notEqual(e.key,newOffer.key);assert.equal(s.ledger.some(x=>x.id===e.key),false);
});
test('NF04D1 successive visits have deterministic 2–4 day intervals, alternate real identities and reward once',()=>{
 const s=newCB3Trial(20261009);day(s,4);for(const g of Object.values(REGULAR_GUESTS))happy(s,g);const before=s.inventory.mushroom,coins=s.coins;let lastDay=0,lastId='',n=0;
 for(let d=4;d<=40;d++){assert.equal(totalBusinessDay(s),d);const e=prepareLDLife(s);if(e?.id==='regular_visit'){if(lastDay){assert.ok(d-lastDay>=2&&d-lastDay<=4);assert.notEqual(e.actor.guestId,lastId);}const copy=JSON.parse(JSON.stringify(s));assert.deepEqual(ldLifeOffer(copy),e);assert.ok(nfDialogueOpen(s,e));assert.ok(nfDialogueStep(s,e,true));assert.ok(nfCompleteCrewLife(s,e));assert.equal(nfCompleteCrewLife(s,e),false);assert.equal(s.ledger.filter(x=>x.id===e.key).length,1);lastDay=d;lastId=e.actor.guestId;n++;assert.equal(ldLifeOffer(s),null);}else if(lastDay)assert.ok(d-lastDay<4);next(s);}
 assert.ok(n>=9);assert.equal(s.inventory.mushroom,before+n);assert.equal(s.coins,coins);
});
test('NF04D1 old completed and pending visit keys remain authoritative',()=>{
 const s=newCB3Trial(9);day(s,4);happy(s,REGULAR_GUESTS.family);const e=prepareLDLife(s);delete s.ldLifePending.actor.guestId;assert.equal(ldLifeOffer(s).actor.name,'阿米');assert.ok(resolveLDLife(s,'accept',e.key));assert.equal(s.ledger.at(-1).life.guestId,'mushroom_ami');assert.equal(ldLifeOffer(s),null);delete s.ledger.at(-1).life.guestId;next(s);assert.notEqual(ldLifeOffer(s)?.id,'regular_visit'); 
});
test('NF04D1 companion narration no longer reveals the staff suggestion before dialogue',()=>{
 for(const id of ['staff-raccoon','event-recipe_idea','event-staff_prep','event-crew_supper']){const s=devMakeState(devConfig(new URLSearchParams({devCase:id}))),e=ldLifeOffer(s),d=nfDialogueActive(s,e);assert.ok(d?.linear);assert.equal(d.lines[0].text,e.actor.name+'好像有话想对你说。');assert.notEqual(d.lines[0].text,e.text);assert.equal(d.lines[1].speaker,e.actor.name);assert.equal(d.detail,e.detail);}
});
test('NF04D1 long fork has authored chamber, full extension at real hit, hold and recovery; both hands reachable',()=>{
 const m=NF_BOAR_SWING;assert.ok(m.end>.75&&m.hit>.30&&m.hold>m.hit);assert.equal(nfBoarThrustPose(null).phase,'carry');assert.equal(nfBoarThrustPose(.1).phase,'chamber');assert.equal(nfBoarThrustPose(.28).phase,'thrust');assert.equal(nfBoarThrustPose(m.hit).extension,1);assert.equal(nfBoarThrustPose(.41).phase,'hold');assert.equal(nfBoarThrustPose(.65).phase,'recover');assert.equal(nfBoarThrustPose(m.end).phase,'carry');
 for(let t=0;t<=m.end;t+=.01){const q=nfBoarThrustPose(t);for(const [shoulder,hand,pole] of [[[-.29,.72,0],q.front,[-1,-.4,.3]],[[.29,.72,0],q.rear,[1,-.4,.3]]]){const arm=solveArm(shoulder,hand,pole,.165,Math.hypot(.12,.015));assert.ok(Math.hypot(...arm.hand.map((v,i)=>v-hand[i]))<.001,'real hand target is reachable');}const dx=q.front[0]-q.rear[0],dz=q.front[2]-q.rear[2];assert.ok(Math.abs(dx*Math.cos(q.yaw)+dz*Math.sin(q.yaw))<.01);assert.ok(-dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw)>.38);}
});
test('NF04D1 boar gait tracks actual traversed distance and stops during attack',()=>{
 const s=newCB3Trial(17);nfStoryInit(s);s.nfStory.boarJoined=true;s.kitchen.grillOwned=true;switchWorkstation(s,'field');assert.ok(enterField(s,'safe','boar'));assert.ok(startActionField(s));const f=s.field,c=f.companion;f.obstacles=[];f.hazards=[];f.enemies=[];f.attackCd=100;
 let moved=0;for(let i=0;i<18;i++){const x=c.x,y=c.y;stepActionField(s,1,0,.05);moved+=Math.hypot(c.x-x,c.y-y);}
 assert.ok(moved>.2);assert.ok(Math.abs(c.gaitDistance-moved)<1e-8);assert.ok(Math.abs(nfBoarGait(c).phase-moved*Math.PI*2/.60)<1e-8);
 const fast=nfBoarGait({moving:true,gaitDistance:.6,gaitSpeed:3}),slow=nfBoarGait({moving:true,gaitDistance:.3,gaitSpeed:1});assert.ok(fast.phase>slow.phase&&fast.amplitude>slow.amplitude);const idle=nfBoarGait({...c,moving:false});assert.equal(idle.amplitude,0);assert.equal(idle.speed,0);
});
