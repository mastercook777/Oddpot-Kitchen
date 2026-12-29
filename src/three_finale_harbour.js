// The city is revealed in actual depth. A ship slips behind the near blades
// and a second crosses the archipelago. All distant structures use baked
// vertex colours; no new shadow maps, alpha panoramas or screen-space planes.
import {sides,turn,ramp,sat} from './three_finale_props.js?v=cb3-art37';
const brass='#c27d34',gold='#ffc15c',red='#c44b2e',cream='#ffe4a1',teal='#137479',oak='#7c3928',ink='#453543';
const sailcloth='#f8eabc',forest='#227571';
const sin=Math.sin,cos=Math.cos;

function stone(b,x,y,z,s,n){
 const grass='#86b74d',stone='#8d8374';
 b.turn(x,y,z,[[-1.81*s,.017,stone],[-1.29*s,.47*s,'#517886'],[-.58*s,.78*s,'#b09772'],
  [-.35*s,.942*s,'#8c9390'],[-.211*s,s,'#abc452'],[-.008*s,.959*s,grass],[0,.786*s,'#c5d569'],[.017,0,'#b5bd4b']],17);
 for(let i=0;i<13;i++){
  const a=i*turn/13,px=x+.848*s*cos(a),pz=z+.848*s*sin(a);
  const h=s*(.327+.376*(.5+.5*cos(i*67+n)));
  b.turn(px,y-.088*s,pz,[[-h,.045*s,'#527e84'],[-.305*s,.153*s,i%2?'#809599':'#b79a72'],
   [-.156*s,.183*s,i%3?forest:'#74ac4c'],[-.047*s,.124*s,grass],[0,0,'#b5d571']],7);
  if(i%2===0){
   for(let k=0;k<3;k++)b.blade(px,y-.035*s,pz,a+.4*k,.295*s,-h*(.644+k*.29),.05*s,'#47713a','#73a649');
  }
 }
}

function tower(b,x,y,z,r,h,tint=red){
 b.turn(x,y,z,[[0,r*1.08,oak],[h*.15,r*1.067,brass],[h*.16,r,cream],[h*.9,r*.91,sailcloth],
  [h*.941,r,brass],[h*.956,r*1.216,oak],[h,r*1.353,tint],[h+r*.31,r*1.071,tint],
  [h+r*1.728,r*.16,tint],[h+r*1.81,r*.157,gold],[h+r*1.9,0,brass]],13);
 for(let j=0;j<4;j++){
  const a=j*.866-.96;
  const px=x+sin(a)*r*.929,pz=z+cos(a)*r*.929;
  b.taper([px,y+h*.561,pz],[px,y+h*.823,pz],.124*r,.14*r,'#1c515c');
  b.ellipse(px,y+h*.822,pz,.14*r,.139*r,.14*r,'#1c515c');
  b.ellipse(px,y+h*.551,pz,.18*r,.054*r,.17*r,brass);
  b.taper([px,y+h*.162,pz],[px,y+h*.366,pz],.097*r,.088*r,oak);
 }
 b.ellipse(x,y+h+r*1.962,z,.115*r,.144*r,.115*r,gold);
}

function pine(b,x,y,z,h,i){
 b.turn(x,y,z,[[0,.064*h,oak],[.24*h,.056*h,oak],[.26*h,.272*h,forest],[.514*h,.175*h,'#508955'],
  [.53*h,.208*h,'#2e7a4f'],[.924*h,.053*h,i%2?'#8fb838':'#4ca674'],[h,0,'#8bca56']],7);
}

function mill(a,p,x,y,z,s,detail){
 const {join,relief}=a;
 const g=join(p,x,y,z);g.scale.setScalar(s);
 const h=detail?1.61:1.11;
 detailMesh(relief(g,'windward-granary',b=>{
  stone(b,0,0,0,1.34,detail?1:4);
  tower(b,0,0,0,.399,h);
  b.ellipse(0,.316,.38,.137,.246,.058,oak);
  for(const k of sides){
   for(let i=0;i<4;i++)pine(b,k*(.596+.113*i),0,.435-i*.265,.487+.145*i,i);
   for(let i=0;i<4;i++)b.ellipse(k*(.4+.099*i),.045,.678-i*.078,.146,.13,.18,i%2?'#dbb13e':'#f1df97');
  }
 }));
 const sails=join(g,0,h-.312,.53);
 detailMesh(relief(sails,'quilted-sails',b=>{
  for(let j=0;j<4;j++){
   const t=j*turn/4,u=cos(t),v=sin(t),r=detail?1:.82;
   b.taper([0,0,0],[u*r,v*r,0],.032,.019,oak);
   for(let k=3;k<=9;k++){
    const px=u*r*.1*k,py=v*r*.1*k;
    b.taper([px,py,0],[px-v*.218*r,py+u*.218*r,0],.057*r,.054*r,k===8||k===4?red:sailcloth,5);
   }
  }
  b.ellipse(0,0,.039,.131,.131,.098,brass,10);
  b.ellipse(0,0,.093,.073,.073,.055,gold);
 }));
 return t=>{sails.rotation.z=t*.493+.32;g.position.y=y+.062*sin(t*.79+x)};
}

function detailMesh(mesh){
 mesh.castShadow=false;mesh.receiveShadow=false;
 return mesh;
}
function dock(a,p,x,y,z,s){
 const g=a.join(p,x,y,z);g.scale.setScalar(s);
 detailMesh(a.relief(g,'promenade',b=>{
  stone(b,0,0,0,2,8);
  b.turn(0,0,-.158,[[0,1.32,'#905234'],[.213,1.32,brass],[.276,1.374,cream],[.32,1.33,gold],[.337,0,'#efa966']],21);
  for(let j=0;j<5;j++){
   const x=(j-2)*.465;
   tower(b,x,.31,-.684,.223,1.31+.412*sin(j*4.823),j%2?teal:red);
  }
  // Island's central observatory, glazed cupola and meridian needle.
  b.turn(0,.318,0,[[.004,.535,ink],[1.467,.535,'#ffedb3'],[1.49,.614,brass],[1.57,.646,teal],
   [1.658,.633,'#31a18b'],[1.889,.567,teal],[2.167,.272,teal],[2.224,.144,brass],[2.27,.073,gold],[2.42,.042,brass],[2.782,.011,gold]],24);
  b.ellipse(0,2.87,0,.087,.095,.087,brass,8);
  b.blade(0,3.041,0,0,.377,-.192,.071,red,gold);
  for(let i=0;i<12;i++){
   const t=i*turn/12,px=sin(t),pz=cos(t);
   b.taper([px*.591,1.961,pz*.591],[px*.527,2.2,pz*.527],.026,.018,gold);
   b.taper([px*.527,2.2,pz*.527],[px*.216,2.51,pz*.216],.018,.021,gold);
   b.taper([px*.53,1.197,pz*.53],[px*.53,1.674,pz*.53],.069,.083,teal);
  }
  for(const k of sides){
   tower(b,.738*k,.277,.374,.247,1.217);
   tower(b,1.273*k,0,-.343,.249,1.667,teal);
   tower(b,1.183*k,0,.771,.274,.754);
   for(let i=0;i<3;i++)pine(b,k*(1.314+.133*i),.01,.191+.19*i,.753-i*.159,i);
  }
  // Small shops and timber arches at the base of the dome.
  for(let i=-3;i<=3;i++){
   const px=i*.239;
   b.taper([px,.258,1.073],[px,.794,1.073],.051,.053,oak);
   b.taper([px,.263,1.04],[px,.371,1.055],.079,.072,brass);
   if(i<3)b.taper([px-.01,.729,1.146],[px+.236,.729,1.146],.151,.148,i%2?red:sailcloth,8);
   b.taper([px,0,1.497],[px,.184,1.497],.031,.026,brass);
  }
  b.taper([-.73,.188,1.49],[.73,.188,1.49],.039,.039,brass);
  for(let j=0;j<3;j++)b.taper([-.765,.272+j*.123,.983],[.893,.272+j*.123,.983],.139,.139,j===2?teal:oak,7);
 }));
 // Vertical ribbons of water, with highlights travelling along the stream.
 const fall=a.join(g,.647,-.142,1.86);
 detailMesh(a.relief(fall,'aqua-channel',b=>{
  for(let i=0;i<6;i++){
   const px=(i-2.5)*.078,pz=-.353*px,l=2.127+.191*cos(i);
   b.taper([px,.196,pz-.324],[px,.162,pz-.029],.061,.063,'#97eef4',7);
   b.ellipse(px,.168+.033*sin(i),pz-.016,.076,.027,.088,'#fffde7',8);
   b.taper([px,.172,pz-.039],[px,.105,pz+.036],.062,.06,'#9df9ee',6);
   b.taper([px,.132,pz+.035],[px,-l,pz+.091],.065,.04,i%2?'#45cddb':'#65daef',7);
   b.taper([px,-l+.095,pz+.089],[px*.984,-l-.371,pz+.102],.047,.031,'#ccffff',6);
  }
 }));
 const foam=a.join(fall);
 const foamParts=[];
 for(let i=0;i<3;i++){
  const trail=detailMesh(a.relief(foam,'fall-current',b=>{
   for(let j=0;j<3;j++){
    const px=(j-1)*.117+.036*i;
    b.ellipse(px,-.089*j,.1-.353*px,.018,.171,.026,'#f1ffef',6);
   }
  }));
  foamParts.push(trail);
 }
 return t=>{
  g.position.y=y+.035*sin(t*.62);
  for(const [i,o] of foamParts.entries()){
   const k=(t*.617+i/3)%1;
   o.position.y=-k*2.31;
   o.scale.y=sin(k*Math.PI);
  }
 };
}

// A spindle stitched from alternating gores. The gondola, keel, fins and
// four stays share a mesh; propellers are the only articulated parts.
function airship(a,parent,x,y,z,size,speed,tint,heading){
 const g=a.join(parent,x,y,z);g.scale.setScalar(size);g.rotation.y=heading;
 const hull=a.join(g);hull.rotation.z=Math.PI*.5;
 detailMesh(a.relief(hull,'passenger-envelope',b=>{
  const ring=[[-1.42,.018,brass],[-1.265,.285,gold],[-1.016,.467,tint],[-.892,.518,sailcloth],
   [-.703,.582,sailcloth],[-.62,.595,tint],[-.538,.604,gold],[-.492,.608,tint],
   [-.344,.625,tint],[.423,.623,tint],[.569,.616,gold],[.67,.583,tint],[.857,.514,sailcloth],
   [1.044,.436,sailcloth],[1.225,.281,tint],[1.282,.226,brass],[1.34,.126,gold],[1.391,.012,brass]];
  b.turn(0,0,0,ring,26);
  for(let i=0;i<10;i++){
   const u=cos(i*turn/10),v=sin(i*turn/10);
   for(let j=2;j<ring.length-2;j++){
    const [h0,r0]=ring[j-1],[h1,r1]=ring[j];
    b.taper([u*r0,h0,v*r0],[u*r1,h1,v*r1],.011,.012,'#e2b77b',5);
   }
  }
 }));
 detailMesh(a.relief(g,'packet-gondola',b=>{
  b.turn(-.132,-1.198,0,[[.012,.174,ink],[.083,.27,oak],[.18,.341,'#ba5429'],[.22,.372,brass],[.239,.377,oak],[.257,.353,gold],[.268,0,oak]],13,2.4,.803);
  for(const k of sides){
   for(let i=-1;i<2;i++){
    const u=i*.381;
    b.taper([u-.111,-1.017,.21*k],[u-.111,-.486,.302*k],.013,.011,ink);
    b.taper([u-.111,-1.017,.21*k],[u+.229,-.44,.381*k],.013,.011,ink);
   }
   b.blade(.893,0,0,0,.713,k*.69,.23,tint,gold);
   b.taper([.943,-.24,.112*k],[1.552,-.382,.293*k],.162,.036,'#a7331d');
   b.ellipse(.722,-.243,.473*k,.188,.121,.123,teal,10);
   for(let i=0;i<6;i++){
    const px=(i-2.5)*.192-.106;
    b.ellipse(px,-1.047,k*(.277-Math.pow(px+.097,2)*.193),.041,.041,.019,gold,7);
   }
  }
  b.ellipse(.857,.616,.026,.122,.069,.108,brass,8);
  b.taper([.853,.642,.025],[.853,.936,.025],.019,.017,ink);
  b.blade(.857,.896,.025,0,.374,-.108,.092,teal,gold);
  b.turn(-.551,-.945,-.024,[[0,.149,teal],[.196,.118,'#65ced7'],[.209,.162,ink],[.28,.098,teal],[.289,.009,brass]],12,1.6,1);
  for(let j=0;j<3;j++)b.taper([-.661+j*.104,-.92,.112],[-.661+j*.104,-.736,.108],.012,.016,brass);
 }));
 const props=sides.map(k=>{
  const p=a.join(g,.956,-.244,.478*k);
  detailMesh(a.relief(p,'propeller',b=>{
   b.taper([-.176,0,0],[.04,0,0],.062,.039,gold);
   for(let i=0;i<3;i++)b.taper([0,0,0],[0,.249*cos(i*turn/3),.249*sin(i*turn/3)],.046,.023,cream);
  }));
  return p;
 });
 return t=>{
  g.position.x=x-.89*size*sin(t*speed);
  g.position.y=y+.117*size*sin(t*.813);
  g.rotation.z=.029*cos(t*.712);
  for(const p of props)p.rotation.x=t*5;
 };
}

// The second visit looks down on the same working harbour from the pier.
export {airship as portAirship, mill as portMill, dock as portDock};
export function makeCloudHarbour(a,root){
 const {T,join,ball,relief,shine}=a;
 const back=join(root);
 const dome=new T.SphereGeometry(31,24,45);
 const pts=dome.getAttribute('position'),rgb=[],c=new T.Color(),blue=new T.Color('#3aa1d2');
 for(let i=0;i<pts.count;i++){
  c.set('#fff4cc').lerp(blue,ramp(pts.getY(i),-8,6));
  rgb.push(c.r,c.g,c.b);
 }
 dome.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 detailMesh(a.mesh(back,dome,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,toneMapped:false})));
 const mills=[mill(a,back,-2.209,.15,-7.436,1.026,true),mill(a,back,4.991,.118,-8,.926,false)];
 const ports=[dock(a,back,1.532,.233,-9.148,1.131),dock(a,back,-5.913,.608,-18.633,1.347)];
 const vessels=[airship(a,back,1.687,5.262,-6.413,1.097,.357,'#ca4828',-.35),
  airship(a,back,-.698,2.291,-5.917,.447,.493,'#12837b',-.61),
  airship(a,back,3.762,3.342,-13.636,.547,-.334,'#dc872e',2.92)];
 detailMesh(relief(back,'harbour-archipelago',b=>{
  for(let i=0;i<10;i++){
   const s=.778+.329*cos(i*5.19);
   const x=7.311*sin(i*4.589),y=2.404+2.859*cos(i*2.34),z=-19.41-1.491*sin(i*.543);
   stone(b,x,y,z,s,i);
   for(let k=-1;k<=1;k++)tower(b,x+s*k*.314,y,z,s*.169,s*(k?1.21:1.752),i%2?red:teal);
  }
  // Sweeping anchored bridge above the cloud inversion.
  for(let i=0;i<28;i++){
   const x=-1.433+i*.075,z=-7.358-i*.037,y=.072+.135*cos(i*turn/28)+.121+i*.003;
   b.taper([x,y,z],[x+.073,y,z-.041],.112,.109,oak);
   if(i%3===0)b.taper([x,y,z+.114],[x,y+.25,z+.114],.01,.01,ink);
   b.taper([x,y+.256,z+.114],[x+.074,y+.256,z+.073],.017,.015,brass);
  }
 }));
 const clouds=join(back);
 detailMesh(relief(clouds,'sunlit-cloudbanks',b=>{
  for(let i=0;i<96;i++){
   const x=(i%11-5)*1.68+.681*sin(i*4.64),z=-3.04-i%8*1.66;
   const y=-1.594+(i%5)*.138-.171*Math.abs(z);
   b.ellipse(x,y,z,1.383,.863+sin(i*.39)*.26,1.482,i%3?'#fffcde':'#c1e4eb',13);
  }
  for(let i=0;i<19;i++){
   const x=(i%3?1:-1)*(1.629+i*.479),y=5.381+sin(i*2.13)*4.074;
   for(let j=-1;j<=1;j++)b.ellipse(x+j*.607,y-.086*Math.abs(j),-16.331,.625,.167+.161*(1-Math.abs(j)),.631,'#fff7d4',11);
  }
 }));
 const sun=ball(back,new T.MeshBasicMaterial({color:'#fffeda'}),-3.246,5.993,-17.412,.748,.748,.748);
 detailMesh(sun);
 shine(back,'#fffbb5',-3.246,5.993,-16.484,8.97,8.683,.827);
 return (t,rise=0)=>{
  back.position.y=rise;
  for(const v of vessels)v(t);
  for(const f of mills)f(t);
  for(const d of ports)d(t);
  clouds.position.x=.513*sin(t*.149);
 };
}
