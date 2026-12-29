// The people of the ferry station. Work and conversations share one puppet.
// +Z is the nose. Hands and feet keep the kitchen's two-bone and gait contracts.
import {makeFootwork,makeExpression,chefEmotion} from './three_character_form.js?v=art39b';
import {makeBaker,makeLoaf,sides} from './three_finale_props.js?v=cb3-art37';

const cream='#fff2d0',ivory='#fff8e4',ink='#372632',brass='#d9923a',honey='#ffce63';
const navy='#254261',jade='#157982',ruby='#b94031',ocean='#228fb0';
const uniforms={
 helper:[ivory,'#4895ad',cream],waiter:[jade,'#89cbd7',ruby],
 helper2:['#cca381','#667cac','#eca15c'],waiter2:['#985036','#248f8b',cream],
 judge:[ivory,navy,honey],pilot:['#a26149',navy,ruby],
 docker:['#955a42','#62668c','#e38435'],weaver:['#b98668','#b9c8de','#677ba5']
};

function headpiece(a,head,eyes,role){
 const [fur,coat,trim]=uniforms[role],gull=role==='helper',pelican=role==='judge';
 const sheep=role==='helper2'||role==='weaver',tusks=role==='pilot'||role==='docker';
 const otter=role==='waiter2',kingfisher=role==='waiter';
 const width=tusks?.345:kingfisher?.238:.287,depth=otter?.232:.257;
 a.relief(head,'port-'+role,b=>{
  b.turn(0,0,0,[[-.244,0,fur],[-.212,.64,fur],[-.146,.92,fur],[-.06,1,fur],
   [.048,.99,fur],[.155,.82,fur],[.232,.51,fur],[.266,0,fur]],24,width,depth);
  if(gull||pelican||kingfisher){
   // Pelican's deep pouch, a much smaller orange bill for the gull and a
   // long straight bill with an ivory throat for the courier.
   if(kingfisher){
    b.ellipse(0,-.123,.153,.177,.107,.113,cream,14);
    for(const k of sides)b.ellipse(k*.171,-.066,.153,.091,.056,.057,'#f2ac49');
    b.taper([0,-.037,.206],[0,-.05,.424],.063,.006,navy,10);
   }else if(pelican){
    b.ellipse(0,-.100,.307,.127,.092,.177,'#df7629',16);
    b.ellipse(0,-.048,.343,.139,.044,.197,'#ffa83b',16);
    b.ellipse(0,-.071,.508,.028,.04,.03,brass);
   }else{
    b.ellipse(0,-.083,.256,.094,.037,.093,'#d4592d',12);
    b.ellipse(0,-.055,.275,.105,.041,.104,'#ffaf42',14);
   }
   for(const k of sides)b.ellipse(k*.176,-.068,.205,.053,.023,.015,'#ed8d63');
  }else if(sheep){
   for(let i=0;i<12;i++){
    const t=i*Math.PI/6;
    b.ellipse(.246*Math.cos(t),.117+.119*Math.sin(t),.185*Math.sin(t),.099,.096,.096,i%2?cream:ivory,12);
   }
   for(const k of sides)b.taper([k*.23,.063,.031],[k*.412,-.059,.074],.085,.037,'#925441',12);
   b.ellipse(0,-.103,.217,.143,.077,.071,cream,16);
   b.ellipse(0,-.078,.28,.036,.025,.019,ink,10);
  }else{
   for(const k of sides){
    if(otter){
     b.ellipse(k*.238,.127,-.057,.089,.083,.045,fur,12);
     b.ellipse(k*.239,.127,-.018,.058,.053,.02,'#db8a59',12);
    }else{
     b.taper([k*.116,-.079,.301],[k*.127,-.287,.349],.043,.01,ivory,12);
    }
    b.ellipse(k*(otter?.065:.086),-.089,.216,otter?.095:.131,.078,.086,otter?'#ffd597':'#e8c298',16);
    for(let i=0;i<3;i++){
     const y=-.082-i*.019;
     b.taper([k*.115,y,.277],[k*(otter?.243:.273),y+.02-i*.018,.264],.008,.002,cream);
    }
   }
   b.ellipse(0,-.056,.301,.068,.048,.039,ink,12);
  }
  if(gull){
   b.turn(0,0,0,[[.108,.273,coat],[.137,.28,jade],[.166,.285,cream],[.225,.268,ivory]],24);
   for(let j=-1;j<=1;j++)b.ellipse(j*.152,.253-.048*j,.009,.151,.162,.242,ivory,16);
   b.ellipse(0,.15,.272,.032,.032,.017,brass);
  }else if(kingfisher){
   // White crest and a swept packet of long blue feathers.
   for(let i=-1;i<=1;i++){
    b.taper([.103*i,.16,0],[.178*i,.293-.055*Math.abs(i),-.38],.108,.013,i?'#26b5b4':ocean,12);
   }
   b.turn(0,0,.004,[[.084,.249,navy],[.145,.256,ocean],[.163,.269,cream],[.28,.149,ocean],[.297,0,jade]],19);
   b.taper([.197,.112,.136],[.339,.381,-.048],.06,.001,ivory,10);
   b.ellipse(.192,.119,.149,.049,.05,.036,brass);
  }else if(sheep){
   b.turn(0,0,0,[[.17,.255,coat],[.202,.271,trim],[.225,.275,cream],[.241,.274,coat],[.33,.148,coat],[.335,0,coat]],18);
   b.ellipse(0,.357,0,.072,.071,.077,role==='weaver'?ivory:honey,12);
   if(role==='helper2')for(const k of sides){
    b.taper([.106,.164,.116],[.215+k*.106,.381,.061],.012,.012,brass);
    b.ellipse(.215+k*.106,.382,.061,.03,.028,.029,ruby);
   }
  }else if(otter){
   b.turn(0,0,0,[[.126,.258,navy],[.202,.25,trim],[.246,.178,ivory],[.251,.198,jade],[.27,0,cream]],20);
   for(const k of sides){
    b.ellipse(k*.106,.143,.213,.102,.091,.049,brass,14);
    b.ellipse(k*.106,.143,.24,.079,.069,.035,navy,14);
    b.ellipse(k*.091,.169,.271,.032,.013,.008,'#85ebe2');
   }
  }else{
   const captain=role==='pilot',cap=captain?ivory:coat;
   b.ellipse(0,.11,.148,.265,.033,.209,navy,16);
   b.turn(0,0,0,[[.101,.293,navy],[.126,.302,trim],[.157,.295,coat],
    [.207,.296,cap],[.253,captain?.347:.274,cap],[.318,.194,cap],[.324,0,cap]],22);
   b.ellipse(0,.184,.288,.062,.067,.026,brass,12);
   b.ellipse(0,.186,.312,.027,.035,.008,honey);
   if(pelican)for(const k of sides)b.taper([k*.12,.058,.237],[k*.185,.111,.177],.023,.009,navy);
  }
 });
 const dx=tusks?.146:.114,z=depth*Math.sqrt(1-(dx/width)**2);
 for(const k of sides){
  const socket=a.join(head,k*dx,.011,z);
  socket.rotation.y=k*.43;
  const eye=a.ball(socket,ink,0,0,0,.031,.043,.013),glint=a.ball(socket,ivory,-.008,.015,.013,.009,.009,.006);
  eyes.push({k,eye,glint});
  if(pelican)a.hoop(socket,brass,0,0,.021,.071,.009).rotation.x=0;
 }
}

// A guest keeps all the original eating, review and fork-to-mouth animation.
export function portOutfit(a,kind){
 const role=kind==='cloud_docker'?'docker':kind==='cloud_weaver'?'weaver':null;
 if(!role)return;
 const [fur,coat,trim]=uniforms[role];
 return {coat:a.mat(coat),palm:a.mat(fur),dress(head,body,eyes){
  headpiece(a,head,eyes,role);
  a.relief(body,'travelling-'+role,b=>{
   b.turn(0,0,0,[[.492,.25,trim],[.519,.263,cream],[.579,.225,trim],[.6,.18,trim]],18);
   if(role==='docker'){
    for(const k of sides)b.taper([k*.113,.569,.148],[k*.155,.289,.173],.035,.028,'#8b4a2e');
    b.turn(0,.301,-.205,[[0,.184,navy],[.223,.18,navy],[.307,.12,trim],[.319,0,trim]],9);
   }else for(const k of sides)b.ellipse(k*.078,.368,.199,.103,.161,.047,trim);
   b.ellipse(0,.492,.26,.048,.043,.017,honey);
  });
 }};
}

export const portRole=kind=>kind?.startsWith('cloud_')&&['helper','helper2','waiter','waiter2','judge','pilot','grain'].includes(kind.slice(6))?kind.slice(6):null;

export function makePortPerson(a,role){
 const {T,join,relief}=a,root=new T.Group();
 root.name='harbor-'+role;
 if(role==='grain'){
  const baker=makeBaker(a,root);
  const basket=a.join(baker.body,0,.167,.432);
  a.relief(basket,'bread-basket',b=>{
   b.turn(0,0,0,[[0,.205,'#7f412d'],[.054,.258,'#c88645'],[.105,.294,'#e59d4d'],[.13,.312,'#a96431'],[.157,.314,cream],[.161,0,cream]],17,1.146,.75);
  });
  for(const k of sides){
   const loaf=makeLoaf(a,basket,k);loaf.scale.setScalar(.705);
   loaf.position.set(k*.064,.149,0);loaf.rotation.z=-k*.166;
  }
  return {root,update(t,s){
   const beat=s.calm?0:Math.sin(t*2.7);
   basket.visible=['lease','grain','ending'].includes(s.harborTale);
   baker.pose(t,s.calm,{tilt:.054*beat,smile:.31,reach:(basket.visible?.52:.26)+.076*beat,push:.24});
   baker.root.rotation.y=s.targetYaw??-.86;
  }};
 }
 const [fur,coat,trim]=uniforms[role],broad=role==='pilot',slim=role==='waiter';
 const shoulder=broad?.285:slim?.189:.242,shoulderY=slim?.694:.674,hip=broad?.157:.12;
 const ldProfile={shoulder,shoulderY,arm:.15,fore:.125,paw:.068};
 const body=join(root),head=join(body,0,shoulderY+.242,0),eyes=[];
 const legs=[],arms=[],elbows=[],grips=[];
 headpiece(a,head,eyes,role);
 relief(body,'port-coat-'+role,b=>{
  const r=shoulder;
  b.turn(0,0,0,[[.187,0,navy],[.22,r*.92,navy],[.274,r*1.11,coat],[.296,r*1.14,trim],[.324,r*1.12,coat],
   [.432,r*1.09,coat],[.588,r,coat],[shoulderY,r*.861,trim],[.712,0,trim]],24,1,.9);
  b.turn(0,0,0,[[.625,r*.99,trim],[.651,r*1.06,cream],[.681,r*1.07,trim],[.727,r*.84,coat]],21);
  if(role.startsWith('helper')){
   b.ellipse(0,.423,r*.84,r*.78,.172,.059,role==='helper'?'#84dada':'#c87b40',14);
   for(const k of sides)b.taper([k*.101,.658,.137],[k*.084,.475,r*.85],.026,.016,cream);
  }else if(role==='waiter'){
   b.taper([-.154,.628,.115],[.141,.318,.186],.041,.032,'#975035');
   b.ellipse(.125,.366,.171,.119,.109,.056,'#b16135',12);
   b.ellipse(.125,.395,.224,.024,.024,.008,honey);
   for(let i=0;i<3;i++)b.taper([.07*(i-1),.416,-.114],[.121*(i-1),.224,-.44],.073,.013,i?navy:jade);
  }else{
   for(let i=0;i<3;i++)b.ellipse(-.043,.34+i*.094,r*.95,.021,.023,.018,brass);
   if(role==='waiter2')b.taper([0,.351,-.102],[0,.183,-.398],.1,.037,fur,12);
  }
  b.ellipse(0,.633,r*.937,.052,.052,.024,brass,12);
  b.ellipse(0,.638,r*1.028,.026,.026,.01,honey);
 });
 for(const k of sides){
  const leg=join(root,k*hip,.275,0);legs.push(leg);
  relief(leg,'deck-boot',b=>{
   b.ellipse(0,-.112,0,.077,.153,.093,navy,12);
   b.ellipse(0,-.206,.04,.094,.069,.129,'#724030',12);
   b.ellipse(0,-.243,.04,.093,.032,.136,'#543126',12);
  });
  const arm=join(body,k*shoulder,shoulderY,.012),elbow=join(arm,0,-.15,0),palm=join(elbow,0,-.125,.015);
  arms.push(arm);elbows.push(elbow);grips.push(palm);
  relief(arm,'port-sleeve',b=>b.ellipse(0,-.066,0,.096,.14,.095,coat,14));
  relief(elbow,'port-cuff',b=>b.turn(0,0,0,[[-.112,0,trim],[-.098,.086,trim],[-.071,.085,cream],[-.057,.079,coat],[.011,.071,coat],[.036,.02,coat]],15));
  a.ball(palm,fur,0,0,0,.071,.074,.068);
 }
 const walk=makeFootwork(root,legs,{hip,ankle:.206,toe:.04,radius:.069,depth:.129,stride:.393,clearance:.072});
 const expression=makeExpression(T,root,eyes,null);
 return {root,rig:{body,head,arms,elbows,grips,legs,ldProfile},update(t,s){
  const gait=walk(t,s),breath=s.calm?0:Math.sin(t*2.4+shoulder);
  expression(chefEmotion(s),!s.calm&&(t+hip*14)%4.3<.12);
  body.position.y=.009*breath*(1-gait.weight)+.023*gait.swing*gait.swing;
  body.rotation.set(.064*gait.weight,.19*gait.lead,.031*gait.sway);
  head.rotation.set(-.058+.037*breath,.57*gait.lead,-.049*gait.swing);
  for(let i=0;i<2;i++){
   arms[i].rotation.set((i?-1:1)*gait.swing*.34,0,(i?1:-1)*.073);
   elbows[i].rotation.set(0,0,0);grips[i].rotation.set(0,0,0);
  }
 }};
}
