import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  ensureDailyMarket, formalCBChapter, newCB3Trial, nextPhase, nfCanReturnToMenu,
  prepDish, prepStockForecast, purchase
} from '../src/engine.js';
import {nfStoryInit} from '../src/narrative_nf01.js';
import {ING} from '../src/data.js';
import {ingredientIconHtml} from '../src/ingredient_icons_v011g.js';

// Exercise the shipped render helpers against the same live state as the shop.
const source=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const fragment=source.slice(source.indexOf('function prepShortage('),source.indexOf('function preOpenMarketing('));
function fresh(){
 const game=newCB3Trial();
 nfStoryInit(game);
 nextPhase(game,'prep');
 const goods=ensureDailyMarket(game).goods;
 const deps={game,formalCBChapter,nfCanReturnToMenu,prepStockForecast,ingredientIconHtml,esc:String,onlyName:id=>ING[id].name};
 const view=new Function(...Object.keys(deps),fragment+';return {prepCommitment,prepInventoryCheck,marketPrepSummary,marketPrepBadge,marketFillCount};')(...Object.values(deps));
 return {game,goods,...view};
}

test('ART33 prep shows the lock before charging and separates made portions from estimated use',()=>{
 const {game,prepCommitment,prepInventoryCheck}=fresh();
 assert.match(prepCommitment(),/首份锁定菜单 · 每份扣食材/);
 assert.match(prepCommitment(),/data-act="prep-back-to-menu"/);
 const garlic=game.inventory.garlic;
 for(let n=1;n<=3;n++){
  assert.ok(prepDish(game,game.menu[1]));
  assert.doesNotMatch(prepCommitment(),/prep-back-to-menu/);
  assert.match(prepCommitment(),/菜单已锁定/);
  assert.ok(prepCommitment().includes('共备 '+n+' 份'));
 }
 assert.equal(game.inventory.garlic,garlic-3);
 assert.match(prepInventoryCheck(),/按 7 人均分估算<br>已预制 3 份 · 预计用到 2 份/);
 assert.ok(prepDish(game,game.menu[0]));
 assert.match(prepInventoryCheck(),/已预制 4 份 · 预计用到 3 份/);
});

test('ART33 purchase recalculates each deficit with sold out and unlisted ingredients kept distinct',()=>{
 const {game,goods,marketPrepSummary,marketPrepBadge,prepInventoryCheck}=fresh();
 Object.assign(game.inventory,{garlic:0,mushroom:3,chicken:0});
 goods.chicken.stock=0;
 const summary=()=>marketPrepSummary(prepStockForecast(game),goods);
 const badge=id=>marketPrepBadge(prepStockForecast(game),id);
 const before=structuredClone(game);
 assert.match(summary(),/还缺 3 种/);
 assert.match(summary(),/未上架.*幽光蘑菇 缺 4 份/);
 assert.doesNotMatch(summary(),/咕咕鸡肉|跳跳蒜瓣/);
 assert.match(badge('chicken'),/缺 3 份/);
 assert.match(badge('garlic'),/缺 2 份/);
 assert.equal(badge('beef'),'');
 assert.equal(marketPrepBadge(null,'garlic'),'');
 assert.deepEqual(game,before);
 assert.ok(purchase(game,'garlic',1));
 assert.match(badge('garlic'),/缺 1 份/);
 assert.ok(purchase(game,'garlic',1));
 assert.match(badge('garlic'),/够用/);
 assert.match(summary(),/还缺 2 种/);
 assert.match(prepInventoryCheck(),/预计还缺 2 种原料/);
 assert.equal(purchase(game,'chicken',1),false);
 assert.match(badge('chicken'),/缺 3 份/);
});

test('ART33 top-up is exact, affordable and unique within the single-purchase cap',()=>{
 const {game,goods,marketFillCount}=fresh();
 const id='garlic',offer=goods[id];
 game.inventory[id]=0;
 const fill=()=>marketFillCount(prepStockForecast(game),id,offer,game.coins);
 assert.equal(fill(),2);
 game.coins=offer.price*2-1;
 assert.equal(fill(),0);
 game.coins++;
 assert.equal(fill(),2);
 assert.ok(purchase(game,id,fill()));
 assert.equal(game.coins,0);
 assert.equal(game.inventory[id],2);
 for(let short=0;short<=7;short++){
  const f={shortages:[{id,short}]},budget=short*offer.price;
  assert.equal(marketFillCount(f,id,offer,budget),[2,4,5].includes(short)?short:0);
  assert.equal(marketFillCount(f,id,{...offer,stock:short-1},budget),0);
  assert.equal(marketFillCount(f,id,undefined,budget),0);
 }
});
