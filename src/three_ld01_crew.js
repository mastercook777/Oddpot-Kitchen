// Living Days: species-specific bodies built on the existing service rig contract.
// No gameplay state is changed here. Coordinates retain the original hand targets.
import {bakeJoint} from './three_hearth_chef.js?v=art31';
import {makeBodyTurn,makeFootwork,profile,makeExpression,chefEmotion} from './three_character_form.js?v=art39b';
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
 const palettes={
  raccoon:['#a8785e','#55312a','#ffe6bd','#737032'],rabbit:['#eda45b','#703b21','#ffe9bf','#69723b'],
  boar:['#d4894a','#723525','#ffe4ad','#af4829'],otter:['#ac633e','#592f23','#ffdaac','#50796e'],
  red_panda:['#dc632b','#4b2723','#ffedce','#888138'],owl:['#936342','#5f392a','#ffe5b8','#4d6280'],
  deer:['#de9650','#78472d','#ffe3b5','#987286'],mushroom:['#ffdfb9','#7c353c','#ffe7c3','#84813b'],
  dwarf:['#e9a26b','#813f22','#ffdfae','#934526']
 };
 const [furColor,darkColor,creamColor,coatColor]=palettes[species]||palettes.raccoon;
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.84});
 const fur=mat(furColor),dark=mat(darkColor),cream=mat(creamColor),coat=mat(coatColor);
 const ink=mat('#2f1916'),gold=mat('#e29740'),wood=mat('#783820'),pink=mat('#e38162'),light=mat('#fff8e3');
 const warm=mat('#ffd097'),rust=mat('#aa4324'),stitch=mat('#ffd282'),iris=mat('#50271a');
 const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
 const detail=new T.SphereGeometry(1,10,7),soft=new T.SphereGeometry(1,16,10);
 const p=LD_BODY[species]||LD_BODY.raccoon,[tw,th,td]=p.torso;
 const rabbit=species==='rabbit',boar=species==='boar',raccoon=species==='raccoon',panda=species==='red_panda';
 const otter=species==='otter',deer=species==='deer',owl=species==='owl',mushroom=species==='mushroom',smith=species==='dwarf';
 const joints=[body];
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);joints.push(g);return g;
 }
 function mesh(parent,geometry,material,x,y,z,name=''){
  const o=new T.Mesh(geometry,material);o.position.set(x,y,z);
  o.castShadow=o.receiveShadow=true;o.name=name;parent.add(o);return o;
 }
 function ell(parent,m,x,y,z,sx,sy,sz,name){
  const o=mesh(parent,Math.max(sx,sy,sz)>.126?soft:detail,m,x,y,z,name);o.scale.set(sx,sy,sz);return o;
 }
 function box(parent,m,x,y,z,w,h,d,name){return mesh(parent,rounded(w,h,d,.016),m,x,y,z,name);}
 function lathe(parent,m,rings,name,n=16,warp){
  return mesh(parent,T.BufferGeometry?profile(T,rings,n,warp):detail,m,0,0,0,name);
 }
 // A curved lock of fur, plume or horn. Samples are [x,y,z,radius].
 // Transport each section on the tangent, so even the reverse view has volume.
 function lock(parent,m,path,depth=1,name,steps=9){
  if(!T.BufferGeometry)return mesh(parent,detail,m,0,0,0,name);
  const xyz=[],indices=[],a=new T.Vector3(),b=new T.Vector3(),tangent=new T.Vector3();
  const normal=new T.Vector3(0,0,1);
  path.forEach(([x,y,z,r],i)=>{
   tangent.fromArray(path[Math.min(i+1,path.length-1)]).sub(a.fromArray(path[Math.max(0,i-1)])).normalize();
   if(Math.abs(normal.dot(tangent))>.98)normal.set(0,1,0);
   a.crossVectors(normal,tangent).normalize();b.crossVectors(tangent,a);normal.copy(b);
   for(let j=0;j<steps;j++){
    const q=Math.PI*2*j/steps,u=r*Math.cos(q),v=r*depth*Math.sin(q);
    xyz.push(x+u*a.x+v*b.x,y+u*a.y+v*b.y,z+u*a.z+v*b.z);
    if(i){
     const hi=i*steps+j,nx=i*steps+(j+1)%steps;
     if(path[i-1][3])indices.push(hi-steps,nx-steps,hi);
     if(r)indices.push(nx-steps,nx,hi);
    }
   }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(indices);g.computeVertexNormals();
  return mesh(parent,g,m,0,0,0,name);
 }
 const head=group(body,0,p.headY),eyes=[],ears=[];
 let lips,viseme='';
 function smile(z,y,width,bend=.008){
  if(!T.BufferGeometry)return;
  lips={mesh:mesh(head,new T.BufferGeometry(),ink,0,0,0,'friendly-smile'),y,width,z:x=>z-bend*(x/width)**2};
 }

 // Fit the clothes around each skeleton, including the shoulders and the back.
 const cy=p.leg+th*.67,collar=p.shoulderY,waist=cy-.012,hem=Math.max(.105,p.leg-.09);
 const waistX=Math.max(tw*.94,p.shoulder*.96),waistZ=td;
 const hemX=Math.max(tw*(deer?1.32:1.22),p.hip+p.legW*1.35),hemZ=td*1.14;
 const bibY=collar-.083,bibX=waistX*.68,bibZ=waistZ*.95;
 lathe(body,fur,[[hem+.033,0],[hem+.062,waistX*.76,td*.78],[waist,waistX*.93,td*.92],
   [bibY,waistX*.85,td*.88],[collar-.025,p.shoulder*.93,td*.79],
   [collar+.022,p.shoulder*.76,td*.61],[p.headY-.124,p.shoulder*.61,td*.55],[p.headY-.09,0]],'crew-torso');
 if(!boar&&!panda&&!mushroom){
  ell(body,cream,0,collar-.018,td*.52,p.shoulder*.63,.118,td*.345);
 }
 if(!appraiser){
  const fold=(v,c,i,a)=>{
   const seam=.5+.5*Math.cos(a*10);
   const s=1+(i<=3?.032:.012)*seam;
   v.z*=s;v.x*=s;
   c.multiplyScalar((.75+.25*seam)*(i===2||i===6?.78:1));
  };
  lathe(body,coat,[[hem+.02,0],[hem,hemX*.96,hemZ*.96],[hem+.008,hemX,hemZ],
   [hem+.032,hemX*.982,hemZ*.98],[waist-.04,waistX*1.02,waistZ*1.03],
   [waist-.012,waistX,waistZ],[waist,waistX*.98,waistZ*.98],[waist+.02,waistX*.96,waistZ*.98],
   [waist+.03,waistX*.92,waistZ*.93],[waist+.032,0]],'',32,fold);
  // Curve both layers around the waist. Stitches use the same surface.
  function cloth(m,x,y,z,w,h,depth,bend,tilt){
   const rows=[[-1,0,0],[-.987,.72,.62],[-.94,.91,.87],[-.77,1,.99],
    [.64,.96,1],[.91,.91,.87],[.99,.83,.63],[1,0,0]];
   lathe(body,m,rows.map(([v,r,d])=>[y+h*v,w*r,depth*d,x,z-v*tilt]),'',20,(v,c,j,a)=>{
    v.z-=bend*(v.x/w)**2;
    c.multiplyScalar((j<2?.8:1)*(.92+.08*Math.cos(a*4-j*.64)));
   });
  }
  function stitches(m,w,y,z,n,bend){
   for(let i=-n;i<=n;i++){
    const t=i*.79/n;
    const row=mesh(body,seam,m,t*w,y,z-bend*t*t);
    row.scale.set(.24*w/n,.004,.003);
    row.rotation.y=2*bend*t/w;
   }
  }
  const seam=new T.SphereGeometry(1,6,4);
  const bibD=waistZ*.134;
  cloth(coat,0,(waist+bibY)/2,waistZ*.943,bibX,(bibY-waist)/2+.018,bibD,.026,.008);
  stitches(stitch,bibX,bibY-.012,waistZ*.945+bibD,3,.029);
  const pkZ=hemZ*.986,pkY=(hem+waist)*.5,pkW=hemX*.59,pkH=(waist-hem)*.295;
  cloth(boar?rust:cream,0,pkY,pkZ,pkW,pkH,.018,.032,.01);
  stitches(boar?warm:gold,pkW,pkY+pkH*.61,pkZ+.015,3,.036);
  if(raccoon||mushroom)stitches(stitch,hemX,hem+.033,hemZ+.003,6,.108);
  for(const k of [-1,1]){
   const x=bibX*.8*k,strap=boar||smith?wood:coat;
   lock(body,strap,[[x,bibY-.028,bibZ,.029],[x,bibY+.015,bibZ,.033],
    [x*1.26,collar,td*.62,.03],[x*1.37,collar+.026,td*.1,.031],
    [x*1.35,collar+.017,-td*.53,.031],[x,collar-.054,-td*.79,.028],
    [-x*.87,waist,-td*.9,.026]],.53);
   if(!mushroom){
    const button=boar||smith||rabbit?gold:coat;
    if(rabbit)ell(body,button,x,bibY,waistZ+.012,.032,.032,.015);
    else box(body,button,x,bibY,waistZ+.008,.062,.058,.029);
    if(boar)box(body,wood,x,bibY,waistZ+.025,.038,.033,.011);
    if(rabbit)for(const j of [-1,1])box(body,dark,x,bibY,waistZ+.028,.006,.030,.004).rotation.z=j*.77;
   }
   if(!boar)ell(body,coat,k*.044,waist,-td*.99,.062,.033,.022).rotation.z=-k*.27;
  }
 }
 const legs=[],arms=[],elbows=[],grips=[];
 for(const k of [-1,1]){
  const leg=group(root,k*p.hip,p.leg,0);legs.push(leg);
  const legFur=rabbit||otter||deer?fur:dark;
  const thigh=ell(leg,legFur,rabbit?-k*.018:0,-p.leg*.41,0,p.legW,p.leg*.54,p.legW*1.08);
  if(rabbit){
   // Tuck the haunch beneath the skirt, preserving the long toe and ankle pivot.
   thigh.rotation.z=k*.165;
   ell(leg,fur,-k*.052,-.124,-.022,.098,.129,.096);
  }
  ell(leg,rabbit?cream:dark,0,-p.leg+.045,.05,p.legW*1.22,.045,rabbit?.16:deer?.08:p.legW*1.35,'paw');
  const arm=group(body,k*p.shoulder,p.shoulderY,0);arms.push(arm);
  const elbow=group(arm,0,-p.arm,0);elbows.push(elbow);
  const wrist=group(elbow,0,-p.fore,.015);grips.push(wrist);
  const radius=p.paw*(owl?1.54:rabbit?1.21:1.035);
  ell(arm,smith?cream:fur,-k*.012,-p.arm*.47,0,radius,p.arm*.59+radius*.3,radius);
  if(owl)for(const d of [-1,0,1]){
   const wing=ell(arm,d===1?fur:dark,k*.055,-.096+d*.025,d*.05,.073,.148,.063);
   wing.rotation.z=k*.39;
  }
  ell(elbow,panda||owl?dark:raccoon?cream:fur,0,-p.fore*.4,0,p.paw,p.fore*.60+p.paw*.38,p.paw);
  if(boar||smith)ell(elbow,wood,0,-p.fore*.60,0,p.paw*1.10,.064,p.paw*1.10);
  const hand=rabbit?cream:smith||mushroom||otter?fur:dark;
  ell(wrist,hand,0,0,0,p.paw*1.025,p.paw*1.09,p.paw,'paw');
  if(!deer&&!owl&&!mushroom)ell(wrist,hand,-k*p.paw*.69,.002,p.paw*.46,p.paw*.43,p.paw*.63,p.paw*.54);
 }

 // Wider cheek line and softer chin than a sphere. Follow this same meridian
 // to place surface markings and eyelids even under side lighting.
 const [hw,hh,hd]={
  raccoon:[.318,.232,.240],rabbit:[.271,.253,.225],boar:[.379,.274,.304],
  otter:[.306,.226,.24],owl:[.347,.257,.259],deer:[.252,.243,.223],
  mushroom:[.213,.203,.203],dwarf:[.269,.246,.231],red_panda:[.365,.254,.265]
 }[species]||p.head;
 const bands=[[-1,0,0],[-.95,.41,.40],[-.82,.71,.68],[-.62,.90,.84],
  [-.38,.99,.95],[-.15,1,.99],[-.1,.995,1],[.12,.953,.99],[.4,.87,.925],
  [.64,.72,.78],[.82,.55,.57],[.95,.30,.32],[1,0,0]].map(([h,w,d])=>[h*hh,w*hw,d*hd]);
 function faceZ(x,y){
  const i=Math.max(1,bands.findIndex(b=>b[0]>=y));
  const [ay,aw,ad]=bands[i-1],[by,bw,bd]=bands[i],t=(y-ay)/(by-ay);
  const w=aw+(bw-aw)*t,d=ad+(bd-ad)*t;
  return d*Math.sqrt(Math.max(0,1-(x/w)**2));
 }
 lathe(head,paint,bands,'species-head',28,(v,c,i)=>{
  const lighter=(raccoon||rabbit||otter)&&i<6&&v.z>-.03;
  c.copy((lighter?cream:fur).color).multiplyScalar(i<3?.89:i>9?1.14:1);
 });
 // A band of fur laid directly on the cheeks in either direction. Thin
 // stripes and mask tips follow the rounded head instead of floating in front.
 function band(k,m,path,lift=.004,name){
  if(!T.BufferGeometry)return mesh(head,detail,m,0,0,0,name);
  const xyz=[],indices=[];
  const arc=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
  const samples=arc.getPoints(3*(path.length-1));
  for(const [i,{x:dx,y:cy,z:r}] of samples.entries()){
   for(let j=0;j<=6;j++){
    const x=k*dx,y=cy+r*(j-3)/3;
    xyz.push(x,y,faceZ(x,y)+lift);
    if(i&&j){
     const a=7*i+j;
     if(k>0)indices.push(a-8,a-1,a,a-8,a,a-7);
     else indices.push(a-8,a,a-1,a-8,a-7,a);
    }
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(indices);g.computeVertexNormals();
  return mesh(head,g,m,0,0,0,name);
 }
 const whiteCheeks=otter||rabbit||raccoon;
 const bangs=rabbit||deer||raccoon||otter;
 const mane=mat('#9e3e24');
 for(const k of [-1,1]){
  if(whiteCheeks||panda||boar||owl){
   const tuft=whiteCheeks?cream:fur;
   for(let j=0;j<3;j++){
    const y=-.039-j*.045,s=1-j*j*.031;
    lock(head,tuft,[[k*hw*.67*s,y,.06,.027],[k*hw*.85*s,y,.073,.047],
     [k*hw*.973*s,y-.004,.065,.04],[k*hw*1.047*s,y-.009-j*.006,.037,.023],
     [k*hw*(1.128-j*.01)*s,y-.008-j*.02,.021,0]],1.24);
   }
  }
  if(rabbit||boar||raccoon||panda||deer){
   const ear=group(head,k*hw*(rabbit?.426:.675),rabbit?.18:boar?.152:deer?.081:.136,-.026);
   ears.push({ear,k,rest:-k*(rabbit?k<0?.303:.153:deer?.99:boar?.64:.59)});
   const w=rabbit?.118:boar||panda?.134:.113,h=rabbit?.49:deer?.244:.213;
   const outer=raccoon||panda?dark:fur;
   lathe(ear,outer,[[-.073,0],[-.036,w*.73,w*.52],[h*.28,w,w*.71],
    [h*.59,w*.90,w*.61],[h*.832,w*.59,w*.47],[h*.98,w*.20,w*.2],[h,0]],rabbit?'rabbit-ear':'round-ear');
   lathe(ear,panda||deer?cream:pink,[[0,0,0,0,w*.48],[h*.26,w*.60,w*.25,0,w*.516],
    [h*.61,w*.65,w*.25,0,w*.46],[h*.83,w*.4,w*.20,0,w*.376],[h*.92,0,0,0,w*.28]]);
   for(const i of [-1,1])ell(ear,panda?warm:cream,w*.23*i,h*.26+i*.014,w*.70,w*.22,h*.18,.018).rotation.z=-i*.31;
   if(deer){
    const antler=group(head,k*.122,.18,-.075);
    lock(antler,dark,[[0,-.04,0,.038],[0,.045,0,.046],[k*.027,.14,0,.047],
     [k*.074,.211,0,.041],[k*.093,.287,-.018,.03],[k*.102,.31,-.018,0]],1,'antler');
    lock(antler,dark,[[k*.023,.121,0,.048],[k*.091,.164,0,.04],[k*.187,.173,0,.041],[k*.217,.194,0,0]]);
    const leaf=mat('#879438');
    for(const i of [-1,1])ell(antler,leaf,k*(.177+.029*i),.22+i*.016,0,.024,.055,.018).rotation.z=-i*k*.83;
   }
  }
  if(raccoon){
   band(k,cream,[[.009,.008,0],[.032,.046,.044],[.071,.061,.071],[.105,.061,.078],[.156,.034,.089],[.205,.006,.078],[.247,-.024,.066],[.275,-.038,.04],[.302,-.05,0]],.008);
   band(k,dark,[[.008,-.025,0],[.039,.002,.061],[.065,.013,.076],[.097,.015,.086],
    [.132,.005,.087],[.17,-.014,.084],[.216,-.038,.073],[.253,-.05,.053],[.275,-.048,.032],[.3,-.048,0]],.014,'eye-mask');
  }
  if(rabbit){
   band(k,cream,[[.027,.013,0],[.047,.021,.069],[.076,.031,.094],[.099,.039,.103],[.125,.034,.095],[.154,.01,.068],[.173,-.012,0]],.009);
   band(k,mat('#f88754'),[[.108,-.052,0],[.123,-.053,.021],[.153,-.055,.024],[.18,-.057,.019],[.194,-.057,0]],.014);
  }
  if(panda){
   band(k,cream,[[.042,.093,0],[.063,.118,.031],[.103,.134,.046],[.142,.137,.043],[.18,.125,.032],[.213,.105,0]],.009,'white-brow');
   band(k,cream,[[.123,-.178,0],[.157,-.126,.048],[.185,-.087,.083],[.217,-.068,.08],[.247,-.072,.086],[.28,-.078,.061],[.30,-.094,0]],.009);
  }
  if(otter){
   ell(head,fur,k*.247,.094,-.052,.079,.085,.053,'otter-ear');
   ell(head,dark,k*.26,.10,-.014,.047,.048,.022);
   for(let j=0;j<2;j++)lock(head,dark,[[k*.155,-.077+j*.04,.23,.007],[k*.202,-.079+j*.041,.20,.007],
    [k*.285,-.09+j*.05,.166,.005],[k*.353,-.122+j*.062,.12,0]],1,'whisker',6);
  }
  if(owl){
   ell(head,cream,k*.123,-.011,.177,.16,.177,.097,'owl-eye-disc');
   for(let j=0;j<2;j++)lock(head,j?fur:dark,[[k*.169,.157,-.048,.051],[k*.211,.209,-.036,.066],
    [k*(.244+j*.036),.271-j*.018,-.034,.043],[k*(.26+j*.068),.351-j*.054,-.046,0]],.74);
  }
  if(smith){
   ell(head,fur,k*.26,-.035,.015,.069,.087,.058,'dwarf-ear');
   ell(head,pink,k*.278,-.035,.052,.035,.048,.03);
  }
  const ex=owl?.112:raccoon?.096:hw*(boar?.33:.365),ey=owl?.027:rabbit?.032:boar?.054:.023;
  const ez=owl?.272:faceZ(ex,ey)+(raccoon||rabbit?.026:.013);
  const ew=boar?.031:owl?.039:.037,eh=owl?.062:.057;
  const lid=group(head,k*ex,ey,ez);lid.rotation.y=owl?0:k*.31;
  const eye=ell(lid,iris,0,0,0,ew,eh,.016,'eye');
  const pupil=ell(lid,ink,0,.011,.011,ew*.83,eh*.74,.011,'pupil');
  const glint=ell(lid,light,-.008,.022,.023,.010,.013,.006,'eye-glint');
  const e={eye,pupil,glint,k};
  if(boar||rabbit||otter||smith){
   const y=ey+(boar||smith?.091:.108);
   e.brow=ell(head,otter?cream:dark,k*ex,y,faceZ(ex,y)+.007,boar||smith?.054:.036,
    boar||smith?.022:.011,boar||smith?.023:.014,'brow');
   e.brow.rotation.y=k*.34;
   e.brow.rotation.z=k*(boar||smith?.3:-.28);
  }
  eyes.push(e);
 }

 if(bangs){
  const h=hh,tint=otter?fur:warm;
  lock(head,tint,[[.084,h*.887,.058,.038],[.019,h*.916,.1,.064],
   [-.037,h*.82,.155,.053],[-.042,h*.693,.19,.041],
   [-.028,h*.551,.211,.021],[-.006,h*.473,.221,0]],.68,'forehead-tuft',12);
  if(rabbit||raccoon)lock(head,tint,[[.021,h*.876,.056,.041],[-.042,h*.834,.116,.056],
   [-.082,h*.768,.134,.031],[-.103,h*.679,.157,0]],.68);
 }
 if(rabbit||raccoon||otter||panda||deer){
  const size=raccoon?.15:otter?.168:deer?.133:rabbit?.102:.123;
  const snout=hd+.008;
  const muzzle=ell(head,cream,0,-.082,snout,size,.086,.060,raccoon?'raccoon-tapered-snout':'muzzle');
  ell(head,rabbit?pink:ink,0,-.036,snout+.049,otter?.062:.036,otter?.033:.023,.024,'nose');
  ell(head,warm,-.009,-.029,snout+.071,.008,.004,.003);
  smile(snout+.059,-.103,rabbit?.061:.053,rabbit?.011:.006);
  if((raccoon||rabbit)&&lips){
   // The lower lip travels down the curved muzzle on open vowels. Keep the
   // original smile projection exactly as authored outside a spoken mark.
   const rest=lips.z,{position:p,scale:r}=muzzle;
   lips.z=(x,y)=>viseme?p.z+r.z*Math.sqrt(Math.max(0,1-((x-p.x)/r.x)**2-((y-p.y)/r.y)**2))-.001:rest(x);
  }
  if(rabbit)box(head,light,0,-.128,snout+.053,.041,.051,.013,'rabbit-incisors');
 }else if(mushroom){
  const cap=mat('#b12833');
  lathe(head,cream,[[.119,.116,.145],[.137,.311,.293],[.157,.386,.344],[.18,.39,.353],[.214,.34,.323]],'cap-rim',28);
  lathe(head,cap,[[.156,.38,.34],[.172,.401,.36],[.206,.393,.357],
   [.277,.352,.324],[.37,.25,.247],[.424,.146,.161],[.444,0]],'mushroom-cap',28);
  for(let i=0;i<6;i++){
   const q=i*Math.PI/3+.34;
   const spot=ell(head,warm,.24*Math.sin(q),.366,.235*Math.cos(q),i%2?.037:.067,.016,i%2?.035:.064);
   spot.rotation.order='YXZ';spot.rotation.y=q;spot.rotation.x=.68;
  }
  for(const k of [-1,1])ell(head,pink,k*.111,-.041,.174,.024,.011,.006).rotation.y=k*.53;
  smile(hd-.009,-.067,.037);
 }else if(owl){
  lathe(head,gold,[[-.094,0,0,0,.316],[-.053,.044,.054,0,.302],
   [-.012,.056,.062,0,.28],[.02,.039,.036,0,.264],[.03,0,0,0,.241]],'beak');
 }else if(smith){
  for(let i=-2;i<=2;i++){
   const y=-.25+Math.abs(i)*.046;
   lock(head,dark,[[i*.092,-.045,.126,.069],[i*.095,y+.03,.195,.079],[i*.088,y-.012,.183,.053],
    [i*.084,y-.096,.164,0]],1,'beard-lock');
  }
  for(const k of [-1,1])lock(head,wood,[[k*.022,-.05,.238,.031],[k*.073,-.073,.258,.056],
   [k*.14,-.081,.246,.048],[k*.205,-.059,.20,.03],[k*.245,-.032,.156,0]],.89);
  ell(head,fur,0,-.039,.265,.073,.057,.059,'nose');
 }else if(boar){
  const flame=mat('#c35827');
  for(const k of [-1,1]){
   for(let i=0;i<4;i++){
    const y=.179-i*.089;
    lock(head,i%2?mane:rust,[[k*.158,y,-.124,.081],[k*.27,y-.052,-.117,.097],
     [k*.337,y-.057,-.101,.079],[k*.402,y-.047,-.093,.047],
     [k*.448,y-.034-i*.014,-.088,.022],[k*.46,y-.011-i*.02,-.087,0]],1.55);
   }
   lock(head,cream,[[k*.151,-.131,.271,.029],[k*.16,-.097,.308,.051],
    [k*.181,-.058,.318,.037],[k*.188,-.021,.316,.021],[k*.188,.015,.304,0]],.9,'tusk',12);
  }
  ell(head,pink,0,-.032,.294,.139,.087,.076,'snout');
  for(const k of [-1,1])ell(head,dark,k*.053,-.03,.363,.019,.033,.008,'nostril').rotation.y=k*.29;
  smile(.278,-.148,.058);
  for(let i=-2;i<=2;i++){
   const x=i*.074,y=.422-Math.abs(i)*.049;
   lock(head,i%2?flame:mane,[[x,.139,-.059,.091],[x,.227,-.075,.105],
    [x*1.27,y-.068,-.069,.078],[x*1.48,y-.032,-.074,.042],[x*1.67+.015,y,-.08,0]],1.69);
  }
  lathe(head,wood,[[.17,.279,.235],[.185,.278,.228],[.228,.241,.189],[.236,.20,.156]],'heat-band',24);
  lock(head,rust,[[.083,.264,.079,.029],[.026,.257,.161,.075],[-.038,.221,.212,.067],
   [-.054,.172,.25,.058],[-.021,.089,.31,0]],.93,'front-mane',12);
  lock(head,mane,[[0,-.169,.15,.08],[0,-.222,.153,.089],[0,-.29,.139,0]],1.12,'chin-tuft');
 }

 const tail=group(body,0,p.leg+.07,-td*.85);
 if(owl)for(const k of [-1,0,1])ell(tail,dark,k*.054,0,-.09,.064,.075,.17).rotation.y=-k*.24;
 if(deer||rabbit)ell(tail,cream,0,0,-.09,.11,.111,.116,'cotton-tail');
 if(otter)lock(tail,fur,[[0,0,.038,.079],[.015,.016,-.061,.099],[.09,.019,-.18,.088],
  [.15,.047,-.25,.079],[.195,.103,-.306,.062],[.23,.168,-.336,.042],[.269,.217,-.358,0]],1,'otter-tail');
 if(boar){
  const curl=[];
  for(let i=0;i<14;i++){
   const a=i*.50,r=.076-i*.003;
   curl.push([Math.sin(a)*r,Math.cos(a)*r,-.054-i*.011,.026-i*.0007]);
  }
  lock(tail,fur,curl,1,'curled-tail');
 }
 if(raccoon||panda){
  const fat=panda?1.12:1;
  const rings=[[0,0,0], [.05,.079,0],[.13,.13,.015],[.139,.135,.021],
   [.216,.149,.066],[.225,.154,.071],[.312,.157,.112],[.321,.155,.116],
   [.4,.145,.141],[.409,.143,.144],[.492,.114,.16],[.501,.107,.16],
   [.546,.081,.156],[.579,.05,.146],[.596,0,.135]];
  const plume=lathe(tail,paint,rings.map(([y,r,x])=>[y*fat,r*fat,r*fat,x*y*2]),
   'tail-ring',20,(v,c,j)=>c.copy(([3,4,7,8,11,12,13,14].includes(j)?dark:panda?fur:warm).color));
  plume.rotation.x=-.832;plume.rotation.z=-.28;
 }
 if(smith){
  ell(head,dark,0,.185,-.007,.322,.143,.272,'smith-cap');
  ell(head,wood,0,.158,.131,.287,.039,.186);
  box(head,gold,0,.193,.282,.112,.072,.024);
 }
 if(raccoon){
  const cap=group(head,.019,.174,-.006);cap.rotation.z=-.138;
  lathe(cap,cream,[[0,.14,.124],[.043,.15,.137],[.115,.164,.144],[.171,.149,.14]],'small-chef-cap');
  lathe(cap,coat,[[.017,.144,.13],[.023,.152,.138],[.066,.158,.145],[.073,.151,.137]],'cap-band',24);
  lathe(cap,cream,[[.107,.14,.121],[.124,.201,.166],[.187,.241,.193],[.247,.234,.19],
   [.304,.192,.163],[.346,.105,.096],[.354,0]],'cap-crown',40,(v,c,i,a)=>{
   const wave=.5+.5*Math.cos(7*a+i*.31);
   const s=1-.115*wave;
   v.x*=s;v.z*=s;
   if(i>3)v.y-=wave*.021;
   c.multiplyScalar(.78+.22*(1-wave));
  });
 }
 if(appraiser){
  const robe=mat('#394b3c'),lapel=mat('#677451'),paper=mat('#e7d4aa');
  lathe(body,robe,[[.14,0],[.15,.27,.246],[.178,.291,.259],
   [.30,.284,.253],[cy,.279,.249],[.56,.247,.231],[.65,.20,.174],
   [.726,.173,.148],[.76,0]],'appraiser-longcoat',24);
  // Sling follows the coat across the back and supports the ledger at the left hip.
  lock(body,wood,[[.157,.422,-.209,.023],[.158,.601,-.157,.022],
   [.13,.707,-.079,.024],[.114,.73,.045,.024],[.095,.69,.15,.023],
   [.045,.598,.26,.023],[-.11,.465,.245,.022],[-.211,.396,.175,.023]],.48);
  for(let i=0;i<2;i++)ell(body,gold,.011,.31-i*.071,.255,.014,.014,.006);
  for(const k of [-1,1]){
   box(body,lapel,k*.10,cy+.09,td*.936,.12,.32,.05,'appraiser-lapel').rotation.z=k*.24;
   const ring=mesh(head,new T.TorusGeometry(.087,.011,8,26),gold,k*.121,.013,.306,'appraiser-spectacles');
   ring.scale.y=.91;
  }
  box(head,gold,0,.013,.308,.078,.014,.018,'appraiser-spectacle-bridge');
  ell(body,gold,.14,cy+.105,td+.018,.045,.045,.016,'appraiser-badge');
  box(body,wood,-.205,cy-.04,td-.045,.15,.22,.062,'appraiser-ledger').rotation.z=-.16;
  box(body,paper,-.205,cy-.04,td-.006,.125,.19,.015,'appraiser-pages').rotation.z=-.16;
  for(let i=0;i<4;i++)box(body,dark,-.205,cy+.02-i*.04,td+.005,.085,.008,.008,'appraiser-notes');
 }
 if(T.BufferGeometry)for(const j of joints)bakeJoint(T,j,paint);
 const expression=makeExpression(T,root,eyes,lips,false);
 expression();
 const turn=makeBodyTurn();
 const walk=makeFootwork(root,legs,{
  hip:p.hip,ankle:p.leg-.045,toe:.05,radius:.045,
  depth:species==='rabbit'?.16:species==='deer'?.08:p.legW*1.35,
  stride:Math.min(.51,(p.leg-.045)*1.68),
  clearance:species==='rabbit'?.114:species==='boar'?.058:.075
 });
 const rig={body,head,arms,elbows,grips,legs,ldProfile:p};
 if(raccoon||rabbit){
  // Existing pivots in local -X, +X order. Story offsets are applied after
  // update and must not accumulate if the same frame is drawn twice.
  rig.ears=ears.map(({ear})=>ear);
  rig.tail=tail;
 }
 return {root,rig,update(t,s){
 const floor=s.hearth&&s.id!=null&&!s.gait?walk(t,s):null;
 if(!floor)root.rotation.y=turn(t,s);
 const lead=floor?.lead??0,weight=floor?.weight??(s.moving?1:0);

 const [speed,bob,swing,lean]=p.gait,gait=species==='boar'?s.gait:null,a=floor?.swing??(s.moving?(gait?Math.sin(gait.phase)*gait.amplitude:Math.sin(t*speed)):0);
 // Ear drag trails the hop. Blink the whole eye, including pupil and
 // highlight, instead of leaving bright dots over closed lids.
 const phase=p.headY*11+species.length,cycle=((t+phase)%4.71+4.71)%4.71;
 const shut=s.calm?0:Math.max(0,1-Math.abs(cycle-2.6)*10);
 const mood=chefEmotion(s);
  // Xiao Ya uses her original static smile everywhere outside the story.
  const mark=(raccoon||rabbit&&s.storytelling===true)&&!s.calm&&!s.hearth&&!s.field&&s.viseme;
  viseme=typeof mark==='string'&&/^[mieaou]$/.test(mark)?mark:'';
  expression(mood,shut>.34,viseme);
 if(raccoon||rabbit){
   tail.rotation.x=tail.rotation.z=0;
   for(const {ear} of ears)ear.rotation.y=0;
 }
 if(raccoon){
  // The dark mask needs a light crease when the lids close.
  iris.color.set?.(mood==='joy'||mood==='taste'?'#e8b784':'#4f3023');
 }
 const alert=mood==='sad'?-.66:mood==='cross'?-.29:mood==='eager'?.24:mood==='joy'?.39:0;
 for(const {ear,k,rest} of ears){
  const attention=s.calm?0:Math.max(0,Math.sin(t*1.56+phase+k))**12;
  ear.rotation.z=rest+k*(attention*.166+(s.calm?0:.026*a)+alert*.58)+.12*lead;
  ear.rotation.x=s.calm?-.06:-.06-.089*attention+
   weight*(-.13+.135*Math.sin((floor?.phase??t*speed)-.8+k*.17));
 }
 // Leave the rabbit's haunch inside the hem even at the high point of a
 // slow bound. Fade onto both feet instead of snapping back to idle.
 const bounce=gait?.020:rabbit&&floor?.069:bob;
 const arc=floor?.18*weight+.82*a*a:Math.abs(a);
 const hop=s.calm?0:arc*bounce*(s.carrying?.36:1)+(1-weight)*Math.sin(t*2.1)*.006;
 body.position.y=hop;
 body.rotation.y=.18*lead-(s.calm?0:(floor?.pace||0)*a*.093);
 body.rotation.z=s.calm?0:(floor?.sway??a)*(species==='otter'?.065:.025)-.056*lead;
 body.rotation.x=s.calm?0:weight*lean*(floor?.69+.42*floor.pace:1);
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
  arms[i].rotation.x=-k*a*(.31+(s.calm?0:.19*(floor?.pace||0)));arms[i].rotation.z=k*.07;
  if(gait){elbows[i].rotation.set(0,0,0);grips[i].rotation.set(0,0,0);}
 }
 }};
}
