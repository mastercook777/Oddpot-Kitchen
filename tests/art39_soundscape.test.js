import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,beginLiveResearch,dropLiveIngredient,performLiveAction,stepLiveResearch,finishLiveResearch} from '../src/engine.js';

// A graph spy exercises the actual public API. The browser render and
// listening pass are separate from this test of event and storage boundaries.
class Param{
 setValueAtTime(n){this.value=n}
 linearRampToValueAtTime(n){this.value=n}
 exponentialRampToValueAtTime(n){this.value=n}
 cancelScheduledValues(){}
}
class Node{
 gain=new Param();frequency=new Param();Q=new Param();
 connect(node){this.next=node;return node}
 disconnect(){delete this.next}
}
class Context{
 currentTime=1;state='suspended';sampleRate=24000;
 starts=[];active=new Set();destination=new Node();
 createGain(){return new Node()}
 createBiquadFilter(){return new Node()}
 createDynamicsCompressor(){return Object.assign(new Node(),{threshold:{},ratio:{},knee:{},attack:{},release:{}})}
 createBuffer(channels,size){return {getChannelData:()=>new Float32Array(size),duration:size/this.sampleRate}}
 createBufferSource(){
  const n=new Node();
  n.start=time=>{n.started=time;this.starts.push(n);this.active.add(n)};
  n.stop=time=>n.ends=time;
  return n;
 }
 createOscillator(){return this.createBufferSource()}
 async resume(){this.state='running'}
 async suspend(){this.state='suspended'}
 advance(seconds=.12){
  this.currentTime+=seconds;
  for(const n of this.active)if(n.ends<=this.currentTime){
   n.onended?.();this.active.delete(n);
  }
 }
}
let seq=0;
async function setup(t,stored){
 const listeners={},writes=[];
 const globals={
  document:{hidden:false,addEventListener:(event,fn)=>listeners[event]=fn},
  localStorage:{getItem:()=>stored,setItem:(key,val)=>writes.push([key,JSON.parse(val)])},
  AudioContext:Context
 };
 for(const key of Object.keys(globals)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,writable:true,value:globals[key]});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 const api=await import('../src/soundscape.js?case='+seq++);
 return {...api,listeners,writes};
}
test('ART39 gesture unlock, device preferences, hidden tab and disabled audio',async t=>{
 const api=await setup(t,'{"voice":38,"music":"bad","effects":101}');
 const game=newCB3Trial(73);
 const before=structuredClone(game);
 api.syncSound(game,'dawn');api.playFoley('knock');
 assert.equal(api.soundBus('voice'),null);
 globalThis.AudioContext=class {constructor(){throw Error('audio unavailable')}};
 api.wakeSound();api.syncSound(game,'book');
 assert.equal(api.soundBus('music'),null);
 globalThis.AudioContext=Context;
 api.wakeSound();
 const {ctx,output}=api.soundBus('voice'),music=api.soundBus('music');
 assert.equal(ctx.state,'running');
 assert.equal(output.gain.value,.38);
 assert.equal(music.output.gain.value,.7);
 assert.equal(api.soundBus('effects').output.gain.value,.82);
 assert.equal(api.soundBus('unknown'),null);
 api.wakeSound();assert.equal(api.soundBus('effects').ctx,ctx);
 const html=api.audioSettings();
 assert.equal(html.match(/type="range"/g).length,4);
 assert.match(html,/小馆静音/);
 const set=(key,n)=>api.listeners.input({target:{dataset:{oddpotMix:key},checked:n,valueAsNumber:n,nextElementSibling:{},closest:()=>true}});
 set('music',33);
 assert.equal(music.output.gain.value,.33);
 assert.equal(output.gain.value,.38);
 set('mute',true);
 api.playFoley('knock');assert.equal(ctx.starts.length,0);
 assert.equal(output.next.gain.value,0);
 assert.deepEqual(api.writes.map(row=>row[0]),['oddpot-device-mix-v1','oddpot-device-mix-v1']);
 assert.equal(api.writes.at(-1)[1].mute,true);
 set('mute',false);api.playFoley('knock');
 assert.ok(ctx.starts.length>0);
 document.hidden=true;api.listeners.visibilitychange();
 assert.equal(ctx.state,'suspended');
 assert.ok(ctx.starts.every(src=>src.ends<=ctx.currentTime+.01));
 const count=ctx.starts.length;
 api.wakeSound();api.playFoley('page');api.syncSound(game,'pot');
 assert.equal(ctx.starts.length,count);
 document.hidden=false;api.listeners.visibilitychange();
 assert.equal(ctx.state,'running');assert.deepEqual(game,before);
});
test('ART39 original game and isolated encore do not start a room or touch stored games',async t=>{
 const api=await setup(t);api.wakeSound();
 const {ctx}=api.soundBus('effects');
 const legacy={phase:'forecast',day:1,cycle:1},encore={...newCB3Trial(29),encore35:true};
 for(const saved of [legacy,encore]){
  const before=JSON.stringify(saved);
  api.syncSound(saved,'dawn');api.syncSound(saved,'book');
  assert.equal(JSON.stringify(saved),before);
 }
 api.audioSettings();
 api.listeners.input({target:{dataset:{oddpotMix:'mute'},checked:true,closest:()=>true}});
 assert.deepEqual(api.writes.map(([key])=>key),['oddpot-device-mix-v1']);
 assert.equal(ctx.starts.length,0);
});
test('ART39 shot cues play once, fast page changes cancel future knocks, and voice has space',async t=>{
 const api=await setup(t);api.wakeSound();
 const {ctx}=api.soundBus('voice'),s=newCB3Trial(17);
 api.syncSound(s,'voice');
 const room=ctx.starts.length;
 assert.ok(room>0&&ctx.starts.every(src=>src.loop&&!src.ends));
 api.syncSound(s,'turn');
 assert.ok(ctx.starts.some(src=>src.started>ctx.currentTime+.1));
 const count=ctx.starts.length;
 api.syncSound(s,'turn');assert.equal(ctx.starts.length,count);
 api.syncSound(s,'voice');assert.equal(ctx.starts.length,count);
 assert.ok(ctx.starts.slice(room).every(src=>src.ends<ctx.currentTime+.03));
 for(const shot of ['skill','hear']){
  const start=ctx.starts.length;
  api.syncSound(s,shot);
  assert.deepEqual([...new Set(ctx.starts.slice(start).map(n=>n.started))],[ctx.currentTime+.60,ctx.currentTime+.95]);
 }
 const pending=ctx.starts.length;
 api.syncSound(s,'end');assert.equal(ctx.starts.length,pending);
 api.syncSound(s,'yes');s.crew.helper={ldId:'raccoon',hired:true};
 api.syncSound(s,'end');assert.ok(ctx.starts.length>pending);
 api.syncSound(null);
 assert.ok(ctx.starts.every(src=>Number.isFinite(src.ends)));
});
test('ART39 room follows real heating, successful inputs and completed result with no simulation writes',async t=>{
 const api=await setup(t);api.wakeSound();
 const {ctx}=api.soundBus('effects'),s=newCB3Trial(17);
 s.phase='research';s.inventory.chili=3;s.inventory.chicken=3;
 const sample=()=>{
  const before=structuredClone(s),count=ctx.starts.length;
  api.syncSound(s);assert.deepEqual(s,before);
  return ctx.starts.slice(count).filter(src=>src.ends).length;
 };
 sample();
 assert.ok(beginLiveResearch(s,['chicken','chili'],'WOK',{autoGuide:true}));
 assert.ok(sample()>0);assert.equal(sample(),0);
 assert.ok(dropLiveIngredient(s,'chicken'));assert.ok(sample()>0);
 assert.equal(dropLiveIngredient(s,'chicken'),false);assert.equal(sample(),0);
 ctx.advance();assert.ok(dropLiveIngredient(s,'chili'));assert.ok(sample()>0);
 assert.ok(performLiveAction(s,'flip'));assert.ok(sample()>0);
 assert.equal(performLiveAction(s,'flip'),false);assert.equal(sample(),0);
 for(let i=0;i<20;i++)stepLiveResearch(s,.1);
 assert.ok(finishLiveResearch(s));assert.ok(sample()>0);assert.equal(sample(),0);
 const restored=structuredClone(s);api.syncSound(restored);
 assert.deepEqual(restored,s);
});
test('ART39 resumed logs stay quiet and only new delivery, verdict, harvest and field contacts sound',async t=>{
 const api=await setup(t);api.wakeSound();
 const {ctx}=api.soundBus('effects'),s=newCB3Trial(29);
 s.phase='service';s.service={events:[{type:'delivered'}],weatherId:'clear'};
 const update=(blocked=false)=>{
  const count=ctx.starts.length,before=structuredClone(s);
  api.syncSound(s,'',blocked);assert.deepEqual(s,before);
  return ctx.starts.slice(count).filter(src=>src.ends).length;
 };
 assert.equal(update(),0);
 s.service.events.push({type:'delivered'});
 assert.ok(update()>0);assert.equal(update(),0);
 s.service.events.push({type:'landed'});assert.equal(update(),0);
 s.service.events.push({type:'reviewed',reason:'happy'});assert.ok(update()>0);
 s.service.events.push({type:'served'});assert.equal(update(),0);
 s.service.events.push({type:'arrived'});assert.equal(update(true),0);assert.equal(update(),0);
 s.phase='field';s.service=null;
 s.field={action:true,impactFx:[],ecologyStats:{collected:1},hearthStep:{steps:3},moving:true};
 assert.equal(update(),0);
 s.field.ecologyStats.collected++;assert.ok(update()>0);assert.equal(update(),0);
 s.field.impactFx.push({kind:'contact',ttl:.19});assert.ok(update()>0);
 s.field.impactFx[0].ttl=.15;assert.equal(update(),0);
 s.field.hearthStep.steps+=.65;assert.ok(update()>0);assert.equal(update(),0);
});

test('ART42 | deferred lid sounds use the hardware clock and stop on page change',async t=>{
 const api=await setup(t);api.wakeSound();
 const {ctx}=api.soundBus('effects'),game=newCB3Trial(9);
 api.syncSound(game,'voice');
 const start=ctx.starts.length;
 api.syncSound(game,'skill',false,null);
 assert.equal(ctx.starts.length,start);
 const first=ctx.currentTime+3.335;
 api.syncSound(game,'skill',false,first);
 const hits=ctx.starts.slice(start);
 const times=[...new Set(hits.map(n=>n.started))];
 assert.equal(times.length,2);
 assert.ok(Math.abs(times[0]-first)<1e-9&&Math.abs(times[1]-first-.35)<1e-9);
 api.syncSound(game,'skill',false,first);
 assert.equal(ctx.starts.length,start+hits.length);
 ctx.currentTime=first+.125;
 api.syncSound(game,'request');
 assert.ok(hits.filter(n=>n.started>first).every(n=>n.ends<first+.16));
});
