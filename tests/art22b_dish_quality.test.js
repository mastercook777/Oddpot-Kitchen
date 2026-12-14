import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {expectedOfflineTitle} from '../scripts/published-build.mjs';
import {dishBaseAsset,dishQualityMarkup,art22aDishMarkup} from '../src/plated_dish_art22a.js';
import {CB_FORMULAS,resolveCBFormula} from '../src/cooking_formulas_p1.js';
import {identify,rarityOf} from '../src/cb_build_rules.js';
const forms=[
 ["mix_wok_chicken_garlic","WOK",["chicken","garlic"],"8bf99ef4105ea989adc742aaa0bb4f2cfd4c69c3"],
 ["chicken_stew","POT",["chicken","mushroom"],"2cff572ea038021a8a0aefd3e6a1ff148f6534ce"],
 ["mushroom_stir","WOK",["garlic","mushroom"],"be44848e2096ce6ada13917e34735530748b0e7f"],
 ["veg_stir","WOK",["cabbage","mushroom"],"ccf1d63bc16b3e1858bde60ee96795406897ad46"],
 ["pot_beef_potato","POT",["beef","potato"],"3c5aa1cfec88190568a8da7ccb17b9494db13f8b"],
 ["mix_wok_mushroom_potato","WOK",["mushroom","potato"],"1fa79efd27a7fa7ac6167937b9ee7ad4b32289d2"],
 ["onion_chicken","POT",["chicken","onion"],"6ddff8a3453fbeb99d16a7829af7746ae21a226d"],
 ["flame_beef","WOK",["beef","chili","garlic"],"df3fef6ab1e35a890ac0372b1a17507e95b9b059"],
 ["grill_beef","GRILL",["beef","garlic"],"b73928d48fda3cdcb839bcdef098a51de15cf725"],
 ["grill_chicken","GRILL",["chicken","chili"],"3c412aac6b1317cf0cf78b3660d520e4a8e55ba9"],
 ["grill_garlic_mushroom","GRILL",["garlic","mushroom"],"26be27f79c25e6fb66a1d222d1683baf56c3714d"],
 ["grill_vegetable","GRILL",["cabbage","mushroom","onion"],"3b0b181b2d981341115c9810d7d488753025bacd"],
 ["grill_fire_beef","GRILL",["beef","chili"],"f15801f62ce6d962445789c88cb91d2bfa4241cd"],
 ["grill_forest_beef","GRILL",["beef","mushroom"],"46c574af72a9155bde761ee2e61ca635b4fe7ced"],
 ["grill_garlic_cabbage","GRILL",["cabbage","garlic"],"83475650f16a6847acdcaeead054a934cc8639fd"],
 ["grill_sweet_chicken","GRILL",["chicken","onion"],"55cbd010bce5800ad2c96921e2b1c072febfa7d4"],
 ["mix_wok_beef_mushroom","WOK",["beef","mushroom"],"25667b4294bb1d25d816a1d5c7ff72897c7d1c69"],
 ["garlic_beef","WOK",["beef","garlic"],"72342fdf0e60fca67649a78757c99eec8c403e57"],
 ["grill_fire_potato","GRILL",["chili","potato"],"74e35911aa1d467b0bb199c3d147b217be7d30c9"],
 ["grill_hearty_chicken","GRILL",["chicken","potato"],"98d69bb65ee77c4873f8b27a4b6c996702dd71e5"],
 ["chili_meat","WOK",["chicken","chili"],"543dc3ee87f49ace844e3b23b5a2ab58ac88187a"],
 ["wok_garlic_cabbage","WOK",["cabbage","garlic"],"71b769989388d5b8c5ff6f05003343d2ef3d88bf"],
 ["wok_beef_onion","WOK",["beef","onion"],"439e89595811ecafe3c180effdf35fc088d1f93b"],
 ["potato_stew","POT",["onion","potato"],"5de9d9eaf244595792aa814ef30281bdacb5387e"],
 ["wok_chicken_mushroom","WOK",["chicken","mushroom"],"8dacef3d291e52dc46f09ffd1cae49738a65a95c"],
 ["spicy_mushroom","WOK",["chili","mushroom"],"fcf52c343f74b10ffde285032b1c9225b39b770a"],
 ["chili_potato","WOK",["chili","potato"],"a5dc430bf2d58fbcae15f3a578cadf7a98f0515a"],
 ["woodland_pot","POT",["mushroom","potato"],"f4a6df9c4f7654c87f3dd114c1cb1575200bd150"],
 ["mix_pot_beef_mushroom","POT",["beef","mushroom"],"f6cebccbd48a922e16d16972232a9e7f11470525"],
 ["pot_beef_onion","POT",["beef","onion"],"fbb94dc10141a3281b8c78fb417c4ce826759914"],
 ["pot_mushroom_onion","POT",["mushroom","onion"],"631cd00533fc99ceb5396c37b56514cb69133269"],
 ["mix_pot_chicken_potato","POT",["chicken","potato"],"f504d69195be54bf78bc8930874bd058419e7b6f"],
 ["harvest_stir","WOK",["cabbage","onion","potato"],"2b9919250fc9a0e9e690138c4972ca15822cb5e8"],
 ["mix_pot_garlic_cabbage","POT",["cabbage","garlic"],"285dbeec22e5b9ac88001cf21f69bd1b6aee2cee"],
 ["ember_pepper_wok","WOK",["beef","ember_pepper","garlic"],"12a802e1d733eea0afbc0289700abafe00fc8768"],
 ["ember_pepper_pot","POT",["chicken","ember_pepper","potato"],"1feee633e279b4023d2f589df59de6eb6fee90c4"],
 ["nectar_cabbage_wok","WOK",["cabbage","starlit_nectar"],"e330c6d283ce22d297297e5c65747ba328e5865b"],
 ["nectar_chicken_pot","POT",["chicken","onion","starlit_nectar"],"543e18a526da7293360344c78bda56d1d53580c8"],
 ["sour_chicken_wok","WOK",["chicken","garlic","tide_sour_pulp"],"03ce9f30ad809eddc2d2498061864ef6997a6628"],
 ["sour_potato_pot","POT",["onion","potato","tide_sour_pulp"],"be6fa6740de1f1beb1b6da53ca5113e964c36345"],
 ["mushroom_heart_wok","WOK",["garlic","mushroom_heart"],"39ffad69d32f8655a0c28216465f9b7f6869c26d"],
 ["mushroom_heart_pot","POT",["chicken","mushroom","mushroom_heart"],"017104277b6c623798e09e9931779dd87ab385d7"]
];
test('Versioned dish art blobs, strict standard formula match, no recipe mutation',()=>{
 const catalog=Object.values(CB_FORMULAS);
 const hearthStandards=catalog.filter(f=>f.world==='hearth'&&f.kind==='standard');
 assert.equal(forms.length,hearthStandards.length);
 assert.deepEqual(new Set(forms.map(([id])=>id)),new Set(hearthStandards.map(f=>f.recipeId)));
 for(const formula of catalog){
  const art=dishBaseAsset(formula);
  if(formula.world==='hearth'&&formula.kind==='standard')assert.ok(art.endsWith('/'+formula.recipeId+'.webp'),formula.signature);
  else assert.equal(art,null,formula.signature);
 }
 for(const [recipeId,vessel,ids,blob] of forms){
  const f=resolveCBFormula(ids,vessel,'hearth');assert.equal(f.recipeId,recipeId);
  const v=identify({recipeId,vessel,ids,formula:f,cbVerdict:{baseTier:3}},42,'art22b-test');const before=structuredClone(v);
  const u=dishBaseAsset(v);assert.ok(u.endsWith('/'+recipeId+'.webp'));const bytes=readFileSync(new URL(u));
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),blob);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.match(dishQualityMarkup(v),/data-dish-base=/);assert.match(dishQualityMarkup(v),/data-art22a-plated=/);assert.deepEqual(v,before);
  assert.equal(dishBaseAsset({...v,ingredientIds:[...ids,'__mismatch__']}),null);
  assert.equal(dishBaseAsset({...v,formulaId:'other'}),null);
  assert.equal(dishBaseAsset({...v,vessel:vessel==='GRILL'?'WOK':'GRILL'}),null);
  assert.equal(dishBaseAsset({...v,recipeId:'unknown'}),null);
  assert.doesNotMatch(dishQualityMarkup({...v,ingredientIds:[...ids,'__mismatch__']}),/data-dish-base=/);
 }
 const ids=["beef","chili"];
 const formula=resolveCBFormula(ids,"WOK","hearth");
 assert.equal(formula.recipeId,"chili_meat");
 assert.equal(formula.kind,"alternate");
 const alternate=identify({recipeId:formula.recipeId,vessel:"WOK",ids,formula,cbVerdict:{baseTier:1}},42,"art22e-alternate");
 assert.equal(dishBaseAsset(alternate),null);
 assert.match(dishQualityMarkup(alternate),/data-art22a-plated="WOK"/);
 assert.doesNotMatch(dishQualityMarkup(alternate),/data-dish-base=/);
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
 assert.ok(standalone.includes('<title>'+expectedOfflineTitle()+'</title>'));
});

// ART23A: steam is one vector layer, not three blurred DOM strokes.
test('Dish steam avoids CSS blur and generic italic children across quality tiers',()=>{
 const [recipeId,vessel,ids]=forms[0],formula=resolveCBFormula(ids,vessel,'hearth');
 const craft=identify({recipeId,vessel,ids,formula,cbVerdict:{baseTier:3}},42,'art23a-steam');
 for(const baseTier of [1,2,3]){
  const markup=dishQualityMarkup({...craft,baseTier});
  assert.match(markup,/<span class="art22b-steam"><\/span>/);
  assert.doesNotMatch(markup,/<span class="art22b-steam"><i>/);
 }
 const css=readFileSync(new URL('../src/formal_ui_v2.css',import.meta.url),'utf8');
 const steam=css.match(/\.art22b-steam\{([^}]+)\}/)?.[1];
 assert.ok(steam);assert.match(steam,/data:image\/svg\+xml/);assert.match(steam,/stroke='%23fff5df'/);assert.doesNotMatch(steam,/filter\s*:/);
 assert.doesNotMatch(css,/\.art22b-steam i\b/);
});
