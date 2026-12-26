import test from 'node:test';
import assert from 'node:assert/strict';
import {hearthKey,hearthPackHint,hearthSharedStock} from '../src/hearth_ui.js';

test('ART26 after closing the field pack Space never reopens it, including during cooldown',()=>{
 let count=0;
 const skill={getClientRects:()=>[{}],closest:()=>null,click:()=>count++};
 const pack={dataset:{act:'field-bag'},closest:q=>q==='button,a'?pack:null};
 const shell={dataset:{ui2Mode:'field'},querySelector:q=>q.includes('skill')?skill:null};
 const app={querySelector:q=>q==='.game-shell'?shell:q==='.action-forest'};
 const key=code=>{
  let prevented=false;
  hearthKey({code,target:pack,preventDefault(){prevented=true}},app);
  return prevented;
 };
 assert.equal(key('Space'),true);
 assert.equal(count,1);
 skill.disabled=true;
 assert.equal(key('Space'),true);
 assert.equal(key('Enter'),false);
 pack.dataset.act='retreat';
 assert.equal(key('Space'),false);
 assert.equal(count,1);
});

test('ART26 menu flags the most constrained shared ingredient, with a true upper bound on portions',()=>{
 const dishes=[['beef','onion'],['beef','mushroom','mushroom'],['mushroom','mushroom']].map(ingredientIds=>({ingredientIds}));
 const inventory={mushroom:3,beef:8};
 assert.deepEqual(hearthSharedStock(dishes,inventory),{id:'mushroom',uses:2,limit:1,perDish:2});
 assert.equal(hearthSharedStock(dishes.slice(2),inventory),null);
 assert.equal(hearthSharedStock(dishes,{beef:2}).limit,0);
 assert.deepEqual(inventory,{mushroom:3,beef:8});
});

test('ART26 the return label separates loose drops, rewards and carried food',()=>{
 const f={nodes:[{key:'bull-drop-1'},{key:'boss-reward-2'}],bag:{beef:0}};
 assert.equal(hearthPackHint(f),'首领奖励未捡');
 f.nodes[1].claimed=true;
 assert.equal(hearthPackHint(f),'还有掉落物');
 f.nodes[0].claimed=true;
 assert.equal(hearthPackHint(f),'背包空空');
 f.bag.beef=1;
 assert.equal(hearthPackHint(f),'带回收获');
});
