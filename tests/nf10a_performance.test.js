import test from 'node:test';
import assert from 'node:assert/strict';
import {nf10DinerDrawRequired,nf10FrameSummary,nf10SceneClock} from '../src/performance_nf10a.js';
test('NF10A only stable rendered dialogue frames can skip drawing',()=>{const canvas={},renderer={},p={canvas,renderer,frozen:true,ready:true,width:390,height:700,dpr:2,step:'0'};assert.equal(nf10DinerDrawRequired(null,p),true);assert.equal(nf10DinerDrawRequired(p,{...p}),false);for(const change of [{frozen:false},{ready:false},{canvas:{}},{renderer:{}},{width:320},{height:620},{dpr:1},{step:'1'}])assert.equal(nf10DinerDrawRequired(p,{...p,...change}),true);});
test('NF10A metrics report measured intervals and separate draw requests',()=>{const s=nf10FrameSummary(Array(60).fill(1000/60),[2,3,4],1,1000);assert.ok(Math.abs(s.rafFPS-60)<1e-9);assert.equal(s.sceneDrawsPerSecond,1);assert.equal(s.jsP95,4);assert.equal(s.longFrames,0);assert.equal(nf10FrameSummary([],[],0,0).rafFPS,0);assert.equal(nf10FrameSummary([16,33],[1],2,100).longFrames,1);});

import {ldHomeActors} from '../src/home_kitchen_v013j.js';
test('ART01C opening dialogue retains the actual chef pose through pages and resumes continuously',()=>{
 const state={cb3Trial:true,phase:'forecast',seed:22,cycle:1,day:1,crew:{}};
 let clock=7.4;const before=ldHomeActors(state,clock)[0];
 for(let i=0;i<600;i++){clock=nf10SceneClock(clock,.016,true);assert.deepEqual(ldHomeActors(state,clock)[0],before);}
 clock=nf10SceneClock(clock,.016,false);const after=ldHomeActors(state,clock)[0];
 assert.ok(Math.hypot(after.x-before.x,after.y-before.y)<.005);
 assert.ok(Math.abs(clock-7.416)<1e-9);
});
