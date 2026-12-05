import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,newGame,switchWorkstation,skipField,nextPhase,nfCanReturnToMenu,prepDish} from '../src/engine.js';
import {nfStoryInit} from '../src/narrative_nf01.js';
function freshPrep(){
 const s=newCB3Trial(42);nfStoryInit(s);s.nfStory.wanwei=true;
 assert.ok(switchWorkstation(s,'field'));assert.ok(skipField(s));assert.ok(switchWorkstation(s,'menu'));nextPhase(s,'prep');return s;
}
test('NF07 reversible prep navigation preserves actual state, even on reload',()=>{
 const s=JSON.parse(JSON.stringify(freshPrep())),before=structuredClone(s);
 assert.ok(nfCanReturnToMenu(s));assert.ok(switchWorkstation(s,'menu'));
 assert.deepEqual(s,{...before,phase:'menu'});
 assert.ok(switchWorkstation(s,'research'));assert.ok(switchWorkstation(s,'menu'));nextPhase(s,'prep');
 assert.ok(nfCanReturnToMenu(s));assert.deepEqual(s.ledger,before.ledger);assert.deepEqual(s.inventory,before.inventory);
});
test('NF07 real prepared meal locks return and no transaction is undone',()=>{
 const s=freshPrep();assert.ok(prepDish(s,s.menu[0]));const after=structuredClone(s);
 assert.equal(nfCanReturnToMenu(s),false);assert.equal(switchWorkstation(s,'menu'),false);assert.deepEqual(s,after);
});
test('NF07 does not change legacy, non-story or in-service navigation',()=>{
 const legacy=newGame(42);legacy.phase='prep';assert.equal(switchWorkstation(legacy,'menu'),false);
 const trial=newCB3Trial(42);trial.phase='prep';assert.equal(switchWorkstation(trial,'menu'),false);
 const s=freshPrep();s.service={orders:[]};assert.equal(switchWorkstation(s,'menu'),false);
});
