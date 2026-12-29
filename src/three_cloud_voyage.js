import {portSurface} from './cloud_navigation.js?v=cb3-harbor';
// Cloud Harbor diorama. Static forms are instanced per primitive with
// per-instance colours; moving vanes keep their own tiny, shared assemblies.
export function portDeckModel(T,parent,f,sine){
 const resources=[],v=f.voyage,kind=f.biome.terrain,tower=v.tower;
 const batches=new Map(),vanes=[],flags=[];
 const cube=new T.BoxGeometry(1,1,1),round=new T.SphereGeometry(1,10,7),
  prism=new T.CylinderGeometry(.9,1,1,10),cone=new T.CylinderGeometry(.08,1,1,8),
  jewel=new T.OctahedronGeometry(1),ring=new T.TorusGeometry(1,.026,6,56);
 const material=new T.MeshStandardMaterial({roughness:.87,metalness:.02});
 resources.push(cube,round,prism,cone,jewel,ring,material);
 const dummy=new T.Object3D();
 function put(g,color,x,y,z,w,h,d,roll=0,pitch=0,yaw=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix();
  if(!batches.has(g))batches.set(g,[]);
  batches.get(g).push([dummy.matrix.clone(),new T.Color(color)]);
 }
 const box=(...args)=>put(cube,...args),ball=(...args)=>put(round,...args);
 const pole=(x,y,z,r,h,color)=>put(prism,color,x,y,z,r,h,r);
 const disc=(x,y,z,r,color)=>put(ring,color,x,y,z,r,r/sine,.09,0,Math.PI/2);
 const copper='#b57042',gold='#ffca65',cream='#ffe8ac',ink='#263950',blue='#337888',
  dark=tower?'#26394a':'#614033',trim=tower?'#a67c55':'#754a30';
 const green=['#719544','#4d8d65','#30716b'];
 const W=f.worldW,H=f.worldH/sine;
 const zOf=y=>y/sine;
 const surface=globalThis.document?.createElement?.('canvas');
 if(surface){
  surface.width=880;surface.height=1040;
  const c=surface.getContext('2d');c.scale(80,80);
  portSurface(c,f);
  const tex=new T.CanvasTexture(surface);tex.colorSpace=T.SRGBColorSpace;
  const plane=new T.PlaneGeometry(W,H);plane.rotateX(-Math.PI/2);
  const mat=new T.MeshStandardMaterial({map:tex,roughness:.9});
  const floor=new T.Mesh(plane,mat);floor.position.set(W/2,0,H/2);floor.receiveShadow=true;
  parent.add(floor);resources.push(tex,plane,mat);
 }
 box(dark,W/2,-.33,H/2,W,.64,H);
 if(f.zoneId!=='compass'){
  const z=zOf(6.5),h=1/sine;
  box('#519bac',W/2,.015,z,W,.016,h);
  for(let j=0;j<22;j++)box(j%2?blue:trim,j*.5+.25,.024,z,.086,.01,h);
  for(const d of [-1,1])box(gold,W/2,.018,z+d*h*.47,W,.04,.055);
 }
 for(const x of [.025,W-.025]){
  box(dark,x,.04,H/2,.105,.12,H);
  box(copper,x,.24,H/2,.055,.05,H);
  for(let j=0;j<=13;j++){
   pole(x,.21,zOf(j),.068,.46,dark);
   pole(x,.45,zOf(j),.078,.065,gold);
  }
 }
 for(const z of [0,H]){
  box(trim,W/2,.025,z,W,.09,.105);
  for(let i=0;i<12;i++)box(gold,i,.05,z,.086,.11,.12);
 }
 if(tower){
  const center=zOf(6.5);
  for(const r of [1.35,1.44,3.48])disc(5.5,.012,center,r,'#deb77b');
  for(let k=0;k<16;k++){
   const a=k*Math.PI/8,r=k%4===0?2.15:1.85;
   const x=5.5+Math.sin(a)*r,z=center+Math.cos(a)*r;
   put(jewel,k%4===0?gold:cream,x,.012,z,.11,.018,k%4===0?.78:.36,0,0,a);
  }
 }
 // Guarded banks are confined to the blocked footprints. The obstacle
 // layout in the field state is also the footing of every plant and mast.
 for(const [i,o] of f.obstacles.entries()){
  const x=o.x+.5,z=zOf(o.y+.5);
  const crate=(c)=>{box(dark,x,.22,z,.85,.44,.86);box(c,x,.29,z,.83,.45,.84);
   for(const s of [-1,1]){
    box(trim,x+s*.34,.3,z,.085,.53,.91);box(gold,x+s*.34,.49,z,.09,.066,.94);
   }
   box(copper,x,.53,z,.91,.045,.095,0,0,.74);
  };
  if(['paddy','reed','lotus','orchard'].includes(kind)){
   box(trim,x,.14,z,.92,.28,1.02);
   box(kind==='orchard'?'#644a38':'#479286',x,.295,z,.84,.07,.94);
   if(kind==='paddy'||kind==='reed'){
    for(let j=0;j<7;j++){
     const dx=Math.cos(j*2.4)*.27,dz=Math.sin(j*2.4)*.30;
     const h=.24+(j%3)*.085;
     put(cone,green[j%3],x+dx,.3+h*.46,z+dz,.075,h,.06,-dx);
     if(kind==='paddy')ball(j%2?gold:cream,x+dx*1.2,.32+h,z+dz,.044,.13,.05,-dx-.26);
     else ball('#ace1a0',x+dx,.33+h,z+dz,.095,.064,.085);
    }
   }else if(kind==='lotus'){
    for(let j=0;j<6;j++){
     const a=j*Math.PI/3;
     ball(green[j%3],x+Math.cos(a)*.22,.36,z+Math.sin(a)*.24,.16,.033,.15);
     put(jewel,'#f49586',x+Math.cos(a)*.1,.46,z+Math.sin(a)*.1,.076,.16,.065,-Math.cos(a)*.55,Math.sin(a)*.55);
    }
    ball(gold,x,.54,z,.095,.08,.09);
   }else{
    pole(x,.56,z,.072,.55,dark);
    for(let j=0;j<5;j++){
     const a=j*2.4;
     put(jewel,green[j%3],x+.2*Math.cos(a),.78+(j%2)*.12,z+.2*Math.sin(a),.21,.22,.26,.6,j*.32);
     ball(j%2?'#ec6e4b':gold,x+.29*Math.cos(a),.74,z+.29*Math.sin(a),.095,.11,.09);
    }
   }
  }else if(kind==='nest'||kind==='rock'||kind==='spire'){
   for(let j=0;j<4;j++){
    const a=1.57*j,h=.34+j*.10;
    put(jewel,j%2?'#506982':'#7296a1',x+Math.cos(a)*.20,h*.33,z+Math.sin(a)*.23,.29,h*.7,.32,Math.cos(a)*.30);
   }
   if(kind==='nest'){
    for(let j=0;j<9;j++){
     const a=j*Math.PI*2/9;
     box(j%2?dark:copper,x+.31*Math.cos(a),.68,z+.31*Math.sin(a),.12,.095,.39,.18,.12,-a);
    }
    for(let j=-1;j<=1;j++)ball(j?'#a0dbd6':cream,x+j*.11,.72,z+.1*j,.105,.16,.11,-j*.24);
   }else if(kind==='spire')put(jewel,'#7cd4e3',x,.81,z,.135,.38,.135);
  }else if(kind==='winch'||kind==='spindle'||kind==='mill'){
   crate(copper);
   put(prism,cream,x,.73,z,.19,.52,.19,0,0,0);
   for(const side of [-1,1])pole(x,.74+side*.19,z,.27,.07,trim);
   if(i%3===0)windmill(x,1.11,z,.35);
  }else if(kind==='wick'||kind==='lantern'||kind==='dial'){
   pole(x,.26,z,.45,.52,ink);pole(x,.53,z,.41,.09,copper);
   put(jewel,kind==='lantern'?'#ffc45b':'#8ed2cb',x,.74,z,.23,.33,.23);
   for(let j=-1;j<=1;j+=2)box(copper,x+j*.31,.74,z,.075,.61,.08);
  }else{
   crate(kind==='basket'?'#d9b067':kind==='wreck'?blue:'#ab7042');
   if(kind==='basket')for(let j=-1;j<=1;j++)ball(j?'#d75f3c':gold,x+j*.17,.62,z+.05*j,.116,.13,.12);
   if(kind==='wreck')box('#b5a177',x,.68,z,.76,.11,.39,.14,.22);
  }
 }
 function spinner(x,y,z){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 }
 function part(g,geom,color,x,y,z,w,h,d){
  const mat=new T.MeshStandardMaterial({color,roughness:.87});
  resources.push(mat);
  const mesh=new T.Mesh(geom,mat);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);g.add(mesh);return mesh;
 }
 function windmill(x,y,z,size){
  const hub=spinner(x,y,z+.1);
  vanes.push(hub);
  for(const dir of [-1,1]){
   part(hub,cube,cream,dir*size*.54,0,0,size*.94,size*.26,.06);
   part(hub,cube,blue,0,dir*size*.54,0,size*.26,size*.94,.06);
  }
  part(hub,round,gold,0,0,.03,.078,.078,.078);
 }
 for(const [i,p] of v.levers.entries()){
  const x=p.x,z=zOf(p.y);
  pole(x,.01,z,.54,.026,ink);disc(x,.027,z,.54,copper);
  const g=spinner(x-.53,.13,z-.37);
  pole(g.position.x,.31,g.position.z,.033,.64,trim);
  part(g,cube,'#fff3c9',.16,.45,0,.32,.17,.035);
  part(g,cube,'#f58543',.30,.45,0,.06,.18,.042);
  flags.push({i,g});
 }
 // Silhouettes sit below and beyond the play surface, never obscuring
 // the wind indications tucked along the north edge.
 const island=(x,y,z,r)=>{
  ball('#5e7d74',x,y-.48*r,z,r,.68*r,.86*r);
  ball('#86a978',x,y-.18*r,z,r,.36*r,.9*r);
  for(let i=0;i<6;i++){
   const a=i*1.047;
   put(jewel,i%2?'#5d8074':'#7b8d79',x+.61*r*Math.cos(a),y-r*.75,z+.6*r*Math.sin(a),r*.37,r*(i%2?.94:.67),r*.39);
  }
 };
 if(tower){
  // The keepers' lanterns face out to sea. The three decks retain
  // different fittings even while the lift is still locked.
  const side=v.wing??-1;
  const roof=side===0?'#ce684d':side===1?'#2a9d89':side===2?'#8f729e':'#436696';
  for(const [i,x] of [1.5,3.75,5.5,7.25,9.5].entries()){
   const z=-1.55-(i%2)*.25,r=i===2?.93:i%2?.48:.69;
   pole(x,-.66,z,r*.69,1.83,'#3f6975');
   pole(x,.21,z,r*.84,.15,copper);
   pole(x,.51,z,r*.48,.64,side===1?'#7afedb':'#ffd288');
   for(let k=0;k<6;k++){
    const a=k*Math.PI/3;
    pole(x+Math.cos(a)*r*.48,.53,z+Math.sin(a)*r*.48,.044,.68,ink);
   }
   put(cone,roof,x,.98,z,r*.81,.45,.81*r);
   pole(x,1.28,z,.047,.35,copper);
   if(i>0){
    const start=[1.5,3.75,5.5,7.25][i-1];
    box(trim,(x+start)*.5,-.44,-1.63,x-start,.14,.25);
    box(gold,(x+start)*.5,-.32,-1.63,x-start,.036,.11);
   }
  }
 }else if(f.dangerCommitment){
  // Jagged roosts and nesting grounds in the storm route.
  for(let i=0;i<6;i++){
   const x=i*1.86+.8,z=-1.32-(i%3)*.51;
   const h=i%3===0?1.31:.86;
   put(jewel,'#526780',x,-.58,z,.88,1.45,.71);
   for(let j=-1;j<=1;j++){
    put(jewel,j===0?'#5d7496':'#739aaf',x+j*.34,.25,z-j*.21,.32,h-Math.abs(j)*.33,.34,-j*.26);
    put(jewel,'#9cd8df',x+j*.34,.28+h-Math.abs(j)*.39,z-j*.20,.095,.25,.1,-j*.36);
   }
  }
 }else  for(const [i,x] of [1.2,3.7,6.3,9.45].entries()){
  const z=-2.4-(i%2)*1.1,y=-.30-i%2*.32,r=i%2?.54:.83;
  island(x,y,z,r);
  pole(x,y+.48*r,z,.39*r,r*.94,cream);
  pole(x,y+.90*r,z,.52*r,.11*r,copper);
  pole(x,y+.16*r,z,.46*r,.32*r,trim);
  put(cone,tower?blue:'#bd5943',x,y+1.25*r,z,.61*r,.72*r,.61*r);
  pole(x,y+1.66*r,z,.034,.35*r,copper);
  for(const k of [-1,1]){
   box(ink,x+.15*k*r,y+.64*r,z+.355*r,.094*r,.18*r,.06*r);
   box(gold,x+.15*k*r,y+.60*r,z+.396*r,.057*r,.087*r,.035*r);
  }
  if(i%2===0)windmill(x,y+.78*r,z+.53*r,.62*r);
 }
 // Clustered lower clouds with an open band of blue between decks.
 for(let i=0;i<32;i++){
  const z=-4.2+(i%3)*.83;
  ball(i%2?'#badee8':'#fff8e7',i*.51-2.4,-1.86-(i%4)*.15,z,.77,.59,.83);
 }
 for(const side of [-1,1]){
  for(let i=0;i<19;i++){
   const x=W/2+side*(W/2+1.19+(i%4)*.42);
   ball(i%3?'#c4e7e9':'#fbf7dc',x,-1.25-(i%3)*.38,i+1,1.22,.54,1.4);
  }
 }
 for(let i=0;i<=12;i++){
  const x=i*.90+.1;
  if(!tower&&i%5!==1){
   for(let j=0;j<4;j++){
    const leaf=green[(i+j)%3];
    put(jewel,leaf,x+.2*Math.sin(j*1.57),-.056+(j%2)*.14,-.31+.13*Math.cos(j*1.57),.25,.28,.31,-.3+j*.23);
   }
  }
  if(i%4===0){
   pole(x,.37,-.11,.06,.77,dark);
   pole(x,.74,-.11,.13,.074,copper);
   pole(x,.60,-.11,.10,.23,gold);
   put(cone,blue,x,.84,-.11,.18,.19,.18);
  }
 }
 for(const [g,parts] of batches){
  const mesh=new T.InstancedMesh(g,material,parts.length);
  for(const [i,[matrix,color]] of parts.entries()){mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);}
  mesh.receiveShadow=true;mesh.castShadow=true;mesh.name='windward-'+kind;
  parent.add(mesh);resources.push(mesh);
 }
 function update(t,field,reduced){
  const wind=field.voyage.wind*field.voyage.sign;
  for(const hub of vanes)hub.rotation.z=reduced?.27:wind*t*.74;
  for(const {i,g} of flags){
   g.rotation.y=wind>0?.25:Math.PI-.25;
   g.rotation.x=reduced?0:.045*Math.sin(t*4+i);
   g.children[0].material.color.set(field.voyage.levers[i].role==='done'?'#6cdfad':'#fff3c9');
  }
 }
 return {resources,update};
}
