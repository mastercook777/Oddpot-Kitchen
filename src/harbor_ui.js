import {harborPortrait,warmHarborPortraits} from './harbor_portraits.js?v=cb3-cloud02';
import {HARBOR_TALES} from './harbor_tales.js?v=cb3-cloud02';
import {harborPage,harborGoal,harborEvidence,harborErrands,inHarbor} from './harbor_story.js?v=cb3-cloud02';

import {portAtlas} from './cloud_voyage.js?v=cb3-cloud02';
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
 const portrait=harborPortrait(page.speaker,{tale:page.id,index:page.index,mood:page.mood});
 const following=HARBOR_TALES[page.id].lines[page.index];
 if(following)warmHarborPortraits([{speaker:following[0],tale:page.id,index:page.index+1}]);
 const ask=page.last&&page.choice&&!page.replay;
 const answer=ask?page.choice.options.map(([id,label])=>portButton('port-turn:'+id,label,'brass')).join(''):
  portButton('port-turn:next',page.last?(page.replay?'收起':'好'):'继续　›','brass');
 return '<section class="port-dialogue" role="dialog" aria-modal="true" aria-labelledby="port-line" data-speaker="'+page.speaker+'" data-tale="'+page.id+'">'+
  '<div class="port-legend"><span>第二章　/　'+page.title+'</span><span>'+page.index+' · '+page.total+'</span></div>'+
  '<div class="port-dialogue-layout">'+portrait+'<div class="port-dialogue-paper"><div class="port-who"><b>'+page.who+'</b>'+(!ask&&!page.last?portButton('port-turn:skip','略过本段','skip'):'')+'</div>'+
  '<p id="port-line" aria-live="polite">'+page.text+'</p><div class="port-answer">'+(!ask&&page.last?'<small>'+page.after+'</small>':'')+answer+'</div></div></div></section>';
}

export function harborPassage(s){
 const p=harborEvidence(s),back=inHarbor(s),known=!!s.worlds?.cloud;
 const tools=['WOK','POT',...(s.kitchen.grillOwned?['GRILL']:[])],selected=s.portalSelection?.tool||tools.find(k=>s.kitchen.mastery[k]>1)||'WOK';
 const names={WOK:'炒锅',POT:'炖锅',GRILL:'烤架'};
 const choice=back||known?'':'<p>你带哪一样去赴约？保留一件厨具的经验，最高二级。边境的伙伴、仓库和星章仍在这里。</p><div class="port-tools">'+
  tools.map(k=>'<button type="button" class="port-btn" aria-pressed="'+(selected===k)+'" data-act="portal-tool:'+k+'">'+names[k]+' · '+Math.min(2,s.kitchen.mastery[k]||1)+' 级</button>').join('')+'</div>';
 const evidence=p?'<div class="port-scrap"><b>封皮里藏着一角船票</b><p>阿岚说，外乡人把三粒米从焦到白摆在盖上，倒着记火候。翻开师傅的旧食谱，哪一排能和票根接上？</p>'+
  portButton('port-mark:white','白米　 烘黄　 焦褐')+portButton('port-mark:burnt','焦褐　 烘黄　 白米')+'</div>':
  !back&&s.worlds?.cloud?.cloudProgress?.rubbing&&!s.worlds.cloud.cloudProgress.flags?.reply?'<p>两张票根刚好合上。把拓印送回云港交给白汀。</p>':'';
 return '<section class="port-log passage"><div class="port-postcard"><small>林间古渡　/　第二章</small><strong>'+(back?'边境厨房':'候风亭的末班船')+'</strong></div>'+
 '<p>'+(back?'石门那头，炉火还暖。两边照各自的日子营业，回来时接着今天继续。':known?'帆影从门缝掠过。麦粒把今天的面包装在窗台上的小篮子里。':'手记里落下一小块面包屑。麦粒说过，下次记得赶早。门已经稳了，随时可以再去一趟。')+'</p>'+choice+evidence+
 portButton('portal-travel',back?'回边境厨房':known?'返回候风亭':'赴麦粒的早餐之约','brass')+'</section>';
}

// A perforated ticket and the two sides of a child's folded wrapper.
function portMementos(p){
 const holes=[[24,31],[31,21],[44,17],[58,18],[68,24],[69,34],[59,40],[44,43],[30,40],[80,27],[92,27],[104,27],[116,26],[128,26],[140,25],[150,21],[160,25],[158,33],[147,34],[135,32]];
 const stars=p.flags.rendezvous?'<div class="port-evidence"><svg viewBox="0 0 178 60" role="img" aria-label="星孔连成勺子的船票"><g fill="#fff1b8">'+holes.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.3"/>').join('')+'</g></svg><small>夜航船票<br>勺柄指着家</small></div>':'';
 if(!p.flags.favor)return stars;
 const baker=p.choices.first==='baker';
 const booth='<path stroke="#db643d" d="M15 37 54 13 91 36 12 36M21 30h56m-46-6h39"/><path d="M22 38v33m58-35v35m-64 1 77-2M30 52h17m-8 0v15m17-15h17m-9 0v14"/><path stroke="#de9a22" d="m49 15 1-9h9l-1 9"/>';
 const tracks=[0,1,2,3].map(i=>'<g transform="translate('+(101+i*20)+' '+(i%2?27:45)+') rotate(57)"><ellipse rx="4" ry="7"/><circle cy="11" r="3"/><g transform="translate(23 1) scale(.57)" fill="#c95731"><ellipse rx="4" ry="7"/><circle cy="11" r="3"/></g></g>').join('');
 const bowl='<path d="m112 70 1-13 34 1 1 12M107 56h44m-28-2-3 14m15-14 5 13"/><circle cx="116" cy="29" r="10"/><circle cx="143" cy="33" r="8"/><path d="m117 39 2 14 11-1 15 2-2-12m-14 1-19-4m22 5 17-1"/><path stroke="#c95731" d="M120 42q9 17 19 0z"/><path stroke="#c58334" d="M104 20q-5-11 7-8 9-10 14 1 12 6-3 10z"/>';
 const drawing='<svg class="port-pencil" viewBox="0 0 190 81" aria-hidden="true"><g stroke="#367780" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" fill="none">'+booth+(baker?bowl:'<g fill="#367780" stroke="none">'+tracks+'</g>')+'</g></svg>';
 const tip=p.flags.drawing?(baker?'弟弟给她留了一张凳子。':'小脚印紧跟着大脚印，排队走进了候风亭。'):'找一晚卖出一份'+(baker?'酸铃炒云米':'云苔清汤')+'，等麦粒捎画回来。';
 return stars+'<div class="port-scrap"><b>桥下的面包纸</b>'+(p.flags.drawing?drawing:'')+'<p>'+tip+'</p></div>';
}
export function harborJournal(s){
 const p=s.cloudProgress,f=p.flags;
 const friends=harborErrands(s).map(r=>'<article>'+harborPortrait(r.id,{mode:'badge'})+'<div><b>'+r.name+'　·　'+HARBOR_TALES[r.id].title+'</b><small>'+(r.done?r.gift:r.need)+'</small></div>'+
  (r.done?portButton('port-read:'+r.id,'回想'):r.ready?portButton('port-visit:'+r.id,'见面','brass'):'')+'</article>').join('');
 const log=p.visits.filter(id=>!p.keepsakes.includes(id)&&Object.hasOwn(HARBOR_TALES,id)).map(id=>portButton('port-read:'+id,HARBOR_TALES[id].title)).join('');
 return '<div class="port-log"><div class="port-postcard"><small>云港　/　'+['','借灶','挂帆','货梯','归航'][p.tier]+'　'+('✦'.repeat(p.stars))+'</small><strong>候风亭</strong></div>'+
  '<p>'+harborGoal(s)+'</p><div class="port-tools">'+portButton('port-office','港务簿','brass')+portButton('port-passage','回边境')+(s.phase==='forecast'?portButton('ui2-forecast','看客情'):'')+'</div>'+
  portMementos(p)+
  '<h3>随船记</h3><p>带回 '+p.charts.length+' 站航图'+(f.risk?'　·　风翼兽'+(p.gust?'已退':'出没'):'')+(f.ruins?'　·　灯塔 '+(p.beacon?'已亮':(p.relays||[]).length+' / 10'):'')+'</p>'+
  harborMapLog(p)+
  (f.traces?'<div class="port-scrap"><b>食谱里的船票</b><p>'+(p.rubbing?'两角的纸纹与米粒对上了。':'带回边境，打开石门面板对照旧食谱。')+(f.log?'值班簿留有师傅的碗形落款。老橹认得他。':'')+'</p></div>':'')+
  '<h3>靠窗的客人</h3>'+friends+'<h3>重读</h3><div class="port-pages">'+log+'</div></div>';
}

const portWeapons={WOK:'炒锅',POT:'炖锅',STEAM:'蒸笼',GRILL:'烤架'};
const portRoutes=[
 ['cloud_safe','云梯稻田','terrace','顺风采集','沿金色标记找主产物，踩转帆让补给落在下风岸。'],
 ['cloud_risk','雷羽鸟滩','roost','逆风狩猎','第三站有风翼兽。借船壳挡风，等它扑空再出手。'],
 ['cloud_ruins','风暴灯塔','compass','修复灯塔','循光走完三翼。熄灯后也保留已修好的机关。']
];
function portSailChart(p,routes,selected){
 const ids=new Set(routes.map(r=>r.id));
 return '<div class="port-archipelago" role="group" aria-label="目的地">'+
 '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none">'+
 ['M48 78 Q34 76 24 50','M54 77 Q73 74 81 51','M51 73 Q66 54 53 21'].map((d,i)=>
  ids.has(portRoutes[i][0])?'<path class="'+(portRoutes[i][0]===selected?'sailed':'alternate')+'" d="'+d+'"/>':'').join('')+
 '</g></svg>'+
 portRoutes.map(([id,name],i)=>{
  const n=i===2?p.relays?.length||0:p.charts.filter(k=>(i===0?['terrace','orchard','canal','mill','terraceEnd','wharf','marsh']:['roost','yard','ribs','crane','stern','crown','veil']).includes(k)).length;
  return ids.has(id)?'<button type="button" class="port-pin" data-route="'+id+'" aria-pressed="'+(id===selected)+'"><b>'+name+'</b><small>'+(i===2&&p.beacon?'已点亮':(i===2?'机关 ':'图记 ')+n+' / '+(i===2?10:7))+'</small></button>':
  '<span class="port-fog" aria-hidden="true"></span>';
 }).join('')+'</div>';
}
export function harborChart(s,routes,selected,choices,weapon){
 const p=s.cloudProgress,route=portRoutes.find(([id])=>id===selected&&routes.some(r=>r.id===id));
 const brief=route?route[4]:routes.length===1?'点选云梯稻田，挑好厨具再出发。':'在航图上选择今天的落脚处。';
 const crops=route&&portAtlas().find(z=>z.id===route[2]);
 const kit=choices.map(w=>'<button data-weapon="'+w.type+'" aria-pressed="'+(w.type===weapon)+'">'+portWeapons[w.type]+' <small>'+w.level+' 级</small></button>').join('');
 const guide=route&&route[0]!=='cloud_safe'?'pilot':'helper';
 return '<div class="port-chart"><div class="port-map">'+portSailChart(p,routes,selected)+'</div>'+
 '<div class="port-pack"><div class="port-advice">'+harborPortrait(guide,{mode:'badge'})+
 '<div><b>'+(route?route[3]:'候风亭 · 选一条航线')+(crops?'　'+ING[crops.first].name+' / '+ING[crops.second].name:'')+'</b><p>'+brief+'</p></div></div>'+
 '<div class="port-kit" role="group" aria-label="随身厨具">'+kit+'</div></div></div>';
}

export function harborFork(s,slots,ingredient,icon){
 const f=s.field,all=portAtlas(),p=s.cloudProgress;
 const cards=f.choices.map(c=>{
  const island=all.find(o=>o.id===c.id)||all.find(o=>o.name===c.name);
  const known=p.charts.includes(island?.id),stock=island?[island.first,island.second].map(id=>
   '<span>'+ingredient(id,26)+ING[id].name+' <b>×'+(s.inventory[id]||0)+'</b></span>').join(''):c.description;
  return '<button type="button" class="v08-branch-card" data-branch="'+c.choiceId+'"><strong>'+c.name+'<i>'+(known?'已踏勘':'新泊位')+'</i></strong><span class="port-goods">'+stock+'</span></button>';
 }).join('');
 const full=slots>=f.capacity;
 const hint=full?'背包满了。给新的收获留个空位。':f.dangerCommitment&&f.segmentIndex===2?'两条支路都有风翼兽。留意红色预警！':f.hp===1?'只剩一颗心。现在回亭也能带走收获。':'按厨房余量选下一站。';
 return ['<div class="forest-scene v08-branch-scene"><canvas id="forest-canvas" class="forest-canvas" aria-hidden="true"></canvas>'+
  '<section class="port-fork" role="dialog" aria-modal="true" aria-label="下一站"><header>'+icon('route')+' '+f.zoneTitle+'　·　'+f.segmentIndex+' / 3</header>'+
  '<div class="port-crossing"><small>生命 '+f.hp+'　·　背包 '+slots+'/'+f.capacity+'　·　'+(portWeapons[f.weapon?.type]||'炒锅')+'</small>'+
  '<div>'+hint+'</div><b>下一站出产　/　店里现有</b></div>'+cards+
  '<footer>'+(full?portButton('field-bag','整理背包'):'')+portButton('retreat','带着收获回亭','brass')+'</footer></section></div>', ''];
}
