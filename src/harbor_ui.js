import {HARBOR_TALES} from './harbor_tales.js?v=cb3-cloud01';
import {harborPage,harborGoal,harborEvidence,harborErrands,inHarbor} from './harbor_story.js?v=cb3-cloud01';

import {portAtlas} from './cloud_voyage.js?v=cb3-harbor';
import {ING} from './data.js?v=0.15.0-alpha.8';

const harborNotes={
 terrace:'每条田埂都比上条矮半寸。风一来，稻浪一级一级往天上走。',
 orchard:'树下拴着空瓶，铃果熟了，自己掉进去。小羽说这是最早的门铃。',
 canal:'水渠没有底，整条水托在密密的苔丝上。捡浮苔时别拽它的根。',
 mill:'风车背后的石墙磨出一条沟。阿岚小时候，踮起脚才够得着那道白线。',
 terraceEnd:'晒场上有半个手印。孩子们尝过头一颗酸铃果，都得扶墙。',
 wharf:'码头工把当天最沉的箱子当饭桌。饭一吃完，大伙儿就来一起抬。',
 marsh:'莲叶中间朝上摆着一只杯子。难怪小栖的茶总带着雨味。',
 roost:'鸟儿把空蛋壳扣在头上，试着听明天的风。老橹不许人拿走最后一只。',
 yard:'那艘旧船还没补好。每次路过，船舷的刻痕又高了一点，修船匠家小的长得真快。',
 ribs:'折断的桅杆上扎了七根带子。最后一根是从小澜的围巾上剪的。',
 stern:'船长室的饭桌还钉在地板上。抽屉里压着一张永远用不完的请假条。',
 crane:'金属钩上缠着一层厚布。织坊嫌它半夜碰响铁索，吵醒了熟睡的人。',
 crown:'巢顶的一圈羽毛只朝一个方向倒。绕过石头，风翼兽的侧面就露出来了。',
 veil:'两层雾之间有一瞬间很静。那一瞬间，能听见候风亭有人把碗放下。'
};
function harborMapLog(p){
 const all=portAtlas(),byId=new Map(all.map(r=>[r.id,r]));
 function entry(id,depth=0){
  const {first,second,name,next}=byId.get(id),known=p.charts.includes(id);
  return '<details class="port-waypoint" style="--leg:'+depth+'" data-visited="'+known+'"><summary>'+name+
   '<small>'+ING[first].name+' · '+ING[second].name+'</small></summary><p>'+
   (known?harborNotes[id]:'采下白圈里的主产物，带回亭里记下见闻。')+'</p></details>'+
   next.map(n=>entry(n,depth+1)).join('');
 }
 return '<details class="port-atlas"><summary>展开航路图　'+p.charts.length+' / '+all.length+' 站</summary>'+
  entry('terrace')+(p.flags.risk?entry('roost'):'')+'</details>';
}

const portButton=(act,label,kind='')=>'<button type="button" class="port-btn '+kind+'" data-act="'+act+'">'+label+'</button>';
export function harborConversation(s){
 const page=harborPage(s);
 if(!page)return '';
 const ask=page.last&&page.choice&&!page.replay;
 const answer=ask?page.choice.options.map(([id,label])=>portButton('port-turn:'+id,label,'brass')).join(''):
  portButton('port-turn:next',page.last?(page.replay?'收起':'好'):'继续　›','brass');
 return '<section class="port-dialogue" role="dialog" aria-modal="true" aria-labelledby="port-line" data-speaker="'+page.speaker+'" data-tale="'+page.id+'">'+
  '<div class="port-legend"><span>第二章　/　'+page.title+'</span><span>'+page.index+' · '+page.total+'</span></div>'+
  '<div class="port-dialogue-paper"><div class="port-who"><b>'+page.who+'</b>'+(!ask&&!page.last?portButton('port-turn:skip','略过本段','skip'):'')+'</div>'+
  '<p id="port-line" aria-live="polite">'+page.text+'</p><div class="port-answer">'+(!ask&&page.last?'<small>'+page.after+'</small>':'')+answer+'</div></div></section>';
}

export function harborPassage(s){
 const p=harborEvidence(s),back=inHarbor(s),known=!!s.worlds?.cloud;
 const tools=['WOK','POT',...(s.kitchen.grillOwned?['GRILL']:[])],selected=s.portalSelection?.tool||tools.find(k=>s.kitchen.mastery[k]>1)||'WOK';
 const names={WOK:'炒锅',POT:'炖锅',GRILL:'烤架'};
 const choice=back||known?'':'<p>你带哪一样去赴约？保留一件厨具的经验，最高二级。边境的伙伴、仓库和星章仍在这里。</p><div class="port-tools">'+
  tools.map(k=>'<button type="button" class="port-btn" aria-pressed="'+(selected===k)+'" data-act="portal-tool:'+k+'">'+names[k]+' · '+Math.min(2,s.kitchen.mastery[k]||1)+' 级</button>').join('')+'</div>';
 const evidence=p?'<div class="port-scrap"><b>封皮里藏着一角船票</b><p>阿岚说，外乡人把三粒米从焦到白摆在盖上，倒着记火候。翻开师傅的旧食谱，哪一排能和票根接上？</p>'+
  portButton('port-mark:white','白米　 烘黄　 焦褐')+portButton('port-mark:burnt','焦褐　 烘黄　 白米')+'</div>':
  !back&&s.worlds?.cloud?.cloudProgress?.rubbing?'<p>两张票根刚好合上。把拓印送回云港交给白汀。</p>':'';
 return '<section class="port-log passage"><div class="port-postcard"><small>林间古渡　/　第二章</small><strong>'+(back?'边境厨房':'候风亭的末班船')+'</strong></div>'+
 '<p>'+(back?'石门那头，炉火还暖。两边照各自的日子营业，回来时接着今天继续。':known?'帆影从门缝掠过。麦粒把今天的面包装在窗台上的小篮子里。':'手记里落下一小块面包屑。麦粒说过，下次记得赶早。门已经稳了，随时可以再去一趟。')+'</p>'+choice+evidence+
 portButton('portal-travel',back?'回边境厨房':known?'返回候风亭':'赴麦粒的早餐之约','brass')+'</section>';
}

export function harborJournal(s){
 const p=s.cloudProgress,f=p.flags;
 const friends=harborErrands(s).map(r=>'<article><div><b>'+r.name+'　·　'+HARBOR_TALES[r.id].title+'</b><small>'+(r.done?r.gift:r.need)+'</small></div>'+
  (r.done?portButton('port-read:'+r.id,'回想'):r.ready?portButton('port-visit:'+r.id,'见面','brass'):'')+'</article>').join('');
 const log=p.visits.filter(id=>!p.keepsakes.includes(id)&&Object.hasOwn(HARBOR_TALES,id)).map(id=>portButton('port-read:'+id,HARBOR_TALES[id].title)).join('');
 return '<div class="port-log"><div class="port-postcard"><small>云港　/　'+['','借灶','挂帆','货梯','归航'][p.tier]+'　'+('✦'.repeat(p.stars))+'</small><strong>候风亭</strong></div>'+
  '<p>'+harborGoal(s)+'</p><div class="port-tools">'+portButton('port-office','港务簿','brass')+portButton('port-passage','回边境')+(s.phase==='forecast'?portButton('ui2-forecast','看客情'):'')+'</div>'+
  '<h3>随船记</h3><p>带回 '+p.charts.length+' 站航图'+(f.risk?'　·　风翼兽'+(p.gust?'已退':'出没'):'')+(f.ruins?'　·　灯塔 '+(p.beacon?'已亮':(p.relays||[]).length+' / 10'):'')+'</p>'+
  harborMapLog(p)+
  (f.traces?'<div class="port-scrap"><b>食谱里的船票</b><p>'+(p.rubbing?'两角的纸纹与米粒对上了。':'带回边境，打开石门面板对照旧食谱。')+(f.log?'值班簿留有师傅的碗形落款。老橹认得他。':'')+'</p></div>':'')+
  '<h3>靠窗的客人</h3>'+friends+'<h3>重读</h3><div class="port-pages">'+log+'</div></div>';
}

export function harborChart(s,routes,selected,choices,weapon){
 const p=s.cloudProgress;
 return '<div class="port-chart"><div class="port-map"><header><small>候风亭　/　航路</small><strong>今日去向</strong></header><div class="port-courses">'+
  routes.map((r,i)=>'<button type="button" data-route="'+r.id+'" aria-pressed="'+(selected===r.id)+'"><i>0'+(i+1)+'</i><span>'+r.name+'<small>'+r.subtitle+'</small></span></button>').join('')+
  '</div></div><div class="port-kit"><small>随身厨具</small>'+choices.map(w=>'<button data-weapon="'+w.type+'" aria-pressed="'+(w.type===weapon)+'">'+({WOK:'炒锅',POT:'炖锅',STEAM:'蒸笼',GRILL:'烤架'})[w.type]+' '+w.level+'</button>').join('')+
  '</div><p>'+(selected==='cloud_ruins'?'帆标切换风向，探索三翼后进入灯室。已修复 '+(p.relays||[]).length+' / 10':selected==='cloud_risk'?'沿危险航路走到底，找风翼兽。':'跟着风带穿过岛屿。采到主产物再回亭，记下这一站。')+'</p></div>';
}
