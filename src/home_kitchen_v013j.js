import {ldWeatherId,ldWeatherActive} from './restaurant_scene_v075.js?v=y4d-ld02d-nf09-hl8';
// Visual idle choreography only. Positions are normalized restaurant floor
// coordinates; the real service actors take over as soon as a shift starts.
export function homeKitchenActors(s,time,reducedMotion=false){
 const crew=s.crew||{};
 const moving=!reducedMotion;
 const sway=(phase,span)=>moving?Math.sin(time*.68+phase)*span:0;
 if(s.cb3Trial&&s.activeWorld!=='cloud')return nfVisitActors(s,ldHomeActors(s,time,reducedMotion),reducedMotion);
 const actors=[{id:'home-chef',kind:'chef',x:.50+sway(0,.095),y:.314+sway(1,.018),walk:moving,working:moving&&Math.sin(time*.68)>0}];
 if(crew.helper?.hired){
  const station=Math.min(2,crew.helper.station||0),base=[.16,.84,.42][station];
  actors.push({id:'home-helper',kind:'helper',level:crew.helper.level||1,x:base+sway(1.9,.037),y:.332+sway(2.4,.012),walk:moving,working:moving});
 }
 if(crew.helper2?.hired&&s.kitchen?.thirdUnlocked){
  const station=Math.min(2,crew.helper2.station??2),base=[.16,.84,.42][station];
  actors.push({id:'home-helper2',kind:'helper2',level:crew.helper2.level||1,x:base+sway(3.5,.032),y:.32+sway(4,.012),walk:moving,working:moving});
 }
 if(crew.waiter?.hired)actors.push({id:'home-waiter',kind:'waiter',level:crew.waiter.level||1,x:.5+sway(4.3,.105),y:.57+sway(5,.02),walk:moving});
 if(s.activeWorld==='cloud'&&crew.waiter2?.hired)actors.push({id:'home-waiter2',kind:'waiter2',level:crew.waiter2.level||1,x:.60+sway(2.7,.065),y:.62+sway(3.1,.015),walk:moving});
 return actors;
}


// A routine is a closed itinerary, with real travel time and purposeful dwell.
// No simulation or save mutation. Coordinates use the padded LD01A2 floor.
const ldHomePoint=(x,y,activity,direction,seconds)=>({x,y,activity,direction,seconds});
const ldHomeDistance=(a,b)=>Math.hypot((a.x-b.x)*10,(a.y-b.y)*16);
const ldHomeFacing=(a,b)=>Math.abs((a.x-b.x)*10)>Math.abs((a.y-b.y)*16)?b.x<a.x?'left':'right':b.y<a.y?'up':'down';
export function ldHomeRoutine(points,time,speed=1.2,reduced=false){
 const dwell=p=>({x:p.x,y:p.y,activity:p.activity,direction:p.direction,walk:false,working:p.activity==='practice',activityTime:0});
 if(reduced)return {...dwell(points[0]),activity:'rest',working:false};
 if(points.length<2)return dwell(points[0]);
 const segments=points.map((p,i)=>{const next=points[(i+1)%points.length],distance=ldHomeDistance(p,next);return {p,next,duration:distance/speed};});
 const period=segments.reduce((n,{p,duration})=>n+p.seconds+duration,0);
 let t=((time%period)+period)%period;
 for(const {p,next,duration} of segments){
  if(t<p.seconds)return {...dwell(p),activityTime:t};
  t-=p.seconds;
  if(duration>0&&t<duration){
   const q=t/duration;
   return {x:p.x+(next.x-p.x)*q,y:p.y+(next.y-p.y)*q,direction:ldHomeFacing(p,next),walk:true,working:false,activity:'walk',activityTime:t};
  }
  t-=duration;
 }
 return dwell(points[0]);
}
export function nf09BoarResident(s,time,reduced=false){
 if(!s?.cb3Trial||s.activeWorld==='cloud'||!s.nfStory?.boarRescued||s.kitchen?.thirdUnlocked)return null;
 const P=ldHomePoint,service=s.phase==='service',route=service?[P(.915,.895,'rest','left',5),P(.915,.474,'inspect','left',4),P(.915,.895,'prep','up',3)]:[P(.45,.332,'rest','down',4),P(.55,.332,'prep','left',3),P(.50,.332,'inspect','up',3),P(.50,.474,'walk','down',0),P(.50,.895,'walk','down',0),P(.915,.895,'rest','left',5),P(.50,.895,'walk','left',0),P(.50,.474,'walk','up',0),P(.50,.332,'chat','left',3)];
 return {id:'home-boar-resident',kind:'boarResident',...ldHomeRoutine(route,time+7.3,.92,reduced),working:false};
}
// NF11: same continuous simulation clock as guests, not integer service.time.
export function nf09AppraiserActor(s,time,reduced=false){
 const v=s?.service,report=s?.phase==='report';
 if(!s?.cb3Trial||s.activeWorld==='cloud'||!['service','report'].includes(s.phase))return null;
 if(report?!(s.report?.rating||s.report?.secondRating||s.report?.thirdRating):!(v?.ratingAttempt||v?.secondStarStage||v?.thirdStarJudgeIds?.length))return null;
 const base=Math.max(0,Number.isFinite(v?.time)?v.time:0),t=report?base:Math.max(base,Number.isFinite(time)?time:base);
 // Padded front aisle: clear of all two/three/four-table layouts.
 const duration=3,first=.05*16,second=.35*10,dist=Math.min(1,t/duration)*(first+second);
 const walking=!report&&t<duration,vertical=dist<first;
 const x=report?.15:vertical?.50:.50-Math.min(.35,(dist-first)/10);
 const y=report?.895:vertical?.945-dist/16:.895;
 const recent=v?.events?.slice(-8).some(e=>e.t>=t-3&&['ordered','served','delivered','seated','left','rejected','helper_finished','queue_left'].includes(e.type));
 return {id:'nf09-appraiser',kind:'appraiser',guestId:'hearth_appraiser',x,y,direction:walking?(vertical?'up':'left'):'up',walk:walking,working:false,activity:walking?'walk':report?'chat':recent?'inspect':'rest',activityTime:reduced?0:t%4};
}
export function ldHomeActors(s,time,reduced=false){
 const crew=s.crew||{},evening=['report','upgrade'].includes(s.phase),prep=['menu','prep','research'].includes(s.phase),day=(s.cycle||1)*3+(s.day||1);
 const seed=((Number(s.seed)||0)>>>0)%31,offset=(seed*.17+day*.83),P=ldHomePoint;
 // Hero's inspection is now a full counter-length walk with actual stops.
 // Hall and kitchen have separate walking lanes, not overlapping sine waves.
 const left=P(.225,.474,evening?'wipe':'inspect','up',3.4),right=P(.775,.474,evening?'wipe':'inspect','up',3.8),middle=P(.50,.474,'inspect','up',2.7);
 const heroRoute=[left,middle,right,P(.50,.474,'walk','left',0),P(.50,.515,evening?'rest':'inspect','down',4.2),P(.50,.474,'walk','up',0)];
 // Last segment must stay horizontal (middle to left); no corner cutting.
 const hero=ldHomeRoutine(heroRoute,time+offset,1.25,reduced);
 const actors=[{id:'home-chef',kind:'chef',...hero}];
 const used=new Set();
 for(const [role,phase] of [['helper',1.7],['helper2',5.2]]){
  const person=crew[role];if(!person?.hired||role==='helper2'&&!s.kitchen?.thirdUnlocked)continue;
  const assigned=Math.max(0,Math.min(2,person.station??(role==='helper2'?2:0)));
  // Duplicate assignments are possible in old saves. Reserve separate
  // visual lanes for the second cook, while retaining the actual assignment.
  const slot=used.has(assigned)?[0,1,2].find(i=>!used.has(i)&&(i!==2||s.kitchen?.thirdUnlocked)):assigned;used.add(slot);
  const x=[.245,.755,.50][slot],side=slot===1?-1:1;
  const work=P(x,.332,evening?'wipe':prep?'practice':'inspect','up',4.5+phase*.23);
  const bench=P(x+side*.070,.332,evening?'rest':'prep','down',3.2+phase*.18);
  const route=[work,bench];
  const pose=ldHomeRoutine(route,time+offset+phase,1.05,reduced);
  actors.push({id:'home-'+role,kind:role,level:person.level||1,...pose,homeStation:slot});
 }
 // After the third-night goodbye, keep the empty doorway until dawn.
 // A pending conversation from an older save must retain its actor.
 const wentHome=s.phase==='upgrade'&&s.cycle===1&&s.day===3&&crew.waiter?.ldId==='rabbit'&&
  s.nfStory?.completed?.includes('hearth.crew.goodnight')&&s.ldLifePending?.actor?.sprite!=='rabbit';
 if(crew.waiter?.hired&&!wentHome){
  const front=evening?'wipe':'arrange',route=[],count=s.dining?.tableCount||2;
  // Each table is visited from its clear lower edge, via the central aisle.
  for(const [x,y] of [[.255,.813],[.745,.813],...(count>=3?[[.255,.623]]:[]),...(count>=4?[[.745,.623]]:[])]){
   route.push(P(.50,y,'walk','down',0),P(x,y,front,'up',3.1+Math.abs(x-.5)),P(.50,y,'walk','right',0));
  }
  route.push(P(.50,.895,evening?'rest':'greet','down',4.8));
  actors.push({id:'home-waiter',kind:'waiter',level:crew.waiter.level||1,...ldHomeRoutine(route,time+offset+3.1,1.4,reduced)});
 }
 // NF08: resident, not a paid or productive employee until the real third stove exists.
 const resident=nf09BoarResident(s,time+offset,reduced);if(resident)actors.push(resident);
 // A face-to-face conversation is driven by real nearby dwell states.
 if(!reduced&&!hero.walk&&hero.direction==='up'&&hero.activityTime>.65&&hero.activityTime<2.3){
  const partner=actors.find(a=>!a.walk&&a.kind.startsWith('helper')&&Math.abs(a.x-hero.x)<.105&&a.direction==='down'&&a.activityTime>.35);
  if(partner){actors[0].activity='chat';partner.activity='chat';partner.activityTime=hero.activityTime;}
 }
 return actors;
}

// NF04D: actual visitor and chef share the safe central aisle, with no order or reward.
export function nfVisitActors(s,actors,reduced=false){
 const v=s.nfVisit;if(!v||s.phase!=='forecast'||!s.cb3Trial||s.activeWorld==='cloud')return actors;
 const hero=actors.find(a=>a.kind==='chef');if(!hero)return actors;
 const lerp=(a,b,q)=>a+(b-a)*Math.max(0,Math.min(1,q));
 const h={x:.5,y:.615},g={x:.5,y:.725},door={x:.5,y:1.025};
 let guest={...g,walk:false,direction:'up',activity:'chat'},hp={...h,walk:false,direction:'down',activity:'chat'};
 const t=Math.max(0,v.elapsed||0),origin=v.origin||{x:.5,y:.474};
 if(v.stage==='arrival'&&!reduced){
  const p=Math.min(1,t/2.5);guest={x:g.x,y:lerp(door.y,g.y,p),walk:p<1,direction:'up',activity:p<1?'walk':'chat'};
  const x=lerp(origin.x,h.x,t/.9),y=t<.9?origin.y:lerp(origin.y,h.y,(t-.9)/1.5);
  hp={x,y,walk:t<2.4,direction:t<.9?(origin.x<h.x?'right':'left'):'down',activity:t<2.4?'walk':'chat'};
 }else if(v.stage==='leave'){
  if(reduced)return actors;
  const p=Math.min(1,t/2.4);guest={x:g.x,y:lerp(g.y,door.y,p),walk:true,direction:'down',activity:'walk'};
  const q=Math.min(1,t/1.3);hp={x:lerp(h.x,hero.x,Math.max(0,(t-1.3)/1.1)),y:lerp(h.y,hero.y,q),walk:true,direction:q<1?'up':hero.x<h.x?'left':'right',activity:'walk'};
 }
 Object.assign(hero,hp,{working:false,activityTime:t});
 actors.push({id:'home-regular-visitor',guestId:v.guestId,kind:v.kind,name:v.name,...guest,activityTime:t});
 return actors;
}
// Presentation-only read receipt; never changes the daily goal or ledger.
export function ldNoticeboardUnread(s){
 return !!s.cb3Trial&&s.activeWorld!=='cloud'&&s.phase==='forecast'&&s.ldNoticeboardReadDay!==((s.cycle||1)+':'+(s.day||1));
}
export function ldReadNoticeboard(s){
 if(!ldNoticeboardUnread(s))return false;
 s.ldNoticeboardReadDay=(s.cycle||1)+':'+(s.day||1);return true;
}
export function ldHomeSpeechPalette(s){
 return s.cb3Trial&&s.activeWorld!=='cloud'?{fill:'#263f39',stroke:'#c1a372',ink:'#fff0ce'}:null;
}
// A brief local thought, never a plot or task notification. Staff chatter wins.
export function ldMorningThought(s,time,actors=ldHomeActors(s,time,false)){
 if(!s.cb3Trial||s.activeWorld==='cloud'||s.phase!=='forecast'||time%17>=4||actors[0]?.walk)return null;
 const neutral=['今天会遇见谁呢？','先把小馆收拾好。','试试新的味道吧。'];
 const weather={clear:'今天想做点清爽菜。',rain:'下雨了，煮点热汤吧。',mist:'今天去找些菌菇吧。',breeze:'风这么舒服，烤点什么呢？'};
 const n=((s.cycle||1)*3+(s.day||1)+Math.floor(time/17))%3;
 const text=n===0&&ldWeatherActive(s)?weather[ldWeatherId(s)]||neutral[n]:neutral[n];
 return {actor:'home-chef',text,kind:'thought'};
}
export function homeKitchenChatter(s,time,reducedMotion=false){
 if(reducedMotion||s?.nfDialogue||s?.nfVisit||s?.finale35?.page)return null;
 if(s.cb3Trial&&s.activeWorld!=='cloud'){
  // Bubbles derive from visible activity, never from an unrelated clock.
  const actors=ldHomeActors(s,time,false),partner=actors.find(a=>a.kind.startsWith('helper')&&a.activity==='chat');
  if(partner&&actors[0].activity==='chat')return {actor:partner.id,text:s.phase==='report'?'今天辛苦啦！':'这边都准备好了。'};
  const waiter=actors.find(a=>a.kind==='waiter'&&a.activity==='greet'&&a.activityTime>.8&&a.activityTime<2.2);
  if(waiter)return {actor:waiter.id,text:'欢迎光临！'};
  const thought=ldMorningThought(s,time,actors);
  return thought&&ldNoticeboardUnread(s)&&Math.floor(time/17)%3===1?{...thought,text:'先看看今天的目标吧。'}:thought;
 }
 const seconds=time%19;
 if(seconds>2.4)return null;
 if(seconds<1.2)return s.crew?.helper?.hired?
  {actor:'home-helper',text:'今晚试试新味道？'}:{actor:'home-chef',text:'今天会遇见谁呢？'};
 if(s.crew?.waiter?.hired)return {actor:'home-waiter',text:'我把餐桌收拾好啦！'};
 if(s.crew?.helper2?.hired&&s.kitchen?.thirdUnlocked)return {actor:'home-helper2',text:'中间这锅交给我！'};
 return {actor:'home-chef',text:'锅已经热起来啦！'};
}

// NF04C marker positioning is presentation-only and shared by both renderers.
export function nfSyncCrewMarker(parent,anchors,w,h){
 const el=parent?.querySelector('[data-nf-crew-actor]');if(!el)return null;
 const a=anchors.find(p=>p.id===el.dataset.nfCrewActor);if(!a||!Number.isFinite(a.x)||!Number.isFinite(a.y)||w<=0||h<=0){el.hidden=true;el.style.visibility='hidden';return null;}
 const x=Math.max(22,Math.min(w-22,a.x)),y=Math.max(22,Math.min(h-22,a.y-17));
 el.style.left=(100*x/w)+'%';el.style.top=(100*y/h)+'%';el.hidden=false;el.style.visibility='visible';return el.dataset.nfCrewActor;
}
