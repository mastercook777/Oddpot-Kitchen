import test from 'node:test';
import assert from 'node:assert/strict';
import {DEV_CASES,DEV_SAVE_KEY,devConfig,devSignature,devGameUrl,devMakeState,devSavedState} from '../src/devtools_01.js';
import {CB3_TRIAL_SAVE_KEY,nfFieldCompanionAvailable,ldLifeOffer,resolveLDLife,totalBusinessDay} from '../src/engine.js';
import {nfDialogueActive,nfVisitSync,nfVisitAdvance,nfDialogueOpen,nfDialogueStep,nfCompleteCrewLife} from '../src/narrative_nf01.js';
const config=(id,other={})=>devConfig(new URLSearchParams({devCase:id,...other}));
test('DEVTOOLS01 whitelist, direct launch and isolated save key',()=>{
 assert.equal(DEV_CASES.length,39);assert.equal(new Set(DEV_CASES.map(x=>x.id)).size,39);assert.notEqual(DEV_SAVE_KEY,CB3_TRIAL_SAVE_KEY);assert.notEqual(DEV_SAVE_KEY,'oddpot-prototype-v04');
 assert.deepEqual(config('invalid',{devDay:'999',devStars:'4',devWeather:'bad'}),{id:'scene-forecast',day:2,stars:0,weather:'clear'});
 const c=config('scene-prep',{devDay:'10',devStars:'2',devWeather:'rain'}),u=new URL(devGameUrl(c,'2d'),'https://example.test/');
 assert.equal(u.searchParams.get('dev'),'1');assert.equal(u.searchParams.get('devReset'),'1');assert.equal(u.searchParams.get('render'),'2d');assert.equal(u.searchParams.get('devDay'),'10');
});
test('DEVTOOLS01 every scene is a real engine state and honors scene parameters',()=>{
 for(const e of DEV_CASES.filter(x=>x.id.startsWith('scene-')))for(const [day,stars] of [[2,0],[1,0],[3,1],[10,2],[60,3]]){
  const c=config(e.id,{devDay:String(day),devStars:String(stars),devWeather:'rain'}),s=devMakeState(c),scene=e.id.slice(6);
  assert.equal(totalBusinessDay(s),day);assert.equal(s.chapterProgress.stars,stars);assert.equal(s.ldWeatherView,'rain');assert.equal(s._oddpotDev,devSignature(c));assert.equal(s.phase,['departure','explore'].includes(scene)?'field':scene);
  if(scene==='explore')assert.ok(s.field?.action&&s.field.nodes.length);if(scene==='departure')assert.equal(s.field,null);
  if(scene==='service')assert.ok(s.service?.walkable&&s.service.paused&&s.service.orders.length);
  if(['report','upgrade'].includes(scene))assert.ok(s.report?.absoluteDay===day&&s.history.length&&s.service.reportBuilt);
 }
});
test('DEVTOOLS01 each dialogue preset is reproducible and uses one real event transaction',()=>{
 const ids=new Set();
 for(const e of DEV_CASES.filter(x=>x.group!=='scene')){
  const c=config(e.id),s=devMakeState(c),q=ldLifeOffer(s),again=devMakeState(c),d=nfDialogueActive(s,q);
  assert.ok(q,e.id);if(e.id.startsWith('visit-'))assert.equal(d,null,e.id);else{assert.ok(d,e.id);assert.equal(d.cursor,1);}assert.equal(again.seed,s.seed);assert.deepEqual(ldLifeOffer(again),q);ids.add(q.id);
  if(e.group==='guest'||e.group==='staff')assert.equal(q.actor.sprite,e.id.split('-').at(-1));
  const inv={...s.inventory};assert.equal(resolveLDLife(s,'accept',q.key),true);assert.equal(resolveLDLife(s,'accept',q.key),false);assert.equal(s.ledger.filter(x=>x.id===q.key).length,1);
  for(const [id,n] of Object.entries(q.items))assert.equal(s.inventory[id],(inv[id]||0)+n);
 }
 assert.equal(ids.size,8);
});
test('DEVTOOLS01 reload only accepts same marked preset; fresh launch never imports another save',()=>{
 const c=config('guest-family'),s=devMakeState(c),copy=JSON.parse(JSON.stringify(s));
 assert.equal(devSavedState(copy,c,false),copy);assert.equal(devSavedState(copy,c,true),null);assert.equal(devSavedState(copy,config('guest-regular'),false),null);delete copy._oddpotDev;assert.equal(devSavedState(copy,c,false),null);
});

test('NF04D.1 complete arrival presets use real pending guest, animation state and gift transaction',()=>{for(const e of DEV_CASES.filter(x=>x.id.startsWith('visit-'))){const s=devMakeState(config(e.id)),q=ldLifeOffer(s),n=s.inventory.mushroom;assert.equal(s.nfDialogue,undefined);assert.equal(q.actor.sprite,e.id.split('-').at(-1));assert.equal(nfVisitSync(s,q,{x:.5,y:.474}).stage,'arrival');assert.equal(nfVisitAdvance(s,q,1.5),'');assert.equal(s.inventory.mushroom,n);assert.equal(nfVisitAdvance(s,q,1.5),'talk');assert.ok(nfDialogueOpen(s,q));assert.ok(nfDialogueStep(s,q,true));assert.ok(nfCompleteCrewLife(s,q));assert.equal(s.inventory.mushroom,n+1);assert.equal(s.nfVisit.stage,'leave');assert.equal(nfCompleteCrewLife(s,q),false);}});

test('NF04D2 isolated departure presets use actual eligibility and selected companion state',()=>{for(const [id,raccoon,boar,selected] of [['solo',false,false,null],['raccoon',true,false,'raccoon'],['boar',false,true,'boar'],['both',true,true,null]]){const s=devMakeState(config('party-'+id));assert.equal(s.phase,'field');assert.equal(s.field,null);assert.equal(nfFieldCompanionAvailable(s,'raccoon'),raccoon);assert.equal(nfFieldCompanionAvailable(s,'boar'),boar);assert.equal(s.nfCompanionDraft,selected);}});

test('NF05A isolated Wanwei presets use existing progress and do not fabricate a prior report',()=>{for(const [id,day,stars] of [['story-appraiser',4,0],['story-oldfriend',5,1],['story-emblem',6,1],['story-archive',10,2],['story-investigation',12,3]]){const c=config(id),s=devMakeState(c);assert.equal(s._oddpotDev,devSignature(c));assert.equal(totalBusinessDay(s),day);assert.equal(s.chapterProgress.stars,stars);assert.equal(s.nfStory.wanwei,true);assert.equal(s.report,null);assert.equal(s.nfStory.active,null);}});
