// Street pledges live with the home restaurant, never the travelling party.
const dayOf=s=>(s.cycle-1)*3+s.day;
export const pledgeOpen=s=>!!s?.cb3Trial&&s.activeWorld!=='cloud'&&dayOf(s)>=2;
export const pledgeKinds=['table','care','house'];
export const pledgeNames={table:'一桌三味',care:'暖心小席',house:'街坊招牌'};
export const pledgeTools={table:'温灶石',care:'迎客茶',house:'招牌木牌'};
export const pledgeData=s=>s.management?.pledges;
const changeable=s=>pledgeOpen(s)&&['forecast','menu','prep'].includes(s.phase)&&!s.service;
export const pledgeRank=(book,k)=>Math.min(3,book?.marks?.[k]||0);
export function pledgeRule(k,rank){
 const level=Math.min(2,rank);
 return k==='table'?{amount:3,sat:level?[0,65,72][level]:0}:
  k==='care'?{amount:3+level,sat:75}:{amount:1,sat:65+level*5};
}
export function signPledge(s,k,id,menu){
 if(!changeable(s)||!pledgeKinds.includes(k)||pledgeData(s)?.active)return false;
 if(k==='house'&&(!menu.includes(id)||!s.recipes[id]))return false;
 const book=s.management.pledges??={marks:{},badges:[],tool:null};
 book.active={kind:k,id:k==='house'?id:null,rank:pledgeRank(book,k),start:dayOf(s),nights:0};
 return true;
}
export function releasePledge(s){
 const b=pledgeData(s);
 if(!changeable(s)||!b?.active)return false;
 b.active=null;return true;
}
export function mountToken(s,k,id){
 const b=pledgeData(s);
 if(!changeable(s)||!b||!pledgeKinds.includes(k)||!pledgeRank(b,k))return false;
 if(k==='house'&&!b.badges.includes(id))return false;
 b.tool=b.tool?.kind===k&&(k!=='house'||b.tool.id===id)?null:{kind:k,id:k==='house'?id:null};
 return true;
}
export function startPledgeShift(s,judged){
 const b=pledgeData(s),v=s.service;
 if(!pledgeOpen(s)||!v||v.street||(!b?.active&&!b?.tool))return;
 const k=b.tool?.kind,rank=pledgeRank(b,k);
 v.street={day:dayOf(s),signed:b.active?{...b.active}:null,benefit:!judged&&rank?{...b.tool,rank}:null,judged:!!judged,uses:0,seconds:0};
}
export function streetRecommendation(v,o,stocked){
 const p=v.street,a=p?.benefit;
 if(a?.kind!=='house'||p.uses>=a.rank||o.regularRequest||o.streetPick)return null;
 const dish=stocked.find(x=>x.id===a.id&&x.score>=50);
 if(!dish)return null;
 o.streetPick=true;p.uses++;return dish;
}
export function streetWelcome(v,o){
 const p=v.street,a=p?.benefit;
 if(a?.kind!=='care'||p.uses>=2+a.rank||o.streetTea)return 0;
 o.streetTea=true;p.uses++;p.seconds+=5;return 5;
}
export function streetStove(v,st,o){
 const p=v.street,a=p?.benefit;
 if(a?.kind!=='table'||p.uses>=1+a.rank||o.streetStove)return;
 const pot=v.stations[st],cut=Math.min(2,pot.left-1);
 if(cut<=0)return;
 pot.left-=cut;o.streetStove=cut;p.seconds+=cut;p.uses++;
 v.stationStats[st].secondsSaved+=cut;
}
export function pledgeProgress(a,orders){
 const {amount,sat}=pledgeRule(a.kind,a.rank);
 const meals=orders.filter(o=>o.status==='served'&&o.recipeId&&o.sat>=sat);
 const value=a.kind==='table'?new Set(meals.map(o=>o.recipeId)).size:
  a.kind==='care'?meals.length:meals.filter(o=>o.recipeId===a.id).length;
 return {amount,value,met:value>=amount};
}
export function settlePledge(s){
 const b=pledgeData(s),p=s.service?.street;
 if(!pledgeOpen(s)||!b||!p||p.day!==dayOf(s)||b.lastDay>=p.day||!s.report)return;
 b.lastDay=p.day;
 const receipt=s.report.street={...p},a=b.active;
 if(!a||p.signed?.kind!==a.kind||p.signed.start!==a.start||p.signed.id!==a.id)return;
 const result=pledgeProgress(a,s.service.orders);
 if(result.met)a.nights++;
 Object.assign(receipt,{...result,nights:a.nights,finished:a.nights>=2});
 if(!receipt.finished)return;
 b.marks[a.kind]=(b.marks[a.kind]||0)+1;
 if(a.kind==='house'&&!b.badges.includes(a.id))b.badges.push(a.id);
 b.active=null;
}
