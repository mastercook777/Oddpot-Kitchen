// ART35 • three terrain builds. The map owns traversal, fire state and timing.
// Render the same channels, bridge span and landing positions as the simulation.
import {carving,workshopRandom} from './three_artisan.js?v=hl8';
import {roundedFactory} from './three_y1_models.js?v=y1';
import {makeOrganicCanopy,makeArtRock,makeArtShrub} from './three_y5d_landscape.js?v=hl8';
const tau=Math.PI*2,sides=[-1,1];
const brass='#e59841',sun='#ffdc72',ice='#89fff3',bark='#714429',dark='#382922',rust='#a95025';
const clamp=x=>Math.min(1,Math.max(0,x));

// Repeated planks, setback stones and foliage share geometry and material.
// An instance batch is also used inside each moving piece of the machinery.
function instances(T,parent,geometry,name,vertexColors=false){
 const parts=[];
 function put(x,y,z,w,h,d,tint,ry=0,rx=0,rz=0){
  parts.push({x,y,z,w,h,d,tint,ry,rx,rz});
 }
 put.finish=()=>{
  if(!parts.length){geometry.dispose();return;}
  const material=new T.MeshStandardMaterial({vertexColors,roughness:.91,side:vertexColors?T.DoubleSide:T.FrontSide});
  const mesh=new T.InstancedMesh(geometry,material,parts.length),obj=new T.Object3D(),color=new T.Color();
  for(let i=0;i<parts.length;i++){
   const p=parts[i];
   obj.position.set(p.x,p.y,p.z);obj.rotation.set(p.rx,p.ry,p.rz);obj.scale.set(p.w,p.h,p.d);obj.updateMatrix();
   mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,color.set(p.tint));
  }
  mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh);
  return mesh;
 };
 return put;
}
const timber=(T,p,name)=>instances(T,p,roundedFactory(T)(1,1,1,.067),name);
function tulips(b,x,y,z,r,rand){
 for(let i=0;i<6;i++){
  const a=rand()*tau;
  b.blade(x,y,z,a,r*(.41+.29*rand()),r*(.12+.27*rand()),r*.142,'#385929',i%2?'#c3cc4b':'#76b841');
 }
 for(let i=0;i<3;i++){
  const dx=x+r*.206*Math.cos(i*2.5),dz=z+r*.201*Math.sin(i*2.5),dy=y+r*(.23+.19*rand());
  b.taper([x,y,z],[dx,dy,dz],.018,.012,'#508535',4);
  b.turn(dx,dy,dz,[[0,.032*r,'#f6a530'],[.09*r,.119*r,i===1?'#f67644':'#ffd472'],[.146*r,.124*r,i===1?'#ffbd80':'#fff8b0'],[.167*r,.045*r,'#ffc544']],6);
 }
}
function prism(b,x,y,z,h,r,shade,tip){
 const dx=h*.14*Math.sin(x*13+z*6),ee=[x+dx,y+h*.71,z];
 b.taper([x,y,z],ee,r*.71,r,shade,5);
 b.taper(ee,[x+dx*1.42,y+h,z],r,0,tip,5);
}
function jewel(b,x,y,z,r,tint){
 b.taper([x,y-r,z],[x,y,z],0,r*.69,tint,5);
 b.taper([x,y,z],[x,y+r,z],r*.69,0,tint,5);
}
function signalWheel(b,x,y,z,r,amber,bow){
 for(const s of sides)bow(b,t=>[x+Math.cos(tau*t)*r,y+Math.sin(tau*t)*r,z+.092*s],.081*r,brass,22);
 for(let i=0;i<8;i++){
  const a=tau*i/8;
  const pos=t=>[x+Math.cos(a)*r*t,y+Math.sin(a)*r*t,z];
  b.taper(pos(.154),pos(1.16),.075*r,.044*r,bark,7);
  b.taper(pos(.84),pos(1.11),.092*r,.094*r,brass,7);
 }
 b.ellipse(x,y,z,.22*r,.22*r,.147,rust,12);
 b.ellipse(x,y,z+.122,.126*r,.126*r,.085,amber?sun:ice,12);
}

// An engraved copper token sits in a shallow fork in the stone. Removing
// the token extinguishes both the gleam and glints, leaving the socket.
function tokenNiche(T,parent,f,sz,b,api){
 const {x,y}=f.ruin.keepsake,z=y*sz;
 const {close,light}=api;
 const colors=f.ruin.room===1?['#45664a','#958e61','#ccc077']:['#415773','#4c7696','#a9c1bf'];
 b.turn(x,.005,z,[[0,.489,colors[0]],[.127,.481,colors[1]],[.179,.384,colors[2]],[.211,.321,colors[0]],
  [.442,.297,colors[1]],[.472,.35,brass],[.526,.405,colors[2]],[.582,.431,colors[1]],[.619,.377,colors[2]],[.619,0,colors[2]]],8);
 b.ellipse(x,.627,z,.264,.014,.087,dark,10);
 for(const s of sides){
  b.taper([x+s*.134,.584,z],[x+s*.221,.736,z+.064],.074,.057,rust);
  b.ellipse(x+s*.221,.736,z+.064,.058,.071,.059,brass);
 }
 const coin=carving(T),spark=carving(T);
 coin.turn(0,0,0,[[-.027,0,dark],[-.027,.323,rust],[.018,.337,brass],[.046,.304,sun],
  [.052,.266,rust],[.053,0,'#773a21']],24);
 for(let i=0;i<6;i++){
  const a=i*tau/6;
  const at=r=>[r*Math.cos(a),.066,r*Math.sin(a)];
  coin.taper(at(.038),at(.145),.018,.059,'#ffc45a',7);
  coin.taper(at(.145),at(.244),.059,.006,'#ffeb93',7);
 }
 coin.ellipse(0,.087,0,.046,.024,.046,'#fffbc5',8);
 for(const [u,h,r] of [[.361,1.218,.126],[-.319,1.391,.074],[-.436,.949,.089]]){
  jewel(spark,u,h,0,r,'#fffacb');
  spark.taper([u,h,0],[u-r*.979,h,0],.033,0,'#fffbc1',5);
  spark.taper([u,h,0],[u+r*.979,h,0],.033,0,'#fffbc1',5);
 }
 const plate=close(T,coin,parent,'copper-memory','light');
 plate.position.set(x,.964,z);plate.rotation.x=.823;
 const glints=close(T,spark,parent,'engraving-glints','light');glints.position.set(x,0,z);
 const sheen=light(x,1.024,z-.089,'#ffc536',1.928);
 return (t,state)=>{
  const ready=!state.ruin.keepsake?.found;
  plate.visible=sheen.visible=glints.visible=ready;
  sheen.material.opacity=.471+.151*Math.sin(3.55*t);
  glints.position.y=.062*Math.cos(4*t);glints.rotation.y=.155*Math.sin(3.55*t);
 };
}


// Two old waymarks on existing rock cells. The broken lintel catches a
// trailing vine, the timber marker still carries a bell from the old road.
function waymark(b,blocks,x,z,bell,rand){
 if(bell){
  b.turn(x,0,z,[[0,.384,'#4e6254'],[.304,.349,'#879674'],[.347,.323,'#bbc192'],[.35,0,'#728273']],7);
  blocks(x,1.05,z,.189,1.612,.16,bark,-.06,0,.087);
  blocks(x-.066,1.69,z,.946,.149,.221,'#784628',0,0,.087);
  blocks(x,1.249,z+.063,.729,.397,.112,'#9c6438',0,0,-.109);
  for(const s of sides)b.ellipse(x+s*.254,1.302-s*.044,z+.141,.024,.026,.035,sun);
  const u=x-.427;
  b.taper([u,1.619,z],[u,1.233,z],.019,.014,bark);
  b.turn(u,1.066,z,[[0,.114,rust],[.035,.121,brass],[.082,.087,'#f2b754'],[.169,.074,brass],[.187,0,rust]],10);
  b.ellipse(u,1.035,z,.039,.044,.039,brass);
  tulips(b,x,.318,z+.095,.561,rand);
 }else{
  blocks(x,.451,z,.539,1.131,.63,'#8e8465',-.061,0,-.108);
  blocks(x+.396,1.134,z-.011,1.357,.285,.726,'#9e9d73',-.018,0,.22);
  blocks(x+.486,1.313,z-.054,1.173,.133,.728,'#9dba56',-.018,0,.192);
  blocks(x+1,.186,z,.601,.468,.514,'#728570',.188);
  for(let i=0;i<5;i++){
   const dx=x+.27*i;
   const top=1.226+i*.061;
   b.taper([dx,top,z+.348],[dx,top-.174-i*.099,z+.395],.028,.011,'#4a7836');
   for(let j=0;j<3;j++)b.blade(dx,top-.117*j,z+.359,j%2?3:.13,.176,-.128,.084,'#416f36','#8fab42');
  }
  tulips(b,x,.98,z,.735,rand);
 }
}
function grottoRelief(b,x,z,bow,rand){
 b.turn(x,.01,z,[[0,.502,'#20364e'],[.118,.501,'#4f7279'],[.205,.398,'#a08a68'],[.236,.395,'#754831'],
  [.271,.369,'#39636c'],[.842,.346,'#63898d'],[.927,.393,'#a08360'],[.991,.42,'#5f8589'],[1.04,0,'#4e7180']],8);
 b.ellipse(x,.634,z+.309,.316,.269,.131,'#264155',12);
 bow(b,t=>[x-.16*Math.cos(t*4.57-1.44),.673-.162*Math.sin(t*4.57-1.44),z+.456],.054,'#c9954a',13);
 for(let i=0;i<7;i++){
  const a=i*2.4;
  b.blade(x,1.038,z,a,.259+rand()*.297,.19*rand(),.146,'#1a5369','#3eb78f');
 }
 for(const s of sides){
  const u=x+.324*s;
  b.taper([u,1.017,z],[u,.513,z+.219],.021,.014,'#285654');
  for(let j=0;j<4;j++)b.blade(u,.99-j*.12,z+.073*j,s===1?.42:2.72,.187,-.203,.109,'#267575','#58c699');
 }
}
function grove(T,parent,f,sz,b,rand){
 const canopy=instances(T,parent,makeOrganicCanopy(T,0,true,'meadow'),'bank-canopy',true);
 const leaves=instances(T,parent,makeArtShrub(T,1,'meadow'),'forest-border',true);
 const relic=timber(T,parent,'valley-ruins');
 const mapleColor=new T.Color(3.66,1.081,.243);
 const rock=instances(T,parent,makeArtRock(T,1),'river-stones',true);
 const W=f.worldW,H=f.worldH;
 function tree(x,y,k,high,maple=false){
  const z=y*sz,h=k*(high?1.53:.83),lean=(rand()-.5)*.28;
  b.taper([x,-.06,z],[x+lean,h,z],.217*k,.127*k,bark,8);
  for(let j=0;j<4;j++){
   const a=j*tau/4+rand()*.81;
   b.taper([x,.368*k,z],[x+.427*k*Math.cos(a),.012,z+.47*k*Math.sin(a)],.108*k,.023*k,'#79502b',6);
  }
  const p=[x+lean,h,z];
  for(const s of sides)b.taper([x,h*.52,z],[x+s*.44*k,h+.061,z+.077],.131*k,.074*k,bark,6);
  if(maple||!high&&x>0&&x<W&&y>0&&y<H){
   canopy(...p,.927*k,.766*k,.927*k,maple?mapleColor:'#fff7db',rand()*tau);
   if(maple)leaves(x+.082,h+.081*k,z,.93*k,.984*k,1.07*k,new T.Color(5.13,1.31,.09),rand()*tau);
  }else{
   b.ellipse(x,h-.153*k,z,.571*k,.28*k,.551*k,'#365524',7);
   leaves(x,h-.192*k,z,1.184*k,1.091*k,1.192*k,'#e5f6af',rand()*tau);
   leaves(x-.328*k,h-.462*k,z+.276*k,.913*k,.846*k,.824*k,'#d7ddca',rand()*tau);
  }
  if(rand()>.31)tulips(b,x+.268*k,.031,z+.21,k*.632,rand);
 }
 for(const s of sides){
  for(let i=-1;i<=W+1;i+=1.48)tree(i+rand()*.31,s>0?H+.69:-.763,1.111+rand()*.56,s<0);
  for(let i=1;i<H;i+=1.35){
   if(i>7.55&&i<10.54)continue;
   tree(s>0?W+.631:-.647,i,1.06+rand()*.54,i<7);
  }
 }
 const {terrain,mechanism}=f.ruin;
 for(const o of terrain){
  if(o.kind!=='rock')continue;
  const x=o.x+.5,y=o.y+.5,z=y*sz;
  if(o.x===3&&o.y===5){waymark(b,relic,x,z,false,rand);continue;}
  if(o.x===4&&o.y===5)continue;
  if(o.x===10&&o.y===11){waymark(b,relic,x,z,true,rand);continue;}
  if(o.x===4&&o.y===10||o.x===10&&o.y===3){tree(x,y,1.198,true,true);continue;}
  if((o.x*13+o.y)%4<2){
   rock(x,.288,z,.635,.553,.693,'#7f8e71',rand()*tau);
   tulips(b,x,.726,z,.526,rand);
  }else tree(x,y,.751+rand()*.196,false);
 }
 const x0=Math.min(...mechanism.tiles.map(p=>p.x)),y0=Math.min(...mechanism.tiles.map(p=>p.y));
 for(let i=0;i<W*3;i++){
  const x=i/3+.14*rand();if(x>x0-.082&&x<x0+2.08)continue;
  for(const s of sides){
   const z=(y0+1+s*(.985+rand()*.071))*sz,r=.149+.151*rand();
   rock(x,r*.216,z,r*1.34,r,r*1.18,i%2?'#b6ae86':'#729477',rand()*tau);
   if(i%4===0)tulips(b,x,.028,z+s*.182,.546,rand);
  }
 }
 for(const s of sides){
  const x=s<0?-.402:W+.502;
  for(let i=0;i<9;i++)rock(x+.225*rand(),.37,(y0-.322+i*.349)*sz,.539,.911+.151*rand(),.527,'#5e8376',rand()*tau);
 }
 rock.finish();canopy.finish();leaves.finish();relic.finish();
}
function cavern(T,parent,f,sz,b,rand,{light,bow}){
 const rocks=instances(T,parent,makeArtRock(T,2),'moon-basalt',true);
 const W=f.worldW,H=f.worldH;
 const geodes=carving(T);
 function crag(x,y,r,decor){
  const z=y*sz;
  for(let i=-1;i<=1;i++){
   const h=r*(i===0?.79:.47);
   rocks(x+r*.301*i,.19,z+.17*Math.sin(i),r*(i===0?.648:.443),h,r*.718,i===0?'#566180':'#42496b',rand()*tau);
  }
  if(!decor)return;
  for(let i=0;i<4;i++){
   const a=rand()*tau,h=r*(.287+.454*rand());
   prism(geodes,x+.203*r*Math.cos(a),.497*r,z+.215*r*Math.sin(a)+.081,h,r*.114,
    i%2?'#4e91e1':'#2e9aaf',i%2?'#bbfaff':'#abffea');
  }
 }
 for(const s of sides){
  for(let i=-1;i<=W+1;i+=1.137)crag(i,s>0?H+.76:-.833,1.48+.371*rand(),rand()>.44);
  for(let i=0;i<=H;i+=1.11)crag(s>0?W+.779:-.839,i,1.19+.468*rand(),rand()>.38);
 }
 for(const o of f.ruin.terrain)if(o.kind==='rock'){
  const x=o.x+.5,y=o.y+.5;
  if(o.x===4&&o.y===8||o.x===15&&o.y===8||o.x===10&&o.y===3){grottoRelief(b,x,y*sz,bow,rand);continue;}
  crag(x,y,.921,true);
  for(let i=0;i<6;i++)b.blade(x,.031,y*sz,i*2.4,.44+rand()*.24,.11+rand()*.28,.138,'#27545a',i%2?'#378583':'#54aca4');
  if((o.x+o.y)%3===0){const g=light(x,.897,y*sz,'#42dae8',1.717);g.material.opacity=.324;}
 }
 rocks.finish();return geodes;
}
function kiln(T,parent,f,sz,b,rand,api){
 const {close,light,fire}=api;
 const W=f.worldW,H=f.worldH,glaze=carving(T);
 const stone=instances(T,parent,makeArtRock(T,0),'kiln-rim',true);
 const blocks=timber(T,parent,'vault-blocks'),lamps=[];
 for(const s of sides){
  for(let i=-1;i<=W+1;i++){
   const z=(s>0?H+.5:-.573)*sz;
   blocks(i,.151,z,1.072,1.503+rand()*.535,1.127,i%2?'#423751':'#4e3a4b',.1*Math.sin(i));
   blocks(i,.845,z+.17,1.089,.187,1.178,'#ac6e39');
  }
  for(let i=0;i<=H;i++){
   const x=s<0?-.56:W+.56;
   blocks(x,.155,i*sz,1.152,.942,1.319,i%2?'#423751':'#503541');
   if(i%4===1){
    b.turn(x,.352,i*sz,[[0,.582,dark],[.087,.633,brass],[.359,.514,rust],[.522,.635,brass],[.542,.561,dark],[.54,0,'#ff9437']],12);
    const flame=fire(T,parent,x,.928,i*sz,'dais-beacon');flame.scale.setScalar(1.526);
    lamps.push({flame,glow:light(x,1.366,i*sz,'#ff852d',2.729)});
   }
  }
 }
 for(const o of f.ruin.terrain){
  const x=o.x+.5,z=(o.y+.5)*sz;
  if(o.kind==='lava'){
   for(let i=0;i<3;i++){
    const a=rand()*tau,r=.104+rand()*.291;
    stone(x+.391*Math.cos(a),.009,z+.42*Math.sin(a)*sz,1.4*r,r*.89,r,i%2?'#774837':'#412d36',a);
   }
   const u=x+rand()*.34-.17,v=z+rand()*.56-.28;
   for(let i=0;i<3;i++)glaze.ellipse(u+.103*i,.011,v+.035*i,.12,.016,.026+rand()*.041,i%2?'#ff821e':'#ffc452',6);
  }else if(o.kind==='rock'){
   b.turn(x,.001,z,[[0,.536,dark],[.124,.51,brass],[.179,.39,dark],[.81,.358,'#714354'],
    [.883,.412,rust],[.915,.42,brass],[1.095,.426,'#c18b52'],[1.11,0,'#4b3242']],8);
   glaze.ellipse(x,1.121,z,.29,.034,.29,'#ffb644',10);
   for(let i=0;i<6;i++){
    const a=i*tau/6;
    jewel(glaze,x+.38*Math.sin(a),.542,z+.385*Math.cos(a),.102,'#ffce68');
   }
  }
 }
 if(f.ruin.terrain.length)close(T,glaze,parent,'lava-crust','light');
 stone.finish();blocks.finish();
 return t=>{for(const [i,p] of lamps.entries()){
  p.flame.scale.y=1.47+.21*Math.sin(t*5+i);p.glow.material.opacity=.65+.12*Math.sin(t*4+i);
 }};
}

// Final threshold. Defeating the guardian wakes the console; the crossing
// itself is operated by the player in the subsequent story scene.
function terminus(T,parent,f,sz,b,api){
 const {close,bow,light,group}=api;
 const x=f.ruin.gate.x,z=1.5*sz;
 const frame=timber(T,parent,'station-terminus');
 const glow=carving(T),oldGold='#c69243',tile='#29655d';
 for(const sign of sides){
  const u=x+sign*1.61;
  b.turn(u,0,z,[[0,.426,dark],[.3,.412,brass],[.427,.37,rust],[1.814,.35,tile],[1.958,.48,oldGold],[2.071,.407,brass],[2.306,0,sun]],10);
  for(let i=0;i<5;i++){
   const p=i*.296+.398;
   frame(u,p,z,.642,.088,.746,i%2?rust:brass);
  }
  const at=(a,r=1.914)=>[x+sign*r*Math.cos(a*1.578),.32+1.991*Math.sin(a*1.578),z];
  for(let i=0;i<9;i++){
   const a=i/9,l=at(a),r=at(a+.111);
   b.taper(l,r,.263,.277,i%2?tile:dark,8);
  }
  for(const k of [1.732,1.94])bow(b,t=>{
   const [u,h]=at(t,k);
   return [u,h+(k-1.9)*t,z+.243];
  },.062,brass,14);
  for(const p of [.153,.391,.621,.789]){
   const [u,h]=at(p);
   jewel(glow,u,h,z+.242,.108,sign<0?sun:ice);
  }
  for(let i=0;i<4;i++){
   const d=.173+.335*i;
   frame(x+sign*d,.897,z,.318,1.72,.287,i%2?'#263736':'#25544e');
  }
  frame(x+sign*.658,1.856,z,1.342,.427,.255,tile);
  frame(x+sign*.428,2.066,z,.83,.394,.188,tile);
  for(const y of [.482,1.45])frame(x+sign*.664,y,z+.27,1.28,.107,.16,brass);
  frame(x+sign*.058,.894,z+.19,.085,1.75,.111,oldGold);
  b.ellipse(x+sign*.113,.86,z+.397,.06,.06,.06,brass,8);
 }
 const rotor=group(T,parent,x,1.042,z+.391);
 const wheel=carving(T);signalWheel(wheel,0,0,0,.556,true,bow);
 close(T,wheel,rotor,'wheel-of-passage');
 const rim=close(T,glow,parent,'unlock-signals','light');
 const spark=light(x,1.133,z+.52,'#73eff7',2.48);
 frame.finish();
 return(t,state)=>{
  const ready=state.ruin.defeated;
  rotor.rotation.z=ready?t*.441:0;
  spark.visible=!!ready;
  spark.material.opacity=.381+.163*Math.sin(t*4.22);
  rim.material.color.setScalar(ready?1:.33);
 };
}

function doorway(T,parent,f,sz,b,rand,api){
 const {close,light,pipe,bow}=api;
 const {gate,room}=f.ruin,x=gate.x,z=(gate.y-.29)*sz;
 const channel=room===2,grove=room===1,metal=channel?'#6daad6':brass;
 const frame=timber(T,parent,'threshold'),lock=timber(T,parent,'portcullis');
 const h=grove?1.693:channel?1.951:2.281;
 for(const s of sides){
  const u=x+s*1.132;
  const mat=grove?bark:channel?'#546482':'#783745';
  const r=room===3?.394:.281;
  b.turn(u,.016,z,[[0,r+.134,dark],[.17,r+.136,mat],[.24,r+.071,metal],[.376,r,mat],
   [h-.182,r*.88,mat],[h-.073,r+.054,brass],[h,r+.102,metal],[h,0,metal]],10);
  for(const y of [.455,h-.47])b.turn(u,y,z,[[0,r+.029,dark],[.084,r+.043,brass],[.154,r,metal]],10);
  if(grove){
   frame(x+s*.65,h+.129,z,1.729,.252,.727,'#694327',0,0,-s*.331);
   frame(x+s*.69,h+.265,z,1.678,.137,.762,'#aad24d',0,0,-s*.331);
  }else if(channel){
   const at=t=>[x+1.113*s*Math.cos(t*Math.PI/2),h-.238+.69*Math.sin(t*Math.PI/2),z];
   for(let i=0;i<6;i++){
    b.taper(at(i/6),at((i+1)/6),.276,.295,i%2?'#468499':'#3e7184',8);
    b.taper(at((i+.87)/6),at((i+1.07)/6),.302,.302,'#bf874d',8);
   }
   bow(b,t=>[x+s*.955*Math.cos(1.57*t),h-.211+.53*Math.sin(1.57*t),z+.117],.053,brass,12);
  }else{
   frame(x+s*.71,h+.046,z,1.563,.166,.696,'#eb9d44');
   frame(x+s*1.5,h+.193,z,.754,.219,.721,'#aa4932',0,0,s*.305);
   frame(x+s*1.5,h+.341,z,.754,.101,.756,'#e9af55',0,0,s*.305);
   b.ellipse(x+s*1.833,h+.463,z,.096,.124,.106,sun);
  }
  if(grove){
   tulips(b,u,.095,z+.259,.616,rand);
   for(let i=0;i<4;i++){
    const k=i*.274;
    b.blade(u-s*k,h+.27+.22*i*.32,z+.312,1.571+s*.33,.497,-.318,.146,'#365526',i%2?'#73a83c':'#aecb3a');
   }
  }else if(channel){
   pipe(b,[[u,h-.256,z],[u+.531*s,h-.256,z],[u+.531*s,.281,z],[u+.894*s,.281,z]],.119,rust,10);
   prism(b,u+.294*s,.127,z-.214,1.037,.233,'#2389be','#b4fffa');
  }else{
   const chainX=x+s*.702;
   b.taper([chainX,h,z+.327],[chainX,h-.56,z+.327],.025,.021,brass);
   b.turn(chainX,h-.762,z+.327,[[0,.104,rust],[.041,.14,brass],[.147,.078,brass],[.226,0,brass]],10);
   b.ellipse(chainX,h-.789,z+.327,.05,.07,.05,sun);
   b.ellipse(u,h+.151,z,.252,.316,.252,rust,12);
  }
 }
 if(room===3){
  b.turn(x,h+.117,z,[[0,.451,dark],[.097,.491,brass],[.138,.417,rust],[.39,.623,'#aa5531'],
   [.47,.641,brass],[.522,.615,sun],[.543,.524,dark],[.538,0,'#f28e4b']],16);
  const flame=api.fire(T,parent,x,h+.555,z,'threshold-fire');flame.scale.setScalar(1.229);
  const aura=light(x,h+.984,z,'#ffa33d',2.6);aura.material.opacity=.561;
 }
 if(!channel)frame(x,h-.178,z,2.35,.182,.364,metal);
 for(let i=-2;i<=2;i++)lock(x+.349*i,h*.457,z,.193,h*.926,.184,grove?'#8a552c':channel?'#385570':'#672c36');
 lock(x,h*.473,z+.098,1.85,.174,.139,metal);
 const door=lock.finish();frame.finish();
 const badge=carving(T),glyph=carving(T);
 badge.ellipse(x,h-.127,z+.281,.377,.373,.096,dark,14);
 bow(badge,t=>[x+.369*Math.cos(tau*t),h-.125+.369*Math.sin(tau*t),z+.378],.043,brass,24);
 if(channel)bow(glyph,t=>[x-.205*Math.cos(t*4.67-1.458),h-.158-.208*Math.sin(t*4.67-1.458),z+.387],.058,ice,17);
 else{
  jewel(glyph,x,h-.116,z+.398,.24,sun);
  for(const s of sides)glyph.ellipse(x+.201*s,h-.117,z+.391,.036,.052,.035,sun);
 }
 close(T,badge,parent,'threshold-lock');close(T,glyph,parent,'threshold-seal','light');
 const open=carving(T);
 open.ellipse(x,.674,z,.972,.997,.183,channel?'#378db2':'#e79139',20);
 open.ellipse(x,.654,z+.061,.834,.974,.163,channel?'#6ce1e7':'#ffd45e',20);
 open.ellipse(x,.507,z+.169,.65,.865,.118,channel?'#c2fff7':'#fff7bc',20);
 const glow=light(x,.93,z+.29,channel?'#3afbf0':'#ffc559',2.49);
 const passage=close(T,open,parent,'passage','light');
 const arrows=carving(T);
 for(const dz of [0,.28])pipe(arrows,[[-.31,0,dz],[0,0,dz-.236],[.31,0,dz]],.047,channel?ice:'#fff7bd');
 const cue=close(T,arrows,parent,'next-stage','light');cue.position.set(x,.05,z+.942);
 return (t,state)=>{
  const open=state.ruin.gate.open;
  door.visible=!open;glow.visible=passage.visible=cue.visible=open;
  glow.material.opacity=.56+.113*Math.sin(t*3.1);
  cue.position.z=z+.962+.135*Math.sin(t*2.8);
 };
}

function machinery(T,parent,f,sz,b,rand,api){
 const {close,light,group,pipe,bow}=api;
 const {mechanism,room,valve,braziers}=f.ruin,creek=room===1;
 const first=braziers[0],signal=creek?sun:ice;
 const cx=Math.min(...mechanism.tiles.map(p=>p.x))+1;
 const cy=Math.min(...mechanism.tiles.map(p=>p.y))+1;
 // The channel runs through the same span from a quarter turn away.
 const span=group(T,parent,cx,0,cy*sz);
 span.scale.z=sz;
 const pivot=group(T,span);if(!creek)pivot.rotation.y=Math.PI/2;
 const wings=[],fixed=timber(T,pivot,'abutment');
 for(const s of sides){
  const deck=group(T,pivot,0,.018,s*1.014),parts=timber(T,deck,creek?'cedar-planks':'sluice-plates');
  for(let i=0;i<4;i++){
   const z=-s*(.128+.254*i);
   parts(0,.021,z,1.993,.084,.241,creek?['#b86630','#c17a3b','#ce7e38','#d29147'][i]:i%2?'#5088a8':'#437594');
   for(const j of sides)parts(j*.823,.064,z,.077,.021,.086,creek?'#69361a':brass);
   if(creek)parts(.07*Math.sin(i),.064,z+.06,.636+.214*rand(),.008,.016,'#935126');
  }
  for(const j of sides){
   parts(j*.978,.101,-s*.512,.065,.172,1.02,creek?'#85441e':'#b57248');
   fixed(j*1.071,.194,s*1.109,.247,.485,.223,creek?bark:'#3c6578');
   fixed(j*1.071,.401,s*1.109,.275,.083,.264,brass);
  }
  parts.finish();wings.push({s,deck});
  if(!creek){
   fixed(s*1.01,.113,0,.192,.325,2.636,'#315970');
   fixed(s*1.01,.273,0,.165,.046,2.643,brass);
  }
 }
 fixed.finish();
 const rope=carving(T),path=carving(T);
 for(const j of sides){
  const at=t=>[j*1.069,.391-.163*Math.sin(t*Math.PI),-1.112+t*2.224];
  bow(rope,at,.044,creek?'#9d6c3f':'#367892',12);
  for(let n=0;n<4;n++){
   const p=at(.128+n*.247);rope.taper([p[0],.093,p[2]],p,.023,.023,brass);
  }
 }
 const railing=close(T,rope,pivot,'connected-rail');
 const wire=creek?[[first.x,first.y],[5.924,12.5],[6.799,11.621],[cx-1.201,cy+1.117]]:
  [[valve.x,valve.y],[valve.x,first.y],[first.x,first.y],[7.024,first.y],[7.77,cy]];
 const points=wire.map(([x,y])=>[x,.029,y*sz]);
 pipe(b,points,.092,creek?'#995425':'#925f45');
 for(let i=1;i<points.length;i++){
  const a=points[i-1],d=points[i];
  const pos=t=>[a[0]+(d[0]-a[0])*t,a[1],a[2]+(d[2]-a[2])*t];
  b.taper(pos(.48),pos(.54),.124,.124,brass,10);
 }
 for(const [x,y,z] of points)b.turn(x,.013,z,[[0,.16,dark],[.051,.128,brass],[.067,0,rust]],9);
 pipe(path,points.map(([x,y,z])=>[x,.108,z]),.038,signal,7,true);
 const charged=close(T,path,parent,'conducting-fire','light');
 let jet,ripples;
 if(!creek){
  const stream=carving(T),rings=carving(T),z=1.425*sz;
  b.turn(cx,.144,z,[[0,.15,dark],[.035,.181,brass],[.102,.176,rust],[.131,.123,brass]],12);
  for(let i=0;i<2;i++){
   b.turn(cx,.361+i*.171,z,[[0,.139,rust],[.069,.149,brass]],10);
  }
  stream.turn(cx,.018,z,[[0,.206,'#91fff8'],[.067,.116,'#54dfe4'],[.18,.071,'#c1fffb']],10);
  for(const r of [.195,.319]){
   bow(rings,t=>[r*Math.sin(t*tau),0,r*Math.cos(t*tau)],.012,'#abfff9',19);
  }
  jet=close(T,stream,parent,'spillway','light');ripples=close(T,rings,parent,'spill-rings','light');
  ripples.position.set(cx,.07,z);
 }
 const wheel=carving(T),call=carving(T);
 const target=valve||{x:cx-1.201,y:cy+1.117};
 const size=creek?.478:.662;
 signalWheel(wheel,0,0,0,size,creek,bow);
 const mount=group(T,parent,target.x,.79,target.y*sz);
 mount.rotation.x=-.587;
 const rotor=close(T,wheel,mount,creek?'bridge-winch':'moon-valve');
 for(const s of sides){
  const x=target.x+s*(creek?.34:.477),z=target.y*sz-.144;
  b.turn(x,.012,z,[[0,.177,dark],[.188,.152,brass],[.72,.113,creek?bark:'#34677b'],[.823,0,rust]],8);
 }
 if(!creek){
  for(const s of sides){
   const x=cx+s*1.032;
   for(let i=0;i<f.worldH;i++){
    b.taper([x,.011,i*sz],[x,.011,(i+1)*sz],.123,.123,i%2?'#b47939':'#99552d',8);
    b.ellipse(x,.019,i*sz,.149,.155,.162,brass,8);
   }
  }
  pipe(b,[[target.x,.604,target.y*sz-.34],[target.x,.604,1.425*sz],[cx,.604,1.425*sz],[cx,.17,1.425*sz]],.128,rust,9);
  for(let j=0;j<4;j++)bow(call,t=>[Math.cos(tau*(j+.69*t)/4)*1.5,.022,Math.sin(tau*(j+.69*t)/4)*1.5*sz],.026,ice,10);
 }else{
  bow(call,t=>[.181*Math.cos(tau*t),0,.187*Math.sin(tau*t)],.037,sun,14);
 }
 const ask=close(T,call,parent,'valve-ready','light');ask.position.set(target.x,.018,target.y*sz);
 const gearLight=light(target.x,.862,target.y*sz+.102,signal,1.755);
 const arrows=carving(T),dir=creek?-1:1;
 for(const dz of [-.211,.11])pipe(arrows,[[-.232,.107,-dir*dz],[0,.107,dir*(.221-dz)],[.232,.107,-dir*dz]],.039,signal);
 const cue=close(T,arrows,pivot,'bridge-cross','light');
 // Shimmer drifts downstream inside the real water cut, even before the
 // machinery starts. Both bridge halves physically settle when traversable.
 const stream=carving(T),length=creek?f.worldW:f.worldH;
 for(let i=0;i<46;i++){
  const a=i/46*length-.24,z=rand()*1.69-.845;
  stream.ellipse(a,.019,z,.036+rand()*.185,.012,.012+rand()*.021,i%3?'#9bfaeb':'#d8f9fe',6);
 }
 const water=close(T,stream,parent,'moving-current','light');
 if(creek){water.position.z=cy*sz;water.scale.z=sz;}
 else{water.rotation.y=-Math.PI/2;water.position.x=cx;water.scale.x=sz;}
 return (t,state,reduced)=>{
  const m=state.ruin.mechanism,p=m.passable?1:m.active?clamp(m.elapsed/.8):0;
  const q=p*p*(3-2*p);
  for(const {s,deck} of wings){
   if(creek){deck.rotation.x=-s*(1-q)*.429;deck.position.y=.019;}
   else{deck.scale.z=.048+.952*q;deck.visible=m.active;}
  }
  const on=creek?m.active:state.ruin.valve.open;
  if(jet){
   jet.visible=ripples.visible=on;
   ripples.scale.setScalar(.86+.32*Math.sin(t*6));
  }
  rotor.rotation.z=(on&&!reduced?-t*.791:0)-q*1.57;
  ask.visible=!on&&!creek;gearLight.material.opacity=on?.502:.156+.114*Math.sin(t*3);
  charged.visible=on;railing.visible=cue.visible=m.passable;
  cue.position.z=dir*.251*Math.sin(t*3.5);
  if(creek)water.position.x=.232*Math.sin(t*2.1);else water.position.z=.393*sz*Math.sin(t*3.1);
 };
}
export function makeRuinStage(T,parent,f,sz,b,api){
 const {room}=f.ruin,rand=workshopRandom(3409+room),effects=[];
 const rim=new T.Mesh(new T.PlaneGeometry(f.worldW+10,f.worldH*sz+10),
  new T.MeshStandardMaterial({color:['','#58773b','#2b405b','#44283a'][room],roughness:1}));
 rim.name='stage-verge';rim.rotation.x=-Math.PI/2;rim.position.set(f.worldW*.5,-.074,f.worldH*sz*.5);
 rim.receiveShadow=true;parent.add(rim);
 if(room===1)grove(T,parent,f,sz,b,rand);
 if(room===2){
  const shards=cavern(T,parent,f,sz,b,rand,api);
  const gems=api.close(T,shards,parent,'blue-geodes','light');
  effects.push(t=>gems.material.color.setScalar(.77+.151*Math.sin(t*1.897)));
 }
 if(room===3)effects.push(kiln(T,parent,f,sz,b,rand,api));
 else effects.push(machinery(T,parent,f,sz,b,rand,api));
 if(f.ruin.keepsake)effects.push(tokenNiche(T,parent,f,sz,b,api));
 effects.push(f.maze?.id==='boss'?terminus(T,parent,f,sz,b,api):doorway(T,parent,f,sz,b,rand,api));
 return (t,state,reduced)=>{for(const update of effects)update(t,state,reduced);};
}
