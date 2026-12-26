// Y3d: anatomical two-segment arm solve and authored melee follow-through.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>Math.hypot(...a),unit=a=>mul(a,1/Math.max(1e-8,norm(a)));
export function solveArm(shoulder,target,pole,l1=.15,l2=Math.hypot(.125,.015)){
 const d0=sub(target,shoulder),len=clamp(norm(d0),Math.abs(l1-l2)+.001,l1+l2-.001),d=norm(d0)>1e-8?unit(d0):[0,-1,0];
 let v=sub(pole,mul(d,dot(pole,d)));if(norm(v)<1e-5)v=sub([1,0,0],mul(d,d[0]));if(norm(v)<1e-5)v=sub([0,0,1],mul(d,d[2]));
 v=unit(v);const along=(l1*l1-l2*l2+len*len)/(2*len),height=Math.sqrt(Math.max(0,l1*l1-along*along));
 return {elbow:add(shoulder,add(mul(d,along),mul(v,height))),hand:add(shoulder,mul(d,len))};
}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const ease=t=>t*t*(3-2*t);
const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Bend around the feet on impact and return by the shortest angle.
// Both the impact and the ranged release use the simulation's locked bearing.
export function hearthEncounterPose(base,e,sine=1,reduced=false){
 const stagger=e.stagger,shot=e.hearthSpit;
 if(e.hp>0&&e.warning>0&&e.ecologyAttack?.radius){
  const v={...base},move=e.ecologyAttack.kind,u=clamp(1-e.warning/e.windupTotal);
  const step=reduced?0:u;
  if(move==='dive'){
   const hop=Math.sin(Math.PI*clamp(1-e.warning/.24));
   const crouch=Math.sin(Math.PI*clamp(step/.76));
   v.bob+=reduced?0:hop*.49;
   v.sy*=1-.19*crouch;v.sx*=1+.1*crouch;
   v.pitch+=.51*step*step;v.head+=.43*step*step;
   v.spread+=reduced?.2:.55*hop;
  }else if(move==='bloom'){
   const spring=Math.sin(Math.PI*clamp(step/.46));
   v.sy*=1-.15*spring;v.sx*=1+.11*spring;
   v.head-=.46*spring;v.pitch+=.26*step;
  }else{
   v.roll+=.12*Math.sin(step*Math.PI*2);
   v.pitch-=.2*step;v.head+=.28*step;
  }
  return v;
 }
 if(e.hp<=0||(!stagger&&!shot))return base;
 const v={...base},event=stagger||shot,ratio=clamp(event.ttl/(stagger?.duration||.26));
 const a=stagger?Math.atan2(event.x,event.y/sine):Math.atan2(event.dx,event.dy/sine);
 const weight=ease(clamp(ratio*(stagger?5:2.8)));
 v.yaw+=wrapAngle(a-v.yaw)*weight;
 if(stagger){
  const t=1-ratio,pop=reduced?0:Math.sin(Math.PI*clamp(t*4.5));
  v.sy*=1-weight*(.11+pop*.18);v.sx*=1+weight*(.055+pop*.13);
  v.roll+=weight*(reduced?0:Math.sin(t*15)*(.05+ratio*.12));
  v.pitch+=weight*(.08-pop*.27);
  v.head+=weight*(.22-pop*.35);
  v.stride=0;
 }else if(!reduced){
  const snap=Math.sin((1-ratio)*Math.PI)*weight;
  v.sy*=1+.16*snap;v.sx*=1-.14*snap;
  v.pitch+=.17*snap;v.head-=.30*snap;
 }
 return v;
}
// Legs stay on the travel line, even when the torso is tracking a target
// behind the chef. Fold large twists into a backwards step. A planted sole
// follows actual travel through stance. The remaining distance is a bound.
export function hearthFooting(f,aim,sine=Math.sin(55*Math.PI/180)){
 const h=f.hearthStep,walking=!!(h&&f.moving&&Math.hypot(h.moveX||0,h.moveY||0)>.01);
 const travel=walking?Math.atan2(h.moveX,h.moveY/sine):aim;
 const retreat=Math.cos(aim-travel)<-.001;
 const root=wrapAngle(travel+(retreat?Math.PI:0));
 const step=.528,stance=.39,cycle=((h?.steps||0)/(2*step))%1;
 const phase=cycle*2*Math.PI;
 const length=stance*Math.hypot(h?.moveX||0,(h?.moveY||0)/sine)/.82;
 const feet=[0,1].map(i=>{
  if(!walking)return {pitch:0,height:.36,z:0,support:false,lift:0,air:0};
  const d=((cycle+i*.5)%1)*2*step,support=d<stance;
  const air=support?0:(d-stance)/(2*step-stance);
  const shift=(support?.5-d/stance:ease(air)-.5)*length*(retreat?-1:1);
  const pitch=-Math.asin(clamp(shift*.68/.265,-.70,.70));
  const c=Math.cos(pitch),s=Math.sin(pitch);
  // Offset for the local shoe centre and its ellipsoidal sole.
  const sole=Math.hypot(.09*c,.17*s);
  const lift=.088*Math.sin(air*Math.PI)**2;
  return {pitch,lift,air,support,height:.265*c+.045*s+sole+lift,
   z:shift+.045-.045*c+.265*s};
 });
 return {root,torso:wrapAngle(aim-root),walking,retreat,feet,
  time:(phase+Math.PI*.5+(retreat?Math.PI:0))/11};
}
// Wind-up, bright contact, counterweight and return to the travelling grip.
// The backswing has a lower contact angle to keep it clear of the chef's cap.
const cleaveFrames=[
 [0,[-.46,.65,.12],[-.88,.1,.46],-.34],
 [.14,[-.28,.61,.26],[.21,-.08,.97],.08],
 [.36,[-.19,.57,.215],[.91,-.13,.39],.48],
 [.60,[-.25,.48,.135],[.64,-.55,.43],.24],
 [1,[-.40,.49,.055],[-.52,-.67,.53],0]
];
const returnFrames=[
 [0,[-.21,.535,.196],[.87,-.32,.4],.42],
 [.14,[-.255,.575,.24],[.20,-.25,.94],.09],
 [.38,[-.43,.64,.16],[-.93,.22,.28],-.51],
 [.64,[-.463,.61,.083],[-.78,.04,.54],-.29],
 [1,[-.40,.49,.055],[-.52,-.67,.53],0]
];
const frames=[
 // phase, hand target, spatula direction, torso yaw
 [0,[-.29,.61,.24],[-.48,.02,.88],-.13],
 [.18,[-.23,.61,.26],[.22,-.04,.97],.09],
 [.43,[-.25,.57,.25],[.86,-.14,.49],.31],
 [.67,[-.35,.49,.14],[.60,-.56,.57],.14],
 [1,[-.40,.49,.055],[-.52,-.67,.53],0]
];
// Same oscillator as the actual leg animation: right arm opposes right leg.
// Wrist motion is authored in body space; the two-link IK preserves limb length.
export function gaitPose(f,t=0){
 const phase=t*11,a=f.moving?Math.sin(phase):0,b=f.moving?Math.cos(phase*2):0;
 return {rightZ:a*.092,leftZ:-a*.052,rightY:f.moving?.027*b:Math.sin(t*2.4)*.006,leftY:f.moving?.025*Math.sin(phase+.55):Math.sin(t*2.4)*.004,yaw:a*.065,lean:f.moving?.075:.025};
}
export function skillMotion(f){
 const o=f.skillOrigin;if(!(f.skillFx>0)||!o?.duration||o.type!==(f.weapon?.type||'WOK'))return null;
 const p=clamp(1-f.skillFx/o.duration);
 return {type:o.type,p,spin:o.type==='WOK'?Math.PI*2*ease(p):0,cast:Math.sin(Math.PI*p)};
}
export function meleePose(f,t=0){
 const active=f.attackFx?.ttl>0,p=active?clamp(1-f.attackFx.ttl/(f.attackFx.duration||.33)):1,guard=f.guardTime>0||f.shieldFlash>0,g=gaitPose(f,t),skill=skillMotion(f);
 let hand=[-.40,.49+g.rightY,.075+g.rightZ],direction=[-.52,-.67,.53+g.rightZ*1.8],yaw=g.yaw;
 if(f.hearthStep){
  // Carry the wider blade clear of the floor, including the low point of a step.
  hand=[-.412,.532+g.rightY,.075+g.rightZ];
  direction=[-.73,-.37,.56+g.rightZ*1.8];
 }
 let shield=guard?[.39,.64,.23]:[.41,.49+g.leftY,.08+g.leftZ];
 if(skill?.type==='WOK'){
  const k=Math.sin(Math.PI*skill.p),u=ease(Math.min(1,skill.p*5)),v=ease(Math.min(1,(1-skill.p)*5)),w=u*v;
  hand=lerp(hand,[-.47,.61,.105],w);direction=lerp(direction,[-.98,-.08,.22],w);
  yaw=.10*k;shield=lerp(shield,[.35,.62,.16],k*.60);
 }else if(active){
  const poses=f.hearthStep?(f.attackFx.reverse?returnFrames:cleaveFrames):frames;
  let j=1;while(j<poses.length-1&&p>poses[j][0])j++;
  const a=poses[j-1],b=poses[j],u=ease(clamp((p-a[0])/(b[0]-a[0])));
  const recover=f.hearthStep?ease(clamp((p-.65)/.35)):0;
  hand=lerp(lerp(a[1],b[1],u),hand,recover);
  direction=unit(lerp(lerp(a[2],b[2],u),direction,recover));
  yaw=(a[3]+(b[3]-a[3])*u)*(1-recover)+yaw*recover;
  if(f.hearthStep&&!guard)shield=lerp(shield,[.45,.63,.093],Math.sin(p*Math.PI));
 }else if(f.hearthStep?.wind>0&&!guard){
  const h=f.hearthStep,reverse=f.elapsed-h.swingTime<1.1&&!h.reverse;
  const a=(reverse?returnFrames:cleaveFrames)[0],u=ease(clamp(h.wind));
  hand=lerp(hand,a[1],u);direction=unit(lerp(direction,a[2],u));yaw+=u*(a[3]-yaw);
 }
 return {active,p,guard,hand,direction:unit(direction),shield,yaw,lean:skill?.type==='WOK'?.08:active?.025+Math.sin(p*Math.PI)*.035:g.lean};
}
export function potIdlePose(f,t=0){const g=gaitPose(f,t),m=skillMotion(f);let hand=[-.40,.51+g.rightY,.075+g.rightZ*.76],direction=[-.38,-.65,.65+g.rightZ],pot=[.42,.465+g.leftY*.7,.05+g.leftZ*.6];if(m?.type==='POT'){const u=Math.sin(Math.PI*Math.min(1,m.p*1.8));hand=lerp(hand,[-.31,.68,.23],u);direction=lerp(direction,[-.10,.50,.86],u);pot=lerp(pot,[.36,.60,.19],u*.85);}return {hand,direction:unit(direction),pot};}
// One rigid shaft, two reachable grip targets in body coordinates. The
// same fixed .30 separation is retained through gait, chamber and thrust.
// Horizontal lance frame. All three strike stages share the SAME orientation.
// The legal interval is the intersection of both shoulder reach spheres along
// the shaft, so the drive cannot turn into a downward arc via IK correction.
export function forkAxialFrame(braced=false){
 // The leading grip must stay inside shoulder reach throughout extension.
 const direction=unit(braced?[.966,0,.26]:[.89,0,.456]),center=[0,.64,braced?.148:.11],offset=mul(direction,.15),max=.15+Math.hypot(.125,.015)-.006;
 let lo=-Infinity,hi=Infinity;
 for(let j=0;j<2;j++){const shoulder=[j?.265:-.265,.685,0],v=sub(add(center,mul(offset,j?1:-1)),shoulder),along=dot(v,direction),perp=dot(v,v)-along*along,h=Math.sqrt(Math.max(0,max*max-perp));lo=Math.max(lo,-along-h);hi=Math.min(hi,-along+h);}
 return {direction,center,lo,hi,yaw:-Math.atan2(direction[0],direction[2])};
}
export function forkTwoHandPose(f,t=0,readyPose=null){
 const g=gaitPose(f,t),m=skillMotion(f),fx=f.attackFx;
 const p=fx?.forkThrust&&fx.ttl>0?clamp(1-fx.ttl/(fx.duration||.30)):null,frame=forkAxialFrame(!!readyPose);
 const idle=readyPose||{center:[0,.625+g.rightY*.35,.175+g.rightZ*.18],dir:unit([.87,.46,.18]),lean:g.lean,yaw:g.yaw*.45};
 const axial=x=>({center:add(frame.center,mul(frame.direction,clamp(x,frame.lo,frame.hi))),dir:frame.direction,lean:0,yaw:frame.yaw});
 const back=frame.lo+.009,front=frame.hi-.009,ready=(back+front)*.5;
 const blend=(a,b,u)=>({center:lerp(a.center,b.center,u),dir:unit(lerp(a.dir,b.dir,u)),lean:a.lean+(b.lean-a.lean)*u,yaw:a.yaw+(b.yaw-a.yaw)*u});
 let v=idle,phase='idle',axialLocked=false;
 if(m?.type==='GRILL'){
  const u=ease(Math.min(1,m.p/.105))*ease(Math.min(1,(1-m.p)/.16));
  const shot=axial(ready+.05-.025*Math.sin(m.p*40));axialLocked=u>.9999;v=axialLocked?shot:blend(idle,shot,u);phase='flame';
 }else if(p!==null){
  if(p<.14){v=blend(idle,axial(back),ease(p/.14));phase='chamber';}
  else if(p<.43){v=axial(back+(front-back)*ease((p-.14)/.29));phase='thrust';axialLocked=true;}
  else if(p<.53){v=axial(front);phase='extension';axialLocked=true;}
  else if(p<.85){v=axial(front+(back-front)*ease((p-.53)/.32));phase='recover';axialLocked=true;}
  else{v=blend(axial(back),idle,ease((p-.85)/.15));phase='settle';}
 }
 const d=unit(v.dir),offset=mul(d,.15),center=v.center.slice(),shoulders=[[-.265,.685,0],[.265,.685,0]];
 if(!axialLocked)for(let i=0;i<12;i++)for(let j=0;j<2;j++){
  const sign=j?1:-1,hand=add(center,mul(offset,sign)),delta=sub(hand,shoulders[j]),len=norm(delta),max=.15+Math.hypot(.125,.015)-.004;
  if(len>max){const corrected=add(shoulders[j],mul(delta,max/len));const c=sub(corrected,mul(offset,sign));for(let k=0;k<3;k++)center[k]=c[k];}
 }
 return {right:sub(center,offset),left:add(center,offset),direction:d,lean:v.lean,yaw:v.yaw,phase,axialLocked};
}
export function otherToolPose(f,t=0){
 const g=gaitPose(f,t),m=skillMotion(f),type=f.weapon?.type;
 if(type==='GRILL')return forkTwoHandPose(f,t);
 const u=m?.type==='STEAM'?Math.sin(Math.PI*m.p):0;
 return {right:[-.25,.52+g.rightY*.35+u*.13,.20+u*.05],left:[.25,.52+g.rightY*.35+u*.13,.20+u*.05],lean:g.lean+u*.04,yaw:g.yaw*.4};
}
export function applyArm(T,rig,i,target,pole,toolDirection=null){
 const arm=rig.arms[i],elbow=rig.elbows[i],wrist=rig.grips[i],s=arm.position.toArray(),p=solveArm(s,target,pole,rig.ldProfile?.arm??.15,rig.ldProfile?Math.hypot(rig.ldProfile.fore,.015):Math.hypot(.125,.015));
 const v=a=>new T.Vector3(...a);
 arm.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),v(sub(p.elbow,s)).normalize());
 const relative=v(sub(p.hand,p.elbow)).normalize().applyQuaternion(arm.quaternion.clone().invert());
 elbow.quaternion.setFromUnitVectors(new T.Vector3(0,-(rig.ldProfile?.fore??.125),.015).normalize(),relative);
 const inverse=arm.quaternion.clone().multiply(elbow.quaternion).invert();
 if(toolDirection){const dir=v(toolDirection).normalize(),up=new T.Vector3(0,1,0);const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),dir);wrist.quaternion.copy(inverse.multiply(q));}
 else wrist.quaternion.copy(inverse);
 return p;
}
