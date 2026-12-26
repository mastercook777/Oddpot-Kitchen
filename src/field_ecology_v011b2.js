import {getFieldBiome} from './field_biomes_v081.js';
// B2 applies only to newly spawned expanded segments. Existing enemies keep
// their saved controller. All movement uses the real obstacle grid.
import {fieldTilePath,hearthCoverStop} from './field_rules_v011a.js?v=hl7';
import {fieldEnemySpawnCandidates} from './field_world_v011b1.js?v=hl7';
import {meleeProfile,meleeAttackWouldHit} from './field_combat_feedback_v084.js?v=0.8.4';
export const ECOLOGY_ENCOUNTERS={
 meadow:{base:2,mix:['chicken','boar']},glow:{base:3,mix:['chicken','sporeling']},
 roots:{base:3,mix:['boar','sporeling','chicken']},garden:{base:2,mix:['chicken','boar']},
 spring:{base:2,mix:['steam_crab','pepper']},steam:{base:3,mix:['steam_crab','pepper','chicken']},
 ember:{base:3,mix:['pepper','boar','steam_crab']},oasis:{base:2,mix:['steam_crab','chicken']},
 cloud:{base:2,mix:['gust_moth','chicken']},cloud_roost:{base:3,mix:['gust_moth','gust_moth','chicken']}
};

 // Read-only preview of actual encounter ecology at both regional route entrances.
export function departureEcologyZ2c4(region){
 const entries=region==='cloud'?[['cloud_dock','cloud_safe'],['cloud_roost','cloud_risk']]:region==='spring'?[['hot_spring_shallows','spring_safe'],['ember_edge','spring_risk']]:[['herb_path','safe'],['old_tree_edge','risk']];
 const biomes=entries.map(([zone,route])=>getFieldBiome(zone,route));
 const enemies=[...new Set(biomes.flatMap(b=>ECOLOGY_ENCOUNTERS[b.style].mix))];
 const resources=biomes.map(b=>b.resources.slice().sort((a,b)=>b[1]-a[1]).slice(0,3).map(q=>q[0]));
 return {enemies,resources,styles:biomes.map(b=>b.style),routes:entries.map(e=>e[1])};
}
const ecologyDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const ecologyHash=n=>{let h=n>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);return (h^(h>>>16))>>>0;};
export function ecologyHasSight(f,a,b,padding=0){
 if(hearthCoverStop(f,a,b)<=1)return false;
 const d=ecologyDist(a,b);
 for(let n=.12;n<d;n+=.12){const p={x:a.x+(b.x-a.x)*n/d,y:a.y+(b.y-a.y)*n/d};
  if(f.obstacles.some(o=>Math.abs(p.x-o.x-.5)<.43+padding&&Math.abs(p.y-o.y-.5)<.43+padding))return false;
 }
 return true;
}
export function createEcologyEnemies(f,seed){
 if(f.biome?.generation==='art16')return createArt16EcologyEnemies(f,seed);
 const config=ECOLOGY_ENCOUNTERS[f.biome?.style]||ECOLOGY_ENCOUNTERS.meadow,wave=f.segmentIndex||1,risk=/risk/.test(f.route);
 const count=Math.min(risk?7:4,config.base+(risk?2:0)+(risk&&wave>1?1:!risk&&wave===3?1:0)+(ecologyHash(seed)>>>12)%2);
 const candidates=fieldEnemySpawnCandidates(f,seed,count+10),nodes=f.nodes.filter(n=>n.type==='event'||n.key==='target').map(n=>({x:n.x+.5,y:n.y+.5}));
 const food=f.nodes.filter(n=>n.type!=='event').map(n=>({x:n.x+.5,y:n.y+.5}));
 const validCache=new Map();
 const valid=p=>{const key=p.x+','+p.y;if(!validCache.has(key))validCache.set(key,ecologyDist(p,f.spawn)>=2.7&&nodes.every(n=>ecologyDist(n,p)>=1.2)&&food.every(n=>ecologyDist(n,p)>=.85)&&!f.hazards.some(h=>Math.floor(p.x)===h.x&&Math.floor(p.y)===h.y)&&fieldTilePath(f,f.spawn,p,{avoidHazards:true}).length>0);return validCache.get(key);};
 // Additional reachable cells avoid forcing a crowded or inaccessible fallback.
 for(let y=1;y<f.worldH-1;y++)for(let x=1;x<f.worldW-1;x++){
  const p={x:x+.5,y:y+.5};if(valid(p)&&!candidates.some(q=>ecologyDist(q,p)<.1))candidates.push(p);
 }
 const enemies=[],offset=(ecologyHash(seed+71)>>>8)%config.mix.length;let group=-1;
 for(let i=0;i<count;i++){
  const previous=i%2?enemies.at(-1):null;
  const available=candidates.filter(p=>valid(p)&&enemies.every(e=>ecologyDist(p,e)>=1.2));
  const anchor=food[(ecologyHash(seed+Math.floor(i/2)*913)>>>8)%food.length]||f.bossSpawn;
  const score=p=>ecologyDist(p,anchor)+ecologyHash(seed+p.x*113+p.y*997)/4294967296*.6;
  available.sort((a,b)=>previous?ecologyDist(a,previous)-ecologyDist(b,previous):score(a)-score(b));
  const p=available[0];if(!p)break;
  if(!previous||ecologyDist(p,previous)>3)group++;
  const kind=config.mix[(offset+i)%config.mix.length],hp=kind==='boar'?4:['chicken','steam_crab'].includes(kind)?3:2;
  enemies.push({id:kind+'-'+i+'-'+wave,kind,x:p.x,y:p.y,hp,maxHp:hp,brainVersion:'0.11-B2',groupId:group,
   home:previous&&ecologyDist(p,previous)<=3?{...previous.home}:{...p},phase:i,patrolSide:ecologyHash(seed+i*97)%4,
   cooldown:1.5+(ecologyHash(seed+i*719)%10)*.12});
 }
 return enemies;
}
export function ecologyEngagedEnemies(f){
 const living=f.enemies.filter(e=>e.hp>0),bossNear=living.some(e=>e.isBoss&&(e.warning>0||e.rush||ecologyDist(e,f.pos)<4));
 const ordinary=living.filter(e=>e.brainVersion==='0.11-B2'),awakened=new Set();
 for(const e of ordinary)if(e.hurtFx>0||(ecologyDist(e,f.pos)<3.4&&ecologyHasSight(f,e,f.pos)))awakened.add(e.groupId);
 const candidates=ordinary.filter(e=>{
  if(e.warning>0||e.ecologyRush)return true;
  const tether=e.kind==='steam_crab'?2.2:4.5;
  return ecologyDist(f.pos,e.home)<=tether&&(e.hurtFx>0||ecologyDist(e,f.pos)<3.4||awakened.has(e.groupId))&&ecologyHasSight(f,e,f.pos);
 });
 candidates.sort((a,b)=>Number(!!(b.warning>0||b.ecologyRush))-Number(!!(a.warning>0||a.ecologyRush))||ecologyDist(a,f.pos)-ecologyDist(b,f.pos)||a.id.localeCompare(b.id));
 return new Set(candidates.slice(0,bossNear?2:3).map(e=>e.id));
}
export function moveEcologyEnemy(f,e,target,speed,dt,blocked){
 const d=ecologyDist(e,target);if(d<.08)return;
 const step=Math.min(d,speed*dt),next={x:e.x+(target.x-e.x)/d*step,y:e.y+(target.y-e.y)/d*step};
 if(ecologyHasSight(f,e,target,.15)&&!blocked(f,next,.18)){e.face=next.x<e.x?-1:1;e.x=next.x;e.y=next.y;e.moving=true;return;}
 const key=Math.floor(target.x)+','+Math.floor(target.y);
 e.pathWait=Math.max(0,(e.pathWait||0)-dt);
 if(e.pathGoal!==key||!e.path||e.pathWait<=0){e.path=fieldTilePath(f,e,target).slice(1);e.pathGoal=key;e.pathWait=.4;}
 while(e.path?.length&&ecologyDist(e,e.path[0])<.05)e.path.shift();
 const waypoint=e.path?.[0];if(!waypoint)return;
 const wd=ecologyDist(e,waypoint),n=Math.min(wd,speed*dt),p={x:e.x+(waypoint.x-e.x)/wd*n,y:e.y+(waypoint.y-e.y)/wd*n};
 if(!blocked(f,p,.18)){e.face=p.x<e.x?-1:1;e.x=p.x;e.y=p.y;e.moving=true;}
}
export function ecologyChargeEnd(f,e,aim,blocked){
 const dx=aim.x-e.x,dy=aim.y-e.y,d=Math.hypot(dx,dy)||1;let end={x:e.x,y:e.y};
 for(let n=.06;n<=Math.min(e.art16Leader?2.55:1.8,d+(e.art16Leader?.55:.15));n+=.06){const p={x:e.x+dx/d*n,y:e.y+dy/d*n};if(blocked(f,p,.18))break;end=p;}
 return end;
}
// First-chapter enemies commit to one visible footprint. Store the lock in
// the expedition so loading mid-warning cannot pick a new landing point.
function hearthCadenceReady(f,c){
 if(f.elapsed<c.nextAt)return false;
 if(c.firstDay){
  return !f.enemies.some(e=>e.hp>0&&(e.id===c.lead||e.isBoss)&&(e.warning>0||e.ecologyRush||e.rush));
 }
 return f.enemies.filter(e=>e.hp>0&&(e.warning>0||e.ecologyRush||e.rush)).length<2;
}
function hearthPepperLane(f,origin,angle,blocked){
 const dx=Math.cos(angle),dy=Math.sin(angle);
 let end={...origin};
 // Body collision, sight and end of life share a finite range. Clip at
 // joined seams as well as ordinary cover, even on a diagonal shot.
 for(let i=1;i<=72;i++){
  const next={x:origin.x+dx*i*.05,y:origin.y+dy*i*.05};
  if(blocked(f,next,.035)||hearthCoverStop(f,end,next)<=1)break;
  end=next;
 }
 return {dx,dy,end};
}
function prepareHearthMove(f,e,blocked,c){
 if(e.art16Leader||!['chicken','sporeling','pepper'].includes(e.kind))return;
 const origin={...e.attackOrigin},end={...e.aim};
 const angle=Math.atan2(end.y-origin.y,end.x-origin.x);
 const dx=Math.cos(angle),dy=Math.sin(angle);
 let duration,move,tip;
 if(e.kind==='chicken'){
  // Land just behind the strike disk. The body follows a swept path in
  // the last quarter second of the hop; obstacles cannot be jumped.
  const stop=Math.max(0,ecologyDist(origin,end)-.40);
  let rest={...origin};
  for(let i=1;i<=Math.ceil(stop/.05);i++){
   const t=Math.min(stop,i*.05),p={x:origin.x+dx*t,y:origin.y+dy*t};
   if(blocked(f,p,.18))break;
   rest=p;
  }
  duration=.78;move={kind:'dive',rest,radius:.70};
  tip='主厨：扑啄来了，闪出橙圈！';
 }else if(e.kind==='sporeling'){
  duration=1.28;move={kind:'bloom',radius:.95};
  tip='主厨：紫圈要炸，绕近孢怪！';
 }else{
  const turn=e.pepperSide??(e.patrolSide%2===1?1:-1);
  e.pepperSide=-turn;
  const lanes=[angle,angle+.49*turn].map(a=>hearthPepperLane(f,origin,a,blocked));
  duration=.88;move={kind:'salvo',lanes,radius:.23};
  tip='主厨：火椒双发，侧闪红线！';
 }
 e.warning=e.windupTotal=duration;
 e.ecologyAttack={...move,origin,end,dx,dy};
 if(!c.taught[e.kind]){
  c.taught[e.kind]=true;f.actionMessage=tip;f.actionMessageTTL=duration;
 }
}

function resolveHearthMove(f,e,a,{hurt,nearMiss,opening,burst}){
 const {end,origin,dx,dy,radius,kind}=a;
 const salvo=kind==='salvo',dive=kind==='dive';
 if(salvo){
  for(const lane of a.lanes){
   const length=ecologyDist(origin,lane.end),speed=3.45;
   if(length<.04)continue;
   f.projectiles.push({...origin,vx:lane.dx*speed,vy:lane.dy*speed,ownerX:e.x,ownerY:e.y,ownerId:e.id,
    life:length/speed,source:'pepper',salvoRadius:radius});
  }
 }else burst?.(end,radius,dive?'#ffba61':'#de90ff');
 const wouldHit=p=>{
  if(!salvo)return ecologyDist(end,p)<radius&&ecologyHasSight(f,end,p);
  // For the forked shot, the opening rewards leaving both lanes before
  // release. Actual damage still comes only from a moving pepper shot.
  return a.lanes.some(lane=>{
   const d=(p.x-origin.x)*lane.dx+(p.y-origin.y)*lane.dy;
   const along=Math.max(0,Math.min(d,ecologyDist(origin,lane.end)));
   return Math.hypot(origin.x+along*lane.dx-p.x,origin.y+along*lane.dy-p.y)<radius;
  });
 };
 e.warning=0;e.ecologyAttack=null;e.attackOrigin=null;
 e.cooldown=dive?1.90:salvo?2.65:2.95;
 if(dive){
  e.retreatTime=.45;
  e.lungeFx=.20;
 }else e.hearthSpit={ttl:.26,dx,dy};
 if(wouldHit(f.pos)){
  if(!salvo)hurt(1,dive?'enemy':'spore',e);
 }else{
  if(!salvo)nearMiss?.(end,wouldHit);
  if(f.damageCd<=0&&ecologyDist(f.pos,end)>.30&&!f.finished){
   opening?.(e,{x:dx,y:dy},dive?.85:salvo?1.08:1.15,kind);
  }
 }
}

export function stepEcologyEnemy(f,e,dt,engaged,actions){
 const {blocked,hurt,nearMiss,lockRush,rushImpact}=actions,cadence=f.hearthStep?.cadence;
 if(e.hp<=0){e.ecologyRush=null;e.ecologyAttack=null;e.warning=0;return;}
 const slow=e.slowTime>0?.45:1,d=ecologyDist(e,f.pos);e.engaged=engaged;e.moving=false;
 if(!engaged&&(e.warning>0||e.ecologyRush)){e.warning=0;e.ecologyRush=null;e.ecologyAttack=null;e.attackOrigin=null;e.cooldown=Math.max(.5,e.cooldown);}
 if(e.ecologyRush){
  const end=e.ecologyRush.end,n=ecologyDist(e,end),step=Math.min(n,3.2*slow*dt);
  if(n>.001){const p={x:e.x+(end.x-e.x)/n*step,y:e.y+(end.y-e.y)/n*step};if(!blocked(f,p,.18)){e.face=p.x<e.x?-1:1;e.x=p.x;e.y=p.y;e.moving=true;}else {e.ecologyRush=null;e.ecologyAttack=null;}}
  if(ecologyDist(e,f.pos)<.48&&!f.finished){
   if(rushImpact&&e.ecologyRush)e.ecologyRush.touched=true;
   hurt(1,'enemy',e);
  }
  else if(e.ecologyRush&&!e.ecologyRush.grazed&&nearMiss?.(e,q=>ecologyDist(e,q)<.48))e.ecologyRush.grazed=true;
  if(e.ecologyRush)rushImpact?.(e,n<=step+.02);
  if(n<=step+.02){e.ecologyRush=null;e.ecologyAttack=null;}return;
 }
 if(e.warning>0){
  e.warning=Math.max(0,e.warning-dt);
  const move=e.ecologyAttack;
  if(move?.kind==='dive'&&e.warning<.24){
   const u=1-e.warning/.24;
   e.x=move.origin.x+(move.rest.x-move.origin.x)*u;
   e.y=move.origin.y+(move.rest.y-move.origin.y)*u;
  }
  if(e.warning>0)return;
  if(move?.kind==='dive'||move?.kind==='bloom'||move?.kind==='salvo'){
   resolveHearthMove(f,e,move,actions);return;
  }
  if(e.kind==='boar'&&e.ecologyAttack){e.ecologyRush={end:{...e.ecologyAttack.end}};e.cooldown=2.4;return;}
  const melee=meleeProfile(e.kind),origin=e.attackOrigin||e,aim=e.aim||f.pos;
  const angle=Math.atan2(aim.y-origin.y,aim.x-origin.x);
  if(melee){
   const p={x:e.x+Math.cos(angle)*melee.dash,y:e.y+Math.sin(angle)*melee.dash};if(!blocked(f,p,.18)){e.x=p.x;e.y=p.y;}
   if(ecologyHasSight(f,e,f.pos)){
    if(meleeAttackWouldHit(e,f.pos))hurt(1,'enemy',e);
    else nearMiss?.(e,q=>meleeAttackWouldHit(e,q));
   }
   e.strikeFx={ttl:.28,duration:.28,x:e.x,y:e.y,dx:Math.cos(angle),dy:Math.sin(angle)};e.lungeFx=.28;
   e.cooldown=e.kind==='chicken'?1.7:2.0;if(e.kind==='chicken')e.retreatTime=.65;
  }else if(ecologyHasSight(f,e,aim)){
   const spore=e.kind==='sporeling',gust=e.kind==='gust_moth',speed=spore?2.1:gust?2.15:2.8;
   if(gust){
    // Three parallel crosswind ribbons occupy a lane. The warning commits to
    // an aim point, so stepping outside the band dodges the entire attack.
    for(const offset of [-.36,0,.36])f.projectiles.push({x:e.x-Math.sin(angle)*offset,y:e.y+Math.cos(angle)*offset,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,ownerX:e.x,ownerY:e.y,ownerId:e.id,life:2.3,source:'gust',windSheet:true,side:offset<0?-1:1});
   }else for(const spread of e.art16Leader?[-.27,0,.27]:[0])f.projectiles.push({x:e.x,y:e.y,vx:Math.cos(angle+spread)*speed,vy:Math.sin(angle+spread)*speed,ownerX:e.x,ownerY:e.y,ownerId:e.id,life:3,source:spore?'spore':'pepper'});
   if(f.hearthStep?.borrowRush&&!gust)e.hearthSpit={ttl:.26,dx:Math.cos(angle),dy:Math.sin(angle)};
   e.cooldown=gust?3.3:e.art16Leader?3.2:spore?2.9:2.5;
  }else e.cooldown=.6;
  e.attackOrigin=null;e.ecologyAttack=null;return;
 }
 if(!engaged){
  if(ecologyDist(e,e.home)>1.2){moveEcologyEnemy(f,e,e.home,.78*slow,dt,blocked);return;}
  // Calm short patrol near the real home, with no random draws per frame.
  const t=Math.floor((f.elapsed||0)/3)+(e.patrolSide||0),offsets=[[.7,0],[0,.7],[-.7,0],[0,-.7]],o=offsets[t%4];
  moveEcologyEnemy(f,e,{x:e.home.x+o[0],y:e.home.y+o[1]},.32*slow,dt,blocked);return;
 }
 if(e.retreatTime>0){e.retreatTime=Math.max(0,e.retreatTime-dt);moveEcologyEnemy(f,e,e.home,1.2*slow,dt,blocked);return;}
 const ranged=!meleeProfile(e.kind),spacing=e.kind==='sporeling'?2.0:2.5;
 if(ranged&&d<spacing-.35){
  const dx=(e.x-f.pos.x)/(d||1),dy=(e.y-f.pos.y)/(d||1),target={x:e.x+dx*.6,y:e.y+dy*.6};
  if(!blocked(f,target,.18))moveEcologyEnemy(f,e,target,.65*slow,dt,blocked);
 }else if(d>(ranged?spacing+.35:e.kind==='boar'?1.75:.8))moveEcologyEnemy(f,e,f.pos,(e.kind==='chicken'?.95:e.kind==='boar'?1.05:.68)*slow,dt,blocked);
 if(e.cooldown>0||!ecologyHasSight(f,e,f.pos))return;
 const melee=meleeProfile(e.kind),trigger=e.kind==='boar'?2.15:cadence&&e.kind==='chicken'?1.78:melee?melee.trigger:3.2;
 if(ecologyDist(e,f.pos)>=trigger||cadence&&!hearthCadenceReady(f,cadence))return;
 e.aim={...f.pos};e.attackOrigin={x:e.x,y:e.y};
 e.warning=e.kind==='boar'?(e.art16Leader?1.15:1):melee?melee.windup:e.art16Leader?.95:e.kind==='gust_moth'?.95:e.kind==='sporeling'?.72:.55;e.windupTotal=e.warning;
 e.intentKind=melee?'melee':'ranged';
 if(e.kind==='boar')e.ecologyAttack=lockRush?.(e)??{origin:{...e.attackOrigin},end:ecologyChargeEnd(f,e,e.aim,blocked)};
 if(e.kind==='gust_moth')e.ecologyAttack={kind:'wind_sheet',origin:{...e.attackOrigin},end:{...e.aim}};
 if(e.art16Leader&&(e.kind==='sporeling'||e.kind==='pepper'))e.ecologyAttack={kind:'art16_fan',origin:{...e.attackOrigin},end:{...e.aim}};
 if(cadence){
  prepareHearthMove(f,e,blocked,cadence);
  cadence.lead=e.id;
  cadence.nextAt=f.elapsed+(cadence.firstDay?e.warning+.54:.46);
 }
}
export function drawEcologyWarning(c,e,f=null){
 if(e.hp<=0||!e.ecologyAttack)return;const a=e.ecologyAttack;
 if(a.kind==='salvo'){
  c.save();c.lineCap='round';
  for(const ray of a.lanes){
   c.beginPath();c.moveTo(a.origin.x,a.origin.y);c.lineTo(ray.end.x,ray.end.y);
   c.strokeStyle='#bc30198a';c.lineWidth=a.radius*2;c.stroke();
   c.strokeStyle='#ffb15f';c.lineWidth=.052;c.stroke();
   const u=1-e.warning/e.windupTotal;
   c.beginPath();c.moveTo(a.origin.x,a.origin.y);
   c.lineTo(a.origin.x+(ray.end.x-a.origin.x)*u,a.origin.y+(ray.end.y-a.origin.y)*u);
   c.strokeStyle='#fff9c0';c.lineWidth=.075;c.stroke();
  }
  c.restore();return;
 }
 if(a.kind==='dive'||a.kind==='bloom'){
  c.save();c.lineCap='round';
  const q=1-e.warning/e.windupTotal,spore=a.kind==='bloom';
  c.beginPath();c.arc(a.end.x,a.end.y,a.radius,0,Math.PI*2);
  c.fillStyle=spore?'#974fb659':'#db531b66';c.fill();
  c.strokeStyle=spore?'#f7bfff':'#ff9933';c.lineWidth=.07;c.stroke();
  c.beginPath();c.arc(a.end.x,a.end.y,a.radius-.1,-Math.PI/2,Math.PI*(2*q-.5));
  c.strokeStyle='#ffefa2';c.lineWidth=.065;c.stroke();
  if(spore){
   const p=Math.max(0,1-e.warning/.78),lift=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:Math.sin(p*Math.PI)*.73;
   c.beginPath();c.arc(a.origin.x+(a.end.x-a.origin.x)*p,a.origin.y+(a.end.y-a.origin.y)*p-lift-.38*(1-p),.15,0,Math.PI*2);
   c.fillStyle='#c980ed';c.fill();c.lineWidth=.04;c.strokeStyle='#ffdfef';c.stroke();
  }
  c.restore();return;
 }
 if(a.kind==='art16_fan'){
  const angle=Math.atan2(a.end.y-a.origin.y,a.end.x-a.origin.x);c.save();c.lineCap='round';
  for(const d of [-.27,0,.27]){
   const dx=Math.cos(angle+d)*3.2,dy=Math.sin(angle+d)*3.2;
   const q=Math.min(1,hearthCoverStop(f,a.origin,{x:a.origin.x+dx,y:a.origin.y+dy}));
   c.beginPath();c.moveTo(a.origin.x,a.origin.y);c.lineTo(a.origin.x+dx*q,a.origin.y+dy*q);
   c.strokeStyle='#9149889c';c.lineWidth=.15;c.stroke();c.strokeStyle='#ffdfad';c.lineWidth=.045;c.stroke();
  }
  c.restore();return;
 }
 if(a.kind==='wind_sheet'){
  const angle=Math.atan2(a.end.y-a.origin.y,a.end.x-a.origin.x),dx=Math.cos(angle)*3.4,dy=Math.sin(angle)*3.4,nx=-Math.sin(angle)*.58,ny=Math.cos(angle)*.58;
  c.save();c.beginPath();c.moveTo(a.origin.x+nx,a.origin.y+ny);c.lineTo(a.origin.x+dx+nx,a.origin.y+dy+ny);c.lineTo(a.origin.x+dx-nx,a.origin.y+dy-ny);c.lineTo(a.origin.x-nx,a.origin.y-ny);c.closePath();c.fillStyle='#b6e8f148';c.fill();c.strokeStyle='#e4f7ed';c.lineWidth=.055;c.setLineDash([.18,.12]);c.stroke();c.restore();return;
 }
 const origin=e.ecologyRush&&a.heading?e:a.origin;
 c.save();c.lineCap='round';c.beginPath();c.moveTo(origin.x,origin.y);c.lineTo(a.end.x,a.end.y);
 const dx=a.end.x-origin.x,dy=a.end.y-origin.y,length=Math.hypot(dx,dy);
 const load=Math.max(0,Math.min(1,1-e.warning/(e.windupTotal||1)));
 c.strokeStyle=load>.75?'#cb493885':'#be553b5c';c.lineWidth=.96;c.stroke();c.strokeStyle='#ffdfa9';c.lineWidth=.055;c.stroke();
 if(length>.75){
  c.save();c.translate(origin.x,origin.y);c.rotate(Math.atan2(dy,dx));
  for(let j=0;j<3;j++){
   const x=((load+j/3)%1)*length;
   c.beginPath();c.moveTo(x-.15,-.19);c.lineTo(x,0);c.lineTo(x-.15,.19);c.stroke();
  }
  c.restore();
 }
 c.beginPath();c.arc(a.end.x,a.end.y,.48,0,Math.PI*2);c.lineWidth=.04;c.stroke();c.restore();
}


// ART16: spaced territories, occasional pairs with separate patrol homes,
// and at most one deliberate guard group near an optional combat deposit.
// No new HP/damage or drop multipliers.
export function createArt16EcologyEnemies(f,seed){
 const config=ECOLOGY_ENCOUNTERS[f.biome?.style]||ECOLOGY_ENCOUNTERS.meadow,wave=f.segmentIndex||1,risk=/risk/.test(f.route);
 const mix=[...new Set([...config.mix,...(f.biome?.enemyMix||[])])];
 const count=Math.min(risk?7:4,config.base+(risk?2:0)+(risk&&wave>1?1:!risk&&wave===3?1:0)+(ecologyHash(seed)>>>12)%2);
 const target=f.nodes.find(n=>n.key==='target'),targetPath=target?fieldTilePath(f,f.spawn,{x:target.x+.5,y:target.y+.5},{avoidHazards:true}):[];
 const nodes=f.nodes.map(n=>({...n,x:n.x+.5,y:n.y+.5}));
 const guard=nodes.find(n=>n.type==='danger'||n.type==='combat');
 const available=[];
 for(let y=1;y<f.worldH-1;y++)for(let x=1;x<f.worldW-1;x++){
  const p={x:x+.5,y:y+.5};
  if(ecologyDist(p,f.spawn)<3.4||ecologyDist(p,f.bossSpawn)<2.5)continue;
  if(nodes.some(n=>ecologyDist(n,p)<(n.key==='target'?(risk?2.2:3.9):n.type==='event'?2.4:1.45)))continue;
  if(targetPath.some(q=>ecologyDist(q,p)<(risk?1.5:4.4)))continue;
  if(!fieldTilePath(f,f.spawn,p,{avoidHazards:true}).length)continue;
  available.push(p);
 }
 const enemies=[],anchors=[];
 const jitter=(p,i)=>ecologyHash(seed+Math.floor(p.x)*37819+Math.floor(p.y)*7919+i*104729)/4294967296;
 const offset=(ecologyHash(seed+71)>>>8)%mix.length;
 for(let group=0;enemies.length<count;group++){
  const i=enemies.length,guarding=!!guard&&risk&&group===0;
  const candidates=available.filter(p=>enemies.every(e=>ecologyDist(p,e)>=1.7));
  const distant=candidates.filter(p=>anchors.every(q=>ecologyDist(q,p)>=4.2));
  const guardSites=distant.filter(p=>guarding&&ecologyDist(p,guard)<=2.8);
  const sites=guardSites.length?guardSites:distant.length?distant:candidates;
  if(!sites.length)break;
  const score=p=>jitter(p,group)+(anchors.length?Math.min(7,Math.min(...anchors.map(q=>ecologyDist(p,q))))*.13:0)+(guarding&&guardSites.length?(2.8-ecologyDist(p,guard))*.4:0);
  sites.sort((a,b)=>score(b)-score(a));
  const anchor=sites[0];anchors.push(anchor);
  const add=(p,index)=>{
   const kind=mix[(offset+index)%mix.length],hp=kind==='boar'?4:['chicken','steam_crab'].includes(kind)?3:2;
   enemies.push({id:kind+'-'+index+'-'+wave,kind,x:p.x,y:p.y,hp,maxHp:hp,brainVersion:'0.11-B2',groupId:group,home:{...p},phase:index,
    patrolSide:ecologyHash(seed+index*97)%4,cooldown:1.5+(ecologyHash(seed+index*719)%10)*.12});
  };
  add(anchor,i);
  const paired=risk&&(guarding||ecologyHash(seed+group*513)%3!==0)||!risk&&group===0&&count>=3&&ecologyHash(seed+31)%2===0;
  if(paired&&enemies.length<count){
   const pair=available.filter(p=>ecologyDist(p,anchor)>=1.7&&ecologyDist(p,anchor)<=2.8&&enemies.every(e=>ecologyDist(e,p)>=1.7)&&anchors.slice(0,-1).every(q=>ecologyDist(q,p)>=3.3)&&(!guardSites.length||ecologyDist(p,guard)<=3));
   pair.sort((a,b)=>jitter(b,i+1)-jitter(a,i+1));
   if(pair.length)add(pair[0],i+1);
  }
 }
 if(risk&&wave>=2){const leader=enemies.find(e=>e.kind==='sporeling'||e.kind==='pepper'||e.kind==='boar');if(leader)leader.art16Leader=true;}
 return enemies;
}
