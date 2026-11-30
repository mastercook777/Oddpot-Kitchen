import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const start=src.indexOf('function cb3BrowseCrafts('),end=src.indexOf('function cb3CraftStatus(',start);
const browse=new Function(src.slice(start,end)+';return cb3BrowseCrafts;')();
const a={variantId:'a',recipeId:'soup',vessel:'POT',rarity:2},b={variantId:'b',recipeId:'meat',vessel:'WOK',rarity:4},c={variantId:'c',recipeId:'soup',vessel:'POT',rarity:5};
test('R4.4 browse filters are combined, stable and read-only',()=>{
 const list=Object.freeze([a,b,c].map(Object.freeze));
 assert.deepEqual(browse(list).map(x=>x.variantId),['c','b','a']);
 assert.deepEqual(browse(list,'POT').map(x=>x.variantId),['c','a']);
 assert.deepEqual(browse(list,'all','4'),[b]);
 assert.deepEqual(browse(list,'POT','4'),[]);
 assert.deepEqual(list.map(x=>x.variantId),['a','b','c']);
});
test('R4.4 UI uses actual filters, deck constraints and chapter-scoped recipe progress',()=>{
 assert.match(src,/shown=cb3BrowseCrafts\(collection,cb3PickerVessel,cb3PickerTier\)/);
 assert.match(src,/const d=formalCBDeck\(game,deck\),allowed=d.valid/);
 assert.match(src,/cb3PickerVessel=cb3PickerTier='all'/);
 assert.match(src,/entries.filter\(\(\[id\]\)=>known\(id\)\).length/);
 assert.match(src,/fs.filter\(f=>cb.discoveredFormulas.includes\(f.formulaId\)\).length/);
 assert.match(src,/cb3CraftStatus\(v\)\+cb3StockBadge\(v/);
});
