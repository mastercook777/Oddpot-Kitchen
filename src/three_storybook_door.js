// Ahu once had to knock. This time he goes out of his way to
// knock for someone else. Both scenes use the actual leaves of the diner.
import {ramp} from './three_finale_props.js?v=cb3-art39b';
import {applyArm} from './three_y3d_pose.js?v=y5c3-hl8';

const {PI,sin}=Math;
const arch=(t,a,b)=>sin(PI*ramp(t,a,b));
const span=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
const closing={forgot:[-3.28,1.66],myTurn:[-1.62,1.62],promise:[0,3.33]};
const opening={sunup:[-4.12,2.26],firstKnock:[-1.86,1.86],stepAside:[0,1.88],firstGuest:[1.88,2.52]};
export const doorBeats={...closing,...opening};
export const doorAct=shot=>Object.hasOwn(closing,shot)?'closing':Object.hasOwn(opening,shot)?'opening':'';

function gate(night,t){
 return night?span(t,1.06,1.58,2.48,3.03):ramp(t,.43,1.07);
}

export function doorView(doors,z,tight,act,t){
 const night=act==='closing',open=gate(night,t);
 doors[0].rotation.y=-1.49*open;
 doors[1].rotation.y=1.49*open;
 // Keep the doorway on the same side of frame across the night. Give the
 // porch a little more room on the way out, then follow the first guest in.
 const out=night?ramp(t,.34,2.44):1-ramp(t,1.95,3.92);
 const lean=night?arch(t,-3.18,.99):arch(t,-1.84,1.84);
 return [5.04,.73,z-2.34+1.07*out,6.29-.24*lean+3.92*tight,
  .446-.077*out+.24*tight,.623-.09*tight,.34-.091*tight];
}

export function performDoor(act,t,z,{T,place,chef,contact,ahu,shade,bunny,shadow}){
 const night=act==='closing',open=gate(night,t);
 const c=chef.rig,a=ahu.rig,b=bunny.rig;
 // Gesture targets are in shoulder space. Keep both hands free of
 // props, and bring them back to the walk before crossing the sill.
 function arm(rig,i,lift=0,reach=0,swing=0){
  const side=i?1:-1;
  applyArm(T,rig,i,[side*(.26+.12*lift+swing),.424+.49*lift+.162*reach,.094+.194*reach],[side,-.46,-.63]);
 }
 function wave(rig,i,start,end){
  const w=arch(t,start,end);
  arm(rig,i,w,0,.094*sin((t-start)*13)*w);
 }
 function push(){
  const weight=night?span(t,.91,1.12,1.44,1.66):span(t,.18,.43,.8,1.07);
  arm(b,0,0,weight,.17*weight*open);
  arm(b,1,0,weight,.17*weight*open);
 }

 if(night){
  const run=ramp(t,-3.28,-2.47),stop=arch(t,-2.67,-2.26);
  const turn=ramp(t,-2.47,-1.88),back=ramp(t,-2.03,-1.38);
  const leave=ramp(t,.34,.99),cross=ramp(t,1.28,2.38),bye=ramp(t,2.07,2.72);
  const hope=arch(t,-1.52,-.22);
  const face=2.83*turn-2.83*leave+2.86*bye;
  const bz=z-2.38+1.97*run-.84*back+.93*leave+1.67*cross;
  place(bunny,shadow,5.04-.15*back+.11*leave,.06,bz,face,
   6*run+3*back+3*leave+5*cross,Math.max(arch(t,-3.28,-2.47),arch(t,-2.03,-1.38),arch(t,.34,.99),arch(t,1.28,2.38)));
  b.body.rotation.x+=.24*stop-.097*hope;
  b.head.rotation.y=.43*arch(t,-2.61,-1.93)-.19*hope;
  b.head.rotation.x+=.15*stop-.14*hope;
  if(t<0){
   for(const i of [0,1])arm(b,i,.19*hope,.48*hope);
  }else if(t<2.1)push();
  else wave(b,0,2.17,3.32);

  // Ahu notices the abrupt stop first. Kett takes one step forward,
  // nods on 当然, then answers her wave a fraction early.
  const notice=ramp(t,-2.63,-1.94),step=ramp(t,-1.49,-.51);
  place(chef,contact,5.71-.037*step,.06,z-4.36+.84*step,-1.18+.88*notice,3*step,arch(t,-1.49,-.51));
  c.head.rotation.y=.42*arch(t,-2.76,-1.88)+.1*cross;
  c.head.rotation.x+=.23*arch(t,.78,1.31);
  wave(c,1,1.52,3.16);
  place(ahu,shade,4.13,.06,z-3.66,.46+.71*arch(t,-1.44,.6));
  a.body.rotation.z+=.17*arch(t,-2.96,-2.09);
  a.head.rotation.y=.15-.38*notice+.31*arch(t,-1.41,.53);
  wave(a,0,2.54,3.32);
  return;
 }

 // Early light. The two inside hear the second tap at different times.
 // Ahu has to back away from the outward swing before the door opens.
 const tap=arch(t,-1.68,-1.36)+.79*arch(t,-1.36,-1.18);
 const retreat=ramp(t,-1.05,-.22),bow=arch(t,1.84,2.53);
 const enter=ramp(t,2.28,3.74),turn=ramp(t,3.14,4.23);
 place(ahu,shade,4.83+.18*retreat-.36*turn,.06,z+.38+.92*retreat-2.81*enter,
  PI-.12+.16*enter-1.68*turn,3*retreat+8*enter,Math.max(arch(t,-1.05,-.22),arch(t,2.28,3.74)));
 arm(a,0,0,.16+.84*tap);
 a.body.rotation.x+=.096*tap+.46*bow;
 a.head.rotation.x+=.24*bow;
 a.head.rotation.y=-.244*ramp(t,-1.15,-.58)+.243*turn;
 const listen=ramp(t,-1.54,-1.04),go=ramp(t,-1.16,.39),side=ramp(t,.75,1.72);
 const hop=arch(t,-3.48,-3.09),surprise=arch(t,.79,1.52);
 place(bunny,shadow,4.71+.29*go+1.19*side,.06+.081*hop,z-2.04+1.71*go-1.03*side,
  2.24*(1-listen)-1.04*side-.51*turn,5*go+3*side,Math.max(arch(t,-1.16,.39),arch(t,.75,1.72)));
 b.head.rotation.y=-.47*arch(t,-1.61,-1.02)-.039*turn;
 b.head.rotation.x-=.141*surprise;
 b.body.rotation.z-=.16*surprise;
 if(t< -2.11)wave(b,1,-3.69,-2.13);
 else if(t<1.08)push();
 else arm(b,0,.29*surprise,.81*arch(t,1.09,2.92));

 const step=ramp(t,-2.08,-.85),reply=arch(t,-2.89,-2.19);
 place(chef,contact,5.46-.41*step,.06,z-3.96+.82*step,-.5+.23*step,3*step,arch(t,-2.08,-.85));
 c.head.rotation.y=.21*listen+.48*side-.54*turn;
 c.head.rotation.x+=.19*reply+.105*arch(t,3.67,4.08);
 wave(c,1,-3.04,-1.97);
}
