// ART39. Presentation has its own clock. It never advances the simulation,
// writes a save, or waits for a download before showing an action.
import {wakeSound,syncSound,playFoley,soundBus} from './soundscape.js?v=art42';

const clips={
 alone:new URL('../assets/audio/kitchen-alone.mp3',import.meta.url).href,
 together:new URL('../assets/audio/kitchen-together.mp3',import.meta.url).href,
 forest:new URL('../assets/audio/forest.mp3',import.meta.url).href,
 supper:new URL('../assets/audio/supper.mp3',import.meta.url).href,
 // Exact dry take selected in R05. Ambience and foley remain live.
 kett:new URL('../assets/audio/kett-day1.mp3',import.meta.url).href,
 scenes:new URL('../assets/audio/kett-scenes.mp3',import.meta.url).href,
 ahu:new URL('../assets/audio/ahu-scenes.mp3',import.meta.url).href,
 asides:new URL('../assets/audio/kett-asides.mp3',import.meta.url).href
};
// [offset, duration] in the original MP3, including the lead-in for each gesture.
const lines={give:[0,6.99],mistake:[6.99,2.386],pot:[9.376,3.062],dawn:[12.438,3.477]};
// Additional R05-01 sessions. A scene can reuse a camera and have different
// words. Require the real story, cursor and shot together to select the take.
const encores={
 smile: [0,3.43],
 open: [3.63,2.8],
 invite: [6.63,4.94],
 profit: [11.77,6.49],
 loss: [18.46,6.97],
 empty: [25.63,4.96],
 welcome: [30.79,5.39],
 question: [36.38,6.5]
};
// Trio 03. The opening answer and both reactions at the door share cursor 0.
// A restored game can show the same entrance with a different introduction.
const ahuLines={
 voice:[0,.95],turn:[1.15,2.24],hello:[3.59,3.17],hear:[6.96,6.18],
 name:[13.34,3.04],return:[16.58,5.77],skill:[22.55,5.05],
 request:[27.8,5.63],yes:[33.63,2.34],stranger:[36.17,6.24]
};
const morningAhu={return:0,skill:2,request:3,yes:5};
// Stop the ink at a phrase boundary, not the cursor. The number is the
// first glyph of the next phrase. In particular both lid contacts occur
// before the first glyph of “就是这两下”. A tap still reveals the entire line.
const phraseStarts={
 turn:[[3,1.12]], hello:[[3,1.00],[8,1.96]],
 hear:[[8,1.60],[13,2.63],[17,3.49]],
 invite:[[7,1.43],[14,2.85],[19,3.96]],
 name:[[3,1.01],[8,2.05]],
 return:[[3,1.15],[9,2.57],[16,3.85]],
 question:[[6,2.18],[15,4.06]],
 skill:[[7,1.41],[10,2.25],[15,3.96]],
 request:[[14,2.95],[18,4.14]],
 give:[[3,1.93],[9,3.12],[11,4.04],[14,4.98]],
 yes:[[4,1.13]],
 stranger:[[4,.92],[9,1.86],[19,3.52],[27,4.82]]
};
export function storyRevealCount(shot,chars,elapsedMs,previousCount=0){
 let count=Math.max(1,1+Math.floor(elapsedMs/28));
 if(speech?.started&&speech.line===shot&&speech.ctx.state==='running'){
  const phrases=phraseStarts[speech.cue];
  if(phrases){
   const at=speech.ctx.currentTime-speech.at;
   for(const [first,start] of phrases){
    count=Math.min(count,first+Math.max(0,1+Math.floor((at-start)/.046)));
   }
  }
 }
 // Never conceal letters already read if audio arrived late or was muted.
 return Math.min(chars.length,Math.max(count,previousCount));
}
function ahuCue(shot,page){
 if(!page)return '';
 const id=page.nfStory+':'+page.nfStep;
 if(page.bookNoMeet)return id==='hearth.crew.raccoon:0'&&shot==='return'?'stranger':'';
 if(id==='hearth.crew.raccoon.meet:0'&&['voice','turn','hello','hear'].includes(shot))return shot;
 if(id==='hearth.crew.raccoon.meet:2'&&shot==='name')return shot;
 if(page.nfStory==='hearth.crew.raccoon'&&Object.hasOwn(morningAhu,shot)
  &&String(morningAhu[shot])===String(page.nfStep))return shot;
 return '';
}
function sceneCue(s,shot,page){
 const id=page.nfStory+':'+page.nfStep;
 if(page.bookNoMeet)return id==='hearth.crew.raccoon:1'&&shot==='give'?'welcome':'';
 if(id==='hearth.day1.opening:2'&&shot==='smile')return 'smile';
 if(id==='hearth.day1.opening:3'&&shot==='open')return 'open';
 if(id==='hearth.day1.closing:0'&&shot==='ink'&&s.report){
  return s.report.served>0?s.report.profit<0?'loss':'profit':'empty';
 }
 if(id==='hearth.crew.raccoon.meet:1'&&shot==='invite')return 'invite';
 if(id==='hearth.crew.raccoon:1'&&shot==='question')return 'question';
 return '';
}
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
function startClip(bus,name,line='',shot=line){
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
   const [offset,seconds]=(name==='asides'?reactions:name==='scenes'?encores:name==='ahu'?ahuLines:lines)[line];
   track.at=ctx.currentTime+.045;
   track.line=shot;
   track.cue=line;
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
function mix(s,shot,page,blocked,visitor){
 const music=soundBus('music');
 if(!music)return;
 const voice=soundBus('voice'),audible=voice&&voice.enabled?.()!==false;
 if(speech&&!audible){end(speech,.025);speech=null;levelScore()}
 if(music.ctx.state!=='running')return;
 const key=page?[shot,page.nfStory,page.nfStep,page.bookNoMeet].join(':'):'';
 if(key!==previousPage||s!==previousGame){
  end(speech,.025);speech=null;
  previousPage=key;previousGame=s;
  if(audible&&clips.kett&&page){
   const cue=sceneCue(s,shot,page);
   if(shot==='pot'&&page.nfStory==='hearth.day1.closing')bufferFor(voice.ctx,'ahu');
   if(visitor)speech=startClip(voice,'ahu',visitor,shot);
   else if(Object.hasOwn(encores,cue))speech=startClip(voice,'scenes',cue,shot);
   else if(shot==='lesson'){
    const id=page.nfStory+':'+page.nfStep;
    if(Object.hasOwn(reactions,id))speech=startClip(voice,'asides',id);
   }else if(!page.bookNoMeet&&Object.hasOwn(lines,shot))speech=startClip(voice,'kett',shot);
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
 import('./three_storybook.js?v=art42').then(mod=>{stage=mod}).catch(()=>{});
}
// A still photographed by the same camera as the first page is mounted in
// the doorway. The snapshot never starts music, voice or the story clock.
let threshold=null,arrival=null;
const calmMotion=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export function morningWindow(world,s){
 if(!world||!s?.cb3Trial||s.phase!=='forecast'||calmMotion())return null;
 if(!stage){loadStage();return null}
 const w=world.clientWidth,h=world.clientHeight;
 if(threshold&&threshold.w===w&&threshold.h===h)return threshold.canvas;
 if(!w||!h)return null;
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 Object.assign(canvas.style,{position:'fixed',left:'0',top:'0',width:w+'px',height:h+'px',opacity:0,pointerEvents:'none'});
 document.body.append(canvas);
 try{
  if(!stage.drawStorybook(canvas,s,'dawn',0)||!canvas.dataset.lens)return null;
  threshold={canvas,w,h};
  return canvas;
 }finally{canvas.remove()}
}
export function morningRelease(){
 threshold=null;
 if(!host&&!arrival)stage?.disposeStorybook();
}
// During a page change the sheet is replaced synchronously. Retain the
// photographed frame until the next animation tick can move the rig.
export function carryFrame(canvas){
 if(!canvas||canvas===host||!host?.dataset.ready||calmMotion())return;
 try{
  canvas.width=host.width;canvas.height=host.height;
  canvas.getContext('2d').drawImage(host,0,0);
  canvas.dataset.ready='1';
 }catch{ /* The next frame can still compose or fall back to the illustration. */ }
}
function stopArrival(){
 if(!arrival)return;
 arrival.wrap.remove();
 document.documentElement.style.removeProperty('--inn-ui');
 arrival=null;
 stage?.disposeStorybook();
}
export function leaveCounter(s){
 if(!stage||!host?.isConnected||scene!=='open'||host.dataset.lens!=='counter'||calmMotion())return;
 const wrap=document.createElement('div'),skip=document.createElement('button');
 const rect=host.getBoundingClientRect();
 wrap.className='inn-arrival';
 document.documentElement.style.setProperty('--inn-ui','0');
 Object.assign(wrap.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
 skip.type='button';skip.textContent='跳过';
 skip.addEventListener('click',stopArrival);
 wrap.append(host,skip);document.body.append(wrap);
 arrival={wrap,rect,s,canvas:host,age:time,last:0,elapsed:0};
 host=null;scene='';
}
function followCook(now,s,overlay){
 const move=arrival,diner=document.querySelector('#diner-canvas');
 if(!move)return false;
 if(move.s!==s||overlay||!diner||calmMotion()){stopArrival();return false}
 if(document.hidden)return true;
 if(move.last)move.elapsed+=Math.min(100,Math.max(0,now-move.last));
 move.last=now;
 const p=Math.min(1,move.elapsed/2510);
 if(p>=1){stopArrival();return false}
 const r=diner.getBoundingClientRect(),q=Math.min(1,Math.max(0,(p-.45)/.38)),k=q*q*(3-2*q);
 document.documentElement.style.setProperty('--inn-ui',String(Math.max(0,(p-.83)/.17)));
 move.wrap.style.borderRadius=(k*18)+'px';
 for(const dim of ['top','left','width','height'])move.wrap.style[dim]=(move.rect[dim]+k*(r[dim]-move.rect[dim]))+'px';
 const ok=stage.drawStorybook(move.canvas,s,'open',move.age+move.elapsed/1000,false,-1,p);
 if(!ok)stopArrival();
 return ok;
}
function camera(now,s,shot,canvas,visitor){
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
 if(!stage||(lastDraw&&now-lastDraw<31))return;
 lastDraw=now;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
 if(reduced&&canvas.dataset.ready==='1'&&canvas.clientWidth===canvas._drawW&&canvas.clientHeight===canvas._drawH)return;
 // Use the hardware clock, including decode latency and suspension. Never
 // drive speech from the camera clock or from the typewriter reveal.
 const speaking=!reduced&&speech?.line===shot&&speech.ctx.state==='running';
 const spokenAt=speaking?speech.ctx.currentTime-speech.at:-1;
 const waiting=!!visitor&&speech?.name==='ahu'&&(!speech.started||spokenAt<0);
 if(stage.drawStorybook(canvas,s,shot,time,reduced,spokenAt,0,visitor||speech?.cue,waiting)){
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
  if(bus&&clips.kett&&bus.enabled?.()!==false){
   bufferFor(bus.ctx,'kett');
   bufferFor(bus.ctx,'scenes');
  }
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
 const visitor=ahuCue(shot,root?.dataset);
 mix(game,shot,root?.dataset,blocked,visitor);
 // null holds the lid until the decoder resolves. Without a recording the
 // original short pantomime still supplies both contacts.
 let lidAt;
 if((visitor==='hear'||visitor==='skill')&&speech?.name==='ahu'){
  lidAt=speech.started?speech.at+(visitor==='hear'?5.20:3.29):null;
 }
 syncSound(game,shot,blocked,lidAt);
 try{if(followCook(now,game,overlay))return}
 catch(error){stopArrival();throw error}
 camera(now,game,shot,root?.querySelector('#storybook-scene'),visitor);
}
