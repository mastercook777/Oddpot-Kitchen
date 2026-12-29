// ART39. A page is a view of the current nfStory cursor. Only the brief
// reaction to the voice is ephemeral; the underlying story still owns saves.
const bookFaces={
 rabbit:new URL('../assets/portraits/rabbit_bust_neutral_v1.webp',import.meta.url).href,
 kett:new URL('../assets/portraits/kett_bust_neutral_v1.webp',import.meta.url).href,
 shy:new URL('../assets/portraits/kett_shy_bust_v1.webp',import.meta.url).href,
 wonder:new URL('../assets/portraits/kett_wonder_bust_v1.webp',import.meta.url).href,
 read:new URL('../assets/portraits/kett_read_bust_v1.webp',import.meta.url).href,
 listen:new URL('../assets/portraits/kett_listen_bust_v1.webp',import.meta.url).href,
 relief:new URL('../assets/portraits/kett_relief_bust_v1.webp',import.meta.url).href,
 raccoon:new URL('../assets/portraits/raccoon_bust_neutral_v1.webp',import.meta.url).href,
 ear:new URL('../assets/portraits/raccoon_listen_bust_v1.webp',import.meta.url).href,
 ask:new URL('../assets/portraits/raccoon_ask_bust_v1.webp',import.meta.url).href,
 proud:new URL('../assets/portraits/raccoon_proud_bust_v1.webp',import.meta.url).href
};
const bookInterior=new URL('../assets/brand/art35-table.webp',import.meta.url).href;
const bookShots={
 'hearth.crew.goodnight':['forgot','myTurn','promise'],
 'hearth.crew.firstDoor':['sunup','firstKnock','stepAside','firstGuest'],
 'hearth.crew.raccoon.travel':['mushroom','pack','pan'],
 'hearth.crew.rabbit.meet':['knock','recognize','parcel','rest','warm','tomorrow'],
 'hearth.crew.rabbit':['early','delivery','home','roles','carry','welcome'],
 'hearth.day1.opening':['dawn','book','smile','open'],
 'hearth.day1.closing':['ink','pot'],
 'hearth.crew.raccoon.meet':['voice','invite','name'],
 'hearth.crew.raccoon':['return','question','skill','request','give','yes']
};
const bookLessons={
 'hearth.day1.departure':['整装','kett','wonder'],
 'hearth.day1.field':['晨露森林','listen','kett','wonder'],
 'hearth.day1.research':['研发','wonder','read'],
 'hearth.day1.menu':['菜单','relief','read'],
 'hearth.day1.prep':['备餐','read','shy','kett'],
 'hearth.day1.service':['开门迎客','shy','kett','relief'],
 'hearth.day1.report':['打烊','read','kett']
};
// Portrait, the action on this page, and a small amount of context when the
// spoken line alone cannot carry the change of place or the passage of time.
const bookStaging={
 forgot:['ask','听她说'],myTurn:['rabbit','答应她'],promise:['relief','收好今晚的账'],
 sunup:['rabbit','听听门外'],firstKnock:['ear','让小芽开门'],
 stepAside:['rabbit','看他怎么说'],firstGuest:['proud','回到小馆'],
 mushroom:['proud','听听他的打算'],pack:['kett','看他比划'],pan:['proud','去整装'],
 knock:['rabbit','朝门边看'],recognize:['ear','等她回答'],parcel:['rabbit','往里让让'],
 rest:['relief','请她进来'],warm:['rabbit','答应她'],tomorrow:['shy','送她出门'],
 early:['rabbit','和她打招呼'],delivery:['wonder','听她说'],home:['rabbit','留她下来'],
 roles:['proud','递过托盘'],carry:['rabbit','一起开工'],welcome:['relief','翻开手记'],
 dawn:['kett','翻开手记','师傅出门调查去了。旧食谱里夹着一本薄薄的手记。'],
 book:['read','翻到第一页','扉页的角落，沾着一小滴油。'],
 smile:['shy','推开店门','往后翻，一页一页都是空白。'],
 open:['relief','回到小馆','门边的公告牌上，还夹着一张字条。'],
 ink:['read','收拾灶台'],
 pot:['kett','等一等','主厨一边擦着灶台，一边跟锅打商量。'],
 voice:['listen'],
 mistake:['shy','看向门口','门外传来一声轻笑。'],
 turn:['ear','你在听什么？'],
 hello:['ear','你在听什么？'],
 hear:['ear','一起听'],
 invite:['shy','听他回答'],
 name:['proud','收好手记'],
 return:['ear','早啊，阿火！'],
 question:['kett','看他指的地方'],
 skill:['ear','等他把话说完'],
 request:['ask','把勺柄转向他'],
 give:['relief','等阿火开口'],
 yes:['proud','一起守灶']
};
const bookAside={
 mistake:{speaker:'主厨',sprite:'chef',text:'……你早说啊！'},
 turn:{speaker:'门外的声音',sprite:'raccoon',text:'老板，还没关门吧？'},
 hello:{speaker:'门外的声音',sprite:'raccoon',text:'老板，我在这边！还没关门吧？'},
 hear:{speaker:'门边的小家伙',sprite:'raccoon',text:'我路过好几次了。你这口锅，火小了，还会轻轻唱两声。'}
};
// Without a live scene, the picture book also carries the silent gestures.
const bookStill={
 forgot:'小芽跑到了门边，忽然又折了回来。',myTurn:'她在门边站定，抬头望着主厨。',
 promise:'隔着两扇小门，三个人挥了挥手。',
 sunup:'天刚亮，小芽已经守在门边。',firstKnock:'笃，笃。门外露出两只圆耳朵。',
 stepAside:'小芽推开门，往旁边让了让。',firstGuest:'阿火一本正经地鞠了一躬，迈进门来。',
 mushroom:'阿火的爪子在柜台上跑了起来。',pan:'他把锅举起来，悄悄瞄了一眼主厨。',
 knock:'门缝里，先挤进来两只长耳朵。',recognize:'阿火探出头，眼睛亮了。',
 parcel:'小芽低头看看自己的脚。',rest:'主厨往旁边挪了挪，让出了炉边的位置。',
 warm:'小芽的肩膀慢慢松了下来。',tomorrow:'走到门口，小芽又回头看了一眼。',
 home:'说到一半，小芽慢慢抬起头。',carry:'她伸出两只手，接稳了托盘。',
 ink:'主厨蘸了蘸墨，在第一页写下今晚的事。',
 voice:'主厨一愣，擦灶台的手停住了。',
 turn:'矮门上冒出两只圆耳朵。',
 hello:'两只爪子搭在矮门上，轻轻敲了两下。',
 hear:'小家伙竖起耳朵。主厨也侧过头，听着那口锅。',
 name:'他跑出去两步，又折回来挥了挥爪子。',
 return:'两声轻叩。今天，门开着。',
 skill:'锅响了两声。他们一起抬起头，笑了。',
 request:'阿火低下头，悄悄攥住了围裙。',
 give:'主厨把勺柄转向阿火，等着他伸手。',
 yes:'阿火点点头，尾巴一下子翘了起来。',
 end:'阿火接住勺子，站到了主厨身旁。'
};
// A photograph after hiring. Never append a seventh saved line.
export function bookTogether(helper=true){
 return {shot:'together',helper,met:true,title:helper?'三个人的小馆':'两个人的小馆',
  face:'relief',action:'回到小馆',line:{speaker:'小馆手记',sprite:'chef',
   text:'小芽的下一趟，只有从灶边到桌边这么远。'}};
}
let bookReaction='';
export function bookReset(){bookReaction='';}

export function bookPage(d){
 if(!d?.story||!d.lines[d.cursor])return null;
 const entry=d.lines[d.cursor],lesson=bookLessons[d.id];
 if(lesson)return {shot:'lesson',line:entry,title:lesson[0],face:lesson[d.cursor+1]};
 const shots=bookShots[d.id];
 if(!shots)return null;
 const noMeet=d.id==='hearth.crew.raccoon'&&d.lines.length===2;
 const shot=noMeet?['return','give'][d.cursor]:shots[d.cursor]==='voice'&&bookReaction?bookReaction:shots[d.cursor];
 if(!bookStaging[shot])return null;
 const [face,action,caption]=bookStaging[shot];
 if(d.id==='hearth.crew.goodnight'||d.id==='hearth.crew.firstDoor'){
  if(d.key!=='story:'+d.id||shots.length!==d.lines.length)return null;
  const night=d.id==='hearth.crew.goodnight';
  return {shot,line:entry,helper:true,met:true,variant:shot,night,face,action,
   title:night?'明早的门':'第一位客人'};
 }
 if(d.id==='hearth.crew.raccoon.travel'||d.id==='hearth.crew.rabbit.meet'||d.id==='hearth.crew.rabbit'){
  if(d.key!=='story:'+d.id||shots.length!==d.lines.length)return null;
  const join=d.id==='hearth.crew.rabbit',night=d.id==='hearth.crew.rabbit.meet';
  // Both bits are reconstructed from the original event on every resume.
  const helper=!join||d.lines[3]?.sprite==='raccoon',met=!join||d.lines[0].met===true;
  const variant=!met&&(shot==='early'||shot==='delivery')?shot+'-new':
   !helper&&(shot==='roles'||shot==='welcome')?shot+'-alone':shot;
  return {shot,line:entry,helper,met,variant,night,face:variant==='roles-alone'?'kett':face,action,
   title:night?'最后一单':!join?'出发以前':met?'说好了，明早见':'清晨来客'};
 }
 const night=d.id==='hearth.day1.closing'||d.id==='hearth.crew.raccoon.meet';
 const title=night?'打烊以后':d.id==='hearth.day1.opening'?'开门以前':noMeet?'清晨来客':'明早见';
 return {shot,line:bookAside[shot]||entry,title,night,face,noMeet,caption,
  action:noMeet?(d.cursor?'一起守灶':'把勺柄转向他'):action};
}

// A true result tells app.js to render a reaction inside this cursor.
// A false result hands control back to the existing story transaction.
export function bookAdvance(d,act){
 const page=bookPage(d);
 if(!page)return false;
 if(page.shot==='voice'){
  if(act==='book-turn')bookReaction='turn';
  if(act==='book-pot')bookReaction='mistake';
 }
 else if(page.shot==='mistake')bookReaction='hello';
 else if(page.shot==='hello'||page.shot==='turn')bookReaction='hear';
 else {bookReset();return false;}
 return true;
}

const bookEscape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const bookArrow='<svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4L13 10 6 16" stroke="currentColor" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>';

// A partial sentence has different balanced breaks (and a different centre)
// every time it grows. Lay out the entire run once, including punctuation.
// Keep the original full-size grid cell and the button's accessible label.
const nfMask='oddpot-unread';
const nfCanMask=!!(globalThis.CSS?.highlights&&globalThis.Highlight);
let nfTail=null;
export function nfLineMarkup(text,count){
 const full=bookEscape(text);
 // An older webview can still keep the same inline boxes for the whole page.
 const run=nfCanMask||count>=text.length?full:Array.from(text).map((char,i)=>
  '<span'+(i<count?'':' data-nf-unread')+'>'+bookEscape(char)+'</span>').join('');
 return '<span class="nf-full-text" aria-hidden="true">'+full+'</span><span class="nf-text" aria-hidden="true">'+run+'</span>';
}

export function nfRevealThrough(node,count,chars){
 if(nfCanMask){
  if(!node||count>=chars.length){
   if(nfTail){CSS.highlights.delete(nfMask);nfTail=null}
   return;
  }
  // A native paint range doesn't fragment shaping, ligatures or line breaks.
  // The reveal clock counts code points, DOM Range counts UTF-16 units.
  const text=node.firstChild;
  if(nfTail?.startContainer!==text){
   nfTail=document.createRange();
   nfTail.selectNodeContents(text);
   CSS.highlights.set(nfMask,new Highlight(nfTail));
  }
  nfTail.setStart(text,chars.slice(0,count).join('').length);
  return;
 }
 if(!node)return;
 // Also handles a tap to finish or a frame that covers several letters.
 for(let i=Math.min(count,node.childElementCount)-1;i>=0;i--){
  const letter=node.children[i];
  if(!letter.hasAttribute('data-nf-unread'))break;
  letter.removeAttribute('data-nf-unread');
 }
}

export function bookMarkup(d,page,shownText,complete){
 const {shot,line,title,face,action,caption}=page;
 const lesson=shot==='lesson',choice=shot==='voice',ending=shot==='end'||shot==='together';
 const guest=line.sprite==='raccoon'||line.sprite==='rabbit',kind=guest?line.sprite:'chef',side=guest?'right':'left';
 const base=guest?kind:'kett',asset=bookFaces[face]?face:base;
 const speaker=shot==='book'?'师傅的字迹':line.speaker;
 const fallback=asset===base?'this.hidden=true':"this.onerror=function(){this.hidden=true};this.src=this.dataset.base";
 const art='<div class="nf-portrait book-face nf-'+side+'" data-nf-side="'+side+'" data-nf-kind="'+kind+'" data-nf-active="'+(choice?0:1)+'" aria-hidden="true">'+
  '<img alt="" draggable="false" data-nf-portrait="'+kind+'" data-nf-asset="'+asset+'" src="'+bookFaces[asset]+'" data-base="'+bookFaces[base]+'" onerror="'+fallback+'"></div>';
 const partner=shot==='together'?('<div class="nf-portrait book-partner" aria-hidden="true"><img alt="" draggable="false" data-nf-portrait="rabbit" src="'+bookFaces.rabbit+'" onerror="this.hidden=true"></div>'+(page.helper?'<div class="nf-portrait book-third" aria-hidden="true"><img alt="" draggable="false" data-nf-portrait="raccoon" src="'+bookFaces.proud+'" onerror="this.hidden=true"></div>':'')):ending?'<div class="nf-portrait book-partner" aria-hidden="true"><img alt="" draggable="false" data-nf-portrait="raccoon" data-nf-asset="proud" src="'+bookFaces.proud+'" onerror="this.hidden=true"></div>':'';
 const scene=lesson?'':'<div class="book-room" aria-hidden="true"><img class="book-inn" src="'+bookInterior+'" alt="" onerror="this.hidden=true"><canvas id="storybook-scene"></canvas></div>';
 const choices=choice?'<div class="book-choices"><button type="button" data-act="book-pot">凑近锅沿</button><button type="button" data-act="book-turn">朝门口看</button></div>':'';
 const next=choice?'':lesson?'<span class="book-chevron" aria-hidden="true">'+bookArrow+'</span>':'<span class="book-turn" aria-hidden="true">'+action+bookArrow+'</span>';
 const label=speaker+'。'+line.text+' '+(choice?'请选择凑近锅沿或朝门口看':action||'继续对白');
 const note=caption||bookStill[shot];
 const identity=ending?'data-act="nf-next"':'data-nf-story="'+bookEscape(d.id)+'" data-nf-step="'+d.cursor+'"';
 const cast=page.helper===undefined?'':' data-book-helper="'+Number(page.helper)+'" data-book-met="'+Number(page.met)+'" data-book-variant="'+(page.variant||shot)+'"';
 return '<section class="nf-dialogue nf-stage-dialogue nf-hearth-dialogue storybook" '+identity+cast+(page.noMeet?' data-book-no-meet="1"':'')+' data-nf-revealed="'+(complete?1:0)+'" data-nf-tier="'+(choice?'choice':'short')+'" data-book-shot="'+shot+'" data-book-hour="'+(page.night?'night':'day')+'" data-book-side="'+side+'">'+
  scene+'<div class="book-stage">'+art+partner+'</div>'+
  '<div class="nf-panel book-leaf"><div class="book-heading"><strong>'+bookEscape(speaker)+'</strong><span>'+title+'</span></div>'+
  '<button type="button" class="nf-words nf-passage" data-act="nf-next" aria-label="'+bookEscape(label)+'">'+
  '<span class="book-copy">'+nfLineMarkup(line.text,Array.from(shownText).length)+'</span>'+next+'</button>'+choices+'</div>'+
  (note?'<p class="book-caption'+(caption?'':' book-still')+'">'+note+'</p>':'')+
  (ending?'':'<button type="button" data-act="book-skip" class="book-skip" aria-label="略过这段对话">略过</button>')+'</section>';
}
