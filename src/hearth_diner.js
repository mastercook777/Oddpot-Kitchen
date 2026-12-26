// One warm pot for a single guest. Read from the live shift, never a second queue.
import {totalBusinessDay,firstChallenge,ldFixedEventsRetired,formalCBChapter} from './engine.js?v=hl1';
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
 const v=s?.service,tea=hearthTeaUsed(v);
 if(s?.phase!=='report'||!tea)return '';
 const o=v.orders.find(o=>o.id===tea.order);
 if(!o)return '';
 const result=o.status==='served'?`已上菜 · 满意 ${o.sat}`:'未完成上菜';
 return `<section class="ht-report">${hearthTeaCup}<div><b>${hearthTeaWho(o)} · ${hearthTeaDish(o)}</b><small>${tea.kind==='refill'?'续茶':'配茶'}${hearthTeaBenefit(tea.kind)} · ${result}</small></div></section>`;
}
