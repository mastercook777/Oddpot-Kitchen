import test from 'node:test';
import assert from 'node:assert/strict';
import {
 newCB3Trial,nextPhase,enterField,completeFieldSegment,chooseFieldBranch,
 selectFieldWeapon,settleField,moveExplorer,interactExplorer,load,save,addFieldBag,
 canRetryHearthGuardian,retryHearthGuardian,dismissHearthRetry,switchWorkstation
} from '../src/engine.js';
import {nfStoryInit} from '../src/narrative_nf01.js';
import {startActionField,stepActionField,requestFieldSkill,fieldSkillState} from '../src/field_v04.js';
import {ruinRoomMap,ruinWon} from '../src/hearth_ruin.js';

const dt=.05;
function survey(){
 const s=newCB3Trial();
 nfStoryInit(s);
 nextPhase(s,'field');
 s.chapterProgress.stars=3;
 s.chapterOne={stage:'survey'};
 return s;
}
function expedition(weapon='WOK',partner=null){
 const s=survey();
 if(weapon==='GRILL'||partner==='boar')s.kitchen.grillOwned=true;
 assert.ok(selectFieldWeapon(s,weapon));
 if(partner==='boar'){s.nfStory.boarJoined=true;s.kitchen.mastery.WOK=2;}
 assert.ok(enterField(s,'ruins',partner));
 // In-flight ART34 expeditions have no version on their existing map.
 // Restore one on the first landing and use real branch and retry code.
 Object.assign(s.field,ruinRoomMap(1,null,34));
 delete s.field.ruinNotes;
 assert.ok(startActionField(s));
 assert.equal(s.field.ruin.version,undefined);
 assert.equal(s.field.weapon.type,weapon);
 return s;
}
function reload(s){
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 let snapshot=null;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  setItem:(_k,v)=>{snapshot=v;},getItem:()=>snapshot
 }});
 try{
  save(s,'art34-test');
  const resumed=load('art34-test');
  assert.ok(resumed);
  assert.equal(resumed.field.elapsed,s.field.elapsed);
  return resumed;
 }finally{
  if(old)Object.defineProperty(globalThis,'localStorage',old);
  else delete globalThis.localStorage;
 }
}
function walk(s,x,y){
 const f=s.field;
 for(let i=0;i<160;i++){
  const dx=x-f.pos.x,dy=y-f.pos.y;
  if(Math.hypot(dx,dy)<.12||f.ruin.passed)return;
  stepActionField(s,dx,dy,dt);
  assert.equal(s.phase,'field');
 }
 assert.fail('Blocked at '+JSON.stringify(f.pos));
}
function throughDoor(s,choice){
 const f=s.field;
 assert.ok(f.ruin.gate.open);
 assert.equal(completeFieldSegment(s),false);
 walk(s,5.5,2.5);
 assert.ok(f.ruin.passed);
 assert.ok(completeFieldSegment(s));
 assert.equal(completeFieldSegment(s),false);
 assert.equal(chooseFieldBranch(s,'invalid'),false);
 const id=f.choices.find(c=>c.id===choice).choiceId;
 assert.ok(chooseFieldBranch(s,id));
 assert.equal(chooseFieldBranch(s,id),false);
 assert.ok(startActionField(s));
 assert.equal(f.route,'ruins');
}
function reachEcho(s,first){
 const x=first==='sun'?2.5:8.5;
 walk(s,x,7.5);walk(s,11-x,7.5);
 throughDoor(s,first);
}
function reachKiln(s,first='sun',blessing='rest'){
 reachEcho(s,first);
 const x=first==='sun'?2.5:8.5;
 walk(s,x,7.5);walk(s,x,9.5);walk(s,11-x,9.5);walk(s,11-x,7.5);
 throughDoor(s,blessing);
 assert.equal(s.field.ruin.room,3);
 assert.equal(s.field.enemies.length,1);
 assert.ok(s.field.enemies[0].ruinBoss);
}

test('The court needs the guild survey, three stars and an active CB3 save. A gate is not a harvest node.',()=>{
 for(const change of [s=>{s.chapterProgress.stars=2;},s=>{delete s.chapterOne;},s=>{s.cb3Trial=false;},s=>{s.chapterOne.stage='embers';}]){
  const s=survey();change(s);
  assert.equal(enterField(s,'ruins'),false);
  assert.ok(!s.field);
 }
 const s=expedition();
 assert.equal(moveExplorer(s,0,-1).ok,false);
 assert.equal(interactExplorer(s).ok,false);
 walk(s,5.5,2.5);
 for(let i=0;i<30;i++)stepActionField(s,0,0,dt);
 assert.ok(!s.field.nodes.find(n=>n.key==='target').claimed);
 assert.equal(completeFieldSegment(s),false);
 assert.ok(settleField(s));
 assert.equal(s.chapterOne.stage,'survey');
 assert.equal(s.chapterProgress.stars,3);
});

test('Echo preserves its active side and remaining time across a save. The relay can be retried locally.',()=>{
 let s=expedition();
 reachEcho(s,'sun');
 walk(s,8.5,7.5);
 assert.equal(s.field.ruin.braziers[1].lit,false);
 walk(s,8.5,9.5);walk(s,2.5,9.5);walk(s,2.5,7.5);walk(s,2.5,9.5);
 const deadline=s.field.ruin.deadline;
 assert.ok(deadline>s.field.elapsed);
 s=reload(s);
 assert.equal(s.field.ruin.deadline,deadline);
 assert.ok(s.field.ruin.braziers[1].active);
 walk(s,4.5,10.5);
 for(let i=0;i<140;i++)stepActionField(s,0,0,dt);
 assert.ok(!s.field.ruin.gate.open&&!s.field.ruin.deadline);
 assert.ok(s.field.ruin.braziers[0].active);
 walk(s,2.5,7.5);walk(s,2.5,9.5);walk(s,8.5,9.5);walk(s,8.5,7.5);
 throughDoor(s,'rest');
 assert.equal(s.field.hp,3);
});

test('The guardian room cannot be claimed on entry. A defeat leaves the survey open.',()=>{
 const s=expedition('POT');reachKiln(s);
 const f=s.field;
 assert.equal(ruinWon(f),false);
 assert.equal(completeFieldSegment(s),false);
 walk(s,6.2,6.95);
 for(let i=0;i<500&&s.phase==='field';i++)stepActionField(s,0,0,dt);
 assert.equal(s.phase,'research');
 assert.equal(f.reason,'faint');
 assert.equal(s.chapterProgress.stars,3);
 assert.equal(s.chapterOne.stage,'survey');
 assert.equal(ruinWon(f),false);
});

// Use the actual joystick axes and skill cooldowns. No teleport, enemy HP
// edits or direct calls to the hit / encounter resolution functions.
function duel(s,{reloadDuringRoar=false,missFirstRoar=false}={}){
 let f=s.field,boss=f.enemies[0],last=null,x=6.2,y=6.95;
 const attacks=[];
 let frames=0,roars=0,notices=0,sheltered=false;
 while(frames++<1000&&s.phase==='field'&&!f.ruin.defeated){
  const a=boss.kilnAttack;
  if(a!==last){
   if(a){
    attacks.push(a.kind);
    if(a.kind==='roar'){
     roars++;
     if(!missFirstRoar||roars>1){x=8.5;y=7.5;}
     if(reloadDuringRoar){
      s=reload(s);f=s.field;boss=f.enemies[0];
      assert.deepEqual(boss.kilnAttack,a);
      assert.equal(boss.kilnPhase,2);
     }
    }else{
     x=a.aim.x<5.5?6.2:4.8;y=a.aim.y<6.25?6.95:5.55;
    }
   }else{x=6.2;y=6.95;}
   last=boss.kilnAttack;
  }
  if(!a&&Math.hypot(f.pos.x-boss.x,f.pos.y-boss.y)<1.25&&fieldSkillState(s)==='ready')requestFieldSkill(s);
  if(a?.kind==='roar'&&f.weapon.type!=='WOK'){
   assert.equal(fieldSkillState(s),'locked');
   assert.equal(requestFieldSkill(s),false);
  }
  const dx=x-f.pos.x,dy=y-f.pos.y,stop=Math.hypot(dx,dy)<.10;
  if(stepActionField(s,stop?0:dx,stop?0:dy,dt)==='harvest')notices++;
  if(f.ruin.hint.includes('灶火护身'))sheltered=true;
 }
 assert.ok(sheltered);
 assert.equal(roars,missFirstRoar?2:1);
 assert.equal(notices,1);
 assert.equal(boss.hp,0);
 assert.ok(ruinWon(f));
 assert.equal(f.nodes.length,1);
 assert.equal(fieldSkillState(s),'locked');
 return {s,attacks};
}
for(const weapon of ['WOK','POT','GRILL']){
 test(weapon+' clears both phases by dodging, saves at the finish and settles exactly once',()=>{
  const initial=expedition(weapon);
  reachKiln(initial,weapon==='POT'?'moon':'sun',weapon==='GRILL'?'flame':'rest');
  const result=duel(initial,{reloadDuringRoar:true});
  assert.ok(result.attacks.includes('echo')&&result.attacks.includes('cross'));
  const s=reload(result.s),f=s.field;
  assert.ok(ruinWon(f));
  const {hp,elapsed}=f;
  for(let i=0;i<400;i++)assert.equal(stepActionField(s,1,0,dt),null);
  assert.equal(f.hp,hp);
  assert.equal(f.elapsed,elapsed);
  assert.ok(weapon==='POT'?settleField(s,'retreat'):completeFieldSegment(s));
  assert.equal(s.phase,'research');
  assert.equal(s.chapterOne.stage,'embers');
  const settled=JSON.stringify(s);
  assert.equal(settleField(s),false);
  assert.equal(completeFieldSegment(s),false);
  assert.equal(JSON.stringify(s),settled);
 });
}
test('A companion and upgraded wok cannot skip shelter. Missing the first pulse still allows a recovery.',()=>{
 const s=expedition('WOK','boar');
 reachKiln(s,'moon','flame');
 assert.equal(s.field.companion.id,'boar');
 duel(s,{missFirstRoar:true});
 assert.ok(completeFieldSegment(s));
 assert.equal(s.chapterOne.stage,'embers');
});

function standInFire(s){
 walk(s,6.2,6.95);
 for(let i=0;i<500&&s.phase==='field';i++)stepActionField(s,0,0,dt);
 assert.equal(s.phase,'research');
 assert.equal(s.field.hp,0);
 assert.equal(s.field.reason,'faint');
 assert.equal(s.chapterOne.stage,'survey');
}
function defeatedAtKiln(){
 const s=expedition('POT');
 reachKiln(s,'moon','flame');
 const before=s.inventory.mushroom||0;
 // Simulate a stack and a half collected from earlier encounters. All
 // combat and receipt calculations run through the normal field actions.
 assert.equal(addFieldBag(s.field,'mushroom',5),5);
 s.field.bento={kind:'first_enemy_hit',used:false};
 standInFire(s);
 assert.equal(s.field.bento.used,true);
 assert.equal(s.inventory.mushroom,before+3);
 assert.equal(s.field.winnings.mushroom,3);
 assert.equal(canRetryHearthGuardian(s),true);
 return s;
}

test('A single local rematch keeps the real loss, spent bento and day ledger, then advances the story on a real win',()=>{
 let s=reload(defeatedAtKiln());
 const before=structuredClone({items:s.inventory,ledger:s.ledger});
 const first=s.field;
 assert.ok(retryHearthGuardian(s));
 assert.equal(s.phase,'field');
 assert.equal(s.field.ruin.room,3);
 assert.equal(s.field.ruin.choice,'flame');
 assert.equal(s.field.ruin.retried,true);
 assert.deepEqual(s.field.selectedBranches,first.selectedBranches);
 assert.deepEqual(s.field.weapon,first.weapon);
 assert.equal(s.field.bento.used,true);
 assert.deepEqual(s.field.bag,{});
 assert.equal(s.field.hp,3);
 assert.equal(s.field.enemies[0].hp,s.field.enemies[0].maxHp);
 assert.ok(startActionField(s));
 assert.equal(completeFieldSegment(s),false);
 assert.equal(chooseFieldBranch(s,'1-0'),false);
 assert.equal(retryHearthGuardian(s),false);
 s=reload(s);
 duel(s);
 assert.ok(completeFieldSegment(s));
 assert.equal(s.chapterOne.stage,'embers');
 assert.deepEqual({items:s.inventory,ledger:s.ledger},before);
 assert.deepEqual(s.field.winnings,first.winnings);
 assert.equal(canRetryHearthGuardian(s),false);
 assert.equal(settleField(s),false);
});
test('Retreat or another defeat ends the rematch, with no more lost food and no new attempt',()=>{
 for(const retreat of [false,true]){
  const s=defeatedAtKiln();
  const before=structuredClone({items:s.inventory,ledger:s.ledger});
  assert.ok(retryHearthGuardian(s));
  assert.ok(startActionField(s));
  if(retreat)assert.ok(settleField(s));else standInFire(s);
  assert.equal(s.chapterOne.stage,'survey');
  assert.equal(s.field.winnings.mushroom,3);
  assert.equal(retryHearthGuardian(s),false);
  assert.deepEqual({items:s.inventory,ledger:s.ledger},before);
 }
});
test('Only the open defeat receipt offers a rematch, never regular retirement, an expired day or a closed receipt',()=>{
 const s=defeatedAtKiln();
 for(const change of [g=>{g.day++;},g=>{g.cook={};},g=>{g.researchReceipt=true;},g=>{g.field.reason='retreat';},
  g=>{g.field.ruin.room=2;},g=>{g.phase='menu';},g=>{g.ledger=[];},g=>{g.chapterOne.stage='embers';}]){
  const g=structuredClone(s);change(g);
  assert.equal(retryHearthGuardian(g),false);
 }
 const other=structuredClone(s);
 assert.ok(switchWorkstation(other,'menu'));
 assert.ok(switchWorkstation(other,'research'));
 assert.equal(retryHearthGuardian(other),false);
 assert.ok(dismissHearthRetry(s));
 assert.equal(dismissHearthRetry(s),false);
 assert.equal(retryHearthGuardian(reload(s)),false);
});
