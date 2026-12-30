import {oddpotRoomLight,oddpotLightFrame} from './celestial_clock.js?v=cb3-art14b';
import {makeArtGrass,makeArtRock,makeArtShrub} from './three_y5d_landscape.js?v=hl8';
import {makeLD02Weather} from './three_ld02_weather.js?v=cb3-cloud02';
import {planeWood,innJoinery,innFloor} from './three_artisan.js?v=hl8';
import {disposeSceneRenderer} from './ui_foundation_z2ed0.js?v=z2ed0';
import {firstShiftScene,shiftLook,playShiftLook} from './first_shift.js?v=art47';
import {speechOpacity} from './diner_ambience_v077.js?v=art47';
import {z2a2LiveSpeech,z2a2DrawSpeech} from './diner_speech_z2a2.js?v=art47';
import {z2aOrderMark,z2aDrawMark} from './scene_hud_z2a.js?v=z2a3';
import {createRecovery,sharedThree,visibleHost} from './three_y6a_recovery.js?v=art21-r170';
// Y2a read-only 3D renderer. Original game remains the only simulation.
import {pierCablePose,pierCableAnchors,dinerFloor,dinerQueueGuests,dinerGuide,drawHearthPath,hearthTableAnchor,hearthGuestMark,ldWeatherId,ldRainNightFill} from './restaurant_scene_v075.js?v=cb3-cloud02';
import {RECIPES,CUSTOMERS} from './data.js';
import {homeKitchenChatter,ldHomeSpeechPalette,nfSyncCrewMarker} from './home_kitchen_v013j.js?v=cb3-cloud02';
import {roundedFactory} from './three_y1_models.js?v=y1';
import {makeChefY2} from './three_y2b_chef.js?v=z2c12-nf04d4-hl8';
import {ldCrewSpecies,makeLivingCrew} from './three_ld01_crew.js?v=nf05a-hl8';
import {dinerAction,createServiceRig} from './three_y4a_service.js?v=y6-ld01c-nf09-hl8';
import {DINER_TIMING,ldRestaurantGrowth} from './engine.js?v=cb3-cloud02';
import {mealLife} from './three_y6_life.js?v=y6';
import {makeGuestFactory,reviewEmotion} from './three_y6_guests.js?v=cloud01';
import {makeCloudDiner,isCloudDiner,harborFrame,dressCloudSteamer} from './three_cloud_diner.js?v=cb3-cloud02';
import {mealCable,pierTable} from './three_cloud_boathouse.js?v=cb3-cloud02';
import {makePortPerson,portRole,portOutfit} from './three_cloud_people.js?v=cloud01';
import {makeHearthGarden,makeServiceAir} from './three_hearth_diner.js?v=hl8';
import {makeDishFactory} from './three_y6_dishes.js?v=y6';

export function y2Eligible(s){return (s?.activeWorld!=='cloud'||isCloudDiner(s))&&(['forecast','menu','prep','report','upgrade'].includes(s?.phase)&&(!s.service||['report','upgrade'].includes(s.phase))||s?.phase==='service'&&!!s.service?.walkable);}
export function y2Layout(s){
 const g=dinerFloor(s),v=s.service,slots=v?.kitchenSnapshot||s.kitchen?.slots||[];
 const n=v?v.kitchenSnapshot?.length||2:s.kitchen?.thirdUnlocked?3:2;
 return {tables:g.tables.map((p,i)=>({id:i,x:p.x,z:p.y})),stoves:[g.stoveLeft,g.stoveRight,g.reservedStove].map((p,i)=>({id:['WOK','POT','CENTER'][i],x:p.x,z:p.y,unlocked:i<n,type:slots[i]?.type||(i===1?'POT':'WOK'),level:slots[i]?.level||1})),floor:g};
}
export const dinerWorldX=x=>x*10;
export const dinerWorldZ=z=>z<=.428?z*12:.428*12+(z-.428)*16;
const wx=dinerWorldX,wz=dinerWorldZ;
// A glance belongs to the actor at this table, never to an old pooled
// occupant. Delivery, refusal and review times come from the service clock.
export function dinerResponse(a,actors,t,calm=false){
 const gaze=b=>Math.atan2(wx(b.x)-wx(a.x),wz(b.y)-wz(a.y));
 const o=a.order;
 if(o){
  if(!a.seat)return null;
  const carrying=o.status==='carried',delivering=o.status==='delivering';
  const serving=carrying||delivering||o.status==='flying';
  const tea=t-o.hearthTea?.t;
  const review=o.status==='review'&&t>=o.reviewAt;
  if(!serving&&!review&&!(tea>=0&&tea<1.48))return null;
  const role=delivering?o.deliveryRole||'waiter':
   carrying||tea>=0&&tea<1.48?'hero':o.deliveryMode;
  const host=actors.find(x=>x.id===role);
  if(!host)return null;
  const age=t-(serving?(o.carriedAt??o.deliveryAt??o.flightAt):review?o.reviewAt:o.hearthTea.t);
  return {watchYaw:gaze(host),power:calm?.55:Number.isFinite(age)?Math.min(1,Math.max(0,age*5)):1};
 }
 if(a.working||a.plate||a.walk||a.activity||a.kind==='appraiser')return null;
 let target=null,best=Infinity;
 for(const b of actors){
  const order=b.order;
  if(!order)continue;
  const reviewing=order.status==='review',refused=order.status==='left'||order.status==='rejected';
  if(!reviewing&&!refused)continue;
  const age=t-(reviewing?order.reviewAt:order.leftAt);
  if(!(age>=0&&age<1.85))continue;
  const dist=Math.hypot(wx(b.x)-wx(a.x),wz(b.y)-wz(a.y));
  const own=reviewing&&order.deliveryMode===a.id;
  if(!own&&dist>3.25)continue;
  const score=dist+(own?0:10);
  if(score>=best)continue;
  const verdict=reviewing?reviewEmotion(order):'sad';
  if(verdict==='neutral')continue;
  best=score;
  target={watchYaw:gaze(b),emotion:verdict==='joy'?'joy':'sad',age,
   power:calm?.58:Math.min(1,age*4,(1.85-age)*3)};
 }
 return target;
}
// A seated face can be less than 15 px tall in the full-room view. Echo
// the speaker's actual expression on the edge of their existing review.
const speakerRadius=13,speakerArea=(speakerRadius*2)**2;
export function speakerSeat(p,dialogue,anchors,w,h){
 const r=speakerRadius;
 for(const y of [p.y+p.height*.5,p.y+3])for(const side of [-1,1]){
  if(y-r<36||y+r>h-48)continue;
  const x=side<0?p.x-r+3:p.x+p.width+r-3;
  if(x-r<4||x+r>w-4||Math.hypot(p.baseX-x,p.baseY-y)<r+6)continue;
  if(dialogue.some(other=>p!==other&&x>other.x-3*r&&x<other.x+other.width+3*r&&
   y>other.y-r-3&&y<other.y+other.height+r+3))continue;
  if(anchors.some(a=>Math.abs(a.x-x)<r+Math.max(12,a.width/2)&&
   y>a.y-25-r&&y<a.y+a.height+r))continue;
  return {x,y};
 }
 return null;
}

function speakerPortrait(c,at,kind,mood,opacity,tint){
 const ink='#432920',rim='#f2ce8a',slime=kind==='regular',ghost=kind==='critic';
 const miner=kind==='adventurer',deer=kind==='gardener';
 const joy=mood==='joy',angry=mood==='cross',sad=mood==='sad';
 c.save();
 c.globalAlpha=opacity;c.translate(at.x,at.y);
 c.lineCap='round';c.lineJoin='round';
 const oval=(x,y,w,h,color)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
 };
 const arc=(x,y,cx,cy,x1,y1,color,size)=>{
  c.strokeStyle=color;c.lineWidth=size;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,x1,y1);c.stroke();
 };
 oval(0,0,13,13,ink);oval(0,0,12,12,rim);oval(0,0,11,11,'#564333');
 const skin=kind==='cloud_weaver'?'#cb926d':kind==='cloud_docker'?'#a85e45':slime?'#71d3ac':ghost?'#c1d9db':deer?'#dc9662':'#ffc48a';
 oval(0,1,slime?10:9,9,skin);
 if(kind==='cloud_docker'){
  oval(0,-5.5,10,4.4,'#536083');oval(0,-5,1.4,1.5,rim);
  oval(0,4,7,2.5,'#e6b377');for(const k of [-1,1])oval(k*4,6,1,2.8,'#fff7ca');
 }else if(kind==='cloud_weaver'){
  for(let k=-2;k<=2;k++)oval(3.8*k,-5.7+Math.abs(k),2.9,3.6,'#ffefc0');
  oval(0,-7.7,6,2.8,'#b2c5d9');oval(0,-10.4,1.7,1.7,'#fff2ca');
 }else if(slime){
  oval(-4,-5,2,1,'#d4f9d2');
 }else if(kind==='family'){
  oval(0,-5.5,10,5,tint||'#da5440');oval(-3,-7,2,1.5,'#ffdbab');oval(4,-5,2,1.4,'#ffdbab');
 }else if(miner){
  oval(0,-5.7,9.6,4.2,'#818b7c');arc(0,-9,0,-6,0,-3,'#f3b35e',2.5);
  oval(0,6,8,4.8,tint||'#b57248');
 }else if(ghost){
  for(const k of [-1,1]){c.strokeStyle='#966931';c.lineWidth=1.15;
   c.beginPath();c.arc(k*4,.65,3.67,0,Math.PI*2);c.stroke();}
 }else if(deer){
  for(const k of [-1,1])arc(k*4,-5,k*7,-6,k*6,-9,'#fae1b6',2.4);
  oval(0,6,6,4,'#ffe8ac');
 }else{
  oval(0,-5.5,10,4.4,'#555383');oval(4,-6.5,2.2,2.3,'#ffd752');
 }
 for(const k of [-1,1]){
  const x=4*k;
  if(joy)arc(x-1.7,1.5,x,-1.8,x+1.7,1.5,ink,1.65);
  else{
   oval(x,.8,1.2,1.65,ink);
   if(angry||sad)arc(x-k*1.8,angry?0:-2.4,x,-1.45,x+k*1.8,angry?-2.4:0,ink,1.5);
  }
  if(!ghost&&!miner)oval(6.6*k,4,1.5,.8,slime?'#f89a73':'#df7854');
 }
 arc(-2.9,joy?4.6:6,0,joy?9:sad||angry?2.9:6,2.9,joy?4.6:6,ink,1.55);
 c.restore();
}
 // Shared management close-up: identical orthographic scale and pitch.
 export function y2CameraFrame(phase,w,h,layout,growthView='kitchen'){
  const aspect=Math.max(.1,w/Math.max(1,h));
  // Center the complete porch-to-roof bounds within the shared preparation viewport.
  // A narrower minimum vertical span restores the noon width on short mobile screens.
  if(phase==='scene-first')return {view:'restaurant',half:Math.max(5.65/aspect,7.65),aspect,position:[5,23,24.25],target:[5,0,7.95]};
  if(['prep','report','upgrade'].includes(phase)){
   const tableView=phase==='upgrade'&&growthView==='tables';
   const z=tableView?(Math.min(...layout.tables.map(p=>wz(p.z)))+Math.max(...layout.tables.map(p=>wz(p.z))))/2:4.2;
   return {view:tableView?'growth-tables':phase==='upgrade'?'growth-preview':phase==='report'?'report-preview':'kitchen-preview',half:Math.max(5.6/aspect,3.65),aspect,position:[5,15,tableView?z+11.8:16],target:[5,0,z]};
  }
  return {view:'restaurant',half:Math.max(5.65/aspect,8.35),aspect,position:[5,23,25],target:[5,0,8.7]};
 }
// ART11: opt-in, fixed heading, same real scene and interaction projection.
export const Y2_CAMERA_LAB_REVISION='cb3-art14a-diner';
export const Y2_CAMERA_PROFILES=Object.freeze({
 a:Object.freeze({label:'A · 55° 正交（原版）',pitch:54.7}),
 b:Object.freeze({label:'B · 50° 正交',pitch:50}),
 c:Object.freeze({label:'C · 45° 正交',pitch:45}),
 d:Object.freeze({label:'D · 50° 弱透视',pitch:50,fov:22})
});
const labParam=new URLSearchParams(globalThis.location?.search||'').get('cameraLab');
const validProfile=id=>Object.prototype.hasOwnProperty.call(Y2_CAMERA_PROFILES,id);
const labEnabled=labParam==='1'||validProfile(labParam);
let labChoice=validProfile(labParam)?labParam:'a';
export function y2CameraExperiment(frame,id){
 if(frame.view!=='restaurant'||!validProfile(id)||id==='a')return frame;
 const profile=Y2_CAMERA_PROFILES[id],p=profile.pitch*Math.PI/180,si=Math.sin(p),co=Math.cos(p);
 const [x,y,z]=frame.target;
 let distance=Math.hypot(frame.position[1]-y,frame.position[2]-z);
 if(profile.fov){
  const tangent=Math.tan(profile.fov*Math.PI/360);
  distance=frame.half/tangent;
  // Fit the actual outer shell: floor/porch corners and the rear roof beam.
  // Margin is in normalized device coordinates, not a change to world size.
  for(const xx of [-.225,10.225])for(const [yy,zz] of [[-.36,1.0],[-.36,16.8],[0,16.8],[3.18,.98],[3.18,1.65]]){
   const dy=yy-y,dz=zz-z,depth=dy*si+dz*co,vertical=dy*co-dz*si;
   distance=Math.max(distance,depth+Math.abs(xx-x)/(tangent*frame.aspect*.97),depth+Math.abs(vertical)/(tangent*.97));
  }
 }
 return {...frame,position:[x,y+distance*si,z+distance*co],cameraProfile:id,projection:profile.fov?'perspective':'orthographic',fov:profile.fov||null};
}
// ART12: stable full-room framing, only the actual play envelope is mandatory.
export function y2Art12Envelope(layout){
 const g=layout.floor,points=[];
 const add=(x,z,y)=>points.push([wx(x),y,wz(z)]);
 for(const x of [g.margin.left,g.margin.right])for(const z of [g.margin.top,g.margin.bottom])for(const y of [0,1.82])add(x,z,y);
 for(const p of layout.tables)for(const x of [p.x-.155,p.x+.155])for(const z of [p.z-.065,p.z+.065])for(const y of [0,2.02])add(x,z,y);
 for(const p of layout.stoves)for(const x of [p.x-.085,p.x+.085])for(const y of [0,2.03])add(x,p.z,y);
 for(const x of [.12,.88])for(const z of [1.015,1.08])for(const y of [0,1.92])add(x,z,y);
 for(const x of [.30,.50,.70])for(const y of [0,1.36])add(x,1.02,y);
 // Rear beam is structural; porch sides and exterior landscape may bleed.
 points.push([0,3.18,1.30],[10,3.18,1.30]);
 return points;
}
export function y2Art12Camera(frame,layout){
 if(frame.view!=='restaurant')return frame;
 const p=50*Math.PI/180,si=Math.sin(p),co=Math.cos(p),tangent=Math.tan(22*Math.PI/360);
 const target=[5,0,8.35], [x,y,z]=target;
 let distance=frame.half*.94/tangent,limiter='base';
 for(const [xx,yy,zz] of y2Art12Envelope(layout)){
  const dy=yy-y,dz=zz-z,depth=dy*si+dz*co,vertical=dy*co-dz*si;
  const horizontalFit=depth+Math.abs(xx-x)/(tangent*frame.aspect*.92);
  const verticalFit=depth+Math.abs(vertical)/(tangent*.90);
  if(horizontalFit>distance){distance=horizontalFit;limiter='horizontal';}
  if(verticalFit>distance){distance=verticalFit;limiter='vertical';}
 }
 // ART13A: preserve D heading and the play envelope, but also fit the near meadow.
 // The visible strip must accommodate plants outside the physical side wall.
 for(const xx of [-.94,10.94]){
  const yy=.42,zz=6.1,depth=(yy-y)*si+(zz-z)*co;
  const fit=depth+Math.abs(xx-x)/(tangent*frame.aspect*.94);
  if(fit>distance){distance=fit;limiter='meadow';}
 }
 return {...frame,target,position:[x,y+distance*si,z+distance*co],cameraProfile:'d',projection:'perspective',fov:22,art12Limiter:limiter};
}
// Primary foliage lies immediately outside the foundation, not in the distant meadow.
export const ART13A_NEAR_POCKETS=Object.freeze([[-.83,2.65,.28,.69],[-.83,5.45,.28,.76],[-.85,8.0,.28,.75],[10.83,3.2,.28,.72],[10.83,5.95,.28,.76],[10.85,8.6,.28,.75]]);
export function art13aFireflyPositions(){
 return Array.from({length:16},(_,i)=>{
  const [x,z]=ART13A_NEAR_POCKETS[i%ART13A_NEAR_POCKETS.length],a=i*2.399;
  return [x+.11*Math.cos(a),.38+.23*(.5+.5*Math.sin(i*1.7)),z+.38*Math.sin(a)];
 }).flat();
}
function makeCameraLab(){
 if(!labEnabled)return null;
 const panel=document.createElement('div');
 Object.assign(panel.style,{position:'fixed',top:'calc(env(safe-area-inset-top, 0px) + 4px)',left:'50%',transform:'translateX(-50%)',zIndex:'120',background:'#26382fee',padding:'3px 5px',border:'1px solid #c6ad77',borderRadius:'7px',font:'11px system-ui',color:'#fff0d0',display:'flex',alignItems:'center',gap:'5px',whiteSpace:'nowrap'});
 panel.dataset.art11CameraLab='1';
 const title=document.createElement('span');title.textContent='ART11 镜头';
 const select=document.createElement('select');select.setAttribute('aria-label','ART11 餐厅镜头对照');select.dataset.art11CameraSelect='1';
 Object.assign(select.style,{font:'13px system-ui',color:'#fff0d0',background:'#293d33',border:'1px solid #c6ad77',borderRadius:'4px',minHeight:'32px',maxWidth:'180px'});
 for(const [id,p] of Object.entries(Y2_CAMERA_PROFILES)){const o=document.createElement('option');o.value=id;o.textContent=p.label;select.append(o);}
 select.value=labChoice;select.addEventListener('change',()=>{if(validProfile(select.value))labChoice=select.value;});
 panel.append(title,select);document.body.append(panel);
 return {panel,select,update(frame){panel.style.display=frame.view==='restaurant'?'flex':'none';select.value=labChoice;},dispose(){panel.remove();}};
}
 export function y2ApplyCamera(camera,frame){
  camera.position.set(...frame.position);camera.lookAt(...frame.target);
  if(camera.isPerspectiveCamera){camera.fov=frame.fov;camera.aspect=frame.aspect;}
  else{camera.left=-frame.half*frame.aspect;camera.right=frame.half*frame.aspect;camera.top=frame.half;camera.bottom=-frame.half;}
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 }

export function dinerVisibleActors(s,t,actors){const v=s.service;if(!v)return actors;const queued=dinerQueueGuests(s,v.time),outside=queued.slice(0,10).map((o,i)=>({id:o.id,kind:o.segment,x:.18+(i%5)*.16,y:1.015+Math.floor(i/5)*.065,order:o,waiting:true,walk:false}));return [...actors,...outside];}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const activeOrders=new Set(['queued','cooking','pickup','carried','delivering','flying','ordering']);
let instance=null,entered=false;const recovery=createRecovery();
const y2bHotspots=['stock','book','bento','crew','door'];
export function y2bHotspotPosition(x,y,w,h){return {x:clamp(x,Math.min(36,w/2),Math.max(w-36,w/2)),y:clamp(y,Math.min(24,h/2),Math.max(h-24,h/2))};}
function resetHotspots(){for(const k of y2bHotspots)for(const el of document.querySelectorAll('.v016-'+k+'[data-y2b-anchor]')){el.style.removeProperty('left');el.style.removeProperty('top');el.style.removeProperty('bottom');el.style.removeProperty('transform');delete el.dataset.y2bAnchor;}}
function state(v){document.documentElement.dataset.oddpot3d=v;}
function release(){if(instance){const old=instance;instance=null;old.dispose();}resetHotspots();}
function leave(){if(!entered&&!instance)return;entered=false;release();recovery.reset();state('idle');}
function fail(error){recovery.fail();release();console.warn('Oddpot 3D fallback',error);state('fallback');globalThis.__oddpotBuild?.sceneErrors&&(globalThis.__oddpotBuild.sceneErrors.diner=String(error));}
export function enableY2(){
 state('idle');
 globalThis.__oddpotY2Renderer={leave,
 // The title aperture and the first morning use the gameplay room. Nothing
 // from this preview is sent to the simulation or the hotspot projector.
 morning(canvas,s,shoot){
  const lib=sharedThree.value;
  if(isCloudDiner(s)||labEnabled||!lib||!s?.cb3Trial||s.phase!=='forecast'||!y2Eligible(s)||!recovery.canTry())return false;
  try{
   if(instance?.harbor)release();
   if(!instance)instance=createDiner(lib);
   if(!instance.framed()){
    const backing=document.createElement('canvas');
    document.createElement('div').append(backing);
    instance.draw(backing,{...s,z2ed1FullRoom:true},0,canvas.clientWidth,canvas.clientHeight,[],true);
   }
   const drawn=instance.morning(shoot);
   // The opening uses this very renderer at the counter until the wide
   // gameplay view returns. Only a completed room shot can signal readiness.
   if(drawn&&canvas.isConnected&&canvas.id==='storybook-scene'){
    entered=true;recovery.success();state('active');
   }
   return drawn;
  }catch(e){fail(e);return false}
 },
 retry(){release();recovery.reset();sharedThree.reset();state('idle');},draw(canvas,s,t,w,h,actorsFn){
  // Keep the preview independent of an ended service, even with a cached caller.
  if(['report','upgrade'].includes(s?.phase)&&s.service)s={...s,service:null};
  if(!y2Eligible(s)){leave();return false;}entered=true;
  if(!visibleHost(canvas)||!recovery.canTry())return false;
  const lib=sharedThree.value;if(!lib){sharedThree.tryLoad();state(sharedThree.exhausted?'fallback':'loading');return false;}
  try{
   const harbor=isCloudDiner(s);
   if(instance&&instance.harbor!==harbor)release();
   if(!instance)instance=createDiner(lib,null,harbor);
   instance.draw(canvas,s,t,w,h,dinerVisibleActors(s,t,actorsFn(s,t)));recovery.success();return true;
  }catch(e){fail(e);return false;}
 }};
}
// Visible physical keepsakes: wall/counter-mounted, no navigation or economy mutations.
export function makeLDGrowthDisplay(T){
 const root=new T.Group();root.name='ld04bc-earned-growth';
 const m=(color,metalness=0)=>new T.MeshStandardMaterial({color,roughness:.65,metalness});
 const wood=m('#69462f'),gold=m('#e2b55c',.35),cream=m('#f0d5a0'),teal=m('#387e79'),red=m('#b45e45'),leaf=m('#588b45'),pink=m('#e88e91'),blue=m('#78c7c0'),violet=m('#9273ac'),gray=m('#76858a');
 const parts={};
 function group(id,x,y,z){const g=new T.Group();g.name='ld04bc-'+id;g.position.set(x,y,z);root.add(g);parts[id]=g;g.visible=false;return g;}
 function mesh(p,geo,mat,x,y,z){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
 const box=(p,x,y,z,w,h,d,mat)=>mesh(p,new T.BoxGeometry(w,h,d),mat,x,y,z);
 const ball=(p,x,y,z,r,mat)=>mesh(p,new T.SphereGeometry(r,12,8),mat,x,y,z);
 const pot=(p,x,y,z,a,b,h,mat)=>mesh(p,new T.CylinderGeometry(a,b,h,12),mat,x,y,z);
 const star=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.105:.23,x=Math.cos(a)*r,y=Math.sin(a)*r;i?star.lineTo(x,y):star.moveTo(x,y);}star.closePath();
 for(let n=1;n<=3;n++){const p=group('star'+n,5+(n-2)*.62,2.86,1.78);box(p,0,0,0,.56,.56,.10,wood);box(p,0,0,.055,.51,.51,.035,gold);box(p,0,0,.077,.45,.45,.025,teal);mesh(p,new T.ExtrudeGeometry(star,{depth:.055,bevelEnabled:true,bevelSize:.015,bevelThickness:.012,bevelSegments:1,steps:1}),gold,0,0,.09);}
 const shelf=group('shelf',7.45,1.455,1.90);box(shelf,0,0,0,2.35,.13,.48,wood);for(const x of [-.93,.93])box(shelf,x,-.16,-.12,.13,.32,.24,wood);
 const spore=group('spore_king',6.63,1.52,1.92);pot(spore,0,.04,0,.17,.19,.08,wood);pot(spore,0,.19,0,.06,.10,.27,cream);const cap=ball(spore,0,.35,0,.19,violet);cap.scale.y=.58;for(const x of [-.10,.10])ball(spore,x,.40,.07,.03,cream);
 const ember=group('ember_king',7.18,1.52,1.92);pot(ember,0,.04,0,.17,.19,.08,wood);mesh(ember,new T.OctahedronGeometry(.24),red,0,.28,0).scale.set(.78,1.25,.78);mesh(ember,new T.OctahedronGeometry(.10),gold,.10,.22,.09);
 const boro=group('miner_boro',7.65,1.52,1.92);pot(boro,0,.04,0,.14,.16,.08,wood);mesh(boro,new T.DodecahedronGeometry(.17),gray,0,.19,0);mesh(boro,new T.OctahedronGeometry(.08),gold,.06,.25,.08);
 const ami=group('mushroom_ami',8.08,1.52,1.92);pot(ami,0,.12,0,.055,.08,.22,cream);ball(ami,0,.26,0,.14,red).scale.y=.62;ball(ami,-.045,.30,.08,.03,cream);
 const popo=group('slime_popo',8.50,1.52,1.92);ball(popo,0,.14,0,.15,blue).scale.y=.85;for(const x of [-.055,.055])ball(popo,x,.16,.13,.022,wood);
 const flowers=group('flowers',4.23,.98,1.72);pot(flowers,0,.12,0,.15,.11,.24,red);for(let i=0;i<5;i++){const x=Math.cos(i*2.4)*.12,z=Math.sin(i*2.4)*.11;box(flowers,x,.33,z,.035,.27,.035,leaf);ball(flowers,x,.49,z,.075,i%2?pink:cream);}
 const lantern=group('lantern',6.12,2.68,1.86);box(lantern,0,.19,0,.07,.24,.07,wood);box(lantern,0,0,0,.24,.29,.20,gold);box(lantern,0,0,.11,.15,.19,.02,cream);box(lantern,0,-.17,0,.30,.06,.27,wood);
 const keepsakes=['spore_king','ember_king','miner_boro','mushroom_ami','slime_popo'];
 return {root,parts,update(s){const owned=new Set(ldRestaurantGrowth(s).filter(r=>r.owned).map(r=>r.id));for(const [id,g] of Object.entries(parts))g.visible=id==='shelf'?keepsakes.some(k=>owned.has(k)):owned.has(id);return [...owned];}};
}
// A story can run on the report, during preparations or in a standalone
// replay. Use the same room factory without touching the live service or HUD.
export function makeStoryDiner(T,onLoss){
 const room=createDiner(T,{onLoss}),back=document.createElement('canvas');
 document.createElement('div').append(back);
 let previous;
 return {
  show(canvas,state,night,shoot){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   const key=[w,h,night,state.day].join('/');
   if(key!==previous){
    const preview={...state,cb3Trial:true,z2ed1FullRoom:true,phase:night?'report':'forecast',service:null};
    room.draw(back,preview,0,w,h,[],true);
    previous=key;
   }
   return room.storyView(shoot);
  },
  dispose:()=>room.dispose()
 };
}
function createDiner(T,story,harbor=false){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 const element=renderer.domElement;Object.assign(element.style,{position:'absolute',inset:'0',width:'100%',height:'100%',zIndex:'0',pointerEvents:'none'});
 let disposed=false;element.setAttribute('aria-hidden','true');element.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!disposed)(story?.onLoss||fail)(new Error('WebGL context lost'));});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 const scene=new T.Scene();scene.background=new T.Color('#343b36');
 const orthoCamera=new T.OrthographicCamera(-6,6,7,-7,.1,60);let camera=orthoCamera,perspectiveCamera=null;camera.position.set(5,23,25);camera.lookAt(5,0,8.7);
 const rounded=roundedFactory(T),mat=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const wood=mat('#986744',.78),top=mat('#d4aa75',.69),dark=mat('#624330',.88),mortar=mat('#79685b'),stone=mat('#aaa08b',.92),brass=mat('#d0a66b',.38,.46),iron=mat('#435951',.48,.38),cream=mat('#f1dfb8'),teal=mat('#47766a',.75),red=mat('#b55e4d'),green=mat('#728e57'),blue=mat('#628a9b'),violet=mat('#ad92c2');
 const sphere=new T.SphereGeometry(1,16,12),boxCache=new Map(),cylCache=new Map();
 function mesh(p,g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
 function group(p,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);p.add(o);return o;}
 function box(p,x,y,z,w,h,d,m,soft=0){const k=[w,h,d].join(':');if(!boxCache.has(k))boxCache.set(k,new T.BoxGeometry(w,h,d));return mesh(p,soft?rounded(w,h,d,soft):boxCache.get(k),m,x,y,z);}
 function cyl(p,x,y,z,a,b,h,m,n=20){const k=[a,b,h,n].join(':');if(!cylCache.has(k))cylCache.set(k,new T.CylinderGeometry(a,b,h,n));return mesh(p,cylCache.get(k),m,x,y,z);}
 function ball(p,x,y,z,a,b,c,m){const o=mesh(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o;}
 // ART10: hand-authored variation is stable by furniture identity, never by frame.
 const fabric=[mat('#9d5548'),mat('#63806b'),mat('#b78c54'),mat('#72868f')],plaster=mat('#e1cfab',.96),linen=mat('#e7d7b5',.98),terracotta=mat('#ad6747',.91);
 const tableStyles=[{color:0,width:.39,offset:0,angle:0,accent:'vase'},{color:1,width:.45,offset:.035,angle:.024,accent:'bowl'},{color:2,width:.32,offset:-.045,angle:.045,accent:'none'},{color:3,width:.42,offset:.018,angle:-.028,accent:'vase'}];
 // A continuous cloth follows the tabletop and droops over the far edge. No gameplay footprint.
 function runner(p,style){
  const pos=[],uv=[],idx=[],rows=[[.53,.852], [.22,.854],[-.10,.853],[-.40,.854],[-.55,.846],[-.577,.80],[-.589,.725]];
  for(let j=0;j<rows.length;j++){const [z,y]=rows[j];for(let k=0;k<=4;k++){const u=k/4,x=(u-.5)*style.width+style.offset+(style.color===0?.003:.012)*Math.sin(j*.95+k*1.2),wave=.004*Math.sin(k*2+j*.8)+(j>4?.009*Math.sin(k*2):0);pos.push(x,y+wave,z);uv.push(u,j/(rows.length-1));if(j&&k){const a=j*5+k;idx.push(a-6,a-1,a,a-6,a,a-5);}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=fabric[style.color].clone();m.side=T.DoubleSide;const o=mesh(p,g,m,0,0,0);o.name='art10-cloth';o.rotation.y=style.angle;o.castShadow=false;return o;
 }
 const pier=harbor?makeCloudDiner(T,scene):null;
 const dishes=makeDishFactory(T,rounded,RECIPES),guestFactory=makeGuestFactory(T,rounded,pier?kind=>portOutfit(pier.artist,kind):null);
 const plate=(p,x,y,z)=>dishes.create(p,x,y,z);
 let cableRig=null;
 // Real 10x12 floor: same x/z normalization for all furniture and actors.
 if(!harbor)box(scene,5,-.22,7.90,10.45,.44,13.6,mortar,.1);
 // Static kitchen shell: identical bounds and shadows, batched by geometry/material.
 // No per-frame allocations or additional dynamic light sources.
 const staticBatches=new Map();
 function staticBox(x,y,z,w,h,d,m){const key=[w.toFixed(5),h,d,m.uuid].join(':');let b=staticBatches.get(key);if(!b){b={w,h,d,m,points:[]};staticBatches.set(key,b);}b.points.push([x,y,z]);}
 const woods=['#ac8059','#bb9168','#a57852','#bd9266'].map(c=>mat(c));
 const tiles=(harbor?['#77aca2','#8fbeb0','#acccc0']:['#8d9381','#a3a38d','#959780']).map(c=>mat(c,.92));
 if(!harbor)for(let j=0;j<23;j++)for(let i=0;i<7;i++){const a=Math.max(0,i*1.6-(j%2)*.8),b=Math.min(10,i*1.6-(j%2)*.8+1.6);if(b>a+.025)staticBox((a+b)/2,.02,1.35+j*.58,b-a-.018,.035,.56,woods[((i*13+j*7+i*j*3+j*j)%11)%4]);}
 if(!harbor)for(let j=0;j<5;j++)for(let i=0;i<14;i++)staticBox(i*.714+.357,.05,1.6+j*.66,.69,.04,.64,tiles[(i+j*2)%3]);
 // ART13: both wall skins have an actual opening behind the window frame.
 function windowWall(parent,z,depth,width,height,material){
  const half=.92,low=.94,high=2.57,side=(width-2*half)/2;
  for(const sign of [-1,1])box(parent,5+sign*(half+side/2),height/2,z,side,height,depth,material);
  box(parent,5,low/2,z,2*half,low,depth,material);
  box(parent,5,(high+height)/2,z,2*half,height-high,depth,material);
 }
 if(!harbor)windowWall(scene,1.20,.35,10.35,3.04,mortar);
 const wallStones=['#b1a58f','#a59b87','#bcb099'].map(c=>mat(c,.93));
 if(!harbor)for(let j=0;j<7;j++)for(let i=0;i<15;i++){let x=i*.67+.33;if(x<4.12||x>5.9||j<2||j>5)staticBox(x,j*.43+.21,1.40,.64,.40,.14,wallStones[(i*2+j)%3]);}
 const shellMatrix=new T.Matrix4();
 for(const b of staticBatches.values()){const o=new T.InstancedMesh(new T.BoxGeometry(b.w,b.h,b.d),b.m,b.points.length);o.name='nf11-static-shell';b.points.forEach(([x,y,z],i)=>o.setMatrixAt(i,shellMatrix.makeTranslation(x,y,z)));o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.castShadow=true;o.receiveShadow=true;scene.add(o);}
 element.dataset.nf11ShellBatches=String(staticBatches.size);element.dataset.nf11ShellInstances=String([...staticBatches.values()].reduce((n,b)=>n+b.points.length,0));
 if(!harbor){
 for(const x of [0,10]){box(scene,x,1.52,1.4,.25,3.04,.45,dark,.03);box(scene,x,.19,7.95,.28,.38,13.1,stone,.04);}
 box(scene,5,3.05,1.30,10.45,.22,.44,wood,.04);
 // Open casement, no opaque decorative pane.
 for(const x of [4.09,5,5.91])box(scene,x,1.78,1.56,.11,1.60,.14,dark,.02);for(const y of [1.0,1.78,2.56])box(scene,5,y,1.56,1.9,.13,.17,dark,.025);box(scene,5,.92,1.62,2,.12,.42,top,.03);
 for(const x of [3.4,6.6]){box(scene,x,1.53,1.48,.15,2.95,.28,wood,.03);}
 // Cream plaster over the upper masonry: retain the existing batched structure and low stone skirt.
 for(const [x,w] of [[2.08,4.16],[7.96,4.08]])box(scene,x,2.13,1.51,w,1.78,.13,plaster,.04);
 box(scene,5,2.79,1.51,1.82,.43,.13,plaster,.025);
 for(const x of [.22,3.40,6.60,9.78]){box(scene,x,2.12,1.64,.16,1.80,.13,dark,.045);box(scene,x,1.24,1.57,.22,.14,.19,wood,.028);}
 for(const x of [2.08,7.92])box(scene,x,1.24,1.58,4.02,.12,.14,wood,.03);
 }
 // One asymmetrical hanging cloth by the pantry, not mirrored on the other side.
 const towel=group(scene,2.91,1.77,1.76);box(towel,0,.17,0,.31,.045,.06,wood,.015);
 const towelGeo=new T.PlaneGeometry(.27,.46,5,5),tv=towelGeo.attributes.position;
 for(let i=0;i<tv.count;i++){const x=tv.getX(i),y=tv.getY(i);tv.setZ(i,.035*Math.cos(x*27)+.018*Math.sin(y*10));tv.setY(i,y+.014*Math.sin(x*17));}tv.needsUpdate=true;towelGeo.computeVertexNormals();
 const towelMat=linen.clone();towelMat.side=T.DoubleSide;mesh(towel,towelGeo,towelMat,0,-.04,.06).castShadow=false;
 const pantry=group(scene,1.55,0,1.73);box(pantry,0,1.03,0,1.8,2.06,.52,dark,.04);for(let j=0;j<3;j++){box(pantry,0,.56+j*.56,.12,1.77,.085,.62,top,.025);for(let i=0;i<5;i++){const x=-.66+i*.33+.015*Math.sin(i*2+j),height=[.19,.28,.23,.16,.25][(i+j*2)%5],radius=[.095,.12,.105,.115,.10][(i*2+j)%5],base=.603+j*.56;cyl(pantry,x,base+height/2,.18,radius*.88,radius,height,[terracotta,green,brass,cream][(i+j*3)%4],16);cyl(pantry,x,base+height+.018,.18,radius*.84,radius*.87,.036,dark,16);}}
 const ledger=group(scene,8.3,1.6,1.6);box(ledger,0,0,0,1.12,.82,.13,dark,.035);box(ledger,0,0,.075,.93,.62,.035,cream,.02);for(let i=0;i<4;i++)box(ledger,0,.18-i*.115,.103,.65-i%2*.12,.025,.02,wood);
 // Keep the countertop, ready dishes and their handles at their natural
 // thickness. Only the cabinet below is shorter during the cutaway shift.
 const cabinets=group(scene),countertop=group(scene);
 if(!harbor)for(const [a,b] of [[.075,.390],[.610,.925]]){
  const x=wx((a+b)/2),w=wx(b-a),z=wz(.408);
  box(cabinets,x,.43,z,w,.86,.48,wood,.04);
  box(countertop,x,.91,z,w+.09,.16,.57,top,.04);
  for(let i=0;i<3;i++){
   const xx=x+(i-1)*w/3;
   box(cabinets,xx,.43,z+.25,w/3-.08,.64,.04,dark,.02);
   box(cabinets,xx,.43,z+.28,w/3-.18,.52,.03,wood,.02);
   box(cabinets,xx+.18,.56,z+.31,.09,.05,.04,brass,.015);
  }
  if(a<.2){
   for(let j=0;j<3;j++){
    const h=[.15,.23,.19][j];
    cyl(countertop,x-.55+j*.23,1.0+h/2,z,.08,.10,h,[terracotta,green,cream][j],16);
   }
  }else{
   const board=box(countertop,story?x+.81:x-.46,1.017,z,.57,.045,.34,wood,.018);
   board.rotation.y=-.12;
   const bowl=cyl(countertop,story?x+1.33:x+.53,1.06,z,.18,.12,.10,terracotta,20);
   bowl.rotation.y=.18;
  }
 }
 // The existing action buttons point at these real display props.
 const lunch=group(countertop,2.45,1.02,wz(.408));box(lunch,0,.10,0,.58,.20,.37,wood,.035);box(lunch,0,.23,0,.62,.085,.41,top,.025);box(lunch,0,.16,0,.08,.26,.43,red,.015);
 // The notebook stays where the chef left it when the close camera lifts.
 const notebook=group(countertop,6.579,1.011,4.896);
 notebook.rotation.y=-.086;
 for(const k of [-1,1]){
  box(notebook,k*.173,0,0,.36,.028,.48,red,.013);
  box(notebook,k*.168,.034,0,.335,.053,.452,cream,.009);
 }
 box(notebook,-.036,.063,0,.032,.005,.41,red);
 const roster=group(countertop,7.55,1.0,wz(.408));box(roster,0,.17,0,.47,.34,.13,dark,.025);box(roster,0,.17,.076,.40,.27,.025,cream,.015);for(let i=0;i<3;i++)box(roster,0,.24-i*.075,.095,.27,.018,.015,wood);
 const pass=group(countertop,wx(.33),0,wz(.397));box(pass,0,1.01,0,1.13,.10,.42,teal,.025);const passPlates=[-1,0,1].map(i=>{const p=plate(pass,i*.37,1.10,0);p.scale.setScalar(1.15);return p;});
 const guideMark=group(scene);const markerMat=new T.MeshBasicMaterial({color:'#ffdf8b',transparent:true,opacity:.85,depthTest:true,depthWrite:false,side:T.DoubleSide});for(let i=0;i<4;i++){const ring=new T.RingGeometry(.36,.44,12,1,i*Math.PI/2+.15,Math.PI/2-.30);ring.rotateX(-Math.PI/2);mesh(guideMark,ring,markerMat,0,.04,0).castShadow=false;}const inner=new T.RingGeometry(.26,.28,32);inner.rotateX(-Math.PI/2);mesh(guideMark,inner,markerMat,0,.045,0).castShadow=false;const arrow=mesh(guideMark,new T.OctahedronGeometry(.18),markerMat,0,.55,0);arrow.scale.y=1.4;arrow.castShadow=false;
 if(!harbor){box(scene,5,.045,wz(.93),1.7,.035,1.45,cream,.02);box(scene,5,.067,wz(.93),1.55,.02,1.30,teal,.02);}
 const porch=group(scene),porchZ=wz(1.055),pavers=[];
 if(harbor)porch.visible=false;
 box(porch,5,-.18,porchZ,10.45,.35,3.2,stone,.06);

 const slate=['#928873','#9d8c75','#9e947c','#888775'].map(c=>mat(c,.94));
 for(let j=0;j<4;j++)for(let i=0;i<10;i++){
  const old=(i+j)%2?stone:mortar,aged=slate[(i*7+j*3+i*j*2+i*i)%4];
  const tile=box(porch,i+0.5,.025,porchZ-1.2+j*.76,.96,.05,.72,old,.015);
  pavers.push({tile,old,aged});
 }
 let gardenVisible=false;
 for(const x of [0.35,9.65]){box(porch,x,.65,wz(.985),.22,1.30,.24,wood,.025);box(porch,x,1.35,wz(.985),.37,.12,.37,brass,.025);ball(porch,x,1.48,wz(.985),.14,.17,.14,cream);}
 for(const x of [1.8,8.2]){box(porch,x,.35,porchZ+1.0,2.65,.17,.40,wood,.03);for(const dx of [-.95,.95])box(porch,x+dx,.16,porchZ+1.0,.14,.32,.22,dark,.02);}
 box(porch,5,.075,wz(.975),2.1,.11,.50,top,.03);
 // Shared folded leaves and terracotta planters outside the navigation margin.
 const leafGeo=makeArtGrass(T),leafMats=['#547749','#78974e','#a1b56a'].map(c=>new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.94}));
 if(!harbor)for(const x of [.34,9.66]){
  const z=wz(.885);cyl(scene,x,.16,z,.22,.16,.32,terracotta,16);cyl(scene,x,.32,z,.235,.235,.055,terracotta,16);cyl(scene,x,.349,z,.20,.20,.016,dark,16);
  for(let i=0;i<8;i++){const a=i*2.399,h=.29+.18*(.5+.5*Math.sin(i*1.7)),o=mesh(scene,leafGeo,leafMats[i%3],x+.055*Math.cos(a),.35+h/2,z+.055*Math.sin(a));o.rotation.set(.24,a,-.22);o.scale.set(.20,h,.34);o.castShadow=false;}
 }
 const utility=group(scene,9.60,0,1.79);
 box(utility,0,.16,0,.46,.30,.33,wood,.025);box(utility,0,.32,0,.49,.07,.36,top,.02);
 for(const x of [-.17,.17])box(utility,x,.17,.18,.065,.29,.035,dark,.01);
 const broom=group(scene,.42,.07,1.79);broom.rotation.z=-.12;
 cyl(broom,0,.57,0,.028,.028,1.06,wood,10);box(broom,0,.12,0,.22,.21,.11,mat('#b7985a'),.015);box(broom,0,.20,0,.23,.035,.12,dark,.008);
 for(let i=0;i<4;i++)box(broom,-.08+i*.052,.105,.061,.012,.15,.012,top);
 if(harbor)utility.visible=broom.visible=false;
 // ART12-B: a continuous, non-walkable meadow underneath the actual foundation.
 // Only authored pockets near the building; reuse Title's folded leaves and stones.
 const art12Exterior=group(scene);art12Exterior.name='art12-exterior';art12Exterior.visible=false;
 const garden=harbor?null:makeHearthGarden(T,art12Exterior),air=makeServiceAir(T,harbor?scene:art12Exterior);
 const exteriorGround=-.445,land=new T.PlaneGeometry(100,110,harbor?1:100,harbor?1:110);land.rotateX(-Math.PI/2);
 const lp=land.attributes.position,colors=[],grassBase=new T.Color('#85a458'),grassLight=new T.Color('#a6bc70'),grassShade=new T.Color('#557746'),soil=new T.Color('#cbb083'),tint=new T.Color();
 const pockets=[...ART13A_NEAR_POCKETS,[-1.55,3.4,1.15,.95],[-1.4,9.3,1.2,1.4],[11.6,5.8,1.25,1.2],[11.5,12.1,1.35,1.45],[-.7,18.8,1.5,1.05],[9.7,19.3,1.4,1.1],[2.2,-.75,1.3,.85],[8.7,-1.1,1.35,.95],[-3.1,22.3,1.65,1.25],[12.8,21.6,1.65,1.3]];
 const smooth=(a,b,x)=>{const q=clamp((x-a)/(b-a),0,1);return q*q*(3-2*q);};
 const pathCenter=z=>5+.65*Math.sin((z-17)*.16);
 const pathMask=(x,z)=>smooth(16.4,17.1,z)*(1-smooth(1.22,1.8,Math.abs(x-pathCenter(z))+.11*Math.sin(z*1.6)));
 for(let i=0;i<lp.count;i++){
  const x=lp.getX(i)+5,z=lp.getZ(i)+7.9;
  const broad=.5+.23*Math.sin(x*.29+z*.19)+.21*Math.cos(z*.35-x*.22);
  tint.copy(grassBase).lerp(grassLight,clamp(broad,0,1)*.55);
  let pocket=0;for(const [cx,cz,rx,rz] of pockets){const e=((x-cx)/rx)**2+((z-cz)/rz)**2;pocket=Math.max(pocket,1-smooth(.25,1.8,e));}
  const wallDist=Math.hypot(Math.max(0,Math.abs(x-5)-5.24),Math.max(0,1.04-z,z-16.78));
  tint.lerp(grassShade,pocket*.27+(1-smooth(0,1.05,wallDist))*.36);
  tint.lerp(soil,pathMask(x,z)*.92);
  colors.push(tint.r,tint.g,tint.b);
 }
 land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeBoundingSphere();
 const ground=mesh(art12Exterior,land,new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:1}),5,exteriorGround,7.9);ground.name='art12-continuous-ground';ground.castShadow=false;
 const footing=mat('#817a64',.99),edgeStone=mat('#a49b83',.96),tileRed=mat('#a85d41',.92);
 box(art12Exterior,5,-.40,porchZ,10.48,.10,3.21,footing,.025).castShadow=false;
 for(const [z,y,w,d] of [[16.87,-.255,2.64,.56],[17.21,-.355,2.98,.64]])box(art12Exterior,5,y,z,w,.18,d,edgeStone,.035).castShadow=false;
 windowWall(art12Exterior,.91,.37,10.44,2.94,plaster);
 box(art12Exterior,5,3.10,.82,10.60,.18,.77,tileRed,.035);
 box(art12Exterior,5,2.99,.72,10.64,.16,.14,dark,.02);
 for(const x of [-.22,10.22]){
  box(art12Exterior,x,-.16,7.92,.35,.52,13.76,footing,.03).castShadow=false;
  box(art12Exterior,x,.19,7.92,.30,.48,13.12,edgeStone,.025).castShadow=false;
   box(art12Exterior,x,.46,7.92,.36,.10,13.20,wood,.02).castShadow=false;
   for(const z of [1.72,6.1,12.8])box(art12Exterior,x,.25,z,.38,.78,.40,edgeStone,.03).castShadow=false;
 }
 // Three instanced mesh groups. No extra lights, dynamic shadows or collision geometry.
 const dummy=new T.Object3D();
 function plantBatch(name,geo,material,items){
  const o=new T.InstancedMesh(geo,material,items.length);o.name=name;
  for(let i=0;i<items.length;i++){const [x,z,y,sx,sy,sz,angle,color]=items[i];dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);if(color)o.setColorAt(i,new T.Color(color));}
  o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.computeBoundingSphere();o.castShadow=false;o.receiveShadow=false;art12Exterior.add(o);return o;
 }
 const blades=[],shrubs=[],rocks=[],bladePalette=['#739b49','#a4b961','#52763d','#839e58'];
 for(let i=0;!harbor&&i<pockets.length;i++){const [cx,cz,rx,rz]=pockets[i],density=i<ART13A_NEAR_POCKETS.length?12:6;for(let j=0;j<density;j++){
   const a=i*2.37+j*2.399,r=.18+.75*Math.sqrt((j+.5)/density),x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r;
   if((x>-.58&&x<10.58&&z>.48&&z<16.78)||pathMask(x,z)>.12)continue;
   const h=.25+.22*(.5+.5*Math.sin(j*2.1+i));blades.push([x,z,exteriorGround+h*.5,.22,h,.30,a,bladePalette[(i+j)%4]]);
  }
  const near=i<ART13A_NEAR_POCKETS.length;
  if(i%2===0)shrubs.push([cx,cz,exteriorGround+.09,near?.46:.72,near?.43:.55,near?.56:.67,i*2.4]);
  else rocks.push([cx,cz,exteriorGround+.065,.34,.16,.25,i*2.4]);
 }
 const grassBatch=plantBatch('art12-meadow-grass',makeArtGrass(T),new T.MeshStandardMaterial({color:'#ffffff',side:T.DoubleSide,roughness:1}),blades);
 const shrubBatch=plantBatch('art12-meadow-shrubs',makeArtShrub(T,1),new T.MeshStandardMaterial({color:'#91a96c',vertexColors:true,side:T.DoubleSide,roughness:.95}),shrubs);
 const rockBatch=plantBatch('art12-meadow-rocks',makeArtRock(T,1),new T.MeshStandardMaterial({color:'#a39e87',vertexColors:true,roughness:.96}),rocks);
 // ART13: exterior fireflies, a single draw with no extra light or shadow.
 const fireflyPositions=art13aFireflyPositions();
 const fireflyGeo=new T.BufferGeometry();fireflyGeo.setAttribute('position',new T.Float32BufferAttribute(fireflyPositions,3));
 const fireflyMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},motion:{value:1},pixelRatio:{value:1}},vertexShader:'uniform float time;uniform float motion;uniform float pixelRatio;varying float glow;void main(){float seed=position.x*1.7+position.z*.9;vec3 p=position+motion*vec3(.17*sin(time*.65+seed),.11*sin(time*.9+seed),.15*cos(time*.53+seed));glow=.35+.65*(.5+.5*sin(time*.85*motion+seed));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);gl_PointSize=8.0*pixelRatio;}',fragmentShader:'varying float glow;void main(){float r=length(gl_PointCoord-.5)*2.0;float a=(.70*(1.0-smoothstep(.12,.48,r))+.30*pow(max(0.0,1.0-r),2.0))*glow;gl_FragColor=vec4(.94,1.0,.53,a);}',blending:T.AdditiveBlending});
 const fireflies=new T.Points(fireflyGeo,fireflyMat);fireflies.name='art13-fireflies';fireflies.visible=false;art12Exterior.add(fireflies);
 // ART12-C: tie existing kitchen props together at the wall and below foot level.
 const art12Kitchen=group(scene);art12Kitchen.name='art12-kitchen-structure';art12Kitchen.visible=false;
 if(!harbor)innJoinery(T,art12Kitchen,wz);
 const innMaps=harbor?planeWood(T,[wood,top,dark],{repeat:.55}):[innFloor(T,art12Kitchen),...planeWood(T,woods),...planeWood(T,[wood,top,dark],{repeat:.55})];
 for(const x of [2.45,7.55]){
  const pipe=cyl(art12Kitchen,x,2.93,1.99,.13,.13,.99,iron,16);pipe.rotation.x=Math.PI/2;
  box(art12Kitchen,x,2.93,1.53,.34,.34,.10,dark,.025);
 }
 for(const [x,w] of [[2.45,1.9],[7.55,1.9]]){
  box(art12Kitchen,x,.52,1.69,w,.92,.16,stone,.025);
  box(art12Kitchen,x,.99,1.70,w+.10,.10,.24,wood,.025);
 }
 // A low flat zoning strip instead of additional obstacles in the service aisle.
 box(art12Kitchen,5,.075,wz(.365),9.84,.014,.18,mat('#85745b'),.002).castShadow=false;
 const rail=group(art12Kitchen,6.35,1.65,1.72);
 box(rail,0,0,0,.66,.055,.08,wood,.012);
 for(const [i,x] of [-.22,0,.22].entries()){
  const spoon=group(rail,x,-.16,.055);box(spoon,0,.04,0,.035,.27,.035,dark,.008);ball(spoon,0,-.13,0,.062,.095,.025,i===1?brass:wood);
 }
 const alcoves=[.255,.745].map(x=>{const p=group(scene,wx(x),0,wz(.555));box(p,0,.04,0,2.65,.045,1.72,teal,.04);for(const dx of [-1.25,1.25])box(p,dx,.055,0,.035,.025,1.70,brass,.008);return p;});
 const teaAmber=new T.MeshStandardMaterial({color:'#f3a338',emissive:'#ffc453',emissiveIntensity:1.4,roughness:.24});
 const tableTop=harbor?mat('#9cc9bf',.52):top;
 const tables=[],candleMat=new T.MeshStandardMaterial({color:'#fff0c9',emissive:'#ffbc72',emissiveIntensity:.45,roughness:.92});
 for(let i=0;i<4;i++){
  const p=group(scene),style=tableStyles[i];
  if(harbor)pierTable(pier.artist,p,i);
  else{
   for(const x of [-.57,.57])for(const z of [-.37,.37])box(p,x,.34,z,.14,.68,.14,dark,.025);box(p,0,.75,0,1.65,.18,1.12,tableTop,.075);box(p,0,.67,0,1.48,.10,.96,wood,.035);runner(p,style);
   for(const x of [-1.02,1.02]){for(const dx of [-.16,.16])for(const dz of [-.16,.16])box(p,x+dx,.18,dz,.075,.36,.075,dark,.015);box(p,x,.39,0,.49,.12,.49,wood,.035);box(p,x,.465,0,.44,.08,.43,teal,.025);}
  }
  // Tableware lies entirely on existing furniture; no new floor blockers.
  const centerpiece=group(p,[.0,.08,-.06,.035][i],.88,-.38);cyl(centerpiece,0,.035,0,.082,.075,.07,brass,12);cyl(centerpiece,0,.13,0,.045,.050,.15,cream,12);const wick=ball(centerpiece,0,.235,0,.023,.044,.023,candleMat);wick.castShadow=false;wick.visible=false;
  // Lights stay in scene even with fewer tables; zero intensity for unused seats.
  const candle=new T.PointLight('#ffd3a2',0,2.9,2);candle.castShadow=false;scene.add(candle);
  const cups=[];
  for(const k of [-1,1]){
   const cup=group(p,k*.40+.018*Math.sin(i*1.7+k),.875,.38+.018*Math.cos(i+k));
   cup.rotation.y=.26*Math.sin(i*2+k);
   cyl(cup,0,.06,0,.077,.065,.12,teal,16);
   const drink=cyl(cup,0,.123,0,.072,.072,.009,dark,16);
   const handle=mesh(cup,new T.TorusGeometry(.042,.013,6,16),teal,k*.079,.067,0);
   handle.rotation.y=Math.PI/2;
   box(p,k*.40,.87,-.17,.27,.018,.11,cream,.004);
   cups.push({cup,drink});
  }
  // Small center accents stay between the two plate/seat envelopes.
  if(style.accent==='vase'){const g=group(p,.02,.85,.36);mesh(g,new T.LatheGeometry([[.06,0],[.105,.035],[.11,.11],[.068,.19],[.048,.21],[.058,.24]].map(a=>new T.Vector2(...a)),16),terracotta,0,0,0);for(let j=0;j<3;j++){const x=.035*Math.sin(j*2.4+i);const stem=cyl(g,x,.29+j*.024,.01,.009,.012,.16,green,6);stem.rotation.z=.16*(j-1);ball(g,x,.39+j*.025,.01,.035,.025,.035,j===1?cream:linen);}}
  if(style.accent==='bowl'){const g=group(p,-.03,.85,.36);mesh(g,new T.LatheGeometry([[.055,0],[.105,.02],[.14,.075],[.12,.083],[.08,.035]].map(a=>new T.Vector2(...a)),16),terracotta,0,0,0);for(let j=0;j<3;j++)ball(g,(j-1)*.045,.07,.02,.033,.035,.033,j%2?green:red);}
  // ART12-D: flat woven zones under real tables only, not fake furniture.
  const rug=group(p);rug.name='art12-table-zone';rug.visible=false;
  if(i<2){const rugMat=mat(i===0?'#97785a':'#708577',.99),trimMat=mat(i===0?'#c0a378':'#9daa89',.99);
   box(rug,0,.051,0,2.76,.018,1.87,rugMat,.006).castShadow=false;
   for(const z of [-.85,.85])box(rug,0,.063,z,2.56,.009,.035,trimMat).castShadow=false;
   for(const x of [-1.29,1.29])box(rug,x,.063,0,.035,.009,1.72,trimMat).castShadow=false;
  }
  const meals=[plate(p,-.40,.88,.04),plate(p,.40,.88,.04)];tables.push({p,meals,candle,wick,style,centerpiece,rug,cups});}
 element.dataset.art10TableStyles=JSON.stringify(tableStyles);
 // LD02B cutaway frontage: low walls keep tables readable; central doorway stays clear.
 const front=group(scene),frontZ=wz(.985);
 for(const x of [2.02,7.98]){box(front,x,.25,frontZ,4.04,.50,.26,stone,.035);box(front,x,.53,frontZ,4.04,.10,.34,wood,.025);}
 for(const x of [4.02,5.98]){box(front,x,.67,frontZ,.19,1.34,.28,dark,.025);box(front,x,1.36,frontZ,.30,.10,.38,brass,.025);}
 const doors=[group(front,4.13,.04,frontZ),group(front,5.87,.04,frontZ)];
 for(let i=0;i<2;i++){const sign=i===0?1:-1,p=doors[i];box(p,sign*.39,.45,0,.78,.90,.10,wood,.035);box(p,sign*.39,.57,.062,.59,.46,.025,teal,.018);box(p,sign*.39,.19,.062,.59,.18,.025,dark,.018);ball(p,sign*.66,.45,.092,.045,.045,.045,brass);}
 // A real porch prop outside the front wall, away from the doorway and traffic.
 const mailbox=group(scene,wx(.70),0,wz(1.02));
 box(mailbox,0,.41,0,.13,.82,.15,dark,.02);box(mailbox,0,.055,0,.37,.11,.34,stone,.02);
 box(mailbox,0,.95,0,.70,.48,.42,wood,.06);box(mailbox,0,1.20,0,.78,.10,.49,top,.035);
 box(mailbox,0,.99,.222,.49,.28,.045,teal,.02);box(mailbox,0,1.055,.252,.33,.052,.025,dark,.012);
 ball(mailbox,0,.895,.255,.037,.037,.03,brass);
 const mailHaloMat=new T.MeshBasicMaterial({color:'#ffe0a0',transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide});
 const mailHaloGeo=new T.RingGeometry(.48,.52,48);mailHaloGeo.rotateX(-Math.PI/2);const mailHalo=mesh(mailbox,mailHaloGeo,mailHaloMat,0,.064,0);mailHalo.castShadow=false;mailHalo.receiveShadow=false;
 // A-frame chalkboard, on the porch opposite the mailbox.
 const noticeboard=group(scene,wx(.30),0,wz(1.02));
 const boardFront=group(noticeboard,0,.57,.10);boardFront.rotation.x=-.16;
 box(boardFront,0,0,0,.70,.87,.095,wood,.035);box(boardFront,0,.025,.06,.54,.66,.035,teal,.018);
 for(const x of [-.29,.29])box(boardFront,x,-.46,0,.09,.24,.11,wood,.015);
 for(const y of [.10,-.025,-.15])box(boardFront,0,y,.085,.31,.028,.016,cream,.006);
 const boardRear=group(noticeboard,0,.53,-.12);boardRear.rotation.x=.19;
 for(const x of [-.28,.28])box(boardRear,x,0,0,.09,1.02,.10,dark,.016);
 box(boardRear,0,-.18,0,.64,.08,.10,wood,.016);box(noticeboard,0,1.01,0,.74,.08,.23,top,.02);
 const noticeHaloMat=mailHaloMat.clone();const noticeHalo=mesh(noticeboard,mailHaloGeo,noticeHaloMat,0,.064,0);noticeHalo.castShadow=false;noticeHalo.receiveShadow=false;
 const growthDisplay=makeLDGrowthDisplay(T);scene.add(growthDisplay.root);
 const weatherFx=makeLD02Weather(T,scene);
 function updateWeather(s,t,v){
  const id=ldWeatherId(s),reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false,wet=id==='rain',fog=id==='mist';
  front.visible=!!id;const closed=s.phase==='report'||s.phase==='upgrade';doors[0].rotation.y=closed?0:-Math.PI*.48;doors[1].rotation.y=closed?0:Math.PI*.48;
  weatherFx.update(id,t,{x:.25,z:frontZ+.24,w:9.5,d:Math.max(.3,porchZ+1.45-frontZ-.24)},{reduced:reduce,ground:()=>.055,density:2.8,allowed:(x,z)=>x>.15&&x<9.85&&z>frontZ+.14&&z<porchZ+1.55});
  element.dataset.ldSplashCount=String(weatherFx.splashes.count);
  const nightFill=ldRainNightFill(id,s.phase);for(let i=0;i<tables.length;i++){const item=tables[i],lit=nightFill&&item.p.visible;item.wick.visible=!!lit;item.candle.position.set(item.p.position.x+item.centerpiece.position.x,1.44,item.p.position.z-.38);item.candle.intensity=lit?.70+.025*Math.sin(t*.9+i*2.1):0;}
  for(const l of diningFill)l.intensity=nightFill?.95:0;element.dataset.ldNightFill=nightFill?String(tables.filter(a=>a.wick.visible).length):'0';
  hemi.color.set(wet?'#b7cedb':fog?'#d3d9d1':'#e0e7da');hemi.intensity=(v?1.38:1.58)*(wet?.87:fog?.95:1);sun.color.set(wet?'#c4d3de':fog?'#dddcd1':'#ffdfaa');sun.intensity=(v?2.25:3.05)*(wet?.60:fog?.72:1);
  element.dataset.ldWeather=id||'';element.dataset.ldWeatherFx=wet?'rain-porch':fog?'mist-porch':id==='breeze'?'leaves-porch':id==='clear'?'clear':'legacy';element.dataset.ldFrontage=id?'cutaway-door':'';
 }
 const flameMat=mat('#f2a052');flameMat.emissive.set('#ff842d');flameMat.emissiveIntensity=1.6;
 const steamGeo=new T.PlaneGeometry(1,1),steamMats=Array.from({length:4},(_,i)=>new T.ShaderMaterial({uniforms:{time:{value:0},opacity:{value:0},seed:{value:i*1.7}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUv;uniform float time;uniform float opacity;uniform float seed;void main(){vec2 p=vUv*2.0-1.0;float n=sin(p.x*8.0+p.y*6.0-time*2.2+seed)*sin(p.y*10.0-p.x*5.0+seed);float a=pow(max(0.0,1.0-length(p)),1.5)*(.72+.28*n);gl_FragColor=vec4(.95,.90,.79,a*opacity);}',transparent:true,depthWrite:false,side:T.DoubleSide}));
 const flameGeo=new T.ConeGeometry(1,1,9);
 const stoves=[];
 for(let i=0;i<3;i++){const p=group(scene);box(p,0,.29,0,1.56,.58,1.05,harbor?teal:stone,.08);box(p,0,.64,0,1.68,.14,1.16,harbor?brass:mortar,.04);box(p,0,.25,.535,.72,.27,.045,dark,.025);box(p,0,.48,.53,1.22,.075,.055,brass,.015);for(const sign of [-1,1])box(p,sign*.61,.24,.535,.09,.30,.05,wood,.018);
  const flames=[];for(let k=0;k<3;k++){const flame=mesh(p,flameGeo,flameMat,(k-1)*.16,.25,.58);flame.scale.set(.095,.23,.075);flame.castShadow=false;flames.push(flame);}
  const vessels={};for(const kind of ['WOK','POT','GRILL','STEAM','LOCKED'])vessels[kind]=group(p);
  const wok=vessels.WOK;mesh(wok,new T.LatheGeometry([[.025,0],[.25,.04],[.42,.17],[.48,.28]].map(v=>new T.Vector2(...v)),32),new T.MeshStandardMaterial({color:'#354c44',side:T.DoubleSide,metalness:.48,roughness:.40}),0,.75,0);const rim=mesh(wok,new T.TorusGeometry(.48,.026,8,32),iron,0,1.03,0);rim.rotation.x=Math.PI/2;box(wok,.60,1.01,0,.42,.08,.09,dark,.02);box(wok,-.51,1.015,0,.14,.075,.15,brass,.02);
  const pot=vessels.POT;cyl(pot,0,.96,0,.43,.39,.46,teal,32);cyl(pot,0,.79,0,.40,.40,.07,brass,24);cyl(pot,0,1.19,0,.45,.45,.055,brass,32);
  // The two existing pieces pivot together. The rim, handles and pot stay put.
  const lid=group(pot,0,1.23,0);
  cyl(lid,0,0,0,.37,.45,.07,iron,32);ball(lid,0,.06,0,.08,.06,.08,brass);
  for(const q of [-1,1])box(pot,q*.47,.98,0,.16,.11,.19,brass,.025);
  const grill=vessels.GRILL;box(grill,0,.87,0,1.32,.29,.88,iron,.04);box(grill,0,1.016,0,1.14,.022,.69,dark,.018);for(let j=0;j<7;j++)box(grill,-.52+j*.17,1.035,0,.045,.035,.77,brass,.008);for(const sign of [-1,1])box(grill,sign*.57,.90,.447,.11,.11,.04,brass,.018);box(grill,0,.88,.447,.65,.08,.035,wood,.012);
  const steam=vessels.STEAM;for(let j=0;j<2;j++){cyl(steam,0,.84+j*.23,0,.43,.43,.22,top,32);cyl(steam,0,.73+j*.23,0,.45,.45,.04,dark,32);}cyl(steam,0,1.21,0,.45,.45,.08,cream,32);cyl(steam,0,1.265,0,.13,.19,.045,wood,16);
  if(harbor)dressCloudSteamer(pier.artist,steam);
  box(vessels.LOCKED,0,.81,0,1.34,.17,.91,dark,.04);for(const k of [-1,1])box(vessels.LOCKED,0,.93,0,1.13,.08,.12,top,.01).rotation.y=k*.61;
  // Replace the crossed board with a storage cover while the real slot is locked.
  const reserve=group(p);reserve.name='art12-locked-storage';reserve.visible=false;
  if(i===2){
   box(reserve,0,.37,.56,1.42,.58,.085,wood,.025);
   box(reserve,0,.81,0,1.48,.17,1.02,top,.04);
   box(reserve,-.36,.98,0,.51,.19,.47,wood,.025);
   for(const x of [-.58,-.14])box(reserve,x,1.08,0,.065,.04,.48,dark,.008);
   cyl(reserve,.36,1.02,.01,.22,.17,.25,terracotta,16);cyl(reserve,.36,1.16,.01,.23,.23,.045,cream,16);
   const lock=group(reserve,0,.53,.628);box(lock,0,0,0,.17,.16,.055,brass,.018);
   const shackle=mesh(lock,new T.TorusGeometry(.066,.018,8,16),iron,0,.105,0);shackle.scale.y=1.18;
  }
  const wisps=steamMats.map(m=>{const o=mesh(p,steamGeo,m,0,1.4,0);o.castShadow=false;o.receiveShadow=false;return o;});
  stoves.push({p,flames,vessels,wisps,reserve,lid});
 }
 if(!harbor)for(const x of [2.45,7.55]){
  const z=2.46;
  cyl(scene,x,2.15,z,.36,.70,.35,iron,32);cyl(scene,x,2.67,z,.14,.14,.85,iron);cyl(scene,x,1.96,z,.72,.72,.06,brass,32);
 }
 const hemi=new T.HemisphereLight('#e0e7da','#76634d',1.58);scene.add(hemi);const sun=new T.DirectionalLight('#ffdfb1',3.1);sun.position.set(-3,10,4);sun.target.position.set(5,0,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:35});sun.shadow.normalBias=.03;scene.add(sun,sun.target);
 // ART14A: two fixed overhead pools, separated across the dining room rather than on its centerline.
 // The cutaway omits the ceiling itself. Real warm point-light falloff illuminates furniture and flooring; no extra shadow maps.
 const diningFill=[.52,.74].map(z=>{const l=new T.PointLight('#ffe0ba',0,6.5,1.8);l.position.set(5,2.95,wz(z));l.castShadow=false;scene.add(l);return l;});
 let art14Light=null;
 const nightColors=Object.fromEntries(Object.entries({background:'#15252c',ground:'#b3c4da',emissive:'#33485e',grass:'#c0d0e0',shrub:'#819a96',rock:'#9ca8b6',hemi:'#b7cce9',groundColor:'#77818a',sun:'#a9c5ea',dusk:'#f3b77b'}).map(([k,v])=>[k,new T.Color(v)]));
 const lanterns=[];for(const x of harbor?[2.1,6.77]:[2.2,7.8]){box(scene,x,2.25,1.59,.19,.34,.19,brass,.04);ball(scene,x,2.25,1.72,.11,.14,.11,flameMat);const l=new T.PointLight('#ffbf79',3,5,1.8);l.position.set(x,2.25,1.95);scene.add(l);lanterns.push(l);for(const k of [-1,1])box(scene,x+k*.15,2.25,1.76,.035,.36,.035,brass,.009);box(scene,x,2.44,1.72,.36,.065,.28,brass,.018);box(scene,x,2.06,1.72,.36,.065,.28,brass,.018);}
 // Guest models are independent of staff and selected by the actual segment.
 // Real roles have different silhouettes, not simply a recolored chef.
 function staffLook(m,kind){const {body,head}=m.rig,rank=group(body,.15,.64,.265);for(let i=0;i<2;i++)ball(rank,i*.047,0,0,.021,.025,.014,brass);
  if(kind==='waiter'||kind==='waiter2'){for(const o of head.children){const hex=o.material?.color?.getHexString();if(o.position.y>.16&&['fff1d3','ded0b7'].includes(hex))o.visible=false;}ball(head,teal,0,.24,-.018,.30,.12,.28);box(head,dark,0,.19,.22,.40,.06,.19,.02);box(body,dark,0,.53,.255,.27,.28,.04,.015);for(const k of [-1,1])box(body,cream,k*.11,.61,.288,.045,.20,.022,.008).rotation.z=k*.25;ball(body,brass,0,.55,.29,.028,.03,.016);}
  else if(kind==='helper2'){box(head,teal,0,.25,.23,.37,.075,.06,.018);box(body,teal,0,.43,.283,.23,.13,.025,.012);}
  return rank;
 }
 const pool=new Map(),byId=new Map();
 function actor(kind,id,species){const poolKey=species||kind;let a=byId.get(id);if(a&&a.kind===kind&&a.species===species)return a;if(a){a.root.visible=false;byId.delete(id);}let list=pool.get(poolKey);if(!list)pool.set(poolKey,list=[]);a=list.find(o=>!o.used&&!byId.has(o.id));if(!a){const role=harbor?portRole(kind):null;
   const staff=role?role!=='grain':['chef','helper','helper2','waiter','waiter2','boarResident'].includes(kind);
   const m=role?makePortPerson(pier.artist,role):species?makeLivingCrew(T,rounded,species):staff?makeChefY2(T,rounded,kind==='chef'):guestFactory.create(kind);
   scene.add(m.root);m.root.scale.setScalar(role?(role==='grain'?.96:1.01):kind==='chef'?.84:staff?.84:kind==='appraiser'?.88:1.24);a={...m,kind,species};if(staff&&!role&&kind!=='chef'&&!species){m.root.traverse(o=>{if(o.isMesh&&o.material?.color?.getHexString()==='417b91'){o.material=o.material.clone();o.material.color.set(kind==='waiter'?'#708d62':kind==='helper'?'#d27a46':'#517d85');}});}if(staff||kind==='appraiser'){a.dish=plate(m.rig.body,0,.59,.30);a.rank=kind==='chef'?null:species||role?group(m.rig.body,.15,.64,.265):staffLook(m,kind);if(species||role)for(let i=0;i<2;i++)ball(a.rank,i*.047,0,0,.021,.025,.014,brass);a.tray=cyl(a.dish,0,-.035,0,.32,.30,.042,wood,24);a.serviceRig=createServiceRig(T,m,rounded);if(['red_panda','mushroom','otter','raccoon'].includes(species)){a.stool=group(m.root,0,-.12,0);box(a.stool,0,.07,0,.46,.09,.39,top,.02);for(const x of [-.16,.16])for(const z of [-.12,.12])box(a.stool,x,-.035,z,.07,.17,.07,wood,.01);a.stool.visible=false;}}list.push(a);}a.kind=kind;a.species=species;a.id=id;a.last=null;a.facing=null;byId.set(id,a);return a;}
 const tmp=new T.Vector3();let lastW=0,lastH=0,lastView=null;
 function project(x,z,y,w,h){tmp.set(wx(x),y,wz(z)).project(camera);return {x:(tmp.x+1)*w/2,y:(1-tmp.y)*h/2};}
 function label(c,p,txt,w,h,thought=false,palette=null){if(!txt)return;c.font='bold 11px system-ui';const width=Math.min(w-12,c.measureText(txt).width+12),x=clamp(p.x-width/2,6,w-width-6),y=clamp(p.y-16,5,h-23);c.save();c.fillStyle=palette?.fill||(thought?'#f2e5c9ee':'#2d3029e8');c.strokeStyle=palette?.stroke||'transparent';c.lineWidth=1;if(thought){const tx=clamp(p.x,x+6,x+width-6);c.beginPath();c.moveTo(tx-4,y+18);c.lineTo(tx+4,y+18);c.lineTo(tx,y+24);c.closePath();c.fill();if(palette)c.stroke();}c.beginPath();c.roundRect(x,y,width,19,5);c.fill();if(palette)c.stroke();c.fillStyle=palette?.ink||(thought?'#43372a':'#fff0ce');c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x+width/2,y+9.5,width-8);c.restore();}
 const cameraLab=story?null:makeCameraLab();
 let roomFrame;
 return {element,harbor,framed:()=>!!roomFrame,
 storyView(shoot){
  if(!story||disposed||!roomFrame)return false;
  notebook.visible=roster.visible=false;
  front.visible=true;
  // Reuse the actual aisle-side place on the nearest right-hand table.
  // This room is detached from service. A supper here never creates an order.
  const table=tables[3].p.visible?tables[3]:tables[1];
  return shoot({scene,renderer,doors,frontZ,sun,hemi,right:stoves[1],table:table.p.visible?table:null});
 },
 morning(shoot){
  if(!roomFrame||disposed||!camera.isPerspectiveCamera)return false;
  const player=byId.get('home-chef')?.root;
  // The same lighting, props and renderer, with the acting rig temporarily
  // taking the home actor's place. Never leave a displaced or hidden actor.
  const visible=player?.visible,key=sun.intensity,fill=hemi.intensity,stored=notebook.visible;
  try{
   if(player)player.visible=false;
   notebook.visible=false;
   return shoot({scene,renderer,frame:roomFrame,player,sun,hemi});
  }finally{
   if(player)player.visible=visible;
   notebook.visible=stored;
   sun.intensity=key;hemi.intensity=fill;
  }
 },
 draw(canvas,s,t,w,h,actors,preview=false){
  const parent=canvas.parentElement;if(!parent)return;if(element.parentElement!==parent)parent.insertBefore(element,canvas);
  const dpr=Math.min(devicePixelRatio||1,1.5),rw=Math.round(w*dpr),rh=Math.round(h*dpr);
  const layout=y2Layout(s),sceneFirst=s.cb3Trial&&s.z2ed1FullRoom&&['forecast','menu','prep'].includes(s.phase),baseFrame=y2CameraFrame(sceneFirst?'scene-first':s.z2ed1FullRoom?'forecast':s.phase,w,h,layout,s.growthCameraZ2d2);
  const tuned=labEnabled&&!harbor?y2CameraExperiment(baseFrame,labChoice):s.cb3Trial?y2Art12Camera(baseFrame,layout):baseFrame;
  const frame=harbor?harborFrame(tuned,s.cloudProgress.scene):tuned;
  // Shallow windows need a little more headroom below the ship's manifest.
  // Slide along the deck, retaining D's heading, focal length and pitch.
  if(harbor&&frame.view==='restaurant'&&frame.aspect>.85){
   const delta=Math.min(1.14,(frame.aspect-.85)*3.5);
   frame.target[2]-=delta;frame.position[2]-=delta;
  }
  const viewKey=frame.view+':'+frame.target.join(',')+':'+(s.phase==='upgrade'?layout.tables.length:0)+':'+(frame.cameraProfile||'a');
  if(rw!==lastW||rh!==lastH||viewKey!==lastView){renderer.setSize(rw,rh,false);camera=frame.projection==='perspective'?(perspectiveCamera??=new T.PerspectiveCamera(22,frame.aspect,.1,200)):orthoCamera;y2ApplyCamera(camera,frame);lastW=rw;lastH=rh;lastView=viewKey;cameraLab?.update(frame);}
  element.dataset.art11Camera=frame.cameraProfile||'a';element.dataset.art11Projection=camera.isPerspectiveCamera?'perspective':'orthographic';element.dataset.art11Pitch=String(Math.atan2(frame.position[1]-frame.target[1],frame.position[2]-frame.target[2])*180/Math.PI);element.dataset.art11Yaw='0';element.dataset.art12Framing=frame.art12Limiter||'';
  const art12=!!s.cb3Trial&&(!labEnabled||harbor);art12Exterior.visible=art12&&!harbor;art12Kitchen.visible=art12&&!harbor;element.dataset.art12Environment=art12?'1':'0';element.dataset.art12MeadowInstances=art12?String(blades.length+shrubs.length+rocks.length):'0';
  const mailTarget=parent.closest('.stage')?.querySelector('[data-act="ld-mailbox"]'),mailUnread=mailTarget?.dataset.ldMailUnread==='1';
  mailbox.visible=!!mailTarget&&s.phase==='forecast';mailHalo.visible=mailbox.visible&&!mailUnread;mailHaloMat.opacity=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?.72:.62+.12*Math.sin(t*2.2);element.dataset.ldMailbox=mailbox.visible?'1':'0';element.dataset.ldMailboxUnread=mailbox.visible&&mailUnread?'1':'0';element.dataset.ldMailboxHalo=mailHalo.visible?'1':'0';
  const noticeTarget=parent.closest('.stage')?.querySelector('.ld-noticeboard-object'),noticeEvent=noticeTarget?.dataset.ldNoticeEvent==='1',noticeUnread=noticeTarget?.dataset.ldNoticeUnread==='1';
   noticeboard.visible=!!noticeTarget&&s.phase==='forecast';noticeHalo.visible=noticeboard.visible&&(noticeUnread||!noticeEvent);const calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;noticeHaloMat.color.set(noticeUnread?'#ffcf70':'#ffe0a0');noticeHaloMat.opacity=noticeUnread?(calm?.96:.83+.13*Math.sin(t*3)):.62;noticeHalo.scale.setScalar(noticeUnread?(calm?1.28:1.28+.09*Math.sin(t*3)):1);element.dataset.ldNoticeboardUnread=noticeboard.visible&&noticeUnread?'1':'0';element.dataset.ldNoticeboard=noticeboard.visible?'1':'0';element.dataset.ldNoticeboardEvent=noticeboard.visible&&noticeEvent?'1':'0';element.dataset.ldNoticeboardHalo=noticeHalo.visible?'1':'0';
   element.dataset.view=frame.view;element.dataset.cameraHalf=String(frame.half);element.dataset.ldGrowth=harbor?'':growthDisplay.update(s).join(',');
  const v=s.service,guide=dinerGuide(s);
  // The bento box and staffing card are clickable at home. Park them at the
  // ends of the serving surface only during service, outside the cooks' view.
  const lowPass=art12&&(harbor||v&&s.phase==='service'&&s.activeWorld!=='cloud');
  cabinets.scale.y=lowPass?.69:1;
  countertop.position.y=.86*(cabinets.scale.y-1);
  notebook.visible=art12&&!harbor&&s.phase==='forecast'&&s.day===1;
  lunch.visible=roster.visible=!harbor;
  lunch.position.x=lowPass&&v?1.17:2.45;
  roster.position.x=lowPass&&v?8.81:7.55;
  pass.position.set(wx(layout.floor.passFurniture.x),0,wz(layout.floor.passFurniture.y));
  guideMark.visible=!art12&&!!guide?.target;
  if(guide?.target){
   guideMark.position.set(wx(guide.target.x),0,wz(guide.target.y));
   arrow.visible=!art12||!guide.near;
   arrow.position.y=calm?.55:.55+Math.sin(t*4)*.085;
   arrow.rotation.y=calm?0:t*.9;
   markerMat.color.set(guide.mode==='serve'?'#b8f1ac':'#ffdf8b');
  }
  alcoves.forEach((a,i)=>a.visible=!harbor&&layout.tables.length>=i+3);
  let mealCount=0,foodPieces=0;const mealKinds=new Set();
  let teaSeat='';
  for(let i=0;i<tables.length;i++){
   const item=tables[i],p=layout.tables[i];
   item.p.visible=!!p&&frame.view!=='ferry-table';item.rug.visible=art12&&!harbor&&i<2&&!!p;
   if(!p)continue;
   const x=wx(p.x),z=wz(p.z);item.p.position.set(x,0,z);
   for(let j=0;j<2;j++){
    const atSeat=o=>o.tableId===i&&(o.seatId??0)===j;
    const meal=item.meals[j],order=v?.orders?.find(o=>atSeat(o)&&(o.status==='eating'||o.status==='review'));
    meal.visible=!!order;
    if(order){
     const life=mealLife(order,t,DINER_TIMING.eat),stats=meal.userData.setDish(order.recipeId,life.portion);
     mealCount++;foodPieces+=stats.count;mealKinds.add(stats.kind);
     // The plate only appears after the sale lands. The last few cm settle onto the table.
     const arrival=art12&&!calm&&order.status==='eating'?1-smooth(0,.35,t-order.landedAt):0;
     meal.position.y=.88+.09*arrival;meal.position.z=.04+.09*arrival;
     if(art12&&life.portion>0)air.steam(x+meal.position.x,1.02,z+.04,.23*life.portion);
    }
    const {cup,drink}=item.cups[j];
    const owner=art12&&v?.orders?.find(o=>o.hearthTea&&atSeat(o)&&!['served','left','rejected'].includes(o.status));
    drink.material=owner?teaAmber:dark;
    if(owner){
     const cx=x+cup.position.x,cz=z+cup.position.z,age=t-owner.hearthTea.t;
     teaSeat=i+'-'+j;
     air.add(cx,1.045,cz,.83,calm?.5:.46+.3*(1-smooth(.3,1.65,age)));
     air.steam(cx,1,cz,.46);
    }
   }
  }
  element.dataset.hearthTea=teaSeat;
  const cable=harbor?pierCablePose(s,calm):null;
  if(harbor){
   if(cable&&!cableRig)cableRig=mealCable(pier.artist,pier.root,plate);
   cableRig?.(cable);
   element.dataset.harborCable=cable?cable.flying?'flying':'armed':'';
  }
  for(let i=0;i<3;i++){const item=stoves[i],p=layout.stoves[i],busy=v?.stations?.[p.id];item.p.position.set(wx(p.x),0,wz(p.z));if(harbor)item.p.rotation.y=[.354,-.168,.034][i];const type=p.unlocked?(item.vessels[p.type]?p.type:'WOK'):'LOCKED';for(const [k,g] of Object.entries(item.vessels))g.visible=k===type&&!(art12&&i===2&&type==='LOCKED');item.reserve.visible=art12&&i===2&&type==='LOCKED';item.flames.forEach((f,j)=>{f.visible=p.unlocked&&(s.phase!=='report')&&(!v||!!busy);f.scale.y=.17+.085*Math.sin(t*8+j*1.7);f.rotation.z=.14*Math.sin(t*6+j);});item.wisps.forEach((o,j)=>{const q=(t*.55+j*.25)%1;o.visible=p.unlocked&&!!busy;o.position.set(Math.sin(q*5+j)*.14,1.18+q*.75,Math.cos(q*4+j)*.09);o.quaternion.copy(camera.quaternion);o.scale.set(.23+q*.43,.35+q*.50,1);o.material.uniforms.time.value=t;o.material.uniforms.opacity.value=Math.sin(Math.PI*q)*.48;});}
  const ready=v?.orders?.filter(o=>o.status==='pickup')||[];passPlates.forEach((p,i)=>{p.visible=!!ready[i];if(ready[i])p.userData.setDish(ready[i].recipeId);});
  if(!actors.some(a=>a.kind==='appraiser'))delete element.dataset.nf11AppraiserPose;const ids=new Set(actors.map(a=>a.id));for(const [id,a] of byId)if(!ids.has(id)){a.root.visible=false;byId.delete(id);}
  for(const list of pool.values())for(const a of list)a.used=false;
  const guestModes=new Set(),guestSpecies=new Set();let eatCount=0,reviewCount=0;
  const ensemble=art12&&!harbor?firstShiftScene(s,t):null;
  for(const a of actors){const m=actor(a.kind,a.id,a.kind==='appraiser'?'appraiser':a.kind==='boarResident'?'boar':ldCrewSpecies(s,a.kind));m.used=true;m.root.visible=true;let direction=a.direction==='up'?'back':a.direction==='down'?'front':a.direction;if(!direction&&m.last){const dx=a.x-m.last.x,dz=a.y-m.last.y;if(Math.hypot(dx,dz)>.0004)direction=Math.abs(dx)>Math.abs(dz)?dx<0?'left':'right':dz<0?'back':'front';}if(a.seat&&a.order)direction=(a.order.seatId??0)===0?'right':'left';m.facing=direction||m.facing||'front';m.last={x:a.x,y:a.y};m.root.position.set(wx(a.x),a.seatBlend!=null?.37*a.seatBlend:a.seat?.37:0,wz(a.y));if(a.kind==='appraiser')element.dataset.nf11AppraiserPose=JSON.stringify({x:m.root.position.x,z:m.root.position.z,walk:!!a.walk,direction:a.direction,activity:a.activity,t});if(!art12&&a.order&&a.order.status==='entering'&&t-(a.order.doorAt??t)<.55){const q=clamp((t-(a.order.doorAt??t))/.55,0,1);m.root.position.z+=(1-q)*1.1;}const action=dinerAction(a,layout,s.cb3Trial&&s.phase!=='service'?null:v);if(m.stool){m.stool.visible=action.mode==='cook'&&!a.walk;if(m.stool.visible)m.root.position.y+=.12;}if(m.dish)m.dish.visible=action.mode==='carry';if(m.rank){m.rank.visible=(a.level||1)>1;m.rank.children[1].visible=(a.level||1)>2;}if(a.plate&&m.dish)m.dish.userData.setDish(a.plateRecipeId);
  // The legs, shoulders and gaze need the same destination before posing.
  const lifting=art12&&(harbor||s.activeWorld!=='cloud')&&a.kind==='chef'&&action.mode==='carry';
  const stove=action.mode==='cook'?action.station:null;
  const table=lifting&&guide?.near?layout.floor.tables[guide.table]:null;
  const look=shiftLook(ensemble,a,actors,calm);
  const targetYaw=stove||table?Math.atan2(wx((stove||table).x)-wx(a.x),wz(stove?stove.z:table.y)-wz(a.y)):look?.turn?look.yaw:harbor?a.yaw:undefined;
  const reaction=art12&&s.phase==='service'?dinerResponse(a,actors,t,calm):null;
  action.reaction=reaction;
  const life=m.update(t,{targetYaw,reaction,harborTale:harbor?s.cloudProgress.scene?.id:null,emotion:reaction?.emotion||(look?.joy?'joy':undefined),id:a.guestId||a.id,order:a.order,waiting:!!a.waiting,facing:m.facing,moving:!!a.walk,working:action.mode==='cook',carrying:action.mode==='carry',hearth:art12,calm,yaw:a.yaw,stride:a.stride,seatBlend:a.seatBlend,seated:!!a.seat,eating:a.order?.status==='eating',review:a.order?.status==='review'});if(a.order&&life){guestModes.add(life.mode);guestSpecies.add(a.kind);if(life.mode==='eat')eatCount++;if(life.mode==='review')reviewCount++;}
  const target=action.mode==='cook'?new T.Vector3(wx(action.station.x),({WOK:.95,POT:1.17,GRILL:1.07,STEAM:1.19})[action.type]||.95,wz(action.station.z)+.15):null;if(lifting){
   action.liftPlate=true;action.serve=guide?.near?guide.progress:0;
  }
  m.serviceRig?.update(action,t,!!a.walk,m.dish,target,a.kind,a.level||1,calm,a.id);
  if(look&&!reaction)playShiftLook(m,look);
  if(action.liftPlate&&guide?.hotLeft>0&&m.dish?.visible){
   m.dish.getWorldPosition(tmp);
   const warmth=Math.min(1,guide.hotLeft/.75);
   air.add(tmp.x,tmp.y+.11,tmp.z,.86,.68*warmth);
   air.steam(tmp.x,tmp.y+.1,tmp.z,.58*warmth);
  }
  }
  for(const [i,l] of lanterns.entries())l.intensity=(v?2.9:1.75)+.14*Math.sin(t*4.7+i*1.9)+.08*Math.sin(t*9.3+i);updateWeather(s,t,v);
  // ART12-E: shared natural-light direction for exterior and interior; high daytime sun, lower evening key.
  const evening=s.phase==='service'||s.phase==='report'||s.phase==='upgrade';
  if(art12!==gardenVisible){
    gardenVisible=art12;
    for(const a of pavers)a.tile.material=art12?a.aged:a.old;
  }
  if(art12){
    const target=oddpotRoomLight(harbor&&s.cloudProgress.scene?.id==='ending'?{...s,phase:'forecast'}:s);
    art14Light=oddpotLightFrame(story?null:art14Light,target,performance.now(),globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const {night,lamps}=art14Light,blend=(a,b,p=night)=>a+(b-a)*p;
    sun.position.set(blend(1,-5),blend(17,12),blend(9,10));sun.shadow.normalBias=.018;sun.shadow.bias=-.00025;sun.shadow.radius=4;
    const weather=ldWeatherId(s),wet=weather==='rain',fog=weather==='mist';
    scene.background.set('#343b36').lerp(nightColors.background,night);
    ground.material.color.set('#ffffff').lerp(nightColors.ground,night);
    ground.material.emissive.set(nightColors.emissive);ground.material.emissiveIntensity=.32*night;
    grassBatch.material.color.set('#ffffff').lerp(nightColors.grass,night);
    shrubBatch.material.color.set('#91a96c').lerp(nightColors.shrub,night);
    rockBatch.material.color.set('#a39e87').lerp(nightColors.rock,night);
    hemi.color.lerp(nightColors.hemi,night);hemi.intensity=blend(hemi.intensity,wet?.88:1.02);
    hemi.groundColor.set('#81916a').lerp(nightColors.groundColor,night);
    sun.color.lerp(nightColors.dusk,4*night*(1-night)*.48).lerp(nightColors.sun,night);
    sun.intensity=blend(sun.intensity,wet?.42:fog?.54:.66);
    for(const l of lanterns)l.intensity=blend(l.intensity,7.4,lamps);
    for(const [i,l] of diningFill.entries()){l.position.set(i===0?2.65:7.35,2.65,wz(frame.view==='ferry-table'?.817:harbor?.682:.62));l.color.set('#ffd09a');l.decay=2;l.intensity=(harbor?19:18)*lamps;}
    if(harbor){
     // A moving key leaves the peak of the galley bright while allowing
     // the lanterns to warm the seats and a cool rim along the landing.
     sun.position.set(blend(-3.32,-6.1),blend(14,11),blend(2.25,7.76));
     sun.intensity=blend(2.58,.61);
     hemi.color.set('#edf5ff').lerp(nightColors.hemi,night);
     hemi.groundColor.set('#a48075').lerp(nightColors.groundColor,night);
     hemi.intensity=blend(1.65,1.07);
     for(const l of lanterns)l.intensity=blend(1.58,4.57,lamps);
     const tier=pier.update(t,s.cloudProgress,night,lamps,calm,air);
     element.dataset.harborPlan='packet';
     element.dataset.harborTier=String(tier);
     element.dataset.harborActors=actors.map(a=>a.kind).join(',');
    }else{
    garden.glass.emissiveIntensity=.05+lamps*1.65;
    garden.pools.value=.31*lamps;
    for(const [x,y,z,size] of garden.bulbs)air.add(x,y+.18,z+.14,size,.86*lamps);
    }
    for(const x of harbor?[2.1,6.77]:[2.2,7.8])air.add(x,2.28,1.92,1.76,.6*lamps);
    for(const [i,item] of tables.entries()){
     item.wick.visible=item.p.visible&&lamps>.3;
     const flicker=calm?1:1+.08*Math.sin(t*4+i*2)+.05*Math.sin(t*7.7-i*.9);
     const serving=guide?.mode==='serve'&&guide.table===i&&!v.paused&&!v.breakAt;
     item.candle.intensity=item.wick.visible?(serving?1.72:.82)*lamps*flicker:0;
     item.wick.scale.y=(serving?.106:.055)*flicker;
     if(item.wick.visible)air.add(item.candle.position.x,1.17,item.candle.position.z,serving?1.1:.86,(serving?1:.78)*lamps*flicker);
    }
    for(let i=0;i<passPlates.length;i++){
     const dish=passPlates[i];
     if(dish.visible)air.steam(pass.position.x+dish.position.x,1.24+countertop.position.y,pass.position.z,.29);
    }
    element.dataset.art14Hour=String(target.hour);element.dataset.art14MainLamps=String(diningFill.length);element.dataset.art14LampStrength=lamps.toFixed(3);element.dataset.art14MainIntensity=diningFill[0].intensity.toFixed(3);element.dataset.art14aLampPositions=diningFill.map(l=>l.position.toArray().join(',')).join(';');
    fireflies.visible=!harbor&&evening&&!wet&&!fog&&frame.view==='restaurant';
    fireflyMat.uniforms.time.value=t;fireflyMat.uniforms.motion.value=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:1;fireflyMat.uniforms.pixelRatio.value=dpr;
   }else{for(const [i,l] of diningFill.entries()){l.position.set(5,2.95,wz(i===0?.52:.74));l.color.set('#ffe0ba');l.decay=1.8;}scene.background.set('#343b36');fireflies.visible=false;sun.position.set(-3,10,4);sun.shadow.normalBias=.03;sun.shadow.bias=0;sun.shadow.radius=1;hemi.groundColor.set('#76634d');}
   element.dataset.art13Night=art12&&evening?'1':'0';element.dataset.art13Fireflies=fireflies.visible?'16':'0';
  element.dataset.art12LockedStorage=art12&&stoves[2].reserve.visible?'1':'0';element.dataset.art12RugCount=art12?String(tables.filter(q=>q.rug.visible).length):'0';
  roomFrame=frame;
  camera.updateMatrixWorld(true);
  const inFrame=(x,y,z)=>{const q=tmp.set(x,y,z).project(camera);return Math.abs(q.x)<.98&&Math.abs(q.y)<.98&&Math.abs(q.z)<1;};
  if(art12){element.dataset.art13aVisibleGrass=String(blades.filter(([x,z,y])=>inFrame(x,y,z)).length);let visible=0;if(fireflies.visible)for(let i=0;i<fireflyPositions.length;i+=3){const [x,y,z]=fireflyPositions.slice(i,i+3),seed=x*1.7+z*.9,m=fireflyMat.uniforms.motion.value;if(inFrame(x+m*.17*Math.sin(t*.65+seed),y+m*.11*Math.sin(t*.9+seed),z+m*.15*Math.cos(t*.53+seed)))visible++;}element.dataset.art13aVisibleFireflies=String(visible);}else{element.dataset.art13aVisibleGrass='0';element.dataset.art13aVisibleFireflies='0';}
  air.finish(rh,calm?0:t);
  if(preview)return;
  renderer.render(scene,camera);element.dataset.nf11DrawCalls=String(renderer.info.render.calls);element.dataset.nf11Triangles=String(renderer.info.render.triangles);
  const c=canvas.getContext('2d');c.clearRect(0,0,w,h);
  if(!v){const section=parent.closest('.v016-scene');if(section){
   const anchors={stock:[.155,1.73/12,1.72],book:[.83,1.6/12,1.63],bento:[.245,.408,1.15],crew:[.755,.408,1.18],door:[.50,.93,.05]};
   for(const [key,[x,z,y]] of Object.entries(anchors)){const el=section.querySelector('.v016-'+key);if(!el)continue;const pt=project(x,z,y,w,h),q=y2bHotspotPosition(pt.x,pt.y,w,h);el.style.left=q.x+'px';el.style.top=q.y+'px';el.style.bottom='auto';el.style.transform='translate(-50%,-50%)';el.dataset.y2bAnchor='1';}
  }}else resetHotspots();
  if(s.phase==='upgrade'&&s.z2ed1FullRoom){for(const el of parent.closest('.stage')?.querySelectorAll('[data-growth-x]')||[]){const pt=project(Number(el.dataset.growthX),Number(el.dataset.growthY),.55,w,h);el.style.left=Math.max(36,Math.min(w-36,pt.x))+'px';el.style.top=Math.max(55,Math.min(h-45,pt.y))+'px';}}
  if(!v&&s.z2ed1FullRoom){const used=[];for(const el of parent.closest('.stage')?.querySelectorAll('[data-ui2-anchor]')||[]){const [x,z]=el.dataset.ui2Anchor.split(',').map(Number),pt=project(x,z,harbor&&el.dataset.act?.startsWith('ui2-prep:')?1:el.dataset.act==='ld-mailbox'?1.10:el.classList.contains('ld-noticeboard-object')?.65:.62,w,h);if(el.dataset.act==='ld-mailbox'){el.style.left=pt.x+'px';el.style.top=pt.y+'px';element.dataset.ldMailboxProjection=JSON.stringify([pt.x,pt.y]);continue;}if(el.classList.contains('ld-noticeboard-object')){el.style.left=pt.x+'px';el.style.top=pt.y+'px';element.dataset.ldNoticeboardProjection=JSON.stringify([pt.x,pt.y]);continue;}let px=Math.max(36,Math.min(w-36,pt.x)),py=Math.max(harbor?83:100,Math.min(h-120,pt.y));while(used.some(q=>Math.hypot(px-q.x,py-q.y)<(harbor?46:60))&&py<h-180)py+=60;used.push({x:px,y:py});el.style.left=px+'px';el.style.top=py+'px';}}
  const home=!v&&!(harbor&&s.cloudProgress.scene)?homeKitchenChatter(s,t,globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false):null;element.dataset.ldMorningThought=home?.kind==='thought'?home.text:'';
  const anchors=actors.map(a=>{const m=byId.get(a.id),staff=!a.order&&!a.guestId,kind=a.kind,headY=(a.seat?.37:0)+(staff?1.12:kind==='regular'?.93:kind==='critic'?1.42:kind==='gardener'?1.60:kind==='stargazer'?1.61:1.38),p=project(a.x,a.y,headY,w,h),feet=project(a.x,a.y,a.seat?.37:0,w,h);return {id:a.id,x:p.x,y:p.y,width:Math.max(20,Math.min(42,(feet.y-p.y)*.78)),height:Math.max(19,feet.y-p.y)};}).filter(a=>a.x>=0&&a.x<=w&&a.y>=0&&a.y<=h);
  const nfMarker=nfSyncCrewMarker(parent,anchors,w,h);
  const projectGuide=(x,z,height=.12)=>project(x,z,height,w,h);
  const tag=art12&&v?hearthTableAnchor(s,guide,projectGuide):null;
  if(tag)anchors.push(tag);
  if(cable)anchors.push(...pierCableAnchors(cable,projectGuide));
  const timers=[];
  if(ensemble)for(const stove of layout.stoves){
   if(!v.stations[stove.id])continue;
   const at=project(stove.x,stove.z,1.6,w,h);
   timers.push({x:at.x,y:at.y-13,width:74,height:26});
  }
  // A staff call cannot cover a basket lid, flame or countdown.
  if(harbor&&v)for(const stove of layout.stoves){
   if(!stove.unlocked)continue;
   const top=project(stove.x,stove.z,1.76,w,h),base=project(stove.x,stove.z,.47,w,h);
   anchors.push({id:'port-range-'+stove.id,x:top.x,y:top.y-8,width:44,height:base.y-top.y+11});
  }
  const dialogue=v?z2a2LiveSpeech(s,t,anchors,w,h,true,timers):[],speaking=new Set(dialogue.map(p=>p.actorId)),points=new Map(anchors.map(a=>[a.id,a]));
  let statusMarks=0,worldTextLabels=0;
  for(const a of actors){const p=points.get(a.id);if(!p)continue;
   if(v){const mark=a.order?hearthGuestMark(s,z2aOrderMark(a.order,t)):null;if(mark&&!speaking.has(a.id)){z2aDrawMark(c,p.x,p.y-12,mark,w,h);statusMarks++;}}
   else {const cue=home?.actor===a.id&&a.id!==nfMarker?home.text:null;if(cue){label(c,a.id==='home-chef'?{...p,y:p.y-19}:p,cue,w,h,home.kind==='thought',ldHomeSpeechPalette(s));worldTextLabels++;}}
  }
  for(const p of layout.stoves){const job=v?.stations?.[p.id];if(job){const at=project(p.x,p.z,1.6,w,h);if(!dialogue.some(q=>at.x>q.x-18&&at.x<q.x+q.width+18&&at.y>q.y-15&&at.y<q.y+q.height+15)){const waiting=art12&&guide?.station===p.id&&!guide.near&&!guide.helper&&!guide.relief;label(c,at,(waiting?'等你 · ':'')+Math.ceil(job.left)+'s',w,h);worldTextLabels++;}}}
  let speechArea=dialogue.reduce((n,p)=>n+p.width*p.height,0);
  for(const p of dialogue){
   z2a2DrawSpeech(c,p);
   if(!art12||!['review','upset'].includes(p.cue.kind)||speechArea+speakerArea>w*h*.06)continue;
   const m=byId.get(p.actorId),mood=m?.root.userData.emotion;
   if(!['joy','sad','cross'].includes(mood))continue;
   const at=speakerSeat(p,dialogue,anchors,w,h);
   if(at){
    speakerPortrait(c,at,m.kind,mood,speechOpacity(p.cue),m.root.userData.speakerTint);
    speechArea+=speakerArea;
   }
  }
  if(art12&&v&&s.phase==='service')drawHearthPath(c,s,guide,projectGuide,t,calm,false,tag);
  element.dataset.statusMarks=String(statusMarks);element.dataset.worldTextLabels=String(worldTextLabels);element.dataset.speechCount=String(dialogue.length);element.dataset.speechArea=String(speechArea/(w*h));element.dataset.speechText=dialogue.map(p=>p.lines.join('')).join('|');element.dataset.ux='z2a3';
  element.dataset.nfVisitActor=actors.find(a=>a.guestId&&!a.order)?.guestId||'';element.dataset.ldActivities=actors.filter(a=>a.activity).map(a=>a.kind+':'+a.activity).join(',');element.dataset.ldHomePositions=JSON.stringify(actors.filter(a=>a.activity).map(a=>[a.kind,a.x,a.y,!!a.walk]));element.dataset.ldCrew=actors.map(a=>ldCrewSpecies(s,a.kind)).filter(Boolean).join(',');const waiting=dinerQueueGuests(s,v?.time||0).length;element.dataset.lifeVersion='y6';element.dataset.guestModes=[...guestModes].join(',');element.dataset.guestSpecies=[...guestSpecies].join(',');element.dataset.eatingCount=String(eatCount);element.dataset.reviewCount=String(reviewCount);element.dataset.mealCount=String(mealCount);element.dataset.foodPieces=String(foodPieces);element.dataset.mealKinds=[...mealKinds].join(',');element.dataset.guestCount=String(actors.filter(a=>a.order&&!a.waiting).length);element.dataset.visibleGuestCount=String(actors.filter(a=>{if(!a.order||a.waiting)return false;const m=byId.get(a.id);if(!m?.root.visible)return false;const pt=tmp.set(m.root.position.x,m.root.position.y+.65,m.root.position.z).project(camera);return Math.abs(pt.x)<1&&Math.abs(pt.y)<1&&Math.abs(pt.z)<1;}).length);element.dataset.queueCount=String(waiting);element.dataset.tableCount=String(layout.tables.length);element.dataset.phase=s.phase;element.dataset.orderCount=String(v?.orders?.length||0);element.dataset.serviceTime=String(v?.time||0);element.dataset.guide=guide?.mode||'';element.dataset.guideTable=String(guide?.table??'');if(v&&Number(element.dataset.guestCount)>0&&Number(element.dataset.visibleGuestCount)===0){console.warn('Y4d guest projection',JSON.stringify(actors.filter(a=>a.order).map(a=>({id:a.id,x:a.x,y:a.y,status:a.order.status,waiting:a.waiting}))));throw Error('All live guests outside projection; fallback to original diner');}
  document.documentElement.dataset.oddpot3d='active';
 },dispose(){disposed=true;cameraLab?.dispose();for(const map of innMaps)map.dispose();element.remove();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});const errors=disposeSceneRenderer(scene,renderer);if(errors.length)console.warn('Oddpot diner resource release',errors);}};
}
