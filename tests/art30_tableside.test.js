import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,createService,setServicePaused} from '../src/engine.js';
import {dinerFloor,dinerGuide,dinerBlocked,drawHearthPath,hearthGuestMark,hearthDirectionHint} from '../src/restaurant_scene_v075.js';
import {hearthGuideCopy} from '../src/hearth_diner.js';

function carrying(table=0,count=2){
 const s=newCB3Trial(20261009);
 s.phase='service';s.dining.tableCount=count;
 assert.ok(createService(s,{walkable:true}));setServicePaused(s,false);
 const v=s.service,o=v.orders[0];
 Object.assign(o,{status:'carried',recipeId:'chicken_stew',tableId:table});
 Object.assign(v.hero,{x:.33,y:.47,carryOrderId:o.id});
 return s;
}
function paint(s,flat=false,calm=false){
 const ops=[];
 const c={canvas:{width:390}};
 for(const key of ['save','translate','scale','rotate','beginPath','arc','stroke','fill','fillRect','moveTo','lineTo','closePath','fillText','restore','roundRect']){
  c[key]=(...args)=>ops.push([key,...args]);
 }
 drawHearthPath(c,s,dinerGuide(s),(x,y,h=0)=>({x:390*x,y:676*y-23*h}),s.service.time,calm,flat);
 assert.ok(!ops.some(op=>op[0]==='roundRect'),'no zone box or second label on the carrier');
 return ops;
}
test('ART30 the only far marker hangs on the real destination, including the rear tables',()=>{
 for(const count of [2,3,4])for(let i=0;i<count;i++)for(const flat of [false,true]){
  const s=carrying(i,count),g=dinerGuide(s),p=dinerFloor(s).tables[i];
  const before=structuredClone(s),ops=paint(s,flat);
  assert.deepEqual(ops.filter(o=>o[0]==='fillText').map(x=>x[1]),[String(i+1)]);
  assert.equal(ops.find(o=>o[0]==='translate')[1],Math.round(p.x*390));
  assert.equal(ops.filter(o=>o[0]==='arc').length,0,'no breadcrumb trail or persistent rings');
  assert.deepEqual(ops,paint(s,flat,true));
  assert.match(hearthGuideCopy(s,g).title,new RegExp((i+1)+' 号桌'));
  assert.doesNotMatch(hearthGuideCopy(s,g).detail,/亮框|光点/);
  assert.deepEqual(s,before);
 }
});
test('ART30 an idle chef gets one direction cue and a moving chef sees the room',()=>{
 const s=carrying(),v=s.service,h=v.hero;
 const cue=()=>hearthDirectionHint(s,dinerGuide(s));
 assert.equal(cue(),null);
 v.clockAccumulator=.8;assert.equal(cue(),null);
 v.time=1;v.clockAccumulator=0;const toward=cue();
 assert.ok(toward.y>h.y);assert.ok(!dinerBlocked(toward.x,toward.y,s));
 assert.equal(paint(s).filter(a=>a[0]==='rotate').length,1);
 h.y+=.02;v.clockAccumulator=.1;assert.equal(cue(),null);
 h.y-=.01;v.clockAccumulator=.3;assert.equal(cue(),null);
 h.y-=.02;v.clockAccumulator=.6;assert.ok(cue());
 v.paused=true;assert.deepEqual(paint(s),[]);v.paused=false;
 assert.equal(cue(),null);
 v.time=2;v.breakAt=1;assert.deepEqual(paint(s),[]);
});
test('ART30 first turn clears the counter and furniture, arrival hides the tag even before delivery completes',()=>{
 const s=carrying(1,4),v=s.service,h=v.hero;
 h.x=.76;h.y=.33;
 hearthDirectionHint(s,dinerGuide(s));v.time=1;
 const turn=hearthDirectionHint(s,dinerGuide(s));assert.ok(turn&&turn.x<h.x);
 for(let i=0;i<=20;i++)assert.equal(dinerBlocked(h.x+(turn.x-h.x)*i/20,h.y+(turn.y-h.y)*i/20,s),false);
 Object.assign(h,{x:.6,y:.76,dwellZone:'serve:'+h.carryOrderId,dwell:.23});
 const g=dinerGuide(s);
 assert.equal(g.near,true);assert.ok(g.progress>0);
 assert.equal(hearthDirectionHint(s,g),null);
 const ops=paint(s);
 assert.ok(!ops.some(x=>x[0]==='fillText'||x[0]==='rotate'));
 assert.ok(ops.some(x=>x[0]==='arc'));
 s.activeWorld='cloud';assert.deepEqual(paint(s),[]);
});

test('ART30 a delivery clears routine icons but preserves urgent warnings and feedback',()=>{
 const s=carrying(3,4),v=s.service;
 const mark=icon=>hearthGuestMark(s,{icon})?.icon;
 for(const icon of ['wait','carry','cook','plate','cutlery'])assert.equal(mark(icon),undefined);
 for(const icon of ['star','warn'])assert.equal(mark(icon),icon);
 v.hero.delivered=1;
 delete s.dining.tableCount;v.tableCount=4;
 assert.match(hearthGuideCopy(s,dinerGuide(s)).detail,/右上/);
 v.hero.carryOrderId=null;
 assert.equal(mark('plate'),'plate');assert.equal(mark('wait'),undefined);
 s.activeWorld='cloud';assert.equal(mark('wait'),'wait');
});
