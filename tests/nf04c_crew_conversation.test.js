import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,prepareLDLife,ldLifeOffer,ensureCrew} from '../src/engine.js';
import {nfStoryInit,nfCrewLifeRole,nfCompleteCrewLife,nfDialogueOpen,nfDialogueActive,nfDialogueStep} from '../src/narrative_nf01.js';
import {nfSyncCrewMarker} from '../src/home_kitchen_v013j.js';
test('NF04C real crew event uses a linear dialogue and one existing ledger transaction',()=>{
 let s,e;for(let seed=1;seed<2000;seed++){const x=newCB3Trial(seed);nfStoryInit(x);x.day=2;x.phase='prep';const helper=ensureCrew(x).helper;helper.hired=true;helper.ldId='raccoon';const q=prepareLDLife(x);if(q?.id==='staff_prep'&&nfCrewLifeRole(x,q)){s=x;e=q;break;}}
 assert.ok(e);assert.equal(nfCrewLifeRole(s,e),'helper');const before=s.inventory.garlic||0;
 assert.equal(nfDialogueOpen(s,e),true);assert.equal(nfCompleteCrewLife(s,e),false);nfDialogueStep(s,e);s=JSON.parse(JSON.stringify(s));assert.equal(nfDialogueActive(s,e).cursor,1);nfDialogueStep(s,e);assert.equal(nfDialogueActive(s,e).linear,true);assert.equal(nfCompleteCrewLife(s,e),true);assert.equal(s.inventory.garlic,before+1);assert.equal(nfCompleteCrewLife(s,e),false);assert.equal(ldLifeOffer(s),null);assert.equal(s.ledger.filter(x=>x.id===e.key).length,1);
});
test('NF04C marker follows the actual actor and hides when absent',()=>{
 const el={dataset:{nfCrewActor:'home-helper'},style:{},hidden:true};const parent={querySelector:()=>el};assert.equal(nfSyncCrewMarker(parent,[{id:'home-helper',x:80,y:100}],300,400),'home-helper');const x=el.style.left;assert.equal(el.hidden,false);nfSyncCrewMarker(parent,[{id:'home-helper',x:110,y:120}],300,400);assert.notEqual(el.style.left,x);assert.equal(nfSyncCrewMarker(parent,[],300,400),null);assert.equal(el.hidden,true);
});
test('NF04C other visits retain their choice and absent crew cannot own a marker',()=>{const s=newCB3Trial(1);s.day=2;s.phase='forecast';const e={id:'neighbor_swap',key:'visit',phase:'forecast',text:'来换食材',detail:'交换',actor:{name:'阿火',sprite:'raccoon'}};assert.equal(nfCrewLifeRole(s,e),null);assert.equal(nfDialogueOpen(s,e),true);nfDialogueStep(s,e,true);assert.equal(nfDialogueActive(s,e).linear,false);assert.equal(nfCompleteCrewLife(s,e),false);});
