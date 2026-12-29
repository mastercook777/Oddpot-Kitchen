import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {newCB3Trial,advanceDay} from '../src/engine.js';
import {nfStoryInit,nfStorySchedule,nfStoryAdvance,nfStoryActive,nfStoryVisitReady} from '../src/narrative_nf01.js';
import {homeKitchenActors} from '../src/home_kitchen_v013j.js';
import {bookPage,bookMarkup} from '../src/storybook.js';
import {makeStorybook} from '../src/three_storybook.js';
import {doorBeats} from '../src/three_storybook_door.js';
import {friendMouth} from '../src/friends_performance.js';

const night='hearth.crew.goodnight',morning='hearth.crew.firstDoor';
function close(){
 const s=newCB3Trial();
 nfStoryInit(s);
 s.nfStory.wanwei=true;
 s.nfStory.completed.push('hearth.day1.opening','hearth.crew.raccoon','hearth.crew.rabbit');
 s.day=3;s.phase='upgrade';
 Object.assign(s.crew.helper,{hired:true,ldId:'raccoon'});
 Object.assign(s.crew.waiter,{hired:true,ldId:'rabbit'});
 s.report={absoluteDay:3,staff:{crew:{helper:{hired:true},waiter:{hired:true}}}};
 return s;
}

test('ART48 the promise requires a real third shift and the right cast, with no catch-up',()=>{
 for(const change of [s=>s.report=null,s=>delete s.report.staff,s=>s.report.absoluteDay=2,
   s=>s.report.staff.crew.waiter.hired=false,s=>s.report.staff.crew.helper.hired=false,
   s=>s.crew.helper.ldId='boar',s=>s.crew.waiter.hired=false,s=>s.phase='report',
   s=>s.cycle=2,s=>s.activeWorld='cloud',s=>delete s.nfStory]){
  const s=close();change(s);
  assert.notEqual(nfStorySchedule(s)?.id,night);
 }
 const s=close();advanceDay(s);
 assert.notEqual(nfStorySchedule(s)?.id,morning);
 for(const change of [s=>s.day=2,s=>s.crew.waiter.ldId='otter',s=>s.cycle=3]){
  const t=close();t.nfStory.completed.push(night);advanceDay(t);change(t);
  assert.notEqual(nfStorySchedule(t)?.id,morning);
 }
});

test('ART48 restore or skip each page once and hand control to the actual appraiser',()=>{
 const s=close();
 const pages=[[night,['forgot','myTurn','promise']],[morning,['sunup','firstKnock','stepAside','firstGuest']]];
 for(const [id,shots] of pages){
  if(id===morning)assert.ok(advanceDay(s));
  const {nfStory,...before}=structuredClone(s);
  assert.equal(nfStorySchedule(s).id,id);
  for(const shot of shots){
   const restored=JSON.parse(JSON.stringify(s));
   const d=nfStorySchedule(restored),page=bookPage(d);
   assert.equal(d.id,id);assert.equal(page.shot,shot);
   assert.deepEqual(page,bookPage(nfStoryActive(s)));
   assert.equal(page.night,id===night);
   const html=bookMarkup(d,page,'',false);
   assert.ok(html.includes('book-skip')&&html.includes('book-still'));
   while(nfStoryActive(restored))assert.ok(nfStoryAdvance(restored));
   assert.equal(nfStoryAdvance(restored),false);
   assert.deepEqual(restored.nfStory.completed,[...nfStory.completed,id]);
   assert.ok(nfStoryAdvance(s));
  }
  const {nfStory:after,...rest}=s;
  assert.deepEqual(rest,before);
  assert.equal(nfStoryActive(s),null);
  assert.deepEqual(after.completed,[...nfStory.completed,id]);
 }
 const visitor=nfStorySchedule(s);
 assert.equal(visitor.id,'hearth.appraiser.intro');
 assert.equal(nfStoryVisitReady(s,visitor),false);
 assert.equal(s.nfVisit.stage,'arrival');
 assert.equal(s.chapterProgress.stars,0);
});

test('ART48 the waiter leaves the idle dining room after goodbye and is back at dawn',()=>{
 const s=close(),onFloor=()=>homeKitchenActors(s,3.4).some(a=>a.id==='home-waiter');
 const crew=structuredClone(s.crew);
 assert.ok(onFloor());
 nfStorySchedule(s);
 while(nfStoryActive(s))nfStoryAdvance(s);
 assert.ok(!onFloor());
 assert.deepEqual(s.crew,crew);
 s.ldLifePending={actor:{sprite:'rabbit'}};
 assert.ok(onFloor());
 delete s.ldLifePending;
 assert.ok(advanceDay(s)&&onFloor());
});

test('ART48 only the two returning lines animate mouths and the enquiry never leaks through',()=>{
 for(const k of Object.keys(doorBeats)){
  const voice=k==='promise'?'tomorrow':k==='sunup'?'early':'';
  for(let i=0;i<415;i++){
   const t=i/100;
   assert.equal(friendMouth(k,t),voice&&!(k==='sunup'&&t>=2.26)?friendMouth(voice,t):'');
  }
 }
});

test('ART48 the same aisle stays clear through a page turn, the door opens before passage and the two face each other',()=>{
 const stage=makeStorybook(T,true),scene=new T.Scene(),doors=[new T.Group(),new T.Group()];
 const table={p:new T.Group(),meals:[new T.Group()]},z=14.048;
 table.p.position.set(7.45,0,10.208);scene.add(table.p);
 const state=close(),before=JSON.stringify(state);
 const canvas={clientWidth:390,clientHeight:844,dataset:{},getContext:()=>({drawImage(){}})};
 let frame;
 const obj=k=>scene.getObjectByName(k);
 const pos=k=>obj(k).getWorldPosition(new T.Vector3());
 const look=k=>obj(k).getWorldDirection(new T.Vector3());
 const renderer={domElement:{width:390,height:844},render(_,lens){
  assert.ok(!obj('travel-pan').visible&&!obj('service-tray').visible);
  const a='ld-crew-raccoon',b='ld-crew-rabbit';
  frame={a:pos(a),b:pos(b),c:pos('Kett'),aDir:look(a),bDir:look(b),gate:doors[1].rotation.y,lens:lens.position.clone()};
 }};
 function shot(k,t,reduced=false){
  assert.ok(stage.play(state,k,t,reduced,390,844,-1,true,k,false,{helper:true,met:true,variant:k}));
  assert.ok(stage.inHouse(canvas,k,t,reduced,{scene,renderer,doors,frontZ:z,table}));
  assert.equal(obj('Kett'),undefined);
  assert.equal(doors[0].rotation.y,-frame.gate);
  return frame;
 }
 try{
  const midway=shot('forgot',.37),cut=shot('myTurn',0);
  assert.ok(midway.b.distanceTo(cut.b)<1e-6&&midway.lens.distanceTo(cut.lens)<1e-6);
  for(const [k,[,length]] of Object.entries(doorBeats)){
   for(let i=0;i<=16;i++){
    const {a,b,c,gate}=shot(k,length*i/16);
    assert.ok(a.distanceTo(b)>.67&&b.distanceTo(c)>.67&&a.distanceTo(c)>.67,k);
    if(Math.abs(a.z-z)<.21||Math.abs(b.z-z)<.21)assert.ok(gate>1.05,k);
   }
   if(k==='promise')assert.ok(frame.b.z>z+1&&frame.gate===0);
   if(k==='firstKnock')assert.ok(frame.a.z>z+1&&frame.b.z<z&&frame.gate===0);
   if(k==='stepAside')assert.ok(frame.gate>1.43&&frame.b.x>5.9);
  }
  const {a,b,aDir,bDir}=frame;
  assert.ok(a.z<z&&aDir.dot(b.clone().sub(a).normalize())>.95&&bDir.dot(a.clone().sub(b).normalize())>.95);
  const first=shot('promise',0,true),late=shot('promise',4,true);
  assert.ok(first.b.equals(late.b)&&first.lens.equals(late.lens)&&first.gate===late.gate);
  assert.equal(JSON.stringify(state),before);
 }finally{stage.dispose()}
});
