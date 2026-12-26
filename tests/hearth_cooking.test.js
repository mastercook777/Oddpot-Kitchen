import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial,newGame,stageCB3Migration,activateCB3,beginLiveResearch,dropLiveIngredient,
 placeGrillSkewer,threadGrillIngredient,performLiveAction,stepLiveResearch,finishLiveResearch,save,load} from '../src/engine.js';
import {hearthBeats,hearthCookAction,hearthCookSeconds,hearthCookPanel,hearthCookReview,hearthSteamCue} from '../src/hearth_cooking.js';
import {CB_FORMULAS} from '../src/cooking_formulas_p1.js';
import {livePanMotion} from '../src/cook_motion_v063.js';
import {hearthFoodPose,hearthUtensilPose,hearthPlatePieces,platedDishPlan,researchFrame} from '../src/three_y4b_research.js';
import {hearthFinishCue,hearthTasteAction,hearthReviewTip,hearthStockNote} from '../src/hearth_cooking.js';
import {hearthCutPose} from '../src/three_y4b_research.js';
import {recipeAvailableServings} from '../src/engine.js';

const cases={
 WOK:[['chicken','chili'],'flip','toss',8],
 POT:[['chicken','mushroom'],'gentle','reduce',10],
 GRILL:[['beef','garlic'],'smoke','brush',8],
 STEAM:[['cloud_rice','chicken'],'seal','vent',8]
};
function fixture(vessel){
 const s=vessel==='STEAM'?newGame(15742):newCB3Trial(15742);
 if(vessel==='STEAM'){
  s.activeWorld='cloud';s.cloudProgress={localCrew:true};s.menu=['cloud_rice_chicken','sour_rice','cloud_potato_rice'];
  s.recipes=Object.fromEntries(s.menu.map(id=>[id,72]));s.kitchen.steamerOwned=true;
  assert.equal(stageCB3Migration(s).status,'staged');assert.ok(activateCB3(s));s.cb3Trial=true;
 }
 s.phase='research';s.kitchen.grillOwned=true;
 const ids=cases[vessel][0];
 for(const id of ids)s.inventory[id]=5;
 assert.ok(beginLiveResearch(s,ids,vessel));
 return s;
}
function dropAll(s,lane='middle'){
 const c=s.cook;
 for(const id of c.ids)assert.ok((c.vessel==='GRILL'?threadGrillIngredient:dropLiveIngredient)(s,id));
 if(c.vessel==='GRILL')assert.ok(placeGrillSkewer(s,lane));
}
function until(s,t){
 while(s.cook&&s.cook.elapsed<t-1e-6)stepLiveResearch(s,Math.min(.1,t-s.cook.elapsed));
}

test('HL1: a fresh formal pot can read, close, reopen or skip the note, while existing pots keep their original clock',()=>{
 const s=fixture('WOK'),c=s.cook;
 assert.match(hearthCookPanel(c),/师傅说/);
 assert.ok(hearthCookAction(c));assert.match(hearthCookPanel(c),/定神/);
 assert.ok(hearthCookAction(c));assert.equal(c.hearthSpoon.enabled,false);
 dropAll(s);
 assert.equal(hearthCookAction(c),false);
 assert.doesNotMatch(hearthCookPanel(c),/data-act="hearth-spoon"/);
 assert.equal(hearthCookSeconds(c,.25),.25);
 const old=structuredClone(c);delete old.hearthSpoon;
 assert.equal(hearthCookPanel(old),'');assert.equal(hearthCookAction(old),false);assert.equal(hearthCookSeconds(old,.2),.2);
 const legacy=newGame(15742);legacy.phase='research';legacy.inventory.chicken=3;legacy.inventory.chili=3;
 assert.ok(beginLiveResearch(legacy,c.ids));assert.ok(!legacy.cook.hearthSpoon);
 assert.equal(hearthCookAction(legacy.cook),false);
});
test('HL1: the one focus window survives a genuine save/load, handles the fractional last tick and expires at the same simulated instant',()=>{
 const s=fixture('POT'),key='hearth-spoon-test';
 hearthCookAction(s.cook);dropAll(s);
 assert.ok(hearthCookAction(s.cook));assert.equal(s.cook.hearthSpoon.focusAt,0);
 assert.ok(!hearthCookAction(s.cook));
 until(s,1.05);
 const prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),m=new Map();
 try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)}});
  save(s,key);const resumed=load(key);
  assert.deepEqual(resumed.cook,{...s.cook,flame:0});assert.ok(!hearthCookAction(resumed.cook));
  // First .125 of .225 runs at .4x, remaining .1 at full speed.
  assert.ok(Math.abs(hearthCookSeconds(resumed.cook,.225)-.15)<1e-8);
  until(resumed,1.5);assert.equal(hearthCookSeconds(resumed.cook,.2),.2);
  until(resumed,19);assert.ok(!resumed.cook);assert.ok(resumed.researchReceipt);
  for(const id of cases.POT[0])assert.equal(resumed.inventory[id],4);
  assert.equal(finishLiveResearch(resumed),false);
 }finally{if(!prior)delete globalThis.localStorage;else Object.defineProperty(globalThis,'localStorage',prior);}
});
for(const [vessel,[ids,first,last,end]] of Object.entries(cases))test('HL1: '+vessel+' execution signal and recap share real events; same input gives identical quality and collection',()=>{
 const active=fixture(vessel),control=structuredClone(active);
 assert.ok(hearthCookAction(active.cook));
 for(const s of [active,control])dropAll(s);
 const snapshot=structuredClone(active.cook);
 const timings=hearthBeats(active.cook);
 assert.deepEqual(timings.map(x=>x.type),[first,last]);assert.ok(timings.every(x=>x.kind==='early'));
 const selections=timings.map((_,i)=>{
  let choice=0,peak=-1;
  for(let t=0;t<end;t+=.1){
   const b=hearthBeats(active.cook,t)[i];if(b.level>peak){peak=b.level;choice=t;}
  }
  return choice;
 });
 assert.deepEqual(active.cook,snapshot);
 assert.ok(selections[0]<selections[1]);
 for(const s of [active,control])for(const [i,t] of selections.entries()){
  until(s,t);
  assert.equal(hearthBeats(s.cook)[i].kind,'gold');
  assert.ok(performLiveAction(s,timings[i].type));
  assert.equal(hearthBeats(s.cook)[i].label,'正好');
 }
 for(const s of [active,control])until(s,end);
 const a=finishLiveResearch(active),b=finishLiveResearch(control);
 assert.ok(a.cbVerdict.baseTier>0);
 assert.deepEqual(a.cbVerdict,b.cbVerdict);assert.deepEqual(a.cbCandidate,b.cbCandidate);
 assert.ok(a.cbVerdict.internal.tech>.65);
 assert.match(hearthCookReview(a),/基础品质/);assert.equal(hearthCookReview(b),'');
 assert.equal((hearthCookReview(a).match(/正好/g)||[]).length,2);
 for(const id of ids)assert.equal(active.inventory[id],4);
 assert.equal(finishLiveResearch(active),false);
});
test('HL1: grill lane changes the timing; going too early, too late or burning stays visible',()=>{
 const edge=fixture('GRILL'),flame=fixture('GRILL');
 for(const s of [edge,flame])hearthCookAction(s.cook);
 dropAll(edge,'edge');dropAll(flame,'flame');
 assert.ok(hearthBeats(flame.cook,3)[0].level>hearthBeats(edge.cook,3)[0].level);
 assert.ok(performLiveAction(edge,'smoke'));until(edge,10);assert.equal(hearthBeats(edge.cook)[0].label,'偏早');
 assert.equal(hearthBeats(flame.cook,9)[0].kind,'late');
 until(flame,16);assert.ok(hearthBeats(flame.cook).every(b=>b.kind==='burnt'));
 assert.match(hearthCookReview(finishLiveResearch(flame)),/未成菜/);
});
test('HL1: toss arcs obey action membership and reduced motion. Cookware strokes approach from outside the pan, touch and return',()=>{
 const s=fixture('WOK');dropLiveIngredient(s,'chicken');performLiveAction(s,'toss');dropLiveIngredient(s,'chili');until(s,.44);
 const f=researchFrame(s.cook);
 assert.ok(hearthFoodPose(f,f.items[0],0).y>.7);
 assert.equal(hearthFoodPose(f,f.items[1],1).y,0);assert.equal(hearthFoodPose(f,f.items[0],0,true).y,0);
 for(const [type,action] of [['POT','gentle'],['POT','reduce'],['GRILL','brush'],['WOK','flip']]){
  const frame={type,action,reduction:.66,workbench:{z:.62,lift:0}};
  const sample=p=>hearthUtensilPose({...frame,p});
  assert.ok(sample(0).x>2&&sample(1).x>2&&Math.abs(sample(.5).x)<.75);
  assert.deepEqual(hearthUtensilPose({...frame,p:.2},true),hearthUtensilPose({...frame,p:.8},true));
 }
});
test('HL1: every valid formula allows a gold action using suggested steam loads or simultaneous drops on other vessels',()=>{
 const formulas=Object.values(CB_FORMULAS);
 assert.ok(formulas.length>=177);
 for(const {vessel,ingredientIds:ids,formulaId} of formulas){
  const c={vessel,ids,lane:'middle',actions:[],dropped:[]};
  for(const id of ids){
   const cue=hearthSteamCue(c,0);
   c.dropped.push(cue?{id:cue.id,t:cue.at}:{id,t:0});
  }
  let found=false;
  for(let t=Math.max(...c.dropped.map(d=>d.t));t<19;t+=.1){
   if(hearthBeats(c,t).some(b=>b.kind==='gold')){found=true;break;}
  }
  assert.ok(found,formulaId);
 }
});
test('HL1: 2D reduced motion keeps a single static pose per ingredient while still naming the actual action',()=>{
 const s=fixture('WOK');dropAll(s);until(s,2);performLiveAction(s,'toss');
 const pose=()=>livePanMotion(s.cook,{width:320,height:200,reducedMotion:true});
 const initial=pose();until(s,2.48);const mid=pose();
 assert.deepEqual(mid.items,initial.items);assert.equal(mid.action,'toss');assert.equal(mid.actionOpacity,1);
 assert.equal(mid.panRotation,0);assert.equal(mid.panLift,0);
});
test('HL1: the plated wok keeps its actual portions and rests the peppers on cooked chicken',()=>{
 const plan=platedDishPlan({sellable:true,vessel:'WOK',cbCandidate:{recipeId:'chili_meat',ingredientIds:['chicken','chili'],rarity:4}});
 const before=structuredClone(plan),pieces=hearthPlatePieces(plan);
 assert.deepEqual(before,plan);
 assert.deepEqual(pieces.map(p=>p.id),plan.parts.map(p=>p.id));
 assert.ok(pieces.every(p=>Math.hypot(p.x,p.z)<.8));
 for(const pepper of pieces.filter(p=>p.id==='chili')){
  assert.ok(pieces.some(p=>p.id==='chicken'&&Math.hypot(pepper.x-p.x,pepper.z-p.z)<.05&&pepper.y>p.y&&pepper.y-p.y<.20));
 }
});

test('ART26: old and skipped pots have no taste switch. Empty, incomplete and burnt pots cannot show a ready light',()=>{
 const s=fixture('WOK'),c=s.cook;
 assert.equal(hearthTasteAction(c),false);
 assert.equal(hearthFinishCue(c),null);
 hearthCookAction(c);
 assert.equal(hearthTasteAction(c),false);
 assert.equal(hearthFinishCue(c),null);
 dropLiveIngredient(s,'chicken');until(s,6.5);
 assert.equal(hearthFinishCue(c).state,'missing');
 assert.match(hearthFinishCue(c).label,/喷火椒/);
 const old=structuredClone(c);delete old.hearthSpoon;
 assert.equal(hearthFinishCue(old),null);assert.equal(hearthTasteAction(old),false);
 dropLiveIngredient(s,'chili');
 assert.equal(hearthFinishCue(c).state,'raw');until(s,14.6);
 assert.equal(hearthFinishCue(c).state,'urgent');until(s,16.5);
 assert.equal(hearthFinishCue(c).state,'burnt');
 const fail=finishLiveResearch(s);
 assert.equal(fail.cbVerdict.baseTier,0);
 assert.equal(hearthReviewTip(fail),fail.cbVerdict.tip);
});

for(const [vessel,[ids,,last,end]] of Object.entries(cases))test('ART26: '+vessel+' real contact can leave flavour unfinished. Switching changes only advice',()=>{
 const s=fixture(vessel),c=s.cook;
 hearthCookAction(c);dropAll(s);
 assert.equal(hearthFinishCue(c).state,'raw');
 until(s,end-.1);
 assert.ok(performLiveAction(s,last));
 const compare=structuredClone(s);
 const before=structuredClone(c);
 assert.equal(hearthFinishCue(c).state,'fusion');
 assert.deepEqual(c,before);
 assert.ok(hearthTasteAction(c));
 assert.equal(hearthFinishCue(c).state,'tender');
 assert.match(hearthFinishCue(c).details,/还没融透/);
 assert.equal(c.hearthSpoon.focusAt,undefined);
 assert.ok(hearthCookAction(c));
 assert.ok(hearthTasteAction(c));assert.equal(hearthCookAction(c),false);
 assert.equal(hearthFinishCue(c).state,'fusion');
 const finishNow=structuredClone(s);
 const early=finishLiveResearch(finishNow),control=finishLiveResearch(compare);
 assert.deepEqual(control.cbVerdict,early.cbVerdict);assert.deepEqual(control.cbCandidate,early.cbCandidate);
 assert.match(hearthReviewTip(early),/没来得及/);
 const delay=vessel==='GRILL'?1.15:vessel==='POT'?1.25:.85;
 until(s,end-.1+delay-.02);assert.equal(hearthFinishCue(c).state,'fusion');
 until(s,end-.1+delay+.02);assert.notEqual(hearthFinishCue(c).state,'fusion');
 const mature=finishLiveResearch(s);
 assert.ok(mature.cbVerdict.internal.tech>early.cbVerdict.internal.tech);
 assert.match(hearthCookReview(mature),/种食材各耗 1/);
 for(const id of ids)assert.equal(s.inventory[id],4);
});

test('ART26: remaining menu yields are per recipe, exclude unaffected shared stock and match actual deductions on a failed pot',()=>{
 const s=fixture('WOK'),ids=s.cook.ids;
 s.inventory.chicken=1;s.inventory.mushroom=4;
 const before=structuredClone(s);
 const note=hearthStockNote(s,ids,recipeAvailableServings);
 assert.match(note,/各耗 1/);assert.match(note,/1→0/);assert.deepEqual(before,s);
 const enough=structuredClone(s);enough.inventory.chicken=5;
 assert.doesNotMatch(hearthStockNote(enough,ids,recipeAvailableServings),/→/);
 dropLiveIngredient(s,'chicken');until(s,1.4);
 const r=finishLiveResearch(s);assert.equal(r.sellable,false);
 assert.equal(recipeAvailableServings(s,'chicken_stew'),0);
 assert.equal(s.inventory.chicken,0);assert.equal(s.inventory.chili,4);
});

test('ART26: individual cuts fold together, respect contact and keep a static reduced pose inside the cookware',()=>{
 const s=fixture('WOK');dropLiveIngredient(s,'chicken');performLiveAction(s,'toss');dropLiveIngredient(s,'chili');
 until(s,.44);
 const f=researchFrame(s.cook);
 const at=(k,i=0,frame=f)=>hearthCutPose(frame,hearthFoodPose(frame,frame.items[i],i,frame.reduced),k,8);
 assert.notEqual(at(0).pitch,at(5).pitch);
 assert.equal(at(0,1).pitch,0);assert.equal(at(0,0,{...f,reduced:true}).pitch,0);
 for(let k=0;k<8;k++){
  assert.deepEqual(at(k,0,{...f,reduced:true}),at(k,0,{...f,p:.9,t:8,reduced:true}));
  const center=hearthFoodPose(f,f.items[0],0),q=at(k);
  assert.ok(Math.hypot(center.x+q.x,center.z+q.z)<=.66501);
 }
 until(s,1.2);
 const cooked=researchFrame(s.cook);
 assert.ok(cooked.items[0].foldAge>=1);assert.equal(cooked.items[1].foldAge,0);
 for(const [vessel,[ingredientIds]] of Object.entries(cases)){
  const plan=platedDishPlan({sellable:true,vessel,cbCandidate:{recipeId:'test',ingredientIds,rarity:2}});
  const before=structuredClone(plan),parts=hearthPlatePieces(plan);
  assert.deepEqual(plan,before);assert.deepEqual(parts.map(p=>p.id),plan.parts.map(p=>p.id));
  assert.ok(parts.every(p=>Math.hypot(p.x,p.z)<1.05&&p.y>0));
 }
});

test('ART26: excellent onion beef stew gives culinary feedback with or without a spoon. Every cut reaches the broth',()=>{
 const ids=['beef','onion'],vessel='POT';
 const r={sellable:true,vessel,ids,cbVerdict:{baseTier:3,tip:null},reason:'内部说明',
  duration:8.8,actions:[{type:'gentle',t:4.7,with:ids}],events:ids.map((id,index)=>({id,index,t:0})),
  cbCandidate:{ingredientIds:ids,recipeId:'pot_beef_onion',rarity:3}};
 for(const listened of [false,true]){
  const tip=hearthReviewTip({...r,hearthSpoon:{enabled:listened}});
  assert.match(tip,/洋葱.*牛肉/);
  assert.doesNotMatch(tip,/内部说明/);
 }
 const parts=hearthPlatePieces(platedDishPlan(r));
 for(const [index,p] of parts.entries()){
  assert.ok(Math.hypot(p.x,p.z)<.85);
  const halfDepth=p.id==='beef'?.095:.042;
  assert.ok(p.y-halfDepth<.38&&p.y+halfDepth>.38);
  for(const q of parts.slice(index+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>.345);
 }
});
