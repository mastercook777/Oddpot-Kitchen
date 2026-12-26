// Small-batch relief and hand-painted material details shared by the three
// chapter-one stages. No off-scene textures or geometry retained across rooms.
const tau=Math.PI*2;
export function workshopRandom(seed){
 let n=seed>>>0;
 return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;};
}

// Single linear albedo map per timber cut. Sloping fibres bend around knots,
// with a lighter curl on the downstream side of the grain.
export function planeWood(T,materials,{repeat=1,seed=1}={}){
 const w=256,h=96,pixels=new Uint8Array(w*h*4),rand=workshopRandom(seed);
 const knots=[[.27,.42],[.81,.79]];
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  let u=x/w,v=y/h,swirl=0,ring=0;
  for(const [a,b] of knots){
   const d=(u-a)*6,e=(v-b)*7,r=d*d+e*e;
   swirl+=e*Math.exp(-r)*.14;
   ring+=Math.exp(-r*3)*(.32+.18*Math.cos(19*Math.sqrt(r)));
  }
  const p=v+swirl+Math.sin(tau*u+.67*Math.cos(tau*v))*.033+.009*Math.sin(3*tau*u+Math.sin(tau*v));
  const bands=Math.sin(p*tau*6)+.26*Math.cos(12*tau*p+Math.sin(tau*u));
  const fine=Math.pow(Math.abs(Math.cos(tau*(7*p+.18*Math.sin(tau*u)))),10);
  const q=213+15*bands-33*fine+16*rand()-ring*176;
  pixels[i]=Math.min(255,q+5);pixels[i+1]=Math.min(255,q);pixels[i+2]=Math.min(255,.97*q);pixels[i+3]=255;
 }
 const texture=new T.DataTexture(pixels,w,h);
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(repeat,repeat);
 texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
 materials.forEach((m,i)=>{
  if(i&&repeat===1){m.map=texture.clone();m.map.offset.set(i*.211,i*.374);m.map.needsUpdate=true;}
  else m.map=texture;
  m.color.multiplyScalar(1.16);
 });
 return [...new Set(materials.map(m=>m.map))];
}

// Build small accents into one indexed mesh. Vertex colour also bakes the
// diffuse shadow beneath each petal and around the foot of turned objects.
export function carving(T){
 const xyz=[],rgb=[],tri=[],ink=new T.Color(),v=new T.Vector3();
 const vertex=(x,y,z,tint,k)=>{xyz.push(x,y,z);ink.set(tint).multiplyScalar(k);rgb.push(ink.r,ink.g,ink.b);return xyz.length/3-1;};
 const quad=(i,a,b,c)=>tri.push(i,a,b,b,c,i);
 function turn(x,y,z,profile,n=10,rx=1,rz=1){
  let last;
  for(const [dy,r,tint,k=1] of profile){
   const start=xyz.length/3;
   for(let j=0;j<n;j++){
    const a=tau*j/n;
    vertex(x+Math.cos(a)*r*rx,y+dy,z+Math.sin(a)*r*rz,tint,k);
   }
   if(last!==undefined)for(let j=0;j<n;j++){
    const q=(j+1)%n;quad(last+j,start+j,start+q,last+q);
   }
   last=start;
  }
 }
 function ellipse(x,y,z,w,h,d,color,n=8){
  turn(x,y,z,[[-h,0,color,.46],[-.64*h,.82,color,.77],[.09*h,1,color],[.7*h,.77,color,1.04],[h,0,color]],n,w,d);
 }
 function taper(start,end,r0,r1,color,n=6){
  const p=new T.Vector3(...start),q=new T.Vector3(...end),dir=q.clone().sub(p).normalize();
  const right=new T.Vector3(0,Math.abs(dir.y)>.93?0:1,Math.abs(dir.y)>.93?1:0).cross(dir).normalize();
  const up=new T.Vector3().crossVectors(dir,right);
  const offset=xyz.length/3;
  for(const [o,r,k] of [[p,r0,.76],[q,r1,1.06]]){
   for(let i=0;i<n;i++){
    v.copy(o).addScaledVector(right,Math.cos(tau*i/n)*r).addScaledVector(up,Math.sin(tau*i/n)*r);
    vertex(v.x,v.y,v.z,color,k);
   }
  }
  for(let j=0;j<n;j++){
   const a=offset+j,b=offset+(j+1)%n;quad(a,b,b+n,a+n);
  }
 }
 function blade(x,y,z,theta,length,rise,width,base,tip){
  const dx=Math.cos(theta),dz=Math.sin(theta),index=xyz.length/3;
  for(let j=0;j<4;j++){
   const t=j/3,p=Math.sin(t*Math.PI),w=width*(p+.01),h=rise*t+width*.92*p;
   for(let k=-1;k<=1;k++)vertex(x+t*length*dx-k*dz*w,y+h-Math.abs(k)*w*.48,z+t*length*dz+k*dx*w,j>1?tip:base,k===0?1.09:.83);
   if(j)for(let k=0;k<2;k++){const a=index+3*j+k;quad(a,a+1,a-2,a-3);}
  }
 }
 function finish(parent,name){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(tri);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide});
  const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;o.castShadow=false;parent.add(o);return o;
 }
 return {ellipse,taper,turn,blade,finish};
}

function sprig(b,x,y,z,length,tint='#bbd05b'){
 const green='#3a7950';
 const n=Math.ceil(length*7);
 let a=[x,y,z];
 for(let j=1;j<=n;j++){
  const k=j/n,t=x+Math.sin(5*k)*.05;
  const end=[t,y-k*length,z+.04];
  b.taper(a,end,.016,.011,green,5);
  const sign=j%2?1:-1;
  b.blade(...end,sign*1.27+1.57,.23-k*.1,-.14,.085,green,j%3?tint:'#8fb54b');
  a=end;
 }
}
function spices(b,x,y,z,scale){
 const ink='#845029';
 b.taper([x,y,z],[x,y-.88*scale,z+.05],.022,.022,ink);
 for(let i=0;i<7;i++){
  const t=i*.105,s=(i%2?1:-1)*scale,px=x+Math.sin(i*4)*.046,py=y-(t+.11)*scale;
  const p=[px,py,z+.04],q=[px+s*.06,py-.095*scale,z+.09],r=[px+s*.155,py-.22*scale,z+.13],tip=[px+s*.124,py-.32*scale,z+.14];
  b.taper(p,q,.021,.04*scale,'#647e38');
  b.taper(q,r,.063*scale,.051*scale,i%2?'#ab3424':'#db4726',8);b.taper(r,tip,.053*scale,0,'#fa6434',8);
 }
}
function teapot(b,x,y,z,r){
 b.turn(x,y,z,[[0,.45*r,'#563426'],[r*.14,.74*r,'#c18d46'],[r*.57,r,'#337463'],[r*1.15,.79*r,'#509784'],[r*1.34,.5*r,'#eabe70'],[r*1.50,0,'#28605b']],14);
 b.ellipse(x,y+r*1.55,z,r*.145,r*.13,r*.145,'#ffcf67');
 b.taper([x+r*.5,y+r*.42,z],[x+r*1.16,y+r*.8,z],.31*r,.2*r,'#296052');
 b.taper([x+r*1.16,y+r*.8,z],[x+r*1.5,y+r*1.32,z],.2*r,.16*r,'#489486');
 for(let i=0;i<8;i++){
  const p=j=>[x-r*(.69+.59*Math.sin(j*Math.PI/8)),y+r*(.8-.46*Math.cos(j*Math.PI/8)),z];
  b.taper(p(i),p(i+1),.092*r,.092*r,'#b57a34');
 }
}
export function rangeInlay(T,range,work){
 const b=carving(T),gold='#d3924e';
 // Recessed metal plate with copper quarter arcs and punched rivets.
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const at=a=>[sx*(1.70-.36*Math.cos(a)),.558,sz*(1.25-.36*Math.sin(a))];
  for(let j=0;j<9;j++)b.taper(at(j*tau/36),at((j+1)*tau/36),.013,.013,gold,6);
  b.turn(1.58*sx,.551,1.12*sz,[[0,.054,'#543a2b'],[.022,.045,gold],[.032,.021,'#ffdc90'],[.032,0,'#cd955b']],10);
  for(const t of [.12,.28,.44])b.blade(1.66*sx,.566,1.21*sz,Math.atan2(-sz*(.07+t),-sx*(.60-t)),.22,.004,.027,'#955c31','#ffca7f');
 }
 for(const r of [1.17,1.204]){
  const p=i=>[r*Math.cos(tau*i/60),.557,r*Math.sin(tau*i/60)];
  for(let i=0;i<60;i++)b.taper(p(i),p(i+1),.011,.011,r>1.19?'#262626':'#ad894f',4);
 }
 const stove=b.finish(range,'foundry-inlay');
 const c=carving(T);
 spices(c,-1.15,2.18,-1.81,1.01);sprig(c,1.25,2.11,-1.73,.62);
 sprig(c,1.48,2.11,-1.72,1.1,'#83ab64');
 teapot(c,2.36,.05,1.18,.225);
 for(const sx of [-1,1])for(let j=0;j<6;j++){
  const x=sx*(1.56+.27*Math.cos(1.7*j)),z=-1.64+.14*Math.sin(1.7*j);
  c.blade(x,.061,z,j*.8,.23,.036,.063,'#315434','#7aa247');
  if(j<3)c.ellipse(x,.081,z+.06,.046,.05,.046,j%2?'#bc3b26':'#e8692e');
 }
 return [stove,c.finish(work,'herbs-and-teapot')];
}

export function innJoinery(T,parent,wz){
 const b=carving(T);
 for(const side of [-1,1]){
  const x=5+side*4.9;
  // Rounded copings and recessed string courses attached to the boundary.
  for(let j=0;j<6;j++){
   const z=1.68+j*2.12;
   b.taper([x,.4,z],[x,.4,z+2.1],.12,.12,'#82442b',8);
   b.taper([x,.49,z],[x,.49,z+2.1],.047,.047,'#d6a653',6);
   b.turn(x,.11,z,[[0,.19,'#462a21'],[.39,.175,'#89452c'],[.40,.2,'#ce8d4a'],[.48,.2,'#cc884d'],[.5,.14,'#673624'],[.6,.085,'#ecc679'],[.66,0,'#e9af4f']],8);
  }
  const post=5+side*1.6;
  sprig(b,post,3.14,1.84,1.08);sprig(b,post+side*.2,3.13,1.85,.64);
  spices(b,post+side*.36,2.77,1.88,.92);
  const c=5+side*2.72;
  for(let i=-1;i<=1;i++){
   const u=c+i*1.05;
   b.taper([u,.39,wz(.408)+.31],[u,.61,wz(.408)+.31],.026,.026,'#784323');
   b.ellipse(u,.55,wz(.408)+.36,.082,.05,.067,'#f0bd64');
  }
 }
 // Copper kettle on the pantry top, stacks of crocks, and a green bough
 // framing the existing beams. Nothing is placed on the navigation plane.
 teapot(b,1.54,2.06,1.79,.31);
 for(let i=0;i<28;i++){
  const x=.45+i*.34,y=3.17+.04*Math.cos(i);
  for(const j of [-1,1])b.blade(x,y,1.35,i*2.4+j*.8,.24,.08+.06*j,.104,'#3d7141',i%4?'#83a149':'#d6b83c');
  if(i%6===0)b.ellipse(x,y+.11,1.48,.067,.065,.065,'#d9572b');
 }
 const apron=wz(1.055)+1;
 for(const x of [1.8,8.2])for(const sign of [-1,1]){
  b.turn(x+1.14*sign,.43,apron,[[0,.121,'#553229'],[.026,.12,'#ab7144'],[.026,0,'#c38643']],8);
 }
 return b.finish(parent,'hearth-house-joinery');
}

// Soft-baked contact shadows and an inlaid thistle at the entrance.
// The floor spans 0..10, 1..14. This receiver has no gameplay hit box.
export function innFloor(T,parent){
 const a=document.createElement('canvas');a.width=512;a.height=672;
 const c=a.getContext('2d');c.scale(a.width/10,a.height/13);c.translate(0,-1);
 function soft(x,y,w,h,alpha){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,.22,0,0,1);
  g.addColorStop(0,'rgba(51,23,19,'+alpha+')');g.addColorStop(1,'rgba(57,31,18,0)');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 for(const x of [0,10]){
  soft(x,7.3,1.8,8.6,.46);
  soft(x,2,3.4,4,.4);
  soft(x,12.4,3,3,.36);
 }
 for(const x of [2.3,7.7])soft(x,4.89,2.45,.94,.64);
 soft(5,1.25,7.1,2.8,.55);
 soft(5,13.35,4.2,1.9,.36);
 c.lineWidth=.04;
 for(const z of [11.23,11.34]){
  c.strokeStyle='#562d207d';c.beginPath();c.moveTo(.32,z);c.lineTo(4.34,z);c.moveTo(5.66,z);c.lineTo(9.68,z);c.stroke();
 }
 c.translate(5,11.3);
 for(const r of [.52,.6]){
  c.strokeStyle='#6a32198a';c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
 }
 for(let i=0;i<8;i++){
  c.rotate(Math.PI/4);c.fillStyle=i%2?'#73432578':'#ffeeab87';
  c.beginPath();c.moveTo(0,-.45);c.lineTo(.087,-.23);c.lineTo(0,-.09);c.lineTo(-.087,-.23);c.fill();
 }
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;
 const geom=new T.PlaneGeometry(10,13);geom.rotateX(-Math.PI/2);
 const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
 mesh.position.set(5,.074,7.5);mesh.name='floor-light';mesh.renderOrder=-2;parent.add(mesh);
 return map;
}
