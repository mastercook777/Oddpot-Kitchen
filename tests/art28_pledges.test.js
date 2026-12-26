import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,advanceDay} from '../src/engine.js';
import {
 pledgeOpen,pledgeData,pledgeRank,pledgeRule,pledgeProgress,
 signPledge,releasePledge,mountToken,startPledgeShift,settlePledge,
 streetRecommendation,streetWelcome,streetStove
} from '../src/street_pledges.js';

function prep(){
 const s=newCB3Trial(20261009);
 Object.assign(s,{cycle:1,day:2,phase:'prep'});
 return s;
}
const reload=s=>JSON.parse(JSON.stringify(s));
const served=(recipeId,sat=100)=>({recipeId,status:'served',sat});
const accounts=s=>reload([s.inventory,s.coins,s.ledger,s.recipes,s.prep,s.reputation]);

// The business engine owns order generation and the ledger. Give the rules
// actual order fields, never a report total, then cross the normal day reset.
function shift(s,orders=[],judged=false){
 s.phase='service';
 s.service={orders,stations:{WOK:{left:6}},stationStats:{WOK:{secondsSaved:0}}};
 startPledgeShift(s,judged);
 return s.service;
}
function settle(s){
 s.phase='report';
 s.report={};
 const previous=accounts(s);
 settlePledge(s);
 assert.deepEqual(accounts(s),previous);
 return s.report.street;
}
function next(s){
 s.phase='upgrade';
 assert.ok(advanceDay(s));
 assert.equal(s.service,null);
 s.phase='prep';
}
function earn(s,k,id=s.menu[0]){
 assert.ok(signPledge(s,k,id,s.menu));
 const orders=k==='care'?Array.from({length:5},()=>served(id)):s.menu.map(x=>served(x));
 for(let i=1;i<=2;i++){
  shift(s,reload(orders));
  assert.equal(settle(s).nights,i);
  next(s);
 }
}

test('ART28: no pledge is created by an old shift, a skipped choice, day one, an old entry or Cloud Harbour',()=>{
 const legacy=prep();
 assert.equal(pledgeData(legacy),undefined);
 assert.equal(pledgeOpen(legacy),true);
 const untouched=reload(legacy.management);
 shift(legacy,[served(legacy.menu[0])]);
 assert.equal(legacy.service.street,undefined);
 assert.equal(settle(legacy),undefined);
 assert.deepEqual(legacy.management,untouched);
 for(const opts of [{day:1},{cb3Trial:false},{activeWorld:'cloud'}]){
  const s=Object.assign(prep(),opts);
  assert.equal(pledgeOpen(s),false);
  assert.equal(signPledge(s,'house',s.menu[0],s.menu),false);
  assert.equal(pledgeData(s),undefined);
 }
 const s=prep();
 earn(s,'table');assert.ok(mountToken(s,'table'));
 assert.ok(signPledge(s,'care',null,s.menu));
 const book=reload(pledgeData(s));
 s.activeWorld='cloud';
 assert.equal(releasePledge(s),false);assert.equal(mountToken(s,'table'),false);
 const v=shift(s,s.menu.map(id=>served(id)));
 assert.equal(v.street,undefined);assert.equal(settle(s),undefined);
 assert.deepEqual(pledgeData(s),book);
});

test('ART28: one signature, a real known dish, release before opening, and no changes during service',()=>{
 const s=prep(),[a,b]=s.menu;
 assert.equal(signPledge(s,'bogus',a,s.menu),false);
 assert.equal(signPledge(s,'house',b,[a]),false);
 assert.equal(signPledge(s,'house','not-learned',['not-learned']),false);
 assert.equal(pledgeData(s),undefined);
 assert.equal(mountToken(s,'house',a),false);
 assert.ok(signPledge(s,'house',a,s.menu));
 assert.equal(signPledge(s,'care',null,s.menu),false);
 assert.equal(pledgeData(s).active.id,a);
 assert.ok(releasePledge(s));assert.equal(releasePledge(s),false);
 assert.ok(signPledge(s,'table',null,s.menu));
 const v=shift(s,s.menu.map(id=>served(id)));
 assert.equal(releasePledge(s),false);
 const signed=reload(v.street);
 startPledgeShift(s,true);
 assert.deepEqual(v.street,signed);
 assert.equal(settle(s).nights,1);
 next(s);
 assert.ok(releasePledge(s));
 assert.equal(pledgeRank(pledgeData(s),'table'),0);
 assert.ok(signPledge(s,'table',null,s.menu));
 assert.equal(pledgeData(s).active.nights,0);
 assert.equal(pledgeData(s).active.start,3);
});

test('ART28: three meal rules use served dish identities and final satisfaction, never stock or rejected requests',()=>{
 const s=prep(),[a,b,c]=s.menu;
 const invalid=[{recipeId:c,status:'waiting',sat:100},{recipeId:c,status:'lost',sat:100},served(null)];
 const cases=[
  ['table',[served(a),served(a),served(b)],served(c,0),2,3],
  ['care',[served(a,75),served(b,74),served(a,75)],served(a,75),2,3],
  ['house',[served(a),served(b),served(c,64)],served(c,65),0,1]
 ];
 for(const [kind,partial,last,value,amount] of cases){
  const signed={kind,id:kind==='house'?c:null,rank:0};
  const orders=[...partial,...invalid];
  assert.deepEqual(pledgeProgress(signed,orders),{value,amount,met:false});
  assert.deepEqual(pledgeProgress(signed,[...orders,last]),{value:amount,amount,met:true});
 }
});

for(const kind of ['table','care','house']){
 test('ART28: '+kind+' counts each distinct success once across a failed night, day three, a new cycle and reloads',()=>{
  let s=prep();
  const [dish]=s.menu;
  assert.ok(signPledge(s,kind,dish,s.menu));
  for(const [day,met,nights] of [[2,true,1],[3,false,1],[4,true,2]]){
   assert.equal(pledgeData(s).active.start,2);
   const v=shift(s,s.menu.map(id=>({...served(id),status:met?'served':'waiting'})));
   assert.equal(v.street.day,day);
   assert.equal(v.street.benefit,null);
   assert.notEqual(v.street.signed,pledgeData(s).active);
   s=reload(s);
   startPledgeShift(s,false);
   const receipt=settle(s);
   assert.equal(receipt.met,met);assert.equal(receipt.nights,nights);
   assert.equal(receipt.finished,day===4);
   assert.equal(pledgeData(s).lastDay,day);
   assert.equal(pledgeRank(pledgeData(s),kind),day===4?1:0);
   const snapshot=reload(s);
   s=reload(s);settlePledge(s);settlePledge(s);
   assert.deepEqual(s,snapshot);
   next(s);
  }
  assert.equal(s.cycle,2);assert.equal(s.day,2);
  const saved=pledgeData(s);
  assert.equal(saved.active,null);
  assert.deepEqual(saved.badges,kind==='house'?[dish]:[]);
  assert.ok(signPledge(s,kind,dish,s.menu));
  assert.equal(saved.active.rank,1);assert.equal(saved.active.nights,0);
 });
}

test('ART28: only the mounted token operates, with per-order caps, saved time and judged-night protection',()=>{
 const s=prep();
 earn(s,'table');earn(s,'care');
 assert.ok(mountToken(s,'table'));
 assert.equal(mountToken(s,'house',s.menu[0]),false);
 const v=shift(s),one={};
 assert.equal(mountToken(s,'care'),false);
 assert.equal(streetWelcome(v,one),0);
 streetStove(v,'WOK',one);streetStove(v,'WOK',one);
 assert.equal(v.stations.WOK.left,4);assert.equal(one.streetStove,2);
 v.stations.WOK.left=2;
 streetStove(v,'WOK',{});
 assert.equal(v.stations.WOK.left,1);
 v.stations.WOK.left=9;
 streetStove(v,'WOK',{});
 assert.equal(v.stations.WOK.left,9);
 assert.equal(v.street.uses,2);assert.equal(v.stationStats.WOK.secondsSaved,3);
 assert.equal(settle(s).seconds,3);next(s);
 assert.ok(mountToken(s,'care'));
 const tea=shift(s),order={};
 assert.equal(streetWelcome(tea,order),5);
 assert.equal(streetWelcome(tea,order),0);
 streetStove(tea,'WOK',order);assert.equal(tea.stations.WOK.left,6);
 assert.equal(streetWelcome(tea,{}),5);assert.equal(streetWelcome(tea,{}),5);
 assert.equal(streetWelcome(tea,{}),0);
 assert.equal(settle(s).seconds,15);next(s);
 const judged=shift(s,[],true);
 assert.equal(judged.street.benefit,null);
 assert.equal(streetWelcome(judged,{}),0);
 settle(s);next(s);
 assert.ok(mountToken(s,'care'));assert.equal(pledgeData(s).tool,null);
 assert.equal(shift(s).street,undefined);
});

test('ART28: house badges collect once, recommendations need eligible stock and leave regular requests alone',()=>{
 const s=prep(),[a,b,c]=s.menu;
 earn(s,'house',a);earn(s,'house',a);earn(s,'house',b);earn(s,'house',b);
 const book=pledgeData(s);
 assert.deepEqual(book.badges,[a,b]);
 assert.equal(pledgeRank(book,'house'),3);
 assert.ok(mountToken(s,'house',a));assert.ok(mountToken(s,'house',b));
 assert.equal(mountToken(s,'house',c),false);assert.equal(book.tool.id,b);
 assert.ok(signPledge(s,'house',c,s.menu));
 const v=shift(s),choice={id:b,score:50},stock=[{id:a,score:100},choice];
 assert.equal(v.street.signed.id,c);
 assert.equal(streetRecommendation(v,{regularRequest:true},stock),null);
 assert.equal(streetRecommendation(v,{},[{id:a,score:100}]),null);
 assert.equal(streetRecommendation(v,{},[{id:b,score:49}]),null);
 assert.equal(v.street.uses,0);
 const order={};
 assert.equal(streetRecommendation(v,order,stock),choice);
 assert.equal(streetRecommendation(v,order,stock),null);
 const resumed=reload(v);
 startPledgeShift({...s,service:resumed},false);
 assert.equal(resumed.street.uses,1);
 for(let i=0;i<2;i++)assert.equal(streetRecommendation(resumed,{},stock),choice);
 assert.equal(streetRecommendation(resumed,{},stock),null);
 assert.equal(resumed.street.uses,3);
 assert.deepEqual(pledgeRule('house',3),{amount:1,sat:75});
 assert.deepEqual(pledgeRule('table',3),{amount:3,sat:72});
 assert.deepEqual(pledgeRule('care',3),{amount:5,sat:75});
});
