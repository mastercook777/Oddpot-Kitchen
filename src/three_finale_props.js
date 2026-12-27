import {bakeJoint} from './three_hearth_chef.js?v=art39b';
// ART36 / The table across the mountains. Model space, +Z towards the guest.
// The same cook, apron seams and recipe geometry as the walkable restaurant.
import {makeChefY2} from './three_y2b_chef.js?v=art39b';
import {makeDishFactory} from './three_y6_dishes.js?v=y6';
import {RECIPES} from './data.js?v=0.15.0-alpha.11';
import {roundedFactory} from './three_y1_models.js?v=y1';
import {carving,planeWood} from './three_artisan.js?v=hl8';
import {createWeaponRig} from './three_y3b_weapon_pose.js?v=z2c4-nf04d4-hl8';
import {applyArm} from './three_y3d_pose.js?v=y5c3-hl8';

export const sides=[-1,1],turn=Math.PI*2;
export const sat=v=>Math.max(0,Math.min(1,v));
export function ramp(t,from,to){
 const u=sat((t-from)/(to-from));
 return u*u*(3-2*u);
}
export function atelier(T){
 const rounded=roundedFactory(T),materials=new Map(),sphere=new T.SphereGeometry(1,20,13);
 const mat=color=>{
  if(typeof color!=='string')return color;
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.76}));
  return materials.get(color);
 };
 const oak=['#8d4a2d','#d28a50','#b76b3c'].map(mat);
 planeWood(T,oak,{seed:55,repeat:1.5});
 const join=(p,x=0,y=0,z=0)=>{
  const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;
 };
 function mesh(p,geo,c,x=0,y=0,z=0){
  const o=new T.Mesh(geo,mat(c));p.add(o);o.position.set(x,y,z);
  o.castShadow=true;o.receiveShadow=true;
  return o;
 }
 function ball(p,c,x,y,z,a,b,d){
  const o=mesh(p,sphere,c,x,y,z);o.scale.set(a,b,d);return o;
 }
 const block=(p,c,x,y,z,w,h,d,r=.016)=>mesh(p,rounded(w,h,d,r),c,x,y,z);
 function hoop(p,c,x,y,z,r,t){
  const o=mesh(p,new T.TorusGeometry(r,t,7,44),c,x,y,z);
  o.rotation.x=-Math.PI*.5;
  return o;
 }
 function relief(p,name,fn){
  const b=carving(T);fn(b);
  const item=b.finish(p,name);item.castShadow=true;return item;
 }
 // A soft radial mask for contact shadows and candle glow. No scene art on planes.
 const a=new Uint8Array(64*64*4);
 for(let i=0;i<a.length/4;i++){
  const distance=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
  a.set([255,255,255,Math.round(255*sat(1-distance*distance)**3.3)],i*4);
 }
 const soft=new T.DataTexture(a,64,64);soft.magFilter=T.LinearFilter;soft.needsUpdate=true;
 function contact(p,x,y,z,w,d,opacity=.54){
  const map=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,color:'#40221c',opacity});
  const o=mesh(p,new T.PlaneGeometry(w,d),map,x,y,z);
  o.rotation.x=-Math.PI*.5;o.receiveShadow=o.castShadow=false;
  return o;
 }
 function shine(p,c,x,y,z,w,h=w,opacity=.45){
  const o=new T.Sprite(new T.SpriteMaterial({color:c,map:soft,opacity,transparent:true,
   depthWrite:false,toneMapped:false,blending:T.AdditiveBlending}));
  o.scale.set(w,h,1);o.position.set(x,y,z);p.add(o);return o;
 }
 function steam(p){
  const wisps=Array.from({length:8},()=>shine(p,'#fff4cd',0,0,0,.22,.25,.35));
  return (x,y,z,t,strength=1)=>{
   for(const [i,o] of wisps.entries()){
    const u=(t*.62+i/8)%1;
    o.scale.set(.14+.21*u,.27+.18*u,1);
    o.material.opacity=strength*.36*Math.sin(Math.PI*u);
    o.position.set(x+.053*Math.sin(8*u+t)+(i%2?.067:-.067),y+u*.48,z+.064*Math.cos(i));
   }
  };
 }
 return {T,join,mesh,block,mat,ball,hoop,contact,shine,steam,relief,rounded,oak};
}

export function makeCook(a,parent){
 const {T,rounded}=a,c=makeChefY2(T,rounded);
 parent.add(c.root);c.root.name='Kett';
 const {arms,elbows,head,grips,body}=c.rig;
 // Tilt the torso from the waist and let its turn carry both wrists.
 function pose(t,calm,{x,z,yaw,lean=0,tilt=0,look=0,nod=0,reach=0,mood='neutral',carry=false,viseme=''}){
  c.update(t,{targetYaw:yaw,emotion:mood,calm,carrying:carry,viseme});
  c.root.position.set(x,0,z);c.root.rotation.y=yaw;
  body.rotation.x=lean;body.position.z=.34*lean;
  head.rotation.x=nod;head.rotation.y=look;head.rotation.z=tilt;
  for(let i=0;i<2;i++){
   const k=i===0?-1:1;
   arms[i].rotation.set(-reach*1.02,0,k*(.16-reach*.18));
   elbows[i].rotation.x=-.53*reach;
  }
 }
 function spoon(){
  const ladle=a.join(grips[1]);
  a.relief(ladle,'copper-spoon',b=>{
   b.taper([0,-.1,0],[0,.33,0],.024,.025,'#773315',8);
   b.taper([0,.28,0],[0,.4,0],.025,.021,'#ffc462',8);
   b.ellipse(0,.445,.008,.066,.09,.03,'#b7592d',14);
   b.ellipse(0,.446,.026,.054,.08,.018,'#f6bd65',14);
  });
  return ladle;
 }
 // Carry the actual travel equipment into the next shot. Share the two-hand
 // fork constraint, masterwork detail and shield profile with the field.
 let field=null,lid=null,stew=null;
 function unarm(){
  if(!field)return;
  field.hide();
  for(const arm of arms)arm.position.z=0;
 }
 function travel(t,calm,{x,z,yaw,look=0,nod=0,tilt=0,weapon,level,mood,steps=0,stride=0,present=0}){
  pose(t,calm,{x,z,yaw,look,nod,tilt,mood});
  field??=createWeaponRig(T,c,rounded);
  field.update({weapon:{type:weapon,level},elapsed:t,hearthStep:{},moving:false},t,t,calm);
  if(weapon==='WOK'&&present){
   lid??=c.root.getObjectByName('forge-copper-lid').parent.parent;
   // Raise the pan cover and show the copper face to the new guest.
   applyArm(T,c.rig,1,[.352,.598+.116*present,.24],[1,-.46,-.56]);
   lid.rotation.set(-.132,-.678+.054*Math.sin(t*3),0);
  }
  if(weapon==='POT'){
   if(!stew){
    const item=grips[1].children.find(child=>child.visible&&child.isGroup);
    item.name='travel-stewpot';
    grips[0].children.find(child=>child.visible&&child.isGroup).name='travel-ladle';
    stew=a.steam(item);
   }
   stew(0,-.082,0,t,present*.782);
  }
  if(!calm&&stride>0){
   const phase=steps*Math.PI;
   const step=Math.sin(phase)*stride;
   body.position.y+=.031*step*step;
   body.rotation.z+=.043*Math.cos(phase)*stride;
   c.rig.scarf.rotation.x=-.22*stride;
   for(const [i,foot] of c.rig.legs.entries()){
    const angle=-sides[i]*step*.495,m=Math.cos(angle),n=Math.sin(angle);
    foot.rotation.x=angle;
    foot.position.y=.265*m+.045*n+Math.hypot(.09*m,.17*n)+.004+.06*stride*Math.max(0,sides[i]*Math.cos(phase))**2;
   }
  }
 }
 function reachTo(i,target){
  const local=body.worldToLocal(new T.Vector3(...target));
  const o=arms[i],s=local.z;
  o.position.z=Math.max(0,Math.min(.094,s-.195));
  applyArm(T,c.rig,i,local.toArray(),[sides[i],-.6,-.5]);
 }
 return {...c,pose,spoon,travel,unarm,reachTo};
}
export function serving(a,p){
 const dish=makeDishFactory(a.T,a.rounded,RECIPES).create(p,0,0,0);
 dish.name='feast-memory';
 let prev=null;
 return (id,x,y,z,scale,portion=1)=>{
  if(id!==prev||portion!==dish.userData.portion){
   prev=id;dish.userData.portion=portion;dish.userData.setDish(id,portion);
  }
  dish.position.set(x,y,z);dish.scale.setScalar(scale);
 };
}

// Pearl-white flour, a turquoise kerchief, and a toasted wheat pin. Wings
// pivot at the shoulders so the bread travels with them, not with the beak.
export function makeBaker(a,parent){
 const {join,ball,relief,hoop}=a;
 const root=join(parent),body=join(root,0,.17,0),head=join(body,0,.66,.078);
 root.name='millet';head.name='finch-head';
 const white='#fff6dc',blue='#278b8f',azure='#135467',ink='#331f22',brass='#e29631',gold='#ffd473';
 const eyes=[],wings=[];
 ball(body,'#c7d9c5',0,.292,-.012,.387,.385,.366);
 ball(body,white,0,.294,.156,.332,.34,.262);
 ball(head,white,0,.04,0,.426,.359,.403);
 ball(head,'#ffedc8',0,-.053,.073,.414,.279,.352);
 // The wings are built from overlapping flight feathers, tipped in pearl blue.
 for(const k of sides){
  ball(root,'#db7627',k*.156,.087,.084,.096,.081,.132);
  for(let i=-1;i<=1;i++)ball(root,'#ef9e37',k*.156+i*.041,.052,.185-Math.abs(i)*.024,.028,.036,.058);
  const wing=join(body,k*.302,.426,.048);wings.push(wing);
  ball(wing,'#b4d5c9',k*.067,-.07,-.012,.112,.205,.145);
  for(let j=0;j<3;j++){
   const f=ball(wing,j===1?white:'#ebe9d3',k*.11,-.181+j*.006,(j-1)*.072,.083,.16-Math.abs(j-1)*.03,.066);
   f.rotation.x=.14-.12*j;
  }
  ball(wing,white,k*.077,-.031,.013,.123,.168,.154);
  const tail=ball(body,'#99c9bc',k*.098,.267,-.336,.095,.077,.216);
  tail.rotation.set(.23,k*.24,0);
  const eye=join(head,k*.166,.02,.38);eyes.push(eye);
  eye.rotation.y=k*.37;
  ball(eye,ink,0,0,0,.045,.059,.033);
  ball(eye,'#fffbe3',-.011,.018,.03,.014,.015,.007);
  ball(head,'#feaa79',k*.246,-.057,.341,.064,.027,.024).rotation.y=k*.64;
  ball(head,'#ae693c',k*.172,.092,.355,.04,.01,.009).rotation.set(.05,k*.32,-k*.28);
 }
 const beak=join(head,0,-.035,.39);
 ball(beak,'#db7028',0,-.028,.031,.071,.033,.086);
 ball(beak,'#ffa828',0,.004,.051,.094,.048,.09);
 const band=hoop(body,azure,0,.473,.029,.324,.074);band.rotation.x=-1.44;
 relief(body,'scarf',b=>{
  b.turn(0,.44,.046,[[0,.31,azure],[.056,.382,blue],[.108,.374,'#5ed2bf'],[.115,.34,blue]],25);
  b.taper([.246,.478,.262],[.202,.245,.402],.092,.04,blue);
  b.taper([.246,.478,.262],[.34,.28,.248],.082,.046,'#4cb7ad');
  b.ellipse(.25,.454,.31,.073,.071,.048,brass,10);
  b.ellipse(.25,.454,.347,.055,.054,.023,gold,9);
 });
 // Sloping baker's cap with an embroidered wheat stalk above its rolled brim.
 const hat=join(head,.029,.194,-.013);
 hat.rotation.set(-.13,-.14,-.19);
 relief(hat,'kerchief',b=>{
  b.turn(0,0,-.024,[[0,.386,azure],[.048,.412,blue],[.077,.418,'#78c8b8'],
   [.088,.418,'#caedc6'],[.099,.415,'#196768'],[.178,.398,blue],[.263,.334,'#52b8ad'],
   [.308,.235,'#77c8b0'],[.338,0,'#a3d9c9']],32,1,.964);
  b.taper([.111,.115,.377],[.238,.28,.275],.009,.007,'#ffe99d');
  for(let i=0;i<4;i++)for(const k of sides){
   const x=.138+i*.028+k*.026,y=.147+i*.035,z=.386-i*.024-k*.012;
   b.taper([x-k*.026,y-.012,z-.012],[x+k*.011,y+.02,z],.022,.007,i%2?brass:gold);
  }
  b.ellipse(.251,.304,.253,.024,.038,.024,gold);
  b.ellipse(.359,.075,-.174,.081,.108,.095,azure);
  b.taper([.382,.056,-.179],[.484,-.154,-.264],.083,.063,blue);
 });
 const baked=new a.T.MeshStandardMaterial({vertexColors:true,roughness:.78});
 for(const part of [root,head,body,...wings,...eyes])bakeJoint(a.T,part,baked);
 function pose(t,calm,{talk=0,reach=0,smile=0,hop=0,tilt=0,push=0}){
  const breath=calm?0:Math.sin(3*t),blink=!calm&&Math.abs((t+.72)%3.1-1.6)<.075;
  root.position.y=.016+hop;
  root.rotation.y=-.83;
  body.rotation.x=.09*reach+.139*push-.045*smile;
  body.rotation.y=-.173*push;
  body.position.y=.17+.008*breath-.024*reach;
  head.rotation.set(-.045+.18*reach+.022*breath,.134+.04*breath,tilt);
  beak.children[0].position.y=-.028-talk*.037;
  for(const [i,wing] of wings.entries()){
   const offer=i?push:0;
   wing.rotation.set(-.19-reach*1.39-.34*offer,-.674*offer,sides[i]*(.16+.034*breath+.4*smile)-.67*offer);
   eyes[i].scale.y=blink?.085:1-smile*.83;
  }
 }
 return {root,pose,head,body,wings,beak};
}

// Two separately scored halves. The crust and lighter crumb share the same
// 3D edge and remain paired all the way from the worktop to the kitchen.
export function makeLoaf(a,parent,side){
 const {T,join,mesh,relief}=a,p=join(parent),v=[],rgb=[],idx=[],color=new T.Color();
 const profile=[[.002,.018,'#7d3d19'],[.68,.012,'#9e4417'],[.945,.048,'#e17022'],[1,.116,'#efa239'],
  [.92,.184,'#f8ac38'],[.809,.221,'#d86119'],[.67,.24,'#f59c22'],[.52,.26,'#ffd368'],[.2,.275,'#df7c13'],[.003,.279,'#f4a42e']];
 const n=40;
 function point(j,k,crumb=false){
  const [w,h,c]=profile[j],angle=side*Math.PI*(k/n);
  const u=.308*w*(1+.176*Math.cos(5*angle));
  const joint=k===n||k===0;
  const tint=crumb?'#ffda83':c;
  color.set(tint).multiplyScalar(.92+.1*Math.sin(3*angle));
  rgb.push(color.r,color.g,color.b);
  v.push(Math.sin(angle)*u,h-(joint?.012:0),Math.cos(angle)*u);
  return v.length/3-1;
 }
 for(let j=0;j<profile.length;j++){
  for(let k=0;k<=n;k++){
   const i=point(j,k);
   if(k&&j)idx.push(i,i-1,i-n-1,i-1,i-n-2,i-n-1);
  }
 }
 for(let j=0;j<profile.length;j++){
  const i=point(j,0,true);point(j,n,true);
  if(j)idx.push(i,i-1,i+1,i,i-2,i-1);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);
 if(side===1)for(let i=0;i<idx.length;i+=3){
  geo.index.setX(i,idx[i+1]);geo.index.setX(i+1,idx[i]);
 }
 geo.computeVertexNormals();
 const roll=mesh(p,geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.81}));
 roll.name=side<0?'bread-to-keep':'bread-to-share';
 relief(p,'sesame',b=>{
  for(let k=1;k<12;k++){
   const angle=k*.267,r=.051+.018*(k%6);
   b.ellipse(side*Math.sin(angle)*r,.282-r*.085,Math.cos(angle)*r,.011,.009,.024,'#ffe99b',5);
   b.ellipse(0,.073+(k%3)*.04,(k-6)*.037,.005,.018,.013,'#da973b',5);
  }
 });
 return p;
}
