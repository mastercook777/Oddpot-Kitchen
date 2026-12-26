// Y3b: grip-bound cookware, driven exclusively by existing attack timelines.
import {meleePose,potIdlePose,otherToolPose,forkTwoHandPose,skillMotion,gaitPose,applyArm} from './three_y3d_pose.js?v=y5c3-hl7';
import {makeBattleStance,battleGrip,blendReady,battleBody} from './three_art31_stance.js?v=art31';
import {makeFootwork} from './three_character_form.js?v=hl7';
const clamp=x=>Math.min(1,Math.max(0,x));
// Deliberate windup, contact and recovery: contact is immediate in the existing sim.
export function weaponPose(f){
 const type=f.weapon?.type||'WOK',fx=f.attackFx;
 const active=fx?.ttl>0,p=active?clamp(1-fx.ttl/(fx.duration||.3)):1;
 const strike=active?Math.pow(1-p,1.7):0,follow=active?Math.sin(p*Math.PI):0;
 const guard=f.guardTime>0||f.shieldFlash>0;
 // Negative X arm is anatomical right; negative Z rotation opens it outwards.
 if(type==='WOK')return {type,left:[guard?-1.25:-.32,0,guard?.34:.76],right:[-.18-strike*.88,-strike*.70,-.93+strike*.52],lean:.06+strike*.17,twist:-strike*.43+follow*.12,strike};
 if(type==='POT')return {type,left:[-.10,0,.70],right:[.20-strike*1.60,-strike*.25,-.86+strike*.30],lean:.05+strike*.19,twist:-strike*.32,strike};
 if(type==='GRILL')return {type,left:[-.53-strike*.40,0,.28],right:[-.72-strike*.62,0,-.49],lean:.13+strike*.22,twist:-strike*.14,strike};
 return {type:'STEAM',left:[-.40-strike*.54,0,.35],right:[-.40-strike*.54,0,-.35],lean:.05+strike*.13,twist:0,strike};
}
export function createWeaponRig(T,hero,rounded){
 const {elbows,grips,body}=hero.rig;
 const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:.55});
 const iron=mat('#506769',.42),edge=mat('#ecdaac',.41),wood=mat('#794027'),copper=mat('#ce7941',.36),bamboo=mat('#d4aa68');
 function group(p){const g=new T.Group();p.add(g);return g;}
 function mesh(p,g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;}
 function box(p,m,x,y,z,w,h,d){return mesh(p,rounded(w,h,d,.025),m,x,y,z);}
 function cylinder(p,m,x,y,z,a,b,h){return mesh(p,new T.CylinderGeometry(a,b,h,24),m,x,y,z);}
 const sets={};for(const k of ['WOK','POT','GRILL','STEAM'])sets[k]=[group(grips[0]),group(grips[1])];
 // Facing +Z: negative X is the chef's anatomical right. Put spatula in that hand.
 const [spatula,shield]=sets.WOK;
 // Flared forged fish slice. The blade profile and slots read from either
 // side of the swinging hand, with the same tip used for the live sweep.
 cylinder(spatula,wood,0,-.17,0,.046,.039,.51);
 cylinder(spatula,copper,0,-.342,0,.051,.064,.085);
 const blade=new T.Shape();
 blade.moveTo(-.063,-.365);
 blade.bezierCurveTo(-.082,-.449,-.171,-.432,-.181,-.531);
 blade.lineTo(-.177,-.693);blade.quadraticCurveTo(0,-.756,.177,-.693);
 blade.lineTo(.181,-.531);blade.bezierCurveTo(.171,-.432,.082,-.449,.063,-.365);blade.closePath();
 for(const x of [-.069,0,.069]){
  const slot=new T.Path();slot.absellipse(x,-.57,.022,.078,0,Math.PI*2,false,0);
  blade.holes.push(slot);
 }
 const steel=new T.ExtrudeGeometry(blade,{depth:.035,bevelEnabled:true,bevelThickness:.01,bevelSize:.006,bevelSegments:1,curveSegments:6});
 mesh(spatula,steel,iron,0,0,-.0175).name='forge-slotted-blade';
 const rim=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.177,-.69,0),new T.Vector3(0,-.756,0),new T.Vector3(.177,-.69,0)),10,.019,6,false);
 mesh(spatula,rim,edge,0,0,0);
 const bladeBase=group(spatula),bladeTip=group(spatula);bladeBase.position.y=-.39;bladeTip.position.y=-.74;
 const lid=group(shield);lid.position.set(0,-.05,.13);lid.rotation.x=Math.PI/2;
 cylinder(lid,iron,0,0,0,.33,.317,.051);
 const dome=new T.LatheGeometry([[0,.022],[.315,.022],[.305,.047],[.268,.073],[.215,.103],[.13,.12],[0,.124]].map(p=>new T.Vector2(...p)),24);
 mesh(lid,dome,copper,0,0,0).name='forge-copper-lid';
 mesh(lid,new T.TorusGeometry(.312,.026,7,28),edge,0,.024,0).rotation.x=Math.PI/2;
 mesh(lid,new T.TorusGeometry(.19,.012,5,24),edge,0,.107,0).rotation.x=Math.PI/2;
 box(lid,wood,0,.145,0,.18,.071,.082);
 const [ladle,pot]=sets.POT;box(ladle,wood,0,-.15,0,.065,.38,.065);const spoon=mesh(ladle,new T.SphereGeometry(1,16,10),iron,0,-.39,0);spoon.scale.set(.13,.10,.055);
 const potBody=group(pot);potBody.position.set(0,-.30,0);
 cylinder(potBody,iron,0,0,0,.25,.21,.31);cylinder(potBody,copper,0,.16,0,.26,.26,.045);cylinder(potBody,edge,0,.19,0,.22,.23,.035);
 const handle=mesh(potBody,new T.TorusGeometry(.23,.025,8,24,Math.PI),wood,0,.15,0);handle.rotation.z=0;
 // Fork is parented to the torso, not to either hand; both hands grasp its
 // fixed shaft at local y=0 and -.30. Positive y is the rear counterweight.
 const fork=group(body);fork.name='battle-fork';fork.visible=false;
 cylinder(fork,wood,0,-.21,0,.036,.038,.92);
 cylinder(fork,copper,0,.225,0,.047,.042,.075);
 for(const y of [0,-.30]){cylinder(fork,wood,0,y,0,.046,.046,.105);for(let j=0;j<3;j++)cylinder(fork,copper,0,y+(j-1)*.036,0,.047,.047,.012);}
 cylinder(fork,iron,0,-.70,0,.047,.044,.17);
 box(fork,iron,0,-.78,0,.27,.065,.065);box(fork,copper,0,-.74,0,.14,.035,.075);
 for(const x of [-.10,0,.10]){box(fork,iron,x,-.89,0,.045,.22,.045);const tip=mesh(fork,new T.ConeGeometry(.035,.09,4),edge,x,-1.025,0);tip.rotation.z=Math.PI;}
 const forkRear=group(fork),forkFront=group(fork);forkFront.position.y=-.30;const forkTip=group(fork);forkTip.position.y=-1.07;let forkPose=null;
 // Both hands support a single basket; second hand has no duplicated object.
 const [basket,support]=sets.STEAM;basket.position.set(.29,-.09,.10);
 for(let i=0;i<2;i++){cylinder(basket,bamboo,0,i*.115,0,.25,.25,.115);cylinder(basket,wood,0,i*.115-.052,0,.26,.26,.025);}
 cylinder(basket,bamboo,0,.18,0,.25,.25,.045);box(basket,wood,0,.22,0,.12,.045,.05);

 // Cosmetic mastery meshes use the same rig in preview and live field.
 const mastery={WOK:[group(spatula),group(lid)],POT:[group(ladle),group(potBody)],GRILL:[group(fork)],STEAM:[group(basket)]};
 const [blade2,lid2]=mastery.WOK;
 box(blade2,copper,0,-.40,0,.12,.10,.085);box(blade2,edge,0,-.60,.033,.20,.035,.02);box(blade2,copper,0,-.52,.035,.045,.18,.023);
 const shieldRim=mesh(lid2,new T.TorusGeometry(.33,.027,8,40),copper,0,.035,0);shieldRim.rotation.x=Math.PI/2;
 for(let j=0;j<8;j++){const a=j*Math.PI/4;cylinder(lid2,edge,Math.cos(a)*.28,.066,Math.sin(a)*.28,.022,.022,.028);}
 cylinder(lid2,edge,0,.123,0,.105,.12,.032);
 const [ladle2,pot2]=mastery.POT;
 box(ladle2,copper,0,-.23,0,.089,.12,.089);for(const y of [-.12,.07]){const rim=mesh(pot2,new T.TorusGeometry(.246,.023,8,36),copper,0,y,0);rim.rotation.x=Math.PI/2;}
 for(let j=0;j<6;j++){const a=j*Math.PI/3;const rivet=mesh(pot2,new T.SphereGeometry(.033,10,8),edge,Math.cos(a)*.252,.025,Math.sin(a)*.252);rivet.scale.y=.8;}
 cylinder(pot2,copper,0,.23,0,.10,.12,.065);cylinder(pot2,edge,0,.27,0,.065,.065,.028);
 const [fork2]=mastery.GRILL;for(const y of [.24,-.49,-.70])cylinder(fork2,copper,0,y,0,.061,.061,.066);
 for(const x of [-.10,0,.10]){box(fork2,copper,x,-.78,.03,.055,.08,.04);box(fork2,edge,x,-.91,.025,.035,.12,.02);}
 const [basket2]=mastery.STEAM;
 for(const y of [-.02,.095,.21]){const rim=mesh(basket2,new T.TorusGeometry(.258,.023,8,36),copper,0,y,0);rim.rotation.x=Math.PI/2;}
 for(let j=0;j<4;j++){const a=j*Math.PI/2;const strap=box(basket2,edge,Math.cos(a)*.257,.10,Math.sin(a)*.257,.055,.22,.025);strap.rotation.y=Math.PI/2-a;}box(basket2,copper,0,.255,0,.16,.045,.075);
 for(const gs of Object.values(mastery))for(const g of gs)g.visible=false;
 const stance=makeBattleStance();
 const feet=makeFootwork(hero.root,hero.rig.legs,{clearance:.072});
 const up=new T.Vector3(0,1,0),pelvis=new T.Quaternion();
 const palm=new T.Vector3(),axis=new T.Vector3(),inverse=new T.Quaternion();
 let visibleMasteryParts=0,edgeTurn,lastCut;
 return {hide(){for(const pair of Object.values(sets))for(const g of pair)g.visible=false;fork.visible=false;for(const g of [...elbows,...grips])g.rotation.set(0,0,0);visibleMasteryParts=0;},masteryParts(){return visibleMasteryParts;},update(f,t=0,clock=t,reduced=false,gait=null,reaction=null){const p=weaponPose(f);for(const g of [...elbows,...grips])g.rotation.set(0,0,0);for(const [k,pair] of Object.entries(sets))for(const g of pair)g.visible=k===p.type;fork.visible=p.type==='GRILL';visibleMasteryParts=0;for(const [k,gs] of Object.entries(mastery))for(const g of gs){g.visible=k===p.type&&(f.weapon?.level||1)>1;if(g.visible)g.traverse(o=>{if(o.isMesh)visibleMasteryParts++;});}
  // Pose indices are anatomical left/right; negative-X arm is right.
  if(reduced&&!f.moving)t=0;
  const active=f.attackFx?.ttl>0&&!skillMotion(f);
  const duration=f.attackFx?.duration||(f.attackFx?.forkThrust?.30:.33);
  const phase=active?clamp(1-f.attackFx.ttl/duration):0;
  const cast=Math.sin(Math.PI*phase);
  const strength=reduced?0:cast*cast;
  const reach=phase<.33?Math.sin(phase/.33*Math.PI*.5)**2:
    Math.cos((phase-.33)/.67*Math.PI*.5)**2;
  const s=gait?.battle?stance(f,gait,clock,reduced,skillMotion(f),active,phase,hero.root.rotation.y):null;
  const grip=s?battleGrip(s):null;
  // Reach from the shoulder blades for the two-handed holds. The grip pair
  // and the rigid tool share one frame and stay in front of the tunic.
  const forward=s?(p.type==='GRILL'?.13:p.type==='STEAM'?.098:0):0;
  for(const arm of hero.rig.arms)arm.position.z=forward;
  if(s){
   s.reaction=reaction;
   body.position.set(0,0,0);
   body.rotation.set(0,0,0);
   hero.rig.head.rotation.set(0,0,reduced?0:.17*clamp((f.hurtFx||0)*3));
  }
  if(p.type==='WOK'){
   const m=meleePose(f,t),side=f.attackFx?.reverse?-1:1;
   if(s){
    blendReady(s,m,grip,['hand','direction','shield']);
    if(m.guard)m.shield=[.438,.59,.2];
    if(active&&f.attackFx.reverse&&!m.guard){
     m.shield[1]-=.037*cast;
     m.shield[0]+=.019*cast;
    }
    if(active&&!f.attackFx.reverse){
     const away=Math.sin(Math.PI*clamp((phase-.5)/.46))*s.r;
     m.hand[0]-=.062*away;
     m.hand[1]+=.065*away;
    }
   }
   const drive=Math.sin(phase*Math.PI*2)*strength;
   const wind=reduced||active||m.guard?0:clamp(f.hearthStep?.wind||0);
   body.rotation.x=m.lean+.10*strength-.045*wind+
    (active&&f.moving?.05*(1-cast):0);
   body.rotation.y=m.yaw;
   body.rotation.z-=.095*side*drive;
   body.position.y-=.041*strength+.019*wind;
   if(hero.rig.head){
    if(!s)hero.rig.head.rotation.y-=m.yaw*.58;
    hero.rig.head.rotation.x+=.063*drive;
   }
   if(s)battleBody(hero.rig,s,false);
   const hand=applyArm(T,hero.rig,0,m.hand,[-1,-.2,-.3],m.direction).hand;
   if(f.hearthStep){
    // When the torso drops, the old low recovery would put the edge under
    // the floor. Lift the wrist in the vertical plane of the existing cut.
    const q=body.quaternion;
    const y=palm.set(...hand).applyQuaternion(q).y+body.position.y;
    // Include the flared corners, also during the non-unit cross-fade.
    const min=((s?.211:.17)-y)/.74;
    axis.set(...m.direction).normalize().applyQuaternion(q);
    if(axis.y<min){
     const factor=Math.sqrt((1-min*min)/Math.max(1e-9,1-axis.y*axis.y));
     axis.set(axis.x*factor,min,axis.z*factor).applyQuaternion(inverse.copy(q).invert());
     applyArm(T,hero.rig,0,m.hand,[-1,-.2,-.3],axis.toArray());
    }
   }
   applyArm(T,hero.rig,1,m.shield,[1,-.2,-.3]);
   // Roll the blade while chambering. A first swing has no prior wind-up,
   // so guide the edge into position while preserving the live tip path.
   const rest=s?-.39+.22*s.r:f.hearthStep?-1.07:.12;
   const edge=active?(f.attackFx.reverse?-.42:.42):m.yaw>0?-.42:.42;
   const aligned=active?Math.min(1,(1-m.p)*3):wind;
   const roll=rest+(edge-rest)*aligned;
   const dt=clock-lastCut;
   edgeTurn=lastCut==null||dt<0||dt>.24||reduced?roll:
    edgeTurn+(roll-edgeTurn)*(1-Math.exp(-dt*46));
   lastCut=clock;
   spatula.rotation.set(0,edgeTurn,0);
   if(s)shield.rotation.set(m.guard?-.15:grip.tilt,.44,grip.roll);
   else shield.rotation.set(m.guard?-.19:f.hearthStep?-1.30:-.46,m.guard?-.36:.25,m.guard?-.10:.30);
  }
  else if(p.type==='POT'){
   // The ladle casts forward. The counterweight comes up against the hip
   // without switching to an unrelated set of Euler angles on release.
   const m=potIdlePose(f,t),g=gaitPose(f,t);
   m.pot[0]+=.04;m.pot[1]+=.069;
   if(s){
    m.pot[0]=Math.max(.505,m.pot[0]);
    m.pot[1]=Math.max(.646,m.pot[1]);
    blendReady(s,m,grip,['hand','direction','pot']);
   }
   const mix=(a,b)=>a.map((v,i)=>v+(b[i]-v)*reach);
   applyArm(T,hero.rig,0,mix(m.hand,[-.208,.727,.251]),[-1,-.2,-.25],
    mix(m.direction,[.22,.06,.98]));
   applyArm(T,hero.rig,1,mix(m.pot,s?[.501,.655,.106]:[.486,.642,.116]),[1,-.2,-.3]);
   ladle.rotation.set(0,0,0);pot.rotation.set(0,0,0);
   body.rotation.x=g.lean+.12*strength;
   body.rotation.y=g.yaw-.29*reach;
   body.position.y-=.024*strength;
   if(s){
    battleBody(hero.rig,s,false);
    pot.rotation.x=-body.rotation.x*.88+.14*s.arm;
    pot.rotation.z=-body.rotation.z*.8+.045;
   }
  }
  else if(p.type==='GRILL'){
   // Ease the last wrist rotation after the axial recovery. Neither the
   // contact interval nor the thrust/retract trajectory is retimed.
   let sample=f;
   if(active&&f.attackFx.forkThrust&&phase>.85){
    const u=clamp((1-phase)/.15);
    const tail=.075*(u+u*u*(3-2*u));
    const ttl=tail*duration;
    sample={moving:f.moving,weapon:f.weapon,attackFx:{...f.attackFx,ttl}};
   }
   const m=forkTwoHandPose(sample,t,grip);forkPose=m;
   if(s){m.right[2]+=forward;m.left[2]+=forward;}
   // Carry the shaft across the shoulder, already half turned. As the tip
   // levels for the thrust the existing locked axis takes over completely.
   const carry=clamp(m.direction[1]/.46);
   body.rotation.x=m.lean;
   body.rotation.y=s?m.yaw:m.yaw-.61*carry;
   if(!s&&hero.rig.head)hero.rig.head.rotation.y-=body.rotation.y*.76;
   if(m.axialLocked){body.rotation.z=0;body.position.y=0;}
   if(s)battleBody(hero.rig,s,m.axialLocked);
   applyArm(T,hero.rig,0,m.right,[-1,-.5,-.2],m.direction);applyArm(T,hero.rig,1,m.left,[1,-.5,-.2],m.direction);
   fork.position.set(...m.right);fork.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),new T.Vector3(...m.direction));
  }else if(p.type==='STEAM'){
   const m=otherToolPose(f,t);
   const h=s?grip.height+.048*reach+Math.min(.051,Math.max(0,m.right[1]-.532)):m.right[1]+.067+.113*reach;
   const z=s?forward+grip.z+.033*reach:.212+.018*reach;
   body.rotation.x=m.lean-.074*strength;
   body.rotation.y=m.yaw;
   // A single rigid basket: both palms meet the near arc of the same rim.
   applyArm(T,hero.rig,0,[-.156,h,z],[-1,-.3,-.2]);
   applyArm(T,hero.rig,1,[.156,h,z],[1,-.3,-.2]);
   if(s)battleBody(hero.rig,s,false);
   basket.position.set(.156,s?-.092:-.052,s?.244:.205);
   // Level the stack around its two-hand support as the chef leans into a run.
   basket.rotation.set(s?-.85*body.rotation.x:0,0,0);
  }
  if(s?.lag)body.quaternion.premultiply(pelvis.setFromAxisAngle(up,s.lag));
  if(gait&&!gait.battle){
   const targetYaw=hero.root.rotation.y;
   const floor=feet(clock,{targetYaw,moving:gait.walking,calm:reduced||f.skillFx>0},gait);
   // Do not rotate the aim line with the hips. Preserve both grips and
   // the trajectory used by live blade sweeps and axial fork strikes.
   const delta=targetYaw-floor.heading;
   const attacking=active||f.guardTime>0||f.skillFx>0;
   const adjust=attacking||gait.walking?delta:Math.atan2(Math.sin(delta),Math.cos(delta))*.28;
   body.quaternion.premultiply(pelvis.setFromAxisAngle(up,adjust));
   if(!attacking)hero.rig.head.rotation.y+=floor.lead*.43;
  }
 },forkWorld(){if(!fork.visible)return null;hero.root.updateMatrixWorld(true);const rear=forkRear.getWorldPosition(new T.Vector3()),tip=forkTip.getWorldPosition(new T.Vector3());return {rear,tip,axis:tip.clone().sub(rear).normalize(),phase:forkPose?.phase||'idle',locked:!!forkPose?.axialLocked};},forkGripError(){if(!fork.visible)return null;hero.root.updateMatrixWorld(true);return Math.max(forkRear.getWorldPosition(new T.Vector3()).distanceTo(grips[0].getWorldPosition(new T.Vector3())),forkFront.getWorldPosition(new T.Vector3()).distanceTo(grips[1].getWorldPosition(new T.Vector3())));},bladeWorld(){hero.root.updateMatrixWorld(true);return {base:bladeBase.getWorldPosition(new T.Vector3()),tip:bladeTip.getWorldPosition(new T.Vector3())};
 }};
}
