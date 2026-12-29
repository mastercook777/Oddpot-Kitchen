// ART39. Only read the game from syncSound. No timers, asset requests or
// game RNG in this layer. Music and speech supply their own sources.
import {hearthBeats,hearthFinishCue} from './hearth_cooking.js?v=hl8';
import {ldWeatherId} from './restaurant_scene_v075.js?v=cb3-art13-hl8';

const mixKey='oddpot-device-mix-v1';
const mixLabels={music:'音乐',ambient:'环境',effects:'音效',voice:'配音'};
const deviceMix={music:70,ambient:76,effects:82,voice:100,mute:false};
let studio,settingsBound=false;
try{
 const saved=JSON.parse(globalThis.localStorage?.getItem(mixKey)||'null');
 for(const key of Object.keys(mixLabels)){
  const n=saved?.[key];
  if(Number.isInteger(n)&&n>=0&&n<=100)deviceMix[key]=n;
 }
 deviceMix.mute=saved?.mute===true;
}catch{}

function changeMix(event){
 const el=event.target,key=el?.dataset?.oddpotMix;
 if(!el?.closest?.('[data-sound-settings]'))return;
 if(key==='mute')deviceMix.mute=el.checked;
 else if(Object.hasOwn(mixLabels,key)){
  deviceMix[key]=Math.max(0,Math.min(100,Math.round(el.valueAsNumber)));
  el.nextElementSibling.textContent=deviceMix[key]+'%';
 }else return;
 try{globalThis.localStorage?.setItem(mixKey,JSON.stringify(deviceMix))}catch{}
 if(studio)studio.applyMix();
}

export function audioSettings(withVoice=true){
 if(!settingsBound&&globalThis.document){
  document.addEventListener('input',changeMix);
  settingsBound=true;
 }
 const rows=Object.entries(mixLabels).filter(([key])=>withVoice||key!=='voice').map(([key,name])=>
  `<label style="display:grid;grid-template-columns:2.4em minmax(0,1fr) 3em;gap:6px;align-items:center">
   ${name}<input type="range" min="0" max="100" value="${deviceMix[key]}" aria-label="${name}音量" data-oddpot-mix="${key}" style="width:100%;min-width:0;height:44px;margin:0;accent-color:#28705b;touch-action:pan-y"><span aria-hidden="true" style="text-align:right;font-variant-numeric:tabular-nums">${deviceMix[key]}%</span>
  </label>`).join('');
 return `<section data-sound-settings aria-label="声音设置" style="color-scheme:light;font-size:14px;color:#493521;font-weight:700;line-height:1.2;padding:4px 8px;border-radius:16px;background:#f4e5bd">
  <label style="display:flex;align-items:center;justify-content:space-between;min-height:44px"><b>小馆静音</b><input type="checkbox" aria-label="小馆静音" data-oddpot-mix="mute"${deviceMix.mute?' checked':''} style="width:22px;height:22px;accent-color:#28705b"></label>
  ${rows}</section>`;
}

// Call directly inside the initiating gesture, including a retry after a
// mobile audio interruption. Looking up a bus never starts a context.
export function wakeSound(){
 if(globalThis.document?.hidden)return;
 try{
  if(!studio){
   const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!Context)return;
   const ctx=new Context();
   try{studio=makeKitchenStudio(ctx)}
   catch{ctx.close?.().catch(()=>{});return;}
   document.addEventListener('visibilitychange',()=>document.hidden?studio.hide():studio.resume());
   globalThis.addEventListener?.('pagehide',studio.hide);
   globalThis.addEventListener?.('pageshow',studio.resume);
  }
  studio.resume();
 }catch{}
}
export function soundBus(kind){
 return studio&&Object.hasOwn(mixLabels,kind)?studio.buses[kind]:null;
}
export function playFoley(id){
 try{studio?.play(id)}catch{}
}
export function syncSound(game,shot='',blocked=false,lidAt,cast){
 try{studio?.sync(game,shot,blocked,lidAt,cast)}catch{}
}

// A fresh observation starts at the end of each existing log. This also
// makes a restored service, hot pan or partly harvested map quiet on load.
function kitchenObserver(emit){
 let game,field,service,cook,lastCook,phase,prep,orderedCount=0,feet=0,x,y;
 let walk,loot,attack,hit,hurt,defend,skill,dodge;
 let dropped,actions,focus,skewers,gold='',finish='',cookTime=-1;
 const guestSound={arrived:'guest',ordered:'order',plate_ready:'ready',hero_pickup:'pick',
  waiter_pickup:'pick',delivered:'place',left:'chair',queue_left:'chair',helper_finished:'spoon',
  hero_boost:'fan',hero_comfort:'tea',guest_care:'tea'};
 function shift(v,quiet){
  const events=v.events;
  if(service!==v){
   service=v;orderedCount=events.length;feet=0;x=null;
  }
  if(!quiet&&orderedCount<events.length){
   const seen=new Set();
   for(let i=orderedCount;i<events.length;i++){
    const e=events[i];
    // Delivery sets down a plate. The later ledger and review ticks must
    // never make the same plate land twice or guess the guest's verdict.
    let cue=guestSound[e.type];
    if(e.type==='reviewed'){
     if(['delicious','happy'].includes(e.reason))cue='pleased';
     else if(e.reason!=='okay')cue='chair';
    }
    if(e.type==='started')cue=e.cookType;
    if(cue&&!seen.has(cue)){seen.add(cue);emit(cue)}
   }
  }
  orderedCount=events.length;
  const h=v.hero;
  if(!h)return;
  if(!quiet&&h.moving&&x!=null){
   const length=Math.hypot((h.x-x)/.40,(h.y-y)/.30);
   if(length<.15)feet+=length;
   if(feet>=.235){feet%=.235;emit('board')}
  }
  x=h.x;y=h.y;
 }
 function woods(f,quiet){
  const h=f.hearthStep;
  // ART31 boots plant at the leading edge of the stance interval.
  const step=Math.floor((h?.steps||0)/.64+.565/2);
  const count=f.ecologyStats?.collected||0;
  let contact;
  for(let i=(f.impactFx?.length||0)-1;i>=0;i--){
   if(f.impactFx[i].kind==='contact'){contact=f.impactFx[i];break}
  }
  if(field===f&&!quiet){
   if(f.moving&&step>walk)emit('grass');
   if(count>loot)emit('pack');
   if(f.attackFx&&f.attackFx!==attack)emit('swing');
   if(f.skillFx>skill)emit('cast');
   if(contact&&contact!==hit)emit(contact.kill?'burst':'impact');
   if(f.shieldFlash>defend)emit('shield');
   else if(f.hurtFx>hurt)emit('hurt');
   if(h?.fx&&h.fx!==dodge)emit('dodge');
  }
  field=f;walk=step;loot=count;attack=f.attackFx;hit=contact;
  hurt=f.hurtFx;defend=f.shieldFlash;skill=f.skillFx;dodge=h?.fx;
 }
 function pan(c,quiet){
  const spoon=c.hearthSpoon;
  if(cook!==c){
   if(!quiet)emit('pot');
   cook=c;dropped=actions=skewers=0;focus=null;cookTime=-1;gold=finish='';
  }
  const threaded=c.skewer?.length||0;
  if(!quiet){
   if(threaded>skewers)emit('thread');
   if(c.dropped.length>dropped)emit(c.vessel);
   if(c.actions.length>actions)emit(c.actions.at(-1).type);
   if(spoon?.focusAt!=null&&focus==null)emit('focus');
  }
  const changed=c.actions.length!==actions||c.dropped.length!==dropped;
  skewers=threaded;dropped=c.dropped.length;actions=c.actions.length;focus=spoon?.focusAt;
  if(!c.live||!spoon?.enabled||(!changed&&c.elapsed-cookTime<.025))return;
  cookTime=c.elapsed;
  const next=hearthBeats(c).find(b=>!b.used&&b.kind==='gold')?.type||'';
  const ready=hearthFinishCue(c)?.state;
  if(!quiet){
   if(next&&next!==gold)emit('gold');
   else if(ready!==finish&&['serve','tender'].includes(ready))emit('ready');
   else if(ready==='urgent'&&ready!==finish)emit('urgent');
  }
  gold=next;finish=ready;
 }
 return (s,blocked)=>{
  const initial=s!==game;
  if(initial){game=s;service=field=cook=null;x=null}
  if(!initial){
   if(phase!=='service'&&s.phase==='service')emit('open');
   if(phase==='service'&&s.phase==='report')emit('close');
   if(phase==='prep'&&s.phase==='prep'&&s.prepCost>prep)emit('place');
   if(phase==='field'&&s.phase==='research'&&s.field?.settled)emit(s.field.reason==='faint'?'fail':'door');
   if(s.lastCook&&s.lastCook!==lastCook&&s.researchReceipt)emit(s.lastCook.sellable?'success':'fail');
  }
  phase=s.phase;lastCook=s.lastCook;prep=s.prepCost||0;
  const quiet=initial||blocked;
  if(phase==='field'&&s.field?.action)woods(s.field,quiet);
  else field=null;
  if(phase==='service'&&s.service)shift(s.service,quiet);
  else{service=null;x=null}
  if(phase==='research'&&s.cook?.context==='research')pan(s.cook,quiet);
  else cook=null;
 };
}

// The spoon and the pan recur indoors and outside. Hard objects have
// inharmonic resonances of their own, soft objects have a noisy attack.
const kitchenMaterials={
 wood:[[212,.64,.126],[486,.6,.1],[1089,.27,.076],[1844,.14,.052]],
 iron:[[386,.76,.6],[837,.51,.54],[847,.24,.39],[1494,.37,.31],[2630,.18,.18]],
 china:[[814,.82,.47],[823,.25,.28],[1411,.52,.29],[2315,.25,.19],[3700,.18,.12]],
 brass:[[1234,1,.52],[2370,.47,.32],[3469,.2,.22]]
};
function kitchenGesture(id,{tap,tone,dust,random,lidDelay=.60}){
 // Tap a resonant body at a given time, strength, size and damping.
 const lid=(at=0)=>tap('iron',at,.08,.82,.72);
 const sparks=(at,n,power)=>{
  for(let i=0;i<n;i++)dust(at+random()*.32,1800+random()*3100,.012+random()*.04,power,.001);
 };
 const swish=(at,hz,duration,gain)=>dust(at,hz,duration,gain,duration*.31,.56);
 const bubble=(at,hz,level)=>tone(at,hz,.076,level,hz*1.8);
 switch(id){
  // The contact times follow three_storybook.js. Moving to the next page
  // cancels the complete group, including contacts still in the future.
  // The runner's steps belong to the wooden floor. The quieter, shorter
  // pair after the invitation is already inside, on the mat by the stove.
  case 'lastRun':
   for(const t of [.15,.33,.51,.74])tap('wood',t,.042,1.31,.51);
   dust(.84,710,.15,.068);break;
  case 'latch':
   tap('wood',.43,.042,1.43,.54);swish(.46,533,.53,.066);
   tone(.5,290,.33,.009,366,.06);tap('wood',1.06,.035,.91,.54);break;
  case 'seeOff':
   swish(1.05,527,.57,.058);
   for(const t of [1.52,1.79,2.06])tap('wood',t,.035,1.24,.58);
   tap('wood',3.02,.055,.89,.58);break;
  case 'atDoor':
   tap('wood',.34,.083,1.43,.71);tap('wood',.59,.067,1.29,.81);
   dust(.615,760,.17,.092);break;
  case 'inTheDoor':
   swish(2.7,573,.78,.079);tone(2.86,355,.42,.009,430,.07);
   tap('wood',3.94,.045,.86);tap('wood',4.40,.06,1.26,.64);tap('wood',4.98,.05,1.19,.63);break;
  case 'makeRoom':
   swish(.44,1200,.43,.067);
   for(const t of [2.36,3.27]){tap('wood',t,.042,1.19,.45);dust(t,540,.13,.11)}
   break;
  case 'quickFeet':case 'shyFeet':
   for(const t of id==='quickFeet'?[.64,1.23]:[.875,1.69]){
    tap('wood',t,.062,1.25,.64);tap('wood',t+.082,.023,1.46,.48)
   }
   break;
  case 'swingPan':
   swish(2.11,1120,.396,.18);tap('iron',2.45,.061,1.08,.74);break;
  case 'slideTray':
   swish(.57,437,.64,.11);swish(1.16,835,.68,.068);tap('wood',1.9,.046,1.37,.56);break;
  case 'liftTray':
   tap('wood',.68,.084,1.28,.74);swish(.848,1480,.431,.065);
   tap('china',1.46,.056,1.03,.72);tap('china',1.53,.023,1.07,.37);break;
  case 'atWork':
   swish(.42,790,.373,.068);tap('wood',.74,.063,1.29,.75);tap('china',.769,.052,1.04,.92);break;
  case 'journal':
   swish(.134,2360,.37,.099);swish(.339,1150,.61,.166);swish(.618,3970,.21,.067);
   dust(.931,644,.093,.18);tap('wood',.979,.04,.74);break;
  case 'writing':
   for(const start of [.198,.735,1.246]){
    for(const t of [0,.091,.211])swish(start+t,3400+random()*940,.102+random()*.044,.078);
   }
   tap('wood',1.867,.039,1.95);break;
  case 'polish':
   swish(.092,1840,.55,.127);swish(.699,1320,.49,.146);tap('iron',1.16,.038,1.11);break;
  case 'listen':tap('iron',lidDelay,.092,1.37,1.28);tap('iron',lidDelay+.35,.073,1.4,1.18);break;
  case 'approach':
   for(const [t,v] of [[.19,.037],[.466,.049],[.76,.061],[1.11,.074]])tap('wood',t,v,1.09,.85);
   break;
  case 'sill':
   swish(.271,1180,.365,.084);tap('wood',.925,.068,1.31,.91);tap('wood',1.168,.052,1.33,.84);break;
  case 'sleeve':
   swish(.158,1300,.314,.058);swish(2.453,1800,.686,.062);break;
  case 'turnBack':
   tap('wood',.83,.043,1.43,.76);tap('wood',1.18,.028,1.5,.72);
   tap('wood',1.64,.047,1.44,.91);swish(1.92,1790,.42,.066);break;
  case 'clearStove':
   tap('iron',.323,.032,1.32,.58);swish(.34,663,.709,.122);
   tap('wood',1.07,.059,.89,.82);swish(1.36,2380,.416,.072);break;
  case 'catch':
   swish(.519,1491,.483,.074);tap('wood',1.15,.057,1.98,.72);break;
  case 'offer':swish(.312,1020,.48,.133);tap('wood',.872,.087,1.94);break;
  case 'tap':tap('wood',0,.086,2.5,.76);break;
  case 'page':
   swish(0,2600,.12,.106);swish(.048,920,.32,.137);swish(.115,4800,.16,.046);
   dust(.222,560,.075,.098);tap('wood',.245,.023,.77);break;
  case 'ink':
   for(const t of [0,.085,.208,.332])swish(t,3100+random()*1300,.055+random()*.085,.095);
   tap('wood',.444,.042,2.1);break;
  case 'pack':
   swish(0,1700,.24,.23);dust(.11,390,.12,.46);tap('wood',.16,.135,1.24);tap('brass',.19,.041,1.18,.56);break;
  case 'knock':
   tap('wood',0,.22,.86,1.57);dust(.007,210,.235,.51,.004,1.8);
   tap('wood',.226,.178,.92,1.62);dust(.234,225,.219,.44,.004,1.75);break;
  case 'door':case 'open':case 'close':
   tap('wood',0,.16,1.45);swish(.015,450,.44,.18);
   tone(.058,410,.34,.024,id==='close'?258:581,.05);
   dust(.155,720,.18,.19,.029,4);dust(.178,683,.17,.16,.021,5);
   tap('wood',.32,.134,.7,1.5);
   if(id==='open')tap('brass',.34,.068,.76,1.76);
   break;
  case 'rim':tap('iron',0,.089,1.37,1.2);tap('iron',.18,.061,1.42);break;
  case 'spoon':tap('wood',0,.112,2.11);tap('wood',.098,.074,1.86);swish(0,1150,.23,.128);break;
  case 'handover':swish(.16,1230,.28,.14);tap('wood',.39,.126,2.2);tap('iron',.61,.07,1.09,1.35);break;
  case 'pot':lid(.035);tap('wood',.003,.111,.62);break;
  case 'coin':tap('brass',0,.085,1.07);tap('brass',.086,.041,.96);break;
  case 'pick':swish(0,730,.12,.214);tap('china',.047,.064,.97,.7);break;
  case 'place':tap('wood',0,.109,.88);tap('china',.018,.076,1.1);tap('china',.072,.034,1.01,.37);break;
  case 'success':swish(0,3150,.34,.108);tap('china',.09,.086,.86);tap('brass',.18,.069,1.1,1.48);break;
  case 'fail':dust(0,620,.41,.33,.035);tone(.025,187,.33,.109,84);tap('wood',.205,.101,.72);break;
  // The four cookware surfaces react differently to a cold ingredient.
  case 'WOK':tap('iron',0,.068,1.2,.72);dust(.028,3240,.86,.147,.033);sparks(.023,7,.142);break;
  case 'POT':
   dust(.006,440,.34,.47);swish(.031,1680,.202,.17);
   bubble(0,168,.17);bubble(.077,268,.084);bubble(.219,416,.063);break;
  case 'GRILL':tap('iron',0,.063,1.82,.56);swish(0,1790,.43,.128);sparks(.086,8,.172);break;
  case 'STEAM':tap('wood',0,.112,1.27);swish(.04,1880,.72,.154);tone(.08,3670,.41,.009,3520,.15);break;
  case 'thread':dust(0,1170,.073,.31);tap('wood',.038,.105,1.89);break;
  case 'flip':
   tap('iron',0,.065,1.19,.64);swish(.01,2090,.206,.173);
   dust(.074,935,.136,.207,.036,3.7);tap('iron',.15,.059,.93,.65);break;
  case 'toss':
   tap('iron',0,.067,1.17,.66);swish(.018,1030,.34,.216);
   tap('iron',.235,.075,.98);sparks(.18,5,.117);break;
  case 'gentle':case 'reduce':
   swish(0,695,.44,.26);bubble(.04,220,.064);bubble(.14,273,.052);bubble(.287,312,.059);
   if(id==='gentle')tap('iron',.22,.048,.83,.71);break;
  case 'seal':tap('wood',0,.116,.82);swish(.066,2870,.24,.16);break;
  case 'vent':case 'fan':case 'smoke':swish(0,id==='vent'?3460:835,.6,.22);sparks(.01,3,.082);break;
  case 'brush':swish(0,1750,.17,.227);swish(.138,2310,.18,.171);break;
  case 'focus':swish(0,457,.53,.35);tone(0,630,.5,.048,210,.031);break;
  case 'gold':tap('iron',0,.047,2.2,.7);break;
  case 'ready':tap('china',0,.072,.81,1.4);break;
  case 'urgent':tap('wood',0,.107,2.7);tap('wood',.11,.097,2.71);break;
  case 'tea':swish(0,1570,.32,.155);bubble(.12,467,.062);tap('china',.233,.059,1.18);break;
  case 'guest':tap('wood',0,.069,.77);swish(.06,870,.21,.136);tap('wood',.19,.042,1.17);break;
  case 'order':swish(0,1840,.166,.163);tap('wood',.077,.087,2.71);break;
  case 'chair':swish(0,380,.36,.214);tap('wood',.173,.061,.73);break;
  case 'pleased':tap('china',0,.038,1.2);tap('china',.14,.031,1.16,.66);break;
  case 'board':case 'grass':
   tone(0,158,.092,.087,78);dust(.017,id==='grass'?1910:720,.089,.149);
   if(id==='board')tap('wood',.008,.061,.92,.67);else swish(.013,3240,.135,.069);
   break;
  case 'swing':case 'dodge':swish(0,id==='swing'?746:1384,.224,.324);break;
  case 'impact':case 'burst':case 'hurt':
   tone(0,id==='hurt'?209:298,.17,id==='hurt'?.21:.153,72);
   dust(.009,740,.13,.425);
   if(id==='burst'){bubble(.034,282,.072);sparks(0,3,.118)}
   if(id==='hurt')swish(.037,292,.34,.241);
   break;
  case 'shield':lid();swish(0,370,.16,.246);break;
  case 'cast':swish(0,524,.39,.454);tap('iron',.041,.096,.64);sparks(.01,4,.088);break;
  case 'bird':{
   // A sliding call, followed by one or two quieter, shorter chirps.
   const f=2210+random()*960;
   tone(0,f*.72,.092,.031,f,.032);tone(.045,f,.133,.022,f*.59,.014);
   tone(.202,f*.87,.075,.018,f*1.21,.017);
   if(random()>.45)tone(.29,f,.067,.011,f*.82,.011);
   break;
  }
  case 'cricket':for(let i=0;i<4;i++)tone(i*.046,4070,.038,.009,3940,.014);break;
  case 'twig':dust(0,813,.036,.137);dust(.043,2925,.034,.058);break;
  case 'leaves':swish(0,780,1.78,.084);swish(.5,2670,1.39,.027);break;
  case 'drip':bubble(0,427,.018);dust(0,3450,.084,.041);break;
  case 'simmer':bubble(0,166,.041);bubble(.107,265,.035);break;
  case 'fry':sparks(0,3,.071);break;
  default:return false;
 }
 return true;
}

function makeKitchenStudio(ctx){
 const master=ctx.createGain(),limit=ctx.createDynamicsCompressor();
 limit.threshold.value=-7;limit.knee.value=5;limit.ratio.value=10;
 limit.attack.value=.003;limit.release.value=.14;
 master.connect(limit).connect(ctx.destination);
 const buses={};
 for(const kind of Object.keys(mixLabels)){
  const output=ctx.createGain();
  output.connect(master);
  output.gain.value=deviceMix[kind]/100;
  buses[kind]={ctx,output,enabled:()=>!deviceMix.mute&&deviceMix[kind]>0};
 }
 master.gain.value=deviceMix.mute?0:1;
 function ramp(node,level,seconds=.012){
  const at=ctx.currentTime,p=node.gain;
  p.cancelScheduledValues(at);p.setValueAtTime(p.value,at);
  p.linearRampToValueAtTime(level,at+seconds);
 }
 function applyMix(){
  ramp(master,deviceMix.mute?0:1);
  for(const k of Object.keys(buses))ramp(buses[k].output,deviceMix[k]/100);
  if(deviceMix.mute||!deviceMix.effects){stopKind('shot');stopKind('action')}
  if(deviceMix.mute||!deviceMix.ambient)stopKind('air');
 }

 // Use one shared noise texture with independent offsets and band shaping.
 // Vary the angle and force of each impact independently from gameplay.
 let seed=0x71a3c9;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const rough=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=rough.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=random()*2-1;
 // Short early reflections give a dropped spoon a little room to ring.
 // Use a single small stereo impulse, leaving voices and score dry.
 if(ctx.createConvolver){
  const room=ctx.createConvolver(),response=ctx.createBuffer(2,Math.round(ctx.sampleRate*.19),ctx.sampleRate);
  for(let side=0;side<2;side++){
   const ir=response.getChannelData(side);
   for(let i=0;i<ir.length;i++)ir[i]=(random()-.5)*.012*Math.exp(-6*i/ir.length);
   for(const [time,energy] of [[.009,.115],[.019,.086],[.036,.062],[.061,.038]]){
    ir[Math.round((time+random()*.004)*ctx.sampleRate)]+=energy;
   }
  }
  room.normalize=false;room.buffer=response;buses.effects.output.connect(room).connect(master);
 }
 function noise(hz,q){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
  source.buffer=rough;source.loop=true;
  filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
  source.connect(filter);
  return {source,filter};
 }
 const live=new Set(),recent=new Map();
 function retire(item,fade){
  if(!live.delete(item))return;
  ramp(item.gate,0,fade);
  for(const source of item.sources)source.stop(ctx.currentTime+fade+.002);
 }
 function stopKind(kind,fade=.023){
  for(const item of live)if(!kind||kind===item.kind)retire(item,fade);
 }
 function group(kind,output,gain=1,pan=0){
  const gate=ctx.createGain(),sources=new Set(),item={gate,sources,kind};
  gate.gain.value=gain;
  if(pan&&ctx.createStereoPanner){
   const field=ctx.createStereoPanner();field.pan.value=pan;
   gate.connect(field).connect(output);
  }else gate.connect(output);
  item.add=source=>{
   live.add(item);sources.add(source);
   source.onended=()=>{
    sources.delete(source);
    if(!sources.size){gate.disconnect();live.delete(item)}
   };
  };
  return item;
 }
 function play(id,kind='action',lidAt,origin){
  const air=kind==='air',bus=air?'ambient':'effects';
  if(deviceMix.mute||!deviceMix[bus]||document.hidden||ctx.state!=='running')return;
  const now=Math.max(ctx.currentTime,origin??0);
  if(kind==='action'&&now-(recent.get(id)??-1)<.067)return;
  if(live.size>=18&&kind!=='shot')return;
  const angle=(random()-.5)*(air?1.18:.26),pitch=.944+random()*.112;
  const item=group(kind,buses[bus].output,.886+random()*.14,angle);
  function envelope(node,t,duration,amplitude,attack){
   const env=ctx.createGain();
   env.gain.setValueAtTime(0,t);
   env.gain.linearRampToValueAtTime(amplitude,t+attack);
   env.gain.exponentialRampToValueAtTime(amplitude*.008,t+duration*.86);
   env.gain.linearRampToValueAtTime(0,t+duration);
   node.connect(env).connect(item.gate);
  }
  function tone(at,hz,duration,level,end=hz,rise=.002){
   const t=now+at,src=ctx.createOscillator();
   src.frequency.setValueAtTime(hz*pitch,t);
   if(end!==hz)src.frequency.exponentialRampToValueAtTime(end*pitch,t+duration*.82);
   envelope(src,t,duration,level,rise);item.add(src);
   src.start(t);src.stop(t+duration);
  }
  function dust(at,hz,duration,level,rise=.002,q=.86){
   const t=now+at,{source,filter}=noise(hz*pitch,q);
   envelope(filter,t,duration,level,rise);item.add(source);
   source.start(t,random()*rough.duration);source.stop(t+duration);
  }
  function tap(material,at,power,size=1,damping=1){
   dust(at,material==='wood'?1190:3420,.044,power*1.52);
   if(material==='wood')dust(at,540*size,.126*damping,power*2.53,.003,1.33);
   for(const [hz,amount,life] of kitchenMaterials[material]){
    tone(at,hz*size,life*damping,power*amount);
   }
  }
  const lidDelay=Number.isFinite(lidAt)?Math.max(0,lidAt-now):undefined;
  if(!kitchenGesture(id,{tap,tone,dust,random,lidDelay})){item.gate.disconnect();return}
  if(kind==='action')recent.set(id,now);
 }

 // Continuous room tone crossfades only when the space/heat changes.
 // Sparser details use the audio clock while sync is actually running.
 let room='',bed,detailAt=0,airAt=0,gustAt=0,previousShot='',dim;
 function ambience(s,shot,blocked){
  const weather=ldWeatherId(s);
  const forest=s.phase==='field'&&s.field?.action;
  const night=s.phase==='upgrade'||s.phase==='report';
  const cooking=s.phase==='research'&&s.cook?.live?s.cook.vessel:'';
  const serving=s.phase==='service';
  const morning=s.phase==='forecast'||s.phase==='field'&&!forest;
  const place=forest?'woods':night?'night':morning?'morning':serving?'service':cooking||'kitchen';
  const id=place+weather,now=ctx.currentTime;
  if(room!==id){
   room=id;
   if(bed)retire(bed,.39);
   stopKind('air',.09);
   bed=group('bed',buses.ambient.output,0);
   function layer(freq,q,power){
    const {source,filter}=noise(freq,q),gain=ctx.createGain();
    gain.gain.value=power;
    filter.connect(gain).connect(bed.gate);
    bed.add(source);source.start(now,random()*rough.duration);
   }
   layer(forest?275:188,.61,forest?.158:.045);
   if(forest||morning)layer(1170,1.13,forest?.049:.014);
   if(weather==='rain')layer(3160,.6,forest?.083:.043);
   else if(weather==='breeze')layer(578,.83,forest?.088:.047);
   if(serving)layer(496,1.1,.084);
   if(cooking)layer(cooking==='POT'?609:cooking==='GRILL'?1950:3230,.86,cooking==='POT'?.18:.103);
   detailAt=now+.24;airAt=now+.6;gustAt=0;dim=null;
  }
  const gain=blocked?.16:shot?.53:1;
  if(dim!==gain||now>gustAt){
   ramp(bed.gate,gain*(.78+random()*.36),dim===gain?1.4:.27);
   dim=gain;gustAt=now+1.6+random()*2.3;
  }
  if(blocked||shot==='voice')return;
  if(now>detailAt){
   const hot=cooking||serving&&Object.values(s.service?.stations||{}).some(Boolean);
   play(hot?cooking==='POT'?'simmer':'fry':forest?'leaves':'twig','air');
   detailAt=now+(hot?.36+random()*.68:1.3+random()*4.9);
  }
  if(now>airAt){
   if(weather==='rain')play('drip','air');
   else if(night)play('cricket','air');
   else if(forest||morning)play('bird','air');
   airAt=now+(weather==='rain'?1.1+random()*2.2:4+random()*6);
  }
 }
 const cues={book:'journal',open:'open',ink:'writing',pot:'polish',mistake:'knock',turn:'knock',
  hello:'sill',hear:'listen',invite:'sleeve',name:'turnBack',return:'approach',skill:'listen',
  request:'clearStove',give:'offer',yes:'catch',end:'handover'};
 let observe=kitchenObserver(play);
 const steps={forgot:'lastRun',promise:'seeOff',firstKnock:'atDoor',stepAside:'latch',firstGuest:'quickFeet',
  pan:'swingPan',knock:'atDoor',parcel:'inTheDoor',rest:'makeRoom',
  early:'quickFeet','early-new':'shyFeet',roles:'slideTray','roles-alone':'slideTray',carry:'liftTray',together:'atWork'};
 let awaitingLid=false,pendingContact='';
 function sync(s,shot,blocked,lidAt,cast){
  if(document.hidden||ctx.state!=='running')return;
  if(!s?.cb3Trial||s.encore35||s.field?.ruin){
   if(room){stopKind(null,.15);room='';previousShot='';observe=kitchenObserver(play)}
   return;
  }
  if(previousShot!==shot){
   stopKind('shot');
   previousShot=shot;
   if(shot==='voice')stopKind('air');
   const joined=s.crew?.helper?.hired&&s.crew.helper.ldId==='raccoon';
   awaitingLid=cues[shot]==='listen';
   pendingContact=cast&&Object.hasOwn(steps,cast.variant)?steps[cast.variant]:'';
   if(!awaitingLid&&Object.hasOwn(cues,shot)&&(shot!=='end'||joined))play(cues[shot],'shot');
  }
  if(pendingContact&&cast&&cast.at!==null){
   play(pendingContact,'shot',undefined,cast.at);
   pendingContact='';
  }
  if(awaitingLid&&lidAt!==null){
   awaitingLid=false;
   play('listen','shot',lidAt);
  }
  const paused=blocked||s.phase==='service'&&(s.service?.paused||s.service?.breakAt);
  observe(s,paused||!!shot);
  ambience(s,shot,paused&&!shot);
 }
 let asleep=false;
 function hide(){
  asleep=true;
  // The visibility event can return before a pending suspension resolves.
  try{
   stopKind(null,0);room='';
   ctx.suspend().then(()=>{if(!asleep)resume()}).catch(()=>{});
  }catch{}
 }
 function resume(){
  if(document.hidden)return;
  asleep=false;
  if(ctx.state!=='running')try{ctx.resume().catch(()=>{})}catch{}
 }
 return {buses,applyMix,play,sync,hide,resume};
}
