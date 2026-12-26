// The court uses the forest controls and the existing food bag. Coordinates
// below are in action space, except for the integer obstacle tiles.
const RUIN_ROOMS=[
 ['ruin_court','双焰前庭',[[2,4],[8,4],[4,5],[6,5],[1,9],[9,9]]],
 ['ruin_echo','回声廊',[[2,4],[8,4],[5,6],[5,7],[5,8],[1,10],[9,10]]],
 ['ruin_kiln','守火殿',[[1,2],[9,2],[1,10],[9,10]]]
];
const ruinDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const RUIN_RELAY_SECONDS=6;
export function ruinBranchChoices(f){
 if(f.ruin.room===1)return [
  {id:'sun',name:'先日后月',description:'左灶震晕守卫，绕过铜管到右灶回血。',danger:false},
  {id:'moon',name:'先月后日',description:'右灶回复体力，绕过铜管到左灶震敌。',danger:false}
 ];
 if(f.ruin.room===2)return [
  {id:'rest',name:'月火暖身',description:'进入守火殿时，生命回满至三颗心。',danger:false},
  {id:'flame',name:'日火淬锅',description:'躲过陶兽的招式，趁它冒星追击再加 1 点伤害。',danger:true}
 ];
 return [];
}
function ruinSentry(kind,x,y,index){
 const hp=kind==='boar'?4:kind==='chicken'?3:2;
 return {id:'ruin-'+kind+'-'+index,kind,x,y,hp,maxHp:hp,brainVersion:'0.11-B2',
  groupId:index,home:{x,y},phase:index,patrolSide:index,cooldown:1.6+index*.3};
}
export function ruinRoomMap(room,choice=null){
 const [zoneId,zoneTitle,tiles]=RUIN_ROOMS[room-1],spawn={x:5.5,y:10.5};
 const gate={x:5.5,y:2.5,open:false};
 const braziers=['sun','moon'].map((kind,i)=>({kind,x:i?8.5:2.5,y:7.5,lit:room===3,active:room===1||room===2&&kind===choice}));
 const ruin={room,choice,gate,braziers,defeated:false,hint:room===1?'靠近两灶 · 左日震敌，右月回血':
  room===2?ruinRelayHint(choice):'守火陶兽 · 靠近迎战'};
 const enemies=room===1?[ruinSentry('chicken',3.5,6.3,0),ruinSentry('sporeling',7.5,5.6,1)]:
  room===2?[ruinSentry('boar',3.5,6.5,0),ruinSentry('pepper',7.5,6.5,1)]:
  [{id:'kiln_guardian',kind:'kiln_guardian',ruinBoss:true,isBoss:true,x:5.5,y:6.25,
    hp:24,maxHp:24,warning:0,cooldown:1.15,kilnPhase:1,phase:0,slowTime:0,lootDropped:false}];
 return {zoneId,zoneTitle,ruin,region:'forest',worldW:11,worldH:13,worldVersion:'0.11-B1',
  biome:{zoneId,style:'ruin',generation:'art16',hearthCover:true},
  spawn,x:spawn.x,y:spawn.y,steps:0,scenery:[],visitedHazards:[],hazards:[],
  obstacles:tiles.map(([x,y])=>({x,y})),enemies,
  nodes:[{key:'target',type:'ruin',x:gate.x,y:gate.y,claimed:false}]};
}
function ruinRelayHint(kind){
 return kind==='sun'?'先点左日灶 · 6 秒内接右月灶':'先点右月灶 · 6 秒内接左日灶';
}
function ruinNotice(f,text){
 f.actionMessage=text;f.actionMessageTTL=1.55;
}
function lightRuinStove(f,stove,stun){
 const r=f.ruin;
 stove.lit=true;stove.active=false;
 if(stove.kind==='sun'){
  f.projectiles=[];
  for(const e of f.enemies)if(e.hp>0)stun(e,{dx:0,dy:-1},2.2);
  ruinNotice(f,'日火亮了！守卫暂时动不了');
 }else if(!r.restored){
  r.restored=true;
  const healed=f.hp<3;
  f.hp=Math.min(3,f.hp+1);
  if(healed)f.popFx.push({x:f.pos.x,y:f.pos.y-.2,text:'♥ +1',ttl:.86,color:'#baffb2'});
  ruinNotice(f,healed?'月火亮了！回复一颗心':'月火亮了！体力充沛');
 }else ruinNotice(f,'月火重新亮起');
 const next=r.braziers.find(b=>!b.lit);
 if(!next){
  r.gate.open=true;r.hint='双焰齐明 · 走向上方石门';
  delete r.deadline;
 }else if(r.room===2){
  next.active=true;r.deadline=f.elapsed+RUIN_RELAY_SECONDS;
 }else r.hint=next.kind==='sun'?'还差左侧日灶 · 靠近震敌':'还差右侧月灶 · 靠近回血';
}
// The timer belongs to the expedition. Pause, reload and tab suspension
// resume the same relay with the same remaining time and healing use.
export function stepRuinCourt(f,stun){
 const r=f.ruin;
 if(r.room===3||r.passed)return false;
 if(r.deadline&&f.elapsed>r.deadline){
  for(const b of r.braziers){b.lit=false;b.active=b.kind===r.choice;}
  delete r.deadline;r.hint=ruinRelayHint(r.choice);
  ruinNotice(f,'火种熄了，再从亮圈起步');
 }
 const stove=r.braziers.find(b=>b.active&&ruinDistance(f.pos,b)<1);
 if(stove)lightRuinStove(f,stove,stun);
 if(r.deadline){
  const side=r.choice==='sun'?'右月灶':'左日灶';
  r.hint='绕过铜管，去'+side+' · '+Math.max(1,Math.ceil(r.deadline-f.elapsed))+' 秒';
 }
 if(!r.gate.open||ruinDistance(f.pos,r.gate)>1.08)return false;
 r.passed=true;r.hint='石门开启 · 可以前进了';
 f.nodes.find(n=>n.key==='target').claimed=true;
 // A player at the door can read the next choice in peace.
 f.projectiles=[];
 for(const e of f.enemies)if(e.hp>0)stun(e,{dx:0,dy:-1},2);
 return true;
}
export function ruinWon(f){
 return !!(f?.route==='ruins'&&f.ruin?.room===3&&f.segmentIndex===3&&f.hp>0&&
  f.ruin.defeated&&f.bossDefeated==='kiln_guardian'&&f.nodes.some(n=>n.key==='target'&&n.claimed)&&
  f.enemies.some(e=>e.ruinBoss&&e.id===f.bossDefeated&&e.hp===0));
}
export function kilnArmored(e){
 return e?.ruinBoss&&e.kilnAttack?.kind==='roar';
}
function lockKilnAttack(f,e,kind){
 const hot=e.kilnPhase===2;
 const windup=kind==='roar'?4:kind==='cross'?(hot?1.25:1.5):(hot?1.05:1.32);
 e.warning=windup;e.windupTotal=windup;
 e.kilnAttack={kind,windup,origin:{x:e.x,y:e.y},aim:{...f.pos},width:.52,radius:kind==='roar'?1.75:1.22};
 f.ruin.hint=kind==='roar'?ruinShelterHint(f,e):kind==='cross'?'十字火线 · 斜走避开两条线':
  hot&&!e.echoRepeat?'二连砸 · 离开红圈，别停步':'回声砸 · 走出红圈';
}
function ruinShelterHint(f,e){
 const seconds=Math.ceil(e.warning)+' 秒';
 if(!kilnWouldHit(f.ruin,e.kilnAttack,f.pos))return '灶火护身 · 留在圈内 '+seconds;
 const [sun,moon]=f.ruin.braziers;
 const near=ruinDistance(f.pos,sun)<ruinDistance(f.pos,moon)?sun:moon;
 const angle=Math.atan2(near.y-f.pos.y,near.x-f.pos.x);
 const arrow=['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(angle*4/Math.PI)+8)%8];
 return '炉鸣！进绿圈等倒数 '+arrow+' '+seconds;
}
// The guardian holds position. Only the second echo locks a fresh point.
// Resolution tests the same geometry the renderer received at wind-up.
function kilnWouldHit(r,a,p){
 if(a.kind==='roar')return !r.braziers.some(b=>ruinDistance(b,p)<=a.radius);
 if(a.kind==='cross')return Math.abs(p.x-a.aim.x)<=a.width||Math.abs(p.y-a.aim.y)<=a.width;
 return ruinDistance(p,a.aim)<=a.radius;
}
export function stepKilnGuardian(f,e,dt,{hurt,nearMiss}){
 if(!e.kilnAwake){
  if(e.hp===e.maxHp&&ruinDistance(f.pos,e)>3.7){e.cooldown=1.15;return;}
  e.kilnAwake=true;f.ruin.hint='留意火纹 · 躲开后趁机追击';
 }
 if(!e.kilnAttack){
  if(e.cooldown>0)return;
  lockKilnAttack(f,e,e.phase++%2?'cross':'echo');return;
 }
 e.warning=Math.max(0,e.warning-dt);
 if(e.warning>0){
  if(e.kilnAttack.kind==='roar')f.ruin.hint=ruinShelterHint(f,e);
  return;
 }
 const a=e.kilnAttack,hit=kilnWouldHit(f.ruin,a,f.pos);
 e.kilnFlash={...a,ttl:.35,duration:.35};e.kilnAttack=null;
 if(hit)hurt(1,'enemy',e);
 else nearMiss?.(e,p=>kilnWouldHit(f.ruin,a,p));
 if(f.hp<=0)return;
 // Armor takes one successful shelter to break. A bento or parry buys
 // another attempt. It cannot substitute for reaching a stove.
 if(hit&&a.kind==='roar'){lockKilnAttack(f,e,'roar');return;}
 if(e.kilnPhase===1&&e.hp<=e.maxHp/2){onKilnHit(f,e);return;}
 if(a.kind==='echo'&&e.kilnPhase===2&&!e.echoRepeat){
  e.echoRepeat=true;lockKilnAttack(f,e,'echo');return;
 }
 e.echoRepeat=false;
 if(!hit){
  const duration=a.kind==='roar'?2.45:1.55;
  e.stagger={open:true,ttl:duration,duration,dx:0,dy:-1};
  e.cooldown=duration+.35;
  f.ruin.hint=a.kind==='roar'?'陶壳冷却 · 回到它身边追击':'陶兽露出破绽 · 靠近追击';
 }else{
  e.cooldown=1.3;f.ruin.hint='躲开火纹 · 等它露出破绽';
 }
}
export function onKilnHit(f,e){
 if(e.hp===0){
  e.kilnAttack=null;e.warning=0;e.lootDropped=true;e.deathFx=.65;delete e.stagger;delete e.kilnFlash;
  f.bossDefeated=e.id;f.ruin.defeated=true;f.ruin.gate.open=true;
  f.ruin.hint='陶兽归于平静 · 去看炉心';
  f.nodes.find(n=>n.key==='target').claimed=true;
  f.projectiles=[];f.bossZones=[];
 }else if(e.hp<=e.maxHp/2&&e.kilnPhase===1&&!e.kilnAttack){
  e.kilnPhase=2;e.phase=0;delete e.stagger;
  f.popFx.push({x:e.x,y:e.y-.65,text:'热壳护身',ttl:1.2,color:'#ffc369'});
  ruinNotice(f,'倒数结束时站在任一灶圈内，陶壳就会冷却。');
  f.actionMessageTTL=2.4;
  lockKilnAttack(f,e,'roar');
 }
}
