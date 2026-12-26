// Y4a: presentation only. Real actor and order flags remain authoritative.
import {applyArm} from './three_y3d_pose.js?v=ld01a2-hl7';
export function dinerAction(a,layout,service){
 if(a.plate)return {mode:'carry'};
 if((!service||a.kind==='boarResident'||a.kind==='appraiser')&&a.activity&&!a.walk){
  if(a.activity==='practice'){const station=layout.stoves[a.homeStation];if(station?.unlocked)return {mode:'cook',type:station.type,station,ambient:true};}
  return {mode:'ambient',activity:a.activity,elapsed:a.activityTime||0};
 }
 if(!a.working||!service)return {mode:'idle'};
 const candidates=layout.stoves.filter(p=>p.unlocked&&service.stations?.[p.id]);
 if(!candidates.length)return {mode:'idle'};
 // Workers have canonical assignments even when another stove is nearer.
 const assigned=service.crew?.[a.id];const slot=assigned?.currentStation??assigned?.station;
 const station=candidates.find(p=>p.id===['WOK','POT','CENTER'][slot])||[...candidates].sort((p,q)=>Math.hypot((p.x-a.x)*10,(p.z-a.y)*12)-Math.hypot((q.x-a.x)*10,(q.z-a.y)*12))[0];
 return {mode:'cook',type:station.type,station};
}
export function dishStyle(recipe){
 const ids=recipe?.ids||[],method=recipe?.method;
 return {kind:method==='stew'?'soup':method==='grill'?'skewer':method==='steam'?'steam':'stir',protein:ids.includes('beef')?'beef':ids.includes('chicken')?'chicken':'veg',greens:ids.some(x=>['cabbage','garlic','sky_moss'].includes(x)),spicy:ids.includes('chili')};
}
// Chest-level carry keeps the highest soup and the chef's chin apart.
const chefTrayScale=1.02;
const trayReach=serve=>.245+.006*serve;
export function servicePose(action,t,moving=false){
 const speed=action.type==='POT'?3.3:action.type==='GRILL'?3.8:action.type==='STEAM'?2.1:5.2,s=Math.sin(t*speed),c=Math.cos(t*speed),bob=moving?Math.sin(t*10)*.006:0;
 if(action.mode==='carry'&&action.liftPlate){
  const reach=action.serve||0;
  const z=.198+.017*reach,y=.527+bob-.021*reach;
  return {right:[-.163,y,z],left:[.163,y,z],tray:[0,y+.125,z+trayReach(reach)],lean:-.027+.086*reach};
 }
 if(action.mode==='carry')return {right:[-.21,.599+bob,.20],left:[.21,.599+bob,.20],tray:[0,.693+bob,.377],lean:.025};
 if(action.mode!=='cook')return null;
 switch(action.type){
 case 'POT':return {right:[-.19+s*.055,.66+.012*c,.20+c*.04],left:[.24,.59,.16],direction:[s*.22,-.67,.68+c*.15],lean:.075};
 case 'GRILL':return {right:[-.18+s*.065,.64+Math.max(0,c)*.06,.20+.045*s],left:[.25,.52,.13],direction:[s*.20,-.38,.88],lean:.10};
 case 'STEAM':return {right:[-.16,.64+Math.max(0,s)*.05,.22],left:[.18,.64+Math.max(0,s)*.05,.22],direction:[.1,-.26,.95],lean:.07};
 default:return {right:[-.19+s*.075,.64+Math.max(0,c)*.045,.22],left:[.27,.60,.22],direction:[s*.36,-.46,.81],lean:.11};
 }
}
export function createServiceRig(T,model,rounded){
 const {body,arms,elbows,grips,head,ldProfile}=model.rig;
 const handTarget=(i,v)=>ldProfile?[v[0]*ldProfile.shoulder/.265,v[1]+ldProfile.shoulderY-.685,v[2]*Math.min(1,(ldProfile.arm+ldProfile.fore)/.275)]:v;
 const steel=new T.MeshStandardMaterial({color:'#a3aaa1',metalness:.45,roughness:.49}),wood=new T.MeshStandardMaterial({color:'#8c6041',roughness:.85}),brass=new T.MeshStandardMaterial({color:'#d3aa70',metalness:.25,roughness:.6});
 const group=p=>{const o=new T.Group();p.add(o);return o;};
 function box(p,m,x,y,z,w,h,d){const o=new T.Mesh(rounded(w,h,d,.018),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;}
 function bowl(p,m,x,y,z){const o=new T.Mesh(new T.SphereGeometry(1,16,10),m);o.position.set(x,y,z);o.scale.set(.095,.045,.13);p.add(o);return o;}
 const tools={};for(const k of ['WOK','POT','GRILL','STEAM'])tools[k]=group(grips[0]);
 // These props are purely theatrical and never represent inventory.
 const cloth=group(grips[0]),paper=group(grips[0]),ragMat=new T.MeshStandardMaterial({color:'#d3c7a4',roughness:1}),paperMat=new T.MeshStandardMaterial({color:'#eadab6',roughness:.92});
 box(cloth,ragMat,0,-.018,.015,.16,.047,.13);box(cloth,paperMat,.025,-.045,.02,.12,.026,.09);
 box(paper,wood,0,-.055,.04,.18,.035,.24);box(paper,paperMat,0,-.034,.04,.16,.012,.21);
 for(const k of ['WOK','POT']){const g=tools[k];box(g,wood,0,-.26,0,.045,.60,.045);if(k==='WOK')box(g,steel,0,-.62,0,.15,.19,.04);else bowl(g,steel,0,-.62,0);}
 for(const x of [-.038,.038])box(tools.GRILL,steel,x,-.26,0,.035,.60,.035).rotation.z=x*.65;
 box(tools.GRILL,wood,0,-.07,0,.12,.20,.055);
 box(tools.STEAM,brass,0,-.15,0,.055,.35,.055);box(tools.STEAM,wood,0,-.31,0,.15,.065,.12);
 // A completed hand-off lowers the empty arms over a few frames. A plate
 // remains level, supported by the solved palms for every frame of its life.
 const joints=[body,head,...arms,...elbows,...grips];
 const held=joints.map(j=>j.quaternion.clone());
 const from=joints.map(j=>j.quaternion.clone());
 const support=new T.Vector3();
 let last,mode,started=-1,owner;
 function finish(action,t,calm,id){
  const next=action.mode;
  if(calm||owner!==id||last==null||last>t||t-last>.30)started=-Infinity;
  else if(next!==mode){
   started=t;
   for(let i=0;i<joints.length;i++)from[i].copy(held[i]);
  }
  const u=Math.min(1,(t-started)/(next==='idle'?.155:.13));
  for(let i=0;i<joints.length;i++){
   const q=joints[i].quaternion;
   // A loaded tray or cookware follows an exact IK contact immediately.
   if(u<1&&(next==='idle'||next==='ambient'||i<2))q.slerp(from[i],1-u*u*(3-2*u));
   held[i].copy(q);
  }
  last=t;mode=next;owner=id;
 }
 return {update(action,t,moving,tray,targetWorld=null,role='chef',level=1,calm=false,id=role){
  // Keep the walking chef's fresh elbow swing when clearing old IK poses.
  if(!(action.mode==='idle'&&moving&&role==='chef')){
   for(const g of [...elbows,...grips])g.rotation.set(0,0,0);
  }
  for(const hand of grips)hand.scale.y=1;
  for(const g of Object.values(tools)){g.visible=false;g.scale.set(1,1,1);}
  cloth.visible=false;paper.visible=false;
  if(action.mode!=='idle')body.rotation.y=0;
  if(action.mode==='ambient'){
   const e=calm?0:action.elapsed||0,q=Math.sin(e*4),k=action.activity;
   head.rotation.y=0;head.rotation.x=0;body.rotation.z=0;body.rotation.x=0;
   const arm=(i,v)=>applyArm(T,model.rig,i,handTarget(i,v),[i?1:-1,-.3,0]);
   if(k==='wipe'||k==='arrange'){cloth.visible=true;body.rotation.x=.16;head.rotation.x=.18;arm(0,[-.20+q*.075,.54,.25]);arm(1,[.24,.51,.15]);}
   else if(k==='prep'){body.rotation.x=.10;head.rotation.x=.14;arm(0,[-.19+q*.035,.55+Math.abs(q)*.035,.19]);arm(1,[.19,.56,.22]);}
   else if(k==='inspect'){paper.visible=true;head.rotation.x=.24;arm(0,[-.16,.57,.22]);arm(1,[.18,.53,.19]);}
   else if(k==='greet'||k==='chat'){const wave=Math.sin(e*5)*.035;head.rotation.x=.04+Math.sin(e*3)*.07;arm(0,[-.29,.67+wave,.12]);arm(1,[.26,.45,.05]);}
   else {head.rotation.x=.07+Math.sin(e*1.3)*.025;arm(0,[-.25,.47,.09]);arm(1,[.25,.47,.09]);}
   finish(action,t,calm,id);return;
  }
  const offset=role==='helper'?1.13:role==='helper2'?2.31:role==='waiter'?.73:0;
  const phase=calm?offset:t+offset;
  // Both hands and dish ride the body's footfall. An independent tray
  // oscillator would keep moving even while the chef is blocked.
  const pose=servicePose(action,phase,moving&&!calm&&action.mode!=='carry');
  if(!pose){
   if(!moving&&role!=='chef'){
    const q=Math.max(0,Math.sin(phase*1.8));
    head.rotation.y+=calm?0:Math.sin(phase*.95)*.16;
    applyArm(T,model.rig,0,ldProfile?handTarget(0,[-.27,.49,.05+.035*q]):[-.31,.46,.07+.055*q],[-1,-.3,0]);
    applyArm(T,model.rig,1,ldProfile?handTarget(1,[.27,.49,.04]):[.30,.46,.04],[1,-.3,0]);
   }
   // Answer the table only with empty hands. A raised palm for praise
   // and a small bow for a refused dish, without turning the feet away.
   const r=action.reaction;
   if(r&&!moving){
    const delta=r.watchYaw-model.root.rotation.y;
    const glance=Math.max(-1,Math.min(1,Math.atan2(Math.sin(delta),Math.cos(delta))));
    const joy=r.emotion==='joy',k=r.power;
    const nod=calm?0:Math.sin(Math.min(1,r.age/.92)*2*Math.PI);
    body.rotation.y+=.28*k*glance;
    body.rotation.x+=k*(joy?-.06:.13);
    head.rotation.y+=.56*k*glance;
    head.rotation.x+=k*(joy?-.13+.1*nod:.24+.08*nod);
    head.rotation.z-=k*(joy?.10:.07)*glance;
    if(joy){
     arms[0].rotation.x-=1.14*k;
     arms[0].rotation.z-=.58*k;
     elbows[0].rotation.x-=k*(.68+.29*nod);
    }
   }
   finish(action,t,calm,id);return;
  }
  head.rotation.y*=.74;
  const carrying=action.mode==='carry';
  const speed=action.type==='POT'?3.3:action.type==='GRILL'?3.8:action.type==='STEAM'?2.1:5.2;
  const beat=phase*speed;
  body.rotation.x=pose.lean+(calm||carrying?0:.026*Math.cos(beat-.65));
  body.rotation.z=calm||carrying?0:.025*Math.sin(beat);
  head.rotation.x=action.liftPlate?-.115:carrying?.06+(action.serve||0)*.15:.17;
  if(!calm&&!carrying)head.rotation.y+=.1*Math.sin(beat+.27);
  const right=handTarget(0,pose.right),pole=[-1,-.3,0];
  const a=applyArm(T,model.rig,0,right,pole,pose.direction||null).hand;
  const b=applyArm(T,model.rig,1,handTarget(1,pose.left),[1,-.3,0]).hand;
  finish(action,t,calm,id);
  if(carrying){
   const size=action.liftPlate?chefTrayScale:ldProfile?
    Math.max(.68,Math.min(1,ldProfile.shoulder/.23)):1;
   tray.scale.setScalar(size);
   tray.quaternion.copy(body.quaternion).invert();
   // The wooden tray ends .056 below its centre. Rest that underside on
   // the palm surface, flattening only the broadest paws under its weight.
   const palm=ldProfile?ldProfile.paw*1.09:(model.rig.palmHeight??.095);
   const rise=Math.min(.081*size,palm);
   for(const hand of grips)hand.scale.y=rise/palm;
   support.set(0,.056*size+rise,action.liftPlate?trayReach(action.serve||0):.177*size);
   support.applyQuaternion(tray.quaternion);
   tray.position.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5).add(support);
   return;
  }
  const tool=tools[action.type]||tools.WOK;tool.visible=true;
  if(targetWorld){
   model.root.updateMatrixWorld(true);
   const target=body.worldToLocal(targetWorld.clone());
   target.x+=Math.sin(beat)*(action.type==='GRILL'?.20:.12);
   target.z+=Math.cos(beat)*.09;
   target.y+=action.type==='GRILL'?Math.max(0,Math.cos(beat))*.11:
    action.type==='STEAM'?.035*Math.sin(beat):0;
   // Keep the handle at the near shoulder while turning towards a stove.
   // Extend to the actual contact point only once it is in front of us.
   const enter=Math.min(1,Math.max(0,(target.z-.15)/.41));
   const dir=target.sub(support.set(...a)),len=dir.length();
   if(len>.001){
    dir.normalize().lerp(support.set(...pose.direction),1-enter).normalize();
    applyArm(T,model.rig,0,right,pole,dir.toArray());
    const tip=action.type==='STEAM'?.31:action.type==='GRILL'?.55:.62;
    tool.scale.y=.8+enter*(Math.max(.80,Math.min(1.35,len/tip))-.8);
   }
  }
 }};
}
