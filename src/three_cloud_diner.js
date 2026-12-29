// The retired ferry platform is exposed on three sides. Keep all posts,
// hoists, railings and gangways outside the actual DINER_FLOOR route graph.
import {atelier,sides} from './three_finale_props.js?v=cb3-art37';
import {portAirship,portDock,portMill} from './three_finale_harbour.js?v=cloud01';
import {bakeJoint} from './three_hearth_chef.js?v=art31';

const blue='#174959',teal='#167679',green='#34a39b',cream='#fff0bf',white='#fff9de';
const copper='#bb6834',gold='#ffbf5a',red='#cb4730',oak='#864128',rope='#f0be79',ink='#433347';
const sin=Math.sin,cos=Math.cos;

export const isCloudDiner=s=>!!s?.cb3Trial&&s.activeWorld==='cloud'&&s.cloudProgress?.harbor===1;

export function harborFrame(base,scene){
 // One establishing shot across the apron for the reunion. Other scenes
 // retain the full working envelope and every interactive projection.
 if(!['return','supper'].includes(scene?.id))return base;
 const z=base.aspect>=1?12.36:13.184;
 const half=Math.max(4.315/base.aspect,3.693);
 const distance=half/Math.tan(11*Math.PI/180);
 return {...base,half,target:[5,0,z],position:[5,.8*distance,z+.6*distance],
  view:'ferry-table',projection:'perspective',cameraProfile:'harbor',fov:22};
}

// Two bands wrap the woven basket and both ends of its lifting handle
// attach to the lid. The valve is static, steam follows the actual job.
export function dressCloudSteamer(a,p){
 a.relief(p,'vented-basket',b=>{
  for(const y of [.863,1.096]){
   b.turn(0,y,0,[[-.075,.435,teal],[-.052,.447,gold],[-.039,.434,oak],[.031,.435,oak],[.052,.446,teal],[.075,.434,green]],24);
   for(let j=0;j<23;j++){
    const u=2*Math.PI*j/23;
    b.taper([.435*sin(u),y-.041,.435*cos(u)],[.435*sin(u+.045),y+.041,.435*cos(u+.045)],.012,.012,rope);
   }
  }
  b.turn(0,1.254,0,[[-.037,.455,copper],[-.01,.467,gold],[.022,.469,teal],[.037,.42,cream],[.042,.296,rope],[.043,.112,teal],[.048,0,teal]],24);
  for(const k of sides){
   b.taper([k*.154,1.294,0],[k*.131,1.408,0],.027,.033,copper);
   b.taper([k*.386,1.076,-.047],[k*.568,1.076,.021],.052,.044,blue);
   b.ellipse(k*.552,1.076,.023,.064,.047,.109,gold);
  }
  b.taper([-.145,1.405,0],[.145,1.405,0],.036,.036,gold,10);
  for(let i=0;i<5;i++)b.ellipse((i-2)*.097,1.294,.246,.027,.011,.026,blue);
 });
}

function waterfront(a,p){
 const backdrop=a.join(p);
 const quay=portDock(a,backdrop,8.43,-2.95,-7.07,1.236);
 const sails=portMill(a,backdrop,1.08,-2.486,-6.56,1.012,true);
 const vessel=portAirship(a,backdrop,4.13,.77,-4.95,1.05,.22,red,-.42);
 const skiff=portAirship(a,backdrop,9.28,-1.21,19.02,1.34,.31,teal,.47);
 const outer=portMill(a,backdrop,-6.56,-2.149,1.848,1.48,false);
 const far=portMill(a,backdrop,17.16,-2.469,-.045,1.38,true);
 const south=portAirship(a,backdrop,-4.426,-4.49,10.86,1.341,.163,blue,-.86);
 const puffs=a.join(backdrop);
 // Move whole banks, leaving large openings through to the blue air below.
 const mist=a.relief(puffs,'inversion',b=>{
  for(const [x,y,z,r] of [[-9,-6,-8,2.748],[11,-8,-13,2.61],[19,-11,3,3.219],[1,-8,17,2.62],
    [-4,-7,2,2.35],[15,-7,14,2.785],[2,-9,-21,3.55],[-14,-7,15,4.2],[22,-8,-4,3.53],
    [7,-7,10,2.194],[4,-8,-4,1.752],[.21,-6,-11,1.577],[-11,-7,-.12,1.261]]){
   for(let i=-3;i<4;i++){
    const h=(.43+.223*cos(i*1.74+x))*r;
    const u=x+i*r*.603,v=y-.134*Math.abs(i),d=z+.268*r*sin(i*2.6);
    b.ellipse(u,v,d,.814*r,h,.634*r,i%2?'#fff9e2':'#daf1f2',13);
    b.ellipse(u+.191*r,v-.264,d+r*.469,.563*r,.66*h,.428*r,'#fffbe1',9);
   }
  }
 });
 backdrop.traverse(o=>{o.castShadow=false;o.receiveShadow=false;});
 return t=>{
  vessel(t);skiff(t);sails(t);quay(t);far(t);south(t);outer(t);
  puffs.position.x=.73*sin(t*.071);
  mist.position.y=.14*cos(t*.115);
 };
}

function structure(a,p){
 const beam=(...args)=>a.block(p,...args,.018);
 for(const k of sides){
  const x=5+5.1*k;
  beam(blue,x,-.077,8.68,.29,.58,15.78);
  beam(green,x,.185,8.68,.36,.105,15.83);
  for(let j=0;j<=5;j++){
   const z=1.14+j*3.03;
   beam(oak,x,.47,z,.189,.95,.189);
   beam(copper,x,.849,z,.244,.163,.244);
   beam(gold,x,.978,z,.208,.061,.208);
  }
  for(const z of [1.12,16.2])beam(blue,5+k*2.969,-.17,z,4.225,.46,.31);
  for(const x of [5+k*1.61,5+k*4.77]){
   beam(blue,x,1.473,1.19,.239,2.948,.286);
   beam(gold,x,.417,1.19,.285,.102,.33);
   beam(copper,x,2.429,1.19,.285,.102,.33);
  }
  beam(teal,5+k*3.196,1.437,1.256,3.023,2.76,.163);
  for(let j=-2;j<=2;j++)beam(j%2?teal:green,5+k*3.196+j*.579,1.6,1.351,.55,2.227,.05);
  for(const y of [.436,2.67])beam(oak,5+k*3.19,y,1.416,3.016,.113,.158);
  beam(cream,5+k*3.19,2.823,1.28,3.423,.18,.873);
  for(let i=-2;i<=2;i++)beam(i%2?green:teal,5+k*3.19+i*.663,2.968,1.156,.657,.203,1.027).rotation.x=.18;
  beam(copper,5+k*3.19,2.931,1.702,3.519,.121,.133);
  // Keep the gangway and the centre of the queue completely clear.
  const gate=5+k*3.36;
  beam(blue,gate,.216,13.925,3.409,.405,.186);
  beam(green,gate,.416,13.925,3.551,.119,.286);
  for(const x of [5+k*1.609,5+k*4.939]){
   beam(oak,x,.527,13.921,.194,1.045,.214);
   beam(gold,x,.962,13.921,.247,.118,.263);
  }
  beam(teal,gate,.328,15.97,2.475,.134,.42);
  for(const x of [gate-.962,gate+.962])beam(oak,x,.172,15.97,.115,.324,.33);
 }
 // Brass-edged baggage ramp from the queue to the launch.
 for(let i=0;i<32;i++)beam(i%2?oak:'#a95d38',5,-.067,16.68+i*.359,3.18,.199,.344);
 for(const x of [3.46,6.54])beam(copper,x,.081,22.27,.105,.185,11.492);
 bakeJoint(a.T,p,new a.T.MeshStandardMaterial({vertexColors:true,roughness:.84}));
 a.relief(p,'mooring-lines',b=>{
  for(const k of sides){
   const x=5+5.1*k;
   for(let j=0;j<5;j++)for(let i=0;i<8;i++){
    const point=u=>[x,.783-.291*sin(u*Math.PI/8),1.14+3.03*(j+u/8)];
    b.taper(point(i),point(i+1),.038,.039,rope);
   }
   const near=5+k*1.498;
   for(const dx of [1.609,4.939]){
    const post=5+k*dx;
    b.turn(post,1,13.921,[[0,.18,teal],[.083,.14,copper],[.277,.147,cream],[.31,.208,gold],[.45,0,teal]],12);
   }
   for(let i=0;i<4;i++){
    const x=5+k*(1.906+i*.934);
    b.taper([x,.254,13.813],[x,.254,14.022],.057,.057,gold,8);
   }
   b.taper([near,.761,1.178],[near,2.48,1.178],.042,.04,brassWire);
   for(let j=0;j<7;j++){
    const z=16.685+j*1.789,x=5+k*1.54;
    b.turn(x,.112,z,[[0,.113,blue],[.662,.093,teal],[.712,.136,copper],[.749,.135,gold],[.755,0,gold]],11);
    if(j>0)b.taper([x,.634,z-1.802],[x,.634,z],.033,.031,rope);
   }
  }
  b.taper([3.41,.848,1.17],[6.59,.848,1.17],.071,.071,oak);
  for(let j=-3;j<=3;j++)b.taper([5+j*.416,.036,1.17],[5+j*.416,.854,1.17],.034,.034,copper);
 });
}
const brassWire='#9d672f';

function signboard(a,p){
 // The wind vane above the gate has the silhouette of a steaming bun.
 const sign=a.join(p,5,2.32,1.42);
 a.block(sign,oak,0,0,0,2.877,.936,.215,.094);
 a.block(sign,gold,0,0,.084,2.712,.846,.129,.061);
 a.block(sign,blue,0,0,.139,2.624,.774,.093,.061);
 a.relief(sign,'ferry-badge',b=>{
  for(const k of sides){
   b.taper([k*1.055,.417,0],[k*1.28,.812,0],.043,.043,copper);
   b.ellipse(k*1.07,.018,.193,.058,.056,.033,gold);
   for(let j=0;j<3;j++){
    b.taper([k*.38,-.157+j*.086,.196],[k*(.68+j*.094),-.114+j*.105,.196],.028,.012,cream);
   }
   b.blade(k*1.43,-.153,.014,k===1?0:Math.PI,.511,.294,.117,green,cream);
  }
  b.taper([-1.696,.718,-.078],[1.696,.718,-.078],.099,.099,teal);
  b.turn(0,-.258,.198,[[0,.132,cream],[.05,.136,cream],[.117,.268,gold],[.182,.364,cream],[.207,.364,gold]],20,1,.27);
  for(let i=-1;i<=1;i++){
   b.taper([i*.132,.004,.198],[i*.132-.051,.112,.198],.027,.037,gold);
   b.taper([i*.132-.051,.112,.198],[i*.13,.251,.198],.037,.009,cream);
  }
 });
 a.relief(p,'port-bunting',b=>{
  for(const k of sides)for(let i=0;i<7;i++){
   const x=5+k*(1.87+i*.46), y=.908-.224*sin(Math.PI*(i+.5)/7);
   b.taper([x-.234,y+.023,13.962],[x+.234,y+.023,13.962],.019,.02,rope);
   b.taper([x,y,13.962],[x,y-.315,14.107],.193,.005,i%3===0?red:i%3===1?cream:green,5);
  }
 });
 const flags=sides.map(k=>{
  const mast=a.join(p,5+5.069*k,0,3.683);
  a.relief(mast,'signal-mast',b=>{
   b.taper([0,0,0],[0,3.174,0],.075,.043,oak);
   b.ellipse(0,3.179,0,.105,.12,.105,gold);
   b.taper([0,3.071,0],[k*.583,2.929,1.023],.047,.044,brassWire);
   b.taper([k*.583,2.929,1.023],[0,.913,0],.025,.023,rope);
  });
  // Cloth stitched in depth. At rest its bottom edge lies outside the rail.
  const pennant=a.join(mast,0,3.044,0);
  a.relief(pennant,'striped-sail',b=>{
   for(let i=0;i<12;i++){
    const v=i/12,c=i%5<2?cream:k>0?red:teal;
    b.taper([.031*k,-1.907*v,0],[k*(.618+.152*sin(v*3.19))*(1-v),-.092-v*1.839,1.041*(1-v)],.102,.102,c,7);
   }
  });
  return pennant;
 });
 return t=>{for(const [i,o] of flags.entries())o.rotation.y=.102*sin(t*1.61+i);};
}

function baggage(a,p){
 const winch=a.join(p,10.092,0,8.136);
 for(const z of [-.847,.847]){
  a.block(winch,teal,0,1.618,z,.244,3.236,.231);
  a.block(winch,oak,.391,2.856,z,1.679,.229,.243);
  a.block(winch,copper,.35,2.276,z,.114,1.326,.168).rotation.z=-.729;
  a.hoop(winch,gold,.779,2.631,z,.194,.043).rotation.x=0;
 }
 a.block(winch,blue,.719,2.985,0,.322,.133,2.033);
 const cable=a.join(winch,.781,2.639,0);
 a.relief(cable,'twin-cables',b=>{
  for(const z of [-.847,.847])b.taper([0,0,z],[0,-1,z],.031,.029,ink);
 });
 bakeJoint(a.T,winch,new a.T.MeshStandardMaterial({vertexColors:true,roughness:.76}));
 const lift=a.join(winch,.779,0,0);
 a.block(lift,teal,0,0,0,1.147,.179,1.891);
 a.relief(lift,'cargo-basket',b=>{
  for(const z of [-.847,.847])for(const k of sides)b.taper([0,1.167,z],[k*.519,0,z],.023,.021,rope);
  for(let i=0;i<4;i++){
   const x=(i%2-.5)*.483,z=(Math.floor(i/2)-.5)*.747;
   b.turn(x,.078,z,[[0,.207,oak],[.084,.234,rope],[.334,.209,rope],[.417,.079,copper],[.461,.105,cream],[.496,0,white]],13);
   b.ellipse(x,.296,z+.216,.089,.056,.019,i%2?teal:red);
  }
 });
 return t=>{
  lift.position.y=-1.847+2.761*(.5+.5*Math.sin(t*.59+.91))**2;
  cable.scale.y=2.639-lift.position.y-1.167;
 };
}

function returning(a,p){
 const lamps=[];
 a.relief(p,'beacon-lines',b=>{
  for(const k of sides){
   const x=5+k*5.076;
   for(let i=0;i<5;i++){
    const z=4.17+3.03*i,y=i===4?2.246:1.526;
    b.taper([x,.931,z],[x,y,z],.044,.041,blue);
    b.turn(x,y,z,[[0,.158,copper],[.071,.211,gold],[.386,.212,gold],[.427,.247,teal],[.537,.084,blue],[.592,0,gold]],10);
    const glow=a.shine(p,'#ffbb41',x,y+.266,z+.127,1.665,1.716);
    lamps.push(glow);
   }
  }
 });
 // A night-shift bench runs along the outside of the ramp. It cannot
 // create an extra order slot or block anyone walking up to the entrance.
 const table=a.join(p,1.062,-.035,17.662);
 a.block(table,blue,.161,-.212,0,4.607,.34,2.718);
 for(const k of sides)for(const x of [-1.61,1.61])a.block(table,teal,x,.386,k*.314,.109,.772,.117);
 a.block(table,oak,0,.818,0,3.762,.148,1.134);
 a.block(table,cream,0,.905,0,3.713,.04,.434);
 for(const k of sides){
  a.block(table,teal,0,.379,k*.911,3.722,.089,.304);
  for(const x of [-1.6,1.6])a.block(table,oak,x,.182,k*.911,.161,.362,.17);
 }
 bakeJoint(a.T,table,new a.T.MeshStandardMaterial({vertexColors:true,roughness:.82}));
 a.relief(table,'crew-crockery',b=>{
  for(const k of sides)for(let i=0;i<4;i++){
   const x=(i-1.5)*.766,z=k*.319;
   b.turn(x,.924,z,[[0,.114,green],[.056,.17,white],[.116,.186,cream],[.127,.18,gold],[.092,.142,cream],[.074,0,white]],12);
  }
  b.turn(0,.916,0,[[0,.114,copper],[.067,.15,teal],[.341,.134,green],[.409,.083,cream],[.49,0,gold]],15);
 });
 const meal=a.join(table);
 a.relief(meal,'eight-suppers',b=>{
  for(const k of sides)for(let i=0;i<4;i++){
   const x=(i-1.5)*.766,z=k*.319;
   b.ellipse(x,1.015,z,.139,.048,.141,'#e9bc69',14);
   for(let j=0;j<3;j++){
    const theta=2.094*j+i;
    b.ellipse(x+.077*cos(theta),1.053,z+.077*sin(theta),.032,.031,.033,[cream,'#4e933a',red][j],8);
   }
   for(const sign of sides)b.taper([x+.235,.951,z-.168+sign*.029],[x+.184,.953,z+.137+sign*.029],.013,.021,copper);
  }
 });
 return (t,strength,air,feast)=>{
  meal.visible=feast;
  table.position.set(feast?5:1.062,feast?.031:-.035,feast?12.42:17.662);
  if(feast)for(let i=0;i<4;i++)air?.steam(5+(i-1.5)*.766,1.113,12.74,.31);

  for(const [i,glow] of lamps.entries()){
   glow.material.opacity=(.16+.55*strength)*(1+.061*Math.sin(2.85*t+i));
   const {x,y,z}=glow.position;
   air?.add(x,y,z,1.99,.79*strength);
  }
 };
}

function souvenirs(a,root){
 // The little enamel mug migrates from the door to the pantry only
 // after the conversation about its chipped rim.
 function mug(p,x,y,z,upsideDown){
  const cup=a.join(p,x,y,z);
  a.relief(cup,'enamel-mug',b=>{
   b.turn(0,0,0,[[0,0,teal],[0,.123,teal],[.024,.143,white],[.253,.143,white],[.264,.154,teal],[.284,.151,teal],[.284,.122,white],[.086,.119,cream],[.059,0,cream]],16);
   b.ellipse(0,.147,.133,.052,.069,.024,red);
  });
  a.hoop(cup,teal,.144,.133,0,.078,.024).rotation.x=0;
  if(upsideDown)cup.rotation.x=Math.PI;
  return cup;
 }
 for(let i=0;i<5;i++)mug(root,7.493+.344*i,.758,13.921,true);
 const small=mug(root,9.232,.478,13.921,false);
 const stars=[[-1.018,1.427,1.539],[5.066,3.165,8.888],[-5.044,3.27,3.681]].map(([dx,y,z],i)=>{
  const pin=a.join(root,5+dx,y,z);pin.name='harbor-star-'+(i+1);
  pin.rotation.x=-.66;
  if(i===1)pin.rotation.y=-.536;
  const shape=new a.T.Shape();
  for(let n=0;n<10;n++){
   const theta=n*.2*Math.PI,r=n%2?.132:.295;
   shape[n?'lineTo':'moveTo'](r*sin(theta),r*cos(theta));
  }
  shape.closePath();
  const metal=new a.T.MeshStandardMaterial({color:gold,emissive:'#ff9520',emissiveIntensity:.36,metalness:.24,roughness:.44});
  a.mesh(pin,new a.T.ExtrudeGeometry(shape,{depth:.069,steps:1,bevelThickness:.016,bevelSize:.021,bevelSegments:1}),metal);
  return pin;
 });
 // Brass hook below the trade sign and the winch's pre-connection cap.
 const hook=a.relief(root,'badge-hook',b=>b.taper([3.982,1.386,1.511],[3.982,1.964,1.511],.031,.027,copper));
 const strap=a.relief(root,'temporary-freight-seal',b=>b.taper([9.987,.852,8.89],[10.058,3.19,8.89],.061,.051,teal));
 return progress=>{
  for(const [i,pin] of stars.entries())pin.visible=progress.stars>i;
  hook.visible=stars[0].visible&&progress.tier>=2;
  strap.visible=stars[1].visible&&progress.tier<3;
  if(stars[0].visible)stars[0].position.y=progress.tier>=2?1.427:.956;
  if(progress.flags?.tin)small.position.set(2.11,.648,1.954);
  else small.position.set(9.232,.478,13.921);
  small.rotation.y=progress.flags?.tin?-.582:0;
 };
}

export function makeCloudDiner(T,scene){
 const artist=atelier(T),root=artist.join(scene);
 root.name='waiting-pier';
 const water=waterfront(artist,root),awards=souvenirs(artist,root);
 const parts=['lent-deck','trade-sign','freight-lift','last-ferry'].map(name=>{
  const g=artist.join(root);g.name=name;return g;
 });
 structure(artist,parts[0]);
 const sign=signboard(artist,parts[1]),lift=baggage(artist,parts[2]),lights=returning(artist,parts[3]);
 const nightSky=new T.Color('#273c69');
 return {root,artist,parts,update(t,progress,night,lamps,calm,air){
  const clock=calm?0:t;
  const tier=Math.max(1,Math.min(4,Math.trunc(progress.tier)||1));
  for(const [i,p] of parts.entries())p.visible=i<tier;
  scene.background.set('#75c5da').lerp(nightSky,night);
  water(clock);awards(progress);
  if(tier>=2)sign(clock);
  if(tier>=3)lift(clock);
  if(tier>=4)lights(clock,lamps,air,['return','supper'].includes(progress.scene?.id));
  return tier;
 }};
}
