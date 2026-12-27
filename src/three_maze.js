// ART37. The masonry, mechanisms and landmarks use the same grid as motion.
// Dynamic fixtures keep their pivots. Only structural changes replace the room.
import {carving,workshopRandom} from './three_artisan.js?v=hl8';
import {makeOrganicCanopy,makeArtRock,makeArtShrub} from './three_y5d_landscape.js?v=hl8';
import {paintMaze2D} from './field_maze.js?v=cb3-art37';

const tau=Math.PI*2,sides=[-1,1];
const brass='#d89640',gold='#ffe683',dark='#362836',ash='#505155',wood='#79442a',red='#ba4727',teal='#26736b',mint='#82f8e5';
const dirs={n:[0,-1],s:[0,1],w:[-1,0],e:[1,0]};
const palettes={
 // One hue and architectural accent per court. The crowns, signboards and
 // thresholds on both sides of a door carry its destination's local colour.
 entry:['#7c7053','#b09569','#88aa4e','#356149','#658747'],
 hub:['#825944','#c68e59','#e2b476','#347366','#893f2c'],
 mill:['#62392a','#995029','#c98146','#e2a34a','#64382b'],
 forge:['#573335','#81423a','#a96146','#e55426','#722318'],
 pond:['#386658','#639483','#8fba87','#2e8877','#34563d'],
 cistern:['#233751','#43607c','#59879c','#3ac9c8','#283c68'],
 gallery:['#473949','#846659','#b59e78','#b16a43','#495e64'],
 heart:['#522e34','#823f39','#ba6946','#94342e','#662829'],
 garden:['#496341','#788f4c','#b2c659','#d3ab4a','#487651'],
 vault:['#463349','#764452','#9a6360','#9c4765','#492342']
};
const lightSets={
 entry:['#ffe5a0','#f6f4da',2.64,2.09],
 hub:['#ffe2ad','#ffeece',2.46,2.04],
 mill:['#ffd593','#ffd9ae',2.53,2.05],
 forge:['#ffaa70','#faf0fd',2.43,1.83],
 pond:['#fff3c2','#cdf5ee',2.5,2.12],
 cistern:['#b8ecff','#cfcaff',2.13,2.08],
 gallery:['#fff1ba','#d5eaff',2.45,1.84],
 heart:['#ffbb75','#efd5f8',2.37,1.79],
 garden:['#fff1af','#c0f8d3',2.57,2.22],
 vault:['#ffd986','#fbdcf7',2.05,1.73]
};
export function mazeLighting(id){
 const [light,fill,key,bounce]=lightSets[id]||lightSets.hub;
 return {sky:(palettes[id]||palettes.hub)[0],light,fill,key,bounce};
}
function frame(T,parent,name,x=0,h=0,y=0){
 const m=new T.Group();m.position.set(x,h,y);m.name=name;parent.add(m);return m;
}
function close(b,parent,name,glow=false,shadow=false){
 const obj=b.finish(parent,name);
 obj.castShadow=shadow;
 if(glow){obj.material.emissive.set('#ffefd1');obj.material.emissiveIntensity=.18;obj.material.toneMapped=false}
 return obj;
}
function beam(b,a,p,r,tint,n=6){b.taper(a,p,r,r,tint,n)}
function wire(b,fn,r,tint,n=12){
 let p=fn(0);
 for(let j=1;j<=n;j++){const q=fn(j/n);beam(b,p,q,r,tint,5);p=q}
}
function hoop(b,x,h,y,r,rim,tint,n=12){
 wire(b,u=>[x+r*Math.cos(u*tau),h,y+r*Math.sin(u*tau)],rim,tint,n);
}
function gem(b,x,h,y,r,tint){
 b.taper([x,h-r*1.7,y],[x,h,y],0,r,tint,5);
 b.taper([x,h,y],[x,h+r*1.7,y],r,0,tint,5);
}
function blockGeometry(T){
 const s=new T.Shape();
 s.moveTo(-.44,-.44);s.lineTo(.44,-.44);s.lineTo(.44,.44);s.lineTo(-.44,.44);s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth:.88,bevelThickness:.06,bevelSize:.06,bevelSegments:1});
 geo.translate(0,0,-.44);return geo;
}
function batch(T,parent,name,geometry,vertexColors=false,shadow=true){
 const list=[];
 function put(x,h,y,w,H,d,tint,ry=0,rx=0,rz=0){
  list.push({x,h,y,w,H,d,tint,ry,rx,rz});
 }
 put.finish=()=>{
  if(!list.length){geometry.dispose();return;}
  const mat=new T.MeshStandardMaterial({vertexColors,roughness:.93,side:vertexColors?T.DoubleSide:T.FrontSide});
  const o=new T.InstancedMesh(geometry,mat,list.length);
  o.name=name;o.castShadow=shadow;o.receiveShadow=true;
  const obj=new T.Object3D(),ink=new T.Color();
  for(const [i,p] of list.entries()){
   obj.position.set(p.x,p.h,p.y);obj.scale.set(p.w,p.H,p.d);obj.rotation.set(p.rx,p.ry,p.rz);
   obj.updateMatrix();o.setMatrixAt(i,obj.matrix);o.setColorAt(i,ink.set(p.tint));
  }
  o.computeBoundingSphere();parent.add(o);return o;
 };
 return put;
}
function pot(b,x,h,y,r,color){
 b.turn(x,h,y,[[0,.54*r,dark],[r*.355,.822*r,color],[r*.83,r,color],[r*1.32,.876*r,color],
  [r*1.48,.622*r,brass],[r*1.62,.684*r,gold],[r*1.62,.527*r,dark],[r*1.33,.519*r,dark],[r*1.28,0,dark]],10);
 for(const a of sides)wire(b,u=>[x+(r*.722+r*.48*Math.sin(u*Math.PI))*a,h+r*(1.057+.31*Math.cos(Math.PI*u)),y],.089*r,brass,5);
}
function lamp(b,x,h,y,r,c=gold){
 b.turn(x,h,y,[[0,r*.54,dark],[.17*r,r*.74,brass],[.26*r,r*.51,red],[.47*r,r*.801,c],[1.07*r,r*.801,c],
  [1.32*r,r*.53,c],[1.33*r,r*.751,wood],[1.61*r,.242*r,brass],[1.72*r,0,brass]],8);
}
function leafspray(b,x,h,y,r,seed,shade,bloom){
 for(let j=0;j<6;j++){
  const a=j*2.399+seed;
  b.blade(x,h,y,a,r*(.56+.22*Math.sin(seed+j)),r*(.65+.49*Math.cos(j)),.211*r,'#305a3b',shade);
 }
 if(bloom){
  b.taper([x,h,y],[x,h+.63*r,y],.024,.014,'#618842',5);
  b.turn(x,h+.62*r,y,[[0,.073*r,'#ff9832'],[.315*r,.293*r,bloom],[.17*r,0,gold]],7);
 }
}
function tallRock(b,x,h,y,r,c,tip){
 const e=[x+.15*r,h+.72*r,y];
 b.taper([x,h,y],e,.23*r,.176*r,c,5);
 b.taper(e,[x+.267*r,h+r,y],.176*r,0,tip,5);
}
function gear(b,x,h,y,r,metal,axle){
 wire(b,u=>[x+r*Math.cos(tau*u),h+r*Math.sin(tau*u),y],r*.082,metal,24);
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  const v=k=>[x+r*k*Math.cos(a),h+r*k*Math.sin(a),y];
  if(i%2===0)beam(b,v(.124),v(.97),.051*r,metal);
  beam(b,v(.96),v(1.20),.094*r,metal);
 }
 b.ellipse(x,h,y,r*.258,r*.258,r*.192,axle,9);
 b.ellipse(x,h,y+r*.174,.12*r,.12*r,.081*r,brass,7);
}


// Corner anchors, inset coping and irregular caps keep block bounds legible.
// Interior wall height never exceeds the chef's shoulders outside solid cells.
function masonry(T,root,f,b,stone,random){
 const w=f.worldW,h=f.worldH,id=f.ruin.mazeId,p=palettes[id];
 const grove=['entry','garden','pond'].includes(id),frost=id==='cistern',burn=id==='forge'||id==='heart';
 const shrub=batch(T,root,'folded-ferns',makeArtShrub(T,0,'meadow'),true);
 const basalt=batch(T,root,'cliff-faces',makeArtRock(T,1),true);
 const trees=batch(T,root,'maple-boughs',makeOrganicCanopy(T,1,true,'meadow'),true);
 const tileSet=new Set(f.ruin.terrain.filter(o=>o.kind==='wall'||o.kind==='rock').map(o=>o.x+o.y*w));
 for(const o of f.ruin.terrain){
  const {kind,x:i,y:j}=o;
  if(kind!=='wall'&&kind!=='rock')continue;
  const x=i+.5,z=j+.5,r=random(),a=random()*tau;
  const edge=i===0||j===0||i===w-1||j===h-1;
  const deep=tileSet.has(i+(j-1)*w);
  if(kind==='rock'||grove&&edge){
   const crown=(kind==='rock'&&deep||edge&&j<h-1)&&r>.62&&grove;
   const tint=frost?'#487295':grove?r>.5?'#94865b':'#898863':'#795949';
   basalt(x,.23,z,.685,.47+r*.296,.68,tint,a);
   basalt(x-.266,.235,z+.293,.325,.318,.349,tint,-a);
   if(crown){
    const h0=1.04+.57*random();
    b.taper([x,.371,z],[x+.064,h0,z],.182,.107,wood,6);
    const treeTone=id==='entry'&&r>.81?'#ffb843':id==='garden'?'#caee68':'#99c658';
    trees(x,h0,z,.92,.81,.89,treeTone,a);
   }else if((grove||r>.5)&&r>.4)shrub(x,.59+r*.23,z,.59,.62,.621,'#cbf486',a);
   if(frost||burn){
    for(let k=0;k<3;k++)tallRock(b,x+.18*Math.cos(k*2.39),.396,z+.245*Math.sin(k*2.39),.45+.51*random(),burn?'#d85833':'#27accc',burn?'#ffb64a':'#7ffaff');
   }else if(r>.65)leafspray(b,x+.265,.294,z+.264,.382,r*2,'#bed25a',r>.8?'#fff6a7':null);
   continue;
  }
  const towers=edge&&(i+j)%4===1;
  const high=towers?j===h-1?.779:1.31:deep&&j!==h-1?.86:.67;
  stone(x,.15,z,1,.31,1,p[0]);
  stone(x,high*.5+.14,z,.943,high-.225,.966,r>.334?p[1]:p[0]);
  stone(x,high+.11,z,.988,.224,.988,r>.6?p[2]:p[1],(r-.5)*.018);
  if(towers){
   stone(x,high-.056,z,1.012,.108,1.013,p[3]);
   lamp(b,x,high+.2,z,.241,frost?mint:gold);
  }else if(!edge&&r>.71&&!(id==='gallery'&&i>=11&&i<=15&&j>=8||id==='vault'||
     id==='mill'&&(j===7||j===18||i===16)||id==='heart'&&j>=10&&j<=12)){
   if(burn||id==='mill'||id==='vault'){
    if(r>.85)pot(b,x,high+.224,z,.35,red);
    else{
     stone(x,high+.33,z,.76,.171,.636,p[0]);
     gear(b,x,high+.445,z+.264,.214,brass,dark);
    }
   }else leafspray(b,x,high+.207,z,.54,a,frost?'#5fe7d4':'#99c453',r>.8?gold:null);
  }else if(grove&&r>.354||frost&&r>.71)shrub(x,high+.137,z,.56,.525,.517,'#9ece61',a);
  if((i+j*3)%3===0&&j<h-1){
   stone(x,.376,z+.475,.16,.34,.024,p[3]);
   gem(b,x,.407,z+.502,.075,brass);
   if(!edge&&grove){
    b.taper([x-.263,high+.19,z+.509],[x-.271,.164,z+.541],.027,.014,'#427336',5);
    for(let q=0;q<3;q++)b.blade(x-.261,high-.177*q,z+.545,q%2?.288:2.91,.225,-.153,.112,'#416b37','#9dbf41');
   }
  }
 }
 basalt.finish();shrub.finish();trees.finish();
}
// The mineral channel is continuous. Foam follows the current instead of
// drawing generic particles across walkable ground.
function river(T,root,f,b,stone,random){
 const d=carving(T);
 let count=0;
 for(const o of f.ruin.terrain)if(o.kind==='water'&&!f.ruin.props.some(p=>p.kind==='bridge'&&p.x===o.x+.5&&p.y===o.y+.5)){
  const x=o.x+.302+random()*.215,y=o.y+.146+random()*.671;
  for(let j=0;j<2;j++){
   const offset=j*.163;
   d.taper([x-.154,.039,y+offset],[x+.116-j*.08,.039,y+offset],.014,.009,j?'#7cf2e7':'#ccfffd',4);
  }
  if(count++%3!==1)continue;
  if(f.ruin.mazeId==='garden'||f.ruin.mazeId==='pond'||f.ruin.mazeId==='hub'){
   b.ellipse(x-.18,.039,y-.092,.184,.022,.151,'#366e3e',8);
   b.ellipse(x,.043,y+.125,.105,.021,.094,'#74ae42',7);
   if(random()>.62)b.turn(x-.18,.046,y-.092,[[0,.032,'#ad365e'],[.109,.101,'#f9a2ae'],[.096,0,'#fff5b9']],6);
  }
 }
 if(!count)return ()=>{};
 const fx=close(d,root,'current',true);
 return t=>{fx.position.x=Math.sin(t*1.61)*.168;fx.scale.y=1+.18*Math.sin(t*3.72);};
}
function fires(T,root,f,b,stone,random){
 const id=f.ruin.mazeId,thermal=carving(T),coals=carving(T);
 let count=0;
 for(const {x:i,y:j,kind} of f.ruin.terrain){
  const x=i+.5,z=j+.5;
  if(kind==='lava'){
   count++;
   if(!f.ruin.props.some(o=>o.kind==='bridge'&&o.x===x&&o.y===z)){
    const u=x-.231+.449*random(),v=z-.304+.589*random(),s=.102+.19*random();
    gem(coals,u,.092+.198*random(),v,.032,'#ffffa2');
    thermal.taper([u,.038,v],[u+s*.316,s,v+.029],.056,0,'#ff973d',5);
    if(random()>.46)thermal.taper([u-.21,.043,v-.177],[u-.207,s*.698,v-.116],.041,0,'#ffbf47',5);
   }
   if(f.ruin.props.some(o=>o.kind==='bridge'&&o.x===x&&o.y===z))continue;
   for(const s of sides)if(!f.ruin.terrain.some(v=>v.kind==='lava'&&v.x===i&&v.y===j+s)){
    stone(x,.075,z+.418*s,.915,.172,.172,'#662f26');
    stone(x,.167,z+.414*s,.816,.052,.115,'#f88c32');
   }
  }else if(kind==='bars'){
   for(const s of [-1,0,1])b.turn(x+s*.309,0,z,[[0,.08,dark],[.87,.058,'#5b5653'],[.89,.11,brass],[1.11,0,gold]],6);
   stone(x,.38,z,1,.135,.165,wood);stone(x,.69,z,1,.155,.161,brass);
  }else if(kind==='ice'){
   stone(x,.365,z,.99,.781,.953,'#4dbada');
   stone(x,.719,z,.983,.189,.977,'#aff6ff');
   for(let k=0;k<4;k++)tallRock(b,x+.211*Math.sin(k*1.6),.67,z+.224*Math.cos(k*1.6),.35+.471*random(),'#48c6ff','#d4fffd');
  }
 }
 if(!count)return ()=>{};
 const glow=close(thermal,root,'ember-bed',true),specks=close(coals,root,'flying-coals',true);
 glow.material.emissive.set('#ff6b16');
 return t=>{
  glow.scale.y=.96+.294*Math.cos(t*5.51);glow.material.emissiveIntensity=.286+.106*Math.cos(t*4);
  specks.position.y=.023+.084*Math.sin(t*3);
  specks.position.x=.087*Math.cos(t*2.5);
 };
}
function bridges(T,root,f,stone){
 // Deck artwork shares cell centres with the actual passable footprint.
 const isCanal=['pond','cistern','garden','hub','gallery'].includes(f.ruin.mazeId);
 for(const o of f.ruin.props)if(o.kind==='bridge'){
  const {x,y}=o;
  for(let j=-1;j<=1;j++)stone(x,.012,y+j*.33,.991,.042,.324,isCanal?j?'#9ac1ae':'#629a93':j?'#d7994f':'#c07a37');
  for(const s of sides)if(!f.ruin.props.some(v=>v.kind==='bridge'&&v.x===x+s&&v.y===y)){
   stone(x+s*.428,.025,y,.116,.068,1,'#734525');
   stone(x+s*.428,.057,y,.093,.029,.197,brass);
  }
 }
}


// Open gateways have pale thresholds and a pair of illuminated lanterns.
// A dropped grate and a large brass padlock identify a closed route.
function arch(T,root,d,b,stone){
 const [dx,dy]=dirs[d.dir],theme=palettes[d.to]||palettes.heart;
 const x=d.x+dx,z=d.y+dy,sign=theme[3];
 const g=frame(T,root,'way-'+d.to,x,0,z),m=carving(T),door=carving(T),stream=carving(T);
 g.rotation.y=-dx*1.31;
 for(const s of sides){
  m.turn(s*.821,0,0,[[0,.237,theme[0]],[.229,.218,theme[1]],[.28,.242,theme[2]],[.352,.172,brass],
   [1.427,.135,wood],[1.481,.17,brass],[1.57,.177,theme[1]],[1.621,0,theme[2]]],8);
  m.turn(s*1.013,0,.221,[[0,.125,dark],[.643,.071,wood],[.683,.14,brass],[.726,0,wood]],7);
  lamp(stream,s*1.013,.654,.221,.262,mint);
  beam(m,[s*.897,1.545,0],[s*.333,1.118,0],.059,brass);
  for(let j=0;j<4;j++){
   const u=j*.242;
   beam(m,[s*u,1.965-u*.373,-.02],[s*(u+.259),1.965-(u+.259)*.373,-.02],.252,sign);
   beam(m,[s*u,1.827-u*.374,.176],[s*(u+.251),1.827-(u+.251)*.374,.176],.076,brass);
  }
  beam(m,[s*.723,1.722,-.025],[s*1.124,1.716,-.026],.202,theme[4]);
  beam(m,[s*.794,1.557,.167],[s*1.182,1.593,.167],.067,gold);
 }
 m.ellipse(0,1.789,.161,.294,.286,.146,brass);
 m.ellipse(0,1.796,.238,.22,.212,.151,theme[4]);
 gem(m,0,1.794,.393,.102,gold);
 for(let j=-2;j<3;j++)beam(door,[j*.261,.066,0],[j*.261,1.716,0],.077,dark);
 for(const v of [.284,.913,1.321])beam(door,[-.71,v,.09],[.71,v,.09],.076,wood);
 wire(door,u=>[.169*Math.cos(Math.PI*u),.961+.237*Math.sin(Math.PI*u),.175],.057,brass);
 door.ellipse(0,.814,.215,.316,.274,.123,'#ffb038',10);
 door.ellipse(0,.851,.336,.065,.071,.039,dark);
 beam(door,[0,.841,.336],[0,.685,.341],.042,dark);
 const gate=close(door,g,'portcullis',false,true),lit=close(stream,g,'lit-lamps',true);
 close(m,g,'coloured-arch',false,true);
 stone(x,.034,z,1.785,.072,.872,theme[0],-dx*1.31);
 stone(x,.061,z,1.573,.067,.791,theme[2],-dx*1.31);
 const arrows=carving(T);
 for(let j=0;j<2;j++){
  const xx=d.x-(.788+j*.38)*dx,zz=d.y-(.788+j*.38)*dy;
  for(const s of sides)beam(arrows,[xx,.061,zz],[xx-.211*dx+.267*s*dy,.055,zz-.211*dy-.267*s*dx],.052,'#deff9b');
 }
 const go=close(arrows,root,'enter-'+d.to,true);
 return (t,state)=>{
  const open=state.ruin.doors.find(a=>a.to===d.to)?.open;
  gate.visible=!open;go.visible=lit.visible=!!open;
  go.position.y=.014*Math.cos(t*4.12);
  // Fold down the lintel when the player walks behind it.
  const dz=z-state.pos?.y;
  const edge=state.pos?Math.max(Math.abs(state.pos.x-x)-1.31,-dz-.121,dz-1.827):1;
  g.scale.y=.32+.68*Math.min(1,Math.max(0,edge/.498));
 };
}
function icon(b,type,x,y,z,r,chroma){
 // Icons are laid into enamel with their normal tilted towards the player.
 const p=(u,v)=>[x+r*u,y+r*v*.661,z-r*v*.754];
 if(type==='sun'){
  b.ellipse(x,y,z,.447*r,.364*r,.422*r,chroma,10);
  for(let j=0;j<8;j++){
   const a=tau*j/8;beam(b,p(.574*Math.cos(a),.574*Math.sin(a)),p(.965*Math.cos(a),.965*Math.sin(a)),r*.087,chroma,5);
  }
 }else if(type==='moon'){
  wire(b,t=>p(-.677*Math.cos(t*4.12-1.26),-.69*Math.sin(t*4.12-1.26)),.191*r,chroma,14);
  gem(b,x+.39*r,y+.236*r,z-.39*r,.149*r,chroma);
 }else if(type==='hammer'){
  beam(b,p(-.678,-.791),p(.412,.63),.134*r,wood);
  beam(b,p(-.212,.933),p(.873,.089),.352*r,ash,7);
  for(const s of sides)b.ellipse(x+r*(s<0?-.177:.827),y+(s<0?.511:.076)*r,z-(s<0?.678:.067)*r,.183*r,.206*r,.291*r,brass,7);
 }else if(type==='ladle'||type==='note'){
  wire(b,a=>p(.77*Math.cos(a*tau),.77*Math.sin(a*tau)),.128*r,brass,16);
  for(let i=0;i<8;i++){
   const a=i*tau/8;
   const edge=type==='note'?1.032:.76;
   beam(b,p(.15*Math.cos(a),.15*Math.sin(a)),p(edge*Math.cos(a),edge*Math.sin(a)),r*(type==='note'?.13:.086),i%2?brass:gold);
  }
  b.ellipse(x,y+.07,z+.07,.329*r,.31*r,.31*r,type==='note'?gold:mint);
 }
}


// Fixed pipe runs use dark stone collars. Loose elbows use riveted brass
// turntables. A continuous ribbon of lit aqua indicates the real wet path.
function elbow(T,root,o,b){
 const {x,y,links}=o,hub=frame(T,root,'socket-'+o.id,x,.061,y);
 hub.scale.y=.15;hub.position.y=.008;
 const copper=carving(T),liquid=carving(T),wheel=carving(T);
 if(o.active)b.turn(x,0,y,[[.002,.456,ash],[.008,.448,wood],[.012,.406,'#983423'],[.012,0,'#872c1f']],12);
 else b.turn(x,0,y,[[.002,.309,nightStone],[.008,.313,teal],[.011,0,teal]],10);
 hoop(wheel,0,.066,0,.435,.044,brass,16);
 for(let k=0;k<4;k++)gem(wheel,.419*Math.sin(k*tau/4),.061,.419*Math.cos(k*tau/4),.042,gold);
 for(const s of sides)for(const k of sides){
  wheel.ellipse(.368*s,.059,.368*k,.084,.056,.084,brass,7);
  wheel.ellipse(.368*s,.099,.368*k,.049,.025,.049,gold,5);
 }
 const socket=close(wheel,hub,'rotating-collar',true);
 const g=frame(T,hub,'pipe-'+o.id);
 for(const point of links){
  const [dx,dy]=dirs[point];
  beam(copper,[0,.153,0],[dx*.49,.153,dy*.49],.13,'#b2672f',9);
  beam(copper,[dx*.38,.153,dy*.38],[dx*.48,.153,dy*.48],.164,brass,9);
  beam(liquid,[0,.287,0],[dx*.5,.287,dy*.5],.073,'#22ddfb',7);
 }
 copper.ellipse(0,.143,0,.171,.154,.171,'#c57729',10);
 liquid.ellipse(0,.29,0,.088,.077,.088,mint);
 close(copper,g,'copper-elbow',false,true);
 const q=close(liquid,g,'water-in-pipe');
 const on=new T.Color('#1acbdb'),off=new T.Color('#293345');
 let lit;
 return (t,a,reduced,dt)=>{
  if(!a)return;
  const angle=(Object.keys(dirs).includes(a.links[0])?'nesw'.indexOf(links[0])-'nesw'.indexOf(a.links[0]):0)*tau/4;
  const delta=Math.atan2(Math.sin(angle-g.rotation.y),Math.cos(angle-g.rotation.y));
  g.rotation.y=reduced?angle:g.rotation.y+Math.sign(delta)*Math.min(Math.abs(delta),dt*12);
  socket.visible=!!a.active;socket.position.y=.022+.015*Math.cos(t*4);
  if(lit!==a.lit){
   lit=a.lit;q.material.color.copy(lit?on:off);q.material.emissive.set(lit?'#3cfde4':'#08090d');
  }
  q.material.emissiveIntensity=lit?.63+.22*Math.cos(t*5-(a.index||0)*.9):.15;
 };
}
const nightStone='#273239';
function wagon(T,root,o){
 const u=frame(T,root,'coal-cart',o.x,0,o.y),b=carving(T);
 const boards=batch(T,u,'slatted-cart',blockGeometry(T));
 boards(0,.317,0,.764,.117,.744,wood);
 for(const a of sides){
  boards(0,.511,a*.32,.822,.352,.096,'#a3592b');
  boards(a*.36,.511,0,.09,.352,.692,'#9b562c');
  boards(0,.675,a*.328,.868,.078,.122,brass);
  boards(a*.373,.675,0,.081,.081,.692,brass);
  for(const s of sides){
   boards(.329*s,.519,.326*a,.074,.39,.108,brass);
   b.ellipse(s*.281,.199,a*.311,.201,.202,.098,dark,9);
   b.ellipse(s*.281,.199,a*.382,.122,.12,.062,brass,7);
  }
 }
 boards.finish();
 for(let k=0;k<11;k++){
  const r=k===10?0:.241,x=r*Math.sin(k*2.4),z=r*Math.cos(k*2.4);
  b.ellipse(x,.682+k*.018,z,.147,.151,.169,k%3===0?'#554c4a':'#372f3b',5);
  if(k%3===1)gem(b,x,.802+k*.018,z,.048,'#ff6526');
 }
 close(b,u,'wagon-iron',false,true);
 return (t,a,reduced,dt,field)=>{
  if(!a)return;
  const dx=a.x-u.position.x,dz=a.y-u.position.z,d=Math.hypot(dx,dz);
  // The return lever can bring the wagon back from around a corner. Never
  // interpolate that diagonal through masonry or a fight in the loading lane.
  const crosses=p=>p&&p.x>=Math.min(a.x,u.position.x)-.776&&p.x<=Math.max(a.x,u.position.x)+.776&&
   p.y>=Math.min(a.y,u.position.z)-.776&&p.y<=Math.max(a.y,u.position.z)+.776;
  const snap=d>.014&&(Math.abs(dx*dz)>.01||crosses(field.pos)||crosses(field.companion)||field.enemies.some(p=>p.hp>0&&crosses(p)));
  const k=reduced||snap||d<.014?1:Math.min(1,dt*15/d);
  u.position.x+=dx*k;u.position.z+=dz*k;
  u.position.y=k===1?0:Math.abs(Math.sin(t*24))*.065;
  u.rotation.z=k===1?0:.054*Math.sin(t*25);
 };
}
function fixture(T,root,o,b,stone){
 const {x,y}=o.body||o,{kind,id}=o;
 if(kind==='pipe')return elbow(T,root,o,b);
 if(kind==='cart')return wagon(T,root,o);
 const cold=['well','moon','valve','ladle'].includes(kind);
 const base=cold?teal:wood,edge=cold?mint:gold;
 const u=frame(T,root,'relic-'+id,x,0,y),q=carving(T),flame=carving(T);
 const arc=()=>hoop(q,0,.062,0,.614,.041,edge,20);
 const reward=['note','hammer','ladle'].includes(kind);
 if(kind==='well'){
  // Blue terracotta fountain with an arched handle and three falling jets.
  b.turn(x,0,y,[[0,.522,nightStone],[.212,.482,teal],[.251,.53,brass],[.368,.551,'#c79756'],
   [.412,.511,'#ffda87'],[.374,.41,'#2b7377'],[.219,.36,teal],[.21,0,nightStone]],11);
  for(const s of sides)beam(b,[x+s*.434,.333,y-.213],[x+s*.376,.909,y-.271],.058,wood);
  wire(b,t=>[x-.384*Math.cos(t*Math.PI),.853+.26*Math.sin(t*Math.PI),y-.27],.051,wood,7);
  q.ellipse(0,.311,0,.431,.042,.431,'#21aeca',14);
  wire(q,t=>[0,.902-.55*t*t,-.271+.344*t],.027,mint);
  for(let j=0;j<3;j++)gem(q,-.125+.125*j,.39+.042*Math.sin(3*j),.121,.043,mint);
  gem(q,0,1.247,-.244,.105,mint);
  leafspray(b,x-.314,.041,y+.21,.405,1,'#80c342','#fff8bf');
 }else if(kind==='moon'&&root.name==='maze-cistern'){
  b.turn(x,0,y,[[0,.478,teal],[.018,.495,brass],[.024,.434,teal],[.027,0,nightStone]],12);
  icon(q,'moon',0,.18,0,.36,edge);
  q.taper([0,.091,0],[0,.23,0],.02,.033,edge,6);
  hoop(q,0,.071,0,.59,.035,mint,20);
  q.turn(0,.12,0,[[0,.43,teal],[.05,0,teal]],12);
  q.ellipse(.201,.24,.061,.075,.077,.06,gold);
  hoop(flame,0,.098,0,.531,.037,mint,18);
  u.scale.y=.092;
 }else if(kind==='sun'||kind==='moon'){
  b.turn(x,0,y,[[0,.399,ash],[.149,.419,wood],[.227,.347,brass],[.366,.292,base],
   [.491,.393,base],[.537,.411,brass],[.579,.369,gold],[.576,0,nightStone]],12);
  for(const s of sides)beam(b,[x+s*.342,.376,y],[x+s*.502,.41,y],.047,brass);
  icon(q,kind,0,.794,0,.368,edge);
  hoop(q,0,.048,0,.644,.031,edge,20);
  for(let j=0;j<7;j++){
   const a=j*tau/7,u=.192*Math.sin(a),v=.192*Math.cos(a);
   flame.taper([u,.564,v],[u+.064,.928+.154*Math.cos(a*3),v],.109,.002,cold?'#55ffed':'#ff7b17',6);
  }
  gem(flame,0,.838,0,.169,cold?'#bbfffc':'#ffec6f');
 }else if(reward||kind==='seal'){
  b.turn(x,0,y,[[0,.459,ash],[.111,.437,wood],[.174,.338,brass],[.414,.323,teal],
   [.482,.412,brass],[.578,.449,'#fed87d'],[.61,.348,nightStone],[.608,0,nightStone]],8);
  const artifact=kind==='seal'?o.type==='ice'?'hammer':'ladle':kind;
  icon(q,artifact,0,.978,0,artifact==='note'?.349:.518,gold);
  for(const s of sides)gem(q,.391*s,1.16-.238*s,0,.064,gold);
  hoop(q,0,.055,0,.551,.032,edge,18);
 }else if(kind==='plate'){
  for(const s of sides){
   stone(x+.418*s,.018,y,.116,.021,.96,brass);
   stone(x,.018,y+.421*s,.96,.021,.104,brass);
  }
  stone(x,.012,y,.796,.023,.792,'#9e4f23');
  u.scale.y=.266;
  for(const j of sides){
   beam(q,[j*.18,.12,.175],[j*.256,.122,-.166],.036,gold);
   q.ellipse(.158*j,.121,.237,.052,.038,.045,gold);
  }
  for(const v of [-.143,.151])beam(q,[-.203,.122,v],[.203,.122,v],.048,gold);
 }else if(kind==='switch'||kind==='reset'){
  stone(x,.154,y,.729,.259,.633,ash);stone(x,.293,y,.629,.089,.546,brass);
  for(const s of sides)b.ellipse(x+s*.187,.331,y,.085,.122,.118,wood);
  beam(q,[0,0,0],[0,.566,0],.073,'#503220');
  beam(q,[-.24,.536,0],[.24,.536,0],.121,red);
  for(const s of sides)q.ellipse(.234*s,.536,0,.059,.131,.121,brass);
  wire(b,t=>[x+.456*Math.cos(5.17*t),.036,y+.454*Math.sin(5.17*t)],.034,gold);
  b.taper([x+.047,.036,y-.474],[x+.361,.036,y-.394],.141,.003,gold,6);
 }else if(kind==='bell'){
  // Central wheel releases the two pressure banks together.
  b.turn(x,0,y,[[0,.436,dark],[.162,.44,brass],[.272,.336,teal],[.7,.329,teal],[.75,.36,gold],[.8,0,wood]],8);
  for(const s of sides){
   b.ellipse(x+.21*s,.979,y-.105,.188,.172,.108,brass);
   b.ellipse(x+.21*s,1.00,y-.064,.135,.132,.113,s>0?teal:red);
  }
  beam(b,[x,.641,y],[x,.656,y+.263],.126,dark);
  gear(q,0,0,0,.35,brass,red);
  gem(q,0,.308,.049,.063,gold);
 }else if(kind==='valve'){
  stone(x,.174,y,.706,.302,.366,wood);
  b.taper([x,.117,y-.11],[x,.757,y-.11],.189,.114,teal,7);
  gear(q,0,0,0,.431,brass,teal);
  if(id==='source')beam(b,[x,.143,y],[x+.548,.143,y],.122,brass);
 }else arc();
 const piece=close(q,u,'relic-'+kind+'-detail',!['switch','reset','cart'].includes(kind),true);
 const heat=kind==='sun'||kind==='moon'?close(flame,u,'flame-'+kind,true):null;
 return(t,a)=>{
  if(!a){u.visible=false;return}
  u.visible=true;
  if(heat){
   piece.visible=!a.lit;heat.visible=!!a.lit;heat.scale.y=.989+.071*Math.sin(6*t);
   heat.rotation.y=t*.863;
  }else if(kind==='plate')piece.visible=!a.lit;
  else if(kind==='bell'){
   piece.position.set(0,.65,.305);piece.rotation.z=a.lit?-t*1.16:0;
  }
  else if(kind==='switch'||kind==='reset'){piece.position.y=.323;piece.rotation.x=a.lit?-.69:.621}
  else if(kind==='valve'){piece.position.y=.736;piece.rotation.z=a.lit||a.active&&id==='source'?-t*.879:0}
  else if(kind==='well'||reward||kind==='seal'){
   piece.visible=!a.lit;if(reward)piece.position.y=.058*Math.sin(3*t);
  }
 };
}


// Chamber-specific skyline and identifying monuments occupy real walls or pools.
// Monuments are built over actual blocked footprints. Their moving pieces
// have separate pivots so they can be paused without freezing play.

// A pair of bronze wings appears on the old dispatch clocks, arch keystones
// and the maintenance lifts. The signal arms move only when supply returns.
function stationClock(b,x,h,z,s=1){
 const ivory='#ffe1a0',jade='#225851';
 for(const side of sides){
  for(let j=0;j<3;j++){
   const pad=(1.33-.155*j)*s;
   const line=(a)=>[x+side*a*s,h+(.26*a-.089-.206*j)*s,z];
   b.taper(line(.45),line(pad/s),.103*s,.076*s,brass,7);
   b.taper(line(pad/s),line(pad/s+.121),.076*s,0,ivory,6);
  }
 }
 b.ellipse(x,h,z,.697*s,.697*s,.138*s,brass,20);
 b.ellipse(x,h,z+.055*s,.619*s,.619*s,.126*s,jade,20);
 b.ellipse(x,h,z+.132*s,.516*s,.516*s,.085*s,ivory,20);
 for(let j=0;j<12;j++){
  const v=j*tau/12;
  b.ellipse(x+.422*s*Math.sin(v),h+.422*s*Math.cos(v),z+.203*s,.031*s,.031*s,.025*s,wood,5);
 }
 beam(b,[x,h,z+.216*s],[x+s*.233,h+.249*s,z+.215*s],.031*s,dark);
 beam(b,[x,h,z+.216*s],[x-s*.188,h+.087*s,z+.215*s],.046*s,dark);
 b.ellipse(x,h,z+.256*s,.072*s,.072*s,.051*s,red,7);
}

// Fade only the overhead parts in the narrow strip where a traveller would
// disappear under the clock. The columns remain solid, even in cutaway.
function cutaway(g,pos,x,z,width,depth){
 if(!pos)return;
 const dz=z-pos.y,edge=Math.max(Math.abs(pos.x-x)-width,-dz-.175,dz-depth);
 const opacity=Math.max(0,Math.min(1,edge/.442));
 if(g.userData.occlusion===opacity)return;
 g.userData.occlusion=opacity;
 g.visible=opacity>0;
 if(g.visible)g.traverse(o=>{
  if(!o.isMesh)return;
  o.material.transparent=opacity<1;
  o.material.opacity=opacity;
 });
}

// Broken stone portal over the original road. Only the two load-bearing
// piers touch the floor and both have matching blocked tiles.
function fordArch(T,root,b,stone){
 const g=frame(T,root,'viaduct',10.5,0,18.5),a=carving(T);
 const crown=batch(T,g,'voussoirs',blockGeometry(T));
 const sand='#cdad77',honey='#efc482',moss='#748a39';
 for(const s of sides){
  const x=3*s;
  for(let j=0;j<4;j++){
   const q=.98-j*.033;
   if(j===0)stone(10.5+x,.976,18.5,q,.41,.937,'#ae915c');
   else crown(x,.976+.428*j,0,q,.41,.937,j===1?sand:j===2?'#bba064':'#ae915c');
  }
  crown(x,1.08,0,.998,.132,.99,teal);
  crown(x,1.993,0,1.009,.092,1.033,brass);
  crown(x,2.44,0,1.104,.297,1.159,honey);
  const archPoint=t=>[s*2.91*Math.cos(1.571*t),2.33+1.558*Math.sin(1.571*t),0];
  for(let i=0;i<10;i++){
   const [u,h]=archPoint(i*.1),[v,k]=archPoint(i*.1+.102);
   crown((u+v)/2,(k+h)/2,0,Math.hypot(v-u,k-h),.684,.864,i%3===0?sand:honey,0,0,Math.atan2(k-h,v-u));
   beam(a,[u,h-.224,.454],[v,k-.224,.454],.057,i%3?teal:brass);
   beam(a,[u,h+.19,.45],[v,k+.19,.45],.079,moss);
   if(i===4||i===8||i===1){
    const drop=(i===4?.58:.38);
    wire(a,t=>[u+.06*Math.sin(t*5),h+.25-t*drop,.455+.083*Math.cos(t*4)],.034,'#39713c',6);
    for(let j=0;j<5;j++)a.blade(u,h+.32-j*drop/4,.561,j%2?.113:3.042,.237,-.171,.092,'#346538',moss);
   }
   for(let j=0;j<2;j++)leafspray(a,u+.076*j,h+.291,.32-j*.62,.646,i*.587,i%2?'#a6c958':'#91af33',i%3===j?'#ffdf7f':null);
  }
  lamp(a,s*2.493,1.836,.035,.346);
  beam(a,[s*2.493,2.324,.035],[s*2.493,2.86,.035],.036,brass);
  wire(a,v=>[x+.347*Math.cos(3.6*v),1+v*1.679,.453+.043*Math.sin(4*v)],.057,'#596423');
  for(let j=0;j<6;j++)a.blade(x+.347*Math.cos(j*.619),1+j*.28,.487,j%2?.111:2.987,.361,-.184,.157,'#4a7737','#9eb840');
 }
 stationClock(a,0,3.878,.496,.909);
 close(a,g,'old-departure-clock',false,true);crown.finish();
 // Cut away the span as the chef steps underneath. Feet and piers are fixed.
 return (t,f)=>cutaway(g,f.pos,10.5,18.5,3.61,2.91);
}
function movingCoach(T,root,baseY,xLo,xHi,startY,z,direction=1){
 const cab=frame(T,root,'funicular-coach',xLo,baseY,z),a=carving(T);
 const blocks=batch(T,cab,'coach-window-frame',blockGeometry(T));
 blocks(0,.291,0,1.474,.522,.846,teal);
 blocks(0,.506,0,1.493,.089,.876,brass);
 blocks(0,.727,0,1.361,.42,.76,'#442e29');
 blocks(0,.129,0,1.521,.147,.902,wood);
 for(const s of sides){
  blocks(.748*s,.594,0,.119,.154,.948,brass);
  blocks(0,1.023,.259*s,1.692,.14,.626,'#c34623',0,s*.326);
  for(const dx of [-.446,0,.446]){
   blocks(dx,.733,.382*s,.368,.314,.036,'#ffc857');
   blocks(dx,.794,.408*s,.331,.132,.032,'#fff5ac');
  }
  for(const dx of [-.494,.494]){
   a.ellipse(dx,.071,.365*s,.172,.165,.083,dark,9);
   a.ellipse(dx,.071,.431*s,.09,.089,.056,brass,8);
  }
  a.ellipse(.73*s,.354,0,.058,.143,.142,gold,10);
 }
 for(let i=-3;i<=3;i++)for(const s of sides){
  blocks(i*.231,1.074,.259*s,.029,.067,.624,'#84332b',0,s*.326);
 }
 blocks(0,1.154,0,1.676,.101,.109,brass);
 a.turn(-.461,1.109,0,[[0,.15,dark],[.089,.145,teal],[.133,.086,brass],[.19,.116,dark],[.231,.126,brass],[.26,0,wood]],8);
 stationClock(a,0,.314,.437,.211);
 blocks.finish();
 close(a,cab,'coach-lamps',false,true);
 return (t,f)=>{
  const moving=f.maze.flags.sun||f.maze.flags.coal;
  const pos=moving?.5+.486*Math.sin(t*.84*direction):startY;
  cab.position.x=xLo+(xHi-xLo)*pos;
  cab.position.y=baseY+(moving?.012*Math.sin(t*8):0);
  cab.rotation.z=moving?.014*Math.cos(t*4):0;
 };
}
function oldLine(T,root,b,stone,xLo,xHi,z,height){
 for(const s of sides){
  beam(b,[xLo,height,z+s*.341],[xHi,height,z+s*.341],.056,brass,7);
  stone((xLo+xHi)*.5,height-.156,z+s*.334,xHi-xLo,.129,.161,teal);
 }
 for(let u=xLo+.1;u<xHi;u+=.494){
  stone(u,height-.131,z,.16,.157,.933,wood);
  if((u-xLo)%.988<.48&&height>1)beam(b,[u,.1,z],[u,height-.139,z],.083,teal);
 }
}


// The far bank rises above the service tunnels. Recessed railway arches
// continue outside the board, where the old single-colour lip was visible.
function viaductWall(T,root,b,stone,f){
 const id=f.ruin.mazeId,p=palettes[id],top=-.91;
 const vine=['garden','pond','hub','entry'].includes(id);
 const width=f.worldW,x0=width/2;
 const platform=f.ruin.doors.some(d=>d.dir==='n');
 for(let j=-5;j<=5;j++){
  if(!j&&platform)continue;
  const x=x0+j*2.644;
  stone(x,.832,top,2.641,2.011,.871,p[0]);
  stone(x,1.753,top,2.706,.133,1.026,p[2]);
  stone(x,.756,top+.43,1.991,1.322,.139,dark);
  const tone=vine?'#194c3e':id==='cistern'?'#1f315c':'#442633';
  b.ellipse(x,1.137,top+.486,.997,.522,.176,tone,10);
  for(const s of sides){
   const u=x+1.146*s;
   b.turn(u,0,top+.494,[[0,.206,dark],[.72,.226,p[1]],[.797,.238,brass],[.883,.208,p[2]],[1.674,.196,p[1]],[1.746,.211,p[2]],[1.781,0,p[0]]],7);
   for(let i=0;i<4;i++){
    const v=i*1.571/4,a=t=>[x+s*1.024*Math.cos(t),1.024+.599*Math.sin(t),top+.594];
    b.taper(a(v),a(v+.398),.097,.091,i%2?p[2]:p[1],6);
   }
   if(vine){
    leafspray(b,u,1.831,top+.418,.689,j*.618,'#a5bf51',s===1?'#ec8257':null);
    wire(b,t=>[u+.102*Math.sin(5*t),1.84-.992*t,top+.844],.035,'#43803b',5);
   }else if(j%2)lamp(b,u,1.836,top+.281,.272,gold);
  }
  for(let k=-2;k<=2;k++)stone(x+k*.364,.736,top+.638,.052,1.453,.055,j%2?teal:wood);
  if(j%2===0)stationClock(b,x,1.681,top+.812,.363);
 }
}

// Condensers in the cold circuit, matching piston-cylinders in the hot line.
// Cylinders share a manifold but switch independently with each tool.
function enginePair(T,root,f,b,stone,ticks,x,z,wide,side){
 const warm=side==='sun',glass=warm?'#ce4d24':'#1a938c',shine=warm?'#ff9f34':'#60fff2';
 const joint=carving(T),shell=carving(T);
 for(const s of sides){
  const u=wide*s+x;
  b.turn(u,0,z,[[0,.512,dark],[.264,.539,wood],[.339,.568,brass],[.436,.484,teal],
   [.614,.537,brass],[.713,.452,dark],[1.57,.422,glass],[1.649,.545,brass],[1.89,.44,teal],
   [1.907,.455,brass],[2.112,.182,wood],[2.222,.204,brass],[2.225,0,dark]],12);
  for(let i=0;i<5;i++){
   const v=tau*i/5;
   beam(b,[u+.463*Math.cos(v),.606,z+.463*Math.sin(v)],[u+.463*Math.cos(v),1.643,z+.463*Math.sin(v)],.045,wood);
  }
  for(let j=0;j<3;j++)hoop(shell,u,1.018+.211*j,z,.449,.052,shine,12);
  beam(b,[u,1.476,z],[x+s*.761,1.476,z],.117,glass,8);
  beam(b,[u,.597,z],[x+s*.671,.597,z],.097,brass,8);
  wire(b,t=>[u-.229*s*t,2.131+.33*Math.sin(t*3.14),z-.033*t],.069,brass,8);
  b.ellipse(u,.454,z+.543,.124,.124,.073,dark);
  gem(shell,u,.454,z+.631,.081,shine);
 }
 const stroke=close(shell,root,'pressure-lamps-'+side,true);
 stone(x,.362,z,1.41,.613,.923,teal);
 stone(x,.111,z,1.8,.184,1.001,wood);
 stone(x,.605,z,1.611,.12,.998,brass);
 const gearBox=frame(T,root,'steam-drive-'+side,x,1.117,z+.291);
 gear(joint,0,0,0,.769,warm?brass:'#7fc5b6',glass);
 const rotor=close(joint,gearBox,'copper-reduction-wheel',false,true);
 b.ellipse(x,1.133,z,.524,.524,.183,glass);
 stationClock(b,x,.429,z+.472,.362);
 ticks.push((t,state)=>{
  const on=!!state.maze.flags[side];
  rotor.rotation.z=on?(warm?1:-1)*t*.886:.114;
  stroke.material.color.setScalar(on?.832+.151*Math.sin(t*5):.217);
  stroke.material.emissiveIntensity=on?.18:.021;
 });
}
function travellerTrunk(b,stone,x,z,h,shade,size=1){
 const block=(u,v,q,w,y,d,c)=>stone(x+size*u,h+size*v,z+size*q,size*w,size*y,size*d,c);
 block(0,.226,0,1.116,.452,.661,shade);
 block(0,.463,0,1.116,.09,.657,wood);
 block(0,.532,0,1.127,.104,.676,shade);
 for(const side of sides){
  block(side*.342,.311,0,.087,.611,.723,'#79412e');
  block(side*.342,.446,.362,.136,.113,.042,brass);
 }
 wire(b,t=>[x-.181*size*Math.cos(t*3.142),h+size*(.578+.128*Math.sin(t*3.142)),z],size*.035,brass,8);
 block(0,.448,.345,.164,.136,.063,brass);
}


// The interlock has a pair of hydraulic pressure gauges, each fed by its
// own intake. Lamps on the arch follow the actual locks, never the clock.
function interlock(T,root,b,ticks,mode,x,y,z){
 const gate=mode==='gate',wide=gate?.687:3.714;
 for(const s of sides){
  const u=x+s*wide,shade=s<0?'#b7362a':'#177582';
  const key=gate?(s<0?'thaw':'cool'):'rang';
  const tint=s>0?mint:'#ffae57';
  const pivot=frame(T,root,'interlock-'+s,u,y+1.136,z);
  b.turn(u,y,z,[[0,.544,dark],[.224,.518,wood],[.31,.555,brass],[.396,.482,shade],[.65,.472,shade],[.71,.496,brass],[.753,.443,teal],[1.252,.399,dark],[1.353,0,brass]],12);
  b.ellipse(u,y+1.131,z,.643,.644,.354,shade,13);
  b.ellipse(u,y+1.131,z+.055,.628,.626,.402,brass,14);
  b.ellipse(u,y+1.131,z+.127,.538,.548,.403,teal,14);
  b.ellipse(u,y+1.131,z+.154,.489,.485,.413,'#fff4bb',14);
  for(let k=0;k<9;k++){
   const a=k*2.96/8+.081;
   const point=r=>[u+Math.cos(a)*r,y+1.131+Math.sin(a)*r,z+.531-.082*r];
   beam(b,point(.336),point(.457),.032,k<3?'#2d9263':'#814128',5);
  }
  const needle=carving(T);
  needle.taper([0,0,.601],[0,.417,.529],.077,.018,red,5);
  needle.ellipse(0,0,.595,.091,.091,.037,dark,9);
  const meter=close(needle,pivot,'dial-hand',false,true);
  const bulbs=carving(T);bulbs.ellipse(0,-.724,.431,.127,.121,.121,tint,9);
  const alive=close(bulbs,pivot,'route-light',true);
  for(const sign of sides){
   const dx=sign*.286;
   b.turn(u+dx,y+1.461,z-.022,[[0,.109,wood],[.345,.089,brass],[.386,.117,teal],[.431,.143,brass],[.453,0,dark]],8);
  }
  const tx=u+s*(gate?.666:1.089);
  wire(b,t=>[u+(tx-u)*t,y+.425+.3*Math.sin(t*3.141),z-.231],.097,brass,8);
  beam(b,[tx,y+.456,z-.231],[tx,y,z-.231],.124,teal);
  if(!gate){
   for(let j=0;j<3;j++)hoop(b,tx,y+.116+j*.132,z-.231,.147,.031,brass,9);
   for(let j=0;j<2;j++){
    const y0=y+.719+.49*j;
    beam(b,[u+s*.207,y0,z],[u+s*.837,y0,z],.071,teal);
    gem(b,u+s*.822,y0,z,.113,tint);
   }
  }
  ticks.push((t,state)=>{
   const live=!!state.maze.flags[key];
   meter.rotation.z=live?-.92+.19*Math.sin(t*4*s):.98+.061*Math.sin(t*4*s);
   alive.material.emissiveIntensity=live?.592+.187*Math.cos(t*5):.006;
   alive.material.color.setScalar(live?1:.24);
  });
 }
 if(gate){
  wire(b,t=>[x-1.631+3.262*t,y+1.578+.654*Math.sin(t*3.142),z-.151],.102,brass,16);
  stationClock(b,x,y+2.124,z+.172,.721);
 }
}

// A freshwater plant has rooted in the abandoned observatory glass. Its
// pollen lifts with restored water pressure. The entire case is over water.
function conservatory(T,root,b,ticks,x,z,green){
 const m=carving(T),c=carving(T),pollen=carving(T);
 b.turn(x,0,z,[[0,.809,wood],[.149,.846,teal],[.211,.854,brass],[.38,.741,teal],[.396,0,'#377245']],12);
 for(let i=0;i<6;i++){
  const v=tau*i/6;
  wire(b,t=>[x+.836*Math.cos(v)*Math.cos(1.564*t),.216+1.662*Math.sin(1.564*t),z+.836*Math.sin(v)*Math.cos(1.564*t)],.031,brass,8);
  b.blade(x,.396,z,v,.708,.38,.252,'#427639','#8bc642');
  for(let j=0;j<2;j++){
   const a=v+.33*j,shade=green?(j?'#fcad8b':'#f06063'):(j?'#ecbbfe':'#9385ed');
   m.blade(0,0,0,a,j?.349:.546,j?.469:.24,.226,shade,j?'#ffe4b3':'#ffc999');
  }
  gem(pollen,.481*Math.cos(v),i*.113,.481*Math.sin(v),.041,'#fffbd3');
 }
 b.taper([x,.394,z],[x,.933,z],.081,.064,'#5e9c4c',6);
 m.ellipse(0,.276,0,.237,.219,.229,gold,9);
 const flower=close(m,root,'water-lily',true),spark=close(pollen,root,'pollen',true);
 flower.position.set(x,.882,z);
 c.ellipse(x,.291,z,.843,1.633,.845,'#59dfca',14);
 const glass=close(c,root,'weathered-glass');
 glass.material.transparent=true;glass.material.opacity=.144;glass.material.depthWrite=false;
 for(const h of [.278,.897])hoop(b,x,h,z,h>.5?.778:.844,.045,'#4c8171',16);
 b.turn(x,1.849,z,[[0,.242,teal],[.083,.217,brass],[.126,.127,teal],[.254,.072,brass],[.324,0,teal]],9);
 ticks.push((t,f)=>{
  const awake=green?f.maze.rooms.garden?.solved:f.maze.flags.flow;
  flower.rotation.y=awake?t*.473:0;
  flower.material.emissiveIntensity=awake?.221:.042;
  spark.visible=!!awake;spark.position.set(x,.766+.112*Math.sin(t*3.5),z);
  spark.rotation.y=-t*1.36;
 });
}

function landmark(T,root,f,b,stone){
 viaductWall(T,root,b,stone,f);
 const id=f.ruin.mazeId,clockwork=[],banner=carving(T);
 const palette=palettes[id],rand=workshopRandom(7102);
 function wheel(x,h,z,r,paddle=false){
  const g=carving(T),gearbox=frame(T,root,'wheel-bearing',x,h,z);
  gear(g,0,0,0,r,brass,wood);
  if(paddle){
   gear(g,0,0,-.49,r,wood,teal);
   for(let j=0;j<12;j++){
    const a=tau*j/12,u=r*Math.cos(a),v=r*Math.sin(a);
    beam(g,[u,v,.058],[u,v,-.537],.119,wood);
   }
   beam(b,[x,h,z+.456],[x,h,z-.816],.112,wood);
   for(const a of sides){
    beam(b,[x+a*.421,0,z+.31],[x,h,z+.344],.081,wood);
   }
  }
  const obj=close(g,gearbox,'turning-wheel',false,true);
  clockwork.push((t,state)=>obj.rotation.z=(paddle?-.621:.42)*t);
 }
 function flag(x,z,h,shade,east=false){
  const s=east?-1:1;
  stone(x,h*.478,z,.092,h,.096,wood);
  stone(x+s*.313,h*.901,z,.928,.084,.112,brass);
  b.ellipse(x,h,z,.086,.107,.086,brass);
  b.turn(x,0,z,[[0,.219,dark],[.252,.196,wood],[.371,.216,brass],[.395,0,wood]],7);
  const v=x+.341*s,k=.866*h;
  stone(v,k-.415,z,.589,.866,.073,shade);stone(v,k-.8,z+.052,.593,.051,.05,brass);
  b.ellipse(v,k-.379,z+.071,.172,.212,.039,gold,11);
  if(shade===teal||east)b.ellipse(v+.062,k-.335,z+.102,.126,.156,.036,shade);
  else for(let j=0;j<6;j++){
   const a=tau*j/6;
   beam(b,[v+.182*Math.cos(a),k-.381+.184*Math.sin(a),z+.081],[v+.24*Math.cos(a),k-.381+.266*Math.sin(a),z+.077],.021,gold,5);
  }
  lamp(b,x-.122*s,k-.181,z+.104,.144,gold);
 }
 function brazier(x,z,h,r,cold=false){
  const hue=cold?teal:'#953e2e',fire=cold?'#64efff':'#ff831a';
  b.turn(x,h,z,[[0,.42*r,dark],[.27*r,.51*r,hue],[.33*r,.62*r,brass],
   [.57*r,.42*r,hue],[.78*r,.88*r,wood],[1.09*r,.99*r,hue],[1.18*r,1.064*r,brass],[1.21*r,0,dark]],11);
  for(let j=0;j<5;j++){
   const v=x+.44*r*Math.sin(j*2.4),u=z+.412*r*Math.cos(j*2.4);
   banner.taper([v,h+r*1.179,u],[v-.19*r,h+(1.842+.286*Math.cos(j))*r,u],.316*r,.009*r,fire,7);
  }
  gem(banner,x,h+1.54*r,z,.47*r,cold?mint:'#ffe385');
  lamp(b,x-.779*r,h+.77*r,z+.61*r,.243*r,fire);
  lamp(b,x+.779*r,h+.77*r,z+.61*r,.243*r,fire);
 }
 function moonPalm(x,z,h,shade){
  const L=h+.677;
  b.taper([x,h,z],[x,L,z],.16,.103,'#614331',7);
  for(let i=0;i<8;i++){
   const a=i*2.4,l=.325+.314*rand();
   b.blade(x,L,z,a,l,.258+.153*Math.sin(i),.175,'#527537',shade);
   if(i%3===1)b.ellipse(x+.255*Math.cos(a),L+.161,z+.263*Math.sin(a),.096,.111,.096,'#ff9832');
  }
 }
 function mushroom(x,z,h,r,color){
  b.turn(x,h,z,[[0,.241*r,'#e8ba88'],[.42*r,.224*r,'#ffe6b3'],[.83*r,.159*r,'#f6e0af'],[.86*r,.671*r,'#eeb081'],
   [.97*r,.706*r,color],[1.31*r,.545*r,color],[1.46*r,.277*r,color],[1.52*r,0,color]],9);
  for(let j=0;j<6;j++)b.ellipse(x+.432*r*Math.sin(2.4*j),h+1.347*r,z+.419*r*Math.cos(2.4*j),r*.088,r*.079,r*.107,'#fffcae',6);
 }
 function machine(x,z,h){
  for(const s of sides){
   stone(x+s*.667,h+.606,z,.292,1.308,.34,wood);
   stone(x+s*.667,h+1.2,z,.346,.123,.396,brass);
  }
  stone(x,h+.551,z,1.695,.324,.262,wood);
  wheel(x-.106,h+.738,z+.121,.509);
  wheel(x+.477,h+.335,z+.22,.264);
  b.taper([x-.55,h+.46,z+.235],[x+.59,h+.376,z+.235],.045,.045,brass);
 }
 if(id==='entry'){
  // Abandoned ferry winch, a mooring at the spawn, and waystones of the
  // same copper casting carry the eye from the broken road to the starter.
  clockwork.push(fordArch(T,root,b,stone));
  wheel(9.654,.89,11.229,.893,true);
  for(const z of [10.16,11.64])for(const x of [11.78,15.22]){
   b.turn(x,0,z,[[0,.133,dark],[.472,.146,wood],[.549,.152,brass],[.592,0,wood]],7);
   for(let j=0;j<2;j++)hoop(b,x,.27+.073*j,z,.136,.026,'#bf9356',8);
  }
  const rail=[6.72,8.22,9.427,11.561,12.926,14.384];
  for(const [i,x] of rail.entries()){
   stone(x,.272,22.078,.17,.66,.184,wood);
   if(i&&i!==3){
    const left=rail[i-1];
    wire(b,v=>[left+(x-left)*v,.471-.216*Math.sin(v*Math.PI),22.078],.031,brass,9);
   }
   if(i===2||i===3)lamp(b,x,.54,22.08,.257);
  }
  flag(13.67,19.517,2.21,red);
  flag(7.62,13.85,1.82,'#35705d',true);
  for(const [x,z] of [[14.317,18.713],[7.82,12.552],[6.421,5.74],[18.31,7.196],[3.68,16.38]])moonPalm(x,z,.461,'#ffbd3f');
  for(const [x,z] of [[3.113,17.344],[13.198,19.894],[7.287,14.331],[7.665,12.048],[11.52,22.334],[9.249,22.356],[3.716,15.327],[4.271,8.859]]){
   mushroom(x,z,0,.407,red);
   mushroom(x+.184,z+.258,0,.236,'#bd6529');
   leafspray(b,x-.176,.018,z+.114,.446,1,'#99c648','#fffeac');
  }
  // Trace the buried pressure line along the bank. It terminates against
  // the wheel at the empty crossing, never over the walkable deck.
  const seam=[[4.5,13.5],[4.5,12.415],[6.56,12.415],[6.56,11.878],[9.65,11.878],[9.65,11.41]];
  for(let j=1;j<seam.length;j++){
   const [x,y]=seam[j],[a,v]=seam[j-1];
   beam(b,[a,-.044,v],[x,-.044,y],.069,'#a45c26',8);
   b.ellipse(x,.008,y,.113,.023,.113,brass,8);
  }
 }else if(id==='hub'){
  // A tram stands still on the overgrown line until the west feeder starts.
  // Water below the viaduct prevents anyone walking through the undercarriage.
  const x=11.5,z=14.16;
  oldLine(T,root,b,stone,9.24,13.76,z,.469);
  clockwork.push(movingCoach(T,root,.501,10.58,12.42,.53,z));
  for(const s of sides){
   const a=x+s*5.376;
   brazier(a,7.741,1.05,.516,s>0);
   flag(a,12.607,2.174,s<0?red:teal,s>0);
   for(let j=0;j<4;j++)leafspray(b,x+s*(j<2?2.094:.713),.054,13.126+j*.497,.339,j,'#83b445','#fff3d1');
   const u=x+s*1.958;
   b.turn(u,0,13.322,[[0,.291,ash],[.341,.27,teal],[.499,.342,brass],[2.45,.168,teal],[2.54,.312,brass],[2.661,.282,dark],[2.741,0,brass]],10);
   lamp(b,u,2.641,13.322,.31,s<0?gold:mint);
   for(let j=0;j<4;j++)leafspray(b,u,.193+j*.532,13.394,.397,j*2,'#6c923c','#f9b369');
  }
  const sign=carving(T);
  for(let j=0;j<3;j++)wire(sign,v=>[9.518+v*3.964,2.506+.626*Math.sin(v*Math.PI),13.268+j*.182],.118,j===0?wood:j===1?teal:brass,18);
  stationClock(sign,x,2.814,13.676,.874);
  const canopy=close(sign,root,'winged-railway-clock',false,true);
  clockwork.push((t,state)=>cutaway(canopy,state.pos,11.5,13.49,2.16,2.617));
 }else if(id==='mill'){
  oldLine(T,root,b,stone,1.018,9.932,6.025,.709);
  clockwork.push(movingCoach(T,root,.745,1.87,9.06,.8,6.025));
  machine(7.494,7.427,.92);machine(10.577,18.379,.772);
  wheel(16.497,1.4,13.338,.391);
  flag(4.42,12.41,2.28,'#b52c25');
  for(const [x,z] of [[12.333,12.741],[4.348,10.55],[16.31,16.36],[8.018,18.425]]){
   const y=.872;pot(b,x,y,z,.418,'#602d22');
   for(let k=0;k<4;k++)b.ellipse(x+.172*Math.cos(k*2.42),y+.656,z+.175*Math.sin(k*2.42),.138,.127,.128,ash,5);
  }
 }else if(id==='forge'){
  enginePair(T,root,f,b,stone,clockwork,12.5,5.97,1.338,'sun');
  for(const s of sides){
   const x=12.5+s*2.53;
   brazier(x,5.86,.11,.505);
   const u=12.5+s*6.675;
   machine(u,7.62,.882);flag(u,14.38,2.64,red);
   for(let j=0;j<4;j++)tallRock(b,u+.276*Math.cos(j*2.4),.925,13.469+.321*Math.sin(j*2.4),.542+.49*rand(),'#bc4130','#ffb64c');
  }
 }else if(id==='pond'||id==='garden'){
  const greenhouse=id==='garden';
  conservatory(T,root,b,clockwork,greenhouse?11.53:7.46,greenhouse?15.991:18.988,greenhouse);
  wheel(17,.977,12.714,.813,true);
  for(const [x,z] of greenhouse?[[13.5,5.86],[5.27,13.41],[3.97,6.4],[19.61,13.88],[7.338,6.22],[13.71,15.868]]:[[9.46,8.36],[5.46,8.35],[9.18,15.69],[13.539,15.41],[16.87,9.654],[4.861,18.811]]){
   const wall=f.ruin.terrain.find(o=>o.x===Math.floor(x)&&o.y===Math.floor(z));
   const y=!wall||wall.kind==='water'?.056:wall.kind==='wall'?.874:.625;
   if(greenhouse){
    mushroom(x,z,y,.865,'#ce5743');mushroom(x+.395,z+.287,y,.337,'#f2ad53');
    for(let k=0;k<3;k++)leafspray(b,x+.349*Math.cos(k*2.4),y,z+.331*Math.sin(k*2.4),.455,k*3,'#7cb654','#ffd871');
   }else moonPalm(x,z,y,'#95cb40');
  }
  const x=greenhouse?13.52:9.868,z=greenhouse?5.38:8.522;
  flag(x-1.009,z,2.228,greenhouse?red:teal);
  flag(x+1.008,z,2.228,greenhouse?red:teal,true);
  // ceramic ridge planter with dangling pea pods
  for(let j=0;j<6;j++){
   const u=x-.693+.277*j;
   wire(b,v=>[u+.053*Math.sin(v*4),1.563-.541*v,z+.254*Math.sin(v*1.571)],.025,'#66953a',5);
   b.ellipse(u,1.332,z+.176,.093,.147,.093,j%2?'#ec7c46':'#ffd56d');
  }
 }else if(id==='cistern'){
  enginePair(T,root,f,b,stone,clockwork,6.5,7.028,1.414,'moon');
  for(const [x,z] of [[7.665,11.669],[16.957,15.12],[14.372,11.241],[5.661,13.343],[19.565,13.63],[21.53,7.232]]){
   const cell=f.ruin.terrain.find(o=>o.x===Math.floor(x)&&o.y===Math.floor(z));
   const y=cell?.kind==='water'?.035:.9;
   for(let j=0;j<3;j++)tallRock(b,x+.289*Math.cos(j*2.412),y,z+.269*Math.sin(j*2.412),.625+.636*rand(),'#3198c5','#a4f8ff');
   gem(banner,x,y+1.202,z,.092,'#55e4ea');
  }
  wheel(15.575,.951,7.266,.826,true);
  const pipe=[[9.52,15.523],[8.461,15.523],[8.461,14.54],[7.646,14.54],[7.646,7.514],[13.467,7.514],[13.467,9.494]];
  for(let i=1;i<pipe.length;i++){
   const [x,z]=pipe[i],[a,u]=pipe[i-1];
   // Recess the water line. Its brass fittings never protrude through a raised bridge.
   beam(b,[a,-.053,u],[x,-.053,z],.082,teal,8);
   b.ellipse(x,.007,z,.121,.029,.123,brass);
  }
 }else if(id==='gallery'){
  // A pair of opposed spillways frames the latch on the way back.
  for(const s of sides){
   const x=13.501+1.823*s;
   brazier(x,16.354,.052,.453,s<0);
   flag(x+.114*s,8.359,2.39,s<0?teal:red,s>0);
   for(let j=0;j<3;j++){
    const v=13.51+s*6.429;
    pot(b,v,1,13.97+j,.32,j%2?teal:'#ad4729');
   }
  }
  oldLine(T,root,b,stone,11.122,15.868,15.002,.462);
  clockwork.push(movingCoach(T,root,.519,11.963,15.04,.151,15.002,-1));
  interlock(T,root,b,clockwork,'gate',13.5,.87,9.131);
  for(const z of [13.46,16.467])b.ellipse(13.5,.058,z,.417,.079,.419,teal);
 }else if(id==='vault'){
  // Leather cases never collected from left luggage.
  for(const [x,z,h] of [[9.537,8.246,.88],[15.968,6.524,.814],[5.599,10.578,.871],[10.958,15.24,.717],[20.02,13.53,.939],[5.35,18.218,.642]]){
   travellerTrunk(b,stone,x,z,h,teal);
   travellerTrunk(b,stone,x+.036,z,h+.663,red,.745);
  }
  for(const s of sides)flag(11.5+1.327*s,.766,2.321,'#ac3756',s>0);
 }else if(id==='heart'){
  // Twin braziers mark the final stand. Water showers and the succeeding
  // flash of fire are driven by the same remaining seconds as the stun.
  for(const s of sides){
   const x=11.5+4.467*s;
   brazier(x,11.429,.991,.623,s>0);
   flag(x,10.47,2.37,s>0?teal:red);
  }
  interlock(T,root,b,clockwork,'chamber',11.5,0,6.954);
  for(const [i,hue] of [mint,gold].entries()){
   const drops=carving(T);
   for(let j=0;j<42;j++){
    const x=4.47+rand()*13.742,z=7.644+rand()*9.342;
    const h=rand()*1.162;
    if(i===0)drops.taper([x,h,z],[x-.013,h+.158,z],.042,.017,hue,5);
    else gem(drops,x,h,z,.05,hue);
   }
   const sparks=close(drops,root,i===0?'moon-shower':'sun-flare',true);
   clockwork.push((t,state)=>{
    sparks.visible=!!(i===0?state.ruin.steamTime>0:state.ruin.flareTime>0);
    sparks.position.y=i===0?.89-((t*1.7)%1)*1.43:(t*1.52)%1;
   });
  }
 }
 if(['forge','hub','cistern','gallery','heart'].includes(id))close(banner,root,'firelight',true);
 return (t,state)=>{for(const tick of clockwork)tick(t,state)};
}


export function makeMazeCourt(T,parent,f,sine){
 const {ruin:r,worldW:w,worldH:h}=f;
 const root=frame(T,parent,'maze-'+r.mazeId);root.scale.z=1/sine;
 const mat=new T.CanvasTexture(paintMaze2D(f));mat.colorSpace=T.SRGBColorSpace;
 const floor=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:mat,color:'#cacaca',roughness:.942}));
 floor.position.set(w/2,0,h/2);floor.rotation.x=-Math.PI/2;floor.name='maze-paving';
 floor.receiveShadow=true;root.add(floor);
 const b=carving(T),stone=batch(T,root,'laid-stone',blockGeometry(T)),random=workshopRandom(913+w+h*41);
 const walks=[],items=[];
 masonry(T,root,f,b,stone,random);
 // Continue the retaining course past the camera's overscan area.
 const lip=palettes[r.mazeId][0];
 for(const u of sides){
  stone(w/2,-.255,u<0?-2:h+2,w+9,.36,4,lip);
  stone(u<0?-2:w+2,-.255,h/2,4,.36,h+1,lip);
 }
 walks.push(river(T,root,f,b,stone,random),fires(T,root,f,b,stone,random));
 bridges(T,root,f,stone);
 walks.push(landmark(T,root,f,b,stone));
 for(const d of r.doors)walks.push(arch(T,root,d,b,stone));
 for(const p of r.props)if(p.kind!=='bridge')items.push([p.id,fixture(T,root,p,b,stone)]);
 close(b,root,'minor-masonry',false,true);stone.finish();
 const resources=new Set([mat]);
 root.traverse(o=>{
  if(o.isInstancedMesh)resources.add(o);
  if(o.isMesh){resources.add(o.geometry);resources.add(o.material)}
 });
 let last;
 return {resources:[...resources],update(clock,state,reduced){
  const t=reduced?0:clock,dt=Math.max(0,Math.min(.12,clock-(last??clock)));
  last=clock;
  for(const advance of walks)advance(t,state);
  for(const [name,advance] of items)advance(t,state.ruin.props.find(a=>a.id===name),reduced,dt,state);
 }};
}
