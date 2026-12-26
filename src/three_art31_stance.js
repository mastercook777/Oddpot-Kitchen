// The field chef leans from the hips. Tool grips are given in shoulder space,
// before IK. A live hit or a locked thrust always owns the strike trajectory.
const clamp=x=>Math.max(0,Math.min(1,x));
const ramp=x=>{x=clamp(x);return x*x*(3-2*x);};
const mix=(a,b,w)=>a+(b-a)*w;
const blend=(a,b,w)=>a.map((v,i)=>mix(v,b[i],w));
const arc=a=>Math.atan2(Math.sin(a),Math.cos(a));

export function makeBattleStance(){
 let last,previous,alert=0,shoulderYaw=0;
 let windup=0,opening=1,lastPhase=-1;
 return function stance(f,gait,clock,reduced,skill,attacking,phase,rootYaw){
  const type=f.weapon?.type||'WOK',guard=f.guardTime>0||f.shieldFlash>0;
  const dt=clock-last;
  const reset=previous!==f||!Number.isFinite(dt)||dt<0||dt>.25||reduced;
  const intent=rootYaw+gait.torso;
  const near=f.pos&&f.enemies?.some(e=>e.hp>0&&(e.x-f.pos.x)**2+(e.y-f.pos.y)**2<10.24);
  const winding=clamp(f.hearthStep?.wind||0);
  const ready=guard||winding||near||attacking||skill?1:0;
  alert=reset?ready:mix(alert,ready,1-Math.exp(-dt*(ready?12:4)));
  const lock=attacking||skill||guard||winding>0;
  // Keep turns responsive while easing the shoulder through the yaw seam.
  const lag=reset||lock?0:arc(shoulderYaw-intent)*Math.exp(-dt*21);
  shoulderYaw=intent+lag;
  previous=f;last=clock;

  const r=gait.run,quiet=1-r,t=reduced?0:clock;
  const beat=gait.time*11,step=r*Math.sin(beat),trail=r*Math.sin(beat-.52);
  const follow=r*Math.sin(beat*2-.76),weight=gait.weight;
  const breath=reduced?0:Math.sin(2.25*t)*.83+.17*Math.sin(4.5*t-.5);
  const easy=quiet*(1-alert),look=easy*Math.sin(t*1.41)*Math.pow(Math.max(0,Math.sin(t*.82)),4);
  const swing=reduced?.38:1;
  const spring=step*swing,air=follow*swing;
  const inhale=breath*quiet;
  // Ease into the original contact poses and back to this frame's running
  // grip, even if the player started moving in the middle of an attack.
  // When an enemy is already in range a swing can start from a chambered
  // wrist. A first contact straight from the run starts at the carried tool.
  if(reset){windup=0;lastPhase=-1;}
  if(attacking&&(lastPhase<0||phase<lastPhase))opening=type==='WOK'?1-ramp(windup):1;
  lastPhase=attacking?phase:-1;
  windup=winding;
  const carry=skill?1-ramp(skill.p/.11)*ramp((1-skill.p)/.18):
   attacking?Math.max((1-ramp(phase/.14))*opening,ramp((phase-.59)/.41)):
   1-ramp(winding);
  const settle=quiet*(.026+.015*alert);
  const sway=.022*weight+.009*inhale;
  const load=type==='POT'?-.04:type==='STEAM'?.023:0;
  const lean=(gait.retreat?.072:.207)*r+quiet*(.057+.046*alert)-.012*inhale+load;
  const yaw=(type==='WOK'?-.30:type==='POT'?.18:type==='GRILL'?-.66:-.14)*quiet+
   (type==='WOK'?-.14:type==='GRILL'?-.64:0)*r+spring*(type==='GRILL'?.04:.112);
  const arm=.106*spring+.023*trail*swing;
  const h=.016*inhale+.022*air;
  return {r,lag,alert,guard,look,lean,yaw,carry,settle,sway,inhale,step,trail,air,weight,
   arm,h,bank:gait.bank,heave:gait.heave,reduced,type};
 };
}

// Ready positions expose the utensils and leave the toe line clear. The
// leading lid is a buckler. A pot and basket move far less than the spoon.
export function battleGrip(s){
 const {r,arm,h,alert,step,guard,type}=s;
 if(type==='WOK'){
  const advance=guard?1:alert;
  return {
   hand:[-.349-.058*r,.57+h+.027*r,.188+arm-.155*r],
   direction:[-.424-.286*r+.10*step,.595+.24*advance-.49*r+h,.78+arm*1.54-.40*r],
   shield:[.437,.551+.04*advance+h*.47,.135+.023*advance-.42*arm],
   tilt:-.54+.16*advance-.12*r,roll:-.29+.042*step
  };
 }
 if(type==='POT')return {
  hand:[-.407,.589+h,.135+arm*.81-.048*r],
  direction:[-.55,.46-.27*r+.17*alert+h,.68+arm],
  pot:[.502,.655+.55*h,.065-.42*arm]
 };
 if(type==='GRILL')return {
  center:[0,.601+.40*h,.214-.009*r],
  dir:[.955,.22-.036*r+.32*h,.176+.12*arm],
  yaw:s.yaw,lean:s.lean
 };
 return {height:.55+h*.49,z:.207+.08*arm};
}

export function blendReady(s,base,pose,fields){
 for(const key of fields)base[key]=blend(base[key],pose[key],s.carry);
 return base;
}

// All bones get absolute transforms, including when the same frame is
// presented twice. The gaze counters torso roll and anticipates a turn.
export function battleBody(rig,s,axial){
 const {body,head,scarf,ribbons,pouch,kit,cap}=rig;
 const {r,step,inhale,weight,bank,trail,alert,carry,look,heave,lag}=s;
 const free=s.type==='GRILL'?1:carry;
 if(!axial){
  if(s.type!=='GRILL'){
   body.rotation.x=mix(body.rotation.x,s.lean,free);
   body.rotation.y=mix(body.rotation.y,s.yaw,free);
  }
  const roll=bank-.042*weight+.017*inhale+(s.type==='POT'?.055:0);
  body.rotation.z+=roll*carry;
  body.position.y+=(heave+.015*inhale-s.settle)*carry;
  if(s.reaction){
   const {lean,roll,nod}=s.reaction;
   body.rotation.x+=lean*(s.type==='STEAM'?.19:.32);
   body.rotation.z+=roll*.27;
   head.rotation.x+=.62*nod;
  }
 }
 const balance=axial?0:carry;
 body.position.x=(s.sway+.37*body.rotation.z)*balance;
 body.position.z=-.35*Math.sin(body.rotation.x)*balance;
 const tilt=body.rotation.x;
 head.rotation.x+=(-.163-.85*tilt+.012*inhale-.037*look+.045*alert-.012*s.air);
 head.rotation.y+=-.82*body.rotation.y-.30*lag+.122*look+.024*step;
 head.rotation.z+=-.62*body.rotation.z-.035*look;
 if(!s.reduced){
  if(scarf)scarf.rotation.set(-.08-.64*r+.155*trail+.054*inhale,0,.19*weight-.77*bank);
  if(pouch)pouch.rotation.z=-.14-.165*trail+.80*bank;
  if(ribbons)ribbons.forEach((o,i)=>o.rotation.x=-.035-.43*r+.19*(i?step:trail)-bank);
  if(kit)kit.rotation.z=-.878-.042*trail;
  if(cap)cap.rotation.x=.027*s.air-.01*inhale;
 }else{
  if(kit)kit.rotation.z=-.878;
  if(cap)cap.rotation.x=0;
 }
}

// One unlit mesh for the penumbra beneath the chef and the two much smaller
// contact patches. The sun still supplies the long directional shadow.
export function makeBootContact(T,parent,hero){
 const count=18,stride=count+1;
 const geometry=new T.BufferGeometry(),index=[];
 const xyz=new T.BufferAttribute(new Float32Array(9*stride),3);
 const rgba=new T.BufferAttribute(new Float32Array(12*stride),4);
 const ring=[];
 for(let i=0;i<count;i++){
  const a=i*Math.PI*2/count;
  ring.push([Math.cos(a),Math.sin(a)]);
  for(let j=0;j<3;j++){
   const k=j*stride;
   index.push(k,k+1+(i+1)%count,k+1+i);
  }
 }
 for(let i=0;i<rgba.count;i++)rgba.setXYZW(i,1,1,1,0);
 geometry.setIndex(index);
 geometry.setAttribute('position',xyz);geometry.setAttribute('color',rgba);
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,color:'#2d1a12',depthWrite:false});
 const shade=new T.Mesh(geometry,mat);
 shade.frustumCulled=false;shade.name='chef-foot-contact';parent.add(shade);
 function patch(n,x,z,w,h,opacity){
  const k=n*stride;
  xyz.setXYZ(k,x,.012,z);rgba.setW(k,opacity);
  for(let i=0;i<count;i++)xyz.setXYZ(k+i+1,x+ring[i][0]*w,.012,z+ring[i][1]*h);
 }
 return gait=>{
  shade.visible=!!gait;
  if(!gait)return;
  shade.position.copy(hero.root.position);shade.scale.copy(hero.root.scale);
  shade.rotation.y=hero.root.rotation.y;
  patch(0,0,.04,.55,.415,.35-1.5*gait.heave);
  for(const [i,leg] of hero.rig.legs.entries()){
   const a=leg.rotation.x,v=1-clamp(gait.feet[i].lift/.105);
   patch(i+1,leg.position.x,leg.position.z+.045*Math.cos(a)-.265*Math.sin(a),
    .18,.235,.12+.47*v);
  }
  xyz.needsUpdate=true;rgba.needsUpdate=true;
 };
}
