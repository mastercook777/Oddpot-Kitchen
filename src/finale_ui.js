import {dishBaseAsset} from './plated_dish_art22a.js?v=hl8';
import {feastMemories,hearthBeat} from './finale_rules.js?v=cb3-art35';
import {nfPortraitMarkup} from './nf_portrait_art.js?v=art21';
import {z2a2Icon} from './ui_icons_z2a2.js?v=art32';
import {RECIPES} from './data.js?v=0.15.0-alpha.11';

const prints={
 home:new URL('../assets/brand/art35-home.webp',import.meta.url).href,
 table:new URL('../assets/brand/art35-table.webp',import.meta.url).href,
 map:new URL('../assets/brand/art35-map.webp',import.meta.url).href,
 beast:new URL('../assets/brand/art35-beast.webp',import.meta.url).href,
 rest:new URL('../assets/brand/art35-rest.webp',import.meta.url).href,
 gate:new URL('../assets/brand/art34-gate.webp',import.meta.url).href,
 sky:new URL('../assets/brand/art34-sky.webp',import.meta.url).href,
 gift:new URL('../assets/brand/art35-gift.webp',import.meta.url).href
};
const roomNames=['溪谷断桥','引水岩窟','守火大殿'];
const placeMark=(art,alt)=>`<img class="fin-land" alt="${alt}" src="${prints[art]}" decoding="async">`;
const journeyButton=(op,text,style='')=>`<button type="button" class="fin-key ${style}" data-act="fin-${op}">${text}</button>`;
const dishPicture=d=>{
 const art=dishBaseAsset(d?.craft);
 return art?`<img class="fin-dish" src="${art}" alt="">`:z2a2Icon('plate');
};
function chapterMap(here,done=false){
 return `<div class="fin-map">${placeMark('map','溪谷的木桥通往岩窟，石径从岩窟一直延伸到山巅的大殿')}${roomNames.map((name,i)=>`<div class="fin-place" data-location="${i+1}" data-sense="${i+1<here||done?'seen':i+1===here?'now':'next'}"><i>${i+1<here||done?'✓':i+1}</i>${name}</div>`).join('')}</div>`;
}
function dishRack(mems){
 return `<div class="fin-rack">${mems.map(d=>journeyButton('dish-'+d.id,`${dishPicture(d)}<strong>${d.name}</strong><span>${d.guest}${d.sat==null?'':' · '+d.sat}</span>`,'dish-choice')).join('')}</div>`;
}
function fireConsole(s){
 const b=hearthBeat(s),j=s.finale35;
 return `<div class="fin-beats" aria-label="火候">${['添日火',b.dish?.vessel==='POT'?'搅汤':b.dish?.vessel==='GRILL'?'翻面':'颠勺','收月火'].map((word,i)=>`<b data-lit="${b.n>=i}">${b.n>i?'✓ ':''}${word}</b>`).join('')}</div>
 <div id="fin-meter" role="meter" aria-label="光标进入金区时按下方按钮" aria-valuenow="0"><div style="left:${100*(b.center-b.margin)}%;width:${200*b.margin}%"></div><i></i></div>
 <div role="status" class="fin-say">${j.feedback||'指针进入金色时，点下方的「'+b.label+'」。'}</div>`;
}
export function finalPage(s,page){
 const j=s.finale35||{},c=s.chapterOne||{},mems=feastMemories(s);
 const dish=mems.find(x=>x.id===(j.dish||c.dish35)),name=dish?.name||'小馆的招牌菜';
 const day=c.day||((s.cycle-1)*3+s.day);
 const skip=(op,name='略过')=>journeyButton(op,name,'fin-skip');

 const postpone=op=>journeyButton(op,'稍后','fin-quiet');
 const guide=page==='guide'||page==='leave';
 const f=s.field,r=f?.ruin,room=guide?r.room:1;
 const notes=f?.ruinNotes||c.notes||[];
 const info=guide?[
  '向左上走到铜灶旁，点「点燃日灶」。火会震晕附近的守卫，升起河中的桥。过桥后往北走。',
  '先往上扳水闸，立刻去右下方的月灶。躲进蓝绿色水罩，等热浪过去后，从右边过渠。',
  '火纹裂开时斜着跑。听见炉鸣就去右边的月灶，等护壳冷却，再去左边的日灶点火震碎它。'
 ][room-1]:'';
 const [art,kicker,title,body,actions,extra='']=({
  desk:['table','第一章　·　终幕','多摆的那副碗筷','小时候，每晚收了最后一张桌子，师傅总要我再摆一副碗筷。我笑他记错了客人数。他说，听听看。',journeyButton('ring','摇一摇旧餐铃'),skip('chart','看路线')],
  ink:['table','师傅的食谱　·　夹页','叮。隔了好一会儿，又一声。','我只摇了一次。公会送来的拓片上，竟也刻着这对碗。把它叠在师傅的食谱上，一条山路显了出来。',journeyButton('chart','合起两张图')],
  chart:['map',s.encore35?'重温终章　·　独立进度':'晨露森林　·　公会调查','回声炉庭','山路的第一段断了。师傅在桥边画了一口灶，旁边写着「日火推得动最重的锅」。'+(s.encore35?' 重温不会改变小馆存档。':''),(s.encore35?journeyButton('quit','返回','fin-quiet'):postpone('later'))+journeyButton('pack',s.encore35?'去断桥':'去整装')],
  beast:['beast','守火大殿　·　门前','它在哭。','陶兽背上的水烧干了，壶盖还在拼命跳。得先躲过它的扑击，等炉鸣响起，借右边的月灶给它降温！',journeyButton('fight','握紧厨具')],
  rest:['rest','守火大殿　·　余温','辛苦了，歇一会儿吧。','它把一只小碗推到我手边。蓝釉，白花，边上缺了一个小口。师傅每晚要我摆的，就是这样的碗。',journeyButton('bowl','用勺子轻敲碗沿'),skip('cook','去掌勺')],
  answer:['gate','石门背后','「今天……还开门吗？」','咚，咚。那头也敲了两下。陶兽把爪子从炉口挪开，露出一小筐新鲜食材。原来它一直替那个人温着灶。',journeyButton('cook','「开！稍等一会儿。」')],
  pick:['gate','炉边　·　小馆的味道','给门那边做道什么菜？',mems.some(v=>v.sat!==null)?'从会宴上受好评的菜里挑一道。用炉边的食材，不动店里的存货。':'从拿手菜里挑一道，用炉边现成的食材。',dishRack(mems)],
  fire:['gate','旧炉心　·　联火',name,'',journeyButton('beat',hearthBeatFor(s,page),'fin-press')+(j.beat===0?journeyButton('plate','换一道','fin-quiet'):''),page==='fire'?fireConsole(s):''],
  steam:['gate','日月合火　·　通路已稳定','这一次，两只碗都热了。','两缕蒸汽在门心合到一起。门缝里透出一道光，吹来一阵凉风。陶兽悄悄用鼻子把我往门外拱了拱。',journeyButton('cross','端起'+name+'，跨过门槛')],
  sky:['sky','门的另一端','脚下竟然是云。','风车在云顶转，窗子里一扇接一扇亮起炉火。栏杆边，一个小小的面包师正踮着脚，手里也攥着一把餐铃。',journeyButton('serve','把菜递过去')],
  gift:['gift','云上面包师　·　麦粒','「还好，没让你白等。」','「我刚学烤面包那天，就在这儿挂了铃铛。今天头一回听到有人应门！」麦粒掰开热乎乎的星形面包，把大的一半推给了我。',journeyButton('ask','问问师傅的下落'),skip('home','回小馆')],
  crumb:['gift','麦粒','「戴白帽子的人？」','「没见过呀。不过你说的那句『留两分火，等人回家』，我奶奶烤面包时也说。下次把你师傅带来，我要问问他，怎么认识我奶奶的？」',journeyButton('home','约好下次开饭的时间')],
  home:['home','第一章　·　完　　　第 '+day+' 天','炉火彼岸','师傅，你猜对了。山那头真的还有人守着灶。我用一份'+name+'换回半个面包。另一半的故事，等你回家再讲。'+(notes.length===2?' 我把那两枚铜片拼好，挂在了窗边。':''),journeyButton('close',s.encore35?'结束重温':'回小馆继续经营')],
  memory:['gift','第一章　·　第 '+day+' 天','第一次应门','那天，'+name+'过了石门，半个面包回到了小馆。两个世界的人，终于又坐到一张桌子旁了。'+(notes.length===2?' 窗边的两枚铜片，还刻着他们的约定。':''),journeyButton('book','回手记','fin-quiet')+journeyButton('encore','重走炉庭')],
  guide:['map','回声炉庭　·　铜片 '+notes.length+' / 2',roomNames[room-1],info+(room<3&&!notes.includes(room)?(room===1?' 铜片在过桥后左侧。':' 铜片在过渠后下方。'):''),journeyButton('sound',quiet?'打开音效':'关闭音效','fin-quiet')+journeyButton('back','继续探索')],
  leave:['map','回声炉庭　·　行程暂停',s.encore35?'结束这次重温？':'要先回小馆吗？',s.encore35?'只会结束本次重温。原来的营业进度和库存不变。':'按现有收获回店，明天从溪谷重新出发。星章和手记都会保留。',journeyButton('back','留下','fin-quiet')+journeyButton('quit',s.encore35?'结束重温':'带收获回店')],
  note:['table','桥畔铜片　·　旧灶记','刻在铜片上的半句话','「我这边的桥，日出时升起。」笔迹很像师傅抄在食谱边缘的那行字。背面的河道，一直延伸到断口。',journeyButton('back','收好铜片')],
  note2:['table',notes.length===2?'两枚铜片　·　合在了一起':'岩窟铜片　·　旧灶记',notes.length===2?'两种笔迹，画的是同一张桌子。':'铜片上有一只小鸟的爪印','「我这边的水，月亮升起时就开。若路又断了，记得把铃挂回窗边。」'+(notes.length===2?'铜片一合，缝里的面包屑掉了出来。':''),journeyButton('back','放入手记')],
  atlas:['map','回声炉庭　·　路线','循着餐铃走','在溪谷点火升桥，去岩窟接通水道。沿路留意石台上的两枚铜片，拼在一起能看见旧日的约定。',journeyButton('back','收起地图')],
  exit:['map','重温终章','回到小馆','冒险暂告一段落。厨房里的一切还停在出发那一刻。',journeyButton('quit','结束重温')]
 })[page];
 const stamps=(page==='guide'||page==='memory')&&notes.length?`<div class="fin-stamps">${notes.map(n=>journeyButton('read'+n,n===1?'桥畔铜片':'岩窟铜片','fin-quiet')).join('')}</div>`:'';
 const large=page==='fire'||page==='steam';
 const cancel=s.encore35&&!guide&&!['home','chart','exit'].includes(page)?journeyButton('quit','退出重温','fin-exit'):'';
 return `<div class="sheet-backdrop"></div><section role="dialog" aria-modal="true" aria-labelledby="fin-heading" data-sheet-kind="chapter" class="sheet z2c13-sheet c1-scene fin-screen" data-final="${page}">
  ${art==='map'?chapterMap(room):placeMark(art,title)}
  <div class="sheet-body fin-body">${large?' <div class="fin-serve">'+dishPicture(dish)+'</div>':''}
  <article><small>${kicker}</small><h2 id="fin-heading">${title}</h2>${body?'<p>'+body+'</p>':''}
  ${page==='fire'?extra:''}${stamps}<footer class="fin-keys">${actions}</footer></article></div>${page==='fire'?'':extra}${cancel}</section>`;
}
function hearthBeatFor(s,page){return page==='fire'?hearthBeat(s).label:''}

export function journeyFork(f,encore=false){
 const first=f.ruin.room===1;
 const speaker=f.companionId==='boar'?'小炭':f.companionId==='raccoon'?'阿火':'主厨';
 const face=nfPortraitMarkup(f.companionId||'chef',speaker);
 const line=first?'桥下这根铜管里有铃声！我敲一下，那头也敲一下。管子一直通到岩窟，去看看谁在回话。':'水一通，那声响就停了。等等……有个大家伙在撞门！地上掉的这块釉，是从它身上崩下来的吗？';
 const tip=first?'先扳水闸，再躲进右下方的月灶水罩。':'炉鸣时靠右边的月灶。冷却后，再点左边日灶。';
 return [`<div class="forest-scene fin-fork v08-branch-scene"><canvas id="forest-canvas" class="forest-canvas" aria-hidden="true"></canvas>
 <div class="fin-travel" role="dialog" aria-modal="true" aria-label="准备前往${roomNames[f.ruin.room]}">
 ${chapterMap(f.ruin.room+1)}
 <div class="fin-interlude">
 <div class="fin-dialog"><div>${face}</div><p><b>${speaker}</b>　${line}</p></div>
 <h3><span>${first?'下一站':'最后一程'}</span>${roomNames[f.ruin.room]}<small>体力 ${f.hp} / 3</small></h3>
 <p>${tip}</p>
 <div class="fin-branches">${f.choices.map((c,i)=>`<button type="button" data-branch="${c.choiceId}">${z2a2Icon((first?['bento','tools']:['moon','wok'])[i])}<span><b>${c.name}</b><small>${c.description}</small></span></button>`).join('')}</div>
 <button data-act="fin-leave" class="fin-abort" type="button">${encore?'退出重温':'先回小馆'}</button></div></div></div>`,''];
}
export function journeyPin(active){
 return `<button class="c1-pin" type="button" data-route="ruins" aria-pressed="${active}"><img src="${prints.map}" alt=""><span>回声炉庭<small>${active?'已选 · 查看舆图':'终章 · 三处地标'}</small></span></button>`;
}
export function journeyDock(f,finished){
 const r=f.ruin;
 const resting=r.defeated&&f.enemies.some(e=>e.ruinBoss&&e.deathFx>.15)&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 return `<div class="action-field-dock field-compact-dock fin-dock" data-room="${r.room}">
 ${finished?`<button type="button" class="fin-key" data-act="finish-segment" ${resting?'disabled':''}>${resting?'它慢慢放下了爪子…':r.room===1?'沿铜管去岩窟':r.room===2?'登上守火大殿':'接过陶兽的小碗'}</button>`:
 `<button type="button" data-act="fin-guide" aria-label="行程地图" class="fin-atlas"><img src="${prints.map}" alt=""><span>地图</span></button>
 <div id="fin-task" role="status"><i></i><span>${r.hint}</span></div><button class="fin-key" data-act="fin-use" hidden type="button"></button>
 <button type="button" class="fin-leave" data-act="fin-leave" aria-label="回店">${z2a2Icon('home')}</button>`}</div>`;
}
export function journeyRoomName(f){
 return `<button class="fin-region" type="button" data-act="fin-guide">${f.zoneTitle}<small>${roomNames.map((n,i)=>`<i data-on="${i<f.ruin.room}"></i>`).join('')}</small></button>`;
}
export function guardianMeter(f){
 return f.ruin.room===3&&!f.ruin.defeated?`<div class="fin-boss" aria-label="守火陶兽" role="meter" aria-valuemin="0" aria-valuemax="100">
 <img src="${prints.beast}" alt=""><div><b>守火陶兽</b><small>守炉</small><div><i></i></div></div></div>`:'';
}
export function tickJourney(app,f,action){
 const task=app.querySelector('#fin-task');
 if(!task){
  const rest=app.querySelector('.fin-dock [data-act=finish-segment]:disabled');
  if(rest&&!f.enemies.some(e=>e.ruinBoss&&e.deathFx>.15)){
   rest.disabled=false;rest.textContent='接过陶兽的小碗';journeySound('bell');
  }
  return;
 }
 const r=f.ruin,boss=f.enemies.find(e=>e.ruinBoss);
 const use=task.nextElementSibling;
 if(action){
  if(use.textContent!==action.label)use.textContent=action.label;
  if(use.hidden){use.hidden=false;task.hidden=true;}
 }else if(!use.hidden){use.hidden=true;task.hidden=false}
 const arrow=task.firstElementChild,goal=r.goal,aim=goal&&(!boss||boss.kilnShell||!boss.kilnAwake);
 arrow.hidden=!aim||Math.hypot(goal.x-f.pos.x,goal.y-f.pos.y)<1.2;
 if(!arrow.hidden)arrow.style.transform='rotate('+Math.atan2(goal.y-f.pos.y,goal.x-f.pos.x)+'rad)';
 const label=task.lastElementChild;
 if(label.textContent!==r.hint)label.textContent=r.hint;
 if(f.ruin.defeated&&app.querySelector('.fin-boss'))app.querySelector('.fin-boss').hidden=true;
 const status=boss?.kilnExposed?'破壳机会':boss?.kilnShell?'沸腾':boss?.stagger?.open?'破绽':boss?.kilnPhase===2?'余烬':'守炉';
 const meter=app.querySelector('.fin-boss');
 if(meter&&boss){
  const bar=meter.querySelector('i'),mark=meter.querySelector('small');
  if(mark.textContent!==status)mark.textContent=status;
  const ratio=Math.max(0,Math.ceil(100*boss.hp/boss.maxHp));
  if(meter.getAttribute('aria-valuenow')!==String(ratio)){bar.style.width=ratio+'%';meter.setAttribute('aria-valuenow',ratio);}
 }
 const alarm=boss?.echoRepeat?'double':boss?.kilnAttack?.kind||(r.wave?.warning>0?'wave':'');
 if(task.dataset.alarm!==alarm){
  if(alarm)journeySound(alarm==='roar'||alarm==='wave'?'steam':'strike');
  task.dataset.alarm=alarm;
 }
}
export function tickFinalFire(app,s,now){
 const bar=app.querySelector('#fin-meter');
 if(!bar||document.hidden)return;
 if(bar.started===undefined)bar.started=now;
 const b=hearthBeat(s),duration=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?2600:b.period;
 const point=1-Math.abs((now-bar.started)/duration%2-1);
 bar.value35=point;bar.setAttribute('aria-valuenow',Math.round(point*100));
 bar.lastElementChild.style.left=(100*point)+'%';
 const flag=Math.abs(point-b.center)<=b.margin?'gold':'wait';
 if(bar.dataset.beat!==flag)bar.dataset.beat=flag;
}
// A kitchen bell has two inharmonic overtones. Its reply is quieter and farther away.
// No audio runs until a deliberate interaction and no music is embedded.
let ear,quiet=false;
export function journeySound(key){
 if(key==='mute'){quiet=!quiet;return quiet}
 if(quiet||typeof AudioContext==='undefined')return;
 try{
  ear??=new AudioContext();
  if(ear.state==='suspended')ear.resume().catch(()=>{});
  const now=ear.currentTime;
  const ring=(hz,duration,volume,offset=0,end=0)=>{
   const oscillator=ear.createOscillator(),gain=ear.createGain(),t=now+offset;
   oscillator.frequency.setValueAtTime(hz,t);
   if(end)oscillator.frequency.exponentialRampToValueAtTime(end,t+duration);
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
   oscillator.connect(gain).connect(ear.destination);oscillator.start(t);oscillator.stop(t+duration+.01);
  };
  if(key==='bell'||key==='echo'){
   for(const [freq,amp] of [[831,.072],[1763,.023],[2538,.013]]){
    ring(freq,1.4,amp);if(key==='echo')ring(freq*.91,1.7,amp*.68,.84);
   }
  }else if(key==='steam'){ring(158,.92,.09,0,61);ring(247,.81,.04,.05,92)}
  else if(key==='strike')ring(204,.36,.04,0,68);
  else if(key==='hit'){ring(590,.55,.062);ring(1400,.3,.02)}
  else if(key==='click')ring(340,.14,.038,0,115);
 }catch{}
}
