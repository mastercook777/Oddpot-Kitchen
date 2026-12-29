// ART31 · Kett's field stride. h.steps belongs to the simulation, in map units.
// Only the renderer owns the contact points, turn and settling state.
const delta=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=(a,l,h)=>Math.max(l,Math.min(a,h));
const smooth=a=>{a=clamp(a,0,1);return a*a*(3-2*a);};
// 2.8 map units per second at normal speed. Each foot is under load for
// part of a step, so the stride can be long without stretching the leg.
const PI=Math.PI,SPAN=.64,STANCE=.565,SCALE=.82;
// Spread at the hip and lead of the shield-side boot in a ready stance.
const stance={WOK:[.154,.099],POT:[.145,-.073],GRILL:[.157,.119],STEAM:[.158,.061]};

function applyBoot(leg,foot){
 const {x,z,lift,pitch}=foot,c=Math.cos(pitch),s=Math.sin(pitch);
 // The parent of the boot is a pivot, not the shoe centre. Keep its full
 // rounded sole above the ground even as the toe rolls under in recovery.
 foot.height=.265*c+.045*s+Math.hypot(.09*c,.17*s)+lift;
 leg.position.set(x,foot.height,z);
 leg.rotation.x=pitch;
 const k=leg.knee;
 if(!k)return;
 const up=Math.max(.066,.404-foot.height-k.position.y*c),back=-z-k.position.y*s;
 k.rotation.x=clamp(Math.atan2(back,up)-pitch,-1.78,0);
 k.scale.y=clamp(Math.hypot(up,back)/.219,.71,1.43);
}

export function makeBattleFooting(legs){
 const shoes=[{},{}];
 let last,steps,X,Z,root,retreat=false,start,stop,first,bank=0,run=0,from=0;
 let moving=false,back=0,prior;
 return (f,bearing,sine,t,reduced)=>{
  const h=f.hearthStep,d=h.steps||0,dt=t-last;
  const [spread,lead]=stance[f.weapon?.type]||stance.WOK;
  const x=(f.pos?.x||0)/SCALE,z=(f.pos?.y||0)/(SCALE*sine);
  if(!dt&&steps===d&&X===x&&Z===z&&prior.bearing===bearing&&prior.reduced===reduced&&
   prior.input===f.moving&&prior.lead===lead){
   legs.forEach((leg,i)=>applyBoot(leg,prior.pose.feet[i]));
   return prior.pose;
  }
  const reset=last==null||dt<0||dt>.3||steps>d||Math.hypot(x-X,z-Z)>1.5;
  const walking=!!(f.moving&&(reset||d>steps||(!dt&&moving)));
  const travel=walking?Math.atan2(h.moveX||0,(h.moveY||0)/sine):bearing;
  // A narrow hysteresis band prevents alternating between backpedalling and
  // running forward as a targeted enemy passes beside the chef.
  const dot=Math.cos(travel-bearing);
  retreat=walking&&dot<(retreat&&!reset ? .15 : -.15);
  if(reset||walking&&!moving)back=Number(retreat);
  else if(walking)back+=(Number(retreat)-back)*(1-Math.exp(-dt*26));
  const path=travel+(retreat?PI:0);
  const goal=path+.10*delta(bearing-path);
  const turn=reset||reduced?0:delta(goal-root);
  root=delta(reset?goal:goal-turn*Math.exp(-dt*19));
  const pivot=Math.abs(turn)>.44&&!walking&&stop==null;
  if(reset){
   start=stop=null;
   bank=0;run=walking?1:0;
   for(const q of shoes)q.extra=q.drift=0;
  }else if(walking!==moving||pivot){
   from=run;
   start=walking?last:null;
   stop=walking?null:last;
   // Decide which foot moves first.
   first=shoes[0].support?1:shoes[1].support?0:shoes[0].lift<=shoes[1].lift?1:0;
   for(const shoe of shoes)shoe.at={...shoe.foot,wx:shoe.wx,wz:shoe.wz};
  }
  const launch=start==null?1:smooth((t-start)/.09);
  const settle=stop==null?1:smooth((t-stop)/.19);
  run=walking?from+(1-from)*launch:from*(1-settle);
  if(stop!=null&&settle===1)stop=null;
  if(reduced)bank=0;
  else if(!reset)bank+=(-clamp(turn*.23,-.13,.13)*run-bank)*(1-Math.exp(-dt*17));
  const sn=Math.sin(root),cs=Math.cos(root);
  // Forward and backward cycles share contacts. Reverse only the sweep
  // through those contacts and let the arms counter-swing into the turn.
  const sign=Math.cos(back*PI),beat=d/SPAN,phase=beat*PI;
  const length=SPAN*Math.hypot(h.moveX||0,(h.moveY||0)/sine)/SCALE;
  const feet=legs.map((leg,i)=>{
   const q=shoes[i],side=i?1:-1;
   const cycle=Math.floor((beat+i+1)/2),u=beat+i-2*cycle;
   const stancePhase=Math.abs(u)<=STANCE*.5;
   let dx=side*spread,dz=side*lead,lift=0,pitch=0,air=0;
   let support=!walking||stancePhase;
   if(walking){
    dx=side*.146;
    if(stancePhase){
     dz=-u*length*sign;
     if(!reset&&(!moving?q.support:q.stance&&cycle===q.cycle)){
      const wx=q.wx-x,wz=q.wz-z;
      const tx=cs*wx-sn*wz,tz=sn*wx+cs*wz-.045;
      dx=side*clamp(side*tx,.126,.188);
      dz=clamp(tz,-.33,.33);
      // Roll off early on a very sharp turn instead of crossing the legs.
      lift=Math.min(.061,Math.hypot(tx-dx,tz-dz)*.55);
     }
     q.extra=dz+u*length*sign;q.drift=dx-side*.146;
    }else{
     air=((u<0?u+2:u)-STANCE*.5)/(2-STANCE);
     const release=1-smooth(air*2.5);
     const sweep=Math.sin(air*2*PI);
     dz=sign*length*STANCE*(smooth(air)-.5-.091*sweep);
     if(!reset&&moving){
      dz+=(q.extra||0)*release;
      dx+=(q.drift||0)*release;
     }
     // A sudden about-face may reverse the swing while the old contact is
     // still fading out. Bound their sum to the same anatomy as the stride.
     dz=clamp(dz,-.33,.33);
     // A quick heel pickup leaves time to extend and plant the lead boot.
     const arc=air+.066*sign*Math.sin(air*PI);
     lift=(reduced?.063:.159)*Math.sin(PI*arc)**2;
    }
    // Heel lift trails the recovering knee. Keep the front sole shallow.
    pitch=clamp(-Math.atan2(dz,.249)*(dz>0?.38:1)+3.94*lift,-.37,1.13);
    support=stancePhase&&lift<1e-6;
   }
   // After braking, the loaded boot stays planted while its partner sets
   // down. In flight, land the nearer boot first and let the other follow.
   const mix=walking?launch:stop==null?1:smooth((t-stop-(first===i?0:.096))/.094);
   if(mix<1){
    const old=q.at,wx=old.wx-x,wz=old.wz-z;
    const ox=side*clamp(side*(cs*wx-sn*wz),.126,.194);
    const oz=clamp(sn*wx+cs*wz-.045,-.333,.333);
    const rise=walking?0:Math.min(reduced?.029:.074,Math.hypot(dx-ox,dz-oz)*.43);
    dx=ox+(dx-ox)*mix;dz=oz+(dz-oz)*mix;
    pitch=old.pitch+(pitch-old.pitch)*mix;
    const oldLift=walking||first===i?old.lift:0;
    lift=oldLift+(lift-oldLift)*mix+Math.sin(PI*mix)*rise;
    support=lift<1e-6;
   }
   q.wx=x+cs*dx+sn*(dz+.045);
   q.wz=z-sn*dx+cs*(dz+.045);
   q.cycle=cycle;q.lift=lift;q.support=support;q.stance=stancePhase;
   q.foot={x:dx,z:dz+.045*(1-Math.cos(pitch))+.265*Math.sin(pitch),lift,air,pitch,support};
   applyBoot(leg,q.foot);
   return q.foot;
  });
  moving=walking;steps=d;X=x;Z=z;last=t;
  const heave=reduced?0:run*(.004-.031*Math.cos(phase*2))-.022*Math.sin(PI*settle);
  const pose={battle:true,walking,root,torso:delta(bearing-root),retreat,feet,run,heave,bank,
   weight:reduced?0:-Math.cos(phase)*run,time:(phase+back*PI)/11};
  prior={pose,bearing,reduced,input:f.moving,lead};
  return pose;
 };
}
