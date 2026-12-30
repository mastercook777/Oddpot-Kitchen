import {makeIngredientArt,ART20_INGREDIENT_IDS} from './ingredient_art_art20.js?v=cb3-art20';
import {oddpotRoomLight} from './celestial_clock.js?v=cb3-art14b';
import {automaticGrillState} from './grill_cooking_v014b.js?v=cb2r1c';
import {createRecovery,sharedThree,visibleHost} from './three_y6a_recovery.js?v=art21-r170';
// Y4b read-only research presentation. All adjudication remains in the engine.
import {stoveWindAt} from './hearth_cooking.js?v=hl8';
import {planeWood,rangeInlay} from './three_artisan.js?v=hl8';
import {makeKitchenArt} from './cb2_kitchen_art.js?v=hl8';
import {roundedFactory} from './three_y1_models.js?v=y1';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
// ART17B: presentation only; actual cooking time and inventory never use this clock.
export const RESEARCH_CAMERA_MS=650;
export function researchCameraFrame(stage,aspect,workbench=true,plated=false){
 const prep=stage==='prep',receipt=stage==='receipt';
 const half=Math.max(receipt?(plated?1.30:.98):prep?2.65:workbench?1.95:2.0,(receipt?(plated?1.60:1.68):prep?2.84:2.03)/Math.max(.01,aspect));
 return {stage,pose:receipt?[3.1,5.6,6.4,.32,half]:prep?[0,5.4,Math.hypot(.55,8.6),1.27,half]:[0,10,Math.hypot(.65,5.5),workbench?-.10:.62,half]};
}
export function advanceResearchCamera(previous,target,now,reduced=false){
 const direct=()=>({stage:target.stage,pose:[...target.pose],from:[...target.pose],start:now,progress:1});
 if(!previous||reduced||target.stage==='receipt'||previous.stage==='receipt')return direct();
 const changed=previous.stage!==target.stage;
 if(!changed&&previous.progress===1)return direct();
 const from=changed?previous.pose:previous.from,start=changed?now:previous.start;
 const progress=clamp((now-start)/RESEARCH_CAMERA_MS),ease=progress*progress*(3-2*progress);
 if(progress===1)return direct();
 return {stage:target.stage,pose:from.map((v,i)=>v+(target.pose[i]-v)*ease),from:[...from],start,progress};
}
// Newly selected ingredients settle onto their real tray; no domain action is generated.
export function advancePrepItem(previous,x,now,reduced=false){
 const changed=previous&&previous.target!==x,start=(!previous||changed)?now:previous.start;
 const from=changed?previous.x:previous?.from??x;
 const q=reduced?1:clamp((now-start)/220),ease=1-(1-q)**3;
 return {x:from+(x-from)*ease,target:x,start,from,scale:previous&&!changed?previous.entered?1:.84+.16*ease:changed?1:.84+.16*ease,entered:!!previous?.entered||q===1||!!changed};
}
// ART17C: keep physical tray slots tied to the authoritative cook, not elapsed time.
export function researchTrayPlan(ids,items){
 const used=new Set((items||[]).map(v=>v.id));
 return (ids||[]).slice(0,3).map((id,i)=>({id,x:(i-1)*.62})).filter(v=>!used.has(v.id));
}
export function advanceTrayContinuity(previous,pending,activeIds,now,reduced=false){
 const flights=[];
 if(previous&&!reduced)for(const id of activeIds){
  const source=previous.pending.find(v=>v.id===id),old=previous.flights.find(v=>v.id===id);
  const track=source?{id,x:source.x,start:now}:old;
  if(track){const progress=clamp((now-track.start)/420);if(progress<1)flights.push({...track,progress});}
 }
 return {pending:pending.map(v=>({...v})),flights};
}
export function trayTransferPose(from,to,progress){
 const p=clamp(progress),q=p*p*(3-2*p);
 return from.map((v,i)=>v+(to[i]-v)*q+(i===1?Math.sin(p*Math.PI)*.64:0));
}
const durations={flip:1.15,toss:.88,gentle:1.35,reduce:1.55,seal:.65,vent:.9,turn:.65,brush:.85,smoke:1.6};
// Only food present when the gesture landed receives an impulse. Preparatory
// pull, airborne roll and catch use the same simulation time as the real cook.
export function hearthFoodPose(frame,item,i,reduced=false){
 const action=frame.contacts?.includes(item.id)&&!reduced?frame.action:null;
 const steam=frame.type==='STEAM',pot=frame.type==='POT';
 const phase=clamp((frame.p-.14-i*.035)/.66);
 const arc=action==='toss'?4*phase*(1-phase):0;
 const stroke=action==='flip'||action==='gentle'?Math.sin(Math.PI*phase):0;
 const orbit=2*Math.PI*i/frame.items.length+(steam||reduced?0:frame.t*(pot?.20:.09))+stroke*(pot?1.22:1.74);
 const radius=frame.items.length===1?stroke*.27:steam?.31:pot?.37:.40;
 return {
  ...item,x:Math.cos(orbit)*radius-.14*arc,z:Math.sin(orbit)*radius,
  y:arc*(.90-.08*i)+stroke*(pot?.02:.12),rot:action==='toss'?phase*Math.PI*2:stroke*.62
 };
}
// Each knife cut has its own angular velocity, take-off and landing. Keep
// those centres inside the vessel so the actual edges cannot clip the lip.
export function hearthCutPose(f,item,k,count){
 const pot=f.type==='POT',steam=f.type==='STEAM',still=f.reduced||steam;
 const age=still?0:Math.max(0,item.age||0),motion=f.contacts?.includes(item.id)&&!still?f.action:null;
 const phase=clamp((f.p-.095-.019*(k%6))/.67);
 const arc=motion==='toss'?4*phase*(1-phase):0;
 const stir=motion==='gentle'||motion==='flip'?Math.sin(phase*Math.PI):0;
 const spin=age*(.16+.028*(k%5))*(pot?1.6:1);
 const angle=k*2.39996+spin+stir*(.8+.3*(k%4));
 const spread=.09+Math.sqrt((k+.5)/count)*(steam?.27:.37+.07*stir+.09*arc);
 // With each pass of the ladle the original piles are folded together.
 // Keep the new distribution after the gesture, including a restored pot.
 const mix=still?0:smooth((item.foldAge||0)/.8);
 const index=k*f.items.length+(item.order||0),mixedAngle=index*2.39996+age*(pot?.39:.18)+stir*1.45;
 const ring=.12+Math.sqrt((index+.5)/(count*f.items.length))*(pot?.49:.54);
 const x=(1-mix)*(item.x+Math.cos(angle)*spread)+mix*ring*Math.cos(mixedAngle);
 const z=(1-mix)*(item.z+Math.sin(angle)*spread)+mix*ring*Math.sin(mixedAngle);
 const radius=Math.hypot(x,z),factor=Math.min(1,(pot||steam?.60:.665)/Math.max(.01,radius));
 const bob=pot&&!still?Math.sin(age*2.7+k*1.82)*.024:0;
 const floor=pot?.018:steam?.022:-.136+Math.max(0,radius*factor-.4)*.36;
 return {x:x*factor-item.x,z:z*factor-item.z,
  y:floor+.012*(k%3)+bob+arc*(.08+.046*(k%4))+stir*(k%3)*.042,
  pitch:motion==='toss'?phase*Math.PI*2*(k%3===0?-1:1):bob*4,
  yaw:angle+.35+spin*.24,roll:stir*Math.sin(k*1.8)*.92+arc*(k%2?.68:-.65)};
}
export function hearthUtensilPose(f,reduced=false){
 const p=reduced?.47:clamp(f.p),phase=smooth((p-.15)/.70);
 const approach=reduced?0:1-smooth(Math.min(p,1-p)/.22);
 const sweep=phase*Math.PI*2;
 const pot=f.type==='POT',grill=f.type==='GRILL',reduce=f.action==='reduce';
 let x=.46*Math.cos(sweep),z=.46*Math.sin(sweep);
 let y=pot?.43+.17*f.reduction:.36+.16*Math.abs(Math.cos(sweep));
 if(grill){x=-.92+phase*1.84;z=f.workbench.z;y=.91+f.workbench.lift;}
 if(reduce){x=-.48+phase*.96;z=-.16+.24*Math.sin(sweep*.5);y+=.42*Math.sin(sweep*.5);}
 return {x:x+(2.5-x)*approach,y:y+approach*.94,z:z+.43*approach,
  pitch:grill?-.56:pot?-.45:-.96,bank:-.65+.19*Math.sin(sweep),yaw:reduce?Math.sin(sweep*.5)*.89:0};
}
// Keep the plated recipe and portion counts intact. Thin seasoning rests on
// a real piece below it rather than on the same fixed plane above the plate.
export function hearthPlatePieces(plan){
 if(plan.type==='STEAM'){
  const rice=plan.ids.includes('cloud_rice');
  return plan.parts.map(p=>{
   const grain=p.shape==='grain',spread=grain?1.58:rice?1.37:1.15;
   const x=p.x*spread,z=p.z*spread;
   const mound=.18*Math.sqrt(Math.max(0,1-(x/.98)**2-(z/.87)**2));
   return {...p,x,z,y:rice?.30+mound+(grain?-.003:.032):p.y,scale:p.scale*(grain?1.42:1.15)};
  });
 }
 if(plan.type==='POT'){
  // Leave an open patch of stock between irregular, submerged chunks.
  // A fixed angular sequence alone piles several cuts at opposite poles.
  const inner=5,outer=plan.parts.length-inner;
  return plan.parts.map((p,i)=>{
   const j=i<inner?i:i-inner,n=i<inner?inner:outer;
   const angle=j*2*Math.PI/n+(i<inner?.63:.26)+.073*Math.sin(p.angle);
   const radius=(i<inner?.37:.808)+.026*Math.cos(i*2.34);
   const y=p.id==='beef'?.356:p.id==='chicken'?.355:.38;
   return {...p,x:Math.cos(angle)*radius,z:Math.sin(angle)*radius,y:y+.012*Math.sin(i*1.27),
    scale:p.scale*.48+.52,tilt:.17*Math.sin(i*1.4)};
  });
 }
 if(plan.type==='GRILL')return plan.parts.map((p,i)=>({...p,
  x:(i%plan.ids.length-(plan.ids.length-1)/2)*(plan.ids.length===2?.61:.52),y:.29,scale:plan.ids.length===2?1:.87}));
 if(plan.type!=='WOK')return plan.parts;
 const garnish=p=>['pepper','chip','nectar','fruit'].includes(p.shape);
 const pieces=plan.parts.map(p=>({...p})),base=pieces.filter(p=>!garnish(p));
 if(!base.length)return pieces.map(p=>({...p,y:.155}));
 const height=p=>p.scale*({chunk:.153,slice:.065,potato:.085,cap:.055,leaf:.057,onion:.047}[p.shape]||.045);
 const outer=Math.ceil(base.length*.56),inner=Math.ceil(base.length*.35);
 base.forEach((p,i)=>{
  const layer=i<outer?0:i<outer+inner?1:2;
  const n=layer===0?outer:layer===1?inner:base.length-outer-inner;
  const a=i*Math.PI*2/n+.24*layer+.11*Math.sin(p.angle);
  const radius=[.64,.335,.11][layer]+.054*Math.sin(i*2.1);
  p.x=Math.cos(a)*radius;p.z=Math.sin(a)*radius*.93;
  p.y=.155+.018*Math.sin(i*1.3)+layer*.035;
 });
 const toppings=pieces.filter(garnish);
 toppings.forEach((p,i)=>{
  const support=base[Math.floor((i+.5)*base.length/toppings.length)];
  p.x=support.x+.04*Math.sin(p.angle);p.z=support.z+.04*Math.cos(p.angle);
  p.y=support.y+height(support);
 });
 return pieces;
}
export function researchFrame(c,preview){
 if(!c||!['v063-live','v014c-grill'].includes(c.mode))return null;
 const grill=c.mode==='v014c-grill',type=grill?'GRILL':c.vessel,t=Math.max(0,c.elapsed||0),actions=c.actions||[];
 const latest=[...actions].reverse().find(a=>t>=a.t&&t-a.t<(durations[a.type]||0));
 const p=latest?clamp((t-latest.t)/durations[latest.type]):1,beat=Math.sin(p*Math.PI);
 const raw=grill?(c.skewer||[]).map((id,index)=>({id,index,t:0})):c.dropped||[];
 const items=raw.map((d,i)=>{const h=(grill?preview?.items:preview?.indicators)?.find(h=>h.id===d.id),age=Math.max(0,t-(d.t||0)),applies=latest?.with?.includes(d.id);
 let x=0,z=0,y=0,rot=0;
 if(grill){x=(i-(raw.length-1)/2)*.62;z=c.lane?({edge:.62,middle:0,flame:-.62}[c.lane]||0):.94;y=.04;}
 else{let angle=i*2.39996+t*(type==='POT'?.45:.72);if(applies&&['flip','gentle'].includes(latest.type))angle+=p*4.8;const radius=.41+i*.18;x=Math.cos(angle)*radius;z=Math.sin(angle)*radius*.84;
 if(applies&&latest.type==='toss'){y+=beat*.93;rot=p*Math.PI*2;}if(age<.52)y+=(1-clamp(age/.52))**2*1.18;
 }
 const folded=actions.find(a=>['gentle','flip','toss'].includes(a.type)&&a.with?.includes(d.id));
 return {id:d.id,x,y,z,rot,age,order:i,foldAge:folded?Math.max(0,t-folded.t):0,tone:h?.tone||'idle',progress:h?.progress??Math.min(h?.frontProgress||0,h?.backProgress||0),brushed:grill&&actions.some(a=>a.type==='brush'&&(!a.with||a.with.includes(d.id)))};
 });
 const turns=actions.filter(a=>a.type==='turn'),lastTurn=turns.at(-1),turned=turns.length>0;
 const auto=grill&&c.cbTiming&&c.lane?automaticGrillState(t):null;
 const turnAngle=auto?Math.PI*(Math.max(0,auto.turnCount-1)+(auto.turnCount?clamp(auto.sinceTurn/durations.turn):0)):(latest?.type==='turn'?Math.PI*p:turned?Math.PI:0);
 const sealed=c.cbTiming&&type==='STEAM'?raw.length>0:actions.some(a=>a.type==='seal')&&!actions.some(a=>a.type==='vent');
 return {type,t,items,wind:stoveWindAt(c,t),action:latest?.type||null,contacts:latest?.with,beat,p,lit:grill?!!c.lane:items.length>0,lane:c.lane||null,
 turn:turnAngle,sealed,vent:latest?.type==='vent'?beat:0,smoke:latest?.type==='smoke'?beat:0,baseOnly:!!c.cbTiming,
 reduction:actions.some(a=>a.type==='reduce')?.66:1,tilt:latest?.type==='toss'?Math.sin(p*Math.PI*2)*.19:latest?.type==='flip'?Math.sin(p*Math.PI*3)*.06:0};
}
// Read-only, scene-first workbench presentation. Never changes cook or preview.
const laneZ=lane=>({edge:.62,middle:0,flame:-.62}[lane]??1.35);
const smooth=x=>{const p=clamp(x);return p*p*(3-2*p)};
export function advanceWorkbenchPresentation(previous,frame,now){
 const old=previous&&now>=previous.now&&frame.t>=previous.t&&previous.type===frame.type?previous:null;
 const clock=old?old.clock+clamp((now-old.now)/1000,0,.06):0;
 const lane=frame.lane??null,move=old&&old.lane!==lane?{from:old.z,start:clock}:old?.move??null;
 const mp=move?clamp((clock-move.start)/.54):1;
 const z=move?move.from+(laneZ(lane)-move.from)*smooth(mp):laneZ(lane);
 const lift=(move?Math.sin(mp*Math.PI)*.42:0)+(lane?Math.abs(Math.sin(frame.turn))*.20:0);
 const tracks={};
 const items=frame.items.map((v,i)=>{
  const was=old?.tracks[v.id],fresh=!was;
  const target=frame.type==='GRILL'?v.x:0;
  const track=fresh||was.target!==target?{from:was?.x??-1.48,target,start:clock,entering:fresh||was.entering}:was;
  const p=clamp((clock-track.start)/.34),x=track.from+(target-track.from)*smooth(p);
  tracks[v.id]={...track,x,entering:track.entering&&p<1};
  if(frame.type==='GRILL')return {...v,x,y:track.entering&&p<1?Math.sin(p*Math.PI)*.025:0};
  const age=clamp((clock-(was?.born??clock))/.52);
  tracks[v.id].born=was?.born??clock;
  const a=i*2.39996,r=.44+i*.16,action=frame.action;
  const stirring=['flip','gentle'].includes(action)?Math.sin(frame.p*Math.PI)*(action==='flip'?2.8:1.8):0;
  const toss=action==='toss'?Math.sin(frame.p*Math.PI)*.95:0;
  return {...v,x:Math.cos(a+stirring)*r+(1-age)*-.85,z:Math.sin(a+stirring)*r*.82+(1-age)*.65,y:(1-age)**2*1.25+toss,rot:action==='toss'?frame.p*Math.PI*2:0};
 });
 return {type:frame.type,t:frame.t,now,clock,lane,move,z,lift,tracks,items};
}
// Read-only preparation projection; no cook object or elapsed time is created.
export function preparationFrame(prep){
 if(!prep||!['WOK','POT','GRILL','STEAM'].includes(prep.type))return null;
 return {type:prep.type,preparing:true,t:0,items:(prep.ids||[]).slice(0,3).map((id,i)=>({id,x:(i-1)*.62,y:0,z:0,rot:0,tone:'idle',progress:0})),action:null,beat:0,p:1,lit:false,lane:null,turn:0,sealed:false,vent:0,smoke:0,baseOnly:true,reduction:1,tilt:0,workbench:{z:1.35,lift:0,clock:0,firstAge:0}};
}
import {platedDishPlan} from './plated_dish_art22a.js?v=cb3-cloud02';
export {platedDishPlan};
export function receiptFrame(result){
 if(!result?.events)return null;
 return {plated:platedDishPlan(result),type:result.vessel||'WOK',success:!!result.sellable,discovery:!!(result.sellable&&result.firstDiscovery),items:result.events.map((e,i)=>({id:e.id,x:Math.cos(i*2.4)*.52,z:Math.sin(i*2.4)*.44,y:0,rot:0,tone:result.doneness?.find(d=>d.id===e.id)?.label==='焦糊'?'bad':result.doneness?.find(d=>d.id===e.id)?.label==='熟透'?'good':'warming'}))};
}
let instance=null,entered=false,lastAt=-Infinity,lastCook=null,lastHost=null,workbenchMotion=null,instanceEnhanced=false,instanceRoom=false;const recovery=createRecovery();
function state(v){document.documentElement.dataset.oddpotResearch3d=v;}
function release(){lastCook=null;lastHost=null;lastAt=-Infinity;workbenchMotion=null;if(instance){const old=instance;instance=null;old.dispose();}}
function leave(){if(!entered&&!instance)return;entered=false;release();recovery.reset();state('idle');}
function fail(e){recovery.fail();release();console.warn('Oddpot research 3D fallback',e);state('fallback');globalThis.__oddpotBuild?.sceneErrors&&(globalThis.__oddpotBuild.sceneErrors.research=String(e));}
export function enableY4b(){
 state('idle');
 globalThis.__oddpotY4bRenderer={leave,retry(){release();recovery.reset();sharedThree.reset();state('idle');},draw(app,s,preview,now,prep=null){
  if(s.phase!=='research'){leave();return;}
  const cook=s.cook,live=['v063-live','v014c-grill'].includes(cook?.mode),result=!cook&&s.researchReceipt?s.lastCook:null;
  const preparing=!cook&&!result&&!!prep,host=live?app.querySelector(cook.mode==='v014c-grill'?'.v014c-hearth':'.v063-live-pan'):result?app.querySelector('.v063-receipt-head>span'):preparing?app.querySelector('.r4-prep-scene'):null;
  if(!host){leave();return;}entered=true;if(!visibleHost(host)||!recovery.canTry())return;
  const lib=sharedThree.value;if(!lib){sharedThree.tryLoad();state(sharedThree.exhausted?'fallback':'loading');return;}
  const room=!!(s.cb3Trial&&app.id==='app');const identity=cook||result||'prep',changed=lastCook!==identity||lastHost!==host;const enhanced=preparing||room&&!!result||!!(cook?.cbTiming&&(s.cbExperiment&&app.id==='lab'||s.cbBuild?.status==='active'&&s.cbBuild.chapters?.[s.activeWorld==='cloud'?'cloud':'hearth']?.active));if(!changed&&now-lastAt<(enhanced?16:33))return;if(lastCook!==identity)workbenchMotion=null;lastAt=now;lastCook=identity;lastHost=host;
  const frame=live?researchFrame(cook,preview):preparing?preparationFrame(prep):null,receipt=result?receiptFrame(result):null;if(!frame&&!receipt)return;
  const authoritativeItems=frame?.items;
  if(enhanced&&frame&&!preparing){workbenchMotion=advanceWorkbenchPresentation(workbenchMotion,frame,now);frame.items=workbenchMotion.items.map(v=>{const h=preview?.items?.find(i=>i.id===v.id);return {...v,frontProgress:h?.frontProgress,backProgress:h?.backProgress};});frame.workbench={z:workbenchMotion.z,lift:workbenchMotion.lift,clock:workbenchMotion.clock,firstAge:workbenchMotion.clock-Math.min(workbenchMotion.clock,...Object.values(workbenchMotion.tracks).map(v=>v.born??workbenchMotion.clock))};}
  if(room&&live&&frame){
   frame.hearth=!!cook.hearthSpoon;
   frame.reduced=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   frame.focused=Number.isFinite(cook.hearthSpoon?.focusAt)&&frame.t<(cook.hearthSpoon.focusUntil??cook.hearthSpoon.focusAt+1.1);
   if(frame.reduced&&frame.hearth){
    frame.p=frame.action?.5:1;frame.beat=frame.action?1:0;
    frame.smoke=frame.action==='smoke'?1:0;
    frame.vent=frame.action==='vent'?1:0;
    if(frame.type==='GRILL'){
     frame.turn=Math.round(frame.turn/Math.PI)*Math.PI;
     frame.workbench.z=laneZ(frame.lane);frame.workbench.lift=0;
     frame.items=frame.items.map((item,i)=>({...item,x:authoritativeItems[i].x,y:0}));
    }
   }
   frame.tray=researchTrayPlan(cook.ids,frame.items);
   // The real tray flight is the sole entrance animation. Do not add a second
   // off-centre arrival offset from the legacy workbench presentation clock.
   if(['WOK','POT','STEAM'].includes(frame.type))frame.items=authoritativeItems.map((v,i)=>{
    if(frame.hearth)return hearthFoodPose(frame,v,i,frame.reduced);
    const a=i*2.39996+frame.t*.34+(['flip','gentle'].includes(frame.action)?Math.sin(frame.p*Math.PI)*1.4:0);
    const radius=authoritativeItems.length===1?0:frame.type==='STEAM'?.31:frame.type==='POT'?.37:.40;
    return {...v,x:Math.cos(a)*radius,z:Math.sin(a)*radius,y:frame.action==='toss'?Math.sin(frame.p*Math.PI)*.60:0,rot:0};
   });
   // Keep the lid open while loading; close after the final real transfer.
   if(frame.type==='STEAM')frame.steamCloseAge=frame.tray.length?0:Math.max(0,frame.t-Math.max(0,...(cook.dropped||[]).map(d=>d.t||0))-.42);
  }
  try{if(instance&&(instanceRoom!==room||(live||preparing)&&instanceEnhanced!==enhanced)){const old=instance;instance=null;old.dispose();}if(!instance){instance=makeWorkbench(lib,enhanced,room);instanceEnhanced=enhanced;instanceRoom=room;}instance.draw(host,frame,receipt,s.lastCook,now,s.cb3Trial?oddpotRoomLight(s):null);recovery.success();state('active');}catch(e){fail(e);}
 }};
}
function makeWorkbench(T,enhanced=false,room=false){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'}),canvas=renderer.domElement;
 renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.15));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'9'});canvas.setAttribute('aria-hidden','true');canvas.dataset.oddpotResearch='3d';
 let disposed=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!disposed)fail(new Error('research WebGL context lost'));});
 const scene=new T.Scene();scene.background=new T.Color(enhanced?'#514333':'#3e4d3b');const camera=new T.OrthographicCamera(-3,3,2,-2,.1,35);camera.position.set(3.1,5.6,6.4);camera.lookAt(0,.8,0);
 const rounded=roundedFactory(T),geos=new Set(),mats=new Set(),mat=(c,metalness=0)=>{const m=new T.MeshStandardMaterial({color:c,metalness,roughness:metalness?.48:.83});mats.add(m);return m;};
 const wood=mat(enhanced?'#926039':'#a7784d'),dark=mat('#604733'),iron=mat('#566963',.48),brass=mat('#bd925d',.5),stone=mat('#7b8276'),cream=mat('#eee0b8'),bamboo=mat(enhanced?'#ad8752':'#c49a5e'),broth=mat('#bb8747'),coal=mat('#482e27'),ember=mat('#f5a348');ember.emissive.set('#ff7828');ember.emissiveIntensity=1.25;
 const sphere=new T.SphereGeometry(1,18,12);geos.add(sphere);
 function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
 function mesh(p,g,m,x,y,z){geos.add(g);const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;}
 function box(p,m,x,y,z,w,h,d){return mesh(p,rounded(w,h,d,.045),m,x,y,z);}
 function cyl(p,m,x,y,z,a,b,h,n=32){return mesh(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z);}
 function ball(p,m,x,y,z,a,b,c){const o=mesh(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o;}
 function lathe(p,m,points,x,y,z){return mesh(p,new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),48),m,x,y,z);}
 function ring(p,m,r,t,y){const o=mesh(p,new T.TorusGeometry(r,t,8,48),m,0,y,0);o.rotation.x=Math.PI/2;return o;}
 const hemi=new T.HemisphereLight('#f4e8cd','#65785b',2.2);scene.add(hemi);const sun=new T.DirectionalLight('#ffe1ae',3);sun.position.set(...(room?[-3.5,9,-3]:[-4,8,3]));scene.add(sun);const fill=new T.DirectionalLight('#c0e0dd',.7);fill.position.set(...(room?[4,5,5]:[5,3,-3]));scene.add(fill);
 const work=group(scene);box(work,dark,0,-.23,0,6.8,.40,4.8);
 // ART19: a quiet walnut work surface, not alternating high-contrast bands.
 const counterColors=room?['#775239','#805b3e','#866044'].map(c=>mat(c)):null;
 for(let i=0;i<9;i++)box(work,room?counterColors[[0,1,1,2,1,0,2,1,2][i]]:i%2?wood:bamboo,0,.005,-2.13+i*.53,6.75,.07,.51);
 const range=group(work);range.name='art20-range';const rangeBase=box(range,stone,0,room?.26:.24,0,3.55,room?.44:.48,2.70);const rangeTop=box(range,room?mat('#364b42',.16):iron,0,.49,0,3.68,.12,2.83);box(range,dark,0,.25,1.365,1.3,.29,.08);
 const fire=group(range);for(let i=0;i<7;i++){const a=i*2.4;ball(fire,coal,Math.sin(a)*.53,.25,1.42+Math.cos(a)*.025,.11,.10,.06);ball(fire,ember,Math.sin(a)*.53,.29,1.46,.065,.12,.035);}
 for(const x of [-1.94,1.94]){const jar=group(work,x,.07,-.83);jar.visible=!enhanced;cyl(jar,cream,0,.24,0,.17,.20,.40);cyl(jar,wood,0,.47,0,.18,.18,.06);box(jar,bamboo,0,.26,.18,.17,.13,.025);}
 const board=group(work,-2.05,.09,.85);board.visible=!enhanced;box(board,dark,0,0,0,.70,.09,.68);box(board,wood,0,.06,0,.65,.07,.63);
 const cook=group(range,0,.59,0),vessels={};for(const k of ['WOK','POT','GRILL','STEAM'])vessels[k]=group(cook);
 const wok=vessels.WOK;lathe(wok,iron,[[0,0],[.43,.015],[.87,.15],[1.12,.43],[1.15,.50],[1.08,.50],[.82,.22],[.40,.08],[0,.07]],0,0,0);ring(wok,brass,1.115,.026,.49);box(wok,dark,1.43,.39,0,.74,.13,.18);box(wok,brass,1.12,.39,0,.22,.12,.22);
 const pot=vessels.POT;lathe(pot,iron,[[0,0],[.82,0],[.93,.13],[.93,.69],[.88,.73],[.84,.69],[.84,.11],[0,.11]],0,0,0);ring(pot,brass,.90,.035,.71);for(const x of [-1,1])box(pot,brass,x*.99,.54,0,.26,.14,.30);const soup=cyl(pot,broth,0,.53,0,.832,.832,.04);
 const grill=vessels.GRILL;box(grill,iron,0,.12,0,2.93,.29,2.16);for(let i=0;i<12;i++){box(grill,coal,-1.22+(i%6)*.48,.31,-.58+Math.floor(i/6)*1.10,.38,.13,.48);box(grill,ember,-1.22+(i%6)*.48,.38,-.58+Math.floor(i/6)*1.10,.20,.04,.15);}for(let i=0;i<9;i++)box(grill,brass,-1.22+i*.305,.47,0,.055,.06,2.02);
 const steam=vessels.STEAM;for(let j=0;j<2;j++){cyl(steam,bamboo,0,.14+j*.25,0,1.00,1.00,.24);ring(steam,dark,1,.028,.035+j*.25);}cyl(steam,cream,0,.53,0,.94,.94,.045);for(let i=0;i<8;i++)box(steam,dark,0,.56,-.75+i*.21,1.36,.025,.022);
 const lid=group(steam,0,.64,0);lathe(lid,bamboo,[[0,.23],[.4,.21],[.85,.12],[1.02,0],[.99,-.035],[.80,.08],[0,.19]],0,0,0);ring(lid,dark,1,.025,.01);box(lid,dark,0,.27,0,.28,.09,.12);
 // ART20: measured support contact, independent of the animated cook group.
 const rangeSupports={};let rangeContact=null;
 if(room){
  scene.updateMatrixWorld(true);const bounds=o=>new T.Box3().setFromObject(o),top=bounds(rangeTop).max.y,baseBottom=bounds(rangeBase).min.y;
  rangeContact={baseBottom,top,contacts:{}};
  for(const [id,vessel] of Object.entries(vessels)){
   const bottom=bounds(vessel).min.y,h=bottom-top;
   if(!(h>0&&h<.12))throw new Error('ART20 unexpected vessel support gap '+id+': '+h);
   const support=id==='GRILL'?box(range,iron,0,top+h/2,0,2.87,h,2.10):cyl(range,iron,0,top+h/2,0,id==='WOK'?.43:id==='POT'?.82:.98,id==='WOK'?.43:id==='POT'?.82:.98,h);
   support.name='art20-range-support-'+id;rangeSupports[id]=support;scene.updateMatrixWorld(true);
   const b=bounds(support);rangeContact.contacts[id]={bottom:b.min.y,top:b.max.y,vessel:bottom};
  }
 }
 const stick=group(cook);box(stick,wood,0,0,0,2.45,.055,.055);const oldHandle=box(stick,brass,1.35,0,0,.30,.12,.13);
 const grillHandle=box(stick,dark,1.36,0,0,.36,.12,.13),grillTip=mesh(stick,new T.ConeGeometry(.032,.24,8),wood,-1.34,0,0);grillTip.rotation.z=Math.PI/2;
 const tool=group(cook),toolHandle=box(tool,wood,0,.39,0,.075,.78,.075),toolHead=box(tool,iron,0,-.07,0,.29,.22,.055),ladle=ball(tool,iron,0,-.08,0,.17,.07,.17),brush=box(tool,bamboo,0,-.11,0,.25,.22,.10);
 // Hand-finished cookware in the formal kitchen. Keep each utensil attached
 // to its handle at the same pivot throughout the sweep and recovery.
 if(room){
  const enamel=mat('#397366',.18),copper=mat('#d28446',.46),gilt=mat('#ffca73',.36),sauce=mat('#8e3933');
  for(const x of [-1,1]){
   box(pot,dark,1.095*x,.55,0,.18,.15,.34);
   for(const z of [-.09,.09])ball(pot,gilt,1.098*x,.626,z,.023,.009,.023);
  }
  ring(pot,copper,.928,.011,.614);
  ring(pot,brass,.93,.009,.575);
  box(wok,enamel,1.58,.398,0,.37,.156,.206);
  for(const x of [1.35,1.74])box(wok,copper,x,.398,0,.04,.166,.21);
  for(const z of [-.27,.27])box(wok,brass,-1.19,.404,z,.26,.106,.08);
  box(wok,dark,-1.31,.404,0,.12,.139,.63);
  // Concentric bamboo weave and brass latch. Lid still opens with the
  // original group and does not affect the measured range contacts.
  for(const [r,y] of [[.46,.208],[.64,.172],[.78,.143],[.908,.077]])ring(lid,cream,r,.011,y);

  box(lid,copper,0,.317,0,.13,.02,.121);
  for(const x of [-1,1])for(const z of [-1,1])box(grill,copper,1.41*x,.23,.96*z,.15,.19,.29);
  toolHandle.scale.set(1.36,1.32,1.36);toolHandle.position.y=.50;
  cyl(tool,enamel,0,.85,0,.085,.078,.51,12);
  for(const y of [.13,.61,1.09])cyl(tool,gilt,0,y,0,.09,.09,.04,12);
  const end=ring(tool,copper,.073,.019,1.18);end.rotation.x=0;
  ladle.material=copper;
  const bowlEdge=ring(ladle,gilt,1,.05,.48);
  bowlEdge.scale.set(.91,.91,1);
  toolHead.material=copper;
  for(const x of [-.084,0,.084])box(toolHead,dark,x,-.025,.032,.023,.103,.008);
  brush.material=copper;brush.scale.y=.65;
  for(let i=-2;i<=2;i++)box(brush,sauce,.047*i,-.16,0,.04,.19,.085);
 }
 const prepTray=group(work,0,.1,1.86);box(prepTray,dark,0,0,0,2.35,.12,.70);box(prepTray,wood,0,.08,0,2.24,.06,.61);if(room){for(const x of [-.62,0,.62]){lathe(prepTray,cream,[[0,0],[.18,0],[.27,.035],[.29,.07],[.265,.08],[.19,.025],[0,.025]],x,.11,0);}}prepTray.visible=false;const foodRoot=group(cook),plateRoot=group(scene);const dish=cyl(plateRoot,cream,0,.10,0,1.40,1.18,.14);ring(plateRoot,brass,1.28,.028,.18);const resultSoup=cyl(plateRoot,broth,0,.21,0,1.09,1.09,.045),resultStick=box(plateRoot,wood,0,.24,0,2.28,.055,.055);
 // Shared geometry is reused across every plate; result identity only rebuilds the small mesh tree.
 const finished=group(plateRoot),serving={};
 for(const key of ['WOK','POT','GRILL','STEAM'])serving[key]=group(finished);
 const porcelain=mat('#ead5a3'),rimMat=mat('#487267'),goldRim=mat('#d0a05a',.45),sauceMat=mat('#a86b3d');sauceMat.roughness=.32;
 lathe(serving.WOK,porcelain,[[0,0],[.94,0],[1.33,.11],[1.4,.21],[1.31,.24],[1.17,.13],[0,.12]],0,0,0);ring(serving.WOK,rimMat,1.31,.022,.23);
 // A wok dish has glazed food, never a flat pool of soup.
 lathe(serving.POT,porcelain,[[0,0],[.79,0],[1.13,.12],[1.28,.47],[1.23,.51],[1.15,.47],[1.02,.14],[0,.12]],0,0,0);ring(serving.POT,rimMat,1.24,.034,.49);const brothSurface=cyl(serving.POT,sauceMat,0,.36,0,1.12,1.10,.04,48);brothSurface.name='broth-surface';
 box(serving.GRILL,porcelain,0,.09,0,2.63,.16,1.84);for(const z of [-.48,0,.48]){box(serving.GRILL,wood,0,.20,z,2.17,.045,.045);}
 cyl(serving.STEAM,bamboo,0,.11,0,1.36,1.36,.22,48);ring(serving.STEAM,dark,1.35,.034,.21);cyl(serving.STEAM,cream,0,.23,0,1.20,1.20,.055,48);for(let k=0;k<9;k++)box(serving.STEAM,bamboo,0,.26,(k-4)*.22,1.75,.026,.035);
 const premiumRim=ring(finished,goldRim,1.38,.027,.25),crystalPortion=new T.OctahedronGeometry(1,0);geos.add(crystalPortion);
 const portions=group(finished),portionGeo=new T.BoxGeometry(1,1,1),sliceGeo=new T.CylinderGeometry(1,1,1,12),leafGeo=new T.SphereGeometry(1,12,8),pepperGeo=new T.TorusGeometry(.75,.22,7,12,Math.PI*1.25);
 function meatShape(points){const sh=new T.Shape();points.forEach(([x,z],i)=>i?sh.lineTo(x,z):sh.moveTo(x,z));sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:.055,bevelEnabled:true,bevelSize:.018,bevelThickness:.017,bevelSegments:1,steps:1,curveSegments:1});g.rotateX(-Math.PI/2);geos.add(g);return g;}
 const meatGeos=[
  meatShape([[-.22,-.08],[-.13,-.15],[.05,-.11],[.23,-.05],[.18,.09],[.04,.15],[-.16,.10]]),
  meatShape([[-.20,-.06],[-.10,-.14],[.15,-.11],[.24,.03],[.08,.13],[-.07,.09],[-.23,.13]]),
  meatShape([[-.19,-.14],[.01,-.09],[.21,-.12],[.17,.06],[.07,.15],[-.18,.09]])];
 for(const g of [portionGeo,sliceGeo,leafGeo,pepperGeo])geos.add(g);
 const foodMats=new Map();function cookedMat(color){if(!foodMats.has(color)){const m=mat(color);m.roughness=.47;foodMats.set(color,m);}return foodMats.get(color);}
 function shapePart(parent,g,c,x,y,z,sx,sy,sz,angle=0){const o=mesh(parent,g,cookedMat(c),x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=angle;return o;}
 // Same cuts on the live spit and on the board. Dark stripes ride each face,
 // including the underside, so a half turn never exposes a raw whole bulb.
 function skewerCuts(parent,id,base,trim,marks){
  const root=group(parent),meat=['chicken','beef','potato'].includes(id);
  for(const k of [-1,1]){
   const part=group(root,k*.141,0,0);
   part.rotation.x=.08*k;
   if(meat){
    const o=mesh(part,meatGeos[k+1],base,0,-.066,0);
    o.scale.set(.598,2.30,1.17);
    ball(part,trim,-.049,.095,-.046,.059,.012,.02).rotation.y=.36;
    ball(part,trim,.01,-.104,.076,.067,.009,.015);
   }else if(id==='garlic'){
    for(const j of [-1,1]){
     const clove=ball(part,base,j*.039,0,j*.061,.084,.091,.12);
     clove.rotation.y=.35*k;
     ball(part,trim,j*.039,.084,j*.061,.023,.01,.057).rotation.y=.35*k;
    }
   }else if(id==='mushroom'){
    ball(part,base,0,0,-.05,.13,.108,.122);
    ball(part,trim,0,0,.094,.059,.062,.083);
   }else if(id==='chili'||id==='onion'){
    for(const j of [-1,1]){
     const arc=mesh(part,pepperGeo,j<0?trim:base,j*.047,0,0);
     arc.scale.set(.15,.16,.18);arc.rotation.set(j*.35,Math.PI/2,.94);
    }
   }else{
    for(const j of [-1,0,1])ball(part,j?base:trim,j*.062,0,0,.057,.096,.155).rotation.x=j*.42;
   }
   if(meat||id==='garlic')for(let face=0;face<2;face++)for(const j of [-1,1]){
    const strip=mesh(part,leafGeo,marks[face],j*(meat?.048:.036),face===0?(meat?.099:.087):-(meat?.105:.087),id==='garlic'?j*.059:0);
    strip.scale.set(meat?.016:.014,.006,meat?.103:.051);
    strip.rotation.y=.29*k;
   }
  }
  return root;
 }
 function assemblePlate(plan){
  portions.clear();for(const [k,g] of Object.entries(serving))g.visible=k===plan.type;
  sauceMat.color.set(plan.sauce);brothSurface.visible=plan.liquidSurface;premiumRim.visible=plan.rarity>=4&&plan.type!=='GRILL'&&plan.type!=='POT';
  // Rice is an actual visible ingredient, not a row of almost invisible grains on the steamer slats.
  if(plan.type==='STEAM'&&plan.ids.includes('cloud_rice')){
   if(room)shapePart(portions,leafGeo,'#ead3a0',0,.30,0,.98,.18,.87);
   else shapePart(portions,leafGeo,'#ddcba0',0,.29,0,.66,.075,.54);
  }
  for(const [i,p] of (room?hearthPlatePieces(plan):plan.parts).entries()){const g=group(portions,p.x,p.y,p.z),a=p.scale;g.rotation.y=p.angle;g.rotation.z=p.tilt||0;g.scale.setScalar(a);
   if(room&&plan.type==='GRILL'){
    const garlic=p.id==='garlic',edge=garlic?'#fce1a4':p.id==='beef'?'#df864c':p.edge;
    skewerCuts(g,p.id,cookedMat(garlic?'#d9934a':p.id==='beef'?'#a74525':p.color),cookedMat(edge),[cookedMat(garlic?'#a3542a':'#53291e'),cookedMat('#7e4021')]);
    continue;
   }
   if(room&&plan.type==='POT'&&['beef','chicken','potato','mushroom'].includes(p.id)){
    // A small crescent of oil at the waterline fixes the contact visually.
    const glint=shapePart(portions,pepperGeo,'#e49e4f',p.x,.382,p.z,.253,.189,.012);
    glint.rotation.set(Math.PI/2,0,p.angle);
   }
   if(room&&plan.type==='POT'&&p.id==='beef'){
    // Thick braised pieces sit partly below the surface at y=.38. Rounded
    // edges catch the light. Short streaks follow the actual top face.
    const w=.303+.025*(i%3),h=.212+.016*(i%3);
    const block=box(g,cookedMat(i%3?'#914022':'#ac5231'),0,0,0,w,h,.242);
    block.material.roughness=.27;
    shapePart(g,leafGeo,'#b45427',-.016,h*.5-.005,0,w*.43,.022,.089,.06);
    shapePart(g,leafGeo,'#ffb258',-.046,h*.5+.014,-.022,.074,.006,.016,-.24);
    shapePart(g,leafGeo,'#80351f',.023,h*.5+.014,.023,.059,.006,.01,-.24);
    shapePart(g,leafGeo,'#f0a253',.064,h*.5+.005,.062,.029,.005,.012,.25);
    continue;
   }
   if(room&&plan.type==='POT'&&p.id==='onion'){
    // A yielding, layered onion petal. The broad cut face breaks the surface.
    shapePart(g,leafGeo,'#d99343',0,.002,0,.166,.047,.093);
    for(let k=0;k<3;k++)shapePart(g,leafGeo,k===1?'#ffd382':'#ffe7ac',0,.038-k*.003,(k-1)*.046,.139-k*.013,.017,.019,.04*k);
    continue;
   }
   if(room&&p.shape==='cap'){
    shapePart(g,leafGeo,'#f0d19b',0,.009,.075,.067,.04,.099);
    shapePart(g,leafGeo,p.edge,0,.013,-.045,.182,.046,.123);
    shapePart(g,leafGeo,p.id==='mushroom'?'#90522b':p.color,0,.04,-.047,.177,.078,.116);
    for(const d of [-1,1])shapePart(g,leafGeo,'#ebbd86',0,.115,-.05,.081,.007,.014,d*.67);
    continue;
   }
   if(p.shape==='slice'){shapePart(g,meatGeos[i%3],p.color,0,0,0,1,1,1);if(p.id==='beef')shapePart(g,leafGeo,p.edge,.045,.071,-.02,.10,.009,.024,.4);}
   else if((room||plan.type==='WOK')&&p.shape==='chunk'){
    // Rounded, glazed pieces of the same ingredient, with distinct seared edges.
    shapePart(g,meatGeos[(i+1)%3],p.edge,0,-.009,0,.70,1.1,.93);
    shapePart(g,leafGeo,plan.type==='POT'?'#ffcf80':i%3?p.color:'#d48b46',0,.072,0,.155,.082,.122,.15);
    shapePart(g,leafGeo,plan.type==='POT'?'#ffebc1':'#f6bc69',-.035,.149,-.012,.061,.009,.019,.3);
    if(room)shapePart(g,leafGeo,'#a85a30',.071,.139,.017,.014,.008,.053,.27);
   }
   else if(p.shape==='chunk'){shapePart(g,leafGeo,p.color,0,0,0,.17,.105,.135);shapePart(g,leafGeo,p.edge,.015,.066,0,.125,.025,.095);}
   else if(p.shape==='cap'){shapePart(g,sliceGeo,p.color,0,0,0,.17,.07,.13);shapePart(g,leafGeo,p.edge,0,.035,0,.11,.028,.095);}
   else if(p.shape==='leaf'){for(let k=0;k<3;k++){const o=shapePart(g,leafGeo,k%2?p.edge:p.color,(k-1)*.067,k*.015,0,.12,.028,.18,k*.7);o.rotation.z=(k-1)*.34;}}
   else if(p.shape==='pepper'){const o=shapePart(g,pepperGeo,i%2?p.color:p.edge,0,.015,0,.16,.112,.091);o.rotation.x=Math.PI/2;o.rotation.z=i*.7;shapePart(g,leafGeo,'#ffae52',.06,.038,.02,.032,.012,.016);}
   else if(p.shape==='onion'){for(let k=0;k<3;k++){const o=shapePart(g,pepperGeo,k===1?p.edge:p.color,0,.012+k*.009,0,.17-k*.035,.055,.095-k*.015);o.rotation.x=Math.PI/2;o.rotation.z=.25+k*.14;}}
   else if(p.shape==='potato'){shapePart(g,meatGeos[i%3],p.color,0,0,0,.64,1.35,.72);shapePart(g,leafGeo,p.edge,-.075,.033,.035,.045,.018,.060);}
   else if(p.shape==='egg'){shapePart(g,leafGeo,p.color,0,.025,0,.14,.045,.10);shapePart(g,leafGeo,p.edge,0,.060,0,.066,.019,.054);}
   else if(p.shape==='bell'){const o=shapePart(g,pepperGeo,p.color,0,.021,0,.15,.08,.08);o.rotation.x=Math.PI/2;o.rotation.z=.2;shapePart(g,leafGeo,p.edge,0,.031,.04,.038,.012,.024);}
   else if(p.shape==='fruit'){shapePart(g,meatGeos[i%3],p.color,0,0,0,.62,.70,.72);shapePart(g,leafGeo,p.edge,.015,.046,0,.083,.014,.049);}
   else if(p.shape==='nectar'){shapePart(g,leafGeo,p.color,0,.012,0,.11,.028,.081);shapePart(g,leafGeo,p.edge,0,.034,0,.051,.008,.046);}
   else if(p.shape==='crystal'){const o=shapePart(g,crystalPortion,p.color,0,.052,0,.10,.11,.08);o.rotation.z=.45;}
   else if(p.shape==='grain'&&room){
    for(let k=0;k<5;k++){
     const theta=k*2.39996+i*.77,r=k*.054;
     const x=p.x+Math.cos(theta)*r,z=p.z+Math.sin(theta)*r;
     const h=1-(x/.97)**2-(z/.86)**2;
     if(h>0)shapePart(portions,leafGeo,k%2?'#fae8b7':'#f7dc98',x,.31+.18*Math.sqrt(h),z,.075,.034,.042,theta);
    }
   }
   else if(p.shape==='grain'){for(let k=0;k<4;k++)shapePart(g,leafGeo,p.color,(k%2-.5)*.083,.012,Math.floor(k/2)*.075-.04,.065,.03,.037,k);}
   else shapePart(g,leafGeo,p.color,0,.005,0,.12,.028,.085);
   if(plan.type==='GRILL'&&['slice','chunk','cap'].includes(p.shape))for(let k=0;k<2;k++){const o=shapePart(g,portionGeo,'#543326',(k-.5)*.10,.081,0,.025,.012,.15);o.rotation.y=.24;}
  }
  if(plan.type==='POT'){
   for(let k=0;k<9;k++){const a=k*2.39996,r=.30+(k%3)*.22;shapePart(portions,leafGeo,'#dca45f',Math.cos(a)*r,.385,Math.sin(a)*r,.047,.008,.032);}
   if(room){
    for(let k=0;k<18;k++){
     const angle=2*Math.PI*k/18,r=.975+.055*Math.cos(angle*6);
     shapePart(portions,leafGeo,k%3?'#fbc364':'#ffe0a0',Math.cos(angle)*r,.382,Math.sin(angle)*r,.032+.011*(k%4),.006,.019,-angle-.85);
    }
   }
  }
  if(room)portions.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 }
 const resultTable=group(scene);resultTable.visible=false;
 if(room){
  box(resultTable,mat('#79573d'),0,-.16,0,6,.30,5);
  for(let i=0;i<9;i++)box(resultTable,mat(['#906947','#986f4b','#916747'][i%3]),0,-.013,-2.24+i*.56,6,.055,.545);
  const linen=box(resultTable,mat('#b59b72'),0,.027,0,3.35,.035,2.97);linen.rotation.y=.055;
  for(const side of [-1,1]){
   box(linen,rimMat,side*1.516,.018,0,.068,.004,2.94);
   box(linen,cream,side*1.426,.018,0,.027,.004,2.94);
  }
  resultTable.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});
  finished.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  plateRoot.position.y=.046;
 }
 const resultSteam=group(plateRoot),resultSteamMat=new T.MeshBasicMaterial({color:'#fff1d6',transparent:true,opacity:.16,depthWrite:false});mats.add(resultSteamMat);
 const steamPuffs=Array.from({length:5},()=>ball(resultSteam,resultSteamMat,0,0,0,.09,.16,.09));
 const reveal=group(scene);const starMat=mat('#f8d98b');starMat.emissive.set('#eeb85e');starMat.emissiveIntensity=.9;
 for(let i=0;i<12;i++){const a=i*2.39996,o=ball(reveal,starMat,Math.cos(a)*1.5,.6+(i%3)*.24,Math.sin(a)*1.15,.035,.075,.035);o.rotation.z=a;}
 const vaporMat=new T.MeshBasicMaterial({color:'#fff0d1',transparent:true,opacity:.23,depthWrite:false});mats.add(vaporMat);const vapor=[];for(let i=0;i<12;i++)vapor.push(ball(cook,vaporMat,0,0,0,.10,.16,.10));
 const sparks=[];for(let i=0;i<10;i++)sparks.push(ball(cook,ember,0,0,0,.035,.055,.035));
 const gloss=new T.MeshStandardMaterial({color:'#f5c77a',transparent:true,opacity:.48,roughness:.18,depthWrite:false});mats.add(gloss);
 const bubbles=Array.from({length:10},()=>ball(cook,gloss,0,0,0,.05,.035,.05));
 const glaze=Array.from({length:8},()=>ball(cook,gloss,0,0,0,.04,.025,.04));
 const colors={beef:'#a94738',chicken:'#e4b284',chili:'#c44730',garlic:'#f0dcb4',mushroom:'#9a7ba9',cabbage:'#86ae5c',onion:'#ddad77',potato:'#bd945d',mushroom_heart:'#b68bdc',ember_pepper:'#e96e37',tide_sour_pulp:'#a681b7',starlit_nectar:'#e8bf62',cloud_rice:'#f4e8c7',sky_moss:'#79b9a0',storm_egg:'#d4ddeb',sour_bell:'#99b55e',gale_core:'#91c4d6'};
 const woodMaps=[];
 if(room){
  woodMaps.push(...planeWood(T,[wood,dark,...counterColors],{repeat:.34,seed:82}));
  for(const part of rangeInlay(T,range,work)){geos.add(part.geometry);mats.add(part.material);}
 }
 const art=enhanced?makeKitchenArt(T,{work,range,cook,mat,group,box,cyl,lathe,ring,mesh,geos,mats,room}):null;
 if(room){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:20});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00025;sun.shadow.normalBias=.018;sun.shadow.radius=4;range.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});work.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});prepTray.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 // Keep the existing cookware geometry, but remove coarse shadow-map self-intersections on curved interiors.
 for(const vessel of Object.values(vessels))vessel.traverse(o=>{if(o.isMesh)o.receiveShadow=false;});}
 const foodPool=new Map();
 function food(id){if(foodPool.has(id))return foodPool.get(id);const root=group(foodRoot),shared=room&&ART20_INGREDIENT_IDS.includes(id)?makeIngredientArt(T,id):null,whole=shared?shared.root:group(root),base=shared?shared.base:mat(colors[id]||'#d8af75'),raw=shared?shared.raw:new T.Color(colors[id]||'#d8af75');if(shared){root.add(whole);for(const g of shared.geometries)geos.add(g);for(const m of shared.materials)mats.add(m);}else{
  if(id==='beef'){if(room){const fat=mat('#e9bd94'),steak=mesh(whole,meatGeos[0],base,0,.025,0);steak.scale.set(.94,2.1,.95);for(let k=0;k<3;k++){const vein=ball(whole,fat,-.10+k*.09,.174,-.055+k*.035,.058,.007,.014);vein.rotation.y=.55;}ball(whole,fat,0,.137,.11,.16,.024,.035);}else{box(whole,base,0,.09,0,.42,.18,.29);box(whole,cream,0,.155,.10,.38,.045,.075);}}
  else if(id==='chicken'){ball(whole,base,-.06,.12,0,.18,.13,.14);cyl(whole,cream,.16,.12,0,.037,.037,.20).rotation.z=Math.PI/2;ball(whole,cream,.25,.12,.03,.052,.052,.052);if(room){ball(whole,cream,.25,.12,-.035,.047,.046,.047);const skin=mat('#e6bd81');ball(whole,skin,-.095,.205,.025,.113,.036,.10);}}
  else if(id.includes('mushroom')){cyl(whole,cream,0,.10,0,.060,.075,.18);if(room){const gill=mat('#d8bdba'),spot=mat('#cbb6e1');ball(whole,gill,0,.167,0,.196,.038,.177);ball(whole,base,0,.213,0,.20,.10,.18);for(let k=0;k<5;k++){const a=k*2.39996;ball(whole,spot,Math.cos(a)*.106,.29+(k%2)*.012,Math.sin(a)*.088,.024,.007,.020);}}else ball(whole,base,0,.20,0,.20,.105,.18);}
  else if(id==='chili'||id==='ember_pepper'){if(room){const stem=mat('#66753c'),tip=mat('#e77b36');for(let k=0;k<5;k++){const q=k/4,o=ball(whole,k===4?tip:base,.085*q*q,.10+.045*Math.sin(q*Math.PI),-.13+.31*q,.093*(1-.70*q),.084*(1-.68*q),.080*(1-.40*q));o.rotation.y=-.36*q;}box(whole,stem,-.018,.14,-.20,.045,.04,.09).rotation.y=.35;}else{ball(whole,base,0,.105,0,.10,.14,.23).rotation.y=.3;box(whole,wood,0,.16,-.23,.055,.055,.11);}}
  else if(id==='cabbage'||id==='sky_moss'){for(let i=0;i<5;i++){const a=i*1.26,o=ball(whole,base,Math.cos(a)*.09,.10,Math.sin(a)*.09,.11,.095,.12);o.rotation.z=Math.sin(a)*.5;}}
  else if(id==='garlic'){for(let i=0;i<3;i++){const o=ball(whole,base,(i-1)*.10,.10,0,.08,.11,.08);if(room)o.rotation.z=(1-i)*.25;}if(room){const sprout=mat('#84965c');ball(whole,sprout,0,.215,0,.025,.045,.023).rotation.z=-.30;}}
  else if(id==='cloud_rice'){for(let i=0;i<7;i++)ball(whole,base,Math.cos(i*2.4)*.11,.08+(i%2)*.035,Math.sin(i*2.4)*.12,.045,.035,.085);}
  else if(room&&id==='onion'){const peel=mat('#b77e41'),shoot=mat('#7a8953');ball(whole,base,0,.135,0,.17,.135,.15);for(let k=0;k<6;k++){const a=k*Math.PI/3,o=ball(whole,peel,Math.cos(a)*.137,.135,Math.sin(a)*.116,.018,.105,.018);o.rotation.z=-Math.cos(a)*.20;}ball(whole,shoot,0,.268,0,.035,.06,.030).rotation.z=.28;}
  else if(room&&id==='potato'){const eye=mat('#967040');const tuber=ball(whole,base,0,.11,0,.19,.112,.14);tuber.rotation.y=.25;for(let k=0;k<4;k++)ball(whole,eye,-.105+k*.065,.198+(k%2)*.012,Math.sin(k*2.4)*.055,.018,.008,.014);}
  else{ball(whole,base,0,.115,0,.17,.13,.15);if(id==='onion')ball(whole,base,0,.24,0,.055,.075,.055);}
  }
  // One authoritative food root; cut portions are visual children, not inventory.
  const cut=group(root);cut.name='art19-cut-portions';cut.visible=false;let cutAccent=null,cutAccentRaw=null;
  if(room){
   const accent=mat(id.includes('mushroom')?'#ead7b2':id==='beef'?'#e4b58a':id==='chicken'?'#f0c697':id==='cabbage'||id==='sky_moss'?'#c0ce86':id==='chili'||id==='ember_pepper'?'#e5a458':id==='storm_egg'?'#e5ac52':id==='tide_sour_pulp'?'#dcb4d0':id==='gale_core'?'#c2e5e9':id==='sour_bell'?'#c5d48e':'#e5c591');cutAccent=accent;cutAccentRaw=accent.color.clone();
   const n=id==='cloud_rice'?14:id==='garlic'||id.includes('pepper')||id==='chili'?9:8;
   for(let k=0;k<n;k++){
    const angle=k*2.39996,r=.09+.22*Math.sqrt((k+.5)/n),g=group(cut,Math.cos(angle)*r,.025+(k%3)*.014,Math.sin(angle)*r);g.rotation.y=angle+.35;
    if(id==='beef'){
     g.userData.beefCut=true;
     box(g,base,0,0,0,.225+.011*(k%3),.142,.162);
     ball(g,accent,-.021,.071,-.015,.052,.008,.013).rotation.y=-.24;
     ball(g,accent,.04,.071,.02,.033,.008,.008).rotation.y=-.24;
    }
    else if(id==='chicken'){const o=mesh(g,meatGeos[k%3],base,0,0,0);o.scale.set(.56,1.24,.55);for(let j=0;j<3;j++){const fiber=ball(g,accent,-.047+j*.042,.088,-.01,.011,.006,.047);fiber.rotation.y=.28;}}
    else if(id.includes('mushroom')){const o=mesh(g,sliceGeo,base,0,.032,0);o.scale.set(.10,.065,.072);ball(g,accent,.012,.069,0,.070,.014,.051);ball(g,accent,-.078,.032,0,.055,.027,.036);}
    else if(id==='cabbage'||id==='sky_moss'){const o=ball(g,base,0,.029,0,.095,.027,.11);o.rotation.z=.23*Math.sin(k);ball(g,accent,.012,.048,0,.014,.006,.073);}
    else if(id==='chili'||id.includes('pepper')){const o=mesh(g,pepperGeo,base,0,.028,0);o.scale.set(.13,.10,.083);o.rotation.x=Math.PI/2;ball(g,accent,.04,.035,0,.025,.012,.018);}
    else if(id==='onion'){
     ball(g,base,0,.006,0,.127,.037,.068);
     for(let j=-1;j<=1;j++)ball(g,j?accent:base,0,.04-Math.abs(j)*.006,j*.032,.103,.011,.014).rotation.y=.035*j;
    }
    else if(id==='potato'){const o=mesh(g,meatGeos[k%3],accent,0,0,0);o.scale.set(.52,1.05,.58);ball(g,base,-.057,.031,.032,.039,.014,.042);}
    else if(id==='garlic'){const o=ball(g,base,0,.027,0,.074,.022,.044);o.rotation.y=.28;ball(g,accent,.008,.047,0,.018,.006,.028);}
    else if(id==='storm_egg'){ball(g,base,0,.022,0,.090,.032,.068);ball(g,accent,0,.048,0,.042,.016,.035);}
    else if(id==='sour_bell'){const o=mesh(g,pepperGeo,base,0,.022,0);o.scale.set(.13,.07,.075);o.rotation.x=Math.PI/2;ball(g,accent,.04,.026,0,.030,.009,.027);}
    else if(id==='tide_sour_pulp'){const o=mesh(g,meatGeos[k%3],base,0,0,0);o.scale.set(.46,.62,.50);ball(g,accent,0,.046,0,.073,.009,.043);}
    else if(id==='starlit_nectar'){ball(g,base,0,.018,0,.079,.023,.064);ball(g,accent,.018,.037,0,.035,.006,.026);}
    else if(id==='gale_core'){const o=mesh(g,crystalPortion,base,0,.049,0);o.scale.set(.061,.071,.046);o.rotation.z=.42;}
    else if(id==='cloud_rice'){ball(g,base,0,.015,0,.037,.022,.062);}
    else{const o=mesh(g,meatGeos[k%3],base,0,0,0);o.scale.set(.47,.90,.54);ball(g,accent,.02,.048,0,.046,.008,.026);}
   }
  }
  const faceMats=[mat('#9b6238'),mat('#9b6238')],faces=faceMats.map((m,i)=>ball(root,m,0,(id==='beef'?.09:id==='chicken'?.12:.105)+(i===0?1:-1)*(id==='beef'?.092:.128),0,.13,.012,.085));for(const o of faces)o.visible=false;if(room)root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;}});const v={root,whole,cut,base,raw,cutAccent,cutAccentRaw,faceMats,faces};foodPool.set(id,v);return v;}
 // The board, transfer and cooked portions reuse one pool. Reset all local
 // transforms on a new tray, including a second pot with the same recipe.
 function arrangeCuts(o,f=null,v=null){
  if(o.skewered)o.skewered.visible=false;
  for(const [k,g] of o.cut.children.entries()){
   const n=o.cut.children.length;
   if(f&&v){
    const q=hearthCutPose(f,v,k,n);
    g.position.set(q.x,q.y,q.z);g.rotation.set(q.pitch,q.yaw,q.roll);
   }else{
    const a=k*2.39996,r=.09+.22*Math.sqrt((k+.5)/n);
    g.position.set(Math.cos(a)*r,.025+(k%3)*.014,Math.sin(a)*r);g.rotation.set(0,a+.35,0);
   }
   if(g.userData.beefCut){
    // The same cut stretches into a stew chunk or flattens into a wok slice.
    g.scale.y=f?.type==='POT'?1:.44;
    g.position.y+=v&&f.type==='POT'?-.018:.021;
   }
  }
 }
 const roast=new T.Color('#512317'),saffron=new T.Color('#c97629'),steeped=new T.Color('#fcca87'),pepperRed=new T.Color('#e53819');
 function showSkewer(o,v){
  if(!o.skewered){
   o.skewered=skewerCuts(o.root,v.id,o.base,o.cutAccent,o.faceMats);
   o.skewered.traverse(m=>{if(m.isMesh)m.castShadow=true;});
  }
  o.whole.visible=false;o.skewered.visible=true;
  o.root.position.y=v.y;
  const burnt=v.tone==='bad',sear=clamp((v.progress||0)/100);
  o.base.color.copy(o.raw).lerp(burnt?burn:v.id==='beef'?roast:saffron,burnt?.88:.63*sear);
  o.cutAccent.color.copy(o.cutAccentRaw).lerp(burnt?burn:steeped,burnt?.85:.55*sear);
  for(let face=0;face<2;face++){
   o.faces[face].visible=false;
   const intensity=clamp((face?v.frontProgress||0:v.backProgress||0)/100);
   o.faceMats[face].color.copy(o.raw).lerp(burnt?burn:roast,burnt?.94:Math.pow(intensity,1.65));
  }
 }
 const warm=new T.Color('#a76b35'),burn=new T.Color('#3d2d26');let host=null,hostStyle=null,hint=null,lastW=0,lastH=0,lastAt=-Infinity,lastReceipt=null,revealAt=0,cameraMotion=null,prepMotion=new Map(),trayContinuity=null;
 function detach(){if(host){host.style.position=hostStyle.position;host.style.minHeight=hostStyle.minHeight;host.style.color=hostStyle.color;host.removeAttribute('data-y4b-active');for(const child of host.children)if(child.dataset.y4bHidden==='1'){child.style.visibility=child.dataset.y4bOldVisibility||'';delete child.dataset.y4bHidden;delete child.dataset.y4bOldVisibility;}}hint?.remove();hint=null;canvas.remove();host=null;}
 function attach(next,receipt){if(host===next)return;detach();host=next;hostStyle={position:host.style.position,minHeight:host.style.minHeight,color:host.style.color};host.style.position='relative';if(receipt&&!host.closest('.r43-hero')){host.style.minHeight='92px';}host.append(canvas);if(!receipt){hint=document.createElement('span');hint.setAttribute('aria-hidden','true');Object.assign(hint.style,{position:'absolute',bottom:'8px',left:'0',right:'0',textAlign:'center',font:'600 12px system-ui',color:'#fff0cf',textShadow:'0 1px 3px #000',zIndex:'10',pointerEvents:'none'});host.append(hint);}}
 return {draw(next,f,r,receiptKey,now,lighting=null){
  const changed=host!==next;attach(next,!!r);if(!changed&&now-lastAt<(room?16:30)&&!f?.workbench)return;if(!changed&&r&&lastReceipt===receiptKey&&now-revealAt>1400&&lastAt-revealAt>1300&&next.clientWidth===lastW&&next.clientHeight===lastH)return;lastAt=now;
  const w=next.clientWidth,h=next.clientHeight;if(w<5||h<5)return;if(w!==lastW||h!==lastH){renderer.setSize(w,h,false);lastW=w;lastH=h;}
  const aspect=w/h,reduced=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let half,targetY;
  if(room){
   const target=researchCameraFrame(r?'receipt':f?.preparing?'prep':'live',aspect,!!f?.workbench,!!r?.plated);
   const previous=cameraMotion;cameraMotion=advanceResearchCamera(previous,target,now,reduced);
   if(previous&&previous.stage!==target.stage){canvas.dataset.researchCameraFrom=JSON.stringify(cameraMotion.from);canvas.dataset.researchCameraTransition=previous.stage+'-'+target.stage;}
   const [x,y,z,aim,zoom]=cameraMotion.pose;camera.position.set(x,y,z);targetY=aim;half=zoom;
   canvas.dataset.researchCameraProgress=cameraMotion.progress.toFixed(3);canvas.dataset.researchCameraPose=JSON.stringify(cameraMotion.pose);
  }else{
   half=Math.max(r?.plated?1.30:r?.98:f?.preparing?2.65:f?.workbench?2.25:2.0,(r?.plated?1.60:r?1.68:f?.preparing?3.45:3.05)/aspect);
   targetY=r?.32:f?.preparing?.65:f?.workbench?1.18:.62;
  }
  camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.lookAt(0,targetY,0);camera.updateProjectionMatrix();
  if(!room||!f?.preparing)prepMotion.clear();else for(const id of prepMotion.keys())if(!f.items.some(v=>v.id===id))prepMotion.delete(id);
  const dusk=lighting?.lamps||0;
  hemi.color.set(room?'#e1ecf3':'#f4e8cd').lerp(new T.Color('#ffe1b7'),dusk);hemi.intensity=(room?(r?.plated?1.65:2.05):2.2)-.30*dusk;
  sun.color.set(room?'#ffe2b2':'#ffe1ae').lerp(new T.Color('#ffc78a'),dusk);sun.intensity=(room?(r?.plated?2.0:2.4):3)-.9*dusk;
  fill.color.set('#c0e0dd').lerp(new T.Color('#ffe3bb'),dusk);fill.intensity=(room?.85:.7)+.65*dusk;
  canvas.dataset.art14Hour=String(lighting?.hour??12);canvas.dataset.art14LampStrength=dusk.toFixed(3);
  scene.background.set(r?.plated?'#806947':room?'#c9b38f':enhanced?'#514333':'#3e4d3b');work.visible=!!f;resultTable.visible=room&&!!r;finished.visible=!!r?.plated;resultSteam.visible=!!r?.plated;prepTray.visible=!!f&&(room||!!f.preparing);plateRoot.visible=!!r;reveal.visible=false;if(hint){hint.textContent=f?.preparing?'':f?.items.length?'':f?.type==='GRILL'?'轻点食材，依次穿串':'轻点下方食材下锅';}for(const x of foodPool.values())x.root.visible=false;
  if(f){for(const [k,g] of Object.entries(vessels))g.visible=k===f.type;for(const [k,g] of Object.entries(rangeSupports))g.visible=k===f.type;if(rangeContact)canvas.dataset.art20RangeContact=JSON.stringify(rangeContact);fire.visible=f.lit&&!art;cook.rotation.z=reduced?0:f.tilt;stick.visible=f.type==='GRILL'&&!f.preparing;const enhancedGrill=f.type==='GRILL'&&f.workbench;oldHandle.visible=!enhancedGrill;grillHandle.visible=grillTip.visible=!!enhancedGrill;
   const toss=f.hearth&&!reduced&&f.action==='toss'?f.beat:0;
   cook.position.set(-.12*toss,.59+.15*toss,0);
   stick.position.set(0,(f.lane?.58:.60)+(enhancedGrill?f.workbench.lift:0),enhancedGrill?f.workbench.z:(f.lane?({edge:.62,middle:0,flame:-.62}[f.lane]||0):.94));stick.rotation.x=f.turn;soup.position.y=.36+.17*f.reduction;
   if(f.workbench&&f.type==='POT'){soup.position.y+=f.action==='gentle'?Math.sin(f.p*Math.PI)*.018:0;if(f.action==='reduce')soup.position.y+=.17*.34*(1-f.p);soup.scale.set(1,1,1);}
   lid.visible=f.sealed||f.action==='seal'||f.action==='vent';lid.position.set(0,.64+(f.baseOnly?(f.action==='vent'?.28*f.beat:0):f.action==='seal'?(1-f.p)*.75:f.action==='vent'?f.p*.75:0),0);lid.rotation.z=f.action==='vent'?(f.baseOnly?f.beat:f.p)*.34:0;
   if(f.workbench&&f.type==='STEAM'){
    const closing=reduced&&room?Number(f.steamCloseAge>0):smooth((room?(f.steamCloseAge||0):f.workbench.firstAge)/.65);
    lid.visible=true;
    const opening=f.action==='vent'?f.beat:f.action==='seal'?.20*f.beat:0;
    const vent=f.hearth&&f.action==='vent'?opening:0;
    lid.position.set(0,.64+(1-closing)*.45+opening*.48+vent*.22,-(1-closing)*.75-opening*.44-vent*.53);
    lid.rotation.set(vent*.76,0,(1-closing)*.12+opening*.25);
   }
   tool.visible=['flip','gentle','brush','reduce'].includes(f.action);toolHead.visible=f.action==='flip';ladle.visible=['gentle','reduce'].includes(f.action);brush.visible=f.action==='brush';tool.position.set(Math.sin(f.p*Math.PI*2)*.62,.72+f.beat*.12,.30);tool.rotation.set(-.72,0,Math.sin(f.p*6.28)*.4);
   if(f.workbench&&f.type==='GRILL'&&f.action==='brush'){tool.position.set(-.85+1.7*f.p,.74+f.workbench.lift,f.workbench.z);tool.rotation.set(-.5,0,-.3);}
   if(f.workbench&&f.type==='POT'&&f.action==='gentle'){tool.position.set(Math.cos(f.p*6.28)*.46,.62,Math.sin(f.p*6.28)*.46);tool.rotation.set(-.5,0,Math.sin(f.p*6.28)*.22);}
   if(f.hearth&&tool.visible){
    const stroke=hearthUtensilPose(f,reduced);
    tool.position.set(stroke.x,stroke.y,stroke.z);
    tool.rotation.set(stroke.pitch,stroke.yaw,stroke.bank);
   }
   for(const [i,o] of bubbles.entries()){const q=(f.t*1.4+i/10)%1,a=i*2.4,r=.25+(i%4)*.15;o.visible=!art&&!!f.workbench&&f.lit&&f.type==='POT';o.position.set(Math.cos(a)*r,soup.position.y+.035+Math.sin(q*Math.PI)*.065,Math.sin(a)*r);o.scale.setScalar(.025+Math.sin(q*Math.PI)*.055);}
   for(const [i,o] of glaze.entries()){const q=(f.t*1.8+i/8)%1,a=i*2.4;o.visible=!art&&!!f.workbench&&f.lit&&(f.type==='WOK'||f.type==='GRILL'&&f.action==='brush');o.position.set(f.type==='GRILL'?-.9+1.8*q:Math.cos(a)*(.30+q*.43),f.type==='GRILL'?.66+f.workbench.lift:.19+Math.sin(q*Math.PI)*.10,f.type==='GRILL'?f.workbench.z:Math.sin(a)*(.30+q*.43));o.scale.setScalar(.025+Math.sin(q*Math.PI)*.036);}
   for(const [i,o] of vapor.entries()){const q=(f.t*.66+i/12)%1,a=i*2.4;o.visible=!art&&f.lit&&(f.type!=='STEAM'||!f.sealed||f.vent>0||i<3);o.position.set(Math.cos(a)*(.15+q*.40),.65+q*(.8+f.vent*.6+(f.smoke||0)*.8),Math.sin(a)*(.12+q*.29)+(f.type==='GRILL'&&f.workbench?f.workbench.z:0));o.scale.set(.09+q*.12+(f.smoke||0)*.12,.13+q*.15+(f.smoke||0)*.15,.09+q*.12+(f.smoke||0)*.12);if(f.workbench&&f.type==='GRILL'&&f.smoke>0)o.position.x=-.9+1.8*(i/11);}
   for(const [i,o] of sparks.entries()){o.visible=!art&&f.lit&&(['toss','flip','brush'].includes(f.action));const q=(f.p+i*.11)%1;o.position.set(Math.cos(i*2.4)*(.35+q*.72),.50+Math.sin(q*Math.PI)*.85,Math.sin(i*2.4)*(.35+q*.55));}
  }
  art?.update(f,camera,soup,broth,ember,now);
  if(r){for(const o of [...bubbles,...glaze])o.visible=false;const plan=r.plated;if(lastReceipt!==receiptKey){lastReceipt=receiptKey;revealAt=now;if(plan)assemblePlate(plan);}
   const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,q=reduced?1:clamp((now-revealAt)/(plan?.duration||850));plateRoot.scale.setScalar(.78+.22*smooth(q));plateRoot.rotation.y=(1-smooth(q))*-.42;reveal.visible=(r.discovery||!!plan&&plan.rarity>=4)&&q<1;reveal.rotation.y=q*1.6;
   dish.visible=!plan;plateRoot.children[1].visible=!plan;resultSoup.visible=!plan&&r.type==='POT';resultStick.visible=!plan&&r.type==='GRILL';
   for(let i=0;i<steamPuffs.length;i++){const o=steamPuffs[i],t=(q+i*.19)%1; o.visible=!!plan&&q<1&&!reduced;o.position.set(Math.sin(i*2.4)*.45,.55+t*.65,Math.cos(i*2.4)*.30);o.scale.set(.07+t*.07,.12+t*.12,.07+t*.07);}
  }
  for(const [i,v] of (f?.items||(r?.plated?[]:r?.items)||[]).entries()){const o=food(v.id);o.root.visible=true;const cut=!!(room&&f&&['WOK','POT','STEAM'].includes(f.type));o.cut.visible=cut;o.whole.visible=!cut;const parent=r?plateRoot:f.preparing?prepTray:f.type==='GRILL'?stick:foodRoot;if(o.root.parent!==parent)parent.add(o.root);
   const height=r?.24:f.type==='POT'?soup.position.y:f.type==='STEAM'?.56:f.type==='GRILL'?.06:room?.24:.14;
   o.root.position.set(f?.type==='GRILL'?v.x:r?.type==='GRILL'?(i-((r.items.length-1)/2))*.62:v.x,(f?.type==='GRILL'&&f.workbench?-(v.id==='beef'?.09:v.id==='chicken'?.12:v.id.includes('mushroom')?.16:v.id==='onion'?.13:.105)+v.y:height+v.y),f?.type==='GRILL'||r?.type==='GRILL'?0:v.z);
   o.root.scale.setScalar(cut&&!f.preparing?.80:1);if(f?.preparing){const p=room?advancePrepItem(prepMotion.get(v.id),v.x,now,reduced):{x:v.x,scale:1};if(room)prepMotion.set(v.id,p);o.root.position.set(p.x,.21,0);o.root.scale.setScalar(p.scale*(cut?.64:1));}o.root.rotation.set(v.rot||0,0,0);o.base.color.copy(o.raw).lerp(v.tone==='bad'?burn:warm,v.tone==='bad'?.86:v.tone==='good'?(cut?.48:.26):v.tone==='warning'?.53:f?.workbench?clamp((v.progress||0)/100)*(cut?.38:.24):0);if(o.cutAccent)o.cutAccent.color.copy(o.cutAccentRaw).lerp(v.tone==='bad'?burn:warm,v.tone==='bad'?.74:v.tone==='good'?.24:v.tone==='warning'?.27:f?.workbench?clamp((v.progress||0)/100)*.15:0);o.base.roughness=f?.workbench?(v.tone==='bad'?.94:f.type==='GRILL'&&(f.action==='brush'||v.brushed)?.22:f.type==='WOK'?.34:f.type==='POT'||f.type==='STEAM'?.42:.64):.83;
   if(f?.hearth&&f.type==='GRILL'){showSkewer(o,v);continue;}
   if(cut&&f.hearth){
    o.root.rotation.set(0,0,0);o.root.scale.setScalar(1);
    arrangeCuts(o,f,v);
    const heat=clamp((v.progress||0)/100);
    if(v.tone!=='bad'){
     if(v.id==='chicken')o.base.color.copy(o.raw).lerp(f.type==='POT'?steeped:saffron,heat*.86);
     else if(v.id==='chili'||v.id==='ember_pepper')o.base.color.copy(o.raw).lerp(pepperRed,heat*.7);
     else if(v.id==='mushroom')o.base.color.copy(o.raw).lerp(roast,heat*.58);
    }
   }else if(room)arrangeCuts(o,f);
   for(let face=0;face<2;face++){const show=!!(!f?.preparing&&f?.workbench&&f.type==='GRILL'&&['beef','chicken'].includes(v.id));o.faces[face].visible=show;if(show){const heat=clamp((face===0?v.backProgress||0:v.frontProgress||0)/100);o.faceMats[face].color.copy(o.raw).lerp(v.tone==='bad'?burn:warm,v.tone==='bad'?.85:heat*.7);}}}
  // Use the same pooled food mesh on tray and in cookware; never render a duplicate.
  if(room&&f){
   const pending=f.preparing?f.items.map(({id,x})=>({id,x})):f.tray||[];
   trayContinuity=advanceTrayContinuity(trayContinuity,pending,f.preparing?[]:f.items.map(v=>v.id),now,reduced);
   if(!f.preparing){
    for(const v of pending){const o=food(v.id);o.root.visible=true;const cut=['WOK','POT','STEAM'].includes(f.type);o.cut.visible=cut;o.whole.visible=!cut;if(o.root.parent!==prepTray)prepTray.add(o.root);
     arrangeCuts(o,f);
     o.root.position.set(v.x,.21,0);o.root.rotation.set(0,0,0);o.root.scale.setScalar(cut?.64:1);o.base.color.copy(o.raw);if(o.cutAccent)o.cutAccent.color.copy(o.cutAccentRaw);o.base.roughness=.83;for(const face of o.faces)face.visible=false;}
    for(const flight of trayContinuity.flights){const o=foodPool.get(flight.id);if(!o||!o.root.parent)continue;
     const source=prepTray.localToWorld(new T.Vector3(flight.x,.21,0));
     const local=o.root.parent.worldToLocal(source),destination=o.root.position;
     o.root.position.set(...trayTransferPose([local.x,local.y,local.z],[destination.x,destination.y,destination.z],flight.progress));
     if(f.hearth){
      const phase=smooth(flight.progress);
      o.root.rotation.z+=(1-phase)*-.38;
      o.root.scale.setScalar(.64+.36*phase);
      // A slight outward fan as slices slide down the lip of the little bowl.
      if(o.cut.visible)for(const [i,g] of o.cut.children.entries()){
       g.position.y+=Math.sin(Math.PI*phase)*.077*(i%3);
       g.rotation.x+=Math.sin(Math.PI*phase)*(.45+(i%4)*.52);
      }
     }}
   }
   const trayBounds=[[-1.175,.20,-.35],[1.175,.20,-.35],[-1.175,.20,.35],[1.175,.20,.35],...pending.map(v=>[v.x,.50,0])];
   camera.updateMatrixWorld();
   const a=range.localToWorld(new T.Vector3(-1.84,.55,1.415)),b=range.localToWorld(new T.Vector3(1.84,.55,1.415)),axis=b.clone().sub(a).normalize(),workAxis=work.localToWorld(new T.Vector3(1,0,0)).sub(work.localToWorld(new T.Vector3())).normalize();
   const ap=a.project(camera),bp=b.project(camera);canvas.dataset.art20RangeAxisError=String(axis.distanceTo(workAxis));canvas.dataset.art20RangeScreenSlope=String(Math.abs(ap.y-bp.y)/Math.max(.001,Math.abs(ap.x-bp.x)));
   canvas.dataset.researchTrayFramed=String(trayBounds.every(v=>{const p=prepTray.localToWorld(new T.Vector3(...v)).project(camera);return Math.abs(p.x)<.98&&Math.abs(p.y)<.98;}));
   canvas.dataset.researchTray=JSON.stringify(pending.map(v=>v.id));
   canvas.dataset.researchTrayFlights=JSON.stringify(trayContinuity.flights.map(v=>v.id));
   // Measure the actual visible cut-portion mesh envelope in vessel coordinates.
   if(!f.preparing&&['WOK','POT','STEAM'].includes(f.type)&&!trayContinuity.flights.length){
    scene.updateMatrixWorld(true);let maxRadius=0;const inv=cook.matrixWorld.clone().invert(),local=new T.Matrix4(),point=new T.Vector3();
    for(const v of f.items){const o=foodPool.get(v.id);o?.cut.traverse(m=>{if(!m.isMesh)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;local.multiplyMatrices(inv,m.matrixWorld);
     for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
      point.set(x,y,z).applyMatrix4(local);maxRadius=Math.max(maxRadius,Math.hypot(point.x,point.z));
     }
    });}
    canvas.dataset.researchFoodRadius=maxRadius.toFixed(3);
   }else delete canvas.dataset.researchFoodRadius;
   if(f.type==='STEAM'&&!f.preparing)canvas.dataset.researchSteamLidOpen=String(lid.position.z<-.10||lid.position.y>.75);else delete canvas.dataset.researchSteamLidOpen;
  }else{trayContinuity=null;delete canvas.dataset.researchTray;delete canvas.dataset.researchTrayFlights;delete canvas.dataset.researchTrayFramed;delete canvas.dataset.researchFoodRadius;delete canvas.dataset.researchSteamLidOpen;}
  renderer.render(scene,camera);if(r?.plated){canvas.dataset.platedType=r.plated.type;canvas.dataset.platedPieces=String(r.plated.parts.length);canvas.dataset.platedLiquid=String(serving.POT.visible&&brothSurface.visible);canvas.dataset.platedRarity=String(r.plated.rarity);canvas.dataset.platedRecipe=receiptKey.cbCandidate.recipeId;}else{delete canvas.dataset.platedType;delete canvas.dataset.platedPieces;delete canvas.dataset.platedLiquid;delete canvas.dataset.platedRarity;delete canvas.dataset.platedRecipe;}if(room&&art){canvas.dataset.researchRoom='art17';canvas.dataset.researchFlow='art17c';if(f?.preparing){const points=[[-2.73,1.41,-2.45],[-2.73,2.79,-2.45],[-1.57,1.41,-2.45],[-1.57,2.79,-2.45],[-.62,.31,1.86],[.62,.31,1.86]].map(v=>new T.Vector3(...v).project(camera));canvas.dataset.researchWindowFramed=String(points.every(p=>Math.abs(p.x)<.98&&Math.abs(p.y)<.98));}else delete canvas.dataset.researchWindowFramed;}else{delete canvas.dataset.researchRoom;delete canvas.dataset.researchFlow;delete canvas.dataset.researchWindowFramed;}canvas.dataset.workbench=art?'cb2-r2b':'legacy';canvas.dataset.cookware=f?.type||r?.type||'';canvas.dataset.researchStage=f?.preparing?'prep':r?'receipt':'live';if(r)host.style.color='transparent';else for(const child of host.children)if(child!==canvas&&child!==hint&&child.dataset.y4bHidden!=='1'){child.dataset.y4bOldVisibility=child.style.visibility;child.dataset.y4bHidden='1';child.style.visibility='hidden';}host.dataset.y4bActive='1';
 },dispose(){disposed=true;detach();for(const m of woodMaps)m.dispose();for(const g of geos)g.dispose();for(const m of mats)m.dispose();renderer.dispose();renderer.forceContextLoss();}};
}
