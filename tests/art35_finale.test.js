import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial} from '../src/engine.js';
import {chapterFinished,canEnterHearthRuin} from '../src/chapter_one.js';
import {beginFinale,encoreCopy,finaleTurn,feastMemories,hearthBeat,sameEncore} from '../src/finale_rules.js';
import {finalPage} from '../src/finale_ui.js';

const restore=s=>JSON.parse(JSON.stringify(s));
function guild(){
 const s=newCB3Trial();
 s.phase='forecast';s.chapterProgress.stars=3;
 s.nfStory={wanwei:true,completed:['hearth.wanwei.investigation']};
 return s;
}
function winner(){
 const s=guild();
 s.field={ruin:{room:3,version:35,defeated:true},ruinNotes:[1,2]};
 s.chapterOne={stage:'embers',defeated:true};
 s.phase='research';
 s.chapterProgress.thirdAppraisal={lastAttemptDay:9,lastResult:{verdicts:[
  {passed:true,recipeId:'wok_garlic_cabbage',sat:92},
  {passed:true,recipeId:'wok_garlic_cabbage',sat:80},
  {passed:false,recipeId:'chicken_stew',sat:55},
  {passed:true,recipeId:'bogus',sat:100}
 ]}};
 return s;
}

test('ART35 | only actual guild recognition opens the map. A postponed invitation still unlocks departure',()=>{
 let s=guild();
 s.nfStory.completed=[];assert.equal(beginFinale(s),'');
 s.nfStory.completed.push('hearth.wanwei.investigation');
 s.chapterProgress.stars=2;assert.equal(beginFinale(s),'');assert.equal(encoreCopy(s),null);
 s.chapterProgress.stars=3;assert.equal(beginFinale(s),'desk');
 assert.ok(!canEnterHearthRuin(s));assert.ok(!finaleTurn(s,'pack'));
 assert.ok(finaleTurn(s,'ring'));s=restore(s);
 assert.equal(beginFinale(s),'ink');
 assert.ok(finaleTurn(s,'chart'));assert.ok(finaleTurn(s,'later'));
 assert.ok(canEnterHearthRuin(s));assert.equal(beginFinale(s),'');assert.ok(!finaleTurn(s,'serve'));
});
test('ART35 | a real approved dish, three distinct timed inputs, a handoff and a journal survive reloads',()=>{
 let s=winner();const original=restore([s.inventory,s.ledger,s.chapterProgress]);
 const choices=feastMemories(s);assert.equal(choices.length,1);
 assert.equal(choices[0].id,'wok_garlic_cabbage');
 assert.equal(beginFinale(s),'rest');assert.ok(!finaleTurn(s,'cross'));
 function turn(key,page,timing){
  assert.ok(finaleTurn(s,key,timing),key);s=restore(s);
  assert.equal(beginFinale(s),page);
  if(page)assert.match(finalPage(s,page),/class="fin-keys"/);
 }
 turn('bowl','answer');turn('cook','pick');
 assert.ok(!finaleTurn(s,'dish-bogus'));turn('dish-'+choices[0].id,'fire');
 assert.ok(!finaleTurn(s,'beat'));assert.ok(!finaleTurn(s,'beat',NaN));
 turn('beat','fire',0);assert.equal(s.finale35.beat,0);assert.ok(hearthBeat(s).margin>.15);
 turn('plate','pick');turn('dish-'+choices[0].id,'fire');assert.ok(!s.finale35.feedback);
 turn('beat','fire',hearthBeat(s).center);assert.ok(!finaleTurn(s,'plate'));
 turn('beat','fire',hearthBeat(s).center);assert.ok(!finaleTurn(s,'cross'));
 turn('beat','steam',hearthBeat(s).center);
 assert.ok(!finaleTurn(s,'home'));turn('cross','sky');turn('serve','gift');
 turn('ask','crumb');turn('home','home');turn('close','');
 assert.equal(chapterFinished(s),true);assert.ok(!finaleTurn(s,'close'));
 assert.deepEqual(s.chapterOne.notes,[1,2]);
 assert.deepEqual(restore([s.inventory,s.ledger,s.chapterProgress]),original);
 assert.ok(finalPage(s,'memory').includes('蒜香包菜'));
});
test('ART35 | the encore is disposable and belongs to the matching completed shop',()=>{
 const s=guild();s.chapterOne={stage:'complete',stable:true,defeated:true,day:10};
 const initial=restore(s),run=encoreCopy(s);assert.ok(sameEncore(s,restore(run)));
 assert.equal(beginFinale(run),'desk');assert.ok(finaleTurn(run,'chart'));assert.ok(finaleTurn(run,'pack'));
 assert.deepEqual(restore(s),initial);
 s.day++;assert.ok(sameEncore(s,restore(run)));
 s.chapterOne.day++;assert.ok(!sameEncore(s,restore(run)));
 assert.ok(!sameEncore(s,null));assert.ok(!encoreCopy(run));
});
test('ART35 | older saves without a tasting record have an edible fallback and keep the old repair step',()=>{
 const s=winner();delete s.chapterProgress.thirdAppraisal;s.cbBuild.collection=[];
 assert.ok(feastMemories(s)[0]?.name);
 delete s.field.ruin.version;
 assert.equal(beginFinale(s),'');assert.ok(!finaleTurn(s,'cook'));
});
