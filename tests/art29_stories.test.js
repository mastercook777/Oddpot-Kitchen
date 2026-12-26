import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,newCB3Trial,serviceDayPlan,serviceGoalResult,createService,closeService,advanceDay} from '../src/engine.js';
import {signPledge,pledgeData,mountToken,settlePledge,startPledgeShift} from '../src/street_pledges.js';
import {pledgeLink,pledgeNote,pledgePanel,boardLetter} from '../src/street_panel.js';

const real={walkable:true};
const copy=x=>JSON.parse(JSON.stringify(x));
const day=s=>{s.phase='upgrade';assert.ok(advanceDay(s));};
const served=(recipeId,extra={})=>({status:'served',recipeId,sat:84,...extra});
function closeWith(s,orders,judged=false){
 s.phase='service';s.service={orders};
 startPledgeShift(s,judged,true);
 s.report={};settlePledge(s);
 return s.report.street.page;
}
test('ART29 retires random service tasks in the playable hearth and preserves a frozen old shift once',()=>{
 for(const legacy of [false,true]){
  const s=newCB3Trial(20261009);
  const plan=serviceDayPlan(s,real),old=serviceDayPlan(s);
  assert.equal(plan.goal,null);assert.deepEqual({...plan,goal:old.goal},old);
  s.phase='service';assert.ok(createService(s,real));
  assert.equal(Object.hasOwn(s.service,'goal'),false);
  if(legacy){s.service.goal=old.goal;delete s.service.street;}
  s.service.done=true;
  s.service.orders.forEach((o,i)=>Object.assign(o,served(i%2?'chicken_stew':'spicy_mushroom',{partySize:2})));
  const loaded=copy(s);
  assert.equal(!!serviceGoalResult(loaded.service),legacy);
  const r=closeService(loaded);assert.ok(r);
  assert.equal(!!r.goal?.success,legacy);
  assert.equal(!!r.street?.page,!legacy);
  assert.equal(closeService(loaded),false);
  assert.equal(loaded.ledger.filter(x=>x.type==='goal_reward').length,Number(legacy));
 }
 assert.ok(serviceDayPlan(newGame(),real).goal);
 const away=newCB3Trial(10);away.activeWorld='cloud';
 assert.equal(serviceDayPlan(away,real).goal.kind,'cloud_local');
});

test('ART29 a shared supper is remembered after reload, gift is optional and never changes accounts',()=>{
 let s=newCB3Trial(9);
 const meals=[served('mushroom_stir',{partyId:'pair'}),served('chicken_stew',{partyId:'pair'})];
 const p=closeWith(s,meals);
 assert.equal(p.day,1);assert.equal(p.kind,'table');assert.equal(p.gift,undefined);
 day(s);s=copy(s);
 assert.match(pledgeLink(s),/小馆手记/);
 const before=copy([s.ledger,s.coins,s.recipes,s.inventory,s.reputation]);
 const gift=closeWith(s,meals);
 assert.equal(gift.gift,'table');assert.equal(gift.since,1);
 const snapshot=copy(s);settlePledge(s);assert.deepEqual(copy(s),snapshot);
 assert.deepEqual(copy([s.ledger,s.coins,s.recipes,s.inventory,s.reputation]),before);
 assert.match(pledgeNote(s.report.street),/温灶石/);
 day(s);assert.equal(pledgeData(s).tool,null);assert.ok(mountToken(s,'table',null));
 assert.match(pledgePanel(s),/aria-pressed="true"/);
 closeWith(s,meals,true);assert.equal(s.service.street.benefit,null);
 day(s);assert.equal(s.cycle,2);closeWith(s,meals);
 assert.equal(s.service.street.benefit.kind,'table');
});

test('ART29 previous signed dish keeps its stamp through a missed night, then becomes a real sign',()=>{
 const s=newCB3Trial(10);s.day=2;s.phase='prep';
 const id='chicken_stew';
 assert.ok(signPledge(s,'house',id,s.menu));pledgeData(s).active.nights=1;
 const missed=closeWith(s,[{status:'rejected',recipeId:id,rejectReason:'食材不足'}]);
 assert.equal(missed.served,false);assert.equal(missed.gift,undefined);assert.equal(pledgeData(s).active.nights,1);
 assert.match(pledgeNote(s.report.street),/空了/);
 day(s);const second=closeWith(s,[served(id)],true);
 assert.equal(second.gift,'house');
 assert.deepEqual(pledgeData(s).badges,[id]);assert.equal(pledgeData(s).active,null);
 const receipt=copy(s.report.street);
 day(s);assert.ok(mountToken(s,'house',id));
 assert.doesNotMatch(pledgePanel(s)+pledgeNote(receipt)+pledgeLink(s)+boardLetter(s,serviceDayPlan(s,real),false),/达标|任务|接下约定|盖印|\d+\/\d+/);
});

test('ART29 a small album, repeated visits and no made-up guest when nobody eats',()=>{
 const s=newCB3Trial(13);
 for(let i=0;i<16;i++){
  const p=closeWith(s,i===2?[]:[served('veg_stir',{guestId:'slime_popo'})]);
  if(i===1)assert.equal(p.gift,'care');
  if(i===2)assert.equal(p.served,false);
  day(s);
 }
 const b=pledgeData(s);assert.equal(b.pages.length,12);assert.equal(b.pages[0].day,16);
 assert.ok(b.marks.care>0);assert.equal(b.tool,null);
});

test('ART29 other dishes can become favourites while a stamped dish is off the menu',()=>{
 const s=newCB3Trial(31);s.day=2;s.phase='prep';
 assert.ok(signPledge(s,'house','chicken_stew',s.menu));pledgeData(s).active.nights=1;
 closeWith(s,[served('veg_stir')]);day(s);
 assert.equal(closeWith(s,[served('veg_stir')]).gift,'house');
 assert.equal(pledgeData(s).active.nights,1);day(s);
 assert.equal(closeWith(s,[served('chicken_stew')]).gift,'house');
 assert.deepEqual(pledgeData(s).badges,['veg_stir','chicken_stew']);
 day(s);mountToken(s,'house','chicken_stew');
 assert.match(pledgeLink(s,true),/今晚停用/);
 assert.doesNotMatch(pledgeLink(s,false),/今晚停用/);
});

test('ART29 the cook-off and a shared table use the actual plated dishes in the album',()=>{
 const s=newCB3Trial(20261009);s.day=3;s.phase='service';
 const a=served('chicken_stew',{id:'a',partyId:'1'});
 const b=served('veg_stir',{id:'b',partyId:'1'});
 const judge=served('chili_meat',{id:'j',craft:{variantId:'spicy-special'}});
 s.service={judgeOrderId:'j',orders:[a,b,judge]};s.report={won:true};
 startPledgeShift(s,true,true);settlePledge(s);
 assert.equal(s.report.street.page.shared,'veg_stir');
 assert.equal(s.report.street.page.cookoff.id,'chili_meat');
 const html=pledgeNote(s.report.street,null,(id,variant)=>{assert.equal(variant,'spicy-special');return '<i>'+id+'</i>';});
 assert.match(html,/<i>chili_meat<\/i>/);assert.match(html,/爆炎厨王尝过火椒噼啪肉/);
});
