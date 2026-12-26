// 炉火旅记 · 师傅的铜勺。One optional clock control per real CB3 cook.
// No inventory, ingredient, unlock, score or RNG writes live in the guide.
import {hearthTiming} from './cooking_quality_r1.js?v=hl1';
import {GRILL_LANES} from './grill_cooking_v014c.js?v=cb2p1';
import {grillHeat} from './grill_cooking_v014b.js?v=cb2r1c';
import {liveIngredientState,liveHeatEvidence} from './cooking_v063.js?v=cb2p1';
import {ING} from './data.js';

const HEARTH_TECHNIQUES={
 WOK:[['flip','翻炒'],['toss','颠勺']],
 POT:[['gentle','轻搅'],['reduce','收汁']],
 STEAM:[['seal','聚汽'],['vent','排汽']],
 GRILL:[['smoke','熏烤'],['brush','刷料']]
};
const HEARTH_FOCUS_SECONDS=1.1,HEARTH_SLOW_RATE=.4,HEARTH_GOLD=.68;
const hearthSpoonIcon='<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M15 23L29 5q3-4 5 0L18 25" fill="#a95b39" stroke="#ffdc91" stroke-width="1.8"/><path d="M23 13l3 3m-5-1l3 3" stroke="#ffdc91" stroke-width="2"/><ellipse cx="12" cy="25" rx="10" ry="7" transform="rotate(-37 12 25)" fill="#b46d43" stroke="#ffe2a1" stroke-width="2"/><path d="M6 26q2-5 8-6" stroke="#ffe3a1" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M6 8q5 1 6 6 1-5 6-6-5-1-6-6-1 5-6 6" fill="#ffda79"/></svg>';

function hearthSpoonEligible(c){
 return !!(c?.hearthSpoon&&c.cbTiming&&c.context==='research'&&HEARTH_TECHNIQUES[c.vessel]&&
  (c.mode==='v063-live'||c.mode==='v014c-grill')&&c.elapsed<19);
}
export function hearthCookAction(c){
 if(!hearthSpoonEligible(c))return false;
 const s=c.hearthSpoon;
 if(!c.live){s.enabled=!s.enabled;return true;}
 if(!s.enabled||s.focusAt!=null)return false;
 s.focusAt=c.elapsed;
 return true;
}
// Store an absolute simulated instant, not a wall-clock timeout. The last frame
// can straddle the end of focus. Only the part inside the window is slowed.
export function hearthCookSeconds(c,dt){
 const start=c?.hearthSpoon?.focusAt;
 if(!hearthSpoonEligible(c)||!c.live||!c.hearthSpoon.enabled||!Number.isFinite(start)||start>c.elapsed)return dt;
 const remaining=Math.max(0,start+HEARTH_FOCUS_SECONDS-c.elapsed);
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
  return {type,name,level,kind,label,used:!!used};
 });
}

function hearthTrackMarkup(beat){
 return '<div class="hl-beat" data-beat="'+beat.type+'" data-moment="'+beat.kind+'" data-used="'+!!beat.used+'">'+
  '<b>'+beat.name+'</b><i aria-hidden="true"><s style="left:'+(100*beat.level).toFixed(1)+'%"></s></i>'+
  '<span role="status">'+(beat.used?'✓ ':'')+beat.label+'</span></div>';
}
function hearthFocusLabel(c,t){
 if(c.hearthSpoon.focusAt==null)return '定神';
 return c.hearthSpoon.focusAt+HEARTH_FOCUS_SECONDS>t?'慢火中':'已定神';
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
export function hearthCookPanel(c){
 if(!hearthSpoonEligible(c))return '';
 const s=c.hearthSpoon,show=!!(s.enabled&&c.live);
 const skip=c.vessel==='GRILL'?'直接穿串':'直接下料';
 const steam=s.enabled&&hearthSteamCue(c);
 const words=!s.enabled?'<b>师傅说，先看食材，再听火。</b><span>指针过金线再动勺，或'+skip+'。</span>':
  '<b>'+(steam?'先蒸'+ING[steam.id].name+'，快熟的后放。':'手法选一种就够了。')+'</b><span>开火后可按一次「定神」放慢火候。</span>';
 const tips={WOK:'在锅里划圈翻炒，向上划颠勺。',POT:'划圈轻搅，向下划收汁。',STEAM:'放齐食材后，聚汽或排汽。',GRILL:'烤串自动翻面。留意正反两面的火候。'};
 const last=c.actions.at(-1),action=HEARTH_TECHNIQUES[c.vessel].find(([type])=>last?.type===type);
 const body=show&&steam?'<div class="hl-maxim"><b data-steam-next role="status">'+steam.text+'</b><span>食材放齐，才能聚汽或排汽。</span></div>':
  show?'<div class="hl-beats">'+hearthBeats(c).map(hearthTrackMarkup).join('')+'</div>':
  '<div class="hl-maxim">'+(c.live?'<b>'+(action?'已'+action[1]+' · 给风味一点时间。':tips[c.vessel])+'</b>':words)+'</div>';
 const label=show?hearthFocusLabel(c,c.elapsed):s.enabled?'合上':'听火';
 return '<div class="r3-research-feedback hl-listen" aria-label="师傅的铜勺" data-vessel="'+c.vessel+'" data-focus="'+(label==='慢火中')+'">'+
  hearthSpoonIcon+body+(c.live&&!s.enabled?'':'<button type="button" data-act="hearth-spoon" '+(show&&s.focusAt!=null?'disabled ':'')+'>'+label+'</button>')+'</div>';
}
export function hearthCookTick(app,c,dt){
 const step=hearthCookSeconds(c,dt);
 if(!hearthSpoonEligible(c)||!c.live||!c.hearthSpoon.enabled)return step;
 const panel=app.querySelector('.hl-listen');
 if(!panel)return step;
 const t=c.elapsed+step;
 const steam=hearthSteamCue(c,t);
 if(steam){
  const next=panel.querySelector('[data-steam-next]');
  if(next&&next.textContent!==steam.text)next.textContent=steam.text;
 }
 for(const beat of steam?[]:hearthBeats(c,t)){
  const row=panel.querySelector('[data-beat="'+beat.type+'"]');
  if(!row||beat.used)continue;
  row.querySelector('s').style.left=(100*beat.level).toFixed(1)+'%';
  if(row.dataset.moment!==beat.kind){
   row.dataset.moment=beat.kind;
   row.querySelector('span').textContent=beat.label;
  }
 }
 const button=panel.querySelector('button'),label=hearthFocusLabel(c,t);
 if(button&&button.textContent!==label){
  button.textContent=label;
  panel.dataset.focus=String(label==='慢火中');
 }
 return step;
}

export function hearthCookReview(r){
 if(!r.hearthSpoon?.enabled||!HEARTH_TECHNIQUES[r.vessel])return '';
 const beats=hearthBeats({vessel:r.vessel,ids:r.ids,dropped:r.events,actions:r.actions,lane:r.facts?.lane},r.duration);
 const steps=r.actions.map(a=>{
  const beat=beats.find(b=>b.type===a.type);
  return beat?'<span data-moment="'+beat.kind+'">'+a.t.toFixed(1)+'s '+beat.name+' · '+(beat.kind==='gold'?'时机':'')+beat.label+'</span>':'';
 }).join('');
 const quality=r.cbVerdict?.baseTier;
 return '<div class="hl-review"><b>'+hearthSpoonIcon+'铜勺手记</b><small>'+(quality?'基础品质 · '+['','普通','良好','优秀'][quality]:'未成菜')+'</small>'+
  '<div>'+(steps||'<span>这次没有动勺</span>')+'</div></div>';
}
