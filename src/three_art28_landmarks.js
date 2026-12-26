import {carving} from './three_artisan.js?v=hl5';
import {landmarkView} from './field_landmark.js?v=hl5';

// Each site is built on the joined cover cells. Nothing is drawn across a
// gap. All the masonry, timbers and copperwork share one static batch.
export function makeTrailLandmark(T,parent,field,sine){
 const cells=field.obstacles?.filter(o=>o.landmark&&o.coverKind);
 if(!cells?.length)return null;
 const b=carving(T),parts=[],tau=Math.PI*2;
 const wood='#8b4826',oak='#cf803e',edge='#efb260',ink='#432b25',steel='#334254';
 const brass='#ffbc51',copper='#bc5729',blue='#20a797',foam='#b8ffeb';
 const kind=cells[0].landmark;
 let wheel=null;
 function threshold(x,z,dx,dy){
  const woodFloor=['wheel','orchard','baths','lotus','market'].includes(kind);
  const ore=['flue','carts','kiln','still'].includes(kind);
  const U=x+dx,Z=z+dy/sine;
  const dark=woodFloor?'#744628':ore?'#604344':'#4b4561';
  const light=woodFloor?'#bd844a':ore?'#877163':'#776798';
  if(woodFloor)for(const side of [-1,1]){
   const pt=t=>[U+.239*dx*side+t*dy,.009,Z+.239*dy*side+t*dx];
   b.taper(pt(-.387),pt(.387),.036,.036,dark,5);
  }
  for(let j=-1;j<=1;j++){
   const offset=.034*Math.sin(5*U+Z+2*j);
   const u=U+j*.259*dy+offset*dx,v=Z+j*.259*dx+offset*dy;
   const width=(j===0?.389:.329)+offset;
   b.turn(u,0,v,[[.009,1.06,dark],[.032,1,dark],[.048,.927,light],[.051,.75,light],[.052,0,light,1.08]],woodFloor?10:7,
    dx?width:.133,dx?.133:width);
   if(woodFloor)for(const t of [-.233,.233]){
    b.ellipse(u+t*dx,.053,v+t*dy,.024,.008,.024,dark,5);
   }
  }
 }
 function millWheel(x,z){
  const w=carving(T);
  const pt=(a,r,d)=>[Math.cos(a)*r,Math.sin(a)*r,d];
  for(let i=0;i<12;i++){
   const a=i*tau/12,t=a+tau/12;
   for(const d of [-.12,.12]){
    w.taper(pt(a,.465,d),pt(t,.465,d),.046,.046,d<0?wood:oak);
    w.taper(pt(a,.4,d),pt(t,.4,d),.029,.029,ink);
    if(i%2===0)w.taper(pt(a,.06,d),pt(a,.43,d),.041,.035,wood);
   }
   w.taper(pt(a,.51,-.17),pt(a,.51,.17),.069,.065,i%2?oak:edge,4);
   w.ellipse(...pt(a,.462,.15),.032,.032,.033,brass,5);
  }
  w.taper([0,0,-.21],[0,0,.19],.12,.12,ink,10);
  w.ellipse(0,0,.18,.127,.127,.045,brass);
  w.ellipse(0,0,.235,.059,.059,.031,steel);
  wheel=w.finish(parent,'mill-paddles');
  wheel.position.set(x,.64,z+.248);
  // A small lean toward the viewer reveals the paddles at field camera pitch.
  wheel.rotation.x=-.19;
  parts.push(wheel);
 }
 function mill(x,z,main,index){
  // Stone sluice under the wheel and a pair of raised timber banks.
  for(const s of [-1,1]){
   const v=z+s*.325;
   b.taper([x-.49,.12,v],[x+.49,.12,v],.144,.144,wood);
   b.taper([x-.49,.214,v],[x+.49,.214,v],.061,.061,edge);
   b.taper([x+s*.31,.04,z-.12],[x+s*.31,main?.88:.38,z-.12],.101,.081,oak);
  }
  b.ellipse(x,.116,z,.5,.082,.38,blue,12);
  for(let i=0;i<3;i++)b.ellipse(x-.29+.26*i,.193,z+.16*Math.cos(i*2),.105,.017,.037,foam,6);
  if(main){
   b.taper([x-.46,.63,z-.04],[x+.46,.63,z-.04],.118,.118,ink);
   b.taper([x,.64,z-.39],[x,.64,z+.31],.085,.08,steel);
   millWheel(x,z);
  }else if(index===1){
   // Millhouse with green shingles, ridge cap, dormer and a flour chute.
   for(let i=0;i<5;i++)
    b.taper([x-.353,.248+i*.147,z],[x+.353,.248+i*.147,z],.297,.297,i%2?wood:oak,4);
   for(const s of [-1,1]){
    b.taper([x+s*.326,.11,z+.21],[x+s*.326,.949,z+.21],.06,.066,ink);
    for(let j=0;j<4;j++){
     const v=z+s*(j+.42)*.111,y=1.26-j*.101;
     b.taper([x-.442,y,v],[x+.442,y,v],.106,.104,j%2?'#237262':'#438661',6);
    }
   }
   b.taper([x-.5,1.333,z],[x+.5,1.333,z],.062,.067,'#9bc455');
   b.taper([x-.24,.516,z+.301],[x+.24,.516,z+.301],.169,.169,ink,4);
   for(const s of [-1,1])b.ellipse(x+s*.099,.53,z+.323,.075,.109,.055,'#ffc14f');
  }else{
   for(const s of [-1,1]){
    const u=x+s*.192,v=z-.17+s*.064,h=s>0?.48:.37;
    b.turn(u,.16,v,[[0,.13,wood],[.07,.197,'#b7773b'],[h*.72,.174,'#efc278'],[h*.83,.095,'#fdce80'],[h*.86,.083,wood],[h,.125,edge],[h,0,'#936539']],8);
   }
  }
 }
 function orchard(x,z,main,i){
  const fruit=['#df4b24','#d7c338','#ff922b','#b95343','#eac446'][i%5];
  for(const s of [-1,1]){
   b.taper([x+s*.33,.02,z],[x+s*.33,.54,z],.112,.074,ink);
   for(const y of [.204,.376])b.taper([x-.446,y,z+s*.348],[x+.446,y,z+s*.348],.092,.095,y<.3?wood:oak);
  }
  b.ellipse(x,.298,z,.44,.147,.43,wood);
  for(let j=0;j<10;j++){
   const a=2.4*j,d=.31*(j/10)**.5,u=x+d*Math.cos(a),v=z+d*Math.sin(a);
   b.ellipse(u,.544-d*.35,v,.114,.114,.118,fruit);
   b.blade(u,.613-d*.35,v,a,.124,.049,.046,'#357644','#90bd3c');
  }
  if(!main)return;
  for(const s of [-1,1])b.taper([x+s*.412,.09,z-.23],[x+s*.412,1.205,z-.23],.051,.039,wood);
  for(let j=-3;j<=3;j++){
   const u=x+.139*j,tint=j%2?'#bf412d':'#ffe2a1';
   b.taper([u,1.16,z-.376],[u,1.303,z-.152],.081,.091,tint);
   b.taper([u,1.303,z-.152],[u,.952,z+.374],.091,.089,tint);
   b.ellipse(u,.915,z+.365,.081,.113,.08,tint,6);
  }
 }
 function cap(x,y,z,r,tint){
  // Small shelf caps occupy fewer than 20 pixels at combat scale.
  const small=r<.3,spots=small?4:7;
  b.turn(x,y,z,[[-.173*r,.21*r,'#825a77'],[-.054*r,.864*r,'#6ae6e7'],[0,r,'#cefff0'],
   [.102*r,.995*r,'#46baca'],[.168*r,.98*r,tint],[.494*r,.664*r,tint],[.655*r,.374*r,'#c586ef'],[.68*r,0,'#f2dcfe']],small?9:16);
  for(let i=0;i<spots;i++){
   const a=i*tau/spots+.3,u=x+Math.cos(a)*.72*r,v=z+Math.sin(a)*.72*r;
   b.ellipse(u,y+.41*r,v,.088*r,.062*r,.116*r,'#fff4e5',small?4:6);
   b.taper([x,y-.151*r,z],[x+r*.937*Math.cos(a),y,v+(v-z)*.296],.017,.028,'#9ef5dc');
  }
 }
 function grove(x,z,main,i){
  const gate=kind==='arch',root=kind==='hollow'||gate,h=main||gate&&i===3?1.065:.38+.156*(i%3);
  for(let j=0;j<5;j++){
   const t=j*tau/5+.38*i,c=Math.cos(t),s=Math.sin(t),u=x+c*.443,v=z+s*.465;
   b.taper([x,.34,z],[u,.02,v],.208,.108,root?'#67405a':'#285675');
   b.blade(x,.117,z,t,.48,.18,.117,'#14635a','#60d2bb');
  }
  if(root){
   b.turn(x,0,z,[[0,.423,'#462c3d'],[.24,.395,'#5b3944'],[h-.04,.35,'#8e6150'],[h,.354,'#efb674'],
    [h+.032,.273,'#e4a36d'],[h,.209,'#9f5940'],[h-.033,.171,'#452e37'],[h-.22,0,'#36273b']],11);
   for(let j=0;j<7;j++){
    const t=j*tau/7,c=Math.cos(t),s=Math.sin(t);
    b.taper([x+c*.4,.101,z+s*.4],[x+c*.354,h-.035,z+s*.354],.067,.041,j%2?'#714250':'#63414a');
   }
   for(let j=0;j<3;j++)cap(x+.321*Math.sin(i+j*2),h*(.48+.21*j),z+.311*Math.cos(i+j*2),.197+.042*j,gate?'#605abb':'#c7679e');
   if(gate&&(main||i===3)){
    for(let j=0;j<6;j++)b.blade(x,h-.09,z,j*tau/6,.27,.378,.089,'#257263','#71ffd1');
    b.ellipse(x,h+.204,z,.155,.211,.155,'#c2f9a0');
   }
  }else{
   const tint=kind==='grotto'?'#a14784':i%2?'#6256bd':'#8b4abb',r=main?.592:.356+(i%2)*.093;
   b.turn(x,.067,z,[[0,.31,'#45366a'],[h*.39,.196,'#ae80b8'],[h*.77,.128,'#ffe7b7'],[h,.218,'#f7aedd']],9);
   cap(x,h,z,r,tint);
   for(let j=0;j<2;j++){
    const u=x+.324*Math.sin(i+j*2),v=z+.316*Math.cos(i+j*2);
    b.taper([u,.033,v],[u,.326+j*.139,v],.067,.052,'#b487b8');
    if(kind==='grotto'){
     const p=[u,.43+j*.132,v];
     b.taper([u,.068,v],p,.084,.104,'#e98936');
     b.taper(p,[u,.64+j*.131,v],.104,.007,'#ffdd8e');
    }else cap(u,.328+j*.139,v,.181,'#5cc5b8');
   }
  }
 }
 function lagoon(x,z,main,i){
  const h=main?.602:i%2?.279:.398;
  b.turn(x,0,z,[[0,.481,'#485b5d'],[h*.38,.451,'#b0815b'],[h*.48,.477,'#ebcc8d'],
   [h*.67,.427,'#917e64'],[h-.068,.47,'#eac591'],[h,.453,'#ffe8b8'],[h,.381,'#e7c286'],
   [h-.045,.35,'#137781'],[h-.045,.214,'#3edfc7'],[h-.045,0,'#00adbd']],12,1,1.12);
  for(let j=0;j<4;j++){
   const a=j*1.57+.35*i;
   b.ellipse(x+.251*Math.cos(a),h-.039,z+.269*Math.sin(a),.073,.018,.035,foam,6);
  }
  if(kind==='lotus'){
   const scale=main?1:.62;
   for(let j=0;j<10;j++){
    const a=j*tau/10;
    b.blade(x,h-.028,z,a,.427*scale,.17*scale,.174*scale,'#318149','#7abd48');
    b.blade(x,h+.02,z,a+.32,.345*scale,.34*scale,.113*scale,'#df4c74','#ffb4ba');
    if(j%2)b.blade(x,h+.04,z,a,.205*scale,.46*scale,.104*scale,'#ff987e','#fff0de');
   }
   b.ellipse(x,h+.31*scale,z,.115*scale,.073,.115*scale,brass);
  }else if(main){
   for(const d of [-.229,.229]){
    b.taper([x+d,.17,z-.33],[x+d,1.087,z-.33],.078,.068,'#628539');
    for(const y of [.68,.974])b.ellipse(x+d,y,z-.33,.092,.046,.092,'#dac368');
   }
   b.taper([x-.33,1.00,z-.33],[x+.33,1.00,z-.33],.078,.078,'#a3ac49');
   b.taper([x,1.075,z-.41],[x,.953,z+.03],.127,.129,'#c7b45e');
   b.taper([x,.936,z+.044],[x,h-.037,z+.134],.077,.055,'#9cf8e3');
   b.ellipse(x,h-.014,z+.143,.123,.028,.092,foam);
  }
 }
 function furnace(x,z,main,i){
  const hot=kind!=='still',h=main?1.01:i%2?.547:.706;
  if(kind==='carts'||hot&&!main&&i%2===1){
   // Ember sidings are loaded ore wagons. The paired outer cars of
   // the furnace line leave a clear way to run between the fireboxes.
   for(const side of [-1,1]){
    b.taper([x-.414,.24,z+side*.31],[x+.414,.24,z+side*.31],.219,.219,steel,4);
    b.taper([x-.442,.481,z+side*.31],[x+.442,.481,z+side*.31],.058,.058,copper,5);
    for(const s of [-1,1]){
     b.ellipse(x+s*.292,.155,z+side*.401,.115,.144,.066,ink);
     b.ellipse(x+s*.292,.155,z+side*.462,.061,.073,.024,brass);
    }
   }
   b.ellipse(x,.306,z,.437,.145,.422,steel);
   for(let j=0;j<11;j++){
    const a=j*2.4,r=.35*(j/11)**.5;
    b.ellipse(x+r*Math.cos(a),.67-r*.47,z+r*Math.sin(a),.142,.139,.161,j%3?'#422a32':'#ff6c22',5);
   }
   return;
  }
  if(!hot&&i%2){
   b.turn(x,0,z,[[0,.405,steel],[.124,.417,steel],[.176,.363,brass],[.197,0,steel]],10);
   for(const side of [-1,1]){
    const u=x+.186*side,high=.722+side*.155;
    b.turn(u,.154,z,[[0,.157,steel],[.068,.169,brass],[.125,.145,copper],[high-.14,.136,'#287978'],
     [high-.127,.169,brass],[high,.165,copper],[high+.013,.114,brass],[high,.104,steel],[high-.056,0,ink]],9);
   }
   return;
  }
  const rim=hot?'#b24726':copper;
  b.turn(x,0,z,[[0,.475,'#372c31'],[.104,.476,'#8b4632'],[.158,.452,'#eca851'],[.171,.412,steel],
   [h*.6,.444,hot?'#6e3b34':'#257371'],[h*.74,.415,rim],[h*.795,.391,brass],[h*.803,.362,steel],
   [h,.345,rim],[h+.061,.319,brass],[h+.061,.254,brass],[h+.008,.228,ink],[h-.032,0,steel]],12);
  if(hot){
   if(kind==='flue'){
    b.turn(x,h,z,[[0,.255,'#53363b'],[.213,.223,'#733e31'],[.258,.256,copper],
     [.321,.249,steel],[.335,.188,'#d0732e'],[.314,.136,'#fc6f23'],[.271,0,'#fcaa30']],9);
    return;
   }
   // Enclosed furnace bed, distinct from free-standing hazard vents.
   b.ellipse(x,h+.017,z,.248,.067,.25,'#ff6820');
   for(let j=0;j<6;j++){
    const a=j*tau/6;
    b.ellipse(x+.143*Math.cos(a),h+.064,z+.152*Math.sin(a),.072,.065,.084,j%2?'#ffdb53':'#ff9c21',6);
    b.taper([x+.436*Math.cos(a),.168,z+.436*Math.sin(a)],[x+.365*Math.cos(a),h*.823,z+.365*Math.sin(a)],.071,.055,steel,5);
   }
   for(const s of [-1,0,1])b.taper([x+s*.131,h+.131,z-.242],[x+s*.131,h+.131,z+.242],.026,.026,'#482933');
   b.ellipse(x,.372,z+.398,.182,.145,.074,ink);
   b.ellipse(x,.355,z+.445,.134,.116,.051,'#ff8c29');
  }else{
   b.turn(x,h,z,[[0,.239,steel],[.13,.187,copper],[.154,.113,brass],[.197,.059,ink],[.214,0,ink]],10);
   if(main){
    const point=a=>[x+.279*Math.cos(a),h+.239,z+.279*Math.sin(a)];
    for(let j=0;j<12;j++){
     const a=j*tau/12;
     b.taper(point(a),point(a+tau/12),.046,.046,'#df3421');
     if(j%3===0)b.taper([x,h+.215,z],point(a),.03,.03,brass);
    }
    b.ellipse(x,h+.247,z,.079,.071,.079,brass);
    b.ellipse(x,.496,z+.428,.182,.193,.085,brass);
    b.ellipse(x,.498,z+.475,.14,.143,.053,'#fff9df');
    b.taper([x,.504,z+.516],[x+.085,.59,z+.516],.024,.016,'#a52819');
   }
  }
 }
 const build={wheel:mill,orchard,canopy:grove,hollow:grove,grotto:grove,arch:grove,
  baths:lagoon,lotus:lagoon,still:furnace,kiln:furnace,carts:furnace,flue:furnace,
  market:(x,z,main,i)=>main?orchard(x,z,true,i):lagoon(x,z,false,i)}[kind];
 if(!build)return null;
 for(const o of cells){
  const i=o.landmarkOrder,x=o.x+.5,z=(o.y+.5)/sine;
  for(const [bit,dx,dy] of [[1,1,0],[2,0,1],[4,-1,0],[8,0,-1]])
   if(o.thresholds&bit)threshold(x,z,dx,dy);
  // Horizontal and vertical unions are built only on reciprocal joins.
  for(const [bit,dx,dz] of [[1,1,0],[2,0,1/sine]]){
   if(!(o.joins&bit))continue;
   const link=(a,h)=>[x+dx*a,h,z+dz*a];
   if(build===furnace){
    b.taper(link(.19,.31),link(.81,.31),.17,.17,copper,9);
    for(const t of [.4,.58])b.taper(link(t,.31),link(t+.071,.31),.208,.208,brass,9);
   }else{
    const water=kind==='lotus'||kind==='baths'||kind==='wheel'||kind==='market';
    b.taper(link(.14,.145),link(.866,.145),.245,.245,water?'#aa7746':wood,8);
    b.taper(link(.295,.328),link(.707,.328),.115,.115,water?blue:'#598143',7);
   }
  }
  build(x,z,i===0,i);
 }
 const body=b.finish(parent,'trail-'+kind);body.castShadow=true;parts.push(body);
 return {kind,parts,update(t,reduced,signal){
  const hit=signal?.phase==='loading'&&!reduced?Math.sin(signal.progress*Math.PI):0;
  if(wheel)wheel.rotation.z=reduced?0:t*.76+hit*.47;
  body.material.emissive.setRGB(hit*.16,hit*.078,hit*.023);
 }};
}

// One floor layer and one spray batch per active landmark. World-space
// coordinates stay aligned with the actual overlap disc under camera shake.
export function makeLandmarkReaction(T,parent,sine){
 const u={progress:{value:1},phase:{value:0},time:{value:0},mode:{value:0},
  tint:{value:new T.Color()},ground:{value:new T.Color()},rim:{value:new T.Color()}};
 const material=new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec2 v; void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 v;
   uniform float progress,phase,time,mode;
   uniform vec3 tint,ground,rim;
   void main(){
    float r=length(v)*1.055;
    if(r>1.035)discard;
    float a=atan(v.x,v.y+.00001);
    float turn=fract(a/6.2831853+1.);
    float border=1.-smoothstep(.009,.03,abs(1.-r));
    float arc=border*step(turn,progress);
    float alpha=0.;
    vec3 color=ground;
    if(phase<.5){
     float petal=smoothstep(.22,.43,-cos(a*4.));
     alpha=border*petal*.94;
     color=vec3(1.,.809,.36);
    }else if(phase<1.5){
     alpha=.065+border*.38+arc*.55;
     color=mix(tint,vec3(1.,.781,.32),border);
    }else{
     // Rolled wave fronts, puffballs or lapping smoke in three regional hues.
     float wave=sin(3.*a+time*.8)*.075+cos(a*5.-time*1.1)*.038;
     float current=fract(2.4*r+wave-time*.53);
     float glint=(1.-smoothstep(.006,.107,abs(current-.5)))*smoothstep(.11,.44,r);
     float foam=sin(7.*v.y+time*.95+sin(6.*v.x))*sin(6.*v.x-time);
     float band=smoothstep(.16,.87,r)*.56+.18*foam+.25;
     if(mode>.5)glint*=.43;
     vec3 pool=mix(ground,tint,clamp(band+glint*.5,0.,1.));
     color=mix(pool,rim,max(arc,glint*.59));
     alpha=.24+.16*band+glint*.22+border*.29+arc*.43;
    }
    gl_FragColor=vec4(color,min(.97,alpha)*(1.-smoothstep(1.01,1.035,r)));
    #include <colorspace_fragment>
   }`
 });
 const plane=new T.PlaneGeometry(2,2);plane.rotateX(-Math.PI/2);
 const disk=new T.Mesh(plane,material);disk.renderOrder=-2;disk.visible=false;disk.name='landmark-arc';
 const count=16,drop=new T.SphereGeometry(1,7,4);
 const mist=new T.MeshBasicMaterial({transparent:true,opacity:.78,depthWrite:false,toneMapped:false});
 const spray=new T.InstancedMesh(drop,mist,count),dummy=new T.Object3D(),color=new T.Color();
 spray.name='landmark-spray';spray.frustumCulled=false;spray.visible=false;
 parent.add(disk,spray);
 let lastMode=null;
 return {resources:[material,plane,drop,mist,spray],update(f,reduced){
  const z=landmarkView(f);
  disk.visible=!!z;spray.visible=!!z&&z.phase!=='ready'&&!reduced;
  if(!z)return null;
  const live=z.phase==='active',hot=z.mode==='ash',leaf=z.mode==='petal';
  const r=z.radius||.631,t=reduced?0:f.elapsed;
  disk.position.set(z.x,.06,z.y/sine);
  disk.scale.set(r*1.055,1,r*1.055/sine);
  u.time.value=t;u.progress.value=z.progress??1;
  u.phase.value=z.phase==='ready'?0:live?2:1;
  u.mode.value=hot?2:leaf?1:0;
  u.ground.value.set(z.layer.ground);u.tint.value.set(z.layer.tint);u.rim.value.set(z.layer.edge);
  if(!spray.visible)return z;
  if(lastMode!==z.mode){
   for(let i=0;i<count;i++)spray.setColorAt(i,color.set(i%3===0?z.layer.edge:z.layer.tint));
   spray.instanceColor.needsUpdate=true;lastMode=z.mode;
  }
  mist.opacity=live&&hot?.39:.82;
  for(let i=0;i<count;i++){
   const a=i*2.39996+(live?t*.19:0);
   const life=live?(t*.69+i*.382)%1:z.progress;
   const k=Math.sin(life*Math.PI),radius=r*(.40+.53*life);
   const x=z.x+radius*Math.cos(a),y=z.y+radius*Math.sin(a);
   const size=(hot?.107:leaf?.049:.037)*(.22+.78*k);
   const height=live?.094+k*(hot?.41:.24):.45*(1-life)+.098+(.42+.2*(i%3))*k;
   dummy.position.set(live?x:z.contact.x*(1-life)+x*life,height,
    (live?y:z.contact.y*(1-life)+y*life)/sine);
   dummy.rotation.set(leaf?t*2+i:.43,a,t*.62+i);
   dummy.scale.set(size*(leaf?2.05:1),size*(hot?1:leaf?.36:1.88),size);
   dummy.updateMatrix();spray.setMatrixAt(i,dummy.matrix);
  }
  spray.instanceMatrix.needsUpdate=true;
  return z;
 }};
}
