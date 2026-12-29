import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {CB_FORMULAS} from '../src/cooking_formulas_p1.js';
import {identify} from '../src/cb_build_rules.js';
import {harborDishBase} from '../src/harbor_dishes.js';
import {dishBaseAsset,dishQualityMarkup} from '../src/plated_dish_art22a.js';

const local=Object.values(CB_FORMULAS).filter(f=>f.world==='cloud');

test('CLOUD02 a unique 512px transparent sprite for each standard harbor meal',()=>{
 const hashes=new Set();
 for(const f of Object.values(CB_FORMULAS)){
  const src=harborDishBase(f);
  if(f.world!=='cloud'||f.kind!=='standard'){assert.equal(src,null);continue}
  assert.equal(dishBaseAsset(f),null);
  assert.ok(src.endsWith('/assets/harbor-menu/'+f.recipeId+'.webp'));
  const b=readFileSync(new URL(src));
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.toString('ascii',8,16),'WEBPVP8X');
  assert.ok(b[20]&16,'missing alpha in '+f.recipeId);
  assert.equal(b.readUIntLE(24,3)+1,512);
  assert.equal(b.readUIntLE(27,3)+1,512);
  const hash=createHash('sha256').update(b).digest('hex');
  assert.ok(!hashes.has(hash),f.recipeId);
  hashes.add(hash);
 }
 assert.equal(hashes.size,13);
});

test('CLOUD02 offline edition embeds each local plate',()=>{
 const bundle=readFileSync(new URL('../standalone.html',import.meta.url),'utf8');
 for(const recipe of local.filter(f=>f.kind==='standard')){
  const data=readFileSync(new URL(harborDishBase(recipe)));
  assert.ok(bundle.includes('data:image/webp;base64,'+data.toString('base64')),recipe.recipeId);
 }
});

test('CLOUD02 exact active craft determines art, including alternate ingredients and same-ingredient steam recipes',()=>{
 for(const formula of local){
  const {recipeId,vessel,ingredientIds:ids}=formula;
  const v=identify({recipeId,vessel,ids,formula,cbVerdict:{baseTier:3}},43,'cloud02-menu');
  const before=structuredClone(v);
  const html=dishQualityMarkup(v);
  assert.ok(html.includes('data-art22a-plated="'+vessel+'"'),formula.signature);
  if(formula.kind==='standard'){
   assert.ok(html.includes('data-dish-base="'+recipeId+'"'),formula.signature);
   assert.ok(html.includes('data-base-tier="3" data-rarity="'+v.rarity+'"'));
   assert.ok(html.includes('src="'+harborDishBase(v)+'"'));
   assert.match(html,/onerror="this.hidden=true;/);
   assert.equal(harborDishBase({...v,ingredientIds:[...ids].reverse()}),harborDishBase(v));
   for(const change of [{recipeId:'__proto__'},{world:'hearth'},{kind:'add'},{vessel:vessel==='STEAM'?'POT':'STEAM'},
     {ingredientIds:[ids.join(',')]},{ingredientIds:[...ids,'garlic']},{ingredientIds:null},{formulaId:'mismatch'}]){
    assert.equal(harborDishBase({...v,...change}),null);
   }
  }else{
   assert.equal(harborDishBase(v),null);
   assert.doesNotMatch(html,/data-dish-base=/);
  }
  assert.deepEqual(v,before);
 }
});
