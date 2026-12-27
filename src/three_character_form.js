// The rings run from the foot to the crown. Each radius belongs to the
// silhouette in model space. The optional warp also supplies a cloth tint.
export function profile(T,rings,steps,warp){
 const xyz=[],tint=[],index=[],v=new T.Vector3(),tone=new T.Color();
 for(const [j,[y,w,d=w,x=0,z=0]] of rings.entries()){
  for(let i=0;i<steps;i++){
   // All samples of a pole must collapse to a single point even when
   // the warping callback uses angular ripples.
   const a=w?Math.PI*2*i/steps:0,k=j*steps+i,l=j*steps+(i+1)%steps;
   v.set(x+w*Math.sin(a),y,z+d*Math.cos(a));
   tone.setRGB(1,1,1);
   if(warp)warp(v,tone,j,a);
   xyz.push(v.x,v.y,v.z);
   tint.push(tone.r,tone.g,tone.b);
   if(j){
    if(rings[j-1][1])index.push(k-steps,l-steps,k);
    if(w)index.push(l-steps,l,k);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
 g.setIndex(index);g.computeVertexNormals();
 // Keep normals continuous at closed poles.
 const n=g.attributes.normal;
 for(const j of [0,rings.length-1])if(!rings[j][1]){
  for(let i=0;i<steps;i++)n.setXYZ(j*steps+i,0,j?1:-1,0);
 }
 return g;
}


const bound=(v,k)=>Math.max(-k,Math.min(k,v));
const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};

// All the dining-room walkers use the same floor coordinates. Keep the planted
// paw in that frame through a bend, then lift the trailing paw to stop. The
// small extra arc on a sharp turn is limited by the hip width, so the feet
// never cross. The field supplies its own step lengths and retreat direction.
export function makeFootwork(root,legs,profile={}){
 const {hip=.125,ankle=.265,toe=.045,radius=.09,depth=.17,
  stride=.465,clearance=.092}=profile;
 const turn=makeBodyTurn();
 const shoes=[{},{}];
 let last,X,Z,id,steps=0,stop,first,previous,angle,pace=0;
 let wasMoving=false,start,effort=0,restEffort=0,span=stride;
 return (t,s,field=null)=>{
  const scale=root.scale.x||1,dt=t-last;
  const dx=(root.position.x-X)/scale,dz=(root.position.z-Z)/scale;
  const travel=Math.hypot(dx,dz);
  const fresh=last==null||id!==s.id||dt<0||dt>.30||travel>1.4;
  // Contact distance is set by leg reach. At a run the root travels farther
  // between contacts, with both feet briefly clear of the floor. A hand on
  // the stick against a wall must never advance the cycle.
  const moving=!!s.moving&&(!!field||!fresh&&(travel>1e-6||(!dt&&wasMoving)));
  const speed=!fresh&&dt>0?travel/dt:0;
  const rate=Math.min(5.5,2.42+speed*.59);
  if(fresh)span=stride;
  else if(dt>0&&moving)span=Math.max(stride,speed/rate);
  const contact=stride/span;
  if(fresh)pace=0;
  else if(moving)pace+=(ease((speed-1)/3.3)-pace)*(1-Math.exp(-dt*23));
  const target=s.targetYaw??(moving&&!fresh&&travel>.0001&&!field?
   Math.atan2(dx,dz):yaw[s.facing]??0);
  // Keep the last diagonal heading when the route pauses between path nodes.
  const prior=angle;
  if(fresh||s.targetYaw!=null||field||s.facing!==previous||travel>.0001&&moving)angle=target;
  const heading=turn(t,{targetYaw:angle,id:s.id,calm:fresh||s.calm});
  const look=angle-heading,lead=s.calm?0:bound(Math.atan2(Math.sin(look),Math.cos(look)),.69);
  root.rotation.y=heading;
  const sn=Math.sin(heading),cs=Math.cos(heading);
  const pivot=Math.abs(Math.atan2(Math.sin(angle-prior),Math.cos(angle-prior)))>.24;
  if(fresh){steps=0;start=stop=null;effort=restEffort=0;}
  else if(moving){
   if(!wasMoving){
    if(stop==null||t-stop>.19)steps=0;
    start=t-dt;
    for(const q of shoes){q.initial=q.z;q.pickup=q.lift;}
   }
   if(!field)steps+=travel/span;
   stop=null;
  }else if(wasMoving||pivot){
   stop=t;
   // Leave a support boot down while the free boot settles. In flight,
   // bring the lower foot to ground first, then gather the trailing one.
   first=shoes[0].support?1:shoes[1].support?0:shoes[0].lift<=shoes[1].lift?0:1;
   restEffort=effort;
   for(const q of shoes){
    q.rest=q.z;q.high=q.lift;
    q.landX=q.wx;q.landZ=q.wz;
   }
  }
  const elapsed=stop==null?.3:t-stop;
  const launch=start==null?1:ease((t-start)/.083);
  const weight=moving?launch:s.calm?0:restEffort*(1-ease(elapsed/.19));
  wasMoving=moving;effort=weight;
  const phase=-steps*Math.PI;
  for(let i=0;i<2;i++){
   const leg=legs[i],q=shoes[i],k=i?1:-1;
   // Undo the phase shift used to oppose arm and foot travel. The tiny
   // offset keeps the exact half-stride on the landing side of the seam.
   const beat=field?(field.time*11/Math.PI-.5-(field.retreat?1:0)+2.00000001)%2+i:
    steps+.5+i;
   const pose=field?.feet[i];
   const u=beat%2,offset=u-.5;
   const support=pose?pose.support:Math.abs(offset)<=contact*.5;
   // Centre the stance over the weight-bearing hip. The recovering foot
   // sweeps back a little on release before the knee carries it through.
   const air=support?0:(offset-contact*.5+(offset<0?2:0))/(2-contact);
   const plant=pose?pose.z-toe+toe*Math.cos(pose.pitch)-ankle*Math.sin(pose.pitch):
    support?-span*offset:stride*(ease(air)-.5-.066*Math.sin(air*Math.PI*2));
   let x=0,z=plant;
   let lift=pose?pose.lift:Math.sin(Math.PI*air)**2*clearance*(.68+.32*pace);
   if(s.calm)lift*=.48;
   if(!moving){
    x=z=lift=0;
    if(elapsed<.2&&!s.calm){
     const a=ease((elapsed-(i===first?0:.092))/.106);
     const wx=(q.landX-root.position.x)/scale,wz=(q.landZ-root.position.z)/scale;
     x=bound(cs*wx-sn*wz-k*hip,hip*.31)*(1-a);
     z=bound(sn*wx+cs*wz-toe,field?.34:stride*.63)*(1-a);
     const rise=Math.min(clearance,.4*Math.abs(q.rest)+.068*Math.abs(lead));
     lift=q.high*(1-a)+Math.sin(a*Math.PI)*rise;
    }
   }else if(launch<1){
    if(field||!support)z=q.initial+(z-q.initial)*launch;
    lift=q.pickup+(lift-q.pickup)*launch;
   }
   if(moving&&!fresh&&support&&q.support&&Math.floor(beat)===q.beat){
    // Inverse yaw on a stored contact point. A constrained reach makes sharp
    // reversals roll off the toe instead of dragging a leg through the apron.
    const wx=(q.wx-root.position.x)/scale,wz=(q.wz-root.position.z)/scale;
    const limit=field?.34:stride*.63;
    const ox=cs*wx-sn*wz-k*hip,oz=sn*wx+cs*wz-toe;
    x=bound(ox,hip*.31);z=bound(oz,limit);
    lift+=Math.min(clearance*.62,Math.hypot(ox-x,oz-z)*.4);
    q.extra=z-plant;
    q.drift=x;
   }else if(moving&&!fresh&&!support&&q.beat>=Math.floor(beat)-1){
    const release=1-ease((pose?pose.air:air)*1.9);
    x=(q.drift||0)*release;z+=(q.extra||0)*release;
   }else q.extra=q.drift=0;
   z=bound(z,field?.34:stride*.63);
   // A relaxed ankle trails the knee in recovery. Show only a little heel
   // on the leading boot, keeping the sole near level as it takes weight.
   const extension=Math.asin(bound(z/(ankle*1.33),.62));
   const roll=extension>0?(leg.knee?.6:.84):1;
   const pitch=field?-Math.asin(bound(z*.68/ankle,.70)):
    bound((leg.knee?.44:.13)*Math.min(1,lift/clearance)-extension*roll,.76);
   const c=Math.cos(pitch),d=Math.sin(pitch);
   // Match the lowest point of the ellipsoid, even at toe-off.
   leg.rotation.x=pitch;
   leg.position.x=k*hip+x;
   leg.position.y=ankle*c+toe*d+Math.hypot(radius*c,depth*d)+lift;
   leg.position.z=z+toe-toe*c+ankle*d;
   if(leg.knee){
    // The boot defines the lower leg. Aim the trouser cuff back to the
    // hip, without letting the knee bend backwards on push-off.
    const knee=leg.knee;
    const up=Math.max(.07,.404-leg.position.y-knee.position.y*c);
    const back=-leg.position.z-knee.position.y*d;
    knee.rotation.x=Math.min(0,Math.max(-1.2,Math.atan2(back,up)-pitch));
    knee.scale.y=Math.min(1.36,Math.max(.78,Math.hypot(up,back)/.219));
   }
   q.wx=root.position.x+scale*(cs*(k*hip+x)+sn*(toe+z));
   q.wz=root.position.z+scale*(cs*(toe+z)-sn*(k*hip+x));
   q.support=moving&&support;q.beat=Math.floor(beat);
   q.z=z;q.lift=lift;
  }
  last=t;id=s.id;X=root.position.x;Z=root.position.z;previous=s.facing;
  return {lead,heading,phase,weight,pace,swing:Math.sin(phase)*weight,sway:Math.cos(phase)*weight};
 };
}


// A single indexed surface per eye or mouth, with an optional brow in the same
// draw. Reuse the vertex buffers through blinks, reviews and pooled actor IDs.
function expressionSurface(T,mesh,brow=false){
 const g=new T.BufferGeometry(),index=[];
 const rings=(offset,n,m)=>{
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=offset+i*m+j,b=offset+i*m+(j+1)%m;
   index.push(a,b,a+m,b,b+m,a+m);
  }
 };
 rings(0,10,5);
 if(brow)rings(55,6,4);
 const pos=new T.BufferAttribute(new Float32Array((brow?83:55)*3),3);
 g.setIndex(index);g.setAttribute('position',pos);mesh.geometry=g;
 function line(offset,n,m,xr,yr,depth,y,bend,slope,z){
  for(let i=0;i<=n;i++){
   const t=-Math.cos(i/n*Math.PI),r=Math.sin(i/n*Math.PI);
   const x=xr*t,mid=y+bend*(1-t*t)+slope*t;
   for(let j=0;j<m;j++){
    const a=j/m*2*Math.PI,h=mid+Math.cos(a)*r*yr;
    pos.setXYZ(offset+i*m+j,x,h,(typeof z==='function'?z(x,h):z)+Math.sin(a)*depth*r);
   }
  }
 }
 return (face,arch)=>{
  line(0,10,5,...face);
  if(brow)line(55,6,4,...arch);
  pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
 };
}

// Eye and lip shapes are in local face space. The mouth hugs the actual skin,
// even when the corners curl under a nose or over a muzzle.
const shapes={
 //       eye width, height, bend, tilt, brow tilt, lip width, opening, bend
 neutral:[1,1,0,0,0,1,.008,-.016],
 eager:[1.13,1.13,0,0,-.12,.56,.031,0],
 joy:[1.47,.245,.54,0,-.14,1.28,.023,-.032],
 taste:[1.30,.22,-.35,0,0,.68,.020,-.008],
 sad:[.92,.82,-.12,-.22,-.48,1.01,.009,.023],
 focus:[1.02,.88,0,.16,.23,.92,.009,-.008],
 cross:[1.06,.71,0,.31,.49,.93,.011,.010],
 hurt:[1.38,.26,-.24,.39,.36,1.09,.025,.026],
 blink:[1.08,.15,-.09,0,0,1,.008,-.016]
};
// Width relative to the local lip line, then half the aperture in model units.
// The skin projection below supplies depth for both corners and both lips.
const visemes={m:[.84,.005],i:[1.03,.012],e:[.93,.019],a:[.88,.029],o:[.62,.025],u:[.51,.018]};
export function makeExpression(T,root,eyes,mouth,withBrow=false){
 if(!T.BufferGeometry)return ()=>{};
 for(const e of eyes){
  e.paint=expressionSurface(T,e.eye,withBrow);
  if(e.blush)e.width=e.blush.scale.x;
  if(e.brow)e.restBrow=e.brow.rotation.z;
 }
 const lips=mouth&&expressionSurface(T,mouth.mesh);
 let last,lastLip;
 return (mood='neutral',blink=false,viseme='')=>{
  const key=shapes[mood]?mood:'neutral';
  root.userData.emotion=key;
  const displayed=blink&&key==='neutral'?'blink':key;
  if(last===displayed&&lastLip===viseme)return;
  lastLip=viseme;
  const [w,h,arc,tilt,brow,lw,lh,curl]=shapes[displayed];
  if(lips){
   const speaking=Object.hasOwn(visemes,viseme);
   const [width,open]=speaking?visemes[viseme]:[lw,lh];
   const curve=speaking?curl*.48:curl;
   // Keep the upper edge steady while the lower lip takes most of the motion.
   const drop=speaking?(open-.011)*.60:0;
   lips([mouth.width*width,open,.006,mouth.y-curve*.46-drop,curve,0,mouth.z]);
  }
  if(last===displayed)return;
  last=displayed;
  const warm=key==='joy'||key==='taste';
  for(const e of eyes){
   const k=e.k;
   e.paint([w,h,.93,-arc*.55,arc,k*tilt,.04],
    [1.34,.244,.38,key==='cross'?1.22:1.54,.20,k*brow,-.53]);
   e.glint.visible=h>.5;
   if(e.pupil){
    e.pupil.visible=h>.5;
    e.pupil.scale.y=.039*h;
   }
   if(e.blush)e.blush.scale.x=e.width*(warm?1.3:key==='sad'?.68:1);
   if(e.brow)e.brow.rotation.z=e.restBrow+k*brow;
  }
 };
}

export function chefEmotion(s){
 const f=s.field;
 if(f){
  if(f.hurtFx>0)return 'hurt';
  if(f.shieldFlash>0||f.skillFx>0)return 'joy';
  if(f.attackFx?.ttl>0||f.hearthStep?.wind>0||f.guardTime>0)return 'cross';
 }
 return s.emotion||(s.working?'focus':s.carrying?'eager':'neutral');
}

// Track the shortest arc in seconds.
const yaw={front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2};
export function makeBodyTurn(){
 let last,heading,id;
 return (t,s)=>{
  const target=s.targetYaw??yaw[s.facing]??0,dt=t-last;
  if(last==null||t<last||dt>.35||s.calm||id!==s.id)heading=target;
  else{
   const a=target-heading;
   const angle=Math.atan2(Math.sin(a),Math.cos(a));
   heading+=Math.abs(angle)<.0001?angle:angle*(1-Math.exp(-dt*16));
  }
  last=t;id=s.id;
  return heading;
 };
}
