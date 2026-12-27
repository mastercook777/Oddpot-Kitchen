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
 if(f.ruin.version===35&&f.ruin.room===1)return [
  {id:'dew',name:f.hp===3?'装一壶山泉':'喝一瓢山泉',description:f.hp===3?'在岩窟受伤时，自动补一颗心。':'进岩窟前，回复一颗心。',danger:false},
  {id:'wedge',name:'带上桥边的木楔',description:'撑住水闸，热浪晚两秒抵达。',danger:false}
 ];
 if(f.ruin.room===1)return [
  {id:'sun',name:'先日后月',description:'左灶震晕守卫，绕过铜管到右灶回血。',danger:false},
  {id:'moon',name:'先月后日',description:'右灶回复体力，绕过铜管到左灶震敌。',danger:false}
 ];
 if(f.ruin.room===2)return [
  {id:'rest',name:'月火暖身',description:f.ruin.version===35&&f.hp===3?'把暖意留在身上，受伤时自动补一颗心。':'进入守火殿时，生命回满至三颗心。',danger:false},
  {id:'flame',name:'日火淬锅',description:'躲过陶兽的招式，趁它冒星追击再加 1 点伤害。',danger:true}
 ];
 return [];
}
function ruinSentry(kind,x,y,index){
 const hp=kind==='boar'?4:kind==='chicken'?3:2;
 return {id:'ruin-'+kind+'-'+index,kind,x,y,hp,maxHp:hp,brainVersion:'0.11-B2',
  groupId:index,home:{x,y},phase:index,patrolSide:index,cooldown:1.6+index*.3};
}
// Keep the original court for saves that were already inside the expedition.
export function ruinRoomMap(room,choice=null,version=35){
 if(version===35)return riverRuinMap(room,choice);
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
function riverRuinMap(room,choice){
 const valley=room===1,cave=room===2;
 const [worldW,worldH,sx,sy,gx,gy,zoneTitle]=[
  [13,18,6.5,15.5,8.5,2.5,'溪谷断桥'],
  [18,13,2.5,9.5,15.5,4.5,'引水岩窟'],
  [13,15,6.5,12.5,6.5,2.5,'守门大殿']
 ][room-1];
 const zoneId=RUIN_ROOMS[room-1][0];
 const gate={x:gx,y:gy,open:false},terrain=[],tiles=[];
 const mechanism={kind:valley?'bridge':cave?'canal':'kiln',active:false,passable:false,elapsed:0,tiles};
 const sun={kind:'sun',x:3.5,y:valley?12.5:8.5,lit:false,active:valley};
 const moon={kind:'moon',x:cave?5.5:9.5,y:cave?5.5:8.5,lit:false,active:false};
 const valve={x:2.5,y:3.5,open:false};
 const braziers=valley?[sun]:cave?[moon]:[sun,moon];
 if(valley||cave){
  // Span the whole width (or height), so neither flank can bypass a lock.
  for(let i=0;i<13;i++)for(let j=8;j<=9;j++){
   const cell=valley?{x:i,y:j}:{x:j,y:i};
   terrain.push({...cell,kind:valley?'stream':'channel'});
   if(valley?i===7||i===8:i===6||i===7)tiles.push(cell);
  }
  const rocks=valley?
   [[0,13],[1,13],[1,14],[4,10],[5,10],[10,11],[11,11],[11,12],[3,5],[4,5],[4,6],[10,3],[11,3],[2,2],[5,1],[9,16],[10,16]]:
   [[1,1],[2,1],[4,1],[4,2],[4,7],[4,8],[4,9],[5,9],[1,11],[6,11],[10,2],[10,3],[11,3],[12,4],[14,8],[15,8],[15,9],[16,1],[16,2],[11,11]];
  for(const [x,y] of rocks)terrain.push({x,y,kind:'rock'});
 }else{
  for(let y=0;y<worldH;y++)for(let x=0;x<worldW;x++){
   if(((x-6)/6.25)**2+((y-7)/7.25)**2>1)terrain.push({x,y,kind:'lava'});
  }
 }
 const enemies=valley?[ruinSentry('chicken',5.5,11.5,0),ruinSentry('sporeling',9.5,6.5,1)]:
  cave?[ruinSentry('pepper',11.5,6.5,0),ruinSentry('boar',14.5,4.5,1)]:
  [{id:'kiln_guardian',kind:'kiln_guardian',ruinBoss:true,isBoss:true,x:6.5,y:7.25,
    hp:28,maxHp:28,warning:0,cooldown:1.15,kilnPhase:1,phase:0,slowTime:0,lootDropped:false,
    kilnShell:false,kilnExposed:false,kilnBreak:0}];
 const objective=valley?sun:cave?valve:enemies[0];
 const ruin={version:35,room,choice,gate,mechanism,terrain,braziers,defeated:false,...(cave?{valve}:{}),
  goal:{x:objective.x,y:objective.y},hint:valley?'点燃左前方的日灶，让断桥升起':cave?'沿左岸向上，找引水闸':'守火陶兽 · 靠近迎战'};
 if(valley||cave)ruin.keepsake={x:valley?5.5:11.5,y:valley?5.5:9.5,found:false};
 return {zoneId,zoneTitle,ruin,region:'forest',worldW,worldH,worldVersion:'0.11-B1',
  biome:{zoneId,style:'ruin',generation:'art16',hearthCover:true},
  spawn:{x:sx,y:sy},x:sx,y:sy,steps:0,scenery:[],visitedHazards:[],hazards:[],
  obstacles:terrain.map(({x,y})=>({x,y})),enemies,
  nodes:[{key:'target',type:'ruin',x:gx,y:gy,claimed:false}]};
}
const RIVER_ACTIONS={
 ignite:{id:'ignite',label:'点燃日灶'},
 valve:{id:'valve',label:'扳下水闸'},
 note:{id:'note',label:'拾起铜片'},
 break:{id:'break',label:'震碎陶甲'}
};
function riverGoal(r,p,hint){
 if(r.goal?.x!==p.x||r.goal?.y!==p.y)r.goal={x:p.x,y:p.y};
 r.hint=hint;
}
export function riverRuinAction(f){
 const r=f?.ruin;
 if(r?.version!==35||!f.action||f.segmentStatus!=='active'||!f.pos||
    f.hp<=0||f.finished||f.settled||r.passed||r.defeated)return null;
 if(r.mechanism.active){
  const k=r.keepsake;
  return r.mechanism.passable&&k&&!k.found&&!f.ruinNotes?.includes(r.room)&&ruinDistance(f.pos,k)<=1.35?
   RIVER_ACTIONS.note:null;
 }
 if(r.room===2)return !r.valve.open&&ruinDistance(f.pos,r.valve)<=1.5?RIVER_ACTIONS.valve:null;
 const sun=r.braziers[0];
 // The restored guardian's solid base diverts the player around its rim.
 const reach=f.maze?.id==='boss'&&r.room===3?1.92:1.5;
 if(!sun.active||ruinDistance(f.pos,sun)>reach)return null;
 if(r.room===1)return RIVER_ACTIONS.ignite;
 const guardian=f.enemies[0];
 return guardian?.ruinBoss&&guardian.hp>0&&guardian.kilnExposed&&guardian.kilnShell&&r.braziers[1].lit?
  RIVER_ACTIONS.break:null;
}
function startRiverWave(r){
 const windup=r.choice==='wedge'?7:5;
 r.wave={windup,warning:windup,radius:1.75,ttl:0};
 riverGoal(r,r.braziers[0],'热浪来了 · 跑进月灶的绿圈');
}
export function triggerRiverRuin(f,stun){
 const action=riverRuinAction(f);
 if(!action)return false;
 const r=f.ruin,b=r.braziers[0];
 if(action.id==='note'){
  r.keepsake.found=true;
  f.ruinNotes??=[];f.ruinNotes.push(r.room);
  return true;
 }
 if(action.id==='valve'){
  r.valve.open=true;b.active=true;startRiverWave(r);
  ruinNotice(f,'让月灶护住你，等热浪过去。');
  return true;
 }
 b.active=false;b.lit=true;r.mechanism.active=true;
 f.projectiles=[];
 if(action.id==='ignite'){
  for(const e of f.enemies)if(e.hp>0)stun(e,{dx:0,dy:-1},4);
  r.gate.open=true;
  riverGoal(r,{x:8,y:11.5},'日灶震晕了守卫 · 右边的桥升起来了');
  ruinNotice(f,'桥链转动了！');
 }else{
  const e=f.enemies[0];
  e.kilnShell=false;e.kilnExposed=false;e.kilnBreak=1.4;
  stun(e,{dx:0,dy:-1},3.45);
  f.combatJolt=.18;
  f.popFx.push({x:e.x,y:e.y-.6,text:f.maze?.flags?.sun?'日火锤 · 陶壳碎了！':'陶壳碎了！',ttl:1.18,color:'#ffdc80'});
  riverGoal(r,e,'陶壳碎了 · 趁它冒星追击');
 }
 return true;
}
function advanceRiverWave(f,dt){
 const r=f.ruin,m=r.mechanism,w=r.wave,moon=r.braziers[0];
 if(w.ttl>0){
  w.ttl=Math.max(0,w.ttl-dt);
  if(w.ttl===0){
   if(m.active)delete r.wave;
   else startRiverWave(r);
  }
  return;
 }
 w.warning=Math.max(0,w.warning-dt);
 const safe=ruinDistance(f.pos,moon)<=w.radius;
 r.hint=(safe?'冷却台保护中 · 留在圈内 ':'热浪！快进月灶水罩 ')+Math.ceil(w.warning)+' 秒';
 if(w.warning>0)return;
 w.ttl=.5;
 if(!safe){
  // This is a rehearsal. Leave the lock and valve state intact, so a
  // mistimed step can be corrected without spending a heart or a meal.
  r.hint='离开了保护圈 · 再试一次';
  ruinNotice(f,'等热浪过去再离开绿圈。');
  return;
 }
 moon.lit=true;moon.active=false;m.active=true;r.gate.open=true;
 riverGoal(r,{x:7,y:7},'月灶引来清水 · 右边的石路显出来了');
 ruinNotice(f,'热浪散了，水位正在下降。');
}
function advanceRiverRoom(f,dt){
 const r=f.ruin,m=r.mechanism;
 if(m.active)m.elapsed=Math.min(1.2,m.elapsed+dt);
 if(r.room===3){
  const e=f.enemies[0];
  if(e.kilnBreak>0)e.kilnBreak=Math.max(0,e.kilnBreak-dt);
  return;
 }
 if(r.wave)advanceRiverWave(f,dt);
 if(!m.active){
  if(!r.wave){
   const action=riverRuinAction(f);
   r.hint=action?(r.room===1?'点燃日灶，震敌升桥':'扳动水闸，再去月灶避热浪'):
    r.room===1?'点燃日灶，让断桥升起':'沿左岸向上，找引水闸';
  }
  return;
 }
 if(m.elapsed<.8)return;
 if(!m.passable){
  m.passable=true;
  // The same four moving tiles are consumed by both obstacle collision
  // and companion pathfinding. Nothing else becomes walkable.
  f.obstacles=f.obstacles.filter(o=>!m.tiles.some(p=>p.x===o.x&&p.y===o.y));
 }
 const {x,y}=f.pos;
 if(r.room===1){
  if(y<8)riverGoal(r,r.gate,'过桥了 · 去北岸的山门');
  else if(x<7.1||x>8.9)riverGoal(r,{x:8,y:11.4},'沿河岸找到刚升起的桥');
  else riverGoal(r,{x:8,y:7},'向上过桥，穿过山门');
 }else{
  if(x>10)riverGoal(r,r.gate,'穿过水道 · 去右上方的出口');
  else if(y<6.25||y>7.75)riverGoal(r,{x:Math.max(x,6.8),y:7},y>7.75?'往上走一点，沿石路过渠':'往下走一点，沿石路过渠');
  else riverGoal(r,{x:11,y:7},'沿石路向右穿过水道');
 }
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
export function stepRuinCourt(f,stun,dt){
 const r=f.ruin;
 if(r.version===35){
  advanceRiverRoom(f,dt);
  if(!r.mechanism.passable)return false;
 }
 if(r.room===3||r.passed)return false;
 if(r.deadline&&f.elapsed>r.deadline){
  for(const b of r.braziers){b.lit=false;b.active=b.kind===r.choice;}
  delete r.deadline;r.hint=ruinRelayHint(r.choice);
  ruinNotice(f,'火种熄了，再从亮圈起步');
 }
 const stove=r.version!==35&&r.braziers.find(b=>b.active&&ruinDistance(f.pos,b)<1);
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
  (f.ruin.version!==35||f.ruin.mechanism.active&&f.ruin.braziers.every(b=>b.lit))&&
  f.ruin.defeated&&f.bossDefeated==='kiln_guardian'&&f.nodes.some(n=>n.key==='target'&&n.claimed)&&
  f.enemies.some(e=>e.ruinBoss&&e.id===f.bossDefeated&&e.hp===0));
}
export function kilnArmored(e){
 return !!(e?.ruinBoss&&(e.kilnShell||e.kilnAttack?.kind==='roar'));
}
function lockKilnAttack(f,e,kind){
 const hot=e.kilnPhase===2;
 const windup=kind==='roar'?4:kind==='cross'?(hot?1.25:1.5):(hot?1.05:1.32);
 e.warning=windup;e.windupTotal=windup;
 e.kilnAttack={kind,windup,origin:{x:e.x,y:e.y},aim:{...f.pos},width:.52,radius:kind==='roar'?1.75:1.22};
 f.ruin.hint=kind==='roar'?ruinShelterHint(f,e):kind==='cross'?'十字火线 · 斜走避开两条线':
  hot&&!e.echoRepeat?'二连砸 · 跑出火纹，别停步':'回声砸 · 走出脚下的火纹';
}
function ruinShelterHint(f,e){
 const seconds=Math.ceil(e.warning)+' 秒';
 if(f.ruin.version===35)return kilnWouldHit(f.ruin,e.kilnAttack,f.pos)?
  '炉鸣！进右侧水罩 '+seconds:'冷却台保护中 · 留在圈内 '+seconds;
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
 if(a.kind==='roar')return !r.braziers.some(b=>(r.version!==35||b.kind==='moon')&&ruinDistance(b,p)<=a.radius);
 if(a.kind==='cross')return Math.abs(p.x-a.aim.x)<=a.width||Math.abs(p.y-a.aim.y)<=a.width;
 return ruinDistance(p,a.aim)<=a.radius;
}
export function stepKilnGuardian(f,e,dt,{hurt,nearMiss}){
 if(e.kilnExposed)return;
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
 if(a.kind==='roar'&&f.ruin.version===35){
  // Cooling exposes the shell. The chef must still bring fire from the
  // other side of the room. No elapsed-time or damage shortcut opens it.
  const [sun,moon]=f.ruin.braziers;
  moon.active=false;moon.lit=true;sun.active=true;e.kilnExposed=true;
  riverGoal(f.ruin,sun,'冷却成功 · 启动左侧日能台破壳');
  ruinNotice(f,'趁陶甲骤冷，启动日能台震碎它。');
  return;
 }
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
  e.kilnAttack=null;e.warning=0;e.lootDropped=true;e.deathFx=f.ruin.version===35?1.8:.65;delete e.stagger;delete e.kilnFlash;
  f.bossDefeated=e.id;f.ruin.defeated=true;f.ruin.gate.open=true;
  f.ruin.hint='陶兽停止攻击 · 检查控制台';
  f.nodes.find(n=>n.key==='target').claimed=true;
  f.projectiles=[];f.bossZones=[];
 }else if(e.hp<=e.maxHp/2&&e.kilnPhase===1&&!e.kilnAttack){
  e.kilnPhase=2;e.phase=0;delete e.stagger;
  f.popFx.push({x:e.x,y:e.y-.65,text:'热壳护身',ttl:1.2,color:'#ffc369'});
  if(f.ruin.version===35){
   e.kilnShell=true;
   const moon=f.ruin.braziers[1];moon.active=true;
   f.ruin.goal={x:moon.x,y:moon.y};
   ruinNotice(f,'像在水库里一样，待在冷却台的水罩里。');
  }else ruinNotice(f,'倒数结束时站在任一灶圈内，陶壳就会冷却。');
  f.actionMessageTTL=2.4;
  lockKilnAttack(f,e,'roar');
 }
}
