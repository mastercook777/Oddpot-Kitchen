// Chart entries belong to a single successful expedition. The lighthouse
// records restored apparatus separately, so hauling the same cargo twice or
// retreating cannot award the light.
const PORT_ISLES={
 // name, grown here, second local crop, landform, wind, outgoing courses
 terrace:['云梯稻田','cloud_rice','sour_bell','paddy',1,['orchard','canal']],
 orchard:['悬铃果园','sour_bell','cloud_rice','orchard',-1,['mill','terraceEnd']],
 canal:['浮苔水渠','sky_moss','onion','reed',1,['wharf','marsh']],
 mill:['风车坡','cloud_rice','onion','mill',1],
 terraceEnd:['铃果晒场','sour_bell','chicken','basket',-1],
 wharf:['归帆埠','chicken','cloud_rice','port',-1],
 marsh:['睡莲汀','sky_moss','sour_bell','lotus',1],
 roost:['雷羽鸟滩','storm_egg','sky_moss','nest',-1,['yard','ribs']],
 yard:['逆风船坞','sky_moss','storm_egg','port',1,['stern','crane']],
 ribs:['断桅礁','storm_egg','sour_bell','rock',-1,['crown','veil']],
 stern:['雾海沉船','chicken','storm_egg','wreck',-1],
 crane:['天钩泊位','cloud_rice','storm_egg','winch',1],
 crown:['雷羽王巢','storm_egg','sky_moss','nest',1],
 veil:['风暴回廊','sour_bell','storm_egg','spire',-1]
};

const PORT_TOWER={
 compass:['分光台','dial'], sieve:['筛光廊','reed'], loom:['经纬桥','spindle'], sail:['织帆台','mill'],
 cistern:['雨罐庭','lotus'], coil:['盘水阶','winch'], dew:['集露台','paddy'],
 bell:['听风楼','orchard'], gong:['回声坞','port'], horn:['引航台','spire'],
 balcony:['灯芯栈道','wick'], summit:['风暴灯室','lantern']
};
const PORT_CIRCUITS=[
 ['sieve','loom','sail'],['cistern','coil','dew'],['bell','gong','horn']
];
// Ordered by symbol, not by activation. Individual chambers turn the course
// around an axle, a waterwheel or the opening beneath the bells.
const FITTINGS={
 sieve:[[3,7],[5,4],[8,6]],loom:[[2,8],[5,5],[8,5]],sail:[[2,7],[5,4],[8,7]],
 cistern:[[3,6],[6,4],[8,8]],coil:[[3,4],[7,7],[3,8]],dew:[[2,7],[5,4],[8,7]],
 bell:[[2,7],[5,5],[8,7]],gong:[[2,5],[4,7],[8,8]],horn:[[2,6],[7,8],[8,5]],
 balcony:[[2,8],[5,5],[8,8]]
};
const PORT_SIGNS=['帆','露','鸣'];
import {ING} from './data.js?v=0.15.0-alpha.3';

import {coastPlan,windHeight,bindCoastCover} from './cloud_islands.js?v=cb3-cloud02';
const portDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const portLabel={帆:'迎风帆',露:'承露盏',鸣:'引航笛'};
const portPoint=(x,y)=>({x:x+.5,y:y+.5});
// In each final roost the keeper tied two lanterns into the old mooring
// rings. Their footprints are reserved before food or wildlife is placed.
const refugePoints=()=>[portPoint(5,5),portPoint(9,5)];
export const LEE_RADIUS=.87;
const portMessage=(f,str,ttl=3)=>{f.actionMessage=str;f.actionMessageTTL=ttl};
const portHinge=(x,y,label,role,to=null)=>({...portPoint(x,y),label,role,to});
const portCircuit=id=>PORT_CIRCUITS.findIndex(wing=>wing.includes(id));
const portLit=(s,id)=>s.cloudProgress?.relays?.includes(id);
const portWind=(v)=>v.wind*v.sign;
function portTemplate(id,seed,terrain,plan=coastPlan(id,terrain)){
 const {spawn,obstacles,w,h}=plan;
 return {worldW:w,worldH:h,worldVersion:'0.11-B1',region:'cloud',zoneId:id,
  spawn,...spawn,bossSpawn:portPoint(7,3),obstacles,scenery:[],hazards:[],visitedHazards:[],steps:0,
  biome:{zoneId:id,style:'cloud',region:'cloud',generation:'cloud02',terrain,encounterSeed:seed,hearthCover:true},
  action:false,harvestProgress:0,harvestNode:null,activeEvent:null,bossZones:[]};
}
function portCargo(id,n,x,y,key){
 return {key,id,n,x,y,type:'gather',claimed:false};
}
export function portAtlas(){
 return Object.entries(PORT_ISLES).map(([id,[name,first,second,,,next=[]]])=>
  ({id,name,first,second,next:[...next]}));
}
export function portChoices(f){
 const def=PORT_ISLES[f.zoneId],danger=f.dangerCommitment;
 return (def?.[5]||[]).map(id=>{
  const [name,a,b]=PORT_ISLES[id];
  return {id,name,description:ING[a].name+' · '+ING[b].name+(danger&&f.segmentIndex===2?' · 风翼兽守巢':''),danger};
 });
}
export function portCourse(s,id,history=[]){
 const [name,primary,second,terrain,wind]=PORT_ISLES[id],index=Object.keys(PORT_ISLES).indexOf(id);
 const seed=((s.seed||0)+s.day*47+s.cycle*223+index*37)>>>0;
 const plan=coastPlan(id,terrain),map=portTemplate(id,seed,terrain,plan);
 const shelters=index>=7&&!PORT_ISLES[id][5]?refugePoints():null;
 const {crop,side,bend,windRow}=plan;
 const available=(x,y)=>!map.obstacles.some(o=>o.x===x&&o.y===y);
 const nodes=[portCargo(primary,2,...crop,'target'),portCargo(second,2,7-side*2,15,'near')];
 // Windfall travels to the bank downwind of the turned sail. Fix that
 // landing before distributing loose food, so it never hides another node.
 const bank=wind>0?[2,3,4,5]:[12,11,10,9];
 const finds=[];
 for(const x of bank)for(let y=7;y>=3;y--)if(available(x,y))finds.push([x,y]);
 const bonus=portCargo(second,1,...finds[0],'windfall');
 const v={tower:false,wind,sign:1,history,bonus,bend,windRow,...(shelters?{shelters}:{}),
  levers:[portHinge(7+side*(id==='terrace'?2.25:2),14,'转帆','turn')]};
 const local=index<7?['cloud_rice','chicken','sky_moss','onion','sour_bell']:['storm_egg','sky_moss','sour_bell','chicken'];
 for(let i=0;i<3;i++){
  const slots=[];
  for(let y=2;y<13;y++)for(let x=2;x<13;x++){
   if(i===0?x>6:i===1?x<8:y>6)continue;
   if(!available(x,y)||portDist({x,y},bonus)<2||nodes.some(n=>portDist({x,y},n)<2.4)||
     portDist(portPoint(x,y),map.bossSpawn)<2||portDist(portPoint(x,y),v.levers[0])<2)continue;
   slots.push([x,y]);
  }
  const pick=(seed+i*13)%slots.length;
  let [x,y]=slots[pick];
  if(shelters?.some(p=>portDist(p,portPoint(x,y))<1.5)){
   [x,y]=slots.find(([u,v])=>shelters.every(p=>portDist(p,portPoint(u,v))>=1.5))||slots[pick];
  }
  nodes.push(portCargo(i===0?second:i===1?primary:local[seed%local.length],i?1:2,x,y,'pocket-'+i));
 }
 return {...map,nodes,target:primary,zoneTitle:name,voyage:v};
}

export function portFirst(s,route){
 const tower=route==='cloud_ruins',risk=route==='cloud_risk';
 const flags=s.cloudProgress?.flags;
 if(tower?!flags?.ruins:risk?!flags?.risk:route!=='cloud_safe')return null;
 const source=tower?portDeck(s,'compass'):portCourse(s,risk?'roost':'terrace');
 return {...source,route,segmentIndex:tower?3:1,segmentStatus:'active',dangerCommitment:risk||tower,
   selectedBranches:[],choices:[],sequence:[],targetMode:'ecology',hp:3,bag:{},bagStacks:[],
   node:0,dailyTarget:null,capacity:s.bagSlots||8,finished:false};
}
export function portLand(s,f,reason){
 if(!f.voyage||reason==='faint'||f.hp<=0)return;
 const book=s.cloudProgress,v=f.voyage;
 if(v.tower){
  if(v.lit&&f.bossDefeated==='lantern_manta')book.beacon=true;
  return;
 }
 const history=[...v.history];
 if(f.nodes.some(n=>n.key==='target'&&n.claimed))history.push(f.zoneId);
 if(!Object.values(f.winnings).some(n=>n>0))return;
 book.charts=[...new Set([...(book.charts||[]),...history])];
 if(f.bossDefeated==='gust_king')book.gust=true;
}

// The three circuits can be tackled in any order. Each returns to the
// optical bench once its bearing is fixed. Returning tomorrow goes straight
// to the first unfinished mechanism, with no farmable supply loop.
function portDeck(s,id){
 const [name,terrain]=PORT_TOWER[id],wing=portCircuit(id);
 const tier=wing<0?-1:PORT_CIRCUITS[wing].indexOf(id);
 const index=Object.keys(PORT_TOWER).indexOf(id),map=portTemplate(id,1,terrain);
 const v={tower:true,wind:index%2?1:-1,sign:1,wing,tier,levers:[]};
 const pads=v.levers,blockFree=[];
 if(id==='compass'){
  v.relays=PORT_CIRCUITS.map(rooms=>rooms.filter(r=>portLit(s,r)).length);
  for(const [i,path] of PORT_CIRCUITS.entries()){
   const missing=path.find(r=>!portLit(s,r));
   pads.push(portHinge([2,5,8][i],i===1?4:7,PORT_SIGNS[i]+v.relays[i]+'/3',missing?'gate':'done',missing));
  }
  if(v.relays.every(n=>n===3))pads.push(portHinge(5,7,'登塔','gate',portLit(s,'balcony')?'summit':'balcony'));
 }else if(id==='summit'){
  v.shield=1;
  pads.push(portHinge(2,5,'收帆','break'),portHinge(8,5,'收帆','break'));
  blockFree.push([5,5,4]);
 }else{
  const sequence=id==='balcony'?[0,1,2]:wing===0?[0,2,1]:wing===1?[2,1,0]:[1,0,2];
  v.order=sequence.slice(0,id==='balcony'?3:tier+1);v.held=0;
  // The first run demonstrates one symbol. Consecutive rooms add a second
  // and third. No timer, a wrong fitting leaves the earlier links intact.
  for(let i=0;i<3;i++)pads.push(portHinge(...FITTINGS[id][i],PORT_SIGNS[i],'relay',i));
  pads.push(portHinge(5,2,id==='balcony'?'灯室':tier===2?'回台':'升空','lock',id==='balcony'?'summit':PORT_CIRCUITS[wing][tier+1]||'compass'));
  pads.push(portHinge(5,9,'转帆','turn'));
  pads.push(portHinge(2,10,'折返','gate','compass'));
 }
 for(const pad of pads)blockFree.push([pad.x,pad.y,1.35]);
 map.obstacles=map.obstacles.filter(o=>o.bank==='air'||!blockFree.some(([x,y,r])=>portDist(portPoint(o.x,o.y),{x,y})<r));
 bindCoastCover(map.obstacles,map.worldW);
 return {...map,zoneTitle:name,voyage:v,nodes:[],target:null};
}
export function portHint(f){
 const v=f.voyage;
 if(!v.tower){
  if(v.shelters?.some(p=>!p.spent)&&f.enemies.some(e=>e.id==='gust_king'&&e.bossAttack))return '快进蓝圈避风 · 一盏灯挡一次';
  if(!f.nodes.some(n=>n.key==='target'&&n.claimed))return '跟金针到白环采收 · 站上蓝帆换风';
  if(f.enemies.some(e=>e.isBoss&&e.hp>0))return v.shelters?.some(p=>!p.spent)?'风翼兽在北岸 · 泛红就钻蓝圈':'风翼兽在北岸 · 躲到高埂后避风刃';
  if(f.nodes.some(n=>n.key.startsWith('boss-reward')&&!n.claimed))return '别落下风暴晶核 · 靠近拾取';
  return v.bonus?'采到了！去蓝帆引补给，或收队':'收好补给，从岔路起航';
 }
 if(f.zoneId==='compass')return v.relays.every(n=>n===3)?'三束光已合拢，去中央登塔':'踩住一条航线的帆标 · 三翼可任选';
 if(f.zoneId==='summit')return v.lit?'云灯亮了！回店给老领航员报信':v.shield?'踩住蓝环收起风帆，破开翼盾':'追击云鳐 · 躲开落雷与风刃';
 if(v.complete)return '灯已接通 · 去北面的升降台';
 return '脚下停半拍 · '+v.order.slice(v.held).map(i=>PORT_SIGNS[i]).join(' → ');
}

export function portCrew(f){
 const v=f.voyage;
 f.enemies=[];
 const boss=(id,hp,x,y)=>f.enemies.push({id,kind:'boss_gust',isBoss:true,x,y,hp,maxHp:hp,cooldown:2,
  phase:0,warning:0,slowTime:0,lootDropped:false,cloudCrown:id==='lantern_manta'});
 if(v.tower&&f.zoneId==='summit')boss('lantern_manta',16,5.5,5.5);
 if(!v.tower&&f.segmentIndex===3&&f.dangerCommitment)boss('gust_king',10,f.bossSpawn.x,f.bossSpawn.y);
 const count=v.tower?v.wing<0?0:v.tier+1:(f.dangerCommitment?3:1)+(f.segmentIndex===2?1:0);
 const choices=[];
 for(let y=2;y<=(v.tower?8:12);y++)for(let x=1;x<f.worldW-1;x++){
  const p=portPoint(x,y);
  if(f.obstacles.some(o=>o.x===x&&o.y===y)||v.levers.some(a=>portDist(a,p)<1.45)||
    portDist(f.spawn,p)<5||v.bonus&&portDist(portPoint(v.bonus.x,v.bonus.y),p)<1.25||f.nodes.some(n=>portDist(n,p)<1.25)||f.enemies.some(e=>portDist(e,p)<2.4))continue;
  choices.push(p);
 }
 for(let i=0;i<count&&choices.length;i++){
  let origin=choices[(f.biome.encounterSeed+17*i)%choices.length];
  if(v.shelters?.some(r=>portDist(origin,r)<1.5)){
   origin=choices.find(p=>v.shelters.every(r=>portDist(p,r)>=1.5))||origin;
  }
  const kind=i%3===1?'chicken':i===2?'steam_crab':'gust_moth',hp=kind==='gust_moth'?2:3;
  f.enemies.push({...origin,id:f.zoneId+'-'+kind+i,kind,harborWild:true,hp,maxHp:hp,brainVersion:'0.11-B2',groupId:i,
    home:{...origin},phase:i,patrolSide:i,cooldown:1.5+i*.33});
  for(let j=choices.length-1;j>=0;j--)if(portDist(choices[j],origin)<2)choices.splice(j,1);
 }
 f.encounterVersion='0.11-B2';
 f.ecologyStats={movingSeconds:0,damageTaken:0,collected:0,discarded:0,carriedIn:Object.values(f.bag).reduce((n,v)=>n+v,0)};
 portMessage(f,f.zoneTitle+' · '+portHint(f),4.7);
}

// One visible crosswind. Pushing against it always wins. Standing still by
// a fitting anchors the chef; the sail reverses both the current and shots.
export function crossWind(f,dt,move){
 const v=f.voyage;
 if(v.tower&&f.zoneId==='compass')return;
 const push=portWind(v)*(v.tower?1.18:.92);
 if(f.moving&&Math.abs(f.pos.y-windHeight(f,f.pos.x))<.67)move(f,push*dt,0);
 for(const p of f.projectiles)if(Math.abs(p.y-windHeight(f,p.x))<.67){
  p.vx=Math.max(-3.5,Math.min(3.5,p.vx+push*dt*1.5));
 }
}
function portTouched(f){
 const v=f.voyage;
 return v.levers.find(p=>p.role!=='done'&&portDist(f.pos,p)<.78);
}
function portRefresh(f,pad,action){
 f.popFx.push({x:pad.x,y:pad.y-.4,text:action,ttl:1.2,color:'#c4ffeb'});
 portMessage(f,portHint(f));
}
function portSignal(s,pad,stun){
 const f=s.field,v=f.voyage;
 const next=v.order[v.held];
 if(pad.to!==next){
  portMessage(f,'风向不合。先去「'+PORT_SIGNS[next]+'」');
  return;
 }
 pad.role='done';v.held++;v.sign*=-1;
 const effects=['帆布卷住飞弹','清露回气','笛声震晕守卫'];
 if(pad.to===0){
  f.projectiles=[];f.skillCd=0;
 }else if(pad.to===1){
  f.hp=Math.min(3,f.hp+1);
 }else for(const e of f.enemies){
  if(e.hp>0&&!e.isBoss)stun(e,{x:0,y:-1},2);
 }
 f.impactFx.push({x:pad.x,y:pad.y,ttl:.38,duration:.38,radius:1.48,kind:'burst',color:['#a7eef2','#bdff8a','#ffc883'][pad.to]});
 portRefresh(f,pad,portLabel[pad.label]+' · '+effects[pad.to]);
 if(v.held<v.order.length)return;
 v.complete=true;
 const relays=s.cloudProgress.relays??=[];
 if(!relays.includes(f.zoneId))relays.push(f.zoneId);
 v.levers.find(p=>p.role==='lock').role='gate';
 f.hp=Math.min(3,f.hp+1);
 portMessage(f,f.zoneTitle+' 已复位 · 往北乘升降台');
}
// Resolve the keeper's lantern before the existing boss windup advances.
// The lamp discharges into this one committed attack only. Previously fired
// shots, nearby wildlife and the second lamp remain live. No damage boost
// or immunity is applied if the player fights in the open.
function useLee(f,stun){
 const v=f.voyage;
 if(!v.shelters)return;
 const caster=f.enemies.find(e=>e.id==='gust_king'&&e.hp>0&&e.bossAttack&&e.warning>0);
 if(!caster)return;
 const lamp=v.shelters.find(p=>!p.spent&&portDist(f.pos,p)<LEE_RADIUS);
 if(!lamp){
  if(!v.leeSeen&&v.shelters.some(p=>!p.spent)){
   v.leeSeen=true;
   portMessage(f,'老橹：快进蓝圈避风！',caster.warning);
  }
  return;
 }
 lamp.spent=true;
 const range=portDist(lamp,caster)||1;
 stun(caster,{x:(lamp.x-caster.x)/range,y:(lamp.y-caster.y)/range},2);
 caster.bossAttack=null;
 f.skillCd=0;
 f.impactFx.push({x:lamp.x,y:lamp.y,ttl:.46,duration:.46,radius:1.2,kind:'burst',color:'#90ecff'});
 f.popFx.push({x:caster.x,y:caster.y-.46,text:'晕眩！',ttl:1.08,color:'#ffe477'});
 portMessage(f,'避风灯拦住了这招 · 厨具已就绪，趁现在！',2);
}
export function portStep(s,dt,start,stun){
 const f=s.field,v=f.voyage;
 useLee(f,stun);
 const pad=portTouched(f);
 if(!pad){delete v.anchor;v.progress=0;return;}
 if(v.anchor!==pad.label){v.anchor=pad.label;v.progress=0;}
 if(v.progress>=1||f.moving)return;
 v.progress=Math.min(1,v.progress+dt/(pad.role==='gate'?.48:.35));
 if(v.progress<1)return;
 if(pad.role==='lock')portMessage(f,'升降台还没光 · '+portHint(f));
 if(pad.role==='gate'){
  Object.assign(f,portDeck(s,pad.to));
  start(s);
  return 'harvest';
 }
 if(pad.role==='turn'){
  v.sign*=-1;
  if(v.bonus){
   const n=v.bonus;
   f.nodes.push({...n,x:n.x+.5,y:n.y+.5});delete v.bonus;
   f.impactFx.push({x:pad.x,y:pad.y,kind:'burst',ttl:.55,duration:.55,radius:1.25,color:'#a8f6ee'});
   portMessage(f,'风把补给吹到了'+(n.x>f.worldW/2?'东':'西')+'岸！');
  }else portMessage(f,'横风向'+(portWind(v)>0?'右':'左')+' · 青色风带可以借力');
 }
 if(pad.role==='relay')portSignal(s,pad,stun);
 if(pad.role==='break'&&v.shield){
  pad.role='done';v.shield=0;v.sign*=-1;
  const e=f.enemies.find(o=>o.cloudCrown);
  e.cooldown=1.5;e.warning=0;delete e.squall;
  f.hp=Math.min(3,f.hp+1);
  portRefresh(f,pad,'风帆落下 · 追击');
 }
 return 'harvest';
}
export function portCrownHit(f,e,amount){
 const v=f.voyage;
 if(v.shield||e.hp<=0)return 0;
 const floor=e.hp>e.maxHp/2?e.maxHp/2:0;
 const next=Math.max(floor,e.hp-amount);
 if(next===floor){
  if(floor){
   v.shield=2;
   e.warning=0;delete e.squall;e.cooldown=.85;e.attackCycle=2;
   portMessage(f,'风向变了！去另一边收帆',4);
  }else{
   v.lit=true;f.projectiles=[];
   f.nodes.push({key:'target',id:'gale_core',n:0,claimed:true,x:e.x,y:e.y,type:'gather'});
   portMessage(f,portHint(f),6);
  }
 }
 return e.hp-next;
}

// The great ray anchors under the lamp. First and second broadside leave
// opposite exits, telegraphed from a snapshot of the chef's position. A
// broken sail cancels the pending strike without erasing other projectiles.
export function portGale(f,e,dt,{nearMiss}){
 if(e.squall){
  e.warning=Math.max(0,e.warning-dt);
  if(e.warning>0)return;
  const {cells,radius}=e.squall;
  f.bossZones??=[];
  for(const p of cells)f.bossZones.push({...p,radius,ownerId:e.id,source:'gust',life:.28});
  const inside=p=>cells.some(cell=>portDist(cell,p)<radius);
  if(!inside(f.pos))nearMiss?.(e,inside);
  delete e.squall;e.cooldown=e.hp<=8?1.38:1.75;
  return;
 }
 if(e.cooldown>0||portDist(f.pos,e)>5.5)return;
 const aim={...f.pos},theta=Math.atan2(aim.y-e.y,aim.x-e.x),wind=portWind(f.voyage);
 const turn=(e.attackCycle||0)%3;
 const cells=[];
 if(turn===0){
  // A broadside locked perpendicular to the direction of approach.
  for(let k=-2;k<=2;k++)cells.push({x:aim.x-.74*k*Math.sin(theta),y:aim.y+.74*k*Math.cos(theta)});
 }else if(turn===1){
  // The eye stays calm. The missing wedge faces downwind.
  for(let k=0;k<14;k++){
   const a=k*Math.PI/7;
   if(Math.cos(a)*wind<.74)cells.push({x:e.x+1.85*Math.cos(a),y:e.y+1.85*Math.sin(a)});
  }
 }else{
  // Forked lightning; the player can step into either clear diagonal.
  for(let k=-2;k<=2;k++){
   cells.push({x:aim.x+.86*k,y:aim.y});
   if(k)cells.push({x:aim.x,y:aim.y+.86*k});
  }
 }
 e.squall={cells,radius:turn===2?.48:.45};
 e.attackCycle=turn+1;e.warning=e.windupTotal=e.hp<=8?1.12:1.28;
 e.attackOrigin={x:e.x,y:e.y};e.aim=aim;
}
