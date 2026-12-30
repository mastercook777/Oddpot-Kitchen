// The three people carrying tickets occupy seats in the ordinary service.
// They choose from the real menu on arrival. A ticket is never a virtual sale.
import {RECIPES,CLOUD_MARKET_STAPLES} from './data.js?v=0.15.0-alpha.8';

export const cloudDinerEnabled=s=>!!s?.cb3Trial&&!s.encore35&&s.activeWorld==='cloud'&&s.cloudProgress?.harbor===1;
const cloudDinerDay=s=>(s.cycle-1)*3+s.day;
export const cloudDinerCapacity=s=>7+Math.min(3,Math.max(0,s.cloudProgress?.stars||0));

// A vessel course is different from a taste request. For the last ferry
// each kitchen position must carry part of the meal, in sailing order.
const CLOUD_COURSES={
  filling:{guest:'cloud_docker',label:'饱腹',tags:['饱腹'],deadline:24},
  light:{guest:'cloud_weaver',label:'清爽',tags:['清爽'],sat:66},
  hot:{guest:'cloud_weaver',label:'热蒸菜',vessel:'STEAM',heat:8},
  wok:{guest:'cloud_docker',label:'炒菜',vessel:'WOK',deadline:24},
  pot:{guest:'stargazer',label:'汤煲',vessel:'POT'},
  bright:{guest:'stargazer',label:'鲜或甜香',tags:['鲜','甜香'],sat:60},
  spiceRice:{guest:'cloud_docker',label:'火椒云谷饭',recipes:['cloud_chili_rice']},
  garlicEgg:{guest:'stargazer',label:'蒜香雷羽蒸蛋',recipes:['cloud_garlic_egg']},
  homeSteam:{guest:'cloud_weaver',label:'热蒸饭或蒸羹',recipes:['steam_cloud_rice','steam_moss_egg'],heat:8}
};
export const CLOUD_VOYAGES={
  dock:{name:'卸货驳船',courses:['filling','filling','filling'],fee:18,brief:'饱腹菜，点单后 24 秒内送到。',success:'绞盘又响了。搬运工把空碗摞得齐齐整整。'},
  loom:{name:'织坊轻舟',courses:['light','light','light'],fee:22,brief:'清爽菜，每人满意至少 66。',success:'帆布摊开，织娘把收据夹在一条新缝的蓝布边里。'},
  steam:{name:'雾中渡轮',courses:['hot','hot','hot'],fee:30,brief:'蒸菜，从出餐口到上桌不超过 8 秒。',success:'掌舵人揭开碗盖，镜片一下子白了。她笑着伸出拇指。'},
  night:{name:'观星夜航',courses:['wok','bright','hot'],fee:38,brief:'先上炒菜，24 秒内送到。次轮鲜或甜香，满意 60。末轮热蒸菜，8 秒内送到。',success:'观星客给你指了颗星。原来夜船一直靠它找家。'},
  twin:{name:'双港班船',courses:['spiceRice','garlicEgg','homeSteam'],fee:64,all:true,brief:'三席全签。先上火椒云谷饭，再上蒜香雷羽蒸蛋，末班要云汽鸡香饭或雷羽浮苔蒸羹，8 秒内送到。',success:'同一张回执，一头沾着面粉，一头沾着红椒末。两家厨房约好了，下趟交换掌勺。'}
};
export const CLOUD_REVIEWS={
  1:{name:'第一星 · 借灶试席',day:4,tables:3,served:4,sat:58,courses:['filling','light','filling'],brief:'先饱腹、再清爽、再饱腹，送出至少两种菜。'},
  2:{name:'第二星 · 雾渡蒸席',day:8,tables:4,served:6,sat:62,courses:['hot','light','hot'],brief:'蒸菜、清爽菜、蒸菜。至少一份蒸菜趁热送到，当晚盈利。'},
  3:{name:'第三星 · 末班归席',day:12,tables:4,served:7,sat:65,courses:['wok','pot','hot'],brief:'依次迎接炒菜、汤煲、热蒸菜三席。当晚三种厨具都要有销量，趁热送出蒸菜并盈利。'}
};

export function cloudVoyageOpen(s,id){
  if(!cloudDinerEnabled(s)||!Object.hasOwn(CLOUD_VOYAGES,id)||!s.cloudProgress.flags?.orders)return false;
  if(id==='twin')return !!(s.cloudProgress.flags.ending&&s.cloudProgress.flags.freight&&s.cloudProgress.stars===3&&s.kitchen?.steamerOwned);
  if(id==='steam'||id==='night'){
    if(!s.cloudProgress.flags?.steam||!s.kitchen?.steamerOwned)return false;
    if(id==='night'&&!(s.cloudProgress.flags.wake&&s.cloudProgress.stars>=2))return false;
  }
  return true;
}

// This is shared by both the invitation and the actual service start.
// The night crew can carry the invitation back in the sling a day early.
// Only the date moves. All equipment, receipts and dinner rules still apply.
export function cloudLastFerryDay(p){
  return p?.flags?.log&&p.flags.knot&&p.flags.drawing&&p.stamps?.night?11:CLOUD_REVIEWS[3].day;
}
export function cloudReviewOffer(s){
  if(!cloudDinerEnabled(s))return null;
  const p=s.cloudProgress,rank=(p.stars||0)+1,review=CLOUD_REVIEWS[rank];
  if(!review||!p.flags?.['star'+rank])return null;
  const missing=[];
  const day=rank===3?cloudLastFerryDay(p):review.day;
  if(cloudDinerDay(s)<day)missing.push('云港第 '+day+' 天');
  if((s.dining?.tableCount||2)<review.tables)missing.push('扩至 '+review.tables+' 桌');
  const kinds=Object.keys(CLOUD_VOYAGES).filter(id=>p.stamps?.[id]>0);
  if(kinds.length<rank)missing.push('收齐 '+rank+' 种船单回执（已有 '+kinds.length+' 种）');
  if(rank>=2&&!kinds.includes('steam'))missing.push('雾中渡轮回执');
  if(rank===3&&!s.kitchen?.thirdUnlocked)missing.push('添第三厨位');
  return {...review,day,rank,missing,ready:!missing.length};
}

export function cloudDinerBooking(s){
  if(!cloudDinerEnabled(s))return null;
  const ticket=s.cloudProgress.booking;
  if(ticket?.day!==cloudDinerDay(s))return null;
  if(ticket.kind==='review'){
    const offer=cloudReviewOffer(s);
    if(offer?.ready&&offer.rank===ticket.id)return ticket;
  }else if(ticket.kind==='voyage'&&cloudVoyageOpen(s,ticket.id))return ticket;
  return null;
}
export function cloudDinerCanBook(s){
  return cloudDinerEnabled(s)&&!s.cook&&!s.service&&(!s.field||s.field.settled)&&['forecast','research','menu','prep'].includes(s.phase);
}
export function bookCloudDiner(s,kind,id){
  if(!cloudDinerCanBook(s))return false;
  if(kind==='cancel'){
    if(!cloudDinerBooking(s))return false;
    delete s.cloudProgress.booking;
    return true;
  }
  if(kind==='review'){
    const offer=cloudReviewOffer(s);
    if(!offer?.ready||offer.rank!==id)return false;
  }else if(kind!=='voyage'||!cloudVoyageOpen(s,id))return false;
  s.cloudProgress.booking={day:cloudDinerDay(s),kind,id};
  return true;
}
export function cloudDinerProgram(ticket){
  return ticket?.kind==='review'?CLOUD_REVIEWS[ticket.id]:ticket?.kind==='voyage'?CLOUD_VOYAGES[ticket.id]:null;
}
export function cloudSeatPlan(s,guests,count){
  const ticket=cloudDinerBooking(s),program=cloudDinerProgram(ticket);
  if(!program)return null;
  // Cloud uses three equal arrival waves. Never take a premium invitation
  // or a paid promotion seat. Existing guest counts and door timings stand.
  const seats=program.courses.map((course,wave)=>{
    const index=guests.findIndex((guest,i)=>i<count&&Math.floor(i*3/count)===wave&&guest!=='critic');
    return {index,course,guest:CLOUD_COURSES[course].guest};
  });
  if(seats.some(x=>x.index<0))return null;
  return {ticket:{...ticket},seats};
}

const cloudMealVessel=id=>RECIPES[id]?.method==='steam'?'STEAM':RECIPES[id]?.station;
export function cloudCourseFits(course,id,craft){
  const rule=CLOUD_COURSES[course];
  if(!rule||!RECIPES[id])return false;
  if(rule.recipes)return rule.recipes.includes(id);
  if(rule.vessel)return cloudMealVessel(id)===rule.vessel;
  const tags=craft?.recipeTags||RECIPES[id].tags;
  return rule.tags.some(t=>tags.includes(t));
}
export function cloudCourseName(course,keepsakes=[]){
  const r=CLOUD_COURSES[course];
  return r?r.label+(r.heat?' · 保温 '+(r.heat+(keepsakes.includes('waiter')?2:0))+' 秒':r.deadline?' · 限 '+r.deadline+' 秒':r.sat?' · 满意≥'+r.sat:''):'';
}

// Clock values come from order placement, the physical pass and the same
// payment landing used by normal diners. "Ready" alone earns nothing.
function cloudTicketLine(o,keepsakes){
  const rule=CLOUD_COURSES[o.cloudCourse];
  let reason='';
  if(o.status!=='served')reason=o.leftReason||o.rejectReason||'未送到';
  else if(!cloudCourseFits(o.cloudCourse,o.recipeId,o.craft))reason='想点'+rule.label;
  else if(rule.deadline&&!(o.landedAt>=o.orderedAt&&o.landedAt-o.orderedAt<=rule.deadline))reason='误了船期';
  else if(rule.heat&&!(o.landedAt>=o.pickupAt&&o.landedAt-o.pickupAt<=rule.heat+(keepsakes.includes('waiter')?2:0)))reason='蒸汽散了';
  else if(rule.sat&&!(o.sat>=rule.sat))reason='满意度不足';
  return {order:o.id,course:o.cloudCourse,wave:o.wave,recipeId:o.recipeId,ok:!reason,reason};
}
export function cloudTicketTally(v){
  const lines=v.orders.filter(o=>o.cloudCourse).map(o=>cloudTicketLine(o,v.cloudKeepsakes||[]));
  return {lines,signed:lines.filter(x=>x.ok).length};
}

// Called exactly once at the guarded close, before payroll. A signed waybill
// has a separate fee entry, never a fake sale, and no inventory of its own.
export function settleCloudVoyage(s,transact){
  const v=s.service,ticket=v.cloudTicket;
  if(ticket?.kind!=='voyage')return null;
  const program=cloudDinerProgram(ticket),tally=cloudTicketTally(v);
  const passed=tally.signed>=(program.all?3:2);
  let fee=0;
  if(passed&&transact(s,'cloud-voyage-'+ticket.day,'cloud_voyage',{},program.fee)){
    const stamps=s.cloudProgress.stamps??={};
    stamps[ticket.id]=(stamps[ticket.id]||0)+1;
    fee=program.fee;
    v.income+=fee;
  }
  return {...tally,id:ticket.id,name:program.name,passed,fee};
}
export function settleCloudReview(s,served,profit,uniqueAdd){
  const v=s.service,ticket=v.cloudTicket;
  if(ticket?.kind!=='review')return null;
  const review=cloudDinerProgram(ticket),rank=ticket.id,tally=cloudTicketTally(v);
  const sat=Math.round(served.reduce((sum,o)=>sum+o.sat,0)/Math.max(1,served.length));
  const unmet=[];
  if(tally.signed<2)unmet.push('持票席签收 '+tally.signed+'/2');
  if(served.length<review.served)unmet.push('出餐 '+served.length+'/'+review.served);
  if(sat<review.sat)unmet.push('平均满意 '+sat+'/'+review.sat);
  if(rank===1&&new Set(served.map(o=>o.recipeId)).size<2)unmet.push('还要卖出另一道菜');
  if(rank>=2){
    if(!tally.lines.some(x=>x.course==='hot'&&x.ok))unmet.push('热蒸菜席未签收');
    if(profit<=0)unmet.push('当晚需盈利');
  }
  if(rank===3){
    const used=new Set(served.map(o=>cloudMealVessel(o.recipeId)));
    for(const [key,name] of [['WOK','炒锅'],['POT','深锅'],['STEAM','蒸笼']])if(!used.has(key))unmet.push(name+'未售出料理');
  }
  const passed=!unmet.length;
  const p=s.cloudProgress;
  if(passed&&rank===(p.stars||0)+1&&uniqueAdd(s.ledger,'cloud-review-'+rank,'restaurant_star',{chapterId:'cloud',stars:rank,day:ticket.day})){
    p.stars=rank;
  }
  p.lastReview={rank,passed,unmet,day:ticket.day};
  return {...tally,rank,name:review.name,passed,unmet};
}

// One delivery boat per day. Pay the harbor's posted rates for only the
// shortfall, accounting for common ingredients and already-prepared plates.
// Elite drops and imports are never sold through this channel.
const CLOUD_BASKET_PRICES={cloud_rice:7,sky_moss:6,storm_egg:12,sour_bell:9,chicken:8,onion:4};
export function cloudBasketQuote(s){
  if(!cloudDinerCanBook(s)||s.ledger.some(x=>x.id==='cloud-basket-'+cloudDinerDay(s)))return null;
  const crafts=s.cbBuild?.chapters?.cloud?.crafts||{};
  const dishes=s.menu.filter(id=>crafts[id]).map(id=>{
    const {variantId,ingredientIds}=crafts[id];
    const prepared=(s.prepVariants?.[id]||[]).filter(v=>v.variantId===variantId).length;
    return {ingredientIds,prepared};
  });
  if(!dishes.length)return null;
  let minimum=null;
  for(const portions of [3,2,1]){
    const need={},items={};
    let cost=0;
    for(const {ingredientIds,prepared} of dishes){
      for(const item of ingredientIds)if(CLOUD_MARKET_STAPLES.includes(item)){
        need[item]=(need[item]||0)+Math.max(0,portions-prepared);
      }
    }
    for(const [id,target] of Object.entries(need)){
      const gap=target-(s.inventory[id]||0);
      if(gap>0){items[id]=gap;cost+=gap*CLOUD_BASKET_PRICES[id];}
    }
    if(!cost)break;
    minimum={items,cost,credit:false,portions};
    if(cost<=s.coins)return minimum;
  }
  const ready=dishes.some(x=>x.prepared||x.ingredientIds.every(item=>s.inventory[item]>0));
  if(!ready&&!s.cloudProgress.supplyDebt){
    // Two starter meals only. The loan remains on this shop's books across
    // portal crossings. Repayment is a cash movement, not another food cost.
    return {items:{cloud_rice:2,chicken:2},cost:30,credit:s.coins<30};
  }
  return minimum;
}
export function takeCloudBasket(s,transact){
  const q=cloudBasketQuote(s);
  if(!q||(!q.credit&&s.coins<q.cost))return false;
  if(!transact(s,'cloud-basket-'+cloudDinerDay(s),'cloud_supply',q.items,q.credit?0:-q.cost))return false;
  if(q.credit)s.cloudProgress.supplyDebt=q.cost;
  return true;
}
export function repayCloudBasket(s,transact){
  const amount=Math.min(s.cloudProgress.supplyDebt||0,s.coins);
  if(amount>0&&transact(s,'cloud-supply-repayment-'+cloudDinerDay(s),'cloud_repayment',{},-amount)){
    s.cloudProgress.supplyDebt-=amount;
    return amount;
  }
  return 0;
}
