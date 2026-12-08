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
 function meatShape(points){const sh=new T.Shape();points.forEach(([x,z],i)=>i?sh.lineTo(x,z):sh.moveTo(x,z));sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:.055,bevelEnabled:true,bevelSize:.018,bevelThickness:.017,bevelSegments:1,steps:1,curveSegments:1});g.rotateX(-Math.PI/2);return g;}
 const base=mat(raw),cream=mat('#f0dec0'),wood=mat('#795437'),room=true;
 const meatGeos=id==='beef'?[meatShape([[-.22,-.08],[-.13,-.15],[.05,-.11],[.23,-.05],[.18,.09],[.04,.15],[-.16,.10]])]:[];
  if(id==='beef'){if(room){const fat=mat('#e9bd94'),steak=mesh(whole,meatGeos[0],base,0,.025,0);steak.scale.set(.94,2.1,.95);for(let k=0;k<3;k++){const vein=ball(whole,fat,-.10+k*.09,.174,-.055+k*.035,.058,.007,.014);vein.rotation.y=.55;}ball(whole,fat,0,.137,.11,.16,.024,.035);}else{box(whole,base,0,.09,0,.42,.18,.29);box(whole,cream,0,.155,.10,.38,.045,.075);}}
  else if(id==='chicken'){ball(whole,base,-.06,.12,0,.18,.13,.14);cyl(whole,cream,.16,.12,0,.037,.037,.20).rotation.z=Math.PI/2;ball(whole,cream,.25,.12,.03,.052,.052,.052);if(room){ball(whole,cream,.25,.12,-.035,.047,.046,.047);const skin=mat('#e6bd81');ball(whole,skin,-.095,.205,.025,.113,.036,.10);}}
  else if(id.includes('mushroom')){cyl(whole,cream,0,.10,0,.060,.075,.18);if(room){const gill=mat('#d8bdba'),spot=mat('#cbb6e1');ball(whole,gill,0,.167,0,.196,.038,.177);ball(whole,base,0,.213,0,.20,.10,.18);for(let k=0;k<5;k++){const a=k*2.39996;ball(whole,spot,Math.cos(a)*.106,.29+(k%2)*.012,Math.sin(a)*.088,.024,.007,.020);}}else ball(whole,base,0,.20,0,.20,.105,.18);}
  else if(id==='chili'||id==='ember_pepper'){if(room){const stem=mat('#66753c'),tip=mat('#e77b36');for(let k=0;k<5;k++){const q=k/4,o=ball(whole,k===4?tip:base,.085*q*q,.10+.045*Math.sin(q*Math.PI),-.13+.31*q,.093*(1-.70*q),.084*(1-.68*q),.080*(1-.40*q));o.rotation.y=-.36*q;}box(whole,stem,-.018,.14,-.20,.045,.04,.09).rotation.y=.35;}else{ball(whole,base,0,.105,0,.10,.14,.23).rotation.y=.3;box(whole,wood,0,.16,-.23,.055,.055,.11);}}
  else if(id==='cabbage'||id==='sky_moss'){const vein=mat(id==='sky_moss'?'#b7dfbd':'#c1cf86'),outer=mat(id==='sky_moss'?'#397f79':'#507e46');for(let i=0;i<7;i++){const a=i*2.39996,r=.045+i*.012,o=ball(whole,i%3?base:outer,Math.cos(a)*r,.085+i*.012,Math.sin(a)*r,.092,.048,.145);o.rotation.set(.22*Math.cos(a),a,.36*Math.sin(a));const v=ball(whole,vein,Math.cos(a)*r,.111+i*.012,Math.sin(a)*r,.010,.008,.099);v.rotation.y=a;}}
  else if(id==='garlic'){for(let i=0;i<3;i++){const o=ball(whole,base,(i-1)*.10,.10,0,.08,.11,.08);if(room)o.rotation.z=(1-i)*.25;}if(room){const sprout=mat('#84965c');ball(whole,sprout,0,.215,0,.025,.045,.023).rotation.z=-.30;}}
  else if(id==='cloud_rice'){for(let i=0;i<7;i++)ball(whole,base,Math.cos(i*2.4)*.11,.08+(i%2)*.035,Math.sin(i*2.4)*.12,.045,.035,.085);}
  else if(room&&id==='onion'){const peel=mat('#b77e41'),shoot=mat('#7a8953');ball(whole,base,0,.135,0,.17,.135,.15);for(let k=0;k<6;k++){const a=k*Math.PI/3,o=ball(whole,peel,Math.cos(a)*.137,.135,Math.sin(a)*.116,.018,.105,.018);o.rotation.z=-Math.cos(a)*.20;}ball(whole,shoot,0,.268,0,.035,.06,.030).rotation.z=.28;}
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
