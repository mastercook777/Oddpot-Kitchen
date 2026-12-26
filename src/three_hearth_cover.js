// Authored in field coordinates. All static trunks, caps and crystals share
// a single vertex-coloured mesh per map, disposed with its terrain resources.
export function makeHearthCover(T,map,sine){
 const cells=(map.obstacles||[]).filter(o=>o.coverKind);
 if(!cells.length)return null;
 const positions=[],colors=[],palette=new Map();
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 let origin;
 function face(a,b,c,tint,gain=1){
  if(!palette.has(tint))palette.set(tint,new T.Color(tint));
  const col=palette.get(tint);
  for(const p of [a,b,c]){
   positions.push(p.x+origin.x,p.y,(p.z+origin.z)/sine);
   colors.push(col.r*gain,col.g*gain,col.b*gain);
  }
 }
 // Ring profiles allow bark, pith, shelf gills and cut mineral faces to
 // share geometry code while retaining large, readable bevels on mobile.
 function loft(a,b,n,profile,phase=0,rough=.05,aspect=1){
  const d=b.clone().sub(a).normalize();
  const u=(Math.abs(d.y)>.92?V(1,0,0):V(0,1,0)).cross(d).normalize();
  const v=d.clone().cross(u);
  let prev;
  for(const [h,r,col] of profile){
   const p=a.clone().lerp(b,h);
   const row=Array.from({length:n},(_,j)=>{
    const t=phase+j*2*Math.PI/n,m=r*(1+rough*Math.sin(3*t+.3));
    return p.clone().addScaledVector(u,Math.cos(t)*m).addScaledVector(v,Math.sin(t)*m*aspect);
   });
   for(let i=0;i<n;i++){
    const k=(i+1)%n,tone=.91+.10*Math.sin(i*2.71+phase);
    if(!prev){face(p,row[k],row[i],col,.73);continue;}
    face(prev[i],prev[k],row[k],col,tone);
    face(prev[i],row[k],row[i],col,tone);
   }
   prev=row;
  }
  const [h,,top]=profile.at(-1),p=a.clone().lerp(b,h);
  for(let i=0;i<n;i++)face(p,prev[i],prev[(i+1)%n],top,1.08);
 }
 function frond(x,h,z,a,length,width,col){
  const c=Math.cos(a),s=Math.sin(a);
  const p=V(x,h,z),tip=V(x+c*length,h+length*.64,z+s*length);
  const rib=p.clone().lerp(tip,.5);rib.y+=.07;
  const flank=k=>V(rib.x-s*width*k,rib.y-.055,rib.z+c*width*k);
  face(p,flank(1),rib,col);face(rib,flank(1),tip,col,1.05);
  face(p,rib,flank(-1),col,.73);face(rib,tip,flank(-1),col,.86);
 }
 function timber(o,seed){
  const glow=o.coverKind==='fungus',bark=glow?'#59404d':'#76452b',ridge=glow?'#745169':'#975839';
  const axisX=!!(o.joins&5),side=axisX?1:-1;
  const ends=axisX?[4,1]:[8,2];
  const curve=.086*Math.sin(seed*4);
  const logPoint=t=>axisX?V(t,.246+curve*t,curve):V(curve,.246+curve*t,t);
  const from=logPoint(o.joins&ends[0]?-.512:-.39),to=logPoint(o.joins&ends[1]?.512:.39);
  loft(from,to,10,[[0,.264,bark],[.12,.286,ridge],[.76,.251,bark],[1,.259,ridge]],.29,.075);
  for(const k of [-1,1]){
   const a=logPoint(k*.29),b=logPoint(k*.49);
   if(axisX)b.z+=k*.12;else b.x+=k*.12;
   b.y=.161;
   loft(a,b,7,[[0,.152,ridge],[1,.102,bark]],seed,.09);
  }
  for(const [i,k] of [-1,1].entries()){
   const end=i?to:from;
   const cut=logPoint(.462*k);cut.y+=.078;
   if(!(o.joins&ends[i]))loft(end,cut,10,
    [[0,.246,'#ad7143'],[.26,.22,'#edc385'],[.52,.161,'#cd9055'],[.74,.138,'#ecbb76'],[1,.071,'#bc774b']],.29,.045);
  }
  // A broken side branch follows the bend in an L-shaped trunk.
  if(axisX&&o.joins&10)loft(V(0,.28,0),V(0,.27,o.joins&2?.54:-.54),8,[[0,.245,bark],[1,.264,ridge]]);
  for(const k of [-1,1]){
   const a=logPoint(-.44),b=logPoint(.42),r=k===1?.123:-.142;
   if(axisX){a.z+=r;b.z+=r*.65;}else{a.x+=r;b.x+=r*.65;}
   a.y+=.19;b.y+=.204;
   const moss=glow?'#44716a':'#57703c';
   loft(a,b,6,[[0,.027,ridge],[.16,.057,ridge],[.52,.081,moss],[.75,.070,moss],[1,.032,ridge]],.23,.12,.82);
  }
  const x=.13*Math.cos(seed)*side,z=.05;
  loft(V(x,.413,z),V(x+.14*side,.746+curve,z-.135),7,[[0,.106,bark],[.95,.077,ridge],[1,.065,'#e5ac66']],seed);
  for(let i=0;i<8;i++)frond(x,.48,z,seed+i*.786,.24+(i%2)*.066,.078,glow?'#75bea3':i%2?'#78af3f':'#669847');
  for(let j=0;j<(glow?4:2);j++){
   const a=j*1.99+seed,r=(glow?.16:.076)*(1-j*.105),height=(glow?.83:.42)-j*.07;
   const xx=Math.sin(a)*.26,zz=Math.cos(a)*.26;
   loft(V(xx*.8,.28,zz*.8),V(xx,height,zz),6,[[0,.054,'#d1a676'],[1,.033,'#f7dbac']],a);
   const cap=glow?(j%2?'#8874cf':'#b083d9'):'#de7538';
   loft(V(xx,height-.07,zz),V(xx,height+.064,zz),9,
    [[0,r*.37,'#473454'],[.26,r*.97,glow?'#6effdb':'#f0ba61'],[.51,r,glow?'#b2fff0':'#fdd797'],[.88,r*.72,cap],[1,r*.38,glow?'#e7c6ff':'#ffb262']],a,.064);
  }
 }
 function mineral(o,seed){
  const hot=o.coverKind==='cinder',base=hot?'#382e3a':'#597376',shelf=hot?'#684240':'#a38265',rim=hot?'#874b36':'#e2bd89';
  const vein=hot?'#ffac33':'#a5f8ea',top=hot?'#ffdc79':'#f6ffed';
  loft(V(0,-.025,0),V(.025,.28,0),8,
   [[0,.432,base],[.29,.45,base],[.40,.42,rim],[.72,.411,shelf],[.83,.365,rim],[1,.33,shelf]],.39,.048);
  for(const [dx,dz,bit] of [[1,0,1],[0,1,2]])if(o.joins&bit){
   loft(V(dx*.50,-.01,dz*.50),V(dx*.50,.28,dz*.50),7,
    [[0,.256,base],[.52,.252,shelf],[.63,.241,vein],[1,.20,rim]],seed);
  }
  for(let j=0;j<6;j++){
   const a=seed+j*1.257,x=j?.22*Math.cos(a):0,z=j?.22*Math.sin(a):0;
   const r=j===0?.167:.09+.035*(j%2),h=j===0?.91:.49+.13*Math.sin(seed*2+j*2.43);
   const tint=hot?(j%2?'#483e4c':'#674553'):(j%2?'#41b8c8':'#65dfca');
   loft(V(x,.19,z),V(x*1.33,h,z*1.33),6,hot?
    [[0,r*1.18,base],[.27,r*1.08,shelf],[.4,r,vein],[.85,r,tint],[.93,r*.82,rim],[1,r*.78,base]]:
    [[0,r*1.1,'#306f86'],[.24,r*1.04,'#429aaf'],[.76,r,tint],[.94,r*.36,vein],[1,.011,top]],a,.035);
  }
  if(hot)for(const k of [-1,1])loft(V(.17*k,.23,.14),V(.22*k,.71,.21),5,[[0,.067,rim],[.66,.053,'#ff762c'],[1,.012,top]],seed);
 }
 for(const o of cells){
  origin=V(o.x+.5,0,o.y+.5);
  const seed=o.x*1.347+o.y*2.78;
  if(['fungus','timber'].includes(o.coverKind))timber(o,seed);
  else mineral(o,seed);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide}));
 mesh.name='hearth-cover-'+map.biome.hearthCover;
 mesh.receiveShadow=mesh.castShadow=true;
 return mesh;
}
