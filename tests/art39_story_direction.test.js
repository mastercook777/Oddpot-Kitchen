import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/story_direction.js',import.meta.url),'utf8');
const file=new URL('../src/story_direction.js',import.meta.url);
function harness(fail=false,fixture=true){
 const played=[],fetched=[],ctx={currentTime:0,state:'running',
  decodeAudioData:async url=>({url,duration:30}),
  createBufferSource:()=>({connect(to){return to},disconnect(){},start(t,offset,duration){
   played.push({url:this.buffer.url,offset,duration,node:this});
  },stop(t){this.stopped=t}}),
  createGain:()=>({connect(to){return to},disconnect(){},gain:{value:0,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(x){this.value=x}}})
 };
 let page;
 const document={querySelector:()=>page?{dataset:page,querySelector:()=>null}:null};
 const fetch=async url=>{fetched.push(url);return {ok:!fail,arrayBuffer:()=>url}};
 const run=new Function('document','fetch','soundBus','syncSound','location','playFoley',src.replace(/^import .+$/gm,'').replaceAll('export function','function').replaceAll('import.meta.url',JSON.stringify(file.href))+'\nreturn {storyFrame,storyAction,lines,clips};');
 const {storyFrame,storyAction,lines,clips}=run(document,fetch,()=>({ctx,output:{}}),()=>{},{search:''},()=>{});
 // Feed the scheduling harness a mock actor. No withdrawn audio is shipped.
 if(fixture){
  clips.kett='test/kett-zh.mp3';
  Object.assign(lines,{dawn:[.08,3.57],book:[3.73,4.06],smile:[7.87,3.41],give:[22.26,5.23]});
 }
 function move(game,shot,extra={}){
  page=shot?{bookShot:shot,...extra}:null;
  storyFrame(0,game,shot?'ld-life':'');
 }
 return {move,played,fetched,lines,storyAction};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const morning=()=>({cb3Trial:true,phase:'forecast',crew:{helper:{hired:false}}});
test('ART39 voice cues use local media, a single page owns speech and a delayed decode cannot speak on the next page',async()=>{
 const h=harness(),s=morning(),before=structuredClone(s);
 for(const [,url] of src.matchAll(/new URL\('([^']+\.mp3)'/g))assert.ok(readFileSync(new URL(url,file)).length>10000);
 h.move(s,'dawn');h.move(s,'book');h.move(s,'book');await settle();
 assert.equal(h.played.length,2);
 const v=h.played.find(e=>e.url.endsWith('kett-zh.mp3'));
 assert.deepEqual([v.offset,v.duration],h.lines.book);
 h.move(s,'smile');await settle();assert.ok(v.node.stopped<.05);
 assert.equal(h.fetched.filter(f=>f.endsWith('kett-zh.mp3')).length,1);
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
 const blocked=harness(true),before=structuredClone(s);blocked.move(s,'dawn');await settle();
 assert.deepEqual(blocked.played,[]);assert.deepEqual(s,before);
});

test('ART39A uncast speech never preloads or plays the retired voice, including short reactions',async()=>{
 const h=harness(false,false),s=morning();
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
