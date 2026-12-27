import {chapterMoment,chapterFinished,chapterTurn,hearthThreeStars} from './chapter_one.js?v=cb3-art37';
import {RECIPES,CUSTOMERS} from './data.js?v=0.15.0-alpha.11';

// The encore has its own storage key. It never borrows the shop's field receipt,
// service clock or in-progress research, even when opened from an active save.
export const ENCORE_KEY='oddpot-cb3-encore-35';
export function encoreCopy(s){
 if(!chapterFinished(s))return null;
 const r=structuredClone(s);
 Object.assign(r,{encore35:true,encoreDay35:s.chapterOne.day,phase:'forecast',route:null,field:null,service:null,report:null,
  nfVisit:null,nfDialogue:null,cook:null,researchReceipt:false,chapterOne:undefined,finale35:{page:'desk'}});
 if(r.nfStory)r.nfStory.active=null;
 return r;
}
export function sameEncore(s,r){
 return !!(chapterFinished(s)&&r?.encore35&&hearthThreeStars(r)&&!chapterFinished(r)&&
  ['forecast','field','research'].includes(r.phase)&&s.seed===r.seed&&r.encoreDay35===s.chapterOne.day&&
  s.chapterProgress?.thirdAppraisal?.lastAttemptDay===r.chapterProgress?.thirdAppraisal?.lastAttemptDay);
}
export function feastMemories(s){
 const out=[],records=s.chapterProgress?.thirdAppraisal?.lastResult?.verdicts||[];
 function add(id,who,sat){
  if(!Object.hasOwn(RECIPES,id)||out.some(v=>v.id===id)||out.length>=3)return;
  const craft=s.cbBuild?.collection?.find(row=>row.recipeId===id);
  out.push({id,name:RECIPES[id].name,guest:CUSTOMERS[who]?.name||'小馆招牌',sat:typeof sat==='number'?sat:null,
   vessel:craft?.vessel||RECIPES[id].station,craft});
 }
 for(const v of [...records].filter(v=>v.passed).sort((a,b)=>b.sat-a.sat))add(v.recipeId,v.segment,v.sat);
 if(!out.length)for(const v of s.cbBuild?.collection||[])add(v.recipeId);
 if(!out.length)add('chicken_stew');
 return out;
}
// A packed portion travels with the weapon. The scene never reads or consumes
// restaurant inventory. Both displayed choices and validation use this list.
export const roadKit={
 WOK:{name:'炒锅',basic:'mushroom_stir',verbs:['爆香','颠锅','出锅'],tips:['等油面泛起细纹','让锅里的菜翻个身','趁香气正浓盛出'],marks:[.35,.76,.49]},
 POT:{name:'炖锅',basic:'chicken_stew',verbs:['添水','搅汤','揭盖'],tips:['趁锅底温热加水','看锅边起细泡','等热气托起锅盖'],marks:[.45,.63,.35]},
 GRILL:{name:'烤叉',basic:'grill_chicken',verbs:['架串','翻面','刷酱'],tips:['炭火转红时架上烤串','烤到底面微焦','趁热刷一层酱汁'],marks:[.36,.71,.57]}
};
export function roadSupper(s){
 const tool=s.finale35?.weapon||s.chapterOne?.weapon;
 if(!Object.hasOwn(roadKit,tool))return [];
 const best=s.chapterProgress?.thirdAppraisal?.lastResult?.verdicts||[];
 const rated=best.filter(v=>v.passed).sort((a,b)=>b.sat-a.sat);
 const known=s.cbBuild?.collection||[],out=[];
 const add=(id,guest,craft)=>{
  if(!Object.hasOwn(RECIPES,id)||RECIPES[id].station!==tool||out.some(x=>x.id===id)||out.length>=3)return;
  out.push({id,name:RECIPES[id].name,guest,vessel:tool,craft:craft||{recipeId:id,vessel:tool,ingredientIds:RECIPES[id].ids}});
 };
 for(const v of rated)add(v.recipeId,'会宴招牌',known.find(q=>q.recipeId===v.recipeId&&q.vessel===tool));
 for(const c of known)if(c.vessel===tool)add(c.recipeId,'拿手菜',c);
 if(!out.length)add(roadKit[tool].basic,'随行食谱');
 return out;
}
export function beginFinale(s){
 if(!hearthThreeStars(s))return '';
 const moment=chapterMoment(s),c=s.chapterOne,f=s.field;
 if(moment==='invitation'&&!s.finale35)s.finale35={page:'desk'};
 if(f?.ruin?.version===35){
  if(s.phase==='field'&&f.ruin.room===3&&!f.ruin.retried&&!f.ruin.introduced){
   s.finale35={page:'beast',edition:f.maze?37:35};
  }
  if(moment==='embers'&&!s.finale35?.page)s.finale35=f.maze?{page:'rest',edition:37,weapon:f.weapon?.type||'WOK'}:{page:'rest'};
  if(c?.stage==='survey'&&s.phase==='research'&&s.encore35&&!s.finale35?.page&&f.settled&&f.reason!=='faint')s.finale35={page:'exit'};
 }
 return s.finale35?.page||'';
}
// The third beat's target is different for a simmer and a wok toss. Motion is
// local to this attempt. Losing visibility never resolves a step on its own.
export function hearthBeat(s){
 const modern=s.finale35?.edition===37;
 const m=(modern?roadSupper(s):feastMemories(s)).find(x=>x.id===s.finale35?.dish);
 const n=s.finale35?.beat||0,stew=m?.vessel==='POT',grill=m?.vessel==='GRILL';
 if(modern&&m){
  const kit=roadKit[m.vessel],i=Math.min(n,2);
  return {label:kit.verbs[i],hint:kit.tips[i],center:kit.marks[i],verbs:kit.verbs,n,margin:Math.min(.32,.16+.05*(s.finale35.miss||0)),period:[1470,1340,1620][i],dish:m};
 }
 const [label,hint,center]=[
  ['添日火','把余温送回炉膛',.36],
  [stew?'搅汤':grill?'翻面':'颠勺',stew?'让汤面冒出小泡':grill?'等边缘微微焦黄':'趁热，把香气翻出来',stew?.5:.71],
  ['收月火','留住最后一口热气',.47]
 ][Math.min(n,2)];
 const margin=Math.min(.30,.15+.045*(s.finale35?.miss||0));
 return {n,label,hint,center,margin,period:1550+n*120,dish:m};
}
export function finaleTurn(s,op,timing){
 const j=s?.finale35,m=j?.page,c=s.chapterOne;
 if(!m||!hearthThreeStars(s))return false;
 const show=page=>{j.page=page;return true};
 if(m==='chart'&&s.encore35&&s.phase==='forecast'&&op.startsWith('take-')){
  const tool=op.slice(5);
  if(!Object.hasOwn(roadKit,tool))return false;
  s.selectedWeaponType=tool;
  if(tool==='GRILL'&&!s.kitchen.grillOwned){
   // Guild loan in the disposable replay only. The original save is never opened for writing.
   s.kitchen.grillOwned=true;s.loanFork37=true;
  }
  return true;
 }
 if(m==='desk'&&(op==='ring'||op==='inspect'))return show('ink');
 if(['desk','ink'].includes(m)&&op==='chart')return show('chart');
 if(m==='chart'&&s.phase==='forecast'&&['later','pack'].includes(op)){
  if(!s.encore35&&!chapterTurn(s,op))return false;
  if(s.encore35)s.chapterOne={stage:'survey'};
  return show('');
 }
 if(m==='beast'&&op==='fight'&&s.phase==='field'&&s.field?.ruin?.room===3){
  s.field.ruin.introduced=true;return show('');
 }
 if(!c?.defeated||s.phase!=='research'||s.field?.ruin?.version!==35)return false;
 const modern=j.edition===37;
 if(modern){
  if(!Object.hasOwn(roadKit,j.weapon)||j.weapon!==(s.field.weapon?.type||'WOK'))return false;
  if(m==='rest'&&op==='start'&&c.stage==='embers'){
   // Only the guardian and two restored systems can release the interlock.
   const flags=s.field.maze?.flags;
   if(!flags?.sun||!flags.moon||!flags.rang)return false;
   Object.assign(c,{stable:true,stage:'stable',edition:37,weapon:j.weapon,notes:[...(s.field.ruinNotes||[])]});
   return show('answer');
  }
  if(!c.stable||c.weapon!==j.weapon)return false;
  if(m==='answer'&&op==='cross'&&chapterTurn(s,'cross'))return show('vista');
  if(c.stage!=='sky'&&m!=='home')return false;
  if(m==='vista'&&op==='look')return show('sky');
  if(m==='sky'&&op==='reply')return show('quip');
  if((m==='sky'||m==='quip')&&op==='wash')return show('wash');
  if(m==='wash'&&op==='cook')return show('pick');
  if(m==='steam'&&op==='serve'&&c.dish35&&j.dish===c.dish35)return show('gift');
 }else if(m==='rest'&&op==='bowl')return show('answer');
 if(!modern&&['rest','answer'].includes(m)&&op==='cook')return show('pick');
 if(m==='pick'&&op.startsWith('dish-')){
  const id=op.slice(5);
  if(!(modern?roadSupper(s):feastMemories(s)).some(v=>v.id===id))return false;
  j.dish=id;j.beat=0;delete j.feedback;j.miss=0;return show('fire');
 }
 if(m==='fire'&&op==='plate'&&j.beat===0)return show('pick');
 if(m==='fire'&&op==='beat'){
  const b=hearthBeat(s);if(!b.dish||!Number.isFinite(timing)||timing<0||timing>1)return false;
  if(Math.abs(timing-b.center)>b.margin){j.miss++;j.feedback=timing<b.center?'还差一点，等指针进金色再按。':'火候过了，等它折回来。';return true}
  j.beat++;j.miss=0;j.feedback=j.beat===1?'火苗稳了，锅里开始冒香气。':'远处响起了第二声铃。';
  if(modern){
   j.feedback=j.beat===1?'火候刚好。'+b.verbs[1]+'的时机到了。':'香气飘到风车那边了。';
   if(j.beat===3){c.dish35=j.dish;return show('steam')}
   return true;
  }
  if(j.beat===3){c.stable=true;c.stage='stable';c.dish35=j.dish;c.notes=[...(s.field.ruinNotes||[])];return show('steam')}
  return true;
 }
 if(!c.stable||!c.dish35)return false;
 if(!modern&&m==='steam'&&op==='cross'&&chapterTurn(s,'cross'))return show('sky');
 if(!modern&&m==='sky'&&op==='serve')return show('gift');
 if(m==='gift'&&op==='ask')return show('crumb');
 if(['gift','crumb'].includes(m)&&op==='home'&&chapterTurn(s,'write'))return show('home');
 if(m==='home'&&op==='close'&&chapterTurn(s,'return')){delete s.finale35;return true}
 return false;
}
