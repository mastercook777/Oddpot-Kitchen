// Living Days: species-specific bodies built on the existing service rig contract.
// No gameplay state is changed here. Coordinates retain the original hand targets.
import {makeBodyTurn,makeFootwork,makeExpression,chefEmotion} from './three_character_form.js?v=art29';
export const LD_CREW_SPECIES=Object.freeze({helper:'raccoon',waiter:'rabbit',helper2:'boar'});
export function ldCrewSpecies(state,kind){if(!state?.cb3Trial||state.activeWorld==='cloud'||!LD_CREW_SPECIES[kind])return null;const id=state.crew?.[kind]?.ldId;return ['raccoon','rabbit','boar','otter','mushroom','owl','red_panda','dwarf','deer'].includes(id)?id:LD_CREW_SPECIES[kind];}
// Shoulder, torso, pelvis, head and limb proportions are species-specific,
// not an overall scale transform. All measurements in rig-local units.
export const LD_BODY=Object.freeze({
 rabbit:{shoulder:.145,shoulderY:.66,torso:[.145,.235,.155],hip:.19,leg:.34,legW:.065,arm:.115,fore:.10,paw:.050,headY:.91,head:[.205,.245,.205],gait:[15,.105,.34,.10],apron:.19},
 otter:{shoulder:.165,shoulderY:.71,torso:[.225,.355,.20],hip:.13,leg:.25,legW:.081,arm:.13,fore:.105,paw:.067,headY:1.01,head:[.225,.22,.235],gait:[8,.018,.24,.065],apron:.27},
 raccoon:{shoulder:.19,shoulderY:.65,torso:[.19,.255,.18],hip:.11,leg:.29,legW:.075,arm:.145,fore:.115,paw:.063,headY:.88,head:[.265,.21,.21],gait:[12,.035,.48,.13],apron:.26},
 red_panda:{shoulder:.205,shoulderY:.65,torso:[.285,.28,.255],hip:.145,leg:.24,legW:.105,arm:.115,fore:.10,paw:.086,headY:.91,head:[.335,.235,.235],gait:[7.5,.025,.32,.035],apron:.30},
 boar:{shoulder:.29,shoulderY:.72,torso:[.32,.28,.28],hip:.17,leg:.30,legW:.12,arm:.165,fore:.12,paw:.098,headY:.99,head:[.35,.255,.30],gait:[7,.015,.26,.10],apron:.37},
 dwarf:{shoulder:.29,shoulderY:.74,torso:[.28,.26,.20],hip:.145,leg:.31,legW:.102,arm:.155,fore:.125,paw:.085,headY:1.01,head:[.25,.245,.22],gait:[8.5,.020,.34,.045],apron:.36},
 owl:{shoulder:.19,shoulderY:.65,torso:[.28,.34,.24],hip:.10,leg:.22,legW:.035,arm:.12,fore:.10,paw:.055,headY:.96,head:[.32,.25,.24],gait:[10,.012,.30,.015],apron:.25},
 mushroom:{shoulder:.13,shoulderY:.60,torso:[.145,.27,.14],hip:.075,leg:.22,legW:.063,arm:.10,fore:.085,paw:.05,headY:.84,head:[.19,.20,.19],gait:[9,.04,.31,.025],apron:.16},
 deer:{shoulder:.15,shoulderY:.77,torso:[.15,.30,.17],hip:.10,leg:.41,legW:.052,arm:.145,fore:.125,paw:.048,headY:1.07,head:[.195,.235,.205],gait:[10,.025,.47,.025],apron:.19}
});
export function makeLivingCrew(T,rounded,species){
 const appraiser=species==='appraiser';if(appraiser)species='owl';
 const root=new T.Group(),body=new T.Group();root.add(body);root.name=appraiser?'hearth-appraiser':'ld-crew-'+species;
 const palettes={raccoon:['#a17a5a','#482b24','#fff2d5','#6b783a'],rabbit:['#e5ae70','#88543c','#fff1d2','#657740'],boar:['#ba8454','#714637','#f3c99e','#a05538'],red_panda:['#b95c32','#332e2e','#fff0d6','#587c58'],otter:['#865b44','#513e36','#e7c5a0','#54818a'],mushroom:['#e6ccaa','#77494d','#fff2d2','#789260'],owl:['#806b52','#4c4038','#eedbc0','#4d6882'],dwarf:['#d9a77c','#7a432d','#e6c8a5','#965b39'],deer:['#b98f63','#614d3c','#ebd6b2','#65835b']};
 const [furColor,darkColor,creamColor,coatColor]=palettes[species]||palettes.raccoon;
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.83});
 const fur=mat(furColor),dark=mat(darkColor),cream=mat(creamColor),coat=mat(coatColor),ink=mat('#29282a'),gold=mat('#c8a567'),wood=mat('#79543c'),pink=mat('#b77871');
 const sphere=new T.SphereGeometry(1,18,12),detail=new T.SphereGeometry(1,12,8);
 function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
 function mesh(p,g,m,x,y,z,name){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;o.name=name||'';p.add(o);return o;}
 function ell(p,m,x,y,z,sx,sy,sz,name){const o=mesh(p,Math.max(sx,sy,sz)>.119?sphere:detail,m,x,y,z,name);o.scale.set(sx,sy,sz);return o;}
 function box(p,m,x,y,z,w,h,d,name){return mesh(p,rounded(w,h,d,.04),m,x,y,z,name);}
 const p=LD_BODY[species]||LD_BODY.raccoon,[tw,th,td]=p.torso;
 const featured=species==='raccoon'||species==='boar',iris=featured?mat('#4f3023'):ink,stitch=featured?mat('#d6b78b'):cream;
 let lips;
 function smile(parent,z,y,width){
  if(!T.BufferGeometry)return;
  const lip=mesh(parent,new T.BufferGeometry(),ink,0,0,0,'friendly-smile');
  lips={mesh:lip,width,y:y-.011,z:x=>z+.009-.008*(x/width)**2};
 }
 const cy=p.leg+th*.67,head=group(body,0,p.headY,0);
 // Rounded animal bodies, no squared human shoulder pads.
 ell(body,fur,0,cy,0,tw,th,td,'crew-torso');
 if(species==='rabbit'){ell(body,fur,0,p.leg+.06,-.04,.221,.181,.196,'rabbit-haunch');ell(body,cream,0,cy+.055,.115,.133,.176,.062,'rabbit-chest');}
 if(species==='rabbit'||species==='raccoon'){
  ell(body,coat,0,cy-.105,0,tw*1.30,th*.64,td*1.24,'apron-hem');
  for(const k of [-1,1])ell(body,gold,k*p.apron*.32,cy+th*.29,td*.86+.028,.023,.023,.011,'brass-button');
 }
 if(species==='otter')ell(body,cream,0,cy+.015,td*.72,.145,.28,.07,'otter-throat');
 if(species==='red_panda')ell(body,dark,0,cy-.025,.05,tw*.94,th*.78,td*.90,'panda-dark-belly');
 if(species==='owl')ell(body,cream,0,cy,.14,.20,.255,.13,'owl-feather-bib');
 if(species==='boar'||species==='dwarf')ell(body,coat,0,cy+.035,0,tw*.99,th*.88,td*.98,'work-vest');
 // Aprons follow the body surface and stop short of the shoulder.
 ell(body,coat,0,cy-.045,td*.86,p.apron*.54,th*.69,.079,'apron');
 box(body,cream,0,cy-.09,td+.057,p.apron*.65,th*.31,.026,'apron-pocket');
 for(const k of [-1,1]){
  const strap=ell(body,species==='boar'?dark:coat,k*p.apron*.32,cy+th*.48,td*.76,featured?.033:.023,th*.37,.025,'apron-strap');strap.rotation.z=k*.13;
  if(species==='boar')box(body,gold,k*p.apron*.32,cy+th*.22,td*.91,.057,.061,.021,'apron-buckle');
 }
 if(featured){
  for(let i=0;i<7;i++)box(body,stitch,(i-3)*p.apron*.10,cy+th*.24,td*.92+.050,.017,.008,.007,'apron-stitch');
  for(let i=0;i<5;i++)box(body,stitch,(i-2)*p.apron*.105,cy-.09-th*.13,td+.074,.014,.006,.006,'pocket-stitch');
 }
 const legs=[],arms=[],elbows=[],grips=[];
 for(const k of [-1,1]){
  const leg=group(root,k*p.hip,p.leg,0);legs.push(leg);
  ell(leg,['rabbit','otter','deer'].includes(species)?fur:dark,0,-p.leg*.406,0,p.legW,p.leg*.518,p.legW*1.08);
  if(species==='rabbit')ell(leg,fur,0,-p.leg*.38,-.035,.106,.15,.125,'hind-leg');
  ell(leg,species==='rabbit'?cream:dark,0,-p.leg+.045,.05,p.legW*1.22,.045,species==='rabbit'?.16:species==='deer'?.08:p.legW*1.35,'paw');
  const arm=group(body,k*p.shoulder,p.shoulderY,0);arms.push(arm);
  ell(arm,species==='red_panda'?dark:fur,0,-p.arm*.47,0,p.paw*.94,p.arm*.675,p.paw*.94,species==='owl'?'wing':'upper-limb');
  if(species==='owl')ell(arm,dark,k*.02,-p.arm*.60,-.05,.085,.15,.06,'wing-feathers');
  const elbow=group(arm,0,-p.arm,0);elbows.push(elbow);
  ell(elbow,species==='red_panda'?dark:fur,0,-p.fore*.42,0,p.paw*.90,p.fore*.645,p.paw*.91,'forelimb');
  const wrist=group(elbow,0,-p.fore,.015);grips.push(wrist);
  ell(wrist,species==='rabbit'?cream:dark,0,0,0,p.paw,p.paw*.96,p.paw*.89,'paw');
  if(featured){ell(wrist,dark,-k*p.paw*.65,.006,.018,p.paw*.42,p.paw*.59,p.paw*.48,'grip-thumb');if(species==='boar')ell(elbow,wood,0,-p.fore*.78,0,p.paw*.87,.028,p.paw*.85,'leather-cuff');}
 }
 const [hw,hh,hd]=p.head,eyes=[],ears=[],patches=[];
 ell(head,fur,0,0,0,hw,hh,hd,'species-head');
 for(const k of [-1,1]){
  if(species==='mushroom'||species==='owl'||species==='dwarf'){
   if(species==='owl'){ell(head,cream,k*.13,.015,.19,.136,.142,.077,'owl-eye-disc');const tuft=ell(head,dark,k*.20,.20,-.035,.068,.118,.052,'feather-tuft');tuft.rotation.z=-k*.35;}
   if(species==='dwarf')ell(head,fur,k*.26,-.035,.015,.065,.09,.06,'dwarf-ear');
  }else if(species==='deer'){
   ell(head,fur,k*.26,.13,0,.13,.075,.065,'deer-ear').rotation.z=k*.4;
   const antler=group(head,k*.13,.21,-.04);antler.rotation.z=-k*.22;ell(antler,dark,0,.15,0,.035,.20,.039,'antler');ell(antler,dark,k*.065,.17,0,.035,.11,.034).rotation.z=-k*.65;ell(antler,coat,k*.08,.245,.015,.075,.036,.045,'antler-leaf');
  }else if(species==='rabbit'){
   const ear=group(head,k*.10,.186,-.025);
   ears.push({ear,k,rest:-k*(k<0?.31:.164)});
   ell(ear,fur,0,.225,0,.095,.29,.069,'rabbit-ear');
   ell(ear,pink,0,.235,.051,.065,.226,.024);
   ell(ear,cream,k*.019,.103,.05,.031,.088,.031).rotation.z=-k*.32;
  }else if(species==='boar'){
   const ear=ell(head,fur,k*.25,.19,-.01,.115,.155,.07,'boar-ear');ear.rotation.z=-k*.46;ell(head,pink,k*.25,.19,.045,.058,.095,.025);
  }else if(species==='otter'){
   ell(head,fur,k*.205,.11,-.045,.060,.065,.053,'otter-ear');ell(head,dark,k*.205,.11,.003,.033,.037,.02);
   ell(head,cream,k*.085,-.07,.197,.115,.11,.085,'otter-muzzle');
  }else{
   const ear=group(head,k*.205,.139,-.025);
   ears.push({ear,k,rest:-k*.48});
   ell(ear,dark,0,.039,0,.101,.138,.085,'round-ear');
   ell(ear,cream,0,.044,.071,.066,.087,.025);
   ell(head,cream,k*.15,-.06,.17,.132,.10,.093,'cheek-mark');
   if(species==='raccoon'){
    const patch=ell(head,cream,k*.135,.074,.186,.139,.096,.064,'cream-brow');
    patch.rotation.z=-k*.18;patches.push({patch,k});
    ell(head,dark,k*.135,.025,.210,.137,.086,.061,'eye-mask').rotation.z=-k*.23;
   }
   else ell(head,cream,k*.14,.115,.177,.094,.058,.047,'white-brow');
  }
  const ex=species==='raccoon'?.10:hw*.42,ez=species==='raccoon'?.268:species==='boar'?.277:species==='rabbit'?.212:hd*.94,ey=species==='rabbit'?.027:featured?.047:.035;
  const ew=featured||species==='rabbit'?.035:.027,eh=featured||species==='rabbit'?.054:.041;
  const lid=group(head,k*ex,ey,ez);
  const eye=ell(lid,featured?iris:ink,0,0,0,ew,eh,.020,'eye');
  const pupil=featured?ell(lid,ink,0,.009,.014,ew*.72,eh*.73,.012,'pupil'):null;
  const glint=ell(lid,cream,-.009,.018,featured?.025:.016,.009,.011,.005,'eye-glint');
  const e={eye,pupil,glint,k};
  if(species==='boar'){
   e.brow=ell(head,dark,k*ex,ey+.078,ez-.027,.057,.019,.023,'brow');
   e.brow.rotation.z=k*.24;
  }
  eyes.push(e);
 }
 if(species==='mushroom'){
  ell(head,mat('#a64f4f'),0,.25,-.025,.39,.15,.34,'mushroom-cap');for(let i=0;i<6;i++){const q=i*Math.PI/3;ell(head,cream,Math.cos(q)*.25,.33,Math.sin(q)*.23,.055,.026,.055,'cap-speckle');}
 }else if(species==='owl'){
  ell(head,gold,0,-.065,.27,.048,.057,.062,'beak');
 }else if(species==='dwarf'){
  for(let i=0;i<5;i++)ell(head,dark,(i-2)*.064,-.155-Math.max(0,2-Math.abs(i-2))*.025,.20,.07,.13,.076,'beard-lock');ell(head,fur,0,-.04,.27,.065,.05,.05,'nose');
 }else if(species==='boar'){
  const mane=mat('#87432e');
  for(const k of [-1,1]){
   for(let i=0;i<3;i++){const tuft=ell(head,mane,k*(.225+i*.018),.09-i*.085,-.10,.117,.091,.126,'mane-side');tuft.rotation.z=-k*(.35+i*.12);}
   ell(head,cream,k*.22,-.086,.19,.116,.095,.083,'boar-cheek');
   ell(head,cream,k*.14,-.128,.277,.049,.080,.046,'tusk').rotation.z=-k*.36;
  }
  ell(head,pink,0,-.062,.278,.151,.101,.087,'snout');
  for(const k of [-1,1])ell(head,dark,k*.058,-.059,.357,.023,.030,.009,'nostril');
  smile(head,.327,-.152,.063);
  for(let i=0;i<4;i++){const lock=ell(head,mane,(i-1.5)*.071,.245+(i===1?.035:0),-.015,.081,.125,.106,'mane');lock.rotation.z=(i-1.5)*-.29;}
  ell(head,mane,-.040,.165,.226,.071,.110,.046,'front-mane').rotation.z=-.38;
  ell(head,mane,0,-.224,.166,.095,.048,.052,'chin-tuft');
 }else if(species==='rabbit'){
  for(const k of [-1,1]){
   ell(head,cream,k*.088,.027,.156,.075,.117,.055,'rabbit-eye-mark');
   ell(head,cream,k*.088,-.089,.147,.144,.128,.097,'rabbit-cheek');
   ell(head,pink,k*.145,-.067,.236,.034,.017,.008,'blush').rotation.y=k*.42;
   ell(head,cream,k*.044,-.068,.216,.058,.045,.036);
   const brow=ell(head,dark,k*.088,.14,.171,.035,.009,.011);
   brow.rotation.z=-k*.22;eyes[k<0?0:1].brow=brow;
  }
  ell(head,fur,-.021,.187,.118,.062,.094,.062,'rabbit-fringe').rotation.z=.47;
  smile(head,.244,-.078,.051);
  ell(head,pink,0,-.045,.25,.034,.023,.021,'rabbit-nose');box(head,cream,0,-.115,.238,.043,.045,.017,'rabbit-incisors');
 }else if(species==='otter'){
  ell(head,dark,0,-.035,.277,.064,.034,.030,'otter-nose');
  for(const k of [-1,1])for(let i=0;i<3;i++){ell(head,dark,k*(.065+i*.024),-.065-i%2*.028,.278-i*.008,.008,.008,.006,'whisker-dot');const whisker=ell(head,cream,k*.16,-.105+i*.027,.24,.095,.007,.008,'whisker');whisker.rotation.z=k*(i-1)*.15;}
 }else if(species==='raccoon'){
  ell(head,cream,0,-.096,.225,.182,.100,.105,'raccoon-tapered-snout');
  ell(head,ink,0,-.040,.333,.043,.029,.027,'nose');
  smile(head,.334,-.117,.055);
  ell(head,cream,-.025,.163,.168,.065,.055,.045,'forehead-tuft').rotation.z=-.43;
 }else if(species==='red_panda'){
  for(const k of [-1,1])ell(head,cream,k*.16,-.075,.18,.15,.115,.08,'panda-cheek');
  ell(head,cream,0,-.095,.23,.115,.077,.067,'muzzle');ell(head,ink,0,-.06,.29,.04,.028,.025,'nose');
 }else{
  ell(head,cream,0,-.094,hd*.87,.105,.075,.075,'muzzle');ell(head,ink,0,-.052,hd+.055,.04,.029,.027,'nose');
 }
 const tail=group(body,0,p.leg+.07,-td*.85);
 if(species==='mushroom'||species==='dwarf')tail.visible=false;
 else if(species==='owl'){for(const k of [-1,0,1])ell(tail,dark,k*.065,0,-.09,.06,.075,.17,'tail-feather');}
 else if(species==='deer')ell(tail,cream,0,.03,-.06,.08,.10,.08,'deer-tail');
 else if(species==='otter'){for(let i=0;i<5;i++)ell(tail,fur,.025*i,-.02*i,-.08*i,.10-i*.012,.09-i*.01,.13-i*.014,'otter-tail');}
 else if(species==='rabbit')ell(tail,cream,0,0,-.10,.10,.10,.11,'cotton-tail');
 else if(species==='boar'){for(let i=0;i<7;i++){const a=i*.65;ell(tail,fur,Math.sin(a)*.065,Math.cos(a)*.065,-.09-i*.013,.033,.033,.033,'curled-tail');}}
 else{
  tail.rotation.z=-.42;
  const fat=species==='red_panda'?1.45:1;for(let i=0;i<7;i++){const q=i/6;ell(tail,i%2?dark:fur,.035*i,.035*i,-.075*i*fat,.125*fat*(1-q*.48),.12*fat*(1-q*.45),.145*fat*(1-q*.42),'tail-ring');}
 }
 const cap=group(head,0,.24,-.02);
 if(species==='mushroom'||species==='owl'||species==='deer')cap.visible=false;
 else if(species==='dwarf'){box(cap,wood,0,.02,.02,.42,.10,.29,'smith-cap');box(cap,gold,0,.03,.183,.11,.09,.025,'smith-badge');}
 else if(species==='boar'){box(cap,wood,0,0,.01,.37,.065,.25,'heat-band');box(cap,gold,0,0,.145,.08,.065,.02);}
 else if(species==='rabbit'||species==='otter'||species==='red_panda'){cap.visible=false;}
 else{ell(cap,cream,0,.055,0,.16,.09,.125,'small-chef-cap');if(species==='raccoon'){for(const k of [-1,0,1])ell(cap,cream,k*.079,.10+(k===0?.028:0),-.005,.085,.092,.105,'cap-fold');}box(cap,coat,0,.005,.11,.25,.055,.035);}
 if(appraiser){
  const robe=mat('#394b3c'),lapel=mat('#677451'),paper=mat('#e7d4aa');
  body.traverse(o=>{if(/^apron/.test(o.name))o.visible=false;});
  ell(body,robe,0,cy-.015,0,tw*1.04,th*1.02,td*1.03,'appraiser-longcoat');
  for(const k of [-1,1]){
   box(body,lapel,k*.10,cy+.09,td*.92,.12,.32,.05,'appraiser-lapel').rotation.z=k*.24;
   const ring=mesh(head,new T.TorusGeometry(.103,.013,8,26),gold,k*.13,.015,.263,'appraiser-spectacles');ring.scale.y=.90;
  }
  box(head,gold,0,.015,.267,.066,.014,.018,'appraiser-spectacle-bridge');
  ell(body,gold,.14,cy+.105,td+.049,.045,.045,.016,'appraiser-badge');
  box(body,wood,-.23,cy-.02,td+.055,.15,.22,.062,'appraiser-ledger').rotation.z=-.16;
  box(body,paper,-.23,cy-.02,td+.094,.125,.19,.015,'appraiser-pages').rotation.z=-.16;
  for(let i=0;i<4;i++)box(body,dark,-.23,cy+.04-i*.04,td+.105,.085,.008,.008,'appraiser-notes');
 }
 const expression=makeExpression(T,root,eyes,lips,!['rabbit','raccoon','boar','red_panda'].includes(species));
 expression();
 const turn=makeBodyTurn();
 const walk=makeFootwork(root,legs,{
  hip:p.hip,ankle:p.leg-.045,toe:.05,radius:.045,
  depth:species==='rabbit'?.16:species==='deer'?.08:p.legW*1.35,
  stride:Math.min(.342,p.leg*(species==='boar'?1.10:.91)),
  clearance:species==='rabbit'?.089:.046
 });
 return {root,rig:{body,head,arms,elbows,grips,legs,ldProfile:p},update(t,s){
 const floor=s.hearth&&s.id!=null&&!s.gait?walk(t,s):null;
 if(!floor)root.rotation.y=turn(t,s);
 const lead=floor?.lead??0,weight=floor?.weight??(s.moving?1:0);

 const [speed,bob,swing,lean]=p.gait,gait=species==='boar'?s.gait:null,a=floor?.swing??(s.moving?(gait?Math.sin(gait.phase)*gait.amplitude:Math.sin(t*speed)):0);
 // Ear drag trails the hop. Blink the whole eye, including pupil and
 // highlight, instead of leaving bright dots over closed lids.
 const phase=p.headY*11+species.length,cycle=((t+phase)%4.71+4.71)%4.71;
 const shut=s.calm?0:Math.max(0,1-Math.abs(cycle-2.6)*10);
 const mood=chefEmotion(s);
 expression(mood,shut>.34);
 if(species==='raccoon'){
  // The dark mask needs a light crease when the lids close.
  iris.color.set?.(mood==='joy'||mood==='taste'?'#e8b784':'#4f3023');
  for(const {patch,k} of patches)patch.rotation.z=k*(mood==='sad'?-.44:mood==='cross'?.26:-.18);
 }
 const alert=mood==='sad'?-.66:mood==='cross'?-.29:mood==='eager'?.24:mood==='joy'?.39:0;
 for(const {ear,k,rest} of ears){
  const attention=s.calm?0:Math.max(0,Math.sin(t*1.56+phase+k))**12;
  ear.rotation.z=rest+k*(attention*.166+(s.calm?0:.026*a)+alert*.58)+.12*lead;
  ear.rotation.x=s.calm?-.06:-.06-.089*attention+
   weight*(-.13+.135*Math.sin((floor?.phase??t*speed)-.8+k*.17));
 }
 const hop=s.calm?0:weight?
  (floor?a*a:Math.abs(a))*(gait?.020:bob):Math.sin(t*2.1)*.006;
 body.position.y=hop;
 body.rotation.y=.18*lead;
 body.rotation.z=s.calm?0:(floor?.sway??a)*(species==='otter'?.065:.025)-.056*lead;
 body.rotation.x=s.calm?0:weight*lean;
 head.rotation.y=.56*lead;
 head.rotation.z=s.calm?0:-a*.025;head.rotation.x=s.working?.10:0;
 tail.rotation.y=s.calm?0:Math.sin(floor&&weight?floor.phase-.9:t*(s.moving?speed*.5:2))*
  (species==='red_panda'?.26:.12)-.36*lead;
 for(let i=0;i<2;i++){
  const k=i?1:-1;
  if(!floor){
   legs[i].position.y=p.leg+(gait?Math.max(0,k*a)*.048:hop);
   legs[i].position.z=gait?-k*a*.075:0;
   legs[i].rotation.x=(species==='rabbit'?a:k*a)*(gait?.32:swing);
  }
  arms[i].rotation.x=-k*a*.31;arms[i].rotation.z=k*.07;
  if(gait){elbows[i].rotation.set(0,0,0);grips[i].rotation.set(0,0,0);}
 }
 }};
}
