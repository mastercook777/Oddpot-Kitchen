import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial} from '../src/engine.js';
import {chapterFinished} from '../src/chapter_one.js';
import {RECIPES} from '../src/data.js';
import {beginFinale,encoreCopy,finaleTurn,hearthBeat,roadKit,roadSupper} from '../src/finale_rules.js';
import {riverRuinAction} from '../src/hearth_ruin.js';

function cleared(type){
 const s=newCB3Trial();
 s.phase='research';s.chapterProgress.stars=3;
 s.chapterOne={stage:'embers',defeated:true};
 s.field={weapon:{type},ruin:{version:35,room:3,defeated:true},maze:{id:'boss',flags:{sun:true,moon:true,rang:true}},ruinNotes:[1,2]};
 s.cbBuild.collection=[];
 assert.equal(beginFinale(s),'rest');
 return s;
}
for(const type of ['WOK','POT','GRILL'])test(type+' · power and cross, then cook, share and keep the diary across reloads',()=>{
 let s=cleared(type);
 const shop=()=>JSON.stringify([s.coins,s.ledger,s.inventory,s.kitchen,s.cbBuild,s.day,s.cycle,s.activeWorld]);
 const before=shop();
 function turn(op,page,timing){
  assert.equal(finaleTurn(s,op,timing),true,op);
  s=JSON.parse(JSON.stringify(s));
  assert.equal(beginFinale(s),page,op);
 }
 assert.equal(finaleTurn(s,'cook'),false);
 assert.equal(finaleTurn(s,'cross'),false);
 turn('start','answer');
 assert.ok(s.chapterOne.stable);
 assert.equal(s.chapterOne.dish35,undefined);
 turn('cross','vista');
 assert.equal(s.chapterOne.stage,'sky');
 assert.equal(finaleTurn(s,'home'),false);
 turn('look','sky');turn('reply','quip');turn('wash','wash');turn('cook','pick');
 const dish=roadKit[type].basic;
 assert.equal(roadSupper(s)[0].id,dish);
 assert.equal(RECIPES[dish].station,type);
 for(const alt of Object.keys(roadKit).filter(w=>w!==type))assert.equal(finaleTurn(s,'dish-'+roadKit[alt].basic),false);
 turn('dish-'+dish,'fire');
 turn('plate','pick');turn('dish-'+dish,'fire');
 assert.equal(finaleTurn(s,'beat',NaN),false);
 turn('beat','fire',0);
 assert.equal(s.finale35.beat,0);
 assert.equal(s.finale35.miss,1);
 for(let i=0;i<3;i++){
  const b=hearthBeat(s);
  assert.equal(b.label,roadKit[type].verbs[i]);
  turn('beat',i===2?'steam':'fire',b.center);
 }
 assert.equal(s.chapterOne.dish35,dish);
 turn('serve','gift');turn('ask','crumb');turn('home','home');turn('close','');
 assert.ok(chapterFinished(s));
 assert.equal(s.chapterOne.weapon,type);
 assert.deepEqual(s.chapterOne.notes,[1,2]);
 assert.equal(shop(),before);
});
test('No handover with missing mechanism, false weapon or a foreign recipe',()=>{
 const s=cleared('WOK');
 for(const flag of ['sun','moon','rang']){
  s.field.maze.flags[flag]=false;
  assert.equal(finaleTurn(s,'start'),false);
  s.field.maze.flags[flag]=true;
 }
 s.finale35.weapon='POT';
 assert.equal(finaleTurn(s,'start'),false);
 s.finale35.weapon='WOK';
 s.chapterProgress.thirdAppraisal={lastResult:{verdicts:[{recipeId:'chicken_stew',passed:true,sat:97},{recipeId:'mushroom_stir',passed:true,sat:79}]}};
 s.cbBuild.collection=[{recipeId:'mushroom_stir',vessel:'POT'},{recipeId:'chicken_stew',vessel:'POT'}];
 assert.deepEqual(roadSupper(s).map(x=>[x.id,x.craft.vessel,x.guest]),[['mushroom_stir','WOK','会宴招牌']]);
});
test('A loaned grill only exists on the guild replay save',()=>{
 const s=cleared('WOK');
 s.kitchen.grillOwned=false;
 s.chapterOne={stage:'complete',stable:true,defeated:true,day:10};
 delete s.finale35;
 const before=JSON.stringify(s),r=encoreCopy(s);
 assert.equal(finaleTurn(r,'chart'),true);
 assert.equal(finaleTurn(r,'take-STEAM'),false);
 assert.equal(finaleTurn(r,'take-GRILL'),true);
 assert.ok(r.loanFork37&&r.kitchen.grillOwned);
 assert.equal(r.selectedWeaponType,'GRILL');
 assert.equal(finaleTurn(r,'pack'),true);
 assert.equal(JSON.stringify(s),before);
 s.finale35={page:'chart'};
 assert.equal(finaleTurn(s,'take-GRILL'),false);
});
test('Sun station is reachable on the walking arc around the solid guardian, without a remote trigger',()=>{
 const f={maze:{id:'boss'},pos:{x:4.1,y:10.15},action:true,segmentStatus:'active',hp:3,
  enemies:[{ruinBoss:true,hp:12,kilnExposed:true,kilnShell:true}],
  ruin:{version:35,room:3,mechanism:{active:false},braziers:[{x:3.5,y:8.5,active:true},{lit:true}]}};
 assert.ok(riverRuinAction(f));
 f.pos.x=5.8;
 assert.equal(riverRuinAction(f),null);
});
