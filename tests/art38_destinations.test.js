import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,advanceDay,switchWorkstation,skipField,enterField,nextPhase} from '../src/engine.js';
import {canEnterHearthRuin,chapterFinished} from '../src/chapter_one.js';
import {beginFinale,finaleTurn,encoreCopy} from '../src/finale_rules.js';
import {journeyPin,finalPage} from '../src/finale_ui.js';
function invit(){
 const s=newCB3Trial();
 s.chapterProgress.stars=3;
 s.nfStory={wanwei:true,completed:['hearth.wanwei.investigation']};
 assert.equal(beginFinale(s),'desk');
 assert.ok(finaleTurn(s,'chart'));
 return s;
}
test('ART38 | deferring the invitation keeps the morning free and preserves the destination on later days',()=>{
 const s=invit(),before=JSON.stringify([s.inventory,s.coins,s.step,s.day,s.ledger]);
 assert.match(finalPage(s,'chart'),/留在小馆/);
 assert.ok(finaleTurn(s,'later'));
 assert.equal(s.phase,'forecast');
 assert.equal(beginFinale(s),'');
 for(let i=0;i<2;i++){
  assert.ok(switchWorkstation(s,'field'));
  assert.ok(canEnterHearthRuin(s));
  assert.ok(switchWorkstation(s,'forecast'));
 }
 assert.equal(JSON.stringify([s.inventory,s.coins,s.step,s.day,s.ledger]),before);
 assert.ok(switchWorkstation(s,'field'));assert.ok(skipField(s));assert.equal(s.phase,'research');
 assert.ok(!enterField(s,'ruins'));
 // Boundary fixture, the inn service simulation has its own regression coverage.
 nextPhase(s,'upgrade');assert.ok(advanceDay(s));
 const r=JSON.parse(JSON.stringify(s));
 assert.equal(beginFinale(r),'');assert.ok(canEnterHearthRuin(r));
 assert.ok(switchWorkstation(r,'field'));assert.ok(enterField(r,'ruins'));
});
test('ART38 | an invitation does not spend the field trip, another region can be explored',()=>{
 for(const id of ['safe','risk','spring_safe','spring_risk']){
  const s=invit();assert.ok(finaleTurn(s,'pack'));assert.ok(switchWorkstation(s,'field'));assert.ok(!s.field);
  assert.ok(enterField(s,id));assert.equal(s.route,id);assert.ok(!s.field.ruin);assert.ok(!enterField(s,'ruins'));
 }
});
test('ART38 | the destination button is navigation only, postgame play has a separate receipt',()=>{
 for(const active of [false,true]){
  const tab=journeyPin(active);
  assert.match(tab,/data-region="ruins"/);
  assert.match(tab,new RegExp('aria-pressed="'+active+'"'));
  assert.doesNotMatch(tab,/data-route=|data-act=/);
 }
 const s=invit();finaleTurn(s,'later');
 s.chapterOne={day:10,defeated:true,stable:true,stage:'complete'};
 assert.ok(switchWorkstation(s,'field'));assert.ok(chapterFinished(s));
 assert.ok(!canEnterHearthRuin(s));assert.ok(!enterField(s,'ruins'));
 const before=JSON.stringify(s),copy=encoreCopy(s);
 assert.ok(finaleTurn(copy,'chart'));assert.ok(finaleTurn(copy,'pack'));
 assert.ok(switchWorkstation(copy,'field'));assert.ok(enterField(copy,'ruins'));
 assert.equal(JSON.stringify(s),before);
});
