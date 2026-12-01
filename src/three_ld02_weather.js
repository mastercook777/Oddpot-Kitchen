import {ldFxRain,ldFxLeaf,ldFxRandom} from './restaurant_scene_v075.js?v=y4d-ld02b';
/** Native world-space weather, bounded reusable line buffer + instanced leaves. */
export function makeLD02Weather(T,scene){
 const count=280,per=32,positions=new Float32Array(count*per*3),colors=new Float32Array(positions.length);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
 const mat=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,depthWrite:false});
 const lines=new T.LineSegments(geo,mat);lines.frustumCulled=false;lines.visible=false;scene.add(lines);
 const leafGeo=new T.SphereGeometry(1,6,4),leafMat=new T.MeshBasicMaterial({color:'#b9c57a'}),leaves=new T.InstancedMesh(leafGeo,leafMat,75);leaves.frustumCulled=false;leaves.visible=false;scene.add(leaves);const dummy=new T.Object3D();
 const fogGeo=new T.PlaneGeometry(1,1),fogMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{strength:{value:.18}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float strength;void main(){float a=pow(max(0.,1.-length((v-.5)*2.)),2.);gl_FragColor=vec4(.76,.85,.81,a*strength);}'});
 const mist=new T.InstancedMesh(fogGeo,fogMat,18);mist.frustumCulled=false;mist.visible=false;scene.add(mist);
 function update(id,t,b,{reduced=false,ground=()=>0,allowed=()=>true,strength=1,density=1}={}){
  lines.visible=id==='rain';leaves.visible=id==='breeze';mist.visible=id==='mist';const clock=reduced?0:t;mat.opacity=.75*strength;fogMat.uniforms.strength.value=.24*strength;
  if(lines.visible){let n=0;const put=(x,y,z,a)=>{positions[n]=x;colors[n++]=.66*a;positions[n]=y;colors[n++]=.86*a;positions[n]=z;colors[n++]=.94*a;};
   const line=(x,y,z,X,Y,Z,a)=>{put(x,y,z,a);put(X,Y,Z,a);};
   const limit=Math.min(count,Math.ceil(b.w*b.d*1.35*density),reduced?30:count);
   for(let i=0;i<limit;i++){const r=ldFxRain(i,clock,b);if(!allowed(r.impactX,r.impactZ))continue;const gy=ground(r.impactX,r.impactZ)+.025;
    if(r.falling&&!reduced&&allowed(r.x,r.z)){const len=Math.min(r.length,r.y);line(r.x,gy+r.y,r.z,r.x+r.dx*len,gy+r.y-len,r.z+r.dz*len,r.alpha);}
    if(r.impact){const q=r.q,rad=.025+q*.16,a=.9*(1-q);for(let j=0;j<12;j++){const A=j*Math.PI/6,B=(j+1)*Math.PI/6;line(r.impactX+Math.cos(A)*rad,gy,r.impactZ+Math.sin(A)*rad,r.impactX+Math.cos(B)*rad,gy,r.impactZ+Math.sin(B)*rad,a);}if(q<.33){for(let j=0;j<3;j++){const A=j*2.094+i,rad2=.02+q*.16;line(r.impactX,gy,r.impactZ,r.impactX+Math.cos(A)*rad2,gy+Math.sin(q/.33*Math.PI)*.085,r.impactZ+Math.sin(A)*rad2,1-q/.33);}}}
   }geo.setDrawRange(0,n/3);geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;}
  if(leaves.visible){let n=0;for(let i=0;i<Math.min(75,Math.ceil(b.w*b.d*.28*density),reduced?8:75);i++){const p=ldFxLeaf(i,clock,b);if(!allowed(p.x,p.z))continue;dummy.position.set(p.x,ground(p.x,p.z)+p.y,p.z);dummy.rotation.set(p.angle,p.tilt,p.angle*.73);dummy.scale.set(p.size*p.alpha*strength,.012,p.size*.44*p.alpha*strength);dummy.updateMatrix();leaves.setMatrixAt(n++,dummy.matrix);}leaves.count=n;leaves.instanceMatrix.needsUpdate=true;}
  if(mist.visible){let n=0;for(let i=0;i<18;i++){const x=b.x+ldFxRandom(i,33)*b.w+Math.sin(clock*.12+i)*.6,z=b.z+ldFxRandom(i,34)*b.d;if(!allowed(x,z))continue;dummy.position.set(x,ground(x,z)+.13+ldFxRandom(i,35)*.18,z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(2.4+ldFxRandom(i,36)*2.4,1.7+ldFxRandom(i,37)*2,1);dummy.updateMatrix();mist.setMatrixAt(n++,dummy.matrix);}mist.count=n;mist.instanceMatrix.needsUpdate=true;}
 }
 return {update,lines,leaves,mist};
}
