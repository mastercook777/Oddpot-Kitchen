import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {newCB3Trial} from '../src/engine.js';
import {nfStoryInit,nfStorySchedule,nfStoryAdvance,nfStoryActive} from '../src/narrative_nf01.js';
import {bookPage,bookTogether,bookMarkup} from '../src/storybook.js';
import {friendMouth} from '../src/friends_performance.js';
import {selectDiningSpeech,selectStaffSpeech} from '../src/diner_ambience_v077.js';

const chapter='hearth.crew.rabbit';
function diner(helper=true){
 const s=newCB3Trial();
 nfStoryInit(s);s.day=2;s.nfStory.completed.push('hearth.day1.opening');
 if(helper){
  assert.equal(nfStorySchedule(s).id,'hearth.crew.raccoon');
  while(nfStoryActive(s))assert.ok(nfStoryAdvance(s));
  assert.equal(s.crew.helper.ldId,'raccoon');
 }else s.nfStory.completed.push('hearth.crew.raccoon');
 return s;
}
function booth(){
 const file=new URL('../src/story_direction.js',import.meta.url);
 const src=readFileSync(file,'utf8').replace(/^import .+$/gm,'').replaceAll('export function','function')
  .replaceAll('import.meta.url',JSON.stringify(file.href));
 const ctx={state:'running',currentTime:0,decodeAudioData:async url=>url,
  createGain:()=>({gain:{setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){}},
   connect(){},disconnect(){}}),
  createBufferSource:()=>({connect(g){return g},disconnect(){},stop(){this.stopped=true},
   start(when,offset,len){if(!this.loop)played.push({node:this,offset,len})}})};
 const played=[],requests=[];
 const doc={hidden:false,querySelector:()=>null},fetch=async url=>{requests.push(url);return {ok:true,arrayBuffer:()=>url}};
 const run=new Function('document','fetch','soundBus','syncSound','selectDiningSpeech','selectStaffSpeech',
  src+'\nreturn {friendPage,friendLines,friendPhrases,storyFrame,storyRevealCount}');
 return {...run(doc,fetch,()=>({ctx,enabled:()=>true}),()=>{},selectDiningSpeech,selectStaffSpeech),ctx,played,doc,requests};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function dataFor(s){
 const d=nfStoryActive(s),page=bookPage(d),html=bookMarkup(d,page,'',false);
 const data={};
 for(const m of html.matchAll(/data-(nf-story|nf-step|book-helper|book-met|book-variant)="([^"]+)"/g)){
  data[m[1].replace(/-(\w)/g,(_,letter)=>letter.toUpperCase())]=m[2];
 }
 return {d,page,html,data};
}

test('ART43 real event id, cursor and branch select nineteen clips, then hire exactly once',()=>{
 const bus=booth(),seen=new Set();
 function watch(s,shots){
  nfStorySchedule(s);
  for(const expected of shots){
   const {d,page,html,data}=dataFor(s);
   assert.equal(page.shot,expected);
   const restored=JSON.parse(JSON.stringify(s));
   assert.deepEqual(dataFor(restored).page,page);
   assert.ok(html.includes('data-nf-portrait="'+page.line.sprite+'"'));
   const valid=bus.friendPage(expected,data);
   assert.equal(valid.variant,page.variant);
   assert.equal(bus.friendPage(expected,{...data,nfStep:'99'}),null);
   assert.equal(bus.friendPage(expected,{...data,bookVariant:'turn'}),null);
   seen.add(page.variant);
   assert.equal(s.crew.waiter.hired,false);
   assert.ok(nfStoryAdvance(s));
   if(d.final)assert.equal(nfStoryActive(s),null);
  }
 }
 for(const helper of [true,false])for(const met of [true,false]){
  const s=diner(helper);
  if(helper){
   s.phase='field';
   watch(s,['mushroom','pack','pan']);
   if(met){
    s.phase='upgrade';s.report={absoluteDay:2,profit:1,served:4};
    watch(s,['knock','recognize','parcel','rest','warm','tomorrow']);
   }
  }else if(met)s.nfStory.completed.push(chapter+'.meet');
  s.day=3;s.phase='forecast';
  const ledger=structuredClone(s.ledger);
  assert.equal(nfStorySchedule(s).id,chapter);
  assert.equal(dataFor(s).page.variant,met?'early':'early-new');
  watch(s,['early','delivery','home','roles','carry','welcome']);
  assert.equal(s.crew.waiter.ldId,'rabbit');assert.equal(s.crew.waiter.hired,true);
  assert.equal(s.nfStory.completed.filter(key=>key===chapter).length,1);
  assert.equal(nfStoryAdvance(s),false);assert.deepEqual(s.ledger,[...ledger,
   {id:'nf-story-join-waiter',type:'crew_hire',amount:0,items:{},cycle:1,day:3}]);
  const photo=bookMarkup(null,bookTogether(helper),'',true);
  assert.equal(photo.includes('data-nf-portrait="raccoon"'),helper);
  assert.ok(photo.includes('data-nf-portrait="rabbit"'));assert.ok(!photo.includes('book-skip'));
 }
 assert.equal(seen.size,19);assert.deepEqual(seen,new Set(Object.keys(bus.friendLines)));
 const reel=readFileSync(new URL('../assets/audio/friends-scenes.mp3',import.meta.url));
 assert.equal(createHash('sha256').update(reel).digest('hex'),'8476a927bc512e12fff01dc7a00cf8c444372a6695e0915aa8d45a503c32b4af');
 let end=-1;
 for(const [variant,[off,duration]] of Object.entries(bus.friendLines)){
  assert.ok(off-end>.19);end=off+duration;
  const shot=variant.split('-')[0],marks=bus.friendPhrases[variant];
  assert.ok(marks.length>1);
  for(const [,at] of marks){
   assert.ok(at<duration);assert.ok(friendMouth(shot,at+.23,{variant}),variant);
  }
  assert.equal(friendMouth(shot,duration,{variant}),'');
 }
 assert.equal(friendMouth('home',4.1),'');
});

test('ART43 do not disclose the next thought during the pause or retract a tapped line',async()=>{
 const s=diner();s.day=3;nfStorySchedule(s);
 nfStoryAdvance(s);nfStoryAdvance(s);
 const {page,data}=dataFor(s),b=booth(),letters=Array.from(page.line.text);
 assert.equal(page.shot,'home');
 b.doc.querySelector=()=>({dataset:{bookShot:'home',...data},querySelector:()=>null});
 b.storyFrame(0,s,'ld-life');await flush();
 assert.deepEqual([b.played[0].offset,b.played[0].len],b.friendLines.home);
 b.ctx.currentTime=4.12;
 assert.equal(letters.slice(0,b.storyRevealCount('home',letters,4000)).join(''),'跑来跑去，我很在行。就是……也想');
 assert.equal(b.storyRevealCount('home',letters,4000,letters.length),letters.length);
});

test('ART43 first shift answers require a new, successful action and yield to other guests',async()=>{
 const s=diner();s.day=3;s.phase='service';
 s.crew.waiter={hired:true,ldId:'rabbit'};
 const v=s.service={walkable:true,time:2,crew:s.crew,events:[],orders:[]};
 const b=booth(),tick=async()=>{b.storyFrame(0,s,'');await flush()};
 await tick();
 assert.equal(b.requests.filter(url=>url.endsWith('friends-scenes.mp3')).length,1);
 assert.equal(b.played.length,0);
 v.events.push({type:'crew_move',role:'helper',t:2});await tick();
 assert.equal(b.played.length,0);
 v.events.push({type:'crew_move',role:'helper',relayOrder:3,t:2});
 assert.equal(selectStaffSpeech(s,2,[{priority:7}]),null);
 assert.equal(selectStaffSpeech(s,2).text,'我看火！');
 await tick();assert.equal(b.played.length,1);b.played[0].node.onended();
 v.time=5;v.events.push({type:'waiter_pickup',role:'waiter',t:5,order:3});
 assert.equal(selectStaffSpeech(s,5).text,'交给我吧！');await tick();
 assert.equal(b.played.length,2);b.played[1].node.onended();
 v.events=structuredClone(v.events);await tick();
 v.time=9;v.events.push({type:'waiter_pickup',role:'waiter',t:9,order:4});await tick();
 assert.equal(b.requests.filter(url=>url.endsWith('friends-scenes.mp3')).length,1);
 assert.equal(b.played.length,2);
});
