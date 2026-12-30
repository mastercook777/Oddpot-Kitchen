import {startPledgeShift,streetRecommendation,streetWelcome,streetStove,settlePledge} from './street_pledges.js?v=hl8';
import {cloudDinerEnabled,cloudDinerCapacity,cloudSeatPlan,cloudCourseFits,settleCloudVoyage,settleCloudReview,takeCloudBasket,repayCloudBasket} from './cloud_diner.js?v=cb3-cloud02';
import {ldWeatherId,ldWeatherActive,ldWeatherStock,ldWeatherNodes,ldWeatherFit} from './restaurant_scene_v075.js?v=cb3-cloud02';
import {identify,evaluateCBDeck,compileCBDeck} from './cb_build_rules.js?v=ld04bc';
import {cb3SafeBoundary} from './cb3_migration_a1.js?v=cb3a1';
import {createCB3Staging,cb3MigrationCurrent,discardCB3Migration} from './cb3_formal_data.js?v=cb3a2';
export {cb3MigrationCurrent,discardCB3Migration};
import {cb3MigrationPlan} from './cb3_migration_a1.js?v=cb3a1';
import {resolveCBFormula,cbFormulaIngredientsAllowed} from './cooking_formulas_p1.js?v=cb2p1';
import {judgeCooking} from './cooking_quality_r1.js?v=hl8';
import {fieldHarvestTargetSuffix} from './field_target_v012f.js?v=0.13.0-alpha.9';
import {craftedPrice} from './recipe_value_v013j.js';
import {makeSpecialEncounterPlan,previewSpecialEncounter,SPECIAL_ENCOUNTER_KINDS} from './field_encounters_v011c.js?v=art16';
import {ING,RECIPES,CUSTOMERS,FORECAST,DEFAULT_INVENTORY,SHOP_STAPLES,MARKET_ROTATION_STAPLES,CLOUD_MARKET_STAPLES} from './data.js?v=0.15.0-alpha.8';
import {LIVE_ACTIONS,WORKSHOP_ACTIONS,evaluateLiveCook,liveIngredientState,liveIngredientHeatFeedback,legacyVariant,makeLiveVariant,resolveTechnique,liveRecipeId} from './cooking_v063.js?v=cb2p1';
import {GRILL_LANES,grillPreview,evaluatePlacedGrill} from './grill_cooking_v014c.js?v=cb2p1';
import {RECIPE_PROFILES} from './recipe_profiles_v063.js?v=0.13.0-alpha.9';
import {generateBiomeMap,getFieldBiome} from './field_biomes_v081.js?v=0.13.0-alpha.9';
import {makeFieldEncounterPlan,insertPlannedFieldEncounter} from './field_encounter_plan_v011b.js?v=art16';
import {expandFieldMap} from './field_world_v011b1.js?v=hl8';
import {chapterFinished,canEnterHearthRuin,recordHearthGuardian} from './chapter_one.js?v=cb3-art37';
import {mazeRoom} from './kiln_maze.js?v=cb3-art37';
import {ruinRoomMap,ruinBranchChoices,ruinWon} from './hearth_ruin.js?v=cb3-art37';
import {newServiceHero,heroZone} from './walkable_restaurant_v07.js?v=cb3-cloud02';
import {CAMPAIGNS,CREW_GROWTH,CREW_XP_THRESHOLDS,ensureManagement,selectedCampaign,chooseCampaign,crewWage,ensureStaffProgress,setCrewDuty,crewPromotion,applyCrewPromotion,payroll,settleCrewExperience} from './restaurant_management_v012c.js?v=ld01';
export {CAMPAIGNS,CREW_GROWTH,CREW_XP_THRESHOLDS,ensureManagement,selectedCampaign,chooseCampaign,crewWage,setCrewDuty,crewPromotion};
import {naturalStarAttendance,serviceArrivalWave,serviceArrivalSecond,outdoorQueueCount,outdoorQueueExpired,queueServiceReport} from './restaurant_demand_v012e.js';
export {QUEUE_PATIENCE_SECONDS,NATURAL_STAR_GUEST_CAP,starWordOfMouthBoost,naturalStarAttendance,serviceArrivalWave,serviceArrivalSecond,queueServiceReport} from './restaurant_demand_v012e.js';
export function promoteCrew(s,role){return applyCrewPromotion(s,role,transact)}
import {ensureChapterProgress,firstStarAvailable,firstStarRequested,requestFirstStar,scoreFirstStar,FOURTH_TABLE_COST} from './restaurant_star_v012a.js';
export {ensureChapterProgress,firstStarAvailable,firstStarRequested,requestFirstStar,FOURTH_TABLE_COST};
import {ensureSecondAppraisal,secondStarAvailable,secondStarRequested,requestSecondStar,scoreSecondStar} from './restaurant_second_star_v013d.js';
export {ensureSecondAppraisal,secondStarAvailable,secondStarRequested,requestSecondStar};
import {ensureThirdAppraisal,thirdStarAvailable,thirdStarRequested,requestThirdStar,feastSeats,scoreThirdStar,FEAST_GUESTS} from './restaurant_third_star_v015.js';
export {ensureThirdAppraisal,thirdStarAvailable,thirdStarRequested,requestThirdStar};
export const PHASES=['forecast','field','research','menu','prep','service','report','upgrade'];
export const SAVE_KEY='oddpot-prototype-v04';
export const CB3_TRIAL_SAVE_KEY='oddpot-cb3-trial-v1'; // v0.2 兼容先前试玩存档
const clone=x=>structuredClone(x);
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function rand(seed){return (Math.imul(1664525,seed>>>0)+1013904223)>>>0}
export function uniqueAdd(ledger,id,type,extra={}){if(ledger.some(x=>x.id===id))return false;ledger.push({id,type,...extra});return true}
export function newGame(seed=20261009){return {version:4,seed,cycle:1,day:1,onboarding:{enabled:true,replay:false},dining:{tableCount:2},chapterProgress:{chapterId:'hearth',stars:0,requestDay:null,lastAttemptDay:null,lastScore:null},premiumMenu:null,guestRelationships:{},guestDex:{seenSegments:{},metGuests:{}},history:[],market:null,phase:'forecast',coins:120,reputation:0,inventory:{...DEFAULT_INVENTORY},recipes:{chicken_stew:76,mushroom_stir:76,veg_stir:72},learned:{},recipeVariants:{},activeVariantIds:{},tech:false,upgrade:false,crew:{helper:{hired:false,station:0,meals:0,feed:null},waiter:{hired:false,meals:0,feed:null}},staffFoodCost:0,management:{dayKey:'1-1',openingCoins:120,campaignId:'none',wageDebt:0},kitchen:{slots:[{type:'WOK',level:1},{type:'POT',level:1}],refitDay:null,freeRefitUsed:false,extraRefits:0},bagSlots:8,_bagMigrated:true,_v08Save:true,selectedWeaponSlot:0,bento:null,route:null,field:null,cook:null,menu:['chicken_stew','mushroom_stir','veg_stir'],prep:{},prepVariants:{},prepCost:0,manualCost:0,service:null,report:null,lastCook:null,researchReceipt:false,ledger:[],logs:[],result:null,step:0};}
// One active restaurant is stored at the root for legacy saves and the existing
// engine. Dormant restaurants keep their own economy and transaction IDs.
const LOCAL_CHAPTER_FIELDS=['cycle','day','dining','market','phase','coins','reputation','inventory','crew','staffFoodCost','management','kitchen','bagSlots','selectedWeaponSlot','bento','route','field','cook','menu','prep','prepVariants','prepCost','manualCost','service','report','lastCook','researchReceipt','ledger','logs','result','step','history','premiumMenu','bossCleared','encounterProgress','cloudProgress'];
export function activeWorld(s){return s.activeWorld==='cloud'?'cloud':'hearth'}
const CLOUD_LOCAL_INGREDIENTS=new Set(['cloud_rice','sky_moss','storm_egg','sour_bell','gale_core']);
const CLOUD_IMPORT_INGREDIENTS=new Set(['chicken','onion','chili','garlic','mushroom','beef','potato']);
const CLOUD_PANTRY=new Set([...CLOUD_LOCAL_INGREDIENTS,...CLOUD_IMPORT_INGREDIENTS]);
export function recipeCookware(recipe){return recipe?.method==='steam'?'STEAM':recipe?.station}
export function cookwareOwned(s,recipe){const type=recipeCookware(recipe),k=ensureKitchen(s);return type==='STEAM'?k.steamerOwned:type==='GRILL'?k.grillOwned:!!type}
export function chapterRecipeAvailable(s,id){
 const r=RECIPES[id];if(!r)return false;
 return activeWorld(s)==='cloud'?r.ids.some(x=>CLOUD_LOCAL_INGREDIENTS.has(x))&&r.ids.every(x=>CLOUD_PANTRY.has(x)):!r.ids.some(x=>CLOUD_LOCAL_INGREDIENTS.has(x));
}
// v0.15-F: the atlas must never promise a research shortcut that the
// real live-cooking engine would reject (region, station, inventory, phase).
export function recipeAtlasRegion(id){
 const r=RECIPES[id];return r&&r.ids.some(x=>CLOUD_LOCAL_INGREDIENTS.has(x))?'cloud':'hearth';
}
export function recipeResearchAccess(s,id){
 const r=RECIPES[id];if(!r)return {ready:false,reason:'未收录的料理',region:null};
 const region=recipeAtlasRegion(id),type=recipeCookware(r);
 if(!chapterRecipeAvailable(s,id))return {ready:false,region,type,reason:region==='cloud'?'仅云港地区可研发':'仅边境地区可研发'};
 if(!cookwareOwned(s,r))return {ready:false,region,type,reason:'尚未购入'+({STEAM:'云汽蒸笼',GRILL:'烤架'}[type]||'对应厨具')};
 const reserved=premiumReserved(s),needed=countIds(r.ids);
 const missing=Object.entries(needed).filter(([item,n])=>(s.inventory?.[item]||0)-(reserved[item]||0)<n)
  .map(([item,n])=>ING[item].name+' ×'+Math.max(1,n-Math.max(0,(s.inventory?.[item]||0)-(reserved[item]||0))));
 if(missing.length)return {ready:false,region,type,reason:'缺少 '+missing.join('、')};
 if(s.phase!=='research')return {ready:false,region,type,reason:'请在料理研发阶段使用'};
 if(s.cook)return {ready:false,region,type,reason:'当前料理完成后再研发'};
 return {ready:true,region,type,reason:'可立即研发'};
}
export function crewRoleName(s,role){return activeWorld(s)==='cloud'?({helper:'阿岚',waiter:'小羽',helper2:'小栖',waiter2:'小澜'}[role]||CREW_ROLES[role]?.name):ldCrewProfile(s,role)?.name||CREW_ROLES[role]?.name}
// v0.15-H: a Hearth commission delivers EIGHT ordinary border ingredients.
// Cloud-native products must still come from local exploration/market; importing
// makes curated cross-world dishes, not old-world recipes, available.
export const FERRY_SUPPLY_PACKS=Object.freeze({
 spice:{name:'边境香辛箱',desc:'火椒云谷饭与蒜香雷羽蒸蛋',items:{chili:4,garlic:2,onion:2}},
 forest:{name:'林地菌香箱',desc:'浮苔菌香浓汤及云港鸡香料理',items:{mushroom:4,chicken:2,onion:2}},
 hunt:{name:'荒野野味箱',desc:'酸铃炙牛与云米薯煲',items:{beef:4,potato:2,chicken:2}}
});
// v0.15-J: a Harbor-side shipping contract transfers only goods already in
// the dormant Hearth warehouse. It never simulates unattended sales or gathering.
export const MANAGED_FREIGHT_FOCUS=Object.freeze({
 spice:{name:'香辛航线',items:{chili:3,garlic:2,onion:1}},
 forest:{name:'菌香航线',items:{mushroom:3,chicken:2,onion:1}},
 hunt:{name:'野味航线',items:{beef:3,potato:2,chicken:1}}
});
export const MANAGED_FREIGHT_FEE=10;
export const MANAGED_FREIGHT_DAYS=2;
function managedFreightState(s){
 s.managedFreight??={enabled:false,focus:'forest',days:0,seq:0,pending:null,lastClosedKey:null};
 return s.managedFreight;
}
function hearthForFreight(s){return activeWorld(s)==='cloud'?s.worlds?.hearth:null}
function hasHearthKeeper(hearth){return !!['helper','waiter','helper2'].find(role=>hearth?.crew?.[role]?.hired)}
export function managedFreightStatus(s){
 const f=managedFreightState(s),old=hearthForFreight(s);
 const unlocked=!cloudDinerEnabled(s)||s.cloudProgress.flags?.freight;
 const canConfigure=!!unlocked&&activeWorld(s)==='cloud'&&!!old&&hasHearthKeeper(old)&&
  ['forecast','field','research','menu','prep','upgrade'].includes(s.phase)&&(!s.field||s.field.settled);
 const open=!!unlocked&&activeWorld(s)==='cloud'&&['forecast','field','research','menu','prep'].includes(s.phase)&&(!s.field||s.field.settled);
 return {enabled:!!f.enabled,focus:f.focus,days:Math.min(MANAGED_FREIGHT_DAYS,f.days||0),
  pending:f.pending?clone(f.pending):null,canConfigure,canClaim:open&&!!f.pending,
  keeper:hasHearthKeeper(old),oldCoins:old?.coins||0,
  preview:Object.fromEntries(Object.entries(MANAGED_FREIGHT_FOCUS[f.focus]?.items||{}).map(([id,max])=>[id,Math.min(max,old?.inventory?.[id]||0)])),
  remainingDays:Math.max(0,MANAGED_FREIGHT_DAYS-(f.days||0)),fee:MANAGED_FREIGHT_FEE};
}
export function configureManagedFreight(s,focus){
 if(!Object.hasOwn(MANAGED_FREIGHT_FOCUS,focus)&&focus!=='off')return false;
 if(!managedFreightStatus(s).canConfigure)return false;
 const f=managedFreightState(s);
 if(focus==='off'){
  if(!f.enabled)return false;f.enabled=false;f.days=0;return true;
 }
 // Changing preference never rerolls a cargo already shipped.
 f.focus=focus;f.enabled=true;return true;
}
function advanceManagedFreightOnCloudClose(s){
 if(activeWorld(s)!=='cloud')return null;
 const f=managedFreightState(s),dayKey=kitchenDayKey(s);
 if(f.lastClosedKey===dayKey||!f.enabled)return null;
 f.lastClosedKey=dayKey;
 if(f.pending)return null; // one unclaimed shipment at most, no retroactive piles
 f.days=Math.min(MANAGED_FREIGHT_DAYS,(f.days||0)+1);
 if(f.days<MANAGED_FREIGHT_DAYS)return null;
 const old=hearthForFreight(s),plan=MANAGED_FREIGHT_FOCUS[f.focus];
 if(!old||!hasHearthKeeper(old)||!plan||old.coins<MANAGED_FREIGHT_FEE||!Array.isArray(old.ledger))return null;
 const items=Object.fromEntries(Object.entries(plan.items)
  .map(([id,max])=>[id,Math.min(max,Math.max(0,Math.floor(old.inventory?.[id]||0)))])
  .filter(([,n])=>n>0));
 const total=Object.values(items).reduce((n,x)=>n+x,0);
 if(!total)return null; // retain two completed nights; try later without fake stock
 const seq=(f.seq||0)+1,id='managed-export-out-'+seq;
 if(old.ledger.some(x=>x.id===id))return null;
 // All checks precede every mutation; both chapters live in this one save.
 for(const [ing,n] of Object.entries(items))old.inventory[ing]-=n;
 old.coins-=MANAGED_FREIGHT_FEE;
 old.ledger.push({id,type:'managed_export_out',items:Object.fromEntries(Object.entries(items).map(([ing,n])=>[ing,-n])),
  amount:-MANAGED_FREIGHT_FEE,focus:f.focus,day:old.day,cycle:old.cycle,cloudDay:dayKey});
 f.seq=seq;f.days=0;f.pending={seq,focus:f.focus,items,total,cloudDay:dayKey,fee:MANAGED_FREIGHT_FEE};
 return clone(f.pending);
}
export function claimManagedFreight(s){
 const status=managedFreightStatus(s),f=managedFreightState(s),box=f.pending;
 if(!status.canClaim||!box||!Object.hasOwn(MANAGED_FREIGHT_FOCUS,box.focus))return false;
 const id='managed-export-in-'+box.seq;
 if(s.ledger.some(x=>x.id===id)){f.pending=null;return false} // stale save, never double-receive
 if(!box.items||!Object.entries(box.items).length||!Object.entries(box.items).every(([ing,n])=>MANAGED_FREIGHT_FOCUS[box.focus]?.items?.[ing]>=n&&
  Number.isInteger(n)&&n>0))return false;
 if(!transact(s,id,'managed_export_in',{...box.items},0))return false;
 f.pending=null;
 return true;
}

export function ferrySupplyAvailable(s){
 if(cloudDinerEnabled(s)&&!s.cloudProgress.flags?.freight)return false;
 return activeWorld(s)==='cloud'&&['forecast','field','research','menu','prep'].includes(s.phase)&&
  (!s.field||s.field.settled)&&(s.ferryCredits||0)>=1&&
  !s.ledger?.some(x=>x.id===`ferry-supply-${s.cycle}-${s.day}`);
}
export function redeemFerrySupply(s,packId='spice'){
 if(!Object.hasOwn(FERRY_SUPPLY_PACKS,packId)||!ferrySupplyAvailable(s))return false;
 const pack=FERRY_SUPPLY_PACKS[packId],id=`ferry-supply-${s.cycle}-${s.day}`;
 // The only purchase/stock mutation uses the existing unique Cloud ledger;
 // no ticket is removed until the stock transaction succeeds.
 if(!transact(s,id,'ferry_supply',{...pack.items},0))return false;
 s.ledger.find(x=>x.id===id).packId=packId;
 s.ferryCredits--;return true;
}
function settleCloudRoster(s){
 if(activeWorld(s)!=='cloud'||s.cloudProgress?.localCrew)return;
 s.cloudProgress??={explored:false,servedLocal:0};s.crew??={};s.crew.helper??={};
 // Early portal saves copied a Hearth hire into the Cloud roster. Keep
 // experience earned by the local helper, but remove unpurchased copied staff.
 for(const role of ['waiter','helper2'])if(s.crew[role]?.hired&&!s.ledger?.some(x=>x.id===`crew-hire-${role}`)&&!s.ledger?.some(x=>x.id==='third-kitchen-crew-bundle'&&role==='helper2')){
  s.crew[role]={hired:false,meals:0,feed:null};
 }
 s.crew.helper.hired=true;s.crew.helper.onDuty=true;s.crew.helper.station=0;
 s.cloudProgress.localCrew=true;
 const valid=Object.keys(s.recipes||{}).filter(id=>chapterRecipeAvailable(s,id));
 s.menu=(s.menu||[]).slice(0,3).map(id=>chapterRecipeAvailable(s,id)&&s.recipes[id]?id:valid[0]||'');
 while(s.menu.length<3)s.menu.push(valid[0]||'');
 s.premiumMenu=null;
 if(s.phase==='prep'&&!canMenu(s))s.phase='research';
}
export function localStars(s){return activeWorld(s)==='cloud'?(s.cloudProgress?.stars||0):(s.chapterProgress?.stars||0)}
// A CB3 transit saves both counters at their own safe checkpoint. The old
// portal used chapter stars alone, before there was a playable crossing.
const HARBOR_LOCAL=[...LOCAL_CHAPTER_FIELDS,'selectedWeaponType','guestRelationships','onboarding','prepReachedDay','nfVisit','nfDialogue','ldLifePending','ldCrew','nfStory','ldWeather','dayPlan','servicePlan'];
export function portalAvailable(s){
 if(s.cb3Trial){
  if(s.encore35||s.finale35?.page||s.nfStory?.active||s.nfDialogue||s.cloudProgress?.scene||s.cook||s.service&&!s.service.reportBuilt||s.field&&!s.field.settled)return false;
  const atPort=activeWorld(s)==='cloud';
  if(atPort?!(s.cloudProgress?.harbor===1&&s.worlds?.hearth&&s.cloudProgress.flags?.stove):!chapterFinished(s))return false;
  return ['forecast','upgrade'].includes(s.phase)||(!atPort&&s.phase==='research'&&s.field?.settled&&!s.researchReceipt);
 }
 return (s.chapterProgress?.stars||0)>=3&&['forecast','upgrade'].includes(s.phase)&&(!s.field||s.field.settled)&&(!s.service||s.service.reportBuilt)}
export function travelPortal(s,destination,selection={}){
 if(!['hearth','cloud'].includes(destination)||!portalAvailable(s)||destination===activeWorld(s))return false;
 if(s.cb3Trial){
  // Validate deck migration on an isolated draft, before changing either save.
  const draft=clone(s);
  if(!transferRestaurant(draft,destination,selection))return false;
  Object.assign(s,draft);
  return true;
 }
 return transferRestaurant(s,destination,selection);
}
function transferRestaurant(s,destination,selection){
 s.worlds??={};
 const fields=s.cb3Trial?HARBOR_LOCAL:LOCAL_CHAPTER_FIELDS;
 const source=activeWorld(s);
 ensureCrew(s);
 s.worlds[source]=Object.fromEntries(fields.map(key=>[key,clone(s[key])]));
 if(!s.worlds.cloud&&destination==='cloud'){
  const fresh=newGame((s.seed^0x51ad)>>>0);
  fresh.inventory={chicken:6,onion:4,cloud_rice:4,sky_moss:4,storm_egg:1};
  fresh.coins=120;fresh.dining={tableCount:2};
  fresh.cloudProgress={explored:false,servedLocal:0,localCrew:true};
  const tool=['WOK','POT','GRILL'].includes(selection.tool)?selection.tool:['WOK','POT','GRILL'].find(type=>(s.kitchen?.mastery?.[type]||1)>1)||'WOK';
  const inherited=Math.max(1,Math.min(2,s.kitchen?.mastery?.[tool]||1));
  if(tool==='GRILL'&&s.kitchen?.grillOwned)fresh.kitchen.grillOwned=true;
  fresh.kitchen.mastery={WOK:1,POT:1,GRILL:1,[tool]:inherited};
  fresh.kitchen.slots=[{type:'WOK',level:fresh.kitchen.mastery.WOK},{type:'POT',level:fresh.kitchen.mastery.POT}];
  const role=['helper','waiter','helper2'].includes(selection.crew)&&s.crew?.[selection.crew]?.hired?selection.crew:['helper','waiter','helper2'].find(candidate=>s.crew?.[candidate]?.hired);
  fresh.crew.helper={hired:true,onDuty:true,station:0,meals:0,feed:null,xp:0,level:1};
  fresh.menu=['','',''];
  if(s.cb3Trial){
   fresh.cloudProgress={...fresh.cloudProgress,harbor:1,stars:0,tier:1,flags:{},charts:[],keepsakes:[],visits:[],choices:{}};
   fresh.inventory={chicken:6,onion:6,cloud_rice:6,sky_moss:4,storm_egg:3,sour_bell:3};
   fresh.onboarding={enabled:false};
   fresh.menu=['cloud_rice_chicken','moss_soup','sour_rice'];
   for(const id of fresh.menu)s.recipes[id]=Math.max(72,s.recipes[id]||0);
  }
  s.worlds.cloud=Object.fromEntries(fields.map(key=>[key,clone(fresh[key])]));
  s.portalCarry={tool,mentor:s.crew?.[role]?.hired?role:null};
 }
 const target=s.worlds[destination];if(!target)return false;
 if(s.cb3Trial){
  if(!target.inventory||!target.kitchen||!target.crew||!Array.isArray(target.menu)||!Number.isFinite(target.coins))return false;
  if(destination==='cloud'){
   const p=target.cloudProgress;
   if(p?.harbor!==1||!p.flags||!p.choices||![p.visits,p.keepsakes,p.charts].every(Array.isArray))return false;
  }
 }
 for(const key of fields)s[key]=clone(target[key]);
 s.activeWorld=destination;
 settleCloudRoster(s);
 ensureKitchen(s);ensureCrew(s);ensureManagement(s);
 if(s.cb3Trial&&destination==='cloud'&&!formalCBChapter(s)){
  if(!activateCB3(s,true)||!canMenu(s))return false;
  // The three watch recipes come from the old booth. Record them once,
  // without crediting a research roll or collecting a fresh batch.
  const b=s.cbBuild;
  for(const id of formalCBChapter(s).deck){
   const v=b.collection.find(x=>x.variantId===id);
   if(!v)continue;
   if(!b.discoveredRecipes.includes(v.recipeId))b.discoveredRecipes.push(v.recipeId);
   if(!b.discoveredFormulas.includes(v.formulaId))b.discoveredFormulas.push(v.formulaId);
  }
 }
 return true;
}
// Kitchen station IDs remain WOK/POT for compatibility with 0.4 saves,
// but now denote PHYSICAL positions (left/right), not stove types.
// Room size and market stock are persistent economic state, not scene-only buffs.
// v0.10: one secret daily dish, two real servings at most, no phantom sales.
// Guest IDs refer to recurring people rather than giving every visitor a name.
export const PREMIUM_MAX_SERVINGS=2;
export const PREMIUM_PRICE_FACTOR=1.7;
export const REGULAR_GUESTS=Object.freeze({
 adventurer:{id:'miner_boro',name:'伯罗',segment:'adventurer'},
 family:{id:'mushroom_ami',name:'阿米',segment:'family'},
 regular:{id:'slime_popo',name:'啵啵',segment:'regular'}
});
// LD03A uses the existing named guests and actual unique meal transaction.
const LD_REQUEST_VOICES={
 miner_boro:{title:'矿工的回信',letter:'今天又要进矿道。上次那份料理让我念念不忘，收工后想再吃一份。',arrival:'老板，我又来吃老样子啦！',thanks:'还是那个味儿！今晚挖矿都有劲了。'},
 mushroom_ami:{title:'菌帽家的来信',letter:'小菌帽们还记得上次的味道，今晚回林子前想再尝一份。',arrival:'小菌帽们还惦记那道菜呢。',thanks:'孩子们一定会记住这个味道。'},
 slime_popo:{title:'啵啵的小纸条',letter:'咕噜！上回吃得好开心，今天能不能再来一份呀？',arrival:'咕噜！还记得我的老样子吗？',thanks:'咕噜！果然还是最好吃的老样子！'}
};
// LD03B: locally sourced gifts and two-stage personal wishes. No cross-world knowledge.
const LD_WISH_STORIES={
 miner_boro:{tags:['肉','饱腹'],title:'矿道里的午饭',letter:'祖父以前总说，收工得吃点扎实的东西。能不能做一道有肉又管饱的菜？我想试着找回那种味道。',arrival:'今天想吃有肉又管饱的！',thanks:'真像祖父说的那顿饭。',common:'chili',rare:'tide_sour_pulp'},
 mushroom_ami:{tags:['温和','菌香'],title:'小菌帽的家宴',letter:'孩子们想学做家里那种温和的菌香料理。老板，今天能不能让我们尝尝你的做法？',arrival:'孩子们想尝温和的菌香菜！',thanks:'下次我也试着做给孩子们。',common:'mushroom',rare:'starlit_nectar'},
 slime_popo:{tags:['清爽','菌香'],title:'啵啵的野餐',letter:'咕噜！想带朋友去林边野餐，先来尝尝又清爽又有菌香的菜吧！',arrival:'咕噜！清爽的菌香菜！',thanks:'咕噜！野餐有灵感啦！',common:'potato',rare:'starlit_nectar'}
};
export function ldWishMatches(q,recipeId,craft){
 if(!q||!RECIPES[recipeId])return false;
 if(q.kind!=='flavor')return q.recipeId===recipeId;
 const tags=craft?.recipeTags||RECIPES[recipeId].tags||[];
 return Array.isArray(q.tags)&&q.tags.length>0&&q.tags.every(t=>tags.includes(t));
}
export function ldGiftDecision(s,q,rel,sat){
 const story=LD_WISH_STORIES[q?.guestId];
 if(!story||!q?.wishVersion||!Number.isFinite(sat)||sat<80)return null;
 const stage=rel.wishStage||0;
 if(q.storyStage===1&&stage===0)return {ingredientId:story.common,count:2};
 if(q.storyStage===2&&stage===1)return {ingredientId:story.rare,count:1};
 if(q.storyStage!==0||stage<2)return null;
 const hash=[...q.id+'|gift'].reduce((h,c)=>rand((h^c.charCodeAt(0))>>>0),s.seed>>>0);
 return (rel.giftMisses||0)>=3||rand(hash)/4294967296<(sat>=90?.5:.3)?{ingredientId:story.common,count:1}:null;
}
export function ldMemoryEnabled(s){return !!s?.cb3Trial&&activeWorld(s)==='hearth'&&!!formalCBChapter(s);}
export function ldDailyRequest(s,naturalGuests){
 if(!ldMemoryEnabled(s)||firstChallenge(s))return null;
 const day=totalBusinessDay(s),key=kitchenDayKey(s),stars=s.chapterProgress?.stars||0;
 // The request must stay excluded across forecast, menu, prep and service, not just the UI phases where an appraisal can be booked.
 const appraisal=stars===0&&day>=4&&s.chapterProgress?.requestDay===key||stars===1&&day>=7&&(s.dining?.tableCount||2)>=4&&ensureSecondAppraisal(s).requestDay===key||stars===2&&ensureThirdAppraisal(s).requestDay===key;
 if(appraisal)return null;
 const candidates=Object.values(REGULAR_GUESTS).filter(g=>{
  const m=s.guestRelationships?.[g.id]?.favoriteMeal;
  return naturalGuests.includes(g.segment)&&m&&m.day<day&&m.sat>=80&&RECIPES[m.recipeId]&&s.recipes?.[m.recipeId]&&chapterRecipeAvailable(s,m.recipeId);
 });
 if(!candidates.length)return null;
 const g=candidates[(rand((s.seed^Math.imul(day,0x9e3779b9))>>>0)>>>12)%candidates.length],m=s.guestRelationships[g.id].favoriteMeal;
 const stage=s.guestRelationships[g.id].wishStage||0,story=LD_WISH_STORIES[g.id];
 const base={id:'ld03-'+day+'-'+g.id,day,guestId:g.id,segment:g.segment,name:g.name,recipeId:m.recipeId,rememberedDay:m.day,...LD_REQUEST_VOICES[g.id],wishVersion:1,kind:'dish',storyStage:stage===0?1:stage===1?2:0};
 return stage===1?{...base,recipeId:null,kind:'flavor',tags:[...story.tags],title:story.title,letter:story.letter,arrival:story.arrival,thanks:story.thanks}:base;
}
// Read status is presentation-only, never a fulfillment or reward condition.
export function ldMailboxState(s){
 if(!ldMemoryEnabled(s))return null;
 const request=serviceDayPlan(s,{walkable:true}).dailyRequest||null;
 return {request,unread:!!request&&s.ldReadLetterId!==request.id};
}
export function readLDMailbox(s){
 if(s.phase!=='forecast')return false;
 const box=ldMailboxState(s);if(!box?.request)return false;
 s.ldReadLetterId=box.request.id;return true;
}
export function ldRequestResult(request,orders){
 if(!request)return null;
 const o=orders.find(o=>o.guestId===request.guestId&&o.regularRequest?.id===request.id);
 const status=!o||o.tableId==null?'not_seated':!(o.status==='served'||Number.isFinite(o.reviewAt)&&Number.isFinite(o.sat))?'not_served':!ldWishMatches(request,o.recipeId,o.craft)?'other_dish':!Number.isFinite(o.sat)||o.sat<80?'low_rating':'fulfilled';
 return {...request,status,actualRecipeId:o?.recipeId||null,sat:Number.isFinite(o?.sat)?o.sat:null,...(o?.regularGift?{gift:clone(o.regularGift)}:{})};
}
export function ldRememberMeal(s,o,rel){
 if(!ldMemoryEnabled(s)||!RECIPES[o.recipeId]||!Number.isFinite(o.sat))return;
 const m={day:totalBusinessDay(s),recipeId:o.recipeId,sat:o.sat};
 rel.lastMeal=m;if(o.sat>=80)rel.favoriteMeal={...m};
 const q=o.regularRequest;
 if(!q||q.guestId!==o.guestId||!ldWishMatches(q,o.recipeId,o.craft)||o.sat<80)return;
 rel.requestsFulfilled=(rel.requestsFulfilled||0)+1;
 // Legacy in-flight orders have no new wish snapshot; never award retroactively.
 if(!q.wishVersion)return;
 const stage=rel.wishStage||0,gift=ldGiftDecision(s,q,rel,o.sat);
 if(gift&&ING[gift.ingredientId]&&transact(s,'ld03b-gift-'+q.id,'regular_gift',{[gift.ingredientId]:gift.count})){
  o.regularGift={...gift};rel.lastGift={...gift,day:m.day};rel.giftsReceived=(rel.giftsReceived||0)+1;rel.giftMisses=0;
  if(s.service)record(s,{type:'regular_gift',guestId:o.guestId,requestId:q.id,...gift});
 }else if(q.storyStage===0&&stage>=2&&!gift){rel.giftMisses=(rel.giftMisses||0)+1;}
 if(q.storyStage===1&&stage===0||q.storyStage===2&&stage===1)rel.wishStage=stage+1;
}
// Separate meeting a guest (real arrival) from gaining favor (real meal).
export function ensureGuestDex(s){
 s.guestDex??={seenSegments:{},metGuests:{}};
 s.guestDex.seenSegments??={};s.guestDex.metGuests??={};
 // Legacy real meals prove these guests have been met, but do not infer
 // unrecorded earlier visits or generate fake relationship scores.
 for(const [guestId,rel] of Object.entries(s.guestRelationships||{})){
  if((rel?.visits||0)>0&&CUSTOMERS[rel.segment]){
   s.guestDex.seenSegments[rel.segment]=true;
   s.guestDex.metGuests[guestId]=true;
  }
 }
 return s.guestDex;
}
export function guestBookEntries(s){
 const dex=ensureGuestDex(s);
 return Object.entries(CUSTOMERS).map(([segment,data])=>{
  const guest=REGULAR_GUESTS[segment],rel=guest?s.guestRelationships?.[guest.id]:null;
  const seen=!!dex.seenSegments[segment]||!!(rel?.visits);
  const met=!!(guest&&dex.metGuests[guest.id])||!!(rel?.visits);
  return {segment,name:data.name,emoji:data.emoji,likes:[...data.likes],seen,
   guestId:guest?.id||null,guestName:guest?.name||null,met,
   visits:Math.max(0,rel?.visits||0),happyMeals:Math.max(0,rel?.happyMeals||0),...(ldMemoryEnabled(s)&&rel?.lastMeal?{lastMeal:clone(rel.lastMeal),favoriteMeal:rel.favoriteMeal?clone(rel.favoriteMeal):null,requestsFulfilled:rel.requestsFulfilled||0,wishStage:rel.wishStage||0,giftsReceived:rel.giftsReceived||0,lastGift:rel.lastGift?clone(rel.lastGift):null}:{}),
   premiumEligible:segment==='critic'||!!(guest&&rel?.happyMeals>=2)};
 });
}
export const currentPremiumDay=s=>`${s.cycle}-${s.day}`;
export function premiumMenuActive(s){
 const p=s.premiumMenu,formal=formalCBChapter(s);
 if(formal)return !!(p&&p.dayKey===currentPremiumDay(s)&&Number.isInteger(p.limit)&&p.limit>=1&&p.limit<=PREMIUM_MAX_SERVINGS&&s.menu.includes(p.recipeId)&&RECIPES[p.recipeId]?.rare&&formal.crafts[p.recipeId]?.variantId===p.variantId&&formal.deck.includes(p.variantId));
 return !!(p&&p.dayKey===currentPremiumDay(s)&&p.recipeId&&p.limit>0&&
  s.recipes?.[p.recipeId]&&chapterRecipeAvailable(s,p.recipeId)&&RECIPES[p.recipeId]?.rare&&cookwareOwned(s,RECIPES[p.recipeId])&&!s.menu.includes(p.recipeId));
}
function formalCBRegularMenu(s){
 return formalCBChapter(s)&&premiumMenuActive(s)?s.menu.filter(id=>id!==s.premiumMenu.recipeId):s.menu;
}
export function premiumMenuOptions(s){
 const formal=formalCBChapter(s);
 if(formal)return s.menu.filter(id=>RECIPES[id]?.rare&&chapterRecipeAvailable(s,id)&&cookwareOwned(s,RECIPES[id])).map(id=>{
  const recipe=RECIPES[id],craft=formal.crafts[id];return craft?{id,name:recipe.name,stock:recipeAvailableServings(s,id,{ignorePremium:true}),price:Math.round(craft.price*PREMIUM_PRICE_FACTOR),quality:craft.quality,variantId:craft.variantId,rarity:craft.rarity,recipe}:null;
 }).filter(Boolean);
 return Object.entries(RECIPES).filter(([id,r])=>r.rare&&chapterRecipeAvailable(s,id)&&cookwareOwned(s,r)&&s.recipes?.[id]&&!s.menu.includes(id))
  .map(([id,r])=>{const craft=recipeCraftSnapshot(s,id);
   const stock=recipeAvailableServings(s,id,{ignorePremium:true});
   return {id,name:r.name,stock,price:Math.round(craft.price*PREMIUM_PRICE_FACTOR),quality:craft.quality,recipe:r};});
}
export function setPremiumMenu(s,id,limit=1){
 if(s.phase!=='menu')return false;
 const formal=formalCBChapter(s);
 if(formal){
  if(Object.values(s.prep||{}).some(n=>n>0)||s.service)return false;
  const deck=formalCBDeck(s,formal.deck);
  if(id===null){s.premiumMenu=null;if(deck?.valid)formal.crafts=compileCBDeck(deck.variants);return true;}
  if(!deck?.valid||!canMenu(s)||!Number.isInteger(limit)||limit<1||limit>PREMIUM_MAX_SERVINGS)return false;
  const option=premiumMenuOptions(s).find(x=>x.id===id);
  if(!option||option.stock<limit)return false;
  formal.crafts=compileCBDeck(deck.variants,id);
  s.premiumMenu={dayKey:currentPremiumDay(s),recipeId:id,variantId:option.variantId,limit};
  return true;
 }
 if(id===null){s.premiumMenu=null;return true}
 if(!Number.isInteger(limit)||limit<1||limit>PREMIUM_MAX_SERVINGS)return false;
 const option=premiumMenuOptions(s).find(x=>x.id===id);
 if(!option||option.stock<limit)return false;
 if(new Set([...s.menu.filter(x=>s.recipes?.[x]&&chapterRecipeAvailable(s,x)),id].map(x=>recipeCookware(RECIPES[x]))).size>ensureKitchen(s).slots.length)return false;
 s.premiumMenu={dayKey:currentPremiumDay(s),recipeId:id,limit};
 return true;
}
export function premiumReserved(s){
 if(!premiumMenuActive(s)||!['menu','prep','service'].includes(s.phase))return {};
 const p=s.premiumMenu,craft=s.service?.premiumOffered?.craft||recipeCraftSnapshot(s,p.recipeId);
 if(!craft)return {};
 const remaining=Math.max(0,p.limit-(s.service?.premiumConsumed||0));
 return Object.fromEntries(Object.entries(countIds(craft.ingredientIds)).map(([id,n])=>[id,n*remaining]));
}
// Single source of truth for menu stock visibility; figures describe one
// recipe at a time. Distinct menu dishes can compete for the same ingredients.
export function recipeAvailableServings(s,recipeId,{ignorePremium=false}={}){
 const craft=recipeCraftSnapshot(s,recipeId);
 if(!craft?.ingredientIds?.length)return 0;
 const required=countIds(craft.ingredientIds),reserved=ignorePremium?{}:premiumReserved(s);
 return Math.max(0,Math.min(...Object.entries(required).map(([id,n])=>
  Math.floor(Math.max(0,(s.inventory?.[id]||0)-(reserved[id]||0))/n))));
}
export function premiumGuestEligible(s,o){
 if(o.segment==='critic')return true;
 return !!(o.guestId&&s.guestRelationships?.[o.guestId]?.happyMeals>=2);
}
export function premiumQualifiedPreview(s){
 if(!premiumMenuActive(s))return false;
 return Object.values(s.guestRelationships||{}).some(x=>x.happyMeals>=2);
}
export const ROOM_EXPANSION_COST=160;
export const totalBusinessDay=s=>(s.cycle-1)*3+s.day;
export const firstChallenge=s=>activeWorld(s)==='hearth'&&s.cycle===1&&s.day===3;
export const tableCapacity=s=>2*(s?.dining?.tableCount||s?.service?.tableCount||2);
export function roomExpansionAvailable(s){
 const count=s.dining?.tableCount||2;
 return s.phase==='upgrade'&&
  (count===2?totalBusinessDay(s)>=3&&s.reputation>=2&&s.coins>=ROOM_EXPANSION_COST:
   count===3&&localStars(s)>=1&&s.coins>=FOURTH_TABLE_COST);
}
export function expandDiningRoom(s){
 if(!roomExpansionAvailable(s))return false;
 const count=s.dining?.tableCount||2;
 const next=count+1;
 if(!transact(s,next===3?'expand-third-table':'expand-fourth-table','room_upgrade',{},-(next===3?ROOM_EXPANSION_COST:FOURTH_TABLE_COST)))return false;
 s.dining={tableCount:next};return true;
}
// Four offers rotate among the eight ordinary ingredients every new day.
// Expedition ingredients keep their premium prices; every daily offer has 6–10 units.
export const DAILY_STAPLE_MIN_PURCHASES=6;
export const DAILY_STAPLE_MAX_PURCHASES=10;
export function ensureDailyMarket(s){
 const key=`${s.cycle}-${s.day}`;
 const marketPool=activeWorld(s)==='cloud'?CLOUD_MARKET_STAPLES:MARKET_ROTATION_STAPLES;
 const current=s.market?.dayKey===key?s.market:null;
 // The old schema2 could have 3 offers. Preserve their actual stock/price
 // (including previously sold-out goods) and fill missing slots once only.
 if(current?.schema===5&&Object.keys(current.goods||{}).length===4)return current;
 const roll=rand((s.seed^(s.cycle*7919)^(s.day*65521))>>>0);
 const picks=marketPool.map((id,i)=>({
  id,roll:rand((roll ^ Math.imul(i+1,0x9e3779b9) ^ Math.imul(s.cycle*3+s.day,0x85ebca6b))>>>0)
 })).sort((a,b)=>a.roll-b.roll||a.id.localeCompare(b.id));
 const fresh=({id,roll:value})=>{
  const field=ING[id].acquisitionPolicy==='FIELD_ONLY';
  const baseStock=DAILY_STAPLE_MIN_PURCHASES+((value>>>16)%(DAILY_STAPLE_MAX_PURCHASES-DAILY_STAPLE_MIN_PURCHASES+1));
  const initialStock=ldWeatherStock(s,id,baseStock);
  const price=Math.max(1,Math.round(ING[id].cost*(field?160+((value>>>10)%31):85+((value>>>10)%51))/100));
  return {stock:initialStock,initialStock,price,...(initialStock>baseStock?{weatherBonus:1}:{})};
 };
 const entries=Object.entries(current?.goods||{}).filter(([id,offer])=>marketPool.includes(id)&&offer&&Number.isFinite(offer.stock));
 const goods={};
 if(entries.length){
  for(const [id,offer] of entries.slice(0,4)){
   // Do not reconstruct a legacy offer from a new RNG roll: doing so would
   // undo purchases or silently alter an already announced day's prices.
   // Existing 2–4-unit offers receive one explicit v0.13-F capacity correction.
   // Retain prices and prior purchases; do not grant free warehouse items.
   const oldCapacity=Math.max(0,Math.floor(Number.isFinite(offer.initialStock)?offer.initialStock:offer.stock));
   const oldRemaining=Math.max(0,Math.floor(offer.stock));
   if(oldCapacity<DAILY_STAPLE_MIN_PURCHASES){
    const target=fresh(picks.find(x=>x.id===id)).initialStock;
    const alreadyBought=Math.max(0,oldCapacity-oldRemaining);
    goods[id]={...offer,initialStock:target,stock:Math.max(0,target-alreadyBought)};
   }else goods[id]=offer;
  }
 }
 for(const item of picks){
  if(Object.keys(goods).length>=4)break;
  if(!goods[item.id])goods[item.id]=fresh(item);
 }
 s.market={dayKey:key,goods,schema:5};
 return s.market;
}
export const KITCHEN_POSITIONS=['WOK','POT','CENTER'];
export const THIRD_KITCHEN_BUNDLE_COST=260;
const stationId=i=>KITCHEN_POSITIONS[i];
const stationIdx=id=>KITCHEN_POSITIONS.indexOf(id);
const helperRoles=['helper','helper2'];
const helperPosition=h=>h?.currentStation??h?.station;
const shiftHelperAt=(crew,index)=>helperRoles.find(role=>crew?.[role]?.hired&&!(crew[role].moveUntil>0)&&helperPosition(crew[role])===index)||null;
function stationTaken(v,i,excluded){return helperRoles.some(role=>role!==excluded&&v.crew?.[role]?.hired&&(v.crew[role].moveTo===i||(!(v.crew[role].moveUntil>0)&&helperPosition(v.crew[role])===i)));}
export function reassignIdleCooks(v,s=null){
 // The Cloud starter has two real benches but only one hired helper. In that
 // chapter alone, an idle helper can walk to an uncovered second bench.
 // No phantom labour: moving takes 3s and removes help from the old bench.
 const twoBenchCloud=!!s&&activeWorld(s)==='cloud'&&v?.kitchenSnapshot?.length===2;
 const twoBenchHearth=!!s&&!!s.cb3Trial&&activeWorld(s)==='hearth'&&v?.kitchenSnapshot?.length===2;
 const twoBench=twoBenchCloud||twoBenchHearth;
 if(!v?.walkable||(!v.crewDispatch&&!twoBench)||!v.crew||!v.stations||
    (v.kitchenSnapshot?.length<3&&!twoBench))return;
 for(const role of helperRoles){
  const w=v.crew[role];if(!w?.hired)continue;
  w.currentStation??=w.station;
  if(w.moveUntil>0){
   if(v.time>=w.moveUntil){w.currentStation=w.moveTo;w.moveTo=null;w.moveFrom=null;w.moveStart=null;w.moveUntil=0;v.events?.push({type:'crew_arrived',role,station:stationId(w.currentStation),t:v.time});}
   else continue;
  }
  if(w.autoSupport===false||v.time-(w.lastMoveTime??-999)<4)continue;
  const current=helperPosition(w),key=stationId(current),type=v.kitchenSnapshot?.[current]?.type;
  if(v.stations[key]||v.queued.some(id=>{const o=v.orders.find(x=>x.id===id);return o&&recipeCookware(RECIPES[o.recipeId])===type}))continue;
  const heroAt=twoBench&&v.hero&&!v.hero.carryOrderId?heroZone(v.hero,s):null;
  const candidates=v.kitchenSnapshot.map((slot,i)=>({i,key:stationId(i),slot})).filter(c=>c.i!==current&&!stationTaken(v,c.i,role)&&
   (!twoBench||c.key!==heroAt)&&
   (v.stations[c.key]||v.queued.some(id=>{const o=v.orders.find(x=>x.id===id);return o&&recipeCookware(RECIPES[o.recipeId])===c.slot.type})));
  if(!candidates.length)continue;
  candidates.sort((a,b)=>Number(!!v.stations[b.key])-Number(!!v.stations[a.key])||Math.abs(a.i-current)-Math.abs(b.i-current));
  const next=candidates[0].i;
  w.moveFrom=current;w.moveTo=next;w.moveStart=v.time;w.moveUntil=v.time+(twoBench?3:Math.abs(next-current)===1?2:3);w.lastMoveTime=v.time;
  v.events?.push({type:'crew_move',role,from:key,to:stationId(next),t:v.time});
 }
}
export function thirdKitchenBundleAvailable(s){return s.phase==='upgrade'&&nfBoarKnown(s)&&(!cloudDinerEnabled(s)||!!s.cloudProgress.flags?.helper2)&&!s.kitchen?.thirdUnlocked&&localStars(s)>=1&&(s.dining?.tableCount||2)>=4&&s.coins>=THIRD_KITCHEN_BUNDLE_COST;}
export function buyThirdKitchenBundle(s){
 if(!thirdKitchenBundleAvailable(s))return false;
 if(!transact(s,'third-kitchen-crew-bundle','room_staff_upgrade',{},-THIRD_KITCHEN_BUNDLE_COST))return false;
 const k=ensureKitchen(s);k.thirdUnlocked=true;k.slots.push({type:'WOK',level:k.mastery.WOK});
 const p=ensureCrew(s).helper2;p.hired=true;p.onDuty=true;p.station=2;if(ldCrewEnabled(s)){p.ldId=ldCrewId(s,'helper2');p.ldJoinedDay=(s.cycle-1)*3+s.day;p.ldMastery??={};}if(nfProgressive(s)&&s.nfStory.boarJoined)s.nfStory.boarFirstShiftPending=true;
 return true;
}
export function ensureKitchen(s){
 if(!s.kitchen||!Array.isArray(s.kitchen.slots))s.kitchen={slots:[{type:'WOK',level:s.upgrade?2:1},{type:'POT',level:1}],refitDay:null,freeRefitUsed:false,extraRefits:0};
 if(!s.kitchen.mastery){
 const old=s.kitchen.slots;
 s.kitchen.mastery={WOK:Math.max(1,s.upgrade?2:1,...old.filter(x=>x.type==='WOK').map(x=>x.level===2?2:1)),
  POT:Math.max(1,...old.filter(x=>x.type==='POT').map(x=>x.level===2?2:1)),
  GRILL:Math.max(1,...old.filter(x=>x.type==='GRILL').map(x=>x.level===2?2:1))};
 }
 s.kitchen.mastery.STEAM??=1;
 for(const type of ['WOK','POT','GRILL','STEAM'])s.kitchen.mastery[type]=Math.max(s.kitchen.mastery[type]===2?2:1,...s.kitchen.slots.filter(slot=>slot.type===type).map(slot=>slot.level===2?2:1),1);
 s.kitchen.grillOwned??=false;
 s.kitchen.steamerOwned??=false;
 s.kitchen.slots=(s.kitchen.thirdUnlocked?[0,1,2]:[0,1]).map(i=>{const v=s.kitchen.slots[i]||{};const type=s.kitchen.grillOwned&&v.type==='GRILL'?'GRILL':s.kitchen.steamerOwned&&v.type==='STEAM'?'STEAM':v.type==='WOK'?'WOK':'POT';return {type,level:s.kitchen.mastery[type]}});
 s.kitchen.extraRefits??=0;s.kitchen.freeRefitUsed??=false;
 return s.kitchen;
}
export function kitchenDayKey(s){return `${s.cycle}-${s.day}`}
export function kitchenRefitCost(s){const k=ensureKitchen(s);return k.refitDay===kitchenDayKey(s)&&k.freeRefitUsed?12:0}
export function configureKitchenSlot(s,index,type){
 if(s.phase!=='prep'||index<0||index>=ensureKitchen(s).slots.length||!['WOK','POT','GRILL','STEAM'].includes(type)||type==='GRILL'&&!ensureKitchen(s).grillOwned||type==='STEAM'&&!ensureKitchen(s).steamerOwned)return false;
 const k=ensureKitchen(s);if(k.slots[index].type===type)return false;
 const today=kitchenDayKey(s),normalFee=kitchenRefitCost(s);
 // A three-course ferry may need two separate repairs. When cash is short,
 // waive only a step that actually restores a missing vessel without losing
 // another required type. Other worlds retain their one-step rescue.
 const required=new Set(s.menu.filter(id=>s.recipes[id]&&RECIPES[id]).map(id=>recipeCookware(RECIPES[id])));
 const missing=types=>[...required].filter(vessel=>!types.includes(vessel)).length;
 const after=missing(k.slots.map((x,i)=>i===index?type:x.type));
 const restores=after===0||cloudDinerEnabled(s)&&after<missing(k.slots.map(x=>x.type));
 const fee=normalFee>s.coins&&!kitchenHasMenuCoverage(s)&&restores?0:normalFee;
 if(s.coins<fee)return false;
 const seq=k.extraRefits||0;
 if(fee&&!transact(s,`kitchen-refit-${today}-${seq}`,'kitchen_refit',{},-fee))return false;
 if(fee)k.extraRefits=seq+1;
 k.refitDay=today;k.freeRefitUsed=true;k.slots[index].type=type;k.slots[index].level=k.mastery[type];return true;
}
export function kitchenHasMenuCoverage(s){
 const k=ensureKitchen(s),ids=s.menu.filter(id=>s.recipes[id]&&chapterRecipeAvailable(s,id));
 if(premiumMenuActive(s))ids.push(s.premiumMenu.recipeId);
 const needed=new Set(ids.map(id=>recipeCookware(RECIPES[id])));
 return (activeWorld(s)!=='cloud'||canMenu(s))&&[...needed].every(type=>k.slots.some(slot=>slot.type===type))&&(!needed.has('STEAM')||k.steamerOwned);
}
export function kitchenPreview(s){
 const k=ensureKitchen(s),demand={WOK:0,POT:0,GRILL:0,STEAM:0};
 for(const id of s.menu)if(s.recipes[id]&&chapterRecipeAvailable(s,id))demand[recipeCookware(RECIPES[id])]++;
 const capacity=Object.fromEntries(['WOK','POT','GRILL','STEAM'].map(type=>[type,k.slots.filter(x=>x.type===type).length]));
 const types=['WOK','POT',...(k.grillOwned||demand.GRILL?['GRILL']:[]),...(k.steamerOwned||demand.STEAM?['STEAM']:[])];
 const risk=types.filter(type=>demand[type]&&!capacity[type]);
 const pressure=types.map(type=>({type,menu:demand[type],capacity:capacity[type],pressure:capacity[type]?demand[type]/capacity[type]:null}));
 return {pressure,risk,valid:risk.length===0&&canMenu(s)};
}
export const GRILL_COST=180;
export const STEAMER_COST=85;
export function steamerAvailable(s){return activeWorld(s)==='cloud'&&(!cloudDinerEnabled(s)||!!s.cloudProgress.flags?.steam)&&s.phase==='upgrade'&&!ensureKitchen(s).steamerOwned&&s.coins>=STEAMER_COST&&!!s.cloudProgress?.explored}
export function buySteamer(s){
 if(!steamerAvailable(s)||!transact(s,'cloud-steamer','upgrade',{},-STEAMER_COST))return false;
 ensureKitchen(s).steamerOwned=true;return true;
}
export function grillAvailable(s){return !cloudDinerEnabled(s)&&s.phase==='upgrade'&&nfBoarKnown(s)&&localStars(s)>=2&&ensureKitchen(s).thirdUnlocked&&!s.kitchen.grillOwned&&s.coins>=GRILL_COST}
export function buyGrill(s){
 if(!grillAvailable(s)||!transact(s,'grill-fork-bundle','upgrade',{},-GRILL_COST))return false;
 s.kitchen.grillOwned=true;s.kitchen.grillPurchasedDay=totalBusinessDay(s);return true;
}
export const COOKWARE_UPGRADE_COST={WOK:60,POT:75,GRILL:90,STEAM:95};
export function cookwareUpgradeCost(s,type){
 const k=ensureKitchen(s);
 return nfUpgradeUnlocked(s,type)&&['WOK','POT','GRILL','STEAM'].includes(type)&&(type!=='GRILL'||(k.grillOwned&&(!nfProgressive(s)||k.grillPurchasedDay!==totalBusinessDay(s))))&&(type!=='STEAM'||activeWorld(s)==='cloud'&&k.steamerOwned)&&k.mastery[type]<2?COOKWARE_UPGRADE_COST[type]:null;
}
export function buyCookwareUpgrade(s,type){
 if(s.phase!=='upgrade')return false;
 const cost=cookwareUpgradeCost(s,type),k=ensureKitchen(s);
 if(cost===null||s.coins<cost||!transact(s,'cookware-upgrade-'+type,'upgrade',{},-cost))return false;
 k.mastery[type]=2;
 for(const slot of k.slots)if(slot.type===type)slot.level=2;
 if(type==='WOK')s.upgrade=true;
 return true;
}
// Backward-compatible positional API, now delegates to a single cookware type upgrade.
export function kitchenUpgradeCost(s,index){
 const type=ensureKitchen(s).slots[index]?.type;
 return type?cookwareUpgradeCost(s,type):null;
}
export function buyKitchenUpgrade(s,index){
 const type=ensureKitchen(s).slots[index]?.type;
 return type?buyCookwareUpgrade(s,type):false;
}
// v0.6.3-B: recipe identity + selected *actual* craft determines its own
// benefits. Never attach economic effects to style labels globally.
export function recipeCraftSnapshot(s,recipeId,variant=null){
 if(s.cbExperiment?.crafts?.[recipeId])return clone(s.cbExperiment.crafts[recipeId]);
 const formal=formalCBChapter(s);if(!variant&&formal?.crafts?.[recipeId])return clone(formal.crafts[recipeId]);
 const r=RECIPES[recipeId];if(!r)return null;
 const v=variant||activeRecipeVariant(s,recipeId);
 const pair=v&&!v.legacy?resolveTechnique(recipeId,v.style):null;
 const ids=v?.ingredientIds?.length?v.ingredientIds:r.ids;
 return {recipeId,variantId:v?.variantId||'standard-'+recipeId,
   style:v?.style||'legacy',styleLabel:v?.styleLabel||'标准工艺',
   affinity:pair?.affinity||'ordinary',quality:v?.quality||s.recipes?.[recipeId]||72,
   ingredientIds:[...ids],price:craftedPrice(r,v?.quality||s.recipes?.[recipeId]||72,pair),
   baseTime:r.time,timeDelta:pair?.timeDeltaSeconds||0,
   guestFitDelta:{...(pair?.guestFitDelta||{})},
   secondaryTrait:v?.secondaryTrait||null,
   recipeTags:[...r.tags]};
}
export function stationDuration(s,position,recipe,v,order=null){
 const i=stationIdx(position),slot=v?.kitchenSnapshot?.[i]||ensureKitchen(s).slots[i];
 const base=order?.craft?.formulaId?order.craft.baseTime:recipe.time;
 if(!slot)return base;
 const role=shiftHelperAt(v?.crew,i),staff=role?v.crew[role]:null;
 const bonus=(slot.level-1)*2,delta=order?.craft?.timeDelta||0;
 const rush=staff?.level>=3&&v?.time>=30&&v?.time<=70?1:0;
 const steamBonus=slot.type==='STEAM'&&(v?v.cloudKeepsakes:cloudDinerEnabled(s)?s.cloudProgress.keepsakes:null)?.includes('helper2')?1:0;
 return Math.max(1,base+delta-bonus-steamBonus-Math.min(4,(staff?.seconds||0)+rush+(staff?.ldSpecialty===slot.type?1:0)+(staff?.ldMastery?.[slot.type]>=12?1:0))-(v?.eventEffects?.[slot.type]||0));
}

// A two-person restaurant team. Feed uses real standard-recipe ingredients;
// meals grant one service-day buff plus a tiny, capped long-term familiarity.
export const CREW_ROLES={helper:{name:'阿火',job:'帮厨',hireCost:40},waiter:{name:'小芽',job:'跑堂',hireCost:35},waiter2:{name:'小澜',job:'云港跑堂',hireCost:55},helper2:{name:'小炭',job:'后厨帮手',hireCost:0}};

// LD-01 identities are separate from the legacy operational role keys.
export const LD_CREW=Object.freeze({
 raccoon:{personality:'贪吃但勤快',name:'阿火',species:'raccoon',title:'灰耳浣熊',group:'cook',tier:'普通',price:40,trait:'手脚麻利',specialty:'WOK'},
 rabbit:{personality:'紧张又热心',name:'小芽',species:'rabbit',title:'兔耳跑堂',group:'service',tier:'普通',price:35,trait:'轻快脚步',specialty:'SERVICE'},
 boar:{personality:'豪爽直率',name:'小炭',species:'boar',title:'赤鬃野猪',group:'cook',tier:'普通',price:0,trait:'炭火熟手',specialty:'GRILL'},
 otter:{personality:'慢条斯理',name:'泡泡',species:'otter',title:'圆脸水獭',group:'cook',tier:'普通',price:45,trait:'慢火浓汤',specialty:'POT'},
 mushroom:{personality:'安静古怪',name:'伞伞',species:'mushroom',title:'菌帽小人',group:'cook',tier:'普通',price:48,trait:'细火耐心',specialty:'POT'},
 owl:{personality:'沉着细心',name:'咕咕',species:'owl',title:'猫头鹰侍者',group:'service',tier:'普通',price:45,trait:'察言观色',specialty:'SERVICE'},
 red_panda:{personality:'平时慵懒，掌锅专注',name:'栗栗',species:'red_panda',title:'栗尾料理师',group:'cook',tier:'优秀',price:80,trait:'灵巧小爪',specialty:'WOK'},
 dwarf:{personality:'固执可靠',name:'铁栗',species:'dwarf',title:'炭纹矮人',group:'cook',tier:'优秀',price:85,trait:'炉火亲和',specialty:'GRILL'},
 deer:{personality:'认真温柔',name:'苔芽',species:'deer',title:'苔角鹿侍者',group:'service',tier:'优秀',price:75,trait:'温柔安抚',specialty:'SERVICE'}
});
const LD_DEFAULT_CREW={helper:'raccoon',helper2:'boar',waiter:'rabbit'};
// NF03B: explicit story saves use progressive availability; legacy fixtures and other worlds retain their rules.
export function nfProgressive(s){return !!s?.cb3Trial&&s.activeWorld!=='cloud'&&s.nfStory?.version===1&&Array.isArray(s.nfStory.completed);}
export function nfFieldCompanionAvailable(s,id='raccoon'){return nfProgressive(s)&&(id==='raccoon'?Object.values(s.crew||{}).some(p=>p?.hired&&p.ldId==='raccoon'):id==='boar'&&s.nfStory.boarJoined===true&&s.kitchen?.grillOwned===true);}
export function nfPrepRecommendation(s){
 if(!nfProgressive(s)||s.cycle!==1||s.day!==1||s.phase!=='prep')return null;
 const k=ensureKitchen(s);
 return formalCBRegularMenu(s).filter(id=>s.recipes?.[id]&&!(s.prep?.[id]>0)).map(id=>{
  const r=RECIPES[id],craft=recipeCraftSnapshot(s,id);if(!r||!craft||!canUse(s,craft.ingredientIds))return null;
  const times=k.slots.map((slot,i)=>slot.type===recipeCookware(r)?stationDuration(s,KITCHEN_POSITIONS[i],r,null,{craft}):Infinity);
  const seconds=Math.min(...times);return Number.isFinite(seconds)?{id,seconds,slow:recipeCookware(r)==='POT'||seconds>=10}:null;
 }).filter(x=>x?.slow).sort((a,b)=>b.seconds-a.seconds||a.id.localeCompare(b.id))[0]||null;
}
export function nfSpringUnlocked(s){return !nfProgressive(s)||s.nfStory.mapGate!==true||s.nfStory.completed.includes('hearth.crew.boar.rumor');}
// NF04B: story identity and knowledge are independent of purchased workstations.
export function nfBoarKnown(s){return !nfProgressive(s)||s.nfStory.mapGate!==true||s.nfStory.boarJoined===true||!!s.kitchen?.thirdUnlocked||!!s.kitchen?.grillOwned||!!s.crew?.helper2?.hired;}
export function nfBoarRescuePending(s){return nfProgressive(s)&&!nfBoarKnown(s)&&!s.nfStory.boarRescued&&localStars(s)>=1&&s.nfStory.completed.includes('hearth.crew.boar.rumor');}
export function nfBoarSpawn(s,enemy){
 const f=s.field;if(!nfBoarRescuePending(s)||s.phase!=='field'||!f?.action||f.settled||f.finished||f.region!=='spring'||f.segmentIndex!==3||(f.nfRescue&&f.nfRescue.status!=='trapped')||!enemy?.isBoss||enemy.kind!=='boss_ember'||enemy.hp!==0||f.bossDefeated!==enemy.id||!f.enemies.includes(enemy))return false;
 f.nfRescue={id:'boar',x:f.nfRescue?.x??enemy.x,y:f.nfRescue?.y??enemy.y,facing:{x:0,y:1},status:'waiting',moving:false};return true;
}
export function nfBoarContact(s){
 const f=s.field,p=f?.nfRescue;if(!nfBoarRescuePending(s)||s.phase!=='field'||!f||f.settled||f.finished||f.hp<=0||p?.status!=='waiting'||!f.pos||Math.hypot(p.x-f.pos.x,p.y-f.pos.y)>.95)return false;
 p.status='talking';return true;
}
export function nfBoarEscort(s){
 const f=s.field,p=f?.nfRescue;if(!nfBoarRescuePending(s)||s.phase!=='field'||f.settled||f.hp<=0||p?.status!=='talking'||s.nfStory.active?.id!=='hearth.crew.boar.rescue'||s.nfStory.active.cursor!==2)return false;
 p.status='escort';return true;
}
export function nfBoarJoin(s){
 if(!nfProgressive(s)||!s.nfStory.boarRescued||s.nfStory.active?.id!=='hearth.crew.boar.join'||s.nfStory.active.cursor!==3||!['research','forecast'].includes(s.phase))return false;
 if(s.nfStory.boarJoined)return true;
 if(!transact(s,'nf-story-join-boar','crew_hire',{},0))return false;
 s.nfStory.boarJoined=true;s.nfStory.boarJoinDay=totalBusinessDay(s);return true;
}
export function nfMarketUnlocked(s){return !nfProgressive(s)||localStars(s)>=2&&s.nfStory.completed.includes('hearth.market.open');}
export const NF04D_MARKET_ORDER=['otter','owl','mushroom','red_panda','dwarf','deer'];
export function nfMarketNextEncounter(s){
 if(!nfProgressive(s)||s.nfStory.marketGate!==true||!nfMarketUnlocked(s)||s.phase!=='forecast')return null;
 const day=totalBusinessDay(s);if(s.nfStory.marketMeetDay===day)return null;
 return NF04D_MARKET_ORDER.find(id=>!s.nfStory.completed.includes('hearth.market.meet.'+id))||null;
}
export function nfMarketMeet(s,id){if(nfMarketNextEncounter(s)!==id||s.nfStory.active?.id!=='hearth.market.meet.'+id||s.nfStory.active.cursor!==2)return false;s.nfStory.marketMeetDay=totalBusinessDay(s);return true;}
export function nfCrewVisible(s){return !nfProgressive(s)||Object.values(s.crew||{}).some(p=>p?.hired)||nfMarketUnlocked(s)||ldCrewBench(s).length>0;}
export function nfUpgradeUnlocked(s,type){if(!nfProgressive(s))return true;return type==='POT'?localStars(s)>=1:type==='WOK'||type==='bag'?(s.history?.length||0)>=2:true;}
export function nfStoryJoinCrew(s,role){
 const event=role==='helper'?'hearth.crew.raccoon':role==='waiter'?'hearth.crew.rabbit':null;
 const day=(s.cycle-1)*3+s.day;
 if(!nfProgressive(s)||!event||s.phase!=='forecast'||day<(role==='helper'?2:3)||s.nfStory.active?.id!==event||s.nfStory.active.cursor!==(role==='helper'?(s.nfStory.completed.includes('hearth.crew.raccoon.meet')?5:1):5))return false;
 const p=ensureCrew(s)[role];if(p.hired)return true;
 if(!transact(s,'nf-story-join-'+role,'crew_hire',{},0))return false;
 p.hired=true;p.onDuty=true;p.ldId=LD_DEFAULT_CREW[role];p.ldJoinedDay=day;p.ldMastery??={};return true;
}
export function ldCrewEnabled(s){return !!s?.cb3Trial&&s.activeWorld!=='cloud';}
export function ldCrewId(s,role){if(!ldCrewEnabled(s))return null;const id=s.crew?.[role]?.ldId;return Object.hasOwn(LD_CREW,id)?id:LD_DEFAULT_CREW[role]||null;}
export function ldCrewProfile(s,role){const id=ldCrewId(s,role);if(id==='deer'&&['helper','helper2'].includes(role)&&s.crew?.[role]?.hired)return {...LD_CREW.deer,title:'苔角鹿学徒',group:'cook',trait:'细致入味',specialty:'POT'};return id?LD_CREW[id]:null;}
export function ldCrewBench(s){return ldCrewEnabled(s)&&Array.isArray(s.ldBench)?s.ldBench:[];}
export function ldCrewAlumni(s){return ldCrewEnabled(s)&&Array.isArray(s.ldAlumni)?s.ldAlumni:[];}
export function ldCrewSendHome(s,id){if(!ldCrewEnabled(s)||!['forecast','prep','upgrade'].includes(s.phase)||s.phase!=='upgrade'&&s.service)return false;const bench=ldCrewBench(s).slice(),i=bench.findIndex(p=>p.ldId===id);if(i<0)return false;const p=bench.splice(i,1)[0];s.ldBench=bench;s.ldAlumni=[...ldCrewAlumni(s),{...p,onDuty:false,feed:null}];return true;}
export function ldCrewMarket(s){
 if(!ldCrewEnabled(s)||!nfMarketUnlocked(s))return [];
 const day=(Math.max(1,s.cycle||1)-1)*3+Math.max(1,s.day||1),period=Math.floor((day-1)/2);
 const owned=new Set([...Object.keys(LD_DEFAULT_CREW).map(role=>ldCrewId(s,role)),...ldCrewBench(s).map(p=>p.ldId)]);
 const hash=id=>{let n=((Number(s.seed)||0)^Math.imul(period+1,0x9e3779b1))>>>0;for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n;};
 const alumniIds=new Set(ldCrewAlumni(s).map(p=>p.ldId));
 const gated=nfProgressive(s)&&s.nfStory.marketGate===true;
 const candidates=Object.keys(LD_CREW).filter(id=>alumniIds.has(id)||(!Object.values(LD_DEFAULT_CREW).includes(id)&&(!gated||s.nfStory.completed.includes('hearth.market.meet.'+id))));
 const sort=(a,b)=>hash(a)-hash(b)||a.localeCompare(b),normal=candidates.filter(id=>LD_CREW[id].tier==='普通').sort(sort);
 const elite=candidates.filter(id=>LD_CREW[id].tier==='优秀').sort();
 const selected=localStars(s)>=1?[...normal.slice(0,2),...(elite.length?[elite[(((Number(s.seed)||0)>>>0)+period)%elite.length]]:[])]:normal.slice(0,3);
 return selected.filter(id=>!owned.has(id));
}
export function ldCrewCanPlace(s,role,id){
 if(!ldCrewEnabled(s)||!['forecast','prep','upgrade'].includes(s.phase)||s.phase!=='upgrade'&&s.service||!Object.hasOwn(LD_DEFAULT_CREW,role)||!Object.hasOwn(LD_CREW,id))return false;
 const p=s.crew?.[role];if(role==='helper2'&&!p?.hired)return false;
 if(LD_CREW[id].group!==(role==='waiter'?'service':'cook'))return false;
 const bench=ldCrewBench(s),returning=bench.some(x=>x.ldId===id);
 if(!returning&&!ldCrewMarket(s).includes(id))return false;
 if(Object.keys(LD_DEFAULT_CREW).some(r=>s.crew?.[r]?.hired&&ldCrewId(s,r)===id))return false;
 if(p?.hired&&bench.length>=2&&!returning)return false;
 return returning||s.coins>=LD_CREW[id].price;
}
export function ldCrewPlace(s,role,id){
 if(!ldCrewCanPlace(s,role,id))return false;
 const crew=ensureCrew(s),old=crew[role],bench=ldCrewBench(s).slice(),index=bench.findIndex(p=>p.ldId===id);
 const returning=index>=0;
 const alumni=ldCrewAlumni(s).slice(),former=alumni.findIndex(p=>p.ldId===id),price=LD_CREW[id].price,hireCount=Math.max(0,Math.floor(Number(s.ldHireCount)||0));
 if(!returning&&!transact(s,'ld-hire-'+id+'-'+hireCount,'crew_hire',{},-price))return false;
 if(!returning)s.ldHireCount=hireCount+1;
 const person=returning?bench.splice(index,1)[0]:former>=0?alumni.splice(former,1)[0]:{ldId:id,hired:true,onDuty:true,meals:0,feed:null,xp:0,level:1,ldJoinedDay:(s.cycle-1)*3+s.day,ldMastery:{}};
 s.ldAlumni=alumni;
 if(old.hired)bench.push({...old,ldId:ldCrewId(s,role),onDuty:false});
 crew[role]={...person,hired:true,onDuty:true,station:old.station};
 s.ldBench=bench;return true;
}

export function ensureCrew(s){
 ensureStaffProgress(s);
 for(const role of Object.keys(CREW_ROLES)){
  const raw=s.crew[role]||{};
  raw.hired=!!raw.hired;raw.meals=Math.max(0,Math.min(3,Number(raw.meals)||0));
  raw.feed??=null;if(role==='helper'||role==='helper2')raw.station=Number.isInteger(raw.station)&&raw.station>=0&&raw.station<ensureKitchen(s).slots.length?raw.station:role==='helper2'?2:0;
  s.crew[role]=raw;
 }
 s.staffFoodCost??=0;
 return s.crew;
}
export function hireCrew(s,role){
 if(cloudDinerEnabled(s)&&!s.cloudProgress.flags?.[role])return false;
 if(nfProgressive(s)||!(['prep','upgrade'].includes(s.phase)||ldCrewEnabled(s)&&s.phase==='forecast')||!CREW_ROLES[role]||role==='helper2'||role==='waiter2'&&(activeWorld(s)!=='cloud'||localStars(s)<1))return false;
 const c=ensureCrew(s)[role],price=CREW_ROLES[role].hireCost;
 if(c.hired||s.coins<price||!transact(s,`crew-hire-${role}`,'crew_hire',{},-price))return false;
 c.hired=true;c.onDuty=true;if(ldCrewEnabled(s)){c.ldId=ldCrewId(s,role);c.ldJoinedDay=(s.cycle-1)*3+s.day;c.ldMastery??={};}return true;
}
export function assignCrew(s,position,role='helper'){
 if(s.phase!=='prep'||!['helper','helper2'].includes(role))return false;
 const crew=ensureCrew(s),c=crew[role];
 if(!c?.hired||!Number.isInteger(position)||position<0||position>=ensureKitchen(s).slots.length||c.station===position)return false;
 const other=role==='helper'?'helper2':'helper';
 // Keep priority positions independent: an occupied choice cannot silently move someone else.
 if(crew[other]?.hired&&crew[other].station===position)return false;
 c.station=position;return true;
}
export function activeCrewMeal(s,role){
 const c=ensureCrew(s)[role];return c?.hired&&c.feed?.day===kitchenDayKey(s)?c.feed:null;
}
export function crewEffects(s){
 const crew=ensureCrew(s),helper=crew.helper,helper2=crew.helper2,waiter=crew.waiter,waiter2=crew.waiter2;
 const f=activeCrewMeal(s,'helper'),f2=activeCrewMeal(s,'helper2'),w=activeCrewMeal(s,'waiter');
 const hr=f?.recipeId?RECIPES[f.recipeId]:null,h2r=f2?.recipeId?RECIPES[f2.recipeId]:null,wr=w?.recipeId?RECIPES[w.recipeId]:null;
 const helperActive=helper.hired&&helper.onDuty,helper2Active=helper2.hired&&helper2.onDuty,waiterActive=waiter.hired&&waiter.onDuty;
 const helperBase=helperActive?1+(helper.meals>=3?1:0)+(helper.level>=2?1:0):0;
 const helperMeal=helperActive&&hr?(hr.tags.includes('辣')&&ensureKitchen(s).slots[helper.station].type==='WOK'?2:hr.tags.includes('菌香')?1:0)+(f.quality>=85?1:0)+(f.craftBonus?.role==='helper'&&ensureKitchen(s).slots[helper.station].type==='WOK'?Math.min(1,f.craftBonus.bonus):0):0;
 const helper2Base=helper2Active?1+(helper2.meals>=3?1:0)+(helper2.level>=2?1:0):0;
 const helper2Meal=helper2Active&&h2r?(h2r.tags.includes('辣')&&ensureKitchen(s).slots[helper2.station]?.type==='WOK'?2:h2r.tags.includes('菌香')?1:0)+(f2.quality>=85?1:0):0;
 const waiter2Active=activeWorld(s)==='cloud'&&waiter2.hired&&waiter2.onDuty;
 const waiterBase=waiterActive?3+(waiter.meals>=3?1:0)+(waiter.level>=2?2:0)+(waiter.level>=3?1:0):0;
 const waiterMeal=waiterActive&&wr?(wr.tags.includes('温和')?6:wr.tags.includes('菌香')?4:2)+(w.quality>=85?2:0)+(w.craftBonus?.role==='waiter'?Math.min(1,w.craftBonus.bonus):0):0;
 return {helper:{hired:helperActive,station:helper.station,seconds:Math.min(4,helperBase+helperMeal),fed:helperActive&&!!f,recipeId:f?.recipeId||null,meals:helper.meals,level:helper.level,...(ldCrewEnabled(s)?{ldSpecialty:ldCrewProfile(s,'helper')?.specialty||null,ldMastery:{...helper.ldMastery}}:{}),salary:helperActive?crewWage('helper',helper.level):0},helper2:{hired:helper2Active,station:helper2.station,seconds:Math.min(4,helper2Base+helper2Meal),fed:helper2Active&&!!f2,recipeId:f2?.recipeId||null,meals:helper2.meals,level:helper2.level,...(ldCrewEnabled(s)?{ldSpecialty:ldCrewProfile(s,'helper2')?.specialty||null,ldMastery:{...helper2.ldMastery}}:{}),salary:helper2Active?crewWage('helper2',helper2.level):0},waiter:{hired:waiterActive,...(waiterActive&&nfProgressive(s)?{serviceStyle:ldCrewId(s,'waiter')}:{}),patience:Math.min(12,waiterBase+waiterMeal+(waiterActive&&nfProgressive(s)&&ldCrewId(s,'waiter')==='deer'?2:0)+(waiterActive&&ldCrewProfile(s,'waiter')?.specialty==='SERVICE'?1:0)+(waiterActive&&ldCrewEnabled(s)&&waiter.ldMastery?.SERVICE>=12?1:0)),fed:waiterActive&&!!w,recipeId:w?.recipeId||null,meals:waiter.meals,level:waiter.level,salary:waiterActive?crewWage('waiter',waiter.level):0},waiter2:{hired:waiter2Active,patience:waiter2Active?Math.min(3,2+(waiter2.level>=2?1:0)):0,level:waiter2.level,salary:waiter2Active?crewWage('waiter2',waiter2.level):0,fed:waiter2Active&&!!activeCrewMeal(s,'waiter2')}};
}
export function feedCrew(s,role,recipeId){
 if(s.phase!=='prep'||!CREW_ROLES[role]||!s.recipes[recipeId]||!chapterRecipeAvailable(s,recipeId))return false;
 const c=ensureCrew(s)[role],r=RECIPES[recipeId],craft=recipeCraftSnapshot(s,recipeId);
 if(!craft||!c.hired||!c.onDuty||activeCrewMeal(s,role)||!canUse(s,craft.ingredientIds))return false;
 const txn=`crew-meal-${kitchenDayKey(s)}-${role}`;
 if(!consume(s,craft.ingredientIds,txn))return false;
 const specific=RECIPE_PROFILES[recipeId]?.crewSpecific;
 const craftBonus=specific&&specific.style===craft.style&&(specific.role===role||role==='helper2'&&specific.role==='helper')?{role,bonus:Math.min(1,Number(specific.bonus)||0)}:null;
 c.feed={day:kitchenDayKey(s),recipeId,quality:craft.quality,variantId:craft.variantId,craftBonus,ingredients:[...craft.ingredientIds]};c.meals=Math.min(3,c.meals+1);
 s.staffFoodCost+=craft.ingredientIds.reduce((sum,id)=>sum+ING[id].cost,0);
 return true;
}
export function save(s,key=SAVE_KEY){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
export function load(key=SAVE_KEY){try{
const s=JSON.parse(localStorage.getItem(key));
if(s?.version!==4||!PHASES.includes(s.phase))return null;
if(s.cb3Trial&&s.phase==='prep')s.prepReachedDay=kitchenDayKey(s);
if(s.service){s.service.walkable??=false;if(s.service.walkable){s.service.hero??=newServiceHero();s.service.hero.dwell??=0;s.service.hero.dwellZone??=null;if(!['0.7.5','0.9.0'].includes(s.service.sceneVersion)){s.service.sceneVersion='0.9.0';s.service.hero.x=.5;s.service.hero.y=.365;s.service.hero.dwell=0;s.service.hero.dwellZone=null;s.service.clockAccumulator=0;}}s.service.paused ??= true;s.service.breakAt ??= 0;s.service.breakUsed ??= false;s.service.breakSeen ??= [];s.service.events ??= [];s.service.treatUsed ??= false;
 s.service.kitchenSnapshot ??= structuredClone(ensureKitchen(s).slots);
 s.service.stationStats ??= {WOK:{count:0,secondsSaved:0},POT:{count:0,secondsSaved:0}};
 s.service.judgeOrderId ??= firstChallenge(s)?s.service.orders.at(-1)?.id:null;
 s.service.crew ??= clone(crewEffects(s));
 s.service.staffStats ??= {helperSeconds:0,helperOrders:0,waiterBonus:0,waiterOrders:0,waiterSaved:0};
 // v0.1 浏览器存档尚无固定桌位，按当前等餐顺序温和迁移。
 const active=s.service.orders.filter(o=>['queued','cooking'].includes(o.status));
 const taken=new Set(active.map(o=>o.tableId).filter(x=>x!==undefined));
 for(const o of active){if(o.tableId==null){const n=[0,1].find(i=>!taken.has(i));if(n!==undefined){o.tableId=n;taken.add(n)}}o.seatId??=0;}
 }
settleCloudRoster(s);ensureKitchen(s);ensureCrew(s);ensureManagement(s);ensureChapterProgress(s);ensureRecipeVariants(s);s.prepVariants??={};s.dining??={tableCount:2};s.premiumMenu??=null;s.guestRelationships??={};ensureGuestDex(s);s.history??=[];if(s.market?.dayKey!==kitchenDayKey(s))s.market=null;if(s.service)s.service.tableCount??=s.dining.tableCount;
s.bagSlots = s.bagSlots===6?8:s.bagSlots===7?10:s.bagSlots===8&&s._bagMigrated!==true&&s._v08Save!==true?12:s.bagSlots;
s._bagMigrated=true;s._v08Save=true;s.selectedWeaponSlot??=0;
if(s.field){s.field.capacity??=s.bagSlots;s.field.capacity=Math.max(s.field.capacity,s.bagSlots);syncFieldBagStacks(s.field);s.field.weapon??=fieldWeaponSnapshot(s);if(!s.field.segmentIndex){s.field.segmentIndex=3;s.field.segmentStatus='active';s.field.legacyField=true;}}
if(s.cook)s.cook.flame ??= 0;
retireLDLegacyServiceEvents(s);
return s;
}catch{return null}}
export function today(s){return activeWorld(s)==='cloud'?{name:s.day===3?'航船停泊夜':'云港晚餐',hint:s.day===3?'航船客人今晚到港，饱腹和轻盈的料理都有需求':'本地食客期待云谷米与清爽菜',segments:['cloud_weaver','cloud_docker','stargazer','cloud_weaver','cloud_docker','family','regular']}:s.cycle>1&&s.day===3?FORECAST[(s.cycle-1)%2]:FORECAST[(s.day-1)%3]}
export function transact(s,id,type,items={},amount=0){if(!uniqueAdd(s.ledger,id,type,{items,amount,day:s.day,cycle:s.cycle}))return false;for(const [ing,n] of Object.entries(items)){s.inventory[ing]=(s.inventory[ing]||0)+n;if(s.inventory[ing]<0)throw Error('库存不足 '+ing)}s.coins+=amount;return true}
export function canUse(s,ids,forPremium=false){const held=forPremium?{}:premiumReserved(s);return Object.entries(countIds(ids)).every(([id,n])=>(s.inventory[id]||0)-(held[id]||0)>=n)}
export function countIds(ids){const o={};for(const id of ids)o[id]=(o[id]||0)+1;return o}
export function consume(s,ids,txn,forPremium=false){if(!canUse(s,ids,forPremium))return false;return transact(s,txn,'consume',Object.fromEntries(Object.entries(countIds(ids)).map(([id,n])=>[id,-n]))) }
export function nextPhase(s,phase){if(s.cb3Trial&&phase==='prep')s.prepReachedDay=kitchenDayKey(s);s.phase=phase;s.step++;return s}
// Navigate within a work period, not across a gameplay boundary. Do not
// advance the transaction sequence or clear any chosen/crafted resources.
// Before the first real preparation transaction, changing the menu is reversible.
export function nfCanReturnToMenu(s){
 return (nfProgressive(s)||cloudDinerEnabled(s))&&!!formalCBChapter(s)&&s.phase==='prep'&&!s.service&&!s.cook&&!s.researchReceipt&&!(s.prepCost>0)&&!Object.values(s.prep||{}).some(n=>n>0)&&!Object.values(s.prepVariants||{}).some(v=>Array.isArray(v)&&v.length);
}
export function switchWorkstation(s,target){
 const morning=!s.field&&!s.cook&&((s.phase==='forecast'&&target==='field')||(s.phase==='field'&&target==='forecast'));
 const midday=!s.cook&&!s.researchReceipt&&((s.phase==='research'&&target==='menu')||(s.phase==='menu'&&target==='research'));
 if(!morning&&!midday&&!(target==='menu'&&nfCanReturnToMenu(s)))return false;
 if(s.phase==='research')dismissHearthRetry(s);
 if(s.cb3Trial&&s.phase==='prep')s.prepReachedDay=kitchenDayKey(s);
 s.phase=target;return true;
}

const portLunches={
 cloud_rice_chicken:{type:'first_enemy_hit',base:'热饭垫肚 · 抵消第一次敌人造成的伤害'},
 sour_rice:{type:'risk_move',base:'酸果提神 · 危险航路步速提高 5%'}
};
export function bentoProfile(s,id){
 if(cloudDinerEnabled(s)&&s.cloudProgress.flags?.wind&&Object.hasOwn(portLunches,id))return portLunches[id];
 return RECIPE_PROFILES[id]?.bentoSpecific;
}
export function availableBento(s){
 if(formalCBChapter(s))return s.cbBuild.collection.filter(v=>bentoProfile(s,v.recipeId)&&chapterRecipeAvailable(s,v.recipeId)).map(v=>{const craft=compileCBDeck([v])[v.recipeId],profile=bentoProfile(s,v.recipeId);return {recipeId:v.recipeId,variantId:v.variantId,name:RECIPES[v.recipeId].name,craft,description:profile.base,enhanced:!!profile.preferredStyle&&craft.style===profile.preferredStyle,canPrepare:canUse(s,craft.ingredientIds)};});
 ensureRecipeVariants(s);
 return Object.keys(s.recipes||{}).filter(id=>RECIPE_PROFILES[id]?.bentoSpecific&&chapterRecipeAvailable(s,id)).map(id=>{
  const craft=recipeCraftSnapshot(s,id),profile=RECIPE_PROFILES[id].bentoSpecific;
  return {recipeId:id,name:RECIPES[id].name,craft,
   description:profile.base,
   enhanced:craft?.style===profile.preferredStyle,
   canPrepare:craft&&canUse(s,craft.ingredientIds)};
 });
}
// Bento is one purchased meal per day and is locked before departure.
// Its buff is recipe-specific; a shared cooking word never grants global power.
export function prepareBento(s,recipeId,variantId=null){
 if(!['forecast','field'].includes(s.phase)||s.field||s.bento?.day===kitchenDayKey(s))return false;
 const p=bentoProfile(s,recipeId);
 if(!s.recipes?.[recipeId]||!p||!chapterRecipeAvailable(s,recipeId))return false;
 const craft=formalCBChapter(s)?availableBento(s).find(x=>x.recipeId===recipeId&&x.variantId===variantId)?.craft:recipeCraftSnapshot(s,recipeId);
 if(!craft||!canUse(s,craft.ingredientIds))return false;
 const txn='bento-'+kitchenDayKey(s);
 if(!consume(s,craft.ingredientIds,txn))return false;
 s.bento={day:kitchenDayKey(s),recipeId,variantId:craft.variantId,
  styleLabel:craft.styleLabel,kind:p.type,
  enhanced:!!p.preferredStyle&&craft.style===p.preferredStyle,
  ingredients:[...craft.ingredientIds],used:false};
 return true;
}
const FOREST_ZONES={
 safe:[{id:'glow_mushroom',name:'幽光菌地',description:'菌菇与鸡肉 · 常规探索',danger:false,target:'mushroom'},
       {id:'old_tree_edge',name:'古树外缘',description:'高危孢雾 · 第三段菇王',danger:true,target:'mushroom'}],
 finishSafe:[{id:'forest_garden',name:'林地菜圃',description:'平稳补充蔬菜与蘑菇',danger:false,target:'cabbage'},
       {id:'forest_secret',name:'菌光秘径',description:'更多菌菇与奇遇',danger:false,target:'mushroom'}],
 finishBoss:[{id:'spore_gate',name:'孢巢正门',description:'更多食材怪 · 孢冠菇王',danger:true,target:'mushroom'},
       {id:'spore_roots',name:'枯根侧道',description:'更复杂地形 · 孢冠菇王',danger:true,target:'mushroom'}]
};
const SPRING_ZONES={
 safe:[{id:'steam_crack',name:'蒸汽裂隙',description:'火椒与肉类 · 常规探索',danger:false,target:'chili'},
       {id:'ember_edge',name:'赤焰外缘',description:'高危热泉 · 第三段椒王',danger:true,target:'chili'}],
 finishSafe:[{id:'steam_lake',name:'温泉食材滩',description:'稳定火椒与土豆',danger:false,target:'potato'},
       {id:'spring_market',name:'裂隙秘泉',description:'有机会发现更多香料',danger:false,target:'chili'}],
 finishBoss:[{id:'ember_gate',name:'熔岩正坡',description:'密集小怪 · 熔壳椒王',danger:true,target:'chili'},
       {id:'ember_side',name:'蒸汽绕行',description:'更多喷气地形 · 熔壳椒王',danger:true,target:'chili'}]
};
// v0.13-H: displayed routes express material strategy, not a 'better/worse'
// difficulty tier. Older in-progress expeditions still use the historical
// FOREST_ZONES/SPRING_ZONES via targetMode !== 'ecology'.
const ECOLOGY_ZONES={
 forest:{
  gathering:[
   {id:'forest_garden',name:'野蔬采集圃',description:'包菜、土豆与蒜瓣 · 菜圃集中采集',danger:false},
   {id:'glow_mushroom',name:'幽光菌沼',description:'蘑菇密集 · 少量菌怪巡视',danger:false}],
  hunting:[
   {id:'herb_path',name:'野牛觅食草场',description:'野牛、鸡怪 · 狩猎补肉',danger:true},
   {id:'glow_mushroom',name:'孢怪栖息沼',description:'孢怪与鸡怪 · 菌菇和肉类',danger:true}],
  forageFinish:f=>f.zoneId==='forest_garden'?
   {id:'forest_secret',name:'菌光秘径',description:'蘑菇采集 · 最后补一包菌香',danger:false}:
   {id:'forest_garden',name:'深林采集圃',description:'蔬菜采集 · 最后补齐根茎',danger:false},
  bossFinal:[
   {id:'spore_gate',name:'孢巢正门',description:'孢怪密集 · 菌王孢心',danger:true},
   {id:'spore_roots',name:'枯根兽径',description:'野牛更多 · 菌王孢心',danger:true}]
 },
 spring:{
  gathering:[
   {id:'steam_lake',name:'矿泉晶池',description:'土豆、洋葱 · 根茎类聚集',danger:false},
   {id:'steam_crack',name:'蒸汽裂隙',description:'火椒、洋葱 · 蒸汽蟹巡视',danger:false}],
  hunting:[
   {id:'steam_crack',name:'蒸汽猎径',description:'蒸汽蟹、椒怪 · 战斗采料',danger:true},
   {id:'hot_spring_shallows',name:'蟹群浅滩',description:'蒸汽蟹与椒怪 · 土豆火椒',danger:true}],
  forageFinish:f=>f.zoneId==='steam_lake'?
   {id:'spring_market',name:'矿泉秘泉',description:'土豆与火椒 · 深层水岸采集',danger:false}:
   {id:'steam_lake',name:'晶池后湾',description:'土豆、洋葱 · 根茎丰收',danger:false},
  bossFinal:[
   {id:'ember_gate',name:'赤焰正坡',description:'椒怪密集 · 熔心椒晶',danger:true},
   {id:'ember_side',name:'焦土兽径',description:'野牛与蒸汽蟹 · 熔心椒晶',danger:true}]
 }
};
// Both starter cookware modes are owned from day one. Physical stations
// affect the combat level only while fitted: a stored spare always remains
// usable as a Lv1 expedition weapon, without changing the kitchen layout.
export function fieldWeaponChoices(s){
 const slots=ensureKitchen(s).slots;
 return ['WOK','POT',...(ensureKitchen(s).grillOwned?['GRILL']:[]),...(activeWorld(s)==='cloud'&&ensureKitchen(s).steamerOwned?['STEAM']:[])].map(type=>{
  const installed=slots.map((slot,index)=>({...slot,index}))
   .filter(slot=>slot.type===type)
   .sort((a,b)=>b.level-a.level||a.index-b.index)[0];
  return {type,level:ensureKitchen(s).mastery[type],slotIndex:installed?.index??null,
    fitted:!!installed,source:installed?'kitchen':'reserve'};
 });
}
export function selectedFieldWeaponType(s){
 if(s.selectedWeaponType==='GRILL'&&ensureKitchen(s).grillOwned)return 'GRILL';
 if(s.selectedWeaponType==='STEAM'&&activeWorld(s)==='cloud'&&ensureKitchen(s).steamerOwned)return 'STEAM';
 if(s.selectedWeaponType==='WOK'||s.selectedWeaponType==='POT')return s.selectedWeaponType;
 const slot=Math.min(1,Math.max(0,Number(s.selectedWeaponSlot)||0));
 const type=ensureKitchen(s).slots[slot].type;
 return type==='STEAM'&&!(activeWorld(s)==='cloud'&&ensureKitchen(s).steamerOwned)?'POT':type;
}
export function fieldWeaponSnapshot(s){
 // New game UI selects a cookware TYPE, not one of two physical kitchen slots.
 // Legacy saves that only saved selectedWeaponSlot keep their previous behavior.
 const type=selectedFieldWeaponType(s);
 const choice=fieldWeaponChoices(s).find(x=>x.type===type);
 return {slotIndex:choice.slotIndex,type,level:choice.level,source:choice.source,
  attackId:type==='STEAM'?'mist_pulse':type==='GRILL'?'fork_thrust':type==='WOK'?'wok_sweep':'pot_onion',skillId:type==='STEAM'?'mist_field':type==='GRILL'?'fork_flame':type==='WOK'?'wok_guard':'pot_pressure'};
}
export function selectFieldWeapon(s,selection){
 if(s.phase!=='field'||s.field)return false;
 // Retain the old numeric input for existing integrations and tests.
 if(Number.isInteger(selection)&&[0,1].includes(selection)){
  const kitchen=ensureKitchen(s);s.selectedWeaponSlot=selection;
  s.selectedWeaponType=kitchen.slots[selection].type;return true;
 }
 if(!fieldWeaponChoices(s).some(x=>x.type===selection))return false;
 s.selectedWeaponType=selection;
 const selected=fieldWeaponChoices(s).find(x=>x.type===selection);
 if(selected.slotIndex!==null)s.selectedWeaponSlot=selected.slotIndex;
 return true;
}
export function syncFieldBagStacks(f){
 if(!f)return [];
 const stacks=[];
 for(const [id,number] of Object.entries(f.bag||{})){
  let n=Math.max(0,Math.trunc(number)||0),j=0;
  while(n>0){const quantity=Math.min(3,n);stacks.push({stackId:id+'-'+j++,ingredientId:id,quantity});n-=quantity;}
 }
 f.bagStacks=stacks;return stacks;
}
export function fieldBagSlotsUsed(f){return syncFieldBagStacks(f).length}
export function addFieldBag(f,id,count){
 if(!f||!ING[id]||!Number.isInteger(count)||count<1)return 0;
 let gained=0;
 while(gained<count){
  const n=f.bag?.[id]||0;
  const used=fieldBagSlotsUsed(f),needsNew=n%3===0;
  if(needsNew&&used>=f.capacity)break;
  const accepted=Math.min(count-gained,3-(n%3));
  f.bag[id]=n+accepted;gained+=accepted;
 }
 syncFieldBagStacks(f);if(f.ecologyStats)f.ecologyStats.collected+=gained;return gained;
}
import {portChoices,portFirst,portCourse,portLand} from './cloud_voyage.js?v=cb3-cloud02';
export function fieldBranchChoices(f){
 if(f.voyage)return portChoices(f);
 if(f.ruin)return ruinBranchChoices(f);
 if(f.region==='cloud'){
  if(f.segmentIndex===1)return f.dangerCommitment?
   [{id:'cloud_roost',name:'雷羽巢缘',description:'雷羽蛋与战斗掉落',danger:true},{id:'cloud_gust',name:'乱流侧道',description:'更多巢穴怪与酸铃果',danger:true}]:
   [{id:'cloud_garden',name:'浮岛菜圃',description:'云谷米与浮苔叶',danger:false},{id:'cloud_roost',name:'雷羽巢缘',description:'雷羽蛋，怪物更多',danger:true}];
  if(f.segmentIndex===2)return f.dangerCommitment?
   [{id:'cloud_gust',name:'风暴回廊',description:'高风险雷羽蛋',danger:true},{id:'cloud_pass',name:'商道险径',description:'风道与浮苔叶',danger:true}]:
   [{id:'cloud_pass',name:'云港回程',description:'安全采集与撤离',danger:false},{id:'cloud_gust',name:'风暴回廊',description:'自选高风险终点',danger:true}];
  return [];
 }
 if(f.targetMode==='ecology'){
  const eco=ECOLOGY_ZONES[f.region==='spring'?'spring':'forest'];
  if(f.segmentIndex===1)return f.dangerCommitment?eco.hunting:eco.gathering;
  if(f.segmentIndex===2){
   if(f.dangerCommitment)return eco.bossFinal;
   return [eco.forageFinish(f),eco.bossFinal[0]];
  }
  return [];
 }
 // Old ongoing runs retain their old exploration branch contract.
 const zones=f.region==='spring'?SPRING_ZONES:FOREST_ZONES;
 return f.segmentIndex===1&&!f.dangerCommitment?zones.safe:
   f.dangerCommitment?zones.finishBoss:
   f.segmentIndex===2?[
    zones.finishSafe[0],
    {...zones.finishBoss[0],name:f.region==='spring'?'赤焰断坡':'古树孢巢',description:'危险终点 · 固定 Mini Boss'}
   ]:zones.safe;
}
export function enterField(s,route,companionId=null){
 if(s.cb3Trial&&activeWorld(s)==='cloud'&&s.cloudProgress?.harbor===1){
  if(s.phase!=='field'||s.field||companionId!==null)return false;
  const entry=portFirst(s,route);
  if(!entry)return false;
  s.route=route;
  s.field={...entry,weapon:fieldWeaponSnapshot(s),bento:s.bento?.day===kitchenDayKey(s)?clone(s.bento):null};
  return true;
 }
 if(s.phase!=='field'||s.field||!(activeWorld(s)==='cloud'?['cloud_safe','cloud_risk']:['safe','risk','spring_safe','spring_risk','ruins']).includes(route))return false;
 if(route.startsWith('spring_')&&!nfSpringUnlocked(s))return false;
 if(companionId!==null&&!nfFieldCompanionAvailable(s,companionId))return false;
 if(route==='ruins'){
  if(!canEnterHearthRuin(s))return false;
  s.route=route;
  s.field={route,hp:3,node:0,dailyTarget:null,targetMode:'ruin',bag:{},bagStacks:[],capacity:s.bagSlots||8,sequence:[],
   segmentIndex:1,segmentStatus:'active',dangerCommitment:true,selectedBranches:[],choices:[],weapon:fieldWeaponSnapshot(s),
   finished:false,ruinNotes:[],...mazeRoom(),...(companionId?{companionId}:{}),bento:s.bento?.day===kitchenDayKey(s)?clone(s.bento):null};
  return true;
 }
 const risk=route==='risk'||route==='spring_risk'||route==='cloud_risk';
 const startZone=route.startsWith('cloud')?(risk?'cloud_roost':'cloud_dock'):route==='risk'?'old_tree_edge':route==='spring_risk'?'ember_edge':
  route==='spring_safe'?'hot_spring_shallows':'herb_path';
 const target=getFieldBiome(startZone,route).primary;
 const sequence=risk?[{type:'gather',id:target,n:2,label:'定向采集'},{type:'danger',id:'beef',n:2,label:'野牛领地'},{type:'event',id:'mushroom',n:2,label:'菌菇奇遇'}]:
  [{type:'gather',id:target,n:2,label:'目标采集'},{type:'gather',id:s.day===2?'chili':'mushroom',n:3,label:'林间采集'},{type:'event',id:'chicken',n:2,label:'流浪农夫'}];
 s.route=route;
 const weatherId=ldWeatherId(s),weatherActive=ldWeatherActive(s);
 const encounterPlan=makeSpecialEncounterPlan(s,route),map=insertPlannedFieldEncounter(
  ldWeatherNodes(buildFieldMap({...s,fieldZoneId:startZone},route,target),weatherId,weatherActive),encounterPlan,1);
 s.field={route,hp:3,node:0,dailyTarget:null,targetMode:'ecology',target,bag:{},bagStacks:[],capacity:s.bagSlots||8,sequence,
  segmentIndex:1,segmentStatus:'active',encounterPlan,zoneId:startZone,
  zoneTitle:route==='cloud_risk'?'雷羽巢缘':route==='cloud_safe'?'云港风道':route==='risk'?'古树兽巢':route==='spring_risk'?'赤焰猎场':
   route==='spring_safe'?'热泉浅滩':'香草小径',
  dangerCommitment:risk,selectedBranches:[],choices:[],weapon:fieldWeaponSnapshot(s),
  finished:false,...map,...(companionId?{companionId}:{}),...(weatherId?{weatherId,weatherActive}:{}),bento:s.bento?.day===kitchenDayKey(s)?clone(s.bento):null};
 return true;
}
export function completeFieldSegment(s){
 const f=s.field;
 if(s.phase!=='field'||!f||f.settled||f.finished||f.segmentStatus!=='active')return false;
 if(!f.nodes?.some(n=>n.key==='target'&&n.claimed))return false;
 if(f.ruin&&!(f.segmentIndex===3?ruinWon(f):f.ruin.passed))return false;
 if(f.segmentIndex===3){
  if(f.dangerCommitment&&f.enemies?.some(e=>e.isBoss&&e.hp>0))return false;
  return settleField(s,'completed');
 }
 recordEcologySegment(f,'continued');
 f.segmentStatus='choice';f.choices=fieldBranchChoices(f).map((a,i)=>({...a,...(nfBoarRescuePending(s)&&f.region==='spring'&&f.segmentIndex===2&&a.danger?{description:a.description+' · 寻找小炭'}:{}),choiceId:f.segmentIndex+'-'+i}));
 return true;
}
export function chooseFieldBranch(s,choiceId){
 const f=s.field;
 if(s.phase!=='field'||!f||f.settled||f.segmentStatus!=='choice'||f.segmentIndex>=3)return false;
 const branch=f.choices?.find(a=>a.choiceId===choiceId);
 if(!branch)return false;
 if(f.voyage){
  if(!portChoices(f).some(next=>next.id===branch.id))return false;
  const history=[...f.voyage.history,f.zoneId];
  f.selectedBranches.push(choiceId);f.segmentIndex++;f.segmentStatus='active';f.choices=[];
  Object.assign(f,portCourse(s,branch.id,history));
  return true;
 }
 f.selectedBranches.push(branch.choiceId);f.dangerCommitment ||=branch.danger;
 f.segmentIndex++;f.zoneId=branch.id;f.zoneTitle=branch.name;f.segmentStatus='active';f.choices=[];
 if(f.ruin){
  Object.assign(f,ruinRoomMap(f.segmentIndex,branch.id,f.ruin.version??34));
  if(f.ruin.version===35&&f.hp===3&&['rest','dew'].includes(branch.id))f.ruin.reserve=branch.id;
  if(branch.id==='rest')f.hp=3;
  if(branch.id==='dew')f.hp=Math.min(3,f.hp+1);
  f.action=false;return true;
 }
 f.route=f.region==='cloud'?(f.dangerCommitment?'cloud_risk':'cloud_safe'):f.region==='spring'?(f.dangerCommitment?'spring_risk':'spring_safe'):(f.dangerCommitment?'risk':'safe');
 const segmentSeed=(f.segmentIndex*1307+branch.id.split('').reduce((n,c)=>n+c.charCodeAt(0),0)*17);
 const ecologicalTarget=f.targetMode==='ecology'?getFieldBiome(branch.id,f.route).primary:branch.target;
 const map=insertPlannedFieldEncounter(ldWeatherNodes(buildFieldMap({...s,seed:s.seed+segmentSeed,fieldZoneId:branch.id,fieldSegmentIndex:f.segmentIndex},f.route,ecologicalTarget),f.weatherId,f.weatherActive),f.encounterPlan,f.segmentIndex);
 for(const key of ['region','biome','bossSpawn','spawn','x','y','steps','worldW','worldH','worldVersion','scenery','visitedHazards','nodes','obstacles','hazards'])f[key]=map[key];
 if(map.nodes.some(n=>['merchant','traveler'].includes(n.kind)))f.specialNpcOpportunity=true;
 f.action=false;f.target=ecologicalTarget;f.harvestProgress=0;f.harvestNode=null;f.activeEvent=null;
 // HP, bag, bento, skill cooldown and equipped cookware persist across all three segments.
 return true;
}
export function bagCount(bag){return Object.values(bag).reduce((a,n)=>a+n,0)}
export function collectNode(s,choice='collect'){const f=s.field;if(!f||f.finished||f.node>=f.sequence.length)return {ok:false,message:'探索已结束'};const n=f.sequence[f.node];if(choice==='skip'){f.node++;return {ok:true,message:'绕过当前节点'};}if(n.type==='danger'){const hit=rand(s.seed+s.cycle*100+s.day*10+f.node)%3===0?2:1;f.hp-=hit;if(f.hp<=0){f.finished=true;return settleField(s,'faint')} }
const gain=addFieldBag(f,n.id,n.n);if(!gain)return {ok:false,message:'野外背包已满，先整理或撤离'};f.node++;if(f.node>=f.sequence.length)f.finished=true;return {ok:true,message:`收获 ${ING[n.id].name} ×${gain}${n.type==='danger'?' · 遭遇受伤':''}`};}
export function discardFieldStack(s,id,exactSlot=false){
 const f=s.field;if(s.phase!=='field'||!f||f.settled||f.finished)return false;
 const parts=String(id).split('-'),ingredient=ING[id]?id:parts.slice(0,-1).join('-');
 const n=f.bag?.[ingredient]||0;if(!n)return false;
 // The confirmation names a particular visible stack, including a partial last
 // one. Keep the old bulk API for callers that do not select a slot.
 const removing=exactSlot?syncFieldBagStacks(f).find(x=>x.stackId===id)?.quantity:
  ING[id]?n:Math.min(3,n);
 if(!removing)return false;
 if(n<=removing)delete f.bag[ingredient];else f.bag[ingredient]-=removing;
 syncFieldBagStacks(f);if(f.ecologyStats)f.ecologyStats.discarded+=removing;return true;
}
function recordEcologySegment(f,reason){
 if(!f.ecologyStats)return;f.encounterHistory??=[];
 if(f.encounterHistory.some(x=>x.segment===f.segmentIndex))return;
 f.encounterHistory.push({segment:f.segmentIndex,zone:f.biome?.zoneId,seconds:f.elapsed,reason,...f.ecologyStats,discardRate:(f.ecologyStats.carriedIn+f.ecologyStats.collected)?f.ecologyStats.discarded/(f.ecologyStats.carriedIn+f.ecologyStats.collected):0});
}
function fieldReceiptId(s){
 // An encore may start from a shop that already explored on this very
 // day. Its cloned ledger must retain that record without consuming it.
 return (s.encore35?'field-encore35-':'field-')+kitchenDayKey(s);
}
function hearthFieldReceipt(s){
 const id=fieldReceiptId(s);
 return s.ledger.find(x=>x.id===id&&x.type==='exploration');
}
export function canRetryHearthGuardian(s){
 const f=s?.field,offer=f?.ruin?.retryOffer;
 return !!(offer&&offer.day===kitchenDayKey(s)&&offer.step===s.step&&
  s.phase==='research'&&!s.cook&&!s.researchReceipt&&!s.service&&canEnterHearthRuin(s)&&
  f.route==='ruins'&&f.ruin.room===3&&f.segmentIndex===3&&!f.ruin.retried&&!f.ruin.defeated&&
  f.settled&&f.reason==='faint'&&f.hp===0&&f.finished&&
  f.enemies?.some(e=>e.ruinBoss&&e.hp>0)&&hearthFieldReceipt(s));
}
export function dismissHearthRetry(s){
 const r=s.field?.ruin;
 if(!r?.retryOffer)return false;
 delete r.retryOffer;
 return true;
}
export function retryHearthGuardian(s){
 if(!canRetryHearthGuardian(s))return false;
 const f=s.field;
 dismissHearthRetry(s);
 // A new encounter, never a rewind. The first bag has already been settled.
 // Carry only the equipped gear, companion, chosen blessing and actual meal.
 const room=ruinRoomMap(3,f.ruin.choice,f.ruin.version??34);
 room.ruin.retried=true;
 if(f.maze?.id==='boss')room.maze=clone(f.maze);
 s.field={route:'ruins',hp:3,node:0,dailyTarget:null,targetMode:'ruin',bag:{},bagStacks:[],capacity:f.capacity,sequence:[],
  segmentIndex:3,segmentStatus:'active',dangerCommitment:true,selectedBranches:[...f.selectedBranches],choices:[],
  weapon:clone(f.weapon),...(f.companionId?{companionId:f.companionId}:{}),bento:f.bento?clone(f.bento):null,
  finished:false,action:false,...(f.ruinNotes?{ruinNotes:[...f.ruinNotes]}:{}),...room};
 nextPhase(s,'field');return true;
}
export function settleField(s,reason='retreat'){
 const f=s.field;if(!f||f.settled)return false;
 const retry=f.ruin?.retried;
 // On a rematch, display the immutable first receipt and do not even try to
 // credit a second transaction, including on retreat or a second defeat.
 const receipt=retry?hearthFieldReceipt(s):null;
 const items=retry?{...receipt?.items}:{...f.bag};
 if(!retry&&reason==='faint')for(const id of Object.keys(items)){items[id]=Math.ceil(items[id]/2);if(items[id]===0)delete items[id]}
 f.settled=true;f.reason=reason;f.winnings=items;
 const settled=!retry&&transact(s,fieldReceiptId(s),'exploration',items);
 if((settled||receipt)&&ruinWon(f)&&reason!=='faint')recordHearthGuardian(s,f);
 if(activeWorld(s)==='cloud'&&settled&&(!f.voyage||Object.values(items).some(n=>n>0))){
  s.cloudProgress??={explored:false,servedLocal:0};s.cloudProgress.explored=true;
 }
 if(settled&&cloudDinerEnabled(s)){
  portLand(s,f,reason);
  if(f.voyage&&s.cloudProgress.flags?.wind&&(reason==='faint'||f.hp<=0))s.cloudProgress.rescued=true;
 }
 if(settled&&nfBoarRescuePending(s)&&f.nfRescue?.status==='escort'&&f.hp>0&&['retreat','completed'].includes(reason))s.nfStory.boarRescued=true;
 if(settled){recordEcologySegment(f,reason);
  if(f.encounterPlan?.version==='0.11-C'){
   s.encounterProgress??={misses:0};
   if(f.specialNpcOpportunity)s.encounterProgress.misses=0;
   else if(reason==='completed'&&f.segmentIndex===3)s.encounterProgress.misses=Math.min(2,(s.encounterProgress.misses||0)+1);
  }
 }
 if(settled&&f.bossDefeated&&(items.mushroom_heart||items.ember_pepper||items.gale_core)){s.bossCleared??={};s.bossCleared[f.bossDefeated]=true;}
 nextPhase(s,'research');
 if(settled&&reason==='faint'&&f.ruin?.room===3&&f.hp===0&&f.finished&&canEnterHearthRuin(s)){
  f.ruin.retryOffer={day:kitchenDayKey(s),step:s.step};
 }
 return true;
}
export function skipField(s){if(s.phase!=='field'||s.field)return false;nextPhase(s,'research');return true}
export function buyCloudBasket(s){return takeCloudBasket(s,transact)}
export function purchase(s,id,n=1){
 if(!['forecast','field','research','menu','prep'].includes(s.phase)||(s.field&&!s.field.settled)||!ING[id]||!(activeWorld(s)==='cloud'?CLOUD_MARKET_STAPLES:MARKET_ROTATION_STAPLES).includes(id)||!Number.isInteger(n)||n<1||n>5)return false;
 const item=ensureDailyMarket(s).goods[id];
 if(!item||item.stock<n||s.coins<item.price*n)return false;
 if(!transact(s,`buy-${s.cycle}-${s.day}-${s.step++}`,'purchase',{[id]:n},-item.price*n))return false;
 item.stock-=n;return true;
}
export function startCook(s,ids,method='stir',context='research',orderId=null){if(formalCBChapter(s)&&context==='research')return false;const premium=!!(context==='service'&&s.service?.orders?.find(o=>o.id===orderId)?.premium);if(!['stir','stew'].includes(method)||!['research','service'].includes(s.phase)||s.cook||ids.length<2||ids.length>3||!canUse(s,ids,premium))return false;const txn=`cook-${s.cycle}-${s.day}-${s.step++}`;if(context==='research'&&s.phase!=='research')return false;const tiles=Array(9).fill(null);const defaults=[0,1,4];ids.forEach((id,i)=>tiles[defaults[i]]={id,heat:0});s.cook={context,orderId,method,tiles,movedThisBeat:false,beats:0,adj:{spice:0,umami:0},effects:[],flame:0,txn};return true}
export function moveTile(s,from,to){const c=s.cook;if(!c||c.beats>=3||(c.beats>0&&c.movedThisBeat)||from<0||from>8||to<0||to>8)return false;[c.tiles[from],c.tiles[to]]=[c.tiles[to],c.tiles[from]];if(c.beats>0)c.movedThisBeat=true;return true}
const neighbors=(p,q)=>Math.abs(Math.floor(p/3)-Math.floor(q/3))+Math.abs(p%3-q%3)===1;
export function setFlame(s,flame){
 if(!s.cook||s.cook.beats>=3||![-1,0,1].includes(flame))return false;
 s.cook.flame=flame;return true;
}
// 甩锅让整圈食材顺时针移动一格（中心不动），与一次换位互斥。
export function tossWok(s){
 const c=s.cook;
 if(!c||c.beats>=3||(c.beats>0&&c.movedThisBeat))return false;
 const ring=[0,1,2,5,8,7,6,3],old=ring.map(i=>c.tiles[i]);
 ring.forEach((pos,i)=>{c.tiles[pos]=old[(i+ring.length-1)%ring.length]});
 if(c.beats>0)c.movedThisBeat=true;
 return true;
}
export function previewHeat(c){
 const heatMap=c.method==='stir'?[1,2,1,2,3,2,1,2,1]:[1,1,1,1,2,1,1,1,1];
 return c.tiles.map((tile,p)=>tile?Math.max(0,heatMap[p]+(c.flame||0))+tile.heat:null);
}
export function beat(s){const c=s.cook;if(!c||c.beats>=3)return false;for(let p=0;p<9;p++){const tile=c.tiles[p];if(!tile)continue;const center=p===4,corner=[0,2,6,8].includes(p);tile.heat+=Math.max(0,(c.method==='stir'?(center?3:corner?1:2):(center?2:1))+(c.flame||0))}
const find=id=>c.tiles.findIndex(v=>v?.id===id);const meat=c.tiles.findIndex(v=>['beef','chicken'].includes(v?.id));const chili=find('chili'),garlic=find('garlic'),mush=find('mushroom');
if(meat>=0&&chili>=0&&neighbors(meat,chili))c.adj.spice++;
if(meat>=0&&mush>=0&&neighbors(meat,mush))c.adj.umami++;
if(garlic===4&&c.method==='stir'&&c.tiles[4].heat>=3&&c.tiles.some((v,p)=>v&&p!==4&&neighbors(p,4)&&v.heat>0))c.effects.push('蒜香爆锅');
c.beats++;c.movedThisBeat=false;c.flame=0;return true;}
export function cookOutcome(c,tech=false){const tiles=c.tiles.filter(Boolean),ids=tiles.map(t=>t.id),k=tiles.length;const good=tiles.map(x=>{let h=x.heat;if(tech&&c.method==='stir'&&h>ING[x.id].hi)h--;return h>=ING[x.id].lo&&h<=ING[x.id].hi});const undersafe=tiles.some(x=>['beef','chicken'].includes(x.id)&&x.heat<4);const match=(ids,need)=>ids.length===need.length&&need.every(id=>ids.includes(id));
let id=null;
if(match(ids,['beef','chili','garlic'])&&c.method==='stir'&&c.adj.spice>=2&&c.effects.includes('蒜香爆锅'))id='flame_beef';
else for(const [key,r] of Object.entries(RECIPES)){if(key==='flame_beef'||r.method!==c.method)continue;if(match(ids,r.ids)||(r.also||[]).some(x=>match(ids,x))){id=key;break}}
let heatScore=tiles.reduce((v,x)=>{let h=x.heat;if(tech&&c.method==='stir'&&h>ING[x.id].hi)h--;let distance=h<ING[x.id].lo?ING[x.id].lo-h:Math.max(0,h-ING[x.id].hi);return v+(distance===0?60/k:distance===1?35/k:distance===2?15/k:0)},0);
const effects=[...new Set([...c.effects,...(c.adj.spice>=2&&good.every(Boolean)?['辛香入味']:[]),...(c.adj.umami>=2&&good.every(Boolean)?['浓鲜融合']:[]),...(ids.includes('cabbage')&&good[ids.indexOf('cabbage')]?['爽脆']:[])])];
let synergy=effects.length>=2?25:effects.length?18:10;let technique=id?15:0;let quality=clamp(Math.round(heatScore+synergy+technique),0,100);const sellable=Boolean(id)&&!undersafe&&quality>=40;return {recipeId:id,quality,heatScore:Math.round(heatScore),effects,ids,tiles:clone(c.tiles),sellable,reason:!id?'未匹配已开放的料理配方':undersafe?'肉类未达到安全熟度':quality<40?'火候偏差过大':'成功',heat:tiles.map(t=>({id:t.id,heat:t.heat,ideal:`${ING[t.id].lo}–${ING[t.id].hi}`}))};}
export function finishCook(s){const c=s.cook;if(!c||c.beats!==3)return false;const r=cookOutcome(c,s.tech);const fee=c.context==='research',premium=!!(!fee&&s.service?.orders?.find(o=>o.id===c.orderId)?.premium);const ok=consume(s,r.ids,c.txn,premium);if(!ok)return false;if(premium)s.service.premiumConsumed=(s.service.premiumConsumed||0)+1;s.lastCook=r;s.cook=null;if(fee&&r.sellable){s.recipes[r.recipeId]=Math.max(s.recipes[r.recipeId]||0,Math.min(r.quality,90));s.learned[r.recipeId]=true;}if(!fee&&s.service){s.manualCost+=materialCost(r.ids);const order=s.service.orders.find(o=>o.id===c.orderId);if(order&&order.status==='queued'){order.manual={quality:r.quality,sellable:r.sellable,recipeId:r.recipeId};order.manualMaterialsConsumed=true;order.manualTimePaid=false;}}return r;}
export function synergyFor(menu,crafts=null){const rs=[...new Set(menu)].map(id=>RECIPES[id]&&({...RECIPES[id],tags:crafts?.[id]?.recipeTags||RECIPES[id].tags})).filter(Boolean);if(rs.some(r=>r.tags.includes('辣')&&r.tags.includes('肉'))&&rs.some(r=>r.station==='POT'))return '辛香暖胃';if(rs.filter(r=>r.tags.includes('菌香')).length>=2)return '菌香组合';return null}
export function canMenu(s){const formal=formalCBChapter(s);if(formal){const b=formalCBDeck(s,formal.deck);return b.valid&&JSON.stringify(s.menu)===JSON.stringify(b.variants.map(v=>v.recipeId));}if(s.cbExperiment){const e=s.cbExperiment,cap=[7,9,11,13][e.config.level-1];return s.menu.length>=3&&s.menu.length<=(e.config.level===4?4:3)&&new Set(s.menu).size===s.menu.length&&s.menu.every(id=>e.crafts[id]&&s.recipes[id]&&chapterRecipeAvailable(s,id)&&cookwareOwned(s,RECIPES[id]))&&s.menu.reduce((n,id)=>n+e.crafts[id].rarity,0)<=cap;}return s.menu.length===3&&s.menu.every(id=>s.recipes[id]&&chapterRecipeAvailable(s,id)&&cookwareOwned(s,RECIPES[id]))&&new Set(s.menu.map(id=>recipeCookware(RECIPES[id]))).size<=ensureKitchen(s).slots.length;}
export function selectMenuRecipe(s,slot,id){
 if(formalCBChapter(s))return false;
 if(s.phase!=='menu'||!Number.isInteger(slot)||slot<0||slot>2||!s.recipes?.[id]||!chapterRecipeAvailable(s,id)||!cookwareOwned(s,RECIPES[id]))return false;
 const next=[...s.menu];next[slot]=id;
 if(new Set(next.filter(x=>s.recipes?.[x]&&chapterRecipeAvailable(s,x)).map(x=>recipeCookware(RECIPES[x]))).size>ensureKitchen(s).slots.length)return false;
 s.menu=next;return true;
}
// A *forecast*, not a reservation: distribute expected guests evenly across
// the three selected dishes. Dishes may be duplicated in menu slots.
// Pre-cooked meals count as already supplied; their ingredients are not needed
// again. No material, gold, customer or save ledger mutations occur here.
export function prepStockForecast(s){
 const plan=serviceDayPlan(s,{walkable:true}),guestCount=plan.count;
 const menu=Array.isArray(s.menu)?formalCBRegularMenu(s):[];
 const planned={};
 if(menu.length){
  const base=Math.floor(guestCount/menu.length),extra=guestCount%menu.length;
  menu.forEach((id,i)=>{if(RECIPES[id])planned[id]=(planned[id]||0)+base+(i<extra?1:0)});
 }
 const required={};let afterPrep=0,coveredByPrep=0;
 for(const [id,plannedPortions] of Object.entries(planned)){
  const already=Math.min(plannedPortions,Math.max(0,s.prep?.[id]||0));
  coveredByPrep+=already;
  const toCook=Math.max(0,plannedPortions-already),craft=recipeCraftSnapshot(s,id);
  if(!craft)continue;
  afterPrep+=toCook;
  for(const ingredient of craft.ingredientIds)
   required[ingredient]=(required[ingredient]||0)+toCook;
 }
 const ingredients=Object.entries(required).map(([id,needed])=>{
  const have=Math.max(0,(s.inventory?.[id]||0)-(premiumReserved(s)[id]||0)),short=Math.max(0,needed-have);
  return {id,have,needed,short,remaining:have-needed};
 }).sort((a,b)=>b.short-a.short||b.needed-a.needed||a.id.localeCompare(b.id));
 const shortages=ingredients.filter(x=>x.short>0);
 const market=ensureDailyMarket(s);
 const purchasableShortages=shortages.filter(x=>
  (activeWorld(s)==='cloud'?CLOUD_MARKET_STAPLES:MARKET_ROTATION_STAPLES).includes(x.id)&&(market.goods[x.id]?.stock||0)>0);
 return {guestCount,portionsToCook:afterPrep,coveredByPrep,ingredients,shortages,
  shortageCount:shortages.length,purchasableShortages,purchasableCount:purchasableShortages.length,
  estimated:true};
}
// A marked serving is an existing portion, never an extra item. Seal only at opening.
export function cookoffCandidates(s){
 if(!s.cb3Trial||!firstChallenge(s)||!['prep','service'].includes(s.phase)||premiumMenuActive(s))return [];
 return formalCBRegularMenu(s).flatMap(id=>{
  const c=recipeCraftSnapshot(s,id);
  if(!c?.variantId||!(c.recipeTags||RECIPES[id]?.tags||[]).some(t=>t==='辣'||t==='爆香'))return [];
  const ready=(s.prep?.[id]||0)>0&&s.prepVariants?.[id]?.some(x=>x.variantId===c.variantId);
  return [{id,variantId:c.variantId,ready:!!ready,selected:s.management?.judgeHold===c.variantId&&!!ready}];
 });
}
export function markCookoffDish(s,id){
 if(s.phase!=='prep'||s.service)return false;
 const d=cookoffCandidates(s).find(c=>c.id===id&&c.ready);
 if(!d)return false;
 const m=ensureManagement(s);
 if(d.selected)delete m.judgeHold;else m.judgeHold=d.variantId;
 return true;
}
function prepMatch(v,list,variant,id){
 if(v?.cloudTicket){
  const held=list.findIndex(x=>x.variantId===variant&&x.cloudHold===id);
  if(held>=0)return held;
  // Unsigned seats release their remaining meal on cancellation or departure.
  return list.findIndex(x=>x.variantId===variant&&(!x.cloudHold||!v.orders.some(o=>o.id===x.cloudHold&&!['left','served','rejected'].includes(o.status))));
 }
 const first=list.findIndex(x=>x.variantId===variant);
 const hold=v?.judgePlate;
 if(first<0||!hold||hold.taken||hold.variantId!==variant||hold.forOrder===id)return first;
 return list.findIndex((x,i)=>i!==first&&x.variantId===variant);
}
export function prepDish(s,id){
 if(s.phase!=='prep'||!formalCBRegularMenu(s).includes(id)||!s.recipes[id])return false;
 const craft=recipeCraftSnapshot(s,id);if(!craft||!canUse(s,craft.ingredientIds))return false;
 if(!consume(s,craft.ingredientIds,'prep-'+s.cycle+'-'+s.day+'-'+s.step++))return false;
 s.prep[id]=(s.prep[id]||0)+1;
 s.prepVariants??={};(s.prepVariants[id]??=[]).push(clone(craft));
 s.prepCost+=materialCost(craft.ingredientIds);return true;
}
function customerFit(r,customerId,syn,craft=null){if(craft?.formulaId)r={...r,tags:craft.recipeTags};const customer=CUSTOMERS[customerId];let fit=clamp(50+r.tags.filter(t=>customer.likes.includes(t)).length*20-Math.max(0,(craft?.price??r.price)-customer.budget)*4,0,100);if(syn==='辛香暖胃'&&customerId==='adventurer'&&r.tags.includes('辣'))fit+=10;if(syn==='菌香组合'&&(customerId==='family'||customerId==='critic')&&r.tags.includes('菌香'))fit+=10;if(customerId==='adventurer'&&r.station==='GRILL'&&r.tags.includes('肉'))fit+=7;return clamp(fit+(craft?.guestFitDelta?.[customerId]||0),0,100)}
// NF12: independent, read-only feast preview; no future orders are generated.
export function nfFeastPreparation(s){
 if(!nfProgressive(s)||s.nfStory.wanwei!==true||s.chapterProgress?.stars!==2||!['forecast','prep'].includes(s.phase))return [];
 const snapshot=clone(s),menu=formalCBRegularMenu(snapshot),syn=synergyFor(menu,snapshot.cbExperiment?.crafts||formalCBChapter(snapshot)?.crafts);
 const options=[...new Set(menu)].filter(id=>snapshot.recipes[id]&&chapterRecipeAvailable(snapshot,id)&&RECIPES[id]).map(id=>{
  const craft=recipeCraftSnapshot(snapshot,id);
  const prepared=(snapshot.prepVariants?.[id]||[]).some(p=>p.variantId===craft.variantId);
  return {id,craft,available:canUse(snapshot,craft.ingredientIds)||prepared};
 });
 return FEAST_GUESTS.map(segment=>{
  const customer=CUSTOMERS[segment];
  const ranked=options.map(x=>({...x,score:customerFit(RECIPES[x.id],segment,syn,x.craft)})).sort((a,b)=>b.score-a.score||a.craft.price-b.craft.price||a.id.localeCompare(b.id));
  const best=ranked.find(x=>x.available)||ranked[0];
  return {segment,name:customer.name,likes:[...customer.likes],recipeId:best?.id||null,recipeName:best?RECIPES[best.id].name:null,fit:best?.score??null,available:best?.available||false};
 });
}
export function selectArrivalDish(s,o){
 // Only select food when the customer reaches the door: changing a menu at
 // intermission affects future orders, never rewrites an already seated order.
 const weather=s.service?.weatherActive&&!firstChallenge(s)&&!s.service.ratingAttempt&&!s.service.secondStarStage&&!s.service.thirdStarJudgeIds?.length?s.service.weatherId:null;
 const regularMenu=formalCBRegularMenu(s),syn=synergyFor(regularMenu,s.cbExperiment?.crafts||formalCBChapter(s)?.crafts),options=[...new Set(regularMenu)].filter(id=>s.recipes[id]&&chapterRecipeAvailable(s,id)&&RECIPES[id]).map(id=>{const craft=recipeCraftSnapshot(s,id);return {id,craft,score:clamp(customerFit(RECIPES[id],o.segment,syn,craft)+ldWeatherFit(weather,RECIPES[id],craft),0,100),price:craft.price}}).sort((a,b)=>b.score-a.score||a.price-b.price||a.id.localeCompare(b.id));
 const themed=firstChallenge(s)&&o.id===(s.service?.judgeOrderId||s.service?.orders?.[6]?.id)?options.filter(x=>(x.craft.recipeTags||RECIPES[x.id].tags).some(t=>['辣','爆香'].includes(t))):[];
 const stocked=(s.cbExperiment||formalCBChapter(s))?options.filter(x=>canUse(s,x.craft.ingredientIds)||prepMatch(s.service,s.prepVariants?.[x.id]||[],x.craft.variantId,o.id)>=0):options;
 const eligible=themed.length?themed:stocked.length?stocked:options,best=eligible[0];
 // Genuine favorite dishes still dominate. Similar-fit alternatives may be
 // chosen; menu duplicates must not multiply demand. No rerolls on UI refresh.
 // Star appraisals and the chef duel must retain their authored scoring
 // contract. Ordinary evenings receive the varied guest-choice model.
 const judged=firstChallenge(s)||s.service?.ratingAttempt||s.service?.secondStarStage||!!s.service?.thirdStarJudgeIds?.length;
 const choices=judged?(best?[best]:[]):eligible.filter(x=>x.score>=45&&x.score>=(best?.score||0)-28);
 const counts={};
 for(const order of s.service?.orders||[])if(order.id!==o.id&&order.orderedAt!=null&&order.recipeId)counts[order.recipeId]=(counts[order.recipeId]||0)+1;
 const key=String(o.id||'')+'|'+String(o.segment||'');
 const hash=[...key].reduce((h,c)=>rand((h^c.charCodeAt(0))>>>0),s.service?.scenarioSeed??s.seed??0);
 const roll=rand(hash)/4294967296;
 const weights=choices.map(x=>Math.exp((x.score-(best?.score||0))*.055)/(1+(counts[x.id]||0)*.38)*(1+((s.cbExperiment||formalCBChapter(s))?(x.craft.cb?.aroma||0):0)/100));
 if(s.cbExperiment||formalCBChapter(s))for(const x of choices)if(x.craft.cb?.aroma)record(s,{type:'cb_affix',affix:'aroma',order:o.id,recipeId:x.id,value:x.craft.cb.aroma});
 const total=weights.reduce((n,w)=>n+w,0);
 const auditChoice=(chosenId,premium=false)=>{
  if(!s.service?.events||!s.cb3Trial)return;
  const rows=options.map(x=>({recipeId:x.id,score:x.score,reason:!premium&&chosenId===x.id&&x.score>=45?'chosen':!stocked.includes(x)?'stock':!eligible.includes(x)?'special':!choices.includes(x)?(x.price>CUSTOMERS[o.segment].budget?'budget':'fit'):'alternative'}));
  const p=s.service.premiumOffered;if(p&&!rows.some(x=>x.recipeId===p.recipeId)){const qualified=premiumGuestEligible(s,o),craft=p.craft||recipeCraftSnapshot(s,p.recipeId);rows.push({recipeId:p.recipeId,reason:premium?'chosen':!qualified?'qualification':servedPremium>=p.limit?'limit':!craft||!canUse(s,craft.ingredientIds,true)?'stock':'fit'});}
  record(s,{type:'dish_choice_audit',order:o.id,segment:o.segment,rows});
 };
 let cursor=roll*total,chosen=best;
 for(let i=0;i<choices.length;i++){cursor-=weights[i];if(cursor<0||i===choices.length-1){chosen=choices[i];break;}}
 const p=s.service?.premiumOffered,servedPremium=s.service?.orders?.filter(x=>x.premium).length||0;
 if(p&&p.dayKey===currentPremiumDay(s)&&premiumGuestEligible(s,o)&&servedPremium<p.limit){
  const special=RECIPES[p.recipeId],craft=p.craft||recipeCraftSnapshot(s,p.recipeId);
  if(special&&craft&&canUse(s,craft.ingredientIds,true)){
   const overlap=(p.craft?.recipeTags||special.tags).filter(t=>CUSTOMERS[o.segment].likes.includes(t)).length;
   const fit=clamp(53+overlap*18+(craft.quality>=85?8:0)+(craft.guestFitDelta?.[o.segment]||0),0,100);
   // A qualified diner can reject the dish: price/quality/style fit do matter.
   if(fit>=63&&fit>=((best?.score||50)-24)){
    o.premium=true;o.recipeId=p.recipeId;o.fit=fit;
    o.craft=clone({...craft,price:Math.round(craft.price*PREMIUM_PRICE_FACTOR)});
    auditChoice(o.recipeId,true);return {id:o.recipeId,score:fit,craft:o.craft,premium:true};
   }
  }
 }
 // A returning guest can ask for a remembered dish, but never overrides a real stocked premium order or an appraisal.
 const requested=!judged&&o.regularRequest&&o.regularRequest.guestId===o.guestId?stocked.find(x=>ldWishMatches(o.regularRequest,x.id,x.craft)&&x.score>=45&&(canUse(s,x.craft.ingredientIds)||(s.prep[x.id]||0)>0&&(!(s.prepVariants?.[x.id]||[]).length||(s.prepVariants[x.id]||[]).some(p=>p.variantId===x.craft.variantId)))):null;
 const plate=s.service?.judgePlate;
 if(plate&&plate.forOrder===o.id&&!plate.taken)chosen=themed.find(x=>x.craft.variantId===plate.variantId)||chosen;
 else if(requested)chosen=requested;
 else if(!judged&&s.service?.street)chosen=streetRecommendation(s.service,o,stocked)||chosen;
 // Ticket holders ask for the right course first, then dine normally if
 // the dish is missing. An unmatched sale never signs the waybill.
 if(o.cloudCourse)chosen=stocked.find(x=>x.craft.variantId===o.cloudHeldVariant)||
   stocked.find(x=>x.score>=45&&cloudCourseFits(o.cloudCourse,x.id,x.craft))||chosen;
 o.premium=false;o.recipeId=chosen?.id||null;o.fit=chosen?.score||0;o.craft=chosen?.craft?clone(chosen.craft):null;
 auditChoice(o.recipeId);return chosen;
}
// v0.5C: seeded nightly scenarios. Save/restore does not reroll guests or goals.
export function serviceDayPlan(s,{walkable=false}={}){
 const key=rand(s.seed+s.cycle*3109+s.day*701+Math.max(0,s.reputation)*11);
 // The LCG multiplier is divisible by 5, so key % 5 was CONSTANT.
 // Use mixed high bits or every night falsely advertises the same scenario.
 const pressure=activeWorld(s)==='cloud'?(s.day===3?'航船停泊夜':'云港晚餐'):['街坊晚餐','菌帽家庭聚餐','矿工收工','雨夜暖汤','集市热闹夜'][(key>>>17)%5];
 // Crowd labels represent different *operational pressure*, not cosmetic themes.
 const crowdRules={
  '街坊晚餐':{min:6,spread:2,spacing:3,favorite:'regular'},
  '菌帽家庭聚餐':{min:8,spread:2,spacing:2,favorite:'family'},
  '矿工收工':{min:8,spread:3,spacing:1,favorite:'adventurer'},
  '雨夜暖汤':{min:6,spread:3,spacing:3,favorite:'family'},
  '集市热闹夜':{min:10,spread:2,spacing:1,favorite:'adventurer'},
  '云港晚餐':{min:7,spread:2,spacing:2,favorite:'cloud_weaver'},
  '航船停泊夜':{min:10,spread:2,spacing:1,favorite:'cloud_docker'}
 };
 const rule=crowdRules[pressure];
 const baselineCount=Math.min(s.cycle===1?11:14,rule.min+((key>>>5)%rule.spread)+(firstChallenge(s)?1:0)+(s.cycle>1?2:0)+(s.reputation>=10?1:0));
 // The star earns local word-of-mouth; tables DO NOT generate customers.
 const starred=activeWorld(s)==='cloud'?false:ensureChapterProgress(s).stars>=1;
 const count=naturalStarAttendance(baselineCount,starred?1:0,pressure,s.reputation);
 const favorite=rule.favorite;
 const baseline=today(s).segments;
 const guests=Array.from({length:count},(_,i)=>{
  if(firstChallenge(s)&&i===count-1)return 'critic';
  if(i===0)return baseline[0];
  const pick=rand(key+i*109+s.day*17)%6;
  return pick<2?favorite:pick===2?'regular':pick===3?'adventurer':pick===4?'family':baseline[i%baseline.length];
 });
 // On a stocked secret-dish night, qualify at least one *planned* visitor.
 // Prefer an already-qualified returning guest; otherwise reuse an existing
 // scheduled customer slot for the ghost critic. Do not change total count.
 if(premiumMenuActive(s)){
  const seen=new Set();
  const alreadyQualified=guests.some(segment=>{
   if(segment==='critic')return true;
   if(seen.has(segment))return false;seen.add(segment);
   const id=REGULAR_GUESTS[segment]?.id;
   return !!(id&&s.guestRelationships?.[id]?.happyMeals>=2);
  });
  if(!alreadyQualified)guests[Math.min(2,count-1)]='critic';
 }
 // A real new customer occupies an existing arrival slot after the first star.
 // The already-started service keeps its frozen order list on load.
 if(activeWorld(s)==='hearth'&&ensureChapterProgress(s).stars>=1){
  guests[Math.min(1,count-1)]='stargazer';
  if(count>=9&&((key>>>12)%3===0))guests[count-2]='stargazer';
 }
 if(activeWorld(s)==='hearth'&&ensureChapterProgress(s).stars>=2){
  guests[Math.min(3,count-1)]='gardener';
  if(count>=11&&((key>>>15)%3===0))guests[count-3]='gardener';
 }
 if(activeWorld(s)==='cloud'){
  // Native Harbor residents form the main crowd; a few stargazers and
  // campaign tourists are visitors, not implausible local mushroom families.
  for(let i=0;i<count;i++){if(guests[i]==='critic'&&premiumMenuActive(s))continue;
   const roll=(rand((key^Math.imul(i+1,0x9e3779b9))>>>0)>>>8)%10;
   guests[i]=roll<5?'cloud_weaver':roll<9?'cloud_docker':'stargazer';}
  guests[0]='cloud_weaver';guests[Math.min(3,count-1)]='cloud_docker';
  if(count>=8)guests[count-2]=s.day===3?'cloud_docker':'cloud_weaver';
 }
 const feast=activeWorld(s)==='hearth'&&ensureChapterProgress(s).stars===2&&ensureThirdAppraisal(s).requestDay===kitchenDayKey(s);
 if(feast)for(const seat of feastSeats(count))guests[seat.index]=seat.segment;
 // Slot 2 can be replaced by the premium critic, so exclude it when selecting the stable natural return request.
 const dailyRequest=ldDailyRequest(s,guests.filter((_,i)=>i!==Math.min(2,count-1)));
 const campaign=selectedCampaign(s);
 if(!campaign.stars||localStars(s)>=campaign.stars)guests.push(...campaign.guests);
 const fullCount=guests.length;
 const sailing=cloudSeatPlan(s,guests,count);
 if(sailing)for(const seat of sailing.seats)guests[seat.index]=seat.guest;
 const retired=walkable&&s.cb3Trial&&activeWorld(s)==='hearth'||cloudDinerEnabled(s);
 const goals=retired?null:[
  {kind:'served',target:Math.max(5,Math.ceil(fullCount*.75)),label:`完成 ${Math.max(5,Math.ceil(fullCount*.75))} 份上菜`},
  {kind:'comfort',target:72,label:'平均满意达到 72'},
  {kind:'pair',target:2,label:'服务至少 2 位同桌食客'},
  nfProgressive(s)?{kind:'variety',target:2,label:'卖出至少 2 种不同料理'}:{kind:'flavor',target:2,label:'卖出至少 2 道辛辣料理'}
 ];
 const goal=retired?null:activeWorld(s)==='cloud'?{kind:'cloud_local',target:2,label:'卖出至少 2 份云港食材料理'}:goals[(key>>>9)%goals.length];
 const weatherId=ldWeatherId(s),weatherActive=ldWeatherActive(s);
 const displayedPressure=weatherId?(pressure==='雨夜暖汤'&&weatherId!=='rain'?'街坊暖汤夜':pressure):pressure;
 return {seed:key,pressure:displayedPressure,...(sailing?{sailing}:{}),...(dailyRequest?{dailyRequest}:{}),...(weatherId?{weatherId,weatherActive}:{}),count:fullCount,baseCount:count,starred,guests,goal,feastSeats:feast?feastSeats(count):[],arrivalSpacing:rule.spacing,campaignId:campaign.id,marketingCost:campaign.cost,marketingGuests:fullCount-count};
}
// A physical chair stays occupied until the guest has finished leaving.
// This prevents a newly seated diner overlapping an exiting actor.
export function seatOccupiedAt(o,t){
 if(o.tableId===null||o.tableId===undefined)return false;
 if(['entering','ordering','queued','cooking','pickup','carried','delivering','flying','eating','review'].includes(o.status))return true;
 if(o.status==='served'&&Number.isFinite(o.reviewedAt))return t-o.reviewedAt<2.2;
 if(o.status==='served'&&Number.isFinite(o.served))return t-o.served<3.85;
 if(['left','rejected'].includes(o.status)&&Number.isFinite(o.leftAt))return t-o.leftAt<2.6;
 return false;
}
export function serviceSupplyStatus(s){
 const v=s.service;if(!v)return {queued:0,cooking:0,arrived:0,shortages:[],lastProblem:null};
 const queued=v.orders.filter(o=>o.status==='queued');
 const stock={...s.inventory},prep={...s.prep},prepVariants=clone(s.prepVariants||{}),shortages=[],preview={orders:v.orders,cloudTicket:v.cloudTicket,judgePlate:v.judgePlate&&{...v.judgePlate}};
 for(const o of queued){const r=RECIPES[o.recipeId];if(!r)continue;
  const existing=prepVariants[o.recipeId]||[],index=prepMatch(preview,existing,o.craft?.variantId,o.id);
  if((prep[o.recipeId]||0)>0&&(index>=0||!existing.length)){prep[o.recipeId]--;if(index>=0){const dish=existing.splice(index,1)[0];if(preview.judgePlate&&preview.judgePlate.forOrder===o.id&&dish.variantId===preview.judgePlate.variantId)preview.judgePlate.taken=true;}continue}
  const need={};for(const id of o.craft?.ingredientIds||r.ids)need[id]=(need[id]||0)+1;
  const missing=Object.entries(need).filter(([id,n])=>(stock[id]||0)<n).map(([id,n])=>({id,amount:n-(stock[id]||0)}));
  if(missing.length)shortages.push({orderId:o.id,recipeId:o.recipeId,tableId:o.tableId,seatId:o.seatId,missing});
  else for(const [id,n] of Object.entries(need))stock[id]-=n;
 }
 const lastProblem=[...v.events].reverse().find(ev=>ev.type==='rejected'&&ev.reason==='食材不足'&&v.time-ev.t<=7)||null;
 return {queued:queued.length,cooking:v.orders.filter(o=>o.status==='cooking').length,
  arrived:v.orders.filter(o=>o.status!=='waiting').length,shortages,lastProblem};
}
export function tableSeatState(v,table){
 return [0,1].map(seat=>v?.orders?.find(o=>o.tableId===table&&o.seatId===seat&&['entering','ordering','queued','cooking','pickup','carried','delivering','flying','eating','review'].includes(o.status))||null);
}
export function serviceGoalResult(v){
 const goal=v?.goal;if(!goal)return null;
 const served=v.orders.filter(o=>o.status==='served');
 const value=goal.kind==='served'?served.length:
  goal.kind==='cloud_local'?served.filter(o=>RECIPES[o.recipeId]?.ids.some(id=>['cloud_rice','sky_moss','storm_egg','sour_bell'].includes(id))).length:
  goal.kind==='comfort'?Math.round(served.reduce((n,o)=>n+(o.sat||0),0)/Math.max(1,served.length)):
  goal.kind==='pair'?served.filter(o=>o.partySize===2).length:
   goal.kind==='variety'?new Set(served.filter(o=>RECIPES[o.recipeId]).map(o=>o.recipeId)).size:
  served.filter(o=>RECIPES[o.recipeId]?.tags?.includes('辣')).length;
 return {kind:goal.kind,label:goal.label,value,target:goal.target,success:value>=goal.target};
}
export function createService(s,options={}){if(s.phase!=='service'||s.service||!kitchenHasMenuCoverage(s)||((s.cbExperiment||formalCBChapter(s))&&!canMenu(s)))return false;
 const plan=s.cbExperiment?.plan||serviceDayPlan(s,options),size=plan.count;
 if(s.coins<plan.marketingCost)return false;
 if(plan.marketingCost&&!transact(s,`marketing-${kitchenDayKey(s)}`,'marketing',{},-plan.marketingCost))return false;
 const namedToday=new Set();
 const orders=plan.guests.map((segment,i)=>{
  const guest=REGULAR_GUESTS[segment],guestId=guest&&!namedToday.has(segment)?guest.id:null;
  if(guestId)namedToday.add(segment);
  const plannedWave=j=>j<plan.baseCount?serviceArrivalWave(j,plan.baseCount,plan.starred):(plan.campaignId==='guild'||plan.campaignId==='tasting'?2:(j-plan.baseCount)%2+1);
  const wave=plannedWave(i);
  const waveIndex=plan.guests.slice(0,i).filter((_,j)=>plannedWave(j)===wave).length;
  return {id:`${s.cycle}-${s.day}-o${i}`,segment,recipeId:null,fit:0,wave,
   arrival:serviceArrivalSecond(wave,waveIndex,i>=plan.baseCount&&plan.campaignId==='guild'?1:plan.arrivalSpacing,plan.starred),promotionGuest:i>=plan.baseCount,status:'waiting',patience:CUSTOMERS[segment].patience,
   elapsed:0,quality:null,started:null,served:null,tableId:null,seatId:null,partySize:1,guestId,...(guestId&&plan.dailyRequest?.guestId===guestId?{regularRequest:clone(plan.dailyRequest)}:{})};
 });
 // Pairs are formed from adjacent visitors in a wave. Their orders remain
 // independent; the second diner cannot overwrite the first one's seat.
 for(let i=0;i<orders.length;i+=2){
  if(orders[i+1]&&orders[i+1].wave===orders[i].wave){orders[i].partyId=orders[i+1].partyId=`party-${i}`;orders[i].partySize=orders[i+1].partySize=2;}
 }
 const planEvents=activeWorld(s)==='cloud'?{...CLOUD_SERVICE_EVENTS}:{1:SERVICE_EVENT_POOL[1][(plan.seed>>>2)%SERVICE_EVENT_POOL[1].length],
                   2:SERVICE_EVENT_POOL[2][(plan.seed>>>4)%SERVICE_EVENT_POOL[2].length]};
 s.service={orders,time:0,scenario:plan.pressure,scenarioSeed:plan.seed,...(plan.dailyRequest?{dailyRequest:clone(plan.dailyRequest)}:{}),...(plan.weatherId?{weatherId:plan.weatherId,weatherActive:plan.weatherActive}:{}),...(plan.goal?{goal:clone(plan.goal)}:{}),eventPlan:planEvents,
  judgeOrderId:firstChallenge(s)?[...orders].reverse().find(o=>o.segment==='critic')?.id:null,
  marketing:{id:plan.campaignId,cost:plan.marketingCost,guests:plan.marketingGuests},
  ratingAttempt:ensureChapterProgress(s).stars===0&&
   ensureChapterProgress(s).requestDay===kitchenDayKey(s)&&totalBusinessDay(s)>=4,
  secondStarStage:ensureChapterProgress(s).stars===1&&(s.dining?.tableCount||2)>=4&&totalBusinessDay(s)>=7&&ensureSecondAppraisal(s).requestDay===kitchenDayKey(s)?ensureSecondAppraisal(s).stage:null,
  thirdStarJudgeIds:plan.feastSeats.map(({index})=>orders[index].id),
  crew:clone(crewEffects(s)),crewDispatch:ensureKitchen(s).slots.length>=3||!!s.cb3Trial&&activeWorld(s)==='hearth',staffStats:{helperSeconds:0,helperOrders:0,helper2Seconds:0,helper2Orders:0,waiterBonus:0,waiterOrders:0,waiterSaved:0},
  stations:Object.fromEntries(ensureKitchen(s).slots.map((_,i)=>[stationId(i),null])),kitchenSnapshot:clone(ensureKitchen(s).slots),stationStats:Object.fromEntries(ensureKitchen(s).slots.map((_,i)=>[stationId(i),{count:0,secondsSaved:0}])),
  queued:[],wave:0,done:false,events:[],income:0,cost:0,tableCount:s.dining?.tableCount||2,congestion:Object.fromEntries(ensureKitchen(s).slots.map((_,i)=>[stationId(i),0])),initialInventory:clone(s.inventory),
  reportBuilt:false,manualUsed:0,treatUsed:false,paused:true,breakAt:0,breakSeen:[],breakUsed:false,eventChoiceMade:[],
  eventEffects:{WOK:0,POT:0},eventExpense:0,guestMood:0,
  premiumConsumed:0,premiumOffered:premiumMenuActive(s)?{...s.premiumMenu,...(formalCBChapter(s)?{craft:clone(recipeCraftSnapshot(s,s.premiumMenu.recipeId))}:{})}:null,
  walkable:options.walkable===true,sceneVersion:options.walkable===true?'0.9.0':null,hero:options.walkable===true?newServiceHero():null};
 if(cloudDinerEnabled(s)){
  // Freeze the three passenger seats and keepsakes alongside the roster.
  // Readback never rolls visitors or reapplies a keepsake.
  s.service.cloudKeepsakes=[...(s.cloudProgress.keepsakes||[])];
  if(plan.sailing){
   s.service.cloudTicket=plan.sailing.ticket;
   for(const seat of plan.sailing.seats){
    const passenger=orders[seat.index];
    passenger.cloudCourse=seat.course;
    // Hold only physically prepared, matching portions, in boarding order.
    // No extra food is created and diners may still order fresh servings.
    const candidates=formalCBRegularMenu(s).map(id=>{
     const craft=recipeCraftSnapshot(s,id);
     if(!craft||!cloudCourseFits(seat.course,id,craft))return null;
     const plate=s.prepVariants?.[id]?.find(x=>x.variantId===craft.variantId&&!x.cloudHold);
     const score=customerFit(RECIPES[id],passenger.segment,null,craft);
     return plate&&score>=45?{plate,score}:null;
    }).filter(Boolean).sort((a,b)=>b.score-a.score);
    const reserved=candidates[0]?.plate;
    if(reserved){
     reserved.cloudHold=passenger.id;
     passenger.cloudHeldVariant=reserved.variantId;
    }
   }
  }
  delete s.service.eventPlan;
 }
 if(ldFixedEventsRetired(s)){
  const special=totalBusinessDay(s)<=1||firstChallenge(s)||s.service.ratingAttempt||s.service.secondStarStage||s.service.thirdStarJudgeIds.length;
  s.service.ldEventSchedule=!special&&ldMemoryEnabled(s)?ldServiceEventSchedule(s):[];
  s.service.ldEventHistory=[];
  delete s.service.eventPlan;
 }
 if(s.management?.judgeHold){
  const held=cookoffCandidates(s).find(c=>c.selected);
  const forOrder=s.service.judgeOrderId||orders[6]?.id;
  if(held&&forOrder)s.service.judgePlate={id:held.id,variantId:held.variantId,forOrder,taken:false};
  delete s.management.judgeHold;
 }
 startPledgeShift(s,firstChallenge(s)||s.service.ratingAttempt||s.service.secondStarStage||s.service.thirdStarJudgeIds?.length,options.walkable===true);
 spawnArrivals(s);return true;
}

function record(s,e){s.service.events.push({t:s.service.time,...e})}
export function setServicePaused(s,paused){
 const v=s.service;
 if(s.phase!=='service'||!v||v.done||s.cook||v.breakAt||typeof paused!=='boolean')return false;
 v.paused=paused;return true;
}
export function resumeBreak(s){
 const v=s.service;
 if(s.phase!=='service'||!v||!v.breakAt||v.done)return false;
 if(v.ldEventActive&&!v.breakUsed)chooseServiceEvent(s,'ld_skip');
 record(s,{type:'wave_resumed',wave:v.breakAt});
 if(v.ldEventActive)v.ldEventActive=null;
 v.breakAt=0;v.paused=false;return true;
}
export function breakPrep(s,recipeId){
 const v=s.service,recipe=RECIPES[recipeId],craft=recipeCraftSnapshot(s,recipeId);
 if(s.phase!=='service'||!v||!v.breakAt||v.breakUsed||!recipe||!formalCBRegularMenu(s).includes(recipeId)||!s.recipes[recipeId]||!craft||!canUse(s,craft.ingredientIds))return false;
 if(!consume(s,craft.ingredientIds,`emergency-prep-${s.cycle}-${s.day}-${v.breakAt}`))return false;
 s.prep[recipeId]=(s.prep[recipeId]||0)+1;s.prepVariants??={};(s.prepVariants[recipeId]??=[]).push(clone(craft));
 v.cost+=materialCost(craft.ingredientIds);v.breakUsed=true;v.decisionFlash=`应急预制：${recipe.name}`;v.decisionAt=v.time;
 record(s,{type:'emergency_prep',recipeId});return true;
}
export const SERVICE_EVENTS={
 1:{id:'rush',title:'矿井刚刚换班',description:'饥肠辘辘的矮人陆续进门，肉菜可能卖得更快。',choices:[
  {id:'sign',label:'主推辣味菜',detail:'下一波增加一位喜欢辣味的矮人'},
  {id:'kitchen',label:'整理后厨',detail:'花 6 金币：下一波炒锅每单减少 3 秒'},
  {id:'steady',label:'保持原计划',detail:'不追加成本，原客群结构保持不变'}]},
 2:{id:'critic',title:'门外飘来一团灵雾',description:'听说幽灵鉴味师会来，出餐速度和火候都得留心。',choices:[
  {id:'soup',label:'主推温和餐',detail:'下一波增加一位菌帽食客'},
  {id:'assist',label:'雇临时帮厨',detail:'花 8 金币：下一波两口锅每单减少 3 秒'},
  {id:'publicity',label:'免费试吃宣传',detail:'花 5 金币：下一波顾客满意度 +10'}]}
};
// Event variation affects presentation and the offer's tactical context;
// every choice still uses its single authoritative accounting path.
export const SERVICE_EVENT_POOL={
 1:[SERVICE_EVENTS[1],
  {id:'rain',title:'突降大雨，客人想吃热的',description:'有人想喝汤，但炒锅仍有排队风险。',choices:[
   {id:'soup',label:'推荐一份热汤',detail:'下一波一位顾客转为家庭客'},
   {id:'kitchen',label:'帮后厨清台',detail:'6 金币：炒锅加速 3 秒'},
   {id:'steady',label:'不追热潮',detail:'保持计划，保存金币'}]},
  {id:'market',title:'矿工们被香味引了过来',description:'门外越来越热闹，今晚的肉菜会不会不够？',choices:[
   {id:'sign',label:'推出辛辣招牌',detail:'下一波增加矮人食客'},
   {id:'kitchen',label:'整理炒锅',detail:'6 金币：炒锅每单缩短 3 秒'},
   {id:'steady',label:'保留原菜单',detail:'不改变今晚的客群'}]}],
 2:[SERVICE_EVENTS[2],
  {id:'late',title:'深夜加班客匆匆进门',description:'快餐和耐心都成为最后一波的关键。',choices:[
   {id:'assist',label:'临时请人帮忙',detail:'8 金币：所有锅具加速 3 秒'},
   {id:'publicity',label:'送一份试吃',detail:'5 金币：下一波好感 +10'},
   {id:'steady',label:'稳住节奏',detail:'不追加支出'}]},
  {id:'family',title:'几顶小菌帽探进门来',description:'林地家庭想吃温暖的料理，需要调整菜单吗？',choices:[
   {id:'soup',label:'优先推荐温和菜',detail:'下一波增加菌帽食客'},
   {id:'publicity',label:'附赠小菜招待',detail:'5 金币：下一波好感 +10'},
   {id:'assist',label:'请人救急',detail:'8 金币：双厨具加速 3 秒'}]}]
};
// Cloud-specific atmosphere; preserving action IDs and the existing ledger path.
export const CLOUD_SERVICE_EVENTS={
 1:{id:'sky_freight',title:'商船靠港，卸货队排起长队',description:'码头搬运客饥肠辘辘，风道起风后上菜时间更紧。',choices:[
  {id:'sign',label:'主推港口饱腹餐',detail:'下一波增加一位云港搬运客'},
  {id:'kitchen',label:'提前整理炒锅',detail:'花 6 金币：下一波炒锅每单减少 3 秒'},
  {id:'steady',label:'保持原排班',detail:'不追加成本，维持原有客流'}]},
 2:{id:'sky_weavers',title:'云织夜市亮起了浮灯',description:'云织旅人来找轻盈的夜宵，大家都在看今晚的菜单。',choices:[
  {id:'soup',label:'主推轻盈暖汤',detail:'下一波增加一位云织旅人'},
  {id:'assist',label:'请码头帮手支援',detail:'花 8 金币：下一波两类厨具每单减少 3 秒'},
  {id:'publicity',label:'举办浮灯试吃',detail:'花 5 金币：下一波顾客满意度 +10'}]}
};
// The formal first-world trial never uses the old mandatory wave pauses.
export function ldFixedEventsRetired(s){return !!s?.cb3Trial&&activeWorld(s)==='hearth';}
// Migration is deliberately quiet for the rest of a legacy night: no new lottery,
// no refund or replay of a choice, no lost orders or time. Only the obsolete pause
// and future mandatory offers are retired. Already-applied cooking effects expire
// at their original next boundary without interrupting service.
export function retireLDLegacyServiceEvents(s){
 const v=s.service;
 if(!ldFixedEventsRetired(s)||s.phase!=='service'||!v||v.done||Array.isArray(v.ldEventSchedule))return false;
 v.ldEventSchedule=[];v.ldEventHistory??=[];
 if(v.time<41&&Object.values(v.eventEffects||{}).some(n=>n>0))v.ldLegacyEffectUntil=41;
 delete v.eventPlan;
 if(v.breakAt){v.breakAt=0;v.breakUsed=false;}
 return true;
}
// Independent, reproducible night lottery. No event is manufactured if the live context is absent.
// NF04D.1: schedule social visits independently of the general lottery, with one daily ledger key.
export function ldRegularVisitOffer(s){
 if(!ldMemoryEnabled(s)||s.phase!=='forecast'||totalBusinessDay(s)<=1||firstChallenge(s)||s.cook||s.researchReceipt)return null;
 const day=totalBusinessDay(s),key='ld04-life-'+kitchenDayKey(s);
 if(s.ledger.some(x=>x.id===key))return null;
 const guests=Object.values(REGULAR_GUESTS).filter(g=>{const rel=s.guestRelationships?.[g.id];return rel?.happyMeals>=1&&rel.lastMeal&&rel.lastMeal.day<day;});
 if(!guests.length)return null;
 const last=s.ledger.filter(x=>x.type==='ld_life'&&x.life?.id==='regular_visit').at(-1);
 const lastDay=Number(last?.life?.day)||0,interval=2+ldEventHash((s.seed^Math.imul(lastDay,0x85ebca6b)^0x56495349)>>>0)%3;
 if(lastDay&&day-lastDay<interval)return null;
 const others=guests.filter(g=>g.id!==last?.life?.guestId),choices=others.length?others:guests;
 const g=choices[ldEventHash((s.seed^Math.imul(day,0x9e3779b1)^0x52454755)>>>0)%choices.length];
 return {id:'regular_visit',key,title:'熟客清晨来访',text:g.name+'路过食堂，顺手带来林边采到的菌菇。',detail:'收下幽光蘑菇 ×1',items:{mushroom:1},cost:0,phase:'forecast',actor:{name:g.name,sprite:g.segment,guestId:g.id}};
}
// One optional daytime encounter per business day; a pure plan until a player responds.
export function ldLifeOffer(s){
 if(!ldMemoryEnabled(s)||totalBusinessDay(s)<=1||firstChallenge(s)||s.cook||s.researchReceipt||!['forecast','research','prep','upgrade'].includes(s.phase))return null;
 const day=totalBusinessDay(s),key='ld04-life-'+kitchenDayKey(s);
 if(s.ledger.some(x=>x.id===key))return null;
 if(s.ldLifePending?.key===key)return s.ldLifePending.phase===s.phase?clone(s.ldLifePending):null;
 const visit=ldRegularVisitOffer(s);if(visit)return visit;
 const seed=ldEventHash((s.seed^Math.imul(day,0x85ebca6b)^0x4c444c46)>>>0);
 if(seed%100>=45)return null;
 const phase=['forecast','research','prep','upgrade'][ldEventHash(seed^19)%4];if(s.phase!==phase)return null;
 const pool=[],add=(id,title,text,detail,items={},cost=0,actor=null)=>pool.push({id,key,title,text,detail,items,cost,phase,...(actor?{actor}:{})});
 const role=['helper','helper2','waiter','waiter2'].find(r=>s.crew?.[r]?.hired&&ldCrewProfile(s,r));const staff=role?ldCrewProfile(s,role).name:null;const staffActor=staff?{name:staff,sprite:ldCrewProfile(s,role).species,level:s.crew[role]?.level||1}:null;
 if(phase==='forecast'){
  if(staff)add('forage_tip','伙伴的采集建议',staff+'提醒你，今天出门可以留心菜圃和林边的食材。','记下建议：根据今日天气与路线选择采集点',{},0,staffActor);
  if(ldWeatherId(s)==='rain')add('rain_shelter','屋檐下避雨的街坊','一位当地街坊在屋檐下等雨小一点，聊起林地最近的收成。','聊几句，送别街坊');
 }
 if(phase==='research'&&s.field?.settled&&Object.values(s.field.winnings||{}).some(n=>n>0)){
  const give=['beef','chicken','chili','garlic','mushroom','cabbage','onion','potato'].find(id=>(s.field.winnings[id]||0)>0&&canUse(s,[id]));
  if(give){const take=give==='onion'?'potato':'onion';add('neighbor_swap','邻居来换食材','邻居看见你带回'+ING[give].name+'，想用自己的收成换一点。','用 '+ING[give].name+' ×1 换 '+ING[take].name+' ×1',{[give]:-1,[take]:1});}
 }
 if(phase==='prep'&&staff){
  const lead=newRecipeLead(s);
  if(lead?.ingredients?.length)add('recipe_idea','伙伴的料理灵感',staff+'整理厨具时，想起一种还没试过的食材组合。','记下组合：'+lead.ingredients.map(id=>ING[id]?.name||id).join('＋'),{},0,staffActor);
  add('staff_prep','备料时的小发现',staff+'在整理自己的采集篮时找到一份蒜瓣，愿意留给食堂。','收下蒜瓣 ×1',{garlic:1},0,staffActor);
 }
 if(phase==='upgrade'&&s.report?.absoluteDay===day&&s.report.served>0){
  const visit=s.report.regularGuests?.find(r=>r.sat>=80);
  if(visit)add('thank_you','打烊后的一封感谢信',visit.name+'今晚吃得很满意，特地留下几句话。','收好感谢信',{},0,{name:visit.name,sprite:visit.segment});
  if(staff&&s.report.sat>=70)add('crew_supper','伙伴们的收工时光',staff+'想和大家聊聊今天顺利出餐的时刻。','一起聊聊今天的营业',{},0,staffActor);
 }
 const previous=s.ledger.filter(x=>x.type==='ld_life').at(-1)?.life?.id;
 const fresh=pool.filter(e=>e.id!==previous);const choices=fresh.length?fresh:pool;
 return choices.length?choices[ldEventHash(seed^57)%choices.length]:null;
}
export function prepareLDLife(s){const e=ldLifeOffer(s);if(e&&s.ldLifePending?.key!==e.key)s.ldLifePending=clone(e);return e;}
export function resolveLDLife(s,choice,expectedKey){
 const e=ldLifeOffer(s);if(!e||e.key!==expectedKey||!['accept','skip'].includes(choice))return false;
 const items=choice==='accept'?e.items:{},cost=choice==='accept'?e.cost:0;
 if(s.coins<cost||Object.entries(items).some(([id,n])=>n<0&&!canUse(s,Array(-n).fill(id))))return false;
 if(!transact(s,e.key,'ld_life',items,-cost))return false;
 const entry=s.ledger.at(-1);entry.life={id:e.id,title:e.title,detail:choice==='accept'?e.detail:'婉拒，照常度过今天',choice,phase:e.phase,day:totalBusinessDay(s),...(e.id==='regular_visit'&&e.actor?{guestId:e.actor.guestId||REGULAR_GUESTS[e.actor.sprite]?.id}: {})};delete s.ldLifePending;return true;
}
// Read-only persistent display state: never award anything just by rendering.
export function ldRestaurantGrowth(s){
 if(!ldMemoryEnabled(s))return [];
 const stars=Math.min(3,Math.max(0,s.chapterProgress?.stars||0)),nights=(s.history||[]).length,served=(s.history||[]).reduce((n,r)=>n+(r.served||0),0);
 const rows=[1,2,3].map(n=>({id:'star'+n,name:'第 '+n+' 枚地方星章',condition:'获得 '+n+' 星评鉴',owned:stars>=n}));
 for(const [id,name] of [['spore_king','菌王战利品'],['ember_king','熔心战利品']])rows.push({id,name,condition:'击败对应探索首领并带回战利品',owned:!!s.bossCleared?.[id]});
 for(const [id,name] of [['miner_boro','伯罗的矿石纪念'],['mushroom_ami','阿米的菌帽小摆件'],['slime_popo','啵啵的野餐纪念']])rows.push({id,name,condition:'完成该熟客两幕愿望',owned:(s.guestRelationships?.[id]?.wishStage||0)>=2});
 rows.push({id:'flowers',name:'窗边新花饰',condition:'完成 5 晚营业',owned:nights>=5},{id:'lantern',name:'食堂荣誉灯饰',condition:'累计招待 30 位且获得一星',owned:served>=30&&stars>=1});
 return rows;
}
function ldEventHash(seed){let x=seed>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0;}
export function ldServiceEventSchedule(s){
 const seed=ldEventHash((s.seed^Math.imul(totalBusinessDay(s),0x9e3779b9)^0x4c443034)>>>0);
 const roll=seed%100,n=roll<25?0:roll<80?1:2;
 const early=9+ldEventHash(seed^13)%11,late=24+ldEventHash(seed^71)%16;
 return Array.from({length:n},(_,i)=>({slot:i+1,at:n===1?(seed&256?early:late):i===0?early:late,seed:ldEventHash(seed^Math.imul(i+1,0x85ebca6b)),checked:false}));
}
export function ldServiceEventOptions(s,v){
 const pool=[],add=(id,title,description,target,choices)=>pool.push({id,title,description,target,choices:[...choices,{id:'ld_skip',label:id==='stove'?'暂不处理':'照常营业',detail:id==='stove'?'当前料理剩余时间 +5 秒':'不追加支出，不改变当前安排',cost:0}]});
 const choice=(id,label,detail,cost=0)=>({id,label,detail,cost});
 const waiting=v.orders.filter(o=>['queued','cooking','pickup','carried','delivering'].includes(o.status)&&o.arrival<=v.time&&o.patience-(v.time-o.arrival)<=18).sort((a,b)=>(a.patience-(v.time-a.arrival))-(b.patience-(v.time-b.arrival))||a.id.localeCompare(b.id));
 const guest=waiting[0];
 if(guest){
  const name=CUSTOMERS[guest.segment]?.name||'食客';
  add('restless','客人有点等不及了',name+'正在等上菜，已经开始看向厨房。',{orderId:guest.id},[choice('ld_reassure','过去解释一下','这位客人耐心 +4 秒'),choice('ld_snack','送一碟小点心','这位客人耐心 +10 秒',5)]);
  if(v.weatherId==='rain')add('rain_wait','雨夜里的湿靴子',name+'在雨里赶了一路，想在暖和的地方多坐一会儿。',{orderId:guest.id},[choice('ld_reassure','递一条干毛巾','这位客人耐心 +4 秒'),choice('ld_snack','送一杯热饮','这位客人耐心 +10 秒',5)]);
 }
 const stove=Object.entries(v.stations).find(([st,j])=>j&&j.left>2&&v.orders.some(o=>o.id===j.orderId&&o.status==='cooking'));
 if(stove){const [station,j]=stove;
  add('stove','炉火突然不太听话','正在制作的料理需要有人照看一下。',{station,orderId:j.orderId},[choice('ld_fix','花钱换一块干燃料','当前料理剩余时间 -2 秒',4),choice('ld_slow','小火慢慢稳住','当前料理剩余时间 +3 秒')]);
  add('helping','邻摊厨师来串门','邻摊老板看见你炉前正忙，愿意临时帮一把。',{station,orderId:j.orderId},[choice('ld_fix','请他搭把手','当前料理剩余时间 -2 秒',4)]);
 }
 const ids=[...new Set(formalCBRegularMenu(s).flatMap(id=>recipeCraftSnapshot(s,id)?.ingredientIds||[]))].filter(id=>MARKET_ROTATION_STAPLES.includes(id)).sort((a,b)=>(s.inventory[a]||0)-(s.inventory[b]||0)||a.localeCompare(b));
 if(ids.length){const ing=ids[0],cost=2*(ING[ing].cost+1);
  add((s.inventory[ing]||0)<=2?'short_supply':'vendor',(s.inventory[ing]||0)<=2?'邻摊发现你快缺料了':'菜贩收摊前路过','还有两份'+ING[ing].name+'，可以当场买下来。',{ingredientId:ing,count:2},[choice('ld_buy','买下两份','真实入仓 '+ING[ing].name+' ×2',cost)]);
 }
 const future=v.orders.filter(o=>o.status==='waiting'&&!o.guestId&&!o.regularRequest&&o.arrival>=v.time+6&&o.arrival<=v.time+24).sort((a,b)=>a.arrival-b.arrival||a.id.localeCompare(b.id))[0];
 if(future)add('arrival_shift','街坊临时改了约定','一位尚未到店的食客询问是否可以换个时间。',{orderId:future.id},[choice('ld_early','请他早点过来','该食客提前 4 秒到店'),choice('ld_late','让他晚一点过来','该食客延后 5 秒到店')]);
 const tasting=v.orders.find(o=>o.status==='eating'&&o.reviewAt==null);
 if(tasting)add('tasting','食客聊起了今天的菜','正在用餐的'+(CUSTOMERS[tasting.segment]?.name||'食客')+'对你的料理很感兴趣。',{orderId:tasting.id},[choice('ld_treat','送一份小小试吃','该食客最终满意 +8',5)]);
 return pool;
}
// Group closely related presentations so reskins cannot bypass the cooldown.
export function ldServiceEventFamily(id){return ({restless:'guest_wait',rain_wait:'guest_wait',stove:'kitchen',helping:'kitchen',vendor:'supply',short_supply:'supply'})[id]||id;}
export function ldServiceEventRecent(s,v){
 const day=totalBusinessDay(s);
 return new Set([...(s.history||[]).filter(h=>h.day>=day-3&&h.day<day).flatMap(h=>h.ldEvents||[]),...(v.ldEventHistory||[])].map(e=>ldServiceEventFamily(e.id)));
}
function ldTriggerServiceEvent(s,v){
 const due=v.ldEventSchedule.find(x=>!x.checked&&v.time>=x.at);
 if(!due)return false;due.checked=true;
 let pool=ldServiceEventOptions(s,v);if(!pool.length)return false;
 const recent=ldServiceEventRecent(s,v);
 pool=pool.filter(e=>!recent.has(ldServiceEventFamily(e.id)));if(!pool.length)return false;
 const event=pool[due.seed%pool.length];v.ldEventActive={...event,slot:due.slot,at:v.time};
 v.breakAt=due.slot;v.breakUsed=false;v.breakSeen.push(v.time);
 record(s,{type:'living_event',id:event.id,slot:due.slot});return true;
}
export function currentServiceEvent(s){const v=s.service;if(s.phase!=='service'||!v?.breakAt||v.eventChoiceMade?.includes(v.breakAt))return null;if(ldFixedEventsRetired(s)||Array.isArray(v.ldEventSchedule))return v.ldEventActive||null;return v.eventPlan?.[v.breakAt]||(activeWorld(s)==='cloud'?CLOUD_SERVICE_EVENTS:SERVICE_EVENTS)[v.breakAt]||null}
export function chooseServiceEvent(s,choice){
 const v=s.service,event=currentServiceEvent(s);
 if(!event||v.breakUsed||!event.choices.some(c=>c.id===choice))return false;
 if(v.ldEventActive){
  const ch=event.choices.find(c=>c.id===choice),target=event.target,order=v.orders.find(o=>o.id===target.orderId),job=v.stations[target.station],cost=ch.cost||0;
  if(s.coins<cost)return false;
  if(['ld_reassure','ld_snack','ld_early','ld_late','ld_treat'].includes(choice)&&!order)return false;
  if(['ld_fix','ld_slow'].includes(choice)&&(!job||job.orderId!==target.orderId))return false;
  const items=choice==='ld_buy'?{[target.ingredientId]:target.count}:{};
  if(!transact(s,'ld04-event-'+kitchenDayKey(s)+'-'+event.slot,'service_event',items,-cost))return false;
  // Purchases are real inventory acquisitions, other costs are operating expenses.
  if(choice!=='ld_buy')v.eventExpense+=cost;
  if(choice==='ld_reassure'||choice==='ld_snack')order.patience+=choice==='ld_snack'?10:4;
  if(choice==='ld_fix'||choice==='ld_slow'||choice==='ld_skip'&&event.id==='stove'&&job?.orderId===target.orderId)job.left=Math.max(1,job.left+(choice==='ld_fix'?-2:choice==='ld_slow'?3:5));
  if(choice==='ld_early'||choice==='ld_late')order.arrival+=choice==='ld_early'?-4:5;
  if(choice==='ld_treat')order.ldEventMood=(order.ldEventMood||0)+8;
  const outcome={id:event.id,title:event.title,choice:ch.label,effect:ch.detail,cost,time:v.time};
  v.ldEventHistory.push(outcome);v.eventChoiceMade.push(v.breakAt);v.breakUsed=true;
  v.decisionFlash=ch.detail;v.decisionAt=v.time;
  record(s,{type:'living_event_choice',...outcome});return true;
 }
 const wave=v.breakAt,txn=`service-event-${s.cycle}-${s.day}-${wave}`;
 const cost=choice==='kitchen'?6:choice==='assist'?8:choice==='publicity'?5:0;
 if(s.coins<cost)return false;
 if(cost){if(!transact(s,txn,'service_event',{},-cost))return false;v.eventExpense+=cost;}
 if(choice==='sign'||choice==='soup'){
  const next=v.orders.find(o=>o.status==='waiting'&&o.wave===wave);
  if(next){next.segment=activeWorld(s)==='cloud'?(choice==='sign'?'cloud_docker':'cloud_weaver'):(choice==='sign'?'adventurer':'family');next.patience=CUSTOMERS[next.segment].patience}
 }else if(choice==='kitchen'){v.eventEffects.WOK=3;}
 else if(choice==='assist'){v.eventEffects.WOK=3;v.eventEffects.POT=3;}
 else if(choice==='publicity'){v.guestMood=10;v.eventMoodWave=wave;}
 v.eventChoiceMade.push(wave);v.breakUsed=true;
 v.decisionFlash=({sign:activeWorld(s)==='cloud'?'港口搬运客增加':'矮人客人增加',kitchen:'炒锅加速 -3秒',steady:'稳住服务节奏',soup:activeWorld(s)==='cloud'?'云织旅人增加':'菌帽食客增加',assist:'双厨具加速 -3秒',publicity:'顾客好感 +10'})[choice]||'事件已处理';v.decisionAt=v.time;
 record(s,{type:'management_choice',wave,choice,cost});return true;
}
export function swapBreakMenu(s,slot,id){
 if(s.cbExperiment)return false;
 if(formalCBChapter(s))return swapFormalCBWave(s,slot,id);
 const v=s.service;
 if(s.phase!=='service'||!v?.breakAt||v.breakUsed||!Number.isInteger(slot)||slot<0||slot>2||!s.recipes[id]||!chapterRecipeAvailable(s,id)||!v.kitchenSnapshot.some(k=>k.type===recipeCookware(RECIPES[id])))return false;
 const before=s.menu[slot];if(before===id)return false;s.menu[slot]=id;v.breakUsed=true;v.decisionFlash=`下一波新上架：${RECIPES[id].name}`;v.decisionAt=v.time;
 record(s,{type:'menu_swap',wave:v.breakAt,slot,before,after:id});return true;
}
function materialCost(ids){return ids.reduce((sum,id)=>sum+ING[id].cost,0)}
// The plate is only prepared when a station finishes. It is NOT yet served.
// Order money, guest happiness and final service counters are committed after
// the projectile lands and the guest has visibly tasted and reviewed it.
export const DINER_TIMING={enter:2,order:1,flight:2,eat:3,review:2,exit:2.2};
// A meal is reusable only if it actually finished cooking and never reached a
// customer. It remains a same-night, same-recipe/variant physical portion.
function salvageFinishedMeal(s,o,quality,source){
 const v=s.service;
 if(!v||!o||o.premium||o.salvageRecorded||!o.recipeId||!RECIPES[o.recipeId]||
    !(Number.isFinite(quality)&&quality>0)||o.leftReason==='制作失败')return false;
 const craft=o.craft||recipeCraftSnapshot(s,o.recipeId);
 if(!craft?.variantId)return false;
 s.prep??={};s.prepVariants??={};
 s.prep[o.recipeId]=(s.prep[o.recipeId]||0)+1;
 (s.prepVariants[o.recipeId]??=[]).push({...clone(craft),salvaged:true,cookedQuality:quality,sourceOrderId:o.id});
 o.salvageRecorded=true;
 v.salvageStats??={recovered:0,reused:0};
 v.salvageStats.recovered++;
 record(s,{type:'salvaged_ready',order:o.id,recipeId:o.recipeId,quality,source});
 return true;
}
function finishOrder(s,o,quality){
 const v=s.service;
 if(o.status==='left'||o.status==='rejected')return;
 o.quality=quality;
 if((s.cbExperiment||formalCBChapter(s))&&o.started!=null&&o.craft?.cb?.refund){const key=[...o.id].reduce((h,c)=>rand((h^c.charCodeAt(0))>>>0),v.scenarioSeed^0x2a7a);const ids=o.craft.ingredientIds.filter(id=>['beef','chicken','chili','garlic','mushroom','cabbage','onion','potato','cloud_rice','sky_moss','storm_egg','sour_bell'].includes(id));if(ids.length&&rand(key)/4294967296<o.craft.cb.refund/100){const id=ids[key%ids.length];if(transact(s,'cb-refund-'+o.id,'cb_refund',{[id]:1})){v.cost-=ING[id].cost;record(s,{type:'cb_affix',affix:'frugal',order:o.id,recipeId:o.recipeId,value:1,ingredient:id});}}}
 if(v.walkable){
  o.status='pickup';o.pickupAt=v.time;
  record(s,{type:'plate_ready',order:o.id,recipeId:o.recipeId});
  if(v.cloudCable?.orderId===o.id)launchPortCable(s,o);
  return;
 }
 o.status='flying';o.flightAt=v.time;
 record(s,{type:'throw',order:o.id,recipeId:o.recipeId,quality});
}
// A single sling, tensioned before opening. A booking is not a cooked plate.
// Only the order already on the ticket can occupy the sling.
export function portCableTarget(s){
 const v=s?.service;
 if(!cloudDinerEnabled(s)||!s.cloudProgress.flags?.orders||s.phase!=='service'||!v?.walkable||!v.cloudTicket||v.cloudCable||
    v.paused||v.breakAt||v.done||s.cook)return null;
 return v.orders.find(o=>o.cloudCourse&&o.tableId!=null&&['queued','cooking','pickup'].includes(o.status))||null;
}
export function ringPortCable(s,orderId){
 const o=portCableTarget(s);
 if(!o||o.id!==orderId)return false;
 s.service.cloudCable={orderId:o.id,tableId:o.tableId,launchedAt:null};
 record(s,{type:'cable_reserved',order:o.id});
 if(o.status==='pickup')launchPortCable(s,o);
 return true;
}
function launchPortCable(s,o){
 const v=s.service,c=v.cloudCable;
 if(c?.orderId===o.id&&c.launchedAt===null&&deliverWalkableOrder(s,o,'cable'))c.launchedAt=v.time;
}
function deliverWalkableOrder(s,o,by,elapsed=0){
 const v=s.service;
 if(!v.walkable||!['pickup','carried','delivering'].includes(o.status))return false;
 if(o.status==='carried'&&by!=='hero')return false;
 if(o.status==='delivering'&&!['waiter','waiter2'].includes(by))return false;
 if(o.status==='pickup'&&by!=='self'&&by!=='cable')return false;
 if(v.hero?.carryOrderId===o.id)v.hero.carryOrderId=null;
 // A hot handoff is a real hero delivery, not a pickup, press or preview.
 // Missing timestamps on old saves do not retroactively qualify.
 // The movement frame is applied just before the same delta enters the clock.
 const at=v.time+(v.clockAccumulator||0)+elapsed;
 if(by==='hero'&&s.cb3Trial&&activeWorld(s)==='hearth'&&formalCBChapter(s)&&
    Number.isFinite(o.pickupAt)&&at>=o.pickupAt&&at-o.pickupAt<=5){
  const last=v.events.slice().reverse().find(e=>e.type==='delivered');
  o.hearthHot={at,chain:1+(last?.hotChain||0)};
 }
 o.status='flying';o.deliveryMode=by;
 // The physical delivery is already complete. A one-tick landing closes
 // the same existing sale transaction, without an additional throw animation.
 o.flightAt=v.time-(DINER_TIMING.flight-1);
 record(s,{type:'delivered',order:o.id,recipeId:o.recipeId,by,...(o.hearthHot?{hotChain:o.hearthHot.chain}:{})});
 return true;
}
// A handoff is a real crew move. The cook stops working at the old stove
// immediately, then normal production and reassignment resume on arrival.
export function hearthRelayOffer(s){
 const v=s?.service,h=v?.hero;
 if(s?.phase!=='service'||!v?.walkable||!h||h.carryOrderId||v.paused||v.breakAt||v.done||s.cook||
   !ldFixedEventsRetired(s)||!formalCBChapter(s)||!(totalBusinessDay(s)>=3)||!v.crew?.waiter?.hired||
   v.ratingAttempt||v.secondStarStage||v.thirdStarJudgeIds?.length||!v.kitchenSnapshot||!v.stations)return null;
 const to=heroZone(h,s),dest=stationIdx(to),job=v.stations[to];
 if(dest<0||!v.kitchenSnapshot[dest]||!(job?.left>2.2)||stationTaken(v,dest,null))return null;
 const o=v.orders.find(x=>x.id===job.orderId);
 if(!o||o.status!=='cooking'||o.hearthRelay||h.assistIds?.includes(o.id))return null;
 const now=v.time+(v.clockAccumulator||0),until=Math.ceil(now+1.4);
 if(o.arrival+o.patience<=until)return null;
 // Keep the button contextual. A lone quiet pot still uses normal staff AI.
 const work=v.orders.some(x=>x!==o&&['queued','cooking','pickup','delivering'].includes(x.status));
 if(!work)return null;
 let best=null;
 for(const role of helperRoles){
  const w=v.crew[role];
  if(!w?.hired||w.moveUntil>0||w.autoSupport===false||v.time-(w.lastMoveTime??-999)<4)continue;
  const src=helperPosition(w),from=stationId(src);
  if(!from||src===dest||!v.kitchenSnapshot[src])continue;
  const old=v.stations[from],prior=old&&v.orders.find(x=>x.id===old.orderId);
  if(old&&(!prior||prior.status!=='cooking'||prior.hearthRelay||prior.arrival+prior.patience<=until))continue;
  const token=['hearth-relay',role,from,to,o.id,old?.orderId||''].join(':');
  const offer={token,order:o.id,role,from,to,started:now,until,swap:!!old,energy:1,available:h.energy>=1};
  if(!old)return offer;
  best??=offer;
 }
 return best;
}
export function requestHearthRelay(s,token){
 const offer=hearthRelayOffer(s);
 if(!offer?.available||offer.token!==token)return false;
 const v=s.service,{order,role,from,to,started,until}=offer,w=v.crew[role];
 const o=v.orders.find(x=>x.id===order);
 w.moveFrom=stationIdx(from);w.moveTo=stationIdx(to);w.moveStart=started;w.moveUntil=until;w.lastMoveTime=v.time;
 v.hero.energy-=offer.energy;
 o.hearthRelay={role,from,to,started,until};
 record(s,{type:'crew_move',role,from,to,relayOrder:order});
 return true;
}
export function walkableSpecial(s){
 const v=s.service,h=v?.hero;if(s.phase!=='service'||!v?.walkable||!h||v.paused||v.done||v.breakAt||s.cook||h.carryOrderId)return null;
 const zone=heroZone(h,s);
 if(stationIdx(zone)>=0&&v.stations?.[zone]!==undefined){
  const job=v.stations[zone],o=v.orders.find(x=>x.id===job?.orderId);
  if(!job||!o||o.status!=='cooking'||job.left<=2.2||h.assistIds.includes(o.id)||o.hearthRelay)return null;
  return {kind:'burst',zone,orderId:o.id,energy:2,available:h.energy>=2,icon:'🔥'};
 }
 if(zone?.startsWith('TABLE')){
  const table=Number(zone.slice(5));
  const o=v.orders.find(x=>x.tableId===table&&['queued','cooking','pickup','delivering'].includes(x.status)&&!h.comfortIds.includes(x.id));
  if(!o||o.patience-(v.time-o.arrival)>12||o.patience-(v.time-o.arrival)<=0)return null;
  return {kind:'comfort',zone,orderId:o.id,energy:1,available:h.energy>=1,icon:'💛'};
 }
 return null;
}
export function activateWalkableSpecial(s){
 const action=walkableSpecial(s);if(!action||!action.available)return false;
 const v=s.service,h=v.hero,o=v.orders.find(x=>x.id===action.orderId);
 if(!o)return false;
 if(action.kind==='burst'){
  const job=v.stations[action.zone];if(!job||job.orderId!==o.id)return false;
  job.left=Math.max(.8,job.left-2);h.energy-=2;h.assistIds.push(o.id);h.assists++;
  record(s,{type:'hero_boost',order:o.id,seconds:2});
 }else if(action.kind==='comfort'){
  if(!['queued','cooking','pickup','delivering'].includes(o.status))return false;
  o.patience+=4;h.energy-=1;h.comfortIds.push(o.id);h.comforts++;
  record(s,{type:'hero_comfort',order:o.id,seconds:4});
 }else return false;
 return true;
}
// Single authority for proximity actions: RAF drives movement+dwell with the
// SAME real-time delta as the 1s production clock. No second sale system.
export function advanceWalkableInteraction(s,dt){
 const v=s.service,h=v?.hero;
 if(s.phase!=='service'||!v?.walkable||!h||v.paused||v.breakAt||v.done||s.cook)return false;
 dt=Math.max(0,Math.min(.06,Number(dt)||0));
 const zone=heroZone(h,s),carry=v.orders.find(o=>o.id===h.carryOrderId&&o.status==='carried');
 const pending=zone==='PASS'&&!carry?v.orders.find(o=>o.status==='pickup'):null;
 const delivery=zone?.startsWith('TABLE')&&carry&&carry.tableId===Number(zone.slice(5))?carry:null;
 const focus=delivery?'serve:'+delivery.id:pending?'pickup:'+pending.id:null;
 if(h.dwellZone!==focus){h.dwellZone=focus;h.dwell=0}
 if(!focus)return false;
 h.dwell+=dt;
 if(h.dwell<(delivery?.48:.36))return false;
 if(delivery){
  if(!deliverWalkableOrder(s,delivery,'hero',dt))return false;
  h.delivered++;h.dwell=0;h.dwellZone=null;
  return true;
 }
 if(pending?.status==='pickup'&&!h.carryOrderId){
  pending.status='carried';pending.carriedAt=v.time;h.carryOrderId=pending.id;
  record(s,{type:'hero_pickup',order:pending.id});
  h.dwell=0;h.dwellZone=null;
  return true;
 }
 return false;
}
export function stepWalkableShift(s){
 const v=s.service,h=v.hero;
 if(!h||!v.walkable)return;
 const zone=heroZone(h,s);
 if(h.carryOrderId&&!v.orders.some(o=>o.id===h.carryOrderId&&o.status==='carried'))h.carryOrderId=null;
 // Each hired local waiter has one authoritative order claim and return timer.
 // Mutating pickup -> delivering is atomic within this single 1s service tick:
 // a second waiter or the player's hand cannot claim the same plate.
 v.waiterBusyUntilByRole??={waiter:v.waiterBusyUntil||0,waiter2:0};
 const roles=['waiter','waiter2'].filter(role=>v.crew?.[role]?.hired);
 const deliveryOrders=v.crew?.waiter?.serviceStyle==='owl'?[...v.orders].sort((a,b)=>(a.status==='pickup'?0:1)-(b.status==='pickup'?0:1)||((a.arrival+a.patience)-(b.arrival+b.patience))):v.orders;
  for(const o of deliveryOrders){
   if(o.status==='pickup'){
    if(!roles.length){
    if(v.time-o.pickupAt>=9)deliverWalkableOrder(s,o,'self');
   }else if(v.time-o.pickupAt>=2){
    const role=roles.find(r=>v.time>=(v.waiterBusyUntilByRole[r]||0)&&
      !v.orders.some(other=>other.status==='delivering'&&(other.deliveryRole||'waiter')===r));
    if(role){
     o.status='delivering';o.deliveryAt=v.time;o.deliveryRole=role;
     record(s,{type:'waiter_pickup',role,order:o.id});
    }
   }
  }
  if(o.status==='delivering'){
   const role=o.deliveryRole||'waiter'; // pre-F saved active shifts
   const express=role==='waiter'&&v.crew?.waiter?.level>=3&&!v.waiterExpressUsed&&v.time>=30&&v.time<=80;
   if(v.time-o.deliveryAt>=(express?1:role==='waiter'&&v.crew.waiter?.serviceStyle==='rabbit'?2:3)){
    if(express){v.waiterExpressUsed=true;record(s,{type:'crew_skill',role,order:o.id});}
    if(deliverWalkableOrder(s,o,role)){
     v.waiterBusyUntilByRole[role]=v.time+2;
     if(role==='waiter')v.waiterBusyUntil=v.time+2;
     record(s,{type:'waiter_return',role,order:o.id,table:o.tableId});
    }
   }
  }
 }
 const active=!!h.carryOrderId||(stationIdx(zone)>=0&&!!v.stations[zone]);
 h.recovery+=1/(active?12:7);
 if(h.recovery>=1){const n=Math.floor(h.recovery);h.recovery-=n;h.energy=Math.min(h.maxEnergy,h.energy+n);}
 if(h.energy>=h.maxEnergy)h.recovery=0;
}
// Real satisfaction rules are unchanged. Species-specific lines are the
// presentation of that verdict, not additional hidden score modifiers.
export const CUSTOMER_REVIEW_VOICES={
 cloud_weaver:{late:'夜风都绕港一圈了，料理还没到吗？',quality:'味道被云汽冲淡了些。',taste:'今晚想尝更轻盈的菜。',delicious:'像一朵软云在舌尖散开！',happy:'好轻盈，明天带织坊的伙伴来。',okay:'像港口的微风，还算清爽。',bad:'没吃到云港独有的风味。'},
 cloud_docker:{late:'货船都卸完了，我的晚饭还没来！',quality:'这火候可撑不起一整晚搬货。',taste:'想要更顶饱、更有劲的菜！',delicious:'嚯！吃完又能搬十箱货！',happy:'酸香够劲，下次收船还来。',okay:'补充了体力，但还不够过瘾。',bad:'这一盘根本撑不住码头的活。'},
 adventurer:{late:'这锅香归香，我的矿车都开走了！',quality:'火候软得像矿渣，再来点劲！',taste:'这味道不够扎实，矿工吃不饱。',delicious:'好吃！胡子都沾上锅气了！',happy:'够劲！明天带矿友来。',okay:'嗯，勉强够下矿了。',bad:'没填饱矿工的肚子。'},
 family:{late:'幼菇们都快睡着了……',quality:'菌汤还差点火候呢。',taste:'这味道让小菌帽有点不适应。',delicious:'真好吃！幼菇们都笑啦！',happy:'暖暖的，下次还来。',okay:'还算温暖，孩子们吃得下。',bad:'小菌帽们没吃尽兴。'},
 regular:{late:'好吃归好吃，我都快等成一滩啦！',quality:'呜咕，火候让口感变硬了。',taste:'呜咕，这口味让我不太想弹。',delicious:'咕噜！好吃得浑身发光！',happy:'弹！明天再来一份！',okay:'咕噜……还可以。',bad:'呜咕，没吃出开心来。'},
 critic:{late:'让亡灵苦等，香气也会散尽。',quality:'火候未得其魂，甚是可惜。',taste:'异味有了，层次还差一些。',delicious:'绝妙！这味道足以穿透灵界。',happy:'有趣，下次再品鉴。',okay:'尚可，留下些许余味。',bad:'灵魂未被打动。'},
 stargazer:{late:'星砂都快落尽了，我还没吃上。',quality:'这火候让星光都暗了些。',taste:'旅途中更想尝点清新的。',delicious:'像把整片星空盛进了碗里！',happy:'真好，明晚再循香过来。',okay:'这顿旅途餐还不错。',bad:'今晚的星光没落到盘里。'},
 gardener:{late:'等得嫩叶都要耷拉了。',quality:'菜叶有点煮过头啦。',taste:'想吃真正的田园滋味。',delicious:'这一口像春天发芽！',happy:'脆脆的，好满足呀。',okay:'田园的味道还行。',bad:'没吃到期待的蔬菜香。'}
};
export function guestReview(o){
 const wait=Math.max(0,(o.landedAt??o.served??0)-(o.arrival||0));
 const ratio=wait/Math.max(1,o.patience||1);
 const type=ratio>.72?'late':(o.quality||0)<62?'quality':(o.fit||0)<57?'taste':
    (o.sat||0)>=87?'delicious':(o.sat||0)>=72?'happy':(o.sat||0)>=55?'okay':'bad';
 const voice=CUSTOMER_REVIEW_VOICES[o.segment]||CUSTOMER_REVIEW_VOICES.regular;
 return {type,text:voice[type]};
}
function advanceGuestMeals(s){
 const v=s.service;
 for(const o of v.orders){
  if(o.status==='flying'&&v.time-o.flightAt>=DINER_TIMING.flight){
   o.status='eating';o.landedAt=v.time;o.served=v.time;
   const price=o.craft?.price??RECIPES[o.recipeId]?.price??0;
   if(transact(s,`sale-${o.id}`,'sale',{},price)){v.income+=price;if((s.cbExperiment||formalCBChapter(s))&&o.craft?.cb?.gain)record(s,{type:'cb_affix',affix:o.craft.affixes.some(a=>a.id==='stars')?'stars':'fine',order:o.id,recipeId:o.recipeId,value:price-o.craft.basePrice});}
   record(s,{type:'landed',order:o.id,recipeId:o.recipeId});
  }
  if(o.status==='eating'&&v.time-o.landedAt>=DINER_TIMING.eat){
   const wait=clamp(o.landedAt-o.arrival,0,o.patience);
   const serviceScore=clamp(Math.round(100*(1-wait/o.patience)),0,100);
   o.sat=clamp(Math.round(.5*o.fit+.3*o.quality+.2*serviceScore+(v.guestMood||0)*(o.wave===v.eventMoodWave?1:0)+(o.ldEventMood||0)),0,100);
   if((s.cbExperiment||formalCBChapter(s))&&o.craft?.cb?.sat){const old=o.sat;o.sat=clamp(o.sat+o.craft.cb.sat,0,100);record(s,{type:'cb_affix',affix:'aftertaste',order:o.id,recipeId:o.recipeId,value:o.sat-old});}
   if(o.hearthHot&&o.deliveryMode==='hero'){
    o.hearthHot.bonus=Math.min(4,100-o.sat);
    o.sat+=o.hearthHot.bonus;
   }
   const review=guestReview(o);if(ldWishMatches(o.regularRequest,o.recipeId,o.craft)&&o.sat>=80)review.text=o.regularRequest.thanks;o.reviewText=review.text;o.reviewType=review.type;
   o.status='review';o.reviewAt=v.time;
   s.reputation+=o.sat>=70?1:o.sat<50?-1:0;
   if(o.guestId&&uniqueAdd(s.ledger,`guest-visit-${o.id}`,'guest_relationship',{guestId:o.guestId,sat:o.sat})){
    const p=REGULAR_GUESTS[o.segment];
    const rel=s.guestRelationships[o.guestId]??={guestId:o.guestId,name:p?.name||'熟客',segment:o.segment,visits:0,happyMeals:0,lastDay:0};
    rel.visits++;if(o.sat>=80)rel.happyMeals++;rel.lastDay=totalBusinessDay(s);ldRememberMeal(s,o,rel);
     if(o.regularGift){review.text='送你'+ING[o.regularGift.ingredientId].name+'×'+o.regularGift.count+'！';o.reviewText=review.text;}
    record(s,{type:'regular_visit',order:o.id,guestId:o.guestId,sat:o.sat,happyMeals:rel.happyMeals});
   }
   if(v.staffStats&&((v.crew?.waiter?.patience||0)+(v.crew?.waiter2?.patience||0))>0&&wait>(o.basePatience||o.patience))v.staffStats.waiterSaved++;
   record(s,{type:'reviewed',order:o.id,recipeId:o.recipeId,sat:o.sat,reason:review.type,text:review.text});
  }
  if(o.status==='review'&&v.time-o.reviewAt>=DINER_TIMING.review){
   o.status='served';o.reviewedAt=v.time;
   record(s,{type:'served',order:o.id,recipeId:o.recipeId,sat:o.sat,quality:o.quality,wait:o.landedAt-o.arrival});
  }
 }
}
function advanceGuestOrders(s){
 const v=s.service;
 for(const o of v.orders){
  if(o.status==='entering'&&v.time-o.doorAt>=DINER_TIMING.enter){
   o.status='ordering';o.seatedAt=v.time;record(s,{type:'seated',order:o.id,table:o.tableId,seat:o.seatId});
  }
  if(o.status==='ordering'&&v.time-o.seatedAt>=DINER_TIMING.order){
   selectArrivalDish(s,o);
   if(o.fit<45||!o.recipeId){o.status='rejected';o.rejectReason='菜单不匹配';o.leftAt=v.time;record(s,{type:'rejected',order:o.id,reason:'菜单不匹配'});continue;}
   o.basePatience=o.patience;const bonus=Math.min(12,(v.crew?.waiter?.patience||0)+(v.crew?.waiter2?.patience||0));
   // Outdoor waiting uses up real customer patience; reset at ordering must not be a free time bank.
   const queuePenalty=Math.min(24,Math.round((o.queueSeconds||0)*1.15));
   const cbWait=(s.cbExperiment||formalCBChapter(s))?Math.round(o.patience*(o.craft?.cb?.wait||0)/100):0;if(cbWait)record(s,{type:'cb_affix',affix:'wait',order:o.id,recipeId:o.recipeId,value:cbWait});
   o.patience=Math.max(8,o.patience+bonus-queuePenalty+cbWait)+streetWelcome(v,o);v.staffStats.waiterBonus+=bonus;if(bonus)v.staffStats.waiterOrders++;
   if(o.wave===0&&v.cloudKeepsakes?.includes('helper'))o.patience+=3;
   if(o.cloudCourse&&v.cloudKeepsakes?.includes('waiter2'))o.patience+=4;
   o.status='queued';o.arrival=v.time; o.orderedAt=v.time;
   v.queued.push(o.id);record(s,{type:'ordered',order:o.id,recipeId:o.recipeId,table:o.tableId,seat:o.seatId});
  }
 }
}
export function expedite(s,orderId){const v=s.service;if(!v||s.phase!=='service')return false;const i=v.queued.indexOf(orderId);if(i<0)return false;v.queued.splice(i,1);v.queued.unshift(orderId);return true}
export function markManual(s,orderId){if(formalCBChapter(s))return false;const v=s.service;if(!v||v.manualUsed>=2||s.cook)return false;const o=v.orders.find(x=>x.id===orderId);if(!o||o.status!=='queued'||o.manual||!s.recipes[o.recipeId])return false;const r=RECIPES[o.recipeId];if(r.station==='GRILL'||!canUse(s,r.ids,!!o.premium))return false;const started=startCook(s,r.ids,r.method,'service',orderId);if(started)v.manualUsed++;return started}
function spawnArrivals(s){
 const v=s.service;
 for(const o of v.orders){
  if(o.status!=='waiting'||o.arrival>v.time)continue;
  if(v.orders.filter(x=>seatOccupiedAt(x,v.time)).length>=v.tableCount*2)continue;
  const occupied=v.orders.filter(x=>seatOccupiedAt(x,v.time));
  // Keep party members together if a seat is available. Else seat pairs in
  // the same table, using both chairs before spilling into another table.
  const party=occupied.find(x=>x.partyId&&x.partyId===o.partyId);
  let table=null,seat=null;
  if(party){const used=new Set(occupied.filter(x=>x.tableId===party.tableId).map(x=>x.seatId));
    const candidate=[0,1].find(i=>!used.has(i));if(candidate!==undefined){table=party.tableId;seat=candidate;}}
  if(table===null){for(const i of Array.from({length:v.tableCount},(_,j)=>j)){const used=new Set(occupied.filter(x=>x.tableId===i).map(x=>x.seatId));
    const candidate=[0,1].find(j=>!used.has(j));if(candidate!==undefined){table=i;seat=candidate;break;}}}
  if(table===null)continue;
  o.status='entering';o.doorAt=v.time;o.tableId=table;o.seatId=seat;
  // Remember actual outdoor waiting; a smaller room cannot grant free extra patience.
  o.queueSeconds=Math.max(0,v.time-o.arrival);
  if(v.time>o.arrival)record(s,{type:'queue_seated',order:o.id,seconds:v.time-o.arrival});
  const dex=ensureGuestDex(s);
  dex.seenSegments[o.segment]=true;
  if(o.guestId)dex.metGuests[o.guestId]=true;
  record(s,{type:'arrived',order:o.id,table,seat});
 }
}
// A real customer can walk away while waiting outdoors, with no order or revenue.
// The order keeps tableId=null so the existing sales and seat rules cannot fake a sale.
function expireOutdoorQueue(s){
 const v=s.service;
 for(const o of v.orders){
  if(!outdoorQueueExpired(o,v.time))continue;
  o.status='left';o.leftReason='等位超时';o.leftAt=v.time;
  record(s,{type:'queue_left',order:o.id,seconds:v.time-o.arrival,reason:'等位超时'});
 }
}

export function tick(s,seconds=1){retireLDLegacyServiceEvents(s);const v=s.service;if(!v||v.done||s.phase!=='service'||s.cook||v.paused||v.breakAt)return false;for(let t=0;t<seconds;t++){if(v.done)break;v.time++;
if(v.ldLegacyEffectUntil&&v.time>=v.ldLegacyEffectUntil){v.eventEffects={WOK:0,POT:0};delete v.ldLegacyEffectUntil;}
// 每波之后给一个真正可交互的停顿；停顿期间生产和耐心都不走时。
if(!ldFixedEventsRetired(s)&&!v.cloudKeepsakes&&!Array.isArray(v.ldEventSchedule)&&(v.time===20||v.time===41)&&!v.breakSeen.includes(v.time)){
 v.breakAt=v.time===20?1:2;v.breakSeen.push(v.time);v.breakUsed=false;v.eventEffects={WOK:0,POT:0};
 record(s,{type:'wave_break',wave:v.breakAt});break;
}
expireOutdoorQueue(s);
spawnArrivals(s);
v.queuePeak=Math.max(v.queuePeak||0,outdoorQueueCount(v.orders,v.time));
advanceGuestOrders(s);
advanceGuestMeals(s);
if(v.walkable)stepWalkableShift(s);
reassignIdleCooks(v,s);
for(const st of Object.keys(v.stations)){const job=v.stations[st];if(job){v.congestion[st]=(v.congestion[st]||0)+1;
 const role=shiftHelperAt(v.crew,stationIdx(st)),hero=v.walkable&&v.hero&&!v.hero.carryOrderId&&heroZone(v.hero,s)===st;
 const rate=v.walkable?(Number(!!role)+Number(!!hero)):1;
 job.left-=rate;
 if(job.left<=0){v.stations[st]=null;const o=v.orders.find(x=>x.id===job.orderId);
  if(o?.status==='cooking'){finishOrder(s,o,job.quality);if(role)record(s,{type:'helper_finished',role,order:job.orderId,station:st});}
  else if(o?.status==='left'&&o.leftReason==='等待超时'&&salvageFinishedMeal(s,o,job.quality,'finished_after_departure')){}
  else record(s,{type:'waste',order:job.orderId});
 }
}}
for(const o of v.orders){if((o.status==='queued'||o.status==='cooking'||(v.walkable&&['pickup','carried','delivering'].includes(o.status)))&&v.time-o.arrival>o.patience){if(v.walkable&&o.status==='delivering'){const role=o.deliveryRole||'waiter';v.waiterBusyUntilByRole??={waiter:v.waiterBusyUntil||0,waiter2:0};v.waiterBusyUntilByRole[role]=v.time+2;if(role==='waiter')v.waiterBusyUntil=v.time+2;record(s,{type:'waiter_return',role,order:o.id,table:o.tableId});}if(['pickup','carried','delivering'].includes(o.status))
  salvageFinishedMeal(s,o,o.quality,'plate_not_served');
  o.status='left';o.leftReason='等待超时';o.leftAt=v.time;if(v.hero?.carryOrderId===o.id)v.hero.carryOrderId=null;s.reputation=Math.max(-20,s.reputation-1);v.queued=v.queued.filter(id=>id!==o.id);record(s,{type:'left',order:o.id,reason:'等待超时'});}}
for(const st of Object.keys(v.stations)){if(v.stations[st])continue;
 const ix=stationIdx(st),slot=v.kitchenSnapshot?.[ix];if(!slot)continue;
 // A new hearth without its employee or the player physically present does not steal work.
 if(v.walkable&&v.kitchenSnapshot.length>=3&&!shiftHelperAt(v.crew,ix)&&heroZone(v.hero,s)!==st){
  // All 3 physical ovens need an actual chef before they can reserve ingredients.
  // Do not let an unattended left bench steal a WOK order from staffed centre.
  continue;
 }
 let i=v.queued.findIndex(id=>{const o=v.orders.find(x=>x.id===id);return o&&recipeCookware(RECIPES[o.recipeId])===slot.type});if(i<0)continue;const id=v.queued.splice(i,1)[0];const o=v.orders.find(x=>x.id===id);const r=RECIPES[o.recipeId];if(o.manual){o.status='cooking';v.stations[st]={orderId:id,left:stationDuration(s,st,r,v),quality:o.manual.sellable&&o.manual.recipeId===o.recipeId?o.manual.quality:0};if(!o.manual.sellable||o.manual.recipeId!==o.recipeId){o.status='left';o.leftReason='制作失败';o.leftAt=v.time;record(s,{type:'failed_cook',order:id})}continue;}
const prepared=s.prepVariants?.[o.recipeId]||[];
const match=prepMatch(v,prepared,o.craft?.variantId||'',o.id);
if((s.prep[o.recipeId]||0)>0&&(match>=0||!prepared.length)){
  s.prep[o.recipeId]--;const cooked=match>=0?prepared.splice(match,1)[0]:null;
  if(cooked?.cloudHold)delete cooked.cloudHold;
 if(v.judgePlate&&o.id===v.judgePlate.forOrder&&cooked?.variantId===v.judgePlate.variantId)v.judgePlate.taken=true;
 if(cooked?.salvaged){
  // Do not grant a previous guest's craft price to a new one.
  v.salvageStats??={recovered:0,reused:0};
  v.salvageStats.reused++;
  record(s,{type:'salvage_used',order:o.id,recipeId:o.recipeId,sourceOrderId:cooked.sourceOrderId});
 }else {if(cooked)o.craft=clone(cooked);record(s,{type:'prep_used',order:o.id,recipeId:o.recipeId});}
 finishOrder(s,o,cooked?.salvaged?cooked.cookedQuality:(o.craft?.quality||s.recipes[o.recipeId]));continue;
}
const materialIds=o.craft?.ingredientIds||r.ids;
if(!canUse(s,materialIds,!!o.premium)){o.status='rejected';o.rejectReason='食材不足';o.leftAt=v.time;const shortage=materialIds.filter(x=>(s.inventory[x]||0)<materialIds.filter(y=>y===x).length);o.missingIngredients=[...new Set(shortage)];record(s,{type:'rejected',order:id,reason:'食材不足',recipeId:o.recipeId,missing:o.missingIngredients});continue;}
if(!consume(s,materialIds,`service-cook-${id}`,!!o.premium)){o.status='rejected';o.rejectReason='食材不足';record(s,{type:'rejected',order:id,reason:'食材不足'});continue;}
if(o.premium)v.premiumConsumed=(v.premiumConsumed||0)+1;
v.cost+=materialCost(materialIds);o.status='cooking';o.started=v.time;v.stations[st]={orderId:id,left:stationDuration(s,st,r,v,o),quality:o.craft?.quality||s.recipes[o.recipeId]||72};v.stationStats[st].count++;v.stationStats[st].secondsSaved+=Math.max(0,(o.craft?.formulaId?o.craft.baseTime:r.time)-v.stations[st].left);
 if((s.cbExperiment||formalCBChapter(s))&&o.craft?.cb?.discount){const base=stationDuration(s,st,r,v,{...o,craft:{...o.craft,timeDelta:0}});const saved=Math.max(0,base-v.stations[st].left);record(s,{type:'cb_affix',affix:o.craft.affixes.some(a=>a.id==='solo')?'solo':'quick',order:o.id,recipeId:o.recipeId,value:saved});}
 const role=shiftHelperAt(v.crew,ix);
 if(role){const withoutHelper=Math.max(1,(o.craft?.baseTime??r.time)+(o.craft?.timeDelta||0)-(slot.level-1)*2-(v.eventEffects?.[r.station]||0));const prefix=role==='helper2'?'helper2':'helper';v.staffStats[prefix+'Seconds']+=Math.max(0,withoutHelper-v.stations[st].left);v.staffStats[prefix+'Orders']++;}
 streetStove(v,st,o);
 record(s,{type:'started',order:id,station:st,cookType:r.station,level:slot.level});}
const settled=v.orders.every(o=>['served','left','rejected'].includes(o.status));
if(settled&&v.time>=44){
 // Once every guest has left there is no later order that could reuse a
 // salvaged dish. Do not hold the room open for an abandoned, unstaffed pan.
 if(v.walkable&&s.cb3Trial&&(activeWorld(s)==='hearth'||cloudDinerEnabled(s))){
  for(const [st,job] of Object.entries(v.stations)){
   if(!job||shiftHelperAt(v.crew,stationIdx(st))||heroZone(v.hero,s)===st)continue;
   if(!v.orders.some(o=>o.id===job.orderId&&o.status==='left'))continue;
   record(s,{type:'waste',order:job.orderId,reason:'已离席'});
   v.stations[st]=null;
  }
 }
 if(Object.values(v.stations).every(x=>!x)){v.done=true;break}
}
if(v.time>=100){
 for(const o of v.orders)if(!['served','left','rejected'].includes(o.status)){
  o.status='left';o.leftReason='营业结束';o.leftAt=v.time;
  record(s,{type:'left',order:o.id,reason:'营业结束'});
 }
 if(v.walkable&&s.cb3Trial&&(activeWorld(s)==='hearth'||cloudDinerEnabled(s))){
  for(const [st,job] of Object.entries(v.stations))if(job){
   record(s,{type:'waste',order:job.orderId,reason:'营业结束'});
   v.stations[st]=null;
  }
  if(v.hero)v.hero.carryOrderId=null;
 }
 v.done=true;break;
}
v.wave=v.time<21?0:v.time<42?1:2;
if(Array.isArray(v.ldEventSchedule)&&!v.done&&ldTriggerServiceEvent(s,v))break;
 const goalNow=serviceGoalResult(v);
 if(goalNow?.success&&!v.goalCelebrated){v.goalCelebrated=true;record(s,{type:'goal_reached',label:goalNow.label});}
 }
return true}
export function challengeScore(v){const n=v.orders.length,served=v.orders.filter(o=>o.status==='served'),svc=Math.round(v.orders.reduce((x,o)=>x+(o.sat||0),0)/n),theme=Math.round(served.reduce((x,o)=>x+(RECIPES[o.recipeId].tags.some(t=>['辣','爆香'].includes(t))?100:50),0)/Math.max(n,1)),fulfillment=Math.round(100*served.length/n),judge=v.orders.find(o=>o.id===v.judgeOrderId)||v.orders[6],signature=judge?.status==='served'&&RECIPES[judge.recipeId].tags.some(t=>['辣','爆香'].includes(t))?(judge.quality||0):0;return {service:svc,theme,fulfillment,signature,score:Math.round(.4*svc+.25*theme+.2*fulfillment+.15*signature)} }
export function closeService(s){const v=s.service;if(!v||!v.done||v.reportBuilt)return false;v.reportBuilt=true;const served=v.orders.filter(o=>o.status==='served');const left=v.orders.filter(o=>o.status==='left');const rej=v.orders.filter(o=>o.status==='rejected');const byDish={},byCraft={},orderedByDish={};
for(const o of v.orders)if(o.orderedAt!=null&&o.recipeId)orderedByDish[o.recipeId]=(orderedByDish[o.recipeId]||0)+1;
for(const o of served){
 const x=byDish[o.recipeId]||{count:0,totalSat:0};x.count++;x.totalSat+=o.sat;byDish[o.recipeId]=x;
 const key=(o.recipeId||'unknown')+'|'+(o.craft?.variantId||'legacy');
 const row=byCraft[key]||{recipeId:o.recipeId,variantId:o.craft?.variantId||null,styleLabel:o.craft?.styleLabel||'标准工艺',count:0,totalSat:0,revenue:0,baseRevenue:0,timeDelta:0};
 row.count++;row.totalSat+=o.sat;row.revenue+=o.craft?.price??RECIPES[o.recipeId]?.price??0;
 row.baseRevenue+=RECIPES[o.recipeId]?.price||0;row.timeDelta+=o.craft?.timeDelta||0;byCraft[key]=row;
}
const demandAudit={};for(const event of v.events.filter(e=>e.type==='dish_choice_audit'))for(const row of event.rows){const q=demandAudit[row.recipeId]??={};q[row.reason]=(q[row.reason]||0)+1;}
const prev=s.report,cong=v.congestion.WOK>v.congestion.POT*1.5&&v.congestion.WOK>15;
const suggested=rej.length?'存在无法接单的顾客：优先补料或调整菜单。':left.length?(cong?'炒锅排队太长：尝试增加焖煮菜或提前备餐。':'顾客等太久：提前备餐或调整紧急订单优先级。'):served.some(o=>o.sat<70)?'订单全部完成，但部分客群满意度低：尝试不同风味菜。': '这套菜单运行顺畅，下次可测试更高售价的招牌菜。';
 const voyage=cloudDinerEnabled(s)?settleCloudVoyage(s,transact):null;
const finance=payroll(s,v,transact),growth=settleCrewExperience(s,v);const revenue=v.income;let cost=v.cost+s.prepCost+s.manualCost+(s.staffFoodCost||0);const hospitalityCost=v.events.filter(e=>e.type==='guest_care').length*5;const eventExpense=v.eventExpense||0;const staffFoodCost=s.staffFoodCost||0;s.prep={};s.prepVariants={};s.prepCost=0;s.manualCost=0;s.staffFoodCost=0;
 const repaid=cloudDinerEnabled(s)?repayCloudBasket(s,transact):0;
 const ferryEarned=activeWorld(s)==='hearth'&&!!s.worlds?.cloud&&served.length>0&&uniqueAdd(s.ledger,`ferry-commission-${s.cycle}-${s.day}`,'ferry_commission',{served:served.length});
 if(ferryEarned)s.ferryCredits=(s.ferryCredits||0)+1;
const challenge=firstChallenge(s)?challengeScore(v):null;const won=!!challenge&&challenge.score>70;
if(won&&!s.tech){s.tech=true;uniqueAdd(s.ledger,'first-boss-reward','unlock',{tech:'heat-mastery'})}
const rating=v.ratingAttempt?scoreFirstStar(v.orders):null;
 const operatingProfit=revenue-cost-hospitalityCost-eventExpense-finance.wage-(v.marketing?.cost||0);
 if(activeWorld(s)==='cloud'){
  s.cloudProgress??={explored:false,servedLocal:0};
  if(cloudDinerEnabled(s)){
   const book=s.cloudProgress;
   if(!book.cableMail&&served.some(o=>o.deliveryMode==='cable'&&o.id===v.cloudCable?.orderId))book.cableMail=true;
   if(book.flags.favor&&!book.paper&&served.some(o=>o.recipeId===(book.choices?.first==='baker'?'sour_rice':'moss_soup')))book.paper=true;
  }
  s.cloudProgress.servedLocal+=served.filter(o=>RECIPES[o.recipeId]?.ids.some(id=>['cloud_rice','sky_moss','storm_egg','sour_bell'].includes(id))).length;
  if(!cloudDinerEnabled(s)&&s.cloudProgress.explored&&s.cloudProgress.servedLocal>=6&&s.cloudProgress.stars!==1&&uniqueAdd(s.ledger,'chapter-cloud-first-service','restaurant_star',{chapterId:'cloud',stars:1}))s.cloudProgress.stars=1;
 }
 const secondRating=v.secondStarStage?scoreSecondStar(v,v.secondStarStage,operatingProfit,RECIPES):null;
 const thirdRating=v.thirdStarJudgeIds?.length?scoreThirdStar(v.orders,v.thirdStarJudgeIds,operatingProfit):null;
 if(thirdRating){
  const p=ensureChapterProgress(s),q=ensureThirdAppraisal(s);
  q.lastAttemptDay=kitchenDayKey(s);q.lastResult=clone(thirdRating);q.requestDay=null;
  if(thirdRating.passed&&uniqueAdd(s.ledger,'chapter-hearth-star-3','restaurant_star',{chapterId:'hearth',stars:3}))p.stars=3;
 }
 if(secondRating){
  const p=ensureChapterProgress(s),q=ensureSecondAppraisal(s);
  q.lastAttemptDay=kitchenDayKey(s);q.lastScore=secondRating.score;q.requestDay=null;
  if(secondRating.passed&&v.secondStarStage===1){q.stage=2;q.stage1Result={day:kitchenDayKey(s),score:secondRating.score};}
  else if(secondRating.passed&&v.secondStarStage===2&&
   uniqueAdd(s.ledger,'chapter-hearth-star-2','restaurant_star',{chapterId:'hearth',stars:2})){p.stars=2;}
 }
if(rating){
 const p=ensureChapterProgress(s);
 p.lastAttemptDay=kitchenDayKey(s);p.lastScore=rating.score;p.requestDay=null;
 if(rating.passed&&uniqueAdd(s.ledger,'chapter-hearth-star-1','restaurant_star',{chapterId:'hearth',stars:1}))
  p.stars=1;
}
const goal=serviceGoalResult(v);if(goal?.success&&uniqueAdd(s.ledger,`goal-${s.cycle}-${s.day}`,'goal_reward',{goal:goal.kind})){s.reputation+=2;}
const premiumOrders=v.orders.filter(o=>o.premium),premiumSales=premiumOrders.filter(o=>o.status==='served');
const premiumReport={recipeId:v.premiumOffered?.recipeId||null,limit:v.premiumOffered?.limit||0,ordered:premiumOrders.length,sold:premiumSales.length,revenue:premiumSales.reduce((sum,o)=>sum+(o.craft?.price||0),0),qualifiedVisitors:v.orders.filter(o=>o.segment==='critic'||premiumGuestEligible(s,o)).length,regularVisits:v.events.filter(e=>e.type==='regular_visit').length};
const regularGuests=v.events.filter(e=>e.type==='regular_visit').map(e=>({guestId:e.guestId,name:s.guestRelationships?.[e.guestId]?.name||'熟客',happyMeals:e.happyMeals,sat:e.sat}));
const salvageStats=v.salvageStats||{recovered:0,reused:0};
 const salvageExpired=Math.max(0,(salvageStats.recovered||0)-(salvageStats.reused||0));
s.report={demandAudit,...(v.dailyRequest?{dailyRequest:ldRequestResult(v.dailyRequest,v.orders)}:{}),salvage:{recovered:salvageStats.recovered||0,reused:salvageStats.reused||0,expired:salvageExpired},ferryEarned,rating,secondRating,premium:premiumReport,regularGuests,day:s.day,absoluteDay:totalBusinessDay(s),tableCount:v.tableCount,unseated:v.orders.filter(o=>o.tableId==null).length,queuePeak:v.queuePeak||0,queue:queueServiceReport(v),goal,scenario:v.scenario||'常规晚餐',totalOrders:v.orders.length,revenue,cost,profit:revenue-cost-hospitalityCost-eventExpense-finance.wage-(v.marketing?.cost||0),finance:{...finance,marketingCost:v.marketing?.cost||0,campaignId:v.marketing?.id||'none',promotionGuests:v.marketing?.guests||0,marketingArrived:v.orders.filter(o=>o.promotionGuest&&o.arrival<=v.time).length,marketingSeated:v.orders.filter(o=>o.promotionGuest&&o.doorAt!==undefined).length,marketingServed:served.filter(o=>o.promotionGuest).length,marketingRevenue:served.filter(o=>o.promotionGuest).reduce((n,o)=>n+(o.craft?.price??RECIPES[o.recipeId]?.price??0),0),cashChange:s.coins-ensureManagement(s).openingCoins},growth,hospitalityCost,eventExpense,choices:v.events.filter(e=>e.type==='management_choice'||e.type==='menu_swap'),served:served.length,left:left.length,rejected:rej.length,sat:Math.round(served.reduce((a,o)=>a+o.sat,0)/Math.max(1,served.length)),byDish,byCraft,orderedByDish,guestReviews:v.events.filter(e=>e.type==='reviewed').map(e=>({recipeId:e.recipeId,sat:e.sat,text:e.text,reason:e.reason})),congestion:v.congestion,kitchen:{slots:clone(v.kitchenSnapshot||ensureKitchen(s).slots),stats:clone(v.stationStats||{})},staff:{crew:clone(v.crew||{}),stats:clone(v.staffStats||{}),foodCost:staffFoodCost},synergy:synergyFor(formalCBRegularMenu(s),s.cbExperiment?.crafts||formalCBChapter(s)?.crafts),...(formalCBChapter(s)?{cbAffixEvents:clone(v.events.filter(e=>e.type==='cb_affix'))}:{}),suggested,challenge,won};s.result=won?'win':challenge?'loss':null;
 s.report.thirdRating=thirdRating;
 if(cloudDinerEnabled(s))s.report.cloud={voyage,review:settleCloudReview(s,served,operatingProfit,uniqueAdd),repaid};
 settlePledge(s);
 if(Array.isArray(v.ldEventSchedule))s.report.ldEvents=clone(v.ldEventHistory||[]);
 s.history??=[];s.history.push({day:totalBusinessDay(s),revenue:s.report.revenue,profit:s.report.profit,
   served:s.report.served,arrivals:s.report.totalOrders,unseated:s.report.unseated,
   reputation:s.reputation,tables:v.tableCount,satisfaction:s.report.sat,marketing:v.marketing?.id||'none',payroll:finance.wage,cashDelta:s.report.finance.cashChange,...(Array.isArray(v.ldEventSchedule)?{ldEvents:clone(v.ldEventHistory||[])}:{})});
 const dispatched=advanceManagedFreightOnCloudClose(s);if(dispatched)s.report.managedFreight=dispatched;
 nextPhase(s,'report');return s.report}
export function advanceDay(s){if(s.phase!=='upgrade')return false;const day=s.day;s.day=day===3?1:day+1;if(day===3)s.cycle++;s.phase='forecast';delete s.prepReachedDay;delete s.ldLifePending;ensureChapterProgress(s).requestDay=null;ensureSecondAppraisal(s).requestDay=null;ensureThirdAppraisal(s).requestDay=null;s.premiumMenu=null;const formal=formalCBChapter(s);if(formal){const deck=formalCBDeck(s,formal.deck);if(deck.valid)formal.crafts=compileCBDeck(deck.variants);}s.market=null;s.route=null;s.field=null;s.bento=null;s.cook=null;s.report=null;s.lastCook=null;s.researchReceipt=false;s.prep={};s.prepVariants={};s.prepCost=0;s.manualCost=0;s.service=null;s.step++;ensureManagement(s);return true}
export function buyUpgrade(s){return buyKitchenUpgrade(s,0)}
export function bagUpgradePrice(s){return !nfUpgradeUnlocked(s,'bag')||(s.bagSlots||8)>=12?null:(s.bagSlots||8)<=8?60:110}
export function buyBagUpgrade(s){const price=bagUpgradePrice(s);if(s.phase!=='upgrade'||price===null||s.coins<price)return false;const next=Math.min(12,(s.bagSlots||8)+2);if(!transact(s,`bag-upgrade-${next}`,'upgrade',{},-price))return false;s.bagSlots=next;return true}

// v0.3 walkable, deterministic field. Each node is claimed once, and nothing
// reaches restaurant inventory until settleField() records the unique transaction.
export function buildFieldMap(s,route,target){
 return expandFieldMap(generateBiomeMap(s,route,target),s.seed||20261009,!!s.cb3Trial&&s.activeWorld!=='cloud');
}

export function moveExplorer(s,dx,dy){
 const f=s.field;if(s.phase!=='field'||!f||f.ruin||f.settled||f.finished||!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)+Math.abs(dy)!==1)return {ok:false,message:'不能移动'};
 const x=f.x+dx,y=f.y+dy;
 if(x<0||y<0||x>=f.worldW||y>=f.worldH||f.obstacles.some(o=>o.x===x&&o.y===y))return {ok:false,message:'前方有树木或岩石'};
 f.x=x;f.y=y;f.steps++;
 const h=f.hazards.find(v=>v.x===x&&v.y===y);
 if(h&&!f.visitedHazards.includes(`${x},${y}`)){
  f.visitedHazards.push(`${x},${y}`);f.hp-=f.route==='risk'?2:1;
  if(f.hp<=0){f.finished=true;settleField(s,'faint');return {ok:true,message:'被危险生物袭击！本次冒险失败，仅带回部分收获。'};}
  return {ok:true,message:'⚠️ 遭遇危险，失去体力！可以从这里撤退。'};
 }
 const near=f.nodes.find(n=>!n.claimed&&Math.abs(n.x-x)+Math.abs(n.y-y)===0);
 if(near)return interactExplorer(s);
 return {ok:true,message:'继续寻找食材，靠近闪光采集点。'};
}
export function interactExplorer(s){
 const f=s.field;if(s.phase!=='field'||!f||f.ruin||f.settled||f.finished)return {ok:false,message:'探索已结束'};
 const node=f.nodes.find(n=>!n.claimed&&Math.abs(n.x-f.x)+Math.abs(n.y-f.y)<=1);
 if(!node)return {ok:false,message:'请靠近可采集的食材'};
 if(node.type==='event'&&node.offer)return {ok:false,message:'请在场内靠近奇遇后选择交易，不能直接采集奇遇货品'};
 if(f.bag[node.id]>=3)return {ok:false,message:'这一食材的背包格已装满，先回店吧'};
 if(Object.keys(f.bag).length>=6&&!f.bag[node.id])return {ok:false,message:'六格背包已满，请先撤离'};
 if(node.type==='danger'){
   f.hp--;
   if(f.hp<=0){f.finished=true;settleField(s,'faint');return {ok:true,message:'尝试夺取野牛食材时被击倒，保留一半本次收获'};}
 }
 const n=Math.min(node.n,3-(f.bag[node.id]||0));f.bag[node.id]=(f.bag[node.id]||0)+n;node.claimed=true;
 f.finished=f.nodes.every(v=>v.claimed);
 return {ok:true,message:`${node.type==='danger'?'⚔️ 成功应对野牛！':'✨ 采集成功！'}获得${ING[node.id].name} ×${n}${fieldHarvestTargetSuffix(f,node)}`};
}

// Restaurant v0.3: attention is spent on actual guests, not repeated wok puzzles.
export function sootheGuest(s,orderId){
 const v=s.service;if(s.phase!=='service'||!v||v.done||v.treatUsed||s.coins<5)return false;
 const o=v.orders.find(x=>x.id===orderId);
 if(!o||!['queued','cooking'].includes(o.status))return false;
 const id=`hospitality-${o.id}`;
 if(!transact(s,id,'guest_care',{},-5))return false;
 o.patience+=9;v.treatUsed=true;
 record(s,{type:'guest_care',order:o.id,seconds:9});return true;
}
export function newRecipeLead(s){
 const customer=activeWorld(s)==='cloud'?'cloud_weaver':s.day===1?'family':s.day===2?'adventurer':'critic';
 const candidates=Object.entries(RECIPES).filter(([id,r])=>!s.recipes[id]&&!r.hidden&&(r.station!=='GRILL'||ensureKitchen(s).grillOwned)&&(r.method!=='steam'||ensureKitchen(s).steamerOwned)&&(activeWorld(s)==='cloud'?r.ids.some(i=>['cloud_rice','sky_moss','storm_egg','sour_bell'].includes(i)):!r.ids.some(i=>['cloud_rice','sky_moss','storm_egg','sour_bell'].includes(i))));
 const match=candidates.find(([id,r])=>r.tags.some(t=>CUSTOMERS[customer].likes.includes(t)))||candidates[0];
 return match?{id:match[0],hint:match[1].hint,ingredients:match[1].ids}:null;
}

// v0.6.3-A production research path. Legacy 3x3 helpers above are retained
// for old tests and manual service until the v0.6.3-B economic integration.
export function ensureRecipeVariants(s){
 s.recipeVariants??={};s.activeVariantIds??={};
 for(const [id,quality] of Object.entries(s.recipes||{})){
  if(!RECIPES[id]||!(quality>0))continue;
  let variants=s.recipeVariants[id];
  if(!Array.isArray(variants))variants=s.recipeVariants[id]=[];
  if(!variants.length){
   const old=legacyVariant(id,quality);if(old)variants.push(old);
  }
  if(!variants.some(x=>x.variantId===s.activeVariantIds[id]))
   s.activeVariantIds[id]=variants[0]?.variantId||null;
 }
 return s.recipeVariants;
}
export function activeRecipeVariant(s,id){
 ensureRecipeVariants(s);
 return (s.recipeVariants[id]||[]).find(v=>v.variantId===s.activeVariantIds[id])||
   (s.recipeVariants[id]||[])[0]||null;
}
export function chooseRecipeVariant(s,id,variantId){
 if(s.cbExperiment||formalCBChapter(s))return false;
 if(!s.recipes?.[id]||!Array.isArray(s.recipeVariants?.[id])||
    !s.recipeVariants[id].some(v=>v.valid&&v.variantId===variantId))return false;
 s.activeVariantIds[id]=variantId;return true;
}
export function beginLiveResearch(s,ids,vessel='WOK',{autoGuide=false}={}){
 const formal=formalCBChapter(s);if(formal&&(!resolveCBFormula(ids,vessel,activeWorld(s))||s.researchReceipt&&s.lastCook?.cbCandidate&&!s.lastCook.cbCollected))return false;
 if(s.phase!=='research'||s.cook||!['WOK','POT','GRILL','STEAM'].includes(vessel)||vessel==='GRILL'&&!ensureKitchen(s).grillOwned||vessel==='STEAM'&&(activeWorld(s)!=='cloud'||!ensureKitchen(s).steamerOwned)||
  !Array.isArray(ids)||ids.length<2||ids.length>3||new Set(ids).size!==ids.length||
  ids.some(id=>!ING[id])||!canUse(s,ids)||
  ((s.cbExperiment||formal)?!cbFormulaIngredientsAllowed(activeWorld(s),ids,vessel):activeWorld(s)==='cloud'&&!chapterRecipeAvailable(s,liveRecipeId(ids,vessel))))return false;
 ensureRecipeVariants(s);
 const txn='live-research-'+s.cycle+'-'+s.day+'-'+s.step++;
 s.cook={mode:vessel==='GRILL'?'v014c-grill':'v063-live',context:'research',vessel,ids:[...ids],
   dropped:[],skewer:[],lane:null,actions:[],elapsed:0,live:false,txn,...((s.cbExperiment||formal)?{cbTiming:true}:{})};
 if(formal){
  // The playable workbench opens with timing visible. Older callers and
  // saved pots keep their opt-in controls and original heat-based focus.
  s.cook.hearthSpoon=autoGuide?{autoGuide:true,enabled:true}:{enabled:false};
  if(s.cb3Trial&&activeWorld(s)!=='cloud'&&(vessel==='WOK'||vessel==='POT'))s.cook.hearthSpoon.damper=true;
 }
 s.lastCook=null;s.researchReceipt=false;return true;
}
export function threadGrillIngredient(s,id){
 const c=s.cook;
 if(c?.mode!=='v014c-grill'||c.lane||!c.ids.includes(id)||c.skewer.includes(id))return false;
 c.skewer.push(id);return true;
}
export function placeGrillSkewer(s,lane){
 const c=s.cook;
 if(c?.mode!=='v014c-grill'||c.lane||!GRILL_LANES[lane]||c.skewer.length!==c.ids.length)return false;
 c.lane=lane;c.dropped=c.skewer.map((id,index)=>({id,t:0,index}));c.live=true;return true;
}
export function grillCookPreview(s){return grillPreview(s.cook)}
export function dropLiveIngredient(s,id){
 const c=s.cook;
 if(c?.mode!=='v063-live'||!c.ids.includes(id)||c.dropped.some(x=>x.id===id)||
    c.elapsed>=19)return false;
 c.dropped.push({id,t:+c.elapsed.toFixed(3),index:c.dropped.length});
 c.live=true;return true;
}
export function performLiveAction(s,type){
 const c=s.cook;
 if(c?.mode==='v014c-grill'){
  if(!c.lane||c.elapsed>=19||!(c.cbTiming?['brush','smoke']:['turn','brush']).includes(type)||c.actions.some(a=>a.type===type)||
    !c.cbTiming&&type==='brush'&&!c.actions.some(a=>a.type==='turn'))return false;
  c.actions.push({type,t:+c.elapsed.toFixed(3),with:[...c.skewer]});return true;
 }
 if(c?.mode!=='v063-live'||!c.dropped.length||c.elapsed>=19||
  !(c.cbTiming?WORKSHOP_ACTIONS:LIVE_ACTIONS)[c.vessel].some(a=>a.id===type)||
  c.actions.some(a=>a.type===type))return false;
 if(c.vessel==='GRILL'&&(c.dropped.length<c.ids.length||type==='brush'&&!c.actions.some(a=>a.type==='turn')))return false;
 if(c.vessel==='STEAM'&&(c.dropped.length<c.ids.length||!c.cbTiming&&type==='vent'&&!c.actions.some(a=>a.type==='seal')))return false;
 c.actions.push({type,t:+c.elapsed.toFixed(3),with:c.dropped.map(x=>x.id)});
 return true;
}
export function liveCookPreview(s){
 const c=s.cook;if(c?.mode!=='v063-live')return null;
 const indicators=c.ids.map(id=>{
  const d=c.dropped.find(x=>x.id===id);
  return {id,...liveIngredientHeatFeedback(d,c.elapsed,c.actions,c.vessel,!!c.cbTiming),
    dropped:!!d};
 });
 return {indicators,elapsed:c.elapsed,actions:c.actions};
}
export function finishLiveResearch(s){
 const c=s.cook;
 if(!['v063-live','v014c-grill'].includes(c?.mode)||!c.live||c.elapsed<1.2)return false;
 const formal=formalCBChapter(s),cb=!!(s.cbExperiment||formal);
 const formula=cb?resolveCBFormula(c.ids,c.vessel,activeWorld(s)):undefined;
 const override=cb?formula?.recipeId??null:undefined;
 const result=c.mode==='v014c-grill'?evaluatePlacedGrill(c,override):evaluateLiveCook(c.ids,c.vessel,c.dropped,c.actions,c.elapsed,!!c.cbTiming,override);
 if(formula)result.formula=clone(formula);
 if(cb){result.cbVerdict=judgeCooking(result,s.cbExperiment?.config.seed??s.seed,c.txn);result.sellable=result.cbVerdict.baseTier>0;result.status=result.cbVerdict.status;result.reason=result.cbVerdict.tip||result.culinaryReason;result.cbTxn=c.txn;}
 // Every attempted cook uses real resources, including failed recipes.
 if(!consume(s,c.ids,c.txn))return false;
 if(formal&&c.hearthSpoon?.enabled)result.hearthSpoon={...c.hearthSpoon};
 s.cook=null;s.lastCook=result;s.researchReceipt=true;
 result.firstDiscovery=!s.recipes[result.recipeId];
 result.ingredientCost=c.ids.reduce((sum,id)=>sum+ING[id].cost,0);
 // Workshop has independent immutable variants; only collection confirmation registers them.
 if(s.cbExperiment)return result;
 if(formal){result.cbCandidate=result.sellable?identify(result,s.seed,c.txn):null;result.firstDiscovery=!!result.cbCandidate&&!s.cbBuild.discoveredRecipes.includes(result.recipeId);return result;}
 if(result.sellable){
  const id=result.recipeId;
  // The recipe did not exist before this cook: avoid inventing a fake
  // legacy-standard variant from the brand-new quality just recorded.
  const wasKnown=!!s.recipes[id];
  const variant=makeLiveVariant(result);
  const list=s.recipeVariants[id]||(s.recipeVariants[id]=[]);
  s.recipes[id]=Math.max(s.recipes[id]||0,result.quality);
  s.learned[id]=true;
  const existing=list.findIndex(v=>v.variantId===variant.variantId);
  result.newTechnique=existing<0;result.variantId=variant.variantId;
  if(existing>=0){
   if((list[existing].quality||0)<=variant.quality)list[existing]=variant;
  }else{list.push(variant)}
  // Eight versions incl legacy are ample; keep all distinctive styles first.
  if(list.length>8){
   const legacy=list.filter(x=>x.legacy);
   const modern=list.filter(x=>!x.legacy).sort((a,b)=>b.quality-a.quality);
   s.recipeVariants[id]=[...legacy,...modern].slice(0,8);
  }
  if(!s.activeVariantIds[id]||!wasKnown||s.activeVariantIds[id].startsWith('legacy-'))
   s.activeVariantIds[id]=variant.variantId;
 }
 return result;
}
export function stepLiveResearch(s,seconds=0){
 const c=s.cook;
 if(!['v063-live','v014c-grill'].includes(c?.mode)||!c.live)return null;
 c.elapsed=Math.min(19,c.elapsed+Math.max(0,Math.min(.1,Number(seconds)||0)));
 if(c.elapsed>=19)return finishLiveResearch(s);
 return null;
}

// Full preflight precedes the only synchronous commit; UI saves one full snapshot.
export function resolveSpecialFieldEvent(s,choice){
 const f=s.field;if(s.phase!=='field'||!f?.action||f.finished||f.settled||!f.activeEvent)return false;
 const n=f.nodes.find(n=>n.key===f.activeEvent);if(!n||!SPECIAL_ENCOUNTER_KINDS.includes(n.kind))return false;
 const quote=previewSpecialEncounter(s,n,choice);
 if(!quote.ok){f.actionMessage=quote.reason;f.actionMessageTTL=3;return false;}
 const id='encounter-'+n.eventId,type=choice==='leave'?'encounter_decline':n.kind==='merchant'?'field_trade':n.kind==='traveler'?'field_exchange':'field_discovery';
 if(!transact(s,id,type,{},-quote.coins))return false;
 f.bag=quote.bag;syncFieldBagStacks(f);f.hp-=quote.hp;
 if(f.ecologyStats){f.ecologyStats.collected+=Object.values(quote.gain).reduce((a,b)=>a+b,0);f.ecologyStats.damageTaken+=quote.hp;}
 n.claimed=true;n.status='resolved';n.result={choice,coins:quote.coins,hp:quote.hp,cost:quote.cost,gain:quote.gain};
 const entry=s.ledger.find(t=>t.id===id);entry.fieldCost={...quote.cost};entry.fieldGain={...quote.gain};entry.hpCost=quote.hp;
 f.activeEvent=null;f.harvestNode=null;f.harvestProgress=0;
 f.actionMessage=choice==='leave'?'你告别了这次奇遇，继续赶路。':'获得'+Object.entries(quote.gain).map(([id,q])=>ING[id].name+'×'+q).join('、')+'，仍在野外背包，回店后入库。';
 f.actionMessageTTL=4;return true;
}

// Formal migration preflight: never enables experiment or mutates saves.
export function inspectCB3Migration(s){return cb3MigrationPlan(s);}

export function stageCB3Migration(s){
 if(s.cbExperiment)return {status:'experiment'};
 if(s.cbBuild)return {status:s.cbBuild.status==='staged'?(cb3MigrationCurrent(s)?'staged':'stale'):'already-active'};
 const prepared=clone(s);ensureRecipeVariants(prepared);
 const draft=createCB3Staging(s,prepared,recipeCraftSnapshot);
 if(!draft)return {status:'unsafe'};
 s.cbBuild=draft;return {status:'staged'};
}

/* Formal CB3: no fixture or experimental attendance plan. */
export function formalCBChapter(s){
 const b=s.cbBuild,c=b?.chapters?.[activeWorld(s)];return b?.schema===1&&b.status==='active'&&c?.active===true?c:null;
}
// Re-read inactive worlds at their safe boundary without overwriting active ones.
// The first-world formal trial grows with earned restaurant stars, not purchases.
export function ldChapterCost(s){
 if(!s?.cb3Trial||activeWorld(s)!=='hearth'||!formalCBChapter(s))return null;
 return 7+Math.min(2,Math.max(0,s.chapterProgress?.stars||0));
}
function cb3ChapterDeck(s,collection,deck,level){
 const eligible=v=>(!v.world||v.world===activeWorld(s))&&chapterRecipeAvailable(s,v.recipeId)&&cookwareOwned(s,RECIPES[v.recipeId])&&resolveCBFormula(v.ingredientIds,v.vessel,activeWorld(s))?.formulaId===v.formulaId;
 const limit=cloudDinerEnabled(s)?cloudDinerCapacity(s):ldChapterCost(s),effectiveLevel=limit===null?level:1;
 const b=evaluateCBDeck(collection,deck,effectiveLevel,eligible,limit),selected=b.variants.filter(Boolean),fits=new Set(selected.map(v=>v.vessel)).size<=ensureKitchen(s).slots.length;
 if(!fits){b.valid=false;b.reasons.push('超出厨位种类');}
 const partial=evaluateCBDeck(collection,deck.filter(id=>id!==null),effectiveLevel,eligible,limit);
 b.partialValid=deck.length===b.slots&&deck.some(id=>id===null)&&partial.reasons.every(reason=>reason.startsWith('需配置3至'))&&fits;
 return b;
}
function writeCB3ChapterDeck(s,c,b,deck){
 c.deck=[...deck];c.needsReview=!b.valid;c.crafts=compileCBDeck(b.variants.filter(Boolean));
 s.menu=b.variants.map(v=>v?.recipeId||'');
 for(const v of b.variants.filter(Boolean))s.recipes[v.recipeId]=Math.max(s.recipes[v.recipeId]||0,c.crafts[v.recipeId].quality);
}
export function activateCB3(s,allowIncomplete=false){
 if(s.cbExperiment||!cb3SafeBoundary(s)||s.cbBuild?.schema!==1)return false;
 const w=activeWorld(s),prepared=clone(s),draft=clone(s.cbBuild);
 if(draft.status==='staged'){
  if(!cb3MigrationCurrent(s))return false;
 }else if(draft.status==='active'){
  if(draft.chapters[w]?.active)return false;
  delete prepared.cbBuild;ensureRecipeVariants(prepared);
  const fresh=createCB3Staging(prepared,prepared,recipeCraftSnapshot),chapter=fresh?.chapters?.[w];if(!chapter)return false;
  for(const v of fresh.collection.filter(v=>v.world===w)){
   const i=draft.collection.findIndex(x=>x.variantId===v.variantId);
   if(i<0)draft.collection.push(v);
   else if(!draft.lockedCrafts.includes(v.variantId)&&!Object.entries(draft.chapters).some(([key,c])=>key!==w&&c.deck.includes(v.variantId)))draft.collection[i]=v;
  }
  for(const row of fresh.retired.filter(row=>recipeAtlasRegion(row.oldId)===w)){
   if(!draft.retired.some(x=>x.oldId===row.oldId&&x.legacyVariantId===row.legacyVariantId))draft.retired.push(row);
  }
  draft.chapters[w]=chapter;
 }else return false;
 const c=draft.chapters[w];if(!c||(!allowIncomplete&&c.needsReview))return false;
 let deck=[...c.deck],b=cb3ChapterDeck(prepared,draft.collection,deck,c.level);
 if(!b.valid){
  if(!allowIncomplete)return false;
  const clean=Array(b.slots).fill(null);
  for(let i=0;i<clean.length;i++){
   if(!deck[i])continue;const candidate=[...clean];candidate[i]=deck[i];
   const check=cb3ChapterDeck(prepared,draft.collection,candidate,c.level);
   if(check.valid||check.partialValid)clean[i]=deck[i];
  }
  deck=clean;b=cb3ChapterDeck(prepared,draft.collection,deck,c.level);
  if(!b.valid&&!b.partialValid)return false;
 }
 c.active=true;draft.status='active';s.cbBuild=draft;writeCB3ChapterDeck(s,c,b,deck);return true;
}
export function newCB3Trial(seed=20261009){const s=newGame(seed);if(stageCB3Migration(s).status!=='staged'||!activateCB3(s))throw Error('CB3 starter deck failed validation');s.cb3Trial=true;return s;}
export function formalCBDeck(s,deck){
 const c=formalCBChapter(s);if(!c||!Array.isArray(deck))return null;
 return cb3ChapterDeck(s,s.cbBuild.collection,deck,c.level);
}
export function setFormalCBDeck(s,deck){
 const c=formalCBChapter(s);if(!c||s.phase!=='menu'||s.premiumMenu||!Array.isArray(deck)||Object.values(s.prep||{}).some(n=>n>0))return false;
 const b=formalCBDeck(s,deck);if(!b?.valid&&!(c.needsReview&&b?.partialValid))return false;
 writeCB3ChapterDeck(s,c,b,deck);return true;
}
export function confirmFormalCBCraft(s){
 if(!formalCBChapter(s)||s.phase!=='research'||s.cook||!s.researchReceipt||!s.lastCook?.cbCandidate)return false;
 const v=s.lastCook.cbCandidate,b=s.cbBuild;
 if(!b.collection.some(x=>x.variantId===v.variantId)){
  if(b.collection.filter(x=>x.recipeId===v.recipeId).length>=12)return false;
  b.collection.push(clone(v));
 }
 if(!b.discoveredRecipes.includes(v.recipeId))b.discoveredRecipes.push(v.recipeId);
 if(!b.discoveredFormulas.includes(v.formulaId))b.discoveredFormulas.push(v.formulaId);
 s.recipes[v.recipeId]=Math.max(s.recipes[v.recipeId]||0,[0,66,76,86][v.baseTier]);s.learned[v.recipeId]=true;
 s.lastCook.cbCollected=true;return true;
}
export function removeFormalCBCraft(s,id){
 const b=s.cbBuild;if(!formalCBChapter(s)||s.phase!=='research'||s.cook||b.lockedCrafts.includes(id)||formalCBReference(s,id))return false;
 const i=b.collection.findIndex(v=>v.variantId===id);if(i<0)return false;b.collection.splice(i,1);return true;
}
export function toggleFormalCBLock(s,id){
 const b=s.cbBuild;if(!formalCBChapter(s)||s.phase!=='research'||s.cook||!b.collection.some(v=>v.variantId===id))return false;
 const i=b.lockedCrafts.indexOf(id);if(i<0)b.lockedCrafts.push(id);else b.lockedCrafts.splice(i,1);return true;
}

export function formalCBWaveOptions(s,slot){
 const c=formalCBChapter(s),v=s.service;if(!c||s.phase!=='service'||!v?.breakAt||v.breakUsed||!Number.isInteger(slot)||slot<0||slot>=c.deck.length)return [];
 return s.cbBuild.collection.filter(craft=>{
  if((premiumMenuActive(s)&&s.menu[slot]===s.premiumMenu.recipeId)||craft.recipeId===s.menu[slot]||!v.kitchenSnapshot.some(k=>k.type===craft.vessel))return false;
  const deck=[...c.deck];deck[slot]=craft.variantId;
  const b=formalCBDeck(s,deck);
  return b.valid&&b.variants.every(x=>v.kitchenSnapshot.some(k=>k.type===x.vessel));
 });
}
export function swapFormalCBWave(s,slot,variantId){
 const choice=formalCBWaveOptions(s,slot).find(v=>v.variantId===variantId);if(!choice)return false;
 const c=formalCBChapter(s),v=s.service,before=s.menu[slot],deck=[...c.deck];deck[slot]=variantId;
 const b=formalCBDeck(s,deck);if(!b.valid)return false;
 c.deck=deck;c.crafts=compileCBDeck(b.variants,premiumMenuActive(s)?s.premiumMenu.recipeId:null);s.menu=b.variants.map(x=>x.recipeId);
 v.breakUsed=true;v.decisionFlash='下一波新上架：'+RECIPES[choice.recipeId].name;v.decisionAt=v.time;
 record(s,{type:'menu_swap',wave:v.breakAt,slot,before,after:choice.recipeId,variantId});return true;
}
export function formalCBReference(s,id){
 if(Object.values(s.cbBuild?.chapters||{}).some(c=>c.deck.includes(id)))return true;
 for(const chapter of [s,...Object.entries(s.worlds||{}).filter(([w])=>w!==activeWorld(s)).map(([,c])=>c)]){
  if(chapter.bento?.variantId===id||chapter.premiumMenu?.variantId===id||chapter.service?.orders?.some(o=>o.craft?.variantId===id)||Object.values(chapter.prepVariants||{}).some(list=>list?.some(x=>x.variantId===id)))return true;
 }
 return false;
}
