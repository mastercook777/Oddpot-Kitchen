// One warm pot for a single guest. Read from the live shift, never a second queue.
import {hearthRelayOffer,crewRoleName,totalBusinessDay,firstChallenge,ldFixedEventsRetired,formalCBChapter} from './engine.js?v=cb3-cloud02';
import {RECIPES,CUSTOMERS} from './data.js';

const hearthTeaWait = new Set(['queued','cooking','pickup','carried','delivering']);
const hearthTeaStages = {queued:'等开锅',cooking:'烹饪中',pickup:'等取餐',carried:'端菜中',delivering:'送餐中',eating:'用餐中'};
const hearthTeaCup = `<svg viewBox="0 0 48 42" aria-hidden="true" class="ht-cup" fill="none" stroke-linejoin="round">
 <path d="M6 34q15 9 31 0" stroke="#714126" stroke-width="5" stroke-linecap="round"/>
 <path d="M6 33q15 7 31 0" stroke="#ffda8a" stroke-width="3.6" stroke-linecap="round"/>
 <path d="M32 19Q45 14 43 22T32 29" stroke="#d4a057" stroke-width="4"/>
 <path d="M6 15q1 19 15 19t15-19" fill="#8b481f" stroke="#5c351f" stroke-width="2"/>
 <path d="M7 16q1 16 14 16t14-16" fill="#63a37b"/>
 <path d="M8 16q1 10 7 13l2-10" fill="#9ac998"/>
 <ellipse cx="21" cy="15.5" rx="15" ry="5.2" fill="#fbd99b"/>
 <ellipse cx="21" cy="15" rx="12" ry="3.3" fill="#934321"/>
 <ellipse cx="21" cy="16" rx="10.5" ry="2" fill="#ec9e40"/>
 <path d="M13 15q3-2 6-1M16 9c3-4-4-4-2-7m9 7c4-3-3-4 0-8m6 9c3-2 0-5 1-6" stroke="#fff1c1" stroke-width="2.2" stroke-linecap="round"/>
 <path d="M22 29q-1-6 6-6-1 6-6 6Z" fill="#ffe394"/>
</svg>`;

function hearthTeaNight(s) {
 const v=s?.service;
 return !!(s?.phase==='service' && v?.walkable && !s.cook && !v.done && !v.breakAt &&
  ldFixedEventsRetired(s) && formalCBChapter(s) && totalBusinessDay(s)>=2 &&
  !firstChallenge(s) && !v.ratingAttempt && !v.secondStarStage && !v.thirdStarJudgeIds?.length);
}
const hearthTeaUsed = v => v?.events?.find(e=>e.type==='hearth_tea');
const hearthTeaWho = o => `${o.tableId+1} 桌${o.seatId===1?'右席':'左席'} · ${CUSTOMERS[o.segment]?.name||'旅客'}`;
const hearthTeaDish = o => RECIPES[o.recipeId]?.name||'料理';
const hearthTeaBenefit = kind => kind==='refill'?'耐心 +6 秒':'满意 +5';

export function hearthTeaOrders(s) {
 const v=s?.service;
 if(!hearthTeaNight(s)||hearthTeaUsed(v))return [];
 const choices=[];
 for(const o of v.orders){
  if(!Number.isInteger(o.tableId)||o.tableId<0||o.tableId>=v.tableCount||!RECIPES[o.recipeId]||!o.id)continue;
  const wait=o.patience-(v.time-o.arrival);
  const kind=o.status==='eating'?'pair':hearthTeaWait.has(o.status)&&wait>=0?'refill':null;
  if(!kind)continue;
  choices.push({o,kind,wait,action:`hearth-tea:${kind}:${encodeURIComponent(o.id)}`});
 }
 return choices.sort((a,b)=>a.kind===b.kind?a.wait-b.wait:a.kind==='refill'?-1:1);
}

export function serveHearthTea(s,action) {
 if(!s?.service?.paused)return false;
 const offer=hearthTeaOrders(s).find(c=>c.action===action);
 if(!offer)return false;
 const {o,kind}=offer,v=s.service;
 // The service clock is integer-based. Animation begins at the saved subsecond.
 const t=v.time+(v.clockAccumulator||0);
 if(kind==='refill')o.patience+=6;
 else o.ldEventMood=(o.ldEventMood||0)+5;
 o.hearthTea={kind,t};
 v.events.push({type:'hearth_tea',order:o.id,kind,t});
 return true;
}

export function hearthTeaButton(s) {
 if(!hearthTeaNight(s)||s.service.paused||hearthTeaUsed(s.service))return '';
 const choices=hearthTeaOrders(s),urgent=choices.some(c=>c.kind==='refill'&&c.wait<=8);
 return `<button type="button" data-act="hearth-pause" class="ht-bell" data-tone="${urgent?'urgent':choices.length?'ready':'waiting'}" aria-label="暂停营业，查看炉边茶壶">${hearthTeaCup}<span>${urgent?'续茶':'奉茶'}</span></button>`;
}

export function hearthTeaPause(s) {
 if(!hearthTeaNight(s)||!s.service.paused)return '';
 const v=s.service,tea=hearthTeaUsed(v),guest=tea&&v.orders.find(o=>o.id===tea.order);
 const choices=hearthTeaOrders(s);
 const rows=choices.map(({o,kind,wait,action})=>{
  const refill=kind==='refill',urgent=refill&&wait<=8;
  const note=refill?`${hearthTeaStages[o.status]} · 余 ${Math.max(0,Math.ceil(wait))} 秒`:'用餐中 · 还未点评';
  return `<button type="button" data-act="${action}" class="ht-row" data-urgent="${urgent}">
   <span class="ht-order"><b>${hearthTeaWho(o)}</b><span>${hearthTeaDish(o)}</span><small>${note}</small></span>
   <span class="ht-offer"><b>${refill?'续茶':'配茶'}</b><small>${hearthTeaBenefit(kind)}</small></span>
  </button>`;
 }).join('');
 return `<section class="v075-pause-screen ht-pause" aria-label="暂停营业，炉边茶壶">
  <header>${hearthTeaCup}<div><strong>炉边茶壶</strong><small>营业暂停 · 今晚${tea?'已奉茶':'仅一盏'}</small></div></header>
  <p>师傅的手记里夹着一片茶叶。<br>“赶路的润润喉，吃上热菜的留口回甘。”</p>
  <div class="ht-list">${guest?`<div class="ht-receipt" role="status">${hearthTeaWho(guest)} · ${hearthTeaDish(guest)}<br><b>${hearthTeaBenefit(tea.kind)}</b></div>`:rows||'<div class="ht-receipt">等客人点了菜，再来奉茶吧。</div>'}</div>
  <button type="button" class="ht-resume" data-act="toggle-service">${guest?'继续营业':'留着茶，继续营业'}</button>
 </section>`;
}

export function hearthTeaReport(s){
 const hot=s?.phase==='report'&&s.service?.orders?.filter(o=>o.status==='served'&&o.hearthHot&&o.deliveryMode==='hero');
 const summary=hot?.length?`<section class="ht-report"><div><b>亲送热菜 ${hot.length} 份 · 最高连送 ${Math.max(...hot.map(o=>o.hearthHot.chain||1))} 份</b><small>趁热上桌 · 满意累计 +${hot.reduce((n,o)=>n+(o.hearthHot.bonus||0),0)}（每位满分 100）</small></div></section>`:'';
 const calls=s?.phase==='report'&&s.service?.orders?.filter(o=>o.hearthRelay);
 const swaps=calls?.length?`<section class="ht-report"><div><b>换灶 ${calls.length} 次</b><small>接手的订单中，${calls.filter(o=>o.status==='served').length} 份送到了客人桌上</small></div></section>`:'';
 return summary+swaps+hearthTeaReceipt(s);
}
function hearthTeaReceipt(s){
 const v=s?.service,tea=hearthTeaUsed(v);
 if(s?.phase!=='report'||!tea)return '';
 const o=v.orders.find(o=>o.id===tea.order);
 if(!o)return '';
 const result=o.status==='served'?`已上菜 · 满意 ${o.sat}`:'未完成上菜';
 return `<section class="ht-report">${hearthTeaCup}<div><b>${hearthTeaWho(o)} · ${hearthTeaDish(o)}</b><small>${tea.kind==='refill'?'续茶':'配茶'}${hearthTeaBenefit(tea.kind)} · ${result}</small></div></section>`;
}

// Copy follows the actual chef zone, plate, clock and crew, including old shifts.
export function hearthGuideCopy(s,g){
 const v=s?.service;
 if(!s?.cb3Trial||s.activeWorld==='cloud'||!v?.walkable||!g)return null;
 const now=v.time+(v.clockAccumulator||0);
 const delivered=v.orders.find(o=>o.hearthHot&&now>=o.hearthHot.at&&now-o.hearthHot.at<1.1);
 const hot=g.hotLeft>0?'热菜 '+g.hotLeft.toFixed(1)+'秒':'';
 const patience=g.patience!=null?'耐心余 '+Math.ceil(g.patience)+'秒':'';
 const table=(g.table+1)+' 号桌';
 if(g.mode==='serve'){
  const expanded=(s.dining?.tableCount||v.tableCount||2)>2;
  const side=(expanded?['左下','右下','左上','右上']:['左','右'])[g.table];
  const tip=v.hero?.delivered&&side?'靠近'+side+'桌，稍停半秒':'找桌沿的号码，靠近半秒';
  return {title:'送至 '+table+' · '+(hot||hearthTeaDish(g)),
   detail:g.near?'站稳，马上上菜':g.viaGap?'先穿过中间缺口':tip};
 }
 if(delivered)return {title:'亲送热菜 ×'+delivered.hearthHot.chain,detail:(delivered.tableId+1)+' 号桌 · 满意最高 +4'};
 if(g.mode==='pickup'){
  const automatic=g.waiter?'跑堂可代送':g.selfLeft>0&&g.selfLeft<=g.patience?Math.ceil(g.selfLeft)+' 秒后自取':'';
  const prompt=g.viaGap?'穿过中间缺口，再往左':'走到出餐台前的金印';
  return {title:'左侧取餐 · '+(hot||hearthTeaDish(g)),
   detail:g.near?'站稳，马上端起':automatic&&(g.waiter||!hot)?(g.viaGap?'穿过缺口':'靠近金印')+' · '+automatic:prompt};
 }
 if(g.station){
  if(g.relief&&!g.clearing){
   const name=crewRoleName(s,g.relief.role);
   if(!g.helper)return {title:name+'来接'+g.label,detail:'可以先走，接手后继续煮'};
   return {title:name+'守'+g.label+' · '+Math.ceil(g.work)+'秒',detail:g.near?'一起看火 · '+patience:table+' · '+patience};
  }
  const action=g.near?'留在':g.helper?'帮厨在':'前往';
  const work=g.work?Math.ceil(g.work)+'秒':'开锅';
  return {title:action+g.label+' · '+work,
   detail:g.clearing?'客人已走，清锅接下一单':g.viaGap?'从中间缺口回后厨':g.near||g.helper?table+' · '+patience:'站到灶前金印处开火'};
 }
 const active=v.orders.find(o=>['eating','review','delivering'].includes(o.status));
 if(active)return {title:(active.tableId+1)+' 号桌 · '+({eating:'用餐中',review:'正在点评',delivering:'跑堂送餐中'})[active.status],detail:hearthTeaDish(active)};
 const arrivals=v.orders.filter(o=>!['served','rejected','left'].includes(o.status));
 return arrivals.length?{title:'等客人点单',detail:'接单后，去有金印的灶前'}:{title:'客人已离席',detail:'正在收拾餐厅'};
}

const relayLabels={WOK:'左灶',POT:'右灶',CENTER:'中灶'};
const relayArrow='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"><path d="M3 7h17l-4-4M21 17H4l4 4"/></svg>';
const relayFlame='<svg aria-hidden="true" viewBox="0 0 16 20"><path fill="#ffe48c" d="M7 0Q15 6 15 12a7 7 0 1 1-14 0q0-3 3-6l1 4Q9 5 7 0Z"/><path fill="#e07822" d="M8 9q6 8 0 9-5-1 0-9Z"/></svg>';

// An optional second use of the same stove, anchored next to the burst.
// This reads simulated time only. Pausing or refreshing cannot move the cook.
export function syncHearthRelay(skill,s){
 let button=skill.nextElementSibling;
 if(!button?.classList.contains('ht-relay'))button=null;
 const v=s?.service;
 const offer=v&&hearthRelayOffer(s);
 const relay=v?.orders?.find(o=>o.hearthRelay?.until>v.time)?.hearthRelay;
 const item=relay||offer;
 if(!item){button?.remove();return;}
 if(!button){
  button=document.createElement('button');
  button.type='button';
  button.className='ht-relay';
  button.innerHTML='<b>'+relayArrow+'<span></span>'+relayFlame+'<i>1</i></b><small></small>';
  skill.after(button);
 }
 for(const prop of ['--r32-skill-x','--r32-skill-y']){
  const value=skill.style.getPropertyValue(prop);
  if(value!==button.style.getPropertyValue(prop))button.style.setProperty(prop,value);
 }
 const stamp=relay?'moving':offer.token+offer.available;
 const countdown=relay?Math.max(0,Math.ceil(10*(relay.until-v.time-(v.clockAccumulator||0)))):null;
 const sig=stamp+countdown;
 if(button.dataset.stamp===sig)return;
 button.dataset.stamp=sig;
 const name=crewRoleName(s,item.role),to=relayLabels[item.to],from=relayLabels[item.from];
 const task=name+'接'+to;
 button.disabled=!!relay||!offer.available;
 button.dataset.moving=String(!!relay);
 if(!relay)button.dataset.act=offer.token;
 else delete button.dataset.act;
 button.querySelector('span').textContent=relay?task:'换灶';
 button.querySelector('small').textContent=relay?(countdown/10).toFixed(1)+' 秒到位':!offer.available?'精力不足':offer.swap?'你接'+from:task;
 button.setAttribute('aria-label',relay?task+'，正在赶来':('换灶，消耗 1 点精力，'+task+(offer.swap?'，你接'+from:'')));
}
