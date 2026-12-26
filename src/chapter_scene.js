// These two stills are also embedded by the offline build.
const chapterGate=new URL('../assets/brand/art34-gate.webp',import.meta.url).href;
const chapterSky=new URL('../assets/brand/art34-sky.webp',import.meta.url).href;
export function chapterScene(s,m,dish=''){
 const c=s.chapterOne||{}, heat=c.heat||0;
 const sky=['sky','card','replay'].includes(m);
 const btn=(op,name,variant='',disabled=false)=>`<button type="button" class="c1-btn ${variant}" data-act="chapter-${op}" ${disabled?'disabled':''}>${name}</button>`;
 const memory=dish?'会宴那道'+dish+'，云上的人会喜欢吗？师傅，等找到你，我想请两边的街坊一起吃顿饭。':'师傅，今天我也在食谱边上添了一行字。那扇门的另一边，也有人等着开饭。';
 const taken=Object.values(s.field?.winnings||{}).reduce((a,b)=>a+b,0);
 const [from,title,text,buttons]=({
  invitation:['公会来信　·　晨露森林','回声炉庭','公会沿着旧印找到了两口灶。师傅的食谱上，正好画着一模一样的日月纹。靠近两灶点火，看看是谁还在守门吧。',btn('later','稍后','quiet')+btn('pack','去整装')],
  embers:['守火殿　·　主厨','锅底的刻痕','陶兽安静下来了。咦，锅底有六道刻痕，第四道磨得发亮。师傅管这叫「留两分火，等人回家」。',btn('read','接上日月双灶')],
  repair:['回声炉庭　·　炉心','把火收在第四格','',heat===4?btn('seal','合上炉盖'):btn('sun','日灶　＋3','',heat>3)+btn('moon','月灶　−2','cool',heat<2)],
  stable:['炉心已稳定','门缝里飘来一阵香气','是面包！还有一点柠檬皮烤焦的味道。门后……有人在做早饭？',btn('cross','穿过石门')],
  sky:['石门彼端　·　主厨','云上也有炊烟','我往前走了两步，低头一看，脚下全是云。那边的锅盖也在响。师傅，你说的另一张餐桌，我看见啦。',btn('write','写进手记')],
  card:['第一章　·　完','炉火彼岸',memory,btn('return','回小馆继续经营')],
  replay:['第一章　·　手记','炉火彼岸',memory,btn('book','回手记','quiet')+btn('encore','重走炉庭')]
 })[m];
 const gauge=m==='repair'?`<div class="c1-fire" role="meter" aria-label="炉火，目标四格" aria-valuenow="${heat}" aria-valuemin="0" aria-valuemax="6">${[1,2,3,4,5,6].map(n=>`<i class="${heat>=n?'lit':''} ${n===4?'goal':''}"></i>`).join('')}</div><p role="status">${heat} / 6　${heat===4?'火候正好，炉心在回应！':c.cursor>=4?'先升至六格，再用月灶收火。':heat>3?'火太旺了，用月灶收火。':'日灶添火，月灶收火。'}</p>`:'';
 const sign=m==='card'||m==='replay'?`<div class="c1-sign">第 ${Number(c.day)} 天　·　边境三星　·　首次跨界${m==='card'&&taken?'　·　入库 '+taken+' 份':''}</div>`:'';
 return `<div class="sheet-backdrop"></div><section class="sheet z2c13-sheet c1-scene" data-sheet-kind="chapter" data-c1="${m}" role="dialog" aria-modal="true" aria-labelledby="c1-title"><img class="c1-landscape" alt="${sky?'云海之上，壶形灯塔下的小镇正升起炊烟':'旧炉庭里，日月两口石灶守着铜饰石门'}" src="${sky?chapterSky:chapterGate}"><div class="sheet-body"><article><small>${from}</small><h2 id="c1-title">${title}</h2>${sign}${gauge||`<p>${text}</p>`}<div class="c1-actions">${buttons}</div></article></div></section>`;
}
export function chapterRoute(current){
 return `<button type="button" class="c1-pin" data-route="ruins" aria-pressed="${current==='ruins'}"><img alt="" src="${chapterGate}"><span>回声炉庭<small>${current==='ruins'?'已选 · 挑战陶兽':'旧址调查'}</small></span></button>`;
}
export function chapterFork(f,icon){
 return [`<div class="forest-scene v08-branch-scene z2ed3-branch-scene"><canvas id="forest-canvas" class="forest-canvas" aria-hidden="true"></canvas><div class="v08-branch-panel z2ed3-field-dialog" role="dialog" aria-modal="true" aria-label="回声炉庭"><div class="z2ed3-field-title">${icon('route')} <b>回声炉庭</b></div><div class="z2ed3-field-body"><small>第 ${f.segmentIndex} 室已通过　·　生命 ${f.hp}/3</small><h2>${f.segmentIndex===1?'石门上亮起两道灶纹':'门里传来陶器碰撞的声音'}</h2><div class="v08-branch-cards">${f.choices.map(q=>`<button type="button" class="v08-branch-card" data-branch="${q.choiceId}"><strong>${q.name}</strong><span>${q.description}</span></button>`).join('')}</div></div><footer class="z2ed3-field-actions"><button type="button" class="v08-home-choice" data-act="retreat">${icon('home')} 回店，改日重来</button></footer></div></div>`, ''];
}
export function chapterIndicator(f){
 return `<div id="c1-guide" role="status"><span>${f.ruin.hint}</span><div hidden><i></i></div></div>`;
}
export function chapterUpdate(app,f){
 const box=app.querySelector('#c1-guide');
 if(!box)return;
 const label=box.firstElementChild,hint=f.ruin.hint;
 if(label.textContent!==hint)label.textContent=hint;
 const boss=f.enemies.find(q=>q.ruinBoss&&q.hp>0),bar=box.lastElementChild;
 bar.hidden=!boss;
 if(boss){
  const value=Math.ceil(boss.hp*100/boss.maxHp)+'%';
  if(bar.style.width!==value)bar.style.width=value;
  box.dataset.warning=boss.warning>0?'1':'0';
 }
}
