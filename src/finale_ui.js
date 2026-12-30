import {dishBaseAsset} from './plated_dish_art22a.js?v=cb3-cloud02';
import {feastMemories,hearthBeat,roadSupper,roadKit} from './finale_rules.js?v=cb3-art37';
import {nfPortraitMarkup} from './nf_portrait_art.js?v=art21';
import {z2a2Icon} from './ui_icons_z2a2.js?v=art32';
import {RECIPES} from './data.js?v=0.15.0-alpha.11';

import {mazeJournal,miniMaze,tickMaze} from './maze_ui.js?v=cb3-art37';
const roomNames=['溪谷断桥','引水岩窟','守火大殿'];
const journeyButton=(op,text,style='')=>`<button type="button" class="fin-key ${style}" data-act="fin-${op}">${text}</button>`;
const dishPicture=d=>{
 const art=dishBaseAsset(d?.craft);
 return art?`<img class="fin-dish" src="${art}" alt="">`:z2a2Icon('plate');
};
function dishRack(mems){
 return `<div class="fin-rack">${mems.map(d=>journeyButton('dish-'+d.id,`${dishPicture(d)}<strong>${d.name}</strong><span>${d.guest}${d.sat==null?'':' · '+d.sat}</span>`,'dish-choice')).join('')}</div>`;
}
function fireConsole(s){
 const b=hearthBeat(s),j=s.finale35;
 return `<div class="fin-beats" aria-label="火候">${(b.verbs||['添日火',b.dish?.vessel==='POT'?'搅汤':b.dish?.vessel==='GRILL'?'翻面':'颠勺','收月火']).map((word,i)=>`<b data-lit="${b.n>=i}">${b.n>i?'✓ ':''}${word}</b>`).join('')}</div>
 <div id="fin-meter" role="meter" aria-label="光标进入金区时按下方按钮" aria-valuenow="0"><div style="left:${100*(b.center-b.margin)}%;width:${200*b.margin}%"></div><i></i></div>
 <div role="status" class="fin-say">${j.feedback||(b.verbs?b.hint+'，指针到金区时点「'+b.label+'」。':'指针进入金色时，点下方的「'+b.label+'」。')}</div>`;
}

const gateFaces={
 wary:new URL('../assets/portraits/mailli_wary_bust_v1.webp',import.meta.url).href,
 chat:new URL('../assets/portraits/mailli_chat_bust_v1.webp',import.meta.url).href,
 delight:new URL('../assets/portraits/mailli_delight_bust_v1.webp',import.meta.url).href,
 shy:new URL('../assets/portraits/kett_shy_bust_v1.webp',import.meta.url).href,
 wonder:new URL('../assets/portraits/kett_wonder_bust_v1.webp',import.meta.url).href,
 kett:new URL('../assets/portraits/kett_bust_neutral_v1.webp',import.meta.url).href,
 guild:new URL('../assets/portraits/hearth_appraiser_bust_neutral_v1.webp',import.meta.url).href
};
function expression(id){
 if(!gateFaces[id])return '';
 return `<div class="gate-actor" data-side="${['wary','chat','delight','guild'].includes(id)?'right':'left'}" aria-hidden="true"><img src="${gateFaces[id]}" alt="" onerror="this.hidden=true"></div>`;
}
function kitChoice(s){
 const equipped=Object.hasOwn(roadKit,s.selectedWeaponType)?s.selectedWeaponType:'WOK';
 return `<div class="gate-kit" role="group" aria-label="出战厨具">${Object.entries(roadKit).map(([id,kit])=>`<button type="button" class="fin-key" data-act="fin-take-${id}" aria-pressed="${id===equipped}">${z2a2Icon(id.toLowerCase())}${kit.name}</button>`).join('')}</div>`;
}

// Each line also cues a camera pose. The first sight of the harbour is silent.
function harbourScript(s,page,mems,name,day){
 const run=s.finale35||{},c=s.chapterOne||{},w=run.weapon||c.weapon||'WOK';
 const fork=w==='GRILL',pot=w==='POT',kit=roadKit[w]||roadKit.WOK;
 const next=journeyButton,skip=(op,label)=>next(op,label,'fin-skip');
 const speak=(name,title,line,buttons,portrait='',aside='')=>({name,title,line,buttons,portrait,aside});
 switch(page){
  case 'rest':return speak('主厨','嘘……让它睡吧。','它一直守着这座驿站。西侧的动力和东侧的冷却都接通了，控制台上还差最后一把拉杆。',next('start','扳下拉杆，重启通路'));
  case 'answer':return speak('主厨','门后怎么会有风？','两条管线亮起来了。师傅画在食谱上的，原来是这扇门的纹样。',next('cross','走进门里'),'wonder');
  case 'vista':return speak('','云海彼岸','',next('look','循着脚步声回头'));
  case 'sky':return speak('抱着面包的小鸟','喂！离岸边远一点！','风一吹可就掉下去了。你是哪条船上下来的？',next('reply','「我是厨师，从门里来的。」'),'wary',skip('wash','略过交谈'));
  case 'quip':return speak('麦粒','这里是云港。我叫麦粒。',fork?'你说你是厨师？那你扛着这么长的矛干什么？':pot?'你说你是厨师？刚才砰的一声……你那口锅还冒着烟呢！':'你说你是厨师？那你怎么还举着一面盾牌？',next('wash',fork?'「这是烤叉。瞧这个尖儿。」':pot?'「别慌，我还会拿它炖汤！」':'「……这是锅盖。」'),'chat');
  case 'wash':return speak('主厨',fork?'刚才这上头还有块石头……':pot?'汤里可不能有煤灰。':'你问我拿锅盖挡过什么？','……先洗一下。行囊里正好还有一份干粮。你想尝尝我老家的味道吗？',next('cook','架起'+kit.name),'shy');
  case 'pick':return speak('云港岸边　·　'+kit.name,'请麦粒尝尝哪一道？',mems[0]?.guest==='随行食谱'?'用公会备的行粮做一份野炊。':'用带来的行粮，做一道店里的拿手菜。',dishRack(mems));
  case 'fire':return speak('云港岸边　·　'+kit.name,name,'',next('beat',hearthBeat(s).label,'fin-press')+(run.beat===0&&mems.length>1?next('plate','换一道','fin-quiet'):''),'',fireConsole(s));
  case 'steam':return speak('主厨',name+'，趁热！',fork?'这边烤得焦一点。小心，别碰着烤叉。':pot?'小心烫。先盛半碗，剩下的在锅里温着。':'来，第一口留给你。趁锅气还没散。',next('serve','递给麦粒'));
  case 'gift':return speak('麦粒',fork?'烤叉可以借给我一下吗？':pot?'等一下，我有个好主意！':'刚刚那一下，菜都飞起来啦！',fork?'把面包也烤一下，夹上你做的菜……给，你先挑一半。':pot?'面包撕开，蘸一蘸汤汁……嗯！这半块给你。':'面包一掰开，夹进去刚刚好。喏，咱们一人一半。',next('ask','尝一口云港的面包'),'delight',skip('home','回小馆'));
  case 'crumb':return speak('麦粒','你问这面包用什么做的？','就是普通的面粉呀。下次趁早来码头找我吧，第一炉面包烤好的时候，整条街都闻得到。',next('home','「那我可得赶早！」'),'chat');
  case 'home':case 'memory':{
   const count=c.notes?.length||0;
   const buttons=page==='home'?next('close',s.encore35?'结束重温':'回小馆继续经营'):next('book','回手记','fin-quiet')+next('encore','重走驿站');
   return speak('第一章　完　·　第 '+day+' 天','第一位云上的客人','「客人记住的那一口，值得写下来。」<br>师傅，今天我用'+name+'换了半块面包。你说过的那些地方，我想自己去看看。',buttons,'',`<div class="gate-memo">${z2a2Icon('ledger')}${kit.name} · ${name}　${count?'配件 '+count+'/2':'云港初见'}</div>`);
  }
 }
}

export function finalPage(s,page){
 const j=s.finale35||{},c=s.chapterOne||{},f=s.field,r=f?.ruin,modern=j.edition===37||c.edition===37,mems=modern?roadSupper(s):feastMemories(s);
 const selected=mems.find(x=>x.id===(j.dish||c.dish35)),name=selected?.name||RECIPES[c.dish35]?.name||'招牌菜';
 const day=c.day||((s.cycle-1)*3+s.day);
 const notes=c.notes||f?.ruinNotes||[];
 const guide=['guide','route','help'].includes(page)||page.startsWith('route-'),maze=!!f?.maze;
 const small=(op,name)=>journeyButton(op,name,'fin-quiet');
 const skip=(op,name)=>journeyButton(op,name,'fin-skip');
 const back=journeyButton('back','收好');
 const next=journeyButton;
 const speak=(name,title,line,buttons,aside='')=>({name,title,line,buttons,aside});
 const atTable=['home','memory'].includes(page);
 const onStage=atTable||['rest','answer','vista','quip','wash','pick','fire','steam','sky','gift','crumb'].includes(page);
 const mapDialog=guide&&maze;
 const story=()=>{
  if(modern){const shot=harbourScript(s,page,mems,name,day);if(shot)return shot;}
  switch(page.startsWith('route-')?'route':page){
   case 'legacy':return speak('重温终章','古渡的路变了','你还留着旧版重温的进度。从古渡重新出发会替换这次重温，小馆存档不变。',small('back','接着旧路走')+next('fresh','走新迷宫'));
   case 'desk':return speak(s.encore35?'重温终章　·　独立进度':'评鉴师','食谱上的旧印','看，这张拓片取自森林深处的石门。印记右边缺的那一角，是不是也跟你师傅画的一样？',next('inspect','翻开师傅的食谱'),skip('chart','略过'));
   case 'ink':return speak('主厨','连缺口都一样。','这两条线我一直当成了装饰，原来是河道。沿着古渡往上走，就能到那扇门。',next('chart','记下古渡的位置'));
   case 'chart':return speak(s.encore35?'重温终章　·　挑选厨具':'探索地图　·　新地点',s.encore35?'林间古渡':'森林遗迹',s.encore35?'公会可借出烤叉。只在这次重温生效，小馆的账本和装备不变。':'古渡的位置记好了。出门整装时，点地图中间的「森林遗迹」就能找到它。小馆还忙的话，改天去也行。',small(s.encore35?'quit':'later',s.encore35?'返回':'留在小馆')+next('pack',s.encore35?'出发':'查看遗迹'),s.encore35?kitChoice(s):'');
   case 'hammer':return speak('主厨','日火锤','一敲，连地板也在震！现在使出厨具技就能震晕守卫。回廊里的冰墙也能砸开了。',next('back','扣在厨具上'));
   case 'ladle':return speak('主厨','月泉阀','原来水压这么大！把阀接到厨具上，就能用招式冲散飞弹、减缓守卫的动作，还能扑灭地火。',next('back','接好阀门'));
   case 'twin':return speak('主厨','压力表快到红线了。','先去右边的冷却台放水。趁守卫还湿着，赶去左侧的日能台加热，蒸汽能把它们掀翻。',next('back','去调压'));
   case 'beast':return maze?speak('主厨','它一直守在这里？','墙上的管道都通到它背上。警报响起时先躲进右侧的冷却罩，等压力降下来，再去左侧日能台破甲。',next('fight','握紧厨具')):speak('主厨','陶兽醒了。','炉鸣时靠右侧月灶降温，再去左侧日灶破甲。',next('fight','握紧厨具'));
   case 'rest':return speak('主厨','辛苦了，歇一会儿吧。','蓝釉，白花，碗边还缺了个小口。师傅每晚让我摆的，就是这样的碗。',next('bowl','用勺子轻敲碗沿'),skip('cook','去掌勺'));
   case 'answer':return speak('门的另一头','「今天……还开门吗？」','咚，咚。那头也敲了两下。陶兽挪开了爪子，露出一筐刚摘的食材。',next('cook','「开！稍等一会儿。」'));
   case 'pick':return speak('炉边　·　用陶兽的食材','给门那头做道什么菜？',mems.some(v=>v.sat!=null)?'还记得会宴上，是谁最喜欢这道菜吗？':'挑一道你最拿手的。',dishRack(mems));
   case 'fire':return speak('两灶合火',name,'',next('beat',hearthBeat(s).label,'fin-press')+(j.beat===0?small('plate','换一道'):''),fireConsole(s));
   case 'steam':return speak('主厨','两只碗，终于都热了。','石门滑开了。风里有一股烤面包的香味。',next('cross','端着'+name+'跨过门槛'));
   case 'sky':return speak('主厨','脚下竟然是云。','风车在云顶转。栏杆边，一位小面包师踮着脚，身后的餐铃还在晃。',next('serve','递出'+name));
   case 'gift':return speak('云上面包师　·　麦粒','「你听见了！」','「从学烤面包那天起，我每天都摇铃。今天，头一回有人应门。」麦粒掰开面包，把大的一半推给了我。',next('ask','问问师傅的下落'),skip('home','回小馆'));
   case 'crumb':return speak('麦粒','「留两分火，等人回家？」','「这话我奶奶也说！」麦粒愣了一下。「下次带师傅一起来吧，我想问问他，怎么认识我奶奶的。」',next('home','约好下一顿饭'));
   case 'home':return speak('第一章　·　完　　　第 '+day+' 天','炉火彼岸','师傅，今天我用一份'+name+'换回了半个面包。剩下的故事，等你回来，咱们坐下慢慢讲。'+(notes.length===2?' 我把两枚铜片拼在一起，挂到了窗边。':''),next('close',s.encore35?'结束重温':'回小馆继续经营'));
   case 'memory':return speak('第一章　·　第 '+day+' 天','第一次应门','那天，'+name+'过了石门，半个面包回到了小馆。再开饭时，窗边总会多摆一副碗筷。',small('book','回手记')+next('encore','重走驿站'));
   case 'route':case 'help':case 'guide':{
    const plain=['点燃左上方的日灶，去右边过桥。','扳动水闸，到右下方月灶躲避热浪。','炉鸣时躲进右边水罩，冷却后点左边日灶破壳。'];
    return speak('遗迹手记　·　行程暂停',page.startsWith('route')?'探过的路':f.zoneTitle,maze?'':plain[r.room-1],small('sound',quiet?'开音效':'关音效')+next('back','继续探索'),maze?mazeJournal(f,page):'');
   }
   case 'leave':return speak('行程暂停',s.encore35?'结束这次重温？':'要先回小馆吗？',s.encore35?'结束后，下一次重温会从头开始。原店进度不变。':'带着现有收获回店。下次调查会从入口重新开始，星章保留。',small('back','留下')+next('quit',s.encore35?'结束重温':'带收获回店'));
   case 'note':return speak('行李库房　·　遗失的工具','破甲齿轮','架子上排着一只只落满灰的行囊。最小的那只里，躺着一枚锋利的齿轮。陶兽露出破绽时，追击能多打一下。',back);
   case 'note2':return speak('雾中温室　·　备用零件','护身轮','叶子底下有只黄铜小轮，还在跟着水流转。装好后，能挡下陶兽的一次攻击。',back);
   case 'atlas':return speak('森林遗迹　·　出发线索','地图只画到了古渡','沿古渡去找食谱上的印记。石门后，点小地图能暂停看路。中途回店可带回收获，下次从头探索。',next('back','回到整装'));
   default:return speak('重温终章','回到小馆','厨房里的一切还停在出发那一刻。',next('quit','结束重温'));
  }
 };
 const v=story();
 const face=v.portrait||({desk:'guild',ink:'kett',hammer:'kett',ladle:'kett',twin:'kett',beast:'wonder'})[page];
 const inline=page==='fire'||mapDialog||page==='chart'||modern&&atTable;
 const stamps=(page==='guide'||!modern&&page==='memory')&&notes.length?`<div class="fin-stamps">${notes.map(n=>small('read'+n,n===1?'破甲齿轮':'护身轮')).join('')}</div>`:'';
 const cancel=s.encore35&&!guide&&!['home','chart','legacy','exit','leave','note','note2','hammer','ladle','twin'].includes(page)?next('quit','退出重温','fin-exit'):'';
 // No WebGL: the same empty pier, with separately staged storybook characters.
 const shore=modern&&['vista','sky','quip','wash','pick','fire','steam','gift','crumb'].includes(page);
 const prop=shore&&['steam','gift','crumb'].includes(page)?dishPicture(selected):shore&&page==='fire'?z2a2Icon((j.weapon||'WOK').toLowerCase()):'';
 const pair=shore&&page!=='vista'?`<template class="pier-cast"><div class="pier-pair" aria-hidden="true">
  <img src="${gateFaces[page==='sky'?'wonder':['wash','gift'].includes(page)?'shy':'kett']}" alt="">
  <img src="${gateFaces[page==='sky'?'wary':['gift','steam'].includes(page)?'delight':'chat']}" alt="">
  <span>${prop}</span></div></template>`:'';
 const backdrop=onStage?`<canvas class="fin-under" id="fin-fallback" aria-hidden="true"></canvas><div id="fin-world" data-shot="${page}" aria-hidden="true"></div>`:'';
 return `<div class="sheet-backdrop kiln-shade"></div><section role="dialog" aria-modal="true" aria-labelledby="fin-heading" data-sheet-kind="chapter" class="sheet z2c13-sheet c1-scene fin-screen ${onStage?'fin-theatre':'fin-story'} ${mapDialog?'km-journal':''}" data-final="${page}" data-voyage="${modern}">
 ${backdrop}<div class="sheet-body fin-body">${pair}${expression(face)}<article>
 <small>${v.name}</small><h2 id="fin-heading">${v.title}</h2>${v.line?'<p>'+v.line+'</p>':''}${inline?v.aside:''}${stamps}
 <footer class="fin-keys">${v.buttons}</footer></article></div>${inline?'':v.aside}${cancel}</section>`;
}
export function journeyFork(f,encore=false){
 const first=f.ruin.room===1;
 const speaker=f.companionId==='boar'?'小炭':f.companionId==='raccoon'?'阿火':'主厨';
 const face=nfPortraitMarkup(f.companionId||'chef',speaker);
 const line=first?'桥下这根铜管里有铃声！我敲一下，那头也敲一下。管子一直通到岩窟，去看看谁在回话。':'水一通，那声响就停了。等等……有个大家伙在撞门！地上掉的这块釉，是从它身上崩下来的吗？';
 const tip=first?'先扳水闸，再躲进右下方的月灶水罩。':'炉鸣时靠右边的月灶。冷却后，再点左边日灶。';
 return [`<div class="forest-scene fin-fork v08-branch-scene"><canvas id="forest-canvas" class="forest-canvas" aria-hidden="true"></canvas>
 <div class="fin-travel" role="dialog" aria-modal="true" aria-label="准备前往${roomNames[f.ruin.room]}">

 <div class="fin-interlude">
 <div class="fin-dialog"><div>${face}</div><p><b>${speaker}</b>　${line}</p></div>
 <h3><span>${first?'下一站':'最后一程'}</span>${roomNames[f.ruin.room]}<small>体力 ${f.hp} / 3</small></h3>
 <p>${tip}</p>
 <div class="fin-branches">${f.choices.map((c,i)=>`<button type="button" data-branch="${c.choiceId}">${z2a2Icon((first?['bento','tools']:['moon','wok'])[i])}<span><b>${c.name}</b><small>${c.description}</small></span></button>`).join('')}</div>
 <button data-act="fin-leave" class="fin-abort" type="button">${encore?'退出重温':'先回小馆'}</button></div></div></div>`,''];
}
export function journeyPin(active){
 return `<button class="z2c2-region station-tab${active?' current':''}" type="button" data-region="ruins" aria-pressed="${active}"><span class="station-mark" aria-hidden="true">${z2a2Icon('star')}</span>森林遗迹</button>`;
}
export function journeyDock(f,finished){
 const r=f.ruin;
 const resting=r.defeated&&f.enemies.some(e=>e.ruinBoss&&e.deathFx>.15)&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 return `<div class="action-field-dock field-compact-dock fin-dock" data-room="${r.room}">
 ${finished?`<button type="button" class="fin-key" data-act="finish-segment" ${resting?'disabled':''}>${resting?'它慢慢放下了爪子…':r.room===1?'沿铜管去岩窟':r.room===2?'登上守火大殿':f.maze?'查看门前的控制台':'接过陶兽的小碗'}</button>`:
 `<button type="button" data-act="fin-guide" aria-label="行程地图" class="fin-atlas">${z2a2Icon('route')}<span>地图</span></button>
 <div id="fin-task" role="status"><i></i><span>${r.hint}</span></div><button class="fin-key" data-act="fin-use" hidden type="button"></button>
 <button type="button" class="fin-leave" data-act="fin-leave" aria-label="回店">${z2a2Icon('home')}</button>`}</div>`;
}
export function journeyRoomName(f){
 if(f.maze)return `<button class="fin-region km-name" type="button" data-act="fin-guide">${f.zoneTitle}<span>${f.maze.flags.sun?z2a2Icon('energy'):''}${f.maze.flags.moon?z2a2Icon('moon'):''}</span></button>`;
 return `<button class="fin-region" type="button" data-act="fin-guide">${f.zoneTitle}<small>${roomNames.map((n,i)=>`<i data-on="${i<f.ruin.room}"></i>`).join('')}</small></button>`;
}
export function guardianMeter(f){
 if(f.ruin.room!==3)return miniMaze(f);
 return !f.ruin.defeated?`<div class="fin-boss" aria-label="守火陶兽" role="meter" aria-valuemin="0" aria-valuemax="100">
 ${z2a2Icon('energy')}<div><b>守火陶兽</b><small>守炉</small><div><i></i></div></div></div>`:'';
}
function actionMarkup(action){
 const part=action.p;
 if(action.id!=='pipe'||!part?.links)return action.label;
 const path=[...part.links].map(d=>'M16 16L'+({n:'16 2',s:'16 30',e:'30 16',w:'2 16'})[d]).join('');
 return `<svg aria-hidden="true" class="km-elbow" viewBox="0 0 32 32"><rect x="1" y="1" width="30" height="30" rx="8" fill="#5f4027"/><path d="${path}" stroke="#ebae54" stroke-width="10" stroke-linejoin="round"/><path d="${path}" stroke="${part.lit?'#a4fcff':'#826141'}" stroke-width="5" stroke-linejoin="round"/></svg><span>顺时针转动</span>`;
}
export function tickJourney(app,f,action){
 if(f.maze&&f.ruin.room!==3)tickMaze(app,f,action);
 const task=app.querySelector('#fin-task');
 if(!task){
  const rest=app.querySelector('.fin-dock [data-act=finish-segment]:disabled');
  if(rest&&!f.enemies.some(e=>e.ruinBoss&&e.deathFx>.15)){
   rest.disabled=false;rest.textContent=f.maze?'查看门前的控制台':'接过陶兽的小碗';journeySound('bell');
  }
  return;
 }
 const r=f.ruin,boss=f.enemies.find(e=>e.ruinBoss);
 const use=task.nextElementSibling;
 if(action){
  const tag=action.label+'-'+(action.p?.links||'')+'-'+!!action.p?.lit;
  if(use.dataset.interaction!==tag){use.dataset.interaction=tag;
   if(action.id==='pipe')use.innerHTML=actionMarkup(action);
   else use.textContent=action.label;
  }
  if(use.hidden){use.hidden=false;task.hidden=true;}
 }else if(!use.hidden){use.hidden=true;task.hidden=false}
 const arrow=task.firstElementChild,goal=r.goal,aim=goal&&(!f.maze||!!boss)&&(!boss||boss.kilnShell||!boss.kilnAwake);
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

// Canvas builds use a small guest at the counter in the playable cloud kitchen.
export function drawBaker(canvas,t,gaveBread){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 if(!ctx||!w)return;
 ctx.save();
 const u=Math.min(w/375,h/530);
 ctx.setTransform(u,0,0,u,.62*w,.35*h);
 const oval=(x,y,a,b,c,angle=0)=>{
  ctx.beginPath();ctx.ellipse(x,y,a,b,angle,0,Math.PI*2);
  ctx.fillStyle=c;ctx.fill();
 };
 const nod=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin(t*2.4)*1.3;
 oval(0,24,29,7,'#44362545');
 for(const x of [-10,9])oval(x,22,7,4,'#c87221');
 oval(1,6,21,19,'#f9e5be');
 oval(0,4,21,8,'#167667');
 oval(18,9,7,13,'#fff7df',-.4);
 ctx.save();ctx.translate(0,nod);
 oval(0,-11,23,20,'#e8c89d');oval(-2,-13,22,19,'#fff8e4');
 for(const x of [-15,5]){oval(x,-10,2.6,3.8,'#483323');oval(x+.5,-11,.8,1,'white')}
 oval(12,-5,4,2.4,'#fbb084');oval(-8,-5,7,3,'#dc8326');oval(-9,-6,7,2.4,'#ffc345');
 oval(0,-26,22,8,'#184b45',.1);oval(2,-32,24,11,'#237f6c',.13);
 for(let i=0;i<4;i++)oval(i*3-14,-28-i,2.4,1.3,'#ffdc85',-.5);
 ctx.restore();
 ctx.translate(gaveBread?-29:-16,17);
 oval(0,2,15,8,'#9b541e');oval(0,0,15,7,'#eea23b');
 for(let i=-1;i<2;i++)oval(i*6,-2,1.4,4,'#ffe1a0',.53);
 ctx.restore();
}
