// ART46. A scene clock follows the recorded sentences, even after a
// mid-line page turn. Never advance the simulation or own its storage.
import {ramp,sides} from './three_finale_props.js?v=cb3-art39b';
import {applyArm} from './three_y3d_pose.js?v=y5c3-hl8';

import {doorBeats,doorView,performDoor} from './three_storybook_door.js?v=art48';

const {PI,sin,cos}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const arc=(t,a,b)=>sin(PI*ramp(t,a,b));
const angle=(a,b,u)=>a+Math.atan2(sin(b-a),cos(b-a))*u;
const pan=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

// Beats measured relative to "让它们歇会儿" at night, and "交给我" in
// the morning. At the end of each sentence hold its pose for the reader.
const beats={
 ...doorBeats,
 mushroom:[0,6.34],pack:[6.34,7.16],pan:[13.5,5.35],
 knock:[-18.61,6.39],recognize:[-12.22,5.47],parcel:[-6.75,6.75],
 rest:[0,4.9],warm:[4.9,3.88],tomorrow:[8.78,3.33],
 early:[-19.53,4.02],delivery:[-15.51,3.21],home:[-12.3,5.88],
 roles:[-6.42,6.42],carry:[0,4.5],welcome:[4.5,9.88],together:[14.38,3]
};

export function makeTableStory(a,scene,chef,ahu,cast,shade){
 const {T}=a,{bunny,shadow,tray,trayShadow,pan:skillet,cue}=cast;
 const steam=a.join(scene);
 steam.visible=false;
 const plume=a.steam(steam);
 const contact=a.contact(scene,0,.007,0,.74,.5);
 contact.visible=false;
 const scratch=new T.Vector3();
 let cut,clock=0,from=0,table,threshold,tx,tz;
 // Hold the camera on an empty seat before she sits there. When she
 // returns the next morning, follow the very same stretch of floor.
 function compose(furniture,doors,frontZ,tight,hall){
  table=furniture;threshold=frontZ;
  tx=table.p.position.x;tz=table.p.position.z;
  const {act,shot,age,continuous,reduced,s,met,helper}=cue;
  const [start,duration]=beats[shot];
  const length=!met&&shot==='early'?6.24:!met&&shot==='delivery'?4.9:
   !helper&&shot==='roles'?4.96:!helper&&shot==='welcome'?4.75:duration;
  const local=reduced?(shot==='pan'?2.34:shot==='home'?3.94:length):Math.min(length,Math.max(0,s));
  if(shot!==cut){
   from=continuous?clock:start;
   cut=shot;
  }
  // Bring an interrupted walk to its next mark along the route, not
  // through the furniture. Cold resumes start at the requested line.
  const catchUp=Math.min(1.32,.27+.122*Math.abs(start-from));
  clock=mix(from,start,ramp(age,0,catchUp))+duration*local/length;
  const t=clock;
  if(act==='closing'||act==='opening')return doorView(doors,threshold,tight,act,t);
  if(act==='travel'){
   const wind=arc(t,14.18,16.97);
   return [6.64+.12*wind,1.06,5.13,6.46+.33*wind,-.078+.034*wind,.67,.325];
  }
  const night=act==='meet';
  const open=night?ramp(t,-4.07,-2.76)*(1-ramp(t,.75,2.2)):1;
  doors[0].rotation.y=-1.5*open;
  doors[1].rotation.y=1.5*open;
  const work=[5.84,.93,5.96,6.53+.95*tight,-.058,.674,.32-.029*tight];
  const room=[5.95,.85,(tz+4.66)/2,7.98+2.73*tight,-.052-.325*tight,.682-.106*tight,.35-.097*tight];
  const seat=[tx-.71,.85,tz-.54,6.14+.64*tight,-.196,.649,.344-.081*tight];
  if(night){
   const enter=pan(hall,room,ramp(t,-.05,2.83));
   return pan(enter,seat,ramp(t,2.57,4.93));
  }
  const arrive=pan(hall,room,ramp(t,-19.16,-16.09));
  const settle=pan(arrive,work,ramp(t,-15.96,-12.42));
  const send=pan(settle,room,ramp(t,1.05,3.29));
  const home=[5.2,.97,5.08,8.72,-.022,.672,.322-.05*tight];
  return pan(send,home,ramp(t,5.55,10.32));
 }

 // Keep the animated voice, blinking and ear poses. Only the physical
 // shot borrows the skeleton. Restore the exact local transforms before
 // the next dialogue blends, including turns past ninety degrees.
 const bones=[];
 for(const {rig} of [chef,ahu,bunny]){
  for(const bone of [rig.body,rig.head,...rig.arms,...rig.elbows,...rig.grips,...rig.legs,...(rig.tail?[rig.tail]:[])]){
   bones.push({bone,p:new T.Vector3(),q:new T.Euler()});
  }
 }
 function restore(){
  for(const {bone,p,q} of bones){bone.position.copy(p);bone.rotation.copy(q)}
 }
 function place(model,ground,x,y,z,yaw,steps=0,strength=0){
  const {root,rig}=model;
  const run=sin(steps*PI),bounce=strength*run*run;
  root.position.set(x,y+.038*bounce,z);root.rotation.set(0,yaw,0);
  ground.position.set(x,y+.009,z);ground.visible=root.visible;
  for(const [i,k] of sides.entries()){
   const leg=rig.legs[i];
   if(strength>0){
    leg.rotation.x=k*.52*run*strength;
    leg.position.y+=.061*Math.max(0,k*cos(steps*PI))*strength;
    leg.position.z-=k*run*strength*.042;
   }
  }
 }
 function reach(model,x,y,depth,z,weight=1){
  if(weight<=0)return;
  const {rig}=model;
  for(const [i,k] of sides.entries()){
   scratch.set(k*.177,y,z).applyAxisAngle(up,model.root.rotation.y);
   scratch.x+=x;scratch.z+=depth;
   const palm=rig.grips[i].getWorldPosition(point);
   scratch.lerp(palm,1-weight);
   if(model===chef)chef.reachTo(i,scratch.toArray());
   else{
    rig.body.worldToLocal(scratch);
    rig.arms[i].position.z=Math.min(.058,Math.max(0,scratch.z-.158));
    applyArm(T,rig,i,scratch.toArray(),[k,-.46,-.52]);
   }
  }
 }
 const up=new T.Vector3(0,1,0),point=new T.Vector3();
 // A meal comes off the right counter. The same path leads back to the
 // kitchen on the following day. The gap lies between x=3.9 and x=6.1.
 function leaveCounter(t,start,finish){
  const go=ramp(t,start,finish),step=ramp(go,.167,.637);
  const x=mix(6.53,5.32,go),z=4.34+.022*go;
  const y=.484*(1-step);
  const yaw=-1.51*ramp(go,0,.24)*(1-ramp(go,.73,1));
  return {x,y,z,yaw,go};
 }

 function supper(t,move,parent){
  const {age,reduced}=cue;
  const meal=table.meals[0];
  const enter=ramp(t,.24,2.67),sit=ramp(t,2.55,3.46);
  const bound=arc(t,2.56,3.41);
  const ease=ramp(t,4.84,5.93),hope=ramp(t,6.44,7.6);
  const knock=arc(t,-18.58,-18.25)+.66*arc(t,-18.23,-17.89);
  const arrive=ramp(t,-18.61,-17.87);
  const toes=arc(t,-2.71,-2.19)+.79*arc(t,-2.17,-1.61);
  const greeting=ramp(t,-12,-11.25)*(1-ramp(t,-6.61,-5.3));
  const rx=mix(5.22+.064*toes,tx-1.71,enter)+.62*sit;
  const rz=mix(threshold+.42+.39*(1-arrive)-.122*knock-.09*toes,tz,enter);
  const face=angle(PI-.25,2.42,ramp(enter,.61,1))-.87*sit+.17*ease-.22*hope;
  place(bunny,shadow,rx,.06*enter+.15*sit+.23*bound,rz,face,enter*14,arc(t,.24,2.67));
  shadow.visible=sit<.54;
  const br=bunny.rig;
  br.head.rotation.y=-.14+.147*greeting+.34*sit-.224*ease+.328*hope;
  br.head.rotation.x+=.102*ease-.14*hope;
  br.body.rotation.x-=.187*ease-.116*hope;
  for(const [i,k] of sides.entries()){
   const leg=br.legs[i];
   leg.rotation.x=mix(leg.rotation.x,-1.23+.118*sin(5*t+k)*ease*(reduced?0:1),sit);
   leg.position.y=mix(leg.position.y,.34,sit);
  }
  const {x,y,z,yaw,go}=leaveCounter(t,-1.32,.34);
  const walk=ramp(t,.2,3.46),turn=ramp(walk,.36,.89);
  const cx=mix(x,tx-.135,turn),cz=mix(z,tz-.833,walk);
  const give=ramp(t,3.38,4.44),retire=ramp(t,4.57,5.32);
  const lean=arc(t,3.17,4.91);
  const greet=arc(t,8.85,10.73);
  const facing=yaw+.43*arc(walk,.29,.98)-.44*ramp(walk,.82,1)-.37*retire;
  place(chef,contact,cx+.115*retire,y+.057*walk,cz-.136*retire,facing,
   4*go+19*walk,Math.max(arc(t,-1.32,.34),arc(t,.2,3.46)));
  chef.rig.head.rotation.y=mix(-.24,-.4,walk)+.3*lean;
  chef.rig.head.rotation.x+=.12*walk+.08*greet;
  chef.rig.body.rotation.x=.034+.189*lean;
  if(greet>0)applyArm(T,chef.rig,0,[-.35-.044*sin(t*12),.59+.35*greet,.154],[-1,-.5,-.36]);
  place(ahu,shade,7.94,.484,4.38,-.33-.42*greeting);
  ahu.rig.head.rotation.y=-.167-.25*greeting;
  const lift=ramp(t,-1.94,-1.29);
  const mx=mix(6.53,cx+sin(facing)*.34,lift);
  const mz=mix(4.85,cz+cos(facing)*.34,lift);
  const my=mix(1.022,chef.root.position.y+.618,lift);
  const hotX=mix(mx,tx-.426,give),hotZ=mix(mz,tz-.307,give)+.089*ramp(t,4.32,4.77);
  const hotY=mix(my,.88,ramp(t,2.2,3.5))+.031*lean;
  move(meal,parent);
  meal.userData.setDish('chicken_stew');
  meal.visible=true;meal.position.set(hotX,hotY,hotZ);
  reach(chef,hotX,hotY+.059,hotZ,-.072,ramp(t,-2.28,-1.74)*(1-ramp(t,4.13,4.65)));
  move(steam,parent);
  steam.position.copy(meal.position);steam.visible=!reduced;
  plume(0,.156,0,age,.94);
  tray.visible=trayShadow.visible=false;
 }

 function morning(t,move,parent){
  const {helper,met}=cue;
  const pass=Math.min(6.44,tz-1.27);
  const first=ramp(t,-19.53,-16.48),inside=ramp(t,-15.49,-12.47);
  const lookBack=met?arc(t,-10.3,-6.87):0;
  const respond=arc(t,-6.28,-5.15);
  const offer=ramp(t,-2.06,-.62),take=ramp(t,.06,.81);
  const depart=ramp(t,1.45,4.26),corner=ramp(depart,.08,.67);
  const lower=ramp(t,4.22,5.04),release=ramp(t,4.99,5.47);
  const back=ramp(t,5.64,8.79);
  const salute=ramp(t,8.22,9.44);
  const switchStoves=helper?ramp(t,7.15,9.97):0;
  const {x,y,z,yaw,go}=leaveCounter(t,-4.21,-2.53);
  const returnGo=ramp(t,7.71,10.35),upStep=ramp(t,10.37,11.77);
  const toFire=ramp(t,11.79,13.51);
  const wave=arc(t,5.01,6.39);
  const aside=ramp(t,1.17,1.99)*(1-ramp(t,8.04,9.65));
  const cx=x-.49*offer-.237*aside+1.69*upStep;
  const cz=z+(pass-4.362)*offer-(pass-4.172)*returnGo-.368*toFire;
  const heading=yaw+PI*.5*ramp(t,-1.46,-.63)-.84*ramp(t,1.02,2.48)
   +(PI/2+.84)*ramp(t,6.8,7.84)-1.56*upStep+.455*toFire-1.58*ramp(t,13.5,14.55);
  const watch=arc(t,3.02,6.98);
  place(chef,contact,cx,y+.051*offer-.051*returnGo,cz,heading,
   go*4+offer*6+aside+returnGo*7+upStep*4,
   Math.max(arc(t,1.17,1.99),arc(t,-4.21,-2.53),arc(t,-2.06,-.62),arc(t,7.71,10.35),arc(t,10.37,11.77)));
  chef.rig.head.rotation.y=-.174-.3*watch-.684*toFire+.572*ramp(t,13.5,14.55);
  chef.rig.head.rotation.x+=.036*offer-.111*wave;
  chef.rig.body.rotation.x*=1-.7*offer;
  if(wave>0)applyArm(T,chef.rig,1,[.343,.521+.341*wave,.18],[1,-.55,-.55]);
  const toLeft=ramp(t,10.38,11.39);
  place(ahu,shade,7.98-4.68*switchStoves,.484*(1-ramp(t,7.42,8.18)),
   4.366-.514*ramp(t,6.99,7.69),-.495-1.04*ramp(t,6.95,7.74)-.67*toLeft+2.6*ramp(t,13.24,14.48),
   15*switchStoves,arc(t,7.15,9.97));
  ahu.rig.head.rotation.y=.286*toLeft-.155;
  if(helper)ahu.rig.tail.rotation.x+=.48*arc(t,6.95,8.21);
  // She pauses beside her old place, comes to the opening, then carries
  // the empty practice tray to that very place. She never crosses the pass.
  const rx=mix(5.19,5.46,first)+.38*first*(1-inside)+.397*inside;
  const rz=mix(mix(threshold+.34,tz+.046,first),pass,inside);
  const bx=mix(mix(rx,tx-.40,corner),5.41,ramp(back,.13,.92));
  const bz=mix(mix(rz,tz-.809,depart),Math.min(5.84,pass),back);
  const turn=(-PI+PI/2*ramp(t,-6.15,-3.70))*(1-ramp(t,.92,1.66));
  const toward=arc(depart,.01,.89)*.554;
  const facing=turn+.34*(1-inside)-2.43*lookBack+.16*respond+toward
   -PI*ramp(t,5.35,6.61)+.61*arc(back,0,.64)+.23*salute;
  const hurry=Math.max(arc(t,-19.53,-16.48),arc(t,-15.49,-12.47),arc(t,1.45,4.26),arc(t,5.64,8.79));
  place(bunny,shadow,bx,.06+arc(t,-19.53,-16.48)*.013,bz,facing,
   first*15+inside*10+depart*12+back*14,hurry);
  bunny.rig.head.rotation.y=.111-.416*lookBack+.2*respond-.11*depart;
  bunny.rig.head.rotation.x+=.107*lookBack-.109*respond+.14*lower-.14*back;
  // The two carriers face each other. Interpolate a single level tray,
  // letting both sets of fingers support it before Kett releases his end.
  const lift=ramp(t,-4.91,-4.24);
  const extend=ramp(t,-1.45,-.61)*(1-ramp(t,.79,1.35));
  const sharedX=mix(6.53,cx+sin(heading)*(.337+.194*extend),lift);
  const sharedZ=mix(4.86,cz+cos(heading)*.337,lift);
  const mx=mix(sharedX,bx+sin(facing)*(.34+.156*extend),take),mz=mix(sharedZ,bz+cos(facing)*.34,take);
  const my=mix(mix(1.006,chef.root.position.y+.606,lift),bunny.root.position.y+.618,take);
  move(tray,parent);
  tray.position.set(mix(mx,tx-.40,lower),mix(my,.88,ramp(t,3.02,4.31)),mix(mz,tz-.334,lower)+.103*ramp(t,4.81,5.33));
  tray.rotation.set(0,t<5.35?angle(heading+PI,facing,take):0,0);
  trayShadow.visible=false;
  const p=tray.position;
  reach(chef,p.x,p.y+.039,p.z,-.097-.055*extend,ramp(t,-5.31,-4.74)*(1-ramp(t,.47,.888)));
  reach(bunny,p.x,p.y+.051,p.z,-.112-.043*extend,ramp(t,0,.485)*(1-release));
  if(release===1){
   for(const [i,k] of sides.entries())applyArm(T,bunny.rig,i,[k*.164,.463+.213*salute,.157-.068*hurry],[k,-.54,-.58]);
  }
 }

 function outing(t,move,parent){
  // Ahu's real pan stays in his paw. He steps to the clear end of
  // the bench to swing it, then turns to check the stove at "晚上".
  const ready=ramp(t,12.38,14.25),strike=arc(t,15.37,16.21);
  const home=ramp(t,17.15,18.54);
  const run=arc(t,4.39,6.1),wait=arc(t,14.63,16.68);
  const groundY=.484;
  place(chef,contact,6.81-.35*ready,groundY,4.391-.097*wait,.57+.53*wait+.33*home,
   2*ready,arc(t,12.38,14.25));
  chef.rig.body.rotation.z+=.109*wait;
  chef.rig.head.rotation.x-=.102*wait;
  place(ahu,shade,7.79+.47*ready-.145*strike+.061*run*sin(16*t),groundY,
   4.409-.174*ready-.302*home,-.477+.41*ready-.65*strike-2.14*home,2*ready+2*home,
   Math.max(arc(t,12.38,14.25),arc(t,17.15,18.54)));
  ahu.rig.head.rotation.y+=.35*home;
  // Carry the prop's local rotation into the new heading. Place the handle
  // at the animated grip after the shoulders have settled.
  move(skillet,parent);
  const yaw=ahu.root.rotation.y;
  skillet.rotation.y+=1.18*strike;
  skillet.rotation.z+=.34*strike;
  skillet.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(up,yaw+.46));
  ahu.rig.grips[1].getWorldPosition(skillet.position);
 }
 function perform(parent,move){
  for(const {bone,p,q} of bones){p.copy(bone.position);q.copy(bone.rotation)}
  for(const o of [chef.root,contact,ahu.root,shade,bunny.root,shadow])move(o,parent);
  if(cue.act==='closing'||cue.act==='opening'){
   performDoor(cue.act,clock,threshold,{T,place,chef,contact,ahu,shade,bunny,shadow});
  }else if(cue.act==='travel')outing(clock,move,parent);
  else if(cue.act==='meet')supper(clock,move,parent);
  else morning(clock,move,parent);
 }
 return {compose,perform,restore};
}
