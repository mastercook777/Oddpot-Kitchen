import {HARVEST_SECONDS} from './field_v04.js?v=cb3-cloud02';
// Artwork at the edge of the playfield. All controls still go through app's real buttons.
export function hearthPhase(phase){
 const dusk=phase==='prep',night=['service','report','upgrade'].includes(phase);
 const circle=night?'<path fill="#fff1b0" d="M26 6A13 13 0 1 0 39 25Q20 29 26 6ZM34 8L36 13L41 15L36 17L34 22L32 17L27 15L32 13Z"/>':
  '<path stroke="#ffda78" stroke-width="2.7" stroke-linecap="round" d="M24 4V8M6 22H10M38 22H42M11 9L14 12M37 9L34 12"/><circle cx="24" cy="22" r="10" fill="'+(dusk?'#ff9a4a':'#ffcd50')+'"/><circle cx="22" cy="20" r="7.5" fill="'+(dusk?'#ffcb74':'#ffe886')+'"/>';
 return '<svg class="hl-clock" viewBox="0 0 48 48" aria-hidden="true">'+circle+
  '<path d="M3 28Q10 19 19 26T45 24C42 46 11 52 3 28Z" fill="#427a69"/><path d="M4 30L12 23L21 30Q26 33 34 28L43 27Q38 40 24 40Q11 40 4 30Z" fill="#224639"/><path d="M5 29Q9 42 24 42T43 29M9 29Q13 39 24 39T39 29" stroke="#d0ab69" stroke-width="1.5" fill="none"/></svg>';
}
export function hearthRoute(risk){
 // Field journal stamps: a forager's basket or crossed blade and buckler.
 return '<svg class="hl-route" viewBox="0 0 56 56" aria-hidden="true" stroke="#57321f" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6">'+(risk?
 '<path fill="#dda143" d="M7 7L17 11L42 39L36 44L9 17Z"/><path stroke="#fff2ad" d="M12 13L35 37"/><path stroke-width="7" d="M37 38L48 50"/><path stroke="#a56135" stroke-width="3" d="M37 38L47 49"/><path stroke-width="6" d="M31 44L44 31"/><path fill="#ffc468" d="M32 44L45 31L42 29L30 41Z"/><path fill="#f0af57" d="M31 8Q36 13 49 14Q51 36 31 46Q11 37 13 14Q25 13 31 8Z"/><path fill="#a74628" d="M31 14L44 18Q44 33 31 40Q18 32 18 18Z"/><path fill="#ffe09b" d="M31 19L37 26L31 34L25 26Z"/>':
 '<path d="M21 34L16 12Q33 10 31 30" fill="#eed198"/><path fill="#e3592e" d="M3 24C7 6 24 5 33 14Q36 19 34 23Q19 20 8 28Z"/><path stroke-width="4" stroke="#ffe598" d="M12 19H12M21 14H23"/><path fill="#91b04d" d="M28 33Q28 15 49 10Q51 30 28 33ZM34 34Q43 22 53 24Q50 37 34 34Z"/><path d="M39 19L29 32"/><path fill="#d7853c" d="M7 31H49L43 47Q27 53 13 47Z"/><path stroke="#f4b55d" d="M15 40Q29 44 42 40M19 33L22 46M28 35V48M37 33L34 46"/><path stroke-width="6" d="M8 31Q26 38 49 31"/><path stroke="#ffd17e" d="M8 30Q26 37 49 30"/>')+'</svg>';
}
export function hearthScene(app,game,overlay,title=false){
 const phase=title?'title':game.phase;
 const html=document.documentElement;
 html.dataset.hearth=phase;
 const playing=!overlay&&((phase==='field'&&game.field?.action&&game.field.segmentStatus!=='choice'&&!game.field.activeEvent)||(phase==='service'&&game.service?.walkable&&!game.service.done&&!game.service.breakAt&&!game.service.paused));
 let legend=document.getElementById('hl-keys');
 if(!playing){legend?.remove();return}
 if(!legend){
  legend=document.createElement('aside');
  legend.id='hl-keys';legend.setAttribute('aria-label','键盘操作');
  document.body.append(legend);
 }
 legend.innerHTML='<span><kbd>WASD</kbd> 移动</span><span><kbd>空格</kbd> 技能</span>'+
  (phase==='service'?'<span><kbd>P</kbd> 暂停</span>':'<span><kbd>B</kbd> 背包</span>');
}
export function hearthKey(e,app){
 if(e.repeat||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.isComposing||e.target?.closest?.('input,textarea,select,summary,[contenteditable]'))return;
 const key=e.code;
 const focused=key==='Space'&&e.target?.closest?.('button,a');
 // Escape restores focus to the pack. Enter still operates it, Space belongs to the weapon.
 const pack=focused&&focused.dataset?.act==='field-bag'&&app.querySelector('.action-forest')&&!app.querySelector('.sheet,.sheet-backdrop,.nf-stage-dialogue');
 if(focused&&!pack)return;
 if(pack)e.preventDefault();
 const talk=app.querySelector('.nf-stage-dialogue');
 const shell=app.querySelector('.game-shell');
 let target;
 if(talk){
  if(key==='Space'&&!talk.querySelector('.nf-choices:not([inert])'))target=talk.querySelector('button[data-act="nf-next"]');
 }else if(shell&&!shell.querySelector('.sheet,.sheet-backdrop,.cb3-result-modal,[data-z2d3-event-key]')){
  const mode=shell.dataset.ui2Mode;
  if(mode==='field')target=key==='KeyB'?shell.querySelector('[data-act="field-bag"]'):key==='Space'?shell.querySelector('[data-act="skill"]'):null;
  if(mode==='service')target=key==='KeyP'?shell.querySelector('[data-act="toggle-service"]'):key==='Space'?shell.querySelector('[data-act="hero-special"]'):null;
 }
 if(!target||target.disabled||target.closest('[hidden],[inert]')||!target.getClientRects().length)return;
 e.preventDefault();target.click();
}

// Always point to a real objective, including when the last target was picked up before the boss.
export function hearthBearing(f){
 const n=f.nodes?.find(q=>q.key==='target'),boss=f.segmentIndex===3&&f.enemies?.find(e=>e.isBoss&&e.hp>0);
 const goal=n&&!n.claimed?n:boss;
 if(!goal||!f.pos)return null;
 const dx=goal.x-f.pos.x,dy=goal.y-f.pos.y,near=dx*dx+dy*dy<3.24;
 const guarding=goal.type==='combat'&&f.enemies?.some(e=>e.hp>0&&Math.hypot(e.x-goal.x,e.y-goal.y)<3);
 return {degrees:Math.round(Math.atan2(dx,-dy)*180/Math.PI),
  label:goal===boss?'击败头领':guarding?'清除守卫':near?'靠近采集':'寻找目标'};
}
export function hearthCompass(f){
 if(!hearthBearing(f))return '';
 return '<div class="hl-trail" aria-label="目标方向"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#174438" stroke="#e1ad5e" stroke-width="2"/><path d="M24 4V8M4 24H8M40 24H44M24 40V44" stroke="#ffc672" stroke-width="2"/><g><path fill="#da6844" stroke="#fca456" d="M24 8L31 25H17Z"/><path fill="#fff3c9" d="M24 40L31 24H17Z"/><circle fill="#683620" stroke="#ffd679" stroke-width="2" cx="24" cy="24" r="4"/></g></svg><span><b>寻找目标</b><small>拖动场景移动</small></span></div>';
}
export function hearthGuide(root,f){
 const guide=root.querySelector('.hl-trail');
 if(!guide)return;
 const b=hearthBearing(f);guide.hidden=!b;
 if(!b)return;
 const arrow=guide.querySelector('g'),angle='rotate('+b.degrees+' 24 24)';
 if(arrow.getAttribute('transform')!==angle)arrow.setAttribute('transform',angle);
 const label=guide.querySelector('b');
 const collecting=f.harvestProgress>0;
 const text=collecting?'采集中':b.label,detail=guide.querySelector('small');
 if(label.textContent!==text)label.textContent=text;
 const hint=collecting?'停留 '+Math.max(.1,Math.ceil((HARVEST_SECONDS-f.harvestProgress)*10)/10).toFixed(1)+' 秒':b.label==='靠近采集'?'靠近后稍停':'拖动场景移动';
 if(detail&&detail.textContent!==hint)detail.textContent=hint;
}

// Count raw portions only; already prepared dishes and reserved specials are not interchangeable.
export function hearthSharedStock(dishes,stock){
 const common=new Map();
 for(const dish of dishes){
  if(!dish?.ingredientIds)continue;
  const counts=new Map();
  for(const id of dish.ingredientIds)counts.set(id,(counts.get(id)||0)+1);
  for(const [id,n] of counts){
   const hit=common.get(id)||{id,uses:0,perDish:n};
   hit.uses++;hit.perDish=Math.min(hit.perDish,n);common.set(id,hit);
  }
 }
 return [...common.values()].filter(x=>x.uses>1)
  .map(x=>({...x,limit:Math.max(0,Math.floor((stock[x.id]||0)/x.perDish))}))
  .sort((a,b)=>a.limit/a.uses-b.limit/b.uses||b.uses-a.uses)[0]||null;
}

export function hearthPackHint(f){
 const loose=f.nodes?.find(n=>!n.claimed&&/^boss-reward-/.test(n.key));
 if(loose)return '首领奖励未捡';
 if(f.nodes?.some(n=>!n.claimed&&/-drop-/.test(n.key)))return '还有掉落物';
 return Object.values(f.bag||{}).some(n=>n>0)?'带回收获':'背包空空';
}
