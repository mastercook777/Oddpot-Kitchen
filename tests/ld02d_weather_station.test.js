import test from 'node:test';
import assert from 'node:assert/strict';
import {ldFxRain,ldFxSplash,ldFxRipple,kitchenDisplayOrder} from '../src/restaurant_scene_v075.js';
import {newGame,ensureKitchen,configureKitchenSlot} from '../src/engine.js';
test('LD02D tiny water ripple remains fixed and fades; bright splash rises and disperses',()=>{
 const r={impact:true,impactX:3,impactZ:6,q:.1};const a=ldFxRipple(r,4),b=ldFxRipple({...r,q:.7},4);assert.equal(a.x,b.x);assert.equal(a.z,b.z);assert.ok(b.radius>a.radius&&b.radius<.08&&b.alpha<a.alpha);assert.equal(ldFxRipple({...r,q:.9},4),null);assert.equal(ldFxSplash({...r,impact:false},4,0),null);assert.equal(ldFxSplash({...r,q:.7},4,0),null);
 const splashes=Array.from({length:3},(_,j)=>ldFxSplash({...r,q:.28},4,j));assert.ok(splashes.every(p=>p.y>.1&&p.alpha>.5&&p.size>.015));assert.equal(new Set(splashes.map(p=>p.x)).size,3);
 const bounds={x:0,z:0,w:12,d:18};let rings=0,splash=0;for(let i=0;i<280;i++){const v=ldFxRain(i,5,bounds);if(ldFxRipple(v,i))rings++;if(ldFxSplash(v,i,0))splash++;}assert.ok(rings>30&&splash>30);
});
test('LD02D visual kitchen order never mutates saved left/right/centre slots or changes refit target',()=>{
 const s=newGame(123);s.phase='prep';const k=ensureKitchen(s);assert.deepEqual(kitchenDisplayOrder(k.slots),[0,1]);Object.assign(k,{thirdUnlocked:true,grillOwned:true,slots:[{type:'WOK',level:1},{type:'POT',level:1},{type:'GRILL',level:1}]});const before=JSON.stringify(k.slots);assert.deepEqual(kitchenDisplayOrder(k.slots),[0,2,1]);assert.equal(JSON.stringify(k.slots),before);assert.deepEqual(kitchenDisplayOrder(k.slots).map(i=>k.slots[i].type),['WOK','GRILL','POT']);assert.ok(configureKitchenSlot(s,2,'WOK'));assert.deepEqual(ensureKitchen(s).slots.map(x=>x.type),['WOK','POT','WOK']);
});
