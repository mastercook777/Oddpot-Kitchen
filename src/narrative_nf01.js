import {nfStoryJoinCrew,nfProgressive,nfPrepRecommendation,nfFieldCompanionAvailable,nfBoarEscort,nfBoarJoin,ldCrewProfile,resolveLDLife,REGULAR_GUESTS,LD_CREW,nfMarketNextEncounter,nfMarketMeet,NF04D_MARKET_ORDER,firstStarAvailable,totalBusinessDay} from './engine.js?v=cb3-cloud02';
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
const NF01_SPRITES=new Set(['chef','adventurer','family','regular','raccoon','rabbit','boar','otter','mushroom','owl','red_panda','dwarf','deer','appraiser']);
// NF04C: only genuine hired staff can own a scene interaction marker.
const NF04C_CREW_EVENTS=new Set(['forage_tip','recipe_idea','staff_prep','crew_supper']);
export function nfCrewLifeEvent(s,offer){return !!s?.cb3Trial&&s.activeWorld!=='cloud'&&NF04C_CREW_EVENTS.has(offer?.id);}
export function nfRegularVisitIdentity(s,offer){
 if(!s?.cb3Trial||s.activeWorld==='cloud'||s.phase!=='forecast'||offer?.id!=='regular_visit'||offer.phase!=='forecast')return null;
 const g=Object.values(REGULAR_GUESTS).find(g=>g.name===offer.actor?.name&&g.segment===offer.actor?.sprite&&(!offer.actor.guestId||offer.actor.guestId===g.id));
 const rel=g&&s.guestRelationships?.[g.id];return rel?.happyMeals>=1&&rel.lastMeal?g:null;
}
export function nfSceneLifeEvent(s,offer){return nfCrewLifeEvent(s,offer)||!!nfRegularVisitIdentity(s,offer);}
export function nfVisitSync(s,offer,hero){
 const g=nfRegularVisitIdentity(s,offer),v=s.nfVisit;
 if(s.phase!=='forecast'||s.activeWorld==='cloud'||!s.cb3Trial){delete s.nfVisit;return null;}
 if(v?.storyAppraiser)return v;
 if(!g){if(v?.stage==='leave'&&s.ledger?.some(x=>x.id===v.key))return v;delete s.nfVisit;return null;}
 if(v?.key!==offer.key)s.nfVisit={key:offer.key,guestId:g.id,kind:g.segment,name:g.name,stage:s.nfDialogue?.key===offer.key?'talk':'arrival',elapsed:0,origin:{x:hero?.x??.5,y:hero?.y??.474}};
 return s.nfVisit;
}
export function nfVisitAdvance(s,offer,dt,skip=false){
 const v=s.nfVisit;if(!v)return '';
 if(v.stage==='leave'){v.elapsed+=Math.max(0,dt);if(v.elapsed>=2.4){delete s.nfVisit;return 'left';}return '';}
 if(v.storyAppraiser){if(v.stage==='arrival'){v.elapsed=Math.min(3,v.elapsed+Math.max(0,dt));if(skip||v.elapsed>=3){v.stage='talk';v.elapsed=0;return 'story';}}return v.stage==='talk'?'story':'';}
 if(!nfRegularVisitIdentity(s,offer)||offer.key!==v.key)return '';
 if(v.stage==='arrival'){v.elapsed=Math.min(3,v.elapsed+Math.max(0,dt));if(skip||v.elapsed>=3){v.stage='talk';v.elapsed=0;return 'talk';}}
 if(v.stage==='waiting'&&skip){v.stage='talk';return 'talk';}
 if(v.stage==='talk'&&!s.nfDialogue)return 'talk';
 return '';
}
export function nfCrewLifeRole(s,offer){
 if(!s?.cb3Trial||s.activeWorld==='cloud'||!NF04C_CREW_EVENTS.has(offer?.id)||!offer.actor)return null;
 return ['helper','helper2','waiter','waiter2'].find(role=>{const p=s.crew?.[role];if(!p?.hired)return false;const q=ldCrewProfile(s,role);return q?.name===offer.actor.name&&q?.species===offer.actor.sprite;})||null;
}
export function nfCompleteCrewLife(s,offer){
 const d=nfDialogueActive(s,offer);if(!d?.ready||!d.linear||!resolveLDLife(s,'accept',offer.key))return false;
 if(s.nfVisit?.key===offer.key&&offer.id==='regular_visit'){s.nfVisit.stage='leave';s.nfVisit.elapsed=0;}
 nfDialogueClose(s);return true;
}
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
 const crew=!!nfCrewLifeRole(s,offer),regular=!!nfRegularVisitIdentity(s,offer),linear=crew||regular;
 if(regular){scene.lines[0].text=offer.actor.name+'走进食堂，主厨迎上前去。';scene.lines[1].text='早呀！路过林边时多采了一点蘑菇，想着你一定用得上。';scene.lines[2].text='谢谢！下次来，我给你试试新的菌菇料理。';}
 if(crew){scene.lines[0].text=offer.actor.name+'好像有话想对你说。';const line=scene.lines[1];if(offer.id==='recipe_idea')line.text='老板，我想到一个新搭配！'+offer.detail.replace('记下组合：','')+'，下次不妨试试。';scene.lines[2].text={forage_tip:'谢谢提醒！出门时我会留心的。',recipe_idea:'好主意，谢谢！下次研发就试试看。',staff_prep:'谢谢你！这份蒜瓣正好能用上。',crew_supper:'今天辛苦了，谢谢你陪我一起守着这间小馆。'}[offer.id];}
 return {...scene,linear,cursor:d.cursor,returnTo:d.returnTo==='ui2-forecast'&&s.phase==='forecast'?'ui2-forecast':'',ready:d.cursor===scene.lines.length-1};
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
 const slots={};for(let i=0;i<=d.cursor;i++){const line=d.lines[i];if(!NF01_SPRITES.has(line.sprite))continue;const side=line.sprite==='chef'?'left':'right';slots[side]={side,sprite:line.sprite,speaker:line.speaker,actorId:line.actorId,entered:i===d.cursor&&!slots[side]};}
 return ['left','right'].filter(side=>slots[side]).map(side=>({...slots[side],active:slots[side].sprite===current.sprite&&slots[side].speaker===current.speaker}));
}

// NF03C: narrative cues are read-only and share the existing phase and result state.
export function nfDay1Cue(s,step=s?.phase){
 if(!nfProgressive(s)||s.cycle!==1||s.day!==1||s.onboarding?.enabled===false||!s.nfStory.completed.includes('hearth.day1.opening'))return '';
 if(step==='forecast'&&s.phase==='forecast')return '师傅的库存还在。先看看今天需要什么，再出门找食材。';
 if(step==='departure'&&s.phase==='field'&&!s.field)return '先选路线，再挑厨具';
 if(step==='harvest'&&s.phase==='research'&&s.field?.settled){
  const n=Object.values(s.field.winnings||{}).reduce((a,b)=>a+b,0);
  return s.field.reason==='faint'?'还好回来了。先用剩下的食材，今晚照常开门。':n?'带回新鲜食材了！去厨房试试新味道。':'空手回来了也没关系，先用库里的食材。';
 }
 if(step==='research'&&s.phase==='research'&&!s.cook&&!s.researchReceipt){
  if(s.lastCook?.cbCollected)return '新工艺已收藏';
  if(s.lastCook&&!s.lastCook.sellable)return '再试一次，或先用旧菜';
  if(s.lastCook?.sellable)return '再试一道，或去上架';
  return s.field?.settled?'用手头食材试做':'先用库存试做';
 }
 if(step==='receipt'&&s.phase==='research'&&s.researchReceipt&&s.lastCook)return s.lastCook.cbCollected?'好，把这道菜记在手记里了。':s.lastCook.sellable?'闻起来不错！先收藏工艺，今晚就能试着卖给客人。':'火候还没掌握好。没关系，旧菜也能开店。';
 if(step==='menu'&&s.phase==='menu')return s.lastCook?.cbCollected?'试试新工艺':'先定今晚三道菜';
 if(step==='prep'&&s.phase==='prep')return '检查库存与厨位';
 if(step==='report'&&s.phase==='report'&&s.report)return s.report.served>0?'第一晚总算有人吃上饭了。看看有哪些地方明天还能做得更好。':'今天还没能让客人吃上饭，先看看哪里出了问题。明天再试！';
 return '';
}

// NF03A: independent story registry; only explicit new journeys opt in.
const nfDay1Story=s=>s.cycle===1&&s.day===1&&s.nfStory.completed.includes('hearth.day1.opening')&&(s.nfStory.mapGate===true||s.onboarding?.enabled!==false);
const nfKett=text=>({speaker:'主厨',sprite:'chef',actorId:'kett',text});
const nfLesson=(id,eligible,lines,priority=94)=>({id:'hearth.day1.'+id,priority,eligible:s=>nfDay1Story(s)&&eligible(s),instance:()=> 'hearth.day1.'+id,lines:s=>lines(s).map(nfKett)});
// NF05A: read the actual appraisal result; narrative never awards stars.
export function nfWanweiEnabled(s){return nfProgressive(s)&&s.nfStory.wanwei===true;}
export function nfWanweiPages(s){
 if(!nfWanweiEnabled(s)||!s.nfStory.completed.includes('hearth.day1.opening'))return [];
 const pages=[{title:'师傅的旧食谱',source:'留在食堂的旧物',text:'几张熟悉的菜谱旁，是师傅密密麻麻的批注。油渍遮住了几行字，等有空再仔细看看。'}];
 if(s.nfStory.completed.includes('hearth.wanwei.oldfriend'))pages.push({title:'评鉴师的旧识',source:'口述线索 · 未验证',text:'边境公会的评鉴师认识师傅，曾与他交流古食谱。他认可师傅的厨艺，但没有找到足以证实其历史想法的证据，也不知道师傅去了哪里。'});
 if(s.nfStory.completed.includes('hearth.wanwei.emblem'))pages.push({title:'页角的旧徽记',source:'实物抄录 · 含义待考',text:'旧食谱残页的纹样与评鉴师见过的公会旧印相似。师傅似乎在研究不同地方的食材与做法是否有关联。评鉴师认为值得比对档案，但目前尚无证据说明徽记的来历，也不能确定师傅的去向。'});
 if(s.nfStory.completed.includes('hearth.wanwei.archive'))pages.push({title:'公会旧档抄本',source:'档案目录 · 待实地核实',text:'评鉴师在旧档案中找到与残页相似的印记，以及镇外一处旧设施的记载。原文残缺，无法确定设施用途。通过三星万味会宴后，公会才会为正式调查提供支持。'});
 if(s.chapterOne?.stage==='complete')pages.push({title:'炊烟的另一端',source:'第 '+s.chapterOne.day+' 天 · 亲眼所见',text:'我穿过石门，看见了云海上有人居住的岛。原来食谱上那些遥远的地方，真的可以走到。师傅是不是也走过这条路？'});
 else if(s.nfStory.completed.includes('hearth.wanwei.investigation'))pages.push({title:'镇外旧址调查线索',source:'公会认可 · 尚未调查',text:'小馆已通过三星评鉴，公会认可主厨的经营能力，愿意协助调查镇外旧址。旧址用途和师傅是否曾到访仍待实地核实。出门整装时选择「森林遗迹」，从古渡出发，比对外门和食谱上的徽记。里面的路得自己探。'});
 return pages;
}
const nfAppraiserLine=text=>({speaker:'评鉴师',sprite:'appraiser',actorId:'hearth_appraiser',text});
const nfAppraiserMorning=id=>['hearth.appraiser.intro','hearth.wanwei.oldfriend','hearth.wanwei.emblem','hearth.wanwei.archive','hearth.wanwei.investigation'].includes(id);
const nfAppraiserDay=s=>s.cycle+'-'+s.day;
const nfAppraiserResult=s=>s.phase==='report'&&s.report?.absoluteDay===totalBusinessDay(s)&&s.chapterProgress?.lastAttemptDay===nfAppraiserDay(s)&&s.report?.rating&&s.chapterProgress.lastScore===s.report.rating.score;
const nfAppraiserAdvice={coverage:'有些客人没能等到热菜。下次先看看厨位能不能跟上。',satisfaction:'客人的评价还不够好。下次多留意他们喜欢什么味道。',fit:'有些菜没能对上客人的口味。试着调整菜单。',craft:'料理的工艺还可以更扎实。先把火候和研发练好。'};
export function nfStoryVisitReady(s,story,hero){
 if(!story||!nfAppraiserMorning(story.id)||s.phase!=='forecast')return true;
 const v=s.nfVisit;
 if(!v?.storyAppraiser||v.storyId!==story.id)s.nfVisit={key:'story-visit:'+story.id,storyId:story.id,storyAppraiser:true,guestId:'hearth_appraiser',kind:'appraiser',name:'评鉴师',stage:story.cursor>0?'talk':'arrival',elapsed:0,origin:{x:hero?.x??.5,y:hero?.y??.474}};
 return s.nfVisit.stage==='talk';
}
// NF10B: appraisal dialogue reads the real service/report, never grants stars.
const nf10SecondResult=s=>s.phase==='report'&&s.report?.absoluteDay===totalBusinessDay(s)&&s.chapterProgress?.secondAppraisal?.lastAttemptDay===nfAppraiserDay(s)&&[1,2].includes(s.report?.secondRating?.stage);
const nf10ThirdResult=s=>s.phase==='report'&&s.report?.absoluteDay===totalBusinessDay(s)&&s.chapterProgress?.thirdAppraisal?.lastAttemptDay===nfAppraiserDay(s)&&!!s.report?.thirdRating;
const nf10SecondAdvice={coverage:'有些客人没吃到饭，先改善接待。',queueScore:'等位流失太多，改善餐桌和出餐衔接。',earnings:'检查经营成本与售价。',satisfaction:'多照顾客人真正喜欢的口味。',craft:'继续打磨菜品工艺。',diversity:'试着让不同的菜真正卖出去。',teamwork:'让伙伴参与实际出餐与送餐。'};
// At closing use the payroll snapshot, not tomorrow's rota. A resumed
// fourth morning only remembers the promise if its own night played.
const nfDoorCrew=s=>s.crew?.helper?.hired&&s.crew.helper.ldId==='raccoon'&&
 s.crew?.waiter?.hired&&s.crew.waiter.ldId==='rabbit';
const NF03_EVENTS=Object.freeze([
 {id:'hearth.appraiser.second.attempt',priority:100,eligible:s=>nfWanweiEnabled(s)&&s.phase==='service'&&[1,2].includes(s.service?.secondStarStage)&&!s.service.done,instance:s=>'hearth.appraiser.second.attempt.'+nfAppraiserDay(s)+'.'+s.service.secondStarStage,lines:s=>[
 nfAppraiserLine(s.service.secondStarStage===1?'二星评鉴分两晚。今晚先看接待、等位和经营收益，至少售出六单、完成四成订单，综合七十分。':'上一阶段已通过。今晚考察满意度、工艺、菜单多样性与协作；至少售出六单、完成四成订单、售出两种不同菜，综合八十四分。'),nfKett('明白，今晚就让实际营业来证明吧！')]},
 {id:'hearth.appraiser.second.result',priority:100,eligible:s=>nfWanweiEnabled(s)&&nf10SecondResult(s),instance:s=>'hearth.appraiser.second.result.'+nfAppraiserDay(s)+'.'+s.report.secondRating.stage,lines:s=>{const q=s.report.secondRating;return [
 nfAppraiserLine('今晚评鉴得分 '+q.score+' / '+q.target+'。'+(q.passed?(q.stage===1?'第一阶段通过了。还要完成下一晚的料理与协作评鉴，才能取得第二枚星章。':'恭喜！两阶段评鉴全部通过，第二枚星章属于你们了。'):'这次还没有通过。'+(q.served<6?'至少需要实际售出六单。':q.coverage<40?'订单完成率至少需要四成。':q.stage===2&&q.diversity<2?'至少要卖出两种不同的料理。':nf10SecondAdvice[q.weakest]||'看看日报再准备下一次评鉴。'))),
 nfKett(q.passed?(q.stage===1?'好，下一次就专心磨练菜单和伙伴配合！':'谢谢您！我们再接再厉。'):'记住了，下次再来。')];}},
 {id:'hearth.appraiser.third.attempt',priority:100,eligible:s=>nfWanweiEnabled(s)&&s.phase==='service'&&!!s.service?.thirdStarJudgeIds?.length&&!s.service.done,instance:s=>'hearth.appraiser.third.attempt.'+nfAppraiserDay(s),lines:()=>[
 nfAppraiserLine('今晚是万味会宴。三席评鉴客人中至少两席满意度达到七十五分；全晚至少售出六单，经营不能亏损。'),nfKett('用我们的拿手菜招待他们，其他客人也不能怠慢！')]},
 {id:'hearth.appraiser.third.result',priority:100,eligible:s=>nfWanweiEnabled(s)&&nf10ThirdResult(s),instance:s=>'hearth.appraiser.third.result.'+nfAppraiserDay(s),lines:s=>{const q=s.report.thirdRating;return [
 nfAppraiserLine('三席评鉴有 '+q.recognized+' 席认可，实际售出 '+q.served+' 单，经营利润 '+q.profit+' 金币。'),
 nfAppraiserLine(q.passed?'恭喜，万味会宴通过！第三枚餐馆星章证明了你们的经营实力。':'还未通过会宴。'+(q.recognized<2?'至少要让两席评鉴客人满意。':q.served<6?'至少要实际售出六单。':'今晚经营亏损了，先调整菜单和成本。')),
 nfKett(q.passed?'谢谢您！接下来也要弄清师傅留下的线索。':'我会按账本里的问题再准备一次。')];}},
 {id:'hearth.appraiser.intro',priority:83,eligible:s=>nfWanweiEnabled(s)&&s.phase==='forecast'&&firstStarAvailable(s),instance:()=> 'hearth.appraiser.intro',lines:()=>[
 nfAppraiserLine('我是边境厨师公会的评鉴师。听说这里重新开张了。想申请餐馆星章的话，得让我看看你们真正的营业表现。'),
 nfKett('星章？那我可得认真准备一晚了！'),
 nfAppraiserLine('客人吃得好、等得不太久，才是本事。你准备好了，就在今日预报或备餐时申请。')
 ]},
 {id:'hearth.appraiser.attempt',priority:100,eligible:s=>nfWanweiEnabled(s)&&s.phase==='service'&&s.service?.ratingAttempt===true&&!s.service.done,instance:s=>'hearth.appraiser.attempt.'+nfAppraiserDay(s),lines:()=>[
 nfAppraiserLine('今晚按真实营业评分：接待、满意、菜品匹配和工艺。至少接待三分之二的客人，总分达到七十二分。'),
 nfKett('好，照平时的方式做出热腾腾的菜吧！')
 ]},
 {id:'hearth.appraiser.result',priority:100,eligible:s=>nfWanweiEnabled(s)&&!!nfAppraiserResult(s),instance:s=>'hearth.appraiser.result.'+nfAppraiserDay(s),lines:s=>s.report.rating.passed?[
 nfAppraiserLine('恭喜。这一枚星章，是你和小馆靠今晚的表现挣来的。'),nfKett('师傅看到肯定会高兴！')
 ]:[nfAppraiserLine(nfAppraiserAdvice[s.report.rating.weakest]||'今晚还没达到首星标准。看看营业账本，下次继续努力。'),nfKett('记住了。下次我会让您看到进步。')]},
 {id:'hearth.wanwei.oldfriend',priority:59,eligible:s=>nfWanweiEnabled(s)&&s.phase==='forecast'&&(s.chapterProgress?.stars||0)>=1,instance:()=> 'hearth.wanwei.oldfriend',lines:s=>[
 nfAppraiserLine(s.nfStory.completed.some(k=>k.startsWith('hearth.appraiser.result.'))?'奇怪……你处理食材的方式，我以前见过。':'听说你的小馆已经有了星章。我以前认识这里的老厨师。'),
 nfKett('师傅教我的！您认识他？'),
 nfAppraiserLine('原来你是他的徒弟。他的厨艺我一向佩服，只是那些关于旧食谱的想法，我还没找到证据。'),
 nfKett('那您知道他去了哪里吗？'),
 nfAppraiserLine('不知道。等我整理一下旧资料，下次再聊。')
 ],onComplete:s=>{s.nfStory.wanweiOldfriendDay=totalBusinessDay(s);return true;}},
 {id:'hearth.wanwei.emblem',priority:58,eligible:s=>nfWanweiEnabled(s)&&s.phase==='forecast'&&(s.chapterProgress?.stars||0)>=1&&s.nfStory.completed.includes('hearth.wanwei.oldfriend')&&totalBusinessDay(s)>(s.nfStory.wanweiOldfriendDay||0),instance:()=> 'hearth.wanwei.emblem',lines:()=>[
 nfKett('您上次说起师傅的研究。我把他留下的食谱拿出来了，这页角落有个奇怪的图案。'),
 nfAppraiserLine('让我看看……这道纹样很像我在旧公会资料里见过的徽记，可惜这一页已经残缺了。'),
 nfAppraiserLine('师傅曾猜测，不同地方的食材与做法可能有更深的联系。这个印记也许是线索，但现在还不能下结论。'),
 nfKett('那我先把残页和您的话记在手记里。等以后有机会查到更多资料，再接着找！')
 ]},
 {id:'hearth.wanwei.archive',priority:65,eligible:s=>nfWanweiEnabled(s)&&s.phase==='forecast'&&(s.chapterProgress?.stars||0)>=2&&s.nfStory.completed.includes('hearth.wanwei.emblem'),instance:()=> 'hearth.wanwei.archive',lines:()=>[
 nfAppraiserLine('两枚星章，看来这间小馆已经站稳脚跟了。我也找到了一点关于旧徽记的资料。'),
 nfKett('真的？师傅那页食谱上的图案，到底是什么意思？'),
 nfAppraiserLine('旧档目录上有相似的印记，还提到镇外一处旧设施。但资料残缺，我不能断定它们有关，更不知道那设施是做什么的。'),
 nfAppraiserLine('先把万味会宴做好吧。三席评鉴客人至少两席满意，至少售出六单，经营也不能亏损。预报和备餐时可以看看三席喜欢什么、哪道菜适合他们，还有没有食材。通过三星评鉴，公会就能支持你正式调查。'),
 nfKett('好！先把小馆经营好，再去弄清楚旧址的秘密。我把抄本收进手记。')
 ]},
 {id:'hearth.wanwei.investigation',priority:64,eligible:s=>nfWanweiEnabled(s)&&s.phase==='forecast'&&(s.chapterProgress?.stars||0)>=3&&s.nfStory.completed.includes('hearth.wanwei.archive'),instance:()=> 'hearth.wanwei.investigation',lines:()=>[
 nfAppraiserLine('我第一次来，是想尝尝老朋友的手艺传得怎么样了。现在嘛……下次来，得先订个位子了。'),
 nfKett('靠窗那桌给您留着！对了，师傅食谱上的图案，您查到了吗？'),
 nfAppraiserLine('找到了。公会清开了晨露森林的古渡。尽头有道封了好几代的石门，上头就是这个印记。我们只走到了门外。'),
 nfKett('师傅的笔记就停在这一页。让我去看看吧。')
 ]},
 nfLesson('departure',s=>s.phase==='field'&&!s.field,s=>s.chapterOne?.stage==='survey'?[
  '选「森林遗迹」就能去古渡。想先备菜，也可以去别处找食材。']:[
  '晨露森林，两条路。走采集那条稳当，走狩猎那条，没准能多带点肉。',
  '装备嘛……一口趁手的锅，也能防身！选好厨具就出发。']),
 nfLesson('field',s=>s.phase==='field'&&!!s.field?.action&&!s.field.settled&&s.field.segmentIndex===1,s=>s.field.ruin?[
  '草里埋着两条铜轨，一直伸到河对岸。去西岸看看，那里还亮着灯。',
  '拖动摇杆就能走路，靠近怪物会自动攻击。右下角的厨具招式也能帮忙。过桥后，往上方的石门走。']:[
  s.field.hearthStep?.cadence?'师傅说，野外得看脚下。躲过扑啄和孢雾，等它们冒金星！':'师傅教的野外第一课，先看清哪朵蘑菇会跑！',
  '拖摇杆走近食材，停一停就能装包。遇怪自动挥厨具，右下角快亮时按技能！',
  s.field.hearthStep?.borrowRush?'牛角一低就闪开，让它撞倒木或孢怪。冒金星时追上去！跟红针走，随时能回店。':s.field.hearthStep?'跟着红针走，借倒木挡飞弹。擦身躲开，厨具快一秒回气。随时能回店。':'带够今晚的就能回店。还是……再往里瞧瞧？']),
 nfLesson('research',s=>s.phase==='research'&&!s.cook&&!s.researchReceipt,s=>[
  s.field?.settled?(s.field.reason==='faint'?'呼……还好仓库里的食材没丢。今晚照常开门！':Object.values(s.field.winnings||{}).some(n=>n>0)?'带回来啦！师傅说，食材进了厨房才算开始冒险。':'空着手回来，倒能腾出两只手翻翻库存。'):'今天先用库里的食材，试试新吃法。',
  '指针进金格再动勺。手忙就点「定神」，每锅能慢两秒。做好记得收藏工艺！']),
 nfLesson('menu',s=>s.phase==='menu',s=>[
  s.lastCook?.cbCollected?'新工艺记好了。去菜单点「试卖」，换道菜让客人尝尝！':s.lastCook&&!s.lastCook.sellable?'这锅还得再练。先拿手记里的老菜撑场面！':'师傅手记里的老菜，今晚就靠你们啦。',
  '换菜得看库存和预算。还有，可别让三道菜都抢同一口锅。']),
 nfLesson('prep',s=>s.phase==='prep',s=>[
  '数一数食材，看看每道菜都找得着合适的厨位没有。',
  '师傅说，客人能等我炒盘菜，未必肯等一锅汤。',
  nfPrepRecommendation(s)?'先预制一份慢菜？点单就能出锅。可得悠着点，卖不完就浪费了。':'慢菜可以提前做，卖不完就浪费了。没有合适的，直接开门也行。']),
 nfLesson('service',s=>s.phase==='service'&&!!s.service&&!s.service.done,()=>[
  '欢、欢迎光临！今天我掌勺，跑堂的……也是我！',
  '到亮起的厨位站稳做菜。出锅走中间的缺口，到左侧取餐。五秒内亲手送到桌边，多四点满意！',
  '别让客人等太久。忙不过来，就使出主厨技能！']),
 nfLesson('report',s=>s.phase==='report'&&s.report?.absoluteDay===1,s=>[
  s.report.served>0?'端上桌了！今晚一共送出了'+s.report.served+'份。':'忙到打烊，竟然没送出一份……',
  s.report.profit<0?'账本上少了'+Math.abs(s.report.profit)+'枚金币。得看看钱花在哪儿了。':'把账本摊开，看看今晚赚了多少，客人吃得怎么样。']),
 {id:'hearth.crew.raccoon.meet',priority:93,eligible:s=>nfDay1Story(s)&&s.phase==='upgrade'&&s.report?.absoluteDay===1&&!s.crew?.helper?.hired,
  instance:()=> 'hearth.crew.raccoon.meet',lines:()=>[
   {speaker:'门外的声音',text:'我会呀。'},
   nfKett('我守了它一天，怎么没听出来？明早再来，教教我？'),
   {speaker:'阿火',sprite:'raccoon',text:'好啊！我叫阿火，明早见。'}
  ]},
 {id:'hearth.crew.boar.rumor',priority:60,eligible:s=>s.phase==='forecast'&&s.nfStory.mapGate===true&&(s.chapterProgress?.stars||0)>=1,
  instance:()=> 'hearth.crew.boar.rumor',lines:()=>[
   nfKett('拿到第一枚餐馆星章了！刚才听街坊说，热泉峡谷有个懂炭火的旅厨，最近却没见他回来。'),
   nfKett('那边的路比森林难走。现在有些经验了，可以去峡谷找找他的消息。明天也可以从这条新路线出发。')
  ]},
 {id:'hearth.crew.boar.distress',priority:120,eligible:s=>s.phase==='field'&&s.field?.nfRescue?.status==='trapped'&&!s.field.settled,instance:()=> 'hearth.crew.boar.distress',lines:s=>[
  {speaker:'？？？',sprite:'boar',actorId:'boar',text:'喂——！有人吗？救命啊！这大家伙堵住了我的去路！'},nfKett('那边有人！难道就是街坊提到的炭火料理师？'),...(s.field.companionId==='raccoon'?[{speaker:'阿火',sprite:'raccoon',text:'老板，我们得打败这大家伙，救他出来！'}]:[nfKett('先打败首领，再过去救他！')])]},
 {id:'hearth.crew.boar.rescue',priority:110,eligible:s=>s.phase==='field'&&s.field?.nfRescue?.status==='talking'&&!s.field.settled,
  instance:s=>'hearth.crew.boar.rescue.'+s.cycle+'.'+s.day,lines:()=>[
   {speaker:'小炭',sprite:'boar',text:'呼……可算有人来了！那家伙把我堵在这儿，我连烤叉都丢了。'},
   nfKett('你就是街坊说的炭火旅厨？先跟紧我，我们一起回食堂。'),
   {speaker:'小炭',sprite:'boar',text:'好！这条命算欠你一回。等安全回去，我教你怎么驯服炭火。'}
  ],onComplete:nfBoarEscort},
 {id:'hearth.crew.boar.join',priority:105,eligible:s=>['research','forecast'].includes(s.phase)&&s.nfStory.boarRescued===true&&!s.nfStory.boarJoined,
  instance:()=> 'hearth.crew.boar.join',lines:()=>[
   {speaker:'小炭',sprite:'boar',text:'终于回来了！我叫小炭，专门研究炭火料理。这里好暖和，让我先歇口气吧。'},
   nfKett('当然！先住下吧，我给你介绍店里的伙伴。以后我们一起研究炭火料理。'),
   {speaker:'小炭',sprite:'boar',text:'一言为定！等我缓过来，也帮你们整理整理食材。'},
   nfKett('欢迎加入！今晚先好好休息，等厨房宽敞些，就给你留个位置。')
  ],onComplete:nfBoarJoin},
 {id:'hearth.crew.boar.stove',priority:78,eligible:s=>s.phase==='forecast'&&s.nfStory.boarJoined&&!s.kitchen?.thirdUnlocked&&totalBusinessDay(s)>(s.nfStory.boarJoinDay||0),instance:()=> 'hearth.crew.boar.stove',lines:()=>[{speaker:'小炭',sprite:'boar',text:'老板，光看大家做菜，我的手都痒了！'},nfKett('厨房就这么大，连下脚的地方都快没了。'),{speaker:'小炭',sprite:'boar',text:'那就再砌一座炉子！等我有了自己的灶台，再让大家尝尝真正的炭火料理！'}]},
 {id:'hearth.crew.boar.onDuty',priority:107,eligible:s=>['upgrade','forecast'].includes(s.phase)&&s.nfStory.boarFirstShiftPending===true&&s.kitchen?.thirdUnlocked&&s.crew?.helper2?.hired,instance:()=> 'hearth.crew.boar.onDuty',lines:()=>[{speaker:'小炭',sprite:'boar',text:'新灶台终于建好了！这下轮到我露两手了！'},nfKett('欢迎正式上岗，小炭！等拿到二星，再一起添置烤架和烤叉吧。')],onComplete:s=>{s.nfStory.boarFirstShiftPending=false;return true;}},
 {id:'hearth.day1.opening',priority:100,eligible:s=>s.cycle===1&&s.day===1&&s.phase==='forecast',
  instance:()=> 'hearth.day1.opening',lines:()=>[
   nfKett('师傅，今天我要一个人开门了。'),
   nfKett('客人记住的那一口，值得写下来。'),
   nfKett('唔……得先让人家吃上一口。'),
   nfKett('怪味食堂，今天开张！')
  ]},
 {id:'hearth.day1.closing',priority:95,eligible:s=>s.cycle===1&&s.day===1&&s.phase==='upgrade'&&s.report?.absoluteDay===1&&s.nfStory.completed.includes('hearth.day1.opening'),
  instance:()=> 'hearth.day1.closing',lines:s=>[
   nfKett(s.report.served>0?'师傅，小馆重新开起来了！'+(s.report.profit<0?'不过……算账这门课，我得补补。':'手记的第一页，总算有东西可写了。'):'一个人开店，真难啊……明天得想个办法。'),
   nfKett('你要是会自己看火就好啦。')
  ]},
 {id:'hearth.crew.raccoon',priority:90,eligible:s=>s.phase==='forecast'&&(s.cycle-1)*3+s.day>=2&&!s.crew?.helper?.hired,
  instance:()=> 'hearth.crew.raccoon',lines:s=>s.nfStory.completed.includes('hearth.crew.raccoon.meet')?[
   {speaker:'阿火',sprite:'raccoon',text:'老板！我来赴约啦！昨晚回去以后，我满脑子都是你那口锅。'},
   nfKett('早啊，阿火！昨晚没来得及细聊，你以前也在厨房干过活吗？'),
   {speaker:'阿火',sprite:'raccoon',text:'在镇上帮过厨。你听，快响了……就是这两下！'},
   {speaker:'阿火',sprite:'raccoon',text:'我还想试试森林里那些怪食材。要不……让我留下来帮忙吧？'},
   nfKett('阿火，这回我问的是你。以后，能帮我看火吗？'),
   {speaker:'阿火',sprite:'raccoon',text:'我会呀！包在我身上！'}
  ]:[
   {speaker:'阿火',sprite:'raccoon',text:'老板好！我叫阿火，在镇上的厨房帮过忙。听说这儿开张了，能来帮你守锅吗？'},
   nfKett('欢迎！以后厨房就有你的一份了。今晚试试分工吧。')
  ],onComplete:s=>nfStoryJoinCrew(s,'helper')},
 {id:'hearth.crew.boar.travel',priority:89,eligible:s=>s.phase==='field'&&!s.field&&nfFieldCompanionAvailable(s,'boar'),instance:()=> 'hearth.crew.boar.travel',lines:()=>[{speaker:'小炭',sprite:'boar',text:'新烤叉终于做好了！下次进森林，带上我吧，我能从稍远的地方刺中食材怪。'},{speaker:'主厨',sprite:'chef',text:'太好了！出发时我们就选一位伙伴同行，今晚再一起守灶。'}]},
 {id:'hearth.crew.raccoon.travel',priority:91,eligible:s=>s.phase==='field'&&!s.field&&s.crew?.helper?.hired&&s.crew.helper.ldId==='raccoon'&&(s.cycle-1)*3+s.day===2,
  instance:()=> 'hearth.crew.raccoon.travel',lines:()=>[
   {speaker:'阿火',sprite:'raccoon',text:'老板！今天去找食材，带上我呗？我想看看，会跑的蘑菇能跑多快！'},
   nfKett('好啊！整装时选上你，咱俩就一起走。你要想守店，我也能自己去。'),
   {speaker:'阿火',sprite:'raccoon',text:'食材怪一靠近，我就这么一挥锅！晚上嘛，还归我看火！'}
  ]},
 {id:'hearth.crew.rabbit.meet',priority:82,eligible:s=>s.phase==='upgrade'&&s.report?.absoluteDay===2&&!s.crew?.waiter?.hired&&s.crew?.helper?.hired,
  instance:()=> 'hearth.crew.rabbit.meet',lines:()=>[
   {speaker:'小芽',sprite:'rabbit',text:'请问……打烊了吗？我跑了一整天，才想起来，午饭还没吃呢。'},
   {speaker:'阿火',sprite:'raccoon',text:'小芽？嘿，全镇送货最快的那双脚，也有停下来的时候啊？'},
   {speaker:'小芽',sprite:'rabbit',text:'咦，你认识我？刚送完最后一单。我的脚呀，跟着香味，自己跑来了！'},
   nfKett('那就让它们歇会儿。来，坐这儿，炉子边暖和。'),
   {speaker:'小芽',sprite:'rabbit',text:'好暖和呀……那，明早我还能再来吗？'},
   nfKett('当然啦。明天见，小芽！')
  ]},
 {id:'hearth.crew.rabbit',priority:80,eligible:s=>s.phase==='forecast'&&(s.cycle-1)*3+s.day>=3&&!s.crew?.waiter?.hired,
  instance:()=> 'hearth.crew.rabbit',lines:s=>{
   const met=s.nfStory.completed.includes('hearth.crew.rabbit.meet'),helper=s.crew?.helper?.hired;
   return [
    {speaker:'小芽',sprite:'rabbit',met,text:met?'老板，早！你们这儿……还缺人吗？':'老板好！我叫小芽，在镇上帮商铺送货。听说你们开了食堂？'},
    nfKett(met?'这么早？今天不去送货啦？':'是呀，正想把这间小馆好好经营起来。'),
    {speaker:'小芽',sprite:'rabbit',text:'跑来跑去，我很在行。就是……也想有个能回来的地方。'},
    helper?{speaker:'阿火',sprite:'raccoon',text:'那来帮我们吧！你送菜，我看火。老板，忙不过来就喊声“换灶”！'}:nfKett('那你愿不愿意留下来，帮我把热菜送到客人桌上？'),
    {speaker:'小芽',sprite:'rabbit',text:'交给我吧！菜一出锅，我就送到桌上。保证还是热的！'},
    nfKett(helper?'欢迎你，小芽！阿火，换灶只用一点精力，比猛催火省劲。你的锅，交给我！':'欢迎加入怪味食堂，小芽！今晚就一起试试。')
   ];
  },onComplete:s=>nfStoryJoinCrew(s,'waiter')},
 {id:'hearth.crew.goodnight',priority:80,instance:()=> 'hearth.crew.goodnight',
  eligible:s=>s.phase==='upgrade'&&s.cycle===1&&s.day===3&&s.report?.absoluteDay===3&&
   s.report.staff?.crew?.helper?.hired&&s.report.staff.crew.waiter?.hired&&nfDoorCrew(s),
  lines:()=>[
   {speaker:'阿火',sprite:'raccoon',text:'小芽？落下什么啦？'},
   {speaker:'小芽',sprite:'rabbit',text:'老板，明早……能让我来开门吗？'},
   nfKett('当然啦。明天见，小芽！')
  ]},
 // Open the door before a qualified visitor walks in. The next schedule
 // still owns their arrival, conversation, departure and star eligibility.
 {id:'hearth.crew.firstDoor',priority:84,instance:()=> 'hearth.crew.firstDoor',
  eligible:s=>s.phase==='forecast'&&s.cycle===2&&s.day===1&&nfDoorCrew(s)&&
   s.nfStory.completed.includes('hearth.crew.goodnight'),
  lines:()=>[
   {speaker:'小芽',sprite:'rabbit',text:'老板，早！'},
   {speaker:'门外的声音',sprite:'raccoon',text:'请问——小馆开门了吗？'},
   {speaker:'小芽',sprite:'rabbit',text:'咦，阿火？自己人也要敲门呀？'},
   {speaker:'阿火',sprite:'raccoon',text:'你头一回开门嘛。总得有人敲呀。'}
  ]},
 {id:'hearth.market.open',priority:70,eligible:s=>s.phase==='forecast'&&(s.chapterProgress?.stars||0)>=2,
  instance:()=> 'hearth.market.open',lines:()=>[
   {speaker:'主厨',sprite:'chef',text:'两枚万味星章！这间小馆总算有些名气了。'},
   {speaker:'主厨',sprite:'chef',text:'森林人才市场愿意介绍伙伴了。先认识他们，再去伙伴名册商量招募吧。'}
  ],onComplete:s=>{s.nfStory.marketGate=true;return true;}},
 ...NF04D_MARKET_ORDER.map(id=>({id:'hearth.market.meet.'+id,priority:60,eligible:s=>nfMarketNextEncounter(s)===id,instance:()=> 'hearth.market.meet.'+id,lines:()=>[
 {speaker:LD_CREW[id].name,sprite:id,text:'你好！听市场的朋友说，你的小馆正在找伙伴。我叫'+LD_CREW[id].name+'，最擅长'+LD_CREW[id].trait+'。'},
 nfKett('很高兴认识你！以后要是需要帮手，我就去人才市场找你。'),
 {speaker:LD_CREW[id].name,sprite:id,text:'好啊，期待哪天能一起工作！'}],onComplete:s=>nfMarketMeet(s,id)}))
]);
function nfStoryValid(s){return nfProgressive(s);}
export function nfStoryInit(s){
 if(!s?.cb3Trial||s.activeWorld==='cloud'||s.nfStory||s.cycle!==1||s.day!==1||s.phase!=='forecast')return false;
 s.nfStory={version:1,completed:[],active:null,mapGate:true,marketGate:true};return true;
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
 if(s.nfVisit?.storyAppraiser&&s.nfVisit.stage==='leave')return null;
 const existing=nfStoryActive(s,registry);if(existing)return existing;
 s.nfStory.active=null;
 const e=[...registry].sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id)).find(x=>x.eligible(s)&&!s.nfStory.completed.includes(x.instance(s))&&x.lines(s).length);
 if(!e)return null;
 s.nfStory.active={id:e.id,key:e.instance(s),cursor:0};return nfStoryActive(s,registry);
}
export function nfStoryAdvance(s,registry=NF03_EVENTS){
 const d=nfStoryActive(s,registry);if(!d)return false;
 if(d.final){const e=registry.find(x=>x.id===d.id);if(e?.onComplete&&!e.onComplete(s))return false;s.nfStory.completed.push(s.nfStory.active.key);if(s.nfVisit?.storyAppraiser&&s.nfVisit.storyId===d.id){s.nfVisit.stage='leave';s.nfVisit.elapsed=0;}s.nfStory.active=null;}else s.nfStory.active.cursor++;
 return true;
}
