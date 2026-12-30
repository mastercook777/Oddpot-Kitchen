import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createService,setServicePaused,tick,portCableTarget,ringPortCable,closeService,newCB3Trial,travelPortal,nextPhase,advanceDay,totalBusinessDay,completeFieldSegment,settleField,localStars,selectFieldWeapon} from '../src/engine.js';
import {harborEvidence,harborCompare,harborSchedule,harborTurn,harborPage,harborVisit,harborErrands,harborRoutes} from '../src/harbor_story.js';
import {cloudLastFerryDay,cloudDinerBooking} from '../src/cloud_diner.js';
import {bookDinner,prepareDinner,serve,improveDinner} from './helpers/cloud_diner.js';
import {start,head,harvest,fight,stepPad,chamber,touch,reload} from './helpers/cloud_voyage.js';

// Optional local replay saves. CI runs in memory only.
function checkpoint(name,s){
 if(process.env.ODDPOT_HARBOR_PROOF!=='1')return;
 const dir='.playtest/harbor-proof/';
 mkdirSync(dir,{recursive:true});
 writeFileSync(dir+name+'.json',JSON.stringify(s));
}
function readPage(s){
 const id=s.cloudProgress.scene.id;
 checkpoint('scene-'+id,s);
 let turns=0;
 while(s.cloudProgress.scene){
  const page=harborPage(s);
  assert.ok(page.text);assert.equal(page.id,id);
  const option=page.last&&page.choice?.options[0][0];
  assert.ok(harborTurn(s,option||'next'),id);
  assert.ok(++turns<40);
 }
}
function visits(s){
 let count=0;
 while(harborSchedule(s)){
  readPage(s);
  assert.ok(++count<24);
 }
 for(const q of harborErrands(s))if(q.ready&&!q.done){
  assert.ok(harborVisit(s,q.id));readPage(s);
 }
}
function tower(s){
 start(s,'cloud_ruins');
 checkpoint('tower-landing',s);
 for(const wing of [0,2,1]){
  assert.equal(s.field.zoneId,'compass');
  stepPad(s,s.field.voyage.levers[wing]);
  for(let i=0;i<3;i++){
   checkpoint('tower-'+s.field.zoneId,s);
   chamber(s);
  }
 }
 stepPad(s,s.field.voyage.levers.find(p=>p.to==='balcony'));
 chamber(s);
 checkpoint('tower-lamp',s);
 fight(s);
 assert.ok(completeFieldSegment(s));assert.ok(s.cloudProgress.beacon);
}
function expedition(s,day){
 const p=s.cloudProgress;
 const route=p.flags.ruins&&!p.beacon?'cloud_ruins':p.flags.risk&&!p.gust?'cloud_risk':'cloud_safe';
 assert.ok(harborRoutes(s).some(r=>r.id===route));
 nextPhase(s,'field');
 assert.ok(selectFieldWeapon(s,'WOK'));
 if(route==='cloud_ruins')tower(s);
 else{
  start(s,route);
  checkpoint('day-'+day+'-landing',s);
  harvest(s);
  if(route==='cloud_risk'){
   head(s,1);harvest(s);head(s,1);harvest(s);
   checkpoint('storm-nest',s);
   fight(s);
   const core=s.field.nodes.find(n=>n.id==='gale_core');
   touch(s,core,()=>core.claimed);assert.ok(completeFieldSegment(s));assert.ok(p.gust);
  }else if(day<5){
   head(s,day%2);harvest(s);head(s,day>2?1:0);harvest(s);
   assert.ok(completeFieldSegment(s));
  }else assert.ok(settleField(s));
 }
 assert.equal(s.phase,'research');
 return route;
}

test('CB3 uninterrupted Cloud Harbor: chart, witness, compare, relight, earn the third star and see the last ferry',t=>{
 // Fixture ends the first chapter only. No second-chapter flags, money,
 // equipment, credit, stars or combat state are set by the test.
 const seed=42;
 let s=newCB3Trial(seed);
 s.chapterProgress.stars=3;
 s.chapterOne={stage:'complete',defeated:true,stable:true,day:18};
 const origin={coins:s.coins,stock:{...s.inventory},book:structuredClone(s.ledger)};
 checkpoint('hearth',s);
 assert.ok(travelPortal(s,'cloud'));
 assert.equal(localStars(s),0);
 const run=[];
 for(let day=1;day<=24;day++){
  assert.equal(totalBusinessDay(s),day);
  assert.equal(s.phase,'forecast');
  checkpoint('day-'+day,s);visits(s);
  if(s.cloudProgress.flags.traces&&!s.cloudProgress.rubbing){
   assert.ok(travelPortal(s,'hearth'));
   assert.ok(harborEvidence(s));checkpoint('compare',s);
   assert.equal(harborCompare(s,'blank'),false);assert.ok(harborCompare(s,'burnt'));
   assert.equal(harborCompare(s,'burnt'),false);
   assert.equal(s.coins,origin.coins);assert.deepEqual(s.inventory,origin.stock);
   assert.ok(travelPortal(s,'cloud'));visits(s);
  }
  checkpoint('day-'+day+'-port',s);
  bookDinner(s);
  const booking=cloudDinerBooking(s);
  const route=expedition(s,day);
  s=reload(s);assert.ok(s);assert.equal(s.phase,'research');
  prepareDinner(s);
  checkpoint('day-'+day+'-prep',s);
  const r=serve(s);
  checkpoint('day-'+day+'-report',s);
  nextPhase(s,'upgrade');visits(s);improveDinner(s);
  const p=s.cloudProgress;
  run.push({day,route,booking:booking?.id||null,served:r.served,profit:r.profit,cash:s.coins,
   stars:p.stars,charts:p.charts.length,tables:s.dining.tableCount,lights:p.relays?.length||0});
  t.diagnostic(JSON.stringify(run.at(-1)));
  if(p.flags.ending)break;
  assert.ok(advanceDay(s));
 }
 const p=s.cloudProgress;
 assert.ok(p.flags.ending);assert.ok(p.gust&&p.rubbing&&p.beacon);
 assert.equal(p.relays.length,10);assert.equal(localStars(s),3);
 assert.ok(p.completedDay>=12);assert.equal(p.completedDay,run.length);
 assert.equal(s.ledger.filter(x=>x.type==='restaurant_star').length,3);
 assert.equal(s.ledger.filter(x=>x.type==='exploration').length,run.length);
 assert.deepEqual(s.worlds.hearth.ledger,origin.book);
 checkpoint('postgame',s);checkpoint('summary',run);
 assert.ok(travelPortal(s,'hearth'));assert.equal(localStars(s),3);
 assert.ok(travelPortal(s,'cloud'));assert.equal(s.cloudProgress.completedDay,run.length);
 assert.equal(harborSchedule(s),false);
});

test('night crew return the drawing one evening early after a real sling delivery',()=>{
 const s=newCB3Trial(42);
 s.chapterProgress.stars=3;
 s.chapterOne={stage:'complete',defeated:true,stable:true,day:18};
 assert.ok(travelPortal(s,'cloud'));
 for(let day=1;day<=11;day++){
  visits(s);const p=s.cloudProgress;
  if(p.flags.traces&&!p.rubbing){
   assert.ok(travelPortal(s,'hearth'));assert.ok(harborCompare(s,'burnt'));
   assert.ok(travelPortal(s,'cloud'));visits(s);
  }
  bookDinner(s);
  if(day===11){
   const book=s.cloudProgress;
   assert.equal(cloudLastFerryDay(book),11);
   assert.equal(cloudDinerBooking(s)?.id,3);
   for(const remove of [x=>delete x.flags.knot,x=>delete x.flags.drawing,x=>delete x.stamps.night,x=>delete x.flags.log]){
    const alt=structuredClone(s);
    remove(alt.cloudProgress);
    assert.equal(cloudLastFerryDay(alt.cloudProgress),12);
    assert.equal(cloudDinerBooking(alt),null);
   }
  }
  expedition(s,day);prepareDinner(s);
  if(day===2){
   nextPhase(s,'service');assert.ok(createService(s,{walkable:true}));
   assert.ok(setServicePaused(s,false));tick(s,3);
   assert.ok(ringPortCable(s,portCableTarget(s).id));
   tick(s,120);assert.ok(closeService(s));assert.ok(s.cloudProgress.cableMail);
  }else serve(s);
  nextPhase(s,'upgrade');visits(s);improveDinner(s);
  if(day<11)assert.ok(advanceDay(s));
 }
 assert.equal(localStars(s),3);assert.equal(s.cloudProgress.completedDay,11);
 assert.equal(s.ledger.filter(x=>x.type==='restaurant_star').length,3);
});
