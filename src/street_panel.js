import {pledgeOpen,pledgeKinds,pledgeNames,pledgeTools,pledgeRule,pledgeData,pledgeRank,pledgeProgress} from './street_pledges.js?v=hl4';
import {RECIPES} from './data.js?v=0.15.0-alpha.11';
const name=id=>RECIPES[id]?.name||'招牌菜';
const level=r=>['一','二','三'][Math.min(2,r)];
function goal(k,rank,id){
 const {amount,sat}=pledgeRule(k,rank);
 return k==='table'?'售出 3 种不同菜'+(sat?'，各有一份满意 ≥ '+sat:''):
   k==='care'?amount+' 单满意 ≥ '+sat:name(id)+'售出 1 份，满意 ≥ '+sat;
}
function reward(k,r,id){
 return k==='table'?'前 '+(r+1)+' 单现做各省 2 秒':k==='care'?'前 '+(r+2)+' 单耐心各加 5 秒':
  '优先向 '+r+' 位合口味的客人推荐'+(id?name(id):'这道菜');
}
function seals(n){
 return '<span class="street-seals" aria-label="已集 '+n+' 枚印">'+[1,2].map(i=>'<i class="'+(n>=i?'sealed':'')+'">'+(n>=i?'印':i)+'</i>').join('')+'</span>';
}
export function pledgeLink(s){
 if(!pledgeOpen(s))return '';
 const b=pledgeData(s),a=b?.active;
 return '<button type="button" class="street-invite" data-act="street"><span><b>街坊食签</b><small>'+
 (a?goal(a.kind,a.rank,a.id):b?'选约定 · 挂信物':'门缝里夹了封街坊的信')+'</small></span>'+
 (a?seals(a.nights):'<strong>'+(b?'查看':'拆信')+' ›</strong>')+'</button>';
}
export function pledgePanel(s,menu,thumb,confirm=false){
 const b=pledgeData(s),a=b?.active,t=b?.tool;
 const title='<div class="street-letter"><b>街坊捎来的信</b><p>“上回那顿饭，隔壁几个孩子还念着呢。挑个约定吧，攒够两晚的印，我们送你一件店里用得上的宝贝。”</p></div>';
 const tools=pledgeKinds.filter(k=>pledgeRank(b,k)).flatMap(k=>(k==='house'?b.badges:[null]).map(id=>{
  const on=t?.kind===k&&t.id===id,r=pledgeRank(b,k);
  return '<button class="street-tool" aria-pressed="'+on+'" data-act="street-tool:'+k+':'+(id||'')+'"><span><b>'+pledgeTools[k]+' · '+level(r-1)+'阶</b><small>'+reward(k,r,id)+(id&&!menu.includes(id)?' · 未上菜单':'')+'</small></span><strong>'+(on?'取下':'挂上')+'</strong></button>';
 })).join('');
 const task=a?'<div class="street-job current"><header><b>'+pledgeNames[a.kind]+' · '+level(a.rank)+'阶</b>'+seals(a.nights)+'</header><p>'+goal(a.kind,a.rank,a.id)+'</p><small>'+
  (a.id&&!menu.includes(a.id)?'今晚需先把这道菜放回普通菜单':'达成后可挂'+pledgeTools[a.kind]+' · '+reward(a.kind,Math.min(3,a.rank+1),a.id))+'</small>'+
  (confirm?'<p>退签会清掉本次印记，已得信物保留。</p><button data-act="street-keep">继续攒印</button> <button data-act="street-release">确认退签</button>':'<button class="street-retire" data-act="street-check">换个约定</button>')+'</div>':
  pledgeKinds.map(k=>{
   const r=pledgeRank(b,k),count=b?.marks[k]||0;
   return '<div class="street-job"><header><b>'+pledgeNames[k]+' · '+level(r)+'阶</b><small>'+(count?'兑现 '+count+' 次':'')+'</small></header><p>'+
    (k==='house'?'选一道菜，每晚卖出 1 份，满意 ≥ '+pledgeRule(k,r).sat:goal(k,r))+'</p><small>'+pledgeTools[k]+' · '+reward(k,Math.min(3,r+1))+
    (r===3?'（已满阶）':'')+'</small>'+
    (k==='house'?'<div class="street-dishes">'+menu.map(id=>'<button data-act="street-sign:house:'+id+'">'+thumb(id)+'<span>'+name(id)+'</span></button>').join('')+'</div>':'<button data-act="street-sign:'+k+':">接下约定</button>')+'</div>';
  }).join('');
 return '<section class="street-page">'+(!b?title:'')+'<p>每晚达标盖一印，累计两印兑现。没达标也不丢印。</p>'+task+
  (tools?'<h3>店里的信物 · 只能挂一件</h3>'+tools+'<p>可在开门前更换。挑战和星章考评夜只盖印，信物歇业。</p>':'')+'</section>';
}
export function pledgeNote(p,orders){
 if(!p)return '';
 const a=p.signed,t=p.benefit,result=orders&&a?pledgeProgress(a,orders):p;
 const summary=a?'<b>'+pledgeNames[a.kind]+' · '+(orders?'今晚':p.finished?'两印齐了':p.met?'盖了一印':'未盖印')+'</b>'+
  seals(orders?a.nights:p.nights)+'<small>'+goal(a.kind,a.rank,a.id)+' · '+result.value+'/'+result.amount+'</small>':'';
 const gift=p.finished?'<small>明早去今日目标挂上'+pledgeTools[a.kind]+'，也能在备餐时更换。</small>':'';
 const usage=t?'<small>'+pledgeTools[t.kind]+' · '+(t.kind==='house'?'荐菜 '+p.uses+' 次':(t.kind==='table'?'省时 ':'耐心 +')+p.seconds+' 秒')+'</small>':'';
 return summary||usage?'<div class="street-note">'+summary+gift+usage+'</div>':'';
}
