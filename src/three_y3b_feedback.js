// Y3b visual-only hit response. Simulation already implements recoil and local hit-stop.
const clamp=x=>Math.min(1,Math.max(0,x));

// Anticipation and release follow the locked target. Looking back at a
// sidestepping hero while charging made even a fair dodge read as a miss.
export function hearthEnemyPose(e,player,t,sine=1){
 const hit=enemyHitVisual(e),rush=e.ecologyRush||e.rush;
 const wind=e.warning>0?clamp(1-e.warning/(e.windupTotal||1)):0;
 const aim= rush?.end || (e.warning>0 ? e.bossAttack?.aim||e.aim : null);
 const from=e.warning>0&&e.attackOrigin?e.attackOrigin:e;
 const strike=e.strikeFx?.ttl>0?e.strikeFx:null;
 const dx=strike?strike.dx:aim?aim.x-from.x:player.x-e.x;
 const dy=strike?strike.dy:aim?aim.y-from.y:player.y-e.y;
 const yaw=Math.atan2(dx,dy/sine);
 const stride=e.moving?Math.sin(t*(rush?19:9)+e.x):0;
 const load=wind*(2-wind),release=strike?clamp(strike.ttl/strike.duration):0;
 const snap=Math.sin((1-release)*Math.PI)*release*1.8;
 const chicken=e.kind==='chicken',crab=e.kind==='steam_crab',boar=e.kind==='boar';
 const ranged=e.kind==='sporeling'||e.kind==='pepper'||e.isBoss;
 const pitch=rush?.18:boar?load*.17:-load*(chicken?.32:.18)+snap*(chicken?.50:.27);
 const kick=e.hitResponse,forward=(kick?.dx||0)*Math.sin(yaw)+(kick?.dy||0)*Math.cos(yaw);
 const side=(kick?.dx||0)*Math.cos(yaw)-(kick?.dy||0)*Math.sin(yaw);
 const death=e.hp<=0?clamp(1-(e.deathFx||0)/.45):0;
 const lift=death?.24*Math.sin(death*Math.PI):0;
 return {
  yaw,stride,rush:!!rush,wind,flash:hit.flash,
  sx:hit.sx*(1+load*(ranged?.22:.085)),
  sy:hit.sy*(1-load*(ranged?.18:.095)+snap*.095),
  sz:hit.sz*(1+load*.08),
  pitch:pitch+hit.tilt*forward,
  roll:-hit.tilt*side+death*.72,
  bob:Math.abs(stride)*(chicken?.084:.034)+lift+(chicken?snap*.11:0),
  head:rush?.39:boar?load*.37:chicken?-.29*load+.62*snap-.061*stride:0,
  claw:crab?-.78*load+snap*.67:0,
  spread:crab?load*.59-.34*snap:load*.89+Math.abs(stride)*.58+.12+snap*.35,
 };
}

export function hearthHeroMotion(f,yaw){
 const step=f.hearthStep?.fx,recovery=step?clamp(step.ttl/step.duration):0;
 const slip=Math.sin(Math.PI*recovery)*Math.sqrt(recovery);
 const guard=clamp((f.shieldFlash||0)/.55),recoil=clamp((f.hurtFx||0)/.62);
 const impact=Math.sin(guard*Math.PI*1.3)*guard;
 const hit=Math.sin(recoil*Math.PI*1.55)*recoil;
 const side=(step?.dx||0)*Math.cos(yaw)-(step?.dy||0)*Math.sin(yaw);
 const factor=f.weapon?.type==='GRILL'&&((f.attackFx?.ttl||0)>0||f.skillFx>0)?0:1;
 return {
  lean:factor*(.30*slip+.16*impact-.25*hit),
  roll:factor*(-.32*side*slip+.11*impact),
  nod:-.20*slip-.16*impact+.28*hit,
 };
}
export function enemyHitVisual(e){
 const h=e.hitResponse,ratio=h?.ttl>0?clamp(h.ttl/Math.max(.001,h.total)):0;
 const pulse=ratio>0?Math.sin(Math.PI*Math.min(1,(1-ratio)*1.25+.14)):clamp((e.hurtFx||0)/.36)*.55;
 const heavy=e.isBoss?.38:e.kind==='boar'?.60:1;
 const a=pulse*heavy,death=e.hp<=0?Math.max(.05,clamp((e.deathFx||0)/.45)):1;
 return {sx:death*(1+.16*a),sy:death*(1-.22*a),sz:death*(1+.09*a),tilt:a*.16,flash:ratio>.62?(ratio-.62)/.38:0};
}
export function pickupVisual(n,t){const target=n.key==='target',rare=String(n.key||'').startsWith('boss-reward-'),event=n.type==='event',drop=/-drop-/.test(n.key);if(drop)return {color:'#ffb94a',radius:.365,opacity:.79+Math.sin(t*4)*.12,bob:.09+Math.sin(t*4)*.06};return {color:rare?'#e3a9ff':target?'#ffe4a0':event?'#a8e1e3':'#d1ed9b',radius:rare?.43:target?.37:.29,opacity:(target||rare?.78:.47)+Math.sin(t*3+(n.x||0))*.08,bob:event?0:.035+Math.sin(t*3+(n.x||0))*.025};}
