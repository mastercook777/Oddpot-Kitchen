import {HARBOR_TALES,HARBOR_NAMES} from './harbor_tales.js?v=cb3-cloud01';

export function inHarbor(s){
 return !!(s?.cb3Trial&&!s.encore35&&s.activeWorld==='cloud'&&s.cloudProgress?.harbor===1);
}
const harborDay=s=>(s.cycle-1)*3+s.day;
const harborQuiet=s=>inHarbor(s)&&['forecast','upgrade'].includes(s.phase);
export function harborEvidence(s){
 const p=s?.worlds?.cloud?.cloudProgress;
 return s?.cb3Trial&&!s.encore35&&s.activeWorld!=='cloud'&&p?.harbor===1&&p.flags?.traces&&!p.rubbing?p:null;
}
export function harborCompare(s,mark){
 const p=harborEvidence(s);
 if(!p||!['forecast','upgrade','research'].includes(s.phase)||s.cook)return false;
 if(mark!=='burnt')return false;
 p.rubbing=true;
 return true;
}

// Quests use local service days and real receipts. The first unmet prerequisite
// must remain discoverable even if the player skips a day or sails home.
function harborNext(s){
 const p=s.cloudProgress,f=p.flags,d=harborDay(s),morning=s.phase==='forecast';
 if(!f.lease)return 'lease';
 if(!f.stove)return 'stove';
 if(p.stars>=3&&f.star3){
  if(!f.return)return 'return';
  if(!f.supper)return 'supper';
  if(!f.ending)return 'ending';
 }
 if(f.ending&&p.stamps?.twin&&!f.homecoming)return 'homecoming';
 if(f.wake&&p.stamps?.night&&!f.rendezvous)return 'rendezvous';
 if(p.charts.length===14&&!f.atlas)return 'atlas';
 if(!f.tin&&p.servedLocal>0)return 'tin';
 if(p.stars>=1&&!f.sign)return 'sign';
 if(p.stars>=2&&!f.hoist)return 'hoist';
 if(!morning)return '';
 if(d>=2&&!f.orders)return 'orders';
 if(d>=3&&!f.steam)return 'steam';
 if(d>=4&&!f.star1)return 'star1';
 if(d>=5&&!f.risk)return 'wind';
 if(p.stars>=1&&!f.freight)return 'freight';
 if(d>=6&&!f.loom)return 'loom';
 if(d>=7&&f.freight&&!f.traces)return 'traces';
 if(d>=8&&p.stars>=1&&!f.star2)return 'star2';
 if(p.rubbing&&!f.reply)return 'reply';
 if(f.reply&&f.hoist&&d>=9&&p.gust&&p.charts.length>=4&&!f.ruins)return 'ruins';
 if(p.beacon&&f.ruins&&!f.log)return 'log';
 if(f.hoist&&!f.wake)return 'wake';
 if(f.log&&d>=12&&!f.star3)return 'star3';
 return '';
}
export function harborSchedule(s){
 if(!harborQuiet(s))return false;
 const p=s.cloudProgress;
 if(p.scene&&Object.hasOwn(HARBOR_TALES,p.scene.id)){
  const q=p.scene;
  if(!Number.isInteger(q.cursor)||!HARBOR_TALES[q.id].lines[q.cursor])q.cursor=0;
  return true;
 }
 delete p.scene;
 const id=harborNext(s);
 if(!id)return false;
 p.scene={id,npc:HARBOR_TALES[id].npc,cursor:0};
 return true;
}
export function harborPage(s){
 if(!harborQuiet(s))return null;
 const p=s.cloudProgress,q=p.scene,t=q&&HARBOR_TALES[q.id];
 if(!t)return null;
 const lines=t.lines,i=Number.isInteger(q.cursor)&&lines[q.cursor]?q.cursor:0;
 let [who,text]=lines[i];
 if(q.id==='tin'&&i===1&&p.choices.first==='baker')text='给你留着呢，和第一碗热汤摆在一起。明早还送面包吗？';
 if(q.id==='ending'&&i===0&&p.choices.bowl==='extra')text='老橹看见那第八笔，把自己的名字填在了“吃过了”那一栏。白汀笑得差点把第三枚星章别反。';
 if(q.id==='ending'&&i===0&&p.choices.bowl==='cup')text='老橹喝汤没碰着缺口。他说以后认准这只缸。你看，白汀把第三枚星章别在旧帆上啦。';
 return {title:t.title,who:HARBOR_NAMES[who],speaker:who,text,after:t.after,choice:t.choice,last:i===lines.length-1,index:i+1,total:lines.length,id:q.id,replay:q.replay};
}
export function harborTurn(s,action){
 const page=harborPage(s);
 if(!page)return false;
 const p=s.cloudProgress,q=p.scene,id=q.id;
 if(action==='next'&&!page.last){q.cursor++;return true;}
 if(action==='skip'&&page.choice&&!q.replay){q.cursor=page.total-1;return true;}
 if(page.choice&&!q.replay){
  if(!page.last||!page.choice.options.some(([v])=>v===action))return false;
  p.choices[page.choice.key]=action;
 }else if(action!=='skip'&&!(page.last&&action==='next'))return false;
 delete p.scene;
 if(q.replay)return true;
 if(q.side){
  if(!p.keepsakes.includes(id))p.keepsakes.push(id);
 }else{
  p.flags[id]=true;
  if(id==='orders')p.flags.waiter=true;
  if(id==='wind')p.flags.risk=true;
  if(id==='freight')p.flags.waiter2=true;
  if(id==='loom')p.flags.helper2=true;
  if(id==='sign')p.tier=2;
  if(id==='hoist')p.tier=3;
  if(id==='log')p.tier=4;
  if(id==='ending')p.completedDay=harborDay(s);
 }
 if(!p.visits.includes(id))p.visits.push(id);
 return true;
}
export function harborReplay(s,id){
 if(!harborQuiet(s)||s.cloudProgress.scene||!Object.hasOwn(HARBOR_TALES,id)||!s.cloudProgress.visits.includes(id))return false;
 s.cloudProgress.scene={id,npc:HARBOR_TALES[id].npc,cursor:0,replay:true};
 return true;
}

// Each optional visit responds to a different activity, not a generic gift
// count. None takes goods away from the prep inventory.
export function harborErrands(s){
 if(!inHarbor(s))return [];
 const p=s.cloudProgress,f=p.flags,hire=id=>s.crew?.[id]?.hired;
 return [
  ['grain',f.stove,'从两个泊位带回航图',p.charts.length>=2],
  ['helper',f.tin,'本地菜累计送出 10 份',p.servedLocal>=10],
  ['waiter',f.orders,'雇用小羽，接成一趟卸货驳船',hire('waiter')&&p.stamps?.dock],
  ['helper2',f.loom,'邀小栖帮厨，接成一趟雾中渡轮',hire('helper2')&&p.stamps?.steam],
  ['waiter2',f.freight,'雇用小澜，接成一趟织坊轻舟',hire('waiter2')&&p.stamps?.loom],
  ['judge',f.star1,'获得两颗当地星章',p.stars>=2],
  ['pilot',f.wind,'带回灯塔的火光',p.beacon]
 ].filter(([,met])=>met).map(([id,,need,ready])=>({id,name:HARBOR_NAMES[id],need,ready:!!ready,done:p.keepsakes.includes(id),gift:HARBOR_TALES[id].after}));
}
export function harborVisit(s,id){
 if(!harborQuiet(s)||s.cloudProgress.scene||!harborErrands(s).some(r=>r.id===id&&r.ready&&!r.done))return false;
 s.cloudProgress.scene={id,npc:id,cursor:0,side:true};
 return true;
}
export function harborGoal(s){
 const p=s.cloudProgress,f=p.flags,d=harborDay(s);
 if(f.ending)return f.homecoming?'双港已通船 · 翻开手记找老朋友':'末班船已复航 · 去港务簿接双港班船';
 if(!p.explored)return '整装去云梯稻田 · 采到食材再回亭';
 if(!f.orders)return '做好第一晚 · 明晨小羽捎来船单';
 if(!Object.values(p.stamps||{}).some(Boolean))return '港务簿接船单 · 先配合适的菜';
 if(!p.stars)return d<4?'为第 4 天初评添到三桌':'添到三桌 · 去港务簿约初评';
 if(f.traces&&!p.rubbing)return '带船票回边境 · 对照旧食谱';
 if(!s.kitchen.steamerOwned)return '收店时购蒸笼 · 云谷米和鸡肉可蒸饭';
 if(!p.stamps?.steam)return '换蒸笼，接一趟雾中渡轮';
 if(p.stars<2)return d<8?'第 8 天复评 · 凑齐两种回执和四桌':'四桌、两种回执 · 港务簿约复评';
 if(!p.gust)return '雷羽鸟滩 · 去危险航路尽头找风翼兽';
 if(p.charts.length<4)return '沿不同岔路带回四站航图 · 已有 '+p.charts.length;
 if(!f.ruins)return '第 9 天起 · 清晨听老橹讲灯塔';
 if(!p.beacon)return '风暴灯塔 · 恢复三翼，再进灯室';
 if(d<12)return '备好三灶和三种回执 · 第 12 天约末宴';
 return '港务簿约末宴 · 三厨具、三道菜';
}
export function harborRoutes(s){
 const f=s.cloudProgress.flags;
 return [{id:'cloud_safe',name:'云梯稻田',subtitle:'顺风采集 · 云谷米、浮苔叶与酸铃果'},
  ...(f.risk?[{id:'cloud_risk',name:'雷羽鸟滩',subtitle:'逆风狩猎 · 雷羽蛋与风翼兽'}]:[]),
  ...(f.ruins?[{id:'cloud_ruins',name:'风暴灯塔',subtitle:'三翼遗迹 · 机关进度保留'}]:[])];
}
