// ART20 raw ingredient art. Rendering only; no domain mutations.
import {roundedFactory} from './three_y1_models.js?v=y1';
export const ART20_RAW_COLORS=Object.freeze({beef:'#a94738',chicken:'#e4b284',chili:'#c44730',garlic:'#f0dcb4',mushroom:'#9a7ba9',cabbage:'#86ae5c',onion:'#ddad77',potato:'#bd945d',mushroom_heart:'#b68bdc',ember_pepper:'#e96e37',tide_sour_pulp:'#a681b7',starlit_nectar:'#e8bf62',cloud_rice:'#f4e8c7',sky_moss:'#79b9a0',storm_egg:'#d4ddeb',sour_bell:'#99b55e',gale_core:'#91c4d6'});
export const ART20_INGREDIENT_IDS=Object.freeze(Object.keys(ART20_RAW_COLORS));
export function makeIngredientArt(T,id){
 if(!Object.hasOwn(ART20_RAW_COLORS,id))throw new Error('Unknown ingredient '+id);
 const geometries=new Set(),materials=new Set(),whole=new T.Group();whole.name='art20-ingredient-'+id;
 const raw=new T.Color(ART20_RAW_COLORS[id]),rounded=roundedFactory(T);
 function mat(color){const m=new T.MeshStandardMaterial({color,roughness:.72});materials.add(m);return m;}
 function mesh(p,g,m,x,y,z){geometries.add(g);const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;}
 const sphere=new T.SphereGeometry(1,18,12);
 function ball(p,m,x,y,z,a,b,c){const o=mesh(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o;}
 function box(p,m,x,y,z,w,h,d){return mesh(p,rounded(w,h,d,.025),m,x,y,z);}
 function cyl(p,m,x,y,z,a,b,h,n=24){return mesh(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z);}
 function lathe(p,m,points,x,y,z){return mesh(p,new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),24),m,x,y,z);}
 // Smooth tapered, bent solid for natural peppers, cloves and curved food features.
 function curved(p,m,points,radii,radial=16,steps=24){
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),positions=[],indices=[];
  for(let i=0;i<=steps;i++){const u=i/steps,at=curve.getPoint(u),dir=curve.getTangent(u).normalize(),side=new T.Vector3(0,1,0).cross(dir);if(side.lengthSq()<.001)side.set(1,0,0).cross(dir);side.normalize();const up=dir.clone().cross(side).normalize(),q=u*(radii.length-1),j=Math.min(radii.length-2,Math.floor(q)),radius=radii[j]+(radii[j+1]-radii[j])*(q-j);
   for(let k=0;k<radial;k++){const a=k/radial*Math.PI*2,v=at.clone().addScaledVector(side,Math.cos(a)*radius).addScaledVector(up,Math.sin(a)*radius*.87);positions.push(v.x,v.y,v.z);if(i<steps){const n=i*radial+k,b=i*radial+(k+1)%radial;indices.push(n,b,n+radial,b,b+radial,n+radial);}}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return mesh(p,g,m,0,0,0);
 }
 function meatShape(points){const sh=new T.Shape();points.forEach(([x,z],i)=>i?sh.lineTo(x,z):sh.moveTo(x,z));sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:.055,bevelEnabled:true,bevelSize:.018,bevelThickness:.017,bevelSegments:1,steps:1,curveSegments:1});g.rotateX(-Math.PI/2);return g;}
 const base=mat(raw),cream=mat('#f0dec0'),wood=mat('#795437'),room=true;
 const meatGeos=id==='beef'?[meatShape([[-.22,-.08],[-.13,-.15],[.05,-.11],[.23,-.05],[.18,.09],[.04,.15],[-.16,.10]])]:[];
  if(id==='beef'){const fat=mat('#e5b9a0'),muscle=mat('#773a33'),steak=mesh(whole,meatGeos[0],base,0,.025,0);steak.scale.set(.94,2.1,.95);
   curved(whole,fat,[[-.185,.136,.085],[-.10,.145,.142],[.04,.146,.14],[.14,.137,.095],[.18,.128,.052]],[.007,.021,.026,.022,.007],12);
   for(let k=0;k<4;k++){const x=-.125+k*.083;curved(whole,k===2?muscle:fat,[[x-.025,.166,-.078],[x+.013,.17,-.045],[x-.009,.167,-.006],[x+.045,.161,.023]],[.001,.009,.006,.001],8,14);}
  }
  else if(id==='chicken'){const skin=mat('#dca58b'),fold=mat('#f4d0ad');const drum=ball(whole,skin,-.072,.12,0,.178,.133,.149);drum.rotation.y=.12;ball(whole,base,-.006,.14,0,.14,.119,.127);cyl(whole,cream,.15,.102,0,.035,.037,.20).rotation.z=Math.PI/2;for(const z of [-.033,.033])ball(whole,cream,.245,.102,z,.051,.045,.047);
   for(let k=0;k<3;k++)curved(whole,fold,[[-.15+k*.048,.203,-.065],[-.132+k*.048,.236,0],[-.09+k*.05,.215,.06]],[.001,.005,.001],8,12);
  }
  else if(id.includes('mushroom')){const heart=id==='mushroom_heart',gill=mat(heart?'#ceb9d9':'#d5c3da'),spot=mat(heart?'#e5d2f7':'#cab7e5'),rim=mat(heart?'#764696':'#685087');
   cyl(whole,cream,0,.081,0,.049,.066,.16);ball(whole,gill,0,.158,0,.195,.035,.178);
   if(heart){for(const x of [-.074,.074])ball(whole,base,x,.226,-.035,.142,.115,.148);ball(whole,base,0,.205,.067,.155,.094,.138);const crystal=mesh(whole,new T.OctahedronGeometry(.061),spot,0,.335,-.008);crystal.scale.set(.83,1.1,.83);}
   else{ball(whole,rim,0,.185,0,.202,.057,.185);ball(whole,base,0,.233,0,.202,.104,.183);for(let k=0;k<7;k++){const a=k*2.39996,r=.052+.012*(k%3);ball(whole,spot,Math.cos(a)*r*1.5,.319-.018*(k%3),Math.sin(a)*r*1.38,.018,.006,.018);}}
   for(let k=0;k<9;k++){const a=k/9*Math.PI*2;curved(whole,rim,[[Math.cos(a)*.06,.139,Math.sin(a)*.06],[Math.cos(a)*.14,.137,Math.sin(a)*.13],[Math.cos(a)*.182,.153,Math.sin(a)*.165]],[.002,.004,.001],6,6);}
  }
  else if(id==='chili'||id==='ember_pepper'){const ember=id==='ember_pepper',stem=mat(ember?'#936b39':'#4b7443'),highlight=mat(ember?'#f2a749':'#e96c3c');
   curved(whole,base,[[-.028,.124,-.176],[-.017,.142,-.108],[.012,.136,-.015],[.05,.116,.074],[.128,.083,.14],[.156,.056,.164]],[.002,.088,.096,.076,.038,.001],24,32);
   curved(whole,stem,[[-.028,.126,-.164],[-.04,.164,-.204],[-.066,.20,-.225]],[.028,.024,.007],12,14);
   curved(whole,highlight,[[-.041,.21,-.105],[-.005,.222,-.019],[.037,.185,.055]],[.001,.011,.001],10,16);
   if(ember){for(let k=0;k<3;k++){let z=-.11+k*.07;curved(whole,highlight,[[.015,.17,z-.025],[.045,.207,z],[.08,.157,z+.014]],[.001,.007,.001],8,8);}}
  }
  else if(id==='cabbage'||id==='sky_moss'){const moss=id==='sky_moss',vein=mat(moss?'#b7dfbd':'#c7d78a'),outer=mat(moss?'#397f79':'#507e46'),inner=mat(moss?'#a5d0aa':'#a9c86c');for(let i=0;i<9;i++){const a=i*2.39996,r=i<5?.103:.052,y=i<5?.096:.145,o=ball(whole,i<5?(i%2?base:outer):inner,Math.cos(a)*r,y,Math.sin(a)*r,.105,.056,.132);o.rotation.set(.40*Math.cos(a),a,.38*Math.sin(a));const x=Math.cos(a)*r,z=Math.sin(a)*r;curved(whole,vein,[[x*.55,y+.045,z*.55],[x,y+.052,z],[x*1.56,y+.025,z*1.56]],[.001,.006,.001],8,12);}ball(whole,inner,0,.175,0,.071,.073,.071);}
  
  else if(id==='garlic'){const peel=mat('#e0c39c'),sprout=mat('#799d52');for(let k=0;k<5;k++){const a=k*Math.PI*2/5;curved(whole,k%2?peel:base,[[Math.cos(a)*.065,.012,Math.sin(a)*.065],[Math.cos(a)*.085,.092,Math.sin(a)*.085],[Math.cos(a)*.052,.155,Math.sin(a)*.052],[0,.221,0]],[.001,.080,.066,.009],16,24);}curved(whole,sprout,[[0,.19,0],[.011,.242,.004],[-.006,.275,.022]],[.024,.017,.002],12,12);}
  
  else if(id==='cloud_rice'){for(let i=0;i<7;i++)ball(whole,base,Math.cos(i*2.4)*.11,.08+(i%2)*.035,Math.sin(i*2.4)*.12,.045,.035,.085);}
  else if(id==='onion'){const peel=mat('#bd8649'),shoot=mat('#768d42'),bright=mat('#edc085');lathe(whole,base,[[0,.005],[.05,.015],[.13,.04],[.168,.10],[.168,.143],[.125,.196],[.064,.23],[.034,.26],[.0,.265]],0,0,0);
   for(let k=0;k<7;k++){const a=k*Math.PI*2/7,pts=[[.046,.025],[.132,.061],[.167,.12],[.135,.185],[.05,.239]].map(([r,y])=>[Math.cos(a)*r,y,Math.sin(a)*r]);curved(whole,k%2?peel:bright,pts,[.002,.005,.006,.005,.001],8,20);}
   curved(whole,shoot,[[0,.246,0],[.012,.28,0],[.027,.313,.006]],[.025,.017,.002],12,12);
  }
  else if(room&&id==='potato'){const eye=mat('#967040');const tuber=ball(whole,base,0,.11,0,.19,.112,.14);tuber.rotation.y=.25;for(let k=0;k<4;k++)ball(whole,eye,-.105+k*.065,.198+(k%2)*.012,Math.sin(k*2.4)*.055,.018,.008,.014);}
  else if(id==='storm_egg'){const egg=ball(whole,base,0,.14,0,.128,.164,.126);egg.rotation.z=.24;const mark=mat('#809ac7');for(let i=0;i<3;i++){const o=box(whole,mark,-.025+i*.025,.18-i*.044,.116,.028,.056,.013);o.rotation.z=i===1?-.68:.48;}}
  else if(id==='sour_bell'){const leaf=mat('#547b45'),rib=mat('#c1d68a');lathe(whole,base,[[0,.02],[.11,.025],[.17,.10],[.135,.17],[.075,.22],[.045,.25],[0,.25]],0,0,0);for(let i=0;i<5;i++){const a=i*1.256;ball(whole,rib,Math.cos(a)*.123,.105,Math.sin(a)*.123,.026,.072,.028);}ball(whole,leaf,.04,.26,0,.082,.023,.035).rotation.z=.28;}
  else if(id==='tide_sour_pulp'){const flesh=mat('#e2b9d4'),seed=mat('#684e8a');for(let i=0;i<3;i++){const a=i*2.094;ball(whole,base,Math.cos(a)*.078,.09,Math.sin(a)*.078,.113,.092,.104);}ball(whole,flesh,0,.162,0,.112,.031,.093);for(let i=0;i<5;i++)ball(whole,seed,Math.cos(i*2.4)*.068,.193,Math.sin(i*2.4)*.049,.015,.005,.011);}
  else if(id==='starlit_nectar'){const gold=mat('#fff0a5');for(let i=0;i<5;i++){const a=i*1.256,o=ball(whole,base,Math.cos(a)*.094,.10,Math.sin(a)*.094,.062,.046,.116);o.rotation.y=-a+Math.PI/2;}ball(whole,gold,0,.125,0,.084,.076,.084);}
  else if(id==='gale_core'){const hi=mat('#d1edf0'),crystal=mesh(whole,new T.OctahedronGeometry(.17,0),base,0,.17,0);crystal.scale.set(.86,1.27,.86);crystal.rotation.y=.32;for(let i=0;i<3;i++){const a=i*2.094,o=mesh(whole,new T.OctahedronGeometry(.069,0),hi,Math.cos(a)*.115,.09,Math.sin(a)*.115);o.rotation.z=.25*Math.cos(a);}}
  else throw new Error('ART20 missing geometry: '+id);

 for(const g of meatGeos)geometries.add(g);geometries.add(sphere);
 return {root:whole,base,raw,geometries,materials};
}
