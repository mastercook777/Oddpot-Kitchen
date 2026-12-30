// DEVTOOLS-01. Explicit isolated local acceptance harness.
import {newCB3Trial,REGULAR_GUESTS,LD_CREW,enterField,addFieldBag,settleField,createService,setServicePaused,tick,resumeBreak,closeService,prepareLDLife,ldLifeOffer,prepDish} from './engine.js?v=cb3-cloud02';
import {startActionField} from './field_v04.js?v=cb3-cloud02';
import {nfDialogueOpen,nfDialogueStep} from './narrative_nf01.js?v=cb3-art37';
export const DEV_SAVE_KEY='oddpot-devtools-v1';
const DEV_SCENES={forecast:'清晨食堂',departure:'出发整装',explore:'森林实战',research:'料理研发',menu:'今晚菜单',prep:'备餐厨位',service:'营业实战（暂停）',report:'收工结算',upgrade:'食堂成长'};
const DEV_EVENTS={rain_shelter:'屋檐下避雨',neighbor_swap:'邻居交换食材',recipe_idea:'伙伴料理灵感',staff_prep:'备料小发现',thank_you:'打烊感谢信',crew_supper:'伙伴收工时光'};
export const DEV_CASES=Object.freeze([
 ...Object.entries(DEV_SCENES).map(([id,label])=>({id:'scene-'+id,label,group:'scene'})),
 ...['solo','raccoon','boar','both'].map((id,i)=>({id:'party-'+id,label:['整装 · 独行（未解锁）','整装 · 阿火同行','整装 · 小炭同行','整装 · 双候选'][i],group:'scene'})),
 ...[{id:'story-appraiser',label:'万味 · 首星评鉴师登门',group:'scene'},{id:'story-oldfriend',label:'万味 · 一星旧档与师傅线索',group:'scene'},{id:'story-emblem',label:'万味 · 旧食谱的残页徽记',group:'scene'},{id:'story-archive',label:'万味 · 二星公会档案',group:'scene'},{id:'story-investigation',label:'万味 · 三星旧址调查线索',group:'scene'}],
 ...Object.values(REGULAR_GUESTS).map(g=>({id:'guest-'+g.segment,label:g.name+' · 对白验收',group:'guest'})),
 ...Object.values(REGULAR_GUESTS).map(g=>({id:'visit-'+g.segment,label:g.name+' · 完整登门演出',group:'guest'})),
 ...Object.entries(LD_CREW).map(([id,p])=>({id:'staff-'+id,label:p.name+' · '+p.title,group:'staff'})),
 ...Object.entries(DEV_EVENTS).map(([id,label])=>({id:'event-'+id,label,group:'event'}))
]);
export function devConfig(params){
 const entry=DEV_CASES.find(x=>x.id===params.get('devCase'))||DEV_CASES[0];
 const day=Number(params.get('devDay')||2),stars=Number(params.get('devStars')||0),weather=params.get('devWeather');
 return {id:entry.id,day:entry.group==='scene'&&Number.isInteger(day)&&day>=1&&day<=60?day:2,stars:entry.group==='scene'&&Number.isInteger(stars)&&stars>=0&&stars<=3?stars:0,weather:entry.group==='scene'&&['clear','rain','mist','breeze'].includes(weather)?weather:'clear'};
}
export function devSignature(config){return [config.id,config.day,config.stars,config.weather].join(':');}
export function devGameUrl(config,render='3d'){
 const p=new URLSearchParams({render:render==='2d'?'2d':'3d',cb3:'1',dev:'1',devCase:config.id,devDay:String(config.day),devStars:String(config.stars),devWeather:config.weather,devReset:'1'});
 return './index.html?'+p.toString();
}
function devBase(seed,config){
 const s=newCB3Trial(seed);s.onboarding.enabled=false;s.day=(config.day-1)%3+1;s.cycle=Math.floor((config.day-1)/3)+1;
 s.coins=600;s.chapterProgress.stars=config.stars;s.dining.tableCount=config.stars>=2?4:config.stars>=1?3:2;
 for(const k of Object.keys(s.inventory))s.inventory[k]=40;
 s.ldWeatherView=config.weather;s._oddpotDev=devSignature(config);return s;
}
function devStaff(s,id){
 const profile=LD_CREW[id];if(!profile)return;
 const role=profile.group==='service'?'waiter':'helper';
 s.crew[role]={...s.crew[role],hired:true,onDuty:true,ldId:id,level:1,xp:0};
}
function devGuest(s,segment){
 const g=REGULAR_GUESTS[segment];if(g)s.guestRelationships[g.id]={guestId:g.id,segment:g.segment,name:g.name,visits:1,happyMeals:1,lastMeal:{day:1,recipeId:'chicken_stew',sat:86}};
}
function devFinishShift(s){
 s.phase='prep';devStaff(s,'raccoon');devStaff(s,'rabbit');
 for(const id of s.menu)for(let i=0;i<3;i++)prepDish(s,id);
 s.phase='service';if(!createService(s))throw Error('dev service preset unavailable');
 setServicePaused(s,false);
 for(let t=0;t<180&&!s.service.done;t++){if(s.service.breakAt)resumeBreak(s);tick(s,1);}
 if(!s.service.done||!closeService(s))throw Error('dev report preset did not finish');
 return s.report;
}
function devScene(config){
 const s=devBase(42,config),scene=config.id.slice(6);
 if(scene==='departure'||scene==='explore'){s.phase='field';if(scene==='explore'&&(!enterField(s,'safe')||!startActionField(s)))throw Error('dev exploration preset unavailable');}
 else if(scene==='service'){devStaff(s,'raccoon');devStaff(s,'rabbit');s.phase='service';if(!createService(s,{walkable:true}))throw Error('dev service preset unavailable');}
 else if(scene==='report'||scene==='upgrade'){devFinishShift(s);if(scene==='upgrade')s.phase='upgrade';}
 else s.phase=scene;
 return s;
}
function devEvent(config){
 const group=config.id.split('-')[0],key=config.id.slice(group.length+1),wanted=['guest','visit'].includes(group)?'regular_visit':group==='staff'?'forage_tip':key;
 const phase=({regular_visit:'forecast',forage_tip:'forecast',rain_shelter:'forecast',neighbor_swap:'research',recipe_idea:'prep',staff_prep:'prep',thank_you:'upgrade',crew_supper:'upgrade'})[wanted];
 // Bounded deterministic search through the real lottery and contextual prerequisites.
 for(let seed=1;seed<=1000;seed++){
  const s=devBase(seed,config);
  if(['guest','visit'].includes(group))devGuest(s,key);
  if(group==='staff')devStaff(s,key);
  if(['recipe_idea','staff_prep','crew_supper'].includes(wanted))devStaff(s,'raccoon');
  if(wanted==='rain_shelter')s.ldWeatherView='rain';
  if(wanted==='neighbor_swap'){s.phase='field';if(!enterField(s,'safe'))throw Error('dev field unavailable');addFieldBag(s.field,'mushroom',1);if(!settleField(s))throw Error('dev harvest unavailable');}
  if(phase==='upgrade'){
   // Probe only; discard synthetic context before building the real report.
   s.phase='upgrade';s.report={absoluteDay:config.day,served:7,sat:85,regularGuests:[{name:'阿米',sat:85}]};
   if(ldLifeOffer(s)?.id!==wanted)continue;
   s.report=null;devFinishShift(s);
   for(const row of s.report.regularGuests||[])row.segment=Object.values(REGULAR_GUESTS).find(g=>g.id===row.guestId)?.segment;
  }
  s.phase=phase;
  const offer=ldLifeOffer(s);if(offer?.id!==wanted)continue;
  if(!prepareLDLife(s))throw Error('dev event preset unavailable');
  if(group!=='visit'&&(!nfDialogueOpen(s,offer)||!nfDialogueStep(s,offer)))throw Error('dev dialogue preset unavailable');
  return s;
 }
 throw Error('dev case not found: '+config.id);
}
function devParty(config){
 const s=devBase(42,config),id=config.id.slice(6);s.phase='field';
 s.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure','hearth.crew.raccoon','hearth.crew.raccoon.travel','hearth.crew.boar.travel'],active:null,boarJoined:id==='boar'||id==='both'};
 if(id==='raccoon'||id==='both')devStaff(s,'raccoon');
 if(s.nfStory.boarJoined){s.kitchen.grillOwned=true;s.crew.helper2={...s.crew.helper2,hired:true,onDuty:true,ldId:'boar'};}
 s.nfCompanionDraft=id==='raccoon'||id==='boar'?id:null;return s;
}
function devWanwei(config){
 const investigation=config.id==='story-investigation',archive=config.id==='story-archive'||investigation,emblem=config.id==='story-emblem'||archive,oldfriend=config.id==='story-oldfriend'||emblem,s=devBase(42,{...config,day:investigation?12:archive?10:emblem?6:oldfriend?5:4,stars:investigation?3:archive?2:oldfriend?1:0});
 s._oddpotDev=devSignature(config);s.phase='forecast';devStaff(s,'raccoon');devStaff(s,'rabbit');
 s.nfStory={version:1,wanwei:true,mapGate:true,marketGate:true,completed:['hearth.day1.opening','hearth.crew.raccoon','hearth.crew.rabbit',...(oldfriend?['hearth.crew.boar.rumor']:[]),...(emblem?['hearth.wanwei.oldfriend']:[]),...(archive?['hearth.wanwei.emblem','hearth.market.open']:[]),...(investigation?['hearth.wanwei.archive']:[])],active:null,...(emblem?{wanweiOldfriendDay:5}:{}),...(archive?{marketMeetDay:investigation?12:10}:{})};
 return s;
}
export function devMakeState(config){return config.id.startsWith('story-')?devWanwei(config):config.id.startsWith('party-')?devParty(config):config.id.startsWith('scene-')?devScene(config):devEvent(config);}
export function devSavedState(saved,config,fresh){return !fresh&&saved?.cb3Trial===true&&saved._oddpotDev===devSignature(config)?saved:null;}
