import {makeBodyTurn,makeFootwork,profile,makeExpression,chefEmotion} from './three_character_form.js?v=art30';

// Only rigid pieces sharing a joint are painted into the same vertex buffer.
// Eyes, eyelights, cap, fabric ties and all six arm pivots remain independent.
export function bakeJoint(T,parent,material){
 const parts=parent.children.filter(o=>o.isMesh&&!o.name);
 if(parts.length<2)return;
 const xyz=[],normals=[],colors=[],triangles=[];
 const vec=new T.Vector3(),normal=new T.Matrix3(),color=new T.Color();
 for(const part of parts){
  const geom=part.geometry,{position:p,normal:n,color:c}=geom.attributes;
  const base=xyz.length/3;
  part.updateMatrix();normal.getNormalMatrix(part.matrix);
  for(let k=0;k<p.count;k++){
   vec.fromBufferAttribute(p,k).applyMatrix4(part.matrix);xyz.push(vec.x,vec.y,vec.z);
   vec.fromBufferAttribute(n,k).applyNormalMatrix(normal);normals.push(vec.x,vec.y,vec.z);
   if(c)color.fromBufferAttribute(c,k).multiply(part.material.color);
   else color.copy(part.material.color);
   colors.push(color.r,color.g,color.b);
  }
  if(geom.index)for(const i of geom.index.array)triangles.push(base+i);
  else for(let i=0;i<p.count;i++)triangles.push(base+i);
  parent.remove(part);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(triangles);
 const batch=new T.Mesh(g,material);
 batch.castShadow=batch.receiveShadow=true;
 parent.add(batch);
}

// Kett. Keep the production shoulder/elbow/grip frames and shoe ellipsoid:
// the four weapon solvers and distance-based field contacts use these anchors.
export function makeHearthChef(T,rounded){
 const root=new T.Group(),joints=[];
 function joint(parent,x=0,y=0,z=0){
  const j=new T.Group();j.position.set(x,y,z);parent.add(j);joints.push(j);return j;
 }
 const body=joint(root),head=joint(body,0,.96,0),arms=[],elbows=[],grips=[],legs=[];
 const paint=(color,extra)=>new T.MeshStandardMaterial({color,roughness:.82,...extra});
 const cloth=paint('#fffdf9',{vertexColors:true}),skin=paint('#f7bb8d'),cheek=paint('#e58457');
 const almond=paint('#ffe6ba'),cream=paint('#fff3d6'),oat=paint('#e2c197'),hair=paint('#693729');
 const dark=paint('#42251f'),ink=paint('#301e1d'),umber=paint('#8e4b2f'),boot=paint('#6d3f2d');
 const nut=paint('#915231'),honey=paint('#f5af45'),copper=paint('#bc632e');
 const blue=paint('#477da0'),navy=paint('#28455f'),tomato=paint('#e25431'),chili=paint('#a93428');
 const soft=paint('#ffffff',{vertexColors:true});
 const sphere=new T.SphereGeometry(1,16,10),small=new T.SphereGeometry(1,12,8);
 function add(parent,g,mat,x=0,y=0,z=0,name=''){
  const m=new T.Mesh(g,mat);
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;m.name=name;parent.add(m);
  return m;
 }
 function bulb(parent,mat,x,y,z,w,h,d,name=''){
  const o=add(parent,Math.max(w,h,d)>.08?sphere:small,mat,x,y,z,name);
  o.scale.set(w,h,d);
  return o;
 }
 function block(parent,mat,x,y,z,w,h,d){
  return add(parent,rounded(w,h,d,.04),mat,x,y,z);
 }
 function curve(parent,mat,pts,r,name=''){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  return add(parent,new T.TubeGeometry(path,pts.length*3,r,6,false),mat,0,0,0,name);
 }
 function form(parent,mat,rings,warp,n=20,name=''){
  return add(parent,profile(T,rings,n,warp),mat,0,0,0,name);
 }
 const color=c=>new T.Color(c);
 const toasted=color('#d08f66'),golden=color('#f49454'),shade=color('#9a6661');

 // A low cheek line, broad forehead and softly squared jaw, following Kett's
 // drawn face. Locate the eyes, blush and smile on this same skin surface.
 const cheeks=[
  [-.215,0,0,0,.073],[-.206,.100,.107,0,.073],[-.183,.177,.166,0,.073],
  [-.145,.239,.215,0,.073],[-.10,.269,.239,0,.073],[-.045,.279,.25,0,.073],
  [.018,.278,.246,0,.073],[.08,.269,.23,0,.073],[.144,.24,.19,0,.073],
  [.193,.17,.14,0,.073],[.223,0,0,0,.073]
 ];
 function skinZ(x,y){
  const i=cheeks.findIndex(row=>row[0]>=y);
  const [y0,w0,d0]=cheeks[i-1],[y1,w1,d1]=cheeks[i],u=(y-y0)/(y1-y0);
  return .073+(d0+(d1-d0)*u)*Math.sqrt(1-(x/(w0+(w1-w0)*u))**2);
 }
 const skinTone=color('#ffbe8b');
 const face=form(head,soft,cheeks,(p,c,j,a)=>{
  const edge=Math.max(0,Math.abs(p.x)-.18)*3+.30*(1-Math.cos(a));
  c.copy(skinTone).lerp(toasted,Math.min(.82,edge+Math.max(0,p.y-.035)*4+Math.max(0,-p.y-.14)*3));
 },48,'chef-continuous-face');
 face.receiveShadow=false;
 // Hair follows the skull at the sides and tapers into separate nape curls.
 form(head,hair,[[-.185,0,0,0,-.105],[-.144,.17,.119,0,-.106],[-.046,.267,.19,0,-.088],[.075,.301,.238,0,-.054],[.191,.29,.241,0,-.013],[.276,.209,.19],[.30,0]],(p,c,j,a)=>{
  p.y+=.013*Math.sin(6*a+.25);
  c.lerp(shade,.26+.25*Math.cos(7*a+p.y*5));
 },32);
 function lock(parent,x,y,z,w,h,d,tilt,tip){
  const curl=form(parent,hair,[[-1,0],[-.72,.56],[-.27,.93],[.18,1],[.65,.81],[1,0]],(p,c,j,a)=>{
   p.x+=tip*p.y*p.y;
   c.lerp(golden,.18*Math.max(0,Math.cos(a*2-.3+p.y))**4).lerp(shade,.35*Math.max(0,-p.y));
  },14);
  curl.position.set(x,y,z);curl.scale.set(w,h,d);curl.rotation.z=tilt;
 }
 for(let i=-2;i<=2;i++){
  const a=i*.455;
  lock(head,.24*Math.sin(a),-.043+.016*Math.abs(i),-.226*Math.cos(a)-.014,.086,.128,.066,-.19+.066*i,.19);
 }
 const eyes=[];
 for(const side of [-1,1]){
  bulb(head,skin,side*.285,-.046,.022,.076,.084,.062);
  bulb(head,cheek,side*.301,-.038,.072,.039,.049,.015);
  lock(head,side*.233,.12,.116,.089,.169,.105,-side*.18,-side*.35);
  const x=side*.100,y=.012,z=skinZ(x,y);
  const eye=bulb(head,ink,x,y,z+.003,.029,.036,.015,'chef-eye');
  eye.rotation.y=side*.31;
  const glint=bulb(head,cream,x-.008,y+.014,z+.018+side*.003,.007,.009,.004,'chef-eye-glint');
  eyes.push({eye,glint,k:side});
  const b=bulb(head,cheek,side*.16,-.057,skinZ(.16,-.057)+.001,.043,.016,.006);
  b.rotation.order='YXZ';b.rotation.y=side*.55;b.rotation.x=.11;
  eyes.at(-1).blush=b;
 }
 bulb(head,skin,0,-.04,.318,.036,.032,.031);
 const smile=add(head,new T.BufferGeometry(),ink,0,0,0,'chef-smile');
 const expression=makeExpression(T,root,eyes,{
  mesh:smile,width:.051,y:-.107,z:(x,y)=>skinZ(x,y)+.005
 },true);
 expression();
 lock(head,-.153,.162,.227,.081,.114,.087,-.56,.33);
 lock(head,-.047,.154,.259,.105,.099,.079,.30,.41);
 lock(head,.091,.164,.248,.115,.107,.08,.53,.19);

 // Asymmetric soft cap. The knot is gathered beside the badge, with one
 // continuous rolled linen band below the fluted crown.
 const cap=joint(head,-.015,.219,-.005);cap.rotation.z=-.084;
 form(cap,cloth,[[.045,0],[.049,.315,.282],[.078,.369,.321],[.135,.413,.356],[.227,.423,.373],[.31,.39,.352],[.38,.303,.296],[.439,.17,.181],[.46,0]],(p,c,j,a)=>{
  const fold=Math.pow((1+Math.sin(8*a+p.y*4))*.5,3),depth=Math.sin(Math.PI*j/8);
  p.x=p.x*(1-.064*fold*depth)-.034-.095*p.y;
  p.z=p.z*(1-.079*fold*depth)-.025;
  p.y-=.017*fold*depth;
  c.lerp(oat.color,.44*fold*depth+.29*Math.max(0,1-4*p.y));
 },48,'chef-soft-cap-crown');
 form(cap,cloth,[[-.026,0],[-.022,.277,.273],[-.009,.314,.303],[.018,.331,.316],[.056,.331,.315],[.092,.318,.294],[.098,.301,.285],[.10,0]],(p,c,j,a)=>{
  p.y-=.014*Math.sin(a*2+.2);
  c.lerp(oat.color,[1,.8,.49,.10,.02,.32,.46,.5][j]);
 },36,'chef-soft-cap-brim');
 const knot=bulb(cap,cream,.295,.031,.12,.146,.134,.147);
 knot.rotation.z=.22;
 const pleat=bulb(cap,cream,.282,.082,.147,.139,.094,.143);
 pleat.rotation.z=.42;
 const badge=joint(cap,.105,.045,.304);
 badge.rotation.y=.32;
 bulb(badge,nut,0,0,0,.088,.089,.028);
 bulb(badge,copper,0,0,.013,.083,.084,.026);
 bulb(badge,honey,0,0,.029,.065,.065,.021);
 block(badge,nut,0,0,.051,.068,.018,.01);

 // Cut the apron and waist ties on the same rings as the coat. A single
 // fabric shell prevents the old blue torso from poking through the bib.
 const coat=[
  [.259,0],[.265,.277,.255],[.275,.296,.262],[.306,.296,.264],[.368,.281,.274],
  [.412,.278,.276],[.426,.28,.276],[.487,.287,.28],[.541,.287,.27],
  [.627,.258,.247],[.69,.225,.214],[.725,.21,.204],[.773,.168,.15],[.778,0]
 ];
 form(body,cloth,coat,(p,c,j,a)=>{
  const front=Math.cos(a),pleat=Math.cos(9*a);
  if(j<5){
   p.z+=.008*pleat;
   c.lerp(oat.color,.17*(1-pleat)+(j<2?.38:0));
  }else{
   const bib=front>.62&&Math.abs(p.x)<.179&&p.y<.72;
   if(bib)c.lerp(oat.color,.23*Math.max(0,pleat));
   else c.copy(blue.color).lerp(navy.color,.25-.22*Math.sin(a*4+p.y*2));
  }
 },48);
 form(body,cloth,[[.373,.274,.258],[.38,.295,.284],[.405,.296,.288],[.435,.293,.28],[.449,.268,.249]],(p,c,j,a)=>{
  p.y-=.012*Math.cos(a-.40);
  c.lerp(oat.color,[1,.75,.10,.05,.55][j]);
 },32,'chef-apron-waist');
 const bow=joint(body,-.153,.396,.253);bow.rotation.y=-.56;
 bulb(bow,cream,0,0,.017,.037,.038,.027);
 for(const k of [-1,1]){
  const tab=bulb(bow,almond,.036*k,-.059,.021,.025,.081,.024);tab.rotation.z=k*.4;
 }
 for(const y of [.592,.503]){
  const z=y>.56?.244:.266;
  bulb(body,copper,-.108,y,z,.03,.03,.014);
  bulb(body,honey,-.108,y,z+.011,.025,.025,.01);
 }
 // Diagonal cross-body leather sash, tapering over the shoulder.
 const strapPath=new T.CatmullRomCurve3([
  [.276,.425,.126],[.193,.465,.223],[.111,.535,.266],[.013,.607,.272],
  [-.108,.686,.215],[-.168,.739,.145],[-.172,.783,.015],[-.162,.741,-.14],
  [-.087,.657,-.235],[.024,.565,-.28],[.155,.48,-.247],[.276,.414,-.134]
 ].map(p=>new T.Vector3(...p)));
 const strip=[],strips=[],stripColors=[];
 for(let j=0;j<=40;j++){
  const u=j/40,p=strapPath.getPoint(u),t=strapPath.getTangent(u);
  const normal=new T.Vector3(p.x*.76,Math.max(0,p.y-.60)*1.85,p.z).normalize();
  const width=t.cross(normal).normalize();
  for(const f of [-1,-.77,.77,1]){
   const v=p.clone().addScaledVector(width,.032*f).addScaledVector(normal,Math.abs(f)<1?.005:0);
   strip.push(v.x,v.y,v.z);
   const color=Math.abs(f)<1?nut.color:dark.color;stripColors.push(color.r,color.g,color.b);
  }
  if(j)for(let i=0;i<3;i++){
   const n=(j-1)*4+i;
   strips.push(n,n+1,n+4,n+1,n+5,n+4);
  }
 }
 const strap=new T.BufferGeometry();
 strap.setAttribute('position',new T.Float32BufferAttribute(strip,3));
 strap.setAttribute('color',new T.Float32BufferAttribute(stripColors,3));
 strap.setIndex(strips);strap.computeVertexNormals();
 const hide=cloth.clone();hide.side=T.DoubleSide;
 add(body,strap,hide,0,0,0,'chef-curved-satchel-strap');
 form(body,cloth,[[.67,0],[.686,.18,.229],[.724,.226,.254],[.773,.246,.23],[.816,.205,.21],[.822,0]],
  (p,c,j,a)=>{p.y-=.019*Math.cos(2*a);c.copy(tomato.color).lerp(chili.color,j<2?.6:.12);},
  28,'chef-scarf-collar');
 form(body,cloth,[[.56,0,0,.01,.295],[.577,.037,.017,.01,.294],[.659,.151,.046,0,.251],[.736,.204,.047,0,.197],[.769,.177,.04,0,.186],[.778,0,0,0,.173]],
  (p,c,j,a)=>{p.y+=.025*Math.abs(Math.sin(a));p.z-=p.x*p.x*.62;c.copy(tomato.color).lerp(chili.color,j<2?.38:.12);},
  24,'chef-scarf-bib');
 const scarf=joint(body,.161,.73,-.146);
 bulb(scarf,tomato,.01,0,-.034,.068,.055,.06);
 const ribbons=[];
 for(const sign of [-1,1]){
  const r=form(scarf,tomato,[[-.31,0,0,.068,-.169],[-.268,.069,.019,.075,-.14],
   [-.186,.061,.021,.07,-.098],[-.091,.045,.023,.035,-.076],[.007,.021,.014,0,-.04],[.015,0,0,0,-.04]],
   (p,c,j,a)=>{p.z-=.025*Math.cos(a*2);c.lerp(shade,.18*j);},12,'chef-scarf-ribbon');
  r.rotation.z=.3+sign*.36;r.scale.y=sign>0?.82:1;
  ribbons.push(r);
 }

 // Position the pouch aft of the grip. The back skillet carries a stamped
 // spiral motif and two cast rivets, legible during the normal northward run.
 const pouch=joint(body,.292,.385,-.143);
 pouch.rotation.z=-.14;pouch.rotation.y=.44;
 block(pouch,boot,0,0,0,.224,.224,.197);
 block(pouch,nut,0,.055,.092,.226,.113,.05);
 block(pouch,umber,.081,.055,.007,.066,.142,.18);
 block(pouch,honey,.04,.01,.122,.067,.073,.02);
 block(pouch,boot,.04,.01,.135,.032,.039,.012);
 bulb(pouch,paint('#6da147'),.015,.145,-.011,.043,.091,.027).rotation.z=.64;
 bulb(pouch,paint('#e66b38'),.052,.136,.043,.043,.064,.046);
 const kit=joint(body,-.052,.524,-.301);kit.rotation.z=-.878;
 block(kit,boot,0,.322,-.028,.078,.323,.069);
 block(kit,honey,0,.231,-.026,.095,.086,.074);
 const pan=form(kit,copper,[[-.019,0],[-.015,.238],[0,.25],[.046,.235],[.077,.215],[.085,.192],[.085,0]],(p,c,j)=>c.lerp(shade,j===5?.48:.12),30);
 pan.rotation.x=-Math.PI/2;
 add(kit,new T.TorusGeometry(.241,.016,6,28),honey,0,0,-.006);
 add(kit,new T.TorusGeometry(.162,.009,6,24),nut,0,0,-.085);
 curve(kit,honey,Array.from({length:13},(_,i)=>{
  const a=i*.6,r=.008+i*.009;return [Math.sin(a)*r,Math.cos(a)*r,-.087];
 }),.014);
 for(const k of [-1,1])bulb(kit,honey,k*.04,.176,-.085,.014,.014,.009);

 for(const k of [-1,1]){
  const leg=joint(root,k*.125,.36,0);legs.push(leg);
  leg.knee=joint(leg,0,-.17,0);
  bulb(leg.knee,navy,0,.058,0,.109,.161,.107);
  form(leg,boot,[[-.297,.093],[-.217,.103],[-.173,.111],[-.154,.112],[-.15,.095]],
   (p,c,j)=>{if(j===2)c.copy(umber.color).multiplyScalar(1.6);},16);
  const shoe=bulb(leg,boot,0,-.265,.045,.125,.09,.17);
  shoe.geometry=shoe.geometry.clone();
  const color=[],p=shoe.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const v=p.getY(i),s=v<-.39?.47:v<0?.82:1;
   color.push(s,s,s);
  }
  shoe.geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
  block(leg,honey,0,-.191,.098,.063,.031,.026);
  const arm=joint(body,k*.265,.685,0);arms.push(arm);
  bulb(arm,blue,0,-.058,0,.113,.135,.116);
  const elbow=joint(arm,0,-.15,0);elbows.push(elbow);
  bulb(elbow,blue,0,-.015,0,.097,.083,.094);
  form(elbow,cream,[[-.112,0],[-.096,.091],[-.082,.101],[-.038,.105],[-.024,.096],[-.024,.07]],
   (p,c,j)=>c.lerp(oat.color,j<2?.6:.18),18);
  const wrist=joint(elbow,0,-.125,.015);grips.push(wrist);
  bulb(wrist,skin,0,-.016,0,.079,.084,.075);
  bulb(wrist,skin,-k*.044,.005,.05,.039,.047,.038);
 }
 // Bake the fixed badge and bow with their parents, leaving room for both
 // knee pivots without increasing the number of draws.
 for(const rigid of [badge,bow]){
  const parent=rigid.parent;
  for(const part of [...rigid.children])parent.attach(part);
  parent.remove(rigid);
 }
 for(const j of joints)bakeJoint(T,j,soft);

 const turn=makeBodyTurn(),stepFeet=makeFootwork(root,legs);
 function update(t,s){
  const moving=!!s.moving,working=s.working&&!s.carrying;
  const floor=s.hearth&&s.id!=null?stepFeet(t,s):null;
  if(!floor)root.rotation.y=turn(t,s);
  const phase=floor?.phase??11*t,walk=floor?.weight??(moving?1:0);
  const step=Math.sin(phase)*walk,weight=Math.cos(phase)*walk;
  const idle=!moving&&!working&&!s.carrying&&!s.calm;
  const lead=floor?.lead??0,pace=floor?.pace??0;
  // A walk crests over the planted boot. At a run the knee compresses
  // there instead and the torso crests during the short airborne phase.
  const spring=step*step;
  const heave=.018*(1-spring)*(1-pace)+(.054*spring-.012)*pace;
  const wave=s.calm?0:walk,breath=idle?(1-walk)*Math.sin(t*2.08):0;
  // The body takes the weight over the supporting leg. The cap and scarf
  // trail the shoulder, while the eyes lead the turn towards the next task.
  body.position.y=.007*breath+wave*(floor?heave*(s.carrying?.31:1):spring*.025);
  body.rotation.set(working?.14:(.062+.046*pace)*wave,.21*lead-(.043+.064*pace)*step*wave,
   (.043+.012*pace)*weight*wave-.061*lead+(working&&!s.calm?Math.sin(t*5)*.04:0));
  const blink=idle&&Math.abs(((t+1.2)%4.3)-2.15)<.062;
  const mood=chefEmotion(s);
  expression(mood,blink);
  head.rotation.set(working?.12:-.071+wave*(.021*Math.sin(phase*2-.9)-.032*pace)+(idle?.018*Math.sin(t*1.7):0),
   lead*.58+.056*pace*step*wave+(idle?.12*(1-walk)*Math.sin(t*.88):0),-.035*wave*weight+.045*lead);
  if(s.field&&!s.calm){
   if(mood==='hurt')head.rotation.z+=.17*Math.min(1,s.field.hurtFx*3);
   else if(mood==='joy')head.rotation.x-=.084*Math.min(1,(s.field.shieldFlash||s.field.skillFx)*4);
  }
  scarf.rotation.x=-(.31+.12*pace)*wave+.098*wave*Math.sin(phase-.43)+(s.calm?0:.04*Math.sin(t*2));
  scarf.rotation.z=.16*wave*weight-.22*lead;
  pouch.rotation.z=-.14-.09*wave*Math.sin(phase-.65)+.16*lead;
  for(let i=0;i<2;i++){
   const k=i?1:-1;
   ribbons[i].rotation.x=-.035+.17*wave*Math.sin(phase-.9*i)-.08*lead;
   const swing=k*step,foot=legs[i];
   if(!floor){
    const pitch=swing*.47,c=Math.cos(pitch),d=Math.sin(pitch);
    const lift=Math.max(0,-k*weight)**2;
    foot.position.set(k*.125,.265*c+.045*d+Math.hypot(.09*c,.17*d)+.061*lift+.005*(1-walk),0);
    foot.rotation.x=pitch;
   foot.knee.rotation.x=0;foot.knee.scale.y=1;
   }
   arms[i].rotation.set(s.carrying?-1.05:working?-.75+Math.sin(t*7+i*1.5)*.38:-swing*(.39+(s.calm?0:.25*pace)),0,s.carrying?-k*.23:k*(.19+.047*pace*wave));
   elbows[i].rotation.set(-(.13+.24*pace)*wave*(1+.63*swing),0,0);grips[i].rotation.set(0,0,0);
  }
 }
 return {root,rig:{body,head,arms,elbows,grips,legs,palmHeight:.068},update};
}
