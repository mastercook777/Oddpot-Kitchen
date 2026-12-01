// Living Days: species-specific bodies built on the existing service rig contract.
// No gameplay state is changed here. Coordinates retain the original hand targets.
export const LD_CREW_SPECIES=Object.freeze({helper:'raccoon',waiter:'rabbit',helper2:'boar'});
export function ldCrewSpecies(state,kind){if(!state?.cb3Trial||state.activeWorld==='cloud'||!LD_CREW_SPECIES[kind])return null;const id=state.crew?.[kind]?.ldId;return ['raccoon','rabbit','boar','otter','mushroom','owl','red_panda','dwarf','deer'].includes(id)?id:LD_CREW_SPECIES[kind];}
// Radius/height are in local world units; the service IK uses the same authored joints.
export const LD_BODY_PROFILES=Object.freeze({
 rabbit:{body:[.145,.215,.148],hip:[.19,.145,.175],y:.48,shoulder:.115,shoulderY:.61,arm:[.12,.105],limb:.58,legX:.089,legY:.31,foot:[.083,.055,.19],head:[.218,.232,.205],headY:.86,headZ:.035,gait:15,bob:.043,lean:.10,tail:.65},
 otter:{body:[.215,.305,.20],hip:[.19,.18,.20],y:.49,shoulder:.155,shoulderY:.64,arm:[.135,.115],limb:.67,legX:.098,legY:.22,foot:[.109,.055,.14],head:[.25,.215,.235],headY:.85,headZ:.04,gait:8,bob:.018,lean:.045,tail:.80},
 raccoon:{body:[.168,.244,.17],hip:[.16,.15,.17],y:.49,shoulder:.145,shoulderY:.65,arm:[.145,.12],limb:.70,legX:.09,legY:.30,foot:[.081,.065,.12],head:[.25,.224,.23],headY:.91,headZ:.04,gait:12,bob:.027,lean:.12,tail:.85},
 red_panda:{body:[.285,.27,.235],hip:[.25,.17,.23],y:.49,shoulder:.205,shoulderY:.66,arm:[.14,.115],limb:.80,legX:.128,legY:.25,foot:[.119,.07,.145],head:[.31,.245,.25],headY:.90,headZ:.02,gait:8.2,bob:.026,lean:.03,tail:1.05},
 boar:{body:[.315,.245,.28],hip:[.26,.155,.23],y:.53,shoulder:.245,shoulderY:.68,arm:[.16,.13],limb:1.05,legX:.15,legY:.27,foot:[.13,.075,.14],head:[.34,.25,.26],headY:.92,headZ:.07,gait:8,bob:.016,lean:.13,tail:.7},
 dwarf:{body:[.31,.29,.24],hip:[.26,.19,.22],y:.50,shoulder:.26,shoulderY:.69,arm:[.15,.125],limb:1.10,legX:.15,legY:.28,foot:[.13,.085,.15],head:[.28,.25,.23],headY:.91,headZ:0,gait:8.5,bob:.017,lean:.025,tail:0},
 owl:{body:[.25,.33,.22],hip:[.20,.15,.18],y:.53,shoulder:.18,shoulderY:.65,arm:[.145,.115],limb:.59,legX:.095,legY:.20,foot:[.085,.045,.12],head:[.30,.25,.23],headY:.94,headZ:0,gait:9,bob:.012,lean:.015,tail:.7},
 mushroom:{body:[.145,.22,.145],hip:[.14,.11,.14],y:.43,shoulder:.115,shoulderY:.53,arm:[.12,.10],limb:.55,legX:.076,legY:.20,foot:[.073,.05,.10],head:[.23,.18,.21],headY:.72,headZ:0,gait:11,bob:.034,lean:.025,tail:0},
 deer:{body:[.155,.30,.16],hip:[.14,.15,.15],y:.60,shoulder:.13,shoulderY:.78,arm:[.17,.135],limb:.58,legX:.08,legY:.43,foot:[.075,.065,.11],head:[.21,.24,.24],headY:1.08,headZ:.035,gait:10,bob:.022,lean:.04,tail:.7}
});
export function makeLivingCrew(T,rounded,species){
 const root=new T.Group(),body=new T.Group();root.add(body);root.name='ld-crew-'+species;
 const palettes={raccoon:['#817b75','#403b3d','#f0e0c6','#4d7965'],rabbit:['#c6aa8e','#805e53','#fff0d8','#557b64'],boar:['#986b50','#633d35','#e6b497','#9a6540'],red_panda:['#b95c32','#332e2e','#fff0d6','#587c58'],otter:['#865b44','#513e36','#e7c5a0','#54818a'],mushroom:['#e6ccaa','#77494d','#fff2d2','#789260'],owl:['#806b52','#4c4038','#eedbc0','#4d6882'],dwarf:['#d9a77c','#7a432d','#e6c8a5','#965b39'],deer:['#b98f63','#614d3c','#ebd6b2','#65835b']};
 const [furColor,darkColor,creamColor,coatColor]=palettes[species]||palettes.raccoon;
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.83});
 const fur=mat(furColor),dark=mat(darkColor),cream=mat(creamColor),coat=mat(coatColor),ink=mat('#29282a'),gold=mat('#c8a567'),wood=mat('#79543c'),pink=mat('#b77871');
 const sphere=new T.SphereGeometry(1,20,14);
 function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
 function mesh(p,g,m,x,y,z,name){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;o.name=name||'';p.add(o);return o;}
 function ell(p,m,x,y,z,sx,sy,sz,name){const o=mesh(p,sphere,m,x,y,z,name);o.scale.set(sx,sy,sz);return o;}
 function box(p,m,x,y,z,w,h,d,name){return mesh(p,rounded(w,h,d,.04),m,x,y,z,name);}
 const p=LD_BODY_PROFILES[species]||LD_BODY_PROFILES.raccoon;
 // Fur silhouettes, fitted cloth instead of a shared jacket with human sleeves.
 ell(body,species==='dwarf'?coat:fur,0,p.y,0,...p.body,'crew-torso');
 ell(body,fur,0,p.y-.10,-.015,...p.hip,'species-hip');
 const bellyZ=p.body[2]*.82;
 ell(body,coat,0,p.y-.01,bellyZ,p.body[0]*.77,p.body[1]*.72,.052,'fitted-apron');
 ell(body,cream,0,p.y-.065,bellyZ+.033,p.body[0]*.48,p.body[1]*.29,.024,'apron-pocket');
 for(const k of [-1,1])box(body,coat,k*p.shoulder*.53,p.shoulderY-.055,p.body[2]*.72,.027,.105,.022,'apron-strap').rotation.z=k*.10;
 if(species==='owl'){for(const k of [-1,1])ell(body,dark,k*.185,.51,-.01,.095,.25,.14,'folded-wing');}
 if(species==='red_panda'){for(const k of [-1,1])ell(body,fur,k*.15,p.y+.01,-.06,.14,.22,.15,'fluffy-flank');}
 const legs=[],arms=[],elbows=[],grips=[];
 for(const k of [-1,1]){
  const leg=group(root,k*p.legX,p.legY,0);legs.push(leg);
  ell(leg,species==='rabbit'?fur:dark,0,-p.legY*.42,0,(species==='rabbit'?.073:.082)*p.limb,p.legY*.48,.082*p.limb,'hind-leg');
  if(species==='rabbit')ell(leg,fur,0,-.075,-.035,.102,.128,.105,'rabbit-haunch');
  ell(leg,species==='rabbit'||species==='otter'?fur:dark,0,-p.legY+p.foot[1],.045,...p.foot,'paw');
  const arm=group(body,k*p.shoulder,p.shoulderY,0);arms.push(arm);
  ell(arm,species==='owl'?dark:fur,0,-p.arm[0]*.47,0,.072*p.limb,p.arm[0]*.57,.071*p.limb,'upper-limb');
  const elbow=group(arm,0,-p.arm[0],0);elbows.push(elbow);
  ell(elbow,fur,0,-p.arm[1]*.39,0,.068*p.limb,p.arm[1]*.52,.066*p.limb,'forelimb');
  const wrist=group(elbow,0,-p.arm[1],.015);grips.push(wrist);
  ell(wrist,species==='rabbit'||species==='otter'?fur:dark,0,0,0,.068*p.limb,.078*p.limb,.072*p.limb,'paw');
 }
 const head=group(body,0,p.headY,p.headZ);
 const [w,hh,hd]=p.head;
 ell(head,fur,0,0,0,w,hh,hd,'species-head');
 for(const k of [-1,1]){
  if(species==='otter'){
   ell(head,fur,k*.218,.09,-.035,.052,.058,.047,'otter-small-ear');ell(head,dark,k*.218,.09,.001,.028,.030,.014);
  }else if(species==='mushroom'||species==='owl'||species==='dwarf'){
   if(species==='owl'){ell(head,cream,k*.13,.015,.19,.136,.142,.077,'owl-eye-disc');const tuft=ell(head,dark,k*.20,.20,-.035,.068,.118,.052,'feather-tuft');tuft.rotation.z=-k*.35;}
   if(species==='dwarf')ell(head,fur,k*.26,-.035,.015,.065,.09,.06,'dwarf-ear');
  }else if(species==='deer'){
   ell(head,fur,k*.26,.13,0,.13,.075,.065,'deer-ear').rotation.z=k*.4;
   const antler=group(head,k*.13,.21,-.04);antler.rotation.z=-k*.22;ell(antler,dark,0,.15,0,.035,.20,.039,'antler');ell(antler,dark,k*.065,.17,0,.035,.11,.034).rotation.z=-k*.65;ell(antler,coat,k*.08,.245,.015,.075,.036,.045,'antler-leaf');
  }else if(species==='rabbit'){
   const ear=group(head,k*.105,.18,-.025);ear.rotation.z=-k*.095;ell(ear,fur,0,.255,0,.062,.315,.062,'rabbit-ear');ell(ear,pink,0,.255,.050,.033,.25,.020);
  }else if(species==='boar'){
   const ear=ell(head,fur,k*.25,.19,-.01,.115,.155,.07,'boar-ear');ear.rotation.z=-k*.46;ell(head,pink,k*.25,.19,.045,.058,.095,.025);
  }else{
   const earX=w*(species==='red_panda'?.82:.86);ell(head,dark,k*earX,hh*.72,-.025,.093,.106,.075,'round-ear');ell(head,cream,k*earX,hh*.72,.038,.058,.067,.023);
   ell(head,cream,k*w*.48,-.065,hd*.71,species==='red_panda'?.14:.085,.09,.075,'cheek-mark');
   if(species==='raccoon')ell(head,dark,k*.135,.034,.20,.12,.075,.063,'eye-mask').rotation.z=k*.12;
   else ell(head,cream,k*.14,.115,.177,.094,.058,.047,'white-brow');
  }
  const ex=w*(species==='rabbit'?.55:.40),ez=hd*.94;ell(head,ink,k*ex,.035,ez,.024,.034,.020,'eye');
  ell(head,cream,k*ex-.007,.047,ez+.017,.007,.008,.005);
 }
 if(species==='mushroom'){
  ell(head,mat('#a64f4f'),0,.25,-.025,.39,.15,.34,'mushroom-cap');for(let i=0;i<6;i++){const q=i*Math.PI/3;ell(head,cream,Math.cos(q)*.25,.33,Math.sin(q)*.23,.055,.026,.055,'cap-speckle');}
 }else if(species==='owl'){
  ell(head,gold,0,-.065,.27,.048,.057,.062,'beak');
 }else if(species==='dwarf'){
  for(let i=0;i<5;i++)ell(head,dark,(i-2)*.064,-.155-Math.max(0,2-Math.abs(i-2))*.025,.20,.07,.13,.076,'beard-lock');ell(head,fur,0,-.04,.27,.065,.05,.05,'nose');
 }else if(species==='boar'){
  ell(head,pink,0,-.075,.244,.145,.102,.081,'snout');for(const k of [-1,1]){ell(head,dark,k*.055,-.07,.315,.025,.021,.009);ell(head,cream,k*.13,-.135,.21,.038,.082,.044,'tusk').rotation.z=-k*.3;}
  for(let i=0;i<3;i++)ell(head,dark,0,.22-i*.007,-.12+i*.08,.065,.12,.06,'mane');
 }else if(species==='otter'){
  ell(head,cream,0,-.11,.165,.19,.116,.092,'otter-throat');for(const k of [-1,1]){ell(head,cream,k*.076,-.077,.222,.103,.069,.074,'otter-whisker-pad');for(let i=0;i<3;i++)ell(head,dark,k*(.09+i*.024),-.084+(i%2)*.021,.282-i*.006,.009,.009,.006,'whisker-dot');}ell(head,ink,0,-.035,.286,.069,.042,.036,'nose');
 }else if(species==='rabbit'){
  for(const k of [-1,1])ell(head,cream,k*.049,-.088,.18,.069,.055,.045,'rabbit-cheek');ell(head,pink,0,-.047,.229,.028,.021,.019,'rabbit-nose');box(head,cream,0,-.12,.222,.031,.035,.015,'incisors');
 }else if(species==='raccoon'){
  ell(head,cream,0,-.085,.205,.089,.069,.115,'pointed-muzzle');ell(head,ink,0,-.058,.31,.039,.029,.031,'nose');
 }else{
  ell(head,cream,0,-.094,hd*.86,.13,.073,.065,'muzzle');ell(head,ink,0,-.05,hd+.047,.042,.031,.026,'nose');
 }
 const tail=group(body,0,p.y-.10,-p.body[2]*.78);
 if(species==='mushroom'||species==='dwarf')tail.visible=false;
 else if(species==='owl'){for(const k of [-1,0,1])ell(tail,dark,k*.065,0,-.09,.06,.075,.17,'tail-feather');}
 else if(species==='deer')ell(tail,cream,0,.03,-.06,.08,.10,.08,'deer-tail');
 else if(species==='otter'){for(let i=0;i<6;i++)ell(tail,fur,.042*i,-.017*i,-.049*i,.12-i*.014,.065-i*.006,.115-i*.012,'otter-tail');}
 else if(species==='rabbit')ell(tail,cream,0,0,-.10,.10,.10,.11,'cotton-tail');
 else if(species==='boar'){for(let i=0;i<7;i++){const a=i*.65;ell(tail,fur,Math.sin(a)*.065,Math.cos(a)*.065,-.09-i*.013,.033,.033,.033,'curled-tail');}}
 else{
  tail.rotation.z=-.42;const fluffy=species==='red_panda'?1.25:.86;
  for(let i=0;i<7;i++){const q=i/6;ell(tail,i%2?dark:fur,.057*i,.032*i,-.038*i,.125*fluffy*(1-q*.40),.12*fluffy*(1-q*.38),.135*fluffy*(1-q*.40),'tail-ring');}
 }
 const cap=group(head,0,.24,-.02);
 if(species==='mushroom'||species==='owl'||species==='deer')cap.visible=false;
 else if(species==='dwarf'){box(cap,wood,0,.02,.02,.42,.10,.29,'smith-cap');box(cap,gold,0,.03,.183,.11,.09,.025,'smith-badge');}
 else if(species==='boar'){box(cap,wood,0,0,.01,.37,.065,.25,'heat-band');box(cap,gold,0,0,.145,.08,.065,.02);}
 else if(species==='rabbit'||species==='otter'){cap.visible=false;}
 else{ell(cap,cream,0,.045,0,.16,.075,.125,'small-chef-cap');box(cap,coat,0,.005,.11,.25,.055,.035);}
 let heading=0;
 return {root,rig:{body,head,arms,elbows,grips,armLengths:[p.arm[0],Math.hypot(p.arm[1],.015)],speciesProfile:p},update(t,s){const aim={front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2}[s.facing]??0;heading+=Math.atan2(Math.sin(aim-heading),Math.cos(aim-heading))*.18;root.rotation.y=heading;const a=s.moving?Math.sin(t*p.gait):0;body.position.y=s.moving?Math.abs(a)*p.bob:Math.sin(t*2.1)*.008;body.rotation.z=a*.035;body.rotation.x=s.moving?p.lean:0;head.rotation.z=-a*.025;head.rotation.x=s.working?.10:0;tail.rotation.y=Math.sin(t*(s.moving?7:2))*.16;for(let i=0;i<2;i++){const k=i?1:-1;legs[i].rotation.x=k*a*.47;arms[i].rotation.x=-k*a*.34;arms[i].rotation.z=k*(species==='rabbit'?.065:.11);}}};
}
