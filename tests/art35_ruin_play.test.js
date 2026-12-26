import test from 'node:test';
import assert from 'node:assert/strict';
import {
 newCB3Trial,nextPhase,enterField,completeFieldSegment,chooseFieldBranch,
 selectFieldWeapon,settleField,canRetryHearthGuardian,retryHearthGuardian
} from '../src/engine.js';
import {nfStoryInit} from '../src/narrative_nf01.js';
import {fieldTilePath} from '../src/field_rules_v011a.js';
import {
 startActionField,stepActionField,requestFieldSkill,ruinAction,useRuinMechanism
} from '../src/field_v04.js';
import {ruinWon,ruinRoomMap} from '../src/hearth_ruin.js';
import {encoreCopy,beginFinale,finaleTurn} from '../src/finale_rules.js';

const dt=.05;
const resume=s=>JSON.parse(JSON.stringify(s));
function depart(weapon='WOK'){
 const s=newCB3Trial();
 nfStoryInit(s);nextPhase(s,'field');
 s.chapterProgress.stars=3;s.chapterOne={stage:'survey'};
 if(weapon==='GRILL')s.kitchen.grillOwned=true;
 assert.ok(selectFieldWeapon(s,weapon));
 assert.ok(enterField(s,'ruins'));
 // Reconstruct an in-progress ART35 arrival before exercising the original controls.
 delete s.field.maze;Object.assign(s.field,ruinRoomMap(1,null,35));
 assert.ok(startActionField(s));
 assert.equal(s.field.ruin.version,35);
 assert.deepEqual(s.field.ruinNotes,[]);
 return s;
}
function toward(s,x,y){
 const dx=x-s.field.pos.x,dy=y-s.field.pos.y;
 return Math.hypot(dx,dy)<.1?stepActionField(s,0,0,dt):stepActionField(s,dx,dy,dt);
}
function walk(s,x,y){
 for(let i=0;i<160;i++){
  const f=s.field;
  if(Math.hypot(x-f.pos.x,y-f.pos.y)<.12||f.ruin.passed)return;
  toward(s,x,y);
  assert.equal(s.phase,'field');
 }
 assert.fail('blocked at '+JSON.stringify(s.field.pos));
}
function waitHere(s,frames){
 for(let i=0;i<frames;i++)stepActionField(s,0,0,dt);
}
function press(s,id){
 assert.equal(ruinAction(s.field)?.id,id);
 assert.ok(useRuinMechanism(s));
 assert.equal(useRuinMechanism(s),false);
}
function nextRoom(s,route){
 assert.ok(s.field.ruin.passed);
 assert.ok(completeFieldSegment(s));
 const c=s.field.choices.find(q=>q.id===route);
 assert.ok(chooseFieldBranch(s,c.choiceId));
 assert.ok(startActionField(s));assert.equal(s.field.ruin.version,35);
}
function takeNote(s){
 const f=s.field,k=f.ruin.keepsake;
 walk(s,k.x,k.y);
 const before=structuredClone([s.inventory,s.ledger,f.bag]);
 press(s,'note');
 assert.equal(k.found,true);
 assert.deepEqual([s.inventory,s.ledger,f.bag],before);
}
function crossValley(s,notes=false,route='dew'){
 walk(s,3.5,12.5);press(s,'ignite');walk(s,8,12.5);walk(s,8,5.5);
 if(notes){takeNote(s);walk(s,8,5.5);}
 walk(s,8,2.5);
 nextRoom(s,route);
}
function reachGuardian(s,notes=false,blessing='rest'){
 crossValley(s,notes);
 walk(s,2.5,3.5);press(s,'valve');
 walk(s,5.5,5.5);waitHere(s,110);
 assert.ok(s.field.ruin.mechanism.passable);
 walk(s,5.5,7);walk(s,11,7);
 if(notes){takeNote(s);walk(s,11,7);}
 walk(s,15.5,4.5);
 nextRoom(s,blessing);
 assert.deepEqual([s.field.worldW,s.field.worldH],[13,15]);
 assert.ok(s.field.enemies[0].ruinBoss);
}

test('ART35 | The whole river is blocked until an intentional ignition raises exactly four bridge cells',()=>{
 let s=depart();
 const f=s.field,r=f.ruin;
 assert.deepEqual([f.worldW,f.worldH],[13,18]);
 assert.equal(fieldTilePath(f,f.pos,r.gate).length,0);
 assert.equal(useRuinMechanism(s),false);
 walk(s,3.5,12.5);
 assert.equal(r.mechanism.active,false);
 const blocked=f.obstacles.length;
 press(s,'ignite');
 assert.ok(f.enemies.every(e=>e.hp===0||e.stagger?.open));
 waitHere(s,8);
 assert.equal(f.obstacles.length,blocked);
 s=resume(s);waitHere(s,10);
 assert.equal(s.field.obstacles.length,blocked-4);
 assert.ok(fieldTilePath(s.field,s.field.pos,s.field.ruin.gate).length);
 assert.equal(completeFieldSegment(s),false);
 assert.equal(useRuinMechanism(s),false);
});

test('ART35 | Pulling the sluice starts heat, only staying at the moon stove opens the channel',()=>{
 let s=depart();
 crossValley(s,false,'wedge');
 const f=s.field;
 assert.deepEqual([f.worldW,f.worldH],[18,13]);
 assert.equal(fieldTilePath(f,f.pos,f.ruin.gate).length,0);
 walk(s,5.5,5.5);
 assert.equal(useRuinMechanism(s),false);
 walk(s,2.5,3.5);press(s,'valve');
 const hp=f.hp;
 assert.equal(f.ruin.wave.windup,7);
 waitHere(s,155);
 assert.equal(f.hp,hp);
 assert.equal(f.ruin.mechanism.active,false);
 assert.equal(fieldTilePath(f,f.pos,f.ruin.gate).length,0);
 walk(s,5.5,5.5);
 const left=f.ruin.wave.warning;
 s=resume(s);
 assert.equal(s.field.ruin.wave.warning,left);
 waitHere(s,Math.ceil(left/dt)+18);
 assert.ok(s.field.ruin.braziers[0].lit);
 assert.ok(fieldTilePath(s.field,s.field.pos,s.field.ruin.gate).length);
});

// The player follows the locked strike, never writing positions, timers or HP.
function fight(s,missFirst=false){
 let f=s.field,e=f.enemies[0],last=null,x=7.2,y=7.95,roars=0,opened=false,held=false;
 for(let i=0;i<1400&&s.phase==='field'&&!f.ruin.defeated;i++){
  const a=e.kilnAttack;
  if(a!==last){
   if(a?.kind==='roar'){
    roars++;
    assert.equal(e.kilnShell,true);
    assert.equal(e.hp,e.maxHp/2);
    x=missFirst&&roars===1?3.5:9.5;y=8.5;
   }else if(a){
    x=a.aim.x<6.5?7.2:5.8;y=a.aim.y<7.25?7.95:6.55;
   }else{x=7.2;y=7.95;}
   last=a;
  }
  if(e.kilnExposed){
   if(!held){
    assert.equal(useRuinMechanism(s),false);
    assert.ok(f.ruin.braziers[1].lit);
    s=resume(s);f=s.field;e=f.enemies[0];
    walk(s,7.2,7.95);waitHere(s,40);
    assert.equal(e.hp,e.maxHp/2);
    assert.equal(completeFieldSegment(s),false);
    held=true;
   }
   x=3.5;y=8.5;
   if(ruinAction(f)){
    press(s,'break');
    assert.equal(e.kilnShell,false);
    assert.ok(e.kilnBreak>0&&e.stagger.open);
    x=7.2;y=7.95;opened=true;
   }
  }
  if(!a&&Math.hypot(f.pos.x-e.x,f.pos.y-e.y)<1.25&&f.skillCd===0)requestFieldSkill(s);
  toward(s,x,y);
 }
 assert.ok(held&&opened);
 assert.equal(roars,missFirst?2:1);
 assert.equal(e.hp,0);assert.ok(e.deathFx>1);
 assert.ok(ruinWon(f));
 waitHere(s,40);assert.equal(e.deathFx,0);
 return s;
}
for(const weapon of ['WOK','POT','GRILL']){
 test('ART35 | '+weapon+' uses the moon shield and shatters the shell at the sun stove',()=>{
  let s=depart(weapon);
  reachGuardian(s,false,weapon==='GRILL'?'flame':'rest');
  assert.equal(useRuinMechanism(s),false);
  s=fight(s,weapon==='WOK');
  assert.deepEqual(s.field.ruinNotes,[]);
  assert.ok(completeFieldSegment(s));
  assert.ok(s.chapterOne.defeated);
  assert.equal(settleField(s),false);
 });
}
test('ART35 | Optional copper fragments survive both transitions and the one real rematch, outside the food economy',()=>{
 let s=depart('POT');
 reachGuardian(s,true);
 assert.deepEqual(s.field.ruinNotes,[1,2]);
 walk(s,7.2,7.95);waitHere(s,500);
 assert.ok(canRetryHearthGuardian(s));
 const receipt=structuredClone([s.inventory,s.ledger]);
 s=resume(s);
 assert.ok(retryHearthGuardian(s));assert.ok(startActionField(s));
 assert.equal(s.field.ruin.version,35);
 assert.deepEqual(s.field.ruinNotes,[1,2]);
 s=fight(s);
 assert.ok(completeFieldSegment(s));
 assert.deepEqual(s.field.ruinNotes,[1,2]);
 assert.deepEqual([s.inventory,s.ledger],receipt);
});
test('ART35 | A completed shop that already explored today can replay, retry and finish with an independent receipt',()=>{
 const shop=depart('POT');
 assert.ok(settleField(shop,'retreat'));
 shop.chapterOne={stage:'complete',defeated:true,stable:true,day:1};
 const original=structuredClone(shop);
 let s=encoreCopy(shop);
 assert.ok(finaleTurn(s,'chart'));
 assert.ok(finaleTurn(s,'pack'));
 nextPhase(s,'field');
 assert.ok(enterField(s,'ruins'));
 // Reconstruct an in-progress ART35 arrival before exercising the original controls.
 delete s.field.maze;Object.assign(s.field,ruinRoomMap(1,null,35));
 assert.ok(startActionField(s));
 reachGuardian(s);
 assert.equal(beginFinale(s),'beast');
 assert.ok(finaleTurn(s,'fight'));
 walk(s,7.2,7.95);waitHere(s,500);
 assert.ok(retryHearthGuardian(s));assert.ok(startActionField(s));
 s=fight(s);
 assert.ok(completeFieldSegment(s));
 assert.equal(beginFinale(s),'rest');
 const receipts=s.ledger.filter(x=>x.type==='exploration');
 assert.deepEqual(receipts.map(t=>t.id),['field-1-1','field-encore35-1-1']);
 assert.deepEqual(shop,original);
});
