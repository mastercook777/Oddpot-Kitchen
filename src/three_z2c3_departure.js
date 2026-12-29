import {makeHearthTrailhead} from './three_hearth_trailhead.js?v=hl8';
import {makeLD02Weather} from './three_ld02_weather.js?v=cb3-cloud02';
import {ldWeatherId} from './restaurant_scene_v075.js?v=cb3-cloud02';
import {planeWood} from './three_artisan.js?v=hl8';
import {makeChefY2} from './three_y2b_chef.js?v=z2c12-nf04d4-hl8';
import {makeLivingCrew} from './three_ld01_crew.js?v=nf04d2-hl8';
import {applyArm} from './three_y3d_pose.js?v=y5c3-hl8';
import {nfBoarThrustPose,nfBoarGait} from './field_v04.js?v=cb3-cloud02';
import {previewCadence,previewAtlas,ecologyIdle} from './three_z2c5_preview_motion.js?v=z2c5';
import {createWeaponRig} from './three_y3b_weapon_pose.js?v=z2c4-nf04d4-hl8';
import {createFieldEnemyModel} from './three_y3_enemy_models.js?v=cb3-cloud02';
import {departureEcologyZ2c4} from './field_ecology_v011b2.js?v=hl8';
import {createRecovery,sharedThree,visibleHost} from './three_y6a_recovery.js?v=art21-r170';
import {makeLandscapeY5d,makeOrganicCanopy,makeArtRock,makeArtShrub,makeArtGrass,makeNeedleCanopy,vegetationPocketPlan} from './three_y5d_landscape.js?v=hl8';
import {roundedFactory} from './three_y1_models.js?v=y1';
// Art-only scene: the existing DOM buttons remain authoritative for every action.
let instance=null,entered=false,lastAt=-Infinity,cadence=previewCadence();
const recovery=createRecovery();
const status=v=>document.documentElement.dataset.oddpotDeparture3d=v;
function release(){if(instance){const old=instance;instance=null;old.dispose();}lastAt=-Infinity;cadence=previewCadence();}
function leave(){if(!entered&&!instance)return;entered=false;release();recovery.reset();status('idle');}
function fail(e){recovery.fail();release();status('fallback');if(globalThis.__oddpotBuild?.sceneErrors)globalThis.__oddpotBuild.sceneErrors.departure=String(e);console.warn('Oddpot departure fallback',e);}
export function enableZ2c3(){
 status('idle');globalThis.__oddpotDepartureRenderer={leave,rebind(app){const a=app.querySelector('.z2c2-map'),b=app.querySelector('.z2c4-hero');if(instance&&a&&(b||a.hasAttribute('data-nf04d4-scene'))){instance.rebind(a,b);lastAt=-Infinity;}},retry(){release();recovery.reset();sharedThree.reset();status('idle');},draw(app,s,now){
  if(s.phase!=='field'||s.field){leave();return;}
  const map=app.querySelector('.z2c2-map'),rack=app.querySelector('.z2c4-hero');if(!map||(!rack&&!map.hasAttribute('data-nf04d4-scene'))){leave();return;}entered=true;
  if(!visibleHost(map)||(rack&&!visibleHost(rack))||!recovery.canTry())return;
  const T=sharedThree.value;if(!T){sharedThree.tryLoad();status(sharedThree.exhausted?'fallback':'loading');return;}
  if(instance?.same(map,rack)&&!cadence.due(now,lastAt))return;const gap=now-lastAt;lastAt=now;
  try{const start=performance.now();if(!instance)instance=makeDiorama(T);instance.draw(map,rack,now/1000,cadence.quality,cadence.target,ldWeatherId(s));cadence.observe(performance.now()-start,gap);recovery.success();status('active');if(globalThis.__oddpotBuild?.sceneErrors)delete globalThis.__oddpotBuild.sceneErrors.departure;}catch(e){fail(e);}
 }};
}
function makeDiorama(T){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'default',preserveDrawingBuffer:false});
 renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 let disposed=false;renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!disposed)fail(Error('departure WebGL context lost'));});
 let map=null,rack=null,land=null,bench=null,region='',mapCanvas=null,rackCanvas=null;const lands=new Map();let atlasW=0,atlasH=0,atlasResizes=0,frames=0;
 const rounded=roundedFactory(T),geo=new Set(),mats=new Set();
 const mat=(color,opts={})=>{const o=new T.MeshStandardMaterial({color,roughness:.84,...opts});mats.add(o);return o;};
 const wood=mat('#9d663b'),woodDark=mat('#5d3828'),woodLight=mat('#cc9558'),roof=mat('#6a6358'),roofEdge=mat('#51483c'),plaster=mat('#d9b97a'),iron=mat('#52625f',{metalness:.55,roughness:.38}),brass=mat('#c69b54',{metalness:.45,roughness:.4}),teal=mat('#437d7b',{roughness:.38,metalness:.15}),cream=mat('#ead9ab'),bamboo=mat('#ba9159'),red=mat('#ad5441'),green=mat('#66874c'),rock=mat('#787b70'),water=mat('#4faaa7',{metalness:.2,roughness:.24}),gold=mat('#f5c879',{emissive:'#db8c35',emissiveIntensity:.55}),light=mat('#ffd681',{emissive:'#ffb94e',emissiveIntensity:1.1});
 const ballGeo=new T.IcosahedronGeometry(1,2);geo.add(ballGeo);
 function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
 function mesh(p,g,m,x,y,z){geo.add(g);const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
 function box(p,m,x,y,z,w,h,d){return mesh(p,rounded(w,h,d,.045),m,x,y,z);}
 function ell(p,m,x,y,z,a,b,c){const o=mesh(p,ballGeo,m,x,y,z);o.scale.set(a,b,c);return o;}
 function cyl(p,m,x,y,z,a,b,h,n=24){return mesh(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z);}
 function lathe(p,m,points){return mesh(p,new T.LatheGeometry(points.map(q=>new T.Vector2(...q)),40),m,0,0,0);}
 function ring(p,m,r,t,y){const o=mesh(p,new T.TorusGeometry(r,t,8,40),m,0,y,0);o.rotation.x=Math.PI/2;return o;}
 function lights(scene,focus,staticShadows=true){scene.add(new T.HemisphereLight('#fff1cf','#576d57',1.75));const sun=new T.DirectionalLight('#ffe0ac',3.1);sun.position.set(focus.x-5,9,focus.z+4);sun.target.position.set(focus.x,0,focus.z);scene.add(sun.target,sun);sun.castShadow=staticShadows;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=staticShadows;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:30});sun.shadow.mapSize.set(768,768);sun.shadow.normalBias=.035;const fill=new T.DirectionalLight('#b5d9e5',.8);fill.position.set(9,5,-6);scene.add(fill);return sun;}
 function lodge(parent,x,z){const g=group(parent,x,0,z);box(g,rock,0,.09,0,2.0,.18,1.48);box(g,plaster,0,.70,0,1.78,1.18,1.29);
  for(const k of [-1,1]){box(g,woodDark,k*.82,.70,.66,.11,1.20,.10);box(g,woodDark,k*.82,.70,-.66,.11,1.20,.10);const slab=box(g,roof,k*.49,1.48,0,1.15,.14,1.64);slab.rotation.z=-k*.55;for(let i=0;i<7;i++){const tile=box(g,i%2?roof:roofEdge,k*.48,1.57,-.72+i*.235,1.10,.055,.23);tile.rotation.z=-k*.55;}}
  box(g,woodDark,0,1.31,.67,1.72,.12,.13);box(g,woodDark,0,.48,.67,.46,.85,.10);box(g,woodLight,0,.48,.73,.34,.73,.06);for(const k of [-1,1]){box(g,woodDark,k*.55,.82,.68,.40,.40,.09);box(g,light,k*.55,.82,.74,.30,.30,.055);box(g,woodDark,k*.55,.82,.78,.035,.30,.02);box(g,woodDark,k*.55,.82,.78,.30,.035,.02);}box(g,red,0,1.15,.76,.57,.28,.055);box(g,rock,.60,1.68,-.30,.27,.68,.30);box(g,woodDark,0,.06,.91,.68,.12,.43);return g;}
 function flag(parent,x,z,risk){const g=group(parent,x,.0,z);cyl(g,woodDark,0,.52,0,.045,.065,1.04,10);ell(g,brass,0,1.08,0,.08,.08,.08);box(g,risk?red:green,.25,.82,0,.43,.38,.055);box(g,brass,.25,1.02,0,.48,.045,.08);return g;}
 function buildLand(r){
  const scene=new T.Scene();scene.background=new T.Color(r==='cloud'?'#a0bac3':'#6a8870');
  scene.fog=new T.Fog(scene.background,20,37);const sun=lights(scene,{x:5,z:5});const weatherFx=makeLD02Weather(T,scene),sky=scene.background.clone();
  const root=group(scene),spring=r==='spring',cloud=r==='cloud',style=spring?'spring':'meadow';
  const windCrowns=[],windGrass=[],ripples=[];let streamCurve=null;
  const leafCrown=makeOrganicCanopy(T,1,false,'meadow'),needleGeo=makeNeedleCanopy(T,0,false),shrubGeo=makeArtShrub(T,0),rockGeo=[0,1,2].map(v=>makeArtRock(T,v)),leafMat=mat('#ffffff',{vertexColors:true,side:T.DoubleSide}),artStone=mat('#979486',{vertexColors:true,roughness:.96});
  function artRock(x,y,z,sx,sy,sz,i,m=artStone){const o=mesh(root,rockGeo[i%3],m,x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=i*2.399;return o;}
  const points=[{x:5,y:9},{x:4.4,y:7.1},{x:5.6,y:5.2},{x:4.4,y:3.5},{x:5,y:1}];
  const scenery=Array.from({length:125},(_,i)=>({x:.5+(Math.sin(i*127.1)*43758.5453%1+1)%1*9,y:.5+(Math.sin(i*311.7)*13758.5453%1+1)%1*9}));
  const f={worldW:10,worldH:10,biome:{encounterSeed:24017,zoneId:'departure-'+r},scenery,nodes:[],obstacles:spring?[{x:1,y:2},{x:7,y:1},{x:8,y:6},{x:4,y:2}]:[],hazards:[]};
  const landscape=makeLandscapeY5d(T,root,f,style,points,1);root.traverse(o=>{if(o.isInstancedMesh)o.castShadow=true;});
  if(cloud){root.position.y=-.16;const cloudMat=mat('#e5eee5',{roughness:1});for(let i=0;i<21;i++){const a=i*2.399;ell(scene,cloudMat,5+Math.cos(a)*(7+i%3),-.5-(i%4)*.19,5+Math.sin(a)*7,1.6,.42,1.1);}}
  // Stream behind the trailheads, natural banks and a small bridge.
  if(!spring&&!cloud){const curve=new T.CatmullRomCurve3([new T.Vector3(-2,.035,2.8),new T.Vector3(1,.04,2.0),new T.Vector3(4,.04,3.1),new T.Vector3(7,.04,2.4),new T.Vector3(12,.04,3.3)]);
   streamCurve=curve;const bank=mesh(root,new T.TubeGeometry(curve,48,.42,8,false),rock,0,-.02,0);bank.scale.y=.25;
   const stream=mesh(root,new T.TubeGeometry(curve,48,.31,10,false),water,0,.07,0);stream.scale.y=.22;
   const rippleMat=new T.MeshBasicMaterial({color:'#c9f1db',transparent:true,opacity:.24,depthWrite:false});mats.add(rippleMat);const rippleGeo=new T.PlaneGeometry(.34,.035);for(let i=0;i<9;i++){const o=mesh(root,rippleGeo,rippleMat,0,.145,0);o.rotation.x=-Math.PI/2;o.castShadow=false;o.receiveShadow=false;ripples.push(o);}
   const bridge=group(root,5,.17,2.8);for(let i=0;i<7;i++)box(bridge,i%2?wood:woodLight,0,0,-.55+i*.18,1.15,.12,.16);for(const k of [-1,1]){for(const z of [-.55,.55])box(bridge,woodDark,k*.60,.25,z,.08,.50,.08);box(bridge,wood,k*.60,.43,0,.08,.08,1.24);}
  }
  // More intentional masses around the trail: pine silhouettes, warm stones and bushes.
  const pineDark=mat('#37543d'),pineMid=mat('#557344'),pineLight=mat('#82995b'),bark=mat('#735238');
  function pine(x,z,size){const p=group(root,x,0,z);p.scale.setScalar(size);cyl(p,bark,0,.99,0,.055,.16,1.98,9);const canopy=group(p,0,.28,0);windCrowns.push(canopy);const q=mesh(canopy,needleGeo,leafMat,0,0,0);q.scale.set(1.42,2.15,1.42);q.rotation.y=x*2.399;q.name='art02a1-needle-crown';return p;}
  if(!spring&&!cloud){const sites=[[.35,4.14,1.04],[1.12,4.85,.76],[.55,6.38,.91],[2.63,.91,1.16],[3.79,1.28,.78],[6.59,.78,1.02],[8.78,1.10,.89],[9.48,4.69,1.12],[8.43,5.92,.72],[.83,8.12,.90],[1.50,7.34,.65],[9.53,7.75,.91],[8.86,8.65,.72]];for(const [i,[x,z,k]] of sites.entries()){if([2,9,11].includes(i)){pine(x,z,k);continue;}const p=group(root,x,0,z);p.scale.setScalar(k);cyl(p,bark,0,.64,0,.095,.18,1.28,9);const canopy=group(p,0,1.31,0);windCrowns.push(canopy);const q=mesh(canopy,leafCrown,leafMat,0,.26,0);q.scale.set(.83,.64,.79);q.rotation.y=i*2.399;for(let j=0;j<4;j++){const a=j*Math.PI/2+i,branch=cyl(p,bark,Math.cos(a)*.13,.14,Math.sin(a)*.13,.045,.08,.38,7);branch.rotation.set(Math.sin(a)*.95,0,-Math.cos(a)*.95);}}
   for(const [i,p] of vegetationPocketPlan(sites.map(([x,y])=>({x,y})),24017,(x,z)=>x>.35&&x<9.65&&z>.45&&z<9.5&&(x<1.7||x>8.1)&&!(z>1.5&&z<3.9)).entries()){const shrub=mesh(root,shrubGeo,leafMat,p.x,.14,p.y);shrub.scale.set(p.size*1.18,p.size*.78,p.size);shrub.rotation.y=p.rot;if(i%4===0)artRock(p.x+.13,.12,p.y+.15,.21,.14,.24,i);}
     const grassGeo=makeArtGrass(T);for(let i=0;i<10;i++){const x=i%2?2.05+(i%3)*.27:7.65-(i%3)*.25,z=3.9+(i%5)*.67,g=group(root,x,0,z);windGrass.push(g);for(let j=0;j<3;j++){const blade=mesh(g,grassGeo,pineLight,(j-1)*.075,.13,0);blade.scale.set(.065,.26,.07);blade.rotation.y=i*2.399+j;blade.rotation.z=(j-1)*.2;blade.castShadow=false;}}
  }else if(spring){const rust=mat('#a65e3c'),terracotta=mat('#bd8050');for(let i=0;i<13;i++){const side=i%2?1:-1,x=5+side*(3.4+(i%3)*.43),z=1.2+(i%6)*.82;const sy=.63+(i%3)*.26;artRock(x,sy*.88,z,.55,sy,.54,i,i%3?rust:terracotta);}}
  // Foreground clearing and visible destinations: existing terrain plus hand-built landmarks.
  // A regional ecology sample, not a route map; no route flags or restaurant origin.
  const ecology=departureEcologyZ2c4(r),actors=group(root),enemyMats={basalt:mat('#50464a'),basaltLight:mat('#7d6660'),red,ember:mat('#e68441'),sulfur:mat('#d9b758'),ink:mat('#3a3931'),purple:mat('#9678a6'),cream,barkLight:woodLight,gold:brass,bark:woodDark,stone2:rock,moss:green,copper:brass,green,blue:teal};
  const branch=(p,a,b,r1,r2,m)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u),q=u.clone().add(v).multiplyScalar(.5),o=cyl(p,m,q.x,q.y,q.z,r1,r2,d.length(),9);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;};
  // Soft moving contact shadows replace per-frame shadow-map regeneration.
  const shadowPixels=new Uint8Array(32*32*4);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const i=(y*32+x)*4,r=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5);shadowPixels[i]=28;shadowPixels[i+1]=39;shadowPixels[i+2]=26;shadowPixels[i+3]=Math.round(94*Math.pow(Math.max(0,1-r),1.5));}
  const shadowTex=new T.DataTexture(shadowPixels,32,32,T.RGBAFormat);shadowTex.needsUpdate=true;
  const contact=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  mats.add(contact);
  // The expedition map reveals the exterior only. This is an old, sealed
  // arch, with the incomplete guild emblem from the expedition dialogue.
  const arch=group(root,5,0,4.84);arch.visible=false;
  if(r==='forest'){
   const stone=mat('#968464'),light=mat('#cdad79'),patina=mat('#397469'),brass=mat('#e6a13b'),dark=mat('#28423b'),cap=mat('#7a4831'),leaf=mat('#608f40'),bud=mat('#ffbe52');
   for(let k=-1;k<=1;k+=2){
    const x=k*1.49;
    for(let h=0;h<4;h++)box(arch,h===3?light:stone,x,.26+h*.53,0,h===0?1.03:.78,.53,.87);
    box(arch,patina,x,1.67,.05,.96,.19,1.04);
    box(arch,brass,x,1.52,.07,.86,.12,.97);
    box(arch,dark,k*.542,1.10,0,1.078,2.18,.24);
    for(let i=0;i<4;i++)box(arch,patina,k*(.2+i*.23),1.03,.16,.18,2.04,.13);
    for(let h of [.46,1.62])box(arch,brass,k*.73,h,.29,.73,.11,.065);
    for(let i=0;i<4;i++)box(arch,stone,k*1.87,.15,.1+i*.99,.48,.34,.93);
    for(let i=0;i<13;i++){
     const xx=k*(1.68+.38*Math.sin(i*4.3)),z=.45+.29*Math.cos(i);
     ell(arch,i%4?leaf:patina,xx,2.58-i*.165,z,.22,.2,.26);
     if(i%3===0)ell(arch,bud,xx,2.67-i*.165,z+.21,.079,.08,.079);
    }
   }
   for(let i=0;i<11;i++){
    let a=(i-5)*.254;
    box(arch,i%2?light:stone,1.55*Math.sin(a),1.75+1.3*Math.cos(a),.02,.52,.60,.89).rotation.z=-a;
   }
   for(let i=0;i<5;i++)box(arch,i%2?light:stone,0,.061,1.03+i*.57,2.9-i*.123,.125,.535);
   for(const [r,z,m] of [[.54,.26,cap],[.48,.32,brass],[.4,.39,dark]])cyl(arch,m,0,1.37,z,r,r,.129,30).rotation.x=Math.PI/2;
   for(const d of [0,1,2,3]){
    let a=d*Math.PI/2+.42;
    ell(arch,brass,.158*Math.sin(a),1.37+.158*Math.cos(a),.49,.08,.159,.055).rotation.z=-a;
   }
   for(let i=0;i<10;i++)ell(arch,leaf,Math.sin(i*1.8)*1.58,2.98+.39*Math.cos(i*.35),-.23,.5,.28,.32);
  }
  const homes=r==='forest'?[[2.3,4.15],[7.65,5.05],[4.55,5.25]]:[[2.35,4.25],[7.25,4.85],[5.05,5.35]],critters=ecology.enemies.map((kind,i)=>{const model=createFieldEnemyModel(T,actors,{kind},{group,ball:ell,cyl,box,branch},enemyMats);model.scale.setScalar(kind==='boar'?1.5:1.85);model.traverse(o=>{if(o.isMesh)o.castShadow=false;});const shadow=mesh(root,new T.PlaneGeometry(kind==='boar'?2.2:1.55,kind==='boar'?2.0:1.55),contact,0,.021,0);shadow.rotation.x=-Math.PI/2;shadow.castShadow=false;shadow.receiveShadow=false;return {kind,model,shadow,x:homes[i%3][0],z:homes[i%3][1]};});
  for(let i=0;i<14;i++){const a=i*2.399,x=(i%2?7.9:2.1)+Math.sin(a)*1.1,z=3.3+Math.cos(a)*.95;if(spring)artRock(x,.17,z,.24,.20,.30,i);else {cyl(root,woodLight,x,.08,z,.035,.045,.16,8);ell(root,i%3?red:cream,x,.19,z,.13,.07,.12);}}

  const trail=cloud?null:makeHearthTrailhead(T,root,spring);
  const camera=new T.OrthographicCamera(-6,6,5,-5,.1,70);camera.position.set(5,14,17);camera.lookAt(5,0,5.55);
  return {scene,root,camera,sun,landscape,critters,ecology,weatherFx,arch,actors,motion:()=>[windCrowns[0]?.rotation.z??0,windGrass[0]?.rotation.z??0,ripples[0]?.position.x??0],update(t,weather){const wet=weather==='rain',fog=weather==='mist';sun.intensity=wet?1.25:fog?1.75:3.1;sun.color.set(wet?'#b3cfe0':fog?'#d9e3c8':'#ffe0ac');scene.background.copy(sky);if(wet)scene.background.lerp(new T.Color('#71899a'),.6);scene.fog.color.copy(scene.background);scene.fog.near=fog?12:20;scene.fog.far=fog?30:37;weatherFx.update(weather,t,{x:0,z:0,w:10,d:10},{reduced:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false,density:.85,maxDrops:140});const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false,clock=reduced?0:t;landscape.update(clock);trail?.animate(clock,reduced);
   for(const [i,o] of windCrowns.entries()){o.rotation.z=reduced?0:Math.sin(clock*.85+i*.7)*.021;o.rotation.x=reduced?0:Math.cos(clock*.66+i*.55)*.012;}
   for(const [i,o] of windGrass.entries())o.rotation.z=reduced?0:Math.sin(clock*1.6+i*.8)*.14;
   if(streamCurve)for(const [i,o] of ripples.entries()){const u=((i/9+clock*.026)%1+1)%1,p=streamCurve.getPoint(u),dir=streamCurve.getTangent(u);o.position.set(p.x,.145,p.z+(i%3-1)*.085);o.rotation.set(-Math.PI/2,0,Math.atan2(-dir.z,dir.x));o.visible=Math.abs(p.x-5)>.75;}
   for(const [i,v] of critters.entries()){
   const p=ecologyIdle(v.kind,clock,i),forage=v.kind==='chicken'||v.kind==='boar',pause=forage?Math.pow(Math.max(0,Math.sin(clock*.52+i*1.8)),4):0;
   v.model.position.set(v.x+p.x,p.y,v.z+p.z);v.model.rotation.y=forage?p.yaw+Math.sin(clock*.43+i)*.28:p.yaw;v.shadow.position.set(v.x+p.x,.021,v.z+p.z);
   const d=v.model.userData;d.body.position.y=p.bodyY;d.body.rotation.x=p.pitch+(v.kind==='chicken'?.13:v.kind==='boar'?.065:0)*pause;d.body.scale.set(p.sxz,p.sy,p.sxz);
   if(d.skull){d.skull.rotation.y=p.head;d.skull.rotation.x=v.kind==='boar'?.24*pause:0;}
   for(const [j,l] of d.limbs.entries())l.rotation.x=Math.sin(clock*4.2+j*Math.PI+i)*p.limb*(1-pause*.85);
   for(const [j,w] of d.wings.entries())w.rotation.z=Math.sin(clock*(v.kind==='gust_moth'?11:3.8)+j*Math.PI)*p.wing;
  }},dispose(){trail?.dispose();for(const fx of [weatherFx.lines,weatherFx.splashes,weatherFx.leaves,weatherFx.mist]){fx.geometry.dispose();fx.material.dispose();fx.dispose?.();scene.remove(fx);}shadowTex.dispose();sun.shadow.map?.dispose();for(const o of landscape.resources)o.dispose?.();for(const g of [leafCrown,needleGeo,shrubGeo,...rockGeo])if(!geo.has(g))g.dispose();for(const v of critters)for(const mat of v.model.userData.flashMats||[])mat.dispose();}};
 }
 function buildBench(){
  const scene=new T.Scene();scene.background=new T.Color('#394d3d');const portraitKey=lights(scene,{x:0,z:0},false);const root=group(scene);
  Object.assign(portraitKey.shadow.camera,{left:-2.8,right:2.8,top:2.8,bottom:-2.8});portraitKey.shadow.camera.updateProjectionMatrix();
  portraitKey.shadow.mapSize.set(512,512);portraitKey.shadow.normalBias=.017;
  // A small cutaway travelling-chef equipment nook, not a character pedestal.
  const benchWood=mat('#895831'),floorTimber=mat('#b07a48'),benchMaps=planeWood(T,[benchWood,floorTimber],{repeat:.58});
  const room=group(root),wall=mat('#9a825d'),linen=mat('#b99a65'),leather=mat('#79513a'),stoneFloor=mat('#807764');
  box(room,woodDark,0,-.12,0,3.4,.22,2.65);
  for(let i=0;i<13;i++)box(room,i%3?benchWood:floorTimber,0,-.006,-1.22+i*.197,3.28,.055,.19);
  box(room,wall,0,1.05,-1.23,3.35,2.20,.16);
  box(room,woodDark,0,.12,-1.11,3.4,.22,.16);
  box(room,woodDark,0,2.04,-1.11,3.4,.18,.18);
  for(const x of [-1.56,-.56,.68,1.56])box(room,woodDark,x,1.05,-1.10,.12,2.0,.17);
  // Right-hand doorway with a visible threshold and warm outside light.
  box(room,woodDark,1.12,.85,-1.075,.77,1.62,.13);
  box(room,teal,1.12,.84,-.99,.55,1.42,.06);
  box(room,woodLight,1.12,.035,-.89,.79,.10,.36);
  for(const x of [.78,1.46])box(room,brass,x,.87,-.91,.035,1.48,.035);
  box(room,light,1.12,1.82,-.94,.24,.17,.12);
  // Low chest on the left, hanging pegs and folded travelling supplies.
  box(room,woodDark,-1.04,.23,-.76,.77,.45,.53);
  box(room,woodLight,-1.04,.48,-.76,.82,.09,.57);
  for(const x of [-1.27,-.82])box(room,brass,x,.29,-.48,.06,.31,.035);
  box(room,linen,-1.09,.59,-.79,.43,.13,.36);
  box(room,woodLight,-1.04,1.36,-1.04,.86,.09,.24);
  for(const x of [-1.34,-1.04,-.74])cyl(room,brass,x,1.25,-.86,.025,.025,.15,10).rotation.x=Math.PI/2;
  const bag=group(room,1.12,.20,-.42);
  box(bag,leather,0,.18,0,.48,.62,.31);box(bag,linen,0,.42,.06,.48,.16,.35);
  for(const x of [-.14,.14])box(bag,woodDark,x,.19,.18,.07,.48,.035);
  box(bag,brass,0,.25,.205,.12,.085,.025);
  box(room,stoneFloor,0,.03,.74,1.65,.045,.38);
  scene.background=new T.Color('#67543e');
  // Close view only. Three spice jars, a hung tasting spoon, and a parcel
  // on the bench behind the chef. Keep the centre clear of small details.
  const pantry=group(room);
  for(const [x,size,tint] of [[-1.29,.92,teal],[-1.05,.68,red],[-.82,.86,cream]]){
   const jar=group(pantry,x,1.412,-.995);jar.scale.setScalar(size);
   const v=lathe(jar,tint,[[0,0],[.07,0],[.087,.03],[.09,.166],[.052,.207],[.046,.25],[0,.25]]);
   v.material=tint;
   cyl(jar,woodDark,0,.26,0,.045,.053,.05,10);
   cyl(jar,brass,0,.20,0,.066,.067,.021,12);
  }
  box(pantry,benchWood,-1.04,1.39,-.89,.9,.069,.047);
  cyl(pantry,brass,-1.33,1.06,-.80,.016,.013,.38,10);
  ell(pantry,brass,-1.33,.833,-.80,.06,.091,.032);
  for(const x of [-1.22,-.96])box(pantry,leather,x,.603,-.79,.041,.17,.398);
  for(const x of [.94,1.25])for(const z of [-.76,-.62]){
   ell(pantry,brass,x,.442,z,.023,.024,.023);
  }
  const hero=makeChefY2(T,rounded,true);root.add(hero.root);const rig=createWeaponRig(T,hero,rounded);
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,40);camera.position.set(.12,2.48,6.25);camera.lookAt(0,.88,0);
  // Same production crew factory, one shared scene and atlas, pre-built actors
  // reused for all swaps. Weapon geometry follows the field companion geometry.
  const raccoon=makeLivingCrew(T,rounded,'raccoon'),boar=makeLivingCrew(T,rounded,'boar');
  for(const mate of [raccoon,boar]){root.add(mate.root);mate.root.visible=false;}
  const pan=group(raccoon.rig.grips[1]);box(pan,wood,0,-.075,0,.055,.15,.055);const panHead=cyl(pan,iron,0,-.21,0,.14,.14,.045);panHead.rotation.x=Math.PI/2;
  const fork=group(boar.root);box(fork,wood,0,0,.40,.054,.054,1.28);box(fork,iron,0,0,1.035,.16,.047,.07);for(const x of [-.060,.060]){box(fork,iron,x,0,1.17,.031,.038,.30);box(fork,cream,x,0,1.34,.023,.027,.07);}
  const fill=new T.DirectionalLight('#fff2d8',1.15);fill.position.set(1,2,5);scene.add(fill);
  let previous='',changedAt=0,gripError=0,frame=null,fixedFrame=null;
  // Measure the union of legal display poses once, never the current selection.
  // All weapon types share two visual mastery tiers (level 1 and level >1).
  function measure(actors){camera.updateMatrixWorld(true);root.updateMatrixWorld(true);const view=new T.Box3();for(const actor of actors)actor.root.traverseVisible(o=>{if(!o.isMesh||!o.geometry)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const m=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);view.union(o.geometry.boundingBox.clone().applyMatrix4(m));});const center=view.getCenter(new T.Vector3()),size=view.getSize(new T.Vector3());return {x:center.x,y:center.y,halfWidth:size.x*.5+.14,halfHeight:size.y*.5+.12};}
  const shadowData=new Uint8Array(32*32*4);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const i=(y*32+x)*4;shadowData[i]=39;shadowData[i+1]=29;shadowData[i+2]=22;shadowData[i+3]=Math.round(94*Math.max(0,1-Math.hypot((x-15.5)/15.5,(y-15.5)/15.5))**1.6);}
  const shadowTex=new T.DataTexture(shadowData,32,32,T.RGBAFormat);shadowTex.needsUpdate=true;
  const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});mats.add(shadowMat);
  const contactShadows=[mesh(root,new T.PlaneGeometry(.9,.62),shadowMat,0,.025,0),mesh(root,new T.PlaneGeometry(.75,.56),shadowMat,0,.025,0)];for(const s of contactShadows){s.rotation.x=-Math.PI/2;s.castShadow=false;s.receiveShadow=false;}
  function pose(type,level,t,party='',compact=false){
   const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
   const time=reduced?0:t;fill.visible=compact;
   if(party!==previous){previous=party;changedAt=t;}
   const mate=party==='raccoon'?raccoon:party==='boar'?boar:null;
   raccoon.root.visible=mate===raccoon;boar.root.visible=mate===boar;
   hero.root.position.set(mate?-.63:0,0,0);hero.update(time,{facing:'front',moving:false,working:false,carrying:false});
   rig.update({weapon:{type,level},moving:false,facing:{x:0,y:1}},time);
   if(compact){hero.rig.body.rotation.set(0,0,0);hero.rig.body.position.y=Math.sin(time*2.1)*.008;}
   hero.root.rotation.y=(compact?.10:0)+Math.sin(time*.85)*.035;
   if(mate){
    const settle=reduced||compact?0:Math.max(0,1-(t-changedAt)/.55);mate.root.position.set(.62+settle*.15,0,-.07);
    mate.update(time+1.17,{facing:'front',moving:false,working:false,carrying:false});
    mate.root.rotation.y=-.12+Math.sin(time*.74+1.2)*.035;
    if(mate===raccoon){const q=mate.rig;q.arms[1].rotation.x=-.48;q.arms[1].rotation.z=.32;q.elbows[1].rotation.x=-.38;pan.visible=true;}
    else {const pose=nfBoarThrustPose(null),q=mate.rig;q.body.rotation.y=pose.yaw;q.body.rotation.x=pose.lean;q.body.rotation.z=0;applyArm(T,q,0,pose.front,[-1,-.4,.3]);applyArm(T,q,1,pose.rear,[1,-.4,.3]);mate.root.updateWorldMatrix(true,true);
     const front=mate.root.worldToLocal(q.grips[0].getWorldPosition(new T.Vector3())),rear=mate.root.worldToLocal(q.grips[1].getWorldPosition(new T.Vector3())),axis=front.clone().sub(rear).normalize();
     fork.position.copy(rear);fork.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis);gripError=front.clone().sub(rear).cross(axis).length();}
   }
   // Keep legacy room framing outside the CB3 compact stage.
   camera.position.set(compact?2.85:.12,compact?2.35:2.48,6.25);camera.lookAt(0,compact?.77:.88,0);
   room.visible=!compact;scene.background.set(compact?'#655c46':'#67543e');
   contactShadows[0].visible=compact;contactShadows[0].position.x=hero.root.position.x;contactShadows[1].visible=compact&&!!mate;if(mate){contactShadows[1].position.x=mate.root.position.x;contactShadows[1].position.z=mate.root.position.z;}
  }
  function calibrate(){
   let halfWidth=0,halfHeight=0;
   // Fixed common envelope across both companions, solo, all rig types and
   // both mastery geometries. Sample idle phases; add sway safety margin.
   for(const party of ['','raccoon','boar'])for(const type of ['WOK','POT','GRILL','STEAM'])for(const level of [1,2])for(const t of [0,.75,1.5,2.25]){
    pose(type,level,t,party,true);
    const mate=party==='raccoon'?raccoon:party==='boar'?boar:null;
    const m=measure(mate?[hero,mate]:[hero]);
    halfWidth=Math.max(halfWidth,Math.abs(m.x)+m.halfWidth);
    halfHeight=Math.max(halfHeight,Math.abs(m.y)+m.halfHeight);
   }
   return {x:0,y:0,halfWidth:halfWidth+.10,halfHeight:halfHeight+.10};
  }
  // NF04D4: one authoritative scene party; no independent compact viewport.
  let sceneLand=null,sceneTime=null;const walkers=[{actor:raccoon,id:'raccoon',x:-1.30,z:.35,at:1},{actor:boar,id:'boar',x:1.43,z:.42,at:1}];
  // Presentation-only idle: foot-anchored body sway and staggered head scans.
  function idleActor(actor,t,phase,reduced,walking=false){
   const a=t+phase,still=reduced||walking;
   actor.root.rotation.z=still?0:Math.sin(a*1.35)*.032;
   actor.rig.head.rotation.y=still?0:Math.sin(a*.78)*.24+Math.sin(a*1.43)*.055;
   if(!still){actor.rig.head.rotation.x+=Math.sin(a*1.12)*.027;actor.rig.head.rotation.z+=Math.sin(a*.93)*.036;}
  }
  let routeId='',routeSince=-1;
  function scenePose(land,type,level,t,party,route){
   const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false,time=reduced?0:t;
   const first=sceneLand!==land;if(first){sceneLand=land;land.root.add(root);root.position.set(5,0,8.95);root.scale.setScalar(1.04);sceneTime=t;}
   const dt=Math.min(.12,Math.max(0,t-(sceneTime??t)));sceneTime=t;room.visible=false;
   hero.root.position.set(0,0,0);hero.update(time,{facing:'back',moving:false,working:false,carrying:false});
   hero.root.rotation.y=2.30+(reduced?0:Math.sin(time*.58)*.30);rig.update({weapon:{type,level},moving:false,facing:{x:0,y:-1}},time);idleActor(hero,time,0,reduced);
   if(route!==routeId){routeSince=t;routeId=route;}
   if(route&&!reduced){
    const p=Math.min(1,(t-routeSince)/.85),nod=Math.sin(p*Math.PI),lean=Math.sin(p*Math.PI*2);
    hero.root.rotation.y+=nod*(/risk/.test(route)?-.52:.62);
    hero.rig.head.rotation.x+=.19*lean;
    hero.rig.body.position.y+=.036*nod;
   }
   contactShadows[0].visible=true;contactShadows[0].position.set(0,.025,0);
   contactShadows[1].visible=false;
   for(const q of walkers){const wanted=q.id===party;
    if(first||reduced)q.at=wanted?0:1;else q.at=Math.max(0,Math.min(1,q.at+(wanted?-1:1)*dt/1.0));
    const mate=q.actor,walk=q.at>0&&q.at<1&&!reduced;mate.root.visible=q.at<1;
    if(!mate.root.visible)continue;
    mate.root.position.set(q.x+Math.sign(q.x)*q.at*.28,0,q.z+q.at*1.05);
    mate.update(time+1.17,{facing:walk&&!wanted?'front':'back',moving:walk,working:false,carrying:false,gait:q.id==='boar'?nfBoarGait({moving:walk,gaitSpeed:walk?1.1:0,gaitDistance:(wanted?1-q.at:q.at)*1.09}):null});
    mate.root.rotation.y=walk&&!wanted?.15:(q.id==='raccoon'?3.96:2.20)+(reduced||walk?0:Math.sin(time*.49+(q.id==='raccoon'?2.35:4.10))*.28);idleActor(mate,time,q.id==='raccoon'?2.35:4.10,reduced,walk);
    if(mate===raccoon){const r=mate.rig;r.arms[1].rotation.x=-.48;r.arms[1].rotation.z=.32;r.elbows[1].rotation.x=-.38;pan.visible=true;}
    else {const p=nfBoarThrustPose(null),r=mate.rig;r.body.rotation.y=p.yaw;r.body.rotation.x=p.lean;r.body.rotation.z=0;applyArm(T,r,0,p.front,[-1,-.4,.3]);applyArm(T,r,1,p.rear,[1,-.4,.3]);mate.root.updateWorldMatrix(true,true);
     const front=mate.root.worldToLocal(r.grips[0].getWorldPosition(new T.Vector3())),rear=mate.root.worldToLocal(r.grips[1].getWorldPosition(new T.Vector3())),axis=front.clone().sub(rear).normalize();fork.position.copy(rear);fork.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis);gripError=front.clone().sub(rear).cross(axis).length();}
    if(wanted){contactShadows[1].visible=true;contactShadows[1].position.set(mate.root.position.x,.025,mate.root.position.z);}
   }
   return walkers.filter(q=>q.actor.root.visible).length+1;
  }
  function leaveScene(){if(sceneLand){scene.add(root);root.position.set(0,0,0);root.scale.setScalar(1);for(const a of [hero,raccoon,boar]){a.root.rotation.z=0;a.rig.head.rotation.y=0;}sceneLand=null;sceneTime=null;}}
  function outfit(type,level,t,party,yaw){
   leaveScene();pose(type,level,t,party,false);
   const mate=party==='raccoon'?raccoon:party==='boar'?boar:null;
   // Keep the room fixed, turn the actual equipped rigs on their feet.
   hero.root.rotation.y+=yaw;
   // Present the blade above the counter, keeping its grip inside the palm.
   if(type==='WOK')applyArm(T,hero.rig,0,[-.413,.612,.19],[-1,-.44,-.28],[-.46,.76,.24]);
   if(mate){mate.root.rotation.y+=yaw;mate.root.position.set(.695,0,-.06);hero.root.position.x=-.63;}
   for(const [i,a] of [hero,mate].entries()){
    const plane=contactShadows[i];plane.visible=!!a;
    if(a)plane.position.set(a.root.position.x,.028,a.root.position.z);
   }
   room.scale.x=1.27;fill.visible=true;fill.intensity=.47;
   portraitKey.castShadow=true;portraitKey.shadow.autoUpdate=true;
   camera.position.set(.04,2.03,6.25);camera.lookAt(0,.81,0);
  }
  return {scene,camera,hero,rig,outfit,scenePose,leaveScene,scenePartyRoots:()=>[hero.root,...walkers.filter(q=>q.actor.root.visible).map(q=>q.actor.root)],sceneIdle:()=>[hero,...walkers.filter(q=>q.actor.root.visible).map(q=>q.actor)].map(a=>[a.root.rotation.z,a.rig.head.rotation.y]),update(type,level,t,party='',compact=false){
   leaveScene();
   if(compact&&!fixedFrame)fixedFrame=calibrate();
   pose(type,level,t,party,compact);frame=compact?fixedFrame:null;
  },frame:()=>frame,gripError:()=>gripError,dispose(){portraitKey.shadow.dispose();for(const texture of benchMaps)texture.dispose();shadowTex.dispose();const gs=new Set(),ms=new Set();for(const actor of [hero,raccoon,boar])actor.root.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(const v of Array.isArray(o.material)?o.material:[o.material])ms.add(v);});for(const g of gs)if(!geo.has(g))g.dispose();for(const v of ms)if(!mats.has(v))v.dispose();}};
 }

 function clearHost(host,canvas){canvas?.remove();if(host)host.removeAttribute('data-z2c3-active');}
 function attach(nextMap,nextRack){if(map===nextMap&&rack===nextRack)return;if(map)map.removeAttribute('data-z2c3-active');if(rack)rack.removeAttribute('data-z2c3-active');map=nextMap;rack=nextRack;
  if(!mapCanvas)mapCanvas=document.createElement('canvas');if(rack&&!rackCanvas)rackCanvas=document.createElement('canvas');if(!rack)rackCanvas?.remove();
  for(const [host,c,kind] of [[map,mapCanvas,'landscape'],[rack,rackCanvas,'equipment']]){if(!host||!c)continue;c.className='z2c3-render';c.dataset.oddpotDeparture=kind;c.setAttribute('aria-hidden','true');host.prepend(c);if(c.dataset.drawCalls&&(kind==='equipment'||c.dataset.region===host.dataset.departureRegion))host.dataset.z2c3Active='1';}
 }
 function paint(canvas,scene,camera,rect,halfWidth,halfHeight,frame=null,aspectOverride=null){
  const {w,h,x,y}=rect,aspect=aspectOverride||w/h,half=Math.max(frame?.halfHeight??halfHeight,(frame?.halfWidth??halfWidth)/aspect),cx=frame?.x??0,cy=frame?.y??0;camera.left=cx-half*aspect;camera.right=cx+half*aspect;camera.top=cy+half;camera.bottom=cy-half;camera.updateProjectionMatrix();
  renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.setScissorTest(true);renderer.render(scene,camera);
  if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;const ctx=canvas.getContext('2d');if(!ctx||ctx.isContextLost?.())throw Error('departure display canvas unavailable');
  ctx.drawImage(renderer.domElement,x,atlasH-y-h,w,h,0,0,w,h);return renderer.info.render.calls;
 }
 function onscreen(host){const r=host.getBoundingClientRect(),s=host.closest('.route-panel')?.getBoundingClientRect();return r.bottom>Math.max(0,s?.top||0)&&r.top<Math.min(innerHeight,s?.bottom||innerHeight);}

 function releaseScene(s){if(!s)return;s.dispose?.();s.scene.traverse(o=>{if(o.geometry&&!geo.has(o.geometry))o.geometry.dispose();});}
 return {same:(a,b)=>map===a&&rack===b,rebind:attach,draw(a,b,t,quality,target,weather=null){
  attach(a,b);
  if(a.hasAttribute('data-nf04d4-scene')){
   const next=a.dataset.departureRegion||'forest',selected=a.dataset.nf04d2Weapon||'WOK',level=Number(a.dataset.nf04d2Level)||1,party=a.dataset.nf04d2Companion||'';
   if(next!==region){if(!lands.has(next))lands.set(next,buildLand(next));land=lands.get(next);region=next;}
   if(!bench)bench=buildBench();
   const fitting=a.closest('#app')?.querySelector('.outfit-room');
   if(fitting&&mapCanvas.dataset.drawCalls){
    const view=fitting.querySelector('canvas');
    if(fitting.hidden){
     fitting.hidden=false;view.turn=-.21;
     let grip=null;
     view.addEventListener('pointerdown',e=>{
      if(grip||e.button!==0)return;
      grip={x:e.clientX,yaw:view.turn,id:e.pointerId};view.setPointerCapture(e.pointerId);
     });
     view.addEventListener('pointermove',e=>{
      if(grip?.id===e.pointerId)view.turn=grip.yaw+(e.clientX-grip.x)*.024;
     });
     view.addEventListener('lostpointercapture',()=>{grip=null;});
     view.addEventListener('keydown',e=>{
      if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
      e.preventDefault();view.turn+=e.key==='ArrowLeft'?-.39:.39;
     });
    }
    if(view.clientHeight>0){
     const {outfit,fittingId:choice}=fitting.dataset,gear=outfit==='weapon';
     const companion=gear?party:choice==='solo'?'':choice;
     bench.outfit(gear?choice:selected,gear?Number(fitting.dataset.level):level,t,companion,view.turn);
     const ratio=view.clientWidth/view.clientHeight;
     const w=Math.min(atlasW,Math.round(atlasH*ratio),Math.round(view.clientWidth*2));
     const h=Math.min(atlasH,Math.round(w/ratio));
     if(w>0&&h>0){
      paint(view,bench.scene,bench.camera,{x:0,y:0,w,h},companion?1.69:1.08,1.0,null,ratio);
      view.dataset.equipped=gear?choice:selected;view.dataset.fittingCompanion=companion;return;
     }
    }
   }
   const atlas=previewAtlas(a.clientWidth,a.clientHeight,1,1,quality),rect=atlas.land;
   if(rect.w!==atlasW||rect.h!==atlasH){atlasW=rect.w;atlasH=rect.h;renderer.setSize(atlasW,atlasH,false);atlasResizes++;}
   const hiddenRoute=a.dataset.hlRoute==='ruins'&&next==='forest';
   if(land.arch.visible!==hiddenRoute){land.arch.visible=hiddenRoute;land.actors.visible=!hiddenRoute;for(const v of land.critters)v.shadow.visible=!hiddenRoute;land.sun.shadow.needsUpdate=true;}
   land.update(t,weather);const actors=bench.scenePose(land,selected,level,t,party,a.dataset.hlRoute||'');
   const calls=paint(mapCanvas,land.scene,land.camera,{...rect,x:0,y:0},5.55,4.4,null,a.clientWidth/Math.max(1,a.clientHeight));
   mapCanvas.dataset.region=region;mapCanvas.dataset.drawCalls=String(calls);mapCanvas.dataset.landscape='y5d';mapCanvas.dataset.enemies=hiddenRoute?'':land.ecology.enemies.join(',');
   mapCanvas.dataset.ldWeather=weather||'';mapCanvas.dataset.ldWeatherFx=land.weatherFx.lines.visible?'rain':land.weatherFx.mist.visible?'mist':land.weatherFx.leaves.visible?'breeze':'clear';mapCanvas.dataset.ldSplashCount=String(land.weatherFx.splashes.count);mapCanvas.dataset.ldWeatherParticles=String(weather==='rain'?land.weatherFx.lines.geometry.drawRange.count:weather==='mist'?land.weatherFx.mist.count:weather==='breeze'?land.weatherFx.leaves.count:0);mapCanvas.dataset.ldRainSample=land.weatherFx.lines.visible?Array.from(land.weatherFx.lines.geometry.attributes.position.array.slice(0,6),x=>x.toFixed(3)).join(','):'';
   mapCanvas.dataset.frames=String((Number(mapCanvas.dataset.frames)||0)+1);mapCanvas.dataset.targetFps=String(target);mapCanvas.dataset.atlasResizes=String(atlasResizes);
   mapCanvas.dataset.selected=selected;mapCanvas.dataset.level=String(level);mapCanvas.dataset.upgradeParts=String(bench.rig.masteryParts());mapCanvas.dataset.models=a.dataset.nf04d2WeaponCount||'1';mapCanvas.dataset.companion=party;mapCanvas.dataset.partyActors=String(actors);mapCanvas.dataset.nf04d4Projection=JSON.stringify(land.camera.projectionMatrix.elements);const project=o=>{const p=o.getWorldPosition(new T.Vector3()).project(land.camera);return [p.x,p.y];};mapCanvas.dataset.nf04d4Anchors=JSON.stringify([project(bench.hero.root)]);mapCanvas.dataset.nf04d4Actors=JSON.stringify(bench.scenePartyRoots().map(project));mapCanvas.dataset.nf04d5Idle=JSON.stringify(bench.sceneIdle());mapCanvas.dataset.nf04d6Motion=JSON.stringify(land.motion());mapCanvas.dataset.nf04d6Facing=JSON.stringify(bench.scenePartyRoots().map(o=>o.rotation.y));const partyPoints=bench.scenePartyRoots().map(o=>o.getWorldPosition(new T.Vector3()));const enemyPoints=land.critters.map(v=>v.model.getWorldPosition(new T.Vector3()));mapCanvas.dataset.nf04d5Clearance=JSON.stringify({party:partyPoints.length>1?Math.hypot(partyPoints[0].x-partyPoints[1].x,partyPoints[0].z-partyPoints[1].z):null,enemy:Math.min(...partyPoints.flatMap(p=>enemyPoints.map(e=>Math.hypot(p.x-e.x,p.z-e.z))))});mapCanvas.dataset.companionGripError=party==='boar'?String(bench.gripError()):'';a.dataset.z2c3Active='1';return;
  }
  const next=a.dataset.departureRegion||'forest',buttons=[...b.parentElement.querySelectorAll('[data-weapon]')],selectedButton=buttons.find(x=>x.getAttribute('aria-pressed')==='true')||buttons[0],selected=b.dataset.nf04d2Weapon||selectedButton?.dataset.weapon||'WOK',level=Number(b.dataset.nf04d2Level||selectedButton?.dataset.weaponLevel)||1,party=b.dataset.nf04d2Companion||'',compact=b.hasAttribute('data-nf04d2-companion');
  if(next!==region){if(!lands.has(next))lands.set(next,buildLand(next));land=lands.get(next);region=next;}
  if(!bench)bench=buildBench();
  const atlas=previewAtlas(a.clientWidth,a.clientHeight,b.clientWidth,b.clientHeight,quality);const resized=atlas.width!==atlasW||atlas.height!==atlasH;
  if(resized){atlasW=atlas.width;atlasH=atlas.height;renderer.setSize(atlasW,atlasH,false);atlasResizes++;}
  const showLand=onscreen(a)||!mapCanvas.dataset.drawCalls||mapCanvas.dataset.region!==region||mapCanvas.dataset.ldWeather!==(weather||'')||resized,showHero=onscreen(b)||!rackCanvas.dataset.drawCalls||rackCanvas.dataset.selected!==selected||rackCanvas.dataset.level!==String(level)||rackCanvas.dataset.companion!==party||resized;
  let landCalls=Number(mapCanvas.dataset.drawCalls)||0,benchCalls=Number(rackCanvas.dataset.drawCalls)||0;
  if(showLand){land.update(t,weather);mapCanvas.dataset.ldWeather=weather||'';mapCanvas.dataset.ldWeatherFx=land.weatherFx.lines.visible?'rain':land.weatherFx.mist.visible?'mist':land.weatherFx.leaves.visible?'breeze':'clear';mapCanvas.dataset.ldSplashCount=String(land.weatherFx.splashes.count);mapCanvas.dataset.ldWeatherParticles=String(weather==='rain'?land.weatherFx.lines.geometry.drawRange.count:weather==='mist'?land.weatherFx.mist.count:weather==='breeze'?land.weatherFx.leaves.count:0);mapCanvas.dataset.ldRainSample=land.weatherFx.lines.visible?Array.from(land.weatherFx.lines.geometry.attributes.position.array.slice(0,6),x=>x.toFixed(3)).join(','):'';landCalls=paint(mapCanvas,land.scene,land.camera,atlas.land,5.55,3.7);mapCanvas.dataset.frames=String((Number(mapCanvas.dataset.frames)||0)+1);}
  if(showHero){bench.update(selected,level,t,party,compact);benchCalls=paint(rackCanvas,bench.scene,bench.camera,atlas.hero,compact?(party?1.42:1.10):1.55,compact?.94:1.13,bench.frame(),compact?b.clientWidth/Math.max(1,b.clientHeight):null);if(compact){const project=o=>{const v=o.getWorldPosition(new T.Vector3()).project(bench.camera);return [(v.x+1)*b.clientWidth/2,(1-v.y)*b.clientHeight/2];};rackCanvas.dataset.nf04d3Projection=JSON.stringify(bench.camera.projectionMatrix.elements);rackCanvas.dataset.nf04d3Anchors=JSON.stringify([project(bench.hero.root),project(bench.hero.rig.head),...bench.hero.rig.arms.map(project)]);}rackCanvas.dataset.frames=String((Number(rackCanvas.dataset.frames)||0)+1);}
  frames++;mapCanvas.dataset.targetFps=String(target);mapCanvas.dataset.atlasResizes=String(atlasResizes);rackCanvas.dataset.portrait='z2c12';rackCanvas.dataset.room='z2ed3a';
  mapCanvas.dataset.region=region;mapCanvas.dataset.drawCalls=String(landCalls);mapCanvas.dataset.landscape='y5d';mapCanvas.dataset.enemies=land.ecology.enemies.join(',');rackCanvas.dataset.drawCalls=String(benchCalls);rackCanvas.dataset.selected=selected;rackCanvas.dataset.level=String(level);rackCanvas.dataset.upgradeParts=String(bench.rig.masteryParts());rackCanvas.dataset.models=b.dataset.nf04d2WeaponCount||String(buttons.length);rackCanvas.dataset.companion=party;rackCanvas.dataset.partyActors=party?'2':'1';rackCanvas.dataset.companionGripError=party==='boar'?String(bench.gripError()):'';rackCanvas.dataset.partyFrame=compact?JSON.stringify(bench.frame()):'';
  a.dataset.z2c3Active='1';b.dataset.z2c3Active='1';
 },dispose(){disposed=true;clearHost(map,mapCanvas);clearHost(rack,rackCanvas);bench?.leaveScene();for(const v of lands.values())releaseScene(v);lands.clear();bench?.dispose();for(const g of geo)g.dispose();for(const mat of mats)mat.dispose();renderer.dispose();renderer.forceContextLoss();}};
}
