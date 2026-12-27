// ART39. Presentation has its own clock. It never advances the simulation,
// writes a save, or waits for a download before showing an action.
import {wakeSound,syncSound,playFoley,soundBus} from './soundscape.js?v=art39';

const clips={
 alone:new URL('../assets/audio/kitchen-alone.mp3',import.meta.url).href,
 together:new URL('../assets/audio/kitchen-together.mp3',import.meta.url).href,
 forest:new URL('../assets/audio/forest.mp3',import.meta.url).href,
 supper:new URL('../assets/audio/supper.mp3',import.meta.url).href,
 kett:new URL('../assets/audio/kett-zh.mp3',import.meta.url).href
};
const lines={
 dawn:[.08,3.57],book:[3.73,4.06],smile:[7.87,3.41],open:[11.36,2.94],
 mistake:[14.38,1.86],invite:[16.32,5.86],give:[22.26,5.23],
 musing:[27.57,.9],breath:[28.55,.39],laugh:[29.02,.98]
};
const asides={'departure:0':'musing','service:0':'breath','prep:1':'laugh'};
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
  if((line?speech:score)!==track||!buffer)return;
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
   const [offset,seconds]=lines[line];
   src.start(ctx.currentTime+.045,offset,seconds);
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
 if(!music||music.ctx.state!=='running')return;
 const key=page?[shot,page.nfStory,page.nfStep,page.bookNoMeet].join(':'):'';
 if(key!==previousPage||s!==previousGame){
  end(speech,.025);speech=null;
  previousPage=key;previousGame=s;
  if(page&&!page.bookNoMeet){
   const aside=asides[page.nfStory?.split('.').pop()+':'+page.nfStep];
   const cue=shot==='lesson'?aside:shot;
   if(Object.hasOwn(lines,cue))speech=startClip(soundBus('voice'),'kett',cue);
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
 import('./three_storybook.js?v=art39').then(mod=>{stage=mod}).catch(()=>{});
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
 if(stage.drawStorybook(canvas,s,shot,time,reduced)){
  canvas._drawW=canvas.clientWidth;canvas._drawH=canvas.clientHeight;
  if(!canvas.dataset.ready)canvas.dataset.ready='1';
 }
}

export function storyTouch(){
 wakeSound();
}
export function storyAction(button){
 if(!button||button.disabled)return;
 const act=button.dataset.act||button.dataset.t1||'';
 if(['new','continue'].includes(act)){
  loadStage();
  const bus=soundBus('voice');
  if(bus)bufferFor(bus.ctx,'kett');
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
 camera(now,game,shot,root?.querySelector('#storybook-scene'));
 syncSound(game,shot,blocked);
 mix(game,shot,root?.dataset,blocked);
}
