import {ING,RECIPES} from './data.js?v=0.15.0-alpha.8';
import {CLOUD_VOYAGES,cloudDinerEnabled,cloudDinerCapacity,cloudDinerBooking,cloudDinerProgram,cloudDinerCanBook,bookCloudDiner,cloudVoyageOpen,cloudReviewOffer,cloudCourseName,cloudCourseFits,cloudTicketTally,cloudBasketQuote} from './cloud_diner.js?v=cb3-cloud02';
import {harborPortrait} from "./harbor_portraits.js?v=cb3-cloud02";
import {prepStockForecast,portCableTarget,STEAMER_COST,ROOM_EXPANSION_COST,FOURTH_TABLE_COST,THIRD_KITCHEN_BUNDLE_COST,CREW_ROLES,crewRoleName,crewWage,roomExpansionAvailable,steamerAvailable,thirdKitchenBundleAvailable,expandDiningRoom,buySteamer,buyThirdKitchenBundle,hireCrew,formalCBChapter,MANAGED_FREIGHT_FOCUS,FERRY_SUPPLY_PACKS,managedFreightStatus,configureManagedFreight,claimManagedFreight,ferrySupplyAvailable,redeemFerrySupply,buyCloudBasket,totalBusinessDay,setCrewDuty} from './engine.js?v=cb3-cloud02';

const cbillButton=(act,label,disabled=false,selected=false)=>'<button type="button" class="cbill-button" data-act="cloud-diner:'+act+'"'+(disabled?' disabled':'')+(selected?' aria-pressed="true"':'')+'>'+label+'</button>';
const cbillRow=(title,detail,action='')=>'<div class="cbill-row"><div><strong>'+title+'</strong><small>'+detail+'</small></div>'+action+'</div>';
const cbillNote=(text,warn=false)=>'<div class="cbill-note'+(warn?' cbill-warn':'')+'">'+text+'</div>';
const cbillItems=items=>Object.entries(items).filter(([,n])=>n>0).map(([id,n])=>ING[id].name+'×'+n).join('、');
const cbillSummary=(name,html,open=false)=>'<details'+(open?' open':'')+'><summary>'+name+'</summary>'+html+'</details>';
const cbillName=booking=>cloudDinerProgram(booking)?.name||'堂食';

function cloudBookingSheet(s){
  const booking=cloudDinerBooking(s),program=cloudDinerProgram(booking),p=s.cloudProgress;
  const review=cloudReviewOffer(s);
  const keepsakes=p.keepsakes||[],heat=keepsakes.includes('waiter')?10:8;
  let html='';
  if(!cloudDinerCanBook(s))return '';
  if(program){
    const crafts=formalCBChapter(s)?.crafts||{};
    const ready=new Map(s.menu.map(id=>[id,(s.prepVariants?.[id]||[]).filter(plate=>plate.variantId===crafts[id]?.variantId).length]));
    const plan=program.courses.map((course,i)=>{
      const eligible=s.menu.filter(id=>id!==s.premiumMenu?.recipeId&&cloudCourseFits(course,id,crafts[id]));
      const prepared=eligible.find(id=>ready.get(id)>0);
      if(prepared)ready.set(prepared,ready.get(prepared)-1);
      const meals=prepared?'已备 · '+RECIPES[prepared].name:eligible.length?'可备 · '+eligible.map(id=>RECIPES[id].name).join(' / '):'<b class="cbill-warn">缺菜，需换菜单</b>';
      return '<span class="cbill-sailing"><b>'+(i+1)+' 班 · '+cloudCourseName(course,keepsakes)+'</b><span>'+meals+'</span></span>';
    });
    html+=cbillRow('今夜 · '+program.name,plan.join(''),cbillButton('cancel','改为堂食'));
  }
  if(review){
    const booked=booking?.kind==='review';
    const conditions='三席签收两席，整晚至少出餐 '+review.served+' 份，平均满意 '+review.sat+'。';
    const reason=review.ready?'':cbillNote('还需'+review.missing.join('、'),true);
    html+=cbillRow(review.name,review.brief+conditions+reason,cbillButton('review:'+review.rank,booked?'已约评':'约今夜',booked||!review.ready,booked));
  }
  if(!p.flags?.orders)return html;
  const rows=Object.entries(CLOUD_VOYAGES).filter(([id])=>cloudVoyageOpen(s,id)).map(([id,route])=>{
    const signed=p.stamps?.[id]||0,booked=booking?.id===id;
    const stamp=signed?'<span class="cbill-stamp">签 '+signed+'</span>':'';
    return cbillRow(route.name+stamp,route.brief.replace('8 秒',heat+' 秒')+' 船酬 '+route.fee+' 金。',cbillButton('voyage:'+id,booked?'已接':booking?'改接':'接单',booked,booked));
  });
  html+='<div class="cbill-brief">每波一位持票客，照船期各留一份合适的备餐。普通船单至少两人签收。每晚只接一趟，约评当晚停接船单。</div>'+rows.join('');
  if(cloudVoyageOpen(s,'twin'))html+=cbillNote('双港备料 · 去两地货梯换边境香辛箱，或开香辛航线。喷火椒和云谷米用炒锅，跳跳蒜瓣和雷羽蛋用蒸笼。别忘了再备一份本地蒸饭或蒸羹。');
  return html;
}

function cloudBasketSheet(s){
  const q=cloudBasketQuote(s);
  let html='';
  if(q){
    const description=cbillItems(q.items)+'。'+(q.portions?'按余钱补至每菜 '+q.portions+' 份，仅送本地常用料，每天一船。':'应急鸡香饭两份，记得上菜牌。'+(q.credit?'打烊后用余钱还款，还清可再赊。':''));
    html=cbillRow('值班菜筐',description,cbillButton('basket',(q.credit?'赊 ':'购 ')+q.cost+' 金',!q.credit&&s.coins<q.cost));
  }
  if(s.cloudProgress.supplyDebt>0)html+=cbillNote('菜筐尚欠 '+s.cloudProgress.supplyDebt+' 金，打烊付完工钱再还。',true);
  return html;
}

function cloudWorksSheet(s){
  const p=s.cloudProgress,flags=p.flags||{},tables=s.dining.tableCount;
  const night=s.phase==='upgrade';
  let html='';
  if(tables<4){
    const cost=tables===2?ROOM_EXPANSION_COST:FOURTH_TABLE_COST;
    const need=tables===2?'第 3 天起，口碑至少 2。':'云港一星后开放。';
    html+=cbillRow('添第 '+(tables+1)+' 桌',need+'每桌能多坐两人。',cbillButton('table',cost+' 金',!roomExpansionAvailable(s)));
  }
  if(flags.steam){
    html+=s.kitchen.steamerOwned?cbillNote('蒸笼已通汽。云谷米配鸡肉蒸饭，雷羽蛋配浮苔叶蒸羹。研发收录后换入菜单，备餐时记得换上蒸笼。'):
      cbillRow('云汽蒸笼',p.explored?'可蒸菜，也可带去冒险。':'先完成云港探索。',cbillButton('steamer',STEAMER_COST+' 金',!steamerAvailable(s)));
  }
  if(flags.helper2&&!s.kitchen.thirdUnlocked){
    html+=cbillRow('第三厨位 · 小栖','四桌后可聘请。每晚工钱 '+crewWage('helper2')+' 金，炒、煮、蒸能同时开工。',cbillButton('kitchen',THIRD_KITCHEN_BUNDLE_COST+' 金',!thirdKitchenBundleAvailable(s)));
  }
  for(const role of ['waiter','waiter2']){
    if(!flags[role]||s.crew?.[role]?.hired)continue;
    const cost=CREW_ROLES[role].hireCost;
    const allowed=(night||s.phase==='prep')&&s.coins>=cost&&(role!=='waiter2'||p.stars>0);
    html+=cbillRow('聘请'+crewRoleName(s,role),'跑堂送餐，每晚 '+crewWage(role)+' 金。'+(role==='waiter2'?'一星后可双人送餐。':''),cbillButton('hire:'+role,cost+' 金',!allowed));
  }
  if(html&&!night)html+='<div class="cbill-brief">打烊后添置设备，备餐时也能聘请跑堂。</div>';
  if(s.phase==='prep'){
    const crew=Object.keys(CREW_ROLES).filter(role=>s.crew?.[role]?.hired);
    const wages=crew.reduce((sum,role)=>sum+(s.crew[role].onDuty?crewWage(role,s.crew[role].level):0),0);
    html+=cbillSummary('今夜排班 · 工钱 '+wages+' 金',crew.map(role=>{
      const c=s.crew[role];
      return cbillRow(crewRoleName(s,role),crewWage(role,c.level)+' 金 / 晚 · '+(c.onDuty?'当班':'休息'),cbillButton((c.onDuty?'rest:':'work:')+role,c.onDuty?'休息':'当班'));
    }).join(''),s.coins<wages);
  }
  const effects={helper:'阿岚 · 首波耐心 +3 秒',helper2:'小栖 · 蒸制缩短 1 秒',waiter:'小羽 · 持票蒸菜保温延至 10 秒',waiter2:'小澜 · 持票客耐心 +4 秒'};
  const gifts=(p.keepsakes||[]).filter(id=>Object.hasOwn(effects,id));
  if(gifts.length)html+=cbillNote(gifts.map(id=>effects[id]).join('<br>'));
  return html?cbillSummary('添桌与伙伴 · '+tables+' 桌 '+s.kitchen.slots.length+' 灶',html,night||s.phase==='prep'):'';
}

function cloudFreightSheet(s){
  if(!s.cloudProgress.flags?.freight)return '';
  // managedFreightStatus initializes an old save when used directly.
  const state=managedFreightStatus({...s});
  const hints={spice:'火椒炒云米，跳跳蒜配雷羽蛋蒸。',forest:'幽光蘑菇和浮苔叶煮成浓汤。',hunt:'野牛肉炒酸铃果，土豆配云谷米煲。'};
  let html='<div class="cbill-brief">回边境开店，卖出一份就能拿到当日委托。每晚至多一张，每张换一箱，每天限领一箱。</div>';
  if(state.pending)html+=cbillRow('旧馆来货',cbillItems(state.pending.items),cbillButton('claim','收货',!state.canClaim));
  const source=state.keeper?'旧仓有 '+state.oldCoins+' 金。':'旧馆需要有人留守。';
  html+=cbillNote(source+' 定期出货会在云港营业两晚后从旧仓扣 '+state.fee+' 金及实际货物，不足时顺延或少发。');
  for(const [id,route] of Object.entries(MANAGED_FREIGHT_FOCUS)){
    const enabled=state.enabled&&state.focus===id;
    const mode=enabled?'停运':'定期发';
    html+=cbillRow(route.name+(enabled?' · 还差 '+state.remainingDays+' 晚':''),'每船上限 '+cbillItems(route.items)+'。'+hints[id],cbillButton('freight:'+(enabled?'off':id),mode,!state.canConfigure,enabled));
    if(s.ferryCredits)html+=cbillRow(FERRY_SUPPLY_PACKS[id].name,cbillItems(FERRY_SUPPLY_PACKS[id].items),cbillButton('ferry:'+id,'兑一箱',!ferrySupplyAvailable(s)));
  }
  return cbillSummary('两地货梯 · 委托 '+(s.ferryCredits||0)+(state.pending?' · 有来货':''),html,!!state.pending);
}

export function cloudDinerPanel(s){
  if(!cloudDinerEnabled(s))return '';
  const open=cloudDinerCanBook(s),booking=cloudDinerBooking(s),f=s.cloudProgress.flags;
  const role=s.phase==='upgrade'?'helper':booking?.kind==='review'?'judge':f.orders?'waiter':'grain';
  const tip=s.phase==='upgrade'?'收了碗，看看明天还缺什么。':!f.orders?'第一晚只做堂食。明早，小羽就把船单捎来。':booking?'每一班各留一份。开店后，最赶的那桌可以拉一次索。':'今晚留给哪条船？开店前都能改。';
  const guide='<div class="cbill-host">'+harborPortrait(role,{mode:'badge'})+'<div><strong>候风亭 · 第 '+totalBusinessDay(s)+' 天</strong><small>'+tip+'</small></div></div>';
  let list='';
  if(open){
   // The forecast lazily initialises market stock. Opening the desk is read-only.
   const q=prepStockForecast(JSON.parse(JSON.stringify(s)));
   const missing=q.shortages.map(x=>ING[x.id].name+' ×'+x.short);
   list=cbillRow('预计 '+q.guestCount+' 客 · 已备 '+q.coveredByPrep+' 份',missing.length?'按菜牌均分，估计还缺 '+missing.join('、')+'。':'按菜牌均分，预计食材够用。',
    q.purchasableCount?'<button type="button" data-act="stock" class="cbill-button">去采购</button>':'');
  }

  return '<section class="cloud-bill">'+guide+list+cloudBasketSheet(s)+cloudBookingSheet(s)+cloudWorksSheet(s)+cloudFreightSheet(s)+'</section>';
}
export function cloudDinerLine(s){
  if(!cloudDinerEnabled(s))return '';
  const v=s.service;
  if(s.phase==='service'&&v?.cloudTicket){
    const next=v.orders.find(o=>o.cloudCourse&&!['served','left','rejected','eating','review'].includes(o.status));
    const suffix=next?(next.tableId!=null?' · '+(next.tableId+1)+'桌 ':' · 下一班 ')+cloudCourseName(next.cloudCourse,v.cloudKeepsakes):'';
    const signed=cloudTicketTally(v).signed,target=cloudDinerProgram(v.cloudTicket)?.all?3:2;
    return cbillName(v.cloudTicket)+' · 已签 '+signed+(signed<target?'/'+target:' 份')+suffix;
  }
  return cbillName(cloudDinerBooking(s))+' · 云港 '+(s.cloudProgress.stars||0)+' 星';
}
export function cloudDinerReport(s){
  if(!cloudDinerEnabled(s)||!s.report?.cloud)return '';
  const {review,voyage,repaid}=s.report.cloud;
  const result=review||voyage;
  let html='';
  if(result){
    const title=review?(review.passed?'获云港 '+review.rank+' 星 · 菜牌容量 '+cloudDinerCapacity(s):'下次再约'):(voyage.passed?'船酬 +'+voyage.fee+' 金，已入账':'误船 · 可再接');
    const note=review?(review.passed?'行会收下三张席单，给候风亭的牌子添了一颗星。':review.unmet.join('、')):(voyage.passed?CLOUD_VOYAGES[voyage.id].success:'检查菜牌和备餐，下一班仍可再试。');
    const lines=result.lines.map(x=>{
      const plate=RECIPES[x.recipeId]?.name;
      const status=x.ok?'已签':x.reason;
      return '<li class="'+(x.ok?'':'cbill-missed')+'"><b>'+(x.wave+1)+' 班</b><span>'+(plate||'未出菜')+'</span><em>'+status+'</em></li>';
    });
    html='<div class="cbill-mast"><strong>'+result.name+'</strong><span>'+title+'</span></div>'+cbillNote(note,!result.passed)+'<ol class="cbill-landings">'+lines.join('')+'</ol>';
  }
  if(repaid)html+=cbillNote('付清工钱后还了 '+repaid+' 金菜钱。');
  return html?'<section class="cloud-bill cbill-report">'+html+'</section>':'';
}

export function cloudDinerAction(s,act){
  if(!cloudDinerEnabled(s)||typeof act!=='string'||!act.startsWith('cloud-diner:'))return '';
  const [,kind,id]=act.split(':');
  const fail='眼下不能办理，请核对时段、条件和余钱。';
  if(['review','voyage','cancel'].includes(kind)){
    if(!bookCloudDiner(s,kind,kind==='review'?Number(id):id))return fail;
    return kind==='cancel'?'今夜安心做堂食。':cbillName(cloudDinerBooking(s))+'已记入船期。开业前还能改。';
  }
  if(kind==='basket')return buyCloudBasket(s)?'菜筐已送到仓里。':fail;
  if(kind==='table')return expandDiningRoom(s)?'候风亭多坐得下两位客人了。':fail;
  if(kind==='steamer')return buySteamer(s)?'蒸笼已接通。明天试试蒸云谷米和鸡肉。':fail;
  if(kind==='kitchen')return buyThirdKitchenBundle(s)?'小栖带着第三座灶来开工了。':fail;
  if(kind==='hire'&&['waiter','waiter2'].includes(id))return hireCrew(s,id)?crewRoleName(s,id)+'来跑堂了。':fail;
  if((kind==='rest'||kind==='work')&&Object.hasOwn(CREW_ROLES,id))return setCrewDuty(s,id,kind==='work')?crewRoleName(s,id)+(kind==='work'?'来当班了。':'今夜休息。'):fail;
  if(kind==='freight')return configureManagedFreight(s,id)?(id==='off'?'货梯暂停发货。':'已选'+MANAGED_FREIGHT_FOCUS[id].name+'，两晚后从旧仓发船。'):fail;
  if(kind==='claim')return claimManagedFreight(s)?'边境货箱已入库。':fail;
  if(kind==='ferry')return redeemFerrySupply(s,id)?'已领'+FERRY_SUPPLY_PACKS[id].name+'。':fail;
  return fail;
}

export function portTicketMarkup(s){
 const v=s.service,program=cloudDinerProgram(v.cloudTicket),target=portCableTarget(s);
 const tally=cloudTicketTally(v);
 const seats=tally.lines.map(x=>{
  const o=v.orders.find(a=>a.id===x.order),done=['left','rejected','served'].includes(o.status);
  return '<i class="'+(x.ok?'signed':done?'miss':o.status!=='waiting'?'present':'')+'">'+(x.ok?'✓':done?'×':x.wave+1)+'</i>';
 }).join('');
 const c=v.cloudCable,plate=c&&v.orders.find(o=>o.id===c.orderId);
 const state=c?c.launchedAt!==null?(v.time===c.launchedAt?'送往':'已送')+(c.tableId+1)+' 桌':plate&&['queued','cooking'].includes(plate.status)?'挂旗 '+(c.tableId+1)+' 桌':'客已离席':'一晚一次';
 const status=cloudDinerLine(s).split(' · ').slice(2).join(' · ');
 const sling=target?'<button data-act="port-cable" data-order="'+target.id+'" type="button" aria-label="传菜索直送第 '+(target.tableId+1)+' 桌">拉索 · '+(target.tableId+1)+' 桌</button>':
   '<small>'+(!c?'传菜索<br>':'')+state+'</small>';
 return '<div class="port-stubs" aria-label="已签 '+tally.signed+' 份">'+seats+'</div><div><b>'+program.name+'</b><span>'+(status||'已签 '+tally.signed+' 份')+'</span></div>'+sling;
}
