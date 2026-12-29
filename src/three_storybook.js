import {makeTableStory} from './three_storybook_table.js?v=art48';
import {makeStoryDiner} from './three_y2_diner.js?v=art48';
import {bakeJoint} from './three_hearth_chef.js?v=art39b';
// ART39. The counter, door and stove remain in the same places across the
// cuts. This stage owns no gameplay actors, time, orders, or transactions.
import {atelier,makeCook,ramp,sides,turn} from './three_finale_props.js?v=cb3-art39b';
import {makeLivingCrew} from './three_ld01_crew.js?v=art47';
import {friendAct,makeFriendScenes} from './three_storybook_friends.js?v=art48';
import {ahuMouth} from './ahu_performance.js?v=art42';
import {applyArm} from './three_y3d_pose.js?v=y5c3-hl8';
import {sharedThree,visibleHost,createRecovery} from './three_y6a_recovery.js?v=art21-r170';
import {makeOrganicCanopy} from './three_y5d_landscape.js?v=hl8';

const {sin,cos,PI}=Math;
const cherry='#9e4127',honey='#ffbd5d',cream='#ffecbd',leaf='#427862',spruce='#20524a',ink='#52272a';
const pages=['dawn','book','smile','open','ink','pot','voice','mistake','turn','hello','hear','invite','name','return','question','skill','request','give','yes','end'];
const bump=(t,start,stop)=>sin(PI*ramp(t,start,stop));

// Kett R05-01. Milliseconds from each decoded cue, including its gesture.
// Hold a mouth drawing until the next mark. A dropped frame simply goes to
// the current syllable. No animation is synthesized from the music or level.
const phrasing={
 smile:[[316,'u'],[635,'o'],[802,'u'],[892,''],[1480,'e'],[1610,'i'],[1700,'a'],[1820,'e'],
  [1940,'a'],[2220,'i'],[2390,'a'],[2580,'i'],[2770,'o'],[3070,'u'],[3210,'']],
 open:[[485,'u'],[600,'a'],[740,'e'],[921,'i'],[1119,'a'],[1360,''],[1745,'i'],[1875,'e'],
  [2065,'a'],[2195,'i'],[2325,'a'],[2515,'e'],[2605,'']],
 invite:[[275,'o'],[423,'u'],[559,'e'],[722,'a'],[893,'i'],[1054,'a'],[1276,''],[1700,'e'],
  [1830,'m'],[1870,'e'],[1970,'m'],[2010,'i'],[2230,'i'],[2400,'u'],[2480,'a'],[2630,'i'],
  [2670,''],[3125,'m'],[3190,'i'],[3390,'a'],[3550,'o'],[3630,'a'],[3800,'i'],[3910,''],
  [4200,'a'],[4310,'o'],[4440,'a'],[4590,'o'],[4790,'']],
 profit:[[443,'i'],[639,'u'],[923,''],[1525,'i'],[1655,'a'],[1785,'u'],[1875,'a'],[1965,'o'],
  [2085,'i'],[2245,'a'],[2435,'i'],[2605,'a'],[2765,'e'],[3015,''],[3565,'o'],[3755,'i'],
  [3875,'e'],[4065,'i'],[4315,'e'],[4555,'i'],[4645,''],[4925,'o'],[5125,'a'],[5315,'u'],
  [5435,'o'],[5565,'i'],[5725,'e'],[5875,'i'],[5975,'e'],[6135,'a'],[6285,'']],
 loss:[[473,'i'],[697,'u'],[1006,''],[1610,'i'],[1720,'a'],[1835,'u'],[1920,'a'],[2070,'o'],
  [2210,'i'],[2310,'a'],[2480,'i'],[2620,'a'],[2870,'e'],[3060,''],[3725,'m'],[3770,'u'],
  [3930,'o'],[4250,'u'],[4380,''],[4640,'u'],[4840,'a'],[5080,'e'],[5260,'m'],[5350,'e'],
  [5520,'a'],[5690,'e'],[5840,''],[6030,'o'],[6220,'e'],[6350,'m'],[6400,'u'],[6510,'m'],
  [6570,'u'],[6780,'']],
 empty:[[490,'i'],[572,'e'],[810,'a'],[1001,'i'],[1152,'e'],[1310,'a'],[1590,''],[2070,'e'],
  [2250,'a'],[2580,'e'],[2800,''],[3460,'m'],[3530,'i'],[3740,'e'],[3900,'a'],[4040,'e'],
  [4180,'m'],[4240,'a'],[4460,'e'],[4600,'a'],[4730,'']],
 welcome:[[375,'u'],[460,'a'],[610,'i'],[840,''],[1570,'i'],[1740,'o'],[1880,'u'],[2040,'a'],
  [2230,'i'],[2300,'u'],[2380,'o'],[2480,'i'],[2700,'e'],[2930,'i'],[3060,'e'],[3220,'a'],
  [3520,''],[4100,'i'],[4230,'a'],[4400,'i'],[4620,'e'],[4800,'o'],[4970,'m'],[5030,'a'],
  [5280,'']],
 question:[[325,'a'],[560,'o'],[681,'a'],[969,''],[1555,'a'],[1785,'u'],[1865,'o'],[2145,''],
  [2565,'u'],[2655,'o'],[2815,'a'],[2945,'m'],[2985,'e'],[3135,'a'],[3285,'e'],[3385,'i'],
  [3665,'a'],[3805,'o'],[3965,''],[4405,'i'],[4715,'e'],[4945,'a'],[5145,'u'],[5285,'a'],
  [5425,'a'],[5575,'o'],[5755,'u'],[5825,'o'],[5945,'m'],[6025,'a'],[6275,'']],
 // 师傅 / 今天我要一个人开门了
 dawn:[[440,'i'],[640,'u'],[905,''],[1250,'i'],[1410,'e'],[1550,'o'],[1660,'a'],
  [1800,'i'],[1910,'e'],[2020,'i'],[2150,'a'],[2290,'m'],[2360,'e'],[2520,'a'],[2750,'i'],[2840,'']],
 // 你要是会自己看火 / 就好啦
 pot:[[470,'i'],[610,'a'],[770,'i'],[880,'u'],[1000,'i'],[1220,'e'],[1320,'a'],
  [1480,'o'],[1610,'i'],[1680,'u'],[1840,'a'],[1980,'o'],[2100,'a'],[2300,'e'],[2390,'']],
 // 你 / 早 / 说啊
 mistake:[[600,'i'],[805,'m'],[880,'a'],[1020,'o'],[1180,'u'],[1310,'a'],[1560,'e'],[1680,'']],
 // 阿火 / 这回我问的是你 / 以后 / 能帮我看火吗
 give:[[1040,'a'],[1250,'i'],[1290,'o'],[1540,''],[2210,'e'],[2400,'u'],[2550,'o'],
  [2740,'u'],[2880,'e'],[3120,'i'],[3400,'e'],[3510,'i'],[3680,''],
  [4320,'i'],[4540,'o'],[4780,'u'],[4930,''],[5280,'e'],[5420,'m'],[5470,'a'],
  [5640,'o'],[5750,'a'],[5930,'o'],[6090,'m'],[6150,'a'],[6320,'e'],[6400,'']]
};
function speakingShape(page,seconds){
 if(!(seconds>=0))return '';
 const marks=phrasing[page];
 if(marks)for(let i=marks.length-1;i>=0;i--)if(seconds*1000>=marks[i][0])return marks[i][1];
 return '';
}

// Separate the three movements of the listening shot. The ear anticipates
// each strike. Eyes and shoulders react after the lid moves. The lens stays
// close through both sounds, then follows the speaker looking up again.
function listenForPot(morning,seconds,recorded,reduced){
 const ring=recorded?(morning?3.29:5.20):.604;
 const second=recorded?ring+.35:.947;
 const call=recorded?(morning?1.65:1.95):0;
 const after=ramp(seconds,second+.035,second+.495);
 const low=ramp(seconds,call+(recorded?.115:0),ring-.116);
 const dip=low*(1-after);
 const point=ramp(seconds,call,call+(recorded?.568:.35))*(1-ramp(seconds,second+.057,second+.606));
 const alert=ramp(seconds,call,call+.238)*(1-after);
 const strike=(dt,width)=>bump(seconds,ring+dt,ring+dt+width)+.78*bump(seconds,second+dt,second+dt+width);
 return {dip,point,after,alert,
  lid:reduced?0:strike(-.076,.152),
  ear:reduced?0:strike(-.19,.26),
  eyes:reduced?0:strike(.012,.172),
  echo:reduced?0:strike(.044,.264),
  answer:reduced?0:bump(seconds,second+.19,second+.84)};
}

function buildInn(a,room){

 const {T,oak,block,join,relief,ball,hoop,shine,contact}=a;
 // The same warm lime plaster, pegged wood and deep sill as the last
 // journal page. The low gate has a working hinge on the right-hand jamb.
 // Two boards meshes share the oak grain. The shallow seams let the
 // boards read individually without a separate draw call per plank.
 for(const variant of [1,2]){
  const plank=new T.BoxGeometry(9,.17,.437),strips=[];
  for(let i=0;i<26;i++)if((i%3?1:2)===variant)strips.push(-2.21+.44*i);
  const deck=new T.InstancedMesh(plank,oak[variant],strips.length);
  strips.forEach((z,i)=>deck.setMatrixAt(i,new T.Matrix4().makeTranslation(0,-.086,z)));
  deck.receiveShadow=true;room.add(deck);
 }
 const wall=(x,y,w,h)=>block(room,'#ffd797',x,y,-1.247,w,h,.154,.012);
 wall(-2.414,1.34,1.73,3.55);wall(2.196,1.34,2.043,3.55);
 wall(-.57,.345,1.962,.74);wall(-.53,2.63,2.2,1.1);
 wall(.749,2.517,1.365,1.28);wall(.066,1.015,.45,2.22);
 for(const x of [-1.637,-.135,.222,1.293]){
  block(room,oak[0],x,1.355,-1.152,.156,3.16,.212);
  block(room,oak[2],x,.231,-1.152,.19,.459,.231);
 }
 for(const x of [-1.183,-.639])block(room,oak[0],x,1.43,-1.237,.052,1.48,.081);
 block(room,oak[0],-.884,1.652,-1.23,1.486,.06,.086);
 block(room,oak[1],-.884,.716,-1.092,1.694,.108,.382,.028);
 block(room,oak[0],-.884,2.062,-1.17,1.8,.152,.21);
 block(room,oak[0],.75,1.938,-1.178,1.132,.184,.222);
 block(room,oak[0],0,2.315,-1.079,5.66,.207,.26);
 block(room,oak[1],.758,.037,-1.202,1.028,.072,.29);
 const gate=join(room,1.21,0,-1.071);
 gate.name='inn-half-door';
 for(let i=0;i<7;i++){
  const h=.606+.093*cos((i-3)*.49);
  block(gate,i%2?'#347462':'#306657',-.065-i*.13,h/2,0,.129,h,.092,.018);
 }
 for(const y of [.154,.523]){
  block(gate,oak[0],-.451,y,.045,.916,.079,.056);
  for(const x of [-.09,-.814])ball(gate,honey,x,y,.075,.018,.02,.015);
 }
 hoop(gate,honey,-.784,.419,.084,.067,.013).rotation.x=0;
 block(gate,oak[1],-.452,.686,0,.93,.063,.13,.018);

 const garden=join(room),sky=new T.MeshBasicMaterial({color:'#acdfe3'});
 const backdrop=block(garden,sky,0,1,-6.1,12,9,.12);
 backdrop.castShadow=false;
 const leaves=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide});
 for(const [i,[x,y,z,r]] of [[-1.598,.629,-2.754,.836],[-.026,.247,-2.868,.787],[1.828,.622,-2.744,.869]].entries()){
  const o=a.mesh(garden,makeOrganicCanopy(T,i,true),leaves,x,y,z);
  o.scale.setScalar(r);o.castShadow=false;
 }
 const foliage=relief(garden,'kitchen-garden',b=>{
  for(let j=0;j<2;j++)for(let i=0;i<12;i++){
   const x=-4+.73*i+.14*sin(i*13+j),y=.025+j*.192+.29*cos(i*2.33)+.13*sin(i*2.7-j);
   b.ellipse(x,y,-3.942-j*.77,1.08,.653+.131*j,.819,j?'#76ae82':'#598c78',12);
  }
  for(let i=0;i<11;i++){
   const x=i*.39-2;
   b.taper([x,-.12,-1.914],[x,.486+.09*sin(2*i),-1.914],.041,.032,'#9c6536');
  }
  b.taper([-2,.311,-1.912],[2,.311,-1.912],.037,.036,'#b07449');
 });
 const warm=shine(room,'#ffb755',-.73,1.452,-1.216,1.825,1.91,.23);
 const lamp=join(room,.044,1.794,-.958);
 const glow=new T.MeshBasicMaterial({color:'#fff3af'});
 ball(lamp,glow,0,0,0,.102,.146,.102);
 relief(lamp,'oil-lamp',b=>{
  b.taper([0,.119,0],[0,.623,0],.011,.009,ink);
  b.turn(0,0,0,[[-.171,0,ink],[-.166,.068,cherry],[-.122,.082,honey],[-.105,0,honey]],12);
  b.turn(0,.086,0,[[0,.038,ink],[.034,.131,cherry],[.054,.135,honey],[.115,.053,cherry],[.14,0,honey]],12);
  for(const k of sides)b.taper([k*.093,-.111,0],[k*.103,.122,0],.011,.009,cherry);
 });
 const lampHalo=shine(lamp,'#ffaf42',0,-.01,.128,.907,.88);
 const lampLight=new T.PointLight('#ffab4e',1.12,3.12,1.56);
 lampLight.position.set(.037,1.561,-.746);room.add(lampLight);
 const stars=[];
 for(let i=0;i<12;i++){
  const x=-1.646+i*.259,scale=(i%3+1)*.019;
  stars.push(shine(room,'#ffed92',x,0,-1.877,scale,scale));
 }
 // Herbs and tiny, individually turned ceramic jars flank the actors.
 relief(room,'sill-pots-and-herbs',b=>{
  for(const [x,c] of [[-1.379,leaf],[-1.058,cherry],[-.372,leaf]]){
   b.turn(x,.77,-.99,[[0,.081,ink],[.037,.106,c],[.155,.139,c],[.161,.14,honey],[.18,.133,c],[.188,0,ink]],12);
   for(let i=0;i<13;i++)b.blade(x,.956,-.988,2.392*i,.217-.01*(i%4),.065+.056*(i%4),.041,spruce,i%2?'#94b336':'#719e38');
   if(c===cherry)for(let j=0;j<4;j++){
    const u=x+.073*sin(j*4),v=1.217+.058*cos(j*3.82);
    b.taper([x,.95,-.993],[u,v,-1],.011,.006,leaf);
    for(let i=0;i<5;i++)b.blade(u,v,-1,turn*i/5,.066,.015,.026,honey,cream);
    b.ellipse(u,v+.023,-1,.025,.023,.024,honey);
   }
  }
  for(const [x,y] of [[-1.537,2.051],[-.253,2.046],[1.317,1.977],[-1.681,1.89],[1.797,1.864],[1.939,1.829]]){
   for(let j=0;j<7;j++){
    const u=x+.027*sin(j*2),v=y-.063*j;
    b.taper([x,y,-.956],[u,v,-.966],.009,.007,'#744523');
    for(const k of sides)b.blade(u,v,-.966,k*1.54+1.51,.148,-.153,.047,spruce,j%2?'#91ad51':'#5d944a');
   }
  }
 });
 block(room,oak[2],1.854,1.882,-1.036,.879,.083,.216);
 block(room,oak[0],2.279,1.233,-1.173,.139,2.466,.19);
 for(const [x,y,k] of [[1.543,1.034,1],[1.957,.921,-1]]){
  const board=join(room,x,y,-1.06);board.rotation.z=k*.072;
  block(board,oak[2],0,.452,0,.092,.324,.076,.029);
  block(board,oak[1],0,.144,0,.307,.453,.075,.033);
  ball(board,honey,0,.559,.053,.03,.028,.026);
 }
 const counter=join(room,0,.53,.714);
 for(let i=-1;i<=1;i++)block(counter,oak[i===0?1:2],0,-.047,.365*i,3.83,.096,.362,.017);
 block(counter,oak[0],0,-.157,0,3.699,.159,1.023);
 for(const k of sides){
  block(counter,oak[0],k*1.625,-.267,.368,.194,.53,.212);
  block(counter,spruce,k*1.21,.004,0,.373,.015,1.101,.006);
  for(const z of sides)block(counter,honey,k*1.21+z*.146,.013,0,.013,.004,1.1,.001);
 }
 relief(counter,'pantry',b=>{
  for(const [x,z,r,c] of [[1.24,-.269,.141,leaf],[-1.141,-.137,.131,'#b55224'],[-1.362,.027,.134,leaf],[1.076,.026,.106,cherry]]){
   b.turn(x,.011,z,[[0,.7*r,ink],[.28*r,r,c],[1.16*r,r,c],[1.31*r,.95*r,cream],[1.37*r,.68*r,honey],[1.42*r,.72*r,c],[1.46*r,.746*r,honey],[1.64*r,.568*r,cherry],[1.746*r,.51*r,'#935235'],[1.761*r,0,'#dc9947']],16);
   b.ellipse(x,1.81*r,z,.27*r,.18*r,.27*r,honey);
  }
 });
 contact(room,-.439,.004,-.14,1.12,.768);
 return {counter,gate,light(night,t){
  sky.color.set(night?'#273a69':'#b6edeb');
  foliage.material.color.set(night?'#3566ad':'#edffff');
  leaves.color.set(night?'#4983c4':'#efffff');
  gate.rotation.y=night?0:1.49;
  lampLight.intensity=night?1.286+.032*sin(t*3.15):.033;
  glow.color.set(night?'#fff49b':'#ffcf76');
  lampHalo.material.opacity=night?.66+.036*cos(t*3.15):.104;
  warm.material.opacity=night?0:.194;
  for(const [i,o] of stars.entries()){
   o.position.y=1.298+.48*sin(2.8*i+t*.38);
   o.material.opacity=night?.51+.37*sin(i+t*1.726):0;
  }
 }};
}

function makeJournal(a,room,chef){
 const {T,join,block,relief,contact}=a;
 const book=join(room,-.459,.547,.441);book.name='blank-journal';
 book.rotation.y=-.086;
 contact(book,0,-.012,0,1.226,.858,.78);
 for(const k of sides){
  block(book,'#8b3125',k*.18,0,0,.375,.032,.501,.014);
  block(book,'#e09d4d',k*.177,.032,0,.35,.047,.469,.011);
  block(book,cream,k*.175,.057,0,.344,.012,.462,.005);
 }
 block(book,'#c64a32',-.038,.068,-.098,.033,.006,.43,.002);
 const silk=join(book,0,.066,0);silk.name='turning-leaf';
 // A double-sided sheet turns on its stitched inner edge. The ink is on
 // the underside so the page which opens on the right really is blank.
 block(silk,'#fff3c8',.171,0,0,.342,.007,.451,.003);
 relief(silk,'master-mark',b=>{
  for(const k of sides){
   b.taper([.183,-.005,-.09],[.183+.079*k,-.005,-.141],.006,.004,leaf);
   for(let i=0;i<3;i++)b.ellipse(.183+(.069-.017*i)*k,-.006,-.104-.013*i,.014,.003,.018,leaf);
  }
  b.ellipse(.183,-.005,-.139,.024,.005,.033,'#cb6631');
  // A dried drop of oil in the corner of the master's page.
  b.ellipse(.294,-.005,.172,.026,.002,.032,'#cea05c');
  b.ellipse(.294,-.007,.172,.021,.002,.026,'#edcb89');
  b.ellipse(.254,-.005,.182,.007,.002,.009,'#d5a656');
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const x=.051+.054*j,z=.085-i*.052;
   b.taper([x,-.006,z],[x+.034+.013*sin(i+j),-.006,z+.003],.006,.004,'#89543a');
  }
 });
 const writing=join(book);
 const lines=Array.from({length:3},(_,i)=>block(writing,ink,.041,.066,-.15+.067*i,.197,.007,.01,.003));
 const pen=join(room);pen.name='quill';
 relief(pen,'saffron-feather',b=>{
  b.taper([0,0,0],[0,.222,0],.003,.016,ink);
  b.taper([0,.145,0],[0,.338,0],.019,.009,honey);
  for(let i=0;i<8;i++)for(const k of sides)b.taper([0,.238+i*.022,0],[.041*k*sin(.53+.326*i),.285+i*.022,0],.016,.012,i%2?cream:honey);
 });
 const grip=new T.Vector3(),tip=new T.Vector3(),up=new T.Vector3(0,1,0);
 return (page,t)=>{
  const inked=page==='ink';
  book.visible=['dawn','book','smile','open','ink'].includes(page);
  pen.visible=writing.visible=inked;
  if(!book.visible)return;
  const roll=page==='dawn'?0:page==='book'?ramp(t,.09,1.03):1;
  silk.rotation.z=(PI-.008)*roll;
  if(page==='book'||page==='dawn'){
   tip.set(.197,.038,-.154);
   silk.localToWorld(tip);
   if(roll<.49)chef.reachTo(1,tip.toArray());
   else chef.reachTo(0,tip.toArray());
  }
  if(!inked)return;
  const row=3*ramp(t,.08,1.926),i=Math.min(2,Math.floor(row));
  for(const [k,line] of lines.entries()){
   line.scale.x=Math.max(.001,Math.min(1,row-k));line.position.x=.058+line.scale.x*.0985;
  }
  tip.set(.058+.197*(row-i),.074+.015*sin(PI*(row-i)),-.15+.067*i);
  book.localToWorld(tip);
  chef.reachTo(1,[tip.x-.019,.749,.171]);
  chef.rig.grips[1].getWorldPosition(grip);
  pen.position.copy(tip);
  const delta=grip.sub(tip);
  pen.scale.y=delta.length()/.234;
  pen.quaternion.setFromUnitVectors(up,delta.normalize());
 };
}

function hearth(a,room,restaurant){
 const {relief,join,block,contact,shine,steam,hoop}=a;
 const cloth=join(room);cloth.name='cleaning-cloth';
 block(cloth,'#f3deb3',0,0,0,.167,.029,.124,.014);
 for(const k of sides)block(cloth,'#c75b37',k*.052,.014,0,.015,.003,.111,.001);
 // In the restaurant the kitchen owns the only pot and all its effects.
 if(restaurant)return {cloth,play(page){
  cloth.visible=['pot','voice','mistake','turn','hello','hear','invite','name'].includes(page);
  cloth.position.set(-.19,.251,-1.168);
 }};
 const pot=join(room,.024,.535,.451);pot.name='singing-pot';
 pot.scale.setScalar(.827);
 const lid=join(pot,0,.279,0);lid.name='pot-lid';
 relief(pot,'red-copper',b=>{
  b.turn(0,0,0,[[0,.158,ink],[.04,.185,'#954625'],[.067,.186,ink],[.081,.166,'#e6731f'],
   [.096,.111,'#ffbd53'],[.103,.144,'#7b3021'],[.162,.193,'#aa4323'],[.233,.198,'#e87730'],
   [.256,.186,'#d06023'],[.266,.208,'#a64c23'],[.284,.206,honey],[.281,0,ink]],28);
  for(const k of sides){
   b.taper([k*.161,.211,0],[k*.253,.217,0],.022,.02,honey);
   b.taper([k*.244,.224,-.099],[k*.248,.226,.099],.023,.032,ink,9);
   b.ellipse(k*.165,.205,.113,.014,.013,.014,honey);
  }
 });
 relief(lid,'enameled-cover',b=>{
  b.turn(0,0,0,[[0,.184,honey],[.01,.198,'#dc7333'],[.025,.182,'#863718'],[.067,.148,'#ce511a'],[.085,.062,'#ffa943'],[.086,0,cherry]],28);
  b.turn(0,.078,0,[[0,.039,honey],[.048,.022,ink],[.056,.049,honey],[.082,.045,'#a55121'],[.086,0,honey]],16);
 });
 hoop(pot,honey,0,.235,0,.198,.007);
 const plume=steam(lid),embers=shine(pot,'#ff8822',0,.084,.134,.59,.195,.61);
 contact(pot,0,-.003,0,.756,.649,.89);
 const rest=join(room,.782,.537,.287);
 block(rest,'#26706c',0,.008,0,.237,.019,.148,.007);
 return {pot,cloth,play(page,t,trill){
  pot.visible=!['dawn','book','smile','open','ink'].includes(page);
  lid.rotation.z=.092*trill;
  lid.position.y=.279+.017*trill;
  plume(0,.055,0,t,.267+.68*trill);
  embers.material.opacity=.42+.14*sin(t*3.14)+trill*.32;
  cloth.visible=pot.visible;
  pot.position.set(.024,.535,.512);
  cloth.position.set(-.543,.557,.265);
 }};
}

// A single utensil changes hands. The span between the palms defines the
// yaw of the prop, and the release follows contact rather than the cut.
function handoff(a,room,chef,friend){
 const {T,join,relief}=a,spoon=join(room);
 spoon.name='shared-ladle';
 relief(spoon,'hammered-brass',b=>{
  b.taper([-.197,0,0],[.318,0,0],.022,.019,'#96421d',12);
  b.taper([-.173,0,0],[-.068,0,0],.024,.027,honey,12);
  b.taper([.263,0,0],[.329,0,0],.021,.027,honey,12);
  b.ellipse(.321,0,0,.026,.027,.027,cherry);
  b.ellipse(-.211,0,0,.102,.076,.042,'#aa4319',18);
  b.ellipse(-.211,0,.023,.091,.068,.028,honey,18);
  b.ellipse(-.211,0,.047,.073,.053,.009,'#da7529',18);
  b.ellipse(-.235,.021,.054,.025,.013,.005,'#ffdd93',10);
 });
 const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),right=new T.Vector3(1,0,0);
 const hand=(i,point)=>{
  const {body,arms}=friend.rig;
  const p=body.worldToLocal(new T.Vector3(...point));
  arms[i].position.z=Math.min(.053,Math.max(0,p.z-.162));
  applyArm(T,friend.rig,i,p.toArray(),[sides[i],-.54,-.6]);
 };
 return {hand,play(page,t){
  const give=page==='give',yes=page==='yes',end=page==='end',ask=page==='request';
  // Kett reaches under the lip while he listens. The brass bowl clears
  // the bench before he turns the handle. Only Ahu's reply closes the gap.
  spoon.visible=give||yes||end||ask&&t>1.34;
  if(!spoon.visible)return;
  const lift=ask?ramp(t,1.31,1.97):1;
  const first=give?ramp(t,.61,1.49):ask?0:1;
  const offer=give?ramp(t,4.37,5.92):ask?0:1;
  const take=yes?ramp(t,.476,1.167):end?1:0;
  const depart=end?ramp(t,.17,.815):0;
  const turnHandle=give?ramp(t,2.52,3.65):ask?0:1;
  const gripX=-.294+.103*first+.075*offer-.1*depart;
  const raise=.132*bump(t,.26,1.78)*(give?1:0)+.036*bump(t,2.3,4.44)*(give?1:0);
  chef.reachTo(1,[gripX,.484+.135*lift+raise+.062*offer-.086*depart,.106+.045*lift+.038*(first-offer)]);
  if(ask||give)hand(0,[.325,.54,.08]);
  else hand(0,[.325-.19*take+.124*depart,.54+.123*take+.044*depart,.08+.061*take+.073*depart]);
  chef.rig.grips[1].getWorldPosition(A);
  friend.rig.grips[0].getWorldPosition(B);
  D.subVectors(B,A).normalize().lerp(right,1-take).normalize();
  if(end){
   // During release keep the grip in the paw, then lift the bowl towards
   // the viewer and up through the free space between their two caps.
   const lift=ramp(t,.412,1.219);
   D.set(cos(1.117*lift),-sin(1.117*lift),-.839*sin(PI*lift)).normalize();
  }else{
   const pitch=-.39*(1-turnHandle)-.058*turnHandle*(1-take);
   D.applyAxisAngle(new T.Vector3(0,0,1),pitch);
  }
  spoon.quaternion.setFromUnitVectors(right,D);
  spoon.position.copy(A);
  if(end)spoon.position.lerp(B.addScaledVector(D,-.257),ramp(t,0,.153));
 }};
}

// Reuse the actual right-hand stove in the isolated restaurant preview.
// A faint simmer precedes the two beats. Leave the brass rim seated.
export function performStove(right,lens,time,night,lift,reduced){
 if(!right)return;
 const {lid,flames,wisps,vessels}=right;
 const t=reduced?0:time;
 const beat=reduced||!vessels.POT.visible?0:lift;
 lid.position.y=1.23+.071*beat;
 lid.rotation.z=.132*beat;
 for(const [i,f] of flames.entries()){
  f.visible=true;
  f.scale.y=(night?.102:.171)+.022*sin(t*6+i*1.9)+.027*beat;
 }
 for(const [i,p] of wisps.entries()){
  const q=(t*.59+i*.25)%1;
  p.visible=vessels.POT.visible&&!reduced;
  p.position.set(.18*sin(4*q+i),1.28+.57*q+.065*beat,.22+.092*cos(q*4+i));
  p.quaternion.copy(lens.quaternion);
  p.scale.set(.23+.31*q,.27+.38*q,1);
  p.material.uniforms.time.value=t;
  p.material.uniforms.opacity.value=sin(PI*q)*(.31+.32*beat);
 }
}

export function makeStorybook(T,restaurant=false){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.045,32),a=atelier(T);
 const room=a.join(scene),inn=restaurant?{gate:new T.Group(),light(){}}:buildInn(a,room),chef=makeCook(a,scene);
 const friend=makeLivingCrew(T,a.rounded,'raccoon');
 const eyes=[];
 friend.rig.head.traverse(part=>{
  if(part.name==='pupil'||part.name==='eye-glint')eyes.push({part,rest:part.position.clone()});
 });
 chef.rig.grips[0].name='wiping-hand';
 chef.rig.grips[1].name='offering-hand';
 friend.rig.grips[0].name='receiving-paw';
 scene.add(friend.root);
 const restCloth=new T.Vector3(-.543,.557,.265);
 const shade=a.contact(scene,0,.007,0,.852,.598);
 const dais=a.block(scene,a.oak[2],.431,.052,-.081,.629,.106,.519,.019);
 dais.name='stove-step';
 const journal=makeJournal(a,room,chef),stove=hearth(a,room,restaurant),ladle=handoff(a,scene,chef,friend);
 const key=new T.DirectionalLight('#fff2cc',2.08);
 key.position.set(-2.7,4.57,2.41);key.castShadow=true;
 key.shadow.mapSize.set(1024,1024);
 Object.assign(key.shadow.camera,{left:-2.35,right:2.35,bottom:-2,top:2.41,near:.22,far:10});
 key.shadow.bias=-.00034;key.shadow.normalBias=.008;
 const fill=new T.HemisphereLight('#fffae5','#c17a5e',1.814);
 const rim=new T.DirectionalLight('#ffe994',1.44);
 rim.position.set(.43,2.45,-3.982);
 scene.add(key,fill,rim);
 let previous,from,cut,travel=0;
 const mix=(a,b,u)=>a+(b-a)*u;
 function frame(w,h,x,y,z,width,yaw,pitch,focus=.279){
  let pose=[x,y,z,Math.log(width),yaw,pitch,focus];
  if(from&&travel<1)pose=pose.map((value,i)=>mix(from[i],value,travel));
  previous=pose;
  [x,y,z,width,yaw,pitch,focus]=pose;
  width=Math.exp(width);
  camera.aspect=w/h;
  const d=width/(2*Math.tan(camera.fov*PI/360)*camera.aspect);
  camera.setViewOffset(w,h,0,h*(.5-focus),w,h);
  camera.position.set(x+d*sin(yaw)*cos(pitch),y+d*sin(pitch),z+d*cos(yaw)*cos(pitch));
  camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 }
 // Each page starts from the pose actually photographed, even when a reader
 // advances mid-move. Night and the following morning have distinct time.
 const bones=[chef.rig.head,chef.rig.body,...chef.rig.arms,...chef.rig.elbows];
 // Preserve only the outgoing local pose. Growth, look direction and
 // wrist constraints are still evaluated from scratch on every frame.
 const partner=[friend.rig.head,friend.rig.body,...friend.rig.arms,...friend.rig.elbows,...friend.rig.ears,friend.rig.tail];
 const joints=[...bones,chef.root,...partner,friend.root];
 let lastArms,startArms,outgoing,entry,heldCloth;
 let speechOffset=0,lastSpeech,friends,ringLift=0,byFire=0;
 const poseOf=joint=>({q:joint.quaternion.clone(),p:joint.position.clone()});
 function play(state,page,elapsed,reduced,w,h,spokenAt=-1,continuous=false,cue=page,waiting=false,script){
  const n=pages.indexOf(page),act=friendAct(page);
  if(n<0&&!act||!Number.isFinite(elapsed)||!(w>0&&h>0))return false;
  if(page==='end'&&!(state?.crew?.helper?.hired&&state.crew.helper.ldId==='raccoon'))return false;
  if(page==='together'&&!(state?.crew?.waiter?.hired&&state.crew.waiter.ldId==='rabbit'))return false;
  const t=reduced?0:Math.max(0,elapsed),age=reduced?8:t;
  if(page!==cut){
   // Both choices at the door stay in the room, even when one branch
   // omits a reaction. Only a different time of day resets the lens.
   const last=pages.indexOf(cut);
   const adjacent=act?friendAct(cut)===act:last>=0&&n>last&&[4,13].every(boundary=>last>=boundary||n<boundary);
   if(!act&&friends)friends.hide();
   from=continuous&&!reduced&&adjacent?previous:null;
   startArms=from&&n<4?lastArms:null;
   entry=from&&n>=4?outgoing:null;
   heldCloth=entry?stove.cloth.position.clone():null;
   cut=page;speechOffset=0;lastSpeech=null;
  }
  travel=from?ramp(age,0,page==='book'?.88:page==='smile'?.94:.68):1;
  const night=act==='meet'||act==='closing'||n>=4&&n<=12,atDoor=n>=8&&n<=13;
  const small=n>=8;
  scene.background??=new T.Color();
  scene.background.set(night?'#242339':'#ffdb98');
  key.color.set(night?'#ffb964':'#fff0c8');key.intensity=night?1.412:2.048;
  fill.color.set(night?'#bab9fa':'#fff3db');fill.intensity=night?1.079:1.893;
  rim.color.set(night?'#81d0ff':'#ffe187');rim.intensity=night?1.957:1.62;
  inn.light(night,t);
  for(const m of [chef,friend])for(const [i,arm] of m.rig.arms.entries()){
   arm.position.z=0;
   m.rig.elbows[i].rotation.set(0,0,0);
   m.rig.grips[i].rotation.set(0,0,0);
  }
  const move=ramp(age,0,1.82),drift=reduced?0:.016*sin(t*1.92);
  const listen=page==='hear'||page==='skill',reply=page==='name',came=page==='return';
  const surprise=page==='hello'||page==='turn';
  const smile=page==='smile';
  const pot=page==='pot',voice=page==='voice',mistake=page==='mistake';
  const point=page==='skill',ask=page==='request',yes=page==='yes',end=page==='end';
  // Waiting is distinct from quiet play. Let the walk and page transition
  // proceed, but don't play the silent double ring before a slow decode.
  // If speech stops, finish the gesture without restarting it or the lips.
  const stranger=came&&cue==='stranger';
  const ownsLine=cue===page||stranger||act&&cue===script?.variant;
  const sounding=ownsLine&&!reduced&&Number.isFinite(spokenAt)&&spokenAt>=0;
  if(reduced||!continuous||lastSpeech?.cue!==cue||age<lastSpeech?.age)lastSpeech=null;
  if(sounding)lastSpeech={cue,age,at:spokenAt,recorded:true};
  else if(waiting&&!reduced){
   // Waiting can also mean the audio device suspended mid-line. Keep the
   // last photographed beat until it resumes, with the mouth at rest.
   if(lastSpeech)lastSpeech.age=age;
   else lastSpeech={cue,age,at:0,recorded:false};
  }
  const line=lastSpeech?lastSpeech.at+(age-lastSpeech.age):age;
  const timed=!!lastSpeech?.recorded||waiting&&!reduced;
  ringLift=byFire=0;
  if(act){
   friends??=makeFriendScenes({a,scene,inn,chef,friend,eyes,shade,stove,frame});
   dais.visible=false;
   journal(page,age);ladle.play(page,age);stove.play(page,t,0);
   friends.play({state,act,shot:page,script,age,line,t,reduced,w,h,spokenAt:sounding?spokenAt:-1,continuous});
   return true;
  }
  const rhythm=listen?listenForPot(point,line,timed,reduced):null;
  const dip=rhythm?.dip||0,echo=rhythm?.echo||0,glance=rhythm?.after||0;
  ringLift=rhythm?.lid||0;
  stove.play(page,t,ringLift);
  const lift=mistake?ramp(age,.724,1.448):0;
  const startle=voice||yes?bump(line,timed?.26:.039,timed?.742:.431):0;
  const nod=yes?timed?bump(line,.25,.825)+.52*bump(line,1.33,1.93):bump(age,.05,.519)+.53*bump(age,.455,.812):0;
  const pull=end?ramp(age,.44,1.527):0;
  const ready=page==='give'||yes||end;
  const askDown=ask?timed?ramp(line,3.08,3.655)*(1-ramp(line,4.196,4.964)):ramp(age,.17,.81)*(1-ramp(age,1.48,2.26)):0;
  const tentative=ask&&timed?ramp(line,3.124,4.017):0;
  const forest=ask&&timed?bump(line,.31,2.745):0;
  const give=page==='give',question=page==='question';
  // A voice that arrives after the gesture has begun must never send the
  // ladle back into the drawer. Keep the hardware clock for the mouth.
  if(continuous&&spokenAt>=0&&!reduced)speechOffset=Math.max(speechOffset,age-spokenAt-.18);
  const clock=spokenAt>=0&&!reduced?spokenAt+speechOffset:age;
  const roll=give?bump(clock,2.03,3.83):0;
  const offer=give?ramp(clock,4.32,5.86):0;
  // A held breath precedes a glance. The pot and its pad move, never the
  // entire wall, doorway or floor. The space between their hands is earned.
  const clear=ready?1:ask?ramp(age,.34,1.07):0;
  if(stove.pot){
   stove.pot.position.x-=.652*clear;
   stove.pot.rotation.y=n>=14?-.57-(PI-1.14)*clear:0;
   if(n>=14)stove.pot.position.z=.402;
  }
  dais.visible=n>=14;
  const look=surprise?ramp(age,.08,.613):1;
  const wait=page==='invite'||smile;
  let c={x:-.443,z:-.068,yaw:.177,nod:.239,lean:.05,look:-.082,reach:.62,mood:'neutral'};
  if(smile||page==='open')c={...c,nod:.3-.346*move,lean:.032,mood:smile?'joy':'eager',look:smile?.143:.618*move};
  if(page==='ink'){
   const served=state?.report?.served>0,success=served&&state.report.profit>=0;
   const thought=ramp(clock,1.43,2.14),after=ramp(clock,2.74,3.82);
   const gather=success?bump(clock,4.687,6.31):served?bump(clock,3.651,4.756):bump(clock,1.93,3.41);
   const resolve=ramp(clock,served?5.23:3.3,served?6.41:4.58);
   c.mood=move<.572?'focus':success||served&&resolve>.69?'joy':!served&&resolve>.63?'eager':'sad';
   c.nod+=(success?-.124:.129)*gather-.099*resolve;
   c.look+=.207*gather-.183*resolve;
   c.nod+=success?-.176*thought+.119*after:.06*thought+.049*bump(age,1.68,3.1)-.087*after;
   c.tilt=(success?.075:served?-.085:.12)*thought;
   c.lean+=success?-.035*thought:.051*thought;
  }
  if(pot||voice||mistake){
   const hush=voice?ramp(age,.19,.62):0,listenAgain=mistake?bump(age,.07,.755):0;
   const cock=voice?bump(age,.407,1.58):0;
   c={...c,x:-.472,yaw:.39,nod:.158-.227*lift-.18*startle+.113*listenAgain+.106*cock,
    lean:.069+.043*hush+.087*listenAgain-.113*lift-.051*startle,
    look:.143+.151*startle-.169*cock+.132*lift,tilt:.046+.081*move+.207*cock-.161*listenAgain,
    mood:pot?'sad':mistake&&lift<.23?'joy':'eager'};
  }
  if(atDoor)c={...c,yaw:.421+look*(came?.406:.766),look:.145+(came?.216:.525)*look,lean:.038,nod:.341-.243*look,
   tilt:.038,mood:wait||reply?'joy':'eager',reach:.296};
  if(listen&&atDoor)Object.assign(c,{yaw:1.01-.647*rhythm.point,look:.55-.434*rhythm.point,
   nod:.124+.147*dip-.078*echo-.083*glance,lean:.052+.056*dip,tilt:.072+.23*dip-.087*glance,mood:'focus'});
  if(!atDoor&&small)c={...c,yaw:.312+.165*(1-dip)-.32*pull,look:.204+.248*(1-dip)-.309*pull,
   nod:.036+.136*dip-.055*echo,tilt:.056+.145*dip,lean:.024+.037*dip,
   mood:point&&glance>.21||yes||end?'joy':ask?'neutral':ready?'eager':'focus',reach:.404};
  if(point){
   c.tilt+=.104*dip+.089*echo;c.nod+=.118*dip+.104*rhythm.answer;
   c.look+=.136*rhythm.point;c.lean+=.055*dip;
  }
  if(came){
   c.look-=.283*move;
   c.nod+=.15*bump(line,.59,1.31)-.115*bump(line,2.31,3.75);
   c.tilt+=.118*bump(line,3.43,5.12);c.mood=stranger||line<1.2?'eager':'joy';
  }
  if(question){
   const curious=bump(clock,1.55,3.24)+.67*bump(clock,4.58,6.62);
   c.mood=clock<2.256?'joy':'eager';c.nod+=.092*bump(clock,.135,.797)-.106*curious;
   c.tilt+=.123*curious;c.lean+=.042*ramp(age,1.27,2.08);
  }
  if(page==='invite'){
   c.tilt+=.139*bump(clock,.33,1.51)-.119*ramp(clock,2.07,2.98);
   c.nod+=.092*bump(clock,2.342,3.422)-.097*bump(clock,4.013,4.932);c.mood=clock<2.921?'eager':'joy';
  }
  if(ask){
   const clearBench=ramp(age,.015,.323)*(1-ramp(age,1.07,1.426));
   c.nod+=.228*clearBench+.153*bump(age,1.28,2.07);
   c.lean+=.202*clearBench;c.yaw-=(.287+.721*clear)*clearBench;
   c.look-=(.402-.24*clear)*clearBench;
   c.tilt+=.113*askDown;c.nod-=.122*askDown;
   if(tentative>.6)c.mood='eager';
  }
  if(give){
   const name=bump(clock,.8,1.71);
   c.nod+=.07*name+.183*roll-.082*offer;
   c.tilt+=.053*roll-.123*offer;c.look-=.31*roll;
   c.lean+=.041*offer;c.mood=offer>.73?'joy':'eager';
  }
  if(yes){
   // The same surprised lift as last night, this time looking at Ahu.
   c.nod+=.171*bump(line,.52,1.32)-.18*startle;
   c.tilt+=.161*startle;c.look+=.12*startle;
   if(line<.9)c.mood='eager';
  }
  // The long step runs along the serving counter. Step down into the
  // space beside the stove, leaving the lid between the two silhouettes.
  const scrub=pot||voice||mistake;
  const cross=pot?ramp(age,.02,1.01):surprise?ramp(age,.07,.72):0;
  const listenTime=timed?line:line<.604?line*3.29/.604:3.29+(line-.604);
  const showPot=point?(reduced?1:ramp(listenTime,.29,1.53)*(1-ramp(listenTime,3.97,4.94))):0;
  const listenAgain=page==='hear'?(timed?ramp(line,1.51,2.74)*(1-ramp(line,5.73,6.31)):rhythm.point):0;
  const near=pot?cross:scrub?1:surprise?1-cross:page==='hear'?listenAgain:showPot;
  const stride=sin(PI*near),step=near*PI*3;
  const turnBack=voice?ramp(age,.22,.84):mistake?1-ramp(age,0,.44):0;
  if(restaurant){
   if(scrub||surprise||listen){
    const towards=near*(1-.19*turnBack);
    c.x=mix(-.443,listen?-.596:-.454,near);
    c.z=mix(-.068,-.956,near);
    c.yaw=mix(atDoor?-.24:point?.64:.177,listen?2.08:2.31,towards);
    c.look=mix(atDoor?-.08:.19,-.12,near)-.55*turnBack;
    c.nod+=near*(scrub?.134:-.065)-.103*turnBack;
    c.lean+=near*(scrub?.093:.05);
    c.reach=scrub?.41:.22;
    if(mistake)c.tilt+=.24*bump(age,.18,1.43);
   }
   if(ask){
    c.yaw=.472-.53*ramp(age,.52,1.33);
    c.look=.31-.68*ramp(age,.49,1.31);
    c.lean=.075+.119*bump(age,.7,1.78);
   }
  }
  byFire=near;
  c.nod+=drift;
  if(!reduced)c.viseme=speakingShape(cue,spokenAt);
  // Restoring a quaternion beyond a quarter turn also rewrites Euler X
  // and Z. Reset the full heading before the next pose, including fast reads.
  if(restaurant)chef.root.rotation.set(0,0,0);
  chef.pose(t,reduced,c);
  if(wait){
   const k=ramp(age,.014,.514);
   if(smile)chef.reachTo(0,[c.x-.311,.51+k*.449+.04*sin(t*13),-.032]);
   else{
    const invite=ramp(clock,2.327,3.388),scratch=bump(clock,.387,1.648);
    // An embarrassed rub behind the ear before the open invitation.
    applyArm(T,chef.rig,0,[-.341,.585+.321*k+.033*scratch*sin(t*17)-.21*invite,.012+.225*invite],[-1,-.36,-.57]);
   }
  }
  if(reply||page==='open'){
   const k=ramp(age,.061,.419);
   const wave=reply?timed?bump(line,2.34,3.21):bump(age,.95,2.41):bump(age,0,1.615);
   applyArm(T,chef.rig,1,[.418+.064*sin(t*11)*wave,.51+.321*k,.131],[1,-.34,-.51]);
  }
  if(restaurant&&near>0){
   chef.root.position.y=-Y/base*ramp(near,.23,.67)+.048*stride*Math.abs(sin(step));
   for(const [i,leg] of chef.rig.legs.entries())leg.rotation.x+=sides[i]*.41*stride*sin(step);
   if(scrub||surprise){
    // Clean the stone on the left of the pot. On the first voice the
    // hand goes still, then leaves the cloth on the lip of the stove.
    const wipe=pot?bump(age,.98,1.83)+.81*bump(age,1.91,2.74):0;
    const drop=surprise?ramp(age,0,.24):0;
    const target=new T.Vector3(-.19+.138*wipe,(.772-Y)/base+.15*drop,-1.168-.048*wipe);
    const palm=chef.rig.grips[0].getWorldPosition(new T.Vector3());
    chef.reachTo(0,palm.lerp(target,ramp(near,.63,.99)*(1-drop)).toArray());
   }
  }
  if(!restaurant&&(pot||voice||mistake||surprise)){
   const wipe=pot?bump(age,.05,1.58):0;
   const release=surprise?ramp(age,.208,.544):0;
   chef.reachTo(1,[-.246,.604+.066*release,.147]);
   chef.reachTo(0,[restCloth.x+.171*wipe-.142*release,.621+.067*release,restCloth.z+.061*wipe-.139*release]);
  }
  if(stove.pot&&ask&&age<=1.34){
   const hold=stove.pot.localToWorld(new T.Vector3(-.246,.225,0));
   const retreat=ramp(age,1.074,1.34);
   hold.lerp(new T.Vector3(-.294,.484,.106),retreat);
   chef.reachTo(1,hold.toArray());
  }
  friend.root.visible=shade.visible=small;
  if(small){
   // Paws catch the sill before the ears quite clear it. Only the second
   // reply gets a double tap. The other branch has already heard two knocks.
   const retreat=reply?ramp(line,.64,timed?1.034:1.33):0;
   const back=reply?timed?ramp(line,.959,1.431):ramp(age,1.36,2.24):0;
   const leave=retreat-.92*back;
   const approach=came?ramp(age,.015,1.349):0;
   const peek=!surprise?1:timed?.38*ramp(age,.056,.296)+.62*ramp(age,.296,.56):
    .38*ramp(age,.073,.418)+.62*ramp(age,.43,1.04);
   // Stand on the existing wooden threshold, keeping the chin and
   // lips clear of the top rail as the paws rest on it.
   const sill=atDoor&&!came?.072*peek*(1-ramp(leave,.08,.41)):0;
   const stepUp=question&&!reduced?ramp(age,.037,.473):1;
   const x=atDoor?.765-.211*approach+.163*leave:.44+.114*(1-stepUp)-.066*pull;
   const z=atDoor?-1.394+sill-.362*leave+1.186*approach-.15*(1-peek):-.054-.154*(1-stepUp);
   const yaw=atDoor?-.167-.261*approach+1.97*retreat-1.876*back:-.369+.302*pull;
   const hearName=give?bump(clock,.9,1.77):0;
   const promise=yes?ramp(line,timed?.633:.13,timed?1.235:.49):0;
   const perk=point?glance:0;
   const hail=page==='hello'?bump(line,1.092,1.993):0;
   const remember=came&&!stranger?bump(line,2.18,5.366):0;
   const polite=stranger?bump(line,.46,1.402)+.77*bump(line,4.276,5.706):0;
   const uncertain=ask&&(timed?line>3.09&&line<4.67:age<1.84);
   const mood=reply||yes&&promise>.58||end||perk>.34?'joy':listen&&rhythm.alert>.17?'focus':uncertain?'sad':
    give&&clock<1.12?'neutral':page==='invite'&&age>2.22?'joy':'eager';
   const viseme=sounding?ahuMouth(cue,spokenAt):'';
   friend.update(t+.35,{emotion:mood,calm:reduced,facing:'front',viseme});
   const root=friend.root,rig=friend.rig;
   const landing=question?sin(PI*stepUp):0;
   root.position.set(x,dais.visible?.106*stepUp+.083*landing:sill-.726*(1-peek),z);
   root.rotation.set(0,yaw,0);
   if(restaurant&&point){
    const start=reduced?1:ramp(listenTime,.07,1.18),back=reduced?0:ramp(listenTime,3.89,4.77);
    const approach=start*(1-back);
    const swing=sin(PI*approach);
    root.position.lerp(new T.Vector3(1.448,-Y/base,-.916),approach);
    root.position.y=mix(.106,-Y/base,ramp(approach,.25,.75));
    root.position.y+=.052*swing*Math.abs(sin(approach*PI*4));
    root.rotation.y=mix(yaw,-2.37,approach);
    for(const [i,leg] of rig.legs.entries())leg.rotation.x+=sides[i]*.52*swing*sin(approach*PI*4);
    // Leave the step in place as he steps down and climbs back up.
   }
   shade.position.copy(root.position);shade.position.y+=.006;
   const answer=reply?timed?bump(line,2.06,3.129):bump(age,1.54,2.73):0;
   const duck=surprise?bump(age,.624,1.24):0;
   const hope=give?ramp(clock,4.31,5.98):0;
   const excited=promise+perk+.85*answer;
   rig.body.rotation.x=.064+.066*dip-.044*pull+.057*askDown-.043*excited;
   rig.body.position.y+=.026*excited+.013*echo-.033*duck+.022*hearName;
   rig.head.rotation.set(-.031+.283*nod+.114*dip+.251*askDown+.094*pull-drift+.104*roll-.074*hearName-.089*hope-.058*echo,
    atDoor?-.298+.197*move-.537*retreat+.206*back:-.312+.173*dip+.244*pull+.076*roll,
    .075+.221*dip-.198*askDown-.124*nod-.13*echo+.119*hearName-.173*hope);
   // Small independent glances along the existing eyelids. Keep the glint
   // with the pupil. Looking toward the pot precedes turning the whole body.
   const glanceDown=listen?rhythm.point+.45*rhythm.eyes:askDown+.41*roll+.49*remember;
   for(const {part,rest} of eyes){
    part.position.copy(rest);
    part.position.x+=.005*(glanceDown-.676*forest-.68*hail);
    part.position.y+=.005*(forest+hope)-.009*glanceDown;
   }
   if(listen){
    const earlier=timed?bump(line,.32,1.28):0;
    rig.head.rotation.y=atDoor?-.536+.328*rhythm.point:-.505+.247*rhythm.point;
    rig.head.rotation.x+=.073*dip+.088*earlier-.094*rhythm.answer;
    rig.head.rotation.z+=.079*dip-.119*rhythm.answer;
    rig.body.rotation.x+=.039*dip;
   }
   if(surprise){
    rig.head.rotation.z-=.194*hail;
    rig.head.rotation.x+=.097*bump(line,page==='turn'?1.05:2.133,page==='turn'?2.061:2.94);
   }
   if(came){
    rig.head.rotation.z+=.114*remember-.103*polite;
    rig.body.rotation.x+=.143*polite;
    rig.head.rotation.x+=.147*remember+.082*polite;
   }
   if(ask){
    rig.body.position.y-=.029*askDown;
    rig.body.rotation.z+=.07*askDown;
    rig.head.rotation.x-=.121*forest+.061*tentative;
    rig.head.rotation.z+=.104*forest-.163*askDown;
    rig.head.rotation.y+=.138*forest-.082*tentative;
   }
   for(const [i,k] of sides.entries()){
    const ear=rig.ears[i];
    const alert=listen&&!reduced?.50*rhythm.alert+(i?.64:1.18)*rhythm.ear:0;
    ear.rotation.z+=k*(.265*alert+.202*hearName-.215*askDown+.127*hope+.084*excited+.153*forest+.164*hail);
    ear.rotation.x-=.168*alert+.104*duck;
   }
   rig.tail.rotation.x+=.51*excited-.309*askDown+.236*hope;
   rig.tail.rotation.y-=(.427+.22*sin(t*14)*bump(age,.143,1.55))*excited;
   if(atDoor&&!came){
    for(const [i,k] of sides.entries()){
     const wave=k>0?answer+.76*hail:0;
     const tap=surprise&&k>0?bump(age,.707,.925)+.76*bump(age,.93,1.169):0;
     const stretch=surprise?bump(age,.34,.839):0;
     applyArm(T,rig,i,[k*(.205+.077*wave*sin(t*13)),.765-sill+.19*wave+.087*tap+.058*stretch-.162*leave,.249-.093*leave],[k,-.44,-.7]);
     if(reply){
      const foot=sin(PI*4*(retreat+back))*k;
      rig.legs[i].rotation.x=.365*foot;
      rig.legs[i].position.y+=.047*Math.max(0,foot);
     }
    }
   }else if(came){
    const stride=sin(approach*4*PI),jump=sin(approach*PI);
    for(const [i,k] of sides.entries()){
     rig.legs[i].rotation.x=.482*stride*k;
     rig.legs[i].position.y=rig.ldProfile.leg+.049*jump*Math.max(0,-k*cos(approach*4*PI));
     rig.arms[i].rotation.x=-.583-k*stride*.497-.54*polite-(i?.62:0)*remember;
    }
   }else if(ask||give){
    const grip=.037*askDown+.014*bump(clock,.23,.74);
    for(const [i,k] of sides.entries())applyArm(T,rig,i,[k*(.108-grip+.158*forest*i),.491+grip+.211*forest*i,.178+.042*forest*i],[k,-.43,-.622]);
   }else if(point||question){
    const pointOut=point?rhythm.point:0;
    if(restaurant&&point){
     // One paw asks for quiet. Ahu leans in before the cook does.
     const hush=bump(line,.19,1.43);
     applyArm(T,rig,0,[-.127,.531+.26*hush+.114*dip,.212+.1*dip],[-1,-.4,-.61]);
     rig.head.rotation.y+=.32*showPot;
    }else ladle.hand(0,[.165-.102*pointOut,.596+.165*dip+.051*echo,.162+.119*pointOut]);
    if(question)rig.legs[0].position.y+=.093*landing;
   }else if(yes){
    // Pledge with the free paw. The other remains on the same handle.
    const pledge=ramp(line,1.139,1.62)*(1-ramp(line,2.129,2.652));
    applyArm(T,rig,1,[.137-.051*pledge,.506+.147*pledge,.188+.038*pledge],[1,-.41,-.57]);
   }
  }
  journal(page,page==='book'&&from?Math.max(0,age-.36):age);
  if(continuous&&n<4){
   if(startArms)bones.forEach((bone,i)=>bone.quaternion.slerp(startArms[i],1-ramp(age,0,.439)));
   lastArms=bones.map(bone=>bone.quaternion.clone());
  }
  if(continuous&&n>=4){
   if(entry){
    const amount=1-ramp(age,0,surprise?.42:reply||ask?.32:.36);
    const head=1-ramp(age,0,surprise?.209:.26);
    const wristLocked=give||yes||end;
    if(amount>0)joints.forEach((bone,i)=>{
     if(!entry[i])return;
     if(question&&bone===friend.root)return;
     if(wristLocked&&bone!==chef.rig.head&&bone!==friend.rig.head)return;
     const k=bone===chef.rig.head||bone===friend.rig.head?head:amount;
     bone.quaternion.slerp(entry[i].q,k);
     bone.position.lerp(entry[i].p,k);
    });
    if(surprise)stove.cloth.position.lerp(heldCloth,amount);
   }
  }
  if(!restaurant&&ask&&age>.96&&age<=1.34){
   const paw=friend.rig.grips[0].getWorldPosition(new T.Vector3());
   paw.lerp(new T.Vector3(.325,.54,.08),ramp(age,.96,1.34));
   ladle.hand(0,paw.toArray());
  }
  if(restaurant&&scrub){
   const palm=chef.rig.grips[0].getWorldPosition(new T.Vector3());
   stove.cloth.position.copy(palm);
   stove.cloth.position.y-=.046;
   if(near>.98)stove.cloth.position.y=Math.max(.251,stove.cloth.position.y);
  }else if(pot||voice||mistake){
   const palm=chef.rig.grips[0].getWorldPosition(new T.Vector3());
   stove.cloth.position.set(palm.x,.557,palm.z);
  }
  ladle.play(page,give?clock:age);
  if(continuous&&n>=4)outgoing=joints.map(joint=>!small&&(partner.includes(joint)||joint===friend.root)?null:poseOf(joint));
  // A single view of the working kitchen. The hand and the page move,
  // while both stoves and the empty dining room stay in the shot.
  if(n<4){
   const start=page==='dawn'?1-move:0,open=page==='open'?move:0;
   frame(w,h,-1.27-.15*start-.24*open,.69,.66+.22*start+.29*open,
    6.54+.39*start+.74*open+.19*(page==='dawn'?1:0),-.038+.022*open,.665+.027*start+.03*open,.344);
  }else if(!small){
   frame(w,h,-.13,.8,.34,4.95-.15*move,-.045,.615,.332);
  }else if(atDoor){
   // The threshold and the listening cook share the same plane of action.
   const door=(surprise||came)?move:1;
   frame(w,h,.105+.093*door,.81,.22-.11*door,4.96-.18*door,.026,.577,.346);
  }else if(point){
   // The double ring earns the one brief push. Still keep the whole counter.
   frame(w,h,.015+.052*glance,.818-.053*dip,.29,5.14-1.11*dip-.21*glance,
    -.022+.036*dip,.618+.022*dip,.336);
  }else if(give){
   const pass=ramp(clock,1.43,3.13)*(1-ramp(clock,3.71,5.8));
   frame(w,h,-.041,.77,.32,4.83-.106*pass,-.025+.064*pass,.64,.331);
  }else{
   const settle=end?ramp(age,0,2.811):0;
   frame(w,h,.035+.063*tentative,.803,.285+.16*settle,4.89+.22*settle,.009,.62+.04*settle,.334);
  }
  return true;
 }
 // The journal sits on the actual right service counter. Kett steps down
 // behind it, rounds the open end and walks to the live actor's mark.
 const tray=new T.Group(),lens=new T.PerspectiveCamera(32,1,.035,200);
 const book=room.getObjectByName('blank-journal');
 const base=.96,X=7.02,Y=1.011-.547*base,Z=4.896-.441*base;
 const step=a.block(tray,a.oak[2],-.441,-Y/base/2,-.105,.73,Y/base,.50,.035);
 step.name='counter-step';
 function morning(canvas,out,{scene:innScene,renderer,frame:wide,player,sun,hemi}){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h||!previous)return false;
  const u=ramp(out,0,1),turn=ramp(out,.04,.31),walk=ramp(out,.16,.94);
  const [x,y,z,logWidth,yaw,pitch,focus]=previous;
  const [tx,ty,tz]=wide.target,[cx,cy,cz]=wide.position;
  const distance=Math.hypot(cx-tx,cy-ty,cz-tz),tilt=Math.asin((cy-ty)/distance);
  const center=new T.Vector3(X+x*base,Y+y*base,Z+z*base);
  const pull=ramp(out,.13,1);
  center.lerp(new T.Vector3(tx,ty,tz),pull);
  // Interpolate in angular size. Linear dolly distances would throw the
  // actor into the distance in the first few frames on a tall phone.
  const height=Math.exp(logWidth)*base*h/w;
  const extent=distance*2*Math.tan(wide.fov*PI/360);
  lens.fov=mix(32,wide.fov,u);
  const d=height*Math.pow(extent/height,u)/(2*Math.tan(lens.fov*PI/360));
  const az=yaw*(1-u),el=mix(pitch,tilt,ramp(out,0,.91));
  lens.setViewOffset(w,h,0,h*(.5-focus)*(1-u),w,h);
  lens.position.set(d*sin(az)*cos(el),d*sin(el),d*cos(az)*cos(el)).add(center);
  lens.lookAt(center);lens.updateProjectionMatrix();lens.updateMatrixWorld(true);
  const root=chef.root;
  const dest=player?.position||new T.Vector3(5,0,5.88);
  const heading=player?.rotation.y||0;
  if(out>0){
   const go=ramp(out,.13,.53),arc=ramp(out,.42,.71),cross=ramp(out,.67,.972);
   const stride=sin(PI*walk),phase=walk*PI*8;
   const angle=mix(.177,-1.48,turn)+1.48*ramp(out,.4,.59)+Math.atan2(dest.x-5.51,.12)*ramp(out,.62,.766);
   const finish=ramp(out,.83,.992);
   const delta=Math.atan2(sin(heading-angle),cos(heading-angle));
   const px=mix(mix(6.595,5.51,go),dest.x,cross);
   const pz=mix(4.408,dest.z,arc);
   root.position.set((px-X)/base,(-Y*ramp(out,.24,.43)+.058*stride*Math.abs(sin(phase)))/base,(pz-Z)/base);
   root.rotation.y=angle+delta*finish;
   root.scale.setScalar(mix(1,.84/base,turn));
   chef.rig.head.rotation.y*=1-turn;
   for(const [i,leg] of chef.rig.legs.entries()){
    const swing=sides[i]*stride*sin(phase);
    leg.rotation.x=.64*swing;
    leg.position.y+=.074*Math.max(0,-sides[i]*stride*cos(phase));
    const arm=chef.rig.arms[i];
    arm.rotation.set(mix(arm.rotation.x,-.15-.49*swing,turn),arm.rotation.y*(1-turn),mix(arm.rotation.z,sides[i]*.18,turn));
    chef.rig.elbows[i].rotation.x*=1-turn;
   }
  }
  tray.position.set(X,Y,Z);tray.scale.setScalar(base);
  sun.intensity=mix(2.09,sun.intensity,u);
  hemi.intensity=mix(1.78,hemi.intensity,u);
  try{
   tray.add(root,book);innScene.add(tray);
   renderer.render(innScene,lens);
   const image=renderer.domElement;
   if(canvas.width!==image.width||canvas.height!==image.height){canvas.width=image.width;canvas.height=image.height}
   canvas.getContext('2d').drawImage(image,0,0);
   canvas.dataset.lens='counter';
   return true;
  }finally{
   tray.removeFromParent();scene.add(root);room.add(book);
   root.scale.setScalar(1);
  }
 }
 // The tabletop rig works in metres around its hand contacts. Only the
 // players and their props move into the restaurant for this exposure.
 const group=new T.Group(),aisle=new T.Group();
 a.block(group,a.oak[2],0,-Y/base/2,-.10,2.36,Y/base,.54,.035);
 const lamp=new T.PointLight('#ffbc73',0,5.7);
 lamp.position.set(5,2.3,13.5);
 const quill=room.getObjectByName('quill'),spoon=scene.getObjectByName('shared-ladle');
 let lastView,startView,shotBefore,lastWalk=0,startWalk=0,tableStory;
 function inHouse(canvas,page,elapsed,reduced,{scene:house,renderer,doors,frontZ,right,table}){
  const w=canvas.clientWidth,h=canvas.clientHeight,n=pages.indexOf(page),act=friendAct(page);
  const t=reduced?12:elapsed,night=act==='meet'||act==='closing'||n>=4&&n<13;
  const guest=act==='meet'||n>=8&&n<13;
  const bunny=act==='meet'||act==='morning',arrival=page==='early'||page==='return';
  const visitor=bunny?friends.bunny:friend;
  const live=act&&table;
  if(live)tableStory??=makeTableStory(a,scene,chef,friend,friends,shade);
  const follow=page==='rest'||page==='warm'||page==='tomorrow';
  if(shotBefore!==page)startWalk=from&&follow?lastWalk:0;
  const delay=page==='rest'?1:0;
  const walk=follow?mix(startWalk,1,ramp(t,delay,delay+3.17*(1-startWalk)+.01)):0;
  lastWalk=walk;
  const open=night?(bunny?Math.max(inn.gate.rotation.y/1.49,follow?1:0):guest?.56:0):1;
  doors[0].rotation.y=-1.5*open;
  doors[1].rotation.y=1.5*open;
  const [x,y,z,logWidth,yaw,pitch]=previous;
  const counter=[5.89+.4*x,1.15,5.29+.4*z,6.76+.64*(Math.exp(logWidth)-4.81),-.048+.33*yaw,.675+.38*(pitch-.616),.331];
  // The short landscape layout has dialogue across the lower half.
  // Frame diagonally there so the entrance still clears the paper.
  const tight=ramp(w/h,.50,.81);
  const hall=[5.47+.33*tight,.8,9.8+.55*tight,9.06+3.48*tight,
   .115-.965*tight,.705-.12*tight,.342-.096*tight];
  if(shotBefore!==page){
   startView=from?lastView:null;shotBefore=page;
  }
  // Let the reply travel down the empty dining room. Hold both people in
  // view through the response. Follow the visitor back up the central aisle.
  counter[0]+=.51*byFire;counter[2]-=.83*byFire;
  const away=guest?1-ramp(walk,.05,1):0;
  const view=live?tableStory.compose(table,doors,frontZ,tight,hall)
   :counter.map((v,i)=>mix(v,hall[i],away));
  const blend=ramp(t,0,guest?1.39:.79);
  if(!live&&startView)for(let i=0;i<view.length;i++)view[i]=mix(startView[i],view[i],blend);
  lastView=view;
  const [cx,cy,cz,width,az,el,focus]=view;
  lens.fov=27;
  const d=width*h/w/(2*Math.tan(lens.fov*PI/360));
  lens.setViewOffset(w,h,0,h*(.5-focus),w,h);
  lens.position.set(cx+d*sin(az)*cos(el),cy+d*sin(el),cz+d*cos(az)*cos(el));
  lens.lookAt(cx,cy,cz);lens.updateProjectionMatrix();lens.updateMatrixWorld(true);
  const ox=act?7.37:X;
  group.position.set(ox,Y,Z);group.scale.setScalar(base);
  const saved=[],joints=[];
  const move=(o,parent)=>{
   saved.push([o,o.parent,o.position.clone(),o.rotation.clone(),o.visible]);
   parent.add(o);
  };
  try{
   for(const item of [chef.root,friend.root,book,quill,stove.cloth,spoon,dais,shade])move(item,group);
   if(act)move(scene.getObjectByName('third-place'),group);
   if(live)tableStory.perform(aisle,move);
   else if(guest||arrival){
    const who=visitor.root,shadow=bunny?friends.shadow:shade;
    const a=arrival?ramp(t,0,1.46):walk;
    const dstX=ox+base*who.position.x,dstZ=Z+base*who.position.z;
    const up=arrival?ramp(a,.15,.43):0;
    const phase=a*PI*(arrival?6:14),stride=sin(PI*a);
    const reveal=['turn','hello','knock'].includes(page)?ramp(t,0,.82):1;
    const start=frontZ+.46+(1-reveal)*.32;
    const px=arrival?mix(8.98,dstX,a):5.12+.27*a+.04*stride*sin(phase);
    const pz=arrival?mix(4.09,dstZ,ramp(a,.59,1)):mix(start,5.9,a);
    const heading=arrival?-1.42:PI-.25;
    move(who,aisle);move(shadow,aisle);
    const feet=up*Y;
    who.position.set(px,feet+.061*stride*Math.abs(sin(phase)),pz);
    who.rotation.y=mix(heading,who.rotation.y,ramp(a,.67,1)*(arrival?1:0));
    shadow.position.set(px,feet+.012,pz);
    for(const [i,leg] of visitor.rig.legs.entries()){
     joints.push([leg,leg.quaternion.clone()]);
     leg.rotation.x+=sides[i]*stride*.54*sin(phase);
    }
    for(const model of [chef,...(bunny?[friend]:[])]){
     if(!model.root.visible||restaurant&&model===chef&&guest&&!bunny)continue;
     joints.push([model.rig.head,model.rig.head.quaternion.clone()]);
     const look=guest?(['turn','hello','knock'].includes(page)?blend:1):1-a;
     model.root.rotation.y=mix(model.root.rotation.y,arrival?.82:-.29,look);
     model.rig.head.rotation.y=mix(model.rig.head.rotation.y,-.08,look);
    }
   }
   performStove(right,lens,t,night,ringLift,reduced);
   lamp.intensity=night?6.8:0;
   house.add(group,aisle,lamp);
   renderer.render(house,lens);
   const image=renderer.domElement;
   if(canvas.width!==image.width||canvas.height!==image.height){canvas.width=image.width;canvas.height=image.height}
   canvas.getContext('2d').drawImage(image,0,0);
   canvas.dataset.lens=night?'diner-night':'diner-day';
   return true;
  }finally{
   group.removeFromParent();aisle.removeFromParent();lamp.removeFromParent();
   for(const [bone,q] of joints)bone.quaternion.copy(q);
   if(live)tableStory.restore();
   for(const [o,parent,p,rotation,visible] of saved.reverse()){
    parent.add(o);o.position.copy(p);o.rotation.copy(rotation);o.visible=visible;
   }
  }
 }
 function dispose(){
  scene.add(tray,group);
  const resources=new Set();
  scene.traverse(o=>{
   if(o.isInstancedMesh)o.dispose();
   if(o.isLight)o.shadow?.dispose();
   if(o.geometry)resources.add(o.geometry);
   if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
  });
  for(const obj of resources)obj.dispose();
 }
 return {scene,camera,play,morning,inHouse,dispose};
}

let stage,renderer,diner,inside=false;
const recovery=createRecovery();
export function disposeStorybook(){
 const r=renderer;
 renderer=null;
 if(diner){diner.dispose();diner=null}
 if(stage){stage.dispose();stage=null}
 if(r){r.dispose();r.forceContextLoss()}
}
export function drawStorybook(canvas,game,shot,elapsedSeconds,reduced=false,spokenAt=-1,out=0,cue=shot,waiting=false,script){
 if(!pages.includes(shot)&&!friendAct(shot)||!visibleHost(canvas))return false;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 try{
  if(!recovery.canTry())return false;
  const T=sharedThree.value;
  if(!T){sharedThree.tryLoad();return false}
  const main=!!friendAct(shot)||pages.indexOf(shot)>=4;
  if(stage&&main!==inside)disposeStorybook();
  inside=main;
  stage??=makeStorybook(T,main);
  if(!stage.play(game,shot,elapsedSeconds,reduced,w,h,spokenAt,true,cue,waiting,script))return false;
  if(main){
   diner??=makeStoryDiner(T,()=>{disposeStorybook();recovery.fail()});
   const n=pages.indexOf(shot),night=['meet','closing'].includes(friendAct(shot))||n>=4&&n<13;
   if(!diner.show(canvas,game,night,data=>stage.inHouse(canvas,shot,elapsedSeconds,reduced,data)))return false;
   canvas.dataset.cue=shot;recovery.success();return true;
  }
  const room=globalThis.__oddpotY2Renderer;
  if(!friendAct(shot)&&pages.indexOf(shot)<4&&room?.morning?.(canvas,game,data=>stage.morning(canvas,out,data))){
   canvas.dataset.cue=shot;recovery.success();return true;
  }
  if(out>0)return false;
  if(!renderer){
   renderer=new T.WebGLRenderer({antialias:true,alpha:false});
   renderer.outputColorSpace=T.SRGBColorSpace;
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
   renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
   renderer.domElement.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    if(renderer?.domElement===e.target){disposeStorybook();recovery.fail()}
   });
  }
  delete canvas.dataset.lens;
  const dpr=Math.min(1.65,globalThis.devicePixelRatio||1);
  const x=Math.round(w*dpr),y=Math.round(h*dpr);
  if(renderer.domElement.width!==x||renderer.domElement.height!==y)renderer.setSize(x,y,false);
  renderer.render(stage.scene,stage.camera);
  if(canvas.width!==x||canvas.height!==y){canvas.width=x;canvas.height=y}
  canvas.getContext('2d').drawImage(renderer.domElement,0,0);
  canvas.dataset.cue=shot;
  recovery.success();
  return true;
 }catch(error){
  disposeStorybook();recovery.fail();console.warn('Storybook 3D unavailable',error);return false;
 }
}
