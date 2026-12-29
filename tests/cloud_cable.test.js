import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../src/engine.js';
import {bookCloudDiner} from '../src/cloud_diner.js';
import {pierCablePose} from '../src/restaurant_scene_v075.js';
import {stepActionField} from '../src/field_v04.js';
import {reload,start,harvest,head} from './helpers/cloud_voyage.js';

function harbor(){
 const s=e.newCB3Trial(71);
 s.chapterProgress.stars=3;
 s.chapterOne={stage:'complete',defeated:true,stable:true,day:18};
 assert.ok(e.travelPortal(s,'cloud'));
 Object.assign(s.cloudProgress.flags,{lease:true,stove:true,orders:true});
 return s;
}
function shift(prepared=true){
 const s=harbor();
 assert.ok(bookCloudDiner(s,'voyage','dock'));
 s.phase='prep';
 if(prepared)for(let i=0;i<3;i++)for(const id of s.menu)assert.ok(e.prepDish(s,id));
 s.phase='service';
 assert.ok(e.createService(s,{walkable:true}));
 assert.ok(e.setServicePaused(s,false));
 return s;
}

function rejected(s,act){
 const before=structuredClone(s);
 assert.equal(act(),false);
 assert.deepEqual(s,before);
}
function sales(s,id){
 return s.ledger.filter(l=>l.type==='sale'&&l.id==='sale-'+id);
}
test('传菜索只认已落座船单，停表、错单和旧按钮都不耗次数',()=>{
 const s=shift(),v=s.service,id=v.orders.find(o=>o.cloudCourse).id;
 assert.equal(e.portCableTarget(s),null);
 rejected(s,()=>e.ringPortCable(s,id));
 e.tick(s,3);
 assert.equal(e.portCableTarget(s).id,id);
 const wrong=[null,'unknown',v.orders.find(o=>!o.cloudCourse).id,v.orders.find(o=>o.cloudCourse&&o.id!==id).id];
 for(const key of wrong)rejected(s,()=>e.ringPortCable(s,key));
 for(const disable of [
  x=>delete x.cloudProgress.flags.orders,x=>delete x.service.cloudTicket,x=>x.service.walkable=false,
  x=>x.service.paused=true,x=>x.service.breakAt=1,x=>x.service.done=true,x=>x.phase='report',x=>x.cook={},
  x=>x.service.orders.find(o=>o.id===id).tableId=null,x=>x.service.orders.find(o=>o.id===id).status='carried'
 ]){
  const copy=structuredClone(s);
  disable(copy);
  assert.equal(e.portCableTarget(copy),null);
  rejected(copy,()=>e.ringPortCable(copy,id));
 }
 e.tick(s,10); // Let the guest collect it before the stale button is pressed.
 assert.equal(v.orders.find(o=>o.id===id).deliveryMode,'self');
 rejected(s,()=>e.ringPortCable(s,id));
 assert.equal(sales(s,id).length,1);
});

test('传菜索可在烹饪中预订，读档仍需等原菜出锅，落桌才收款',()=>{
 let s=shift(false);
 e.tick(s,3);
 const order=e.portCableTarget(s),{id,tableId}=order;
 assert.equal(order.status,'cooking');
 const {inventory,ledger,coins}=structuredClone(s);
 assert.ok(e.ringPortCable(s,id));
 assert.deepEqual(s.service.cloudCable,{orderId:id,tableId,launchedAt:null});
 assert.equal(order.status,'cooking');
 assert.deepEqual(s.inventory,inventory);
 assert.deepEqual(s.ledger,ledger);
 assert.equal(s.coins,coins);
 s=reload(s);
 assert.equal(pierCablePose(s).flying,false);
 rejected(s,()=>e.ringPortCable(s,id));
 for(let i=0;i<20&&s.service.cloudCable.launchedAt===null;i++)e.tick(s,1);
 const ready=s.service.events.find(evt=>evt.type==='plate_ready'&&evt.order===id);
 assert.ok(ready&&ready.t>3);
 assert.equal(s.service.cloudCable.launchedAt,ready.t);
 assert.equal(pierCablePose(s).flying,true);
 assert.equal(sales(s,id).length,0);
 e.tick(s,1);
 assert.equal(sales(s,id).length,1);
 assert.equal(pierCablePose(s),null);
});

test('营业中旧档可挂现成菜，途中存读档、后续船单与二次收店不多付',()=>{
 let s=shift();
 e.tick(s,3);
 delete s.service.cloudCable;
 s=reload(s);
 const {id,status,craft}=e.portCableTarget(s);
 assert.equal(status,'pickup');
 const {coins,inventory,ledger}=structuredClone(s);
 assert.ok(e.ringPortCable(s,id));
 assert.equal(s.coins,coins);
 assert.deepEqual(s.inventory,inventory);
 assert.deepEqual(s.ledger,ledger);
 s=reload(s);
 const v=s.service,order=v.orders.find(o=>o.id===id);
 assert.equal(order.deliveryMode,'cable');
 assert.equal(order.status,'flying');
 assert.equal(pierCablePose(s).u,0);
 assert.equal(pierCablePose(s,true).u,1);
 rejected(s,()=>e.ringPortCable(s,id));
 e.tick(s,1);
 assert.equal(order.status,'eating');
 assert.equal(pierCablePose(s),null);
 assert.deepEqual(sales(s,id).map(l=>l.amount),[craft.price]);
 assert.equal(s.coins,coins+craft.price);
 const next=v.orders.find(o=>o.cloudCourse&&o.id!==id);
 for(let i=0;i<60&&next.status!=='pickup';i++)e.tick(s,1);
 assert.equal(next.status,'pickup');
 assert.equal(e.portCableTarget(s),null);
 rejected(s,()=>e.ringPortCable(s,next.id));
 e.tick(s,100);
 assert.equal(v.events.filter(evt=>evt.type==='cable_reserved').length,1);
 assert.equal(v.events.filter(evt=>evt.type==='delivered'&&evt.by==='cable').length,1);
 const report=e.closeService(s),ticket=report.cloud.voyage;
 assert.ok(ticket.passed);
 assert.equal(s.cloudProgress.cableMail,true);
 assert.equal(ticket.lines.filter(l=>l.order===id&&l.ok).length,1);
 const allSales=s.ledger.filter(l=>l.type==='sale');
 assert.equal(new Set(allSales.map(l=>l.id)).size,report.served);
 assert.equal(allSales.length,report.served);
 assert.equal(sales(s,id).length,1);
 assert.deepEqual(s.ledger.filter(l=>l.type==='cloud_voyage').map(l=>l.amount),[ticket.fee]);
 assert.equal(report.revenue,allSales.reduce((sum,l)=>sum+l.amount,0)+ticket.fee);
 assert.equal(s.coins,coins+s.ledger.slice(ledger.length).reduce((sum,l)=>sum+l.amount,0));
 rejected(s,()=>e.closeService(s));
});

const chicken='cloud_rice_chicken',sour='sour_rice';
function lunch(s,id){
 const entry=e.availableBento(s).find(m=>m.recipeId===id);
 assert.ok(entry?.canPrepare);
 assert.ok(e.prepareBento(s,id,entry.variantId));
}
function sail(route,id){
 const s=harbor();
 Object.assign(s.cloudProgress.flags,{wind:true,risk:true,ruins:true});
 if(id)lunch(s,id);
 e.nextPhase(s,'field');
 assert.ok(e.selectFieldWeapon(s,'POT'));
 start(s,route);
 return s;
}
function gust(s){
 const f=s.field,{x,y}=f.pos;
 f.projectiles.push({x,y:y-.2,vx:0,vy:3,ownerX:x,ownerY:y-1,life:1,source:'gust',windSheet:true,side:1});
 stepActionField(s,0,0,.05);
}

test('云港便当在识风后开放，错配、缺粮、重复打包和开船后补做均不扣料',()=>{
 let s=harbor();
 delete s.bento;
 delete s.cloudProgress.flags.wind;
 s=reload(s);
 const local=()=>e.availableBento(s).filter(m=>[chicken,sour].includes(m.recipeId));
 assert.deepEqual(local(),[]);
 const variant=s.cbBuild.collection.find(c=>c.recipeId===chicken).variantId;
 rejected(s,()=>e.prepareBento(s,chicken,variant));
 s.cloudProgress.flags.wind=true;
 assert.deepEqual(new Set(local().map(m=>m.recipeId)),new Set([chicken,sour]));
 const other=local().find(m=>m.recipeId===sour).variantId;
 for(const key of [null,'unknown',other])rejected(s,()=>e.prepareBento(s,chicken,key));
 const empty=structuredClone(s);
 empty.inventory.cloud_rice=0;
 assert.equal(e.availableBento(empty).find(m=>m.recipeId===chicken).canPrepare,false);
 rejected(empty,()=>e.prepareBento(empty,chicken,variant));
 const {inventory,coins}=structuredClone(s);
 lunch(s,chicken);
 inventory.cloud_rice--;
 inventory.chicken--;
 assert.deepEqual(s.inventory,inventory);
 assert.equal(s.coins,coins);
 assert.equal(s.ledger.filter(l=>l.type==='consume'&&l.id.startsWith('bento-')).length,1);
 s=reload(s);
 assert.equal(s.bento.variantId,variant);
 rejected(s,()=>e.prepareBento(s,chicken,variant));
 rejected(s,()=>e.prepareBento(s,sour,other));
 const underway=sail('cloud_safe');
 rejected(underway,()=>e.prepareBento(underway,chicken,variant));
});

test('鸡香饭抵消第一道风刃，读档换岛不重置，旧便当不获得额外防护',()=>{
 let s=sail('cloud_risk',chicken);
 const hp=s.field.hp;
 gust(s);
 assert.equal(s.field.hp,hp);
 assert.equal(s.field.bento.used,true);
 assert.match(s.field.actionMessage,/便当/);
 s=reload(s);
 harvest(s);
 head(s,0);
 assert.equal(s.field.bento.used,true);
 const hp2=s.field.hp;
 gust(s);
 assert.equal(s.field.hp,hp2-1);
 const other=sail('cloud_risk');
 other.field.bento={recipeId:'chicken_stew',kind:'first_enemy_hit',used:false};
 gust(other);
 assert.equal(other.field.hp,hp-1);
 assert.equal(other.field.bento.used,false);
});

test('酸铃炒云米只提高危险航路步速，存读档仍为 5%',()=>{
 function travel(route,id){
  const s=reload(sail(route,id)),before=s.field.pos.y;
  stepActionField(s,0,-1,.05);
  assert.ok(before>s.field.pos.y);
  return before-s.field.pos.y;
 }
 for(const route of ['cloud_safe','cloud_risk']){
  const ratio=travel(route,sour)/travel(route);
  assert.ok(Math.abs(ratio-(route==='cloud_risk'?1.05:1))<1e-8);
 }
});
