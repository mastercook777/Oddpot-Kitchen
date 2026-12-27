// The gate and the meal belong to different places. All choreography is
// sampled from the current cue; toggling accessibility or reloading a page
// never replays an action against the save.
import {sides,turn,sat,ramp,makeBaker,makeLoaf,serving} from './three_finale_props.js?v=cb3-art37';
import {makeCloudHarbour} from './three_finale_harbour.js?v=cb3-art37';
import {makeDishFactory} from './three_y6_dishes.js?v=y6';
import {RECIPES} from './data.js?v=0.15.0-alpha.11';

const brass='#d18c38',gold='#fad580',red='#bd4622',oak='#874329',teal='#23706d',iron='#34404a',ink='#412531',cream='#ffedc6';
const sin=Math.sin,cos=Math.cos;
const pulse=(age,d)=>sin(Math.PI*sat(age/d));

function glints(a,parent,n,shade){
 const lights=Array.from({length:n},(_,i)=>a.shine(parent,i%3?shade:'#ffda80',0,0,0,.064,.088));
 return (x,y,z,w,h,t,amp=1)=>{
  for(const [i,o] of lights.entries()){
   const u=(.121*t+i*.3847)%1;
   o.position.set(x+w*cos(i*2.639+t*.193),y+u*h,z+.46*sin(i*16));
   o.material.opacity=.664*sin(Math.PI*u)*amp;
  }
 };
}
export function resetTravellersGate(a,root,cook,gateSet){
 const {gate,doors,emblem,shineDoor,vista,beast}=gateSet;
 const {T,join,relief,contact,shine,block,hoop}=a;
 const carrier=join(root,1.16,.042,-.489);
 const keeper=beast(carrier),offering=keeper.getObjectByName('offered-bowl');
 keeper.rotation.y=-.31;carrier.scale.setScalar(.766);
 contact(carrier,0,.005,.325,2.91,2.414,.73);
 const haze=a.steam(carrier),feet=contact(root,0,.037,0,1.026,.822);
 // An interlock on the platform controls the counter-rotating gate rings.
 // The door reveals light only. Geography stays unseen until the crossing.
 vista.visible=false;
 const console=join(root,-.286,.034,.55);
 relief(console,'rail-interlock',b=>{
  b.turn(0,0,0,[[0,.264,ink],[.056,.263,brass],[.076,.231,'#96492d'],[.141,.199,teal],
   [.454,.182,teal],[.462,.202,brass],[.51,.211,'#684b3a'],[.53,.269,brass],[.574,.251,teal],[.599,0,teal]],16);
  for(let i=0;i<8;i++){
   const u=cos(i*turn/8),v=sin(i*turn/8);
   b.taper([u*.198,.143,v*.198],[u*.184,.429,v*.184],.02,.021,brass);
   b.ellipse(u*.251,.538,v*.251,.016,.018,.016,gold);
  }
 });
 contact(root,-.295,.037,.41,1.001,.856);
 const lever=join(console,0,.603,0);
 for(const side of sides){
  block(lever,brass,0,.079,.101*side,.034,.189,.042,.009);
  a.ball(console,side>0?'#54ebf4':'#fca727',.14*side,.596,0,.047,.021,.054);
 }
 block(lever,red,0,.173,0,.072,.073,.257,.023);
 block(lever,red,-.064,.173,0,.166,.073,.079,.027);
 const ring=join(gate,0,0,.351);
 const glyphs=[];
 for(let i=0;i<12;i++){
  const q=i*turn/12,lamp=a.ball(ring,new T.MeshBasicMaterial({color:gold}),cos(q)*1.202,sin(q)*1.202,0,.078,.078,.032);
  glyphs.push(lamp);
 }
 const iris=join(gate,0,0,-.303);
 const glow=new T.ShaderMaterial({
  uniforms:{clock:{value:0}},
  vertexShader:`varying vec2 coord;
  void main(){
   coord=position.xy;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 coord;uniform float clock;
  void main(){
   float d=length(coord);
   float angle=atan(coord.y,coord.x);
   float q=d*11.-clock*1.7;
   float w=sin(q+cos(3.*angle-1.6*clock))*.4+cos(q*1.8+4.*angle)*.24;
   vec3 edge=mix(vec3(.008,.174,.233),vec3(.031,.571,.496),.4+.5*w);
   float rays=pow(max(0.,cos(6.*angle-clock*.84+d*5.)),6.);
   vec3 beam=vec3(.41,.94,.88)*rays*d*(1.-smoothstep(.6,1.06,d));
   vec3 sky=mix(vec3(1.,.96,.77),vec3(.4,.94,1.),smoothstep(.023,.69,d+w*.14));
   vec3 color=mix(sky,edge,smoothstep(.4,.99,d+w*.13))+beam;
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
  }`
 });
 a.mesh(iris,new T.CircleGeometry(1.438,48),glow).castShadow=false;
 const corona=shine(gate,'#b0f7fc',0,0,.423,3.64,3.64,0);
 const arc=hoop(iris,new T.MeshBasicMaterial({color:'#fffde0'}),0,0,.03,.902,.018);
 arc.rotation.x=0;
 const channels=sides.map(k=>{
  const path=new T.CatmullRomCurve3([
   new T.Vector3(k*2.82,.361,-1.425),new T.Vector3(k*1.876,.361,-1.425),
   new T.Vector3(k*1.644,.105,-1.283),new T.Vector3(k*.948,.097,-.985),
   new T.Vector3(k*.681,.397,-1.325)
  ]);
  const tube=a.mesh(root,new T.TubeGeometry(path,23,.038,8),new T.MeshBasicMaterial({color:teal}));
  const dot=shine(root,k<0?'#ffa931':'#88fff8',0,0,0,.391,.386,.9);
  tube.castShadow=false;
  return (q,age)=>{
   tube.material.color.set('#734a37').lerp(k<0?amber:cyan,q);
   dot.visible=q>0;dot.position.copy(path.getPointAt((age*1.47)%1));
  };
 });
 const amber=new T.Color('#ffc971'),cyan=new T.Color('#79f7eb');
 const dust=glints(a,root,21,'#a2f8ee');
 return ({page,t,age,reduced})=>{
  const engaged=page==='answer',q=engaged?ramp(age,.09,.636):0;
  const open=engaged?ramp(age,.676,1.946):0;
  const pivot=engaged?ramp(age,.71,1.746):0;
  const press=engaged?pulse(age,.722):0;
  keeper.userData.pose({x:0,y:0,hp:0,deathFx:engaged?0:1-ramp(age,0,.923)},{pos:{x:-1,y:1}},t,reduced);
  if(offering)offering.visible=false;
  haze(.064,1.331,-.182,t,.431*(1-open));
  for(let i=0;i<2;i++)doors[i].position.x=sides[i]*(.66+1.062*open);
  lever.rotation.x=-.782+1.522*q;
  for(const [i,l] of glyphs.entries()){
   const lit=q*12>i;
   l.material.color.set(lit?i%2?'#d7ffff':'#ffc03b':'#815436');
   l.scale.z=lit?.059:.042;
  }
  for(const flow of channels)flow(q,age);
  ring.rotation.z=q*.526+open*1.963;
  emblem.visible=open<.34;emblem.scale.setScalar(1+.135*q-ramp(open,0,.34));
  emblem.rotation.z=-q*1.746;
  glow.uniforms.clock.value=t;
  shineDoor.material.opacity=.114+.281*q-.324*open+.347*sin(open*Math.PI);
  corona.material.opacity=open*(.163+.057*sin(t*2));
  arc.scale.setScalar(.908+.085*sin(t*3));
  dust(0,.172,-1.242,1.486,2.356,t,.41+.59*q);
  const x=-.812-.184*pivot,z=.404-.346*pivot;
  cook.pose(t,reduced,{x,z,yaw:1.333+1.517*pivot,lean:.089+.044*press,
   nod:.111-.292*pivot+.148*press,tilt:.024*sin(t*2),mood:engaged?'eager':'focus',reach:.258});
  if(pivot<.578){
   const knob=lever.localToWorld(new T.Vector3(-.118,.173,.017));
   cook.reachTo(0,[knob.x,knob.y,knob.z]);
  }
  feet.position.set(x,.037,z);
  return {x:-.022,y:1.084,z:-.053,width:3.694+.516*pivot,pitch:.294-.116*open,
   pan:-.162+.22*pivot,focus:.361};
 };
}

// The last page keeps the bread's torn edge in the light. The quill is a
// rigid prop constrained to the wrist, and the tip traces the page in ink.
export function openJournal(a,root,cook,{work,light,island}){
 const {T,join,block,relief,shine}=a;
 const journal=join(work,-.389,.126,-.132);journal.rotation.y=-.244;
 const crust=makeLoaf(a,work,-1);
 crust.position.set(.589,.178,.003);crust.rotation.y=-.67;crust.scale.setScalar(.873);
 relief(work,'bread-board',b=>{
  b.turn(.46,.091,.026,[[0,.249,oak],[.069,.279,brass],[.077,0,'#d59047']],21,1.194,1);
  for(let i=0;i<7;i++)b.ellipse(.529+.096*sin(2.2*i),.179,i*.039-.132,.011,.013,.012,oak,7);
  b.turn(.093,.117,-.331,[[0,.072,ink],[.091,.082,'#1f5956'],[.132,.049,teal],[.149,.052,gold],[.151,0,ink]],14);
 });
 for(const k of sides){
  const leaf=join(journal,k*.184,0,0);leaf.rotation.z=.074*k;
  block(leaf,'#703025',0,0,0,.383,.035,.525,.015);
  block(leaf,'#d9a259',0,.029,0,.359,.049,.501,.013);
  block(leaf,'#ffefc5',0,.053,0,.358,.017,.487,.009);
  if(k<0){
   relief(leaf,'sketched-archipelago',b=>{
    b.taper([0,.065,-.088],[0,.065,.143],.022,.016,teal,9);
    for(let j=0;j<4;j++){
     const t=j*turn/4+.419;
     b.taper([0,.065,.046],[.123*cos(t),.066,.046+.123*sin(t)],.008,.016,oak,8);
    }
    b.taper([-.109,.065,-.091],[.102,.065,-.091],.019,.027,forestInk,7);
    b.taper([-.064,.065,.09],[.064,.065,.09],.017,.023,'#b84824',8);
    b.ellipse(0,.065,.054,.019,.014,.023,brass,7);
   });
  }
 }
 const lines=Array.from({length:5},(_,i)=>block(journal,ink,.061,.076,.145-i*.064,.219,.006,.011,.002));
 const pen=join(root);pen.name='journal-pen';
 relief(pen,'sparrow-quill',b=>{
  b.taper([0,0,0],[0,.19,0],.003,.019,ink);
  b.taper([0,.148,0],[0,.326,0],.018,.012,brass);
  for(const k of sides)for(let i=0;i<8;i++){
   const w=.039*sin(.331*i+.322);
   b.taper([0,.256+.024*i,0],[k*w,.309+.024*i,0],.013,.009,i%3?cream:'#efc894',6);
  }
 });
 const up=new T.Vector3(0,1,0),aim=new T.Vector3(),grip=new T.Vector3();
 const dust=glints(a,root,14,'#ffe279');
 return ({t,age,reduced,page})=>{
  const done=page==='memory'?1:ramp(age,0,3.214),row=done*5,index=Math.min(4,Math.floor(row));
  const smile=ramp(done,.761,1);
  island(t);light.material.opacity=.59+.092*sin(t*1.37);
  cook.pose(t,reduced,{x:-.482,z:-.416,yaw:.05,look:.118,nod:.273-.275*smile,
   tilt:-.113+.09*smile,lean:.041,reach:.323,mood:smile>.53?'joy':'focus'});
  const reach=grip.set(-.201+.027*sin(row*turn),.894,-.115-.081*done);
  cook.reachTo(1,reach.toArray());
  cook.rig.grips[1].getWorldPosition(grip);
  aim.set(.295-(row-index)*.23,.075,.145-index*.064);
  journal.localToWorld(aim);
  for(const [i,l] of lines.entries()){
   l.scale.x=Math.max(.004,sat(row-i));l.position.x=.299-.11*l.scale.x;
   l.position.y=.064+.074*(l.position.x-.184);
  }
  aim.y+=.021*pulse(row-index,1);
  pen.position.copy(aim);
  const length=aim.subVectors(grip,pen.position).length();
  pen.scale.y=length/.273;
  pen.quaternion.setFromUnitVectors(up,aim.normalize());
  dust(0,.196,-.948,1.138,1.987,t,.683);
  return {x:-.019,y:1.019,z:-.115,pitch:.411+.111*(1-smile),pan:-.207+.153*smile,
   focus:.347,width:2.984-.273*done};
 };
}
const forestInk='#36806c';


// Port approach. The close rail is low enough for sightlines to pass over
// Kett's shoulders. A sliding, full-depth arch provides the first cut.
function pier(a,parent){
 const {T,join,block,relief,oak,contact}=a;
 const deck=join(parent);
 for(let i=0;i<26;i++)block(deck,oak[i%3],0,-.091,.394*i-1.818,6,.177,.392,.011);
 block(deck,oak[0],0,-.19,-1.733,6,.248,.312);
 relief(deck,'pier-trellis',b=>{
  for(let j=-4;j<=4;j++){
   const x=j*.711;
   b.turn(x,0,-1.794,[[0,.075,'#924527'],[.271,.065,'#ab5f26'],[.354,.079,brass],[.375,.065,gold],[.376,0,gold]],10);
   b.ellipse(x,.417,-1.794,.046,.052,.047,brass);
   if(j<4)for(let h=0;h<7;h++){
    const y=k=>.295-.156*sin(k*Math.PI/7);
    b.taper([x+h*.101,y(h),-1.794],[x+(h+1)*.101,y(h+1),-1.794],.021,.021,'#ce964a');
   }
  }
  for(let i=-2;i<6;i++){
   const z=i*.61;
   for(const k of sides){
    for(let j=0;j<14;j++){
     const u=j*2.41+i*1.79;
     const px=k*(1.891+.291*sin(j*3.963));
     b.blade(px,.008,z,u,.32+.193*sin(j),.118+.139*cos(j*2),.087,'#22735e',j%2?'#b2c755':'#93b84a');
     if(j%5===0){
      for(let r=0;r<5;r++)b.blade(px,.193,z,turn*r/5,.092,.023,.041,'#ffbd68',r%3?'#ffefb6':'#f4933d');
      b.ellipse(px,.222,z,.034,.039,.035,'#ffdf50');
     }
    }
   }
  }
 });
 const threshold=join(parent,-.108,1.179,1.857);
 const ring=a.hoop(threshold,brass,0,0,0,1.468,.119);ring.rotation.x=0;
 const arch=a.hoop(threshold,teal,0,0,0,1.841,.324);arch.rotation.x=0;
 const flare=a.shine(threshold,'#ffffce',0,0,.131,6.47,7.692,.98);
 return (reveal,age)=>{
  deck.visible=true;threshold.visible=reveal&&age<1.54;
  if(threshold.visible){
   threshold.position.z=1.83+8.27*ramp(age,.124,1.497);
   flare.material.opacity=.893*(1-ramp(age,.069,1.126));
  }
 };
}

function washingStation(a,parent){
 const {T,block,relief,join,contact,ball}=a;
 const root=join(parent,.043,0,.257);
 relief(root,'copper-washstand',b=>{
  b.turn(0,0,0,[[0,.332,ink],[.091,.347,brass],[.196,.365,'#894125'],[.297,.391,'#ae5b38'],
   [.308,.401,'#84452d'],[.414,.412,'#b57845'],[.435,.422,brass],[.471,.424,gold],[.49,.391,brass],[.485,.368,ink],[.374,.348,teal],[.371,0,teal]],27);
  for(let j=0;j<17;j++){
   const c=cos(j*turn/17),s=sin(j*turn/17);
   b.taper([c*.324,.053,s*.324],[c*.41,.427,s*.41],.009,.015,'#773021');
   b.ellipse(c*.4,.306,s*.4,.018,.018,.018,gold);
  }
  b.taper([.191,.014,-.379],[.191,1.113,-.379],.057,.06,brass);
  b.taper([.191,1.113,-.379],[-.006,1.114,-.142],.063,.063,brass);
  b.taper([-.006,1.114,-.142],[-.006,.982,-.142],.061,.071,brass);
  b.ellipse(.191,1.113,-.379,.093,.089,.087,gold);
  b.ellipse(-.006,1.113,-.142,.071,.071,.078,brass);
  b.taper([-.006,.978,-.142],[-.006,.465,-.142],.037,.051,'#7edce8',8);
 });
 contact(root,0,.006,0,1.62,1.428,.714);
 const water=new T.MeshStandardMaterial({color:'#3fb8cd',roughness:.19});
 const surface=ball(root,water,0,.444,0,.359,.019,.359);
 const droplets=Array.from({length:11},()=>ball(root,'#b9f4fa',0,0,0,.021,.031,.023));
 const equipment=join(root),pan=join(equipment),pot=join(equipment),fork=join(equipment);
 relief(pan,'rinse-lid',b=>{
  b.turn(0,0,0,[[0,.303,iron],[.018,.315,brass],[.033,.296,gold],[.089,.227,'#a74416'],
   [.102,.163,brass],[.115,0,'#c7662d']],23);
  b.taper([-.091,.132,0],[.094,.134,0],.036,.035,oak);
 });
 relief(pot,'rinse-pot',b=>{
  b.turn(0,-.136,0,[[0,.163,ink],[.069,.223,iron],[.288,.241,iron],[.304,.257,brass],
   [.332,.247,gold],[.327,.225,ink],[.142,.197,'#475c61'],[.113,0,teal]],25);
 });
 relief(fork,'rinse-fork',b=>{
  b.taper([-.477,0,0],[.121,0,0],.039,.036,oak);
  b.taper([.086,0,-.131],[.086,0,.131],.028,.026,iron);
  for(const k of [-1,0,1])b.taper([.076,0,k*.108],[.309,0,k*.108],.027,.009,gold);
 });
 return function rinse(cook,t,weapon){
  surface.scale.y=.021+.003*sin(t*7);
  const u=sin(t*3.91),v=cos(t*3.91);
  pan.visible=weapon==='WOK';pot.visible=weapon==='POT';fork.visible=weapon==='GRILL';
  equipment.position.set(-.092+.046*u,.547+.027*v,.02);
  equipment.rotation.set(.197*u,-.173*v,.177-.253*v);
  const target=equipment.localToWorld(new T.Vector3(weapon==='GRILL'?-.31:-.235,weapon==='POT'?.173:.066,.088));
  cook.reachTo(0,target.toArray());
  const back=equipment.localToWorld(new T.Vector3(-.22,.081,-.18));
  cook.reachTo(1,back.toArray());
  for(const [i,d] of droplets.entries()){
   const u=(t*1.32+i*.613)%1;
   const x=i*4.31;
   d.position.set(.27*cos(x)*u,.572+u*(1-u)*(.768+.311*sin(x*3)),-.095+.239*sin(x)*u);
   d.scale.y=.049-.027*sin(Math.PI*u);
  }
 };
}

function stoveBase(a,root){
 const {join,relief,shine,contact}=a;
 const hearth=join(root,.081,0,.207);
 const fire=join(hearth,0,.24,.005),flames=[];
 relief(hearth,'folding-camp-stove',b=>{
  b.turn(0,0,0,[[0,.31,ink],[.031,.339,oak],[.057,.346,brass],[.148,.359,iron],
   [.189,.343,iron],[.211,.361,brass],[.237,.354,'#9e3c24'],[.242,0,'#fe8100']],19);
  for(let i=0;i<10;i++){
   const u=cos(i*turn/10),v=sin(i*turn/10);
   b.ellipse(u*.358,.126,v*.358,.043,.039,.044,'#e77912');
   if(i%2)b.taper([u*.317,.227,v*.317],[u*.248,.376,v*.248],.041,.031,iron);
  }
 });
 for(let i=0;i<11;i++){
  const k=i*turn/11;
  const plume=a.ball(fire,new a.T.MeshBasicMaterial({color:i%3?'#ffbf4b':'#fffabb'}),cos(k)*.239,.04,sin(k)*.239,.055,.105,.055);
  plume.castShadow=false;flames.push(plume);
 }
 const coals=shine(hearth,'#ff8525',0,.284,.302,1.471,.777,.75);
 contact(hearth,0,.006,0,1.246,1.092,.768);
 return {hearth,update(t,strength){
  fire.scale.y=.647+.602*strength;coals.material.opacity=.412+.312*strength;
  for(let i=0;i<flames.length;i++)flames[i].scale.y=.096+.039*cos(8*t+i);
 }};
}

// Use the same recipe geometry as the pass inside the three utensils.
// The hidden ceramic and sticks become visible again on the serving mesh.
function cookingFood(a,root){
 const factory=makeDishFactory(a.T,a.rounded,RECIPES);
 const food=factory.create(root,0,0,0);
 food.name='camp-ingredients';
 let last;
 const pieces=food.children.filter(p=>p.isGroup);
 return (id,weapon,q,t)=>{
  if(id!==last){
   food.userData.setDish(id);last=id;
   for(const m of food.children)if(!m.isGroup)m.visible=false;
   for(const p of pieces){p.userData.homeY=p.position.y;p.userData.angle=p.rotation.y}
  }
  for(const [i,p] of pieces.entries()){
   const d=(i%5)*.023,progress=sat((q-d)*1.135),lift=4*progress*(1-progress);
   p.position.y=p.userData.homeY+(weapon==='WOK'?(lift*(.181+.061*(i%5))):weapon==='POT'?.006*sin(t*4+i):0);
   p.rotation.x=weapon==='WOK'?progress*turn:0;
   p.rotation.y=p.userData.angle+(weapon==='POT'?.244*cos(t*2+i):.01);
  }
  food.scale.setScalar(1.491);
 };
}


// Put the handle between the animated hand and the rim, even at the apex
// of the toss. The two attachments are sampled in world space each frame.
function staff(a,root,c,r,len){
 const shaft=a.join(root);
 a.relief(shaft,'varnished-handle',b=>{
  b.taper([0,0,0],[0,.846,0],r,.81*r,c);
  b.taper([0,.824,0],[0,1,0],.98*r,.94*r,brass);
  b.taper([0,.056,0],[0,.122,0],1.04*r,1.04*r,gold);
 });
 const up=new a.T.Vector3(0,1,0),axis=new a.T.Vector3();
 return (from,to)=>{
  axis.subVectors(to,from);
  const d=axis.length();
  shaft.position.copy(from);shaft.scale.y=d;
  shaft.quaternion.setFromUnitVectors(up,axis.normalize());
  shaft.position.addScaledVector(axis,-len);shaft.scale.y+=len;
 };
}

function campKitchen(a,parent,cook){
 const {T,join,relief,ball}=a;
 const stove=stoveBase(a,parent),hearth=stove.hearth;
 const mist=a.steam(hearth);
 const bowl=join(hearth),wok=join(bowl),pot=join(bowl),grill=join(hearth);
 const lid=join(pot),lidHolder=join(parent);
 const tray=join(bowl),ingredients=cookingFood(a,tray);
 const handleRoot=join(parent),handle=staff(a,handleRoot,oak,.034,.088);
 const soupRoot=join(parent),spatulaRoot=join(parent);
 const scoop=staff(a,soupRoot,oak,.022,.118);
 const brush=staff(a,spatulaRoot,oak,.021,.109);
 const ladle=ball(soupRoot,iron,0,0,0,.079,.033,.064);
 const glaze=join(spatulaRoot);
 for(let i=-2;i<=2;i++)a.block(glaze,i%2?'#c46124':'#ec9e31',0,-.016,.022*i,.085,.032,.019,.004);
 const ladleSplash=join(hearth);
 const dip=ball(ladleSplash,'#cf8f42',0,0,0,.08,.044,.05);
 const puffs=glints(a,hearth,11,'#ffdd58');
 relief(wok,'forge-wok',b=>{
  b.turn(0,0,0,[[0,.165,ink],[.017,.235,'#28364a'],[.059,.326,iron],[.141,.401,'#263744'],
   [.153,.419,brass],[.169,.422,gold],[.181,.416,iron],[.175,.389,'#465766'],[.09,.318,'#394755'],
   [.048,.25,'#465464'],[.034,0,'#35424a']],32);
  b.taper([.393,.159,-.093],[.464,.166,-.072],.026,.029,brass);
  b.taper([.393,.159,.093],[.464,.166,.072],.026,.029,brass);
  b.taper([.461,.166,-.078],[.461,.166,.078],.028,.028,oak);
 });
 relief(pot,'forge-stewpot',b=>{
  b.turn(0,0,0,[[0,.197,ink],[.056,.256,'#28364a'],[.081,.282,iron],[.313,.303,'#405960'],
   [.327,.319,brass],[.355,.317,gold],[.359,.287,ink],[.319,.281,ink],[.318,0,'#9e5425']],31);
  for(let i=0;i<12;i++)b.ellipse(.293*cos(i*turn/12),.251,.293*sin(i*turn/12),.019,.019,.019,brass,7);
  for(const k of sides)b.taper([k*.275,.245,0],[k*.399,.268,0],.043,.038,oak);
 });
 const soup=ball(pot,'#c57723',0,.317,0,.278,.012,.277);
 const bubbles=Array.from({length:9},(_,i)=>ball(pot,i%2?'#e6b34f':'#ffdc78',.21*cos(i*2.399),.321,.21*sin(i*2.399),.022,.019,.022));
 relief(lid,'rising-lid',b=>{
  b.turn(0,0,0,[[.013,0,iron],[.012,.303,brass],[.036,.317,gold],[.055,.287,'#bd501a'],
   [.087,.243,'#dc7c2b'],[.109,.139,'#ad4c24'],[.111,0,brass]],27);
  b.turn(0,.099,0,[[0,.044,iron],[.035,.046,iron],[.067,.078,oak],[.08,.058,brass],[.087,0,brass]],13);
 });
 relief(grill,'ember-cradle',b=>{
  for(const k of sides){
   b.taper([k*.269,.195,0],[k*.269,.438,0],.022,.031,iron);
   b.taper([k*.269,.438,-.291],[k*.269,.438,.291],.027,.022,iron);
  }
  for(let i=-3;i<=3;i++)b.taper([-.286,.422,i*.091],[.286,.422,i*.091],.009,.009,iron);
 });
 const start=new T.Vector3(),grip=new T.Vector3();
 const lidHandle=staff(a,lidHolder,oak,.025,.049);
 const skewer=join(tray,0,.124,0);
 relief(skewer,'fork-cradle',b=>{
  for(const k of sides)b.taper([k*.076,0,-.176],[k*.076,0,.212],.012,.013,brass);
  b.taper([-.076,0,-.172],[.076,0,-.172],.012,.014,brass);
 });
 const handTo=(i,p)=>{
  cook.reachTo(i,p);
  cook.rig.grips[i].getWorldPosition(grip);
  return grip;
 };
 const rootTo=(obj,point)=>obj.localToWorld(start.fromArray(point));
 return ({page,t,age,id,weapon,beat,reduced,miss})=>{
  const grillMode=weapon==='GRILL',simmer=weapon==='POT',fry=!grillMode&&!simmer;
  const serve=page==='steam',pick=page==='pick';
  const finite=pick||serve||beat===0||miss>0?0:beat;
  const toast=serve?ramp(age,.01,.948):0,stir=finite===2||serve?1:0;
  const throwQ=finite===2?sat(age/.816):0;
  const lift=pulse(age,.818)*stir;
  const pulse1=finite===1?pulse(age,.891):0;
  const flip=serve?1:finite===2?ramp(age,0,.822):0;
  const attention=pick?.032:.088+.067*lift+.039*pulse1;
  cook.pose(t,reduced,{x:-.765,z:.019,yaw:1.293,lean:attention,nod:.16-.184*lift,
   tilt:.029*cos(t*2),reach:pick?.37:.884,mood:serve?'joy':pick?'eager':'focus'});
  stove.update(t,.44+.68*pulse1+.316*lift-.281*toast);
  wok.visible=fry;pot.visible=simmer;grill.visible=grillMode;
  handleRoot.visible=!simmer;soupRoot.visible=simmer&&!pick&&toast<.03;spatulaRoot.visible=serve&&grillMode;
  lidHolder.visible=false;ladleSplash.visible=simmer&&finite===1;
  const actionTime=reduced?0:t;
  bowl.position.set(fry?.027*lift:0,.354+(fry?.133*lift:grillMode?.041+.051*lift:0),0);
  bowl.rotation.z=fry?.056*cos(t*3)+.351*lift-.082*pulse1:0;
  tray.position.set(0,simmer?.117:grillMode?.014:.014,0);
  tray.rotation.y=grillMode?Math.PI/2:simmer?stir*sin(actionTime*3)*.29:0;
  if(grillMode){
   tray.position.y+=.124*(1-cos(Math.PI*flip));
   tray.rotation.z=-Math.PI*flip;
  }else tray.rotation.z=0;
  tray.visible=!pick;skewer.visible=grillMode;
  ingredients(id,weapon,throwQ,t);
  const y=bowl.position.y+(simmer?.341:grillMode?.177:.134);
  mist(0,y+.012,.037,t,(pick?.046:.308+stir*.227)+toast*.728);
  puffs(.018,y-.087,.073,.354,.548,t,(fry||grillMode)?lift*.774:0);
  if(fry||grillMode){
   const toolPoint=grillMode?rootTo(tray,[0,.124,-.172]):rootTo(bowl,[-.364,.155,.126]);
   const palm=handTo(0,[-.416,y+.084+.095*lift,.289]);
   handle(palm,toolPoint);
  }
  if(simmer){
   soup.visible=!pick;
   for(const [i,o] of bubbles.entries()){
    o.visible=!pick;
    o.scale.setScalar(.011+.019*(.51+.49*cos(t*6+i)));
   }
   const lower=finite===2?ramp(age,1.216,1.934):0;
   const covered=serve?1-toast:lower;
   lid.visible=covered>0||serve;
   lid.position.set(-.059*(1-covered),.35+(1-covered)*.306,-.067*(1-covered));
   lid.rotation.z=-.644*(1-covered);
   if(lid.visible){
    const handle=rootTo(lid,[0,.152,.015]);
    const palm=handTo(1,[-.393,.806,.023]);
    lidHolder.visible=true;lidHandle(palm,handle);
   }
   if(soupRoot.visible){
    const stirring=stir*cos(actionTime*5.24),move=stir*sin(actionTime*5.24);
    const point=rootTo(pot,[-.09+.096*stirring,.361+.208*pulse1+.026*stirring,.04+.111*move]);
    const palm=handTo(0,[-.41,.742+.087*pulse1,.212+.072*move]);
    ladle.position.copy(point);scoop(palm,point);
    soupRoot.visible=covered<.06;
    dip.position.set(point.x-.08,.766+.071*pulse1,.104);
   }
  }
  if(spatulaRoot.visible){
   const point=rootTo(hearth,[-.205+.36*toast,.581,.113]);
   const palm=handTo(1,[-.414,.759,.056]);
   brush(palm,point);glaze.position.copy(point);
  }
 };
}


function picnic(a,parent,cook,baker){
 const {join,block,contact}=a;
 const table=join(parent,0,.434,.398);
 for(const k of sides){
  block(table,a.oak[0],.47*k,-.167,.009,.126,.453,.444,.026);
  block(table,a.oak[1],.323*k,.017,0,.65,.083,.775,.027);
 }
 block(table,'#ca5a31',0,.073,0,.813,.019,.769,.006);
 for(const k of sides)block(table,'#ffd980',.328*k,.086,0,.018,.008,.773,.002);
 const loaf=sides.map(k=>makeLoaf(a,table,k));
 const plate=serving(a,table),mist=a.steam(table);
 const plateShade=contact(table,0,.095,-.123,1.151,.855);
 const breadShade=contact(table,0,.096,.179,.615,.448);
 return ({page,t,age,weapon,id,reduced})=>{
  const gift=page==='gift';
  const deliver=gift?ramp(age,.021,.938):1;
  const sip=gift?ramp(age,.912,1.577):1;
  const offer=gift?0:ramp(age,.159,1.275);
  const bite=gift?pulse(Math.max(0,age-.842),1.084):0;
  const taste=gift?0:pulse(Math.max(0,age-1.073),1.386);
  const slide=sin(Math.PI*deliver);
  const smile=gift?sip:1-ramp(age,1.426,1.976);
  const ripple=sin(Math.PI*offer);
  cook.pose(t,reduced,{x:-.823,z:.007,yaw:.897,lean:.066+.071*slide,
   nod:.061+.153*slide+.144*ripple+.139*taste,reach:.846-.517*deliver+.429*ripple,
   mood:sip>.53?'joy':'neutral',carry:deliver<.389});
  baker.pose(t,reduced,{reach:.562+.421*bite,talk:reduced?0:.69*sat(1-age*.664)*Math.max(0,sin(age*23)),
   tilt:-.019-.13*smile,smile,push:bite+.064*ripple,hop:.038*pulse(age,.441)});
  const px=-.324+.53*deliver;
  plate(id,px,.093+.126*(1-ramp(deliver,0,.3)),-.152,1.267,1-sip*.293);
  plateShade.position.x=px;
  mist(px,.273,-.143,t,.71);
  for(const [i,c] of loaf.entries()){
   const dip=i&&weapon==='POT'?bite:0;
   c.position.set(i?.268+.037*offer+.043*dip:.265-.558*offer+.003*taste,
    .097+(i?.049*dip:.01*ripple+.156*taste),.219-.083*dip-.212*taste*(1-i));
   c.scale.setScalar(i?.668:.784);
   c.rotation.z=i?.037+.144*dip:-.058*ripple-.125*taste;
  }
  breadShade.position.x=.281-.594*offer;
  if(!gift&&offer>.431){
   const take=ramp(offer,.431,.867);
   cook.reachTo(0,[-.55+.106*take,.474+.119*take+.159*taste,.356+.043*take+.043*taste]);
  }
 };
}

export function cloudCamp(a,root,cook){
 const {join,contact}=a;
 const town=makeCloudHarbour(a,root);
 const sweep=pier(a,root);
 const shadows=[contact(root,0,.006,0,1.182,.845,.711),contact(root,.84,.006,.05,1.315,1.025,.654)];
 const baker=makeBaker(a,root),dust=glints(a,root,16,'#fff2c0');
 const rollCarrier=join(baker.body,.057,.169,.441);
 const supply=sides.map(k=>makeLoaf(a,rollCarrier,k));
 for(const loaf of supply){
  loaf.children[0].name='baker-supply';
  loaf.scale.setScalar(.933);
 }
 const pump=join(root),hearth=join(root),meal=join(root);
 pump.name='washstand';hearth.name='campfire';meal.name='picnic';
 const rinse=washingStation(a,pump),fire=campKitchen(a,hearth,cook),serve=picnic(a,meal,cook,baker);
 return cue=>{
  const {t,age,weapon,level,page,reduced}=cue;
  const reveal=page==='vista',meet=page==='sky',joke=page==='quip';
  const cooking=['pick','fire','steam'].includes(page);
  const washing=page==='wash',sharing=page==='gift'||page==='crumb';
  const u=reveal?ramp(age,.027,3.836):1;
  const hop=meet?pulse(age,.686):0;
  const talk=reduced?0:Math.max(0,sin(16*age))*sat(2.226-age);
  const x=reveal?-.361+.337*u:-.848;
  baker.root.visible=shadows[1].visible=!reveal;
  rollCarrier.visible=meet||joke;
  baker.root.position.set(cooking?.974:sharing?.892:1.056,0,cooking?-.259:-.097);
  shadows[1].position.set(baker.root.position.x,.009,baker.root.position.z);
  baker.pose(t,reduced,{talk:meet||joke?talk:0,reach:washing||cooking?.366:.785,
   hop:hop*.139,smile:washing?.347:0,tilt:joke?.177:meet?.039:-.078});
  pump.visible=washing;hearth.visible=cooking;meal.visible=sharing;
  town(t,reveal?1.01+u*.412:.816);sweep(reveal,age);dust(0,.013,-.938,1.732,2.839,t,.77);
  if(reveal||meet||joke){
   const yaw=reveal?Math.PI-(weapon==='GRILL'?-.216:.313)*u:meet?2.729-1.677*ramp(age,.024,.861):1.052;
   const walk=reveal?ramp(age,0,2.712):0;
   const stride=Math.min(1,walk*14,(1-walk)*12);
   cook.travel(t,reduced,{weapon,level,x,z:reveal?1.348-walk*1.425:.043,
    steps:walk*5,stride,yaw,present:joke?1:meet?ramp(age,.46,.98):0,nod:reveal?-.331*u:joke?.132*pulse(age,1.582):.037,
    tilt:reveal?.071*u:joke?-.092:.008,look:reveal?.056*sin(t*2):.098,
    mood:reveal?'eager':joke?'focus':'neutral'});
  }else if(washing){
   cook.pose(t,reduced,{x:-.762,z:.022,yaw:1.25,lean:.163+.039*sin(4*t),reach:.91,nod:.226,tilt:.052*cos(t*4)});
   rinse(cook,t,weapon);
  }else if(cooking)fire(cue);
  else if(sharing)serve(cue);
  shadows[0].position.set(cook.root.position.x,.006,cook.root.position.z);
  if(reveal)return {x:.164,y:.883+.093*u,z:.297,pitch:.259-.131*u,pan:.171-.195*u,
   focus:.529+.171*u,width:3.022+1.619*u};
  const swing=meet?1-ramp(age,0,1.451):0;
  if(meet||joke)return {width:3.348+.577*swing,pitch:.145-.074*swing,y:1.009,z:.016,
   focus:.339+.061*swing,pan:-.081+.148*swing};
  if(cooking||washing)return {width:3.222,pitch:.254,y:.938,z:.188,pan:.128,focus:page==='steam'?.347:.305};
  return {width:3.149,pitch:.361,y:1.061,z:.129,pan:-.045,focus:.346};
 };
}
