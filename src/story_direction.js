// ART39. Presentation has its own clock. It never advances the simulation,
// writes a save, or waits for a download before showing an action.
import {selectDiningSpeech,selectStaffSpeech} from './diner_ambience_v077.js?v=art47';
import {wakeSound,syncSound,playFoley,soundBus} from './soundscape.js?v=art48';

const clips={
 friends:new URL('../assets/audio/friends-scenes.mp3',import.meta.url).href,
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
// Guest branches use the event and the two flags on its reconstructed page.
// "welcome" in this reel and in the earlier chef reel are different lines.
const friendCuts={
 'hearth.crew.goodnight':['forgot','myTurn','promise'],
 'hearth.crew.firstDoor':['sunup','firstKnock','stepAside','firstGuest'],
 'hearth.crew.raccoon.travel':['mushroom','pack','pan'],
 'hearth.crew.rabbit.meet':['knock','recognize','parcel','rest','warm','tomorrow'],
 'hearth.crew.rabbit':['early','delivery','home','roles','carry','welcome']
};
const friendLines={
 mushroom:[0,6.34],
 pack:[6.54,7.16],
 pan:[13.9,5.35],
 knock:[19.45,6.39],
 recognize:[26.04,5.47],
 parcel:[31.71,6.75],
 rest:[38.66,4.9],
 warm:[43.76,3.88],
 tomorrow:[47.84,3.33],
 early:[51.37,4.02],
 delivery:[55.59,3.21],
 home:[59,5.88],
 roles:[65.08,6.42],
 carry:[71.7,4.5],
 welcome:[76.4,9.88],
 'early-new':[86.48,4.96],
 'delivery-new':[91.64,4.9],
 'roles-alone':[96.74,4.96],
 'welcome-alone':[101.9,4.75]
};
// Keep the nineteen non-overlapping masters distinct from their reprises.
// The morning cut ends in the silence after 早, before the job enquiry.
const friendTakes={...friendLines,promise:friendLines.tomorrow,sunup:[friendLines.early[0],2.26]};
const friendPhrases={
 mushroom:[[0,0.205],[3,0.925],[10,2.185],[15,3.355],[20,4.535]],
 pack:[[0,0.335],[3,1.245],[10,2.835],[17,4.545],[23,5.765]],
 pan:[[0,0.435],[7,1.875],[15,3.395],[19,4.135]],
 knock:[[0,0.565],[4,1.505],[9,2.795],[16,4.055],[21,5.015]],
 recognize:[[0,0.305],[3,1.355],[5,2.055],[16,3.895]],
 parcel:[[0,0.305],[2,0.965],[7,2.125],[15,3.635],[20,4.555],[25,5.405]],
 rest:[[0,0.465],[9,1.695],[11,2.305],[15,3.535]],
 warm:[[0,0.385],[6,2.115]],
 tomorrow:[[0,0.665],[4,1.575],[8,2.415]],
 early:[[0,0.435],[3,1.425],[5,2.335]],
 delivery:[[0,0.305],[4,1.485]],
 home:[[0,0.515],[5,1.495],[10,2.765],[16,4.245]],
 roles:[[0,0.185],[7,1.545],[11,2.365],[15,3.485],[18,4.385],[25,5.655]],
 carry:[[0,0.265],[5,1.085],[10,2.115],[17,3.165]],
 welcome:[[0,0.525],[4,1.325],[7,2.735],[10,4.045],[12,4.695],[19,6.165],[26,7.895],[30,8.775]],
 'early-new':[[0,0.305],[4,1.105],[9,1.955],[18,3.495]],
 'delivery-new':[[0,0.855],[3,2.185]],
 'roles-alone':[[0,0.935],[10,2.655]],
 'welcome-alone':[[0,0.465],[9,2.235],[12,3.115]]
};
friendPhrases.promise=friendPhrases.tomorrow;
friendPhrases.sunup=friendPhrases.early.slice(0,2);
function friendPage(shot,data){
 if(!data||data.bookHelper===undefined)return null;
 const helper=data.bookHelper==='1',met=data.bookMet==='1';
 if(shot==='together')return {shot,helper,met,variant:shot};
 const cuts=friendCuts[data.nfStory];
 if(!Array.isArray(cuts)||cuts[data.nfStep]!==shot||(!helper&&data.nfStory!=='hearth.crew.rabbit'))return null;
 const variant=!met&&['early','delivery'].includes(shot)?shot+'-new':
  !helper&&['roles','welcome'].includes(shot)?shot+'-alone':shot;
 if(data.bookVariant!==variant)return null;
 return {shot,helper,met,variant};
}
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
 if(speech?.name==='friends'&&!speech.started&&elapsedMs<480)count=1;
 if(speech?.started&&speech.line===shot&&speech.ctx.state==='running'){
  const phrases=(speech.name==='friends'?friendPhrases:phraseStarts)[speech.cue];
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
// Short answers use only the isolated part of the same morning take.
// The order log survives saves. The audio cursor never does.
const replies={helper:[friendLines.roles[0]+2.426,.781],waiter:[friendLines.carry[0]+.338,.824]};
let shiftLog=null,seenEvents=0;
function firstShiftVoice(s,voice,canSpeak){
 const v=s?.phase==='service'&&s.activeWorld!=='cloud'&&s.day===3&&s.cycle===1?s.service:null;
 const events=v?.events;
 // A direct start or restored shift may have skipped the morning scene.
 // Warm the same take once. Only a new live event may start an answer.
 if(canSpeak&&v?.walkable&&s.cb3Trial&&s.activeWorld!=='cloud'&&!document.hidden&&
    v.crew?.helper?.hired&&v.crew.waiter?.hired&&s.crew?.helper?.ldId==='raccoon'&&
    s.crew.waiter?.ldId==='rabbit'&&!buffers.has('friends'))bufferFor(voice.ctx,'friends');
 if(shiftLog!==events){shiftLog=events;seenEvents=events?.length||0;return}
 if(!events||events.length===seenEvents)return;
 const from=seenEvents;seenEvents=events.length;
 if(!canSpeak||speech||!v.walkable||document.hidden||!v.orders)return;
 const t=v.time+(v.clockAccumulator||0);
 const cue=selectStaffSpeech(s,t,selectDiningSpeech(v.orders,t,2));
 if(cue?.answerEvent>=from&&Object.hasOwn(replies,cue.staffRole)){
  speech=startClip(voice,'reply',cue.staffRole);
 }
}
function startClip(bus,name,line='',shot=line){
 const {ctx,output}=bus,track={ctx,name,level:.46};
 const reply=name==='reply',requestedAt=ctx.currentTime;
 bufferFor(ctx,reply?'friends':name).then(buffer=>{
  if((line?speech:score)!==track)return;
  if(!buffer||(line&&bus.enabled?.()===false)||(reply&&(document.hidden||ctx.currentTime-requestedAt>.35))){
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
   fade(track,reply ? .78 : 1,.012);
   levelScore();
   const [offset,seconds]=(reply?replies:name==='asides'?reactions:name==='scenes'?encores:name==='ahu'?ahuLines:name==='friends'?friendTakes:lines)[line];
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
 if(shot&&shot!=='lesson'&&shot!=='end'&&shot!=='together'&&!['dawn','book','smile','open'].includes(shot))return '';
 if(s.phase==='service')return 'supper';
 if(s.phase==='field'&&s.field?.action&&!s.field?.settled)return 'forest';
 return s.crew?.helper?.hired&&s.crew.helper.ldId==='raccoon'?'together':'alone';
}
function mix(s,shot,page,blocked,visitor,friends){
 const music=soundBus('music');
 if(!music)return;
 const voice=soundBus('voice'),audible=voice&&voice.enabled?.()!==false;
 if(speech&&!audible){end(speech,.025);speech=null;levelScore()}
 if(music.ctx.state!=='running')return;
 const key=page?[shot,page.nfStory,page.nfStep,page.bookNoMeet,page.bookVariant].join(':'):'';
 if(key!==previousPage||s!==previousGame){
  end(speech,.025);speech=null;
  previousPage=key;previousGame=s;
  if(audible&&clips.kett&&page){
   const cue=sceneCue(s,shot,page);
   if(shot==='pot'&&page.nfStory==='hearth.day1.closing')bufferFor(voice.ctx,'ahu');
   if((shot==='yes'||shot==='end')&&s?.day===2)bufferFor(voice.ctx,'friends');
   if(shot==='forgot'||shot==='myTurn')bufferFor(voice.ctx,'friends');
   if(friends&&Object.hasOwn(friendTakes,friends.variant))speech=startClip(voice,'friends',friends.variant,shot);
   else if(visitor)speech=startClip(voice,'ahu',visitor,shot);
   else if(Object.hasOwn(encores,cue))speech=startClip(voice,'scenes',cue,shot);
   else if(shot==='lesson'){
    const id=page.nfStory+':'+page.nfStep;
    if(Object.hasOwn(reactions,id))speech=startClip(voice,'asides',id);
   }else if(!page.bookNoMeet&&Object.hasOwn(lines,shot))speech=startClip(voice,'kett',shot);
  }
 }
 const atTables=s?.phase==='service'&&!blocked&&!page&&!s.cook;
 if(speech?.name==='reply'&&!atTables){end(speech,.025);speech=null;levelScore()}
 firstShiftVoice(s,voice,atTables&&audible);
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
 import('./three_storybook.js?v=art48').then(mod=>{stage=mod}).catch(()=>{});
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
function camera(now,s,shot,canvas,visitor,friends){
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
 const waiting=!!((visitor&&speech?.name==='ahu'||friends&&speech?.name==='friends')&&(!speech.started||spokenAt<0));
 if(stage.drawStorybook(canvas,s,shot,time,reduced,spokenAt,0,friends?.variant||visitor||speech?.cue,waiting,friends)){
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
 if(act.startsWith('port-turn:')){
  const id=button.closest('[data-tale]')?.dataset.tale;
  playFoley(act==='port-turn:skip'?'page':({stove:'pot',tin:'place',supper:'chair',ending:'success',steam:'vent',return:'guest',freight:'pack',traces:'ink'})[id]||'page');return;
 }
 if(act==='portal-travel'){playFoley('door');return;}
 if(act.startsWith('book-')||act==='nf-next')playFoley('page');
 else if(act&&!act.startsWith('live-')&&act!=='hearth-spoon')playFoley('tap');
}
export function storyFrame(now,s,overlay){
 const game=s?.cb3Trial&&!s.encore35&&!s.field?.ruin&&overlay!=='chapter'?s:null;
 const root=game&&overlay==='ld-life'?document.querySelector('.storybook[data-book-shot]'):null;
 const shot=root?.dataset.bookShot||'';
 const blocked=!!overlay&&!shot||game?.phase==='service'&&(game.service?.paused||game.service?.breakAt);
 const visitor=ahuCue(shot,root?.dataset);
 const friends=friendPage(shot,root?.dataset);
 mix(game,shot,root?.dataset,blocked,visitor,friends);
 // null holds the lid until the decoder resolves. Without a recording the
 // original short pantomime still supplies both contacts.
 let lidAt;
 if((visitor==='hear'||visitor==='skill')&&speech?.name==='ahu'){
  lidAt=speech.started?speech.at+(visitor==='hear'?5.20:3.29):null;
 }
 // Defer hand and foot contacts while their voice clock is buffering.
 const at=speech?.name==='friends'?speech.started?speech.at:null:undefined;
 syncSound(game,shot,blocked,lidAt,friends&&{variant:friends.variant,at});
 try{if(followCook(now,game,overlay))return}
 catch(error){stopArrival();throw error}
 camera(now,game,shot,root?.querySelector('#storybook-scene'),visitor,friends);
}
