// Distant orchard LOD. Each lobe has a raised spine and two folded halves;
// the skirting leaf tips descend to the roots so no backing rock is needed.
// Instance count matters here: the orchard can show 150 separate crowns.
function gardenCrown(T,n,radius,height){
 const positions=[],colors=[],indices=[];
 const vertex=(a,r,y,c)=>{
  positions.push(Math.cos(a)*radius*r,y*height,Math.sin(a)*radius*r);
  const shade=new T.Color(c);
  colors.push(shade.r,shade.g,shade.b);
 };
 vertex(0,0,.86,'#91bc56');
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,b=a+Math.PI/n;
  vertex(a,.73,-.18+.08*Math.sin(i*4),'#416b37');
  vertex(b,.66,.40+.10*Math.cos(i*2),i%2?'#78ac46':'#67983d');
  vertex(b,1.05+.08*Math.cos(i*4),-.69+.16*Math.sin(i*3),'#2f5939');
  const left=1+i*3,ridge=left+1,tip=left+2,right=1+((i+1)%n)*3;
  indices.push(0,ridge,left,0,right,ridge,ridge,tip,left,ridge,right,tip);
 }
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 shape.setIndex(indices);shape.computeVertexNormals();
 return shape;
}

// A sheltered orchard behind the inn, and two beds framing the front path.
// Out of bounds for all actors. The roof trim sits on the existing ridge.
// Static pieces are grouped by shape. No extra lights or shadow passes.
export function makeHearthGarden(T,parent){
 const floor=-.445,draw=new T.Object3D(),batches=new Map();
 const solid=new T.MeshStandardMaterial({roughness:.93,flatShading:true});
 const leaves=new T.MeshStandardMaterial({roughness:1,side:T.DoubleSide,vertexColors:true,flatShading:true});
 const glass=new T.MeshStandardMaterial({roughness:.4,emissive:0xff982f});
 const box=new T.BoxGeometry(1,1,1),stone=new T.IcosahedronGeometry(1,0),tuft=gardenCrown(T,4,.85,.60);
 const crown=gardenCrown(T,7,1.12,1),petal=new T.TetrahedronGeometry(1,0);
 const lamp=new T.CylinderGeometry(.84,1,1,6),bulbs=[],shadows=[];
 function place(shape,color,x,y,z,w,h,d,angle=0,roll=0){
  if(!batches.has(shape))batches.set(shape,[]);
  draw.rotation.set(0,angle,roll);draw.position.set(x,y,z);draw.scale.set(w,h,d);draw.updateMatrix();
  batches.get(shape).push([draw.matrix.clone(),new T.Color(color)]);
 }
 function boughs(x,z,r,i){
  const deep=i%2?'#859999':'#a9bab6';
  shadows.push([x,z,r*3,r*2.4]);
  place(box,'#66432c',x,floor+.70*r,z,.26*r,1.45*r,.26*r,i*.57);
  for(const k of [-1,1]){
   place(box,'#765237',x+k*.25*r,floor+1.04*r,z,.16*r,.92*r,.16*r,0,-k*.73);
   place(crown,deep,x+k*.56*r,floor+1.36*r,z+.08*r,r*.89,r*.94,r*.89,k+i);
  }
  place(crown,'#eee7af',x,floor+1.91*r,z-.12*r,r,r*1.05,r,i*.85);
 }
 function border(x,z,r,i){
  shadows.push([x,z,r*1.95,r*1.64]);
  place(tuft,i%2?'#d6e2ab':'#b6dbb5',x,floor+.30*r,z,r,r*.90,r,i*2.4);
  if(i%3===1)return;
  for(let j=0;j<3;j++){
   const a=j*2.4+i;
   const px=x+.33*r*Math.cos(a),pz=z+.29*r*Math.sin(a);
   const py=floor+(.57+.05*Math.cos(i+j))*r;
   place(petal,['#ffa359','#dca2be','#fff2b1','#c5b0ed'][i%4],px,py,pz,.15*r,.15*r,.15*r,a);
  }
 }
 for(let i=0;i<9;i++)boughs(-3+2.22*i,-10.2+Math.sin(i*2.2),1.39+i%3*.11,i);
 for(const [i,x] of [-2.4,.8,4.2,8.45,11.8].entries())boughs(x,-5.98+Math.sin(i*2.2),1.62+i%2*.43,i);
 for(let i=0;i<16;i++)border(i-2.3,-4.6+.63*Math.cos(i*.89),.84+.22*Math.sin(i*.9),i);
 for(let i=0;i<10;i++){
  const x=-3.1+1.8*i;
  place(box,'#7c512e',x,floor+.59,-3.45,.18,1.18,.18);
  if(i<9)for(const y of [.4,.83])place(box,'#b88a58',x+.9,floor+y,-3.45,1.73,.125,.09);
 }
 for(const sign of [-1,1]){
  const x=5+sign*4.95;
  for(let i=0;i<6;i++)border(x-sign*i*.71,-2.5+.33*Math.sin(i*2),.94+.16*Math.cos(i),i);
  for(let i=0;i<11;i++)border(5+sign*(5.98+.18*Math.cos(i)),i*1.5-1,.90+.28*Math.sin(i*2.4),i+2);
  for(let i=0;i<7;i++)border(5+sign*(5.6-i*.54),17.2+.3*Math.cos(i),.87+.18*Math.cos(i*1.4),i+4);
  for(let i=0;i<8;i++){
   const x=5+.65*Math.sin((i+1)*.16)+sign*(2.2+.24*Math.cos(i));
   border(x,18.8+i,.86+.26*Math.sin(i+sign),i);
   border(x+sign*1.35,18.5+i,1.33+.25*Math.cos(i),i+3);
  }
  boughs(5+sign*5.5,19.8,1.68,sign);
  boughs(5+sign*4,24.8,2.05,sign);
 }
 for(let i=0;i<11;i++){
  const z=17.86+i*.71,x=5+.65*Math.sin((z-17)*.16);
  place(stone,i%2?'#bdad92':'#c7bc9d',x+.15*Math.sin(i*3.5),floor+.016,z,.82+.18*Math.sin(i*2.4),.09,.4,.12*Math.sin(i*2.3));
  place(stone,'#968e79',x+(i%2?-.98:.98),floor+.012,z-.1,.29,.06,.32,i);
 }
 // Warm eaves in the same terracotta family as the title. Keep the window open.
 for(let i=0;i<28;i++){
  const x=-.11+i*.378;
  place(box,['#c57644','#bf6138','#aa5034'][i%3],x,3.197,.91,.36,.07,.84);
  if(i%4===0)place(box,'#cf7549',x+.567,3.24,1.26,1.50,.12,.13);
 }
 // Two existing porch sconces, two garden lights and a low string over the fence.
 function light(x,y,z,r){
  place(lamp,'#ffcc66',x,y,z,r,r*1.95,r);
  place(box,'#693e24',x,y+r,z,r*2.35,r*.48,r*2.35);
  place(box,'#91562b',x,y-r,z,r*2.22,r*.40,r*2.22);
  bulbs.push([x,y,z,r*9]);
 }
 for(const x of [.35,9.65])light(x,1.55,14.048,.17);
 for(const x of [3.10,7.06]){
  place(box,'#875537',x,floor+.58,17.54,.13,1.16,.13);
  light(x,floor+1.26,17.54,.16);
 }
 for(const x of [.5,5.9,9.5])place(box,'#79512f',x,floor+1.26,-3.45,.12,2.52,.12);
 for(const [a,b] of [[.5,5.9],[5.9,9.5]]){
  const count=12,step=(b-a)/count,at=i=>floor+2.52-.56*Math.sin(i*Math.PI/count);
  for(let j=0;j<count;j++){
   const dy=at(j+1)-at(j);
   place(box,'#6d4d37',a+(j+.5)*step,at(j)+dy*.5,-3.45,Math.hypot(step,dy)+.008,.038,.038,0,Math.atan2(dy,step));
   if(j%3===1)light(a+j*step,at(j)-.145,-3.45,.11);
  }
 }
 for(const [shape,items] of batches){
  const material=shape===lamp?glass:shape.attributes.color?leaves:solid;
  const mesh=new T.InstancedMesh(shape,material,items.length);
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
  mesh.name='hearth-garden';mesh.castShadow=false;mesh.receiveShadow=true;
  mesh.computeBoundingSphere();parent.add(mesh);
 }
 // Soft contact under planted areas and warm pools on the threshold. Both
 // batches are coplanar with the ground they belong to, outside the aisle.
 function wash(items,warm){
  const shape=new T.PlaneGeometry(1,1);shape.rotateX(-Math.PI/2);
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{level:{value:warm?0:.52}},
   vertexShader:`varying vec2 at;
    void main(){
     at=uv*2.-1.;
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
   fragmentShader:`varying vec2 at;
    uniform float level;
    void main(){
     float r=clamp(1.-dot(at,at),0.,1.);
     gl_FragColor=vec4(${warm?'1.,.59,.19':'.02,.06,.09'},r*r*level);
    }`,
   blending:warm?T.AdditiveBlending:T.NormalBlending
  });
  const mesh=new T.InstancedMesh(shape,material,items.length);
  items.forEach(([x,z,w,d,y=floor+.006],i)=>{
   draw.rotation.set(0,0,0);draw.scale.set(w,1,d);draw.position.set(x,y,z);draw.updateMatrix();
   mesh.setMatrixAt(i,draw.matrix);
  });
  mesh.renderOrder=warm?2:1;
  mesh.computeBoundingSphere();parent.add(mesh);
  return material.uniforms.level;
 }
 wash(shadows,false);
 const pools=wash([[.5,14.32,3.9,3.9,.059],[9.5,14.32,3.9,3.9,.059],
  [3.1,17.54,4.5,4.5],[7.06,17.54,4.5,4.5],[5,-3.45,11,4]],true);
 return {bulbs,glass,pools};
}

// One dynamic point buffer for diffuse lamp halos and slowly curling steam.
// Vertices are always attached to actual world positions, in Three world units.
export function makeServiceAir(T,parent){
 const geo=new T.BufferGeometry(),capacity=64;
 for(const name of ['position','effect']){
  const attr=new T.BufferAttribute(new Float32Array(capacity*3),3);
  attr.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,attr);
 }
 const uniforms={height:{value:0},time:{value:0}};
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
  attribute vec3 effect;
  uniform float height;
  varying float opacity,cloud;
  void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*v;
   gl_PointSize=height*effect.x*projectionMatrix[1][1]*.5/gl_Position.w;
   opacity=effect.y;cloud=effect.z;
  }`,
  fragmentShader:`
  varying float opacity,cloud;
  uniform float time;
  void main(){
   vec2 p=gl_PointCoord*2.-1.;
   if(cloud>0.){
    float h=.5-.5*p.y;
    float bend=sin(h*7.+cloud-time*2.)*.14;
    float w=abs(p.x-bend)*1.75;
    float vapor=exp(-w*w*8.)*(1.-smoothstep(.12,.99,abs(p.y)));
    gl_FragColor=vec4(1.,.93,.72,vapor*opacity);
   }else{
    float d=length(p);
    float aura=pow(max(0.,1.-d),2.6);
    gl_FragColor=vec4(1.,.57,.20,opacity*(aura+.32*(1.-smoothstep(.02,.22,d))));
   }
  }`});
 const points=new T.Points(geo,material);points.frustumCulled=false;points.name='hearth-air';parent.add(points);
 let count=0;
 function add(x,y,z,width,alpha,cloud=0){
  if(count>=capacity||alpha<=.01)return;
  geo.attributes.position.setXYZ(count,x,y,z);
  geo.attributes.effect.setXYZ(count,width,alpha,cloud);count++;
 }
 function steam(x,y,z,alpha){
  add(x-.045,y+.37,z,.84,alpha,1+x);
  add(x+.05,y+.27,z+.06,.57,alpha*.82,4+x);
 }
 function finish(height,t){
  points.visible=count>0;
  uniforms.time.value=t;uniforms.height.value=height;
  geo.attributes.position.needsUpdate=geo.attributes.effect.needsUpdate=true;
  geo.setDrawRange(0,count);count=0;
 }
 return {add,steam,finish};
}
