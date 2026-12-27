import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/story_direction.js',import.meta.url),'utf8');
const file=new URL('../src/story_direction.js',import.meta.url);
const approved=new URL('../assets/audio/kett-day1.mp3',file);
const dayOneLines={give:[0,6.99],mistake:[6.99,2.386],pot:[9.376,3.062],dawn:[12.438,3.477]};
function harness({fail=false,cast='fixture',enabled,decodeWait}={}){
 const played=[],fetched=[],ctx={currentTime:0,state:'running',
  decodeAudioData:async url=>{
   if(url===approved.href&&decodeWait)await decodeWait;
   return {url,duration:30};
  },
  createBufferSource:()=>({connect(to){this.gate=to;return to},disconnect(){},start(t,offset,duration){
   played.push({url:this.buffer.url,offset,duration,node:this,channel:this.gate.output.kind});
  },stop(t){this.stopped=t}}),
  createGain:()=>({connect(to){this.output=to;return to},disconnect(){},gain:{value:0,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(x){this.value=x}}})
 };
 let page;
 const document={querySelector:()=>page?{dataset:page,querySelector:()=>null}:null};
 const fetch=async url=>{fetched.push(url);return {ok:!fail,arrayBuffer:()=>url}};
 const run=new Function('document','fetch','soundBus','syncSound','location','playFoley',src.replace(/^import .+$/gm,'').replaceAll('export function','function').replaceAll('import.meta.url',JSON.stringify(file.href))+'\nreturn {storyFrame,storyAction,lines,clips,hasStoryVoice};');
 const bus=kind=>({ctx,output:{kind},enabled:kind==='voice'?enabled:undefined});
 const {storyFrame,storyAction,lines,clips,hasStoryVoice}=run(document,fetch,bus,()=>{},{search:''},()=>{});
 // The synthetic scheduler fixture and the uncast version must not inherit
 // any of the production cues (in particular, the new response to the pot).
 if(cast!=='live'){
  for(const key of Object.keys(lines))delete lines[key];
  clips.kett=null;
 }
 if(cast==='fixture'){
  clips.kett='test/synthetic-voice.mp3';
  Object.assign(lines,{dawn:[.08,3.57],book:[3.73,4.06],smile:[7.87,3.41],give:[22.26,5.23]});
 }
 function move(game,shot,extra={}){
  page=shot?{bookShot:shot,...extra}:null;
  storyFrame(0,game,shot?'ld-life':'');
 }
 return {move,played,fetched,lines,clips,storyAction,hasStoryVoice};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const morning=()=>({cb3Trial:true,phase:'forecast',crew:{helper:{hired:false}}});
test('ART39 voice cues use local media, a single page owns speech and a delayed decode cannot speak on the next page',async()=>{
 const h=harness(),s=morning(),before=structuredClone(s);
 for(const [,url] of src.matchAll(/new URL\('([^']+\.mp3)'/g))assert.ok(readFileSync(new URL(url,file)).length>10000);
 h.move(s,'dawn');h.move(s,'book');h.move(s,'book');await settle();
 assert.equal(h.played.length,2);
 const v=h.played.find(e=>e.url===h.clips.kett);
 assert.deepEqual([v.offset,v.duration],h.lines.book);
 h.move(s,'smile');await settle();assert.ok(v.node.stopped<.05);
 assert.equal(h.fetched.filter(f=>f===h.clips.kett).length,1);
 assert.ok(!h.fetched.some(f=>/kett-zh\.mp3/.test(f)||f===approved.href));
 assert.deepEqual(s,before);
});
test('ART39 night keeps the pot clear, no-meeting saves never hear the promised return, duet needs a real hire',async()=>{
 const h=harness(),s=morning();
 for(const shot of ['ink','pot','voice','turn','hello','hear','name','return','skill','request','yes']){h.move(s,shot);await settle()}
 h.move(s,'give',{bookNoMeet:'1'});await settle();
 assert.deepEqual(h.played,[]);
 h.move(s,null);await settle();assert.match(h.played.at(-1).url,/kitchen-alone/);
 s.crew.helper={hired:true,ldId:'raccoon'};
 h.move(s,'end');await settle();assert.match(h.played.at(-1).url,/kitchen-together/);
 assert.ok(h.played[0].node.stopped);
 h.move({...s,encore35:true},null);await settle();assert.ok(h.played.at(-1).node.stopped);
});
test('ART39 silence in live cooking, missing audio and isolated entries cannot change a save',async()=>{
 const h=harness(),s=morning();
 h.move({...s,cb3Trial:false});h.move({...s,field:{ruin:true}});h.move({...s,phase:'research',cook:{live:true}});
 await settle();assert.deepEqual(h.fetched,[]);
 h.move({...s,phase:'field',field:{action:true}});await settle();assert.match(h.played.at(-1).url,/forest/);
 h.move({...s,phase:'service'});await settle();assert.match(h.played.at(-1).url,/supper/);
 const blocked=harness({fail:true}),before=structuredClone(s);blocked.move(s,'dawn');await settle();
 assert.deepEqual(blocked.played,[]);assert.deepEqual(s,before);
});

test('ART39A uncast speech never preloads or plays the retired voice, including short reactions',async()=>{
 const h=harness({cast:'uncast'}),s=morning();
 assert.equal(h.hasStoryVoice(),false);
 for(const t1 of ['new','continue'])h.storyAction({dataset:{t1}});
 for(const shot of ['dawn','book','smile','open','mistake','invite','give']){
  h.move(s,shot);await settle();
 }
 for(const [name,nfStep] of [['service',0],['departure',0],['prep',1]]){
  h.move(s,'lesson',{nfStep,nfStory:'hearth.day1.'+name});await settle();
 }
 assert.ok(h.played.length>0);
 assert.ok(h.played.every(x=>x.node.loop));
 assert.ok(h.fetched.every(url=>url.endsWith('kitchen-alone.mp3')));
 assert.doesNotMatch(src,/kett-zh\.mp3/);
});

test('ART39B only the approved four cuts play, once each, on their own pages',async()=>{
 const h=harness({cast:'live'}),s=morning(),before=structuredClone(s);
 assert.equal(h.hasStoryVoice(),true);
 assert.equal(h.clips.kett,approved.href);
 assert.equal(createHash('sha256').update(readFileSync(approved)).digest('hex'),'af6c9fae0480d13ba309e4d3d5f30956eb4ad205f7d7d3e8db9563c31919ec8c');
 assert.deepEqual(h.lines,dayOneLines);
 for(const t1 of ['new','continue'])h.storyAction({dataset:{t1}});
 const cuts=[];
 async function page(shot,extra={}){
  const start=h.played.length;
  h.move(s,shot,extra);await settle();
  h.move(s,shot,extra);await settle();
  const spoken=h.played.slice(start).filter(e=>!e.node.loop);
  const expected=extra.bookNoMeet?undefined:dayOneLines[shot];
  assert.equal(spoken.length,expected?1:0,shot);
  if(expected){
   const [v]=spoken;
   assert.equal(v.channel,'voice');
   assert.equal(v.url,approved.href);
   assert.deepEqual([v.offset,v.duration],expected,shot);
   cuts.push(shot);
  }
 }
 for(const shot of ['dawn','book','smile','open'])await page(shot);
 for(const [name,nfStep] of [['service',0],['departure',0],['prep',1]]){
  await page('lesson',{nfStep:nfStep+1,nfStory:'hearth.day1.'+name});
 }
 for(const shot of ['ink','pot','voice','mistake','turn','hello','hear','invite','name'])await page(shot);
 await page('return',{bookNoMeet:'1'});
 await page('give',{bookNoMeet:'1'});
 for(const shot of ['return','question','skill','request','give','yes'])await page(shot);
 assert.deepEqual(cuts,['dawn','pot','mistake','give']);
 assert.equal(h.fetched.filter(f=>f===approved.href).length,1);
 assert.ok(!h.fetched.some(f=>/kett-zh\.mp3/.test(f)));
 assert.deepEqual(s,before);
});

test('ART39B the three one-off breaths and reactions only play on their exact lesson cursor',async()=>{
 const h=harness({cast:'live'}),s=morning(),before=structuredClone(s);
 const sprite=new URL('../assets/audio/kett-asides.mp3',file);
 assert.equal(createHash('sha256').update(readFileSync(sprite)).digest('hex'),'49e26c80f25f71125ae23b153367593fbabacaeb873f90701629adcb6a69d62e');
 h.storyAction({dataset:{t1:'new'}});
 h.move(s,'lesson',{nfStory:'hearth.other.prep',nfStep:'1'});await settle();
 assert.ok(!h.fetched.includes(sprite.href));
 const examples=[['departure',0,0,1.2],['prep',1,1.35,1.2],['service',0,2.7,.82]];
 for(const [name,n,at,len] of examples){
  const extra={nfStep:String(n),nfStory:'hearth.day1.'+name};
  const count=h.played.filter(e=>!e.node.loop).length;
  h.move(s,'lesson',extra);await settle();h.move(s,'lesson',extra);await settle();
  const heard=h.played.filter(e=>!e.node.loop);
  assert.equal(heard.length,count+1);
  const v=heard.at(-1);
  assert.deepEqual([v.channel,v.url,v.offset,v.duration],['voice',sprite.href,at,len]);
  h.move(s,'lesson',{...extra,nfStep:String(n+1)});await settle();
  assert.ok(v.node.stopped<.05);
  assert.equal(h.played.filter(e=>!e.node.loop).length,heard.length);
 }
 assert.equal(h.fetched.filter(url=>url===sprite.href).length,1);
 assert.deepEqual(s,before);
});

test('ART39B muting the voice skips its preload and playback and leaves music at the uncast level',async()=>{
 const silent=harness({cast:'live',enabled:()=>false}),blank=harness({cast:'uncast'});
 const heard=harness({cast:'live',enabled:()=>true}),s=morning();
 for(const h of [silent,blank,heard]){
  for(const t1 of ['new','continue'])h.storyAction({dataset:{t1}});
  h.move(s,'dawn');await settle();
 }
 const gain=h=>h.played.find(e=>e.channel==='music').node.gate.gain.value;
 assert.ok(gain(blank)>0);
 assert.equal(gain(silent),gain(blank));
 assert.ok(gain(heard)<gain(blank));
 heard.played.find(e=>e.channel==='voice').node.onended();
 assert.equal(gain(heard),gain(blank));
 for(const shot of ['pot','mistake','give']){silent.move(s,shot);await settle()}
 silent.move(s,'lesson',{nfStory:'hearth.day1.prep',nfStep:'1'});await settle();
 assert.ok(silent.fetched.every(url=>url.endsWith('kitchen-alone.mp3')));
 assert.ok(silent.played.every(e=>e.channel==='music'&&e.node.loop));
});

test('ART39B turning past a pending line cancels it, including its music fade',async()=>{
 let release;
 const decodeWait=new Promise(resolve=>{release=resolve});
 const h=harness({cast:'live',decodeWait}),s=morning();
 h.move(s,'dawn');await settle();
 assert.ok(h.fetched.includes(approved.href));
 const music=h.played.find(e=>e.channel==='music').node.gate.gain;
 const level=music.value;
 h.move(s,'book');release();await settle();
 assert.equal(music.value,level);
 assert.ok(h.played.every(e=>e.channel==='music'));
 h.move(s,'pot');await settle();
 const line=h.played.find(e=>e.channel==='voice');
 assert.deepEqual([line.offset,line.duration],dayOneLines.pot);
 h.move(s,'voice');await settle();
 assert.ok(line.node.stopped<.05);
 assert.equal(h.played.filter(e=>e.channel==='voice').length,1);
});

test('ART41 | one dry take per actual line, including each outcome and the unpromised welcome',async()=>{
 const url=new URL('../assets/audio/kett-scenes.mp3',file);
 assert.equal(createHash('sha256').update(readFileSync(url)).digest('hex'),'51b7de24691de680684673cf2dc48b914fe1c00d3d9777e4c5c5a98653d8d1bb');
 const time={"smile":[0,3.43],"open":[3.63,2.8],"invite":[6.63,4.94],"profit":[11.77,6.49],"loss":[18.46,6.97],"empty":[25.63,4.96],"welcome":[30.79,5.39],"question":[36.38,6.5]};
 const check=async (story,nfStep,shot,id,report,bookNoMeet)=>{
  const h=harness({cast:'live'}),s={...morning(),report};
  const before=structuredClone(s),extra={nfStory:'hearth.'+story,nfStep:String(nfStep),bookNoMeet};
  h.move(s,shot,{...extra,nfStory:'other'});await settle();
  h.move(s,shot,{...extra,nfStep:'17'});await settle();
  assert.equal(h.played.filter(v=>!v.node.loop).length,0);
  h.move(s,shot,extra);await settle();
  h.move(s,shot,extra);await settle();
  const list=h.played.filter(v=>!v.node.loop);
  assert.equal(list.length,1,id);
  const [v]=list;
  assert.deepEqual([v.url,v.channel,v.offset,v.duration],[url.href,'voice',...time[id]]);
  h.move(s,'voice');await settle();
  assert.ok(v.node.stopped<.05);
  assert.equal(h.played.filter(v=>!v.node.loop).length,1);
  assert.deepEqual(s,before);
 };
 await check('day1.opening',2,'smile','smile');
 await check('day1.opening',3,'open','open');
 await check('day1.closing',0,'ink','profit',{served:1,profit:0});
 await check('day1.closing',0,'ink','loss',{served:1,profit:-1});
 await check('day1.closing',0,'ink','empty',{served:0,profit:10});
 await check('crew.raccoon.meet',1,'invite','invite');
 await check('crew.raccoon',1,'question','question');
 await check('crew.raccoon',1,'give','welcome',undefined,'1');
});
