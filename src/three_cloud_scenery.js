import {makeArtRock,makeArtShrub,makeArtGrass,makeOrganicCanopy} from './three_y5d_landscape.js?v=hl8';
import {cloudLife} from './three_cloud_life.js?v=cb3-cloud02';
import {cloudBeds,cloudBanks} from './cloud_islands.js?v=cb3-cloud02';

// A harbour scene uses map X,Y and elevation H in metres. Convert depth
// only at the world boundary. The tops of all traversable surfaces are H=0.
export function cloudWorkshop(T,root,f,sine){
 const v=f.voyage,tower=v.tower,night=f.dangerCommitment;
 const resources=[],batches=new Map(),animators=[];
 const keep=a=>{resources.push(a);return a;};
 const dummy=new T.Object3D(),tau=2*Math.PI,seed=f.biome.encounterSeed;
 const rand=k=>((Math.imul(1+(k*371+seed)%10301,2654435761)>>>0)%10007)/10007;
 const geo={
  kernel:new T.SphereGeometry(1,5,3),bar:new T.BoxGeometry(1,1,1),pearl:new T.SphereGeometry(1,8,5),
  reed:new T.CylinderGeometry(.6,1,1,3,1,true),bud:new T.DodecahedronGeometry(1),stem:new T.CylinderGeometry(.89,1,1,8),taper:new T.CylinderGeometry(.28,1,1,10),
  gem:new T.OctahedronGeometry(1,0),band:new T.TorusGeometry(1,.073,4,20).rotateX(Math.PI/2),
  brim:new T.TorusGeometry(1,.035,5,28).rotateX(Math.PI/2),
  blade:makeArtGrass(T),rock:makeArtRock(T,1),strata:makeArtRock(T,2),
  shrub:makeArtShrub(T,1,'meadow'),canopy:makeOrganicCanopy(T,1,true,'garden')
 };
 for(const g of Object.values(geo))keep(g);
 const dry=keep(new T.MeshStandardMaterial({roughness:.92,metalness:.015})),
  foliage=keep(new T.MeshStandardMaterial({roughness:.9,vertexColors:true,side:T.DoubleSide})),
  light=keep(new T.MeshBasicMaterial({toneMapped:false})),
  wet=keep(new T.MeshStandardMaterial({roughness:.34,metalness:.17}));
 const brass='#d1974b',gold='#ffd77f',chalk='#ffe4a3',paper='#ffeac4',iron='#253747',
  wood='#71442d',bark='#4b3027',oak='#a66d3f',tile='#b84326',patina='#267971',navy='#246078';
 const colors=new Map();
 function shade(hex){if(!colors.has(hex))colors.set(hex,new T.Color(hex));return colors.get(hex);}
 function place(name,color,x,y,h,w,d,z,yaw=0,lean=0,roll=0,style='solid'){
  const key=name+':'+style;
  const g=geo[name];
  if(!batches.has(key))batches.set(key,{g,style,parts:[]});
  dummy.position.set(x,h,y/sine);dummy.scale.set(w,z,d/sine);
  dummy.rotation.set(lean,yaw,roll,'YXZ');dummy.updateMatrix();
  const part={matrix:dummy.matrix.clone(),tint:shade(color)};
  batches.get(key).parts.push(part);
  return part;
 }
 const bar=(...a)=>place('bar',...a);
 const ball=(...a)=>place(a[4]<.084?'kernel':'pearl',...a);
 const post=(color,x,y,h,w,t,...a)=>place('stem',color,x,y,h,w,w*sine,t,...a);
 function span(color,a,b,r,style){
  const start=new T.Vector3(a[0],a[2],a[1]/sine),end=new T.Vector3(b[0],b[2],b[1]/sine);
  const length=start.distanceTo(end),d=post(color,0,0,0,r,length,0,0,0,style);
  dummy.position.lerpVectors(start,end,.5);dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());dummy.updateMatrix();
  d.matrix.copy(dummy.matrix);
  return d;
 }
 const hoop=(color,x,y,h,w,d=w,mode='band',style)=>place(mode,color,x,y,h,w,d,w,0,0,0,style);
 // A point of light, bell or wheel can be animated independently without
 // creating individual meshes. Each moving batch uploads once per frame.
 function motion(part,pose){
  const source=part.matrix.clone();
  animators.push((clock,field,reduced,wind)=>pose(part,source,clock,field,reduced,wind));
 }
 const axis=new T.Vector3(0,0,1),turn=new T.Matrix4();
 function wheel(part,x,y,h,rate){
  const local=new T.Matrix4().makeTranslation(-x,-h,-y/sine).multiply(part.matrix);
  motion(part,(p,initial,t,s,reduced,wind)=>{
   turn.makeRotationAxis(axis,reduced?.33:.31+wind*rate*t);
   turn.setPosition(x,h,y/sine);p.matrix.multiplyMatrices(turn,local);
  });
 }
 function lit(part,read){
  const normal=part.tint;
  motion(part,(p,m,t,state)=>{p.tint=read(state)?shade('#ffe5a0'):normal;});
 }
 function finish(){
  cloudLife(T,f,sine,{place,post,bar,span,ball,hoop,rock,sprig,shade,moss,motion,lit,lamp,wheel,patch,rand});
  finishGround();
  const moving=[];
  for(const [key,{g,style,parts}] of batches){
   const mat=g.getAttribute('color')?foliage:style.includes('light')?light:style==='wet'?wet:dry;
   const mesh=keep(new T.InstancedMesh(g,mat,parts.length));
   mesh.name='windward-'+key;mesh.castShadow=style==='solid'||style==='motion';
   mesh.receiveShadow=style!=='sky';mesh.frustumCulled=false;
   for(const [i,p] of parts.entries()){mesh.setMatrixAt(i,p.matrix);mesh.setColorAt(i,p.tint);}
   if(style.startsWith('motion'))moving.push({mesh,parts});
   root.add(mesh);
  }
  return function update(t,s,reduced){
   const wind=s.voyage.wind*s.voyage.sign;
   for(const move of animators)move(reduced?0:t,s,reduced,wind);
   for(const {mesh,parts} of moving){
    for(let i=0;i<parts.length;i++){mesh.setMatrixAt(i,parts[i].matrix);mesh.setColorAt(i,parts[i].tint);}
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
   }
  };
 }
 function lamp(x,y,h,r=.12,roof=patina){
  post(brass,x,y,h,r,.06);
  post('#ffe49b',x,y,h+r*1.37,r*.83,r*2.46,0,0,0,'light');
  for(const sign of [-1,1])post(wood,x+r*sign,y,h+r*1.4,.018,2.65*r);
  place('taper',roof,x,y,h+3*r,r*1.45,r*1.33,1.2*r);
  ball(gold,x,y,h+3.72*r,.04,.04,.055);
 }
 function rock(x,y,h,r,k,c,sky=false){
  const stone=k%2?'rock':'strata';
  place(stone,c,x,y,h+.32*r,r,r*(.69+rand(k)*.23),(.69+rand(k+3)*.63)*r,rand(k+2)*tau,.09,-.09,sky?'sky':'solid');
 }
 function sprig(x,y,h,r,k,flower=false){
  const hues=['#578533','#94b52f','#acc64e','#598c47'];
  for(let i=0;i<4;i++){
   const a=i*2.4+k,u=r*(.23+rand(k+i)*.24);
   place('blade',hues[(k+i)%4],x+Math.cos(a)*u,y+Math.sin(a)*u,h+r*.55,r*.37,r*.46,r*(.87+rand(k+i+9)*.49),1.57-a,.33,0,'plant');
  }
  if(flower)for(let i=0;i<3;i++){
   const angle=k+i*2.4;
   ball(i===1?'#ec6b39':'#fff09e',x+Math.cos(angle)*r*.46,y+Math.sin(angle)*r*.41,h+(1.2+i*.12)*r,.050,.058,.065);
  }
 }
 function leaves(x,y,h,r,k,fruit=false){
  const green=k%2?'#d0e76a':'#a5e498';
  post(bark,x,y,h+r*.50,r*.105,r*1.08);
  for(const d of [-1,1])span(wood,[x,y,h+r*.42],[x+d*.38*r,y-.04,h+r*1.04],.049);
  place('canopy',green,x,y,h+r*.98,r*.9,r*.79,r*.75,k*.68);
  if(fruit)for(let i=0;i<8;i++){
   const a=i*2.4+k,dx=x+.56*r*Math.cos(a),dy=y+.48*r*Math.sin(a),dh=h+r*(1.12+rand(i+7*k)*.5);
   ball(i%3?'#f47924':'#f7b52c',dx,dy,dh,.105*r,.106*r,.128*r);
   place('blade','#477530',dx+.055,dy,dh+.13*r,.124,.10,.15,.32,.16,-.85,'plant');
  }
 }
 function sailMill(x,y,h,r,colour=tile){
  post(wood,x,y,h+.3*r,.54*r,.60*r);
  post('#e7cd98',x,y,h+.97*r,.47*r,1.18*r);
  for(const a of [-1,1]){
   bar(bark,x+a*.19*r,y+.358*r,h+1.08*r,.12*r,.076*r,.26*r,a*.25);
   bar(gold,x+a*.19*r,y+.39*r,h+1.08*r,.076*r,.055*r,.18*r,a*.25);
  }
  post(wood,x,y,h+1.48*r,.56*r,.11*r);
  place('taper',colour,x,y,h+1.82*r,.63*r,.54*r,.65*r);
  post(brass,x,y,h+2.15*r,.09*r,.25*r);
  const cy=y+r*.47,level=h+1.46*r;
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2;
   const paddle=(colour,offset,z,w,u)=>{
    const d=place('bar',colour,x+offset*r*Math.cos(a),cy+u,level+offset*r*Math.sin(a),w*r,.052,z*r,0,.05,a,'motion');
    wheel(d,x,cy,level,.94);
   };
   paddle(wood,.51,.066,1.06,.01);paddle(paper,.72,.215,.62,.049);
   paddle(colour,.96,.216,.084,.073);
  }
  ball(brass,x,cy+.133,level,.12*r,.08,.12*r);
 }
 function gong(x,y,h,r){
  for(const s of [-1,1])post(wood,x+s*r,y,h+.68*r,.060,.13+1.45*r);
  bar(brass,x,y,h+1.5*r,2.55*r,.126,.14);
  place('stem',brass,x,y,h+.82*r,.68*r,.66*r,.18,0,1.39,0);
  place('band',patina,x,y+.092,h+.80*r,.52*r,.51*r,.51*r,0,1.39,0);
  ball(gold,x,y+.104,h+.81*r,.23*r,.13,.23*r);
 }
 function crane(x,y,h,r){
  post(wood,x,y,h+.64*r,.108*r,1.32*r);
  post(brass,x,y,h+.29*r,.19*r,.3*r);
  span(wood,[x-.52*r,y,h+1.14*r],[x+.53*r,y,h+1.75*r],.078*r);
  span(oak,[x,y,h+.6*r],[x+.42*r,y,h+1.67*r],.046*r);
  span(bark,[x+.46*r,y,h+1.63*r],[x+.46*r,y,h+.89*r],.016*r);
  bar('#bc783b',x+.46*r,y,h+.70*r,.31*r,.24*r,.33*r);
  for(const s of [-1,1])bar(iron,x+(.46+s*.108)*r,y,h+.7*r,.035,.26*r,.34*r);
  ball(gold,x-.42*r,y,h+1.15*r,.15*r,.12*r,.16*r);
 }
 function nest(x,y,h,r,k){
  for(let j=0;j<13;j++){
   const a=j*tau/13;
   bar([bark,oak,wood][j%3],x+r*.38*Math.sin(a),y+r*.32*Math.cos(a),h+.05+r*.08*rand(k+j),.44*r,.089*r,.10*r,a,.19,j%2?.22:-.19);
  }
  for(const s of [-1,0,1]){
   ball(s?'#78cbca':chalk,x+s*.16*r,y+.06*s,h+.14*r,.127*r,.125*r,.19*r,0,.14,-s*.28);
   ball('#579d9c',x+s*.16*r,y+.06*s+.09*r,h+.232*r,.038*r,.035*r,.044*r);
  }
 }
 function mast(x,y,h,r,k){
  const d=k%2?1:-1;
  span(wood,[x,y,h],[x+.27*d*r,y,h+1.42*r],.065);
  bar(oak,x+.17*d*r,y,h+1.05*r,.87*r,.07,.08,0,.05,-d*.17);
  for(let i=0;i<6;i++){
   const a=i/6;
   bar(i%2?paper:'#b1a387',x+r*(a-.25),y+.08,h+r*(.87-.1*Math.sin(i)),.165*r,.057,.47*r,.18,.21,d*.12);
  }
 }
 function sheaf(x,y,h,k,dry=false){
  const a=k*1.317,straw=dry?'#b88e23':'#8ba132',top=dry?(k%2?'#ffb622':'#efa61c'):'#b8df52';
  const rise=(dry?.88:.51)+.29*rand(k+29);
  for(let i=0;i<4;i++){
   const lean=.16*Math.sin(i*1.56+a)+.17;
   place('blade',i%2?straw:'#809637',x+.083*Math.cos(i*1.4),y+.051*Math.sin(i*1.4),h+.19*rise,.106,.11,.51*rise,i*1.4,.11,lean,'plant');
  }
  for(let j=0;j<2;j++){
   const offset=j?.067:-.052;
   const stalk=place('reed',straw,x+offset,y,h+.22*rise,.016,.014,.49*rise,0,-.11,-.19,'motion');
   const seed=place('kernel',j?top:dry?'#ffde74':'#b0c342',x+.067+offset,y-.027,h+.49*rise,.054,.046,.165,.12,-.19,-.55,'motion');
   for(const part of [stalk,seed])motion(part,(p,m,t,s,reduced,wind)=>{
    p.matrix.copy(m);p.matrix.elements[12]+=wind*(part===seed?.046:.021)*(1+.54*Math.sin(t*3+x+2*y));
   });
  }
 }
 // Joined rice terraces follow a weathered bank profile. Slightly varying
 // the radius produces long bends at the spill walls, with reed beds recessed
 // below the turf. Consolidate all faces in a single coloured geometry.
 const ground=[],pigments=[];
 function tri(a,b,c,tint){
  const hue=shade(tint);
  for(const p of [a,b,c]){ground.push(p[0],p[2],p[1]/sine);pigments.push(hue.r,hue.g,hue.b);}
 }
 function patch(x,y,w,d,h,key,levels,cap){
  let prev;
  for(const [height,factor,col] of levels){
   const row=[];
   for(let j=0;j<24;j++){
    const angle=tau*j/24;
    const bump=t=>Math.sign(t)*Math.pow(Math.abs(t),.59);
    const u=bump(Math.cos(angle)),v=bump(Math.sin(angle));
    const ripple=(1+.026*Math.sin(angle*7+key)+.043*Math.cos(3*angle-key));
    row.push([x+w*.5*u*ripple*factor,y+d*.5*v*ripple*factor+.068*Math.sin(u*4+key),h+height]);
   }
   if(prev)for(let j=0;j<24;j++){
    const next=(j+1)%24;
    tri(prev[j],row[j],prev[next],col);tri(row[j],row[next],prev[next],col);
   }
   prev=row;
  }
  const z=h+levels.at(-1)[0];
  for(let j=0;j<24;j++)tri([x,y,z],prev[(j+1)%24],prev[j],cap);
 }
 function moss(x,y,h,r,key,flower=false){
  const c=key%2?'#6d9b44':'#82a339';
  for(let j=0;j<3;j++){
   const a=key+2.4*j;
   place('bud',j===2?'#496f39':c,x+.33*r*Math.cos(a),y+.36*r*Math.sin(a),h,r*.64,r*.62,r*(.37+rand(j+key)*.25),a,.11,0,'plant');
  }
  sprig(x+.09,y-.036,h+.13*r,r*.77,key,flower);
 }
 function pool(x,y,w,d,h,k,kind){
  const lotus=kind==='lotus';
  patch(x,y,w+.093,d+.08,h,k,[[-h-.03,1,'#634432'],[-.08,1.02,'#744624'],[-.044,1.03,'#ae7338'],
   [.033,1.017,'#607734'],[.071,.94,'#9fa637'],[.059,.85,'#b9bf4e'],
   [.038,.806,'#8a752d'],[.006,.78,'#156b5a']],lotus?'#258e86':'#489b8a');
  for(let j=0;j<Math.max(3,Math.round((w+d)*1.7));j++){
   const a=j*2.4+k,u=Math.cos(a),v=Math.sin(a);
   const px=x+Math.sign(u)*Math.pow(Math.abs(u),.58)*w*.49,py=y+Math.sign(v)*Math.pow(Math.abs(v),.58)*d*.49;
   if(j%3===0)moss(px,py,h+.035,.18,k+j);
   else place('bud',j%2?'#bcb56d':'#868851',px,py,h+.036,.132,.081,.11,a+.56,-.06,.14,'plant');
  }
 }
 function finishGround(){
  if(!ground.length)return;
  const g=keep(new T.BufferGeometry());
  g.setAttribute('position',new T.Float32BufferAttribute(ground,3));
  g.setAttribute('color',new T.Float32BufferAttribute(pigments,3));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,foliage);mesh.name='cloud-sluices';
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
 }
 function plantBed(b){
  const {x:x0,x2,y:y0,y2,kind,key:k,tiles}=b;
  const x=(x0+x2)/2,y=(y0+y2)/2,w=x2-x0,d=y2-y0;
  const rim=(h,col)=>{
   for(const n of [-1,1]){
    bar(col,x,y+n*(d/2-.094),h,w-.08,.11,.087);
    bar(col,x+n*(w/2-.094),y,h,.11,d-.14,.087);
   }
  };
  const pond=['lotus','paddy','reed'].includes(kind);
  if(pond){
   // Each terrace is a single flooded bed. Stone lips and arrow-leaved
   // plants run along its actual boundary, with gaps at the spillways.
   const high=f.zoneId==='terrace';
   const h=high?.105+.13*((k*7)%4):.09+.057*(k%3);
   pool(x,y,w,d,h,k,kind);
   const stage=high?[2,1,0,1,1,2,1,2,1,0,1,0,2][k]:k%3+1;
   for(const o of tiles){
    const a=o.x+.5,q=o.y+.5;
    if(kind==='paddy'){
     for(let i=0;i<(stage?4+(k%3):5);i++){
      const j=(o.x+o.y*41)*29+i;
      const xx=a+(rand(j)-.5)*.57;
      const yy=q+(rand(j+117)-.5)*.56+.058*Math.sin(xx*5+k);
      if(stage===0)sprig(xx,yy,h+.01,.12+.07*rand(j),j);
      else sheaf(xx,yy,h+.02,j,stage>=2);
     }
    }else if(kind==='lotus'){
     for(let i=0;i<5;i++)ball(i%2?'#8aac51':'#4e954b',a+.23*Math.cos(i*1.27),q+.23*Math.sin(i*1.27),h+.045,.18,.146,.035);
     for(let j=0;j<7;j++){
      const a0=j*tau/7;
      place('pearl',j%2?'#ff8586':'#ffcec0',a+.11*Math.cos(a0),q+.108*Math.sin(a0),h+.17,.084,.059,.19,Math.PI/2-a0,.74);
     }
     ball(gold,a,q,h+.20,.108,.1,.106);
    }else{
     for(let i=0;i<3;i++)sprig(a-.24+.21*i,q-.12+.106*Math.sin(k+i),h,.27+.12*rand(k+i),i+k);
     for(let i=0;i<3;i++)ball('#8cdb69',a-.29+.24*i,q+.24,h+.048,.13,.08,.059);
    }
    for(let j=0;j<2;j++)bar('#b4edce',a+.19*j,q+.27-j*.49,h+.024,.18,.018,.005);
   }
  }else if(kind==='orchard'){
   for(const [i,o] of tiles.entries()){
    const a=o.x+.5,q=o.y+.5;
    if((i+k)%3||tiles.length===1)leaves(a,q,0,.69+.35*rand(k+i),k+i,k%3!==2);
    else place('shrub','#ffcd82',a,q,.19,.57,.56,.64,k);
    sprig(a+.21,q+.19,0,.25,k+i,true);
   }
  }else if(['nest','rock','spire'].includes(kind)){
   for(const [i,o] of tiles.entries()){
    const a=o.x+.50,q=o.y+.5,r=.46+.22*rand(i+k);
    if(!night&&i===1&&k%2===0){leaves(a,q,0,.87,k);moss(a+.27,q+.21,0,.29,k,true);continue;}
    rock(a,q,.02,r,k+i,night?'#506580':'#888767');
    if(kind==='nest'&&!(i%2)&&k%3!==2)nest(a,q,.52,.72+.37*rand(k+i),k+i);
    else{
     rock(a-.24,q+.19,.04,.29,k+i+1,night?'#7899a4':'#707654');
     if(kind==='spire'||night&&i%2){
      for(let j=-1;j<=1;j++)place('gem',j?'#548fbe':'#89ede2',a+j*.16,q,.55-.12*Math.abs(j),.17,.18,.61,.21,.14,-j*.34);
     }else {moss(a+.29,q-.21,.07,.35,k+i);moss(a-.24,q+.29,.044,.28,k+1+i,true);}
    }
   }
  }else if(kind==='mill'){
   sailMill(x,y,0,w>1?1.11:.74,k%2?patina:tile);
   for(const o of tiles)sprig(o.x+.22,o.y+.77,0,.23,k,true);
  }else if(kind==='basket'){
   const h=.41;
   for(let i=0;i<4;i++)post(wood,x0+.14+(w-.28)*(i%2),y0+.16+(d-.32)*(i>>1),.2,.075,h);
   bar(oak,x,y,h,w-.1,d-.12,.10);rim(.50,wood);
   for(const o of tiles)for(let j=0;j<13;j++){
    const z=o.x*47+o.y*79+j;
    if(rand(z*61)>.86)continue;
    const sliced=(k+w+d)%3===1;
    ball(sliced?'#ffd059':j%3?'#e0642b':'#ffb543',o.x+.26+Math.cos(j*2.4)*.20+.32*rand(z),o.y+.23+Math.sin(j*2.4)*.18+.33*rand(z+1),.55,.092,.088,sliced?.029:.11);
   }
  }else if(kind==='wreck'){
   for(let j=0;j<5;j++){
    const offset=j*.16;
    bar(j%2?wood:oak,x,y-.36+offset,.22+.048*Math.abs(2-j),w-.18+rand(k+j)*.21,.16,.23,.09,.14,.15*Math.sin(k+j));
   }
   if(k%2)mast(x,y,.21,.87,k);
   else for(const o of tiles)rock(o.x+.46,o.y+.29,.09,.41,k,'#627284');
  }else if(kind==='port'||kind==='winch'||kind==='spindle'){
   if(kind==='winch'){crane(x,y,.26,Math.min(1.36,w*.94));post(iron,x,y,.125,.38,.26);return;}
   for(const [i,o] of tiles.entries()){
    const X=o.x+.43+rand(i+k)*.13,Y=o.y+.46+rand(i+k*47)*.15;
    if((i+k)%2){
     post(wood,X,Y,.30,.36,.60);
     for(let j=0;j<3;j++)hoop(j%2?wood:chalk,X,Y,.14+j*.155,.36,.30);
     post(bark,X,Y,.62,.35,.064);
     hoop(brass,X,Y,.66,.23,.19);
    }else{
     bar(oak,X,Y,.23,.73,.63,.46,.12);
     for(const sign of [-1,1])bar(iron,X+sign*.22,Y,.25,.07,.70,.49,.12);
     bar(wood,X,Y,.53,.79,.065,.061,.58);
    }
   }
  }else{
   for(const o of tiles){
    const a=o.x+.5,b=o.y+.5;
    post(iron,a,b,.23,.45,.46);post(brass,a,b,.48,.44,.08);
    lamp(a,b,.53,.16,k%2?navy:patina);
   }
  }
 }

 // A keeper's platform carries one lantern for every completed link.
 function turret(x,y,h,r,roof,litWhen){
  post('#32445b',x,y,h-r*.39,r*.56,r*1.96);
  post(wood,x,y,h+r*.48,r*.73,.15);
  const glass=post('#389897',x,y,h+r*.88,r*.43,.77*r,0,0,0,'motion-light');
  lit(glass,litWhen);
  for(let i=0;i<6;i++){
   const a=tau*i/6;
   post(iron,x+Math.cos(a)*r*.44,y+Math.sin(a)*r*.37,h+r*.88,.048,.79*r);
  }
  post(brass,x,y,h+r*1.26,r*.61,.086);
  place('taper',roof,x,y,h+r*1.56,r*.78,r*.63,.53*r);
  place('taper',brass,x,y,h+r*1.96,r*.17,r*.14,.45*r);
  ball(gold,x,y,h+2.22*r,.054,.05,.074);
 }
 function backdrop(){
  const W=f.worldW,H=f.worldH,rows=cloudBanks(f);
  // A halo of fractured strata underneath the high bank. Tapered, shaded
  // buttresses are rooted below the walk surface, never on the footpath.
  for(let j=0;j<H;j++){
   for(const side of [-1,1]){
    const x=rows[j][side===1?1:0],y=j+.5,c=night?'#475673':'#71674e';
    const k=j*2+(side===1?3:1);
    if(tower){
     post(iron,x-side*.34,y,-.98,.46,1.81,0,0,0,'sky');
     if(j%3===1)lamp(x-side*.061,y,.025,.106,navy);
    }else{
     place('strata',c,x-side*.34,y,-1.13,.94,.76,1.02+rand(k)*.42,.06,.09,.23*side,'sky');
     if(j%3===2||j%5===1){
      const left=x+side*.16;
      rock(left,y,-.32,.41,k,'#848b71');
      sprig(left,y,-.087,.21,k,j%2===0);
      if(!night&&j%3===2)place('shrub','#f0da89',left,y,-.03,.42,.39,.43,.11);
     }
    }
   }
  }
  const horizon=tower?'#8190bb':night?'#97adcd':'#e1f4fc';
  const haze=tower?'#48578e':night?'#6884ad':'#95c6db';
  // Successively smaller and bluer banks of cloud descend into the gulf.
  for(let i=0;i<16;i++){
   const x=(i%2?1:W-1)+(rand(i+13)-.5)*5,y=Math.floor(i/2)*3-4;
   const base=-2.8-rand(i+9)*2;
   for(let j=0;j<5;j++){
    const a=tau*j/5,r=.92+rand(i*7+j)*1.2;
    place('pearl',j===2?haze:horizon,x+Math.cos(a)*1.21,y+Math.sin(a),base-.18*j,r,r*.83,r*.56,0,0,0,'sky');
   }
  }
  for(let j=0;j<15;j++)place('pearl',horizon,j*1.36-3,-5.4+1.6*rand(j),-1.5-rand(j+4)*2,1.72,1.42,1.2,0,0,0,'sky');
  if(!tower&&f.worldW===15){
   // A pair of small charted outcrops frames the arrival. The low wind
   // station and trailing pennants remain visible on a narrow phone.
   for(const side of [-1,1]){
    const x=W*.5+side*4.56,y=H-(side===1?4.83:5.7),h=-1.7;
    place('strata','#517170',x,y,h-.91,1.42,1.31,1.47,-.06,-.07,.11,'sky');
    post(night?'#7b8896':'#84a64c',x,y,h,1.12,.19,0,0,0,'sky');
    if(!night&&side===1)sailMill(x,y,h+.04,.82,patina);
    else if(!night)leaves(x,y,h+.06,.94,3,true);
    else mast(x,y,h+.06,1.17,3);
   }
   const sign=f.zoneId==='terrace'?-1:1;
   const x=W*.5+sign*3.13,y=H-2.67;
   span(wood,[x,y,.01],[x+.14*sign,y-.3,1.18],.045);
   for(let j=0;j<4;j++){
    const dx=x+sign*(j+1)*.33,dy=y-.3-.14*j,h=1.18-.77*Math.sin(j*Math.PI/12);
    if(j===3)post(wood,dx,dy-.16,-.18,.059,1.53);
    span(bark,[dx-sign*.33,dy,h],[dx,dy-.14,1.18-.77*Math.sin((j+1)*Math.PI/12)],.017);
    place('taper',[tile,patina,gold][j%3],dx-.13*sign,dy-.11,h-.164,.125,.039,.25,0,.35,3.12,'solid');
   }
  }
  for(const side of [-1,1]){
   const x=side===-1?1:W-1;
   for(let i=0;i<3;i++){
    const y=i*(H*.39)+1+rand(i)*1.25,r=i===0?1.62:.65+.43*rand(i);
    const a=x-side*(i===2?1.15:.6),h=-3.21-.33*i;
    place('rock',night?'#526c8a':'#6f9086',a,y,h-r*.87,r,r*.88,r*1.16,0,0,0,'sky');
    post(night?'#7388a2':'#8aa768',a,y,h,.88*r,.22,0,0,0,'sky');
    if(tower)turret(a,y,h,.49*r,navy,()=>true);
    else if(!night&&i===0)sailMill(a,y,h,.63*r,side===1?patina:tile);
    else if(!night)leaves(a,y,h,.61*r,i);
    else for(let k=-1;k<=1;k++)place('gem',k?'#5a7c96':'#88adc7',a+.31*r*k,y,h+.35*r,.32*r,.32*r,r*(k?.65:.93),.06,0,-k*.29,'sky');
   }
  }
  // Counterweighted ropes at the southern landing span open air.
  for(const side of [-1,1]){
   for(const s of (tower?[]:[0,1])){
    const x=W*.5+side*(s?1.19:1.83),y=H-s*1.36-.2;
    post(bark,x,y,.19,.086,.47);post(oak,x,y,.44,.10,.087);
    if(s===0)lamp(x,y,.49,.113);
    const p=[x,y,.34],q=[x+side*.27,y+.83,.23];
    span(oak,p,q,.027);span(oak,q,[x+side*.55,y+1.64,.40],.027);
   }
  }
  for(let i=0;i<6&&!tower;i++){
   const w=2.66+(5-i)*.068;
   bar(i%2?'#995f30':'#b77b42',W*.5,H-1.06+i*.36,.008,w,.347,.045,(i%2?.013:-.012));
   for(const side of [-1,1])post(brass,W*.5+side*(w/2-.21),H-1.06+i*.36,.038,.036,.026);
  }
 }
 function wingLights(){
  const t=f.zoneId,roof=['#bf4a32','#24756d','#704981'][v.wing]||navy;
  for(const [i,x] of [2.7,5.5,8.3].entries()){
   const y=i===1?-1:-.51,h=i===1?.02:-.33;
   const predicate=s=>s.zoneId==='compass'?s.voyage.relays[i]===3:s.zoneId==='summit'?s.voyage.lit:s.voyage.held>i;
   turret(x,y,h,i===1?1.02:.69,roof,predicate);
   if(i)for(const z of [-.9,-.56])span(brass,[x-2.8,-.68,z],[x,-.68,z],.082);
  }
  for(const b of cloudBeds(f)){
   const x=(b.x2+b.x)*.5,y=(b.y2+b.y)*.5,w=b.x2-b.x,d=b.y2-b.y;
   if(['bell','gong','horn'].includes(t)){
    for(const o of b.tiles)post(iron,o.x+.5,o.y+.5,.15,.47,.32);
    if(t==='gong')gong(x,y,.31,.5);
    if(t==='bell'){
     span(wood,[x-.26,y,.34],[x-.26,y,1.09],.055);bar(brass,x,y,1.09,.74,.08,.069);
     place('taper',gold,x+.13,y,.84,.26,.24,.45);
     hoop(brass,x+.13,y,.62,.26,.24);ball(bark,x+.13,y,.57,.083,.08,.09);
    }
    if(t==='horn')for(const o of b.tiles)for(let i=-1;i<=1;i++){
     const H=.78-.14*i;
     post(brass,o.x+.5+i*.21,o.y+.5,.32+H*.5,.09,H);
     post(iron,o.x+.5+i*.21,o.y+.5,.32+H,.117,.055);
    }
   }else if(t==='loom'||t==='sieve'){
    const tint=t==='loom'?tile:navy;
    for(const side of [-1,1]){
     post(wood,x+side*(w/2-.12),y,.46,.079,.96);
     ball(brass,x+side*(w/2-.12),y,.94,.088,.088,.094);
    }
    for(let i=0;i<6;i++)bar(i%3?tint:chalk,x+(i/5-.5)*(w-.32),y,.48,(w-.28)/5,d*.29,.84,0,.27);
    bar(brass,x,y,.86,w,.118,.09);
   }else if(t==='coil'||t==='cistern'||t==='dew'){
    if(t==='cistern')plantBed({...b,kind:'lotus'});
   }else if(t==='summit'||t==='balcony'){
    turret(x,y,-.13,.62,roof,state=>state.voyage.lit||state.voyage.complete);
   }else plantBed(b);
  }
 }
 function isletLandmarks(){
  const id=f.zoneId,cx=f.worldW/2;
  for(const b of cloudBeds(f)){
   plantBed(b);
   for(const [j,o] of b.tiles.entries()){
    const k=o.x*31+o.y+7*j;
    for(const n of [-1,1]){
     const px=o.x+.5+n*(.33+.18*rand(k+3)),y=o.y+.5+(j%2?-.52:.52);
     if(k%3===0)moss(px,y,.018,.28,k+j,k%2===0);
     else sprig(px,y,.012,.18+.13*rand(k),4+k,n>0);
     if(k%2===0)rock(px+.08,y+.15,.009,.095,k+j,night?'#95aaab':'#d1b87a');
    }
   }
  }
  if(['canal','marsh','mill','terrace'].includes(id)){
   post('#62866a',cx-.95,-.47,-.51,.97,1.10);
   sailMill(cx-.95,-.49,.02,1.31,id==='canal'?patina:tile);
  }
  if(id==='marsh'||id==='orchard'||id==='terraceEnd'){
   for(let i=0;i<3;i++)leaves(cx+i*1.4-1.2,-.09,0,.96+i*.11,i,true);
   if(id==='terraceEnd')gong(cx+1.9,.11,0,.8);
  }
  if(['wharf','yard','crane'].includes(id)){
   for(const k of [-1,1])crane(cx+1.5*k,-.12,-.04,.93+k*.25);
   mast(cx,-.21,-.08,1.52,2);
  }
  if(['ribs','stern'].includes(id)){
   for(let i=0;i<7;i++)bar(i%2?wood:oak,cx+Math.cos(i)*.14,-.17-i*.22,.16+i*.064,3.7-i*.22,.23,.24,.075,.13,-.16);
   mast(cx-.5,-.59,.45,1.47,1);
  }
  if(['crown','roost','veil'].includes(id)){
   for(const sign of [-1,1])for(let i=0;i<4;i++){
    const x=cx+sign*(.93+i*.43);
    place('gem',i===2?'#94d5e0':'#466981',x,-.19,.16,.46,.58,1.7-i*.23,.1,.17,-sign*.24);
   }
   if(id!=='veil')nest(cx,-.18,.08,1.97,2);
  }
 }
 return {resources,keep,place,bar,span,ball,hoop,post,shade,motion,lit,lamp,finish,backdrop,
  compose:tower?wingLights:isletLandmarks};
}
