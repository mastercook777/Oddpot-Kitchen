import {makeOrganicCanopy,makeArtRock,makeArtShrub,makeArtGrass,makeNeedleCanopy,vegetationPocketPlan} from './three_y5d_landscape.js?v=art02a2';
import {makeLD02Weather} from './three_ld02_weather.js?v=cb3-ld02d';
import {oddpotCelestialAt} from './celestial_clock.js?v=cb3-art03';
import {sharedThree,createRecovery,visibleHost} from './three_y6a_recovery.js?v=y6a';
import {roundedFactory} from './three_y1_models.js?v=y1';
import {makeChefY2} from './three_y2b_chef.js?v=z2c12-nf04d4';
import {makeLivingCrew} from './three_ld01_crew.js?v=nf04d2';
import {createWeaponRig} from './three_y3b_weapon_pose.js?v=z2c4-nf04d4';
import {applyArm} from './three_y3d_pose.js?v=y5c3';
import {nfBoarThrustPose,nfBoarGait} from './field_v04.js?v=nf04b-nf04d1';
// T2.3: T2.1 canopy language; chapter-scale forest and thermal canyon; authored day/door performances.
// ART03: local vertex shading, no repeated surface texture.
// Preserve the shared leaf topology and bake a soft interior-to-tip occlusion gradient.
export function shadeT1Canopy(geometry,verticesPerLeaf){
 const p=geometry.attributes.position,c=geometry.attributes.color;
 for(let i=0;i<p.count;i++){
  const height=Math.max(0,Math.min(1,(p.getY(i)+.32)/1.25));
  const radius=Math.min(1,Math.hypot(p.getX(i),p.getZ(i))/.92);
  const tip=(i%verticesPerLeaf)/(verticesPerLeaf-1);
  const shade=.52+.24*height+.16*radius+.08*tip;
  c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade);
 }
 c.needsUpdate=true;return geometry;
}
export function makeT1World(T){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,5,-5,.1,160),rounded=roundedFactory(T);
 const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.76,...extra});
 const mesh=(g,m,x,y,z,p=scene)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);o.castShadow=true;o.receiveShadow=true;return o;};
 const box=(m,x,y,z,w,h,d,p=scene)=>mesh(rounded(w,h,d,.045),m,x,y,z,p);
 const sphere=new T.SphereGeometry(1,18,12),ell=(m,x,y,z,a,b,c,p=scene)=>{const o=mesh(sphere,m,x,y,z,p);o.scale.set(a,b,c);return o;};
 const grass=material('#83a94c'),darkGrass=material('#3e683b'),leaf=material('#6e985b'),leaf2=material('#93ad62'),bark=material('#78583d'),stone=material('#a69b80'),plaster=material('#eacb91',{roughness:.88}),wood=material('#895234',{roughness:.82}),roof=material('#b75b36'),roofDark=material('#764332'),path=material('#cbb083'),glass=material('#c9c9a2',{emissive:'#ffb34c',emissiveIntensity:.06}),metal=material('#4d4b3e');
 // One continuous terrain surface. Camera-relative coordinates are used
 // for chapter landmarks, never a second slab over the underlying grass.
 const axisLength=Math.hypot(6.25,12.05),rx=12.05/axisLength,rz=-6.25/axisLength;
 const landPoint=(u,d)=>[.35+rx*u+rz*d,.25+rz*u-rx*d];
 const landAcross=(x,z)=>(x-.35)*rx+(z-.25)*rz;
 const landDepth=(x,z)=>(x-.35)*rz-(z-.25)*rx;
 const sat=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=sat(v);return v*v*(3-2*v);};
 // ART05: a single watershed, with a monotonic hydraulic grade.
 const valleyCenter=d=>2.95+.65*Math.sin((d-16)*.31)+1.35*ease((d-23)/7)-.42*(1-ease((d-14)/3));
 const fallStart=20.1,fallEnd=20.78,fallDrop=.86;
 const riverLevel=d=>.09+.018*(d-13.8)+fallDrop*ease((d-fallStart)/(fallEnd-fallStart))+.20*ease((d-24.0)/3.2);
 const riverHalf=d=>.39+.10*Math.exp(-Math.pow((d-17.1)/2,2))+.40*Math.exp(-Math.pow((d-19.35)/.95,2))-.10*Math.exp(-Math.pow((d-20.8)/.65,2))+.055*Math.sin(d*.54);
 const canyonEnvelope=d=>ease((d-12.2)/3)*(1-ease((d-29)/3.7));
 const canyonSlope=(u,d)=>{const a=Math.abs(u-valleyCenter(d)),bank=ease((a-.72)/1.35)*(1-ease((a-2.8)/3.3));
  return canyonEnvelope(d)*bank*(.65+.33*Math.sin(d*.34+Math.sign(u-valleyCenter(d))*.7)+.14*Math.cos(d*.82+u*.73));};
 const terrainHeight=(x,z)=>{const u=landAcross(x,z),d=landDepth(x,z),near=sat((Math.hypot(x*.85,z*.78)-5)/4);
  const base=-.018+near*(.22*Math.sin(x*.31+z*.15)+.16*Math.cos(z*.35-x*.17)+.12*Math.sin(z*.51+x*.2));
  const hills=ease((d-7)/7)*(1-ease((d-29)/12))*(.44+.17*Math.sin(u*.32+d*.17)+.15*Math.cos(u*.28-d*.24));
  const west=1.02*Math.exp(-Math.pow((u+4.1+.10*(d-19))/4.7,2)-Math.pow((d-20)/7.8,2));
  const east=1.45*Math.exp(-Math.pow((u-7.0-.10*(d-20))/4.6,2)-Math.pow((d-24)/8.1,2));
  const far=ease((d-23)/8)*(1-ease((d-55)/16))*(3.05*Math.exp(-Math.pow((u+10+.09*d)/6.4,2))+3.15*Math.exp(-Math.pow((u-9.5)/7,2))+1.15*Math.exp(-Math.pow((u+1.5)/7.8,2)))*(.91+.09*Math.cos(d*.18+u*.30));
  const land=base+hills+west+east+far+canyonSlope(u,d),a=Math.abs(u-valleyCenter(d)),half=riverHalf(d),level=riverLevel(d);
  const fallCut=.36*Math.exp(-Math.pow((d-20.45)/.85,2));
  const bed=level-.37-fallCut+.10*ease(a/(half+.20));
  const bank=level+.12+(.48+.16*Math.sin(d*.47+u*.5))*ease((a-half)/.95);
  const channel=bed+(bank-bed)*ease((a-half+.04)/.38);
  const carve=canyonEnvelope(d)*(1-ease((a-half-.33)/1.52));
  return land+(channel-land)*carve;};
 const terrainGrade=(u,d)=>{const step=.28,[ax,az]=landPoint(u-step,d),[bx,bz]=landPoint(u+step,d),[cx,cz]=landPoint(u,d-step),[dx,dz]=landPoint(u,d+step);return Math.hypot(terrainHeight(bx,bz)-terrainHeight(ax,az),terrainHeight(dx,dz)-terrainHeight(cx,cz))/(2*step);};
 const ridgeHeight=(x,z,_layer)=>terrainHeight(x,z);
 const terrainSegments=180,terrainGeo=new T.PlaneGeometry(160,160,terrainSegments,terrainSegments);terrainGeo.rotateX(-Math.PI/2);
 const gp=terrainGeo.attributes.position,guv=terrainGeo.attributes.uv,gcolors=[],grassTint=new T.Color(),grassLight=new T.Color('#bad07b'),distanceTint=new T.Color('#80a9a7'),cliffTint=new T.Color('#a8ab9f'),soilTint=new T.Color('#dfc394'),contactTint=new T.Color('#55754c'),riverTint=new T.Color('#7eb6ab');
 // Soft, irregular edges are part of the continuous terrain, not raised tiles.
 const frontPath=z=>Math.sin((z-1.6)*.56)*.40;
 const sidePath=z=>4.35+Math.sin((5.2-z)/.92*.34)*.7+(5.2-z)/.92*.12;
 const pathMask=(x,z)=>{
  const edge=.12*Math.sin(x*2.1+z*1.8)+.06*Math.cos(z*3.1-x*1.3);
  const front=ease((z-1.1)/.4)*(1-ease((z-13)/2))*(1-ease((Math.abs(x-frontPath(z))-(.62+Math.max(0,z-4)*.035+edge))/.30));
  const side=ease((z+9.6)/1.1)*(1-ease((z-5.4)/.6))*(1-ease((Math.abs(x-sidePath(z))-(.42+edge))/.32));
  return Math.max(front,side);
 };
 // ART08: authored camera-space meadow masses, shared by ground pigment and props.
 const meadowSites=[[-4.1,-5.3,1.18,.85],[-3.1,-7.6,1.24,.91],[-4.4,-10.4,1.38,1.12],[-3.6,-12.8,1.18,.86],[3.7,-4.6,1.08,.82],[3.8,-7.5,1.42,.93],[4.1,-10.3,1.25,1.0],[3.6,-13.1,1.18,.88],[-1.7,-8.8,.72,.66],[1.6,-10.7,.80,.69],[-3.6,2.0,.86,.76],[3.8,1.0,.94,.72]];
 const meadowMass=(u,d)=>{let q=0;for(const [cu,cd,ru,rd] of meadowSites){const a=(u-cu)/ru,b=(d-cd)/rd,e=a*a+b*b,edge=.15*Math.sin(u*3.7+d*1.9)+.10*Math.cos(d*3.2-u*2.1);q=Math.max(q,1-ease((e-.32+edge)/1.45));}return q;};
 const mossTint=new T.Color('#648747'),warmGrass=new T.Color('#b2bf76'),dryGrass=new T.Color('#bfae75');
 const grid=v=>v*(.46+.54*(v/80)**2);
 for(let i=0;i<gp.count;i++){const u=grid(gp.getX(i)),d=grid(-gp.getZ(i)),[x,z]=landPoint(u,d);gp.setXYZ(i,x,terrainHeight(x,z),z);// UVs remain unused by the untextured terrain.
  const q=.5+.22*Math.sin(x*.43+z*.37)+.16*Math.cos(z*.77-x*.32),fade=ease((d-8)/24);
  grassTint.set('#85aa58').lerp(grassLight,sat(q)).lerp(distanceTint,fade*.83);
  const meadow=sat(.5+.22*Math.sin(x*.37+z*.24)+.20*Math.cos(z*.51-x*.31));
  const meadowPatch=sat(.50+.27*Math.sin(x*.73+z*.49)+.18*Math.cos(z*.86-x*.58));
  grassTint.lerp(grassLight,meadow*(1-fade)*.28).lerp(darkGrass.color,meadowPatch*meadowPatch*(1-fade)*.13);
  const nearDetail=(1-fade)*ease((z+1)/3),patchA=sat(.5+.34*Math.sin(x*1.31+Math.sin(z*.69)*1.7)+.26*Math.cos(z*1.18-x*.48)),patchB=sat(.5+.24*Math.sin(x*3.4+z*1.6)+.22*Math.cos(z*2.7-x*1.9));
  const authored=meadowMass(u,d),clear=1-pathMask(x,z),front=ease((-d-1)/4)*(1-ease((-d-16)/5));
  grassTint.lerp(contactTint,nearDetail*patchA*patchA*.31).lerp(warmGrass,nearDetail*patchB*.20);
  grassTint.lerp(mossTint,authored*clear*.72).lerp(dryGrass,front*clear*(1-authored)*patchA*.23);
  const verge=pathMask(x,z);grassTint.lerp(soilTint,nearDetail*4*verge*(1-verge)*(.20+.16*patchB));
  const wallDist=Math.hypot(Math.max(0,Math.abs(x)-2.65),Math.max(0,Math.abs(z+.5)-2.05));
  grassTint.lerp(contactTint,Math.exp(-wallDist*wallDist*2.8)*.27);
  // A continuous shaded woodland floor links mid and distant groves without painting a hard-edged slab.
  const woodland=Math.exp(-Math.pow((u+3.6+.18*(d-18))/2.9,2)-Math.pow((d-18)/5.8,2))*ease((d-9)/4);const groveFloor=sat(.58+.25*Math.sin(u*1.27+d*.71)+.17*Math.cos(u*.92-d*1.29));
  grassTint.lerp(darkGrass.color,woodland*(.46+.33*groveFloor));
  const upland=ease((d-10)/6)*(1-ease((d-30)/8)),patch=sat(.5+.28*Math.sin(u*.89+d*.42)+.18*Math.sin(u*1.81-d*.62));grassTint.lerp(grassLight,upland*patch*.26);
  const riverMargin=ease((d-13)/3)*(1-ease((d-29)/5))*Math.exp(-Math.pow((Math.abs(u-valleyCenter(d))-.72)/.32,2));grassTint.lerp(riverTint,riverMargin*.38);
  const grade=terrainGrade(u,d),a=Math.abs(u-valleyCenter(d)),bank=canyonEnvelope(d)*ease((a-riverHalf(d))/.4)*(1-ease((a-1.75)/1.35))*ease((grade-.23)/.47);const farRock=ease((d-29)/8)*ease((grade-.32)/.45);grassTint.lerp(cliffTint,farRock*.28);grassTint.lerp(cliffTint,bank*.57);
  grassTint.lerp(soilTint,pathMask(x,z)*.93);
  gcolors.push(grassTint.r,grassTint.g,grassTint.b);}
 terrainGeo.setAttribute('color',new T.Float32BufferAttribute(gcolors,3));terrainGeo.computeVertexNormals();
 // Sample the exact rendered triangular ground, not the unsampled height function.
 const gridCoords=Array.from({length:terrainSegments+1},(_,i)=>grid(-80+i*160/terrainSegments));
 function gridCell(v){let l=0,h=terrainSegments;while(h-l>1){const m=(l+h)>>1;if(gridCoords[m]<=v)l=m;else h=m;}return l;}
 function surfaceY(u,d){const i=gridCell(u),j=gridCell(d),s=sat((u-gridCoords[i])/(gridCoords[i+1]-gridCoords[i])),t=sat((d-gridCoords[j])/(gridCoords[j+1]-gridCoords[j]));
  const at=(x,y)=>gp.getY((terrainSegments-y)*(terrainSegments+1)+x),a=at(i,j),b=at(i+1,j),c=at(i,j+1),e=at(i+1,j+1);return t<=s?a+(b-a)*s+(e-b)*t:a+(e-c)*s+(c-a)*t;}
 const ground=mesh(terrainGeo,material('#ffffff',{vertexColors:true,roughness:.93,metalness:0}),0,0,0);ground.castShadow=false;ground.name='t21-continuous-ground';box(stone,0,.17,-.6,4.9,.34,3.8);

 // Real recessed entrance, not a door painted on a solid wall.
 const ink=material('#2c3428'),copper=material('#ae6d3b',{metalness:.45,roughness:.43}),brass=material('#d8a75a',{metalness:.38}),teal=material('#386858'),cream=material('#ebd9a7'),red=material('#a44c3a'),violet=material('#a08eb4'),moss=material('#57754b');
 box(plaster,-1.48,1.35,-.6,1.70,2.35,3.55);box(plaster,1.48,1.35,-.6,1.70,2.35,3.55);box(plaster,0,2.20,-.6,1.28,.65,3.55);box(ink,0,1.05,-.45,1.25,1.72,.12);
 for(let i=0;i<24;i++){const x=-2.25+(i%12)*.40,z=i<12?1.28:-2.48;box(i%3===0?stone:material(i%3===1?'#b9ad8f':'#958c76'),x,.18+(i%2)*.05,z,.38,.24,.18);}
 const group=(x,y,z,p=scene)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};
 const rodGeo=new T.CylinderGeometry(1,1,1,8);
 const rod=(m,a,b,r=.04,p=scene)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=mesh(rodGeo,m,0,0,0,p);o.scale.set(r,v.length(),r);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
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
 for(const x of [-2.32,-.79]){const post=rod(wood,[x,.1,2.39],[x,1.88,2.39],.05);post.name='t23b-awning-post';}box(wood,-1.55,1.88,2.39,1.78,.10,.10);
 box(wood,-1.18,.82,2.13,1.70,.16,.64);for(const x of [-1.85,-.51])box(wood,x,.42,2.13,.11,.82,.12);
 for(let j=0;j<3;j++){const x=-1.75+j*.53;box(wood,x,1.00,2.13,.48,.24,.40);for(let k=0;k<4;k++){ell(j===0?red:j===1?violet:leaf2,x+(k%2-.5)*.17,1.18+Math.floor(k/2)*.03,2.13+(Math.floor(k/2)-.5)*.16,.09,.11,.08);}}
 const stew=pot(3.55,.43,1.52,.52);for(let i=0;i<6;i++)box(stone,3.55+Math.cos(i*Math.PI/3)*.46,.19,1.52+Math.sin(i*Math.PI/3)*.46,.34,.38,.32);

 // Timber framing, deep pitched roof and individual overlapping clay tiles.
 const front=1.21,back=-2.41;
 for(const x of [-2.25,0,2.25])for(const z of [front,back]){if(x===0&&z===front){box(wood,0,2.24,z,.17,.59,.18);continue;}const post=box(wood,x,1.35,z,.17,2.38,.18);post.name='t23b-frame-post';}
 for(const y of [.42,2.38])for(const z of [front,back]){if(y===.42&&z===front){for(const side of [-1,1])box(wood,side*1.54,y,z,1.72,.17,.16);continue;}box(wood,0,y,z,4.8,.17,.16);}
 for(const x of [-2.36,2.36]){box(wood,x,.43,-.6,.15,.16,3.65);box(wood,x,2.37,-.6,.15,.16,3.65);}
 const shape=new T.Shape();shape.moveTo(-2.5,0);shape.lineTo(2.5,0);shape.lineTo(0,1.55);shape.closePath();
 mesh(new T.ExtrudeGeometry(shape,{depth:3.85,bevelEnabled:false}),plaster,0,2.43,-2.53);
 // Work in the exact same sloped coordinate system as the substrate. The
 // former tile centers were too low and the large board hid their faces.
 const roofAngle=Math.atan2(1.55,2.5),roofSlope=3.05,roofDepth=4.30,roofRows=7,roofCols=13,roofPlanes=[];
 const tileGeometry=new T.BoxGeometry(.51,.075,.326,2,1,6),tp=tileGeometry.attributes.position;
 for(let i=0;i<tp.count;i++){const z=tp.getZ(i)/.163,x=tp.getX(i)/.255;tp.setY(i,tp.getY(i)+.052*(1-z*z)+.014*(1-x*x));}
 tileGeometry.computeVertexNormals();
 const tileMat=material('#ffffff',{roughness:.94}),tilePalette=['#a45e43','#a75b3e','#b46b4c','#97543c','#bd7350','#ad6447','#a05b45'];
 const dummy=new T.Object3D(),tileColor=new T.Color();
 const random=(i)=>{const f=Math.sin(i*78.233+19.17)*43758.5453;return f-Math.floor(f);};
 for(const side of [-1,1]){
  const slope=group(side*1.28,3.19,-.6);slope.rotation.z=-side*roofAngle;slope.name='t22-roof-slope-'+side;
  const panel=box(roofDark,0,0,0,roofSlope,.19,roofDepth,slope);panel.name='t22-roof-substrate';
  const tiles=new T.InstancedMesh(tileGeometry,tileMat,roofRows*(roofCols+1));tiles.name='t22-clay-tiles';tiles.castShadow=true;tiles.receiveShadow=true;slope.add(tiles);
  const centers=[];let index=0;
  for(let row=0;row<roofRows;row++){
   const u=-roofSlope/2+.225+row*.432;const shift=row%2?.16:0;
   for(let j=0;j<=roofCols;j++){
    const left=Math.max(-roofDepth/2,-roofDepth/2+j*.33-shift),right=Math.min(roofDepth/2,-roofDepth/2+(j+1)*.33-shift);
    if(right-left<.05)continue;
    const k=row*31+j*7+(side===1?91:0),z=(left+right)/2;
    // Chimney passes through the left slope. Keep tile courses continuous
    // beneath the collar but clip the hidden cells under the actual flue.
    const localX=side*u,wx=side*1.28+Math.cos(roofAngle)*localX;
    if(side===-1&&Math.abs(wx+.72)<.25&&Math.abs(z-.1)<.22)continue;
    dummy.position.set(localX,.153+random(k)*.009,z);
    dummy.rotation.set(0,(random(k+2)-.5)*.018,side*.075+(random(k+3)-.5)*.022);
    dummy.scale.set(.97+random(k+4)*.07,1,(right-left)/.326*(.96+random(k+5)*.03));dummy.updateMatrix();
    tiles.setMatrixAt(index,dummy.matrix);tileColor.set(tilePalette[Math.floor(random(k+6)*tilePalette.length)]);tiles.setColorAt(index,tileColor);
    centers.push({x:localX,y:dummy.position.y,z});index++;
   }
  }
  tiles.count=index;tiles.instanceMatrix.needsUpdate=true;tiles.instanceColor.needsUpdate=true;tiles.computeBoundingSphere();
  const fascia=box(roofDark,side*1.52,-.07,0,.19,.20,4.42,slope);fascia.name='t22-eave-fascia';
  roofPlanes.push({slope,panel,tiles,centers,side});
 }
 // Individually capped ridge tiles; the roll follows the actual ridge line.
 const ridgeGeo=new T.CylinderGeometry(.135,.155,.37,12);
 for(let i=0;i<12;i++){const o=mesh(ridgeGeo,material(tilePalette[(i+2)%tilePalette.length]),0,4.13,-2.61+i*.365);o.rotation.x=Math.PI/2;o.name='t22-ridge-tile';}

 // A single masonry flue rises through the left roof slope. Its stone collar
 // and copper socket carry the pot; overlapping bases eliminate any air gap.
 const chimney=group(-.72,0,-.70);chimney.name='t21-chimney';
 const flue=box(stone,0,3.61,0,.64,1.12,.66,chimney);flue.name='t21-flue';
 const mortar=material('#88745e'),brick=material('#b3a086'),brick2=material('#9c8d76');
 for(let row=0;row<4;row++){for(let k=0;k<2;k++)box((row+k)%2?brick:brick2,(k-.5)*.28,3.64+row*.14,.337,.26,.125,.045,chimney);box(mortar,-.337,3.61+row*.14,0,.045,.032,.62,chimney);}
 const flashing=box(roofDark,0,3.72,0,.88,.085,.91,chimney);flashing.rotation.z=roofAngle;flashing.name='t22-chimney-flashing';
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

 // Eave fascia is now attached to each slope above; no duplicate world-space trim.

 for(const x of [-.69,.69]){box(metal,x,1.94,1.40,.08,.25,.08);box(glass,x,1.79,1.49,.18,.28,.18);box(wood,x,1.94,1.49,.23,.08,.23);}
 // ART02B: front path is painted into the shared ground; the doorstep remains.
 for(const x of [-3.2,3.2])for(let i=0;i<3;i++){box(wood,x,.36,1.9+i*.75,.13,.75,.13);box(wood,x,.44,2.25+i*.75,.10,.14,.78);}
 // Three distinct tree silhouettes, articulated branches and asymmetrical
 // overlapping leaf clusters. Shared meshes keep the near grove affordable.
 // Same irregular crown family at two mesh resolutions; silhouette and
 // branch construction are shared. Middle-distance trees keep detail=2.
 const canopyGeo=shadeT1Canopy(makeOrganicCanopy(T,0,false,'meadow'),14),farCanopyGeo=shadeT1Canopy(makeOrganicCanopy(T,0,true,'meadow'),14);
 const shrubGeo=makeArtShrub(T,1),artGrassGeo=makeArtGrass(T),artRocks=[0,1,2].map(v=>makeArtRock(T,v));
 const nearLeaf=material('#ffffff',{vertexColors:true,side:T.DoubleSide}),midLeaf=material('#f0f5dc',{vertexColors:true,side:T.DoubleSide}),farLeaf=material('#e0ead3',{vertexColors:true,side:T.DoubleSide});
 const crownTints=['#fff5da','#d7f0e1','#e9ffc9','#f9dda0'];
 const crownPalettes=[nearLeaf,midLeaf,farLeaf].map((base,lod)=>crownTints.map(tint=>material(base.color.clone().multiply(new T.Color(tint)).lerp(new T.Color('#c6dfd4'),lod*.08),{vertexColors:true,side:T.DoubleSide,roughness:.88})));
 const artStone=material('#a39e87',{vertexColors:true,roughness:.96});
 const leaves=[material('#53754b'),material('#6a8d50'),material('#87a55b'),material('#a0b768'),material('#476e52')];
 const trunks=[material('#826045'),material('#967052'),material('#6f5039')],pineGeo=shadeT1Canopy(makeNeedleCanopy(T,0,false),8),farPineGeo=shadeT1Canopy(makeNeedleCanopy(T,0,true),8),trees=[];const midLeaves=leaves.map(m=>material(m.color.clone().lerp(new T.Color('#819b80'),.25),{roughness:m.roughness})),farLeaves=leaves.map(m=>material(m.color.clone().lerp(new T.Color('#819b80'),.56),{roughness:m.roughness})),farTrunks=trunks.map(m=>material(m.color.clone().lerp(new T.Color('#829080'),.40),{roughness:m.roughness}));
 function tree(x,z,h,kind,seed,far=false){
  const root=group(x,terrainHeight(x,z),z);root.name='t21-tree-'+kind+'-'+seed;root.userData.kind=kind;const lod=far?(landDepth(x,z)>16?2:1):0;root.userData.lod=lod;root.userData.authoredHeight=h;
  const crown=group(0,h*.48,0,root);const a=(seed%3-1)*.10,palette=lod===2?farLeaves:lod===1?midLeaves:leaves,branchPalette=lod===2?farTrunks:trunks;
  rod(branchPalette[seed%3],[0,0,0],[a,h*(kind==='pine'?.98:.72),.03],h*.055,root);
  if(kind==='pine'){
   const q=mesh(lod===2?farPineGeo:pineGeo,crownPalettes[lod][seed%4],a,-h*.37,0,crown);q.scale.set(h*.74,h*.98,h*.74);q.rotation.y=seed*2.399;q.name='art02a1-needle-crown';
  }else{
   const wide=kind==='spreading'?1.13:.80;
   for(let j=0;j<5;j++){const angle=j*2.399+seed*.67,rx=Math.cos(angle)*h*.18*wide,rz=Math.sin(angle)*h*.14;
    rod(branchPalette[(seed+j)%3],[a,h*.39,0],[rx,h*(.61+.035*(j%3)),rz],h*.025,root);
   }
   const leaf=mesh(lod===2?farCanopyGeo:canopyGeo,crownPalettes[lod][seed%4],a,h*.19,0,crown);
   const mass=lod===2?1.46:lod===1?1.28:1;leaf.scale.set(h*.34*wide*mass,h*(kind==='spreading'?.32:.39)*mass,h*.34*mass);if(lod)leaf.position.y-=h*.08;
   leaf.rotation.y=seed*2.399;leaf.name='art02-leaf-crown';
  }
  if(far)root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
  else {for(let j=0;j<3;j++){const ang=j*2.094+seed;rod(trunks[seed%3],[0,.13,0],[Math.cos(ang)*h*.12,.018,Math.sin(ang)*h*.12],h*.025,root);}trees.push({crown,root,seed,kind});}
  return root;
 }
 const nearTrees=group(0,0,0);nearTrees.name='t21-near-grove';
 for(const [x,z,h,k,seed] of [[-4.55,-1.7,3.6,'spreading',1],[4.9,-1.2,3.35,'spreading',2],[-5.35,1.6,2.75,'upright',3],[5.5,2.0,2.35,'upright',4],[-3.55,-4.8,3.85,'upright',5],[3.8,-5.2,4.25,'pine',6]])nearTrees.add(tree(x,z,h,k,seed));

 for(const p of vegetationPocketPlan(trees.map(t=>({x:t.root.position.x,y:t.root.position.z})),2417,(x,z)=>Math.abs(x)>3.65&&Math.abs(x)<7.6&&z>-6.8&&z<4.7)){const shrub=mesh(shrubGeo,nearLeaf,p.x,terrainHeight(p.x,p.y)+.13,p.y);shrub.scale.set(p.size*1.3,p.size*.72,p.size);shrub.rotation.y=p.rot;}
 for(const [x,z] of [[-3.2,.5],[3.0,1.1],[-4.0,2.5],[4.4,-.2]]){box(stone,x,.16,z,.52,.32,.49);for(let k=0;k<3;k++)ell(material(k===1?'#f5ce79':'#e3b1a0'),x+(k-1)*.14,.38,z,.065,.07,.065);}
 for(const x of [-2.9,2.9]){box(wood,x,.31,1.2,.57,.62,.55);box(roofDark,x,.61,1.2,.61,.08,.59);}
 const flags=[];for(let i=0;i<6;i++){const x=.5+i*.47,z=2.88,y=2.15-Math.sin(i*Math.PI/5)*.30;const flag=group(x,y,z);flag.name='t2-pennant-'+i;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.15,0,0,.15,0,0,0,-.32,0],3));g.computeVertexNormals();mesh(g,material(i%2?'#be794a':'#e0c080',{side:T.DoubleSide}),0,0,0,flag);flags.push(flag);}
 rod(wood,[.35,2.24,2.88],[2.94,2.24,2.88],.022);rod(wood,[2.94,0,2.88],[2.94,2.27,2.88],.065);
 const flora=[];for(let i=0;i<38;i++){const x=Math.sin(i*31.37)*4.9,z=2+Math.cos(i*12.79)*3.7;if(Math.abs(x)<1.05||Math.abs(x)<2.4&&z<2.6)continue;const g=group(x,.02,z);for(let k=0;k<3;k++){const o=ell(k%2?leaf:leaf2,(k-1)*.10,.13,0,.038,.16,.047,g);o.rotation.z=(k-1)*.44;}if(i%3===0){rod(moss,[0,.06,0],[0,.33,0],.018,g);ell(i%2?cream:red,0,.34,0,.084,.052,.084,g);}flora.push(g);}
 // Landscape silhouette and winding distant trail, layered rather than empty backdrop.
 const landscape=group(0,0,0);landscape.name='t21-layered-landscape';
 const mid=group(0,0,0,landscape);mid.name='t21-midground';
 const distant=group(0,0,0,landscape);distant.name='t21-distant-ridges';
 // Forest and thermal canyon sit on the SAME undulating grass mesh.
 // Reuse the exact tree geometry and branching grammar at all distances.
 const ridgeLayers=[ground];
 const forest=group(0,0,0,distant);forest.name='t23-forest-horizon';
 const groves=[];
 for(let cluster=0;cluster<3;cluster++){
  const g=group(0,0,0,forest);g.name='t22-distant-grove-'+cluster;groves.push(g);
  const cu=[-4.55,-3.10,-1.40][cluster],cd=[17.6,19.25,21.0][cluster];
  for(let i=0;i<12;i++){const row=Math.floor(i/4),col=i%4,u=cu+(col-1.5)*.55+Math.sin(i*4+cluster)*.28+(row%2)*.20,d=cd+row*.62+Math.cos(i*3+cluster)*.32,[x,z]=landPoint(u,d);const t=tree(x,z,.87-cluster*.055+(i%4)*.105+.045*Math.sin(i*2.7+cluster),cluster===2?(i%5===0?'upright':'pine'):(i%5===3?'pine':i%3===1?'upright':'spreading'),30+cluster*20+i,true);t.position.y=surfaceY(u,d)-.045;t.userData.ridgeLayer=0;g.add(t);}
 }
 // Transition trees connect the edge of the grove to the farther hillside.
 for(let i=0;i<10;i++){const row=Math.floor(i/5),j=i%5,[x,z]=landPoint(-5.7+j*.66+Math.sin(i*2.4)*.22+row*.26,12.9+j*.38+row*1.04+Math.cos(i*2.1)*.25);const t=tree(x,z,1.33+(i%4)*.14,i===4||i===8?'pine':'spreading',91+i,true);t.position.y=surfaceY(landAcross(x,z),landDepth(x,z))-.045;mid.add(t);}
 // A bounded understory in the existing forest footprint; all objects share meshes.
 const understory=group(0,0,0,distant);understory.name='art03-forest-understory';
 const forestSites=[...groves.flatMap(g=>g.children),...mid.children.filter(o=>o.userData.lod===1)].map(o=>({x:o.position.x,y:o.position.z}));
 // Static ambient occlusion baked directly into the shared terrain vertex colors.
 const forestOccluders=[...groves.flatMap(g=>g.children),...mid.children.filter(o=>o.userData.lod===1)].map(o=>({x:o.position.x,z:o.position.z,r:o.userData.authoredHeight*.76+.30}));
 const forestAO=terrainGeo.attributes.color,forestShade=new Float32Array(gp.count);
 for(let i=0;i<gp.count;i++){const x=gp.getX(i),z=gp.getZ(i),d=landDepth(x,z);if(d<10||d>29)continue;
  // Neighboring crowns form a continuous woodland floor instead of max-only dots.
  const u=landAcross(x,z);let cover=0,contact=0;
  for(const site of forestOccluders){const q=((x-site.x)**2+(z-site.z)**2)/(site.r*site.r);if(q<5){cover+=Math.exp(-q*.72);contact=Math.max(contact,Math.exp(-q*2.4));}}
  const riverClear=ease((Math.abs(u-valleyCenter(d))-riverHalf(d)-.35)/.75);
  const shade=Math.min(.68,(1-Math.exp(-cover*.68))*.58+contact*.12)*(1-pathMask(x,z))*riverClear*(1-ease((d-22)/8)*.22);
  forestShade[i]=shade;forestAO.setXYZ(i,forestAO.getX(i)*(1-shade),forestAO.getY(i)*(1-shade*.91),forestAO.getZ(i)*(1-shade*.77));
 }forestAO.needsUpdate=true;
 const pockets=vegetationPocketPlan(forestSites,3617,(x,z)=>{const d=landDepth(x,z),u=landAcross(x,z);return d>11&&d<27&&u<1.05&&pathMask(x,z)<.12&&Math.abs(u-valleyCenter(d))>riverHalf(d)+1.15&&terrainGrade(u,d)<.58;}).slice(0,54);
 for(const [i,p] of pockets.entries()){
  const y=surfaceY(landAcross(p.x,p.y),landDepth(p.x,p.y)),o=mesh(shrubGeo,midLeaf,p.x,y+.09,p.y,understory);
  o.scale.set(p.size*1.65,p.size*.96,p.size*1.42);o.rotation.y=p.rot;o.castShadow=false;o.receiveShadow=false;
  for(let j=0;j<2;j++){const x=p.x+(j?-.18:.20),z=p.y+.12,yy=surfaceY(landAcross(x,z),landDepth(x,z)),g=mesh(artGrassGeo,darkGrass,x,yy+.07,z,understory);g.scale.set(.10,.17,.10);g.rotation.y=p.rot+j;g.castShadow=false;g.receiveShadow=false;}
 }
 const canyon=group(0,0,0,distant);canyon.name='t23-thermal-canyon';
 const rockMaterials=['#9b9c83','#a7aa90','#989d85','#b1b198'].map(c=>material(c,{flatShading:true,roughness:1,side:T.DoubleSide,vertexColors:true}));
 // Strata are sampled on the existing valley slopes, with small shifts
 // in the exposed bands and broken mineral tones rather than extra slabs.
 const canyonWalls=[],rockTone=new T.Color(),rockDetails=[];
 for(const side of [-1,1]){
  const verts=[],indices=[],colors=[],geom=new T.BufferGeometry(),steps=37,rows=7;
  for(let i=0;i<steps;i++){const d=14.5+i*.38;
   for(let j=0;j<rows;j++){const u=valleyCenter(d)+side*(riverHalf(d)+.45+j*.13+.10*Math.sin(i*.38+j*.75)+.035*Math.sin(i*1.33+j*2.3)),[x,z]=landPoint(u,d);
    verts.push(x,surfaceY(u,d)+.022+(j===0?-.012:j%2===0?.040:.014)+.009*Math.sin(i*.71+j*1.9),z);
    const shade=.86+.07*random(i*17+j*3+side*9)+.035*Math.sin(i*.42+j*2)+(j%2===0?.035:0);
    rockTone.setRGB(shade,shade,shade*(j%3===0?.97:1));colors.push(rockTone.r,rockTone.g,rockTone.b);
   }}
  for(let band=0;band<3;band++){const start=indices.length;for(let j=band*2;j<band*2+2;j++)for(let i=0;i<steps-1;i++){const a=i*rows+j,b=a+1,c=a+rows,e=c+1;indices.push(a,b,c,b,e,c);}geom.addGroup(start,indices.length-start,band);}
  geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setIndex(indices);geom.computeVertexNormals();const o=mesh(geom,rockMaterials,0,0,0,canyon);o.name='t23b-canyon-bank-'+side;o.castShadow=false;o.receiveShadow=false;canyonWalls.push(o);
 }
 // Small broken strata/thermal mineral deposits share the landscape's
 // low-poly language. Each rests on the exact ground surface.
 const screeGeo=artRocks[0],screeMats=['#a7987b','#c0af8c','#90836a','#c3bc99'].map(c=>material(c,{flatShading:true,roughness:1}));
 for(let i=0;i<18;i++){const side=i%2?1:-1,d=15.1+(i%9)*1.28+random(i+48)*.39,u=valleyCenter(d)+side*(.84+random(i+101)*.72),[x,z]=landPoint(u,d),h=.055+random(i+83)*.15;
  const o=mesh(screeGeo,screeMats[i%4],x,surfaceY(u,d)+h*.32,z,canyon);o.scale.set(.16+random(i+8)*.24,h*.65,.16+random(i+23)*.23);o.rotation.y=i*1.37;o.castShadow=false;o.receiveShadow=false;o.name='t23c-mineral-scree';rockDetails.push(o);}
 // Shelves of weathered stone and pockets of hardy shrubs on the upper bank.
 for(let i=0;i<22;i++){const side=i%2?1:-1,d=15.2+(i%11)*1.13+random(i+280)*.55,u=valleyCenter(d)+side*(1.77+random(i+310)*.45),[x,z]=landPoint(u,d),y=surfaceY(u,d);
  const o=mesh(i%3===0?shrubGeo:artRocks[i%3],i%3===0?farLeaf:screeMats[i%4],x,y+.06,z,canyon);o.scale.set(.27+random(i+350)*.23,.13+random(i+370)*.13,.24+random(i+390)*.17);o.rotation.y=i*2.399;o.castShadow=false;o.receiveShadow=false;o.name='art02a2-bank-pocket';
 }
 // Independent water profile: pools, two cascades and narrow buried ends.
 const waterVerts=[],waterIndices=[],fallIndices=[],waterColors=[],waterUV=[],waterSections=[],waterTint=new T.Color(),waterSteps=193;
 // ART06.1: close every wet edge against the actual triangular terrain, not an assumed channel width.
 function bankEdge(center,d,y,side){
  const target=y+.018;if(surfaceY(center,d)>=target)return .012;
  let lo=0,hi=.04;while(hi<3&&surfaceY(center+side*hi,d)<target){lo=hi;hi+=.04;}
  if(hi>=3)throw new Error('ART06 open watershed bank at '+d);
  for(let k=0;k<8;k++){const m=(lo+hi)/2;if(surfaceY(center+side*m,d)<target)lo=m;else hi=m;}
  return hi;
 }
 for(let i=0;i<waterSteps;i++){const d=13.8+i*(16.6/(waterSteps-1)),center=valleyCenter(d);
  const level=riverLevel(d),y=level-(1-ease(i/12))*.30,left=bankEdge(center,d,y,-1),right=bankEdge(center,d,y,1),half=(left+right)/2;
  waterSections.push({d,center,half,left,right,level,y});
  const rapid=ease((riverLevel(d+.18)-riverLevel(d-.18)-.025)/.10);
  for(const side of [-1,0,1]){const u=center+(side<0?-left:side>0?right:0),[x,z]=landPoint(u,d);waterVerts.push(x,y,z);waterTint.set(side===0?'#348d9b':'#82c5bc').lerp(new T.Color('#c5e9df'),rapid*.52);waterColors.push(waterTint.r,waterTint.g,waterTint.b);waterUV.push((side+1)*.5,d);}
  if(i<waterSteps-1)for(let j=0;j<2;j++){const a=i*3+j,midD=d+8.3/(waterSteps-1);(midD>=fallStart&&midD<=fallEnd?fallIndices:waterIndices).push(a,a+1,a+3,a+1,a+4,a+3);}}
 const waterGeo=new T.BufferGeometry();waterGeo.setAttribute('position',new T.Float32BufferAttribute(waterVerts,3));waterGeo.setAttribute('color',new T.Float32BufferAttribute(waterColors,3));waterGeo.setAttribute('uv',new T.Float32BufferAttribute(waterUV,2));waterGeo.setIndex(waterIndices);waterGeo.computeVertexNormals();
 const waterTime={value:0},waterMat=material('#ffffff',{roughness:.36,metalness:.02,side:T.DoubleSide,vertexColors:true});
 waterMat.onBeforeCompile=shader=>{shader.uniforms.oddpotWaterTime=waterTime;shader.vertexShader='varying vec2 oddpotWaterUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\noddpotWaterUV=uv;');shader.fragmentShader='varying vec2 oddpotWaterUV; uniform float oddpotWaterTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float d=oddpotWaterUV.y,x=oddpotWaterUV.x,t=oddpotWaterTime;
  float rapid=exp(-pow((d-20.44)/0.46,2.0));
  float foot=exp(-pow((d-19.95)/0.55,2.0));
  float v=d*13.0+t*(2.6+rapid*6.5);
  float ripples=smoothstep(0.58,0.96,sin(v+sin(x*16.0+d*3.0)*0.90));
  float strands=smoothstep(0.18,0.78,sin(x*36.0+sin(v*0.43)*0.85));
  float edge=smoothstep(0.80,0.99,abs(x*2.0-1.0))*0.33;
  float foam=clamp(ripples*(0.10+0.22*rapid)*strands+rapid*(0.30+0.48*strands)+foot*(0.36+0.35*ripples)+edge*(0.35+0.65*ripples),0.0,0.92);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.81,0.96,0.93),foam);`);};
 const pool=mesh(waterGeo,waterMat,0,0,0,canyon);pool.name='art06-watershed-stream';pool.castShadow=false;pool.receiveShadow=false;
 const fallGeo=waterGeo.clone();fallGeo.setIndex(fallIndices);fallGeo.computeVertexNormals();const waterfall=mesh(fallGeo,waterMat,0,0,0,canyon);waterfall.name='art06-waterfall-sheet';waterfall.castShadow=false;waterfall.receiveShadow=false;
 // Retain continuous shared vertex positions at the lip and plunge pool.
 const splashGeo=new T.RingGeometry(.40,.49,24);splashGeo.rotateX(-Math.PI/2);const splashRings=[];for(let i=0;i<3;i++){const d=19.97-i*.14,[x,z]=landPoint(valleyCenter(d),d),m=new T.MeshBasicMaterial({color:'#d6f3e9',transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide}),o=mesh(splashGeo,m,x,riverLevel(d)+.018,z,canyon);o.name='art06-plunge-ripple';o.castShadow=false;o.receiveShadow=false;splashRings.push(o);}
 // Three steam vents beside the thermal water, above the bank instead of
 // a screen-space haze. Reuse the chimney's soft texture below.
 const ventOrigins=[19.75,20.0,24.9].map((d,i)=>{const c=valleyCenter(d),side=i%2?-1:1,u=c+side*(bankEdge(c,d,riverLevel(d),side)+.06),[x,z]=landPoint(u,d);return new T.Vector3(x,surfaceY(u,d)+.04,z);});

 // The road winds behind the right wing into the woods, not to a platform edge.
 // ART02B: the winding side road shares the terrain material and surface.
 for(let i=0;i<9;i++){const x=-4.5-i*.29,z=-1.2-i*.55;box(wood,x,.25,z,.11,.51,.11,mid);if(i<8)rod(wood,[x,.37,z],[x-.29,.37,z-.55],.042,mid);}
 // Reserve two small walkable meadow glades before placing solid ground props.
 const ecologyGlade=(x,z,r=.30)=>Math.abs(Math.abs(x)-2.05)<.52+r+.44&&z>4.15-r-.44&&z<6.02+r+.44;
 const solidGround=[];const fore=group(0,0,0);fore.name='t21-foreground-detail';
 // Camera-side low tufts and stones supply a real foreground, below the
 // menu. They use the terrain height, with no separately colored screen layer.
 for(let i=0;i<40;i++){const z=6.6+(i%8)*1.5,x=(i%2?-1:1)*(1.9+(i%7)*1.1)+Math.sin(i*8)*.4,y=surfaceY(landAcross(x,z),landDepth(x,z));if(pathMask(x,z)>.12||random(i+203)<.23)continue;const g=group(x,y,z,fore);for(let j=0;j<3;j++){const o=mesh(artGrassGeo,j%2?darkGrass:leaf2,(j-1)*.11,.11,0,g);o.scale.set(.09,.23+.02*(i%3),.10);o.rotation.y=i*2.399+j;o.rotation.z=(j-1)*.30;}if(i%5===0&&!ecologyGlade(x+.19,z+.16,.16)){solidGround.push([x+.19,z+.16,.16]);const o=mesh(artRocks[i%3],artStone,.19,.075,.16,g);o.scale.set(.15,.09,.12);o.rotation.y=i*.71;}g.traverse(o=>{if(o.isMesh)o.castShadow=false;});}

 for(let i=0;i<24;i++){const z=3.7+(i%5)*.62,x=(i%2?-1:1)*(1.3+(i%6)*.59)+Math.sin(i*5)*.13;if(Math.abs(x)<1.1||ecologyGlade(x,z,.26))continue;solidGround.push([x,z,.26]);const rock=mesh(artRocks[i%3],artStone,x,terrainHeight(x,z)+.058,z,fore);rock.scale.set(.13+(i%3)*.055,.07,.10);rock.rotation.y=i*.71;}
 for(const [x,z] of [[-3.7,3.6],[3.25,4.5],[-2.65,5.2],[4.15,3.5]]){const g=group(x,.015,z,fore);for(let j=0;j<4;j++){const a=j*2.4,rx=Math.cos(a)*.17,rz=Math.sin(a)*.13;rod(moss,[rx,0,rz],[rx,.22+(j%2)*.08,rz],.012,g);ell(j%2?cream:violet,rx,.25+(j%2)*.08,rz,.065,.046,.063,g);}}
 // Low meadow colonies around path margins and tree lines; deterministic,
 // rooted on actual triangles and batched by shared geometry/material.
 const meadowPockets=group(0,0,0,fore);meadowPockets.name='art02b-meadow-pockets';
 const meadowMats=[material('#739b49',{side:T.DoubleSide}),material('#a4b961',{side:T.DoubleSide}),material('#52763d',{side:T.DoubleSide}),material('#839e58',{side:T.DoubleSide})];
 const meadowShrubMat=material('#91a96c',{vertexColors:true,side:T.DoubleSide,roughness:.95});
 const meadowFlowerMats=[cream,violet,material('#e8c26c')];
 const meadowAllowed=(x,z,r=.10)=>pathMask(x,z)<=.12&&!(Math.abs(x)<3.05&&z<2.9&&z>-3.6)&&!ecologyGlade(x,z,r);
 for(const [i,[cu,cd,ru,rd]] of meadowSites.entries()){
  for(let j=0;j<21;j++){
   const n=800+i*97+j,a=random(n)*Math.PI*2,r=.12+Math.sqrt(random(n+41))*.86;
   const [x,z]=landPoint(cu+Math.cos(a)*r*ru,cd+Math.sin(a)*r*rd);
   if(!meadowAllowed(x,z))continue;
   const y=surfaceY(landAcross(x,z),landDepth(x,z)),height=.24+.31*random(n+97),width=.16+.15*random(n+61);
   const o=mesh(artGrassGeo,meadowMats[(i+j)%4],x,y+height*.47,z,meadowPockets);
   o.scale.set(width,height,.23);o.rotation.y=a;o.rotation.z=Math.sin(a)*.15;o.castShadow=false;
   if(j%7===2){const flowerHeight=.18+height*.42,stem=mesh(artGrassGeo,meadowMats[2],x,y+flowerHeight*.48,z,meadowPockets);stem.scale.set(.06,flowerHeight,.08);stem.rotation.y=a;stem.castShadow=false;
    const flower=ell(meadowFlowerMats[i%3],x,y+flowerHeight,z,.074,.045,.074,meadowPockets);flower.castShadow=false;}
  }
  if(Math.abs(cu)>3.2&&cd< -4){for(let j=0;j<3;j++){const a=i*2.4+j*2.1,[x,z]=landPoint(cu+Math.cos(a)*ru*.38,cd+Math.sin(a)*rd*.42);if(!meadowAllowed(x,z,.25))continue;
   const y=surfaceY(landAcross(x,z),landDepth(x,z)),o=mesh(j===2?artRocks[i%3]:shrubGeo,j===2?artStone:meadowShrubMat,x,y+.11,z,meadowPockets);
   o.scale.set(j===2?.34:.46,j===2?.18:.30,j===2?.24:.39);o.rotation.y=a;o.castShadow=false;}
  }
 }
 // Grounded window box, herbs and hanging pepper strings add miniature craft.
 box(wood,1.48,.96,1.53,1.06,.23,.34);
 for(let j=0;j<7;j++){const x=1.08+j*.13;ell(leaves[j%5],x,1.13,1.55,.13,.14,.10);if(j%2===0)ell(j%3?red:cream,x,1.23,1.62,.057,.055,.055);}
 for(let j=0;j<5;j++){const x=-.32-j*.07,y=1.66-j*.055;rod(bark,[x,y+.05,2.43],[x,y-.01,2.43],.012);const pepper=ell(red,x,y-.065,2.43,.035,.092,.035);pepper.rotation.z=-.24;}

 const motes=[];const moteMat=new T.MeshBasicMaterial({color:'#fff2a8',transparent:true,opacity:.5});for(let i=0;i<18;i++)motes.push(ell(moteMat,0,0,0,.027,.027,.027));
 const chef=makeChefY2(T,rounded,true);chef.root.name='t2-chef';chef.root.scale.setScalar(.88);scene.add(chef.root);
 let departureRig=null;const departureMates=new Map();
 function departureMate(id){
  if(!departureMates.has(id)){
   const actor=makeLivingCrew(T,rounded,id);actor.root.name='nf04d4-departure-'+id;actor.root.scale.setScalar(.82);actor.root.visible=false;scene.add(actor.root);
   let fork=null;if(id==='boar'){fork=group(0,0,0,actor.root);box(wood,0,0,.40,.054,.054,1.28,fork);box(metal,0,0,1.035,.16,.047,.07,fork);for(const x of [-.060,.060]){box(metal,x,0,1.17,.031,.038,.30,fork);box(metal,x,0,1.34,.023,.027,.07,fork);}}
   departureMates.set(id,{actor,fork});
  }return departureMates.get(id);
 }
 // Authored solid footprints use the same world coordinates as the building and fences.
 const patrolRects=[[-2.6,2.6,-2.6,1.45],[2.05,3.95,-1.65,1.25],[-2.4,-.3,1.7,2.6],[-.85,.85,1.35,2.05],[-3.35,-3.05,1.48,4.15],[3.05,3.35,1.48,4.15],[2.85,3.95,.9,2.15],[-1.10,1.10,1.1,7.8]];
 const patrolCircles=[...solidGround,...trees.map(t=>[t.root.position.x,t.root.position.z,.38]),[2.94,2.88,.10],[3.0,1.1,.39],[-3.2,.5,.39],[-4,2.5,.39],[4.4,-.2,.39]];
 const patrolSafe=(x,z,r)=>!patrolRects.some(([a,b,c,d])=>Math.hypot(Math.max(a-x,0,x-b),Math.max(c-z,0,z-d))<r+.08)&&!patrolCircles.some(([a,b,k])=>Math.hypot(x-a,z-b)<r+k+.06);
 function patrolPlan(side,r){const candidates=[];for(let j=0;j<8;j++)for(let i=0;i<6;i++){const x=side*(1.58+i*.19),z=4.25+j*.25;if(patrolSafe(x,z,r))candidates.push([x,z]);}
  const segmentSafe=(a,b)=>Array.from({length:21},(_,i)=>i/20).every(t=>patrolSafe(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,r));
  const start=candidates[0];if(!start)throw new Error('ART06 no safe ecology site');let best=[start,start],span=0;for(const a of candidates)for(const b of candidates){const d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>span&&segmentSafe(a,b)){best=[a,b];span=d;}}return best;}
 const slimeRoute=patrolPlan(1,.36),mushroomRoute=patrolPlan(-1,.32);
 const patrolAt=(route,t,offset=0)=>{const phase=(t+offset)%14,forward=phase<7,movePhase=forward?phase:phase-7,progress=ease((movePhase-1.3)/4.5),a=route[forward?0:1],b=route[forward?1:0];return {x:a[0]+(b[0]-a[0])*progress,z:a[1]+(b[1]-a[1])*progress,moving:movePhase>1.3&&movePhase<5.8,facing:Math.atan2(b[0]-a[0],b[1]-a[1])};};
 const slime=new T.Group();scene.add(slime);slime.name='art07-slime';
 const slimeRig=group(0,0,0,slime),slimeProfile=[[0,0],[.23,0],[.30,.025],[.315,.07],[.31,.13],[.285,.23],[.235,.33],[.17,.41],[.09,.465],[0,.49]].map(([r,y])=>new T.Vector2(r,y));
 const slimeGeo=new T.LatheGeometry(slimeProfile,32);slimeGeo.computeVertexNormals();
 const slimeBody=mesh(slimeGeo,material('#83c7a2',{roughness:.31,metalness:0}),0,0,0,slimeRig);slimeBody.name='art07-jelly-body';
 const slimeEyes=[-.097,.097].map(x=>ell(wood,x,.235,.265,.032,.042,.022,slimeRig));
 const smile=ell(wood,0,.176,.292,.026,.012,.008,slimeRig);smile.name='art07-slime-smile';
 const mushroom=new T.Group();scene.add(mushroom);ell(plaster,0,.19,0,.12,.23,.12,mushroom);ell(material('#b96c51'),0,.40,0,.27,.15,.26,mushroom);for(const x of [-.10,.10])ell(plaster,x,.51,.04,.055,.035,.06,mushroom);
 // One continuous sculpted cloud mesh, not a billboard or separate balls.
 function cloudGeometry(seed){
  const g=new T.SphereGeometry(1,48,24),p=g.attributes.position;
  const lobes=[[-.53,-.08,.02,.55,.43,.61],[-.23,.21,-.09,.48,.67,.58],[.19,.32,.03,.48,.76,.62],[.54,-.02,.09,.50,.48,.57],[0,-.15,.05,.77,.39,.60]];
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let radius=0;
   for(let k=0;k<lobes.length;k++){const [cx,cy,cz,rx,ry,rz]=lobes[k],ox=cx+.035*Math.sin(seed+k*2.1),oy=cy+.035*Math.cos(seed+k),a=x*x/(rx*rx)+y*y/(ry*ry)+z*z/(rz*rz),b=x*ox/(rx*rx)+y*oy/(ry*ry)+z*cz/(rz*rz),c=ox*ox/(rx*rx)+oy*oy/(ry*ry)+cz*cz/(rz*rz)-1,disc=b*b-a*c;
    if(disc<=0)continue;const r=(b+Math.sqrt(disc))/a,h=Math.max(.12-Math.abs(radius-r),0)/.12;radius=Math.max(radius,r)+h*h*.03;}
   radius=Math.max(.36,radius)*(1+.017*Math.sin(x*7+seed)*Math.cos(z*8+y*4));p.setXYZ(i,x*radius,y*radius,z*radius);}
  g.computeVertexNormals();return g;
 }
 const cloudMat=material('#e9e4d6',{roughness:1,metalness:0,fog:true});
 const cloudSites=[[-1.50,22.0,4.5,1.08,.67,.70],[4.35,26.0,4.25,1.15,.73,.72],[6.0,31.5,5.0,.75,.48,.50]];
 const clouds=cloudSites.map(([u,d,y,sx,sy,sz],i)=>{const [x,z]=landPoint(u,d),o=mesh(cloudGeometry(i+11),cloudMat,x,y,z);o.name='art05-volume-cloud-'+i;o.scale.set(sx,sy,sz);o.rotation.y=Math.atan2(-rz,rx);o.castShadow=false;o.receiveShadow=false;return o;});
 // Soft procedural texture works in real Three AND headless geometry tests.
 // Each billboard has its own lifetime opacity: no visible hard sphere bubbles.
 const texSize=64,pixels=new Uint8Array(texSize*texSize*4);
 for(let y=0;y<texSize;y++)for(let x=0;x<texSize;x++){const u=(x+.5)/texSize*2-1,v=(y+.5)/texSize*2-1,r=Math.hypot(u,v),edge=Math.max(0,1-r*r),noise=.80+.13*Math.sin(u*12+v*8)+.07*Math.cos(v*17-u*6),i=(y*texSize+x)*4;pixels[i]=255;pixels[i+1]=248;pixels[i+2]=233;pixels[i+3]=Math.round(255*edge*edge*noise);}
 const steamTexture=new T.DataTexture(pixels,texSize,texSize,T.RGBAFormat);steamTexture.needsUpdate=true;steamTexture.minFilter=T.LinearFilter;steamTexture.magFilter=T.LinearFilter;
 const smoke=[];for(let i=0;i<10;i++){const m=new T.SpriteMaterial({map:steamTexture,color:'#fff3d9',transparent:true,opacity:0,depthWrite:false});const o=new T.Sprite(m);o.name='t21-steam-'+i;o.renderOrder=3;scene.add(o);smoke.push(o);}
 const smokeOrigin=new T.Vector3();lip.getWorldPosition(smokeOrigin);
 const canyonSteam=[];for(let i=0;i<12;i++){const m=new T.SpriteMaterial({map:steamTexture,color:'#e6e7d1',transparent:true,opacity:0,depthWrite:false,fog:true});const o=new T.Sprite(m);o.name='t23c-thermal-steam-'+i;o.renderOrder=3;scene.add(o);canyonSteam.push(o);}

 const sky=new T.HemisphereLight('#e1ecf3','#56663e',1.0),sun=new T.DirectionalLight('#ffe2b2',3.1);
 sun.name='t2-moving-sun';sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:45});sun.shadow.bias=-.00025;sun.shadow.normalBias=.018;sun.shadow.radius=3;
 scene.add(sky,sun,sun.target);sun.target.position.set(0,0,0);
 const warm=new T.PointLight('#ffb458',0,5,1.7);warm.position.set(0,1.8,2.6);scene.add(warm);
 const moonlight=new T.DirectionalLight('#a9c6ff',.25);moonlight.position.set(6,8,-2);scene.add(moonlight);
 // Painted camera-facing discs with actual alpha blending and opaque
 // terrain depth occlusion; do not paint them behind every opaque object.
 function celestialTexture(lunar){
  const n=128,data=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=(x+.5)/n*2-1,v=(y+.5)/n*2-1,r=Math.hypot(u,v),i=(y*n+x)*4;
   const disk=r<.70,shade=Math.max(0,1-r/.70),light=Math.max(0,Math.min(1,.57+.28*v+.15*shade));
   let crater=0;if(lunar){for(const [cx,cy,cr] of [[-.24,.19,.15],[.27,-.12,.11],[-.05,-.34,.075]]){const d=Math.hypot(u-cx,v-cy);crater+=d<cr?(1-d/cr)*.24:0;}}
   const alpha=disk?1:Math.max(0,(1-r)/.30)*.26;
   const rgb=lunar?[190+50*light-90*crater,213+35*light-75*crater,235+20*light-45*crater]:[255,192+48*light,87+82*light];
   data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];data[i+3]=Math.round(alpha*255);
  }
  const tex=new T.DataTexture(data,n,n,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;return tex;
 }
 const skyDiscGeo=new T.PlaneGeometry(2,2);
 const skyDisc=(lunar)=>{const o=mesh(skyDiscGeo,new T.MeshBasicMaterial({map:celestialTexture(lunar),transparent:true,alphaTest:.005,depthTest:true,depthWrite:false,fog:false,toneMapped:false}),0,0,0);o.name=lunar?'t2-lunar-disc':'t2-solar-disc';o.castShadow=false;o.receiveShadow=false;o.renderOrder=10;return o;};
 const sunOrb=skyDisc(false),moonOrb=skyDisc(true);
 const weatherFx=makeLD02Weather(T,scene);
 const bgDay=new T.Color('#a3d5e5'),bgDusk=new T.Color('#d8a583'),bgNight=new T.Color('#283a59'),bg=new T.Color();
 const colorA=new T.Color(),colorB=new T.Color();let modeBefore='',entryX=0,entryZ=2.95;
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 function update(t,night,reduced=false,presentation={}){const time=reduced?0:t,mode=presentation.mode||'title',hour=presentation.hour??(night?20.5:8.5),progress=presentation.progress||0;
  if(mode!==modeBefore&&mode==='enter'){entryX=chef.root.position.x;entryZ=chef.root.position.z||2.95;}modeBefore=mode;
  const partyId=mode==='depart'&&['raccoon','boar'].includes(presentation.companionId)?presentation.companionId:'';
  for(const q of departureMates.values())q.actor.root.visible=false;
  if(departureRig)departureRig.hide();
  if(mode==='enter'||mode==='noon'&&presentation.returning!==false){
   const x=mode==='enter'?entryX:.42,z=mode==='enter'?entryZ:5.55;
   const approach=smooth(progress/.42),cross=smooth((progress-.52)/.35);chef.root.position.set(x*(1-approach),.12,z+(1.96-z)*approach-1.28*cross);
   door.rotation.y=Math.PI*.57*smooth((progress-.30)/.25)*(1-smooth((progress-.82)/.13));chef.update(time,{moving:progress<.42||progress>.52&&progress<.87,facing:'back',working:progress>.35&&progress<.52,carrying:false});
   if(progress>.35&&progress<.52)chef.rig.arms[0].rotation.x=-1.25;chef.root.visible=progress<.84;
  }else if(mode==='depart'){
   const cross=smooth((progress-.20)/.30),walk=smooth((progress-.50)/.42);chef.root.position.set(.38*walk,.12*(1-walk),.68+1.32*cross+5.2*walk);
   door.rotation.y=Math.PI*.57*smooth((progress-.09)/.20)*(1-smooth((progress-(partyId?.67:.53))/.15));chef.root.visible=progress>.18;
   chef.update(time,{moving:progress>.20&&progress<.92,facing:'front',working:progress>.10&&progress<.20,carrying:false});
   // Only the actual started field run supplies party and cookware. Keep the
   // door-crossing silhouette narrow; ready the real tool on the path.
   if(presentation.weapon&&progress>.51){if(!departureRig)departureRig=createWeaponRig(T,chef,rounded);departureRig.update({weapon:presentation.weapon,moving:progress<.92,facing:{x:0,y:1}},time);}
   if(partyId){
    const {actor,fork}=departureMate(partyId),q=Math.max(0,progress-.14),cross=smooth((q-.20)/.30),walk=smooth((q-.50)/.42);
    actor.root.visible=q>.18;actor.root.position.set(-.12*walk,.12*(1-walk),.68+1.32*cross+5.2*walk);
    const moving=!reduced&&q>.20&&q<.92,gait=partyId==='boar'?nfBoarGait({moving,gaitSpeed:moving?2:0,gaitDistance:Math.max(0,actor.root.position.z-.68)}):null;
    actor.update(time,{moving,facing:'front',working:false,carrying:false,gait});actor.root.rotation.y=0;
    if(fork){const p=nfBoarThrustPose(null),r=actor.rig;r.body.rotation.y=p.yaw;r.body.rotation.x=p.lean;applyArm(T,r,0,p.front,[-1,-.4,.3]);applyArm(T,r,1,p.rear,[1,-.4,.3]);actor.root.updateWorldMatrix(true,true);
     const front=actor.root.worldToLocal(r.grips[0].getWorldPosition(new T.Vector3())),rear=actor.root.worldToLocal(r.grips[1].getWorldPosition(new T.Vector3()));fork.position.copy(rear);fork.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),front.clone().sub(rear).normalize());}
   }
  }else if(mode==='title'){
   const cycle=time%18,walk=cycle<5||cycle>=9&&cycle<14,p=cycle<5?cycle/5:cycle<9?1:cycle<14?1-(cycle-9)/5:0;chef.root.visible=true;door.rotation.y=0;chef.root.position.set(-.65+2.25*p,.04,3.05);chef.update(time*.64,{moving:walk&&!reduced,facing:cycle<9?'right':'left',working:false,carrying:false});
  }else{chef.root.visible=false;door.rotation.y=0;chef.update(time,{moving:false,facing:'front',working:false,carrying:false});}
  const sp=patrolAt(slimeRoute,time),mp=patrolAt(mushroomRoute,time,4),hop=sp.moving?Math.max(0,Math.sin(time*5.4))*.13:0;
  slime.position.set(sp.x,surfaceY(landAcross(sp.x,sp.z),landDepth(sp.x,sp.z))+.005+hop,sp.z);slime.rotation.y=sp.facing;
  const stretch=hop/.13,compression=sp.moving?(1-stretch)*.06:.025*Math.sin(time*2.1);
  slimeRig.scale.set(1-.10*stretch+compression,1+.22*stretch-compression,1-.10*stretch+compression);
  const blink=(time+1.3)%5.2;for(const eye of slimeEyes)eye.scale.y=.042*(reduced||blink>.14?1:.18+.82*Math.abs(blink-.07)/.07);
  mushroom.position.set(mp.x,surfaceY(landAcross(mp.x,mp.z),landDepth(mp.x,mp.z))+.035+(mp.moving?Math.max(0,Math.sin(time*4.2))*.055:0),mp.z);mushroom.rotation.y=mp.facing;mushroom.rotation.z=mp.moving?Math.sin(time*4.2)*.055:0;
  splashRings.forEach((o,i)=>{const age=(time*.48+i/3)%1;o.scale.setScalar(.34+age*.72);o.material.opacity=.36*(1-age)*(.65+.35*(1-night));});
  waterTime.value=time;
  smoke.forEach((o,i)=>{const age=(time*.20+i*.103+(i%3)*.013)%1,drift=age*age*.68;
   o.position.set(smokeOrigin.x+drift+Math.sin(age*6+time*.56+i*.4)*age*.12,smokeOrigin.y+age*1.66,smokeOrigin.z+Math.sin(age*3.5+i*.4)*age*.23);
   const size=.19+age*.76;o.scale.set(size*(1+age*.25),size*.86,1);o.material.rotation=Math.sin(i*1.73+time*.25)*.55;
   o.material.opacity=.44*smooth(age/.13)*(1-smooth((age-.47)/.53))*(1-night*.30);
  });
  canyonSteam.forEach((o,i)=>{const origin=ventOrigins[Math.floor(i/4)],age=(time*.23+(i%4)*.25+Math.floor(i/4)*.17)%1,size=.16+age*.55;
   o.position.set(origin.x+age*age*.24+Math.sin(age*5+i)*age*.06,origin.y+age*1.12,origin.z+age*.10);o.scale.set(size*(.85+age*.18),size*1.20,1);o.material.rotation=Math.sin(i*.9+time*.13)*.35;o.material.opacity=.33*smooth(age/.14)*(1-smooth((age-.42)/.58))*(1-night*.35);});
  trees.forEach(({crown,kind,seed})=>{{crown.rotation.z=Math.sin(time*.85+seed*.73)*.018;crown.rotation.x=Math.sin(time*.72+seed)*.012;}});

  sign.rotation.z=Math.sin(time*.95)*.035;flags.forEach((g,i)=>{g.rotation.x=Math.sin(time*2.4+i*.73)*.26;g.rotation.z=Math.sin(time*1.7+i)*.09;});flora.forEach((g,i)=>{g.rotation.z=Math.sin(time*1.35+i*.8)*.12;});
  const clock=oddpotCelestialAt(hour),{day,evening}=clock,alt=clock.sun.altitude;
  // Shared celestial azimuth in the actual camera basis; an art-directed elevation
  // shortens daylight shadows without changing the 24h presentation clock.
  const lightElevation=(8+65*Math.pow(Math.max(0,alt),.70))*Math.PI/180,azimuth=clock.sun.x/.84;
  const horizontal=new T.Vector3(rx*azimuth-rz*.68,0,rz*azimuth+rx*.68).normalize();
  sun.position.copy(horizontal.multiplyScalar(20*Math.cos(lightElevation)));sun.position.y=20*Math.sin(lightElevation);
  sun.intensity=day*(2.45+Math.max(0,alt)*.6);moonlight.position.set(rx*clock.moon.x*10-rz*3,Math.max(.9,clock.moon.altitude*12),rz*clock.moon.x*10+rx*3);sun.color.copy(colorA.set('#fff0d5').lerp(colorB.set('#ffb16a'),evening));
  sky.color.copy(colorA.set('#9bb6f2').lerp(colorB.set('#dbe9f4'),day));sky.intensity=.55+day*.66;sky.groundColor.set('#829568');moonlight.intensity=(1-day)*.64;glass.emissiveIntensity=.08+(1-day)*1.8;warm.intensity=(1-day)*(3.7+Math.sin(time*3.6)*.18);
  moteMat.opacity=.16+(1-day)*.65;motes.forEach((o,i)=>{o.position.set(Math.sin(i*38.6+time*.19)*4.0,.6+(Math.sin(time*.7+i*1.9)+1)*.8,2.2+Math.cos(i*12.5+time*.22)*2.2);o.visible=!reduced;});
  // One orbit for every scene and time. Preserve the authored sky layer,
  // move the smaller discs above the landscape; light still uses the shared clock.
  const right=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion),back=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion),center=camera.position.clone().addScaledVector(back,85);
  const h=camera.top,w=camera.right;
  for(const [orb,body,size] of [[sunOrb,clock.sun,.105],[moonOrb,clock.moon,.098]]){
   orb.position.copy(center).addScaledVector(right,body.x*w).addScaledVector(up,h*body.y);
   orb.quaternion.copy(camera.quaternion);orb.scale.setScalar(w*size);orb.material.opacity=body.opacity;orb.visible=body.opacity>0;
  }
  const weatherId=presentation.weatherId,weatherStrength=presentation.weatherStrength??1,wet=weatherId==='rain',fog=weatherId==='mist';
   clouds.forEach((c,i)=>{const [u,d,y]=cloudSites[i],[x,z]=landPoint(u+Math.sin(time*(.065-i*.009)+i*.25)*(2.65-i*.55),d+Math.sin(time*.018+i)*.08);c.position.set(x,y+.035*Math.sin(time*.05+i),z);});
   cloudMat.color.copy(colorA.set('#71839d').lerp(colorB.set('#e9e4d6'),day)).lerp(new T.Color('#9aaab3'),(wet?.42:fog?.20:0)*weatherStrength);cloudMat.emissive.set('#62768f');cloudMat.emissiveIntensity=.16*(1-day);
  weatherFx.update(weatherId,time,wet?{x:-13,z:-13,w:26,d:24,height:6.8}:{x:-8,z:-5,w:16,d:15},{reduced,ground:(x,z)=>surfaceY(landAcross(x,z),landDepth(x,z)),allowed:(x,z)=>Math.abs(x)>3.8||z>2.8||z<-2.9,strength:weatherStrength,maxDrops:360});
  if(wet||fog){const k=weatherStrength;sun.intensity*=1-(wet?.60:.48)*k;sky.intensity*=1-.18*k;sunOrb.material.opacity*=1-(wet?.72:.48)*k;moonOrb.material.opacity*=1-(wet?.45:.28)*k;}
  bg.copy(bgNight).lerp(bgDay,day).lerp(bgDusk,evening*.75);if(wet||fog)bg.lerp(colorA.set(wet?'#758e9c':'#a7b7ad'),(.22+.28*day)*weatherStrength);
  scene.background=null;if(!scene.fog)scene.fog=new T.Fog(bg,67,113);else scene.fog.color.copy(bg);scene.fog.near=fog?48:56;scene.fog.far=fog?82:98;scene.userData.sky='linear-gradient(180deg,#'+bg.clone().lerp(new T.Color('#72b9df'),day*.36).getHexString()+' 0%,#'+bg.getHexString()+' 45%,#'+bg.clone().lerp(new T.Color('#e8d7a4'),day*.18).getHexString()+' 100%)';
 }
 function resize(w,h){const aspect=w/Math.max(1,h),v=Math.max(9.4,10.0/aspect);camera.left=-v*aspect/2;camera.right=v*aspect/2;camera.top=v/2;camera.bottom=-v/2;const aim=new T.Vector3(.35,2.65,.25),original=new T.Vector3(6.6,5.9,12.3);camera.position.copy(original).addScaledVector(original.clone().sub(aim).normalize(),42);camera.lookAt(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);}

 // Runtime-only batching preserves the authored geometry and materials.
 // Dynamic subtrees retain their original rig / pivot transforms.
 let compacted=false;
 function compactStatic(){
  if(compacted)return {before:0,after:0};compacted=true;
  const dynamic=new Set([weatherFx.lines,weatherFx.leaves,weatherFx.mist,weatherFx.splashes,door,sign,chef.root,slime,mushroom,sunOrb,moonOrb,...clouds,...smoke,...canyonSteam,...splashRings,...motes,...flora,...flags,...trees.map(t=>t.crown)]);
  const batches=new Map();let before=0;
  scene.updateMatrixWorld(true);
  function walk(o){
   if(dynamic.has(o))return;
   if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&!o.material.transparent&&o.visible){
    before++;
    const key=[o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow].join(':');
    if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o);
   }
   for(const child of o.children)walk(child);
  }
  walk(scene);let after=before;
  for(const list of batches.values()){
   if(list.length<3)continue;
   const first=list[0],batch=new T.InstancedMesh(first.geometry,first.material,list.length);
   batch.name='t22-static-batch';batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;
   for(let i=0;i<list.length;i++){batch.setMatrixAt(i,list[i].matrixWorld);list[i].removeFromParent();}
   batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();scene.add(batch);after-=list.length-1;
  }
  return {before,after};
 }
 return {scene,camera,update,resize,weatherFx,door,chef,departureMates,sun,sunOrb,moonOrb,crown,chimney,smoke,smokeOrigin,trees,roofPlanes,ridgeLayers,groves,forest,canyon,canyonWalls,pool,waterfall,splashRings,slime,mushroom,slimeRoute,mushroomRoute,patrolSafe,patrolAt,fallStart,fallEnd,waterSections,waterTime,riverLevel,riverHalf,terrainGrade,clouds,rockDetails,canyonSteam,ventOrigins,surfaceY,canopyGeo,farCanopyGeo,ground,terrainHeight,ridgeHeight,landDepth,landAcross,pathMask,meadowPockets,understory,forestOccluders,forestShade,slimeRig,slimeBody,sky,compactStatic};
}
export const T1_RENDERER_REVISION='cb3-art08';
export function enableT1(){
 let state=null,pending=false;const recovery=createRecovery();
 function leave(){if(!state)return;const {renderer,world,host}=state;state=null;const gs=new Set(),ms=new Set();world.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)gs.add(o.geometry);for(const m of [].concat(o.material||[]))ms.add(m)});gs.forEach(g=>g.dispose());const textures=new Set();ms.forEach(m=>{if(m.map)textures.add(m.map);m.dispose();});textures.forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();host.dataset.t1Renderer='2d';host.style.background='';}
 function draw(host,night,now,reduced,presentation){
  if(!visibleHost(host))return;if(state&&state.host!==host)leave();
  if(!state){if(!recovery.canTry())return;const T=sharedThree.value;if(!T){if(!pending){pending=true;sharedThree.tryLoad().finally(()=>{pending=false});}return;}
   let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.domElement.dataset.oddpotTitle='3d';renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(state?.renderer===renderer){leave();recovery.fail();}});const world=makeT1World(T),batch=world.compactStatic();renderer.domElement.dataset.staticBatches=String(batch.before-batch.after);host.append(renderer.domElement);state={renderer,world,host,w:0,h:0,start:now};}catch(e){renderer?.dispose();recovery.fail();console.warn('T1 exterior fallback',e);return;}
  }
  try{const {renderer,world}=state,w=host.clientWidth,h=host.clientHeight;if(w!==state.w||h!==state.h){renderer.setSize(w,h,false);world.resize(w,h);state.w=w;state.h=h;}world.update((now-state.start)/1000,night,reduced,presentation);host.style.background=world.scene.userData.sky||'';renderer.render(world.scene,world.camera);renderer.domElement.dataset.t1Revision=T1_RENDERER_REVISION;host.dataset.t1Renderer='3d';renderer.domElement.dataset.ldSplashCount=String(world.weatherFx.splashes.count);const rainGeo=world.weatherFx.lines.geometry;renderer.domElement.dataset.ldRainSample=world.weatherFx.lines.visible&&rainGeo.drawRange.count>0?Array.from(rainGeo.attributes.position.array.slice(0,6)).map(x=>x.toFixed(3)).join(','):'';const orb=world.sunOrb.visible?world.sunOrb:world.moonOrb.visible?world.moonOrb:null;if(orb){const p=orb.position.clone().project(world.camera);renderer.domElement.dataset.celestial=JSON.stringify({kind:orb===world.sunOrb?'sun':'moon',x:(p.x+1)/2,y:(1-p.y)/2,opacity:orb.material.opacity});}else delete renderer.domElement.dataset.celestial;recovery.success();}catch(e){leave();recovery.fail();console.warn('T1 exterior fallback',e);}
 }
 globalThis.__oddpotTitleRenderer={draw,leave,retry(){recovery.reset();sharedThree.reset();}};
}
