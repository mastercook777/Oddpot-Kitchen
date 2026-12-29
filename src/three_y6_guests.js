// Y6: species-specific silhouettes, anatomy and state-driven gestures.
// All geometry is shared by guest instances where possible; no simulation writes.
import {makeFootwork,makeExpression,profile} from './three_character_form.js?v=art31';
import {guestLife} from './three_y6_life.js?v=y6';
import {solveArm} from './three_y3d_pose.js?v=y5c3-hl8';

// Triggered by service timestamps, never by the wall clock. A seated guest
// greets the host with the free hand, then settles back into the meal.
export function hearthGuestGesture(order,t,life,calm=false){
 const pulse=(start,seconds)=>{
  if(!Number.isFinite(start)||t<=start||t>=start+seconds)return 0;
  return calm?.4:Math.sin(Math.PI*(t-start)/seconds)**2;
 };
 const tea=pulse(order?.hearthTea?.t,1.48);
 const served=pulse(order?.landedAt,.86);
 const hot=pulse(order?.hearthHot?.at,1.32);
 const delight=life.positive?pulse(order?.reviewAt,1.75):0;
 const chew=life.meal.chew&&!calm?Math.sin(life.meal.cycle*Math.PI*10):0;
 const tilt=calm?0:.15*Math.sin(t*10)*tea+.11*Math.sin(t*9)*delight;
 return {tea,served,delight,chew,tilt,hot};
}
// The voiced verdict is more specific than a numeric score. A late dish
// can still earn high satisfaction, and a regular can replace the review
// with an explicit thank-you or a gift. Legacy orders may only carry sat.
export function reviewEmotion(order={}){
 if(order.regularGift||order.reviewText&&order.reviewText===order.regularRequest?.thanks)return 'joy';
 switch(order.reviewType){
 case 'delicious':case 'happy':return 'joy';
 case 'late':return 'cross';
 case 'quality':case 'taste':case 'bad':return 'sad';
 case 'okay':return 'neutral';
 }
 return !Number.isFinite(order.sat)?'neutral':order.sat>=70?'joy':'sad';
}

export function guestEmotion(order,v,beat){
 if(!order)return 'neutral';
 if(order.status==='review'||order.status==='served')return reviewEmotion(order);
 if(order.status==='left'||order.status==='rejected')return 'sad';
 if(v.mode==='eat')return v.meal.chew?'taste':v.meal.lift>.28||beat?.served>.12?'eager':'neutral';
 if(beat?.tea>.12)return 'joy';
 if(v.impatient&&!['entering','flying'].includes(order.status))return 'cross';
 return ['pickup','carried','delivering','flying'].includes(order.status)?'eager':'neutral';
}

export function makeGuestFactory(T,rounded,localOutfit){
 const sphere=new T.SphereGeometry(1,16,12),small=new T.SphereGeometry(1,12,7),cyl=new T.CylinderGeometry(1,1,1,16),torus=new T.TorusGeometry(1,.12,8,24);
 // A double-sided faceted star replaces the travel-cap button at the same draw cost.
 const star=new T.BufferGeometry(),starVertices=[0,0,.30,0,0,-.30],starFaces=[];
 for(let i=0;i<10;i++){
  const angle=i*Math.PI/5,r=i%2?.46:1,n=2+i,next=2+(i+1)%10;
  starVertices.push(-r*Math.sin(angle),r*Math.cos(angle),0);
  starFaces.push(0,n,next,1,next,n);
 }
 star.setAttribute('position',new T.Float32BufferAttribute(starVertices,3));
 star.setIndex(starFaces);star.computeVertexNormals();
 const mat=(c,extra={})=>new T.MeshStandardMaterial({color:c,roughness:.79,...extra});
 const blush=mat('#e88858'),skin=mat('#fac293'),warm=mat('#ad7454'),cream=mat('#f2dbad'),ink=mat('#292830'),bronze=mat('#c89957',{metalness:.38}),iron=mat('#627981',{metalness:.43}),leather=mat('#634838'),bark=mat('#97724a'),leaf=mat('#7ca654'),mint=mat('#b2e2c5'),white=mat('#f7f2dc'),blue=mat('#46698b'),violet=mat('#897ba8'),ghost=mat('#b7c7d3',{transparent:true,opacity:.86,depthWrite:false}),ghostDark=mat('#70849c'),slime=mat('#5eaa91',{roughness:.28,metalness:.05}),slimeLight=mat('#b4e8b5',{roughness:.32}),slimeDark=mat('#3a746c');
 const coats={gardener:['#718c4f','#8b9c5a','#66865a','#8b9869'],adventurer:['#55656c','#856448','#526c66','#7b5751'],family:['#b95e4b','#c78259','#aa7776','#c19b64'],stargazer:['#344d69','#56607e','#665879','#38626b']};
 const cloth=Object.fromEntries(Object.entries(coats).map(([k,cs])=>[k,cs.map(c=>mat(c))]));
 const beardMats=['#925435','#c88344','#79472f','#dbc3a1'].map(c=>mat(c));
 const capMats=['#cb4833','#e0803d','#a75971','#d69234'].map(c=>mat(c));
 const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p?.add(g);return g;};
 function mesh(p,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
 const ball=(p,m,x,y,z,a,b,c)=>mesh(p,Math.max(a,b,c)<.17?small:sphere,m,x,y,z,a,b,c);
 const box=(p,m,x,y,z,w,h,d)=>mesh(p,rounded(w,h,d,.022),m,x,y,z);
 const cylinder=(p,m,x,y,z,r,h)=>mesh(p,cyl,m,x,y,z,r,h,r);
 const ring=(p,m,x,y,z,r)=>mesh(p,torus,m,x,y,z,r,r,r);
 function branch(p,m,a,b,r){const u=new T.Vector3(...a),v=new T.Vector3(...b),delta=v.clone().sub(u),o=cylinder(p,m,0,0,0,r,delta.length());o.position.copy(u.add(v).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o;}
 // Reuse these species-specific surfaces across the diner pool.
 const helmet=profile(T,[[.082,0],[.082,.289,.257],[.099,.319,.283],[.14,.32,.282],
  [.20,.301,.268],[.259,.261,.232],[.325,.18,.169],[.358,.105,.096],[.366,0]],24);
 const ivory=profile(T,[[-.04,.063],[.025,.081,.074,.06],[.09,.069,.062,.12],[.151,.046,.041,.148],[.224,0,0,.167]],14);
 const braid=profile(T,[[-.195,0,0,-.02],[-.148,.063,.053,.011],[-.103,.069,.068,.022],
  [-.036,.107,.081,.021],[.018,.101,.084,0],[.083,.071,.067,-.032],[.109,0,0,-.057]],14);
 const wizardHat=profile(T,[[.09,0],[.085,.282,.259],[.098,.334,.32],[.141,.357,.315],
  [.164,.262,.24],[.257,.201,.205,-.018],[.38,.132,.137,-.056],[.448,.09,.102,-.054],
  [.51,.047,.055,-.009],[.531,0,0,.066]],24,(p,c,j,a)=>{
   if(j>0&&j<=4)p.y+=.03*Math.sin(a*2+.38);
  });
 const capRim=profile(T,[[-.070,0],[-.049,.278,.242],[-.021,.365,.33],
  [.009,.39,.356],[.04,.359,.33],[.03,0]],32);
 const capSkin=profile(T,Array.from({length:11},(_,j)=>{
  const a=j*Math.PI/20;
  return [.012+.264*Math.sin(a),.394*Math.cos(a),.36*Math.cos(a)];
 }),32);
 const capDots=new T.BufferGeometry(),dots=[],dotIdx=[];
 for(const [u,v,r] of [[0,-.21,.24],[.08,.86,.128],[.68,.46,.141],[-.54,.59,.163],
  [-.8,-.06,.117],[.76,-.20,.122],[-.43,-.68,.13],[.4,-.71,.139]]){
  const anchor=dots.length/3,steps=16;
  // Concentric loops follow the cap. A single flat fan would cut through
  // the mushroom on its steep flanks, especially near the brim.
  for(let j=0;j<=4;j++)for(let i=0;i<steps;i++){
   const a=i*Math.PI/8,x=u+r*j*.25*Math.sin(a),z=v+r*j*.25*Math.cos(a);
   dots.push(x*.394,.0145+.264*Math.sqrt(Math.max(0,1-x*x-z*z)),z*.36);
   if(j){
    const prev=anchor+(j-1)*steps+i,next=anchor+(j-1)*steps+(i+1)%steps;
    dotIdx.push(prev,prev+steps,next+steps);
    if(j>1)dotIdx.push(prev,next+steps,next);
   }
  }
 }
 capDots.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 capDots.setIndex(dotIdx);capDots.computeVertexNormals();
 const armLength=.21,foreLength=.20;
 function aimArm(arm,target,tipTarget=null){const s=arm.shoulder.position.toArray(),q=solveArm(s,target,[arm.sign,-.35,-.30],armLength,foreLength),v=a=>new T.Vector3(...a),upper=v(q.elbow).sub(v(s)).normalize(),lower=v(q.hand).sub(v(q.elbow)).normalize();
  arm.shoulder.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),upper);arm.elbow.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),lower.applyQuaternion(arm.shoulder.quaternion.clone().invert()));
  const inv=arm.shoulder.quaternion.clone().multiply(arm.elbow.quaternion).invert();arm.wrist.quaternion.copy(inv);
  if(tipTarget){const d=v(tipTarget).sub(v(q.hand));if(d.lengthSq()>.00001){arm.utensil.scale.z=Math.max(.84,Math.min(1.18,d.length()/.212));arm.utensil.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d.normalize());}}else arm.utensil.scale.z=1;
  return q.hand;
 }
 function create(kind){
  const root=group(),body=group(root),head=group(body),arms=[],legs=[],eyes=[],accents=[],special={};let mouth=[0,.78,.29],skinMat=skin,shoulderY=.57,shoulderX=.24,baseHeadY=.79;
  const isSlime=kind==='regular',isGhost=kind==='critic',isDwarf=kind==='adventurer',isFamily=kind==='family',isDeer=kind==='gardener';
  const local=localOutfit?.(kind);
  const outfit=local?.coat||cloth[kind]?.[0]||violet;
  function accent(o,kind='cloth'){accents.push({o,kind});return o;}
  // Follow the actual head surface instead of floating a flat face in front.
  function face(p,y,span=.10){
   const [rx,ry,rz,z0]=isSlime?[.43,.36,.39,0]:isGhost?[.26,.26,.24,0]:isDwarf?[.285,.22,.24,.025]:[.245,.245,.24,.025];
   const curve=(x,h)=>z0+rz*Math.sqrt(Math.max(0,1-(x/rx)**2-(h/ry)**2));
   for(const k of [-1,1]){
    const x=k*span,z=curve(x,y);
    const eye=ball(p,ink,x,y,z,.035,.050,.016);
    eye.rotation.y=k*.36;
    const glint=ball(p,white,x-.008,y+.015,z+.012+k*.003,.009,.011,.006);
    eye.name='guest-eye';glint.name='guest-eye-glint';
    eyes.push({eye,glint,k});
    if(!isDwarf&&!isDeer){
     const cx=k*(span+.059),cy=y-.064;
     const red=ball(p,blush,cx,cy,curve(cx,cy),.041,.018,.007);
     red.rotation.y=k*(isSlime?.47:.71);eyes.at(-1).blush=red;
    }
   }
   if(!isDwarf&&!isDeer){
    const my=isSlime?-.041:y-.103;
    special.mouth={mesh:mesh(p,new T.BufferGeometry(),ink,0,0,0),
     width:.051,y:my,z:(x,h)=>curve(x,h)+.004};
   }
  }
  if(isSlime){
   head.position.set(0,.34,0);
   special.blob=ball(body,slime,0,.35,0,.43,.36,.39);
   ball(body,slimeDark,0,.14,0,.358,.118,.333);
   const gleam=ball(body,slimeLight,-.176,.604,.21,.081,.022,.041);
   gleam.rotation.set(.58,.2,.54);
   ball(body,white,-.266,.517,.234,.029,.032,.022);
   ball(body,slimeLight,.094,.681,-.037,.071,.019,.044).rotation.z=-.24;

   face(head,.09,.125);mouth=[0,.30,.36];for(const k of [-1,1])special['pseudopod'+k]=ball(body,slime,k*.30,.22,.11,.14,.12,.15);
  }else if(isGhost){
   baseHeadY=.87;head.position.y=baseHeadY;skinMat=ghost;shoulderY=.59;shoulderX=.23;mouth=[0,.77,.25];
   const robe=new T.LatheGeometry([[0,0],[.10,.035],[.23,.12],[.32,.28],[.29,.53],[.19,.70],[0,.75]].map(a=>new T.Vector2(...a)),24);
   mesh(body,robe,ghostDark,0,.08,0);special.tail=group(body,0,.14,-.04);for(let j=0;j<3;j++){const o=ball(special.tail,ghostDark,(j-1)*.14,.03-j%2*.055,-.05,.13,.18,.12);o.rotation.z=(j-1)*.28;}
   ball(head,ghost,0,0,0,.26,.26,.24);face(head,.015);
   for(const e of eyes){
    e.brow=ball(head,ghostDark,e.k*.104,.109,.204,.056,.013,.015);
    e.brow.rotation.z=e.k*.23;
   }
   for(const k of [-1,1])ring(head,bronze,k*.107,.02,.255,.077);box(head,bronze,0,.02,.264,.06,.018,.02);
   const collar=ring(body,bronze,0,.677,.017,.256);collar.rotation.x=Math.PI/2;
   ball(body,bronze,0,.627,.294,.058,.073,.027);
   ball(body,mint,0,.628,.309,.036,.047,.023);
   special.book=group(body,.20,.41,-.14);box(special.book,leather,0,0,0,.20,.25,.065);box(special.book,cream,0,0,.04,.16,.20,.025);
  }else{
   baseHeadY=isDwarf?.72:isFamily?.78:isDeer?.84:.81;head.position.y=baseHeadY;shoulderY=isDwarf?.52:.56;shoulderX=isDwarf?.27:.23;mouth=[0,baseHeadY-.10,.29];
   accent(ball(body,outfit,0,.42,0,isDwarf?.32:.25,isDwarf?.25:.28,.22));
   accent(ball(body,outfit,0,.27,0,.24,.14,.19));
   if(local){
    skinMat=local.palm;
    mouth=[0,baseHeadY-.075,.316];
    local.dress(head,body,eyes);
   }else{
    ball(head,isDeer?warm:skin,0,0,.025,isDwarf?.285:.245,isDwarf?.22:.245,.24);
    face(head,.011);
   }
   for(const k of [-1,1]){const leg=group(root,k*.12,.27,0);ball(leg,leather,0,-.106,.015,.11,.145,.12);ball(leg,isDwarf?iron:leather,0,-.195,.055,.125,.075,.16);legs.push(leg);}
   if(isDwarf){
    // The helmet flares over the eyes; its crest stops at the visor.
    accent(ball(head,beardMats[0],0,-.16,.173,.263,.182,.163),'beard');
    mesh(head,helmet,iron,0,0,0);
    box(head,bronze,0,.151,.287,.051,.143,.025);
    ball(head,skin,0,-.06,.275,.072,.047,.06);
    for(const k of [-1,1]){
     ball(head,skin,k*.275,-.035,0,.075,.08,.07);
     const tuft=accent(mesh(head,braid,beardMats[0],k*.117,-.172,.264),'beard');
     tuft.scale.x=k;
     cylinder(head,bronze,k*.135,-.264,.26,.079,.035);
     const moustache=accent(ball(head,beardMats[0],k*.11,-.117,.292,.13,.067,.057),'beard');
     moustache.rotation.z=-k*.26;
     ball(head,bronze,k*.27,.125,.075,.078,.114,.084);
     const horn=mesh(head,ivory,cream,k*.245,.174,0);horn.scale.x=k;
    }
    for(const k of [-1,1]){ball(body,iron,k*.265,.55,.01,.115,.12,.14);box(body,leather,k*.14,.41,.206,.065,.28,.042);}box(body,bronze,0,.29,.235,.13,.09,.04);box(body,leather,0,.39,-.22,.38,.41,.18);
   }else if(isFamily){
    // Printed spots on the warped skin of the cap remain flush as it tilts.
    special.hat=group(head,0,.145,-.015);
    accent(mesh(special.hat,capSkin,capMats[0],0,0,0),'cap');
    mesh(special.hat,capRim,cream,0,0,0);
    mesh(special.hat,capDots,cream,0,0,0);
    ball(body,cream,0,.428,.187,.167,.204,.069);
    for(const k of [-1,1])box(body,cream,k*.089,.54,.19,.041,.143,.043);
    box(body,leather,0,.29,.222,.29,.06,.045);
   }else if(isDeer){
    ball(head,cream,0,-.08,.21,.19,.12,.10);ball(head,ink,0,-.055,.304,.06,.036,.035);special.ears=[];
    for(const k of [-1,1]){const e=group(head,k*.22,.08,0);ball(e,warm,k*.07,.02,0,.13,.058,.075).rotation.z=k*.35;ball(e,skin,k*.09,.023,.04,.075,.034,.033).rotation.z=k*.35;special.ears.push(e);branch(head,bark,[k*.15,.18,-.015],[k*.22,.43,-.03],.032);branch(head,bark,[k*.19,.33,-.02],[k*.31,.40,.015],.023);const l=ball(head,leaf,k*.24,.40,.01,.085,.038,.05);l.rotation.z=k*.55;}
    ball(body,cream,0,.419,.208,.157,.174,.046);for(const k of [-1,1])ball(body,leaf,k*.12,.64,.12,.10,.045,.08);
   }else if(!local){
    // Stargazer: asymmetric star-tipped cap and travel cloak.
    accent(ball(head,outfit,0,.074,-.09,.267,.222,.247));
    mesh(head,wizardHat,blue,0,0,0);
    const cord=ring(head,bronze,-.007,.20,0,.245);
    cord.rotation.x=Math.PI*.5;cord.scale.y=.233;
    special.star=mesh(head,star,bronze,.039,.54,-.04,.128,.128,.128);
    const cape=ball(body,blue,0,.43,-.16,.27,.30,.10);cape.rotation.x=.18;for(let j=0;j<5;j++)ball(cape,bronze,Math.cos(j*2.4)*.45,Math.sin(j*2.4)*.5,.89,.11,.12,.04);ball(body,bronze,0,.59,.23,.075,.075,.032);box(body,leather,.22,.29,-.025,.19,.26,.16);
   }
  }
  if(!isSlime)for(const sign of [-1,1]){
   const shoulder=group(body,sign*shoulderX,shoulderY,.03),elbow=group(shoulder,0,-armLength,0),wrist=group(elbow,0,-foreLength,0);
   accent(ball(shoulder,isGhost?ghostDark:outfit,0,-.095,0,.083,.13,.082));accent(ball(elbow,isGhost?ghost:outfit,0,-.07,0,.069,.103,.067));ball(wrist,skinMat,0,0,0,.068,.076,.066);
   const utensil=group(wrist);box(utensil,bronze,0,0,.10,.023,.023,.20);ball(utensil,iron,0,0,.212,.050,.021,.065);utensil.visible=false;arms.push({shoulder,elbow,wrist,utensil,sign});
  }
  const feet=legs.length?makeFootwork(root,legs,{
   hip:.12,ankle:.195,toe:.055,radius:.075,depth:.16,
   stride:isDwarf?.335:.367,clearance:.068
  }):null;
  const expression=makeExpression(T,root,eyes,special.mouth,!isGhost);
  expression();
  let identityKey=null;
  function update(t,s){
   const v=guestLife(kind,s.order,t,{moving:s.moving,seated:s.seated,waiting:s.waiting},s.id),phase=v.identity.phase,walk=v.mode==='walk',eat=v.mode==='eat',review=v.mode==='review',lift=v.meal.lift;
   if(review){
    v.positive=reviewEmotion(s.order)==='joy';
    if(s.calm)v.reaction=.66;
   }
   if(identityKey!==String(s.id)){
    identityKey=String(s.id);
    const tint=isFamily?capMats[v.identity.variant]:isDwarf?beardMats[v.identity.variant]:null;
    if(tint)root.userData.speakerTint='#'+tint.color.getHexString();
    for(const a of accents){if(a.kind==='beard')a.o.material=beardMats[v.identity.variant];else if(a.kind==='cap')a.o.material=capMats[v.identity.variant];else if(cloth[kind])a.o.material=cloth[kind][v.identity.variant];}root.rotation.y=0;}
   const seat=s.seatBlend??(s.seated?1:0);
   const floor=s.hearth&&feet?feet(t,{id:s.id,targetYaw:s.yaw,
    moving:walk,facing:s.facing,calm:s.calm}):null;
   const a=s.calm?phase:v.a;
   const step=floor?floor.swing*(1-seat):Number.isFinite(s.stride)?Math.sin(s.stride*(isDwarf?7.4:6.8)+phase)*(1-seat):Math.sin(t*(isDwarf?8:10)*v.identity.tempo+phase);
   const beat=s.hearth&&s.seated?hearthGuestGesture(s.order,t,v,s.calm):null;
   root.rotation.y=floor?.heading??s.yaw??({front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2}[s.facing]||0);
   const pace=walk&&!s.calm&&floor?floor.pace*(1-seat):0;
   const bounce=floor?.014*(1-step*step)*(1-pace)+step*step*.038*pace:step*step*.031;
   body.position.set(0,isGhost?.17+Math.sin(a*2.6)*.036:isSlime&&seat?.16*seat:isSlime?.01:s.calm?0:walk?bounce:0,0);
   body.rotation.set(eat?.035+lift*.10:review?(v.positive?-.06:.065)*v.reaction:pace*.05,-pace*step*.068,walk&&!s.calm?(floor?.sway??step)*.036*(1-seat):0);
   head.rotation.set(eat?-.08*lift:review?(v.positive?-.11:.09)*v.reaction:Math.sin(a*1.35)*.035,eat?0:review&&!v.positive&&!s.calm?Math.sin(a*8)*.18*v.reaction:s.calm?0:v.look+(floor?.lead||0)*.44,0);
   const blink=!s.calm&&((a%4.7+4.7)%4.7<.13||beat?.delight>.6||beat?.hot>.7);
   if(special.hat)special.hat.rotation.set(.036*(walk&&!s.calm?step:0)+(beat?.hot||0)*.09,0,-.088+.044*(walk&&!s.calm?step:0)-.075*(beat?.delight||0));
   if(special.star)special.star.rotation.set(-.60,0,s.calm?0:-.32*step*(walk?1:0)+.085*Math.sin(2*a)+.45*(beat?.hot||0));
   const mood=guestEmotion(s.order,v,beat);
   expression(mood,blink);
   const impatient=mood==='cross',upset=mood==='sad'||impatient;
   const waiting=s.seated&&!eat&&!review;
   if(waiting){
    if(mood==='eager'){
     body.rotation.x+=.063;
     head.rotation.x-=.16;
    }else if(impatient){
     head.rotation.x+=.068;
     head.rotation.z+=.115*(s.order.seatId===1?-1:1);
    }
   }
   if(isSlime){
    const stretch=s.calm?0:walk?.12*step:eat?.07*Math.sin(v.meal.cycle*6.28):.025*Math.sin(a*2.7);body.scale.set(1-stretch*.45,1+stretch,1-stretch*.35);body.position.z=eat?.22*(1-lift):0;body.rotation.x=eat?.17*(1-lift):0;head.rotation.y=0;
    for(const sign of [-1,1])special['pseudopod'+sign].scale.z=.15+(eat?.08*(1-lift):0);
   }else{
    body.scale.setScalar(1);if(special.tail)special.tail.rotation.x=Math.sin(a*2.8)*.18;if(special.ears)for(let j=0;j<2;j++)special.ears[j].rotation.z=(j?1:-1)*Math.sin(a*2.4)*.09;
    for(let i=0;i<legs.length;i++){
     const l=legs[i],k=i?1:-1;
     if(floor){
      l.rotation.x+=( -1.43-l.rotation.x)*seat;
      l.position.x+=(k*.12-l.position.x)*seat;
      l.position.y+=(.27-l.position.y)*seat;
      l.position.z*=1-seat;
     }else{
      l.position.set(k*.12,.27,0);
      l.rotation.x=-1.43*seat+(walk?k*step*.48:0);
     }
     l.rotation.z=k*.08*seat;
    }
    for(const [i,arm] of arms.entries()){
     const sign=arm.sign,dominant=i===0;let target=[sign*(shoulderX+.045),.25,walk?step*(floor?sign*.16:-sign*.16):.045],tip=null;
     if(seat)target=target.map((n,i)=>n+([sign*.22,.37,.26][i]-n)*seat);
     if(eat){if(dominant){
       // The local plate is .50 ahead and .41 above the seat root. The
       // spoon travels from plate to mouth rather than swinging in midair.
       const scoop=[-.13,.41,.29],feed=[-.12,mouth[1]-.09,.23];target=scoop.map((x,j)=>x+(feed[j]-x)*lift);
       tip=[-.015,.43,.50].map((x,j)=>x+(mouth[j]-x)*lift);
      }else target=[.19,.40,.27];
     }else if(v.mode==='order'&&dominant){target=[-.19,.51+.12*Math.max(0,Math.sin(a*1.8)),.25];}
     else if(v.mode==='anticipate'&&dominant){target=[-.18,.47,.27+.055*Math.sin(a*3)];}
     else if(review){
      const weight=v.reaction;
      target=upset?[sign*(.26-.112*weight),.39+.008*weight,.15+.09*weight]:
       [sign*.26,.39+(v.positive?.23:.07)*weight,.15+.10*weight];
     }
     else if(v.impatient&&s.seated&&dominant)target=[-.21,.40+.025*Math.sin(a*8),.25];
     if(beat?.tea&&!dominant){
      const wave=[.32+beat.tilt,.72,.21];
      target=target.map((n,j)=>n+(wave[j]-n)*beat.tea);
     }
     if(beat?.delight)target[1]+=.07*beat.delight;
     if(beat?.hot&&!dominant)target=target.map((n,i)=>n+([.24,.62,.29][i]-n)*beat.hot);
     arm.utensil.visible=eat&&dominant;aimArm(arm,target,tip);
    }
   }
   if(beat){
    const {tea,served,delight,chew,tilt,hot}=beat;
    const watch=['cooking','pickup','carried'].includes(s.order?.status);
    if(s.reaction&&!isSlime){
     const delta=s.reaction.watchYaw-root.rotation.y;
     const gaze=Math.max(-.8,Math.min(.8,Math.atan2(Math.sin(delta),Math.cos(delta))));
     head.rotation.y+=gaze*s.reaction.power;
    }else if(watch&&!s.calm&&!isSlime)head.rotation.y+=(s.order.seatId===1?-1:1)*(.26+.18*Math.cos(a*2.5));
    if(review&&upset){
     body.rotation.x+=.063*v.reaction;
     head.rotation.x+=.068*v.reaction;
     head.rotation.z+=.116*v.reaction;
    }
    body.rotation.x+=.065*served-.055*delight+.11*hot;
    head.rotation.x+=tilt+.09*tea+.07*served+.025*chew+.18*hot;
    head.rotation.z+=(s.order?.seatId===1?1:-1)*(.085*delight+.065*tea);
    if(isSlime){
     special.pseudopod1.position.y=.22+.20*tea+.08*delight+.16*hot;
     special['pseudopod-1'].position.y=.22+.08*delight;
     body.scale.y+=.10*tea+.065*delight+.13*hot;
    }
    if(special.ears)for(const [i,ear] of special.ears.entries())ear.rotation.z+=(i?1:-1)*(.39*tea+.33*delight-(upset?.37:0));
   }else if(isSlime){
    special.pseudopod1.position.y=special['pseudopod-1'].position.y=.22;
   }
   return v;
  }
  return {root,update};
 }
 return {create};
}
