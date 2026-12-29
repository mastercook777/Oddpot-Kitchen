import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,travelPortal,portalAvailable,localStars,totalBusinessDay} from '../src/engine.js';
import {HARBOR_DEPARTURE} from '../src/harbor_sample.js';
import {HARBOR_NAMES,HARBOR_TALES} from '../src/harbor_tales.js';
import {harborTurn,harborPage,harborSchedule,harborVisit,harborReplay,harborRoutes,harborGoal} from '../src/harbor_story.js';
import {harborJournal} from '../src/harbor_ui.js';
import {portAtlas} from '../src/cloud_voyage.js';
import {cloudVoyageOpen} from '../src/cloud_diner.js';

const depart=()=>JSON.parse(HARBOR_DEPARTURE);
function atBooth(first='worker'){
 const s=depart();
 assert.equal(totalBusinessDay(s),10);
 assert.ok(travelPortal(s,'cloud'));
 assert.equal(localStars(s),0);
 assert.equal(totalBusinessDay(s),1);
 assert.equal(portalAvailable(s),false);
 assert.ok(harborSchedule(s));
 assert.equal(harborPage(s).id,'lease');
 assert.ok(harborTurn(s,'skip'));
 assert.equal(portalAvailable(s),false);
 assert.ok(harborSchedule(s));
 assert.equal(harborTurn(s,first),false);
 assert.ok(harborTurn(s,'skip'));
 assert.equal(harborPage(s).last,true);
 assert.equal(harborTurn(s,'next'),false);
 assert.ok(harborTurn(s,first));
 assert.equal(harborSchedule(s),false);
 return s;
}

test('only a quiet, finished inn can cross, and an invalid destination never parks the source',()=>{
 const fresh=newCB3Trial(71);
 fresh.chapterProgress.stars=3;
 assert.equal(portalAvailable(fresh),false);
 for(const patch of [
  {encore35:true},{nfDialogue:{}},{phase:'service'},{phase:'report'},{cook:{}},
  {field:{settled:false}},{service:{reportBuilt:false}},{cbBuild:{schema:0}},
  {worlds:{cloud:{cloudProgress:{harbor:1}}}}
 ]){
  const s=Object.assign(depart(),patch),before=structuredClone(s);
  assert.equal(travelPortal(s,'cloud'),false);
  assert.deepEqual(s,before);
 }
 const s=depart();
 s.chapterOne.stable=false;
 assert.equal(portalAvailable(s),false);
});

test('two kitchens keep their own time, stock, wallet and active deck even across serialization',()=>{
 const s=atBooth('baker'),origin=depart();
 assert.deepEqual(harborRoutes(s).map(r=>r.id),['cloud_safe']);
 assert.equal(s.coins,120);
 assert.equal(s.dining.tableCount,2);
 assert.equal(s.crew.helper.hired,true);
 s.coins-=8;
 s.inventory.sky_moss--;
 const inventory=structuredClone(s.inventory),deck=structuredClone(s.cbBuild.chapters.cloud.deck);
 assert.ok(travelPortal(s,'hearth'));
 assert.equal(totalBusinessDay(s),10);
 assert.deepEqual(s.inventory,origin.inventory);
 assert.deepEqual(s.cbBuild.chapters.hearth.deck,origin.cbBuild.chapters.hearth.deck);
 assert.equal(s.coins,origin.coins);
 const saved=JSON.parse(JSON.stringify(s));
 assert.ok(travelPortal(saved,'cloud'));
 assert.equal(saved.coins,112);
 assert.deepEqual(saved.inventory,inventory);
 assert.deepEqual(saved.cbBuild.chapters.cloud.deck,deck);
 assert.equal(saved.cloudProgress.choices.first,'baker');
 assert.equal(harborSchedule(saved),false);
});

test('the journal remembers the chosen first bowl, restores the page, and never pays for rereading',()=>{
 const s=atBooth('baker');
 assert.equal(harborReplay(s,'supper'),false);
 assert.equal(harborVisit(s,'grain'),false);
 s.cloudProgress.servedLocal=1;
 assert.ok(harborSchedule(s));
 assert.ok(harborTurn(s,'next'));
 const loaded=JSON.parse(JSON.stringify(s));
 assert.ok(harborSchedule(loaded));
 assert.match(harborPage(loaded).text,/明早还送面包/);
 loaded.cloudProgress.scene.cursor=99;
 assert.ok(harborSchedule(loaded));
 assert.equal(harborPage(loaded).index,1);
 assert.ok(harborTurn(loaded,'skip'));
 loaded.cloudProgress.charts=['terrace','mill'];
 assert.ok(harborVisit(loaded,'grain'));
 assert.ok(harborTurn(loaded,'skip'));
 assert.equal(harborVisit(loaded,'grain'),false);
 const before=structuredClone(loaded);
 for(const id of ['grain','stove','tin','lease']){
  assert.ok(harborReplay(loaded,id));
  assert.equal(harborTurn(loaded,'worker'),false);
  assert.ok(harborTurn(loaded,'skip'));
  assert.deepEqual(loaded,before);
 }
});

test('the night passage, final table and two-port service have distinct invitations and afterwords',()=>{
 for(const [bowl,echo] of [['cup',/缺口/],['extra',/第八笔/]]){
  const s=atBooth(),p=s.cloudProgress;
  s.cycle=4;s.day=3;s.kitchen.steamerOwned=true;
  Object.assign(p.flags,{steam:true,orders:true,freight:true,hoist:true,sign:true,star3:true});
  p.stars=2;
  assert.equal(cloudVoyageOpen(s,'night'),false);
  p.flags.wake=true;
  assert.ok(cloudVoyageOpen(s,'night'));
  p.stars=3;
  assert.equal(cloudVoyageOpen(s,'twin'),false);
  assert.ok(harborSchedule(s));
  assert.equal(harborPage(s).id,'return');
  assert.ok(harborTurn(s,'skip'));
  assert.ok(harborSchedule(s));
  assert.ok(harborTurn(s,'skip'));
  assert.equal(harborPage(s).id,'supper');
  assert.ok(harborTurn(s,bowl));
  assert.ok(harborSchedule(s));
  assert.match(harborPage(s).text,echo);
  assert.ok(harborTurn(s,'skip'));
  assert.equal(p.completedDay,12);
  assert.match(harborGoal(s),/双港班船/);
  assert.ok(cloudVoyageOpen(s,'twin'));
  p.stamps={twin:1};
  assert.ok(harborSchedule(s));
  assert.equal(harborPage(s).id,'homecoming');
  assert.ok(harborTurn(s,'skip'));
  assert.match(harborGoal(s),/双港已通船/);
 }
});

test('all speakers, chart observations and the four optional milestones are present',()=>{
 const s=atBooth(),p=s.cloudProgress;
 p.flags.risk=true;
 for(const [id,tale] of Object.entries(HARBOR_TALES)){
  assert.ok(tale.title&&tale.lines.length>=2&&tale.after,id);
  for(const [who,line] of tale.lines)assert.ok(HARBOR_NAMES[who]&&line,id);
 }
 assert.equal(Object.keys(HARBOR_TALES).length,31);
 p.charts=portAtlas().map(n=>n.id);
 assert.equal(new Set(p.charts).size,14);
 const journal=harborJournal(s);
 assert.equal(journal.match(/data-visited="true"/g).length,14);
 assert.doesNotMatch(journal,/undefined/);
 assert.ok(harborSchedule(s));
 assert.equal(harborPage(s).id,'atlas');
 assert.ok(harborTurn(s,'skip'));
 p.flags.wake=true;p.stamps={night:1};
 assert.ok(harborSchedule(s));
 assert.equal(harborPage(s).id,'rendezvous');
 assert.ok(harborTurn(s,'skip'));
 assert.equal(harborSchedule(s),false);
});
