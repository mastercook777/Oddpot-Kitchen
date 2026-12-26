// Regional vignettes in the departure clearing. Scenery never participates in collision.
export function makeHearthTrailhead(T,parent,spring){
 const root=new T.Group();root.name='hearth-trailhead';parent.add(root);
 const batches=new Map(),stone=new T.IcosahedronGeometry(1,1),bud=new T.IcosahedronGeometry(1,0),
  stem=new T.CylinderGeometry(.84,1,1,8),crystal=new T.OctahedronGeometry(1,0);
 const dummy=new T.Object3D(),material=new T.MeshStandardMaterial({roughness:.85,flatShading:true});
 function piece(geo,color,x,y,z,w,h,d,rz=0,ry=0,rx=0){
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();
  if(!batches.has(geo))batches.set(geo,[]);
  batches.get(geo).push([dummy.matrix.clone(),new T.Color(color)]);
 }
 const green=spring?['#a34c2b','#ce7436','#ad8c3a']:['#39603a','#527e3e','#8ea843'];
 // Anchor the path in two drifts of berries, wildflowers and moss, clear of the travelling party.
 for(const side of [-1,1]){
  for(let i=0;i<13;i++){
   const x=5+side*(3.31+Math.cos(i*2.27+side)*1.22),z=7.45+i*.29+Math.sin(i*1.6+side)*.35,
    size=.5+.18*Math.cos(i+side),height=.33+.12*Math.sin(i*3);
   piece(stone,green[0],x,.13,z,size,height,size*.86);
   for(let j=0;j<7;j++){
    const a=i+side+j*2.4,b=Math.cos(a),c=Math.sin(a),dx=x+b*.24,dz=z+c*.24;
    piece(bud,green[j%3],dx,height*.66,dz,.12,.24,.13,-.8,a);
    piece(bud,i%3===0?'#ffcb52':spring?'#ed6934':'#f8eed6',dx,height+.095,dz,.066,.058,.061,.3,a);
   }
   if((side===1?[2,5,8]:[1,6,7,10]).includes(i)){
    piece(stem,'#f0d7ab',x,.36,z,.117,.65,.117,.14);
    piece(stone,spring?'#7d4b94':'#dd4730',x-.035,.68,z,.37+.09*Math.sin(i),.23,.36,.14);
    for(let j=0;j<5;j++)piece(bud,'#fff3cc',x-.035+Math.cos(j*1.25)*.22,.82,z+Math.sin(j*1.25)*.2,.049,.047,.049);
   }
  }
 }
 if(spring){
  // Two hot mineral pools, copper rims and sulphur spires.
  for(const [x,z,s] of [[3,2.42,1],[7.3,1.8,1.25],[8.6,7.1,.64]]){
   piece(stone,'#b56a44',x,.09,z,1.35*s,.24,1.02*s);
   piece(stone,'#ffcc7d',x,.16,z,1.2*s,.21,.95*s);
   piece(stone,'#52c9ba',x,.26,z,1.03*s,.14,.8*s);
   for(let j=0;j<10;j++){
    const a=j*.62;
    piece(stone,j%2?'#724336':'#91503b',x+Math.cos(a)*1.2*s,.22,z+Math.sin(a)*s,.36*s,.26,.24,0,-a);
   }
   for(let j=-1;j<=1;j++)piece(crystal,j?'#ffad37':'#ffe471',x+j*.25,.58,z-.85*s,.18,j?.6:.89,.19,-j*.32);
  }
 }else{
  // Paired bronze path lights, with a hanging orange glass drop and hammered shade.
  for(const k of [-1,1]){
   const x=5+k*1.28,z=3.26;
   piece(stone,'#8e8564',x,.14,z,.32,.26,.31);
   piece(stem,'#653e29',x,.85,z,.104,1.53,.104);
   piece(stem,'#c58b49',x,1.51,z,.14,.26,.14);
   piece(stem,'#603920',x-k*.23,1.72,z,.076,.84,.076,Math.PI/2);
   const u=x-k*.58;
   piece(stem,'#59361d',u,1.59,z,.025,.26,.025);
   piece(stone,'#ff9d2b',u,1.24,z,.21,.29,.21);
   piece(stone,'#ffeb73',u,1.25,z,.22,.18,.22);
   piece(stem,'#a85e26',u,1.47,z,.245,.10,.245);
   piece(stone,'#94512a',u,1.01,z,.12,.11,.12);
   for(let i=0;i<12;i++){
    const p=x+k*(.33+i*.23),q=3.44-.25*k+Math.cos(i)*.14;
    piece(stone,i%2?'#827b61':'#9a8c71',p,.08,q,.27,.19,.19);
    piece(stone,'#5e8f43',p,.21,q,.22,.09,.19);
   }
  }
 }
 for(const [geo,items] of batches){
  const mesh=new T.InstancedMesh(geo,material,items.length);
  items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
  mesh.castShadow=mesh.receiveShadow=true;mesh.name='trailhead-'+geo.type;root.add(mesh);
 }
 // A single moving batch. Each butterfly has two wings rotating around their common hinge.
 const fxMat=new T.MeshBasicMaterial({transparent:true,opacity:spring?.42:.9,depthWrite:false});
 const count=spring?18:10;
 const air=new T.InstancedMesh(stone,fxMat,count);
 air.name=spring?'rising-vapour':'meadow-butterflies';air.frustumCulled=false;root.add(air);
 for(let i=0;i<count;i++)air.setColorAt(i,new T.Color(spring?'#ffefdf':i%4>=2?'#ffd04f':'#76f7f3'));
 function animate(t,reduced){
  if(reduced)t=0;
  for(let i=0;i<count;i++){
   if(spring){
    const p=(i*.618+t*.35)%1,s=.32*Math.sin(p*Math.PI)+.001;
    dummy.position.set((i%2?3:7.3)+Math.cos(i*5)*.6+.2*p,.43+p*1.35,(i%2?2.42:1.8)+Math.sin(i)*.41);
    dummy.rotation.set(.1*i,p,.2);dummy.scale.set(s,s*.64,s*.85);
   }else{
    const j=i>>1,k=i%2?1:-1,beat=reduced?.3:.5+.46*Math.sin(t*17+j),x=j%2?8:2;
    dummy.position.set(x+Math.cos(t*.68+j)*1.11+k*.07*Math.cos(beat),.83+.13*Math.sin(3*t+i*.01)+j*.09,7.25+.53*j+.55*Math.sin(j+t*.83));
    dummy.rotation.set(-.65,0,k*beat);dummy.scale.set(.086,.023,.102);
   }
   dummy.updateMatrix();air.setMatrixAt(i,dummy.matrix);
  }
  air.instanceMatrix.needsUpdate=true;
 }
 return {animate,dispose(){for(const c of root.children)c.dispose();for(const g of [stone,bud,stem,crystal])g.dispose();material.dispose();fxMat.dispose();root.removeFromParent();}};
}
