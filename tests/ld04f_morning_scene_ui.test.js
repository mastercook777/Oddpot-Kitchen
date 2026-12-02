import test from 'node:test';import assert from 'node:assert/strict';
import {homeKitchenActors,homeKitchenChatter,ldMorningThought} from '../src/home_kitchen_v013j.js';
import {ldWeatherId} from '../src/restaurant_scene_v075.js';
test('LD04F real morning hero thoughts are brief, contextual, nonmutating and yield to other speech',()=>{
 const s={cb3Trial:true,activeWorld:'hearth',phase:'forecast',cycle:1,day:2,seed:15741,dining:{tableCount:4},kitchen:{thirdUnlocked:true},crew:{helper:{hired:true,station:0},helper2:{hired:true,station:2},waiter:{hired:true}}},before=JSON.stringify(s);
 const cues=[];for(let t=0;t<180;t+=.1){const actors=homeKitchenActors(s,t),cue=homeKitchenChatter(s,t);if(cue?.kind==='thought'){assert.equal(cue.actor,'home-chef');assert.ok(!actors[0].walk);assert.ok(t%17<4);assert.ok(!actors.some(a=>a.activity==='chat'&&a.kind.startsWith('helper'))||actors[0].activity!=='chat');cues.push(cue.text);}}
 assert.ok(cues.length>0&&cues.length<360);assert.ok(new Set(cues).size>=2);assert.equal(homeKitchenChatter(s,0,true),null);assert.equal(ldMorningThought({...s,phase:'prep'},0),null);assert.equal(ldMorningThought({...s,activeWorld:'cloud'},0),null);assert.equal(JSON.stringify(s),before);
});
test('LD04F four actual weather states provide accurate short local thought without lore spoilers',()=>{
 const words={clear:'清爽',rain:'热汤',mist:'菌菇',breeze:'烤'};
 for(const weather of Object.keys(words)){const s={cb3Trial:true,activeWorld:'hearth',phase:'forecast',cycle:1,day:3,seed:42,ldWeatherView:weather};assert.equal(ldWeatherId(s),weather);const cue=ldMorningThought(s,0,[{walk:false}]);assert.ok(cue.text.includes(words[weather]));assert.ok(cue.text.length<19);}
});