import {chapterMoment,chapterFinished,chapterTurn,hearthThreeStars} from './chapter_one.js?v=cb3-art35';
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
export function beginFinale(s){
 if(!hearthThreeStars(s))return '';
 const moment=chapterMoment(s),c=s.chapterOne,f=s.field;
 if(moment==='invitation'&&!s.finale35)s.finale35={page:'desk'};
 if(f?.ruin?.version===35){
  if(s.phase==='field'&&f.ruin.room===3&&!f.ruin.retried&&!f.ruin.introduced){
   s.finale35={page:'beast'};
  }
  if(moment==='embers'&&!s.finale35?.page)s.finale35={page:'rest'};
  if(c?.stage==='survey'&&s.phase==='research'&&s.encore35&&!s.finale35?.page&&f.settled&&f.reason!=='faint')s.finale35={page:'exit'};
 }
 return s.finale35?.page||'';
}
// The third beat's target is different for a simmer and a wok toss. Motion is
// local to this attempt. Losing visibility never resolves a step on its own.
export function hearthBeat(s){
 const m=feastMemories(s).find(x=>x.id===s.finale35?.dish);
 const n=s.finale35?.beat||0,stew=m?.vessel==='POT',grill=m?.vessel==='GRILL';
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
 if(m==='desk'&&op==='ring')return show('ink');
 if(['desk','ink'].includes(m)&&op==='chart')return show('chart');
 if(m==='chart'&&['later','pack'].includes(op)){
  if(!s.encore35&&!chapterTurn(s,op))return false;
  if(s.encore35)s.chapterOne={stage:'survey'};
  return show('');
 }
 if(m==='beast'&&op==='fight'&&s.phase==='field'&&s.field?.ruin?.room===3){
  s.field.ruin.introduced=true;return show('');
 }
 if(!c?.defeated||s.phase!=='research'||s.field?.ruin?.version!==35)return false;
 if(m==='rest'&&op==='bowl')return show('answer');
 if(['rest','answer'].includes(m)&&op==='cook')return show('pick');
 if(m==='pick'&&op.startsWith('dish-')){
  const id=op.slice(5);
  if(!feastMemories(s).some(v=>v.id===id))return false;
  j.dish=id;j.beat=0;delete j.feedback;j.miss=0;return show('fire');
 }
 if(m==='fire'&&op==='plate'&&j.beat===0)return show('pick');
 if(m==='fire'&&op==='beat'){
  const b=hearthBeat(s);if(!b.dish||!Number.isFinite(timing)||timing<0||timing>1)return false;
  if(Math.abs(timing-b.center)>b.margin){j.miss++;j.feedback=timing<b.center?'还差一点，等指针进金色再按。':'火候过了，等它折回来。';return true}
  j.beat++;j.miss=0;j.feedback=j.beat===1?'火苗稳了，锅里开始冒香气。':'远处响起了第二声铃。';
  if(j.beat===3){c.stable=true;c.stage='stable';c.dish35=j.dish;c.notes=[...(s.field.ruinNotes||[])];return show('steam')}
  return true;
 }
 if(!c.stable||!c.dish35)return false;
 if(m==='steam'&&op==='cross'&&chapterTurn(s,'cross'))return show('sky');
 if(m==='sky'&&op==='serve')return show('gift');
 if(m==='gift'&&op==='ask')return show('crumb');
 if(['gift','crumb'].includes(m)&&op==='home'&&chapterTurn(s,'write'))return show('home');
 if(m==='home'&&op==='close'&&chapterTurn(s,'return')){delete s.finale35;return true}
 return false;
}
