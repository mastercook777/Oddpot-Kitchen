// ART39. Presentation has its own clock. It never advances the simulation,
// writes a save, or waits for a download before showing an action.
import {wakeSound,syncSound,playFoley,soundBus} from './soundscape.js?v=art39b';

const clips={
 alone:new URL('../assets/audio/kitchen-alone.mp3',import.meta.url).href,
 together:new URL('../assets/audio/kitchen-together.mp3',import.meta.url).href,
 forest:new URL('../assets/audio/forest.mp3',import.meta.url).href,
 supper:new URL('../assets/audio/supper.mp3',import.meta.url).href,
 // Exact dry take selected in R05. Ambience and foley remain live.
 kett:new URL('../assets/audio/kett-day1.mp3',import.meta.url).href,
 asides:new URL('../assets/audio/kett-asides.mp3',import.meta.url).href
};
// [offset, duration] in the original MP3, including the lead-in for each gesture.
const lines={give:[0,6.99],mistake:[6.99,2.386],pot:[9.376,3.062],dawn:[12.438,3.477]};
// One reaction on the original lesson cursor, never on repeated kitchen actions.
const reactions={
 'hearth.day1.departure:0':[0,1.2],
 'hearth.day1.prep:1':[1.35,1.2],
 'hearth.day1.service:0':[2.7,.82]
};
const buffers=new Map();
function bufferFor(ctx,name){
 if(!buffers.has(name)){
  const task=fetch(clips[name]).then(r=>{
   if(!r.ok)throw Error(name);
   return r.arrayBuffer();
  }).then(bytes=>ctx.decodeAudioData(bytes)).catch(()=>null);
  buffers.set(name,task);
 }
 return buffers.get(name);
}
let score=null,speech=null,previousPage='',previousGame;
function fade(track,target,duration){
 if(!track?.gate||track.gain===target)return;
 const t=track.ctx.currentTime,v=track.gate.gain;
 v.cancelScheduledValues(t);
 v.setValueAtTime(v.value,t);
 v.linearRampToValueAtTime(target,t+duration);
 track.gain=target;
}
function end(track,seconds){
 if(!track?.source)return;
 fade(track,0,seconds);
 track.source.stop(track.ctx.currentTime+seconds+.005);
}
function levelScore(){
 if(score)fade(score,score.level*(speech?.started ? .44 : 1),.22);
}
function startClip(bus,name,line=''){
 const {ctx,output}=bus,track={ctx,name,level:.46};
 bufferFor(ctx,name).then(buffer=>{
  if((line?speech:score)!==track)return;
  if(!buffer||(line&&bus.enabled?.()===false)){
   if(line)speech=null;
   return;
  }
  const src=track.source=ctx.createBufferSource(),gate=track.gate=ctx.createGain();
  src.buffer=buffer;src.loop=!line;gate.gain.value=0;
  src.connect(gate).connect(output);
  src.onended=()=>{
   gate.disconnect();src.disconnect();
   if(speech===track){speech=null;levelScore()}
  };
  if(line){
   track.started=true;
   fade(track,1,.012);
   levelScore();
   const [offset,seconds]=(name==='asides'?reactions:lines)[line];
   track.at=ctx.currentTime+.045;
   track.line=line;
   src.start(track.at,offset,seconds);
  }else{
   fade(track,track.level*(speech?.started ? .44 : 1),.62);
   src.start();
  }
 }).catch(()=>{if(speech===track){speech=null;levelScore()}});
 return track;
}

function musicAt(s,shot){
 if(!s||s.phase==='upgrade'||s.phase==='report'||s.cook?.live)return '';
 if(shot&&shot!=='lesson'&&shot!=='end'&&!['dawn','book','smile','open'].includes(shot))return '';
 if(s.phase==='service')return 'supper';
 if(s.phase==='field'&&s.field?.action&&!s.field?.settled)return 'forest';
 return s.crew?.helper?.hired&&s.crew.helper.ldId==='raccoon'?'together':'alone';
}
function mix(s,shot,page,blocked){
 const music=soundBus('music');
 if(!music)return;
 const voice=soundBus('voice'),audible=voice&&voice.enabled?.()!==false;
 if(speech&&!audible){end(speech,.025);speech=null;levelScore()}
 if(music.ctx.state!=='running')return;
 const key=page?[shot,page.nfStory,page.nfStep,page.bookNoMeet].join(':'):'';
 if(key!==previousPage||s!==previousGame){
  end(speech,.025);speech=null;
  previousPage=key;previousGame=s;
  if(audible&&clips.kett&&page&&!page.bookNoMeet){
   if(shot==='lesson'){
    const id=page.nfStory+':'+page.nfStep;
    if(Object.hasOwn(reactions,id))speech=startClip(voice,'asides',id);
   }else if(Object.hasOwn(lines,shot))speech=startClip(voice,'kett',shot);
  }
 }
 const name=musicAt(s,shot);
 if(name!==(score?.name||'')){
  end(score,name ? .48 : .32);
  score=name?startClip(music,name):null;
 }
 if(score){
  score.level=blocked ? .16 : shot&&shot!=='end' ? .34 : .46;
  levelScore();
 }
}

let stage,loading=false,host,scene='',time=0,previousTime=0,lastDraw=0;
function loadStage(){
 if(loading||new URLSearchParams(location.search).get('render')!=='3d')return;
 loading=true;
 import('./three_storybook.js?v=art39b').then(mod=>{stage=mod}).catch(()=>{});
}
function camera(now,s,shot,canvas){
 if(!canvas){
  if(host)stage?.disposeStorybook();
  host=null;scene='';
  return;
 }
 if(!loading)loadStage();
 if(shot!==scene||host!==canvas){
  host=canvas;scene=shot;time=0;lastDraw=0;
 }else time+=Math.min(.25,Math.max(0,(now-previousTime)/1000));
 previousTime=now;
 if(!stage||now-lastDraw<31)return;
 lastDraw=now;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
 if(reduced&&canvas.dataset.ready==='1'&&canvas.clientWidth===canvas._drawW&&canvas.clientHeight===canvas._drawH)return;
 // Use the hardware clock, including decode latency and suspension. Never
 // drive speech from the camera clock or from the typewriter reveal.
 const speaking=!reduced&&speech?.line===shot&&speech.ctx.state==='running';
 const spokenAt=speaking?speech.ctx.currentTime-speech.at:-1;
 if(stage.drawStorybook(canvas,s,shot,time,reduced,spokenAt)){
  canvas._drawW=canvas.clientWidth;canvas._drawH=canvas.clientHeight;
  if(!canvas.dataset.ready)canvas.dataset.ready='1';
 }
}

export function hasStoryVoice(){return !!clips.kett}
export function storyTouch(){
 wakeSound();
}
export function storyAction(button){
 if(!button||button.disabled)return;
 const act=button.dataset.act||button.dataset.t1||'';
 if(['new','continue'].includes(act)){
  loadStage();
  const bus=soundBus('voice');
  if(bus&&clips.kett&&bus.enabled?.()!==false)bufferFor(bus.ctx,'kett');
 }
 if(act==='nf-next'&&button.closest('[data-nf-revealed="0"],[data-book-shot="voice"]'))return;
 if(act.startsWith('book-')||act==='nf-next')playFoley('page');
 else if(act&&!act.startsWith('live-')&&act!=='hearth-spoon')playFoley('tap');
}
export function storyFrame(now,s,overlay){
 const game=s?.cb3Trial&&!s.encore35&&!s.field?.ruin&&overlay!=='chapter'?s:null;
 const root=game&&overlay==='ld-life'?document.querySelector('.storybook[data-book-shot]'):null;
 const shot=root?.dataset.bookShot||'';
 const blocked=!!overlay&&!shot||game?.phase==='service'&&(game.service?.paused||game.service?.breakAt);
 syncSound(game,shot,blocked);
 mix(game,shot,root?.dataset,blocked);
 camera(now,game,shot,root?.querySelector('#storybook-scene'));
}
