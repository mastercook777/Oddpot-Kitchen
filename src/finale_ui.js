import {dishBaseAsset} from './plated_dish_art22a.js?v=hl8';
import {feastMemories,hearthBeat} from './finale_rules.js?v=cb3-art36';
import {nfPortraitMarkup} from './nf_portrait_art.js?v=art21';
import {z2a2Icon} from './ui_icons_z2a2.js?v=art32';
import {RECIPES} from './data.js?v=0.15.0-alpha.11';

import {mazeJournal,miniMaze,tickMaze} from './maze_ui.js?v=cb3-art36';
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
 return `<div class="fin-beats" aria-label="火候">${['添日火',b.dish?.vessel==='POT'?'搅汤':b.dish?.vessel==='GRILL'?'翻面':'颠勺','收月火'].map((word,i)=>`<b data-lit="${b.n>=i}">${b.n>i?'✓ ':''}${word}</b>`).join('')}</div>
 <div id="fin-meter" role="meter" aria-label="光标进入金区时按下方按钮" aria-valuenow="0"><div style="left:${100*(b.center-b.margin)}%;width:${200*b.margin}%"></div><i></i></div>
 <div role="status" class="fin-say">${j.feedback||'指针进入金色时，点下方的「'+b.label+'」。'}</div>`;
}
export function finalPage(s,page){
 const j=s.finale35||{},c=s.chapterOne||{},f=s.field,r=f?.ruin,mems=feastMemories(s);
 const selected=mems.find(x=>x.id===(j.dish||c.dish35)),name=selected?.name||'招牌菜';
 const day=c.day||((s.cycle-1)*3+s.day);
 const notes=c.notes||f?.ruinNotes||[];
 const guide=['guide','route','help'].includes(page)||page.startsWith('route-'),maze=!!f?.maze;
 const small=(op,name)=>journeyButton(op,name,'fin-quiet');
 const skip=(op,name)=>journeyButton(op,name,'fin-skip');
 const back=journeyButton('back','收好');
 const next=journeyButton;
 const speak=(name,title,line,buttons,aside='')=>({name,title,line,buttons,aside});
 const atTable=['home','memory'].includes(page);
 const onStage=atTable||['rest','answer','pick','fire','steam','sky','gift','crumb'].includes(page);
 const mapDialog=guide&&maze;
 const story=()=>{
  switch(page.startsWith('route-')?'route':page){
   case 'legacy':return speak('重温终章','炉庭的路变了','你还留着旧版重温的进度。从古渡重新出发会替换这次重温，小馆存档不变。',small('back','接着旧路走')+next('fresh','走新迷宫'));
   case 'desk':return speak(s.encore35?'重温终章　·　独立进度':'主厨','多摆的一副碗筷','师傅总让我收工后多摆一副碗筷。今天换我来摇铃，看看谁会来。',next('ring','摇一摇旧餐铃'),skip('chart','略过'));
   case 'ink':return speak('主厨','咦？我只摇了一次。','山里有人回了一声！公会带来的那块拓片，背面也刻着两只碗。',next('chart','把拓片叠在食谱上'));
   case 'chart':return speak('师傅的笔记','回声炉庭','「过古渡，找分火的地方。炭从西边来，水从东边来。灶上有火，就别让人饿着。」'+(s.encore35?' 重温不改变小馆存档。':''),small(s.encore35?'quit':'later',s.encore35?'返回':'稍后')+next('pack',s.encore35?'去古渡':'出门整装'));
   case 'hammer':return speak('主厨','日火锤','地窖的火钻进锅里了！使出厨具技就能震住守卫。这柄锤应该还能敲开回廊的冰。',next('back','把锤挂在腰间'));
   case 'ladle':return speak('主厨','月露瓢','月露能浇灭地火，还能跟着厨具技冲散飞弹，让守卫慢下来。',next('back','带走月露瓢'));
   case 'twin':return speak('主厨','两边的灶还热着。','右边的月灶能给守铃王淋一身水。趁它没干，冲去点左边的日灶，试试师傅的爆炒法！',next('back','去试试'));
   case 'beast':return speak('主厨','它在哭。','它把灶护得死死的，连背上的水都烧干了。得等它发出炉鸣，借右边的月灶给它降温！',next('fight','握紧厨具'));
   case 'rest':return speak('主厨','辛苦了，歇一会儿吧。','蓝釉，白花，碗边还缺了个小口。师傅每晚让我摆的，就是这样的碗。',next('bowl','用勺子轻敲碗沿'),skip('cook','去掌勺'));
   case 'answer':return speak('门的另一头','「今天……还开门吗？」','咚，咚。那头也敲了两下。陶兽挪开了爪子，露出一筐刚摘的食材。',next('cook','「开！稍等一会儿。」'));
   case 'pick':return speak('炉边　·　用陶兽的食材','给门那头做道什么菜？',mems.some(v=>v.sat!=null)?'还记得会宴上，是谁最喜欢这道菜吗？':'挑一道你最拿手的。',dishRack(mems));
   case 'fire':return speak('两灶合火',name,'',next('beat',hearthBeat(s).label,'fin-press')+(j.beat===0?small('plate','换一道'):''),fireConsole(s));
   case 'steam':return speak('主厨','两只碗，终于都热了。','石门滑开了。风里有一股烤面包的香味。',next('cross','端着'+name+'跨过门槛'));
   case 'sky':return speak('主厨','脚下竟然是云。','风车在云顶转。栏杆边，一位小面包师踮着脚，身后的餐铃还在晃。',next('serve','递出'+name));
   case 'gift':return speak('云上面包师　·　麦粒','「你听见了！」','「从学烤面包那天起，我每天都摇铃。今天，头一回有人应门。」麦粒掰开面包，把大的一半推给了我。',next('ask','问问师傅的下落'),skip('home','回小馆'));
   case 'crumb':return speak('麦粒','「留两分火，等人回家？」','「这话我奶奶也说！」麦粒愣了一下。「下次带师傅一起来吧，我想问问他，怎么认识我奶奶的。」',next('home','约好下一顿饭'));
   case 'home':return speak('第一章　·　完　　　第 '+day+' 天','炉火彼岸','师傅，今天我用一份'+name+'换回了半个面包。剩下的故事，等你回来，咱们坐下慢慢讲。'+(notes.length===2?' 我把两枚铜片拼在一起，挂到了窗边。':''),next('close',s.encore35?'结束重温':'回小馆继续经营'));
   case 'memory':return speak('第一章　·　第 '+day+' 天','第一次应门','那天，'+name+'过了石门，半个面包回到了小馆。再开饭时，窗边总会多摆一副碗筷。',small('book','回手记')+next('encore','重走炉庭'));
   case 'route':case 'help':case 'guide':{
    const plain=['点燃左上方的日灶，去右边过桥。','扳动水闸，到右下方月灶躲避热浪。','炉鸣时躲进右边水罩，冷却后点左边日灶破壳。'];
    return speak('回声炉庭　·　行程暂停',page.startsWith('route')?'探过的路':f.zoneTitle,maze?'':plain[r.room-1],small('sound',quiet?'开音效':'关音效')+next('back','继续探索'),maze?mazeJournal(f,page):'');
   }
   case 'leave':return speak('行程暂停',s.encore35?'结束这次重温？':'要先回小馆吗？',s.encore35?'结束后，下一次重温会从头开始。原店进度不变。':'带着现有收获回店。下次调查会从入口重新开始，星章保留。',small('back','留下')+next('quit',s.encore35?'结束重温':'带收获回店'));
   case 'note':return speak('旧灶记　·　铜片',notes.length===2?'两种笔迹，一张餐桌。':'刻在边缘的一句话','「我这边的桥，日出时升起。」这笔迹跟食谱上的一样。'+(notes.length===2?'两片铜纹正好合上了，缝里掉出一点面包屑。':'')+(maze?' 铜片保留了炉火的余温，趁陶兽露出破绽时能多伤它一分。':''),back);
   case 'note2':return speak('旧灶记　·　铜片',notes.length===2?'两种笔迹，一张餐桌。':'水印旁边有只小爪印','「若路又断了，记得把铃挂回窗边。」'+(notes.length===2?'铜片合在一起，缝里掉出一点面包屑。':'')+(maze?' 月露能在大殿里护你一次。':''),back);
   case 'atlas':return speak('晨露森林　·　旧址调查','回声炉庭','从古渡进山，在中庭选一条路。途中点小地图查看机关和相通的门。探索时能随时暂停，刷新后继续。',next('back','回到整装'));
   default:return speak('重温终章','回到小馆','厨房里的一切还停在出发那一刻。',next('quit','结束重温'));
  }
 };
 const v=story();
 const stamps=(page==='guide'||page==='memory')&&notes.length?`<div class="fin-stamps">${notes.map(n=>small('read'+n,n===1?'日纹铜片':'月纹铜片')).join('')}</div>`:'';
 const cancel=s.encore35&&!guide&&!['home','chart','legacy','exit','leave','note','note2','hammer','ladle','twin'].includes(page)?next('quit','退出重温','fin-exit'):'';
 const backdrop=onStage?`<canvas class="fin-under" id="fin-fallback" aria-hidden="true"></canvas><div id="fin-world" data-shot="${page}" aria-hidden="true"></div>`:'';
 return `<div class="sheet-backdrop kiln-shade"></div><section role="dialog" aria-modal="true" aria-labelledby="fin-heading" data-sheet-kind="chapter" class="sheet z2c13-sheet c1-scene fin-screen ${onStage?'fin-theatre':'fin-story'} ${mapDialog?'km-journal':''}" data-final="${page}">
 ${backdrop}<div class="sheet-body fin-body"><article>
 <small>${v.name}</small><h2 id="fin-heading">${v.title}</h2>${v.line?'<p>'+v.line+'</p>':''}${page==='fire'||mapDialog?v.aside:''}${stamps}
 <footer class="fin-keys">${v.buttons}</footer></article></div>${mapDialog||page==='fire'?'':v.aside}${cancel}</section>`;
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
 return `<button class="c1-pin" type="button" data-route="ruins" aria-pressed="${active}">${z2a2Icon('route')}<span>回声炉庭<small>${active?'已选 · 看路线':'终章 · 炉庭迷宫'}</small></span></button>`;
}
export function journeyDock(f,finished){
 const r=f.ruin;
 const resting=r.defeated&&f.enemies.some(e=>e.ruinBoss&&e.deathFx>.15)&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 return `<div class="action-field-dock field-compact-dock fin-dock" data-room="${r.room}">
 ${finished?`<button type="button" class="fin-key" data-act="finish-segment" ${resting?'disabled':''}>${resting?'它慢慢放下了爪子…':r.room===1?'沿铜管去岩窟':r.room===2?'登上守火大殿':'接过陶兽的小碗'}</button>`:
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
   rest.disabled=false;rest.textContent='接过陶兽的小碗';journeySound('bell');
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
