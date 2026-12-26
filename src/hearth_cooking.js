// 炉火旅记 · 师傅的铜勺。One optional clock control per real CB3 cook.
// No inventory, ingredient, unlock, score or RNG writes live in the guide.
import {hearthTiming,hearthFinishEvidence} from './cooking_quality_r1.js?v=hl7';
import {GRILL_LANES} from './grill_cooking_v014c.js?v=cb2p1';
import {grillHeat} from './grill_cooking_v014b.js?v=cb2r1c';
import {liveIngredientState,liveHeatEvidence} from './cooking_v063.js?v=cb2p1';
import {ING,RECIPES} from './data.js';

const HEARTH_TECHNIQUES={
 WOK:[['flip','翻炒'],['toss','颠勺']],
 POT:[['gentle','轻搅'],['reduce','收汁']],
 STEAM:[['seal','聚汽'],['vent','排汽']],
 GRILL:[['smoke','熏烤'],['brush','刷料']]
};
const HEARTH_FOCUS_HEAT=1.1,HEARTH_FOCUS_SECONDS=2,HEARTH_SLOW_RATE=.4,HEARTH_GOLD=.68;
const hearthFocusEnd=s=>s.focusUntil??s.focusAt+HEARTH_FOCUS_HEAT;
const hearthSpoonIcon='<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M15 23L29 5q3-4 5 0L18 25" fill="#a95b39" stroke="#ffdc91" stroke-width="1.8"/><path d="M23 13l3 3m-5-1l3 3" stroke="#ffdc91" stroke-width="2"/><ellipse cx="12" cy="25" rx="10" ry="7" transform="rotate(-37 12 25)" fill="#b46d43" stroke="#ffe2a1" stroke-width="2"/><path d="M6 26q2-5 8-6" stroke="#ffe3a1" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M6 8q5 1 6 6 1-5 6-6-5-1-6-6-1 5-6 6" fill="#ffda79"/></svg>';

function hearthSpoonEligible(c){
 return !!(c?.hearthSpoon&&c.cbTiming&&c.context==='research'&&HEARTH_TECHNIQUES[c.vessel]&&
  (c.mode==='v063-live'||c.mode==='v014c-grill')&&c.elapsed<19);
}
// A wind stove is chosen before the first drop. The heat clock is still the
// one used for every technique, texture, auto-finish and saved observation.
function windEligible(c){
 return hearthSpoonEligible(c)&&c.hearthSpoon.damper&&['WOK','POT'].includes(c.vessel)&&!!c.txn;
}
export function chooseWindStove(c){
 if(!windEligible(c)||!c.hearthSpoon.enabled||c.live||c.elapsed>0||c.dropped?.length)return false;
 const spoon=c.hearthSpoon;
 if(spoon.wind){delete spoon.wind;return true;}
 let seed=71;
 for(const ch of c.txn+c.vessel)seed=(Math.imul(31,seed)+ch.charCodeAt(0))>>>0;
 spoon.wind=1+seed%5;
 return true;
}
// Durations are in heat seconds. Integrating across a boundary gives the
// same heat on a 30 Hz and a 120 Hz device, even when focus ends mid-frame.
export function stoveWindAt(c,t=c?.elapsed||0){
 const spoon=c?.hearthSpoon,seed=spoon?.wind;
 if(!spoon?.enabled||!spoon.damper||!Number.isInteger(seed)||seed<1||seed>5)return null;
 const offset=.26*(seed-3),cycle=Math.floor(t/6),gustFirst=(cycle+seed)%2===0;
 const cut=cycle*6+(gustFirst?3.85+offset:2.15+offset),first=t<cut;
 const hot=first===gustFirst,until=first?cut:(cycle+1)*6;
 const focus=spoon.focusAt,slow=Number.isFinite(focus)&&focus<=t&&t<hearthFocusEnd(spoon);
 const speed=(hot?1.65:.78)*(slow?HEARTH_SLOW_RATE:1);
 return {hot,speed,until:slow?Math.min(until,hearthFocusEnd(spoon)):until,slow};
}
export function stoveWindText(c,t=c.elapsed){
 const w=stoveWindAt(c,t);
 if(!w)return '';
 if(w.slow&&c.hearthSpoon.autoGuide)return w.hot?'旺火 · 定神中':'微火 · 定神中';
 const label=w.slow?'定神':w.hot?'旺火':'微火';
 const next=w.slow?(w.hot?'旺':'微'):(w.hot?'微':'旺');
 return label+' · '+(Math.ceil(10*(w.until-t)/w.speed)/10).toFixed(1)+'秒后转'+next;
}
function windySeconds(c,dt){
 let total=0;
 while(dt>1e-8){
  const t=c.elapsed+total,w=stoveWindAt(c,t),span=Math.min(dt,(w.until-t)/w.speed);
  if(span<=1e-9){total+=1e-8;continue;}
  total+=span*w.speed;dt-=span;
 }
 return total;
}
export function hearthCookAction(c){
 if(!hearthSpoonEligible(c))return false;
 const s=c.hearthSpoon;
 if(!c.live){s.enabled=!s.enabled;if(!s.enabled)delete s.wind;return true;}
 if(!s.enabled||s.focusAt!=null)return false;
 // Integrate the unmodified stove for 2 × 0.4 active seconds, then lock
 // the resulting heat endpoint before starting focus. Works across gusts.
 if(s.autoGuide){
  const budget=HEARTH_FOCUS_SECONDS*HEARTH_SLOW_RATE;
  s.focusUntil=c.elapsed+(windEligible(c)&&stoveWindAt(c)?windySeconds(c,budget):budget);
 }
 s.focusAt=c.elapsed;
 return true;
}
// 'Tender' lets the cook take a dish straight off the heat when it is done.
// 'Infuse' follows lingering heat and the actual times of the last strokes.
// The knob changes the guidance only. Both choices still use live-finish.
export function hearthTasteAction(c){
 if(!hearthSpoonEligible(c)||!c.hearthSpoon.enabled||!c.live)return false;
 c.hearthSpoon.tender=!c.hearthSpoon.tender;
 return true;
}
function hearthTasteEvidence(c,t){
 return hearthFinishEvidence({...c,rate:GRILL_LANES[c.lane]?.rate},t);
}
const hearthFlavour={flip:'锅气',toss:'焦香',gentle:'汤味',reduce:'酱汁',seal:'蒸汽',vent:'鲜香',brush:'酱汁',smoke:'烟香'};
export function hearthFinishCue(c,t=c?.elapsed){
 if(!hearthSpoonEligible(c)||!c.live||!c.hearthSpoon.enabled)return null;
 const e=hearthTasteEvidence(c,t);
 if(!e)return null;
 const name=id=>ING[id]?.name||'食材',grill=c.vessel==='GRILL',finish=grill?'出炉':'起锅';
 const cue=(state,label,details,tone='warming')=>({state,label,details,tone});
 if(e.burnt)return cue('burnt',name(e.burnt)+'已焦','尽快'+finish+'，下回提前收火','bad');
 if(e.missing)return cue('missing',name(e.missing)+'还没放',e.near?name(e.near)+'将焦':'先把食材放齐',e.near?'warning':'warming');
 if(!e.ready)return cue('raw',name(e.raw)+(grill?'还没烤透':'未熟'),e.near?name(e.near)+'将焦':grill?'等两面熟透再出炉':'先别起锅，留意金线',e.near?'warning':'warming');
 if(e.near||t>18)return cue('urgent',e.near?name(e.near)+'将焦':'快到时限了','已经熟透，尽快'+finish,'warning');
 const flavour=e.waiting&&hearthFlavour[e.waiting.type];
 if(e.falling&&!flavour)return cue('past','再等就老了','尽快'+finish,'warning');
 if(c.hearthSpoon.tender)return cue('tender','趁嫩'+finish,flavour?flavour+'还没融透':'已熟透，别等老了','good');
 if(flavour)return cue('fusion','熟透 · 等入味',flavour+'还需 '+(Math.ceil(e.waiting.left*10)/10).toFixed(1)+' 秒');
 if(e.rising)return cue('rest','已熟透',grill?'留一留，让焦香出来':c.vessel==='STEAM'?'再焖一会儿，等香气拢住':c.vessel==='WOK'?'再炒一会儿，等香味出来':'再煨一会儿，等味道融进来');
 return cue('serve',c.actions.length?'香气已足':'食材熟透','现在'+finish,'good');
}
// Use the same individual menu yields as the real service stock display.
// A recipe sharing an ingredient need not actually lose a serving.
export function hearthStockNote(s,ids,available){
 if(!ids?.length||!available)return '';
 const inventory={...s.inventory};
 for(const id of ids)if(!inventory[id]||!ING[id])return '';else inventory[id]--;
 const after={...s,inventory};
 const loss=[...new Set(s.menu||[])].filter(id=>RECIPES[id]).map(id=>({
  id,before:available(s,id),left:available(after,id)
 })).filter(x=>x.before>x.left).sort((a,b)=>a.left-b.left)[0];
 const lowest=ids.slice().sort((a,b)=>inventory[a]-inventory[b])[0];
 return '各耗 1 · '+(loss?RECIPES[loss.id].name+'可做 '+loss.before+'→'+loss.left+' 份':ING[lowest].name+'余 '+inventory[lowest]);
}
// Store an absolute simulated instant, not a wall-clock timeout. The last frame
// can straddle the end of focus. Only the part inside the window is slowed.
export function hearthCookSeconds(c,dt){
 if(windEligible(c)&&c.live&&stoveWindAt(c)&&dt>0&&Number.isFinite(dt))return windySeconds(c,dt);
 const start=c?.hearthSpoon?.focusAt;
 if(!hearthSpoonEligible(c)||!c.live||!c.hearthSpoon.enabled||!Number.isFinite(start)||start>c.elapsed)return dt;
 const remaining=Math.max(0,hearthFocusEnd(c.hearthSpoon)-c.elapsed);
 return dt-Math.min(dt,remaining/HEARTH_SLOW_RATE)*(1-HEARTH_SLOW_RATE);
}

// This is timing at the instant of contact. Doneness, post-action fusion,
// and the final tier are deliberately separate; good timing can still burn.
export function hearthBeats(c,t=c.elapsed){
 const rate=GRILL_LANES[c.lane]?.rate;
 const evidence={vessel:c.vessel,ids:c.ids,rate,dropped:c.dropped,actions:c.actions};
 return HEARTH_TECHNIQUES[c.vessel].map(([type,name])=>{
  const used=c.actions.find(a=>a.type===type),at=used?.t??t;
  const touched=used?.with||c.dropped.map(d=>d.id);
  const off=c.vessel==='GRILL'?!rate:!touched.length||c.vessel==='STEAM'&&touched.length!==c.ids.length;
  if(off)return {type,name,level:0,label:'待下料',kind:'idle'};
  const burnt=c.dropped.some(d=>touched.includes(d.id)&&(c.vessel==='GRILL'?
   grillHeat(d.id,at,[],rate,true).state:liveIngredientState(d,at,[],c.vessel,true))==='焦糊');
  const value=time=>hearthTiming(evidence,{type,t:time,with:touched});
  const level=value(at),declining=level<value(Math.max(0,at-.1));
  const kind=burnt?'burnt':level>=HEARTH_GOLD?'gold':declining?'late':'early';
  const label=({gold:used?'正好':'动勺',early:used?'偏早':'蓄热',late:used?'偏晚':'已过',burnt:'已焦'})[kind];
  return {type,name,level,kind,label,used:!!used,declining};
 });
}

function hearthTrackMarkup(beat){
 return '<div class="hl-beat" data-beat="'+beat.type+'" data-moment="'+beat.kind+'" data-used="'+!!beat.used+'">'+
  '<b>'+beat.name+'</b><i aria-hidden="true"><s style="left:'+(100*beat.level).toFixed(1)+'%"></s></i>'+
  '<span role="status">'+(beat.used?'✓ ':'')+beat.label+'</span></div>';
}
function hearthFocusLabel(c,t){
 if(c.hearthSpoon.focusAt==null)return '定神';
 return hearthFocusEnd(c.hearthSpoon)>t+1e-8?'慢火中':'已定神';
}
// Steam requires all ingredients before any technique. A clove and an egg
// can miss both windows if loaded together. Suggest staggered loading from
// the actual thermal rates, without modifying the clock or forcing an order.
export function hearthSteamCue(c,t=c.elapsed){
 if(c.vessel!=='STEAM'||c.dropped.length===c.ids.length)return null;
 const seconds=id=>1/liveHeatEvidence({id,t:0},1,[],'STEAM',true).ratio;
 const ids=c.ids.filter(id=>!c.dropped.some(d=>d.id===id)).sort((a,b)=>seconds(b)-seconds(a));
 const id=ids[0];
 const latest=Math.max(0,...c.dropped.map(d=>seconds(d.id)+d.t));
 const wait=Math.max(0,latest-seconds(id));
 return {id,at:wait,text:ING[id].name+(wait>t+.14?' · 稍等再放':' · 现在入笼')};
}
// Remaining player time, recovered from the saved heat position. Hidden
// tabs and paused overlays neither consume nor refill the single charge.
export function hearthFocusRemaining(c,t=c.elapsed){
 const spoon=c.hearthSpoon;
 if(!spoon?.enabled||spoon.focusAt==null||t<spoon.focusAt)return 0;
 const end=Math.min(19,hearthFocusEnd(spoon));
 if(t>=end)return 0;
 if(!spoon.wind)return (end-t)/HEARTH_SLOW_RATE;
 let remaining=0;
 while(t<end){
  const gust=stoveWindAt(c,t);
  if(!gust||gust.until<=t)break;
  const next=Math.min(end,gust.until);
  remaining+=(next-t)/gust.speed;t=next;
 }
 return remaining;
}
function hearthCharge(c,t){
 if(c.hearthSpoon.focusAt==null)return {label:'定神 ×1',hint:'慢放 2 秒',state:'ready',aria:'定神，还可用一次，慢放两秒'};
 const left=hearthFocusRemaining(c,t);
 return left>1e-8?{label:'定神中',hint:(Math.ceil(left*10-1e-8)/10).toFixed(1)+' 秒',state:'slow',aria:'正在定神，本锅次数已用完'}:
  {label:'定神',hint:'已用完',state:'spent',aria:'本锅定神已用完'};
}
function hearthChargeButton(c){
 const charge=hearthCharge(c,c.elapsed);
 return '<button type="button" data-act="hearth-spoon" data-charge="'+charge.state+'" aria-label="'+charge.aria+'"'+(charge.state==='ready'?'':' disabled')+'><b>'+charge.label+'</b><small>'+charge.hint+'</small></button>';
}
function hearthAutoNote(c,steam){
 if(!c.hearthSpoon.enabled)return '<b>凭自己的手感来吧。</b><span>下料前可打开听火。</span>';
 if(steam)return '<b>先蒸'+ING[steam.id].name+'，快熟的后放。</b><span>放齐看金格，定神限一次。</span>';
 if(c.hearthSpoon.wind)return '<b>风炉忽旺忽弱，看准金格。</b><span>定神一次，慢放两秒。</span>';
 if(c.vessel==='GRILL')return '<b>穿好串，选火位，看金格。</b><span>定神一次，慢放两秒。</span>';
 return '<b>师傅说，进金格再动勺。</b><span>每锅一次定神，慢放两秒。</span>';
}
function hearthColdSwitch(s){
 return '<button type="button" data-act="hearth-spoon" data-guide aria-pressed="'+s.enabled+'" aria-label="听火时机条，当前'+(s.enabled?'开启':'关闭')+'"><b>听火</b><small>'+(s.enabled?'已开':'已关')+'</small></button>';
}
export function hearthCookPanel(c){
 if(!hearthSpoonEligible(c))return '';
 const s=c.hearthSpoon,show=!!(s.enabled&&c.live);
 const skip=c.vessel==='GRILL'?'直接穿串':'直接下料';
 const steam=s.enabled&&hearthSteamCue(c);
 const windChoice=windEligible(c)&&s.enabled&&!c.live;
 const words=s.autoGuide?hearthAutoNote(c,steam):windChoice?(s.wind?'<b>下料点火，留意风势。</b><span>定神能慢火一次。</span>':'<b>师傅说，风能催旺炉火。</b><span>下料后可定神慢火一次。</span>'):!s.enabled?'<b>师傅说，先看食材，再听火。</b><span>指针过金线再动勺，或'+skip+'。</span>':
  '<b>'+(steam?'先蒸'+ING[steam.id].name+'，快熟的后放。':'手法合拍，还得等味道融进去。')+'</b><span>可换「趁嫩」，定神能慢火一次。</span>';
 const tips={WOK:'在锅里划圈翻炒，向上划颠勺。',POT:'划圈轻搅，向下划收汁。',STEAM:'放齐食材后，聚汽或排汽。',GRILL:'烤串自动翻面。留意正反两面的火候。'};
 const last=c.actions.at(-1),action=HEARTH_TECHNIQUES[c.vessel].find(([type])=>last?.type===type);
 const body=show&&steam?'<div class="hl-maxim"><b data-steam-next role="status">'+steam.text+'</b><span>食材放齐，才能聚汽或排汽。</span></div>':
  show?'<div class="hl-beats">'+hearthBeats(c).map(hearthTrackMarkup).join('')+'</div>':
  '<div class="hl-maxim">'+(c.live?'<b>'+(action?'已'+action[1]+' · 给风味一点时间。':tips[c.vessel])+'</b>':words)+'</div>';
 const label=show?hearthFocusLabel(c,c.elapsed):s.enabled?'合上':'听火';
 return '<div class="r3-research-feedback hl-listen" aria-label="师傅的铜勺" data-vessel="'+c.vessel+'" data-focus="'+(label==='慢火中')+'">'+
  (windChoice?'<button type="button" data-act="wind-stove" aria-pressed="'+!!s.wind+'"><b>风炉</b><small>'+(s.wind?'已开':'试试')+'</small></button>':show?'<button type="button" data-act="hearth-taste" aria-label="切换收火提示，当前'+(s.tender?'趁嫩':'入味')+'"><b>'+(s.tender?'趁嫩':'入味')+'</b><small>切换</small></button>':hearthSpoonIcon)+body+
  (c.live&&!s.enabled?'':s.autoGuide?(show?hearthChargeButton(c):hearthColdSwitch(s)):'<button type="button" data-act="hearth-spoon" '+(show&&s.focusAt!=null?'disabled ':'')+'>'+label+'</button>')+'</div>';
}
export function hearthCookTick(app,c,dt){
 const step=hearthCookSeconds(c,dt);
 if(!hearthSpoonEligible(c)||!c.live||!c.hearthSpoon.enabled)return step;
 const panel=app.querySelector('.hl-listen');
 if(!panel)return step;
 const t=c.elapsed+step;
 if(c.hearthSpoon.wind){
  const meter=app.querySelector('[data-wind-meter]'),wind=stoveWindAt(c,t);
  if(meter&&wind){const label=stoveWindText(c,t);if(meter.textContent!==label)meter.textContent=label;meter.dataset.windMeter=wind.hot&&!wind.slow?'high':'low';}
 }
 const steam=hearthSteamCue(c,t);
 if(steam){
  const next=panel.querySelector('[data-steam-next]');
  if(next&&next.textContent!==steam.text)next.textContent=steam.text;
 }
 for(const beat of steam?[]:hearthBeats(c,t)){
  const row=panel.querySelector('[data-beat="'+beat.type+'"]');
  if(!row||beat.used)continue;
  if(c.hearthSpoon.autoGuide){
   const technique=app.querySelector('[data-act="live-action:'+beat.type+'"]');
   if(technique&&technique.dataset.beat!==beat.kind)technique.dataset.beat=beat.kind;
  }
  row.querySelector('s').style.left=(100*beat.level).toFixed(1)+'%';
  if(row.dataset.moment!==beat.kind){
   row.dataset.moment=beat.kind;
   row.querySelector('span').textContent=beat.label;
  }
 }
 const button=panel.querySelector('[data-act="hearth-spoon"]'),label=hearthFocusLabel(c,t);
 if(button&&c.hearthSpoon.autoGuide){
  const charge=hearthCharge(c,t);
  if(button.dataset.charge!==charge.state){
   button.dataset.charge=charge.state;
   button.disabled=charge.state!=='ready';
   button.setAttribute('aria-label',charge.aria);
   button.querySelector('b').textContent=charge.label;
   panel.dataset.focus=String(charge.state==='slow');
  }
  const hint=button.querySelector('small');
  if(hint.textContent!==charge.hint)hint.textContent=charge.hint;
 }else if(button&&button.textContent!==label){
  button.textContent=label;
  panel.dataset.focus=String(label==='慢火中');
 }
 return step;
}

export function hearthReviewTip(r){
 // A successful legacy result may carry the author's recipe-balancing
 // rationale in reason. Speak only about the food and the actual attempt.
 const praise={
  POT:r.ids?.includes('beef')&&r.ids.includes('onion')?'洋葱的甜味炖进牛肉里了，趁热连汤一起端。':'汤汁收得刚好，舀一勺尝尝鲜。',
  WOK:'锅气正足，趁热盛盘，别让香味跑了。',
  GRILL:'两面都烤出了焦香，趁热上桌。',
  STEAM:'一揭笼盖，热气里全是鲜香。'
 }[r.vessel]||'火候合适，趁热上桌。';
 const fallback=r.cbVerdict?.tip||((r.sellable||r.cbVerdict?.baseTier)?praise:'这一锅没做成，下次看准火候再收火。');
 if(!r.hearthSpoon?.enabled||!r.cbVerdict?.baseTier||!r.events?.length||!r.actions)return fallback;
 const c={...r,dropped:r.events,lane:r.facts?.lane};
 const e=hearthTasteEvidence(c,r.duration);
 if(!e?.ready)return fallback;
 if(e.near)return '这锅已经接近焦糊，下次趁香气刚出来就收火。';
 if(e.waiting)return hearthFlavour[e.waiting.type]+'没来得及融进去，下次动勺后再等一等。';
 if(!r.actions.length)return '下次等指针越过金线，选一种手法试试。';
 const weakest=hearthBeats(c,r.duration).filter(b=>b.used).sort((a,b)=>a.level-b.level)[0];
 if(weakest?.kind==='late'||weakest?.kind==='burnt')return '这次'+weakest.name+weakest.label+'，下回提前一点，指针刚进金区就动勺。';
 if(weakest&&weakest.kind!=='gold')return '这次'+weakest.name+weakest.label+'，下回等指针进了金区再动勺。';
 if(r.cbVerdict.baseTier===3)return praise;
 if(e.falling)return '这锅有点老了，下次等香气一出来就收火。';
 if(e.rising)return '刚熟就收了火，下次试试「入味」，多等一会儿。';
 if(weakest&&weakest.level<.92)return '已经踩中金线。下次'+weakest.name+'再'+(weakest.declining?'早':'晚')+'一点，试试金区深处。';
 if(r.vessel==='GRILL')return '下次留意两面火候，趁嫩出炉。';
 return fallback;
}

export function hearthCookReview(r){
 if(!r.hearthSpoon?.enabled||!HEARTH_TECHNIQUES[r.vessel])return '';
 const beats=hearthBeats({vessel:r.vessel,ids:r.ids,dropped:r.events,actions:r.actions,lane:r.facts?.lane},r.duration);
 const steps=r.actions.map(a=>{
  const beat=beats.find(b=>b.type===a.type);
  return beat?'<span data-moment="'+beat.kind+'">'+a.t.toFixed(1)+'s '+beat.name+' · '+(beat.kind==='gold'?'时机':'')+beat.label+'</span>':'';
 }).join('');
 const quality=r.cbVerdict?.baseTier;
 return '<div class="hl-review"><b>'+hearthSpoonIcon+(r.hearthSpoon.wind?'风炉手记':'铜勺手记')+'</b><small>'+(quality?'基础品质 · '+['','普通','良好','优秀'][quality]:'未成菜')+'</small>'+
  '<div class="hl-outcome"><span>'+r.duration.toFixed(1)+'s '+(r.duration>=19?'自动':'')+'收火</span><span>'+r.ids.length+' 种食材各耗 1</span></div>'+
  '<div>'+(steps||'<span>这次没有动勺</span>')+'</div></div>';
}
