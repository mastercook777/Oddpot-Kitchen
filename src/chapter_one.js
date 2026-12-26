// The stove has no inventory of its own. All rewards are memories on the
// existing CB3 save. Crossing the arch never changes the trading world.
export function hearthThreeStars(s){
 return !!(s?.cb3Trial&&s.activeWorld!=='cloud'&&s.cbBuild?.status==='active'&&
  s.cbBuild?.chapters?.hearth?.active&&s.chapterProgress?.stars>=3);
}
export function canEnterHearthRuin(s){
 return hearthThreeStars(s)&&s.chapterOne?.stage==='survey';
}
export function recordHearthGuardian(s,f){
 if(!canEnterHearthRuin(s)||f!==s.field||f?.ruin?.room!==3||
    !f.ruin.defeated||f.bossDefeated!=='kiln_guardian')return false;
 s.chapterOne={...s.chapterOne,stage:'embers',heat:0,cursor:0,defeated:true};
 return true;
}

// A save that predates the story registry still gets the illustrated invitation.
// Narrative builds wait for the guild's actual visit, including restored dialogue.
export function chapterMoment(s){
 if(!hearthThreeStars(s))return '';
 const c=s.chapterOne;
 if(!c&&s.phase==='forecast'&&!s.nfDialogue&&!s.nfStory?.active&&
    (!s.nfStory?.wanwei||s.nfStory.completed?.includes('hearth.wanwei.investigation')))return 'invitation';
 if(s.phase==='research'&&c?.defeated&&['embers','repair','stable','sky','card'].includes(c.stage))return c.stage;
 return '';
}
export function chapterFinished(s){
 const c=s?.chapterOne;
 return !!(hearthThreeStars(s)&&c?.stage==='complete'&&c.defeated&&c.stable&&c.day);
}
export function chapterTurn(s,op){
 const m=chapterMoment(s);
 if(!m)return false;
 const c=s.chapterOne;
 if(m==='invitation'&&(op==='pack'||op==='later')){
  s.chapterOne={stage:'survey'};
 }else if(m==='embers'&&op==='read'){
  c.stage='repair';
 }else if(m==='repair'&&['sun','moon'].includes(op)){
  const n=c.heat+(op==='sun'?3:-2);
  if(n<0||n>6||c.heat===4)return false;
  c.heat=n;c.cursor++;
 }else if(m==='repair'&&c.heat===4&&op==='seal'){
  c.stage='stable';c.stable=true;
 }else if(m==='stable'&&c.stable&&op==='cross'){
  c.stage='sky';c.day=(s.cycle-1)*3+s.day;
 }else if(m==='sky'&&op==='write'){
  c.stage='card';
 }else if(m==='card'&&op==='return'){
  c.stage='complete';
 }else return false;
 return true;
}
