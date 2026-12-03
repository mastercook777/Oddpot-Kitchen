import {nfStoryJoinCrew,nfProgressive} from './engine.js?v=nf03b';
// Narrative presentation is not an alternative transaction engine.
// All eight scenes are grounded in the already available Living Days offer.
const NF01_VOICES=Object.freeze({
 regular_visit:['路过林边时多采了一点，想着你这儿用得上。','正好！好食材总能想到新做法。'],
 forage_tip:['今天出门的话，不妨多留意菜圃和林边。','有道理，先看看今天的路线。'],
 rain_shelter:['雨还没停呢。最近林边的收成倒还不错。','在屋檐下歇一会儿吧，不着急。'],
 neighbor_swap:['我有些刚收的食材，能跟你换一点吗？','用手头的食材换个新味道，也挺不错。'],
 recipe_idea:['整理厨具的时候，我想到一个还没试过的搭配。','咦？说来听听，没准能研究出一道新菜。'],
 staff_prep:['整理采集篮时发现还剩一份蒜瓣，要留在店里吗？','一瓣蒜也不能浪费，厨房里总用得着。'],
 thank_you:['今晚这顿饭我吃得很开心，想留几句话给你。','听到这句话，今天的忙活就值了。'],
 crew_supper:['今天总算忙完了。要不要一起聊聊刚才那几单？','好啊，今天哪里做得好、哪里还能改进？']
});
const NF01_ANONYMOUS={rain_shelter:'街坊',neighbor_swap:'邻居'};
const NF01_SPRITES=new Set(['chef','adventurer','family','regular','raccoon','rabbit','boar','otter','mushroom','owl','red_panda','dwarf','deer']);
export function nfDialogueScene(offer){
 const pair=offer&&NF01_VOICES[offer.id];if(!pair||!offer.key||!offer.text)return null;
 const actor=offer.actor?.name?offer.actor:null;
 const speaker=actor?.name||NF01_ANONYMOUS[offer.id]||'旁白',sprite=NF01_SPRITES.has(actor?.sprite)?actor.sprite:null;
 return {id:offer.id,key:offer.key,title:offer.title,lines:[
  {speaker:'旁白',text:offer.text,sprite:null},
  {speaker,text:actor||NF01_ANONYMOUS[offer.id]?pair[0]:offer.text,sprite,level:actor?.level||1},
  {speaker:'主厨',text:pair[1],sprite:'chef',level:1}
 ],detail:offer.detail};
}
function nfEligible(s,offer){return !!s?.cb3Trial&&s.activeWorld!=='cloud'&&!!offer&&s.phase===offer.phase&&!!nfDialogueScene(offer);}
export function nfDialogueActive(s,offer){
 const d=s?.nfDialogue,scene=nfDialogueScene(offer);
 if(!nfEligible(s,offer)||!d||d.key!==scene.key||d.id!==scene.id||!Number.isInteger(d.cursor)||d.cursor<0||d.cursor>=scene.lines.length)return null;
 return {...scene,cursor:d.cursor,returnTo:d.returnTo==='ui2-forecast'&&s.phase==='forecast'?'ui2-forecast':'',ready:d.cursor===scene.lines.length-1};
}
export function nfDialogueOpen(s,offer,returnTo=''){
 if(!nfEligible(s,offer))return false;
 if(!nfDialogueActive(s,offer))s.nfDialogue={key:offer.key,id:offer.id,cursor:0,returnTo:returnTo==='ui2-forecast'&&s.phase==='forecast'?'ui2-forecast':''};
 return true;
}
export function nfDialogueStep(s,offer,skip=false){
 const d=nfDialogueActive(s,offer);if(!d||d.ready)return false;
 s.nfDialogue.cursor=skip?d.lines.length-1:d.cursor+1;return true;
}
export function nfDialogueClose(s){if(s?.nfDialogue)delete s.nfDialogue;}

// NF02C: the scene is reconstructed from the persisted cursor, not a second save.
export function nfDialogueCast(d){
 const current=d?.lines?.[d.cursor];if(!current)return [];
 const slots={};for(let i=0;i<=d.cursor;i++){const line=d.lines[i];if(!NF01_SPRITES.has(line.sprite))continue;const side=line.sprite==='chef'?'left':'right';slots[side]={side,sprite:line.sprite,speaker:line.speaker,entered:i===d.cursor&&!slots[side]};}
 return ['left','right'].filter(side=>slots[side]).map(side=>({...slots[side],active:slots[side].sprite===current.sprite&&slots[side].speaker===current.speaker}));
}

// NF03A: independent story registry; only explicit new journeys opt in.
const NF03_EVENTS=Object.freeze([
 {id:'hearth.day1.opening',priority:100,eligible:s=>s.cycle===1&&s.day===1&&s.phase==='forecast',
  instance:()=> 'hearth.day1.opening',lines:()=>[
   {speaker:'主厨',sprite:'chef',actorId:'kett',expression:'neutral',text:'师傅出门调查以后，这间食堂就交给我了。也不知道他什么时候才回来。'},
   {speaker:'主厨',sprite:'chef',actorId:'kett',expression:'neutral',text:'师傅说过，一家好餐馆，隔着半条街都能闻到香味。'},
   {speaker:'主厨',sprite:'chef',actorId:'kett',expression:'neutral',text:'不过嘛……今天还是先争取有客人进门吧！'},
   {speaker:'主厨',sprite:'chef',actorId:'kett',expression:'neutral',text:'先看看厨房里有什么，再去林子里找些新鲜食材。怪味食堂，今天开张！'}
  ]},
 {id:'hearth.crew.raccoon',priority:90,eligible:s=>s.phase==='forecast'&&(s.cycle-1)*3+s.day>=2&&!s.crew?.helper?.hired,
  instance:()=> 'hearth.crew.raccoon',lines:()=>[
   {speaker:'阿火',sprite:'raccoon',text:'昨天闻到这儿的香味了！我懂点火候，能来帮你守锅吗？'},
   {speaker:'主厨',sprite:'chef',text:'欢迎！以后厨房就有你的一份了。今晚试试分工吧。'}
  ],onComplete:s=>nfStoryJoinCrew(s,'helper')},
 {id:'hearth.crew.rabbit',priority:80,eligible:s=>s.phase==='forecast'&&(s.cycle-1)*3+s.day>=3&&!s.crew?.waiter?.hired,
  instance:()=> 'hearth.crew.rabbit',lines:()=>[
   {speaker:'小芽',sprite:'rabbit',text:'听说这家食堂开张啦！我跑得快，可以替你招呼客人。'},
   {speaker:'主厨',sprite:'chef',text:'太好了，小芽！以后我们一起把客人照顾好。'}
  ],onComplete:s=>nfStoryJoinCrew(s,'waiter')},
 {id:'hearth.market.open',priority:70,eligible:s=>s.phase==='forecast'&&(s.chapterProgress?.stars||0)>=2,
  instance:()=> 'hearth.market.open',lines:()=>[
   {speaker:'主厨',sprite:'chef',text:'两枚万味星章！这间小馆总算有些名气了。'},
   {speaker:'主厨',sprite:'chef',text:'森林人才市场也愿意为我们介绍伙伴了。以后可以去伙伴名册看看。'}
  ]}
]);
function nfStoryValid(s){return nfProgressive(s);}
export function nfStoryInit(s){
 if(!s?.cb3Trial||s.activeWorld==='cloud'||s.nfStory||s.cycle!==1||s.day!==1||s.phase!=='forecast')return false;
 s.nfStory={version:1,completed:[],active:null};return true;
}
export function nfStoryActive(s,registry=NF03_EVENTS){
 if(!nfStoryValid(s))return null;
 const a=s.nfStory.active;if(!a)return null;
 const e=registry.find(x=>x.id===a.id);if(!e||!e.eligible(s)||e.instance(s)!==a.key||s.nfStory.completed.includes(a.key))return null;
 const lines=e.lines(s);if(!lines.length||!Number.isInteger(a.cursor)||a.cursor<0||a.cursor>=lines.length)return null;
 return {id:e.id,key:'story:'+a.key,cursor:a.cursor,lines,ready:false,story:true,final:a.cursor===lines.length-1};
}
export function nfStorySchedule(s,registry=NF03_EVENTS){
 if(!nfStoryValid(s))return null;
 const existing=nfStoryActive(s,registry);if(existing)return existing;
 s.nfStory.active=null;
 const e=[...registry].sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id)).find(x=>x.eligible(s)&&!s.nfStory.completed.includes(x.instance(s))&&x.lines(s).length);
 if(!e)return null;
 s.nfStory.active={id:e.id,key:e.instance(s),cursor:0};return nfStoryActive(s,registry);
}
export function nfStoryAdvance(s,registry=NF03_EVENTS){
 const d=nfStoryActive(s,registry);if(!d)return false;
 if(d.final){const e=registry.find(x=>x.id===d.id);if(e?.onComplete&&!e.onComplete(s))return false;s.nfStory.completed.push(s.nfStory.active.key);s.nfStory.active=null;}else s.nfStory.active.cursor++;
 return true;
}
