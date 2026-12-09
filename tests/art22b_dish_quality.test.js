import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dishBaseAsset,dishQualityMarkup,art22aDishMarkup} from '../src/plated_dish_art22a.js';
import {resolveCBFormula} from '../src/cooking_formulas_p1.js';
import {identify,rarityOf} from '../src/cb_build_rules.js';
const forms=[
 ['mix_wok_chicken_garlic','WOK',['chicken','garlic'],'8bf99ef4105ea989adc742aaa0bb4f2cfd4c69c3'],
 ['chicken_stew','POT',['chicken','mushroom'],'2cff572ea038021a8a0aefd3e6a1ff148f6534ce'],
 ['mushroom_stir','WOK',['garlic','mushroom'],'be44848e2096ce6ada13917e34735530748b0e7f'],
 ['veg_stir','WOK',['cabbage','mushroom'],'ccf1d63bc16b3e1858bde60ee96795406897ad46']
];
test('ART22B four approved binary blobs, strict formula match, no recipe mutation',()=>{
 for(const [recipeId,vessel,ids,blob] of forms){
  const f=resolveCBFormula(ids,vessel,'hearth');assert.equal(f.recipeId,recipeId);
  const v=identify({recipeId,vessel,ids,formula:f,cbVerdict:{baseTier:3}},42,'art22b-test');const before=structuredClone(v);
  const u=dishBaseAsset(v);assert.ok(u.endsWith('/'+recipeId+'.webp'));const bytes=readFileSync(new URL(u));
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),blob);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.match(dishQualityMarkup(v),/data-dish-base=/);assert.match(dishQualityMarkup(v),/data-art22a-plated=/);assert.deepEqual(v,before);
  assert.equal(dishBaseAsset({...v,ingredientIds:[...ids,'onion']}),null);
  assert.equal(dishBaseAsset({...v,formulaId:'other'}),null);
  assert.equal(dishBaseAsset({...v,vessel:'GRILL'}),null);
  assert.equal(dishBaseAsset({...v,recipeId:'unknown'}),null);
  assert.doesNotMatch(dishQualityMarkup({...v,ingredientIds:[...ids,'onion']}),/data-dish-base=/);
 }
});
test('ART22B three cooking tiers and five rarity tiers use one image with truthful fallback',()=>{
 const [recipeId,vessel,ids]=forms[0];const f=resolveCBFormula(ids,vessel,'hearth');
 const v=identify({recipeId,vessel,ids,formula:f,cbVerdict:{baseTier:1}},42,'art22b-quality');
 const combinations=[[1,[]],[2,[]],[3,[{id:'quick',value:10}]],[3,[{id:'quick',value:10},{id:'fine',value:10}]],[3,[{id:'stars',value:6}]]];
 for(const [baseTier,affixes] of combinations){const rarity=rarityOf(baseTier,affixes),craft={...v,baseTier,rarity,affixes};
  assert.equal(dishBaseAsset(craft),dishBaseAsset(v));const markup=dishQualityMarkup(craft);assert.ok(markup.includes('data-base-tier="'+baseTier+'" data-rarity="'+rarity+'"'));assert.ok(markup.includes(art22aDishMarkup(craft)));assert.match(markup,/onerror=/);
 }
 const standalone=readFileSync(new URL('../standalone.html',import.meta.url),'utf8');
 for(const [id] of forms){const bytes=readFileSync(new URL('../assets/dishes/'+id+'.webp',import.meta.url));assert.ok(standalone.includes('data:image/webp;base64,'+bytes.toString('base64')),id);}
 assert.match(standalone,/v0\.16-CB3-ART22B/);
});
