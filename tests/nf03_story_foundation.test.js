import test from 'node:test';
import assert from 'node:assert/strict';
import {nfStoryInit,nfStoryActive,nfStorySchedule,nfStoryAdvance,nfDialogueCast} from '../src/narrative_nf01.js';
import {newCB3Trial} from '../src/engine.js';
test('NF03A explicit new journey, once-only story, resume and real economy unchanged',()=>{
 const s=newCB3Trial(17),before=JSON.parse(JSON.stringify(s));
 assert.equal(nfStorySchedule(s),null);assert.equal(nfStoryInit(s),true);assert.equal(nfStoryInit(s),false);
 let d=nfStorySchedule(s);assert.equal(d.cursor,0);assert.equal(d.lines.length,4);assert.equal(nfDialogueCast(d)[0].speaker,'主厨');
 assert.equal(nfStoryAdvance(s),true);const resumed=JSON.parse(JSON.stringify(s));assert.equal(nfStorySchedule(resumed).cursor,1);
 for(let i=1;i<4;i++){assert.equal(nfStoryActive(resumed).cursor,i);assert.equal(nfStoryAdvance(resumed),true);}
 assert.equal(nfStoryAdvance(resumed),false);assert.equal(nfStorySchedule(resumed),null);
 assert.deepEqual(resumed.nfStory.completed,['hearth.day1.opening']);delete resumed.nfStory;assert.deepEqual(resumed,before);
});
test('NF03A scope, phase and extensible priority/day-instance scheduling',()=>{
 const s=newCB3Trial(22);assert.equal(nfStoryInit({...s,cb3Trial:false}),false);assert.equal(nfStoryInit({...s,activeWorld:'cloud'}),false);assert.equal(nfStoryInit({...s,day:2}),false);
 nfStoryInit(s);s.day=2;s.phase='prep';assert.equal(nfStorySchedule(s),null);s.phase='forecast';assert.equal(nfStorySchedule(s)?.id,'hearth.crew.raccoon');
 const make=(id,priority)=>({id,priority,eligible:x=>x.phase==='forecast',instance:x=>id+':'+x.day,lines:()=>[{speaker:'主厨',sprite:'chef',text:'早上好！'}]});
 const events=[make('daily',1),make('main',2)];assert.equal(nfStorySchedule(s,events).id,'main');nfStoryAdvance(s,events);assert.equal(nfStorySchedule(s,events).id,'daily');nfStoryAdvance(s,events);assert.equal(nfStorySchedule(s,events),null);s.day=3;assert.equal(nfStorySchedule(s,events).id,'main');
});
