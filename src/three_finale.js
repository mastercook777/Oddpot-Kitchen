// One tiny performance stage for the end of the expedition. Only the app
// advances the story. This renderer reads snapshots, including a resumed page.
import {sharedThree,visibleHost,createRecovery} from './three_y6a_recovery.js?v=art21-r170';
import {makeHearthBeast} from './three_guardian.js?v=cb3-art37';
import {makeRuinGuardian} from './three_hearth_ruin.js?v=cb3-art37';
import {atelier,makeCook,makeBaker,makeLoaf,serving,sides,turn,ramp,sat} from './three_finale_props.js?v=cb3-art37';
import {cloudCamp,resetTravellersGate,openJournal} from './three_finale_camp.js?v=cb3-art37';
import {makeOrganicCanopy} from './three_y5d_landscape.js?v=hl8';

const brass='#cf802e',gold='#ffd476',tile='#cb552c',ink='#432737',cream='#ffe9b4',teal='#22665d';
const places={rest:'hall',answer:'hall',pick:'hall',fire:'hall',steam:'hall',sky:'sky',gift:'sky',crumb:'sky',home:'inn',memory:'inn'};
const crossing={...places,vista:'sky',quip:'sky',wash:'sky',pick:'sky',fire:'sky',steam:'sky'};
const lights={
 hall:['#3f2736','#ffdea7',1.53,'#fdecce','#9c4d47',1.38,'#63cfde'],
 sky:['#9be4ef','#fff4ce',2.08,'#fff2da','#dc9c88',1.85,'#ffd083'],
 inn:['#b4eef3','#ffe09f',2.4,'#fff6e7','#d68873',1.65,'#ffbd6e']
};

export function makeFinaleTheatre(T){
 const a=atelier(T),scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,66);
 const cook=makeCook(a,scene),spoon=cook.spoon();
 const sun=new T.DirectionalLight('#fff1ce',2);
 sun.position.set(-2.6,5,3);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-3,right:3,bottom:-2.7,top:3.4,near:.4,far:14});
 sun.shadow.mapSize.set(768,768);sun.shadow.bias=-.00022;sun.shadow.normalBias=.014;
 const fill=new T.HemisphereLight(),rim=new T.DirectionalLight('#a2f5ff',2.25);
 rim.position.set(2,3,-4);scene.add(sun,fill,rim);
 let current='',lastCue='',epoch=0,first=0;
 const stages={},target=new T.Vector3();
 function play(state,page,w,h,now,reduced){
  const j=state?.finale35,chapter=state?.chapterOne;
  const modern=j?.edition===37||chapter?.edition===37;
  const place=(modern?crossing:places)[page];
  const keyName=(modern?'crossing-':'legacy-')+place;
  if(!place)return false;
  if(current!==keyName){
   if(current)stages[current].root.visible=false;
   if(!stages[keyName]){
    const root=a.join(scene);root.name='story-'+place;
    const animator={hall:kiln,sky:modern?cloudCamp:cloudPier,inn:table}[place](a,root,cook,spoon,modern);
    stages[keyName]={root,animator};
   }
   stages[keyName].root.visible=true;
   current=keyName;
   const [bg,key,intensity,ambient,ground,bounce,edge]=lights[place];
   scene.background=new T.Color(bg);
   scene.fog=place==='sky'?new T.FogExp2(modern?'#d3ebf3':'#ffecc7',modern?.026:.034):null;
   sun.color.set(key);sun.intensity=intensity;
   fill.intensity=bounce;fill.color.set(ambient);fill.groundColor.set(ground);
   rim.color.set(edge);
   first=now;
  }
  const weapon=j?.weapon||chapter?.weapon||'WOK';
  const cue=[page,j?.beat,j?.miss,j?.dish,weapon].join('-');
  if(cue!==lastCue){epoch=now;lastCue=cue}
  const beat=j?.beat||0;
  const id=j?.dish||state?.chapterOne?.dish35||'chicken_stew';
  const t=reduced?0:(now-first)*.001,age=reduced?12:(now-epoch)*.001;
  spoon.visible=false;cook.root.visible=true;cook.unarm();
  const frame=stages[keyName].animator({page,t,age,beat,id,reduced,weapon,miss:j?.miss||0,
   level:state?.field?.weapon?.level||1,found:chapter?.notes?.length===2});
  const {x=0,y=.93,z=0,width=3.26,pan=0,focus=.36,pitch=.32}=frame;
  // Off-axis composition leaves a quiet foreground for the actual controls.
  camera.aspect=w/h;
  const d=width/(2*Math.tan(camera.fov*Math.PI/360)*camera.aspect);
  const reserve=page==='vista'?0:sat((1.84-h/w)*5)*(place==='inn'?.008:.032);
  camera.setViewOffset(w,h,0,h*(.5-focus+reserve),w,h);
  camera.position.set(x+Math.sin(pan)*Math.cos(pitch)*d,y+Math.sin(pitch)*d,z+Math.cos(pan)*Math.cos(pitch)*d);
  camera.lookAt(target.set(x,y,z));camera.updateProjectionMatrix();
  return true;
 }
 function dispose(){
  const materials=new Set(),textures=new Set(),geometries=new Set();
  scene.traverse(o=>{
   if(o.isLight)o.shadow?.dispose();
   if(o.isInstancedMesh)o.dispose();
   if(o.geometry)geometries.add(o.geometry);
   if(o.material)materials.add(o.material);
  });
  for(const m of materials){if(m.map)textures.add(m.map);m.dispose()}
  for(const t of textures)t.dispose();
  for(const g of geometries)g.dispose();
 }
 return {scene,camera,play,dispose};
}

export function enableFinale(){
 const recovery=createRecovery();
 let theatre=null,renderer=null,width=0,height=0;
 function leave(){
  const r=renderer;
  renderer=null;width=height=0;
  if(theatre){theatre.dispose();theatre=null}
  if(r){r.domElement.remove();r.dispose();r.forceContextLoss()}
 }
 function draw(host,state,page,now){
  if(!host||!crossing[page]){leave();return false}
  if(!visibleHost(host))return false;
  try{
   if(!renderer){
    if(!recovery.canTry())return false;
    const T=sharedThree.value;
    if(!T){sharedThree.tryLoad();return false}
    renderer=new T.WebGLRenderer({antialias:true,alpha:false});
    renderer.setPixelRatio(Math.min(1.6,globalThis.devicePixelRatio||1));
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
    const canvas=renderer.domElement;
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
    canvas.dataset.oddpotFinale='3d';
    canvas.addEventListener('webglcontextlost',e=>{
     e.preventDefault();
     if(renderer?.domElement===canvas){leave();recovery.fail()}
    });
    theatre=makeFinaleTheatre(T);
   }
   const canvas=renderer.domElement;
   if(canvas.parentNode!==host)host.append(canvas);
   if(width!==host.clientWidth||height!==host.clientHeight){
    width=host.clientWidth;height=host.clientHeight;
    renderer.setSize(width,height,false);
   }
   const calm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
   theatre.play(state,page,width,height,now,calm);
   renderer.render(theatre.scene,theatre.camera);
   canvas.dataset.cue=page;
   recovery.success();return true;
  }catch(e){
   leave();recovery.fail();console.warn('Oddpot hearth reprise fallback',e);return false;
  }
 }
 globalThis.__oddpotFinale={draw,leave,retry(){recovery.reset();sharedThree.reset()}};
}

function bell(a,p,x,y,z){
 const handle=a.join(p,x,y,z);
 a.hoop(handle,brass,0,.195,0,.048,.016).rotation.x=0;
 a.relief(handle,'dinner-bell',b=>{
  b.turn(0,0,0,[[0,0,ink],[.01,.132,'#703415'],[.035,.138,gold],[.063,.109,brass],
   [.105,.098,'#c2671e'],[.166,.085,'#eeae3d'],[.18,.039,gold],[.185,0,brass]],16);
  b.ellipse(0,.003,0,.038,.041,.038,brass);
 });
 return handle;
}
function blooms(b,x,y,z,r){
 for(let i=0;i<20;i++){
  const angle=i*2.39;
  const w=(.37+(i%4)*.14)*r;
  b.blade(x,y,z,angle,w,r*(i%3*.128+.1),r*.173,i%3?'#30704d':'#3d8547',i%3?'#91b955':'#bee476');
 }
 for(let i=0;i<6;i++){
  const u=x+r*.37*Math.sin(i*2.34),v=y+r*(.336+.094*(i%3)),q=z+.36*r*Math.cos(i*2.34);
  b.taper([x,y,z],[u,v,q],.017,.009,'#6f9342');
  for(let j=0;j<5;j++){
   b.blade(u,v,q,j*turn/5,.124*r,.046*r,.049*r,'#f8e384',i%3?'#ffeedc':'#ffa767');
  }
  b.ellipse(u,v+.043*r,q,.044*r,.052*r,.044*r,'#f9bd36');
 }
}
function millIsle(a,p,x,y,z,s){
 const {join,block,relief}=a;
 const island=join(p,x,y,z);island.scale.setScalar(s);
 const blades=join(island,0,1.25,.332);
 const bark='#764439';
 relief(island,'mill-island',b=>{
  b.turn(0,0,0,[[-1.44,.02,'#857772'],[-.56,1.06,'#aa865d'],[-.19,1.23,'#587c50'],[-.08,1.24,'#91ba60'],[.05,.874,'#bfcd6c'],[.084,0,'#d2c063']],13);
  b.turn(0,0,0,[[.064,.451,bark],[.178,.454,'#c08354'],[.183,.422,cream],[1.43,.296,'#fff0c6'],[1.466,.366,bark],[1.512,.422,tile],[1.97,.062,'#d04d28'],[2.081,.013,brass]],14);
  for(let i=0;i<10;i++){
   const t=i*turn/10;
   b.taper([.378*Math.sin(t),.18,.378*Math.cos(t)],[.291*Math.sin(t),1.443,.291*Math.cos(t)],.041,.028,'#ae5932');
  }
  for(const k of sides){
   for(let i=0;i<3;i++){
    const t=i*.31;
    b.turn(k*(.654+t*.53),0,t-.39,[[.033,.129,bark],[.26,.14,'#61893f'],[.83-t*.61,.013,'#9bba47']],8);
   }
   b.taper([k*.4,-.168,.94],[k*.58,-1.205,.94],.082,.025,'#69b2b5');
  }
  b.ellipse(0,.39,.39,.129,.253,.051,bark);
 });
 for(let i=0;i<4;i++){
  const sail=join(blades);sail.rotation.z=i*turn/4;
  block(sail,bark,0,.458,0,.04,.92,.041,.006);
  block(sail,tile,.087,.696,0,.17,.44,.049,.006);
  block(sail,'#fecc77',.087,.75,0,.17,.097,.056,.006);
 }
 a.ball(blades,brass,0,0,.067,.093,.093,.088);
 return t=>{blades.rotation.z=.51+.56*t;island.position.y=y+.045*Math.sin(t*.81+x)};
}

function kiln(a,root,cook,spoon,modern){
 const {T,join,hoop,block,relief,shine,ball,mat}=a;
 const stone='#805247',deep='#523a43',clay='#aa6745',jade='#237873';
 const floor=a.relief(root,'hearth-dais',b=>{
  b.turn(0,-.016,0,[[-.58,5,deep],[0,5,stone],[.006,0,stone]],56);
  b.turn(0,0,0,[[-.011,2.41,'#5c4443'],[.014,2.341,'#654143'],[.016,2.302,'#a97353'],
   [.019,2.278,'#7b5446'],[.022,1.944,'#654844'],[.025,1.925,'#b37a45'],
   [.026,1.891,'#664245'],[.027,1.863,'#ab825e'],[.029,1.811,'#865f54'],[.03,0,'#865b4b']],64);
  for(let i=0;i<28;i++){
   const t=i*turn/28,u=Math.cos(t),v=Math.sin(t);
   b.blade(u*1.994,.022,v*1.994,t,.24,.01,.071,'#96502e','#fec66b');
   b.taper([1.992*u,.018,1.992*v],[2.318*u,.018,2.318*v],.011,.026,'#91613a');
  }
 });
 const vertices=floor.geometry.getAttribute('position');
 for(let i=0;i<vertices.count;i++)if(vertices.getZ(i)<-1.926)vertices.setZ(i,-1.926);
 floor.castShadow=false;
 const gate=join(root,0,1.285,-1.966);
 // The camera sees through a circular opening into a second layer, not
 // an emissive card. Gates run between two masonry leaves like pocket doors.
 const wall=new T.Shape();
 wall.moveTo(-6,-2);wall.lineTo(-6,5);wall.lineTo(6,5);wall.lineTo(6,-2);wall.closePath();
 const opening=new T.Path();opening.absarc(0,0,1.113,0,turn,false);
 wall.holes.push(opening);
 const front=a.mesh(gate,new T.ShapeGeometry(wall,48),mat(deep),0,0,.202);
 front.receiveShadow=true;
 const vista=join(gate,0,-1.284,0);
 block(vista,new T.MeshBasicMaterial({color:'#82d7ed',toneMapped:false}),0,0,-8.465,13,14,.02).castShadow=false;
 const tower=millIsle(a,vista,-.367,-.832,-3.175,.842);
 const vapor=relief(vista,'clouds-beyond',b=>{
  for(let i=0;i<14;i++){
   const x=(i%7-3)*.805;
   b.ellipse(x,-.956+i*.024,-2.103-.821*(i%5),.927,.349+.181*Math.sin(i*7),.704,'#fff4cf',16);
  }
  for(let i=0;i<6;i++){
   const x=.683+.192*i,h=.55+.74*Math.sin(.53*i);
   b.turn(x,-.912,-3.513-.34*Math.cos(i),[[.07,.138,teal],[h,.134,cream],[h+.01,.17,tile],[h+.346,0,'#d35624']],11);
  }
 });
 vapor.castShadow=false;
 shine(vista,'#ffde79',.453,.48,-3.05,1.628,1.77,.92);
 relief(root,'carved-masonry',b=>{
  for(let i=0;i<28;i++){
   const t=i*turn/28,u=Math.cos(t),v=Math.sin(t);
   b.ellipse(u*1.326,1.285+1.326*v,-1.536,.039,.042,.028,gold,8);
   b.taper([u*1.231,1.285+1.231*v,-1.536],[u*1.422,1.285+1.422*v,-1.537],.009,.014,'#a45a2c');
   b.taper([u*.849,.03,.849*v],[u*1.804,.03,v*1.804],.006,.009,'#71413d');
  }
 });
 for(const r of [.839,.851,1.451,1.768])hoop(root,r===.851?brass:'#673e31',0,.036,0,r,.009);

 for(const [r,tint,rim] of [[1.325,stone,.164],[1.199,brass,.042],[1.111,ink,.075],[1.068,gold,.027]]){
  const o=hoop(gate,tint,0,0,.242,r,rim);o.rotation.x=0;
 }
 const doors=[];

 const shineDoor=shine(gate,'#ffbc52',0,0,.552,4.6,4.2,.06);
 for(const side of sides){
  const leaf=join(gate,side*.659,0,-.048);doors.push(leaf);
  for(let i=0;i<4;i++)block(leaf,i%2?'#194544':'#244947',side*(i-1.5)*.324,-.08,0,.327,2.518,.218,.026);
  block(leaf,brass,-side*.61,-.08,.153,.065,2.04,.065,.012);
  for(const k of sides){
   block(leaf,'#247370',0,k*.34,.134,.83,.219,.042,.018);
   block(leaf,'#b06a3b',0,k*.34,.169,.83,.037,.035,.009);
  }
  const torch=join(gate,side*1.727,-1.284,.089);
  relief(torch,'fluted-pier',b=>{
   b.turn(0,0,0,[[0,.32,deep],[.22,.39,clay],[.37,.31,stone],[.44,.32,brass],
    [.45,.233,deep],[2.601,.22,stone],[2.665,.314,brass],[2.92,.36,clay],[4,.372,deep]],14);
   for(let i=0;i<4;i++)b.ellipse(0,.616+i*.19,.218,.039,.032,.031,brass);
   b.taper([0,.877,.17],[0,1.286,.62],.044,.064,'#55221b');
   b.turn(0,1.117,.503,[[0,.18,'#56221b'],[.213,.214,brass],[.351,.239,stone],[.395,.263,gold],[.396,0,deep]],14);
  });
  ball(torch,new T.MeshBasicMaterial({color:side<0?'#ffcb57':'#61efda'}),0,1.56,.503,.113,.315,.115);
  shine(torch,side<0?'#ff7f1d':'#3cecc9',0,1.605,.697,1.25,1.4,.7);
 }
 const emblem=join(gate,0,0,.147);
 for(let i=0;i<12;i++){
  const joint=join(emblem);
  joint.rotation.z=i*turn/12;
  block(joint,i%2?gold:brass,0,.403,0,.047,.129,.04,.012);
 }
 const disk=hoop(emblem,brass,0,0,0,.32,.043);disk.rotation.x=0;
 ball(emblem,'#a45a26',0,0,0,.279,.279,.104);
 ball(emblem,'#f9ac4e',0,0,.063,.227,.227,.087);
 if(modern)return resetTravellersGate(a,root,cook,{gate,doors,emblem,shineDoor,vista,vapor,tower,
  beast:parent=>makeHearthBeast(T,parent,makeRuinGuardian)});
 const stove=join(root,.285,.034,.26);
 relief(stove,'iron-trivet',b=>{
  b.turn(0,0,0,[[0,.372,deep],[.05,.393,clay],[.089,.378,brass],[.134,.339,deep],[.31,.311,stone],
   [.343,.327,brass],[.377,.323,ink],[.381,.238,'#b73a18'],[.382,0,'#ffad19']],24);
  for(let i=0;i<9;i++){
   const angle=i*turn/9,u=Math.cos(angle),v=Math.sin(angle);
   b.taper([.288*u,.347,.288*v],[.288*u,.527,.288*v],.031,.039,deep);
   b.ellipse(.337*u,.198,.337*v,.057,.061,.053,gold);
  }
 });
 const fire=join(stove,0,.391,0),flames=[];
 for(let i=0;i<12;i++){
  const k=i*turn/12,def=i<6?'#7cebc5':'#ffc055';
  const f=ball(fire,new T.MeshBasicMaterial({color:def}),Math.cos(k)*.28,.038,Math.sin(k)*.28,.061,.143,.049);
  flames.push(f);
 }
 const ember=shine(stove,'#ff7a12',.08,.48,.299,1.25,.72,.7);
 const basket=join(stove,.87,0,.114);
 relief(basket,'offerings',b=>{
  b.turn(0,0,0,[[0,.203,clay],[.26,.246,'#bd7339'],[.287,.263,'#ecb760'],[.329,.245,stone],[.33,0,deep]],18);
  for(let i=0;i<13;i++){
   const t=i*turn/13,tx=Math.cos(t),tz=Math.sin(t);
   b.taper([.192*tx,.015,.192*tz],[.269*tx,.315,.269*tz],.021,.021,'#efa755');
   if(i%2)b.blade(.156*tx,.293,.156*tz,t,.202,.266,.081,'#3b692d','#aabe3c');
  }
  for(const k of sides){
   b.ellipse(k*.075,.386,.137,.105,.123,.1,k>0?'#b35025':'#ea8425',12);
   b.ellipse(k*.108,.43,-.01,.11,.11,.114,k>0?'#f2d58c':'#ec5436',10);
  }
 });
 const dish=serving(a,stove),steam=a.steam(stove);
 const carrier=join(root,.638,.042,-.406);
 const keeper=makeHearthBeast(T,carrier,makeRuinGuardian);
 keeper.rotation.y=-.022;
 a.contact(carrier,0,.006,.33,2.92,2.75,.74);
 const cueGlow=shine(root,gold,0,.523,.967,1,1,0);
 a.contact(stove,0,.003,.067,1.261,1.064,.64);
 a.contact(stove,.87,.004,.114,.789,.695,.64);
 const basinShadow=a.contact(carrier,-.903,.004,1.601,1.39,1.187,.891);
 const aim=new T.Vector3(),up=new T.Vector3(0,1,0);
 const cookShade=a.contact(root,0,.036,0,1.013,.842);
 const motes=[];
 for(let i=0;i<19;i++)motes.push(shine(root,i%3===0?'#91f8ef':'#ffc162',0,0,0,.057,.076,.74));
 return ({page,t,age,beat,id,reduced})=>{
  const greeting=page==='rest'||page==='answer',answer=page==='answer',lit=page==='steam',cookNow=page==='fire';
  const knock=answer&&!reduced?Math.sin(Math.PI*sat(age/.55)):0;
  const answerGlow=answer?1-ramp(age,.6,1.65):0;
  const open=lit?ramp(age,.11,1.56):0,ready=page==='pick'?0:lit?3:beat;
  const fromCentre=greeting?0:1;
  carrier.visible=greeting;
  if(greeting){
   const deathFx=answer?0:1.25*(1-ramp(age,0,1.37));
   keeper.userData.pose({x:0,y:0,hp:0,deathFx},{pos:{x:-1,y:1}},t,reduced);
   cueGlow.material.opacity=knock*.77;
  }else cueGlow.material.opacity=0;
  for(let i=0;i<doors.length;i++)doors[i].position.x=sides[i]*(.66+.974*open);
  vista.visible=lit;
  if(lit){tower(t);vapor.position.x=.24*Math.sin(.719*t)}
  emblem.visible=open<.5;emblem.scale.setScalar(1+.13*answerGlow-ramp(open,.05,.5));
  emblem.rotation.z=.5*answerGlow+.183*ready+open*1.34;
  shineDoor.material.opacity=.033+.45*answerGlow+.083*ready+.363*Math.sin(open*Math.PI);
  stove.visible=!greeting;
  const pulse=cookNow&&beat?Math.sin(Math.PI*sat(age/.61)):0;
  const anchor=greeting?[-.917,.386]:[-.63,.164];
  const lean=greeting?.134+.111*knock:cookNow?.118+.082*pulse:lit?.118-.064*open:.054;
  cook.pose(t,reduced,{x:anchor[0],z:anchor[1],yaw:greeting?.925:lit?1.004+1.517*ramp(age,.19,1.162):.864,
   reach:greeting?.56+.41*knock:cookNow?.926+.184*pulse:lit?.926-.496*open:.43,
   nod:greeting?.23+.19*knock:lit?.183-.315*open:.183-.14*pulse,lean,tilt:.042*Math.cos(2*t),mood:cookNow?'focus':lit?'eager':'neutral'});
  cookShade.position.set(anchor[0],.036,anchor[1]);
  spoon.visible=answer||cookNow;
  if(spoon.visible){
   if(answer)aim.set(-.44,.46+.142*(1-knock),.997);
   else aim.set(.034+.091*Math.cos(4*t),.824+.109*pulse,.398+.135*Math.sin(4*t));
   spoon.parent.worldToLocal(aim);
   spoon.quaternion.setFromUnitVectors(up,aim.normalize());
  }
  basinShadow.visible=answer||t>.455;

  if(!greeting){
   fire.scale.y=(.44+.15*ready)+.53*pulse;
   ember.material.opacity=.35+.071*Math.sin(t*4)+.173*ready;
   for(let i=0;i<flames.length;i++)flames[i].scale.y=.173+.052*Math.sin(t*7+i);
   dish(id,0,.529+.106*pulse,0,page==='pick'?1.33:1.658);
   steam(0,.773,.11,t,.45+ready*.26);
  }
  for(const [i,s] of motes.entries()){
   const u=(.109*t+i*.319)%1;
   s.position.set(Math.sin(i*1.84+.87*u)*1.8,2.76*u,-1.625+Math.sin(i*1.24)*.321);
   s.material.opacity=Math.sin(Math.PI*u)*.72;
  }
  return {focus:greeting?.385:.328,y:greeting?.872:.952,z:fromCentre*.21,pitch:greeting?.356:.382,
   width:greeting?3.375-ramp(age,0,2.7)*.17:3.14+.182*open,pan:greeting?-.071:.011};
 };
}

function cloudPier(a,root,cook){
 const {T,join,block,relief,ball,oak,contact,shine}=a;
 // A floating bakery village beyond the threshold. Far clouds and sails
 // occupy actual world positions, so the foreground dolly reveals the pier.
 const background=join(root);
 // Daybreak fades from a honey horizon into a cooler turquoise zenith.
 const dome=new T.SphereGeometry(31,24,40);
 const pts=dome.getAttribute('position'),rgb=[],c=new T.Color(),blue=new T.Color('#4fbede');
 for(let i=0;i<pts.count;i++){
  c.set('#ffe7bb').lerp(blue,ramp(pts.getY(i),-9,4));
  rgb.push(c.r,c.g,c.b);
 }
 dome.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 const sky=a.mesh(background,dome,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,toneMapped:false}));
 sky.castShadow=sky.receiveShadow=false;
 const mills=[millIsle(a,background,-1.366,.283,-6.64,.941)];
 // Older windless islands have already grown into a little terracotta village.
 for(const [x,y,z,r] of [[1.952,-.226,-6.351,.827],[.176,-1.351,-10.883,.993],[-3.837,-1.538,-11.21,.867]]){
  const town=join(background,x,y,z);town.scale.setScalar(r);
  relief(town,'cloud-harbour',b=>{
   b.turn(0,0,0,[[-1.11,.046,'#868372'],[-.491,.987,'#cb925d'],[-.156,1.319,'#388164'],[.109,1.196,'#87b45e'],[.129,0,'#adde74']],11);
   for(let i=0;i<6;i++){
    const x=.24*(i-2),z=i%2?.53:-.17,h=.713+.625*Math.sin(i*.83)+(i%2?0:.587);
    b.turn(x,.12,z,[[0,.141,'#8a5731'],[h,.155,cream],[h+.008,.191,'#a44327'],[h+.331,.024,tile],[h+.422,.018,gold]],10);
    b.taper([x,h-.143,z+.143],[x,h-.029,z+.146],.041,.041,'#6f5c53');
   }
   for(let i=0;i<11;i++)b.taper([1.07-i*.213,.091,.684],[1.07-i*.213,.341,.684],.051,.043,brass);
   b.taper([-1.16,.341,.684],[1.16,.341,.684],.046,.047,brass);
   for(let k=0;k<3;k++)b.taper([-.703+.13*k,.119,1.116],[-.569+.13*k,-1.322,1.189],.097,.044,'#c1eeef');
  });
 }
 const balloon=join(background,1.37,1.67,-5.36);
 relief(balloon,'balloon',b=>{
  for(let i=0;i<12;i++){
   const u=i*turn/12;
   b.turn(Math.sin(u)*.143,.02,Math.cos(u)*.143,[[-.132,.036,brass],[.088,.144,cream],
    [.28,.19,i%2?'#f3784f':'#fff2be'],[.521,.119,i%2?'#e4673c':'#ffdf92'],[.582,0,cream]],9);
  }
  b.ellipse(0,.534,0,.192,.098,.188,brass,10);
  for(const k of sides)b.taper([k*.085,-.363,0],[k*.143,-.092,0],.013,.012,'#6a4431');
  b.turn(0,-.412,0,[[0,.081,'#955536'],[.1,.121,brass],[.139,.11,'#dca867'],[.137,0,'#82422f']],12);
 });
 const clouds=join(background);
 const cloud=relief(clouds,'sea-of-clouds',b=>{
  for(let i=0;i<47;i++){
   const x=(i%11-5)*1.48+.821*Math.sin(i*3.64),z=-3.41-i%7;
   const y=-1.28+(i%5)*.197-.153*Math.abs(z);
   b.ellipse(x,y,z,1.835,1.16+Math.sin(i*.39)*.33,1.53,i%3?'#fff6d9':'#c7eee7',16);
  }
  for(let i=0;i<11;i++){
   const x=(i%3?1:-1)*(1.33+i*.33),y=1.847+Math.sin(i*2.13)*.76;
   b.ellipse(x,y,-10,.836,.282,.674,'#fffde8',16);
  }
 });
 cloud.castShadow=false;cloud.receiveShadow=false;
 const sun=ball(background,new T.MeshBasicMaterial({color:'#fffdd0'}),-1.727,1.16,-12.457,.413,.413,.413);
 sun.castShadow=false;
 shine(background,'#fff6ab',-1.727,1.16,-11.93,5.122,5.227,.704);
 for(let i=0;i<14;i++)block(root,oak[i%3],0,-.091,.42*i-1.667,6,.177,.418,.013);
 block(root,oak[0],0,-.19,-1.421,5,.248,.312);
 for(let i=-3;i<=3;i++){
  block(root,oak[2],i*.714,.238,-1.425,.106,.691,.106);
  block(root,brass,i*.714,.536,-1.425,.141,.047,.144,.006);
  ball(root,gold,i*.714,.619,-1.425,.066,.071,.066);
 }
 for(let i=0;i<2;i++)block(root,oak[2],0,.142+i*.36,-1.421,5,.079,.152);
 relief(root,'pocket-garden',b=>{
  for(const k of sides){
   blooms(b,k*1.388,.019,.99,.77);
   blooms(b,k*1.436,.013,-1.09,.801);
  }
 });
 const stageBell=bell(a,root,1.291,.677,-.776);
 stageBell.scale.setScalar(1.39);
 const baker=makeBaker(a,root);
 baker.root.position.set(.841,0,.029);
 contact(root,.819,.008,.14,1.253,.98);
 contact(root,-.804,.008,.08,.924,.914);
 for(let i=0;i<2;i++){
  const x=i?.39:-.39;
  block(root,oak[0],x,.211,.51,.081,.442,.39);
 }
 block(root,oak[1],0,.438,.497,1.181,.117,.726,.031);
 block(root,'#b73225',0,.509,.493,.645,.018,.726,.004);
 for(const k of sides)block(root,'#ffd5a5',k*.264,.521,.495,.021,.01,.724,.004);
 const pie=[makeLoaf(a,root,-1),makeLoaf(a,root,1)],plate=serving(a,root),mist=a.steam(root);
 const plateShadow=contact(root,0,.536,.264,.98,.653);
 const rollShadow=contact(root,0,.536,.576,.635,.459);
 const flecks=[];
 for(let i=0;i<16;i++)flecks.push(shine(root,i%3?'#fff3c1':'#ffd05a',0,0,0,.064,.091,.84));
 relief(root,'small-hook',b=>{
  b.taper([1.462,.03,-.796],[1.464,1.21,-.798],.039,.037,'#884829');
  b.taper([1.462,1.21,-.796],[1.366,1.21,-.798],.039,.04,'#894724');
  b.taper([1.366,1.21,-.798],[1.366,1.031,-.798],.009,.009,brass);
  b.ellipse(1.462,1.261,-.796,.068,.08,.068,brass,10);
 });
 const reveal=shine(root,'#fff3be',0,.993,1.736,9.17,10.132,1);
 return ({t,age,page,id,reduced})=>{
  const gift=page==='gift',meet=page==='sky',transfer=meet?0:gift?ramp(age,.1,1.03):1;
  const share=meet?0:gift?ramp(age,.831,1.962):1;
  const confide=page==='crumb'?ramp(age,0,.92):0,ripple=gift&&!reduced?Math.sin(Math.PI*share):0;
  const first=meet?1-ramp(age,0,1.773):0;
  const talk=!reduced&&!meet?Math.max(0,Math.sin(age*16))*sat(2.041-age):0;
  const hop=meet&&!reduced?Math.sin(Math.PI*sat((age-.464)/.539))*.106:0;
  for(const mill of mills)mill(t);
  balloon.position.x=.81+.23*Math.cos(t*.161);
  balloon.position.y=1.513+.111*Math.sin(t*.462);
  clouds.position.x=.358*Math.sin(.25*t);
  stageBell.position.set(1.366,.747,-.798);
  stageBell.rotation.z=.087*Math.sin(t*2.34)+.459*first*Math.sin(t*9);
  reveal.material.opacity=first;
  cook.pose(t,reduced,{x:-.837,z:.058,yaw:.79,lean:.057+.128*Math.sin(Math.PI*transfer),
   tilt:.019+.14*confide,look:.011+.083*confide,nod:.058+.121*share-.196*confide,reach:.887-.357*transfer+.268*ripple,
   mood:gift&&share>.5||confide>0&&confide<.53?'joy':'neutral',carry:transfer<.26});
  const slide=ramp(transfer,0,.32)*(1-ramp(transfer,.33,.915));
  cook.rig.arms[1].rotation.x-=slide*.38;
  cook.rig.arms[1].rotation.z+=slide*.19;
  baker.pose(t,reduced,{talk,hop,push:ripple,tilt:-.047+.24*confide,smile:ripple,reach:.42+.51*transfer-.38*share});
  const plateX=-.373+.641*transfer,plateZ=.258;
  const plateY=.534+.079*(1-ramp(transfer,0,.493));
  plate(id,plateX,plateY,plateZ,1.113);
  plateShadow.position.x=plateX;
  mist(plateX,plateY+.12,plateZ,t,.86);
  for(const [i,m] of pie.entries()){
   const x=i?.332+.016*share:.331-.59*share;
   m.position.set(x,.533+(i?0:.026*ripple),.635);
   m.scale.setScalar(i?.664:.732);
   m.rotation.z=i?.02:-.047*ripple;
  }
  rollShadow.position.x=.331-.59*share;
  for(const [i,o] of flecks.entries()){
   const u=(.123*t+i*.3137)%1;
   o.position.set(1.704*Math.cos(i*2.639+t*.193),u*2.117,-1-.48*Math.sin(i*16));
   o.material.opacity=.684*Math.sin(Math.PI*u);
  }
  return {width:3.17+first*.61-.231*confide,pitch:.272+.108*first,y:1.154,z:.121,
   pan:-.074*confide+first*.176,focus:.378};
 };
}

function table(a,root,cook,spoon,modern){
 const {T,join,block,relief,contact,shine,oak}=a;
 const ivory='#efc887';
 for(let i=0;i<12;i++)block(root,oak[i%3?0:2],0,-.09,-1.54+i*.412,7,.166,.409);
 // A deep sill with an actual view out, framed in the dining room's pegged oak.
 for(const k of sides){
  block(root,ivory,k*2.092,1.6,-1.523,2,4,.135,.012);
  block(root,oak[0],k*1.124,1.6,-1.419,.198,3.45,.2);
  block(root,oak[1],k*.986,1.6,-1.474,.091,3.43,.099);
  block(root,oak[0],k*.379,1.798,-1.618,.052,2.125,.086);
 }
 block(root,ivory,0,.355,-1.52,2.26,.976,.21);
 block(root,ivory,0,3.32,-1.52,2.26,1.64,.195);
 block(root,oak[2],0,.883,-1.418,2.51,.119,.474,.026);
 block(root,oak[0],0,2.516,-1.416,2.5,.218,.29);
 block(root,oak[0],0,1.961,-1.618,2.191,.058,.091);
 const island=millIsle(a,root,.038,-1.522,-8.712,1.223);
 const leaves=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide});
 for(let i=-1;i<=1;i++){
  const crown=a.mesh(root,makeOrganicCanopy(T,1+i,true),leaves,i*2.141,-.68+Math.abs(i)*1.652,-4.374);
  crown.scale.setScalar(1.127);
 }
 const light=shine(root,'#ffc551',.452,1.683,-1.245,1.343,1.624,.54);
 const pendant=modern?null:join(root,.786,2.44,-1.268);
 if(pendant)relief(pendant,'the-two-etchings',b=>{
  b.taper([0,0,0],[0,-.59,0],.013,.013,'#722219');
  for(let i=0;i<12;i++){
   const ang=turn*i/12;
   b.taper([0,-.616,0],[.139*Math.sin(ang),-.616+.139*Math.cos(ang),0],.042,.034,i%2?'#bc6426':gold);
  }
  b.ellipse(0,-.619,.035,.114,.114,.035,teal);
  b.ellipse(.017,-.621,.065,.072,.072,.023,'#ffd168');
  b.ellipse(.048,-.599,.072,.054,.054,.022,teal);
  for(let i=-2;i<=2;i++)b.taper([0,-.767,0],[i*.022,-.923,0],.021,.011,'#ab311c');
 });
 relief(root,'kitchen-shelf',b=>{
  for(const k of sides){
   const x=1.355*k;
   for(let j=0;j<4;j++){
    b.taper([x-j*.086*k,2.49,-1.151],[x-j*.086*k,2.415-j*.139,-1.135],.014,.01,'#73371b');
    for(let i=0;i<4;i++)b.blade(x-j*.086*k,2.42-j*.144,-1.164,i*1.524,.165,-.226,.083,'#254628','#688937');
   }
   b.turn(k*.881,.944,-1.316,[[0,.073,'#733826'],[.118,.127,'#ae6335'],[.155,.133,'#efa050'],[.167,.064,'#704425']],11);
   blooms(b,k*.881,1.067,-1.316,.294);
  }
 });
 // The chair at right remains vacant. Two bowls and half of the exchanged
 // roll echo the meal across the clouds. Keep the bread's cut face visible.
 const work=join(root,.101,.57,.27);
 for(const k of sides){
  for(const z of [-.361,.361])block(work,oak[0],k*.778,-.281,z,.145,.597,.146);
  block(work,oak[1],k*.48,.027,0,.959,.115,.984,.035);
 }
 block(work,oak[0],0,-.097,0,1.827,.174,.902,.024);
 block(work,'#247366',-.028,.091,0,.713,.028,.978,.004);
 for(const k of sides){
  block(work,gold,k*.302-.031,.109,0,.019,.009,.978,.003);
  block(work,oak[0],.839+k*.192,-.257,-.711,.087,.771,.091);
 }
 block(work,oak[1],.839,.139,-.718,.531,.126,.113);
 block(work,oak[2],.839,-.193,-.718,.525,.098,.497);
 if(modern)return openJournal(a,root,cook,{work,light,island});
 const crust=makeLoaf(a,work,-1);
 crust.position.set(.016,.196,.059);crust.rotation.y=-.63;crust.scale.setScalar(.93);
 relief(work,'the-extra-place',b=>{
  b.turn(-.054,.109,.062,[[0,.29,'#5d3121'],[.079,.304,'#bc692d'],[.085,0,'#f5ab56']],22,1.21,1.06);
  for(let k=0;k<9;k++)b.ellipse(.11+.052*Math.sin(2.1*k),.203,k*.047-.127,.013,.015,.014,'#ac6026',6);
  for(const k of sides){
   const x=k*.532;
   b.turn(x,.101,.012,[[0,.122,brass],[.02,.139,'#ecb45f'],[.034,.124,teal],
    [.095,.191,k>0?'#366569':'#dcaf5a'],[.177,.22,k>0?'#3b8985':'#fadcaf'],
    [.181,.221,gold],[.195,.215,'#ffde91'],[.19,.191,'#fff2c8'],[.107,.163,'#d8af6b'],[.079,0,'#ffe2a2']],22);
   for(let i=0;i<2;i++)b.taper([x-.119,.108,.329+i*.041],[x+.211,.112,.335+i*.052],.008,.017,'#572819');
  }
 });
 for(const k of sides)contact(work,k*.531,.09,.007,.599,.472,.689);
 bell(a,work,.746,.097,.212).scale.setScalar(1.092);
 const specks=[];
 for(let i=0;i<15;i++)specks.push(shine(root,'#ffe86f',0,0,0,.036,.042,.671));
 return ({age,t,reduced,found})=>{
  const nod=Math.sin(Math.PI*ramp(age,.243,1.81));
  const slow=ramp(age,.124,3.87);
  pendant.visible=found;pendant.rotation.z=.093*Math.sin(t*2.085);
  island(t);
  light.material.opacity=.58+.106*Math.sin(t*1.268);
  cook.pose(t,reduced,{x:-.544,z:-.592,yaw:.464,look:.073,nod:.149+.138*nod,reach:.525,
   tilt:-.026,lean:.056+.076*nod,mood:'joy'});
  for(const [i,o] of specks.entries()){
   const u=(.072*t+i*.439)%1;
   o.position.set(.342+Math.sin(i*1.554+u*1.74),.542+u*1.653,-.932+Math.cos(i*.534));
   o.material.opacity=.57*Math.sin(Math.PI*u);
  }
  return {width:2.84-.331*slow,pitch:.306+.021*slow,y:.995,z:-.17,pan:-.003-.141*slow,focus:.371};
 };
}
