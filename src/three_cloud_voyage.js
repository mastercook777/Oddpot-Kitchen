import {portSurface} from './cloud_navigation.js?v=cb3-cloud02';
import {coastOutline,cloudBanks} from './cloud_islands.js?v=cb3-cloud02';
import {cloudWorkshop} from './three_cloud_scenery.js?v=cb3-cloud02';

// Faceted bands taper beneath a single continuous, playable contour. Tangent
// highlights, strata and weathering all follow the same silhouette.
function raisedShore(T,parent,f,sine,workshop){
 const {keep}=workshop,w=f.worldW,h=f.worldH,v=f.voyage;
 const contour=coastOutline(cloudBanks(f));
 const shape=new T.Shape(contour.map(([x,y])=>new T.Vector2(x,-y/sine)));
 const top=keep(new T.ShapeGeometry(shape));
 const pos=top.getAttribute('position'),uv=top.getAttribute('uv');
 for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/w,1+pos.getY(i)*sine/h);
 top.rotateX(-Math.PI/2);
 const canvas=globalThis.document?.createElement?.('canvas');
 let map=null;
 if(canvas){
  canvas.width=w*60;canvas.height=h*60;
  const c=canvas.getContext('2d');c.scale(60,60);portSurface(c,f);
  map=keep(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;
 }
 const mat=keep(new T.MeshStandardMaterial({map,roughness:.91}));
 const floor=new T.Mesh(top,mat);floor.name='cloud-cliff-top';
 floor.receiveShadow=true;parent.add(floor);
 const xyz=[],cols=[],indices=[];
 const profile=v.tower?[[.998,-.015,'#c48241'],[1,-.09,'#f0bc5b'],[.99,-.17,'#704638'],[.985,-.38,'#294054'],
   [1,-.49,'#ad7847'],[.98,-.58,'#805335'],[.96,-1.74,'#1d2a48'],[.72,-3.95,'#273e60']]:
  [[1,-.003,'#bdad59'],[1.012,-.09,'#88a04c'],[1.006,-.28,'#47663a'],[.981,-.37,'#80603d'],
   [.985,-.62,'#c79155'],[.954,-.94,'#865e45'],[.88,-2.13,'#515465'],[.52,-4.12,'#314766']];
 for(const [j,[r,z,col]] of profile.entries()){
  const tint=new T.Color(col);
  for(const [k,[x,y]] of contour.entries()){
   const a=k+j*contour.length,b=(k+1)%contour.length+j*contour.length;
   const depth=v.tower?z:z*(1+.21*Math.sin(k*.73));
   xyz.push(w/2+(x-w/2)*r,depth,(h/2+(y-h/2)*r)/sine);
   const mul=.94+.06*Math.cos(.8*k);
   cols.push(tint.r*mul,tint.g*mul,tint.b*mul);
   if(j)indices.push(a-contour.length,b-contour.length,a,a,b-contour.length,b);
  }
 }
 const wall=keep(new T.BufferGeometry());
 wall.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 wall.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 wall.setIndex(indices);wall.computeVertexNormals();
 const side=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide,flatShading:true}));
 const shell=new T.Mesh(wall,side);shell.name='cloud-cliff-bands';shell.receiveShadow=true;parent.add(shell);
}
function buildBearings(T,f,sine,w){
 const {post,hoop,bar,ball,place,motion,span,lit}=w;
 const v=f.voyage,gold='#e5a343',ink='#203a47',sea='#0a8190',cyan='#9bffeb';
 for(const [i,p] of v.levers.entries()){
  const x=p.x,y=p.y,vanes=p.label==='转帆'||p.label==='收帆';
  post(ink,x,y,.012,.63,.044);
  post(sea,x,y,.037,.53,.044);
  hoop(gold,x,y,.063,.54,.50);
  const light=hoop('#85efe1',x,y,.068,.43,.40,'brim','motion-light');
  lit(light,s=>s.voyage.levers[i]?.role==='done');
  const u=x-.43,q=y-.33;
  post('#703f2e',u,q,.48,.042,.96);
  ball(gold,u,q,.998,.081,.064,.077);
  if(vanes){
   for(let j=0;j<5;j++){
    const part=bar(j===4?'#ffaf3f':j===0?'#166a86':'#84efe8',u,q,.66,.15,.06,.44-j*.057,0,0,0,'motion');
    motion(part,(d,m,t,s,still,wind)=>{
     const furl=p.label==='收帆'&&s.voyage.levers[i].role==='done';
     d.matrix.copy(m);d.matrix.elements[12]+=wind*(j+.6)*(furl?.024:.125);
     d.matrix.elements[13]+=.044*Math.sin(t*4+.45*j);
     d.matrix.elements[14]+=.067*Math.sin(t*3+j*.81);
     if(furl)d.matrix.elements[0]*=.26;
    });
   }
  }else{
   const gem=place('gem',p.role==='lock'?'#808499':'#67e2d2',u,q,.73,.157,.142,.275,0,0,0,'motion-light');
   lit(gem,s=>s.voyage.levers[i]?.role==='done'||s.voyage.levers[i]?.role==='gate');
   for(const sign of [-1,1])span(gold,[u,q,.42],[u+sign*.16,q,.67],.034);
  }
  if(v.tower&&!['折返','转帆'].includes(p.label)){
   const beam=span(cyan,[x,y,.046],[5.5,6.5,.046],.03,'motion-light');
   motion(beam,(a,m,t,state)=>{
    const pad=state.voyage.levers[i];
    a.matrix.copy(m);
    if(!pad||pad.role!=='done'&&!(pad.role==='gate'&&state.voyage.complete))a.matrix.elements[13]=-1;
   });
  }
 }
 if(!v.tower)return;
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6,r=j%3?1.26:1.09;
  place('gem',j%3?'#c5864b':'#fedf7d',5.5+Math.sin(a)*r,6.5+Math.cos(a)*r,.03,.112,j%3?.20:.42,.024,a);
 }
 // The lens opens in response to the two real sails, then ignites at victory.
 if(f.zoneId==='summit')for(let j=0;j<10;j++){
  const a=j*Math.PI/5;
  const part=place('gem','#71f8ed',5.5,5.5,.12,.094,.084,.23,0,0,0,'motion-light');
  motion(part,(d,m,t,s)=>{
   const on=s.voyage.shield,lit=s.voyage.lit,h=on?.38:lit?.57:0;
   const angle=a+t*.66;
   d.matrix.copy(m);
   d.matrix.elements[12]+=1.18*Math.cos(angle);
   d.matrix.elements[14]+=1.18*Math.sin(angle)/sine;
   d.matrix.elements[13]=h?h+.2*Math.sin(t*2+a):-.58;
   d.tint=w.shade(lit?'#ffe28c':on===2?'#ffd9b7':'#69f3ec');
  });
 }
}

export function portDeckModel(T,parent,f,sine){
 const w=cloudWorkshop(T,parent,f,sine),v=f.voyage;
 raisedShore(T,parent,f,sine,w);
 w.backdrop();w.compose();buildBearings(T,f,sine,w);
 const lighting=v.tower?{key:2.21,bounce:1.92,sky:'#364570',light:'#ffdaae'}:
  f.dangerCommitment?{key:2.36,bounce:1.91,sky:'#7991b3',light:'#ffe1ca'}:
  {key:2.84,bounce:2.04,sky:'#94c7e3',light:'#ffe6b2'};
 return {resources:w.resources,lighting,update:w.finish()};
}
