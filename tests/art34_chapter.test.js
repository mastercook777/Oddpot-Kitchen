import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,portalAvailable,totalBusinessDay} from '../src/engine.js';
import {nfStoryInit,nfWanweiPages} from '../src/narrative_nf01.js';
import {chapterMoment,chapterTurn,chapterFinished,canEnterHearthRuin,recordHearthGuardian} from '../src/chapter_one.js';
import {chapterScene} from '../src/chapter_scene.js';
function candidate(){
 const s=newCB3Trial();nfStoryInit(s);s.cycle=4;s.chapterProgress.stars=3;
 s.nfStory.wanwei=true;s.nfStory.completed=['hearth.day1.opening','hearth.wanwei.investigation'];return s;
}
test('Invitation waits for real stars and investigation. Legacy CB3 can recover. No old portal.',()=>{
 for(const change of [s=>s.chapterProgress.stars=2,s=>s.nfStory.completed.pop(),s=>s.phase='prep',s=>s.activeWorld='cloud',s=>s.cb3Trial=false,s=>s.nfStory.active={id:'story'}]){
  const s=candidate();change(s);
  assert.equal(chapterMoment(s),'');assert.equal(chapterTurn(s,'pack'),false);assert.ok(!canEnterHearthRuin(s));
 }
 const s=candidate();delete s.nfStory;
 assert.equal(chapterMoment(s),'invitation');assert.ok(chapterTurn(s,'later'));
 assert.ok(!chapterTurn(s,'pack'));assert.ok(canEnterHearthRuin(s));assert.ok(!portalAvailable(s));
});
test('The real gate requires the current guardian. Story and repair survive serialized checkpoints. A viewing is read only.',()=>{
 let s=candidate();const economic=()=>JSON.stringify([s.coins,s.inventory,s.cbBuild,s.history,s.chapterProgress]);
 const before=economic();
 assert.ok(!chapterTurn(s,'cross'));assert.ok(chapterTurn(s,'pack'));s.phase='field';
 const f=s.field={ruin:{room:3,defeated:false},bossDefeated:'kiln_guardian'};
 assert.ok(!recordHearthGuardian(s,f));f.ruin.defeated=true;
 assert.ok(!recordHearthGuardian(s,structuredClone(f)));assert.ok(recordHearthGuardian(s,f));
 s.phase='research';assert.ok(!recordHearthGuardian(s,f));
 for(const [step,op] of [['embers','read'],['repair','sun'],['repair','sun'],['repair','moon'],['repair','seal'],['stable','cross'],['sky','write'],['card','return']]){
  s=JSON.parse(JSON.stringify(s));assert.equal(chapterMoment(s),step);
  assert.match(chapterScene(s,step),new RegExp('data-act="chapter-'+op+'"'));
  if(op==='seal')assert.ok(!chapterTurn(s,'moon'));
  if(step==='repair'&&s.chapterOne.heat!==4)assert.ok(!chapterTurn(s,'seal'));
  assert.ok(chapterTurn(s,op));assert.ok(!chapterTurn(s,'pack'));
 }
 assert.ok(chapterFinished(s));assert.equal(s.chapterOne.day,totalBusinessDay(s));
 assert.equal(economic(),before);assert.ok(!canEnterHearthRuin(s));assert.ok(!portalAvailable(s));
 const saved=JSON.stringify(s);assert.match(chapterScene(s,'replay'),/第 10 天/);
 assert.match(nfWanweiPages(s).at(-1).text,/穿过石门/);
 assert.ok(!chapterTurn(s,'return'));assert.equal(JSON.stringify(s),saved);
});
test('Every legal fire position has a recovery path without paying or losing progress',()=>{
 for(const [heat,path] of ['ssm','s','mssm','sm','','msm','m'].entries()){
  const s=candidate();s.phase='research';s.chapterOne={defeated:true,stage:'repair',heat,cursor:4};
  for(const op of path)assert.ok(chapterTurn(s,op==='s'?'sun':'moon'));
  assert.ok(chapterTurn(s,'seal'));assert.equal(chapterMoment(s),'stable');
 }
});