// Living Days: species-specific bodies built on the existing service rig contract.
// No gameplay state is changed here. Coordinates retain the original hand targets.
export const LD_CREW_SPECIES=Object.freeze({helper:'raccoon',waiter:'rabbit',helper2:'boar'});
export function ldCrewSpecies(state,kind){if(!state?.cb3Trial||state.activeWorld==='cloud'||!LD_CREW_SPECIES[kind])return null;const id=state.crew?.[kind]?.ldId;return ['raccoon','rabbit','boar','otter','mushroom','owl','red_panda','dwarf','deer'].includes(id)?id:LD_CREW_SPECIES[kind];}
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
 const wide=['boar','dwarf','otter'].includes(species)?1.18:['rabbit','deer'].includes(species)?.82:1;
 ell(body,coat,0,.51,0,.27*wide,.27,.22,'crew-torso');
 box(body,cream,0,.49,.205,.31*wide,.31,.045,'apron');
 box(body,coat,0,.45,.236,.16,.105,.025,'apron-pocket');
 for(const k of [-1,1])box(body,cream,k*.105,.704,.17,.04,.14,.032).rotation.z=k*.12;
 ell(body,gold,0,.73,.218,.035,.032,.019,'neck-clasp');
 const legs=[],arms=[],elbows=[],grips=[];
 for(const k of [-1,1]){
  const leg=group(root,k*.125,.36,0);legs.push(leg);ell(leg,dark,0,-.12,0,.095*wide,.15,.10);ell(leg,dark,0,-.265,.045,.115*wide,.09,.15,'paw');
  const arm=group(body,k*.265,.685,0);arms.push(arm);ell(arm,coat,0,-.075,0,.105,.125,.10);
  const elbow=group(arm,0,-.15,0);elbows.push(elbow);ell(elbow,fur,0,-.035,0,.093,.085,.092);
  const wrist=group(elbow,0,-.125,.015);grips.push(wrist);ell(wrist,dark,0,0,0,.087,.095,.084,'paw');
 }
 const head=group(body,0,.96,0);
 const w=species==='boar'?.33:species==='rabbit'?.24:.30;
 ell(head,fur,0,0,0,w,.255,.24,'species-head');
 for(const k of [-1,1]){
  if(species==='mushroom'||species==='owl'||species==='dwarf'){
   if(species==='owl'){ell(head,cream,k*.13,.015,.19,.136,.142,.077,'owl-eye-disc');const tuft=ell(head,dark,k*.20,.20,-.035,.068,.118,.052,'feather-tuft');tuft.rotation.z=-k*.35;}
   if(species==='dwarf')ell(head,fur,k*.26,-.035,.015,.065,.09,.06,'dwarf-ear');
  }else if(species==='deer'){
   ell(head,fur,k*.26,.13,0,.13,.075,.065,'deer-ear').rotation.z=k*.4;
   const antler=group(head,k*.13,.21,-.04);antler.rotation.z=-k*.22;ell(antler,dark,0,.15,0,.035,.20,.039,'antler');ell(antler,dark,k*.065,.17,0,.035,.11,.034).rotation.z=-k*.65;ell(antler,coat,k*.08,.245,.015,.075,.036,.045,'antler-leaf');
  }else if(species==='rabbit'){
   const ear=group(head,k*.14,.21,-.025);ear.rotation.z=-k*.16;ell(ear,fur,0,.19,0,.085,.25,.071,'rabbit-ear');ell(ear,pink,0,.19,.056,.043,.18,.025);
  }else if(species==='boar'){
   const ear=ell(head,fur,k*.25,.19,-.01,.115,.155,.07,'boar-ear');ear.rotation.z=-k*.46;ell(head,pink,k*.25,.19,.045,.058,.095,.025);
  }else{
   ell(head,dark,k*.235,.19,-.025,.103,.105,.085,'round-ear');ell(head,cream,k*.235,.19,.046,.066,.067,.025);
   ell(head,cream,k*.15,-.06,.17,.132,.10,.093,'cheek-mark');
   if(species==='raccoon')ell(head,dark,k*.135,.034,.20,.12,.075,.063,'eye-mask').rotation.z=k*.12;
   else ell(head,cream,k*.14,.115,.177,.094,.058,.047,'white-brow');
  }
  ell(head,ink,k*.105,.026,.237,.027,.041,.019,'eye');
  ell(head,cream,k*.105-.008,.039,.253,.008,.009,.005);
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
 }else{
  ell(head,cream,0,-.094,.205,.122,.075,.075,'muzzle');ell(head,ink,0,-.052,.269,.045,.031,.031,'nose');
 }
 const tail=group(body,0,.39,-.20);
 if(species==='mushroom'||species==='dwarf')tail.visible=false;
 else if(species==='owl'){for(const k of [-1,0,1])ell(tail,dark,k*.065,0,-.09,.06,.075,.17,'tail-feather');}
 else if(species==='deer')ell(tail,cream,0,.03,-.06,.08,.10,.08,'deer-tail');
 else if(species==='otter'){for(let i=0;i<5;i++)ell(tail,fur,.025*i,-.02*i,-.08*i,.10-i*.012,.09-i*.01,.13-i*.014,'otter-tail');}
 else if(species==='rabbit')ell(tail,cream,0,0,-.10,.10,.10,.11,'cotton-tail');
 else if(species==='boar'){for(let i=0;i<7;i++){const a=i*.65;ell(tail,fur,Math.sin(a)*.065,Math.cos(a)*.065,-.09-i*.013,.033,.033,.033,'curled-tail');}}
 else{
  tail.rotation.z=-.42;
  for(let i=0;i<7;i++){const q=i/6;ell(tail,i%2?dark:fur,.035*i,.055*i,-.085*i,.125*(1-q*.48),.12*(1-q*.45),.145*(1-q*.42),'tail-ring');}
 }
 const cap=group(head,0,.24,-.02);
 if(species==='mushroom'||species==='owl'||species==='deer')cap.visible=false;
 else if(species==='dwarf'){box(cap,wood,0,.02,.02,.42,.10,.29,'smith-cap');box(cap,gold,0,.03,.183,.11,.09,.025,'smith-badge');}
 else if(species==='boar'){box(cap,wood,0,0,.01,.37,.065,.25,'heat-band');box(cap,gold,0,0,.145,.08,.065,.02);}
 else if(species==='rabbit'){box(cap,coat,0,-.09,.05,.16,.065,.17,'service-cap');}
 else{ell(cap,cream,0,.045,0,.16,.075,.125,'small-chef-cap');box(cap,coat,0,.005,.11,.25,.055,.035);}
 let heading=0;
 return {root,rig:{body,head,arms,elbows,grips},update(t,s){const aim={front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2}[s.facing]??0;heading+=Math.atan2(Math.sin(aim-heading),Math.cos(aim-heading))*.18;root.rotation.y=heading;const a=s.moving?Math.sin(t*(species==='rabbit'?13:10)):0;body.position.y=s.moving?Math.abs(a)*(species==='rabbit'?.06:.035):Math.sin(t*2.1)*.008;body.rotation.z=a*.035;body.rotation.x=s.moving?.06:0;head.rotation.z=-a*.025;head.rotation.x=s.working?.10:0;tail.rotation.y=Math.sin(t*(s.moving?7:2))*.16;for(let i=0;i<2;i++){const k=i?1:-1;legs[i].rotation.x=k*a*.47;arms[i].rotation.x=-k*a*.34;arms[i].rotation.z=k*.19;}}};
}
