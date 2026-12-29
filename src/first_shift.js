// The first shift belongs to the restaurant clock. A restored game can
// reconstruct any pose without a queue of timers or another save cursor.
export function firstShiftScene(s,t){
 const v=s?.service;
 if(!s?.cb3Trial||s.cycle!==1||s.day!==3||s.phase!=='service'||s.activeWorld==='cloud'||
  !v?.walkable||v.paused||v.breakAt||v.done||!Number.isFinite(t)||t<0||
  !v.crew?.helper?.hired||!v.crew.waiter?.hired||
  s.crew?.helper?.ldId!=='raccoon'||s.crew.waiter?.ldId!=='rabbit')return null;
 const events=v.events||[];
 const relay=events.find(e=>e.type==='crew_move'&&e.role==='helper'&&e.relayOrder!=null);
 const plate=events.find(e=>e.type==='plate_ready');
 const pickup=events.find(e=>e.type==='waiter_pickup'&&e.role==='waiter');
 const served=pickup&&events.find(e=>e.type==='delivered'&&e.by==='waiter'&&e.order===pickup.order&&e.t>=pickup.t);
 const age=e=>e?t-e.t:Infinity;
 const say=(key,staffRole,text,dt,duration)=>({id:'shift-'+key,kind:'staff',staffRole,text,
  priority:3,phase:dt/duration,exchange:true});
 // Once-only voice answers come from the existing morning recording.
 if(age(relay)>=0&&age(relay)<1.48)return {beat:'relay',at:age(relay)};
 if(age(pickup)>=0&&age(pickup)<1.45)return {beat:'lift',at:age(pickup)};
 if(served&&age(served)>=0&&age(served)<4.74){
  const at=age(served);
  // Let the guest's first bite play between question and answer.
  // If another plate is already in her paws she replies while walking.
  const landed=events.find(e=>e.type==='landed'&&e.order===served.order);
  const reply=landed?Math.max(1.76,landed.t-served.t+1.86):1.76;
  const line=at<1.43?say('quick','hero','这么快？',at,1.43):
   at>=reply&&at<reply+1.62?say('walk','waiter','我还没跑呢！',at-reply,1.62):null;
  return {beat:'back',at,line};
 }
 if(plate&&age(plate)>=0&&age(plate)<1.95&&!pickup){
  const hot=v.orders?.find(o=>o.id===plate.order);
  if(hot?.status!=='pickup')return null;
  const at=age(plate);
  const cook=events.some(e=>e.type==='helper_finished'&&e.order===plate.order&&e.role==='helper')?'helper':'hero';
  return {beat:'hot',at,cook,line:at<1.58?say('rim',cook,'当心烫！',at,1.58):null};
 }
 if(t<3.67){
  const met=s.nfStory?.completed?.includes('hearth.crew.rabbit.meet');
  const line=t<1.68?say('feet','hero',met?'小芽，脚还酸吗？':'小芽，认得路吗？',t,1.68):
   t>=1.79&&t<3.49?say('steps','waiter',met?'才这几步呀！':'闭着眼也认得！',t-1.79,1.7):null;
  return {beat:'door',at:t,line};
 }
 return null;
}

// Targets refer to the actual actors this frame. Do not redirect an order,
// a cooking arm, or the player's movement to make a gesture possible.
export function shiftLook(scene,a,actors,calm){
 const id=a.id;
 if(!scene||!['hero','helper','waiter'].includes(id))return null;
 const {beat,at:t,cook}=scene;
 const curve=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
 const reach=(start,end)=>curve((t-start)/.29)*curve((end-t)/.31);
 const nod=(start,end)=>Math.sin(Math.PI*curve((t-start)/(end-start)));
 let face,weight=0,dip=0,hand=0,ears=0,tip=0;
 if(beat==='door'){
  if(id==='hero'){
   face='waiter';weight=reach(.02,3.48);dip=nod(.59,1.28)-.65*nod(2.2,3.24);
   hand=reach(.27,1.52);tip=.14*reach(.35,1.91);
  }else if(id==='waiter'){
   face='hero';weight=reach(.33,3.65);ears=reach(.4,2.7);
   dip=nod(1,1.62)+nod(1.78,2.35)-.65*nod(2.36,3.13);
   hand=reach(1.82,3.13);tip=-.17*reach(2.16,3.17);
  }else{face='waiter';weight=reach(1.45,3.04);dip=nod(2.33,2.95)}
 }else if(beat==='relay'){
  if(id==='hero'){face='helper';weight=reach(0,1.33);hand=reach(0,1.01);dip=nod(.22,.91)}
  if(id==='helper'){face='hero';weight=reach(.04,1.48);ears=weight;dip=nod(.22,.85);hand=reach(.14,1.14)}
  if(id==='waiter'){face='helper';weight=reach(.21,1.47);ears=weight}
 }else if(beat==='hot'){
  if(id==='waiter'){
   face=cook;weight=reach(.16,1.91);ears=reach(.13,1.85);
   dip=nod(1.21,1.94);hand=curve((t-1)/.68);tip=-.11*weight;
  }else if(id===cook){
   face='waiter';weight=reach(0,1.73);hand=reach(.04,1.37);dip=nod(.16,.9);
  }
 }else if(beat==='lift'){
  if(id==='waiter'){face='hero';weight=.34*reach(0,.75);ears=reach(.03,1.39);dip=nod(.04,.65)}
  else {face='waiter';weight=reach(0,id==='hero'?1.4:.96);dip=nod(.23,.93)}
 }else if(beat==='back'){
  if(id==='hero'){
   face='waiter';weight=reach(.01,3.62);hand=reach(.28,1.53);
   dip=-nod(.12,1.14)+.6*nod(2.77,3.45);tip=-.14*reach(.21,1.67);
  }else if(id==='waiter'){
   face='hero';weight=reach(1.42,4.69);ears=reach(1.57,4.22);hand=reach(2.01,3.27);
   dip=nod(.01,.62)-.69*nod(2.92,3.57)+nod(3.57,4.25);tip=.17*reach(3.08,4.42);
  }else{face='waiter';weight=reach(2.89,4.67);dip=nod(3.54,4.07)+.64*nod(4.06,4.61)}
 }
 if(!(weight||dip||hand||ears))return null;
 const other=actors.find(b=>b.id===face);
 if(!other)return null;
 const yaw=Math.atan2((other.x-a.x)*10,(other.y-a.y)*13);
 const free=!a.working&&!a.walk&&!a.plate;
 const gesture=free||beat==='relay'&&id==='helper'&&!a.plate&&!a.working;
 return {yaw,weight,arm:yaw<0?0:1,turn:free&&!calm&&weight>.23,tip:calm?0:tip,
  hand:!gesture||calm?0:hand,ears:calm?0:ears,dip:calm?0:dip,
  ready:id==='waiter'&&beat==='hot',joy:beat==='door'||beat==='back'};
}

// The simulation and the usual service rig have already placed the worker.
// A glance can travel across the room while both hands stay on a hot pan.
export function playShiftLook(model,look){
 if(!look)return;
 const {head,body,arms,elbows,ears,tail}=model.rig;
 const delta=look.yaw-model.root.rotation.y;
 const side=Math.max(-1,Math.min(1,Math.atan2(Math.sin(delta),Math.cos(delta))));
 head.rotation.y+=.61*side*look.weight;
 head.rotation.x+=.29*look.dip;
 head.rotation.z+=look.tip;
 if(ears){
  for(const [i,ear] of ears.entries()){
   ear.rotation.z+=(i?-1:1)*(.21*look.ears-.11*look.dip);
   ear.rotation.x-=.28*look.ears;
  }
  if(tail)tail.rotation.x+=.43*look.ears;
 }
 if(!look.hand)return;
 const arm=(i,lift,spread)=>{
  arms[i].rotation.x-=lift*look.hand;
  arms[i].rotation.z+=(i?1:-1)*spread*look.hand;
  elbows[i].rotation.x-=.72*look.hand;
 };
 if(look.ready){
  body.rotation.x+=.14*look.hand;
  arm(0,.68,-.19);arm(1,.68,-.19);
 }else{
  arm(look.arm,1.14,.61);
  body.rotation.z+=.08*look.hand*(look.arm?-1:1);
 }
}
