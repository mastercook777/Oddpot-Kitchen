// Y4a: presentation only. Real actor and order flags remain authoritative.
import {applyArm} from './three_y3d_pose.js?v=ld01a2-hl3';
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
export function servicePose(action,t,moving=false){
 const speed=action.type==='POT'?3.3:action.type==='GRILL'?3.8:action.type==='STEAM'?2.1:5.2,s=Math.sin(t*speed),c=Math.cos(t*speed),bob=moving?Math.sin(t*10)*.006:0;
 if(action.mode==='carry'&&action.liftPlate){
  const reach=action.serve||0;
  const z=.31+.075*reach,y=.63+bob-.08*reach;
  return {right:[-.24,y,z],left:[.24,y,z],tray:[0,y+.055,z+.11],lean:.038+.15*reach};
 }
 if(action.mode==='carry')return {right:[-.21,.53+bob,.20],left:[.21,.53+bob,.20],tray:[0,.59+bob,.30],lean:.025};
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
 return {update(action,t,moving,tray,targetWorld=null,role='chef',level=1){
  // Reset before every state, so reused actors never retain a previous IK pose.
  for(const g of [...elbows,...grips])g.rotation.set(0,0,0);
  for(const g of Object.values(tools)){g.visible=false;g.scale.set(1,1,1);}
  cloth.visible=false;paper.visible=false;
  body.rotation.y=0;
  if(action.mode==='ambient'){
   const e=action.elapsed||0,q=Math.sin(e*4),k=action.activity;
   head.rotation.y=0;head.rotation.x=0;body.rotation.z=0;body.rotation.x=0;
   const arm=(i,v)=>applyArm(T,model.rig,i,handTarget(i,v),[i?1:-1,-.3,0]);
   if(k==='wipe'||k==='arrange'){cloth.visible=true;body.rotation.x=.16;head.rotation.x=.18;arm(0,[-.20+q*.075,.54,.25]);arm(1,[.24,.51,.15]);}
   else if(k==='prep'){body.rotation.x=.10;head.rotation.x=.14;arm(0,[-.19+q*.035,.55+Math.abs(q)*.035,.19]);arm(1,[.19,.56,.22]);}
   else if(k==='inspect'){paper.visible=true;head.rotation.x=.24;arm(0,[-.16,.57,.22]);arm(1,[.18,.53,.19]);}
   else if(k==='greet'||k==='chat'){const wave=Math.sin(e*5)*.035;head.rotation.x=.04+Math.sin(e*3)*.07;arm(0,[-.29,.67+wave,.12]);arm(1,[.26,.45,.05]);}
   else {head.rotation.x=.07+Math.sin(e*1.3)*.025;arm(0,[-.25,.47,.09]);arm(1,[.25,.47,.09]);}
   return;
  }
  const offset=role==='helper'?1.13:role==='helper2'?2.31:role==='waiter'?.73:0;const phase=t+offset;const pose=servicePose(action,phase,moving);if(!pose){if(!moving&&role!=='chef'){const q=Math.max(0,Math.sin(phase*1.8));head.rotation.y=Math.sin(phase*.95)*.16;applyArm(T,model.rig,0,ldProfile?handTarget(0,[-.27,.49,.05+.035*q]):[-.31,.46,.07+.055*q],[-1,-.3,0]);applyArm(T,model.rig,1,ldProfile?handTarget(1,[.27,.49,.04]):[.30,.46,.04], [1,-.3,0]);}else head.rotation.y=0;return;}head.rotation.y=0;
  body.rotation.x=pose.lean;body.rotation.z=0;
  applyArm(T,model.rig,0,handTarget(0,pose.right),[-1,-.3,0],pose.direction||null);applyArm(T,model.rig,1,handTarget(1,pose.left),[1,-.3,0]);
  if(action.mode==='carry'){
   tray.position.set(...(ldProfile?[0,pose.tray[1]+ldProfile.shoulderY-.685,pose.tray[2]*.80]:pose.tray));
   if(ldProfile)tray.scale.setScalar(Math.max(.68,Math.min(1,ldProfile.shoulder/.23)));
   if(action.liftPlate)tray.scale.setScalar(1.19);
   tray.quaternion.copy(body.quaternion).invert();head.rotation.x=.06+(action.serve||0)*.15;
  }
  else{const tool=tools[action.type]||tools.WOK;tool.visible=true;head.rotation.x=.17;if(targetWorld){model.root.updateMatrixWorld(true);const target=body.worldToLocal(targetWorld.clone());const speed=action.type==='POT'?3.3:action.type==='GRILL'?3.8:action.type==='STEAM'?2.1:5.2;target.x+=Math.sin(phase*speed)*(action.type==='GRILL'?.20:.12);target.z+=Math.cos(phase*speed)*.09;target.y+=action.type==='GRILL'?Math.max(0,Math.cos(phase*speed))*.11:action.type==='STEAM'?.035*Math.sin(phase*speed):0;const hand=applyArm(T,model.rig,0,handTarget(0,pose.right),[-1,-.3,0],pose.direction||null).hand,dir=target.clone().sub(new T.Vector3(...hand)),len=dir.length();if(len>.001){applyArm(T,model.rig,0,handTarget(0,pose.right),[-1,-.3,0],dir.normalize().toArray());const tip=action.type==='STEAM'?.31:action.type==='GRILL'?.55:.62;tool.scale.y=Math.max(.80,Math.min(1.35,len/tip));}}}
 }};
}
