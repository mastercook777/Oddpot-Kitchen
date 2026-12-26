// Y2b signature roaming chef; original procedural model.
export function makeChefY2(T,rounded,signature=true){
 const root=new T.Group(),body=new T.Group();root.add(body);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.8});
 const skin=mat('#e7b28b'),cheek=mat('#c18462'),hair=mat('#684634'),ink=mat('#332c30'),blue=mat('#417b91'),navy=mat('#31546c'),apron=mat('#f0dcaf'),red=mat('#c45d45'),hat=mat('#fff1d3'),fold=mat('#ded0b7'),shoe=mat('#69503d');
 const sphere=new T.SphereGeometry(1,24,16);
 function mesh(p,g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
 function ell(p,m,x,y,z,sx,sy,sz){const o=mesh(p,sphere,m,x,y,z);o.scale.set(sx,sy,sz);return o;}
 function box(p,m,x,y,z,w,h,d){return mesh(p,rounded(w,h,d,.04),m,x,y,z);}
 function group(p,x,y,z){const o=new T.Group();o.position.set(x,y,z);p.add(o);return o;}
 function lathe(p,m,pts,x,y,z){return mesh(p,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),32),m,x,y,z);}
 lathe(body,blue,[[0,0],[.19,.01],[.26,.07],[.29,.19],[.28,.33],[.23,.45],[.16,.49],[0,.49]],0,.30,0);
 const s=new T.Shape();s.moveTo(-.15,.17);s.quadraticCurveTo(-.19,0,-.21,-.16);s.quadraticCurveTo(0,-.21,.21,-.16);s.quadraticCurveTo(.19,0,.15,.17);s.closePath();
 mesh(body,new T.ExtrudeGeometry(s,{depth:.025,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3,curveSegments:10}),apron,0,.51,.23);
 box(body,fold,.035,.44,.269,.16,.10,.024);box(body,apron,.035,.465,.285,.13,.06,.018);
 for(const k of [-1,1]){const strap=box(body,apron,k*.12,.70,.18,.045,.14,.035);strap.rotation.z=k*.13;}
 if(!signature){ell(body,red,0,.77,.15,.16,.065,.10);ell(body,red,0,.74,.25,.075,.065,.05);box(body,red,.055,.675,.255,.08,.14,.035).rotation.z=.28;}
 else{
  const collar=lathe(body,red,[[0,0],[.145,0],[.188,.018],[.195,.047],[.168,.077],[.130,.085],[0,.085]],0,.711,.015);collar.scale.z=.91;collar.name='chef-scarf-collar';
  const cloth=new T.Shape();cloth.moveTo(-.16,.05);cloth.quadraticCurveTo(-.015,.012,.15,.058);cloth.quadraticCurveTo(.145,-.025,.035,-.122);cloth.quadraticCurveTo(-.03,-.090,-.16,.05);cloth.closePath();
  const bib=new T.ExtrudeGeometry(cloth,{depth:.020,bevelEnabled:true,bevelThickness:.008,bevelSize:.009,bevelSegments:2,curveSegments:16});
  const v=bib.attributes.position;for(let i=0;i<v.count;i++)v.setZ(i,v.getZ(i)-.62*v.getX(i)**2-.65*v.getY(i));bib.computeVertexNormals();
  const flap=mesh(body,bib,red,0,.734,.224);flap.name='chef-scarf-bib';
  ell(body,red,-.105,.738,.203,.057,.034,.034);
 }
 const legs=[],arms=[],elbows=[],grips=[],blinkParts=[];
 for(const k of [-1,1]){
  const leg=group(root,k*.125,.36,0);legs.push(leg);ell(leg,navy,0,-.12,0,.11,.15,.11);ell(leg,shoe,0,-.265,.045,.125,.09,.17);
  const arm=group(body,k*.265,.685,0);arms.push(arm);arm.rotation.z=k*.19;ell(arm,blue,0,-.075,0,.105,.125,.10);const elbow=group(arm,0,-.15,0);elbows.push(elbow);ell(elbow,blue,0,-.035,0,.093,.085,.092);ell(elbow,navy,0,-.055,0,.096,.045,.09);const wrist=group(elbow,0,-.125,.015);ell(wrist,skin,0,0,0,.085,.095,.082);grips.push(wrist);
 }
 const head=group(body,0,.96,0);
 ell(head,hair,0,.04,-.025,.305,.285,.26);
 // Only the roaming chef is polished; staff retain their exact original face.
 const faceZ=(x,y)=>{const n=(y+.005)/.245,z=Math.sqrt(Math.max(0,1-(x/.28)**2-n*n));return .065+.245*z+.038*Math.max(0,-n)*(1-Math.abs(x)/.28)*z;};
 if(signature){const g=new T.SphereGeometry(1,48,32),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*.28,y*.245-.005,z*.245+.065+.038*Math.max(0,-y)*(1-Math.abs(x))*Math.max(0,z));}
  g.computeVertexNormals();mesh(head,g,skin,0,0,0).name='chef-continuous-face';
 }else{ell(head,skin,0,-.005,.065,.28,.245,.245);ell(head,skin,0,-.10,.135,.245,.16,.18);}
 for(const k of [-1,1]){
  ell(head,skin,k*.281,-.028,0,.066,.09,.066);ell(head,hair,k*.225,.115,.085,.09,.13,.115);
  if(signature){
   const x=k*.101,y=.015,eye=ell(head,ink,x,y,faceZ(x,y)+.003,.024,.036,.013);eye.rotation.y=k*.22;eye.name='chef-eye';
   const glint=ell(head,hat,x-.007,y+.012,faceZ(x,y)+.015,.006,.008,.004);glint.name='chef-eye-glint';
   blinkParts.push({eye,glint});
   const blush=ell(head,cheek,k*.153,-.061,faceZ(k*.153,-.061)+.001,.034,.011,.005);blush.rotation.y=k*.40;
   const brow=ell(head,hair,x,.073,faceZ(x,.073)+.003,.038,.010,.010);brow.rotation.z=-k*.08;
  }else{ell(head,ink,k*.103,.015,.286,.030,.044,.014);ell(head,hat,k*.103-.009,.031,.297,.009,.010,.006);ell(head,cheek,k*.165,-.072,.266,.050,.019,.009);
   ell(head,hair,k*.103,.083,.274,.046,.013,.015).rotation.z=-k*.11;}

 }
 if(signature){
  ell(head,skin,0,-.042,faceZ(0,-.042)+.005,.036,.034,.031).name='chef-nose';
  const pts=[[-.047,-.108],[-.023,-.119],[.008,-.123],[.034,-.114],[.047,-.103]].map(([x,y])=>new T.Vector3(x,y,faceZ(x,y)+.005));
  mesh(head,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.006,8,false),ink,0,0,0).name='chef-smile';
 }else{ell(head,skin,0,-.047,.30,.043,.045,.038);
  const smile=new T.CatmullRomCurve3([new T.Vector3(-.043,-.112,.282),new T.Vector3(0,-.124,.290),new T.Vector3(.043,-.112,.282)]);mesh(head,new T.TubeGeometry(smile,12,.009,6,false),hair,0,0,0);}

 lathe(head,fold,[[0,0],[.27,0],[.30,.035],[.29,.105],[.265,.13],[0,.13]],0,.18,0);
 lathe(head,hat,[[0,0],[.255,0],[.31,.07],[.32,.16],[.27,.25],[.15,.29],[0,.3]],0,.26,0);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ell(head,hat,Math.cos(a)*.15,.46,Math.sin(a)*.14,.18,.16,.17);}ell(head,hat,0,.52,0,.18,.15,.18);
 // The roaming chef has an asymmetrical silhouette and recognizable back view.
// Staff retain the simpler uniform and never receive the signature equipment.
 const copper=mat('#b66b3c'),gold=mat('#e4b474'),leather=mat('#865236'),seam=mat('#c59260'),scarf=group(body,.10,.74,-.08);
 const tail2=box(scarf,red,signature?.189:.08,-.12,signature?-.16:-.11,.12,.32,.045);tail2.rotation.z=signature?.69:.32;
 const tail3=box(scarf,red,signature?.142:.17,-.20,signature?-.15:-.10,.09,.25,.04);tail3.rotation.z=signature?.16:-.22;
 if(!signature)scarf.visible=false;else ell(scarf,red,.035,0,-.075,.072,.052,.048);
 if(signature){
  // Rebuild the cap from a tilted, single broad soft crown, not the original tower of puffs.
  for(const o of [...head.children])if(o.material===hat||o.material===fold){if(o.position.y>.16)head.remove(o);}
  const cap=group(head,-.035,.23,-.015);cap.rotation.z=-.12;
  const brim=lathe(cap,fold,[[0,0],[.275,0],[.315,.025],[.316,.065],[.292,.115],[.265,.13],[0,.13]],0,-.01,0);brim.name='chef-soft-cap-brim';
  // One continuous soft crown eliminates the overlapping sphere seams.
  const crown=new T.SphereGeometry(1,48,32),cp=crown.attributes.position;
  for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i);const angle=Math.atan2(z,x);
   // Pinch the cloth into broad pleats over the band. Ease them out towards the crown.
   const foldPhase=angle*8+.65*y, lobe=Math.cos(foldPhase);
   const fullness=1+.045*Math.cos(3*angle+.4)*Math.max(0,y)+.065*lobe*(1-y*y);
   cp.setXYZ(i,x*.379*fullness-.038-.038*Math.max(0,y),y*.245+.22+.014*lobe*(1-y*y),z*.333*fullness-.018);}
  crown.computeVertexNormals();
  const linen=hat.clone(),tint=[];
  linen.vertexColors=true;
  for(let i=0;i<cp.count;i++){
   const u=i%49/48, v=Math.floor(i/49)/32;
   const crease=Math.pow(.5-.5*Math.cos(16*Math.PI*u-.65*Math.cos(Math.PI*v)),2);
   const shade=.18*crease*Math.sin(v*Math.PI)+.15*v;
   tint.push(1-shade*.46,1-shade,1-shade*1.32);
  }
  crown.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  mesh(cap,crown,linen,0,0,0).name='chef-soft-cap-crown';
  const badge=mesh(cap,new T.CylinderGeometry(.073,.073,.025,24),copper,.09,.083,.30);badge.rotation.x=Math.PI/2;
  const inset=mesh(cap,new T.CylinderGeometry(.051,.051,.027,20),gold,.09,.083,.315);inset.rotation.x=Math.PI/2;
  box(cap,copper,.09,.083,.337,.056,.018,.014);
  // Thick swept fringe, leather sash and apron buttons readable at game scale.
  for(let i=0;i<3;i++){const lock=ell(head,hair,-.13+i*.105,.165-i*.019,.235,.105,.095,.08);lock.rotation.z=-.45;}
  // Back silhouette: a continuous hair edge, coat shoulder yoke and apron waist ties.
  const nape=ell(head,hair,0,-.04,-.145,.24,.15,.13);nape.name='chef-nape';
  for(const k of [-1,1]){const yoke=ell(body,blue,k*.16,.684,-.055,.133,.10,.186);yoke.name='chef-coat-shoulder';}
  const backHem=lathe(body,navy,[[0,0],[.20,0],[.255,.016],[.267,.06],[.25,.085],[0,.085]],0,.32,0);backHem.name='chef-coat-hem';
  const waist=lathe(body,fold,[[0,0],[.22,0],[.258,.015],[.259,.047],[.23,.055],[0,.055]],0,.398,0);waist.name='chef-apron-waist';
  // Follow the actual torso over the left shoulder and into the right hip bag.
  const path=[ [.252,.46,.086],[.202,.49,.216],[.101,.56,.282],[-.006,.636,.293],[-.104,.708,.231],[-.165,.766,.139],[-.173,.785,.015],[-.166,.752,-.142],[-.090,.659,-.247],[.021,.574,-.285],[.146,.497,-.229],[.246,.449,-.117] ];
  const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),verts=[],indices=[],n=48;
  for(let i=0;i<=n;i++){const u=i/n,p=curve.getPoint(u),t=curve.getTangent(u),normal=new T.Vector3(p.x*.70,Math.max(0,p.y-.60)*1.3,p.z).normalize();const w=t.clone().cross(normal).normalize().multiplyScalar(.023);if(w.lengthSq()<1e-8)w.set(.023,0,0);
   for(const sign of [-1,1]){const v=p.clone().addScaledVector(w,sign);verts.push(v.x,v.y,v.z);}}
  for(let i=0;i<n;i++){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();const sashMat=leather.clone();sashMat.side=T.DoubleSide;mesh(body,geo,sashMat,0,0,0).name='chef-curved-satchel-strap';
  box(body,leather,0,.36,.22,.49,.09,.08);box(body,gold,.02,.36,.28,.105,.075,.025);box(body,leather,.02,.36,.30,.060,.040,.014);
  for(const y of [.63,.54])ell(body,gold,-.12,y,.263,.025,.025,.014);
  const satchel=group(body,.27,.40,-.035);satchel.rotation.z=-.15;
  const bagShell=box(satchel,leather,0,0,0,.27,.28,.22);bagShell.name='chef-travel-satchel';box(satchel,seam,0,.08,.105,.27,.12,.045);box(satchel,gold,0,.02,.13,.065,.075,.025);
  box(satchel,seam,0,-.11,-.105,.22,.035,.025);
  ell(satchel,mat('#799657'),.04,.15,.01,.055,.10,.035);ell(satchel,mat('#b95e3d'),-.055,.15,0,.05,.075,.045);
  // Copper travel skillet sits flat on the back, with a diagonal wooden handle.
  const kit=group(body,-.055,.53,-.255);kit.rotation.z=-.28;
  const pan=mesh(kit,new T.SphereGeometry(1,24,12),copper,0,0,0);pan.scale.set(.245,.245,.065);
  const rim=mesh(kit,new T.TorusGeometry(.225,.025,8,32),gold,0,0,-.035);
  box(kit,leather,0,.31,-.012,.072,.28,.075);box(kit,gold,0,.19,-.012,.085,.07,.085);
 }
 let heading=0;return {root,rig:{body,head,arms,elbows,grips,legs},update(t,s){const aim={front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2}[s.facing]??0;heading+=Math.atan2(Math.sin(aim-heading),Math.cos(aim-heading))*.18;root.rotation.y=heading;const a=s.moving?Math.sin(t*11):0,work=s.working&&!s.carrying;body.position.y=s.moving?Math.abs(a)*.035:Math.sin(t*2.1)*.008;body.rotation.z=a*.035+(work?Math.sin(t*5)*.04:0);body.rotation.x=s.moving?.075:work?.14:0;head.rotation.z=-a*.025;head.rotation.x=work?.12:0;const calm=!s.moving&&!work&&!s.carrying;
  const blink=calm?Math.max(0,1-Math.abs(((t+1.2)%4.3)-2.15)*11):0;
  for(const {eye,glint} of blinkParts){eye.scale.y=.036*(1-.91*blink);glint.visible=blink<.42;}
  if(signature){
   head.rotation.x+=calm?-.065+.035*Math.sin(t*1.7):0;
   head.rotation.y=calm?.12*Math.sin(t*.88):0;
   scarf.rotation.z=a*.16;
   tail2.rotation.x=-.17+Math.sin(t*8)*Math.abs(a)*.20;
   tail3.rotation.x=-.25+Math.sin(t*8-.85)*Math.abs(a)*.26;
  }
  scarf.rotation.x=s.moving?-.22+Math.sin(t*11)*.10:Math.sin(t*2)*.025;for(let i=0;i<2;i++){const k=i?1:-1;legs[i].rotation.x=k*a*.47;arms[i].rotation.x=s.carrying?-1.05:work?-.75+Math.sin(t*7+i*1.5)*.38:-k*a*.34;arms[i].rotation.z=s.carrying?-k*.23:k*.19;}}};
}
