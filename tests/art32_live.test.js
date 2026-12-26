import test from 'node:test';
import assert from 'node:assert/strict';
import {addFieldBag, discardFieldStack, fieldBagSlotsUsed} from '../src/engine.js';

test('ART32 backpack discards only the quantity in the selected slot',()=>{
 for(const total of [4,5,7,8]){
  const field={capacity:8,bag:{},ecologyStats:{collected:0,discarded:0}};
  const s={phase:'field',inventory:{chicken:10},field};
  addFieldBag(field,'chicken',total);
  const slots=fieldBagSlotsUsed(field),selected=field.bagStacks.at(-1);
  assert.equal(selected.quantity,total%3);
  assert.ok(discardFieldStack(s,selected.stackId,true));
  assert.equal(field.bag.chicken,total-selected.quantity);
  assert.equal(field.ecologyStats.discarded,selected.quantity);
  assert.equal(fieldBagSlotsUsed(field),slots-1);
  assert.equal(discardFieldStack(s,selected.stackId,true),false);
  assert.equal(field.bag.chicken,total-selected.quantity);
  assert.equal(s.inventory.chicken,10);
 }
});
