import {sharedThree,createRecovery,visibleHost} from './three_y6a_recovery.js?v=y6a';
import {roundedFactory} from './three_y1_models.js?v=y1';
import {makeChefY2} from './three_y2b_chef.js?v=z2c12';
// T2.1: miniature landscape, physically seated chimney crown and soft animated cooking steam. Read-only presentation.
export function makeT1World(T){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,5,-5,.1,100),rounded=roundedFactory(T);
 const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.82,...extra});
 const mesh=(g,m,x,y,z,p=scene)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);o.castShadow=true;o.receiveShadow=true;return o;};
 const box=(m,x,y,z,w,h,d,p=scene)=>mesh(rounded(w,h,d,.045),m,x,y,z,p);
 const sphere=new T.SphereGeometry(1,18,12),ell=(m,x,y,z,a,b,c,p=scene)=>{const o=mesh(sphere,m,x,y,z,p);o.scale.set(a,b,c);return o;};
 const grass=material('#819f60'),darkGrass=material('#577a4a'),leaf=material('#6e985b'),leaf2=material('#93ad62'),bark=material('#78583d'),stone=material('#a69b80'),plaster=material('#e0c59b'),wood=material('#795038'),roof=material('#a85b40'),roofDark=material('#764332'),path=material('#cbb083'),glass=material('#c9c9a2',{emissive:'#ffb34c',emissiveIntensity:.06}),metal=material('#4d4b3e');
 const ground=mesh(new T.PlaneGeometry(110,110),grass,0,-.018,0);ground.rotation.x=-Math.PI/2;ground.castShadow=false;ground.name='t21-continuous-ground';box(stone,0,.17,-.6,4.9,.34,3.8);
 // Real recessed entrance, not a door painted on a solid wall.
 const ink=material('#2c3428'),copper=material('#ae6d3b',{metalness:.45,roughness:.43}),brass=material('#d8a75a',{metalness:.38}),teal=material('#386858'),cream=material('#ebd9a7'),red=material('#a44c3a'),violet=material('#a08eb4'),moss=material('#57754b');
 box(plaster,-1.48,1.35,-.6,1.70,2.35,3.55);box(plaster,1.48,1.35,-.6,1.70,2.35,3.55);box(plaster,0,2.20,-.6,1.28,.65,3.55);box(ink,0,1.05,-.45,1.25,1.72,.12);
 for(let i=0;i<24;i++){const x=-2.25+(i%12)*.40,z=i<12?1.28:-2.48;box(i%3===0?stone:material(i%3===1?'#b9ad8f':'#958c76'),x,.18+(i%2)*.05,z,.38,.24,.18);}
 const group=(x,y,z,p=scene)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};
 const rod=(m,a,b,r=.04,p=scene)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=mesh(new T.CylinderGeometry(r,r,v.length(),8),m,0,0,0,p);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
 const pot=(x,y,z,scale,p=scene)=>{const g=group(x,y,z,p);g.scale.setScalar(scale);mesh(new T.LatheGeometry([[0,0],[.27,0],[.54,.18],[.68,.48],[.69,.72],[.57,.91],[.59,1.02],[.49,1.02],[.47,.92],[.56,.68],[.53,.36],[.23,.12],[0,.12]].map(q=>new T.Vector2(...q)),32),copper,0,0,0,g);mesh(new T.TorusGeometry(.59,.055,8,32),brass,0,1.02,0,g).rotation.x=Math.PI/2;for(const k of [-1,1]){const h=mesh(new T.TorusGeometry(.19,.05,8,16),brass,k*.7,.71,0,g);h.rotation.y=Math.PI/2;box(wood,k*.75,.73,0,.16,.13,.26,g);}return g;};
 // Signature cookhouse annex: brick hearth, teal awning, giant copper cauldron chimney.
 box(stone,2.96,.24,-.25,1.6,.48,2.65);box(plaster,2.96,1.1,-.25,1.52,1.65,2.58);const annex=box(teal,3.02,2.1,-.25,1.88,.2,2.98);annex.rotation.z=-.19;
 for(let i=0;i<7;i++){const rooflet=box(i%2?teal:moss,3.03,2.22,-1.5+i*.43,1.92,.10,.41);rooflet.rotation.z=-.19;}
 // The annex is a grounded cookhouse, not a second roof-top cauldron.
 for(let j=0;j<5;j++)box(wood,3.72,.60+j*.21,-.22,.10,.17,.75);
 box(wood,3.72,1.75,-.22,.13,.12,.88);
 for(let j=0;j<3;j++){box(stone,3.65,.17+j*.16,1.08,.24,.14,.23);box(stone,3.42,.17+j*.16,1.08,.24,.14,.23);}

 for(const x of [-2.05,2.05]){rod(wood,[x,.43,1.31],[x>0?.75:-.75,2.36,1.31],.075);}
 for(let i=0;i<8;i++){const x=-2.24+i*.29;const slab=box(i%2?cream:teal,x,1.91,1.88,.29,.09,1.15);slab.rotation.x=.25;box(i%2?cream:teal,x,1.77,2.42,.28,.17,.07);}
 for(const x of [-2.32,-.12])rod(wood,[x,.1,2.39],[x,1.88,2.39],.05);
 box(wood,-1.18,.82,2.13,1.70,.16,.64);for(const x of [-1.85,-.51])box(wood,x,.42,2.13,.11,.82,.12);
 for(let j=0;j<3;j++){const x=-1.75+j*.53;box(wood,x,1.00,2.13,.48,.24,.40);for(let k=0;k<4;k++){ell(j===0?red:j===1?violet:leaf2,x+(k%2-.5)*.17,1.18+Math.floor(k/2)*.03,2.13+(Math.floor(k/2)-.5)*.16,.09,.11,.08);}}
 const stew=pot(3.55,.43,1.52,.52);for(let i=0;i<6;i++)box(stone,3.55+Math.cos(i*Math.PI/3)*.46,.19,1.52+Math.sin(i*Math.PI/3)*.46,.34,.38,.32);

 // Timber framing, deep pitched roof and individual overlapping clay tiles.
 const front=1.21,back=-2.41;
 for(const x of [-2.25,0,2.25])for(const z of [front,back])box(wood,x,1.35,z,.17,2.38,.18);
 for(const y of [.42,2.38])for(const z of [front,back])box(wood,0,y,z,4.8,.17,.16);
 for(const x of [-2.36,2.36]){box(wood,x,.43,-.6,.15,.16,3.65);box(wood,x,2.37,-.6,.15,.16,3.65);}
 const shape=new T.Shape();shape.moveTo(-2.5,0);shape.lineTo(2.5,0);shape.lineTo(0,1.55);shape.closePath();
 mesh(new T.ExtrudeGeometry(shape,{depth:3.85,bevelEnabled:false}),plaster,0,2.43,-2.53);
 for(const side of [-1,1]){
  const panel=box(roof,side*1.28,3.19,-.6,3.0,.19,4.25);panel.rotation.z=-side*.55;
  for(let row=0;row<5;row++)for(let j=0;j<8;j++){const x=side*(.23+row*.54),y=3.98-.62*Math.abs(x);const tile=box((row+j)%5===0?roofDark:roof,x,y,-2.53+j*.55,.59,.13,.59);tile.rotation.z=-side*.55;}
 }
 box(roofDark,0,4.02,-.6,.24,.22,4.36);
 // A single masonry flue rises through the left roof slope. Its stone collar
 // and copper socket carry the pot; overlapping bases eliminate any air gap.
 const chimney=group(-.72,0,-.70);chimney.name='t21-chimney';
 const flue=box(stone,0,3.61,0,.64,1.12,.66,chimney);flue.name='t21-flue';
 const mortar=material('#88745e'),brick=material('#b3a086'),brick2=material('#9c8d76');
 for(let row=0;row<4;row++){for(let k=0;k<2;k++)box((row+k)%2?brick:brick2,(k-.5)*.28,3.64+row*.14,.337,.26,.125,.045,chimney);box(mortar,-.337,3.61+row*.14,0,.045,.032,.62,chimney);}
 const flashing=box(roofDark,0,3.55,0,.93,.11,.92,chimney);flashing.rotation.z=.55;
 const collar=box(stone,0,4.13,0,.88,.19,.86,chimney);collar.name='t21-pot-support';
 const socket=mesh(new T.CylinderGeometry(.35,.39,.12,24),copper,0,4.27,0,chimney);socket.name='t21-pot-socket';

 // Hinge at left jamb; hero crosses the actual opening.
 const door=group(-.53,.22,1.34);door.name='t2-door-hinge';
 const doorPanel=box(wood,.53,.83,0,1.05,1.66,.13,door);doorPanel.name='t2-door-panel';
 for(let i=0;i<5;i++)box(i%2?wood:roofDark,.12+i*.20,.83,.077,.18,1.56,.045,door);
 box(brass,.53,.27,.10,.94,.08,.035,door);box(brass,.53,1.40,.10,.94,.08,.035,door);ell(brass,.91,.87,.12,.064,.064,.048,door);
 for(const x of [-.62,.62])box(stone,x,.97,1.39,.19,1.60,.25);
 for(let i=0;i<7;i++){const angle=Math.PI*i/6;const o=box(stone,Math.cos(angle)*.63,1.69+Math.sin(angle)*.35,1.40,.23,.25,.23);o.rotation.z=angle-Math.PI/2;}
 box(path,0,.12,1.65,1.44,.24,.46);
 function window(x,z,side=false){const g=new T.Group();g.position.set(x,1.50,z);if(side)g.rotation.y=Math.PI/2;scene.add(g);box(wood,0,0,0,1.06,.93,.16,g);box(glass,0,0,.09,.84,.72,.06,g);box(wood,0,0,.14,.06,.77,.06,g);box(wood,0,0,.14,.88,.06,.06,g);box(wood,0,-.49,.12,1.19,.12,.31,g);}
 window(-1.48,1.25);window(1.48,1.25);window(2.39,-.7,true);
 const sign=group(.98,2.59,1.76);sign.name='t2-oddpot-hanging-sign';rod(metal,[0,.16,0],[0,.53,0],.035,sign);rod(wood,[.72,2.96,1.3],[.98,3.12,1.76],.07);const plaque=box(teal,0,0,0,1.23,.63,.12,sign);box(brass,0,0,.08,1.13,.53,.025,sign);
 const icon=pot(0,-.22,.15,.36,sign);icon.scale.z=.18;
 for(const x of [-.43,.43])ell(brass,x,.18,.12,.05,.05,.04,sign);

 // Pot symbol on the sign; wordmark remains a separate 2D layer.
 // Copper crown and a hand-built roof ridge, distinctive silhouette rather than generic cabin.
 const crown=pot(0,4.33,0,.70,chimney);crown.name='t2-cauldron-crown';crown.userData.roofPot=true;
 // The base of the lathe is seated on top of the socket (4.33), not floating.
 const lip=group(0,4.33+.70*1.02,0,chimney);lip.name='t21-smoke-origin';
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ell(brass,Math.cos(a)*.39,4.31,Math.sin(a)*.39,.035,.026,.035,chimney);}

 for(const x of [-2.48,2.48]){box(roofDark,x,2.53,-.6,.19,.23,4.3);for(let j=0;j<9;j++)box(roofDark,x,2.43,-2.6+j*.49,.16,.20,.18);}

 for(const x of [-.69,.69]){box(metal,x,1.94,1.40,.08,.25,.08);box(glass,x,1.79,1.49,.18,.28,.18);box(wood,x,1.94,1.49,.23,.08,.23);}
 for(let i=0;i<7;i++){let z=1.6+i*.7;let x=Math.sin(i*.39)*.40;box(path,x,.02,z,1.45,.06,.77);}
 for(const x of [-3.2,3.2])for(let i=0;i<3;i++){box(wood,x,.36,1.9+i*.75,.13,.75,.13);box(wood,x,.44,2.25+i*.75,.10,.14,.78);}
 // Three distinct tree silhouettes, articulated branches and asymmetrical
 // overlapping leaf clusters. Shared meshes keep the near grove affordable.
 const canopyGeo=new T.IcosahedronGeometry(1,2);
 const pos=canopyGeo.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),n=1+.045*Math.sin(x*13+y*21+z*17)+.025*Math.cos(x*31-z*19);pos.setXYZ(i,x*n,y*n,z*n);}canopyGeo.computeVertexNormals();
 const leaves=[material('#53754b'),material('#6a8d50'),material('#87a55b'),material('#a0b768'),material('#476e52')];
 const trunks=[material('#826045'),material('#967052'),material('#6f5039')],pineGeo=new T.ConeGeometry(1,1,10),trees=[];
 const canopy=(g,m,x,y,z,a,b,c)=>{const o=mesh(canopyGeo,m,x,y,z,g);o.scale.set(a,b,c);return o;};
 function tree(x,z,h,kind,seed,far=false){
  const root=group(x,0,z);root.name='t21-tree-'+kind+'-'+seed;root.userData.kind=kind;
  const crown=group(0,h*.48,0,root);const a=(seed%3-1)*.10;
  rod(trunks[seed%3],[0,0,0],[a,h*.72,.03],h*.055,root);
  if(kind==='pine'){
   for(let j=0;j<4;j++){const q=mesh(pineGeo,leaves[(j+seed)%leaves.length],a,h*(.40+.16*j),0,root);q.scale.set(h*(.27-.048*j),h*.35,h*(.24-.04*j));q.rotation.y=j*.37;}
  }else{
   const wide=kind==='spreading'?1.13:.76;
   for(let j=0;j<5;j++){const angle=j*2.399+seed*.67,rx=Math.cos(angle)*h*.18*wide,rz=Math.sin(angle)*h*.14;
    rod(trunks[(seed+j)%3],[a,h*.39,0],[rx,h*(.61+.035*(j%3)),rz],h*.025,root);
    canopy(crown,leaves[(seed+j)%leaves.length],rx,h*(.18+.025*(j%3)),rz,h*(.19+.023*(j%2))*wide,h*(kind==='spreading'?.20:.27),h*.19);
   }
   canopy(crown,leaves[(seed+2)%5],a,h*.38,0,h*.23*wide,h*.25,h*.22);
   if(!far){for(let j=0;j<3;j++){const angle=j*2.094+seed,rx=Math.cos(angle)*h*.20*wide,rz=Math.sin(angle)*h*.17;canopy(crown,leaves[(j+2)%5],rx,h*.32,rz,h*.125,h*.135,h*.13);}}
  }
  if(far)root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
  else {for(let j=0;j<3;j++){const ang=j*2.094+seed;rod(trunks[seed%3],[0,.13,0],[Math.cos(ang)*h*.12,.018,Math.sin(ang)*h*.12],h*.025,root);}trees.push({crown,root,seed,kind});}
  return root;
 }
 const nearTrees=group(0,0,0);nearTrees.name='t21-near-grove';
 for(const [x,z,h,k,seed] of [[-4.55,-1.7,3.6,'spreading',1],[4.9,-1.2,3.35,'spreading',2],[-5.35,1.6,2.75,'pine',3],[5.5,2.0,2.35,'upright',4],[-3.55,-4.8,3.85,'upright',5],[3.8,-5.2,4.25,'pine',6],[-6.4,-4.9,3.25,'pine',7],[6.2,-4.9,3.15,'spreading',8]])nearTrees.add(tree(x,z,h,k,seed));

 for(let i=0;i<38;i++){let x=Math.sin(i*47.21)*8,z=Math.cos(i*32.1)*7;if(Math.abs(x)<3.0&&z>-3&&z<6)continue;ell(i%2?darkGrass:leaf2,x,.12,z,.24+(i%3)*.12,.13,.26);}
 for(const [x,z] of [[-3.2,.5],[3.0,1.1],[-4.0,2.5],[4.4,-.2]]){box(stone,x,.16,z,.52,.32,.49);for(let k=0;k<3;k++)ell(material(k===1?'#f5ce79':'#e3b1a0'),x+(k-1)*.14,.38,z,.065,.07,.065);}
 for(const x of [-2.9,2.9]){box(wood,x,.31,1.2,.57,.62,.55);box(roofDark,x,.61,1.2,.61,.08,.59);}
 const flags=[];for(let i=0;i<6;i++){const x=.5+i*.47,z=2.88,y=2.15-Math.sin(i*Math.PI/5)*.30;const flag=group(x,y,z);flag.name='t2-pennant-'+i;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.15,0,0,.15,0,0,0,-.32,0],3));g.computeVertexNormals();mesh(g,material(i%2?'#be794a':'#e0c080',{side:T.DoubleSide}),0,0,0,flag);flags.push(flag);}
 rod(wood,[.35,2.24,2.88],[2.94,2.24,2.88],.022);rod(wood,[2.94,0,2.88],[2.94,2.27,2.88],.065);
 const flora=[];for(let i=0;i<38;i++){const x=Math.sin(i*31.37)*4.9,z=2+Math.cos(i*12.79)*3.7;if(Math.abs(x)<1.05||Math.abs(x)<2.4&&z<2.6)continue;const g=group(x,.02,z);for(let k=0;k<3;k++){const o=ell(k%2?leaf:leaf2,(k-1)*.10,.13,0,.038,.16,.047,g);o.rotation.z=(k-1)*.44;}if(i%3===0){rod(moss,[0,.06,0],[0,.33,0],.018,g);ell(i%2?cream:red,0,.34,0,.084,.052,.084,g);}flora.push(g);}
 // Landscape silhouette and winding distant trail, layered rather than empty backdrop.
 const landscape=group(0,0,0);landscape.name='t21-layered-landscape';
 const mid=group(0,0,0,landscape);mid.name='t21-midground';
 const distant=group(0,0,0,landscape);distant.name='t21-distant-ridges';
 const farMat=[material('#63856a'),material('#78977a'),material('#91aa8d'),material('#9eb6a7')];
 // Rounded but unequal ridges recede through fog; no identical row of spheres.
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){const x=-20+i*8.2+(j%2)*3.0,z=-10-j*7-(i%3)*1.4;const hill=ell(farMat[j+1],x,-.75,z,6.5+(i%2)*1.8,2.4+j*.9+(i%3)*.55,4.3+j*1.5,distant);hill.castShadow=false;hill.receiveShadow=false;}
 for(let i=0;i<11;i++){const x=-14+i*2.75+Math.sin(i*2.7)*.8,z=-8.5-(i%4)*1.2;mid.add(tree(x,z,1.8+(i%3)*.65,i%3===0?'spreading':'pine',20+i,true));}
 // The road winds behind the right wing into the woods, not to a platform edge.
 const trailMat=material('#b9a37a'),edgeMat=material('#998d67');
 for(let i=0;i<17;i++){const z=5.2-i*.92,x=4.35+Math.sin(i*.34)*.7+i*.12;const o=ell(trailMat,x,-.003,z,.51+(i%2)*.08,.025,.75,mid);o.castShadow=false;}
 for(let i=0;i<9;i++){const x=-4.5-i*.29,z=-1.2-i*.55;box(wood,x,.25,z,.11,.51,.11,mid);if(i<8)rod(wood,[x,.37,z],[x-.29,.37,z-.55],.042,mid);}
 const fore=group(0,0,0);fore.name='t21-foreground-detail';
 for(let i=0;i<24;i++){const z=3.7+(i%5)*.62,x=(i%2?-1:1)*(1.3+(i%6)*.59)+Math.sin(i*5)*.13;if(Math.abs(x)<1.1)continue;const rock=ell(i%3?stone:edgeMat,x,.045,z,.13+(i%3)*.055,.07,.10,fore);rock.rotation.y=i*.71;}
 for(const [x,z] of [[-3.7,3.6],[3.25,4.5],[-2.65,5.2],[4.15,3.5]]){const g=group(x,.015,z,fore);for(let j=0;j<4;j++){const a=j*2.4,rx=Math.cos(a)*.17,rz=Math.sin(a)*.13;rod(moss,[rx,0,rz],[rx,.22+(j%2)*.08,rz],.012,g);ell(j%2?cream:violet,rx,.25+(j%2)*.08,rz,.065,.046,.063,g);}}
 // Grounded window box, herbs and hanging pepper strings add miniature craft.
 box(wood,1.48,.96,1.53,1.06,.23,.34);
 for(let j=0;j<7;j++){const x=1.08+j*.13;ell(leaves[j%5],x,1.13,1.55,.13,.14,.10);if(j%2===0)ell(j%3?red:cream,x,1.23,1.62,.057,.055,.055);}
 for(let j=0;j<5;j++){const x=-.32-j*.07,y=1.66-j*.055;rod(bark,[x,y+.05,2.43],[x,y-.01,2.43],.012);const pepper=ell(red,x,y-.065,2.43,.035,.092,.035);pepper.rotation.z=-.24;}

 const motes=[];const moteMat=new T.MeshBasicMaterial({color:'#fff2a8',transparent:true,opacity:.5});for(let i=0;i<18;i++)motes.push(ell(moteMat,0,0,0,.027,.027,.027));
 const chef=makeChefY2(T,rounded,true);chef.root.name='t2-chef';chef.root.scale.setScalar(.88);scene.add(chef.root);
 const slime=new T.Group();scene.add(slime);const slimeBody=ell(material('#83c7a2'),0,.27,0,.32,.31,.29,slime);for(const x of [-.10,.1])ell(wood,x,.33,.25,.035,.04,.025,slime);
 const mushroom=new T.Group();scene.add(mushroom);ell(plaster,0,.19,0,.12,.23,.12,mushroom);ell(material('#b96c51'),0,.40,0,.27,.15,.26,mushroom);for(const x of [-.10,.10])ell(plaster,x,.51,.04,.055,.035,.06,mushroom);
 const cloudMat=material('#fff0d5'),clouds=[];for(let i=0;i<3;i++){const g=new T.Group();scene.add(g);for(let k=0;k<4;k++)ell(cloudMat,(k-1.5)*.48,Math.sin(k*2)*.12,0,.55,.27,.35,g);clouds.push(g);}
 // Soft procedural texture works in real Three AND headless geometry tests.
 // Each billboard has its own lifetime opacity: no visible hard sphere bubbles.
 const texSize=64,pixels=new Uint8Array(texSize*texSize*4);
 for(let y=0;y<texSize;y++)for(let x=0;x<texSize;x++){const u=(x+.5)/texSize*2-1,v=(y+.5)/texSize*2-1,r=Math.hypot(u,v),edge=Math.max(0,1-r*r),noise=.80+.13*Math.sin(u*12+v*8)+.07*Math.cos(v*17-u*6),i=(y*texSize+x)*4;pixels[i]=255;pixels[i+1]=248;pixels[i+2]=233;pixels[i+3]=Math.round(255*edge*edge*noise);}
 const steamTexture=new T.DataTexture(pixels,texSize,texSize,T.RGBAFormat);steamTexture.needsUpdate=true;steamTexture.minFilter=T.LinearFilter;steamTexture.magFilter=T.LinearFilter;
 const smoke=[];for(let i=0;i<10;i++){const m=new T.SpriteMaterial({map:steamTexture,color:'#fff3d9',transparent:true,opacity:0,depthWrite:false});const o=new T.Sprite(m);o.name='t21-steam-'+i;o.renderOrder=3;scene.add(o);smoke.push(o);}
 const smokeOrigin=new T.Vector3();lip.getWorldPosition(smokeOrigin);

 const sky=new T.HemisphereLight('#fff0d0','#61784b',1.35),sun=new T.DirectionalLight('#ffe0a5',2.5);
 sun.name='t2-moving-sun';sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:45});sun.shadow.bias=-.00025;sun.shadow.normalBias=.045;sun.shadow.radius=2;
 scene.add(sky,sun,sun.target);sun.target.position.set(0,0,0);
 const warm=new T.PointLight('#ffb458',0,5,1.7);warm.position.set(0,1.8,2.6);scene.add(warm);
 const moonlight=new T.DirectionalLight('#a9c6ff',.25);moonlight.position.set(6,8,-2);scene.add(moonlight);
 const sunOrb=ell(new T.MeshBasicMaterial({color:'#ffebaf'}),0,0,0,.42,.42,.42),moonOrb=ell(new T.MeshBasicMaterial({color:'#dce9ff'}),0,0,0,.29,.29,.29);
 sunOrb.name='t2-solar-disc';moonOrb.name='t2-lunar-disc';sunOrb.castShadow=moonOrb.castShadow=false;
 const moonMark=ell(new T.MeshBasicMaterial({color:'#b9d0e6'}),0,0,0,.09,.075,.06,moonOrb);moonMark.position.set(.11,.13,.24);
 const bgDay=new T.Color('#97c6cc'),bgDusk=new T.Color('#d8a583'),bgNight=new T.Color('#283a59'),bg=new T.Color();
 const colorA=new T.Color(),colorB=new T.Color();let modeBefore='',entryX=0,entryZ=2.95;
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 function update(t,night,reduced=false,presentation={}){const time=reduced?0:t,mode=presentation.mode||'title',hour=presentation.hour??(night?20.5:8.5),progress=presentation.progress||0;
  if(mode!==modeBefore&&mode==='enter'){entryX=chef.root.position.x;entryZ=chef.root.position.z||2.95;}modeBefore=mode;
  if(mode==='enter'){
   const approach=smooth(progress/.42),cross=smooth((progress-.52)/.35);chef.root.position.set(entryX*(1-approach),.12,entryZ+(1.96-entryZ)*approach-1.28*cross);
   door.rotation.y=Math.PI*.57*smooth((progress-.34)/.24)*(1-smooth((progress-.88)/.12));chef.update(time,{moving:progress<.42||progress>.52&&progress<.87,facing:'back',working:progress>.35&&progress<.52,carrying:false});
   if(progress>.35&&progress<.52)chef.rig.arms[0].rotation.x=-1.25;chef.root.visible=progress<.84;
  }else{const cycle=time%18,walk=cycle<5||cycle>=9&&cycle<14,p=cycle<5?cycle/5:cycle<9?1:cycle<14?1-(cycle-9)/5:0;chef.root.visible=true;door.rotation.y=0;chef.root.position.set(-.65+2.25*p,.04,3.05);chef.update(time*.64,{moving:walk&&!reduced,facing:cycle<9?'right':'left',working:false,carrying:false});}
  slime.position.set(2.9+Math.sin(time*.38)*.55,.03+Math.max(0,Math.sin(time*2.1))*.15,3.7+Math.cos(time*.38)*.38);slimeBody.scale.y=.30+Math.sin(time*3.1)*.045;
  mushroom.position.set(-2.8+Math.sin(time*.27)*.65,.03,3.6+Math.cos(time*.27)*.38);mushroom.rotation.z=Math.sin(time*2)*.09;
  clouds.forEach((c,i)=>c.position.set(-7+i*5.5+Math.sin(time*.052+i)*2.5,6.4+i*.4,-6-i*.8));
  smoke.forEach((o,i)=>{const age=(time*.20+i*.103+(i%3)*.013)%1,drift=age*age*.90;
   o.position.set(smokeOrigin.x+drift+Math.sin(age*6+time*.56+i*.4)*age*.12,smokeOrigin.y+age*1.66,smokeOrigin.z+Math.sin(age*3.5+i*.4)*age*.23);
   const size=.19+age*.76;o.scale.set(size*(1+age*.25),size*.86,1);o.material.rotation=Math.sin(i*1.73+time*.25)*.55;
   o.material.opacity=.44*smooth(age/.13)*(1-smooth((age-.47)/.53))*(1-night*.30);
  });
  trees.forEach(({crown,kind,seed})=>{if(kind!=='pine'){crown.rotation.z=Math.sin(time*.85+seed*.73)*.018;crown.rotation.x=Math.sin(time*.72+seed)*.012;}});

  sign.rotation.z=Math.sin(time*1.7)*.055;flags.forEach((g,i)=>{g.rotation.x=Math.sin(time*2.4+i*.73)*.26;g.rotation.z=Math.sin(time*1.7+i)*.09;});flora.forEach((g,i)=>{g.rotation.z=Math.sin(time*1.35+i*.8)*.12;});
  const solar=(hour-6)/12*Math.PI,alt=Math.sin(solar),day=smooth((alt+.12)/.32),evening=(1-smooth(Math.abs(alt)/.48))*day;
  sun.position.set(-Math.cos(solar)*12,Math.max(.9,alt*12),5+Math.sin(time*.12)*.45);sun.intensity=day*(1.6+Math.max(0,alt)*1.0)*(reduced?1:.93+.07*Math.sin(time*.48));sun.color.copy(colorA.set('#fff1cb').lerp(colorB.set('#ffb16a'),evening));
  sky.color.copy(colorA.set('#9bb6f2').lerp(colorB.set('#fff0d0'),day));sky.intensity=.50+day*1.05;moonlight.intensity=(1-day)*.64;glass.emissiveIntensity=.08+(1-day)*1.8;warm.intensity=(1-day)*(3.7+Math.sin(time*3.6)*.18);
  moteMat.opacity=.16+(1-day)*.65;motes.forEach((o,i)=>{o.position.set(Math.sin(i*38.6+time*.19)*4.0,.6+(Math.sin(time*.7+i*1.9)+1)*.8,2.2+Math.cos(i*12.5+time*.22)*2.2);o.visible=!reduced;});
  // Celestial discs placed in a high sky layer in camera space, independent orbits.
  const right=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion),back=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion),center=camera.position.clone().addScaledVector(back,36);
  const h=camera.top,w=camera.right,moonPhase=((hour+6)%24)/24*Math.PI*2;
  sunOrb.position.copy(center).addScaledVector(right,-Math.cos(solar)*w*.78).addScaledVector(up,h*(.25+.47*Math.max(0,alt)));sunOrb.visible=alt>-.07;
  moonOrb.position.copy(center).addScaledVector(right,Math.cos(moonPhase)*w*.8).addScaledVector(up,h*(.24+.42*Math.max(0,-alt)));moonOrb.visible=alt<.18;
  bg.copy(bgNight).lerp(bgDay,day).lerp(bgDusk,evening*.75);
  scene.background=null;if(!scene.fog)scene.fog=new T.Fog(bg,18,49);else scene.fog.color.copy(bg);scene.userData.sky='linear-gradient(180deg,#'+bg.clone().multiplyScalar(.72).getHexString()+' 0%,#'+bg.getHexString()+' 45%,#'+bg.clone().lerp(new T.Color('#e8d7a4'),day*.28).getHexString()+' 100%)';
 }
 function resize(w,h){const aspect=w/Math.max(1,h),v=Math.max(9.4,10.0/aspect);camera.left=-v*aspect/2;camera.right=v*aspect/2;camera.top=v/2;camera.bottom=-v/2;camera.position.set(6.6,5.9,12.3);camera.lookAt(.35,2.65,.25);camera.updateProjectionMatrix();}

 return {scene,camera,update,resize,door,chef,sun,sunOrb,moonOrb,crown,chimney,smoke,smokeOrigin,trees};
}
export function enableT1(){
 let state=null,pending=false;const recovery=createRecovery();
 function leave(){if(!state)return;const {renderer,world,host}=state;state=null;const gs=new Set(),ms=new Set();world.scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of [].concat(o.material||[]))ms.add(m)});gs.forEach(g=>g.dispose());const textures=new Set();ms.forEach(m=>{if(m.map)textures.add(m.map);m.dispose();});textures.forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();host.dataset.t1Renderer='2d';host.style.background='';}
 function draw(host,night,now,reduced,presentation){
  if(!visibleHost(host))return;if(state&&state.host!==host)leave();
  if(!state){if(!recovery.canTry())return;const T=sharedThree.value;if(!T){if(!pending){pending=true;sharedThree.tryLoad().finally(()=>{pending=false});}return;}
   let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.domElement.dataset.oddpotTitle='3d';renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(state?.renderer===renderer){leave();recovery.fail();}});const world=makeT1World(T);host.append(renderer.domElement);state={renderer,world,host,w:0,h:0,start:now};}catch(e){renderer?.dispose();recovery.fail();console.warn('T1 exterior fallback',e);return;}
  }
  try{const {renderer,world}=state,w=host.clientWidth,h=host.clientHeight;if(w!==state.w||h!==state.h){renderer.setSize(w,h,false);world.resize(w,h);state.w=w;state.h=h;}world.update((now-state.start)/1000,night,reduced,presentation);host.style.background=world.scene.userData.sky||'';renderer.render(world.scene,world.camera);host.dataset.t1Renderer='3d';recovery.success();}catch(e){leave();recovery.fail();console.warn('T1 exterior fallback',e);}
 }
 globalThis.__oddpotTitleRenderer={draw,leave,retry(){recovery.reset();sharedThree.reset();}};
}
