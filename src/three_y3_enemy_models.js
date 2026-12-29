// Shared field enemy geometry: combat and read-only departure preview.
export function createFieldEnemyModel(T,actors,e,{group,ball,cyl,box,branch},{basalt,basaltLight,red,ember,sulfur,ink,purple,cream,barkLight,gold,bark,stone2,moss,copper,green,blue}){const p=group(actors),body=group(p),kind=e.kind,limbs=[],wings=[];let skull=null;
  // Sweep oval sections through the actual contour. A whole fan of feathers
  // (or both horns) shares one mesh, one material and the actor's hit flash.
  const ownedGeos=[];
  function crest(parent,name,paths,axis=[1,0,0]){
   const xyz=[],colors=[],indices=[],ref=new T.Vector3(...axis),n=8;
   for(const path of paths){
    const line=path.map(([x,y,z])=>new T.Vector3(x,y,z));
    for(let i=0;i<path.length;i++){
     const tangent=line[Math.min(i+1,line.length-1)].clone().sub(line[Math.max(0,i-1)]).normalize();
     const across=new T.Vector3().crossVectors(ref,tangent).normalize(),along=new T.Vector3().crossVectors(tangent,across);
     const [,,,a,b,tint]=path[i],c=new T.Color(tint),start=xyz.length/3;
     for(let j=0;j<n;j++){
      const angle=j*Math.PI*2/n;
      const point=line[i].clone().addScaledVector(across,a*Math.cos(angle)).addScaledVector(along,b*Math.sin(angle));
      xyz.push(point.x,point.y,point.z);colors.push(c.r,c.g,c.b);
      if(i>0){const u=start+j,v=start+(j+1)%n;indices.push(u-n,v-n,u,u,v-n,v);}
     }
    }
   }
   const shape=new T.BufferGeometry();
   shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   shape.setIndex(indices);shape.computeVertexNormals();ownedGeos.push(shape);
   const m=new T.Mesh(shape,cream);m.name=name;m.castShadow=true;parent.add(m);
  }
  if(e.kind==='boss_ember'){ball(body,basalt,0,.48,0,.60,.48,.48);ball(body,red,0,.73,.27,.38,.35,.29);for(let j=0;j<7;j++){const a=j*.9;const spike=cyl(body,j%2?ember:sulfur,Math.cos(a)*.33,1.04+Math.abs(Math.sin(a))*.12,Math.sin(a)*.29,0,.12,.46,5);spike.rotation.z=Math.cos(a)*.32;}for(const k of [-1,1]){const arm=group(body,k*.54,.45,0);ball(arm,basaltLight,0,-.08,0,.22,.30,.20);ball(arm,ember,0,-.24,.13,.16,.13,.15);limbs.push(arm);ball(body,ink,k*.15,.77,.53,.055,.07,.025);ball(body,sulfur,k*.15,.79,.55,.025,.03,.015);}for(let j=0;j<4;j++)box(body,ember,(j-1.5)*.17,.40,.43,.065,.19,.035);}
  else if(kind==='boss_gust'){
   const ray=!!e.cloudCrown,back=ray?'#246083':'#7662ab',tip=ray?'#70ddc9':'#ffc66e';
   ball(body,cream,0,.49,.08,.405,.19,.44);
   ball(body,ray?blue:purple,0,.60,0,.445,.225,.53);
   for(const sign of [-1,1]){
    const wing=group(body,.29*sign,.61,.04);
    wings.push(wing);
    const rows=[];
    for(let i=0;i<(ray?5:4);i++){
     const length=(ray?1.18:.93)-i*.091;
     const z=.31-i*.149;
     rows.push([[0,0,z,.16,.09,back],[sign*.32,.04,z-.1,.19,.089,back],
      [sign*length*.68,.106,z-.18,.143,.061,i%2?tip:back],
      [sign*length*.88,.177,z-.22,.110,.052,i%2?back:tip],
      [sign*length,.24-i*.025,z-.23,.002,.001,tip]]);
    }
    crest(wing,'wind-feathers',rows,[0,1,0]);
    // The ray carries a dorsal constellation. The smaller king has russet
    // plumes sweeping over his cheeks and a split swallowtail.
    const crown=ray?'#1b6388':'#472952';
    const cape=ray?'#32c7c7':'#aa76ca';
    crest(body,'wind-mantle',[
     [[.07*sign,.724,.21,.107,.045,back],[.20*sign,.807,.105,.143,.071,cape],
      [.28*sign,.761,-.14,.112,.067,crown],[.32*sign,.744,-.31,.08,.043,tip],
      [.33*sign,.724,-.47,.004,.003,tip]],
     [[.08*sign,.632,-.26,.08,.04,back],[.24*sign,.66,-.46,.096,.051,cape],
      [.31*sign,.63,-.61,.088,.046,crown],[.31*sign,.68,-.82,.003,.002,tip]]
    ]);
    if(ray){
     for(let j=0;j<3;j++)ball(body,cream,sign*(.152+j*.058),.866-.022*j,.053-.11*j,.031,.026,.038);
    }else crest(body,'wind-tuft',[
     [[.24*sign,.639,.25,.08,.041,back],[.29*sign,.71,.29,.08,.063,'#ffd274'],
      [.43*sign,.89,.13,.09,.043,'#f8b133'],[.52*sign,.94,.033,.003,.004,tip]]
    ]);
    ball(body,cream,.19*sign,.646,.406,.093,.105,.077);
    ball(body,ink,.19*sign,.644,.46,.054,.068,.042);
    ball(body,cream,.19*sign+.011,.673,.499,.018,.019,.008);
    if(ray)crest(body,'cephalic-fin',[[[.27*sign,.56,.28,.065,.10,back],
     [.34*sign,.56,.53,.096,.078,back],[.28*sign,.65,.70,.086,.055,tip],[.22*sign,.71,.74,.001,.002,tip]]]);
    else{
     branch(body,[.14*sign,.70,.15],[.29*sign,.99,.26],.021,.034,copper);
     ball(body,gold,.29*sign,.99,.26,.049,.057,.05);
    }
   }
   if(ray){
    crest(body,'lamp-tail',[[[0,.56,-.25,.23,.14,back],[0,.51,-.63,.12,.105,back],
     [.09,.56,-.84,.046,.05,tip],[.21,.75,-1.08,.032,.025,tip],[.24,.86,-1.12,.002,.002,tip]]]);
    ball(body,gold,.245,.89,-1.12,.09,.117,.092);
    for(let i=-1;i<=1;i++)cyl(body,gold,i*.157,.86,.17,.013,.097,i?.25:.37,5).rotation.z=-i*.37;
   }else for(const sign of [-1,1])ball(body,gold,sign*.1,.51,-.55,.075,.044,.24).rotation.y=-sign*.18;
   ball(body,ink,0,.5,.495,.067,.015,.02);
  }
  else if(kind==='boss_spore'){
   ball(body,purple,0,.47,-.025,.46,.43,.42);
   ball(body,barkLight,0,.666,.284,.365,.237,.263);
   ball(body,barkLight,0,.874,-.055,.696,.083,.569);
   ball(body,purple,0,.977,-.065,.728,.261,.591).rotation.z=-.08;
   ball(body,purple,-.12,1.11,-.13,.42,.169,.353).rotation.z=-.12;
   ball(body,cream,-.22,1.267,-.18,.112,.025,.078).rotation.z=.075;
   ball(body,cream,.356,1.155,.107,.096,.025,.071).rotation.z=-.14;
   ball(body,cream,-.427,1.23,.06,.079,.023,.064).rotation.z=.22;
   ball(body,bark,0,.407,.379,.185,.193,.092);
   ball(body,gold,0,.409,.456,.108,.125,.064);
   ball(body,cream,-.019,.43,.508,.045,.066,.020);
   for(const k of [-1,1]){
    ball(body,bark,k*.305,.125,.187,.159,.125,.237).rotation.y=k*.22;
    ball(body,bark,k*.514,.515,.018,.205,.262,.282).rotation.z=k*.22;
    ball(body,moss,k*.57,.637,.103,.160,.107,.181).rotation.z=k*.22;
    ball(body,ink,k*.14,.726,.521,.066,.042,.034).rotation.z=k*.15;
   }
  }
  else if(e.isBoss){ball(body,purple,0,.46,0,.56,.46,.47);cyl(body,cream,0,.60,0,.21,.24,.60);ball(body,barkLight,0,.87,0,.73,.12,.66);ball(body,red,0,.99,0,.76,.27,.69);ball(body,purple,0,1.18,-.07,.34,.10,.30);for(let i=0;i<7;i++){let a=i*.90;ball(body,cream,Math.cos(a)*.49,1.15,Math.sin(a)*.45,.09,.025,.09);}for(const k of [-1,1]){ball(body,red,k*.57,.43,0,.18,.28,.20);ball(body,ink,k*.14,.70,.39,.06,.065,.035);}}
  else if(e.harborWild&&kind==='chicken'){
   ball(body,blue,0,.36,0,.24,.20,.31);
   ball(body,cream,0,.31,.09,.21,.15,.24);
   skull=group(body,0,.54,.16);
   ball(skull,blue,0,.03,.05,.18,.18,.17);
   branch(skull,[0,.02,.14],[0,-.034,.39],.018,.078,gold);
   for(const k of [-1,1]){
    ball(skull,ink,.083*k,.051,.193,.027,.035,.027);
    const wing=group(body,.12*k,.41,.01);wings.push(wing);
    crest(wing,'cloud-swallow',[-1,0,1].map(j=>[
     [0,0,.022*j,.042,.06,'#1b5257'],[.17*k,.07,.11*j-.044,.09,.063,'#2c7592'],
     [.32*k,.11,.14*j-.125,.08,.03,'#89cddd'],[.42*k,.18,.15*j-.23,.001,.001,'#f9d16c']
    ]),[0,1,0]);
    const foot=group(body,k*.096,.20,0);limbs.push(foot);
    poleFoot(foot);
   }
   function poleFoot(foot){
    cyl(foot,gold,0,-.08,0,.037,.03,.18);
    ball(foot,gold,0,-.158,.035,.052,.043,.09);
   }
   crest(body,'thunder-tail',[-1,1].map(k=>[
    [.03*k,.32,-.16,.069,.052,'#163249'],[.052*k,.4,-.31,.072,.029,'#438994'],
    [.14*k,.59,-.48,.04,.035,'#f5cf7c'],[.20*k,.69,-.52,.003,.003,'#91c8dd']
   ]));
  }
  else if(kind==='chicken'){
   ball(body,cream,0,.289,-.025,.27,.256,.29);
   skull=group(body,0,.416,.111);ball(skull,cream,0,.127,.08,.199,.19,.19);
   for(let j=0;j<3;j++)ball(skull,red,0,.293+j*.019,.17-j*.084,.065,.086,.075).rotation.x=-.36;
   ball(skull,red,0,.03,.229,.057,.085,.044);
   branch(skull,[0,.118,.217],[0,.078,.393],.009,.092,gold);
   crest(body,'grouse-fan',[-2,-1,0,1,2].map(j=>{
    const h=.78-.083*Math.abs(j);
    return [[j*.04,.31,-.14,.06,.05,'#71312b'],[j*.065,.4,-.27,.09,.069,'#ae3d27'],[j*.084,h-.15,-.38,.077,.085,'#da6125'],[j*.109,h-.058,-.49,.05,.064,'#ffb941'],[j*.115,h,-.587,.001,.001,'#fff6be']];
   }));
   for(const k of [-1,1]){
    const wing=group(body,k*.216,.37,0);
    ball(wing,cream,k*.056,-.053,0,.121,.144,.208);
    crest(wing,'grouse-flight',[-1,0,1].map(j=>[
     [.062*k,-.04,j*.048,.055,.044,'#e7b278'],[.117*k,-.13,j*.084-.05,.068,.037,'#fff3d7'],
     [.142*k,-.19,j*.098-.13,.051,.032,'#ffc661'],[.168*k,-.242,j*.11-.207,.001,.001,'#bd5723']
    ]));
    wings.push(wing);
    ball(skull,ink,k*.093,.16,.232,.036,.041,.026);
    const leg=group(body,k*.104,.192,0);limbs.push(leg);
    cyl(leg,gold,0,-.08,0,.044,.035,.165);
    ball(leg,gold,0,-.148,.035,.056,.045,.102);
   }
  }
  else if(kind==='boar'){
   // The internal legacy id is boar; the GDD/data identify Ironhorn Bison.
   ball(body,bark,0,.44,-.08,.37,.35,.52);ball(body,bark,0,.55,.14,.40,.43,.34);
   skull=group(body,0,.49,.38);ball(skull,barkLight,0,-.01,.02,.26,.27,.29);ball(skull,stone2,0,-.14,.23,.24,.135,.16);
   crest(skull,'ironhorn-sweep',[-1,1].map(k=>[
    [k*.128,.14,.018,.118,.122,'#432521'],[k*.273,.173,.008,.13,.129,'#593927'],
    [k*.328,.19,.003,.13,.123,'#d18a3d'],[k*.35,.196,.006,.137,.128,'#ffca73'],
    [k*.381,.202,.018,.105,.098,'#704942'],[k*.457,.238,.068,.089,.089,'#c0a78a'],
    [k*.516,.315,.136,.07,.072,'#edd6a3'],[k*.545,.418,.201,.048,.049,'#fff3c4'],
    [k*.528,.534,.268,.018,.018,'#fff5db'],[k*.503,.586,.297,.001,.001,'#fffbeb']
   ]),[0,0,1]);
   for(const k of [-1,1]){
    ball(skull,bark,k*.294,.082,-.091,.15,.084,.091).rotation.y=k*.5;
    ball(skull,ink,k*.14,.056,.249,.045,.042,.031);ball(skull,ink,k*.095,-.14,.36,.042,.025,.018);
    ball(skull,bark,k*.156,.122,.212,.132,.049,.074).rotation.z=k*.31;
    for(const zz of [-.37,.26]){const leg=group(body,k*.24,.33,zz);cyl(leg,bark,0,-.15,0,.09,.10,.30);box(leg,ink,0,-.275,.025,.19,.11,.22);limbs.push(leg);}
   }
   branch(body,[0,.47,-.56],[.08,.31,-.79],.035,.045,bark);ball(body,ink,.08,.26,-.81,.065,.10,.06);
   crest(body,'ironhorn-mane',[-2,-1,0,1,2].map(j=>{
    const h=1.069-Math.abs(j)*.073,c=j%2?'#73331d':'#af5826';
    return [[j*.076,.676,.307,.122,.104,'#3a211d'],[j*.11,h-.12,.161,.204,.122,c],
     [j*.123,h,.001,.115,.111,c],[j*.124,h-.019,-.161,.098,.086,'#da843a'],
     [j*.131,h-.033,-.366,.001,.001,'#72351e']];
   }));
  }
  else if(kind==='steam_crab'){ball(body,basaltLight,0,.26,0,.37,.24,.31);ball(body,copper,0,.43,-.04,.33,.16,.27);for(let j=0;j<3;j++){const a=(j-1)*.18;ball(body,sulfur,a,.53,0,.045,.045,.065);}for(const k of [-1,1]){for(let j=0;j<3;j++){const leg=group(body,k*.25,.20,-.18+j*.18);branch(leg,[0,0,0],[k*.19,-.05,0],.045,.06,copper);branch(leg,[k*.19,-.05,0],[k*.25,-.17,.05],.025,.045,basalt);limbs.push(leg);}const claw=group(body,k*.31,.29,.24);ball(claw,copper,k*.13,0,.07,.17,.12,.14);for(const sign of [-1,1]){const tip=ball(claw,red,k*.16+sign*.065,.02,.20,.075,.09,.13);tip.rotation.y=sign*.35;}wings.push(claw);ball(body,cream,k*.12,.48,.22,.07,.08,.06);ball(body,ink,k*.12,.49,.27,.027,.032,.018);}}
  else if(kind==='gust_moth'){
   ball(body,cream,0,.40,0,.12,.27,.13);
   ball(body,blue,0,.62,.04,.14,.13,.13);
   for(const k of [-1,1]){
    const wing=group(body,k*.10,.49,0);wings.push(wing);
    if(e.harborWild){
     crest(wing,'breeze-moth',[
      [[0,.02,.066,.094,.032,'#2b5072'],[k*.22,.09,.097,.191,.067,'#4c9ea8'],
       [k*.39,.146,.144,.177,.054,'#83dac5'],[k*.54,.24,.173,.09,.038,'#2d5268'],[k*.55,.32,.22,.003,.001,'#d3ed9b']],
      [[0,.02,-.098,.082,.04,'#4b737d'],[k*.19,.064,-.16,.148,.074,'#539895'],
       [k*.29,.069,-.19,.147,.053,'#f8b852'],[k*.36,.11,-.24,.078,.042,'#27697d'],
       [k*.46,.087,-.41,.003,.002,'#72dcc7']]
     ],[0,1,0]);
     ball(wing,ink,k*.35,.193,.113,.097,.036,.096);
     ball(wing,cream,k*.35,.222,.113,.049,.027,.044);
    }else{
     ball(wing,blue,k*.27,.025,0,.34,.065,.26);
     ball(wing,cream,k*.22,.045,.025,.20,.04,.13);
    }
    branch(body,[k*.045,.70,.04],[k*.14,.82,.10],.012,.018,bark);
    ball(body,ink,k*.055,.65,.14,.027,.03,.02);
   }
  }
  else if(kind==='pepper'){
   // A curved pepper pod, folded calyx and a pea-shooter mouth. Keep the
   // cheeks and leaf surfaces batched with the skin's vertex colours.
   skull=group(body,0,.28,0);
   const sides=[-1,1];
   crest(skull,'fire-pepper-pod',[
    [[-.215,-.226,-.039,.003,.005,'#fca338'],[-.122,-.217,-.015,.066,.086,'#e95a1d'],
     [-.04,-.112,0,.141,.161,'#bc2e14'],[0,.048,0,.225,.245,'#df3518'],
     [.017,.212,0,.242,.267,'#ff5726'],[.02,.32,0,.179,.215,'#ff8e3c'],
     [.017,.354,0,.013,.021,'#df4221']],
    [[.026,.332,-.04,.074,.073,'#578733'],[.034,.429,-.049,.055,.05,'#84bd39'],
     [.127,.512,-.063,.037,.055,'#b3d663'],[.133,.532,-.038,.008,.009,'#bbdd67']],
    ...sides.map(k=>[[.014,.354,0,.033,.032,'#688e31'],[k*.148,.349,.012,.135,.055,'#77a735'],
     [k*.248,.308,.016,.13,.023,'#95c749'],[k*.331,.279,.032,.003,.004,'#c5d352']])
   ],[0,0,1]);
   for(const k of sides){
    ball(skull,ink,k*.105,.185,.218,.036,.047,.025);
    ball(skull,bark,k*.116,.253,.205,.087,.024,.028).rotation.z=k*.32;
    const foot=group(body,k*.118,.147,-.009);limbs.push(foot);
    ball(foot,green,0,-.076,.081,.075,.066,.116);
   }
   ball(skull,gold,0,.069,.236,.094,.085,.083);
   ball(skull,bark,0,.072,.30,.053,.046,.026);
  }
  else if(kind==='sporeling'){
   ball(body,cream,0,.225,.047,.185,.195,.167);
   skull=group(body,0,.399,-.015);skull.rotation.z=-.098;
   crest(skull,'spore-lantern-cap',[
    [[0,-.021,0,.005,.008,'#e9b881'],[0,-.008,0,.231,.286,'#f0bd95'],
     [0,.017,0,.301,.367,'#ffcceb'],[0,.055,0,.316,.387,'#aa5f9f'],
     [0,.104,0,.272,.324,'#733e88'],[-.016,.215,-.021,.213,.246,'#995abb'],
     [-.048,.277,-.029,.137,.174,'#c189da'],[-.055,.308,-.031,.004,.006,'#e1bce7']]
   ]);
   for(const [x,y,z,sz] of [[-.153,.271,-.102,.068],[.105,.25,.06,.055],[-.09,.199,.168,.041],[.035,.281,-.139,.034]]){
    ball(skull,cream,x,y,z,sz,.033,sz*.91).rotation.z=-x*2;
   }
   for(const k of [-1,1]){
    const leg=group(body,k*.107,.143,.023);limbs.push(leg);
    ball(leg,purple,0,-.077,.074,.081,.066,.09);
    ball(body,barkLight,k*.179,.163,.116,.064,.07,.076);
    ball(body,ink,k*.068,.282,.196,.028,.036,.018);
   }
  }
  else {ball(body,cream,0,.23,0,.22,.24,.20);ball(body,blue,0,.49,0,.36,.17,.31);for(const k of [-1,1])ball(body,ink,k*.075,.29,.19,.03,.035,.018);}
  for(const k of [-1,1])if(!['pepper','sporeling','boar','chicken'].includes(kind)&&!e.isBoss&&!(e.harborWild&&kind==='gust_moth'))ball(body,bark,k*.14,.075,-.08,.07,.08,.10);
  if(e.art16Leader){if(kind==='boar'){for(let j=0;j<3;j++)ball(body,gold,(j-1)*.15,1.16-.075*Math.abs(j-1),.018,.062,.056,.092);}else if(kind==='pepper'){for(const k of [-1,1])branch(body,[0,.63,0],[k*.18,.77,.02],.02,.065,gold);}else{for(let j=0;j<5;j++){const a=j*Math.PI*2/5;ball(body,gold,Math.cos(a)*.24,.62,Math.sin(a)*.21,.06,.025,.055);}}}
  p.userData={body,limbs,wings,skull,ownedGeos};
  const own=new Map();
  body.traverse(o=>{
   if(!o.isMesh||!o.material?.emissive)return;
   const tint=ownedGeos.includes(o.geometry),key=tint?'crest':o.material;
   if(!own.has(key)){
    const m=o.material.clone();
    if(tint){m.vertexColors=true;m.color.set(0xffffff);}
    own.set(key,m);
   }
   o.material=own.get(key);
  });
  p.userData.flashMats=[...own.values()];return p;
 }
