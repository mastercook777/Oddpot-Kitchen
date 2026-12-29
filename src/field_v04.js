import {bindSentry,sentryReach,stepSentry} from './kiln_sentries.js?v=cb3-art37';
import {portStep,portCrew,crossWind,portCrownHit,portGale} from './cloud_voyage.js?v=cb3-cloud02';
import {initializeLandmark,advanceLandmark,strikeLandmark,collideLandmark,landmarkSlows,landmarkIntercept} from './field_landmark.js?v=hl8';
import {beginFieldHit,stepFieldHit,queueFieldImpact} from './field_hit_response_v011h.js?v=0.12.0-alpha.1';
import {createEcologyEnemies,ecologyEngagedEnemies,stepEcologyEnemy} from './field_ecology_v011b2.js?v=hl8';
import {stepMiniBoss,stepBossZones} from './field_bosses_v011g.js?v=hl8';
// v0.4 real-time forest encounter. The underlying kitchen inventory remains
// governed by engine.settleField; this file only mutates the expedition bag.
import {ING} from './data.js?v=0.15.0-alpha.3';
import {steamPulseStats,steamPulseTargets,startSteamMist,steamMistContains,stepSteamMist,STEAM_COMBAT} from './field_steam_v015e.js?v=0.15.0-alpha.5';
import {fieldHarvestTargetSuffix} from './field_target_v012f.js?v=0.13.0-alpha.9';
import {meleeProfile,meleeAttackWouldHit} from './field_combat_feedback_v084.js?v=0.8.4';
import {clamp, rand, settleField,addFieldBag,resolveSpecialFieldEvent,nfBoarSpawn,nfBoarContact,nfBoarRescuePending} from './engine.js?v=cb3-cloud02';
import {hazardPhase,fieldTilePath,hearthCoverStop} from './field_rules_v011a.js?v=hl8';
import {fieldEnemySpawnCandidates} from './field_world_v011b1.js?v=hl8';
import {mazeAction,mazeUse,mazeKill,mazeStep,mazeDefeat,prepareStation} from './kiln_maze.js?v=cb3-art37';
import {stepRuinCourt,stepKilnGuardian,onKilnHit,kilnArmored,riverRuinAction,triggerRiverRuin} from './hearth_ruin.js?v=cb3-art37';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const FORK_FLAME={range:2.7,halfAngle:35*Math.PI/180,damage:2};
export function inForkFlameCone(origin,facing,point,level=1){
 const dx=point.x-origin.x,dy=point.y-origin.y,r=Math.hypot(dx,dy);
 const length=Math.hypot(facing?.x||0,facing?.y||0)||1;
 return r>.08&&r<=FORK_FLAME.range+(level>1?.3:0)&&
  (dx*(facing?.x??0)+dy*(facing?.y??-1))/(r*length)>=Math.cos(FORK_FLAME.halfAngle);
}
export const HARVEST_SECONDS=.82;
const pushMsg=(f,message)=>{f.actionMessage=message;f.actionMessageTTL=2.7;};
export function startActionField(s){
 const f=s.field;if(!f||f.action)return false;
 cancelFieldSkill(f);
 f.action=true;f.pos={...(f.spawn||{x:4.5,y:9.4})};f.x=f.pos.x;f.y=f.pos.y;
 if(['raccoon','boar'].includes(f.companionId)){const offsets=[{x:.8,y:0},{x:-.8,y:0},{x:0,y:-.8},{x:0,y:.8}];const p=offsets.map(d=>({x:f.pos.x+d.x,y:f.pos.y+d.y})).find(p=>!blocked(f,p,nf10CompanionRadius(f.companionId))&&clearLineOfFire(f,f.pos,p))||f.pos;f.companion={id:f.companionId,x:p.x,y:p.y,facing:{x:0,y:-1},cooldown:.4,attackFx:0,moving:false};}
 f.elapsed=0;f.harvestProgress=0;f.harvestNode=null;f.attackCd=0;f.skillCd??=0;f.damageCd=0;f.guardTime??=0;f.shieldCharge??=(f.weapon?.type==='WOK');f.shieldCooldown??=0;f.shieldFlash??=0;f.activeEvent=null;
 f.impactFx=[];f.combatJolt=0;f.skillOrigin=null;f.potBurst=null;f.steamMist=null;f.projectiles=[];f.playerProjectiles=[];f.attackFx=null;f.skillFx=0;f.hurtFx=0;f.hitFlash=0;f.hitShake=0;f.hitDir=null;f.popFx=[];f.facing={x:0,y:-1};f.moving=false;f.actionMessage='移动寻找食材。靠近目标会自动采集。';f.actionMessageTTL=4;
 const profile=f.biome||{},mix=profile.enemyMix||[f.region==='spring'?'pepper':'chicken'];
 if(s.cb3Trial&&profile.hearthCover&&!f.legacyField){
  f.hearthStep={trail:[],readyAt:0,steps:0};
  if(f.region!=='cloud'){
   f.hearthStep.borrowRush=true;
   f.hearthStep.cadence={firstDay:s.day===1&&(s.cycle||1)===1,nextAt:0,taught:{}};
   if(!f.ruin)initializeLandmark(f);
  }
  f.actionMessage='主厨：跟红针，借掩体，擦身回气';f.actionMessageTTL=5;
 }else delete f.hearthStep;
 if(f.voyage){
  f.nodes=f.nodes.map(n=>({...n,x:n.x+.5,y:n.y+.5}));
  portCrew(f);
  return true;
 }
 if(f.ruin){
  // The court provides action-space enemies and a gate instead of a crop.
  if(f.ruin.retried)f.ruin.hint=f.maze?'再战陶兽 · 先冷却，再破壳':f.ruin.version===35?'再战陶兽 · 先月灶，后日灶':'再战陶兽 · 炉鸣时留在绿圈里';
  if(f.maze?.id==='boss'||f.ruin.mazeId)prepareStation(f);
  if(f.ruin.mazeId)bindSentry(f,blocked);
  f.actionMessage='';f.actionMessageTTL=0;
  return true;
 }
 const risk=/risk/.test(f.route),wave=f.segmentIndex||1;
 // Encounter composition, count and spawn rotate with the run seed and zone,
 // but dangerous branches always retain at least one hostile encounter.
 const encounterSeed=(profile.encounterSeed||((s.seed||1)>>>0))+wave*9187;
 const random=i=>(Math.imul(1664525,((encounterSeed+i*7919)>>>0))+1013904223)>>>0;
 const base=profile.enemyCount||1,shift=((random(3)>>>12)%3)-1;
 const count=Math.min(4,Math.max(risk?1:1,base+shift+(risk&&wave>1?1:0)));
 const positions=f.worldVersion==='0.11-B1'?fieldEnemySpawnCandidates(f,encounterSeed,count+4):[
  {x:6.85,y:6.6},{x:2.1,y:3.3},{x:7.1,y:2.9},{x:1.8,y:6.3},
  {x:6.9,y:4.25},{x:2.8,y:7.1},{x:5.8,y:2.4},{x:1.6,y:4.6}
 ];
 f.enemies=[];
 const ecology=f.worldVersion==='0.11-B1'&&!f.legacyField;
 if(ecology){f.encounterVersion='0.11-B2';f.ecologyStats={movingSeconds:0,damageTaken:0,collected:0,discarded:0,carriedIn:Object.values(f.bag||{}).reduce((n,v)=>n+v,0)};f.enemies=createEcologyEnemies(f,encounterSeed);}
 for(let i=0;!ecology&&i<count;i++){
  const pick=mix[((random(i+19)>>>8)+i)%mix.length],kind=pick||'chicken';
  const candidates=positions.slice();
  if(!candidates.length)continue;
  const start=((random(i+47)>>>9)+i)%candidates.length;
  let p=null;
  for(let c=0;c<candidates.length;c++){
   const basePos=candidates[(start+c)%candidates.length];
   const dx=((random(i*13+c+12)>>>13)%5-2)*.07,dy=((random(i*17+c+27)>>>13)%5-2)*.07;
   const candidate={x:basePos.x+dx,y:basePos.y+dy};
   if(blocked(f,candidate,.16)||dist(candidate,f.spawn||{x:4.5,y:9.4})<2.4)continue;
   if(f.enemies.some(e=>dist(e,candidate)<1.1))continue;
   p=candidate;break;
  }
  if(!p){const available=positions.find(q=>!blocked(f,q,.16)&&f.enemies.every(e=>dist(e,q)>1.1));
   if(!available)continue;p={...available};}
  const hp=kind==='boar'?4:kind==='chicken'||kind==='steam_crab'?3:2;
  f.enemies.push({id:kind+'-'+i+'-'+wave,kind,x:p.x,y:p.y,hp,maxHp:hp,
   cooldown:1.55+((random(i+81)>>>8)%10)*.12,phase:i});
 }
 if(f.segmentIndex===3&&f.dangerCommitment&&!f.legacyField){
  const hot=f.region==='spring',cloud=f.region==='cloud',p=f.bossSpawn||{x:4.5,y:1.8};
  f.enemies.push({id:cloud?'gust_king':hot?'ember_king':'spore_king',kind:cloud?'boss_gust':hot?'boss_ember':'boss_spore',
   isBoss:true,x:p.x,y:p.y,hp:10,maxHp:10,cooldown:2.5,
   warning:0,phase:0,slowTime:0,lootDropped:false});
 }
 // NF08: actual trapped actor before the boss fight; contact stays gated on boss death.
 nf08PrepareRescueActor(s);
 // A target is always safely reachable before enemy engagement. Additional
 // meat from a combat-only reward sits near the high-risk side branch.
 f.nodes=f.nodes.map(n=>({...n,x:n.x+.5,y:n.y+.5,type:n.type==='danger'?'combat':n.type}));
 return true;
}
function nf08PrepareRescueActor(s){
 const f=s.field;if(!f?.action||f.nfRescue||f.settled||f.finished||f.region!=='spring'||f.segmentIndex!==3||!nfBoarRescuePending(s))return false;
 const boss=f.enemies.find(e=>e.kind==='boss_ember'&&e.isBoss&&e.hp>0);
 if(boss){const q=[{x:boss.x-1.5,y:boss.y},{x:boss.x+1.5,y:boss.y},{x:boss.x,y:boss.y+1.5},{x:boss.x,y:boss.y-1.5}].find(p=>!blocked(f,p)&&clearLineOfFire(f,boss,p))||{x:boss.x,y:boss.y};f.nfRescue={id:'boar',...q,facing:{x:0,y:1},status:'trapped',moving:false};return true;}
 return false;
}
function nf10CompanionRadius(id){return id==='boar'?.30:.20;}
function blocked(f,p,r=.20){
 // The raised portal on the north edge uses the same solid footing as
 // the station halls. Preserve the arena's clear approach to both plates.
 if(f.ruin?.mazeId||(f.maze?.id==='boss'&&p.y<3)){
  // Match the full stone cell, including diagonals, but let a round body
  // skim a convex corner. Only projectile probes have radius zero.
  if(r>.1)r=Math.max(.34,r);
  if(p.x<r||p.y<r||p.x>f.worldW-r||p.y>f.worldH-r)return true;
  for(const o of f.obstacles){
   const dx=Math.abs(p.x-o.x-.5)-.5,dy=Math.abs(p.y-o.y-.5)-.5;
   if(dx>=r||dy>=r)continue;
   if(dx<0||dy<0||dx*dx+dy*dy<r*r)return true;
  }
  return false;
 }
 return p.x<r||p.y<r||p.x>f.worldW-r||p.y>f.worldH-r||f.obstacles.some(o=>Math.abs(p.x-(o.x+.5))<.40+r&&Math.abs(p.y-(o.y+.5))<.40+r);
}
function moveCook(f,x,y){
 const p=f.pos,n={x:p.x+x,y:p.y+y};
 const k=f.maze?.id==='boss'&&f.ruin.version===35&&f.ruin.room===3?f.enemies.find(e=>e.ruinBoss):null;
 if(k){
  // Let a held direction roll around the guardian, never through it.
  const r=dist(n,k),gap=sentryReach(k);
  if(r<gap){
   const h=Math.atan2(p.y-k.y,p.x-k.x);
   const cross=y*Math.cos(h)-x*Math.sin(h);
   const a=h+Math.sign(cross||1)*Math.max(Math.abs(cross),Math.hypot(x,y)*.68)/gap;
   n.x=k.x+Math.cos(a)*gap;n.y=k.y+Math.sin(a)*gap;
   if(!blocked(f,n))Object.assign(p,n);
   f.x=p.x;f.y=p.y;return;
  }
 }
 if(!blocked(f,{x:n.x,y:p.y}))p.x=n.x;
 if(!blocked(f,{x:p.x,y:n.y}))p.y=n.y;
 f.x=p.x;f.y=p.y;
}
const wokReach=(f,e)=>f.maze?.id==='boss'&&f.ruin.version===35&&e.ruinBoss?1.65:1.25;

export function addBag(f,id,n){return addFieldBag(f,id,n)}
function damageEnemy(s,e,amount=1,kind='wok',origin=s.field.pos){
 const f=s.field;if(!e||e.hp<=0)return false;
 if(e.cloudCrown){
  if(!f.hp||f.settled)return false;
  amount=portCrownHit(f,e,amount);
  if(!amount)return false;
 }
 if(e.ruinBoss&&(kilnArmored(e)||f.hp<=0||f.settled))return false;
 const exploit=f.hearthStep?.borrowRush&&e.stagger?.open&&origin!==f.companion&&origin!==f.nfRescue;
 if(exploit){amount+=e.ruinBoss&&f.ruin.choice==='flame'?2:1;e.stagger.open=false;e.stagger.spark=.28;}
 // A large volley cannot skip the halfway puzzle while a previous echo
 // is still winding up. Finish that telegraph before the protective roar.
 if(e.ruinBoss&&f.ruin.version===35&&e.kilnPhase===1){
  amount=Math.min(amount,e.hp-e.maxHp/2);
  if(amount<=0)return false;
 }
 e.hp=Math.max(0,e.hp-amount);e.hurtFx=.36;
 beginFieldHit(f,e,kind,origin);
 // A regular hit may recoil the model, never move a committed lane off
 // its telegraph. A wok special still interrupts the rush and shoves.
 if(e.cloudCrown||e.sentry&&(e.order||e.drive))e.hitResponse.distance=0;
 if((e.ecologyAttack?.heading||e.ecologyAttack?.radius)&&kind!=='wok_skill')e.hitResponse.distance=0;
 if(exploit){
  f.combatJolt=Math.max(f.combatJolt||0,.09);
  if(f.actionMessage?.endsWith('趁冒星追击')&&!f.enemies.some(o=>o.stagger?.open)){
   pushMsg(f,'冒星追击！额外伤害 +1');f.actionMessageTTL=.88;
  }
  queueFieldImpact(f,{kind:'burst',x:e.x,y:e.y,radius:.62,ttl:.24,duration:.24,color:'#ffcf63'});
 }
 f.popFx??=[];f.popFx.push({x:e.x,y:e.y,text:(exploit?'破绽 -':'-')+amount,ttl:.72,color:exploit?'#ffec87':'#ffeab4',...(exploit?{critical:true}:{})});
 if(e.ruinBoss){onKilnHit(f,e);return true;}
 if(e.hp>0||e.lootDropped)return true;
 e.lootDropped=true;e.deathFx=.45;delete e.stagger;
 e.ecologyAttack=null;e.ecologyRush=null;e.warning=0;
 if(mazeKill(f,e))return true;
 if(e.isBoss){
  e.rush=null;e.bossAttack=null;e.warning=0;
  f.bossZones=(f.bossZones||[]).filter(z=>z.ownerId!==e.id);
  const ingredient=e.kind==='boss_gust'?'gale_core':e.kind==='boss_ember'?'ember_pepper':'mushroom_heart';
  const first=!s.bossCleared?.[e.id];f.bossDefeated=e.id;
  f.nodes.push({key:'boss-reward-'+f.segmentIndex,id:ingredient,n:first?2:1,
   type:'gather',x:e.x,y:e.y,claimed:false});
  if(f.voyage)pushMsg(f,e.cloudCrown?'云灯亮了！拾取风暴晶核，回店报信':'风翼兽退开了 · 拾取风暴晶核后返航');
  else if(nfBoarSpawn(s,e))pushMsg(f,'找到小炭了！靠近与他交谈。');else pushMsg(f,'Mini Boss 被击败！珍贵食材已掉落，靠近拾取再返回饭店。');
 }else{
  const ingredient=f.voyage&&e.kind==='steam_crab'?'storm_egg':e.kind==='gust_moth'?'sky_moss':e.kind==='pepper'?'chili':e.kind==='sporeling'?'mushroom':e.kind==='boar'?'beef':e.kind==='steam_crab'?'potato':'chicken';
  f.nodes.push({key:e.id+'-drop-'+f.segmentIndex,id:ingredient,n:1,
   type:'gather',x:e.x,y:e.y,claimed:false});
  pushMsg(f,'打败食材怪！附近可以采集新食材。');
 }
 return true;
}
function clearLineOfFire(f,a,b){
 if(hearthCoverStop(f,a,b)<=1)return false;
 const d=Math.hypot(a.x-b.x,a.y-b.y);
 for(let t=.20;t<d;t+=.18){
  const q={x:a.x+(b.x-a.x)*t/d,y:a.y+(b.y-a.y)*t/d};
  if(f.obstacles.some(o=>Math.abs(q.x-(o.x+.5))<.43&&Math.abs(q.y-(o.y+.5))<.43))return false;
 }
 return true;
}
// NF04D.1: explicit long-fork chamber, axial thrust, hold and recovery; actual strike is synchronized.
export const NF_BOAR_SWING=Object.freeze({chamber:.20,hit:.36,hold:.46,end:.82});
export function nfBoarThrustPose(time=null){
 const m=NF_BOAR_SWING,t=time==null?null:Math.max(0,Number(time)||0),ease=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q);};
 let extension=.30,phase='carry';
 if(t!==null){
  if(t<m.chamber){phase='chamber';extension=.30*(1-ease(t/m.chamber));}
  else if(t<m.hit){phase='thrust';extension=ease((t-m.chamber)/(m.hit-m.chamber));}
  else if(t<m.hold){phase='hold';extension=1;}
  else if(t<m.end){phase='recover';extension=1-.70*ease((t-m.hold)/(m.end-m.hold));}
 }
 const shift=.17*extension,y=.63+.025*extension;
 return {phase,extension,yaw:.82,lean:t===null?.035:-.08+.25*extension,front:[-.12-.73*shift,y,.14+.68*shift],rear:[.17-.73*shift,y,-.13+.68*shift]};
}
export function nfBoarGait(c){
 const speed=c?.moving?Math.max(0,Number(c.gaitSpeed)||Number(c.speed)||0):0;
 return {phase:Math.max(0,Number(c?.gaitDistance)||0)*Math.PI*2/.60,amplitude:Math.min(1,speed/2.8),speed};
}
// NF04A.1 independent companion behavior; simulation time, not render time.
function nfStepCompanion(s,dt,c=s.field.companion){
 const f=s.field,escort=c?.id==='boar'&&c.status==='escort';if((!escort&&(!['raccoon','boar'].includes(f.companionId)||c?.id!==f.companionId))||f.finished||f.hp<=0)return;
 const fork=!escort&&c.id==='boar',reach=fork?1.5:1.12,motion=fork?NF_BOAR_SWING:{hit:.22,hold:.34,end:.56};
 const hero=f.pos,gap=dist(c,hero),face=(a,b)=>{const d=dist(a,b)||1;return{x:(b.x-a.x)/d,y:(b.y-a.y)/d};};
 c.cooldown=Math.max(0,(c.cooldown||0)-dt);c.attackFx=Math.max(0,(c.attackFx||0)-dt);c.repath=Math.max(0,(c.repath||0)-dt);c.moving=false;if(c.id==='boar')c.gaitSpeed=0;
 const radius=nf10CompanionRadius(c.id),bodyBlocked=p=>blocked(f,p,radius);
 const clearMove=(a,b)=>{const length=dist(a,b);if(bodyBlocked(b))return false;for(let d=.10;d<length;d+=.10)if(bodyBlocked({x:a.x+(b.x-a.x)*d/length,y:a.y+(b.y-a.y)*d/length}))return false;return true;};
 const within=e=>e&&e.hp>0&&!kilnArmored(e)&&dist(hero,e)<=2.8;
 const stop=()=>{c.speed=Math.max(0,(c.speed||0)-12*dt);c.moving=false;};
 if(c.swing){
  const a=c.swing,target=f.enemies.find(e=>e.id===a.id);a.time+=dt;c.attackFx=Math.max(0,motion.end-a.time);stop();
  if(gap>3.3){c.swing=null;c.attackFx=0;c.state='return';}
  else{
   c.state=a.time<motion.hit?'windup':a.time<motion.hold?'strike':'recover';
   if(!a.hit&&a.time>=motion.hit){a.hit=true;if(within(target)&&dist(c,target)<=reach+.13&&clearLineOfFire(f,c,target)){damageEnemy(s,target,1,fork?'fork_thrust':'wok',c);c.hitPulse=.16;}}
   if(a.time>=motion.end){c.swing=null;c.attackFx=0;c.state='guard';}
   return;
  }
 }
 c.hitPulse=Math.max(0,(c.hitPulse||0)-dt);
 const target=!escort&&gap<=3.1?f.enemies.filter(within).filter(e=>clearLineOfFire(f,c,e)).sort((a,b)=>dist(c,a)-dist(c,b)||String(a.id).localeCompare(String(b.id)))[0]:null;
 let goal=null,state='follow';
 if(target&&dist(c,target)<=reach&&c.cooldown<=0){c.facing=face(c,target);c.swing={id:target.id,time:0,hit:false};c.attackFx=motion.end;c.cooldown=fork?1.6:1.35;c.state='windup';stop();return;}
 if(target&&dist(c,target)>reach-.07&&c.cooldown<.35){const v=face(target,c);goal={x:target.x+v.x*(fork?1.18:.85),y:target.y+v.y*(fork?1.18:.85)};state='engage';if(bodyBlocked(goal))goal=null;}
 if(!goal){
  const h=f.facing||{x:0,y:-1};c.followHeading??={...h};if(f.moving){const k=Math.min(1,dt*6);c.followHeading.x+=(h.x-c.followHeading.x)*k;c.followHeading.y+=(h.y-c.followHeading.y)*k;}
  const len=Math.hypot(c.followHeading.x,c.followHeading.y)||1,dx=c.followHeading.x/len,dy=c.followHeading.y/len;
  const offsets=[{x:-dx*.86-dy*.75,y:-dy*.86+dx*.75},{x:-dx*.86+dy*.75,y:-dy*.86-dx*.75},{x:-dx*.92,y:-dy*.92}];
  if(escort&&f.companion)offsets.reverse();
  goal=offsets.map(v=>({x:hero.x+v.x,y:hero.y+v.y})).find(p=>!bodyBlocked(p)&&clearMove(hero,p))||hero;
  if(gap>2.65||!clearMove(c,hero)){state='return';if(!clearMove(c,goal))goal=hero;c.idleGoal=null;}
  else if(!escort&&!f.moving&&gap<1.65){
   c.idleClock=(c.idleClock??1.2)-dt;
   if(c.idleGoal&&dist(c,c.idleGoal)<.13){c.idleGoal=null;c.idleClock=1.4;}
   if(c.idleClock<=0&&!c.idleGoal){c.idleTurn=(c.idleTurn||0)+1;const a=c.idleTurn*2.399;const p={x:hero.x+Math.cos(a)*1.03,y:hero.y+Math.sin(a)*1.03};if(clearMove(hero,p)&&clearMove(c,p))c.idleGoal=p;else c.idleClock=.8;}
   if(c.idleGoal&&dist(hero,c.idleGoal)<=1.6){goal=c.idleGoal;state='explore';}else{c.idleGoal=null;state='idle';stop();c.state=state;return;}
  }else{c.idleGoal=null;c.idleClock=1.2;}
 }
 c.state=state;
 if(!clearMove(c,goal)){
  if(!c.waypoint||c.repath<=0||!clearMove(c,c.waypoint)||dist(c,c.waypoint)<.12){const path=fieldTilePath(f,c,goal);c.waypoint=path.slice().reverse().find(p=>dist(c,p)>.12&&clearMove(c,p))||null;c.repath=.24;}
  if(!c.waypoint){stop();return;}goal=c.waypoint;
 }else c.waypoint=null;
 const d=dist(c,goal),dead=state==='follow'?(c.speed>.25?.18:.34):.10;
 if(d<=dead){stop();return;}
 const v=face(c,goal),max=state==='return'?3.65:state==='explore'?1.25:state==='engage'?3.1:3.05;
 const desired=Math.min(max,Math.max(.35,(d-dead)*5));c.speed=(c.speed||0)+(desired-(c.speed||0))*Math.min(1,dt*9);
 const step=Math.min(d-dead,c.speed*dt),before={x:c.x,y:c.y};
 const px={x:c.x+v.x*step,y:c.y};if(!bodyBlocked(px))c.x=px.x;
 const py={x:c.x,y:c.y+v.y*step};if(!bodyBlocked(py))c.y=py.y;
 const travelled=dist(before,c);c.moving=travelled>.001;if(c.moving){c.facing=face(before,c);if(c.id==='boar'){c.gaitDistance=(Number(c.gaitDistance)||0)+travelled;c.gaitSpeed=travelled/Math.max(.001,dt);}}
}
function potLaunch(f,target,damage=1,radius=.65,slow=0){
 f.playerProjectiles??=[];
 f.playerProjectiles.push({x:f.pos.x,y:f.pos.y,fromX:f.pos.x,fromY:f.pos.y,
  targetX:target.x,targetY:target.y,time:0,duration:f.weapon?.level>1?.30:.38,damage,radius,slow,empowered:damage>1,level:f.weapon?.level||1});
}
function advancePlayerProjectiles(s,dt){
 const f=s.field;
 for(const p of f.playerProjectiles||[]){
  p.time+=dt;const factor=Math.min(1,p.time/p.duration);
  p.x=p.fromX+(p.targetX-p.fromX)*factor;p.y=p.fromY+(p.targetY-p.fromY)*factor;
  if(factor<1||p.hit)continue;
  p.hit=true;
  for(const e of f.enemies||[]){
   if(e.hp>0&&dist({x:p.targetX,y:p.targetY},e)<=p.radius&&clearLineOfFire(f,{x:p.targetX,y:p.targetY},e)){
    damageEnemy(s,e,p.damage,p.empowered?'pot_skill':'pot',{x:p.targetX,y:p.targetY,dx:p.targetX-p.fromX,dy:p.targetY-p.fromY});if(p.slow>0)e.slowTime=Math.max(e.slowTime||0,p.slow);
   }
  }
  queueFieldImpact(f,{kind:'burst',x:p.targetX,y:p.targetY,radius:p.radius,strong:!!p.empowered,ttl:p.empowered?.48:.34,duration:p.empowered?.48:.34});
 }
 f.playerProjectiles=(f.playerProjectiles||[]).filter(p=>!p.hit);
}
// A locked ground eruption is not a projectile. It uses the old empowered
// bomb's travel delay, radius, damage and cover rules; normal shots are unchanged.
export function advancePotBurst(s,dt){
 const f=s.field,b=f.potBurst;if(!b)return false;
 b.time+=dt;if(b.time+1e-8<b.delay)return false;
 f.potBurst=null;
 for(const e of f.enemies||[]){
  if(e.hp>0&&dist(b,e)<=b.radius&&clearLineOfFire(f,b,e)){
   damageEnemy(s,e,2,'pot_skill',b);e.slowTime=Math.max(e.slowTime||0,.8);
  }
 }
 queueFieldImpact(f,{kind:'burst',x:b.x,y:b.y,radius:b.radius,strong:true,ttl:.48,duration:.48});
 strikeLandmark(f,b,'POT',(_,d)=>d<=b.radius,clearLineOfFire);
 return true;
}
const WOK_SHIELD_RECHARGE=8;
function shieldAttackIsFrontal(f,attacker){
 if(!attacker||!Number.isFinite(attacker.x)||!Number.isFinite(attacker.y))return false;
 const aim=f.facing||{x:0,y:-1},norm=Math.hypot(aim.x,aim.y)||1;
 const dx=attacker.x-f.pos.x,dy=attacker.y-f.pos.y,dist=Math.hypot(dx,dy)||1;
 return (aim.x*dx+aim.y*dy)/(norm*dist)>=Math.cos(Math.PI*2/5);
}
function hurt(s,amount=1,source='enemy',attacker=null){
 const f=s.field;if(f.damageCd>0)return false;
 // A WOK shield deflects ONE attack coming from the front once recharged;
 // active parry is deliberately a separate short timing window.
 const isAttack=['enemy','pepper','spore'].includes(source);
 if(f.weapon?.type==='WOK'&&isAttack&&shieldAttackIsFrontal(f,attacker)){
  const parry=f.guardTime>0,passive=!!f.shieldCharge;
  if(parry||passive){
   if(parry)f.guardTime=0;
   else {f.shieldCharge=false;f.shieldCooldown=WOK_SHIELD_RECHARGE;}
   f.shieldFlash=.55;f.damageCd=.38;
   if(f.hearthStep){
    const dx=attacker.x-f.pos.x,dy=attacker.y-f.pos.y,d=Math.hypot(dx,dy)||1;
    queueFieldImpact(f,{kind:'parry',x:f.pos.x,y:f.pos.y,dx:dx/d,dy:dy/d,strong:parry,ttl:.34,duration:.34});
   }
   f.popFx??=[];f.popFx.push({x:f.pos.x,y:f.pos.y-.2,text:parry?'完美格挡!':'盾牌挡住!',ttl:.82,color:'#faffb8'});
   pushMsg(f,parry?'🛡️ 旋风斩格挡成功！':'🛡️ 锅盖自动抵挡！8 秒后恢复防护。');
   return true;
  }
 }
 const b=f.bento;
 let protectedHit=false;
 if(b&&!b.used){
  const enemyShield=b.kind==='first_enemy_hit'&&(source==='enemy'||(b.enhanced&&source==='pepper')||
   (source==='gust'&&f.voyage&&b.recipeId==='cloud_rice_chicken'));
  const springShield=b.kind==='spring_shield'&&(source==='vent'||(b.enhanced&&source==='pepper'));
  const sporeShield=b.kind==='spore_shield'&&(source==='spore'||(b.enhanced&&source==='enemy'));
  if(enemyShield||springShield||sporeShield){amount=Math.max(0,amount-1);b.used=true;protectedHit=true}
 }
 // Damage feedback is based on the real HP event, never an unrelated
 // animation timer. A bento absorption is a distinct softer visual cue.
 if(f.ruin?.version===35&&f.ruin.reserve&&amount>0){
  amount--;f.damageCd=1.15;
  f.popFx??=[];f.popFx.push({x:f.pos.x,y:f.pos.y-.36,text:(f.ruin.reserve==='dew'?'山泉':'月火')+'护身 +1',ttl:1.05,color:'#aefade'});
  delete f.ruin.reserve;
  if(!amount)return true;
 }
 const hpBefore=f.hp;
 f.hp=Math.max(0,f.hp-amount);if(f.ecologyStats)f.ecologyStats.damageTaken+=hpBefore-f.hp;f.damageCd=1.15;f.hurtFx=amount>0?.62:.30;
 f.hitFlash=amount>0?.52:.22;f.hitShake=amount>0?.24:0;
 const from=attacker&&Number.isFinite(attacker.x)&&Number.isFinite(attacker.y)?attacker:null;
 const nx=from?f.pos.x-from.x:0,ny=from?f.pos.y-from.y:-1;
 const length=Math.hypot(nx,ny)||1;f.hitDir={x:nx/length,y:ny/length};
 if(amount>0){
  // Short knockback is meaningful but can't teleport through rocks or leave map.
  const recoil={x:f.pos.x+f.hitDir.x*.23,y:f.pos.y+f.hitDir.y*.23};
  if(!blocked(f,recoil,.19)){f.pos.x=recoil.x;f.pos.y=recoil.y;f.x=recoil.x;f.y=recoil.y;}
  f.popFx??=[];
  f.popFx.push({x:f.pos.x,y:f.pos.y-.10,text:'♥ -'+(hpBefore-f.hp),ttl:.82,color:'#ffd0bc'});
 }
 pushMsg(f,protectedHit?'🍱 便当生效！这一次抵御了 1 点伤害。':`受伤 -${amount}，可随时撤离保住收获。`);
 if(f.hp===0&&!mazeDefeat(f)){f.finished=true;settleField(s,'faint')}return true;
}
function gather(f,n){
 let gained=addBag(f,n.id,n.n);
 if(!gained){pushMsg(f,'背包或同类堆叠已满：可在背包中丢弃材料');return false}
 const b=f.bento;
 let bonus=0;
 if(b&&!b.used){
  const mushroom=b.kind==='mushroom_gather'&&(n.id==='mushroom'||(b.enhanced&&n.id==='potato'));
  const plant=b.kind==='first_plant_gather'&&(['cabbage','onion'].includes(n.id)||(b.enhanced&&n.id==='potato'));
  if(mushroom||plant){bonus=addBag(f,n.id,1);if(bonus)b.used=true}
 }
 gained+=bonus;n.claimed=true;f.popFx??=[];
 f.popFx.push({x:n.x,y:n.y,text:'+'+gained,ttl:.76,color:'#ffe8a3'});
 pushMsg(f,(bonus?'🍱 便当采集加成！':'')+'采到 '+ING[n.id].name+' ×'+gained+fieldHarvestTargetSuffix(f,n,{action:true}));
 return true;
}
// A press belongs to one live field object and never travels through a save.
// The cooldown still runs on simulation time. Neither a UI timer nor another
// press is allowed to advance it, extend the input window or stack casts.
const fieldSkillPresses=new WeakMap();
const FIELD_SKILL_BUFFER=.18;
function canFieldCast(f){
 return !!f?.action&&!f.finished&&!f.settled&&!f.activeEvent&&f.segmentStatus!=='choice'&&f.nfRescue?.status!=='talking';
}
export function cancelFieldSkill(f){fieldSkillPresses.delete(f);}
// Preview and release both choose the same nearest unobstructed ground
// target. Ties keep encounter order. A queued cast does not reserve a foe.
export function fieldPotTarget(f){
 if(f?.weapon?.type!=='POT'||f.skillCd>0||!canFieldCast(f))return null;
 let nearest=null,range=3.9;
 for(const e of f.enemies||[]){
  if(!(e.hp>0)||kilnArmored(e))continue;
  const d=dist(f.pos,e);
  if(!(d<=range)||(nearest&&d===range)||!clearLineOfFire(f,f.pos,e))continue;
  nearest=e;range=d;
 }
 return nearest;
}
export function fieldSkillState(s){
 const f=s.field;
 if(s.phase!=='field'||!canFieldCast(f)||f.ruin?.passed||f.ruin?.defeated)return 'locked';
 // The lid still works as a parry. Other skills would just spend their
 // cooldown on the invulnerable shell, so keep them for the opening.
 if(f.ruin&&f.weapon?.type!=='WOK'&&f.enemies.some(kilnArmored))return 'locked';
 if(!(f.skillCd>0))return 'ready';
 if(!s.cb3Trial||f.region==='cloud'||f.skillCd>FIELD_SKILL_BUFFER)return 'cooldown';
 return fieldSkillPresses.has(f)?'queued':'window';
}
export function requestFieldSkill(s){
 const f=s.field,state=fieldSkillState(s);
 if(state==='ready')return useFieldSkill(s);
 if(state!=='window')return false;
 fieldSkillPresses.set(f,{segment:f.segmentIndex,weapon:f.weapon?.type,at:f.elapsed});
 return true;
}
function consumeFieldSkill(s){
 const f=s.field,queued=fieldSkillPresses.get(f);
 if(!queued)return;
 if(!canFieldCast(f)||queued.segment!==f.segmentIndex||queued.weapon!==f.weapon?.type||
  f.elapsed<queued.at||f.elapsed-queued.at>FIELD_SKILL_BUFFER+.061){
  cancelFieldSkill(f);return;
 }
 if(f.skillCd>0)return;
 cancelFieldSkill(f);
 // Target, line of sight, origin and facing are rechecked at dispatch.
 useFieldSkill(s);
}
// Rhythm belongs to the equipped cookware: the new effects attach to an
// accepted skill, never to a press that lacked a target or was on cooldown.
function kilnUtensils(f){
 if(!f.ruin?.mazeId)return true;
 const {sun,moon}=f.maze.flags;
 if(!sun&&!moon)return true;
 let interrupted=false,cooled=false;
 if(moon)f.projectiles=f.projectiles.filter(p=>{
  if(dist(f.pos,p)>2.6)return true;
  queueFieldImpact(f,{x:p.x,y:p.y,kind:'bloom',radius:.38,ttl:.35,duration:.35,color:'#7efbff'});
  cooled=true;return false;
 });
 for(const e of f.enemies){
  if(e.hp<=0||dist(f.pos,e)>2.6||!clearLineOfFire(f,f.pos,e))continue;
  if(moon){e.slowTime=Math.max(e.slowTime||0,2.2);cooled=true;}
  if(sun&&dist(f.pos,e)<=1.95){
   e.rush=null;e.bossAttack=null;
   stunHearthEnemy(e,{dx:0,dy:-1},e.isBoss?.82:1.15);
   interrupted=true;
  }
 }
 if(interrupted||cooled){
  const text=interrupted&&cooled?'日月合击':interrupted?'锤震':'月露';
  f.popFx.push({x:f.pos.x,y:f.pos.y-.48,text,ttl:.85,color:cooled?'#99fdff':'#ffdc7e'});
  queueFieldImpact(f,{...f.pos,kind:'burst',radius:interrupted?.92:1.15,ttl:.28,duration:.28,color:cooled?'#77ecfa':'#ffbd57'});
 }
 return true;
}
export function useFieldSkill(s){
 const f=s.field;if(s.phase!=='field'||!f?.action||f.skillCd>0||f.finished||f.ruin?.passed||f.ruin?.defeated||f.segmentStatus==='choice'||f.activeEvent)return false;
 if(f.ruin&&f.weapon?.type!=='WOK'&&f.enemies.some(kilnArmored))return false;
 cancelFieldSkill(f);
 if(f.weapon?.type==='STEAM'){
  startSteamMist(f);
  f.skillCd=6.5;f.skillFx=.58;
  f.skillOrigin={x:f.steamMist.x,y:f.steamMist.y,type:'STEAM',duration:.58};
  pushMsg(f,'☁️ 凝雾结界！在当前位置留下减速雾域，持续 '+f.steamMist.duration+' 秒。');
  strikeLandmark(f,f.steamMist,'STEAM',(_,d)=>d<=f.steamMist.radius,clearLineOfFire,
   '☁️ 凝雾结界减速 '+f.steamMist.duration+' 秒');
  return kilnUtensils(f);
 }
 if(f.weapon?.type==='GRILL'){
  const length=Math.hypot(f.facing?.x||0,f.facing?.y||0)||1;
  const facing={x:(f.facing?.x||0)/length,y:(f.facing?.y??-1)/length};
  const hits=f.enemies.filter(e=>e.hp>0&&inForkFlameCone(f.pos,facing,e,f.weapon?.level)&&clearLineOfFire(f,f.pos,e));
  for(const e of hits)damageEnemy(s,e,FORK_FLAME.damage,'fork_flame');
  f.skillCd=6.5;f.skillFx=.85;f.skillOrigin={...f.pos,type:'GRILL',duration:.85,dx:facing.x,dy:facing.y,level:f.weapon?.level||1};
  f.attackFx={ttl:.38,duration:.38,dx:facing.x,dy:facing.y,forkFlame:true,x:f.pos.x,y:f.pos.y};
  pushMsg(f,'🔥 烤叉喷焰！扇区命中 '+hits.length+' 个敌人。');
  strikeLandmark(f,f.pos,'GRILL',p=>inForkFlameCone(f.pos,facing,p,f.weapon.level),clearLineOfFire,
   '🔥 烤叉喷焰命中 '+hits.length+' 敌');
  return kilnUtensils(f);
 }
 if(f.weapon?.type==='POT'){
  const target=fieldPotTarget(f);
  if(!target){pushMsg(f,s.cb3Trial&&f.region!=='cloud'?'靠近敌人，绕开掩体。金圈亮起就能投！':'沸汤爆裂：附近没有可瞄准的敌人。');return false;}
  const delay=f.weapon?.level>1?.30:.38,radius=f.weapon?.level>1?1.25:1.1,duration=delay+.48;
  const d=dist(f.pos,target)||1;f.facing={x:(target.x-f.pos.x)/d,y:(target.y-f.pos.y)/d};
  f.potBurst={x:target.x,y:target.y,time:0,delay,radius,dx:f.facing.x,dy:f.facing.y};
  f.skillCd=6.5;f.skillFx=duration;f.skillOrigin={x:target.x,y:target.y,type:'POT',duration,delay,radius,casterX:f.pos.x,casterY:f.pos.y,dx:f.facing.x,dy:f.facing.y};
  pushMsg(f,'🍲 沸汤爆裂！锁定地面，喷发高压蒸汽。');return kilnUtensils(f);
 }
 f.skillCd=6.5;f.skillFx=.48;f.skillOrigin={...f.pos,type:'WOK',duration:.48,dx:f.facing?.x??0,dy:f.facing?.y??-1,radius:1.85};f.guardTime=f.weapon?.level>1?.70:.45;
 let hits=0;
 for(const e of f.enemies){
  if(e.hp<=0||dist(f.pos,e)>1.85||!clearLineOfFire(f,f.pos,e))continue;
  if(!damageEnemy(s,e,2,'wok_skill'))continue;
  if(!e.isBoss){
   e.warning=0;e.ecologyAttack=null;e.ecologyRush=null;e.attackOrigin=null;e.cooldown=Math.max(.6,e.cooldown||0);
  }
  hits++;
 }
 pushMsg(f,hits?(f.ruin?.room===3?'旋风斩命中陶兽！':'🌀 旋风斩！击退 '+hits+' 个敌人'):'🌀 旋风斩！短暂防御迎面攻击。');
 strikeLandmark(f,f.pos,'WOK',(_,d)=>d<=f.skillOrigin.radius,clearLineOfFire,
  hits?'🌀 旋风斩击退 '+hits+' 敌':'🌀 旋风斩守住正面');
 return kilnUtensils(f);
}
export function resolveFieldEvent(s,choice){const f=s.field;if(f?.nodes?.some(n=>n.key===f.activeEvent&&['merchant','traveler','ecology'].includes(n.kind)))return resolveSpecialFieldEvent(s,choice);if(!f?.action||!f.activeEvent||f.finished)return false;const n=f.nodes.find(n=>n.key===f.activeEvent);if(!n||n.claimed)return false;let label='';if(choice==='trade'){
 if(!f.bag.mushroom){pushMsg(f,'没有采到蘑菇，无法交换');return false}
 f.bag.mushroom--;if(!f.bag.mushroom)delete f.bag.mushroom;
 const n=addBag(f,'chili',1);if(n===0){f.bag.mushroom=(f.bag.mushroom||0)+1;pushMsg(f,'背包没有火椒位置');return false}label='向游商用 1 份蘑菇换到火椒 ×1';
}else if(choice==='forage'){
 if(f.hp<=1){pushMsg(f,'生命不足，不能调查危险草丛');return false}
 f.hp--;const gained=addBag(f,n.id,2);label=`冒险深入草丛，损失 1 生命，取得 ${ING[n.id].name} ×${gained}`;
}else if(choice==='leave'){label='你绕开了可疑的料理笔记，保持安全';}
 else return false;
 n.claimed=true;f.activeEvent=null;pushMsg(f,label);return true;
}
// A player must physically move out of a real hit in the last 200 ms.
// No invulnerability, auto-dash, extra damage, or reward for sitting near
// a warning. Store a small trace at simulation cadence, never wall time.
function traceHearthStep(f,before,dt){
 const h=f.hearthStep;
 if(!h||!dt)return;
 const trail=h.trail;
 if(f.damageCd>0)trail.length=0;
 while(trail.length&&f.elapsed-trail[0].t>.2)trail.shift();
 if(h.fx&&(h.fx.ttl-=dt)<=0)delete h.fx;
 const moved=dist(before,f.pos);
 f.moving=moved>.00001;
 h.steps+=moved;
 if(f.moving){
  h.moveX=(f.pos.x-before.x)/moved;h.moveY=(f.pos.y-before.y)/moved;
 }
 if(!f.moving||f.damageCd>0||h.readyAt>f.elapsed)return;
 if(!trail.length||f.elapsed-dt-trail.at(-1).t>=.025)trail.push({...before,t:f.elapsed-dt});
}
function offerHearthStep(f,source,wouldHit){
 const h=f.hearthStep;
 if(!h||h.pending||h.readyAt>f.elapsed||f.damageCd>0||f.finished||!h.trail.length)return false;
 const last=h.trail.find(q=>dist(q,f.pos)>.09&&wouldHit(q)&&clearLineOfFire(f,source,q));
 if(!last||!clearLineOfFire(f,source,f.pos))return false;
 h.pending={x:last.x,y:last.y};
 return true;
}
// A committed bull runs past the position it saw, so the player can leave
// a rock or a second animal in the lane. Use the normal body radius; map
// edges and empty lane endpoints do not count as physical cover.
function lockHearthRush(f,e){
 const origin={...e.attackOrigin},dx=e.aim.x-origin.x,dy=e.aim.y-origin.y,length=Math.hypot(dx,dy);
 if(length<.001)return null;
 const attack={origin,end:{...origin},heading:{x:dx/length,y:dy/length}};
 // A sporeling backs away to about 1.65 cells. Include the length of
 // that retreat, less the two actors' footprints, before locking aim.
 const distance=e.art16Leader?3.42:3.06,steps=Math.ceil(distance/.06);
 for(let i=1;i<=steps;i++){
  const travel=distance*i/steps;
  const p={x:origin.x+attack.heading.x*travel,y:origin.y+attack.heading.y*travel};
  if(blocked(f,p,.18)){
   attack.wall=p.x>=.18&&p.y>=.18&&p.x<=f.worldW-.18&&p.y<=f.worldH-.18;
   if(attack.wall&&f.hearthStep.landmark?.phase==='ready')attack.wallPoint=p;
   break;
  }
  attack.end=p;
 }
 if(!f.hearthStep.warned){
  f.hearthStep.warned=true;
  pushMsg(f,'侧身闪！让牛撞树或撞怪');
  f.actionMessageTTL=e.warning+dist(attack.origin,attack.end)/3.2;
 }
 return attack;
}

function stunHearthEnemy(e,heading,duration=1.35){
 if(e.sentry){e.order=null;e.drive=null;e.strike=null;}
 e.stagger={...heading,duration,ttl:duration,open:true};
 e.warning=0;e.ecologyRush=null;e.ecologyAttack=null;e.attackOrigin=null;e.strikeFx=null;
 e.moving=false;delete e.hearthSpit;e.cooldown=Math.max(e.cooldown||0,duration+.35);
}
function hearthOpening(f,e,heading,duration,move){
 stunHearthEnemy(e,heading,duration);
 e.stagger.move=move;
 if(f.hearthStep.cadence.firstDay){
  f.hearthStep.cadence.nextAt=Math.max(f.hearthStep.cadence.nextAt,f.elapsed+.42);
 }
 const cue=move==='dive'?'扑空！':move==='bloom'?'孢雾散了！':'火椒换气！';
 pushMsg(f,cue+'趁冒星追击');
 f.actionMessageTTL=duration;
}
function rushHearthImpact(f,e,atEnd){
 const a=e.ecologyAttack,run=e.ecologyRush;
 if(!a?.heading||run.touched||f.finished||dist(e,a.origin)<.42)return;
 // Only the first actual body in the path intercepts the charge. A boss
 // cannot be interrupted, and another bull cannot chain new stuns.
 const {x,y}=a.heading;
 const other=f.enemies.find(o=>o!==e&&o.hp>0&&!o.isBoss&&o.kind!=='boar'&&
  o.brainVersion==='0.11-B2'&&!o.stagger&&(o.x-e.x)*x+(o.y-e.y)*y>=0&&
  dist(e,o)<.72&&clearLineOfFire(f,e,o));
 if(!other&&!(atEnd&&a.wall))return;
 if(!other)collideLandmark(f,a.wallPoint,e);
 stunHearthEnemy(e,a.heading);
 if(other)stunHearthEnemy(other,{x:-x,y:-y});
 const stamp={x:e.x+x*.26,y:e.y+y*.26,dx:-x,dy:-y};
 queueFieldImpact(f,{...stamp,kind:'contact',strong:true,ttl:.32,duration:.32,color:'#ffca5b'});
 f.combatJolt=Math.max(f.combatJolt||0,.09);
 pushMsg(f,other?'撞成一团！趁冒星追击':'撞晕了！趁冒星追击');
 f.actionMessageTTL=e.stagger.duration;
}

function resolveHearthStep(f){
 const h=f.hearthStep;
 if(!h?.pending)return;
 const q=h.pending;delete h.pending;
 // One resolution after *all* hits this frame, including multi-shot fans.
 if(f.damageCd>0||f.finished)return;
 const d=dist(f.pos,q)||1;
 h.fx={x:f.pos.x,y:f.pos.y,dx:(f.pos.x-q.x)/d,dy:(f.pos.y-q.y)/d,ttl:.4,duration:.4};
 h.readyAt=f.elapsed+1.4;h.trail.length=0;
 const refund=Math.min(1,f.skillCd);
 f.skillCd-=refund;
 if(h.borrowRush)f.attackCd=Math.min(f.attackCd,.12);
 const text=!refund?(h.borrowRush?'擦身 · 快攻':'擦身！'):!f.skillCd?'擦身 · 技能就绪':'擦身 · 回气 1 秒';
 f.popFx.push({x:f.pos.x,y:f.pos.y-.49,text,ttl:.88,color:'#aeffdf'});
}
function stepHostileShots(s,dt){
 const f=s.field;
 for(const p of f.projectiles){
  const before={x:p.x,y:p.y};
  const travel=p.salvoRadius?Math.min(p.life,dt):dt;
  p.x+=p.vx*travel;p.y+=p.vy*travel;p.life-=dt;
  const stop=hearthCoverStop(f,before,p);
  const intercept=landmarkIntercept(f,p,before,stop);
  if(intercept){
   p.life=0;
   queueFieldImpact(f,{...intercept,kind:'contact',dx:0,dy:0,color:'#ffdb89',ttl:.23,duration:.23});
   continue;
  }
  if(stop<=1){
   queueFieldImpact(f,{kind:'contact',x:before.x+p.vx*travel*stop,y:before.y+p.vy*travel*stop,
    dx:0,dy:0,color:'#fff0cb',ttl:.15,duration:.15});
   p.life=0;continue;
  }
  const radius=p.salvoRadius??(p.windSheet?.38:.28);
  if(dist(f.pos,p)<radius){
   p.life=0;hurt(s,1,p.source||'pepper',{x:p.ownerX??p.x,y:p.ownerY??p.y});
   if(p.windSheet){
    const speed=Math.hypot(p.vx,p.vy)||1,next={x:f.pos.x-p.vy/speed*.26*(p.side||1),y:f.pos.y+p.vx/speed*.26*(p.side||1)};
    if(!blocked(f,next,.18)){f.pos=next;f.x=next.x;f.y=next.y;}
   }
  }else if(f.hearthStep&&!p.grazed&&p.life>0&&!blocked(f,p,0)){
   // Only count a shot as it passes, not while the player retreats in
   // front of it. Test the old location against the same collision disc.
   const passed=(p.x-f.pos.x)*p.vx+(p.y-f.pos.y)*p.vy>=0;
   if(passed&&offerHearthStep(f,p,q=>dist(q,p)<radius))p.grazed=true;
  }
 }
 f.projectiles=f.projectiles.filter(p=>p.life>0&&!blocked(f,p,0));
}
// Once the arena is safe the cook puts down the weapon and comes around
// the keeper's flank. Stay on the empty central dais, clear of both stoves.
// Waypoints live with the room so a reload cannot restart this short approach.
function approachBowl(f,dt){
 const e=f.enemies.find(e=>e.ruinBoss);
 if(!e)return;
 const r=f.ruin,p=f.pos;
 if(!r.approach){
  const side=p.x>e.x?1:-1;
  r.approach=[];
  if(p.y<e.y+.6){
   if(p.y<e.y-.55&&Math.abs(p.x-e.x)<1.1)r.approach.push({x:e.x+side*1.34,y:e.y-.52});
   r.approach.push({x:e.x+side*1.44,y:e.y+.48});
  }
  r.approach.push({x:e.x+side*1.31,y:e.y+1.46});
  f.skillFx=0;f.attackFx=null;
 }
 const aim=r.approach[0]||e,d=Math.max(.001,dist(p,aim));
 f.moving=!!r.approach.length;
 f.facing={x:(aim.x-p.x)/d,y:(aim.y-p.y)/d};
 if(!f.moving)return;
 const stride=Math.min(d,dt*2.6);
 f.x=p.x+=f.facing.x*stride;f.y=p.y+=f.facing.y*stride;
 if(d-stride<.015)r.approach.shift();
}
function pauseRuinAtGate(f){
 if(f.ruin.notified)return null;
 f.ruin.notified=true;f.moving=false;
 f.playerProjectiles=[];f.potBurst=null;f.harvestProgress=0;f.harvestNode=null;
 f.guardTime=0;f.actionMessageTTL=0;
 cancelFieldSkill(f);
 if(f.hearthStep)f.hearthStep.wind=0;
 if(f.companion)Object.assign(f.companion,{moving:false,swing:null,attackFx:0,speed:0});
 return 'harvest';
}
export function ruinAction(f){return f?.ruin?.mazeId?mazeAction(f):riverRuinAction(f);}
export function useRuinMechanism(s){
 if(s?.phase!=='field')return false;
 if(!s.field?.ruin?.mazeId)return triggerRiverRuin(s.field,stunHearthEnemy);
 if(!mazeUse(s.field,stunHearthEnemy,(e,n)=>damageEnemy(s,e,n,'steam_pulse')))return false;
 if(!s.field.action)startActionField(s);
 return true;
}
export function stepActionField(s,axisX,axisY,dt){
 const f=s.field;if(s.phase!=='field'||!canFieldCast(f)){cancelFieldSkill(f);return null;}
 if(f.maze?.id==='boss'||f.ruin?.mazeId)prepareStation(f);
 nf08PrepareRescueActor(s);
 if(f.nfRescue?.status==='trapped'&&!s.nfStory?.completed.includes('hearth.crew.boar.distress')){cancelFieldSkill(f);return 'nf_rescue';}
 dt=clamp(Number(dt)||0,0,.06);
 const roomDone=f.ruin?.passed||f.ruin?.defeated;
 if(!roomDone)f.elapsed+=dt;
 stepSteamMist(f,dt);f.guardTime=Math.max(0,(f.guardTime||0)-dt);
 f.shieldFlash=Math.max(0,(f.shieldFlash||0)-dt);
 f.combatJolt=Math.max(0,(f.combatJolt||0)-dt);
 f.impactFx=(f.impactFx||[]).filter(x=>(x.ttl-=dt)>0);
 f.hitFlash=Math.max(0,(f.hitFlash||0)-dt);f.hitShake=Math.max(0,(f.hitShake||0)-dt);
 if(!roomDone&&f.weapon?.type==='WOK'&&!f.shieldCharge){f.shieldCooldown=Math.max(0,(f.shieldCooldown||0)-dt);if(f.shieldCooldown<=0)f.shieldCharge=true;}
 for(const key of ['attackCd','skillCd','damageCd','actionMessageTTL','skillFx','hurtFx']){
  if(!roomDone||!key.endsWith('Cd'))f[key]=Math.max(0,(f[key]||0)-dt);
 }
 if(f.attackFx){f.attackFx.ttl=Math.max(0,f.attackFx.ttl-dt);if(!f.attackFx.ttl)f.attackFx=null;}
 for(const e of f.enemies){e.hurtFx=Math.max(0,(e.hurtFx||0)-dt);e.lungeFx=Math.max(0,(e.lungeFx||0)-dt);if(e.strikeFx)e.strikeFx.ttl=Math.max(0,e.strikeFx.ttl-dt);e.deathFx=Math.max(0,(e.deathFx||0)-dt);}
 f.popFx=(f.popFx||[]).filter(x=>(x.ttl-=dt)>0);
 // A manual skill can finish the guardian between simulation frames.
 if(roomDone){
  const event=pauseRuinAtGate(f);
  if(f.ruin.version===35&&f.ruin.defeated)approachBowl(f,dt);
  return event;
 }
 const len=Math.hypot(axisX,axisY), dx=len>0?axisX/len:0,dy=len>0?axisY/len:0;
 f.moving=len>.08; if(f.moving)f.facing={x:dx,y:dy};
 // Hot springs vent on a visible, deterministic cycle. The warning pool can
 // be crossed safely if the player pays attention; forest has no vent pulse.
 if((f.region==='spring'||f.biome?.style==='roots')&&f.hp>0){
  for(const vent of f.hazards){
   const phase=hazardPhase(vent,f.elapsed,f.biome);
   if(phase.active&&Math.hypot(f.pos.x-(vent.x+.5),f.pos.y-(vent.y+.5))<phase.radius){
    hurt(s,1,phase.source);break;
   }
  }
 }
 const b=f.bento;
 const risk=/risk/.test(f.route)||!!f.ruin;
 const boost=b&&((b.kind==='risk_move'&&risk)||(b.kind==='danger_speed'&&risk))?(b.enhanced?.07:.05):0;
 const speed=(f.ruin?.mazeId?3.45:2.8)*(1+boost)*(f.ruin&&!f.ruin.mazeId&&ruinAction(f)?0.66:1);
 const beforeMove={...f.pos};
 if(len>.08)moveCook(f,dx*speed*dt,dy*speed*dt);
 if(f.voyage)crossWind(f,dt,moveCook);
 if(f.ecologyStats&&len>.08&&(f.pos.x!==beforeMove.x||f.pos.y!==beforeMove.y))f.ecologyStats.movingSeconds+=dt;
 traceHearthStep(f,beforeMove,dt);
 if(f.ruin?.mazeId){bindSentry(f,blocked);mazeStep(f,dt);}
 else if(f.ruin&&stepRuinCourt(f,stunHearthEnemy,dt))return pauseRuinAtGate(f);
 advanceLandmark(f);
 consumeFieldSkill(s);
 const engaged=ecologyEngagedEnemies(f);
 const enemyActions={blocked,clear:clearLineOfFire,dizzy:stunHearthEnemy,
  opening:(e,heading,duration,move)=>hearthOpening(f,e,heading,duration,move),
  burst:(end,radius,color)=>queueFieldImpact(f,{...end,radius,color,kind:'bloom',ttl:.32,duration:.32}),
  lockRush:f.hearthStep?.borrowRush?e=>lockHearthRush(f,e):null,
  rushImpact:f.hearthStep?.borrowRush?(e,end)=>rushHearthImpact(f,e,end):null,
  hurt:(amount,source,attacker)=>hurt(s,amount,source,attacker),
  nearMiss:f.hearthStep?(e,wouldHit)=>offerHearthStep(f,e,wouldHit):null};
 if(!f.art16LeaderSeen&&f.enemies.some(e=>e.art16Leader&&engaged.has(e.id))){f.art16LeaderSeen=true;pushMsg(f,'主厨：是领地头领！注意它的攻击预警。');}
 if(f.voyage){
  const signal=portStep(s,dt,startActionField,stunHearthEnemy);
  if(signal)return signal;
 }
 let event=null;
 for(const e of f.enemies){
  const aiDt=stepFieldHit(f,e,dt,e.sentry?(map,p)=>blocked(map,p,sentryReach(e)):blocked);
  if(e.kilnFlash&&(e.kilnFlash.ttl-=dt)<=0)delete e.kilnFlash;
  if(e.hp<=0)continue;
  e.cooldown-=dt;e.slowTime=Math.max(0,(e.slowTime||0)-dt);
  if(steamMistContains(f.steamMist,e))e.slowTime=Math.max(e.slowTime||0,STEAM_COMBAT.mistSlowTick);
  if(landmarkSlows(f,e))e.slowTime=Math.max(e.slowTime||0,dt);
  if(e.hearthSpit&&(e.hearthSpit.ttl-=dt)<=0)delete e.hearthSpit;
  if(e.stagger){
   e.stagger.ttl-=dt;
   if(e.stagger.spark>0)e.stagger.spark=Math.max(0,e.stagger.spark-dt);
   if(e.stagger.ttl>0){e.moving=false;continue;}
   delete e.stagger;
   if(e.ruinBoss)f.ruin.hint='留意火纹 · 躲开后趁机追击';
  }
  if(aiDt<=0){e.moving=false;continue;}
  if(e.ruinBoss){
   stepKilnGuardian(f,e,aiDt,enemyActions);
   if(f.settled){cancelFieldSkill(f);return null;}
   continue;
  }
  if(e.sentry){stepSentry(f,e,aiDt,enemyActions);continue;}
  if(e.cloudCrown){portGale(f,e,aiDt,enemyActions);continue;}
  if(e.isBoss){stepMiniBoss(f,e,aiDt,enemyActions);continue;}
  if(e.brainVersion==='0.11-B2'){stepEcologyEnemy(f,e,aiDt,engaged.has(e.id),enemyActions);continue;}
  const d=dist(f.pos,e);
  const profile=meleeProfile(e.kind),melee=!!profile;

  const chase=e.kind==='boar'?1.22:e.kind==='chicken'?1.02:e.kind==='steam_crab'?.78:e.isBoss?.47:.62;
  // Make the wind-up readable and dodgeable: melee enemies stop tracking
  // once their attack starts and aim at the player's LAST locked position.
  if(!(e.warning>0)&&d<3.6&&d>.62){
   const speed=chase*(e.slowTime>0?.45:1),next={x:e.x+(f.pos.x-e.x)/d*speed*aiDt,y:e.y+(f.pos.y-e.y)/d*speed*aiDt};
   if(!blocked(f,next,.1)){e.x=next.x;e.y=next.y}
  }
  if(d<(melee?profile.trigger:e.isBoss?4:3.2)&&e.cooldown<=0&&!(e.warning>0)){
   e.cooldown=e.isBoss?3:e.kind==='boar'?2.1:melee?1.7:e.kind==='sporeling'?2.9:2.5;
   e.warning=melee?profile.windup:e.isBoss?.85:e.kind==='sporeling'?.72:.55;
   e.windupTotal=e.warning;
   e.aim={x:f.pos.x,y:f.pos.y};
   e.attackOrigin={x:e.x,y:e.y};
   e.intentKind=melee?'melee':'ranged';
  }
  if(e.warning>0){e.warning-=aiDt;if(e.warning<=0){
   if(melee){
    e.aim??={...f.pos};e.attackOrigin??={x:e.x,y:e.y};
    const original={x:e.x,y:e.y},aim=e.aim;
    const dirX=aim.x-(e.attackOrigin?.x??original.x),dirY=aim.y-(e.attackOrigin?.y??original.y);
    const n=Math.hypot(dirX,dirY)||1;
    // Small readable forward strike; obstacles still apply.
    const next={x:e.x+dirX/n*profile.dash,y:e.y+dirY/n*profile.dash};
    if(!blocked(f,next,.18)){e.x=next.x;e.y=next.y;}
    e.strikeFx={ttl:.28,duration:.28,x:e.x,y:e.y,dx:dirX/n,dy:dirY/n};
    e.lungeFx=.28;
    // Snapshot direction + reach, not a tracking attack on the moving player.
    if(meleeAttackWouldHit(e,f.pos))hurt(s,1,'enemy',e);
    e.attackOrigin=null;
   }
   else{
    const aim=e.aim||f.pos,ang=Math.atan2(aim.y-e.y,aim.x-e.x);
    const spreads=e.kind==='gust_moth'?[-.36,0,.36]:e.isBoss?e.kind==='boss_spore'?[-.55,0,.55]:[-.27,0,.27]:[0];
    const source=e.kind==='gust_moth'?'gust':e.kind==='boss_spore'||e.kind==='sporeling'?'spore':'pepper';
    for(const spread of spreads){
     const theta=ang+spread,speed=source==='spore'?(e.isBoss?1.9:2.1):e.isBoss?3.1:2.8;
     f.projectiles.push({x:e.x-Math.sin(ang)*spread,y:e.y+Math.cos(ang)*spread,vx:Math.cos(source==='gust'?ang:theta)*speed,vy:Math.sin(source==='gust'?ang:theta)*speed,
       ownerX:e.x,ownerY:e.y,life:3,source,windSheet:source==='gust',side:spread<0?-1:1});
    }
   }
  }}
 }
 stepBossZones(f,dt,(amount,source,attacker)=>hurt(s,amount,source,attacker));
 stepHostileShots(s,dt);
 resolveHearthStep(f);
 // A genuine near miss can also finish the cooldown in this frame.
 if(f.skillCd===0)consumeFieldSkill(s);
 advancePlayerProjectiles(s,dt);advancePotBurst(s,dt);
 if(f.hearthStep){
  // Only chamber the spatula for a visible enemy still within reach.
  const canWind=f.weapon?.type==='WOK'&&f.attackCd>0&&f.attackCd<.16&&!(f.skillFx>0);
  f.hearthStep.wind=canWind&&f.enemies.some(e=>e.hp>0&&!kilnArmored(e)&&dist(f.pos,e)<wokReach(f,e)&&clearLineOfFire(f,f.pos,e))?1-f.attackCd/.16:0;
 }
 if(f.attackCd<=0){
  const isPot=f.weapon?.type==='POT',isFork=f.weapon?.type==='GRILL',isSteam=f.weapon?.type==='STEAM';
  const range=isPot?3.5:isFork?(f.weapon?.level>1?2.35:2.1):isSteam?steamPulseStats(f.weapon?.level).range:1.25;
  const target=f.enemies.filter(e=>e.hp>0&&!kilnArmored(e)&&dist(f.pos,e)<(f.weapon?.type==='WOK'?wokReach(f,e):range)&&clearLineOfFire(f,f.pos,e))
   .sort((a,b)=>dist(f.pos,a)-dist(f.pos,b))[0];
  if(target){
   const distance=Math.max(.001,dist(f.pos,target));
   f.facing={x:(target.x-f.pos.x)/distance,y:(target.y-f.pos.y)/distance};
   if(isSteam){
    const stats=steamPulseStats(f.weapon?.level);
    const victims=steamPulseTargets(f,(from,e)=>clearLineOfFire(f,from,e));
    f.attackCd=stats.cooldown;
    f.attackFx={ttl:.34,duration:.34,steamPulse:true,radius:stats.range,x:f.pos.x,y:f.pos.y};
    // Circular, capped two-target mist damage with no positional knockback;
    // unlike WOK (arc + guard), POT (projectile) or GRILL (thrust).
    for(const enemy of victims){
     damageEnemy(s,enemy,1,'steam_pulse');
     if(enemy.hp>0)enemy.slowTime=Math.max(enemy.slowTime||0,stats.slow);
    }
   }else if(isFork){
    f.attackCd=f.weapon?.level>1?.72:.88;f.attackFx={ttl:.30,duration:.30,dx:f.facing.x,dy:f.facing.y,
     x:f.pos.x,y:f.pos.y,hitX:target.x,hitY:target.y,forkThrust:true};
    damageEnemy(s,target,1,'fork_thrust');
   }else if(isPot){
    f.attackCd=f.weapon?.level>1?1.1:1.2;
    potLaunch(f,target,1,f.weapon?.level>1?.75:.65);
    f.attackFx={ttl:.24,duration:.24,dx:f.facing.x,dy:f.facing.y,pot:true};
   }else{
    f.attackCd=f.weapon?.level>1?.62:.70;
    f.attackFx={ttl:.33,duration:.33,dx:f.facing.x,dy:f.facing.y,x:f.pos.x,y:f.pos.y};
    if(f.hearthStep){
     const h=f.hearthStep;
     h.reverse=f.elapsed-(h.swingTime??-2)<1.1&&!h.reverse;h.swingTime=f.elapsed;
     f.attackFx.reverse=h.reverse;
    }
    const maxHits=2,span=f.weapon?.level>1?1.84:1.57;
    let hit=0;
    for(const enemy of f.enemies){
     if(enemy.hp<=0||dist(f.pos,enemy)>wokReach(f,enemy)||!clearLineOfFire(f,f.pos,enemy))continue;
     const r=Math.max(.001,dist(f.pos,enemy)),dot=((enemy.x-f.pos.x)*f.facing.x+(enemy.y-f.pos.y)*f.facing.y)/r;
     if(dot<Math.cos(span/2))continue;
     damageEnemy(s,enemy,1);if(++hit>=maxHits)break;
    }
   }
  }
 }
 nfStepCompanion(s,dt);
 if(f.maze)bindSentry(f,blocked);
 if(f.nfRescue?.status==='waiting'&&clearLineOfFire(f,f.pos,f.nfRescue)&&nfBoarContact(s)){cancelFieldSkill(f);return 'nf_rescue';}
 if(f.nfRescue?.status==='escort')nfStepCompanion(s,dt,f.nfRescue);
 if(f.ruin?.defeated)return pauseRuinAtGate(f);
 const nearby=f.nodes.find(n=>!n.claimed&&dist(f.pos,n)<.86&&n.type!=='combat'&&n.type!=='ruin');
 if(nearby){if(nearby.type==='event'){
  f.activeEvent=nearby.key;pushMsg(f,nearby.kind==='merchant'?'遇见神秘商人':nearby.kind==='traveler'?'遇见采蜜旅人':nearby.kind==='ecology'?'发现一处奇异馈赠':'遇见流浪调味师：你要如何处理？');event='field_event';
 }else {
  if(f.harvestNode!==nearby.key){f.harvestNode=nearby.key;f.harvestProgress=0}
  // Loose station provisions can be scooped up while passing over them.
  // Wild harvests still need a full stop. Preserve the shared progress scale.
  const provision=f.maze&&nearby.key?.startsWith('pantry-kiln-');
  f.harvestProgress+=provision?dt*(HARVEST_SECONDS/.32):dt;if(f.harvestProgress>=HARVEST_SECONDS){if(gather(f,nearby))event='harvest';f.harvestProgress=0;f.harvestNode=null}
 }}else{f.harvestNode=null;f.harvestProgress=0;}
 // Combat side reward is claimable once nearby hostile units have been defeated.
 for(const n of f.nodes){if(n.type==='combat'&&!n.claimed&&dist(f.pos,n)<.90){const alive=f.enemies.some(e=>e.hp>0&&dist(e,n)<3);if(!alive){if(gather(f,n))event='harvest'}else if(f.actionMessageTTL<=0)pushMsg(f,'食材被怪物看守。可以战斗，也可以绕开。')}}
 if(!canFieldCast(f))cancelFieldSkill(f);
 return event;
}
