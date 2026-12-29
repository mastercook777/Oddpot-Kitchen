// ART35 • fire, ceramic and water in the same space as the little cook.
// The camera compresses Z by sin(pitch), so the whole ritual uses inverse
// pitch at the root. World-space glazes remain under feet, horns and pauldron.
import {carving} from './three_artisan.js?v=hl8';
import {ritualTimeline,ritualWave,ritualParticles,ritualCurrent,offeringPose,homeward,castPoint,firePainting} from './guardian_fx.js?v=cb3-art37';
const turn=Math.PI*2,sat=x=>Math.min(1,Math.max(0,x)),sides=[-1,1];
function group(T,parent,name){
 const g=new T.Group();g.name=name;parent.add(g);return g;
}
function lit(T,o){
 o.material.dispose();
 o.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});
 o.receiveShadow=false;return o;
}
function lazyMark(T,parent,f,resources,name,height){
 const {worldW:w,worldH:h}=f;
 // One 48 px / tile contact sheet per simultaneous impact. Repaint only
 // on a new lock. Never replace a texture or upload it at frame cadence.
 const canvas=document.createElement('canvas');
 canvas.width=Math.ceil(w*48);canvas.height=Math.ceil(h*48);
 const c=canvas.getContext('2d');
 const tex=new T.CanvasTexture(canvas);
 tex.colorSpace=T.SRGBColorSpace;
 tex.minFilter=T.LinearFilter;
 tex.generateMipmaps=false;
 const mat=new T.MeshBasicMaterial({map:tex,depthWrite:false,toneMapped:false,transparent:true});
 const plane=new T.Mesh(new T.PlaneGeometry(w,h),mat);
 plane.name=name;plane.renderOrder=name==='fired-enamel'?-3:-4;plane.rotation.x=-Math.PI*.5;
 plane.position.set(w*.5,height,h*.5);plane.visible=false;
 parent.add(plane);resources.push(tex);
 let current=null;
 return (state,layer)=>{
  plane.visible=!!layer;
  if(!layer)return;
  const {attack,impact,q}=layer;
  const key=state.ruin.room===2?state.ruin.wave:attack;
  if(key!==current){
   c.clearRect(0,0,canvas.width,canvas.height);
   c.save();c.scale(canvas.width/w,canvas.height/h);
   firePainting(c,state,attack);c.restore();
   current=key;tex.needsUpdate=true;
  }
  mat.opacity=impact?(1-q*q)*.74:.782+.218*q;
 };
}
function makeTongue(T){
 // Concave tongues of molten glaze. A curved tip and asymmetrical shoulder
 // avoid perfectly conical jets in silhouette; low-to-high colour cools.
 const v=[],rgb=[],index=[],tint=new T.Color();
 const levels=[[0,.9,0,'#fff79a'],[.23,.93,-.132,'#ffe24e'],[.45,.57,.22,'#ffad22'],[.74,.286,.66,'#ff681b'],[1,.009,.44,'#f7451a']];
 for(const [h,r,bend,c] of levels)for(let i=0;i<7;i++){
  const a=turn*i/7+h*.741;
  const n=v.length/3;
  v.push(r*Math.cos(a)+bend,h*(1+.093*Math.sin(a*3)),r*Math.sin(a));
  tint.set(c).multiplyScalar(.902+.126*Math.sin(a*1.84));
  rgb.push(tint.r,tint.g,tint.b);
  if(n>=7){const u=i===6?n-6:n+1;index.push(n-7,n,u,u-7,n-7,u);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(index);
 return g;
}
function emitter(T,parent,geometry,n,name,add=false){
 const m=new T.MeshBasicMaterial({vertexColors:!!geometry.attributes.color,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:add?T.AdditiveBlending:T.NormalBlending});
 m.forceSinglePass=true;
 const o=new T.InstancedMesh(geometry,m,n),dummy=new T.Object3D(),tint=new T.Color();
 o.name=name;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
 parent.add(o);
 return {
  object:o,
  begin(){o.count=0;},
  spawn(x,h,z,w,height,depth,yaw,pitch,roll,col){
   if(o.count>=n)return;
   dummy.position.set(x,h,z);dummy.rotation.set(pitch,yaw,roll);
   dummy.scale.set(w,height,depth);
   dummy.updateMatrix();o.setMatrixAt(o.count,dummy.matrix);
   if(col)o.setColorAt(o.count,tint.set(col));
   o.count++;
  },
  end(){
   o.visible=o.count>0;
   if(!o.visible)return;
   o.instanceMatrix.needsUpdate=true;
   if(o.instanceColor)o.instanceColor.needsUpdate=true;
  }
 };
}
function rainBell(T,parent,stove){
 // Half a blown-glass bell. Its open lower edge sits exactly on the shield
 // radius; the centre is intentionally clear for the cook to step into.
 const root=group(T,parent,'water-bell');
 root.position.set(stove.x,.062,stove.y);
 const shell=new T.SphereGeometry(1,32,14,0,turn,0,Math.PI*.5);
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{time:{value:0},opacity:{value:1}},
  vertexShader:`
   varying vec3 p;
   varying float facing;
   void main(){
    p=position;
    vec4 mv=modelViewMatrix*vec4(position,1.);
    facing=dot(normalize(normalMatrix*normal),normalize(-mv.xyz));
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   varying vec3 p;
   varying float facing;
   uniform float time;
   uniform float opacity;
   void main(){
    float fresnel=pow(1.-max(facing,0.),3.);
    float theta=atan(p.x,p.z);
    float arc=pow(.5+.5*cos(3.*theta-time*1.5),5.);
    float foam=smoothstep(.937,1.,cos(p.y*20.+theta*3.-time*2.)) * arc;
    float caustic=pow(max(0.,dot(p,normalize(vec3(-.44,.68,.59)))),46.);
    float rim=clamp(fresnel*.91+foam*.58+caustic*.84,0.,1.);
    vec3 color=mix(vec3(.07,.79,.78),vec3(.84,1.,.92),rim);
    gl_FragColor=vec4(color,opacity*(.066+.94*rim));
   }`
 });
 const film=new T.Mesh(shell,mat);root.add(film);
 return {root,update(r,t,k){mat.uniforms.time.value=t;mat.uniforms.opacity.value=k;root.scale.set(r,r*.69,r);}};
}
function launchArc(T,parent){
 const b=carving(T);
 for(let j=0;j<3;j++){
  const a=turn*j/3;
  b.ellipse(.154*Math.cos(a),.04,.154*Math.sin(a),.123,.12,.121,'#ff7b1a',8);
 }
 b.ellipse(0,.02,0,.221,.228,.221,'#ffbb3c',12);
 b.ellipse(-.014,.079,.043,.176,.186,.176,'#fff692',12);
 return lit(T,b.finish(parent,'kiln-shot'));
}
function shoot(orb,q,a,t,sparks){
 // All arcs end on the locked point. The suspension is longer than the
 // drop so the last fraction of a second reads as an impending impact.
 const u=sat((q-.12)/.88);
 const arc=i=>castPoint(a,q,i*.023);
 orb.visible=u>.03;orb.position.set(...arc(0));orb.rotation.y=t*7;
 orb.scale.setScalar(sat(u*4));
 if(u>.07)for(let i=1;i<14;i++){
  const [x,h,y]=arc(i),ang=t*16-i*.71,d=.16-i*.01;
  sparks.spawn(x+.19*Math.sin(ang),h,y+.19*Math.cos(ang),d,d*.6,d,t,0,ang,i%2?'#fff395':'#ff9c1c');
 }
}
export function makeRitualFire(T,parent,f,sine){
 if(!f.ruin||f.ruin.room<2)return {resources:[],update(){}};
 const root=group(T,parent,'kiln-ritual');root.scale.z=1/sine;
 const resources=[];
 const charge=lazyMark(T,root,f,resources,'fired-enamel',.068);
 const impact=lazyMark(T,root,f,resources,'cooling-enamel',.061);
 const embers=emitter(T,root,new T.OctahedronGeometry(1),208,'rising-embers');
 const flame=emitter(T,root,makeTongue(T),152,'vented-fire');
 const drops=emitter(T,root,new T.SphereGeometry(1,6,5),92,'spring-water');
 const bells=f.ruin.braziers.map(b=>rainBell(T,root,b));
 const orb=launchArc(T,root);
 const seed=carving(T);
 seed.ellipse(0,0,0,.18,.212,.18,'#ffb039',12);
 seed.ellipse(-.018,.043,.048,.171,.182,.169,'#fff99c',12);
 for(const s of sides)seed.blade(0,.155,0,s<0?Math.PI:0,.245,.156,.104,'#44dab8','#e3ffd2');
 const sprout=lit(T,seed.finish(root,'homeward-sprout'));
 root.traverse(o=>{if(o.isMesh){resources.push(o.geometry,o.material);if(o.isInstancedMesh)resources.push(o);}});
 const cast=(kind,x,h,z,w,H,a,i)=>{
  if(kind==='spark')embers.spawn(x,h,z,w,H,w,a,a*.19,.34*Math.sin(a),i?'#fff9ad':'#ff9234');
  else flame.spawn(x,h,z,w,H,w,a,0,.21*Math.sin(a));
 };
 return {resources,update(clock,state,reduced){
  const e=state.enemies.find(x=>x.ruinBoss);
  const t=reduced?0:clock,parts=state.ruin.room===2?ritualWave(state):ritualTimeline(e);
  root.visible=!!e||parts.length>0;
  if(!root.visible)return;
  const active=parts.find(p=>!p.impact),hit=parts.find(p=>p.impact);
  charge(state,active);impact(state,hit);
  orb.visible=false;
  const fired=active?.attack;
  embers.begin();flame.begin();drops.begin();
  for(const part of parts)ritualParticles(state,part,t,reduced,cast);
  if(fired?.kind==='echo'&&!reduced)shoot(orb,active.q,fired,t,embers);
  const safety=parts.findLast(p=>p.attack.kind==='roar');
  for(let i=0;i<bells.length;i++){
   const bell=bells[i],b=state.ruin.braziers[i];
   bell.root.visible=!!safety&&b.kind==='moon';
   if(!bell.root.visible)continue;
   const {attack,q,impact}=safety,r=attack.radius;
   const strength=impact?1-q:1;
   bell.update(r,t,strength);
   for(let j=0;j<25;j++){
    const a=j*turn/25+t*1.6,ratio=(j*.3816+t*.62)%1;
    const lift=Math.sin(ratio*Math.PI);
    const p=.041+.027*Math.sin(a*3);
    const u=r*(.94-.135*lift);
    drops.spawn(b.x+Math.sin(a)*u,.123+lift*.466*strength,b.y+Math.cos(a)*u,p,.08*strength,p*1.26,a,-.21,.22,j%2?'#94ffde':'#eaffd9');
   }
  }
  ritualCurrent(state,e,t,reduced,(x,h,y,r,col)=>drops.spawn(x,h,y,r,r*.88,r,t,0,.18,col));
  if(e?.kilnBreak>0&&!reduced){
   const q=1-sat(e.kilnBreak/1.4),spread=.84+1.34*q;
   for(let i=0;i<24;i++){
    const a=i*turn/24;
    const r=.096*(1-q),x=e.x+spread*Math.cos(a),y=e.y+spread*Math.sin(a);
    const h=.074+Math.sin(Math.PI*q)*(i%3?.67:1.19);
    drops.spawn(x,h,y,r,r*1.85,r,a,q*8,1,i%2?'#b3fff2':'#ffd570');
   }
  }
  sprout.visible=false;
  homeward(state,e,reduced,(x,h,z,r,col,tip)=>{
   if(tip){
    sprout.position.set(x,h,z);sprout.scale.setScalar(r);sprout.rotation.z=.23*Math.sin(8*t);
    sprout.visible=true;
   }else embers.spawn(x,h,z,r,r*1.21,r,t,.23,.24,col);
  });
  if(e?.hp===0&&!reduced&&e.deathFx>0){
   const q=1-sat(e.deathFx/1.8);
   for(let i=0;i<36;i++){
    const a=i*2.399,d=.7+q*(.96+(i%7)*.11),r=.074*(1-q);
    embers.spawn(e.x+d*Math.sin(a),.106+Math.sin(q*Math.PI)*(.61+(i%5)*.2),e.y+d*Math.cos(a),r,r*1.9,r,a,t+a,0,i%2?'#ffd15a':'#5bf6fc');
   }
  }
  embers.end();flame.end();drops.end();
 }};
}

// The original four-footed guardian keeps its recognisable mask, handles and
// fitted lid. Add two working sun valves, slip-work, pressure vents and the
// two halves of the sacrificial hot shell; their motion is read-only.
export function makeHearthBeast(T,parent,makeRuinGuardian){
 const root=makeRuinGuardian(T,parent),rig=root.userData;
 const hull=root.getObjectByName('guardian-celadon').parent;
 const mask=root.getObjectByName('guardian-lion-mask').parent;
 const lid=root.getObjectByName('lift-off-lid');
 const fire=root.getObjectByName('guardian-draft');
 const eyes=root.getObjectByName('ember-eyes');
 const oldPose=rig.pose;
 const bronze='#bb5c2b',gold='#f5b13d',pale='#ffdf96',black='#281920',cobalt='#1a454d',glaze='#278484';
 const retain=(mesh,hot=false)=>{
  if(hot)lit(T,mesh);
  else{mesh.material.roughness=.406;mesh.material.metalness=.136;}
  rig.ownedGeos.push(mesh.geometry);rig.ownedMats.push(mesh.material);return mesh;
 };
 const vents=[],shells=[],ribbons=[];
 for(const side of sides){
  // Shoulder bellows in a copper gimbal.
  const pivot=group(T,hull,'pressure-valve');
  pivot.position.set(side*.681,1.008,-.262);
  const b=carving(T),blaze=carving(T);
  b.turn(0,0,0,[[0,.188,cobalt],[.127,.21,glaze],[.192,.232,bronze],[.247,.236,gold],
   [.253,.193,cobalt],[.381,.192,black],[.452,.249,bronze],[.493,.256,pale],
   [.541,.188,gold],[.485,.154,black],[.361,0,black]],12);
  for(let j=0;j<9;j++){
   const a=j*turn/9;
   b.ellipse(.187*Math.cos(a),.328,.187*Math.sin(a),.024,.073,.024,bronze,6);
  }
  retain(b.finish(pivot,'vent-well'));
  blaze.turn(0,0,0,[[.01,.118,'#ff4f1c'],[.22,.15,'#ff9a24'],[.346,.091,'#ffc949'],[.44,.064,'#ffe474'],[.63,.012,'#ff612a']],10);
  blaze.taper([0,.22,.07],[0,.467,.18],.097,.006,'#fffaa7');
  const plume=retain(blaze.finish(pivot,'saffron-plume'),true);plume.position.y=.476;
  vents.push({pivot,plume,side});
  // Earth-coloured scales split beneath the collar after quenching.
  const plate=carving(T),rim=carving(T);
  for(let i=-2;i<=2;i++){
   const a=i*.588;
   const p=(r,y,d=0)=>[side*r*Math.cos(a+d),y,-.1+r*Math.sin(a+d)];
   plate.taper(p(.825,.476),p(.912,.805),.101,.247,i%2?bronze:'#7c3422',8);
   plate.taper(p(.912,.803),p(.8,1.197),.246,.103,i%2?'#a8391a':'#cd5722',8);
   plate.ellipse(...p(.972,.816),.123,.158,.117,gold,8);
   for(const [y,r] of [[.49,.87],[1.112,.928]])plate.taper(p(r,y,-.3),p(r,y,.304),.038,.038,pale,6);
   const points=[p(.945,.593,-.047),p(1.14,.76,.059),p(1.155,.87,0),p(.938,1.146,.106)];
   for(let j=1;j<points.length;j++)rim.taper(points[j-1],points[j],.038,.025,j===2?'#fff8aa':'#ff811b',6);
  }
  const half=group(T,hull,'quenched-shell');
  const plateMesh=retain(plate.finish(half,'ochre-shell'));
  const seam=retain(rim.finish(half,'split-gold'),true);
  shells.push({half,seam,side,plateMesh});
  // A red paper knot turns around a bronze rivet as the furnace tilts.
  const cord=carving(T);
  cord.ellipse(0,0,0,.086,.094,.083,gold,9);
  cord.taper([0,-.02,0],[.06,-.243,.014],.042,.039,'#86281d',7);
  cord.ellipse(.061,-.196,.018,.068,.078,.072,pale,8);
  for(let n=-2;n<=2;n++){
   cord.taper([.057,-.232,.018],[.13+n*.048,-.497+.014*n*n,.045+n*.025],.029,.036,n%2?'#ff682a':'#a3201f',6);
  }
  const pendant=retain(cord.finish(mask,'ceremonial-knot'));
  pendant.position.set(side*.918,.115,.049);ribbons.push({pendant,side});
 }
 // Once the draft dies down the guardian stays behind and quietly pushes
 // an empty celadon bowl toward the cook with its left forepaw.
 const forepaw=root.getObjectsByProperty('name','guardian-paw').find(p=>p.position.x<0&&p.position.z>0);
 const rest=forepaw.position.clone(),bowl=carving(T),calm=carving(T);
 bowl.turn(0,0,0,[[.021,.29,cobalt],[.099,.298,glaze],[.113,.282,gold],
  [.129,.338,'#125961'],[.186,.417,'#1e888c'],[.303,.456,'#52b8b2'],
  [.383,.471,'#248487'],[.423,.474,'#124d6f'],[.451,.493,gold],
  [.48,.482,pale],[.481,.431,'#fffac7'],[.453,.413,'#2e838f'],
  [.42,.398,'#208892'],[.39,.397,'#f3dab1'],[.264,.362,'#eab575'],
  [.232,.303,'#fbe9c2'],[.213,0,'#fffad9']],26);
 for(let i=0;i<8;i++){
  const a=i*turn/8;
  bowl.ellipse(.475*Math.cos(a),.482,.475*Math.sin(a),.029,.019,.029,'#336c6f',6);
 }
 for(const s of sides){
  bowl.blade(0,.229,.078,-1.57+s*.74,.179,.021,.076,'#248792','#3ed5ab');
  calm.ellipse(s*.265,.071,.566,.146,.145,.047,black,12);
  for(let i=-3;i<3;i++){
   const p=k=>[s*(.268+k*.033),.062+k*k*.004,.621];
   calm.taper(p(i),p(i+1),.017,.018,pale,6);
  }
 }
 const offered=retain(bowl.finish(root,'offered-bowl'));
 const asleep=retain(calm.finish(mask,'resting-eyes'));
 const lidSeal=carving(T);
 for(let i=0;i<10;i++){
  const a=turn*(i+.5)/10;
  lidSeal.blade(.29*Math.cos(a),.27,.29*Math.sin(a),a,.236,-.054,.062,'#d27a2d','#ffe6a2');
  lidSeal.ellipse(.611*Math.cos(a),.17,.611*Math.sin(a),.035,.036,.035,bronze,6);
 }
 retain(lidSeal.finish(lid,'ten-harvest-leaves'));
 rig.pose=(e,f,clock,reduced)=>{
  oldPose(e,f,clock,reduced);
  const t=reduced?0:clock,gain=reduced?.18:1,attack=e.kilnAttack;
  const q=attack?sat(1-e.warning/attack.windup):0;
  const hot=e.kilnPhase===2||e.kilnShell;
  const blow=attack?.kind==='cross',shot=attack?.kind==='echo',roar=attack?.kind==='roar';
  const impact=sat((e.kilnFlash?.ttl||0)/.35);
  const breakAge=1-sat((e.kilnBreak||0)/1.4);
  const fall=e.hp>0?0:1-sat((e.deathFx||0)/1.8);
  const crouch=e.stagger?.open||e.hp<=0;
  const sleeping=!e.kilnAwake&&!attack&&!hot;
  const peaceful=e.hp<=0;
  eyes.visible=!peaceful;asleep.visible=peaceful;offered.visible=peaceful;
  forepaw.position.x=rest.x;forepaw.position.z=rest.z;
  if(peaceful){
   const {appear,reach,paw}=offeringPose(e,reduced);
   const settle=reduced?1:sat(fall*4.6);
   root.scale.setScalar(.954-.065*settle);
   hull.position.y=-.104*settle;
   hull.scale.y=1-.174*settle+.009*Math.sin(t*2);
   mask.rotation.x=-.68+.166*settle;mask.rotation.y=-.159;mask.rotation.z=-.078;
   if(!f.maze){forepaw.position.x-=.221*paw;forepaw.position.z+=.417*paw;}
   offered.visible=!f.maze&&appear>0;offered.scale.setScalar(appear);
   offered.position.set(-.651-.36*reach,.048,1.076+.762*reach);
  }
  const press=roar?1:attack?.kind?Math.sin(Math.PI*q*.7):0;
  if(crouch||sleeping){eyes.material.color.set(crouch?'#ae9269':'#e19952');if(!peaceful)mask.rotation.x+=.106;}
  if(shot){
   lid.rotation.z+=gain*(.642*Math.sin(q*3.142));
   lid.position.x=.212*Math.sin(q*3.142)*gain;
   lid.position.y+=gain*.238*Math.sin(3.142*q);
  }else lid.position.x=0;
  if(impact){mask.position.y=.812-.098*impact*gain;hull.rotation.x+=.106*impact*gain;}
  else mask.position.y=.812;
  if(crouch){fire.visible=false;lid.position.y=1.358;}
  if(e.kilnExposed){fire.visible=false;lid.position.y=1.355;}
  if(hot&&!crouch)hull.rotation.x-=.05;
  for(const {pivot,plume,side} of vents){
   pivot.rotation.z=-side*(.485+gain*(blow?1.07*q:roar?.28+.089*Math.sin(10*t):shot?.175:.123*Math.sin(1.9*t)));
   plume.visible=!!(!e.kilnExposed&&!crouch&&(attack||impact||e.kilnShell));
   plume.scale.y=.18+gain*(press*(.77+.221*Math.sin(t*9+side))+1.076*impact);
   plume.scale.x=plume.scale.z=.93+.33*press;
  }
  for(const {half,seam,side,plateMesh} of shells){
   half.visible=!!(e.kilnShell||roar||e.kilnBreak>0&&breakAge<.66&&!reduced);
   const k=e.kilnBreak?sat(breakAge/.66):0;
   half.scale.setScalar(.97*(1-k*k));
   half.position.set(k*1.377*side,.34*Math.sin(k*Math.PI),-.831*k);
   half.rotation.z=-side*k*1.6;
   const cool=e.kilnExposed||e.kilnBreak>0;
   plateMesh.material.color.set(cool?'#60bff4':'#ffffff');
   if(cool){
    plateMesh.material.emissive.set('#088691');
    plateMesh.material.emissiveIntensity=1.05+.1*Math.sin(t*4);
   }
   seam.material.color.set(cool?'#69fff4':'#ffedb7');
  }
  for(const {pendant,side} of ribbons){
   pendant.rotation.z=side*(.161+gain*(.104*Math.sin(3*t+side)+press*.714-.33*impact));
  }
 };
 return root;
}