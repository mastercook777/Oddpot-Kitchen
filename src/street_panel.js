import {pledgeOpen,pledgeKinds,pledgeTools,pledgeData,pledgeRank} from './street_pledges.js?v=hl8';
import {RECIPES,CUSTOMERS} from './data.js?v=0.15.0-alpha.11';

const dish=id=>RECIPES[id]?.name||'那道菜';
const guest=m=>({miner_boro:'伯罗',mushroom_ami:'阿米',slime_popo:'啵啵'}[m.guest]||CUSTOMERS[m.segment]?.name||'客人');
const detail=(k,r,id)=>k==='table'?'头 '+(r+1)+' 份现做菜各快 2 秒':k==='care'?'前 '+(r+2)+' 位客人愿意多等 5 秒':
 '向 '+r+' 位合口味的客人推荐'+(id?'「'+dish(id)+'」':'招牌菜');
const item=t=>pledgeTools[t.kind]+(t.kind==='house'?' · '+dish(t.id):'');
const hasTools=b=>pledgeKinds.some(k=>pledgeRank(b,k));
const occasion=m=>m.cookoff?'厨王放下筷子':m.gift?'街坊的回礼':!m.served?'熄灯以后':m.kind==='table'?'同桌的两双筷子':m.kind==='care'?'门帘下的道别':m.kind==='house'?'临走前的叮嘱':'灶边一刻';
function story(m){
 const who=guest(m),food=dish(m.id),i=(m.day-1)%3;
 if(m.cookoff)return '爆炎厨王尝过'+dish(m.cookoff.id)+(m.cookoff.won?'，朝灶前点了点头。等门帘落下，我才敢长长地出一口气。':'，没有多说什么。我在食谱的空白处，悄悄画了一颗火椒。');
 if(!m.served)return m.reason==='食材不足'?'锅热了，食材筐却空了。明早得翻翻仓库，再去林子里补些货。':
  m.reason==='菜单不匹配'?who+'翻了翻菜单，轻轻放下了。明晚，换个口味试试。':'门外的脚步远了。下次先备上一碗热菜，别让人等太久。';
 if(m.sat<70)return who+'吃完了'+food+'，却没怎么说话。下次再留心听听客人的口味。';
 if(m.shared&&m.gift)return who+'把'+food+'往桌心推了推，对面也递来了'+dish(m.shared)+'。原来好吃的东西，分一半也不会少。';
 if(m.kind==='table')return [who+'把'+food+'往桌心推了推。两双筷子，交换了两种滋味。','一声「也尝尝我的」，'+who+'和同桌换了碗。两道菜都见了底。','刚端上'+food+'，同桌就探头来瞧。有人分着吃，菜好像更香了。'][i];
 if(m.kind==='care')return ({
  miner_boro:['伯罗把矿镐靠在门边，一口气吃光了'+food+'。他终于松开了眉头。','伯罗走时朝灶台竖了竖拇指。「这一顿，抵得上半天的力气！」','伯罗吃过'+food+'，哼着矿道里的小调，慢慢走远了。'],
  mushroom_ami:['阿米用手绢仔细拭净碗边。「真香，回去我也试试。」','门帘一掀，阿米又探回头来。「忘了说，'+food+'好好吃！」','阿米吃完'+food+'，连菌帽都高兴得颤了两下。'],
  slime_popo:['啵啵挨着碗沿打了个小嗝，身子晃成了圆滚滚的一团。','啵啵一路蹦到门口，还在念叨'+food+'的香味。','啵啵把碗轻轻推回来。「明天也想坐这儿！」']
 }[m.guest]||[0,1,2].map(()=>who+'笑着谢过了掌勺人。'))[i];
 if(m.kind==='house')return who+'说：「'+food+'，这名字我可记住了。下回带朋友来尝尝！」';
 return [food+'的香气一直飘到街上。收拾碗筷时，锅边还留着一点余温。',who+'吃过'+food+'，把空碗端端正正搁在桌沿。','炉火慢慢暗了。想起'+who+'吃'+food+'的样子，主厨笑了。'][i];
}
function note(m,art,latest=false,reply=''){
 const gift=m.gift?'<small>'+({table:'炉边多了一枚温灶石',care:'客人捎来了一包迎客茶',house:'有人刻了一块「'+dish(m.id)+'」招牌'})[m.gift]+(latest?'。明早去公告牌的手记里看看吧。':'。')+'</small>':'';
 const cover=m.cookoff?.id||m.shared||m.id;
 const picture=art&&m.served&&RECIPES[cover]?art(cover,m.variantId):'';
 const icon=picture?'<div class="supper-dish">'+picture+'</div>':'';
 return '<article class="supper-story" data-memory-day="'+Number(m.day)+'">'+icon+'<div><b><time>第 '+Number(m.day)+' 天</time>'+occasion(m)+'</b>'+(reply||'<p>'+story(m)+'</p>')+gift+'</div></article>';
}

export function pledgeLink(s,judged=false){
 const b=pledgeData(s),m=b?.pages?.[0];
 if(!pledgeOpen(s)||!b||!hasTools(b)&&(!m||s.phase==='prep'))return '';
 const title=s.phase==='prep'?'街坊的回礼':'小馆手记';
 const line=b.tool?(judged?'今晚停用 · ':'挂着')+item(b.tool):m?.gift?'收到'+pledgeTools[m.gift]+'，看看怎么用':hasTools(b)?'挑一件街坊送的信物':occasion(m);
 return '<button type="button" class="street-invite" data-act="street"><span><b>'+title+'</b><small>'+line+'</small></span><strong>翻开 ›</strong></button>';
}
export function pledgePanel(s,art,judged=false){
 const b=pledgeData(s);
 if(!b||!pledgeOpen(s))return '';
 const tools=pledgeKinds.flatMap(k=>{
  const r=pledgeRank(b,k);
  return r?(k==='house'?b.badges.filter(id=>RECIPES[id]):[null]).map(id=>{
   const pressed=b.tool?.kind===k&&b.tool.id===id;
   return '<button type="button" class="street-tool" data-act="street-tool:'+k+':'+(id||'')+'" aria-pressed="'+pressed+'"><span><b>'+item({kind:k,id})+'</b><small>'+detail(k,r,id)+'</small></span><strong>'+(pressed?'收起':'挂上')+'</strong></button>';
  }):[];
 }).join('');
 return '<section class="street-page">'+(tools?'<h3>街坊的回礼</h3><p>灶边只挂得下一件。开门前随时能换，'+(judged?'今晚有评审，选好的信物留到普通营业再用。':'厨王和星章考评夜暂时收起。')+'</p>'+tools:'')+
  (b.pages?.length?'<h3>灶边拾忆</h3>'+b.pages.map(m=>note(m,art)).join(''):'')+'</section>';
}
export function pledgeNote(p,orders,art,reply=''){
 if(!p)return '';
 const t=p.benefit;
 const usage=t&&p.uses?'<div class="street-note"><b>'+pledgeTools[t.kind]+'</b> · '+(t.kind==='house'?'荐菜 '+p.uses+' 次':(t.kind==='table'?'省时 ':'耐心 +')+p.seconds+' 秒')+'</div>':'';
 const legacy=p.finished&&p.signed?'<div class="street-note">街坊捎来了'+pledgeTools[p.signed.kind]+'，明早可以去公告牌看看。</div>':'';
 return (!orders&&p.page?note(p.page,art,true,reply):legacy)+usage;
}
export function boardLetter(s,plan,challenge){
 const last=pledgeData(s)?.pages?.[0],day=(s.cycle-1)*3+s.day;
 const yesterday=last?.day===day-1?last:null;
 const echo=yesterday?.cookoff?.won?'昨晚厨王尝过的'+dish(yesterday.cookoff.id)+'出了名，街上都在聊那道菜。':yesterday?.served&&yesterday.sat>=70?guest(yesterday)+'昨天吃的'+dish(yesterday.id)+'，今早还有人打听。':'';
 const [author,words]=day===1?['师傅夹在食谱里的字条','头一晚别急。进林子找鲜菇，回来研究菜谱。开门前，记得先炖上一碗。']:
  challenge?['街角传来的消息','爆炎厨王要来尝压轴菜！他爱辣和爆香。先预制一盘，再点「压轴菜」留给他。']:
  day===2?['主厨的铅笔字',echo||(s.crew?.helper?.hired&&s.crew.helper.ldId==='raccoon'?
   (s.crew.helper.onDuty?'今晚阿火帮我看火，我能多跑几趟，趁热把菜送到桌上了。':'阿火的围裙挂在我的旁边。开门前，记得看看今晚谁当班。'):
   '一个人可忙不过来。有人来敲门的话，听听他想说什么吧。')]:
  yesterday?.gift?['门把上系了一张纸条','「谢谢你留的这口热饭。」街坊送来的'+pledgeTools[yesterday.gift]+'，夹在手记的回礼页里。']:
  yesterday&&!yesterday.served?['记在围裙上的事','昨晚空着肚子离开的客人，今天或许还会来。先看看仓库，给他们留口热的。']:
  plan.arrivalSpacing===1?['街头巷尾','今晚人来得密。备下一锅快手菜，灶前就能腾出手来。']:
  [plan.starred?'顺着星光来的客人':'晨间闲话',echo||'趁天还亮，去林子里找点时鲜吧。'];
 return '<div class="supper-letter"><b>'+author+'</b><p>'+words+'</p></div>';
}
