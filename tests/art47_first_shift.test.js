import test from 'node:test';
import assert from 'node:assert/strict';
import {firstShiftScene,shiftLook,playShiftLook} from '../src/first_shift.js';
import {selectStaffSpeech} from '../src/diner_ambience_v077.js';
import {z2a2LiveSpeech} from '../src/diner_speech_z2a2.js';

function shift(){
 return {cb3Trial:true,cycle:1,day:3,phase:'service',activeWorld:'forest',
  nfStory:{completed:['hearth.crew.rabbit.meet']},
  crew:{helper:{ldId:'raccoon'},waiter:{ldId:'rabbit'}},
  service:{walkable:true,crew:{helper:{hired:true},waiter:{hired:true}},
   orders:[{id:22,status:'pickup',recipeId:'chicken_stew'}],events:[]}};
}
const relay={type:'crew_move',t:5,role:'helper',relayOrder:22};
const plate={type:'plate_ready',t:10,order:22,recipeId:'chicken_stew'};
const pickup={type:'waiter_pickup',role:'waiter',order:22,t:12};
const done={type:'delivered',order:22,by:'waiter',t:14};
const workers=[{id:'hero',x:.5,y:.36},{id:'helper',x:.24,y:.33},{id:'waiter',x:.36,y:.47}];

test('ART47 only the opening crew remember last night and quiet tables yield to orders',()=>{
 const s=shift(),v=s.service;
 assert.match(selectStaffSpeech(s,1).text,/脚/);
 assert.match(selectStaffSpeech(s,2).text,/几步/);
 s.nfStory.completed=[];
 assert.doesNotMatch(selectStaffSpeech(s,1).text,/脚/);
 assert.equal(selectStaffSpeech(s,24.6),null);
 for(const delta of [{day:4},{cycle:2},{phase:'report'},{cb3Trial:false},{activeWorld:'cloud'}])
  assert.equal(firstShiftScene({...s,...delta},1),null);
 for(const delta of [{walkable:false},{done:true},{paused:true},{breakAt:5},{crew:{helper:{hired:true}}}])
  assert.equal(firstShiftScene({...s,service:{...v,...delta}},1),null);
 assert.equal(selectStaffSpeech(s,1,[{priority:7}]),null);
 assert.equal(selectStaffSpeech(s,2,[{priority:2},{priority:1}]),null);
});

test('ART47 accepted relay and actual courier own the lines, including after restore',()=>{
 const s=shift(),v=s.service;
 v.events.push({...relay,t:4,relayOrder:undefined});
 assert.equal(firstShiftScene(s,4.3),null);
 v.events.push(relay);
 assert.equal(selectStaffSpeech(s,5.6).answerEvent,1);
 v.events.push(plate,{type:'helper_finished',t:10,order:22,role:'helper'});
 assert.equal(selectStaffSpeech(s,10.5).staffRole,'helper');
 v.orders[0].status='carried';
 assert.equal(firstShiftScene(s,10.6),null);
 v.events.push(pickup);
 assert.equal(selectStaffSpeech(s,12.3).answerEvent,4);
 v.events.push({...done,by:'hero'},{...done,order:23});
 assert.equal(firstShiftScene(s,14.7),null);
 v.events.push(done);
 const saved=JSON.stringify(s);
 assert.equal(selectStaffSpeech(s,14.6).staffRole,'hero');
 assert.equal(selectStaffSpeech(JSON.parse(saved),16.4).staffRole,'waiter');
 assert.equal(JSON.stringify(s),saved);
 v.events.push({...pickup,order:24,t:16});
 assert.equal(selectStaffSpeech(s,16.4).answerEvent,undefined);
 v.events.push({...relay,t:21});
 assert.equal(firstShiftScene(s,21.2),null);
});

test('ART47 cooking, walking and loaded hands are protected during a reply',()=>{
 const s=shift(),[hero,helper,bunny]=workers;
 const scene=firstShiftScene(s,1);
 const k=shiftLook(scene,hero,workers,false);
 assert.ok(k.turn&&k.yaw<0&&k.hand>.95);
 const q=shiftLook(scene,bunny,workers,false);
 assert.ok(q.yaw>0&&q.ears>.9);
 assert.ok(shiftLook(firstShiftScene(s,2.4),helper,workers,false).weight>.8);
 for(const flag of ['plate','walk','working']){
  const re=shiftLook(scene,{...hero,[flag]:true},workers,false);
  assert.equal(re.hand,0);assert.equal(re.turn,false);
 }
 const quiet=shiftLook(scene,hero,workers,true);
 assert.ok(!quiet.ears&&!quiet.dip&&!quiet.hand&&!quiet.turn);
 const rot=()=>({rotation:{x:0,y:0,z:0}});
 const model={root:rot(),rig:{body:rot(),head:rot(),arms:[rot(),rot()],elbows:[rot(),rot()]}};
 const before=JSON.stringify(model.rig.arms);
 playShiftLook(model,shiftLook(scene,{...hero,working:true},workers,false));
 assert.equal(JSON.stringify(model.rig.arms),before);
 assert.ok(model.rig.head.rotation.y<0);
});

test('ART47 an occupied stove label can displace a staff cue but cannot be covered',()=>{
 const s=shift();s.service.orders=[];
 const a=[{id:'hero',x:170,y:245},{id:'waiter',x:121,y:318}];
 const [q]=z2a2LiveSpeech(s,.86,a,390,844);
 assert.equal(q.actorId,'hero');
 const stove={x:q.x+q.width/2,y:q.y,width:q.width,height:q.height};
 const [other]=z2a2LiveSpeech(s,.86,a,390,844,true,[stove]);
 if(other)assert.ok(other.x>=q.x+q.width||other.x+other.width<=q.x||
   other.y>=q.y+q.height||other.y+other.height<=q.y);
});

test('ART47 a guest can take the first bite, then the courier answers with the next plate',()=>{
 const s=shift(),v=s.service;
 v.events.push(plate,pickup,done,{type:'landed',order:22,t:15},{...pickup,t:16,order:23});
 assert.equal(selectStaffSpeech(s,16.3),null);
 assert.equal(selectStaffSpeech(s,17.2).text,'我还没跑呢！');
 assert.equal(selectStaffSpeech(s,17.2,[{priority:8}]),null);
 const loaded=shiftLook(firstShiftScene(s,17.2),{...workers[2],walk:true,plate:true},workers,false);
 assert.equal(loaded.hand,0);
 assert.equal(loaded.turn,false);
 // At the original pass the two cooks occupy the space over her ears.
 const actors=[{id:'waiter',x:142,y:337,width:23,height:28},
  {id:'helper',x:118,y:295,width:25,height:28},{id:'hero',x:194,y:295,width:24,height:31}];
 const [bubble]=z2a2LiveSpeech(shift(),2.3,actors,390,844);
 assert.equal(bubble.actorId,'waiter');
 assert.equal(bubble.cue.text,'才这几步呀！');
});
