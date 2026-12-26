import {ldFxRain,ldFxLeaf,ldFxRandom,ldFxSplash,ldFxRipple} from './restaurant_scene_v075.js?v=y4d-ld02d-hl2';
/** Native world-space weather, bounded reusable line buffer + instanced leaves. */
export function makeLD02Weather(T,scene){
 const count=360,per=26,positions=new Float32Array(count*per*3),colors=new Float32Array(count*per*4);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(colors,4).setUsage(T.DynamicDrawUsage));
 const mat=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,depthWrite:false});
 const lines=new T.LineSegments(geo,mat);lines.frustumCulled=false;lines.visible=false;scene.add(lines);
 const splashGeo=new T.SphereGeometry(1,6,4),splashMat=new T.MeshBasicMaterial({color:'#c5edf5',transparent:true,opacity:.84,depthWrite:false});
 const splashes=new T.InstancedMesh(splashGeo,splashMat,count*3);splashes.count=0;splashes.visible=false;splashes.frustumCulled=false;scene.add(splashes);
 const leafGeo=new T.SphereGeometry(1,6,4),leafMat=new T.MeshBasicMaterial({color:'#b9c57a'}),leaves=new T.InstancedMesh(leafGeo,leafMat,75);leaves.frustumCulled=false;leaves.visible=false;scene.add(leaves);const dummy=new T.Object3D();
 const fogGeo=new T.PlaneGeometry(1,1),fogMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{strength:{value:.18}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float strength;void main(){float a=pow(max(0.,1.-length((v-.5)*2.)),2.);gl_FragColor=vec4(.76,.85,.81,a*strength);}'});
 const mist=new T.InstancedMesh(fogGeo,fogMat,18);mist.frustumCulled=false;mist.visible=false;scene.add(mist);
 function update(id,t,b,{reduced=false,ground=()=>0,allowed=()=>true,strength=1,density=1,maxDrops=280}={}){
  lines.visible=id==='rain'&&!reduced;splashes.visible=lines.visible;splashes.count=0;splashMat.opacity=.84*strength;leaves.visible=id==='breeze';mist.visible=id==='mist';const clock=reduced?0:t;mat.opacity=.75*strength;fogMat.uniforms.strength.value=.24*strength;
  if(lines.visible){let n=0,k=0,drops=0;const put=(x,y,z,a,water=false)=>{positions[n++]=x;positions[n++]=y;positions[n++]=z;colors[k++]=water?.84:.66;colors[k++]=water?.96:.86;colors[k++]=water?1:.94;colors[k++]=a;};
   const line=(x,y,z,X,Y,Z,a,water=false)=>{put(x,y,z,a,water);put(X,Y,Z,a,water);};
   const limit=Math.min(count,maxDrops,Math.ceil(b.w*b.d*1.35*density));
   for(let i=0;i<limit;i++){const r=ldFxRain(i,clock,b);if(!allowed(r.impactX,r.impactZ))continue;const gy=ground(r.impactX,r.impactZ)+.025;
    if(r.falling&&!reduced&&allowed(r.x,r.z)){const len=Math.min(r.length,r.y);line(r.x,gy+r.y,r.z,r.x+r.dx*len,gy+r.y-len,r.z+r.dz*len,r.alpha);}
    // Very small light-blue ring at the actual impact, fading by alpha (not dark RGB).
    const ripple=ldFxRipple(r,i);if(ripple){for(let j=0;j<10;j++){const A=j*Math.PI/5,B=(j+1)*Math.PI/5;const x=ripple.x+Math.cos(A)*ripple.radius,z=ripple.z+Math.sin(A)*ripple.radius,X=ripple.x+Math.cos(B)*ripple.radius,Z=ripple.z+Math.sin(B)*ripple.radius;line(x,ground(x,z)+.035,z,X,ground(X,Z)+.035,Z,ripple.alpha,true);}}
    // Bright upward droplets and short open strokes.
    for(let j=0;j<3;j++){const p=ldFxSplash(r,i,j);if(!p)continue;line(p.baseX,gy,p.baseZ,p.x,gy+p.y,p.z,.91*p.alpha,true);dummy.position.set(p.x,gy+p.y,p.z);dummy.rotation.set(0,0,0);dummy.scale.set(p.size*.68,p.size*1.25,p.size*.68);dummy.updateMatrix();splashes.setMatrixAt(drops++,dummy.matrix);}
   }splashes.count=drops;splashes.instanceMatrix.needsUpdate=true;geo.setDrawRange(0,n/3);geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;}
  if(leaves.visible){let n=0;for(let i=0;i<Math.min(75,Math.ceil(b.w*b.d*.28*density),reduced?8:75);i++){const p=ldFxLeaf(i,clock,b);if(!allowed(p.x,p.z))continue;dummy.position.set(p.x,ground(p.x,p.z)+p.y,p.z);dummy.rotation.set(p.angle,p.tilt,p.angle*.73);dummy.scale.set(p.size*p.alpha*strength,.012,p.size*.44*p.alpha*strength);dummy.updateMatrix();leaves.setMatrixAt(n++,dummy.matrix);}leaves.count=n;leaves.instanceMatrix.needsUpdate=true;}
  if(mist.visible){let n=0;for(let i=0;i<18;i++){const x=b.x+ldFxRandom(i,33)*b.w+Math.sin(clock*.12+i)*.6,z=b.z+ldFxRandom(i,34)*b.d;if(!allowed(x,z))continue;dummy.position.set(x,ground(x,z)+.13+ldFxRandom(i,35)*.18,z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(2.4+ldFxRandom(i,36)*2.4,1.7+ldFxRandom(i,37)*2,1);dummy.updateMatrix();mist.setMatrixAt(n++,dummy.matrix);}mist.count=n;mist.instanceMatrix.needsUpdate=true;}
 }
 return {update,lines,leaves,mist,splashes};
}
