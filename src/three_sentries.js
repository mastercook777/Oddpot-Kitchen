// The seven crews of the abandoned transfer station. Local +Z is forward.
// Parts on a common joint are baked into one vertex-colour mesh. All geometry
// and materials belong to the actor pool, including the moving eyes and plume.
import {paintSentrySignals} from './field_sentries.js?v=cb3-art37';
const TAU=Math.PI*2;
const ink='#292031',shade='#442a2d',cream='#fff1cc',clay='#dfa365',copper='#bb5626',
 bronze='#874123',gold='#f6ad45',glint='#ffe2a0',red='#bc3923',scarlet='#eb5128',
 teal='#167571',patina='#114b50',aqua='#64d3be',sky='#83efff',violet='#434484';
function ware(T){
 const positions=[],normals=[],colors=[],indices=[];
 function add(g,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
  const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
  g.scale(sx,sy,sz);g.applyQuaternion(q);g.translate(x,y,z);
  const {position:p,normal:n}=g.attributes,col=new T.Color(c);
  const base=positions.length/3;
  for(let i=0;i<g.index.count;i++)indices.push(g.index.getX(i)+base);
  for(let j=0;j<p.count;j++){
   positions.push(p.getX(j),p.getY(j),p.getZ(j));
   normals.push(n.getX(j),n.getY(j),n.getZ(j));
   colors.push(col.r,col.g,col.b);
  }
  g.dispose();
 }
 return {
  bean:(c,...v)=>add(new T.SphereGeometry(1,10,7),c,...v),
  bead:(c,...v)=>add(new T.SphereGeometry(1,7,4),c,...v),
  ring:(c,x,y,z,r,t,rx=0,ry=0,rz=0)=>add(new T.TorusGeometry(r,t,5,14),c,x,y,z,1,1,1,rx,ry,rz),
  drum:(c,x,y,z,r,base,h,rx=0,ry=0,rz=0)=>add(new T.CylinderGeometry(r,base,h,12,1),c,x,y,z,1,1,1,rx,ry,rz),
  tile:(c,...v)=>add(new T.BoxGeometry(1,1,1),c,...v),
  finish:()=>{
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setIndex(indices);g.computeBoundingSphere();return g;
  }
 };
}
const sides=[-1,1];
function lens(b,x,y,z,c,size){
 b.bead(ink,x,y,z,size,size*.96,size*.67);
 b.ring(gold,x,y,z+.017,size,.014);
 b.bead(c,x,y+.005,z+.023,size*.70,size*.72,size*.64);
 b.bead(cream,x-.012,y+.026,z+size*.86,.013,.015,.012);
}
function cap(b,col,y,r){
 b.drum(bronze,0,y,0,r,r,.055);
 b.ring(gold,0,y+.017,0,r,.016,1.571);
 b.drum(col,0,y+.083,0,r*.53,r,.135);
 b.drum(glint,0,y+.15,0,r*.47,r*.57,.024);
}
function studs(b,y,r,n,c){
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  b.bead(c,Math.cos(a)*r,y,Math.sin(a)*r,.024,.022,.024);
 }
}
function clayGuard(b,arms){
 // Terracotta patrol in a glazed kettle helmet, shield and red pennant.
 b.drum(teal,0,.29,0,.178,.226,.24);
 b.drum(gold,0,.19,0,.226,.231,.037);
 b.bean(cream,0,.536,0,.298,.255,.265);
 b.bean(ink,0,.517,.148,.235,.136,.146,-.26);
 for(const s of sides){
  b.bead('#ffbc4d',s*.089,.534,.279,.035,.059,.023,-.3);
  b.bead(cream,s*.083,.557,.293,.013,.018,.01);
  b.drum(bronze,.279*s,.527,0,.072,.072,.063,0,0,1.57);
  b.bead(gold,.31*s,.527,0,.022,.05,.05);
 }
 cap(b,teal,.657,.30);
 b.drum(gold,0,.854,0,.031,.052,.1);
 b.bead(scarlet,.016,.93,-.038,.062,.091,.074,-.65);
 b.bean(red,.029,.941,-.131,.046,.056,.099,.44);
 arms[0].drum(cream,0,-.06,0,.067,.084,.162);
 arms[0].bead(bronze,0,-.13,.025,.072,.092,.07);
 arms[0].drum(gold,0,-.064,.093,.021,.021,.38);
 arms[0].bead(copper,0,.133,.088,.069,.083,.073);
 arms[0].ring(glint,0,.148,.091,.062,.012,1.57);
 arms[1].bean(teal,-.065,-.09,.127,.149,.193,.06);
 arms[1].ring(gold,-.065,-.094,.162,.126,.02);
 arms[1].tile(glint,-.065,-.09,.19,.081,.081,.021,0,0,.785);
}
function tideBell(b,arms){
 // Hollow glass bell with scalloped fringe and drifting glass drops.
 b.bean(teal,0,.619,0,.332,.276,.332);
 b.bean(aqua,0,.656,.01,.323,.257,.323);
 b.bean(patina,0,.607,.192,.226,.135,.148,-.31);
 for(const s of sides)b.bead('#fffbc1',s*.079,.646,.322,.032,.048,.023,-.31);
 for(let i=0;i<9;i++){
  const a=i*TAU/9;
  b.bead(i%3?sky:'#e1fff0',Math.sin(a)*.27,.481,Math.cos(a)*.27,.097,.085,.097);
 }
 b.ring(gold,0,.505,0,.34,.015,1.571);
 b.ring(cream,0,.835,0,.213,.022,1.571);
 b.drum(teal,0,.925,0,.062,.148,.083);
 b.ring(gold,0,.969,0,.063,.016,1.57);
 b.bead(cream,-.145,.779,.248,.049,.027,.021,-.44,0,-.45);
 for(const i of [0,1])for(const j of [-1,0,1]){
  const h=j===0?.30:.22,s=i?1:-1,x=j===0?-.064*s:.024*s;
  arms[i].drum(teal,x,-h/2,j*.125,.024,.014,h);
  arms[i].bead(j===0?glint:sky,x,-h,j*.125,.047,.066,.047);
 }
}
function freight(b,arms){
 // Walking cargo press with two stone knuckles and a pair of counterweights.
 b.tile('#575751',0,.404,0,.447,.435,.383);
 b.tile(bronze,0,.222,0,.469,.079,.406);
 b.tile('#b3935e',0,.498,0,.48,.213,.436);
 b.tile(ink,0,.492,.218,.419,.153,.041);
 b.tile('#485f58',0,.622,0,.469,.073,.429);
 b.tile('#a8ae75',0,.674,0,.419,.064,.385);
 b.tile(gold,0,.715,0,.16,.026,.16,0,.785);
 lens(b,0,.506,.246,'#ff9231',.081);
 for(const s of sides){
  b.tile(gold,.172*s,.689,0,.052,.068,.423);
  b.bead(patina,.147*s,.294,.204,.052,.062,.029);
  b.tile(copper,.131*s,.454,-.215,.096,.399,.038);
 }
 arms.forEach(a=>{
  a.tile('#646957',0,-.02,0,.157,.238,.364);
  a.tile('#c6b881',0,.111,0,.15,.051,.36);
  a.tile(gold,0,-.111,0,.177,.071,.37);
  a.tile(ink,0,-.188,0,.157,.109,.294);
  a.ring(gold,0,0,.183,.044,.012);
 });
}
function scarab(b,arms){
 b.bean(ink,0,.195,0,.268,.156,.29);
 b.bean(violet,0,.334,-.041,.283,.209,.274);
 for(const s of sides){
  b.bean('#5667a7',s*.121,.353,-.076,.149,.194,.224,0,0,s*.25);
  b.bead('#87c6e4',s*.155,.511,-.029,.052,.028,.093);
  b.ring(gold,s*.246,.365,-.031,.075,.017,0,1.57);
  b.bead('#c8fff1',s*.081,.313,.229,.039,.048,.032);
 }
 b.bean(ink,0,.295,.169,.19,.107,.08);
 b.bean(gold,0,.454,-.073,.031,.11,.241);
 b.bead('#ffe58d',0,.538,-.002,.05,.047,.062);
 for(const [i,s] of sides.entries()){
  const a=arms[i];
  a.drum(i?scarlet:aqua,0,.062,.042,.053,.071,.244,.205,0,-s*.17);
  a.drum(cream,.02*s,.187,.066,.054,.055,.072,.205,0,-s*.17);
  a.bead(copper,0,-.035,.02,.079,.074,.09);
 }
 b.bean(gold,0,.204,.245,.203,.054,.039);
}
function ember(b,arms){
 b.bean(ink,0,.351,0,.312,.29,.297);
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  b.bead(i%2?'#493041':'#5f3b42',Math.sin(a)*.162,.429,Math.cos(a)*.154,.138,.149,.124);
 }
 b.bean('#302034',0,.339,.211,.222,.17,.107,-.18);
 for(const s of sides){
  b.bead('#ffbc29',s*.083,.368,.314,.046,.053,.028);
  b.bead('#fffbae',s*.075,.375,.33,.02,.036,.02);
 }
 b.drum(copper,0,.552,0,.201,.24,.09);
 b.ring(gold,0,.591,0,.205,.017,1.57);
 for(const [i,a] of arms.entries()){
  a.bean(scarlet,0,.058,0,.121,.171,.124);
  a.drum('#ff7420',0,.204,0,.012,.103,.266,-.3,0,i?.31:-.33);
  a.bead('#ffda39',0,.142,.079,.068,.116,.062);
 }
}
function foreman(b,arms){
 b.drum(red,0,.517,0,.304,.221,.604);
 b.drum(bronze,0,.283,0,.299,.286,.116);
 b.ring(gold,0,.338,0,.291,.027,1.57);
 b.drum(ink,0,.475,0,.303,.286,.211);
 for(let i=-2;i<=2;i++)b.tile('#ff9e23',i*.071,.469,.294-Math.abs(i)*.014,.037,.131,.018,0,i*.235);
 b.bean(scarlet,0,.754,0,.352,.305,.327);
 b.bean(ink,0,.739,.204,.298,.121,.143,-.25);
 for(const s of sides){
  lens(b,.132*s,.765,.348,'#ffac18',.089);
  b.bean(gold,.134*s,.845,.371,.147,.047,.04,0,0,.34*s);
  b.drum(bronze,.197*s,1.063,-.072,.071,.104,.24,0,0,-.24*s);
  b.drum(gold,.224*s,1.16,-.072,.083,.08,.065,0,0,-.24*s);
  b.bead(ink,.228*s,1.193,-.072,.051,.01,.052);
 }
 cap(b,red,.868,.326);
 b.ring(gold,0,1.102,0,.108,.031);
 studs(b,.86,.34,12,glint);
 for(const a of arms){
  a.drum(bronze,0,-.07,0,.052,.05,.214);
  a.drum(ink,0,-.144,0,.092,.081,.203,1.57);
  a.drum(copper,0,-.144,.114,.094,.096,.08,1.57);
  a.drum(gold,0,-.144,.156,.068,.072,.031,1.57);
  a.bead(red,0,-.144,.166,.038,.039,.036);
  a.bead(gold,0,.035,0,.086,.073,.085);
 }
}
function pump(b,arms){
 b.bean(patina,0,.594,0,.288,.433,.298);
 b.bean(aqua,0,.537,.087,.25,.327,.242);
 b.bean(teal,0,.79,0,.316,.265,.317);
 b.bean(patina,0,.799,.195,.244,.152,.15,-.38);
 for(const s of sides){
  b.bead(cream,.094*s,.824,.341,.038,.061,.031);
  b.bead(glint,.217*s,.752,.23,.044,.039,.044);
  b.bean(sky,.114*s,.989,.058,.053,.151,.068,0,0,-s*.37);
 }
 b.ring(gold,0,.559,0,.30,.023,1.571);
 b.ring(glint,0,.511,0,.308,.014,1.571);
 for(let i=-3;i<=3;i++){
  const a=i*.337;
  b.bean(i%2?'#2a86a6':'#459dc5',.372*Math.sin(a),.84+.263*Math.cos(a),-.164,
   .078,.235,.06,.18,0,-a);
  b.bead(gold,.531*Math.sin(a),.85+.421*Math.cos(a),-.134,.033,.033,.033);
 }
 lens(b,0,.399,.304,sky,.099);
 for(const a of arms){
  a.bean(teal,0,-.033,0,.098,.222,.114,.22);
  a.ring(gold,0,-.164,-.03,.071,.018,1.57);
  a.bead(sky,0,-.211,-.041,.055,.104,.054);
 }
}
const plans={
 clay:[clayGuard,.27,.434,.094],jelly:[tideBell,.154,.48,0],porter:[freight,.311,.396,0],
 scarab:[scarab,.163,.251,.196],coal:[ember,.088,.584,0],foreman:[foreman,.379,.597,.04],tide:[pump,.33,.646,0]
};
// Keep the warning on the paving and below legs, gear and wall silhouettes.
// Each guard owns at most one small dynamic stamp. It is allocated on demand,
// rendered only during the telegraph and released with the room's material.
function floorSignal(T,parent,sine,array,materials){
 let plate,stamp,ctx,last;
 const side=10.4,res=384;
 const project=(x,y)=>({x,y});
 return (e,f,still)=>{
  const a=e.order||e.drive||e.strike;
  if(!a||e.hp<=0||(e.strike&&a.shape==='fan')){
   if(plate)plate.visible=false;
   last=null;
   return;
  }
  if(!plate){
   if(typeof document==='undefined')return;
   const surface=document.createElement('canvas');
   surface.width=surface.height=res;
   ctx=surface.getContext('2d');
   stamp=new T.CanvasTexture(surface);stamp.colorSpace=T.SRGBColorSpace;
   stamp.generateMipmaps=false;stamp.minFilter=T.LinearFilter;
   const mesh=new T.PlaneGeometry(side,side/sine);
   const mat=new T.MeshBasicMaterial({map:stamp,transparent:true,depthWrite:false,toneMapped:false,alphaTest:.005});
   mat.addEventListener('dispose',()=>stamp.dispose());
   plate=new T.Mesh(mesh,mat);plate.name='inlaid-attack';plate.rotation.x=-Math.PI/2;plate.renderOrder=3;
   materials.push(mat);array.push(mesh);parent.add(plate);
  }
  plate.visible=true;
  plate.position.set(a.origin.x-e.x,.077-parent.position.y,(a.origin.y-e.y)/sine);
  const mark=Math.round((e.order?e.warning:e.strike?e.strike.ttl:-1)*23);
  if(last===mark)return;
  last=mark;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,res,res);
  ctx.translate(res/2,res/2);ctx.scale(res/side,res/side);ctx.translate(-a.origin.x,-a.origin.y);
  paintSentrySignals(ctx,{enemies:[e]},project,still);
  stamp.needsUpdate=true;
 };
}
// The shield, antlers and tongs can reach beyond the collision disc. Test
// their posed silhouette only at nearby edges. Shift the stance first, and
// tuck the tools in only when there is no room on the opposite side either.
// Neither the world-space floor mark nor the simulation position moves.
function braceNearWall(T,frame,f,e,sine){
 const limit=e.isBoss?.76:.62;
 const walls=[];
 frame.position.set(0,0,0);
 for(const o of f.obstacles||[]){
  const dx=e.x-o.x-.5,dy=e.y-o.y-.5;
  if(Math.abs(dx)>=.5+limit||Math.abs(dy)>=.5+limit*sine)continue;
  const x=Math.sign(dx)*Math.max(0,Math.abs(dx)-.5);
  const z=Math.sign(dy)*Math.max(0,Math.abs(dy)-.5)/sine;
  const d=Math.hypot(x,z);
  if(d>.01&&d<limit)walls.push({x:x/d,z:z/d,d:d-.004,extent:0});
 }
 if(!walls.length)return;
 frame.updateMatrix();
 const m=new T.Matrix4(),tmp=new T.Matrix4();
 frame.children.forEach(child=>{
  child.updateMatrix();
  m.multiplyMatrices(frame.matrix,child.matrix);
  for(const tool of child.isMesh?[child]:child.children){
   if(tool!==child)tool.updateMatrix();
   const a=tool===child?m.elements:tmp.multiplyMatrices(m,tool.matrix).elements;
   const v=tool.geometry.attributes.position.array;
   for(let i=0;i<v.length;i+=3){
    const x=a[0]*v[i]+a[4]*v[i+1]+a[8]*v[i+2]+a[12];
    const z=a[2]*v[i]+a[6]*v[i+1]+a[10]*v[i+2]+a[14];
    for(const w of walls)w.extent=Math.max(w.extent,-x*w.x-z*w.z);
   }
  }
 });
 const p=frame.position;
 for(const w of walls){
  const move=Math.max(0,w.extent-w.d-p.x*w.x-p.z*w.z);
  p.x+=move*w.x;p.z+=move*w.z;
 }
 p.clampLength(0,.115);
 let tuck=1;
 for(const w of walls)if(w.extent>0)tuck=Math.min(tuck,(w.d+p.x*w.x+p.z*w.z)/w.extent);
 frame.scale.x*=tuck;frame.scale.z*=tuck;
}
export function createStationSentinel(T,parent,e,sine){
 const role=e.sentry;
 const [build,ax,ay,az]=plans[role];
 const array=[],materials=[],root=new T.Group(),frame=new T.Group(),body=new T.Group();
 parent.add(root);root.add(frame);frame.add(body);
 root.name='station-'+role;
 const coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.74,metalness:.07});
 const shadowMat=new T.MeshBasicMaterial({transparent:true,opacity:.26,color:'#201631',depthWrite:false});
 materials.push(coat,shadowMat);
 const disk=new T.CircleGeometry(e.isBoss?.47:.346,20);
 const shadow=new T.Mesh(disk,shadowMat);shadow.rotation.x=-Math.PI*.5;
 shadow.position.y=.037;root.add(shadow);array.push(disk);
 function mount(p,shape,name){
  const g=shape.finish();array.push(g);
  const m=new T.Mesh(g,coat);m.name=name;m.castShadow=true;m.receiveShadow=true;p.add(m);
  return m;
 }
 const torso=ware(T),limbs=[ware(T),ware(T)],feet=[],carry=role==='porter';
 build(torso,limbs);
 mount(body,torso,'shell');
 const arms=limbs.map((a,i)=>{
  const joint=mount(body,a,'tool-'+i);
  joint.position.set(ax*sides[i],ay,az);return joint;
 });
 const hover=role==='jelly'||role==='tide',crab=role==='scarab',hot=role==='coal';
 if(!hover){
  for(const [i,s] of sides.entries()){
   const shoe=ware(T);
   if(crab){
    for(const v of [-1,0,1]){
     shoe.bead(bronze,0,.09,v*.157,.061,.087,.051);
     shoe.bead('#412739',s*.032,-.001,v*.157,.058,.043,.054);
    }
   }else{
    const size=carry||e.isBoss?.136:.095;
    shoe.bean(carry?'#586064':bronze,0,size*.25,.024,size,size*.73,size*1.23);
    shoe.bean(carry?'#373839':ink,0,-.004,.033,size*1.05,.049,size*1.25);
    if(!hot)shoe.drum(gold,0,size,0,size*.69,size*.71,.037);
   }
   const toe=mount(frame,shoe,'step-'+i);
   toe.position.set(s*(carry?.148:crab?.275:e.isBoss?.173:.117),.056,0);feet.push(toe);
  }
 }
 const decal=floorSignal(T,root,sine,array,materials);
 let yaw=null,last=0;
 function pose(actor,f,time,still){
  decal(actor,f,still);
  const t=still?0:time,phase=actor.phase*1.77;
  const facing=actor.heading||{x:0,y:1};
  const target=Math.atan2(facing.x,facing.y/sine);
  if(yaw===null||still||t<last||t-last>.25)yaw=target;
  else {
   const d=target-yaw;
   yaw+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,(t-last)*(actor.order?18:12));
  }
  last=t;frame.rotation.y=yaw;
  const idle=still?0:Math.sin(3.7*t+phase);
  const swing=actor.moving&&!still?Math.sin((actor.drive?22:10)*t+phase):0;
  const prep=actor.order?1-actor.warning/actor.order.wind:0;
  const release=actor.strike?actor.strike.ttl/.32:actor.drive?1:0;
  const held=actor.stagger?1:0;
  const death=actor.hp<=0?1-Math.min(1,actor.deathFx/.45):0;
  const recoil=Math.max(0,(actor.hurtFx||0)/.36);
  const gain=still?.22:1;
  const hoverHeight=hover?.062*idle:hot?.048*Math.abs(idle):0;
  frame.scale.setScalar(1-death);
  body.position.y=hoverHeight+.042*Math.abs(swing)-.014*held;
  body.rotation.x=gain*(-prep*.16+.22*release+.062*Math.abs(swing)-.11*recoil);
  body.rotation.z=gain*(.024*idle+.04*swing+.105*held);
  body.scale.set(1+.038*prep,1-.158*prep-.088*held-.076*recoil+.046*release+.024*idle,1);
  for(const [i,s] of sides.entries()){
   const joint=arms[i],toe=feet[i];
   if(toe){
    const lift=Math.max(0,swing*s);
    toe.position.y=(carry||e.isBoss?.067:.056)+.094*lift;toe.position.z=.071*swing*s;
    toe.rotation.x=.242*lift;
   }
   if(hot){
    joint.scale.y=.94+prep*.66+gain*.156*Math.sin(16*t+s);
    joint.rotation.z=-.26*s+idle*.15;
   }else if(hover){
    joint.rotation.z=s*(.12+idle*.14+prep*.58);
    joint.rotation.x=s*.124*idle-.48*release;
   }else if(crab){
    joint.rotation.x=.158+idle*.12-.56*prep+.492*release;
    joint.rotation.z=s*(.704*prep-.212*release);
   }else {
    joint.rotation.x=.43*swing*s-prep*(e.isBoss?.96:carry?.62:.44)+.54*release;
    joint.rotation.z=s*(.08+.07*idle+.142*prep);
   }
  }
  braceNearWall(T,frame,f,actor,sine);
  if(recoil>.1)coat.emissive.set('#ffdead');
  else coat.emissive.set(actor.order?.cool?'#32bded':'#ff6422');
  coat.emissiveIntensity=(recoil>.1?.53*recoil:.38*prep)*gain;
  shadow.scale.setScalar(Math.max(0,1-death-hoverHeight*1.4));
 }
 Object.assign(root.userData,{ownedGeos:array,ownedMats:materials,pose});
 return root;
}
