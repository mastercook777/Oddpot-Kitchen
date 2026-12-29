import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newCB3Trial,formalCBChapter,formalCBDeck} from '../src/engine.js';
import {compileCBDeck} from '../src/cb_build_rules.js';

const src=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
function between(a,b){
 const start=src.indexOf(a),end=src.indexOf(b,start);
 assert.ok(start>=0&&end>start);
 return src.slice(start,end);
}
test('ART33 returning player sees separate day, phase and weather, with no per-frame rewrite',()=>{
 const make=new Function('esc',between('function t1ResumeLine(','function t1Paint(')+';return t1ResumeLine;')(String);
 assert.match(make({phase:'prep'},125,'晴天'),/第 125 天<\/span><span>开业备餐<\/span><span>晴天/);
 assert.match(make({phase:'field'},2),/门前整装/);
 assert.match(make({phase:'field',field:{}},2),/野外探索/);
 assert.doesNotMatch(between('function t1Frame(','function render(){'),/\.t1-save/);
});
test('ART33 nested sheets return one time to the same slot and offset, never across days or unrelated sheets',()=>{
 const position=new Function(between('let drawerParent=null;','function drawerControls(')+';return drawerPosition;')();
 const focus={key:'stock',index:0};
 const open=()=>position('ui2-prep','stock','ui2-prep','prep',focus,234);
 const back=(phase='prep')=>position('stock','ui2-prep','',phase,null,56);
 assert.equal(open().top,0);
 assert.equal(position('stock','stock','ui2-prep','prep',null,11).top,11);
 assert.equal(back().top,234);
 assert.equal(back().top,0);
 open();assert.equal(back('menu').top,0);
 open();position('stock','','','prep',null,0);assert.equal(back().top,0);
 open();assert.deepEqual(back().focus,focus);
});
test('ART33 current dish is not a swap and deck previews leave state intact',()=>{
 const game=newCB3Trial(),c=formalCBChapter(game);
 const preview=new Function('game','formalCBDeck','compileCBDeck',between('function cb3PickPreview(','function cb3DeckPicker(')+';return cb3PickPreview;')(game,formalCBDeck,compileCBDeck);
 const state=structuredClone(game);
 for(const v of game.cbBuild.collection.filter(v=>c.deck.includes(v.variantId))){
  const option=preview(c,0,v);
  assert.equal(option.enabled,false);
  assert.equal(option.craft,null);
  assert.match(option.reason,/当前菜位|已在第/);
 }
 assert.deepEqual(game,state);
});
