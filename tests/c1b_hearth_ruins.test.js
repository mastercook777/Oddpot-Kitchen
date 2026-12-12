import test from 'node:test';
import assert from 'node:assert/strict';
import {enterField,load,newCB3Trial,portalAvailable,save,settleField} from '../src/engine.js';
import {startActionField,stepActionField,useFieldSkill} from '../src/field_v04.js';
import {fieldTilePath,hazardPhase} from '../src/field_rules_v011a.js';
import {nfStoryActive,nfStoryAdvance,nfStorySchedule,nfWanweiPages} from '../src/narrative_nf01.js';
import {HEARTH_RUINS_ROUTE,RUINS_BRIEFING,RUINS_WARDEN,interactRuins,ruinsNearby,ruinsShellClosed,ruinWardenPhase,ruinZoneHits} from '../src/hearth_ruins_c1b.js';
import {stepBossZones,stepMiniBoss} from '../src/field_bosses_v011g.js';
import {fieldTelegraphs3D} from '../src/three_y3c_fx.js';

const route=HEARTH_RUINS_ROUTE;
function qualified(seed=144){
 const s=newCB3Trial(seed);
 s.cycle=4;s.day=2;s.onboarding.enabled=false;s.chapterProgress.stars=3;
 s.nfStory={version:1,completed:[RUINS_BRIEFING],active:null};
 s.phase='field';
 return s;
}
function meet(s,key){
 const n=s.field.nodes.find(n=>n.key===key);
 assert.ok(n,key);
 s.field.pos={x:n.x,y:n.y+.25};
 return ruinsNearby(s);
}
function operate(s,key){
 assert.equal(meet(s,key)?.key,key);
 assert.ok(interactRuins(s,key),key);
 if(!s.field.action)assert.ok(startActionField(s));
}
function enter(s){
 assert.ok(enterField(s,route));
 assert.ok(startActionField(s));
}
function reachArena(s){
 enter(s);
 for(const key of ['west','east','exit','etching','exit'])operate(s,key);
 assert.equal(s.field.room,2);
}
function advance(s,seconds){
 for(let i=0;i<Math.ceil(seconds/.05);i++)stepActionField(s,0,0,.05);
}

test('the new route requires real stars and a completed briefing; old stars receive the briefing without invented history',()=>{
 const s=qualified();s.chapterProgress.stars=2;
 assert.equal(enterField(s,route),false);
 s.chapterProgress.stars=3;delete s.nfStory;
 assert.equal(enterField(s,route),false);
 for(let i=0;i<20&&!s.nfStory?.completed.includes(RUINS_BRIEFING);i++){
  const d=nfStorySchedule(s);
  assert.ok(d);
  if(d.id===RUINS_BRIEFING&&d.cursor===1){
   const restored=JSON.parse(JSON.stringify(s));
   assert.equal(nfStoryActive(restored)?.cursor,1);
  }
  assert.ok(nfStoryAdvance(s));
 }
 assert.ok(s.nfStory.completed.includes(RUINS_BRIEFING));
 assert.equal(s.nfStory.completed.includes('hearth.wanwei.investigation'),false);
 assert.equal(portalAvailable(s),false);
 s.phase='field';enter(s);
 const legacy=qualified();delete legacy.cb3Trial;assert.equal(enterField(legacy,route),false);
});

test('two independent hall routes, pulse timing and inscription gate use real field constraints',()=>{
 const s=qualified();enter(s);
 assert.equal(interactRuins(s,'west'),false);
 assert.equal(meet(s,'exit')?.ready,false);
 for(const key of ['west','east']){
  const n=s.field.nodes.find(x=>x.key===key);
  assert.ok(fieldTilePath(s.field,s.field.spawn,n).length>=9,key);
 }
 operate(s,'east');
 assert.equal(meet(s,'exit')?.ready,false);
 operate(s,'west');operate(s,'exit');
 assert.equal(s.field.room,1);
 assert.equal(meet(s,'exit')?.ready,false);
 const inscription=s.field.nodes.find(n=>n.key==='etching');
 assert.ok(fieldTilePath(s.field,s.field.spawn,inscription,{avoidHazards:true}).length);
 assert.ok(s.field.hazards.length>=8);
 const hazard=s.field.hazards[0],offset=((hazard.x+hazard.y)%2)*2.1;
 const f=s.field;f.pos={x:hazard.x+.5,y:hazard.y+.5};f.shieldCharge=false;f.shieldCooldown=999;
 f.elapsed=2.45-offset;
 assert.equal(hazardPhase(hazard,f.elapsed,f.biome).warning,true);
 stepActionField(s,0,0,.05);assert.equal(f.hp,3);
 f.elapsed=3.25-offset;
 assert.equal(hazardPhase(hazard,f.elapsed,f.biome).active,true);
 stepActionField(s,0,0,.05);assert.equal(f.hp,2);
 operate(s,'etching');operate(s,'exit');
 assert.equal(s.field.room,2);
 assert.equal(s.field.hp,2);
});

test('warden warmup, active lane and phase-two attack use the same locked geometry',()=>{
 const s=qualified();reachArena(s);
 const f=s.field,e=f.enemies[0],callbacks={blocked:()=>false,hurt:()=>{}};
 assert.equal(e.kind,RUINS_WARDEN);
 f.pos={x:6.5,y:8};
 e.cooldown=0;stepMiniBoss(f,e,0,callbacks);
 assert.equal(e.bossAttack.kind,'ruinLanes');
 const lanes=fieldTelegraphs3D(f).filter(n=>n.kind==='ruinLane');
 assert.equal(lanes.length,2);
 assert.equal(e.bossAttack.windup,1.3);
 f.pos={x:2.65,y:7};
 stepMiniBoss(f,e,1.31,callbacks);
 assert.equal(f.bossZones.length,2);
 assert.ok(f.bossZones.every(z=>!ruinZoneHits(z,f.pos)));
 let hits=0;stepBossZones(f,.05,()=>hits++);assert.equal(hits,0);
 f.pos={x:6.5,y:7};stepBossZones(f,.05,()=>hits++);assert.equal(hits,1);
 e.hp=9;e.cooldown=0;stepMiniBoss(f,e,0,callbacks);
 assert.equal(ruinWardenPhase(e),2);
 assert.equal(e.bossAttack.kind,'ruinPulses');
 assert.ok(e.bossAttack.windup<1);
 assert.equal(e.bossAttack.shapes.length,3);
});

test('real hits, alternating rods, battle recovery, repair and repeated crossings persist without duplicate rewards',()=>{
 const s=qualified();reachArena(s);
 const f=s.field,warden=f.enemies[0];
 f.pos={x:warden.x,y:warden.y+1.1};
 assert.ok(useFieldSkill(s));assert.equal(warden.hp,18);
 assert.equal(meet(s,'gate')?.ready,false);
 f.pos={x:1.15,y:10.5};advance(s,6.7);
 let left=true,windows=0,secondPhase=false;
 while(warden.hp>0&&windows<12){
  const rod=left?'left-rod':'right-rod';
  operate(s,rod);
  assert.equal(ruinsShellClosed(f,warden),false);
  assert.equal(meet(s,rod).ready,false);
  f.pos={x:warden.x,y:warden.y+1.1};
  assert.ok(useFieldSkill(s));windows++;
  secondPhase||=ruinWardenPhase(warden)===2;
  if(warden.hp>0){f.pos={x:1.15,y:10.5};advance(s,6.7);assert.ok(f.hp>0);}
  left=!left;
 }
 assert.ok(secondPhase);
 assert.equal(warden.hp,0);assert.equal(s.hearthRuins.bossDefeated,true);
 assert.equal(s.hearthRuins.stable,false);
 const stamp=s.ledger.length;
 operate(s,'gate');assert.equal(s.hearthRuins.stable,true);assert.equal(s.hearthRuins.crossed,false);
 for(let i=0;i<2;i++){operate(s,'gate');assert.equal(s.field.room,3);operate(s,'return');assert.equal(s.field.room,2);}
 assert.equal(s.hearthRuins.crossed,true);
 assert.equal(s.ledger.length,stamp);
 assert.equal(nfWanweiPages(s).filter(p=>/落脚台/.test(p.title)).length,1);
 assert.equal(portalAvailable(s),false);
 const prev=globalThis.localStorage,values=new Map();
 globalThis.localStorage={setItem:(k,v)=>values.set(k,v),getItem:k=>values.get(k)};
 try{save(s);const restored=load();assert.deepEqual(restored.hearthRuins,s.hearthRuins);assert.equal(restored.field.room,2);}finally{globalThis.localStorage=prev;}
});

test('defeat preserves stars and arena access for the next expedition',()=>{
 const s=qualified();reachArena(s);
 const f=s.field;
 f.hp=1;f.shieldCharge=false;f.shieldCooldown=999;
 f.bossZones=[{ownerId:f.enemies[0].id,x:f.pos.x,y:f.pos.y,life:.4,radius:1,source:'ruin'}];
 stepActionField(s,0,0,.05);
 assert.equal(f.reason,'faint');
 assert.equal(s.chapterProgress.stars,3);
 assert.equal(s.hearthRuins.arenaReached,true);
 assert.equal(s.hearthRuins.bossDefeated,false);
 assert.equal(settleField(s,'faint'),false);
 s.phase='field';s.field=null;
 enter(s);assert.equal(s.field.room,2);assert.equal(s.field.enemies[0].hp,18);
});
