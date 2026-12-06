import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,nfFeastPreparation,recipeCraftSnapshot,selectArrivalDish} from '../src/engine.js';
import {nfStoryInit} from '../src/narrative_nf01.js';
const state=()=>{const s=newCB3Trial(42);nfStoryInit(s);s.nfStory.wanwei=true;s.chapterProgress.stars=2;return s;};
test('NF12 feast preview uses same ordinary choices and fit as actual appraisal, read only',()=>{
 const s=state(),before=JSON.stringify(s),rows=nfFeastPreparation(s);
 assert.deepEqual(rows.map(r=>r.segment),['family','gardener','critic']);
 assert.deepEqual(nfFeastPreparation(s),rows);
 assert.equal(JSON.stringify(s),before);
 const live=structuredClone(s);live.phase='service';live.service={thirdStarJudgeIds:['a','b','c'],orders:[],events:[],scenarioSeed:42};
 for(const [i,r] of rows.entries()){const o={id:'judge'+i,segment:r.segment};selectArrivalDish(live,o);assert.equal(r.recipeId,o.recipeId);assert.equal(r.fit,o.fit);assert.ok(r.available);}
});
test('NF12 no stock, exact prepared craft and independent readiness',()=>{
 const s=state();for(const key of Object.keys(s.inventory))s.inventory[key]=0;
 const empty=nfFeastPreparation(s);assert.ok(empty.every(r=>!r.available&&r.recipeId));
 s.phase='prep';const id=empty[0].recipeId,craft=recipeCraftSnapshot(s,id);s.prep[id]=1;s.prepVariants[id]=[{variantId:'wrong'}];
 assert.ok(nfFeastPreparation(s).every(r=>!r.available));
 s.prepVariants[id]=[{variantId:craft.variantId}];const before=JSON.stringify(s);
 assert.ok(nfFeastPreparation(s).every(r=>r.available&&r.recipeId===id));assert.equal(JSON.stringify(s),before);
});
test('NF12 only narrative second-star forecast or preparation',()=>{
 const s=state();for(const phase of ['field','menu','service','report','upgrade']){s.phase=phase;assert.deepEqual(nfFeastPreparation(s),[]);}
 s.phase='forecast';for(const stars of [0,1,3]){s.chapterProgress.stars=stars;assert.deepEqual(nfFeastPreparation(s),[]);}
 s.chapterProgress.stars=2;s.nfStory.wanwei=false;assert.deepEqual(nfFeastPreparation(s),[]);
 s.nfStory.wanwei=true;s.activeWorld='cloud';assert.deepEqual(nfFeastPreparation(s),[]);
 s.activeWorld='hearth';s.cb3Trial=false;assert.deepEqual(nfFeastPreparation(s),[]);
});
