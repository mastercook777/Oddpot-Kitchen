// CLOUD02. The landing, furniture and ferries are separate from the inn.
import {boathouse} from './three_cloud_boathouse.js?v=cb3-cloud02';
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
 const z=base.aspect>=1?13.551:13.184;
 const half=Math.max(4.315/base.aspect,base.aspect>=1?5.088:3.693);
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

// The far air is a vertical colour gradient under the actual cloud banks.
// Only statically distant objects receive aerial tint; seats stay crisp.
function harborAir(a,p){
 const T=a.T,light={value:0};
 const paint=new T.ShaderMaterial({
  uniforms:{light},depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 vUv;
    void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}`,
  fragmentShader:`varying vec2 vUv;
  uniform float light;
  void main(){
   vec2 uv=vUv;
   float height=clamp(uv.y+.075*cos(4.5*uv.x+uv.y*1.5),0.,1.);
   vec3 day=mix(vec3(.138,.437,.666),vec3(.336,.737,.875),smoothstep(.0,.78,height));
   day=mix(day,vec3(.935,.876,.658),smoothstep(.61,1.,height));
   vec3 midnight=mix(vec3(.025,.108,.244),vec3(.009,.021,.099),height);
   vec3 dusk=vec3(.192,.069,.071)*4.*light*(1.-light);
   gl_FragColor=vec4(mix(day,midnight,light)+dusk,1.);
   #include <colorspace_fragment>
  }`
 });
 const sky=a.mesh(p,new T.PlaneGeometry(2,2),paint);
 sky.name='harbor-air';sky.renderOrder=-100;
 sky.frustumCulled=sky.castShadow=sky.receiveShadow=false;
 const high=a.join(p);
 const lights=a.relief(high,'courier-lights',b=>{
  for(const [x,d] of [[1.48,-7.32],[8.41,-7.2],[16.47,-.376],[-6.157,2.47]]){
   for(let k=0;k<7;k++)b.ellipse(x-.894+.288*k,-1.43+.066*cos(3*k),d+.022*k,.043,.05,.043,gold);
  }
 });
 lights.material.emissive=new T.Color('#ffbd51');
 lights.castShadow=lights.receiveShadow=false;
 return night=>{light.value=night;lights.visible=night>.55;lights.material.emissiveIntensity=night*1.42;};
}
function waterfront(a,p){
 const backdrop=a.join(p);
 const quay=portDock(a,backdrop,8.71,-2.95,-8.89,.99);
 const sails=portMill(a,backdrop,.536,-2.486,-8.18,.97,true);
 const vessel=portAirship(a,backdrop,4.379,.245,-5.318,.76,.22,red,-.42);
 const skiff=portAirship(a,backdrop,9.74,-.82,18.405,1.808,.16,teal,.848);
 const outer=portMill(a,backdrop,-6.56,-2.149,1.848,1.48,false);
 const far=portMill(a,backdrop,17.16,-2.469,-.045,1.38,true);
 const south=portAirship(a,backdrop,-4.426,-4.49,10.86,1.341,.163,blue,-.86);
 const air=harborAir(a,p);
 const puffs=a.join(backdrop);
 // Move whole banks, leaving large openings through to the blue air below.
 const mist=a.relief(puffs,'inversion',b=>{
  for(const [x,y,z,r] of [[-7,-6,-8,2.48],[12,-8,-12,2.91],[19,-11,3,3.19],[0,-8,17,2.62],
    [-3,-7,4,2.35],[15,-7,14,2.785],[2,-9,-21,3.55],[-14,-7,15,4.2],[22,-8,-4,3.53],
    [9,-7,10,2.52],[12,-8,-4,2.75],[-2,-6,-11,1.86],[-11,-7,-.12,1.261],
    [-4,-5,9.5,2.365],[6,-9,14.812,1.529],[5,-5,-9.05,1.827],[.625,-5.55,17.165,2.734]]){
   for(let i=-3;i<4;i++){
    const h=(.373+.175*cos(i*1.74+x))*r;
    const u=x+i*r*.603,v=y-.134*Math.abs(i),d=z+.268*r*sin(i*2.6);
    b.ellipse(u,v,d,.926*r,h,.564*r,i%2?'#eef9fc':'#c9e4f2',11);
    b.ellipse(u+.191*r,v-.264,d+r*.469,.721*r,.66*h,.39*r,'#fff4d8',9);
   }
  }
 });
 const fade=new a.T.Color('#9ed2e0'),dark=new a.T.Color('#365f90');
 const distant=new Set();
 backdrop.traverse(o=>{
  o.castShadow=false;o.receiveShadow=false;
  if(o.isMesh&&o.material?.emissive)distant.add(o.material);
 });
 return (t,night)=>{
  air(night);
  for(const mat of distant){
   mat.color.setScalar(mat===mist.material?.653:.684);
   mat.emissive.copy(fade).lerp(dark,night);
   mat.emissiveIntensity=mat===mist.material?.265:.173;
  }
  vessel(t);skiff(t);sails(t);quay(t);far(t);south(t);outer(t);
  puffs.position.x=.73*sin(t*.071);
  mist.position.y=.14*cos(t*.115);
 };
}


const brassWire='#9d672f';

function signboard(a,p){
 // The wind vane above the gate has the silhouette of a steaming bun.
 const sign=a.join(p,4.41,2.292,2.019);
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
  for(const k of sides)for(let i=0;i<6;i++){
   const at=n=>[4.41+k*(1.44+n*.336),2.806-.383*sin(Math.PI*n/6),2.017-.306*n/6];
   const v=at(i+.5);
   b.taper(at(i),at(i+1),.019,.02,rope);
   b.taper(v,[v[0],v[1]-.315,v[2]+.11],.143,.005,i%3===0?red:i%3===1?cream:green,5);
  }
 });
 const flags=sides.map(k=>{
  const mast=a.join(p,k<0?.481:8.326,0,k<0?3.12:5.12);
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
 const winch=a.join(p,.58,0,9.824);
 winch.rotation.y=Math.PI;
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
 const canopy=a.join(p);
 a.relief(canopy,'beacon-lines',b=>{
  for(const k of sides){
   const points=k<0?[[.48,3.19],[.50,5.123],[.49,8.08],[1.057,11.61],[2.19,12.82]]:
    [[7.41,3.65],[8.47,5.14],[9.387,8.02],[8.99,10.12],[6.887,12.74]];
   for(let i=0;i<5;i++){
    const [x,z]=points[i],y=i===4?1.631:1.343;
    b.taper([x,.14,z],[x,y,z],.062,.051,blue);
    if(i>0){
     const [u,d]=points[i-1];
     const pt=j=>[u+(x-u)*j/6,1.535+(y-1.343)*j/6-.214*sin(Math.PI*j/6),d+(z-d)*j/6];
     for(let j=0;j<6;j++)b.taper(pt(j),pt(j+1),.011,.011,rope);
    }
    b.turn(x,y,z,[[0,.158,copper],[.071,.211,gold],[.386,.212,gold],[.427,.247,teal],[.537,.084,blue],[.592,0,gold]],10);
    const glow=a.shine(canopy,'#ffbb41',x,y+.266,z+.127,1.665,1.716);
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
 // The rail lamps clear the foreground for the reunion. Hang the festoon
 // between two deck sockets behind the rear bench, above the speaking cast.
 const festival=[];
 a.relief(meal,'night-shift-festoons',b=>{
  const cord=i=>[-3.575+i*.446875,3.002-.647*sin(Math.PI*i/16),-2.176];
  for(const k of sides){
   const x=3.575*k,z=-2.176;
   b.turn(x,0,z,[[0,.158,teal],[.246,.119,copper],[.307,.125,gold],[.356,.073,blue],[2.933,.065,teal],[3,.112,gold],[3.123,.091,cream],[3.19,0,gold]],10);
   b.taper([x,.264,z],[x-k*.49,.041,z-.27],.04,.054,rope);
  }
  for(let i=0;i<16;i++)b.taper(cord(i),cord(i+1),.018,.019,rope,7);
  for(let i=1;i<16;i++){
   const [x,y,z]=cord(i);
   if(i%2){
    b.taper([x,y,z],[x,y-.318,z+.075],.122,.012,i%4===1?green:red,4);
    continue;
   }
   const drop=i%4===0?.362:.269;
   b.taper([x,y,z],[x,y-drop,z],.019,.016,rope,7);
   b.turn(x,y-drop,z,[[-.446,0,gold],[-.398,.048,red],[-.246,.034,red],[-.195,.107,teal],[-.135,.152,copper],[-.115,.168,gold],[-.055,.198,cream],[.064,.196,cream],[.127,.166,gold],[.153,.14,copper],[.187,.117,teal],[.213,0,gold]],12);
   festival.push(a.shine(meal,'#ffab45',x,y-drop,z+.194,1.38));
  }
 });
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
  canopy.visible=!feast;
  if(feast)for(const [i,g] of festival.entries())g.material.opacity=.67+.093*sin(t*2.37+i);
  table.position.set(feast?5:1.062,feast?.031:-.035,feast?12.42:17.662);
  if(feast)for(let i=0;i<4;i++)air?.steam(5+(i-1.5)*.766,1.113,12.74,.31);

  for(const [i,glow] of lamps.entries()){
   glow.material.opacity=(.16+.55*strength)*(1+.061*Math.sin(2.85*t+i));
   const {x,y,z}=glow.position;
   if(!feast)air?.add(x,y,z,1.99,.79*strength);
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
 const small=mug(root,2.391,.717,5.503,false);
 const stars=[[-1.644,1.714,2.181],[2.334,2.883,1.60],[-4.532,3.27,3.119]].map(([dx,y,z],i)=>{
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
 const hook=a.relief(root,'badge-hook',b=>b.taper([3.356,1.716,2.161],[3.356,2.13,2.161],.031,.027,copper));
 const strap=a.relief(root,'temporary-freight-seal',b=>b.taper([6.934,.858,1.46],[7.339,2.883,1.60],.061,.051,teal));
 return progress=>{
  for(const [i,pin] of stars.entries())pin.visible=progress.stars>i;
  hook.visible=stars[0].visible&&progress.tier>=2;
  strap.visible=stars[1].visible;
  if(stars[0].visible)stars[0].position.y=progress.tier>=2?1.713:.946;
  if(progress.flags?.tin)small.position.set(5.923,.778,1.619);
  else small.position.set(2.391,.717,5.503);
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
 const deck=boathouse(artist,parts[0]);
 const sign=signboard(artist,parts[1]),lift=baggage(artist,parts[2]),lights=returning(artist,parts[3]);
 const nightSky=new T.Color('#273c69');
 return {root,artist,parts,update(t,progress,night,lamps,calm,air){
  const clock=calm?0:t;
  const tier=Math.max(1,Math.min(4,Math.trunc(progress.tier)||1));
  for(const [i,p] of parts.entries())p.visible=i<tier;
  scene.background.set('#75c5da').lerp(nightSky,night);
  water(clock,night);deck(clock,lamps);awards(progress);
  if(tier>=2)sign(clock);
  if(tier>=3)lift(clock);
  if(tier>=4)lights(clock,lamps,air,['return','supper'].includes(progress.scene?.id));
  return tier;
 }};
}
