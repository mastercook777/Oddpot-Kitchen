import {makeBodyTurn,makeFootwork,profile,makeExpression,chefEmotion} from './three_character_form.js?v=art39b';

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
 const body=joint(root),neck=new T.Group();
 // The tall scarf lifts the whole head frame by 52 mm. Keep the standard
 // .96 local pivot and animate only the extra lift for carrying a plate.
 neck.position.y=.052;body.add(neck);
 const head=joint(neck,0,.96,.021),arms=[],elbows=[],grips=[],legs=[];
 // Keep the shoulder and shoe frames, but give the face more of the silhouette.
 head.scale.set(1.168,1.155,1.094);
 const paint=(color,extra)=>new T.MeshStandardMaterial({color,roughness:.82,...extra});
 const cloth=paint('#fffaf3',{vertexColors:true}),skin=paint('#ffc590'),cheek=paint('#eb8859');
 const almond=paint('#ffe6ba'),cream=paint('#fff3d6'),oat=paint('#e2c197'),hair=paint('#743a27');
 const dark=paint('#42251f'),ink=paint('#301e1d'),umber=paint('#8e4b2f'),boot=paint('#7c4531');
 const nut=paint('#915231'),honey=paint('#f5af45'),copper=paint('#bc632e');
 const blue=paint('#407da1'),navy=paint('#254761'),tomato=paint('#ec5430'),chili=paint('#a92d21');
 const soft=paint('#ffffff',{vertexColors:true});
 const sphere=new T.SphereGeometry(1,16,10),small=new T.SphereGeometry(1,10,7);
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
 const skinTone=color('#ffca9a');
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
   const sheen=Math.max(0,Math.cos(a*2-.3+p.y))**4;
   c.lerp(golden,.23*sheen).lerp(shade,.38*Math.max(0,-p.y));
   c.multiplyScalar(.93+.19*p.y+.31*sheen);
  },14);
  curl.position.set(x,y,z);curl.scale.set(w,h,d);curl.rotation.z=tilt;
 }
 for(let i=-2;i<=2;i++){
  const a=i*.455;
  lock(head,.244*Math.sin(a),-.033+.016*Math.abs(i),-.230*Math.cos(a)-.014,.087,.136,.073,-.15+.051*i,.29);
 }
 const eyes=[];
 for(const side of [-1,1]){
  bulb(head,skin,side*.285,-.046,.022,.076,.084,.062);
  lock(head,side*.263,.104,-.001,.071,.150,.108,-side*.25,-side*.13);
  bulb(head,cheek,side*.301,-.038,.072,.039,.049,.015);
  lock(head,side*.232,.116,.113,.089,.163,.107,-side*.18,-side*.34);
  const x=side*.103,y=.004,z=skinZ(x,y);
  const eye=bulb(head,ink,x,y,z+.003,.028,.0405,.016,'chef-eye');
  eye.rotation.y=side*.31;
  const glint=bulb(head,cream,x-.008,y+.016,z+.019+side*.003,.0075,.010,.004,'chef-eye-glint');
  eyes.push({eye,glint,k:side});
  const b=bulb(head,cheek,side*.16,-.057,skinZ(.16,-.057)+.001,.043,.016,.006);
  b.rotation.order='YXZ';b.rotation.y=side*.55;b.rotation.x=.11;
  eyes.at(-1).blush=b;
 }
 bulb(head,skin,0,-.043,.318,.038,.033,.034);
 const smile=add(head,new T.BufferGeometry(),ink,0,0,0,'chef-smile');
 const expression=makeExpression(T,root,eyes,{
  mesh:smile,width:.051,y:-.107,z:(x,y)=>skinZ(x,y)+.005
 },true);
 expression();
 lock(head,-.155,.172,.224,.077,.103,.089,-.65,.33);
 lock(head,-.047,.154,.259,.100,.094,.071,.19,.48);
 lock(head,.102,.160,.244,.108,.101,.082,.43,.40);

 // Asymmetric soft cap. The knot is gathered beside the badge, with one
 // continuous rolled linen band below the fluted crown.
 const cap=joint(head,-.006,.218,-.022);cap.rotation.z=-.084;
 cap.scale.set(.967,.812,.926);
 form(cap,cloth,[[.063,0],[.077,.315,.282],[.113,.37,.33],[.17,.41,.361],[.226,.427,.372],[.31,.398,.353],[.38,.318,.302],[.439,.191,.17],[.46,0]],(p,c,j,a)=>{
  const fold=Math.pow((1+Math.sin(8*a+p.y*4))*.5,3),depth=Math.sin(Math.PI*j/8);
  p.x=p.x*(1-.068*fold*depth)-.018-.107*p.y;
  p.z=p.z*(1-.076*fold*depth)-.028-.214*(p.y-.078);
  p.y+=.039*Math.cos(a)*depth-.027*fold*depth;
  c.lerp(oat.color,.68*fold*depth+.43*Math.max(0,1-4*p.y));
 },48,'chef-soft-cap-crown');
 form(cap,cloth,[[-.034,0],[-.03,.286,.273],[-.012,.317,.308],[.018,.335,.323],[.071,.335,.321],[.112,.327,.307],[.121,.302,.289],[.124,0]],(p,c,j,a)=>{
  p.y-=.021*Math.sin(a*2+.2);
  p.z+=.016;
  c.lerp(oat.color,[1,.8,.49,.10,.02,.32,.46,.5][j]);
 },36,'chef-soft-cap-brim');
 const knot=bulb(cap,cream,.295,.031,.12,.146,.134,.147);
 knot.rotation.z=.22;
 const pleat=bulb(cap,cream,.282,.082,.147,.139,.094,.143);
 pleat.rotation.z=.42;
 const badge=joint(cap,.101,.065,.337);badge.scale.set(1,1.23,1.04);
 badge.rotation.y=.32;badge.rotation.x=.15;
 bulb(badge,nut,0,0,0,.088,.089,.028);
 bulb(badge,copper,0,0,.013,.083,.084,.026);
 bulb(badge,honey,0,0,.029,.065,.065,.021);
 block(badge,nut,0,0,.051,.068,.018,.01);

 // Cut the apron and waist ties on the same rings as the coat. A single
 // fabric shell prevents the old blue torso from poking through the bib.
 const coat=[
  [.328,0],[.334,.244,.212],[.341,.255,.222],[.355,.258,.224],[.394,.246,.220],
  [.446,.229,.209],[.466,.227,.206],[.513,.233,.210],[.548,.235,.208],
  [.609,.227,.199],[.677,.219,.183],[.723,.211,.173],[.774,.172,.153],[.789,0]
 ];
 const seamAngles=[0,.083,.090,.339,.551,.735,.809,.823];
 form(body,cloth,coat,(p,c,j,a)=>{
  const front=Math.cos(a),pleat=Math.cos(9*a);
  if(j<6){
   // The top of the apron is gathered, but the open hem has room for a high knee.
   p.y-=.012*Math.abs(front);
   p.z+=.009*pleat;
   c.lerp(oat.color,.148*(1-pleat)+(j<=1?.65:j===2?.39:j===4?.20:0));
  }else{
   // Pin the adjacent samples to the placket and bib edge for clean seams.
   const edge=Math.round(Math.min(a,Math.PI*2-a)*24/Math.PI);
   if(edge<seamAngles.length&&p.y<.72){
    const theta=seamAngles[edge];
    p.x=Math.sign(p.x)*coat[j][1]*Math.sin(theta);
    p.z=coat[j][2]*Math.cos(theta);
   }
   if(edge>=2&&edge<=6&&p.y<.72)c.lerp(oat.color,.23*Math.max(0,pleat));
   else c.copy(blue.color).lerp(navy.color,.23-.17*Math.sin(a*4+p.y*2));
  }
 },48);
 form(body,cloth,[[.414,.219,.190],[.42,.245,.225],[.447,.246,.226],[.475,.24,.217],[.486,.225,.197]],(p,c,j,a)=>{
  p.y-=.010*Math.cos(a-.40);
  c.lerp(oat.color,[1,.75,.10,.05,.55][j]);
 },32,'chef-apron-waist');
 const bow=joint(body,-.148,.442,.186);bow.rotation.y=-.56;
 bulb(bow,cream,0,0,.017,.037,.038,.027);
 for(const k of [-1,1]){
  const tab=bulb(bow,almond,.031*k,-.052,.021,.019,.066,.017);tab.rotation.z=k*.32;
 }
 for(const y of [.603,.522]){
  const z=y>.56?.182:.194;
  bulb(body,copper,-.102,y,z,.028,.028,.012);
  bulb(body,honey,-.102,y,z+.008,.024,.024,.012);
 }
 // Diagonal cross-body leather sash, tapering over the shoulder.
 const strapPath=new T.CatmullRomCurve3([
  [.245,.439,-.057],[.249,.44,.036],[.226,.454,.100],[.172,.489,.166],[.102,.553,.20],[.013,.614,.211],
  [-.108,.686,.171],[-.168,.739,.125],[-.172,.783,.015],[-.162,.741,-.115],
  [-.087,.657,-.191],[.024,.565,-.219],[.155,.48,-.174],[.241,.43,-.121]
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
 const buckle=joint(body,.172,.49,.173);
 buckle.rotation.order='YXZ';buckle.rotation.y=.683;buckle.rotation.z=-.635;
 block(buckle,boot,0,0,0,.060,.081,.024);
 block(buckle,honey,0,0,.014,.045,.07,.014);
 block(buckle,nut,0,0,.024,.018,.046,.010);
 form(body,cloth,[[.67,0],[.689,.183,.192],[.717,.224,.215],[.761,.247,.227],[.819,.22,.219],[.853,0]],
  (p,c,j,a)=>{p.y-=.017*Math.cos(2*a);c.copy(tomato.color).lerp(chili.color,j<2?.66:j===2?.37:.05);},
  28,'chef-scarf-collar');
 form(body,cloth,[[.592,0,0,.01,.231],[.606,.033,.021,.01,.231],[.667,.143,.049,0,.215],[.734,.204,.046,0,.201],[.754,.157,.037,0,.187],[.769,0,0,0,.176]],
  (p,c,j,a)=>{p.y+=.043*Math.abs(Math.sin(a));p.z-=p.x*p.x*.74;c.copy(tomato.color).lerp(chili.color,(j<2?.22:.05)+.21*Math.max(0,Math.sin(a*5)));},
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
 const pouch=joint(body,.241,.418,-.143);
 pouch.rotation.z=-.14;pouch.rotation.y=.44;pouch.scale.set(.89,.93,.84);
 block(pouch,boot,0,0,0,.224,.224,.197);
 block(pouch,nut,0,.055,.092,.226,.113,.05);
 block(pouch,umber,.081,.055,.007,.066,.142,.18);
 block(pouch,honey,.04,.01,.122,.067,.073,.02);
 block(pouch,boot,.04,.01,.135,.032,.039,.012);
 bulb(pouch,paint('#6da147'),.015,.145,-.011,.043,.091,.027).rotation.z=.64;
 bulb(pouch,paint('#e66b38'),.052,.136,.043,.043,.064,.046);
 const kit=joint(body,-.04,.528,-.223);kit.rotation.z=-.878;kit.scale.set(.842,.842,.97);
 block(kit,boot,0,.327,-.028,.078,.294,.069);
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
  bulb(leg.knee,navy,0,.058,0,.088,.161,.083);
  form(leg,boot,[[-.297,.082],[-.217,.092],[-.173,.097],[-.145,.101],[-.144,.087]],
   (p,c,j)=>{if(j===2)c.copy(umber.color).multiplyScalar(1.6);},16);
  // The underlying ellipsoid remains the foot-contact surface. Paint a sole,
  // welt and lighter toe directly on its rings, without changing the stride.
  const shoe=bulb(leg,boot,0,-.265,.045,.123,.09,.17);
  shoe.geometry=shoe.geometry.clone();
  const color=[],p=shoe.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const v=p.getY(i),toe=Math.max(0,p.getZ(i)),shine=Math.max(0,v);
   const s=v<-.57?.40:v<-.30?2.03:v<0?.68:.90+toe*.53+shine*.21;
   color.push(s,s*(v<-.3?1.19:1),s*(v<-.3?1.22:1));
  }
  shoe.geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
  block(leg,honey,0,-.164,.097,.055,.026,.019);
  const arm=joint(body,k*.265,.685,0);arms.push(arm);
  // A full puff at the shoulder, gathered before the elbow, keeps the arm
  // continuous with the narrower tunic even in a wide chopping pose.
  form(arm,blue,[[-.164,0],[-.154,.082],[-.127,.092],[-.104,.105],
   [-.048,.108],[.012,.103],[.057,.075],[.078,0]],(p,c,j,a)=>{
   p.x-=k*.015;
   const fold=Math.max(0,Math.cos(a*7+.22))**3;
   p.z*=1-.062*fold;
   c.multiplyScalar((j<3?.72:1)-.18*fold);
  },18);
  const elbow=joint(arm,0,-.15,0);elbows.push(elbow);
  bulb(elbow,blue,0,-.015,0,.086,.085,.088);
  form(elbow,cream,[[-.107,0],[-.097,.081],[-.081,.090],[-.047,.096],[-.031,.092],[-.03,.07]],
   (p,c,j)=>c.lerp(oat.color,j<2?.6:.18),18);
  const wrist=joint(elbow,0,-.125,.015);grips.push(wrist);
  bulb(wrist,skin,0,-.016,0,.079,.084,.075);
  bulb(wrist,skin,-k*.044,.005,.05,.039,.047,.038);
 }
 // Bake the fixed badge, bow and buckle with their parents, leaving room for both
 // knee pivots without increasing the number of draws.
 for(const rigid of [badge,bow,buckle]){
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
  // The chef tucks back to counterbalance a loaded tray.
  head.position.set(0,s.carrying?.973:.96,s.carrying?-.052:.021);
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
  expression(mood,blink,s.viseme);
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
 return {root,rig:{body,head,arms,elbows,grips,legs,scarf,pouch,ribbons,kit,cap,palmHeight:.068},update};
}
