import {hazardPhase} from './field_rules_v011a.js?v=cb3-c1b';
import {ruinsDoorReady} from './hearth_ruins_c1b.js?v=c1b';

const ROOMS=[
 {earth:'#667158',stone:['#898b70','#747966','#a19a78'],paving:['#808267','#8b896e','#8d9075'],metal:'#886844',water:'#35554b'},
 {earth:'#566e6c',stone:['#778688','#616e70','#9b9b86'],paving:['#73837d','#788a82','#819088'],metal:'#a1784d',water:'#244851'},
 {earth:'#776b5b',stone:['#998a72','#796a60','#ad9c7e'],paving:['#91836d','#978a73','#a09279'],metal:'#947145',water:'#554b3b'},
 {earth:'#5a7678',stone:['#788585','#647675','#9ba9a2'],paving:['#788d8b','#899c95','#748e8e'],metal:'#71958f',water:'#224b56'}
];
const STONE_CUTS=[
 [[-.49,-.24],[-.33,-.49],[.26,-.47],[.49,-.26],[.46,.37],[.12,.49],[-.38,.40]],
 [[-.47,-.39],[.04,-.48],[.40,-.43],[.49,-.08],[.38,.38],[-.18,.49],[-.48,.25]],
 [[-.48,-.29],[-.31,-.44],[.31,-.49],[.48,-.20],[.45,.17],[.24,.46],[-.26,.48],[-.49,.20]]
];
const FLAG_CUTS=[
 [[-.49,-.36],[-.41,-.48],[.39,-.47],[.49,-.33],[.48,.38],[.34,.49],[-.43,.45],[-.49,.26]],
 [[-.49,-.39],[.31,-.49],[.48,-.39],[.47,.44],[.16,.49],[-.48,.42]],
 [[-.49,-.41],[-.32,-.49],[.49,-.39],[.48,.34],[.40,.48],[-.45,.44]]
];
const stoneIndex=(x,y,shift=0)=>(x*7+y*11+shift)%STONE_CUTS.length;
const pointKey=(x,y)=>x+','+y;

function wornStone(T,points,bevel=.045){
 const path=new T.Shape();
 path.moveTo(...points[0]);
 for(const xy of points.slice(1))path.lineTo(...xy);
 path.closePath();
 const geo=new T.ExtrudeGeometry(path,{depth:1-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
 geo.rotateX(-Math.PI/2);geo.computeBoundingBox();
 const size=geo.boundingBox.getSize(new T.Vector3());
 geo.center();geo.scale(1/size.x,1/size.y,1/size.z);
 return geo;
}

function wallRuns(field){
 const pending=new Map(field.obstacles.map(o=>[pointKey(o.x,o.y),o]));
 const result=[];
 for(const {x,y} of field.obstacles){
  if(!pending.has(pointKey(x,y)))continue;
  let row=1,column=1;
  while(pending.has(pointKey(x+row,y)))row++;
  while(pending.has(pointKey(x,y+column)))column++;
  const axis=row>=column?'x':'y',length=Math.max(row,column);
  for(let offset=0;offset<length;offset++)pending.delete(pointKey(x+(axis==='x'?offset:0),y+(axis==='y'?offset:0)));
  result.push({x,y,axis,length});
 }
 return result;
}

export function makeRuinsEnvironment(T,field,sine){
 const colors=ROOMS[field.room],root=new T.Group(),resources=[],groups=new Map(),stoneGeos=STONE_CUTS.map(p=>wornStone(T,p));
 const flagGeos=FLAG_CUTS.map(p=>wornStone(T,p,.027));
 const unitBox=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,10,6),leaf=new T.OctahedronGeometry(1);
 const disc=new T.CylinderGeometry(1,1,1,24),rim=new T.TorusGeometry(1,.085,6,20);
 const pipe=new T.CylinderGeometry(1,1,1,12,1,true),bar=new T.CylinderGeometry(1,1,1,6);
 const screen=new T.CircleGeometry(1,26),floorRing=new T.RingGeometry(.974,1,24);
 const matte=new T.MeshStandardMaterial({color:0xffffff,roughness:.93});
 const dressed=new T.MeshStandardMaterial({color:colors.stone[0],roughness:.89});
 const metal=new T.MeshStandardMaterial({color:colors.metal,roughness:.49,metalness:.24});
 const conduit=new T.MeshStandardMaterial({color:'#476d69',roughness:.62,metalness:.14});
 const water=new T.MeshStandardMaterial({color:colors.water,roughness:.29,metalness:.15});
 const seam=new T.MeshBasicMaterial({color:'#81684a'});
 const amber=new T.MeshStandardMaterial({color:'#dcaa66',emissive:'#ad5e1c',emissiveIntensity:.68,roughness:.52});
 const teal=new T.MeshStandardMaterial({color:'#88e4d7',emissive:'#56bdb4',emissiveIntensity:1.08,roughness:.48});
 const portal=new T.MeshBasicMaterial({color:'#62cdbf',transparent:true,opacity:.69,side:T.DoubleSide,depthWrite:false});
 const portalGlyph=new T.MeshBasicMaterial({color:'#d4fff1'});
 const hazardLight=[0,1].map(()=>new T.MeshStandardMaterial({color:'#586663',emissive:'#000000',roughness:.55,metalness:.18}));
 resources.push(...stoneGeos,...flagGeos,unitBox,ball,leaf,disc,rim,pipe,bar,screen,floorRing,matte,dressed,metal,conduit,water,seam,amber,teal,portal,portalGlyph,...hazardLight);

 function add(geo,mat,x,y,z,w,h,d,{tint='#ffffff',rx=0,ry=0,rz=0,shadow=true}={}){
  const key=geo.id+':'+mat.id+':'+shadow;
  if(!groups.has(key))groups.set(key,{geo,mat,shadow,items:[]});
  groups.get(key).items.push({x,y,z,w,h,d,tint,rx,ry,rz});
 }
 function rock(variant,x,y,z,w,h,d,tint,rotate=0,shadow=true){
  add(stoneGeos[variant],matte,x,y,z,w,h,d,{tint,ry:rotate,shadow});
 }
 function surface(geo,mat,x,y,z,w,h,d,options={}){
  add(geo,mat,x,y,z,w,h,d,{shadow:false,...options});
 }
 function piece(parent,geo,mat,x,y,z,w,h,d,options={}){
  const mesh=new T.Mesh(geo,mat);
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
  mesh.rotation.set(options.rx??0,options.ry??0,options.rz??0);
  mesh.castShadow=options.shadow!==false;mesh.receiveShadow=true;

  parent.add(mesh);
  return mesh;
 }

 const {worldW:w,worldH:h}=field;
 const obstacle=new Set(field.obstacles.map(o=>pointKey(o.x,o.y)));
 const flooded=new Set(field.hazards.map(o=>pointKey(o.x,o.y)));
 const free=(x,y)=>x>0&&x<w-1&&y>0&&y<h-1&&!obstacle.has(pointKey(x,y))&&!flooded.has(pointKey(x,y));
 rock(0,w/2,-.31,h/(2*sine),w+.70,.52,h/sine+.68,'#353a31',0,false);
 add(unitBox,matte,w/2,-.090,h/(2*sine),w,.18,h/sine,{tint:colors.earth,shadow:false});

 // These stones belong to three worn routes, with surviving two-cell flags and joints offset from the collision grid.
 for(let y=1;y<h-1;y++){
  for(let x=1;x<w-1;x++){
   if(!free(x,y))continue;
   const route=Math.abs(x-(w-1)/2)<=1||field.room===0&&(x<=3||x>=w-4)||field.room===2&&y>=3&&y<=9;
   if(!route&&(x*11+y*7)%5>1)continue;
   const joined=(x+y)%3!==0&&free(x+1,y)&&!(field.room===1&&x+1===(w-1)/2);
   const mid=x+(joined?1:.5),depth=(.89+.04*((x+y)%3))/sine;
   surface(flagGeos[stoneIndex(x,y)],matte,mid+(y%2?.018:-.022),-.010,(y+.50)/sine,joined?1.94:.91,.045,depth,{tint:colors.paving[(x+y*2)%3],ry:((x+y)%3-1)*.019});
   if(joined)x++;
  }
 }

 const courses=wallRuns(field);
 for(const run of courses){
  const {x,y,axis,length}=run,alongX=axis==='x',south=y===h-1;
  const north=y===0,outer=north||south||x===0||x===w-1;
  const height=south?.57:north?.99:outer?1.10:1.05;
  const width=length-.10,xc=x+(alongX?length/2:.5),zc=(y+(alongX?.5:length/2))/sine;
  const footing=[alongX?width:.93,alongX?.92/sine:width/sine];
  rock(stoneIndex(x,y),xc,.11,zc,footing[0],.22,footing[1],colors.stone[1]);
  for(let course=0;course<3;course++){
   const count=Math.max(1,Math.ceil(length/(course===1?1.26:1.66)));
   const slab=width/count,courseHeight=(height-.13)/3;
   for(let i=0;i<count;i++){
    const variant=stoneIndex(x,y,course+i),dropped=course===2&&(i*3+x+y)%7===0;
    const offset=(i+.5)*slab-width/2;
    const uneven=course===2?((x+y+i)%4)*.11:0;
    const rise=dropped?courseHeight*.42:courseHeight+uneven;
    const tx=xc+(alongX?offset:0),tz=zc+(alongX?0:offset/sine);
    const py=.20+courseHeight*course+rise/2;
    rock(variant,tx,py,tz,alongX?slab-.03:.81-course*.055,rise,alongX?(.82-course*.057)/sine:(slab-.03)/sine,colors.stone[(course+i+x+y)%3],(variant-1)*.024);
   }
  }
 }

 function pier(x,y,height,width,tone){
  const z=y/sine;
  rock(1,x,.13,z,width*1.26,.26,width*1.25,colors.stone[1]);
  rock(0,x,.33,z,width*1.03,.21,width*1.02,colors.stone[2],.04);
  add(bar,matte,x,(height+.30)/2,z,width*.48,height-.30,width*.50,{tint:tone,ry:Math.PI/6});
  rock(2,x,height-.02,z,width*1.15,.22,width*1.04,colors.stone[2],-.06);
 }
 function ruinedArch(cx,y){
  const z=y/sine;
  for(const k of [-1,1]){
   const x=cx+k*1.34;
   pier(x,y,1.23,.53,colors.stone[0]);
   for(let i=0;i<(k<0?6:4);i++){
    const a=.09+i*.215;
    add(stoneGeos[i%3],matte,cx+k*1.34*Math.cos(a),1.19+1.34*Math.sin(a),z,.53,.33,.55,{tint:colors.stone[(i+1)%3],rz:-k*a});
   }
  }
 }
 function rootBranch(points,thickness){
  const xz=points.map(([x,y,z])=>new T.Vector3(x,y,z/sine));
  for(let i=1;i<xz.length;i++){
   const a=xz[i-1],b=xz[i],direction=b.clone().sub(a),m=a.clone().lerp(b,.5);
   const angle=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction.clone().normalize()));
   const r=thickness*(1-.50*i/xz.length);
   add(bar,matte,m.x,m.y,m.z,r,direction.length()+.035,r,{tint:i>2?'#67543f':'#574937',rx:angle.x,ry:angle.y,rz:angle.z});
  }
 }
 function ferns(x,y,z,height=1){
  for(let i=0;i<6;i++){
   const a=i*1.07,l=.08+i*.033;
   surface(leaf,matte,x+Math.sin(a)*l,y+.09*height,z+Math.cos(a)*l,.077,.029,.214*height,
    {tint:['#405d38','#577843','#6f8b46'][i%3],rx:.31*Math.cos(a),ry:a,rz:.29*Math.sin(a)});
  }
 }
 if(field.room===0){
  ruinedArch(6.5,4.56);
  rootBranch([[4.55,1.28,5.04],[4.72,1.25,5.48],[4.85,1.06,5.94],[4.88,.70,6.42],[4.81,.29,7.32]],.235);
  rootBranch([[8.48,1.31,4.92],[8.26,1.21,5.43],[8.13,.92,6.02],[8.17,.54,6.55],[8.26,.24,7.30]],.192);
  rootBranch([[4.85,1.06,5.94],[4.64,.82,6.52],[4.70,.26,7.12]],.093);
  for(const [x,y,z] of [[4.54,1.27,5.52],[8.52,1.26,5.43],[6.55,1.15,8.49],[3.4,.98,12.46],[9.59,1.04,12.49]]){
   rock(1,x,y-.056,z/sine,.44,.07,.43,'#607846',.11,false);
   ferns(x,y,z/sine,1.12);
  }
 }
 if(field.room===1){
  for(const [x,y] of [[3.5,8.50],[9.5,8.50]]){
   const z=y/sine;
   pier(x,y,.96,.48,colors.stone[0]);
   add(pipe,conduit,x,1.16,z,.33,.78,.33,{rx:Math.PI/2});
   add(rim,metal,x,1.16,z+.398,.292,.292,.265);
   surface(disc,water,x,1.16,z+.382,.29,.032,.29,{rx:Math.PI/2});
  }
 }
 if(field.room===2){
  const {x,y}=field.bossSpawn,z=y/sine;
  surface(disc,matte,x,.009,z,2.55,.025,2.35,{tint:'#5a5e53'});
  surface(floorRing,metal,x,.036,z,2.39,2.13,1,{rx:-Math.PI/2});
  surface(floorRing,seam,x,.037,z,1.87,1.70,1,{rx:-Math.PI/2});
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   surface(leaf,metal,x+Math.cos(a)*2.14,.054,z+Math.sin(a)*1.98,.21,.028,.105,{ry:-a});
  }
  for(const k of [-1,1]){
   const tx=x+k*1.50,tz=(y+7.5)/(2*sine),ld=(7.5-y)/sine;
   for(const delta of [-.08,.08])surface(unitBox,metal,tx,.038,tz+delta,2.83,.013,.031);
   surface(unitBox,metal,x+k*2.95,.039,tz,.047,.015,ld);
   pier(x+k*4,2.57,1.54,.60,colors.stone[0]);
   ferns(x+k*4,.83,2.55/sine,.70);
  }
 }
 if(field.room===3){
  surface(disc,water,w/2,-.36,-.79,h*.69,.064,2.2);
  for(const [x,z,j] of [[2.02,-.75,0],[5.94,-1.03,1],[4.09,-2.15,2]]){
   rock(j,x,-.13,z,1.3,.38,1.05,colors.stone[1],j*.18,false);
  }
  for(const x of [3.5,5.5]){pier(x,2.53,1.26,.48,colors.stone[0]);ferns(x,1.02,2.53/sine);}
 }

 const hazardExamples=[];
 for(const {x,y} of field.hazards){
  const parity=(x+y)%2,z=(y+.50)/sine;
  hazardExamples[parity]={x,y};
  surface(unitBox,water,x+.50,.014,z,.75,.034,.98/sine);
  for(const k of [-1,1])surface(unitBox,conduit,x+.50+k*.32,.054,z,.061,.082,.91/sine);
  for(const offset of [-.28,-.12,.04,.20])
   surface(unitBox,hazardLight[parity],x+.50,.069,z+offset,.66,.045,.044,{ry:-.21});
 }

 function fixture(n){
  const group=new T.Group(),gate=['gate','return','exit'].includes(n.key);
  const light=new T.Group();group.add(light);
  let ripple=null;
  if(gate){
   const full=n.key!=='exit',width=full?.70:.59,base=.68;
   group.position.z=-.16;
   piece(group,stoneGeos[1],dressed,0,.082,.16,width*2+.23,.15,.67);
   for(const k of [-1,1]){
    piece(group,stoneGeos[0],dressed,k*width,.13,0,.33,.26,.49);
    piece(group,bar,conduit,k*width,.47,0,.146,.63,.18,{ry:Math.PI/6});
    piece(group,stoneGeos[2],dressed,k*width,.74,0,.36,.23,.45);
    piece(group,ball,amber,k*width,.89,.13,.075,.084,.059,{shadow:false});
   }
   for(let i=0;i<9;i++){
    const a=(i+.5)*Math.PI/9;
    piece(group,stoneGeos[i%3],i===4?metal:conduit,width*Math.cos(a),.81+base*Math.sin(a),0,.29,.30,.36,{rz:a-Math.PI/2});
   }
   const glow=piece(light,screen,portal,0,.79,.079,width*.87,.62,1,{shadow:false});
   glow.renderOrder=1;
   const border=piece(light,rim,portalGlyph,0,.79,.108,width*.63,.48,.13,{shadow:false});
   border.renderOrder=2;
   ripple=piece(light,rim,portalGlyph,0,.77,.122,.16,.24,.09,{shadow:false});
   ripple.renderOrder=2;
   piece(light,disc,teal,0,.027,.39,width*.68,.027,.32,{shadow:false});
  }else{
   const engraving=n.key==='etching';
   piece(group,stoneGeos[2],dressed,0,.11,0,.59,.22,.49);
   piece(group,bar,conduit,0,.39,0,.17,.45,.19,{ry:Math.PI/6});
   piece(group,rim,metal,0,.57,0,.205,.153,.205,{rx:Math.PI/2});
   if(engraving){
    piece(group,stoneGeos[0],conduit,0,.64,0,.56,.22,.38,{rx:.35});
    for(const x of [-.13,0,.13])piece(light,unitBox,teal,x,.76,.03,.034,.018,.18,{rx:.35,shadow:false});
   }else{
    piece(group,unitBox,metal,0,.66,0,.35,.09,.11,{rz:-.32});
    piece(light,ball,amber,0,.44,.17,.073,.083,.032,{shadow:false});
   }
  }
  return {root:group,tick(f,node,time){
   light.visible=['gate','return'].includes(node.key)?f.ruinsStable:node.key==='exit'?ruinsDoorReady(f):!node.claimed;
   if(ripple){
    const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:Math.sin(time*1.55);
    ripple.scale.set(.16+motion*.034,.24+motion*.062,.09);
   }
  }};
 }

 const at=new T.Object3D(),tint=new T.Color();
 for(const {geo,mat,shadow,items} of groups.values()){
  const mesh=new T.InstancedMesh(geo,mat,items.length);
  mesh.castShadow=shadow;mesh.receiveShadow=true;
  for(const [i,p] of items.entries()){
   at.position.set(p.x,p.y,p.z);at.rotation.set(p.rx,p.ry,p.rz);at.scale.set(p.w,p.h,p.d);at.updateMatrix();
   mesh.setMatrixAt(i,at.matrix);mesh.setColorAt(i,tint.set(p.tint));
  }
  mesh.computeBoundingSphere();root.add(mesh);resources.push(mesh);
 }

 return {root,resources,fixture,stats:{courses:courses.length,batches:groups.size},update(elapsed){
  for(let i=0;i<hazardExamples.length;i++){
   if(!hazardExamples[i])continue;
   const phase=hazardPhase(hazardExamples[i],elapsed,field.biome),light=hazardLight[i];
   light.color.set(phase.active?'#ffd5a0':phase.warning?'#b38250':'#537370');
   light.emissive.set(phase.active?'#efa950':phase.warning?'#b66f35':'#152d2c');
   light.emissiveIntensity=phase.active?1.04:phase.warning?.28+.42*phase.warningProgress:.24;
  }
 }};
}
