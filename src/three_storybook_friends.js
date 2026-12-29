// The cast owns gestures, speech and hand poses. The restaurant maps these to the
// real stove, aisle, counter and dining table during a performance.
import {makeLivingCrew} from './three_ld01_crew.js?v=art44';
import {friendMouth} from './friends_performance.js?v=art48';
import {applyArm} from './three_y3d_pose.js?v=y5c3-hl8';
import {ramp,sides} from './three_finale_props.js?v=cb3-art39b';

import {doorAct} from './three_storybook_door.js?v=art48';

const travel=['mushroom','pack','pan'];
const meet=['knock','recognize','parcel','rest','warm','tomorrow'];
const morning=['early','delivery','home','roles','carry','welcome','together'];
export function friendAct(shot){
 return travel.includes(shot)?'travel':meet.includes(shot)?'meet':morning.includes(shot)?'morning':doorAct(shot);
}

const {PI,sin,cos}=Math;
const beat=(t,a,b)=>sin(PI*ramp(t,a,b));
const mix=(a,b,u)=>a+(b-a)*u;
const copper='#c85c25',brass='#f8b04c',iron='#433437',wood='#844622';

// A light field pan turns around the paw, not around the middle of the bowl.
function fieldPan(a,parent){
 const grip=a.join(parent);grip.name='travel-pan';
 a.relief(grip,'pan-grip',b=>{
  b.taper([0,-.102,0],[0,.222,0],.024,.019,wood,12);
  for(const y of [-.095,.108])b.taper([0,y,0],[0,y+.03,0],.026,.026,brass,12);
 });
 const bowl=a.join(grip,0,.304,-.006);
 bowl.rotation.x=PI*.5;
 a.relief(bowl,'camp-skillet',b=>{
  b.turn(0,0,0,[[-.038,0,wood],[-.039,.131,copper],[-.029,.151,brass],
   [-.015,.157,copper],[.026,.177,copper],[.044,.181,brass],
   [.051,.173,iron],[.034,.16,iron],[-.013,.123,'#61443b'],[-.014,0,iron]],24);
  for(const k of sides)b.ellipse(.042*k,.004,.12,.012,.01,.012,brass);
 });
 return grip;
}

// An empty glazed plate on a wooden tray. The brass studs locate the grips.
// No dish is served, awarded or deducted by the rehearsal.
function placeSetting(a,parent){
 const tray=a.join(parent);tray.name='service-tray';
 a.relief(tray,'turned-walnut',b=>{
  b.turn(0,0,0,[[0,0,wood],[0,.19,wood],[.022,.215,'#ab582f'],[.031,.219,brass],
   [.044,.219,wood],[.043,.199,'#c27542'],[.029,.192,'#d08a48'],[.029,0,wood]],28);
  for(const k of sides){
   b.taper([k*.125,.038,-.11],[k*.191,.038,-.11],.017,.017,wood);
   b.ellipse(k*.185,.051,-.11,.012,.009,.012,brass);
  }
 });
 const cream='#ffefc4',green='#458b71';
 a.relief(tray,'green-rim-plate',b=>{
  b.turn(0,.029,0,[[0,0,green],[.001,.087,cream],[.018,.101,cream],
   [.039,.16,green],[.052,.168,cream],[.053,.149,green],[.049,.144,cream],
   [.028,.096,cream],[.023,0,cream]],28);
 });
 return tray;
}

export function makeFriendScenes({a,scene,inn,chef,friend,eyes,shade,stove,frame}){
 const {T}=a;
 const props=a.join(scene),bunny=makeLivingCrew(T,a.rounded,'rabbit');
 props.name='third-place';
 props.add(bunny.root);
 friend.rig.grips[1].name='pan-paw';
 bunny.rig.grips[0].name='tray-left';
 bunny.rig.grips[1].name='tray-right';
 const shadow=a.contact(props,0,.006,0,.74,.618),tray=placeSetting(a,props),pan=fieldPan(a,props);
 const trayShadow=a.contact(props,.422,.536,.368,.76,.694,.79);
 const pupils=[];
 bunny.rig.head.traverse(part=>{
  if(part.name==='pupil'||part.name==='eye-glint')pupils.push({part,rest:part.position.clone()});
 });
 const gaze=(parts,x,y)=>{
  for(const {part,rest} of parts){
   part.position.copy(rest);
   part.position.x+=.009*x;
   part.position.y+=.009*y;
  }
 };
 const paw=(actor,i,x,y,z)=>applyArm(T,actor.rig,i,[x,y,z],[sides[i],-.46,-.57]);
 const poseBones=actor=>{
  const {body,head,arms,elbows,legs,ears=[]}=actor.rig;
  return [actor.root,body,head,...arms,...elbows,...legs,...ears];
 };
 const joints=[...poseBones(chef),...poseBones(friend),...poseBones(bunny),inn.gate,tray];
 const last=joints.map(o=>({o,p:o.position.clone(),q:o.quaternion.clone()}));
 let cut,blend=false;
 const cue={};
 const hinge=inn.gate.quaternion.clone();
 function hide(){
  props.visible=false;cut=null;
  gaze(eyes,0,0);
 }
 // Keep every advancing shot connected to the last displayed pose, including
 // an impatient early page turn. Hand contacts are solved after blending.
 function enter(shot,continuous,reduced){
  if(shot===cut)return;
  blend=continuous&&!reduced&&friendAct(shot)===friendAct(cut);
  if(blend)for(const j of last){j.p.copy(j.o.position);j.q.copy(j.o===inn.gate?hinge:j.o.quaternion)}
  cut=shot;
 }
 function settle(age){
  if(!blend)return;
  const k=1-ramp(age,0,.434);
  if(k<=0)return;
  for(const {o,p,q} of last){
   o.position.lerp(p,k);o.quaternion.slerp(q,k);
  }
 }
 const target=new T.Vector3();
 function carryTray(offer,take,lift){
  // Slide the same tray across the counter. The cook's wrist stays at the
  // left rim until both little paws close on the handles under the plate.
  const tr=tray.position;
  if(offer>0&&lift<1){
   const hand=chef.rig.grips[1].getWorldPosition(target);
   hand.lerp(new T.Vector3(tr.x-.217,tr.y+.027,tr.z-.062),offer*(1-lift));
   chef.reachTo(1,hand.toArray());
  }
  if(take>0)for(const [i,k] of sides.entries()){
   const {arms,body,grips}=bunny.rig;
   grips[i].getWorldPosition(target);
   target.lerp(new T.Vector3(tr.x+k*.177,tr.y+.051,tr.z-.112),take);
   body.worldToLocal(target);
   arms[i].position.z=Math.min(.058,Math.max(0,target.z-.158));
   paw(bunny,i,target.x,target.y,target.z);
  }
  trayShadow.position.x=tr.x;trayShadow.position.z=tr.z;
  trayShadow.material.opacity=.77-.535*lift;
 }

 function play({state,act,shot,script,age,line,t,reduced,w,h,spokenAt,continuous}){
  enter(shot,continuous,reduced);
  const out=act==='travel',night=act==='meet',day=act==='morning';
  const helper=!day||(script?.helper??!!state.crew?.helper?.hired);
  const met=script?.met??state.nfStory?.completed?.includes('hearth.crew.rabbit.meet')??false;
  const rabbitSays=['myTurn','sunup','stepAside','knock','parcel','warm','early','home','carry'].includes(shot);
  const ahuSays=['forgot','firstKnock','firstGuest','mushroom','pan','recognize'].includes(shot)||shot==='roles'&&helper;
  const sprite=rabbitSays?'rabbit':ahuSays?'raccoon':'chef';
  const speaker=script?.line?.sprite??sprite;
  const variant=script?.variant||(!met&&['early','delivery'].includes(shot)?shot+'-new':
   !helper&&['roles','welcome'].includes(shot)?shot+'-alone':shot);
  const words=shot!=='together'&&speaker===sprite&&!reduced&&Number.isFinite(spokenAt)&&spokenAt>=0?
   friendMouth(shot,spokenAt,script||{shot,met,helper,variant,line:{sprite}}):'';
  // At rest, take a readable pose within each sentence. Without a voice the
  // same action plays once on the page clock, never as a lip-sync loop.
  const s=reduced?({pan:2.34,home:3.94,roles:3.75,parcel:1.2}[shot]??8):line;
  Object.assign(cue,{s,age,met,helper,act,shot,continuous:blend,reduced});
  const breathe=reduced?0:.014*sin(2.19*t);
  props.visible=true;
  bunny.root.visible=shadow.visible=!out;
  friend.root.visible=shade.visible=helper;
  tray.visible=trayShadow.visible=day;
  pan.visible=out;
  stove.cloth.visible=false;
  if(stove.pot){
   stove.pot.position.set(out?-.69:-.315,.535,.446);
   stove.pot.rotation.y=day?.95:-.29;
  }
  let lens;
  const cook={x:-.027,z:-.086,yaw:.252,nod:.073+breathe,look:.426,tilt:.035,lean:.025,reach:.31,
   mood:'neutral',viseme:sprite==='chef'?words:''};
  const ahu={x:-.857,z:-.057,yaw:.489,look:.397,nod:-.063-breathe,tilt:.074,ear:0,mood:'eager'};
  const bun={x:.724,y:0,z:-.057,yaw:-.357,look:-.364,nod:.013+breathe,tilt:-.049,mood:'eager',
   ear:0,lean:.043,down:0};
  let watch=0,offer=0,hold=0,take=0,lift=0,panUp=0,swing=0;
  let after=()=>{};

  if(act==='closing'||act==='opening'){
   // Neutral hands, no tray. The aisle owns the walk, gate contacts and
   // eyelines. Keep expressions, ears and visemes on the recorded clock.
   const shy=shot==='myTurn',ask=shot==='forgot',ears=shot==='firstKnock';
   cook.look=ahu.look=bun.look=0;
   cook.mood=ask?'neutral':'joy';
   cook.reach=0;
   ahu.mood=ask||ears?'eager':'joy';
   ahu.ear=ask?.7:.31;
   bun.mood=shy?'neutral':ears||shot==='stepAside'?'eager':'joy';
   bun.ear=shy?-.52+.96*ramp(s,.41,1.2):ears?.96*ramp(s,.26,.51):.5;
   lens=[0,.86,0,5,0,.62,.34];
  }else if(out){
   const quest=shot==='mushroom',pack=shot==='pack',show=shot==='pan';
   const scamper=quest?beat(s,4.387,6.147):0;
   const choose=pack?beat(s,1.334,3.365):0;
   const back=show?ramp(s,4.02,4.932):0;
   panUp=show?ramp(s,.88,1.86)*(1-ramp(s,2.87,3.87)):0;
   swing=show?ramp(s,1.931,2.482)*(1-ramp(s,2.524,3.454)):0;
   const step=pack?ramp(age,.36,1.166):show?1:0;
   cook.x=-.447-.148*step;cook.z=-.058-.083*step;
   cook.yaw=.434+.183*choose;cook.look=.322+.225*step;
   cook.nod+=.143*beat(s,.49,1.117)+.158*scamper-.151*panUp;
   cook.tilt+=.15*panUp-.16*choose;
   cook.mood=pack||scamper>.42||back>.5?'joy':'eager';
   ahu.x=.406;ahu.z=-.031;ahu.yaw=-.441+.241*panUp;
   ahu.look=-.349+.265*scamper+.32*panUp;
   ahu.ear=scamper+panUp+.53*choose;
   ahu.nod+=.224*scamper+.207*swing+.19*beat(s,4.316,5.134);
   ahu.tilt-=.136*scamper+.162*swing;
   ahu.mood=panUp>.56?'focus':scamper>.22||back>.57?'joy':'eager';
   lens=[-.032+.115*step,.832,.287,4.91-.097*step,.016-.045*step,.614,.337];
   after=()=>{
    const hop=scamper*sin(16*s);
    friend.rig.body.rotation.z=-.112*scamper+.082*hop+.142*swing;
    friend.rig.body.rotation.x+=.093*scamper+.111*swing;
    friend.rig.tail.rotation.x=.412*ahu.ear;
    // Two quick bounds over the counter stand in for the runaway mushroom.
    paw(friend,0,-.158-.121*scamper-.069*hop,.55+.118*scamper+.061*hop+.168*back,.157+.041*scamper);
    paw(friend,1,.261+.057*panUp-.051*swing,.495+.225*panUp+.061*swing+.105*scamper,
     .046+.131*swing-.137*scamper);
    if(pack)applyArm(T,chef.rig,1,[.334+.102*choose,.591+.162*choose,.146],[1,-.47,-.53]);
    for(const [i,k] of sides.entries()){
     chef.rig.legs[i].rotation.x=k*.319*sin(2*PI*step);
     chef.rig.legs[i].position.y+=.046*Math.max(0,k*sin(2*PI*step));
    }
   };
  }else if(night){
   const knock=shot==='knock',know=shot==='recognize',parcel=shot==='parcel',rest=shot==='rest',warm=shot==='warm';
   const arrive=knock?ramp(age,.015,.736):1;
   const surprise=parcel?beat(s,.23,1.596):0;
   const notice=know?ramp(s,.25,.86):parcel?1-ramp(s,1.216,2.22):0;
   const feet=parcel?ramp(s,3.06,4.115)*(1-ramp(s,5.051,6.026)):0;
   const toe=parcel?beat(s,4.04,4.57)+.63*beat(s,4.57,5.131):0;
   const gate=parcel?ramp(s,2.68,3.99):knock||know?0:1;
   const enterRoom=rest?ramp(s,1.443,3.268):warm||shot==='tomorrow'?1:0;
   const settleIn=warm?beat(s,.841,2.994):0;
   const hopeful=warm?ramp(s,2.65,3.575):0;
   const bye=shot==='tomorrow'?beat(s,.692,2.261):0;
   const turn=knock?ramp(age,.196,.93):1;
   inn.gate.rotation.y=gate*1.49;
   cook.yaw=.092+.758*turn-.527*enterRoom-.498*notice;
   cook.look=.128+.561*turn-.186*enterRoom-1.388*notice;
   cook.nod+=.228*feet+.137*settleIn+.168*beat(s,.397,1.077)*(rest||bye?1:0);
   cook.mood=rest||bye||surprise>.31||hopeful>.28?'joy':turn<.62?'focus':'eager';
   ahu.yaw=.32+.395*turn-.333*enterRoom-.16*notice;
   ahu.ear=knock?beat(age,.06,.805):notice+.35*surprise;
   ahu.look=.141+.469*turn-.373*enterRoom-.175*notice;
   ahu.nod+=.188*feet+.126*(know?beat(s,1.11,1.89):0);
   ahu.mood=know&&s>2.31||warm||bye?'joy':'eager';
   const brake=knock?beat(age,.33,.99):0;
   const hop=sin(enterRoom*PI*2)**2;
   bun.x=.776-.117*(1-arrive)-.049*enterRoom+.063*toe;
   bun.z=-1.356-.32*(1-arrive)+.171*gate+.074*toe+1.109*enterRoom;
   bun.y=.072*arrive*(1-ramp(enterRoom,.064,.335))+.061*hop;
   bun.yaw=-.233-.119*enterRoom;
   bun.lean+=.178*brake+.098*settleIn+.089*feet;
   bun.look=-.145-.255*notice-.198*enterRoom;
   bun.nod+=.17*brake+.346*feet+.15*settleIn-.129*hopeful;
   bun.tilt+=.22*surprise-.083*settleIn;
   bun.ear=.866*surprise+.896*hopeful-.67*brake-.706*settleIn;
   bun.down=feet+.545*settleIn;
   bun.mood=knock?'neutral':surprise>.3||hopeful>.5?'eager':settleIn>.24||bye||parcel?'joy':'neutral';
   const toward=knock?ramp(age,.152,1.953):know?1-ramp(age,.09,.829):parcel?1:0;
   // Stay outside the counter. Carry the same composition from the gate
   // to the warm side of the stove, even when the actors look down.
   const threshold=toward*(1-enterRoom);
   lens=[.045+.162*threshold,.838,.328-.241*threshold,
    5.04-.164*threshold,.025+.028*threshold,.61-.053*threshold,.336];
   if(rest)lens=[.207-.162*enterRoom,.838,.087+.241*enterRoom,
    4.876+.164*enterRoom,.053-.028*enterRoom,.557+.053*enterRoom,.336];
   after=()=>{
    const tap=knock?beat(age,.036,.34)+.83*beat(age,.34,.586):0;
    const beckon=rest?beat(s,1.11,2.784):0;
    if(rest||bye)applyArm(T,chef.rig,1,[.341+.067*beckon,.604+.191*beckon+.225*bye,
     .097+.079*beckon],[1,-.54,-.57]);
    if(know)paw(friend,1,.246,.508+.193*beat(s,.346,2.342),.161);
    for(const [i,k] of sides.entries()){
     const leg=bunny.rig.legs[i],step=sin(4*PI*enterRoom);
     leg.rotation.x=-.45*step-.361*brake-(i?.387:0)*toe;
     leg.position.y+=.053*hop+(i?.082:0)*toe;
     const restPaw=(1-gate)*arrive;
     const gather=settleIn+hopeful*.63;
     paw(bunny,i,k*(.153-.079*gather),.498+.172*restPaw+.18*gather+.112*(tap*i+surprise*(1-i))+.186*bye*i,
      .14+.066*restPaw+.047*settleIn);
    }
   };

  }else{
   const early=shot==='early',delivery=shot==='delivery',home=shot==='home',roles=shot==='roles';
   const carry=shot==='carry',welcome=shot==='welcome',end=shot==='together';
   const arrive=early?ramp(age,.047,met?1.235:1.689):1;
   const step=sin(PI*2*arrive);
   const bow=!met&&early?beat(s,1.423,2.392):0;
   const run=home?beat(s,.648,2.321):0;
   const quiet=home?ramp(s,2.475,3.788)*(1-ramp(s,4.432,5.661)):0;
   const answer=home?ramp(s,4.337,5.737):0;
   const turn=roles&&helper?ramp(s,.067,.682)*(1-ramp(s,1.365,2.105))+.86*ramp(s,3.146,4.368):0;
   const hot=roles&&helper?beat(s,2.131,3.315)+.72*beat(s,4.42,6.456):0;
   const change=welcome&&helper?ramp(s,2.62,3.221):0;
   const call=welcome&&helper?beat(s,2.84,3.76):0;
   const greet=welcome?beat(s,.645,2.065):0;
   const salute=end?ramp(s,.715,1.466):0;
   watch=helper?(end?1:welcome?ramp(s,7.926,8.91):0):0;
   const yes=carry?beat(s,.183,.872):0;
   const serving=carry?beat(s,2.015,3.566):0;
   const smile=welcome||end;
   const depart=end?ramp(age,.279,2.787):0;
   offer=roles?ramp(s,.379,helper?1.924:1.508):carry||smile?1:0;
   hold=roles?ramp(s,.061,.379):offer;
   take=carry?ramp(s,.087,.695):smile?1:0;
   lift=carry?ramp(s,.743,1.52):smile?1:0;
   tray.position.set(.409+.192*offer+.078*lift,.533+.099*lift+.024*serving,.316-.011*offer+.031*lift);
   const together=turn+change;
   cook.x=.018;cook.z=-.032;cook.yaw=.312-.267*offer-.287*together+.152*lift;
   cook.look=.448-.892*together-.491*depart;
   cook.lean+=.066*offer*(1-lift)+.059*watch;
   cook.nod+=.179*offer*(1-lift)+.079*quiet+.134*yes-.084*answer+.105*(greet+watch);
   cook.tilt+=.133*quiet+.097*hot-.113*change;
   cook.mood=early&&met||greet>.17||end||serving>.34?'joy':delivery||answer>.16?'eager':'neutral';
   ahu.look-=.119*hot+.397*depart;
   ahu.yaw-=.264*depart;
   ahu.ear=.852*turn+.702*call+.68*yes+.916*salute;
   ahu.nod+=.12*turn+.223*hot+.149*yes+.152*call+.197*(end?beat(s,.439,1.276):0);
   ahu.tilt+=.163*change-.13*run;
   ahu.mood=end?salute>.23&&s<1.82?'joy':'neutral':greet>.38||call>.31||carry?'joy':'eager';
   bun.x=.739-.043*offer+.024*step;
   bun.z=-1.498+1.474*arrive;
   bun.y=.072*beat(arrive,.025,.452)+.077*step*step;
   bun.lean+=.124*bow+.091*quiet+.067*run;
   bun.nod+=.177*bow+.168*quiet+.24*yes-.113*answer+.117*offer*(1-lift);
   bun.tilt-=.137*quiet-.077*turn-.111*serving;
   bun.down=.908*quiet+.683*offer*(1-lift)-.536*answer;
   bun.yaw=-.301+.127*offer+.096*depart;
   bun.look=-.406-.181*turn+.231*serving+.198*depart;
   bun.ear=.69*greet+(early?beat(s,2.47,3.724):0)+.73*run-.927*quiet+.819*answer+.84*turn+yes+.43*lift;
   bun.mood=quiet>.29?'neutral':smile||yes>.41||serving>.48?'joy':met||!early?'eager':'neutral';
   // Hold the room during the confession. The tray crosses the picture,
   // then all three positions can be read together in the final tableau.
   // The off-axis lens sees beyond the side posts in very wide embeds.
   const span=1-.164*ramp(w/h,.96,2.08);
   const entry=early?1-arrive:0;
   lens=[.02+(helper?0:.121)+.102*entry+.071*quiet,.827,.285+.175*depart-.25*entry,
    ((helper?4.76:4.54)+.26*entry+.17*depart)*span,.015+.026*entry,
    .615+.052*depart-.04*entry,.336];
   after=()=>{
    if(delivery)applyArm(T,chef.rig,1,[.348,.579+.137*beat(s,.682,1.831),.135],[1,-.56,-.49]);
    if(roles||welcome||end){
     const welcomeWave=welcome?beat(s,.453,1.965):0;
     applyArm(T,chef.rig,0,[-.338-.123*change,.558+.114*change+.17*welcomeWave,.178],[-1,-.46,-.48]);
    }
    if(helper){
     paw(friend,1,.187+.104*turn+.131*salute,.496+.216*turn+.161*call+.29*salute,.097+.057*hot+.026*salute);
     friend.rig.tail.rotation.y+=salute*(.343+.076*sin(t*9.062));
     paw(friend,0,-.205,.502+.126*hot,.117+.072*hot);
     friend.rig.tail.rotation.x=.342*(turn+call)+.43*salute;
    }
    for(const [i,k] of sides.entries()){
     const leg=bunny.rig.legs[i];
     leg.rotation.x=-.46*step;
     leg.position.y+=.048*step*step;
     const hurry=run*sin(s*14)*k;
     paw(bunny,i,k*(.144-.071*quiet+.032*hurry),.486+.155*quiet+.124*run+.047*hurry+.134*bow,.156+.031*quiet);
    }
   };
  }

  chef.pose(t,reduced,cook);
  function actor(model,pose,parts,voice){
   const {rig,root}=model;
   const rabbit=model===bunny;
   if(rabbit)for(const [i,arm] of rig.arms.entries()){
    arm.position.z=0;rig.elbows[i].rotation.set(0,0,0);rig.grips[i].rotation.set(0,0,0);
   }
   model.update(t+(rabbit?.921:.35),{emotion:pose.mood,calm:reduced,facing:'front',storytelling:true,
    viseme:speaker===voice?words:''});
   root.position.set(pose.x,pose.y||0,pose.z);
   root.rotation.set(0,pose.yaw,0);
   rig.body.rotation.x=pose.lean??.053;
   rig.head.rotation.set(pose.nod,pose.look,pose.tilt);
   // The long ears settle separately. Keep the tips apart even on a
   // delighted expression, when the ordinary idle pose folds them inward.
   for(const [i,k] of sides.entries()){
    const ear=rig.ears[i];
    if(rabbit){
     const post=pose.ear+.055*(reduced?0:sin(3.77*t-i));
     ear.rotation.z=-k*(.295+.063*(1-i)-.228*post);
     ear.rotation.x=-.091-.157*post-.063*i;
     ear.rotation.y=k*.175;
    }else ear.rotation.z+=k*.157*pose.ear;
   }
   gaze(parts,pose.look,-(pose.down??pose.nod));
  }
  if(helper)actor(friend,ahu,eyes,'raccoon');
  if(!out)actor(bunny,bun,pupils,'rabbit');
  after();
  settle(age);
  shade.position.set(friend.root.position.x,.006,friend.root.position.z);
  shadow.position.set(bunny.root.position.x,bunny.root.position.z<-1.057?.078:.006,bunny.root.position.z);
  hinge.copy(inn.gate.quaternion);
  if(day)carryTray(hold,take,lift);
  if(watch>0&&stove.pot){
   const grip=stove.pot.localToWorld(new T.Vector3(.246,.224,0));
   chef.rig.grips[0].getWorldPosition(target).lerp(grip,watch);
   chef.reachTo(0,target.toArray());
  }
  if(out){
   friend.rig.grips[1].getWorldPosition(pan.position);
   // Lift behind the counter. Roll the face toward us only when the
   // entire rim clears the wood and retract before lowering the wrist.
   const windup=panUp*(1-swing);
   pan.rotation.set(.12-.44*swing,.274-.619*ramp(panUp,.71,.976)-.494*swing,
    -2.543+1.957*panUp-1.201*swing-.188*windup);
  }
  frame(w,h,...lens);
 }
 return {play,hide,bunny,shadow,tray,trayShadow,pan,cue};
}
