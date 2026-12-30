import {storyTouch,storyFrame,storyRevealCount,storyAction,hasStoryVoice,carryFrame,morningWindow,morningRelease,leaveCounter} from './story_direction.js?v=cb3-cloud02';
import {audioSettings} from './soundscape.js?v=cb3-cloud02';
import {HARBOR_DEPARTURE} from './harbor_sample.js?v=cb3-cloud02';
import {inHarbor,harborSchedule,harborTurn,harborVisit,harborReplay,harborCompare,harborEvidence,harborRoutes,harborGoal,harborErrands} from './harbor_story.js?v=cb3-cloud02';
import {harborConversation,harborPassage,harborJournal,harborChart,harborFork} from './harbor_ui.js?v=cb3-cloud02';
import {cloudDinerPanel,cloudDinerLine,portTicketMarkup,cloudDinerAction,cloudDinerReport} from './cloud_diner_ui.js?v=cb3-cloud02';
import {beginFinale,encoreCopy,ENCORE_KEY,sameEncore,finaleTurn} from './finale_rules.js?v=cb3-art37';
import {drawBaker,finalPage,journeyDock,journeyRoomName,journeyFork,guardianMeter,tickJourney,journeySound,journeyPin,tickFinalFire} from './finale_ui.js?v=cb3-cloud02';
import {ruinAction,useRuinMechanism} from './field_v04.js?v=cb3-cloud02';
import {canRetryHearthGuardian,retryHearthGuardian,dismissHearthRetry} from './engine.js?v=cb3-cloud02';
import {canEnterHearthRuin,chapterMoment,chapterFinished,chapterTurn} from './chapter_one.js?v=cb3-art37';
import {chapterScene,chapterFork,chapterIndicator,chapterUpdate} from './chapter_scene.js?v=cb3-art37';
import {pledgeOpen,mountToken} from './street_pledges.js?v=hl8';
import {pledgeLink,pledgePanel,pledgeNote,boardLetter} from './street_panel.js?v=art39';
import {chooseWindStove,stoveWindText,hearthCookPanel,hearthCookAction,hearthCookTick,hearthCookReview,hearthReviewTip,hearthTasteAction,hearthFinishCue,hearthStockNote} from './hearth_cooking.js?v=hl8';
import {syncHearthRelay,hearthGuideCopy,hearthTeaButton,hearthTeaPause,hearthTeaReport,serveHearthTea} from './hearth_diner.js?v=cb3-cloud02';
import {hearthSharedStock,hearthPackHint,hearthScene,hearthKey,hearthRoute,hearthPhase,hearthCompass,hearthGuide} from './hearth_ui.js?v=cb3-cloud02';
import {nf10DinerDrawRequired,nf10FrameSummary,nf10SceneClock} from './performance_nf10a.js?v=art01c';
import {DEV_SAVE_KEY,devConfig,devMakeState,devSavedState} from './devtools_01.js?v=cb3-cloud02';
import {nfPortraitAsset,nfPortraitMarkup,nfWarmPortraits,nfMountPortraits,nfPortraitLoadStats} from './nf_portrait_art.js?v=art21';
import {nfDialogueActive,nfDialogueOpen,nfDialogueStep,nfDialogueClose,nfDialogueCast,nfStoryInit,nfStoryActive,nfStorySchedule,nfStoryAdvance,nfDay1Cue,nfCrewLifeRole,nfSceneLifeEvent,nfCompleteCrewLife,nfRegularVisitIdentity,nfVisitSync,nfVisitAdvance,nfStoryVisitReady,nfWanweiEnabled,nfWanweiPages} from './narrative_nf01.js?v=cb3-cloud02';
import {bookPage,bookTogether,bookMarkup,bookAdvance,bookReset,nfLineMarkup,nfRevealThrough} from './storybook.js?v=art48';
import {ldNoticeboardUnread,ldReadNoticeboard,ldHomeActors} from './home_kitchen_v013j.js?v=cb3-cloud02';
import {oddpotCelestialAt,oddpotPhaseHour} from './celestial_clock.js?v=cb3-art14b';
import {CB_FORMULAS,resolveCBFormula} from './cooking_formulas_p1.js?v=cb2p1';
import {AFFIX,TIERS,COLORS,compileCBDeck} from './cb_build_rules.js?v=cb3a3a';
import {dishQualityMarkup} from './plated_dish_art22a.js?v=cb3-cloud02';
import {ui2Mount,ui2SlotGrid,ui2SyncPortraits} from './formal_ui_v2.js?v=cb3-art37';
import {departureEcologyZ2c4} from './field_ecology_v011b2.js?v=hl8';
import {z2a2Icon,pantryGuestIcon} from './ui_icons_z2a2.js?v=art32';
import {selectOutdoorQueueSpeech} from './outdoor_queue_speech_v012f.js';
import {z2aOrderStatus} from './scene_hud_z2a.js?v=z2a3';
import {selectDiningSpeech,selectStaffSpeech} from './diner_ambience_v077.js?v=art47';
import {specialEncounterHtml} from './field_encounter_ui_v011c.js';
import {ingredientIconHtml} from './ingredient_icons_v011g.js?v=cb3-art20';
import {readStickMode,writeStickMode,fixedStickAnchor,stickOrigin} from './ui_foundation_z2ed0.js?v=z2ed0';
import {joystickVector} from './controls_v041.js?v=0.5.5';
import {ING,RECIPES,FORECAST,ROUTES,CUSTOMERS} from './data.js?v=0.15.0-alpha.11';
import {WORKSHOP_ACTIONS,LIVE_ACTIONS,LIVE_STYLES,LIVE_AFFINITY,liveRecipeId,reviewLiveCook,liveHeatSummary} from './cooking_v063.js?v=0.15.0-alpha.11';
import {RECIPE_PROFILES} from './recipe_profiles_v063.js?v=0.15.0-alpha.3';
import {livePanMotion} from './cook_motion_v063.js?v=hl8';
import {walkServiceHero} from './walkable_restaurant_v07.js?v=cb3-cloud02';
import {dinerGuide,dinerBlocked,dinerFloor,dinerQueueGuests,ldWeatherProfile,ldWeatherHint,ldWeatherActive,ldFxDayView,LD_WEATHER,kitchenDisplayOrder} from './restaurant_scene_v075.js?v=cb3-cloud02';
import {nfProgressive,nfCanReturnToMenu,nfBoarKnown,nfBoarRescuePending,nfFieldCompanionAvailable,nfPrepRecommendation,nfSpringUnlocked,nfMarketUnlocked,nfCrewVisible,nfUpgradeUnlocked,LD_CREW,ldCrewEnabled,ldCrewId,ldCrewProfile,ldCrewMarket,ldCrewBench,ldCrewAlumni,ldCrewSendHome,ldCrewCanPlace,ldCrewPlace,CB3_TRIAL_SAVE_KEY,newCB3Trial,formalCBWaveOptions,formalCBReference,formalCBChapter,formalCBDeck,setFormalCBDeck,confirmFormalCBCraft,removeFormalCBCraft,toggleFormalCBLock,PHASES,newGame,save,load,beginLiveResearch,threadGrillIngredient,placeGrillSkewer,grillCookPreview,dropLiveIngredient,performLiveAction,finishLiveResearch,stepLiveResearch,liveCookPreview,ensureRecipeVariants,activeRecipeVariant,chooseRecipeVariant,recipeCraftSnapshot,markCookoffDish,cookoffCandidates,availableBento,prepareBento,bentoProfile,ringPortCable,today,serviceDayPlan,tableSeatState,enterField,settleField,discardFieldStack,fieldBagSlotsUsed,completeFieldSegment,chooseFieldBranch,selectFieldWeapon,fieldWeaponChoices,selectedFieldWeaponType,skipField,purchase,startCook,moveTile,beat,finishCook,synergyFor,canMenu,selectMenuRecipe,chapterRecipeAvailable,recipeAtlasRegion,recipeResearchAccess,recipeCookware,cookwareOwned,crewRoleName,redeemFerrySupply,ferrySupplyAvailable,FERRY_SUPPLY_PACKS,managedFreightStatus,configureManagedFreight,claimManagedFreight,MANAGED_FREIGHT_FOCUS,MANAGED_FREIGHT_DAYS,prepDish,createService,tick,expedite,walkableSpecial,activateWalkableSpecial,requestHearthRelay,advanceWalkableInteraction,closeService,nextPhase,switchWorkstation,advanceDay,buyUpgrade,buyKitchenUpgrade,kitchenUpgradeCost,buyCookwareUpgrade,cookwareUpgradeCost,configureKitchenSlot,kitchenPreview,kitchenRefitCost,kitchenHasMenuCoverage,ensureKitchen,ensureCrew,CREW_ROLES,hireCrew,assignCrew,feedCrew,activeCrewMeal,crewEffects,CAMPAIGNS,ensureManagement,selectedCampaign,chooseCampaign,setCrewDuty,crewWage,crewPromotion,promoteCrew,buyBagUpgrade,bagUpgradePrice,canUse,setServicePaused,resumeBreak,breakPrep,setFlame,tossWok,previewHeat,moveExplorer,interactExplorer,sootheGuest,newRecipeLead,currentServiceEvent,chooseServiceEvent,swapBreakMenu,serviceGoalResult,serviceSupplyStatus,prepStockForecast,premiumMenuOptions,premiumMenuActive,recipeAvailableServings,premiumReserved,setPremiumMenu,REGULAR_GUESTS,guestBookEntries,ldWishMatches,ldMailboxState,readLDMailbox,ldChapterCost,ldLifeOffer,prepareLDLife,resolveLDLife,ldRestaurantGrowth,ensureDailyMarket,DAILY_STAPLE_MIN_PURCHASES,expandDiningRoom,ROOM_EXPANSION_COST,roomExpansionAvailable,totalBusinessDay,firstChallenge,tableCapacity,ensureChapterProgress,firstStarAvailable,firstStarRequested,requestFirstStar,secondStarAvailable,secondStarRequested,requestSecondStar,ensureSecondAppraisal,thirdStarAvailable,thirdStarRequested,requestThirdStar,nfFeastPreparation,activeWorld,portalAvailable,travelPortal,FOURTH_TABLE_COST,THIRD_KITCHEN_BUNDLE_COST,thirdKitchenBundleAvailable,buyThirdKitchenBundle,GRILL_COST,grillAvailable,buyGrill,STEAMER_COST,steamerAvailable,buySteamer} from './engine.js?v=cb3-cloud02';
import {HARVEST_SECONDS,startActionField,stepActionField,requestFieldSkill,cancelFieldSkill,fieldSkillState,fieldPotTarget,resolveFieldEvent} from './field_v04.js?v=cb3-cloud02';
import {drawField,drawDiner,drawLDWeather} from './scenes_v04.js?v=z2d3a-ld02d-ld04g-nf02c-nf04a1-nf04b-nf04d1-nf09-nf11-art15-art16-hl8-cb3-cloud02';
import {drawGuestPortraits} from './guest_portraits_v104.js?v=0.10.4';
import {crewAppearance} from './pixels_v041.js?v=cb3-cloud02';
import {drawCrewPortraits} from './crew_portraits_v012d.js?v=ld01a2';
import {firstDayGuide} from './first_day_guide_v013j.js';

// Keep the running app's version and critical menu styling in the same JS response.
globalThis.__oddpotAppVersion='v0.16-CB3-CLOUD02';
const ODDPOT_TITLE_LOGO_URL=new URL('../assets/brand/oddpot-title-cozy-v1.webp',import.meta.url).href;
// NF09: actual visible mobile viewport after toolbar and story changes.
function nf09SyncViewport(){
 const v=window.visualViewport;
 if(v&&Math.abs(v.scale-1)>.01)return;
 const h=Math.min(Number(window.innerHeight)||Infinity,Number(v?.height)||Infinity);
 if(Number.isFinite(h)&&h>0)document.documentElement.style?.setProperty('--nf09-view-height',Math.floor(h)+'px');
}
nf09SyncViewport();
window.addEventListener('resize',nf09SyncViewport);
window.addEventListener('pageshow',nf09SyncViewport);
window.visualViewport?.addEventListener('resize',nf09SyncViewport);

const r4PrepStyle=document.createElement('style');r4PrepStyle.textContent="#app .r42a-prep-shell>.stage{padding:0!important;border:0!important;background:#242f27!important}\n#app .r42a-prep-shell>.z2b-hud{min-height:calc(48px + env(safe-area-inset-top));gap:5px;background:#344638;border-bottom:1px solid #a28c62;box-shadow:none}\n#app .r42a-prep-shell .r42a-book{display:flex;align-items:center;gap:3px;min-height:44px;padding:4px 8px;background:none;border:0;color:#f2d9a5;font-size:12px}\n#app .r42a-prep-shell .r42a-book svg{width:17px;height:17px}\n#app .r42a-prep-shell .r42a-prep{display:flex;flex-direction:column;flex:1;min-height:0;height:100%;overflow-y:auto;gap:6px;padding:6px 8px;background:#242f27}\n#app .r42a-prep .r42a-world{position:relative;flex:1 0 45%;min-height:150px;border:1px solid #a28c62;border-radius:9px;overflow:hidden;background:#514333}\n#app .r42a-prep .r4-prep-scene{position:absolute!important;inset:0;width:100%;height:100%;min-height:0;display:grid;place-content:center;justify-items:center;gap:5px;background:#514333;color:#fff0ce}\n#app .r42a-prep .r4-prep-scene svg{width:82px;height:82px}\n#app .r42a-prep .r42a-tray{flex:none;display:grid;grid-template-columns:minmax(132px,1fr) minmax(0,1fr);gap:4px 8px;align-items:center;padding:5px 7px;border:1px solid #a28c62;border-radius:8px;background:#344638;color:#f5dbac}\n#app .r42a-prep .r42a-tray-title{grid-column:1/-1;font-size:12px;line-height:1.2}\n#app .r42a-prep .z2b-selected-tray{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:0;background:none;border:0;box-shadow:none;margin:0}\n#app .r42a-prep .z2b-tray-slot{min-height:44px!important;height:44px;padding:1px;background:#2a3c30;color:#f0d8a6;border:1px solid #ba9b65;border-radius:5px;box-shadow:none}\n#app .r42a-prep .z2b-tray-slot b,#app .r42a-prep .z2b-tray-slot small{display:none}\n#app .r42a-prep .z2b-tray-slot.filled i{color:#f6d6a5}\n#app .r42a-prep .z2b-tray-slot img{width:30px;height:30px}\n#app .r42a-prep .r42a-clue{min-width:0;color:#f3ddb1;font-size:11px;line-height:1.3;overflow-wrap:anywhere}\n#app .r42a-prep .r42a-shelf-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:3px;color:#e8d2a6;font-size:12px}\n#app .r42a-prep .r42a-filters{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none}\n#app .r42a-prep .r42a-filters button{min-height:32px;padding:3px 5px;border:0;border-radius:5px;background:transparent;color:#d5c7a8;font-size:11px;white-space:nowrap}\n#app .r42a-prep .r42a-filters button[aria-pressed=true]{color:#ffe3a7;background:#455744}\n#app .r42a-prep .r42a-shelf{flex:none;display:grid!important;grid-auto-flow:column;grid-auto-columns:calc((100% - 20px)/5);grid-template-columns:none!important;grid-template-rows:78px;gap:5px;min-height:78px;padding:0 0 3px;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;overscroll-behavior-x:contain;scrollbar-width:thin;background:transparent;border:0;box-shadow:none;align-content:start}\n#app .r42a-prep .r42a-shelf>button{position:relative;min-height:75px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:3px 1px!important;color:#f3dfb7;background:#314438;border:1px solid #75836a;border-radius:7px;box-shadow:none}\n#app .r42a-prep .r42a-shelf>button.picked{border:2px solid #e5c17b;background:#40513a}\n#app .r42a-prep .r42a-shelf>button b{font-size:10px;color:inherit;white-space:normal;line-height:1.1;overflow-wrap:anywhere}\n#app .r42a-prep .r42a-shelf>button small{position:static;color:#e3d1aa;font-size:11px}\n#app .r42a-prep .r42a-shelf>button img{width:30px;height:30px}\n#app .r42a-prep-shell>.dock{background:#242f27;border:0;box-shadow:none;padding:5px 8px calc(7px + env(safe-area-inset-bottom))}\n#app .r42a-prep-shell>.dock .r42a-actions{display:grid;grid-template-columns:2fr 1fr;gap:7px}\n#app .r42a-prep-shell>.dock .r42a-actions>.primary{background:#c9ae75;color:#29372d;border:1px solid #e4c98c}\n#app .r42a-prep-shell>.dock .r42a-actions>.secondary{background:#3a5040;color:#f3ddb1;border:1px solid #a28c62}\n@media(max-height:640px){#app .r42a-prep-shell .r42a-prep{gap:4px;padding:4px 6px}#app .r42a-prep .r42a-shelf{grid-template-rows:67px;min-height:67px}#app .r42a-prep .r42a-shelf>button{min-height:64px!important}#app .r42a-prep .r42a-tray{padding:4px 5px}#app .r42a-prep .r42a-filters button{min-height:30px}}\n\n#app .r42a-prep .r42a-scene-label{position:absolute;z-index:11;left:8px;top:8px;color:#f4dba8;background:#29372dcc;border-radius:5px;padding:5px 8px;font-size:11px;pointer-events:none}\n#app .r42a-prep .r42b-tools{position:absolute;z-index:12;right:9px;bottom:9px;display:flex;flex-direction:column;align-items:center;gap:5px}\n#app .r42a-prep .r42b-tools button{width:46px;height:46px;min-height:44px;padding:5px;display:grid;place-items:center;border-radius:50%;background:#294235f5;border:1px solid #b79c65;color:#f4ddb0;box-shadow:0 2px 4px #15251d70;position:relative}\n#app .r42a-prep .r42b-tools button svg{width:30px;height:30px;flex:none}\n#app .r42a-prep .r42b-tools button[aria-pressed=true],#app .r42a-prep .r42b-tools .r42a-switch{border:2px solid #dfbb77;background:#41543b}\n#app .r42a-prep .r42b-tools .r42b-expand{position:absolute;right:-2px;top:-3px;width:15px;height:15px;display:grid;place-items:center;border-radius:50%;background:#dcc18c;color:#26392e;font-size:10px;line-height:1}\n#app .r42a-prep .r42b-tool-list{display:flex;flex-direction:column;gap:5px;align-items:center;max-height:calc(100% - 51px)}\n#app .r42a-prep .r42b-tools{max-height:calc(100% - 18px)}\n#app .r42a-prep .r42b-tool-list{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;min-height:0;flex:1 1 auto;padding:2px}\n#app .r42a-prep .r42b-tool-list button,#app .r42a-prep .r42a-switch{flex:none}\n#app .r42a-prep .r42a-tray{border-color:#8e7851;background:#374437;grid-template-columns:minmax(140px,1fr) minmax(0,1fr);gap:4px 9px;padding:5px 7px}\n#app .r42a-prep .r42a-tray-title{display:flex;align-items:center;gap:6px;color:#e4ce9f;font-weight:500}\n#app .r42a-prep .r42a-tray-title b{font-variant-numeric:tabular-nums;font-size:11px;color:#f2d8a2}\n#app .r42a-prep .z2b-selected-tray{padding:3px;background:#92714c;border:1px solid #c29a64;border-radius:7px;gap:4px;box-shadow:inset 0 -3px #684c34}\n#app .r42a-prep .z2b-tray-slot{border:1px solid #6f5337;background:#ba9869;color:#493927;border-radius:5px;box-shadow:inset 0 1px #d6b584}\n#app .r42a-prep .z2b-tray-slot.empty{border:1px dashed #d1b084;background:#765b3e;color:#ddc399;box-shadow:none}\n#app .r42a-prep .z2b-tray-slot.filled i{color:#533a28}\n#app .r42a-prep .r42a-clue{display:flex;align-items:center;gap:5px;background:none!important;border:0!important;padding:0!important;min-height:0!important;box-shadow:none!important;text-shadow:none!important;font-size:11px;color:#e5cfaa}\n#app .r42a-prep .r42a-clue svg{width:17px;height:17px;flex:none}\n#app .r42a-prep .r42a-clue[data-state=known],#app .r42a-prep .r42a-clue[data-state=new]{color:#f6d99a}\n#app .r42a-prep .r42a-clue[data-state=invalid]{color:#e5bba4}\n#app .r42a-prep .r42a-shelf{grid-auto-columns:calc((100% - 18px)/5.35);gap:4px;grid-template-rows:73px;min-height:73px;border-bottom:2px solid #806b4b!important;border-radius:0;padding-bottom:2px}\n#app .r42a-prep .r42a-shelf>button{min-height:69px!important;border:1px solid #657460;background:#303f33;box-shadow:none}\n#app .r42a-prep .r42a-shelf>button.picked{border:1px solid #e5c17b;background:#3b503a}\n#app .r42a-prep .r42a-shelf>button.picked:after{content:'✓';position:absolute;top:3px;right:4px;color:#ffe0a2;font-size:10px;line-height:1}\n#app .r42a-prep .r42a-shelf>button small{font-size:10px;color:#c5c5a9}\n@media(max-height:640px){#app .r42a-prep .r42a-shelf{grid-template-rows:65px;min-height:65px}#app .r42a-prep .r42a-shelf>button{min-height:61px!important}#app .r42a-prep .r42b-tools{gap:4px}#app .r42a-prep .r42b-tool-list{gap:3px}}\n\n#app .r42a-prep .r42a-world>.game-toast{position:absolute!important;left:8px;right:68px;bottom:9px;z-index:11;min-height:0;max-height:36px;pointer-events:none;background:#26372de8;border:1px solid #a28c62;border-radius:6px;padding:5px 7px;box-shadow:none}\n#app .r42a-prep .r42a-world>.game-toast[hidden]{display:none!important}\n";document.head.append(r4PrepStyle);
const r43ResultStyle=document.createElement('style');r43ResultStyle.textContent="#app .r43-result .cb3-result-modal{width:min(92%,350px);height:auto;max-height:calc(100% - 14px);border:2px solid #c5a36a;border-radius:14px;background:#253a2e;box-shadow:0 5px #49331e,0 12px 25px #0009}\n#app .r43-result .cb3-result-modal>header{background:linear-gradient(#85623e,#553b29);border-bottom:1px solid #d2ad70;padding:7px 10px}\n#app .r43-result .cb3-result-modal h2{font-size:17px;letter-spacing:.04em}\n#app .r43-result .cb3-result-body{padding:7px 9px;scrollbar-width:thin}\n#app .r43-result .cb3-result-body>.r43-hero{width:100%;margin:0;gap:5px;padding:7px;border:2px solid var(--craft-color);border-radius:10px;background:radial-gradient(ellipse at 50% 18%,color-mix(in srgb,var(--craft-color) 30%,#263b30),#17271f 80%);box-shadow:inset 0 0 0 2px #15251c,0 2px 7px #0e1c1577;overflow:hidden;animation:cb3-reveal .3s ease-out both}\n#app .r43-result .r43-hero .cb3-card-art{height:clamp(130px,28dvh,228px);position:relative;border:1px solid var(--craft-color);border-radius:6px;background:radial-gradient(ellipse,#826a44,#334638 75%);overflow:hidden}\n#app .r43-result .r43-hero .cb3-card-ribbon{display:flex;justify-content:space-between;align-items:center;padding:3px 8px;min-height:30px;border:1px solid var(--craft-color);border-radius:6px;background:linear-gradient(95deg,color-mix(in srgb,var(--craft-color) 38%,#182720),#182720);letter-spacing:.14em;font-size:14px;color:var(--craft-color)}\n#app .r43-result .r43-hero .cb3-card-ribbon b{font-size:15px;text-shadow:0 1px 2px #101c16}\n#app .r43-result .r43-hero .cb3-cost{position:static;min-width:27px;height:27px;border:1px solid var(--craft-color);border-radius:50%;font-size:15px;background:#15251c;color:var(--craft-color);letter-spacing:0}\n#app .r43-result .r43-hero .cb3-card-name{font-size:21px!important;line-height:1.2;text-shadow:0 1px 3px #13241c}\n#app .r43-result .r43-hero .cb3-card-stats{display:flex;justify-content:space-around;align-items:center;gap:5px;border-top:1px solid var(--craft-color);padding:5px 4px 2px}\n#app .r43-result .r43-hero .cb3-card-stats>span{display:flex;justify-content:center;align-items:center;gap:4px;color:#f6dfad;font-size:13px;font-variant-numeric:tabular-nums}\n#app .r43-result .r43-hero .cb3-card-stats svg{width:17px;height:17px;flex:none}\n#app .r43-result .r43-hero .cb3-card-ingredients{display:none}\n#app .r43-result .r43-hero .cb3-card-affixes>div{background:#101e1880;border-top:1px solid color-mix(in srgb,var(--craft-color) 55%,#314638);padding:4px 6px}\n#app .r43-result .cb3-result-body>p{font-size:11px;margin:5px 0;color:#e4d2ae}\n#app .r43-result .cb3-result-body>details{padding:3px 5px;border-top:1px solid #5f7057;margin:3px 0;font-size:11px}\n#app .r43-result .cb3-result-actions.v063-receipt-dock{background:#17291e!important;border-top:1px solid #a48252;padding:6px 8px!important}\n#app .r43-result .r43-hero .r43-discovery{position:absolute;z-index:12;top:6px;left:6px;color:#ffe3a4;background:#2d3e30e8;border:1px solid #b99a60;border-radius:5px;padding:3px 5px;font-size:11px}\n#app .r43-result .r43-hero:is(.cb3-tier-4,.cb3-tier-5){box-shadow:inset 0 0 0 2px #15251c,0 0 13px color-mix(in srgb,var(--craft-color) 40%,transparent)}\n@media(max-height:640px){#app .r43-result .r43-hero .cb3-card-art{height:clamp(120px,26dvh,164px)}#app .r43-result .r43-hero .cb3-card-name{font-size:18px!important}#app .r43-result .cb3-result-body{padding:5px 7px}}\n@media(prefers-reduced-motion:reduce){#app .r43-result .cb3-result-body>.r43-hero{animation:none}}";document.head.append(r43ResultStyle);
const art18ResearchStyle=document.createElement('style');art18ResearchStyle.textContent="\n/* ART18R: scene, physical counter edge, ingredient drawers and legible cook controls. */\n#app .art18-research{--r18-ink:#26392e;--r18-cream:#f7e9cc;--r18-wood:#93603c;--r18-line:#b68e5e}\n#app .art18-research.r42a-prep-shell>.stage{background:#273a30!important}\n#app .art18-research.r42a-prep-shell .r42a-prep{background:#273a30!important;gap:0;padding:0;overflow:hidden}\n#app .art18-research .r42a-prep .r42a-world{border:0!important;border-radius:0!important;box-shadow:none!important;flex:1 1 48%;min-height:45.25%;background:#d2bf99}\n#app .art18-research .r42a-prep .r4-prep-scene{background:radial-gradient(ellipse at 25% 20%,#f4e6c7,#b8956a 75%);color:#304336}\n#app .art18-research .r42a-prep .r42a-scene-label{background:#26392de8;color:#fff0ce;border:1px solid #bc9c68;border-radius:4px;padding:6px 9px;max-width:76%;line-height:1.3}\n#app .art18-research .r42a-prep .r42a-tray{grid-template-columns:minmax(0,1fr);gap:0;flex:none;padding:3px 8px 5px;border:0;border-top:3px solid #c89a60;border-bottom:2px solid #644b35;border-radius:0;background:linear-gradient(#b88b58,#9b6e46);box-shadow:none}\n#app .art18-research .r42a-prep .r42a-tray-title{display:none}\n#app .art18-research .r42a-prep .z2b-selected-tray{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:0;background:none;border:0;box-shadow:none}\n#app .art18-research .r42a-prep .z2b-tray-slot{display:flex;flex-direction:row;align-items:center;justify-content:center;gap:3px;min-height:44px!important;height:44px;padding:2px 4px;border:1px solid #d8ba8e;border-radius:4px;background:#f4e3bc;color:#493825;box-shadow:inset 0 -2px #c6a477;font-size:11px;min-width:0}\n#app .art18-research .r42a-prep .z2b-tray-slot b{display:block;flex:1;min-width:0;text-align:center;font-size:11px;line-height:1.15;white-space:normal;color:inherit}\n#app .art18-research .r42a-prep .z2b-tray-slot small{display:none}\n#app .art18-research .r42a-prep .z2b-tray-slot svg{width:24px;height:24px;flex:none}\n#app .art18-research .r42a-prep .z2b-tray-slot.filled i{font-size:15px;color:#6c4330;position:static;flex:none;line-height:1}\n#app .art18-research .r42a-prep .z2b-tray-slot.empty{background:#78573c;border:1px dashed #d6b98a;color:#f8e4ba;box-shadow:none}\n#app .art18-research .r42a-prep .r42a-clue{display:flex;align-items:center;justify-content:center;gap:5px;min-height:23px!important;padding:3px 0!important;color:#f8e8c7!important;background:none!important;border:0!important;box-shadow:none!important;font-size:11px;font-weight:650;line-height:1.2}\n#app .art18-research .r42a-prep .r42a-clue[data-state=invalid]{color:#ffc3ac!important}\n#app .art18-research .r42a-prep .r42a-clue svg{width:15px;height:15px}\n#app .art18-research .r42a-prep .r42a-shelf-head{padding:0 8px;background:#314b3a;color:#fff1d2;border-bottom:1px solid #a58b61;gap:6px;min-height:44px}\n#app .art18-research .r42a-prep .r42a-shelf-head>b{font-size:12px;white-space:nowrap}\n#app .art18-research .r42a-prep .r42a-filters{flex:1;display:flex;justify-content:flex-end;overflow:visible;gap:0}\n#app .art18-research .r42a-prep .r42a-filters button{flex:0 1 auto;min-width:40px;min-height:44px;padding:3px 5px;background:none;border-radius:0;color:#d5d8bb;font-size:11px}\n#app .art18-research .r42a-prep .r42a-filters button[aria-pressed=true]{color:#fff0bb;border-bottom:3px solid #eccb84;background:#223b2c}\n#app .art18-research .r42a-prep .r42a-shelf{display:grid!important;grid-auto-flow:row!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;grid-template-rows:none!important;grid-auto-rows:74px;align-content:start;gap:3px;flex:none;height:164px;min-height:74px;max-height:none;overflow-y:auto!important;overflow-x:hidden!important;touch-action:pan-y;overscroll-behavior-y:contain;scrollbar-width:thin;scrollbar-color:#bb9564 #4a392b;background:#61462f!important;border:0!important;border-radius:0!important;padding:5px 6px 6px;box-shadow:inset 0 3px #44311f}\n#app .art18-research .r42a-prep .r42a-shelf>button{display:grid!important;grid-template-rows:36px auto;grid-template-columns:minmax(0,1fr);justify-items:center;align-items:center;position:relative;gap:0;padding:3px 2px!important;min-height:0!important;height:100%;border:1px solid #bd9766!important;border-bottom:3px solid #a27849!important;border-radius:4px!important;background:linear-gradient(#f2dfb5,#d7b77f)!important;color:#3e3427!important;box-shadow:none!important;touch-action:pan-y}\n#app .art18-research .r42a-prep .r42a-shelf>button>span{display:grid;place-items:center;width:100%;height:36px}\n#app .art18-research .r42a-prep .r42a-shelf>button svg{width:40px;height:36px;display:block}\n#app .art18-research .r42a-prep .r42a-shelf>button b{font-size:11px;line-height:1.12;white-space:normal;color:inherit;max-width:100%;text-align:center}\n#app .art18-research .r42a-prep .r42a-shelf>button small{position:absolute;right:3px;top:3px;color:#fff4d8;background:#533d2b;border-radius:3px;padding:1px 3px;font-size:10px;line-height:1.2}\n#app .art18-research .r42a-prep .r42a-shelf>button.picked{background:linear-gradient(#f9edcb,#e4d198)!important;border-color:#55734a!important;box-shadow:inset 0 0 0 2px #55734a!important}\n#app .art18-research .r42a-prep .r42a-shelf>button.picked:after{content:attr(data-selection-order);position:absolute;top:3px;left:3px;right:auto;width:18px;height:18px;display:grid;place-items:center;background:#426342;color:white;border-radius:50%;font-size:11px;font-weight:800}\n#app .art18-research .r42a-prep .r42a-shelf>button:disabled{opacity:.48;filter:saturate(.5)}\n#app .art18-research.r42a-prep-shell>.dock{background:#263a2e;border-top:1px solid #a98c60}\n#app .art18-research .cb3-live-workbench{background:#273b30;gap:3px;padding:0 5px 5px}\n#app .art18-research .cb3-live-workbench :is(.v063-live-pan,.v014c-hearth){border:0!important;border-radius:0!important;box-shadow:none!important;background:#d4bd96}\n#app .art18-research .cb3-live-workbench :is(.v063-live-head,.v014c-grill-head){background:#314b3a!important;border:0!important;box-shadow:none!important;color:#fff0cd;min-height:34px;padding:4px 7px}\n#app .art18-research .cb3-live-workbench :is(#v063-clock,#v014c-clock){font-variant-numeric:tabular-nums;color:#ffe7ab;background:#1c3024;border-radius:4px;padding:3px 6px}\n#app .art18-research .cb3-live-workbench .r3-research-feedback{background:transparent!important;border:0!important;box-shadow:none!important;color:#e7dec4}\n#app .art18-research .cb3-live-workbench .v103-heat-status{background:#f2e4c5!important;border:0!important;border-left:4px solid #af8247!important;border-radius:3px!important;color:#423323!important;box-shadow:none!important}\n#app .art18-research .cb3-live-workbench .v103-heat-status :is(b,small){color:inherit!important}\n#app .art18-research .cb3-live-workbench .v103-heat-status[data-heat-tone=bad]{border-left-color:#ae422f!important;color:#8b2e20!important}\n#app .art18-research .cb3-live-workbench .v103-heat-status[data-heat-tone=warning]{border-left-color:#bf701f!important;color:#784714!important}\n#app .art18-research .cb3-live-workbench .v103-heat-status[data-heat-tone=good]{border-left-color:#4b804c!important;color:#365a32!important}\n#app .art18-research .cb3-live-workbench :is(.v063-live-tray,.v014c-tray,.v014c-gauges){background:linear-gradient(#ad8153,#8b623d)!important;border:0!important;border-radius:3px!important;padding:4px!important;gap:4px;box-shadow:inset 0 1px #e0b67b}\n#app .art18-research .cb3-live-workbench :is(.v063-drop,.v014c-tray>button,.v014c-gauge){background:#f3e3bd!important;border:1px solid #d4b178!important;border-radius:4px!important;box-shadow:none!important;color:#3f3225!important}\n#app .art18-research .cb3-live-workbench .v063-drop.added{background:#ddc79f!important;border-color:#a88a5c!important}\n#app .art18-research .cb3-live-workbench :is(.v063-drop,.v014c-gauge)[data-heat-tone=good]{border-color:#4f8052!important;background:#d6e5c5!important}\n#app .art18-research .cb3-live-workbench :is(.v063-drop,.v014c-gauge)[data-heat-tone=warning]{border-color:#c58b39!important;background:#f7dfaa!important}\n#app .art18-research .cb3-live-workbench :is(.v063-drop,.v014c-gauge)[data-heat-tone=bad]{border-color:#ac5037!important;background:#f2c8b6!important}\n#app .art18-research .cb3-live-workbench :is(.v063-drop,.v014c-tray>button,.v014c-gauge) :is(b,small,.v014b-sides){color:#3f3225!important;opacity:1!important}\n#app .art18-research .cb3-live-workbench .v014c-status{background:transparent;border:0;color:#f3dcae}\n#app .art18-research .v063-live-actions .action-row,#app .art18-research .v014c-dock .action-row{gap:6px}\n#app .art18-research :is(.v063-live-actions,.v014c-dock) .game-btn{min-height:44px}\n#app .art18-research .cb3-result-world .cb3-result-modal{background:#f3e5c6;border:2px solid #a78856;border-radius:12px;box-shadow:0 4px #594831,0 10px 24px #0009}\n#app .art18-research .cb3-result-modal>header{background:#314b3a;border-bottom:2px solid #c1a575;color:#fff0c6}\n#app .art18-research .cb3-result-body{color:#493923;background:#f3e5c6}\n#app .art18-research .cb3-result-body>p,#app .art18-research .cb3-result-body>details{color:#493923;border-color:#ba9a68}\n#app .art18-research .r43-result .cb3-result-body>.r43-hero{background:linear-gradient(135deg,#f8ecd0,#f0dfbc);border:1px solid var(--craft-color);box-shadow:none;border-radius:4px;color:#4b321f}\n#app .art18-research .r43-result .r43-hero .cb3-card-art{border:0;border-radius:2px;background:#d1b483;height:clamp(140px,29dvh,235px)}\n#app .art18-research .r43-result .r43-hero .cb3-card-name{color:#403425!important;text-shadow:none!important}\n#app .art18-research .r43-result .r43-hero .cb3-card-stats{border-color:#be975d}\n#app .art18-research .r43-result .r43-hero .cb3-card-stats>span{color:#403425}\n#app .art18-research .r43-result .r43-hero .cb3-card-affixes>div{background:#d8b77d55;border-color:#b88d51;color:#4b321f}\n#app .art18-research .r43-result .r43-hero .cb3-card-affixes small{color:#624a32!important}\n#app .art18-research .cb3-result-actions.v063-receipt-dock{background:#314b3a!important;border-top:1px solid #c59a60}\n@media(max-height:640px){#app .art18-research .r42a-prep .r42a-shelf{height:123px;grid-auto-rows:55px}#app .art18-research .r42a-prep .r42a-world{flex-basis:45.25%;min-height:45.25%}#app .art18-research .r43-result .r43-hero .cb3-card-art{height:clamp(120px,26dvh,164px)}}\n@media(max-height:640px){#app .art18-research .r42a-prep .r42a-shelf>button{grid-template-rows:27px auto;padding:1px 2px!important}#app .art18-research .r42a-prep .r42a-shelf>button>span{height:27px}#app .art18-research .r42a-prep .r42a-shelf>button svg{width:31px;height:27px}}\n@media(max-height:520px){#app .art18-research.r42a-prep-shell .r42a-prep{overflow-y:auto}#app .art18-research .r42a-prep .r42a-world{min-height:160px}}\n@media(max-width:350px){#app .art18-research .r42a-prep .r42a-shelf-head{padding:0 4px;gap:2px}#app .art18-research .r42a-prep .r42a-filters button{min-width:36px;padding:3px}#app .art18-research .r42a-prep .z2b-tray-slot svg{width:20px;height:20px}}\n\n/* ART18R: one room, one viewport. The real stage, not window media, owns the space budget. */\n#app .game-shell.art18-research.r42a-prep-shell{display:grid!important;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:0;overflow:hidden!important;background:#765035}\n#app .game-shell.art18-research.r42a-prep-shell>:is(.hud,.z2b-hud,.r45-hud){grid-row:1;position:relative!important;inset:auto!important;margin:0!important;width:100%!important;min-width:0}\n#app .game-shell.art18-research.r42a-prep-shell>.stage{grid-row:2;position:relative!important;inset:auto!important;height:100%!important;min-height:0!important;max-height:none!important;overflow:hidden!important;container-name:art18r-stage;container-type:size}\n#app .game-shell.art18-research.r42a-prep-shell>.dock{grid-row:3;position:relative!important;inset:auto!important;width:100%!important;height:auto!important;min-height:0!important;margin:0!important;padding:5px 8px calc(7px + env(safe-area-inset-bottom))!important;pointer-events:auto;background:linear-gradient(#765035 0 4px,#263a2e 4px)!important;border:0;box-shadow:none}\n#app .game-shell.art18-research.r42a-prep-shell .r42a-prep{display:grid!important;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto auto;align-content:stretch;align-items:stretch;min-height:0!important;height:100%!important;max-height:none!important;margin:0!important;gap:0!important;padding:0!important;overflow:hidden!important;background:#765035!important}\n#app .art18-research .r42a-prep .r42a-world{min-height:0!important;height:100%!important;max-height:none!important;margin:0!important}\n#app .art18-research .r42a-prep .r42a-tray{margin:0!important;padding:0 8px 1px!important;border-top:3px solid #c89a60;border-bottom:2px solid #644b35;grid-template-rows:auto auto}\n#app .art18-research .r42a-prep .r42a-clue{margin:0!important;min-height:23px!important}\n#app .art18-research .r42a-prep .r42a-shelf-head{margin:0!important;min-height:44px;height:45px;background:linear-gradient(#93603c,#765035)!important;border-bottom:1px solid #b68e5e;color:#fff0ce}\n#app .art18-research .r42a-prep .r42a-filters button[aria-pressed=true]{background:#513a29;border-bottom:3px solid #eccb84}\n#app .art18-research .r42a-prep .r42a-shelf{margin:0!important;grid-auto-rows:74px;height:164px;min-height:0!important;max-height:none!important;overscroll-behavior:contain;background:#513a29!important}\n#app .art18-research .r42a-prep .r42a-shelf>button{border:0!important;border-bottom:3px solid #a27849!important;border-radius:2px!important;background:linear-gradient(#ccb082,#e1c79b 70%,#ba9360)!important}\n#app .art18-research .r42a-prep .r42a-shelf>button.picked{background:linear-gradient(#e9dcaa,#dfc58b)!important;box-shadow:inset 0 0 0 2px #55734a!important}\n@container art18r-stage (max-height:560px){\n #app .art18-research .r42a-prep .r42a-shelf{height:123px;grid-auto-rows:55px}\n #app .art18-research .r42a-prep .r42a-shelf>button{grid-template-rows:27px auto;padding:1px 2px!important}\n #app .art18-research .r42a-prep .r42a-shelf>button>span{height:27px}\n #app .art18-research .r42a-prep .r42a-shelf>button svg{width:31px;height:27px}\n}\n@container art18r-stage (max-height:435px){\n #app .art18-research .r42a-prep .r42a-shelf{height:115px;grid-auto-rows:51px}\n #app .art18-research .r42a-prep .r42a-shelf>button{grid-template-rows:24px auto}\n #app .art18-research .r42a-prep .r42a-shelf>button>span{height:24px}\n #app .art18-research .r42a-prep .r42a-shelf>button svg{width:28px;height:24px}\n}\n";document.head.append(art18ResearchStyle);
const r31CriticalStyle=document.createElement('style');
r31CriticalStyle.id='oddpot-r31-capacity-style';
r31CriticalStyle.textContent="\n#app .ui2-shell .r3-menu-capacity.r31-capacity{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:9px;margin:0 0 7px!important;padding:11px!important;background:#20382c!important;color:#fff0ce!important;border:1px solid #a88c58;border-radius:10px;box-shadow:0 2px 0 #a88c5866;text-align:left!important;font-size:13px!important;line-height:1.25}\n#app .r31-capacity .r3-capacity{padding:0!important;border:0!important;border-radius:0;background:transparent!important;min-width:0}\n#app .r31-capacity .r31-cap-head{display:flex!important;align-items:center;gap:5px;color:#fff0ce!important;font-size:12px!important;line-height:1.25}\n#app .r31-capacity .r31-cap-head>svg{width:19px!important;height:19px!important;flex:none}\n#app .r31-capacity .r31-cap-head>strong{color:#fff0ce!important;font-size:13px!important}\n#app .r31-capacity .r31-cap-head>b{margin-left:auto!important;color:#fff0ce!important;font-size:19px!important;font-variant-numeric:tabular-nums;line-height:1}\n#app .r31-capacity .r31-cap-head>b small{font-size:11px!important;color:#d3dcc9!important}\n#app .r31-capacity .r31-cap-status{color:#e7c584!important;font-size:11px!important;font-weight:700}\n#app .r31-capacity[data-over=true] .r31-cap-status{color:#ffb69d!important}\n#app .r31-capacity .r3-cost-meter{display:grid!important;grid-template-columns:repeat(var(--r31-limit),minmax(0,1fr));gap:4px!important;height:auto!important;margin:6px 0 0!important}\n#app .r31-capacity .r3-cost-meter i{display:grid!important;place-items:center;box-sizing:border-box;height:22px!important;width:auto!important;min-width:0!important;align-self:auto!important;border:1px solid #768d75!important;background:#14281f!important;border-radius:4px!important;color:#fff0ce!important;font-style:normal!important;font-size:10px!important;line-height:1!important}\n#app .r31-capacity .r3-cost-meter i.filled{background:var(--r31-unit,#b8a27b)!important;border-color:#d6c6a3!important;color:#14271e!important;box-shadow:inset 0 1px #ffffff50}\n#app .r31-capacity .r31-divider{height:1px;background:#6d8062;margin:0}\n#app .r31-capacity .r3-slot-meter{display:grid!important;grid-template-columns:repeat(var(--r31-slots),minmax(0,1fr));gap:5px!important;margin:6px 0 0!important;height:auto!important}\n#app .r31-capacity .r3-slot-meter i{display:grid!important;grid-template-columns:18px minmax(0,1fr);align-items:center;gap:3px;padding:5px 3px;height:36px!important;box-sizing:border-box;min-width:0;border:1px dashed #80907c!important;border-radius:5px!important;background:#15291f!important;color:#b9c6af!important;font-style:normal!important}\n#app .r31-capacity .r3-slot-meter i.filled{border:1px solid var(--r31-unit,#c9b98a)!important;background:#354c37!important;color:#fff0ce!important}\n#app .r31-capacity .r3-slot-meter i svg{width:16px!important;height:16px!important;opacity:1!important}\n#app .r31-capacity .r3-slot-meter i span{display:block!important;color:inherit!important;min-width:0;font-size:10px!important;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#app .r31-capacity .r3-slot-meter i b{display:block!important;color:inherit!important;font-size:10px!important;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#app .ui2-shell .r3-menu-hint{font-size:11px!important;line-height:1.35!important;color:#634a31!important;margin:4px 0 8px!important}\n#app .ui2-shell .r3-stock-count{display:flex!important;align-items:center;gap:4px;margin:5px 0 2px!important;background:#dce5bd!important;color:#25452e!important;border:1px solid #83a16e!important;border-radius:5px;padding:4px;font-size:11px!important;white-space:nowrap}\n#app .ui2-shell .r3-stock-count svg{width:15px;height:15px;flex:none}\n#app .ui2-shell .r3-stock-count b{margin-left:auto;font-size:12px!important;color:inherit!important}\n#app .ui2-shell .r3-stock-count[data-stock-tone=low]{background:#f3d99e!important;color:#694619!important;border-color:#bd9451!important}\n#app .ui2-shell .r3-stock-count[data-stock-tone=empty]{background:#f0c8ae!important;color:#813b2b!important;border-color:#b87556!important}\n#app .ui2-shell .cb3-deck:is(.r3-active-deck,.r3-picker)>.menu-line{background:#e1c99b!important;color:#493321!important;opacity:1;filter:none}\n#app .ui2-shell .r3-effective{display:block;color:#493321!important;font-size:11px!important}\n@media(max-width:350px){#app .r31-capacity .r3-slot-meter i{grid-template-columns:14px minmax(0,1fr);gap:2px;padding:4px 2px}#app .r31-capacity .r3-slot-meter i svg{width:13px!important;height:13px!important}#app .ui2-shell .r3-stock-count{gap:2px;padding:3px;font-size:10px!important}}\n";
r31CriticalStyle.textContent+="\n/* R3.2: restore the full room projection. The edge strip is not a canvas\n   layout constraint. Both thumb anchors derive from the same safe rect. */\n#app .ui2-shell[data-ui2-mode=service] {--r3-band-height:76px}\n#app .ui2-shell[data-ui2-mode=service]>.stage>.ui2-room-host{inset:0!important;height:100%!important;width:100%!important;max-height:none!important}\n#app .ui2-shell[data-ui2-mode=service] .r3-service-band{left:7px!important;right:7px!important;bottom:calc(5px + env(safe-area-inset-bottom))!important;height:var(--r3-band-height)!important;display:grid!important;grid-template-rows:21px minmax(0,1fr) 13px!important;gap:2px!important;padding:4px 6px!important;box-sizing:border-box;background:#20382cf5;border-radius:9px;pointer-events:none}\n#app .ui2-shell[data-ui2-mode=service] .r3-service-counts{gap:4px;min-width:0}\n#app .ui2-shell[data-ui2-mode=service] .r3-service-counts>span{font-size:11px;line-height:1;gap:3px}\n#app .ui2-shell[data-ui2-mode=service] .r3-service-action{display:block!important;min-height:0;min-width:0}\n#app .ui2-shell[data-ui2-mode=service] .r3-service-band .v4d-service-guide{height:100%!important;box-sizing:border-box;padding:1px 3px!important;grid-template-columns:22px minmax(0,1fr)!important;grid-template-rows:auto auto auto;gap:0 4px!important;align-content:center}\n#app .ui2-shell .r3-service-band #v4d-guide-title{font-size:12px!important;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#app .ui2-shell .r3-service-band #v4d-guide-detail{font-size:10px!important;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#d4dfc8!important}\n#app .ui2-shell .r3-service-band #v4d-guide-progress{height:2px}\n#app .ui2-shell .r3-service-band #ingame-notice{height:13px!important;max-height:13px!important;font-size:10px!important;line-height:12px;padding:0 3px!important}\n#app .ui2-shell[data-ui2-mode=service] .r32-skill-float#diner-special{position:absolute!important;inset:auto!important;left:var(--r32-skill-x,calc(100% - 72px))!important;top:var(--r32-skill-y,calc(100% - var(--r3-band-height) - 81px - env(safe-area-inset-bottom)))!important;transform:translate(-50%,-50%)!important;width:58px!important;height:58px!important;min-width:58px!important;min-height:58px!important;max-width:none!important;max-height:none!important;box-sizing:border-box;margin:0!important;padding:4px!important;display:grid;grid-template-columns:1fr;grid-template-rows:24px auto auto;justify-items:center;align-content:center;gap:1px;z-index:9;pointer-events:auto;touch-action:manipulation;border:2px solid #f0c785!important;border-radius:15px!important;background:linear-gradient(#88643e,#5c3e2c)!important;color:#fff0ce!important;box-shadow:0 3px #382a1e,0 3px 10px #14271e80!important;font-size:10px!important;line-height:1.05}\n#app .ui2-shell[data-ui2-mode=service] .r32-skill-float#diner-special>svg{width:24px!important;height:24px!important}\n#app .ui2-shell[data-ui2-mode=service] .r32-skill-float#diner-special>span{font-size:10px!important;color:inherit!important;white-space:nowrap}\n#app .ui2-shell[data-ui2-mode=service] .r32-skill-float#diner-special>small{display:flex;align-items:center;justify-content:center;gap:2px;font-size:10px!important;color:inherit!important;line-height:1}\n#app .ui2-shell[data-ui2-mode=service] .r32-skill-float#diner-special>small svg{width:12px!important;height:12px!important}\n#app .ui2-shell[data-ui2-mode=service] .r32-skill-float#diner-special:disabled{opacity:1!important;filter:none!important;border-color:#788976!important;background:#20382cd9!important;color:#c8d3bf!important;box-shadow:0 2px #17281d!important}\n#app .ui2-shell[data-ui2-mode=service] .r32-skill-float#diner-special[data-skill-state=idle]{opacity:.72!important}\n#app .ui2-shell:has(.v075-event-shade,.v075-pause-screen,.v075-finish,>.sheet-backdrop) .r32-skill-float#diner-special{visibility:hidden!important;pointer-events:none!important}\n@media(max-height:620px){#app .ui2-shell[data-ui2-mode=service]{--r3-band-height:70px}#app .ui2-shell[data-ui2-mode=service] .r3-service-band{grid-template-rows:19px minmax(0,1fr) 12px!important;padding:3px 5px!important}}\n";
document.head.append(r31CriticalStyle);
const r44BrowseStyle=document.createElement('style');r44BrowseStyle.textContent="#app .r44-picker-filters{display:grid;gap:5px;margin:8px 0;padding:6px;background:#23392d;border:1px solid #a88c58;border-radius:8px}\n#app .r44-filter-row{display:flex;gap:4px;flex-wrap:wrap}\n#app .r44-filter-row button{min-height:44px;min-width:44px;flex:1 1 auto;padding:4px 7px;background:#182b22;color:#e8d4ad;border:1px solid #86774e;border-radius:5px;font-size:12px;line-height:1.15}\n#app .r44-filter-row button[aria-pressed=true]{background:#e9d0a0;color:#30281b;border-color:#ffdf9b;box-shadow:inset 0 0 0 1px #6f542d}\n#app .r44-filter-row button .z2a3-art{width:19px;height:19px;vertical-align:middle}\n#app .r44-picker-count,#app .r44-empty{font-size:12px;color:#654e32;margin:6px 0}\n#app .r44-empty{padding:8px;background:#efdfba;border-radius:7px}\n#app .r44-craft-status{display:flex;flex-wrap:wrap;gap:3px;padding:4px 2px;color:#f2dfba;font-size:11px}\n#app .r44-craft-status span{background:#293d30;border:1px solid #b29a64;padding:2px 6px;border-radius:4px}\n#app .cb3-atlas-entry .r3-stock-count{margin:3px 0;min-width:0}\n#app .r44-craft-status[data-equipped=true] span:first-child{background:#6d512b;color:#fff0c9}\n#app .cb3-atlas-count[data-r44-progress]{padding:5px 3px;font-weight:700}\n";document.head.append(r44BrowseStyle);
const r45HudStyle=document.createElement('style');r45HudStyle.id='oddpot-r45-hud-style';r45HudStyle.textContent="#app .r45-hud-shell>.r45-hud{align-items:center!important;gap:5px!important}\n#app .r45-hud .ui2-hud-stack{display:grid!important;grid-template-columns:minmax(0,1.1fr) minmax(0,.8fr) minmax(0,1.05fr);align-items:stretch!important;flex:1;min-width:0;gap:4px}\n#app .r45-hud .ui2-hud-chip{display:flex!important;min-width:0;min-height:44px;height:44px;box-sizing:border-box;flex-direction:column;justify-content:center;align-items:flex-start;gap:1px;padding:3px 5px;border-radius:7px;background:#20382cf2;color:#fff0cf;border:1px solid #b99b65;box-shadow:0 2px #18271e;font-size:11px;line-height:1.15;overflow:hidden}\n#app .r45-hud .ui2-hud-chip>*{max-width:100%;min-width:0}\n#app .r45-hud .r45-phase b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#app .r45-hud .r45-phase small{color:#d4c7a4;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#app .r45-hud .r45-resource-line{display:flex;align-items:center;gap:3px;max-width:100%;min-width:0;white-space:nowrap;font-variant-numeric:tabular-nums}\n#app .r45-hud .r45-resource-line>b{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:12px;color:#fff0cf}\n#app .r45-hud .r45-resource-line svg{width:14px!important;height:14px!important;flex:none}\n#app .r45-hud .r45-wallet .r45-resource-line>b{font-size:14px;color:#ffdda0}\n#app .r45-hud .r45-wallet small{font-size:10px;color:#d4c7a4}\n#app .r45-hud .ui2-hud-side{display:flex!important;flex:none;align-items:center;gap:0}\n#app .r45-hud .hud-gear{width:44px!important;height:44px!important;min-height:44px!important;min-width:44px!important;padding:4px}\n#app .r45-hud-shell .r45-research-title{display:grid;gap:2px;min-width:0;line-height:1.15}\n#app .r45-hud-shell .r45-research-title b{white-space:nowrap;font-size:14px}\n#app .r45-hud-shell .r45-research-title small{font-size:10px;color:#e4d2ae}\n#app .r45-hud-shell>.z2a-service-hud .v075-status,#app .r45-hud-shell>.z2a-field-hud .action-hud{font-variant-numeric:tabular-nums}\n#app .r45-hud-shell>.z2a-service-hud .v075-status>span,#app .r45-hud-shell>.z2a-field-hud .action-hud>span{color:#fff0cf}\n#app .r45-hud-shell>.z2a-service-hud .v075-status>button,#app .r45-hud-shell>.z2a-field-hud .hud-gear{border-color:#c5a36a;color:#fff0cf}\n@media(max-width:350px){#app .r45-hud .ui2-hud-chip{padding:3px 4px}#app .r45-hud .r45-phase b{font-size:11px}#app .r45-hud .r45-resource-line{gap:2px}#app .r45-hud .r45-resource-line svg{width:12px!important;height:12px!important}}\n";document.head.append(r45HudStyle);
const t1Style=document.createElement('style');t1Style.id='oddpot-t1-style';t1Style.textContent="#app .t1-screen{position:relative;isolation:isolate;width:100%;height:100dvh;min-height:0;overflow:hidden;color:#fff1ce;background:linear-gradient(180deg,#79b6c8 0%,#d5e6c5 58%,#6f9560 100%);font-family:system-ui,sans-serif;--t1-night:0}\n#app .t1-screen:before{content:\"\";position:absolute;inset:0;background:linear-gradient(#172a4d,#45516d 55%,#263e39);opacity:var(--t1-night);pointer-events:none}\n#app .t1-world{position:absolute;inset:12% 0 12%;overflow:hidden;pointer-events:none}\n#app .t1-world>svg,#app .t1-world>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}\n#app .t1-world[data-t1-renderer=\"3d\"]>svg{visibility:hidden}#app .t1-world[data-t1-renderer=\"3d\"]>.ld02b-title-weather{display:none!important}\n#app .t1-brand{position:absolute;z-index:2;top:calc(5% + env(safe-area-inset-top));left:10px;right:10px;text-align:center;pointer-events:none}\n#app .t1-brand .t1-emblem{display:block;width:62px;height:45px;margin:0 auto -4px;filter:drop-shadow(0 2px 0 #553b2b)}\n#app .t1-brand h1{font:900 clamp(37px,10vw,66px)/.94 Georgia,serif;letter-spacing:-.06em;margin:0;color:#fff2bd;text-shadow:0 2px #765332,2px 3px #765332,-2px 3px #765332,0 5px 0 #3b4334,0 6px 14px #24352d88}\n#app .t1-brand h1 span{display:block;font-size:.57em;letter-spacing:.23em;margin-top:5px}\n#app .t1-brand p{margin:11px 0 0;font-size:13px;letter-spacing:.28em;font-weight:700;color:#fff5d8;text-shadow:0 1px 4px #20382c}\n#app .t1-menu{position:absolute;z-index:3;bottom:calc(24px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(74%,300px);display:grid;gap:8px;text-align:center}\n#app .t1-menu .t1-save{font-size:12px;line-height:1.4;color:#fff3d0;text-shadow:0 1px 4px #24352d;background:#243b30cf;border:1px solid #bdad7a;border-radius:18px;padding:5px 10px;margin:0}\n#app .t1-menu button{width:100%;min-height:46px;border:2px solid #e1bf83;border-radius:9px;background:linear-gradient(#496746,#2d4936);color:#fff0cc;font-weight:800;font-size:16px;box-shadow:0 3px #24372a;touch-action:manipulation;padding:6px 12px}\n#app .t1-menu button.t1-primary{background:linear-gradient(#f3d59a,#c59a5d);color:#433521;box-shadow:0 3px #6c4d2f}\n#app .t1-menu button:disabled{opacity:.52;box-shadow:none}\n#app .t1-menu button:focus-visible{outline:3px solid #fff1b7;outline-offset:2px}\n#app .t1-menu .t1-version{font-size:10px;color:#f0e2bf;text-shadow:0 1px 2px #23382d}\n#app .t1-transition{position:absolute;z-index:2;top:calc(9% + env(safe-area-inset-top));left:10px;right:10px;text-align:center;text-shadow:0 2px 4px #29382e;color:#fff2cf}\n#app .t1-transition h1{font:700 clamp(39px,11vw,64px)/1.1 Georgia,serif;margin:0}\n#app .t1-transition p{font-size:15px;margin:8px}\n#app .t1-settings{background:#233b30eb;border:2px solid #d6b27a;border-radius:12px;padding:10px;display:grid;gap:7px}\n#app .t1-settings h2{font-size:16px;margin:0}\n#app .t1-settings button[aria-pressed=true]{background:#d4b779;color:#342e20}\n#app .t1-cloud{animation:t1-drift 29s linear infinite alternate}\n#app .t1-smoke{animation:t1-float 4s ease-in-out infinite}\n#app .t1-slime{animation:t1-hop 3s ease-in-out infinite}\n#app .t1-walker{animation:t1-walk 10s ease-in-out infinite alternate}\n@keyframes t1-drift{to{transform:translateX(64px)}}@keyframes t1-float{0%{transform:translateY(6px);opacity:.1}50%{opacity:.6}100%{transform:translateY(-20px);opacity:0}}@keyframes t1-hop{50%{transform:translate(13px,-7px)}}@keyframes t1-walk{to{transform:translateX(48px)}}\n@media(max-height:640px){#app .t1-brand{top:calc(4% + env(safe-area-inset-top))}#app .t1-brand .t1-emblem{width:46px;height:30px}#app .t1-brand h1{font-size:36px}#app .t1-menu{bottom:calc(13px + env(safe-area-inset-bottom));gap:5px}#app .t1-menu button{min-height:44px;font-size:14px}#app .t1-menu .t1-save{font-size:11px}}\n@media(prefers-reduced-motion:reduce){#app .t1-screen *{animation:none!important;transition:none!important}}\n";document.head.append(t1Style);t1Style.textContent+="\n/* T2: portrait stage, art-directed title lockup, continuous black curtain. */\nbody:has(.t1-screen){background:radial-gradient(ellipse at 50% 38%,#394c38,#152820 68%,#0d1c17)}\n#app .t1-screen{width:min(100%,62.5dvh,520px);height:100dvh;margin:0 auto;box-shadow:0 0 90px #071b1799;background:linear-gradient(180deg,#70aab5 0%,#e1d9a6 48%,#7d9a62 100%);--t2-twilight:0}\n#app .t1-screen:before{background:linear-gradient(#17223e,#465774 48%,#293e39);opacity:var(--t1-night)}\n#app .t1-screen:after{content:\"\";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 48%,#15271d38 100%);z-index:1}\n#app .t1-world{inset:0;z-index:0}\n#app .t1-brand{top:calc(3% + env(safe-area-inset-top));left:4%;right:4%}\n#app .t2-lockup{display:block;width:min(94%,320px);height:auto;margin:auto;filter:drop-shadow(0 4px 3px #162e2580)}\n#app .t1-brand .t3-logo{width:min(64%,290px,32dvh);height:auto;object-fit:contain;filter:drop-shadow(0 4px 4px #162e2550)}\n#app .t1-brand .t3-logo[hidden],#app .t1-brand .t3-logo-fallback[hidden]{display:none!important}\n#app .t1-menu{width:min(60%,244px);bottom:calc(20px + env(safe-area-inset-bottom));gap:8px}\n#app .t1-menu button{background:linear-gradient(#425d43,#263c2e);border:1px solid #c6aa70;border-radius:7px;box-shadow:0 2px #142b20, inset 0 0 0 2px #283d2d;color:#f9edc5;letter-spacing:.09em}\n#app .t1-menu button.t1-primary{background:linear-gradient(#f0d9a4,#b8894d);color:#362c1d;box-shadow:0 2px #69462b,inset 0 0 0 2px #d5ae70}\n#app .t1-menu .t1-save{display:block;border:none;background:none;letter-spacing:.025em;font-size:10px;line-height:1.25;color:inherit;text-shadow:none;margin:2px 0 0;padding:0;font-weight:500}\n#app .t1-screen[data-mode=title] .t1-menu button{min-height:44px;font-size:15px}\n#app .t1-screen[data-mode=title] .t1-menu button[data-t1=settings]{position:absolute;bottom:0;right:-54px;width:44px;height:44px;padding:0;font-size:23px;letter-spacing:0;border-radius:50%;display:grid;place-items:center}\n#app .t1-screen[data-mode=title] .t1-menu .t1-settings{width:100%;box-sizing:border-box}\n#app .t1-brand .t3-logo-fallback .t2-lockup{width:min(64%,290px,32dvh)}\nbody:has(.t1-screen[data-mode=title]) #oddpot-build-label:not([data-debug=true]){visibility:hidden}\n#app .t1-transition{top:calc(10% + env(safe-area-inset-top));z-index:3}\n#app .t1-transition h1{letter-spacing:.05em;text-shadow:0 2px 12px #172e25}\n#app .t1-transition p{letter-spacing:.13em}\n#app .t1-screen[data-mode=enter] .t1-transition{top:6%;font-size:14px}\n#app .t1-screen:not([data-mode=title]) .t1-menu{width:min(42%,155px)}\n#app .t1-screen:not([data-mode=title]) .t1-menu button{background:#223b30b8;font-size:12px;border-color:#cbb98b88}\n#oddpot-t2-curtain{position:fixed;inset:0;background:#101b18;z-index:9988;opacity:0;pointer-events:none;transition:none}\n#app .t1-world[data-t1-renderer=2d] .t1-walker{animation-duration:8s}\n#app .t1-screen[data-mode=enter] .t1-walker{animation:t2-fallback-enter 2.4s ease-in-out forwards}\n@keyframes t2-fallback-enter{to{transform:translate(48px,-47px) scale(.76);opacity:0}}\n@media(max-aspect-ratio:10/16){#app .t1-screen{width:100%;max-width:none}}\n@media(max-height:640px){#app .t2-lockup{width:min(100%,265px)}#app .t1-menu{gap:5px;bottom:calc(10px + env(safe-area-inset-bottom))}}\n@media(prefers-reduced-motion:reduce){#oddpot-t2-curtain{display:none!important}}\n";
if(globalThis.__oddpotBuild&&globalThis.__oddpotBuild.version!==globalThis.__oddpotAppVersion){
 const link=Array.from(document.querySelectorAll('link[rel="stylesheet"]')).find(x=>x.href.includes('/src/formal_ui_v2.css'));
 if(link){const cssUrl=new URL(link.href);cssUrl.searchParams.set('v','cb3-cloud02');link.href=cssUrl.href;}
 const entry=new URL(location.href);
 if(entry.searchParams.get('build')!=='cb3-cloud02'){entry.searchParams.set('build','cb3-cloud02');location.replace(entry.href);}
}
if(globalThis.__oddpotBuild?.version===globalThis.__oddpotAppVersion&&/^https?:$/.test(location.protocol)){
 const entry=new URL(location.href),old=entry.searchParams.get('build');
 if(old&&old!=='cb3-cloud02'&&/^(cb3-t[0-9]|cb3-ld02[bcd]?$|cb3-ld03[ab]$|cb3-ld04[b-h]?$|cb3-nf01$|cb3-devtools01$|cb3-nf02b$|cb3-nf02c$|cb3-nf02d$|cb3-nf03a$|cb3-nf03a1$|cb3-nf03b$|cb3-nf03c$|cb3-nf03d$|cb3-nf04a$|cb3-nf04a1$|cb3-nf04a2$|cb3-nf04b$|cb3-nf04c$|cb3-nf04d$|cb3-nf04d1$|cb3-nf04d2$|cb3-nf04d3$|cb3-nf04d4$|cb3-nf04d5$|cb3-nf04d6$|cb3-nf05a$|cb3-nf05b$|cb3-nf05b1$|cb3-nf05c$|cb3-nf06$|cb3-nf07$|cb3-nf08$|cb3-nf09$|cb3-nf10a$|cb3-nf10b$|cb3-nf11$|cb3-nf12$|cb3-nf13$|cb3-art01a$|cb3-art01b$|cb3-art01c$|cb3-art02a$|cb3-art02a1$|cb3-art02a2$|cb3-art02b$|cb3-art03$|cb3-art03a$|cb3-art04$|cb3-art05$|cb3-art05\.1$|cb3-art06$|cb3-art06\.1$|cb3-art07$|cb3-art08$|cb3-art09$|cb3-art10$|cb3-art11$|cb3-art12$|cb3-art13$|cb3-art13a$|cb3-art14$|cb3-art14a$|cb3-art14b$|cb3-art15$|cb3-art16$|cb3-art17$|cb3-art17b$|cb3-art17c$|cb3-art18$|cb3-art18r$|cb3-art19$|cb3-art20$|cb3-art21$|cb3-art22$|cb3-art22a$|cb3-art22b$|cb3-art22c$|cb3-art22d$|cb3-art22e$|cb3-art23$|cb3-art24$|cb3-art25$|cb3-art26$|cb3-art27$|cb3-art28$|cb3-art29$|cb3-art30$|cb3-art31$|cb3-art32$|cb3-art33$|cb3-art34$|cb3-art35$|cb3-art36$|cb3-art37$|cb3-art38$|cb3-art39$|cb3-art39a$|cb3-art39b$|cb3-art40$|cb3-art41$|cb3-art42$|cb3-art43$|cb3-art44$|cb3-art45$|cb3-art46$|cb3-art47$|cb3-art48$|cb3-cloud01$)/.test(old)){entry.searchParams.set('build','cb3-cloud02');history.replaceState(history.state,'',entry.href);}
}
const entryParams=new URLSearchParams(location.search),devMode=entryParams.get('dev')==='1';
const devOptions=devMode?devConfig(entryParams):null,devFresh=devMode&&entryParams.get('devReset')==='1';
const cb3TrialMode=devMode||entryParams.get('cb3')==='1';
// Isolation is selected BEFORE any load, save or reset call.
const dayOneSample=!devMode&&cb3TrialMode&&entryParams.get('sample')==='day1';
// A fresh camera review must never offer to replace a previous day-one run.
const cameraSample=dayOneSample&&entryParams.get('take')==='art44';
// Only the private mobile rehearsal contains this zero-second save.
const shiftSeed=dayOneSample&&entryParams.get('take')==='art47'&&document.getElementById('first-shift-seed')?.textContent;
const closingSeed=dayOneSample&&entryParams.get('take')==='art48'&&document.getElementById('closing-seed')?.textContent;
const harborSample=!devMode&&cb3TrialMode&&entryParams.get('sample')==='harbor';
const sampleSeed=harborSample?HARBOR_DEPARTURE:closingSeed||shiftSeed;
const chapterSlot=harborSample?'oddpot-harbor-sample-v1':closingSeed?'oddpot-art48-door-v1':shiftSeed?'oddpot-art47-shift-v1':cameraSample?'oddpot-art44-camera-v1':dayOneSample?'oddpot-art39-day1-v1':CB3_TRIAL_SAVE_KEY;
const encoreSlot=harborSample?'oddpot-harbor-sample-encore-v1':closingSeed?'oddpot-art48-door-encore-v1':shiftSeed?'oddpot-art47-shift-encore-v1':cameraSample?'oddpot-art44-camera-encore-v1':dayOneSample?'oddpot-art39-day1-encore-v1':ENCORE_KEY;
let leavingEncore=false;
let gameSaveKey=devMode?DEV_SAVE_KEY:cb3TrialMode?chapterSlot:'oddpot-prototype-v04';
const createGame=()=>sampleSeed?JSON.parse(sampleSeed):devMode?devMakeState(devOptions):cb3TrialMode?newCB3Trial():newGame();
if(devMode){
 document.documentElement.dataset.oddpotDev='1';document.documentElement.dataset.oddpotDevCase=devOptions.id;
 const returnLink=document.createElement('a');returnLink.id='oddpot-dev-return';returnLink.href='./developer.html';returnLink.textContent='测试档 · 返回测试台';returnLink.setAttribute('aria-label','测试档 · 返回开发者测试台');document.body.append(returnLink);
}
t1Style.textContent+="\n#app .t1-world>.t23b-fallback-celestial{inset:auto;left:var(--t23b-sky-x,8%);top:var(--t23b-sky-y,24%);width:10.5%;height:auto;aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none;visibility:visible}#app .t1-world[data-t1-renderer=3d]>.t23b-fallback-celestial{visibility:hidden}#app .t23b-fallback-celestial[data-kind=moon]{width:9.8%}";
const t1Enabled=!devMode&&cb3TrialMode&&new URLSearchParams(location.search).get('title')!=='skip';
const t1Loaded=devMode?devSavedState(devFresh?null:load(gameSaveKey),devOptions,devFresh):load(gameSaveKey),t1HadSave=!!t1Loaded,t1Stored=(()=>{try{return localStorage.getItem(gameSaveKey)!==null}catch{return false}})();
let game=t1Loaded||createGame(),t1Mode=t1Enabled?'title':'',t1Settings=false,t1Start=0,t2Elapsed=0,t2Last=0,t2Pending=false,t2FadeAt=0;
if(devFresh){save(game,gameSaveKey);try{const u=new URL(location.href);u.searchParams.delete('devReset');history.replaceState(history.state,'',u.href);}catch{}}
let flashUntil=0;
let message='今天会有怎样的客人上门呢？';
let overlay='',bookTab='recipes',recipeType='WOK',bookRegion='current',tileSelected=null,selectedOrderId=null;let servicePanel='';let cb3AtlasSelected='',cb3AtlasTier='all';let cb3PickerVessel='all',cb3PickerTier='all';
let selectedIngredients=activeWorld(game)==='cloud'?['cloud_rice','chicken']:['chicken','chili'],selectedMethod=inHarbor(game)?'stew':'stir';
let r42aFilter='all',r42aSwitchOpen=false,r42aResetScroll=false;
let walking=null,drag=null,selectedRegion=activeWorld(game)==='cloud'?'cloud':'forest';let livePanPointer=null;let t3RouteDraft='';
const deviceStorage=()=>{if(devMode)return null;try{return globalThis.localStorage}catch{return null}};let stickMode=readStickMode(deviceStorage());
const stick={x:0,y:0,knobX:0,knobY:0,pointer:null,originX:0,originY:0,phase:null};const gestureTouches=new Set();const keys=new Set();let lastFrame=0,lastSave=0;let gameClock=0;let serviceTickAt=0;const touched=new Map();
const app=document.getElementById('app');
const ui2Selection=Object.create(null);let ui2Back='',ui2Warehouse='',ui2PrepSlot=-1,ui2DiscardId='';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const b=(act,text,klass='',disabled=false)=>`<button class="game-btn ${klass}" data-act="${act}" ${disabled?'disabled':''}>${text}</button>`;
const recipeIds=Object.keys(game.recipes);
const phaseLabels={forecast:'开店前',field:'野外取材',research:'料理研发',menu:'今晚菜单',prep:'开店准备',service:'正在营业',report:'今日收工',upgrade:'扩建食堂'};
const journey=['forecast','field','research','menu','prep','service','report','upgrade'];
const meal=r=>`${r.emoji} ${r.name}`;
const onlyName=id=>ING[id]?.name||id;
const cookName=type=>({WOK:'炒锅',POT:'炖锅',STEAM:'云汽蒸笼',GRILL:'烤架'}[type]||type);
const itemCount=()=>Object.keys(game.recipes).length;
const ingredientChoices=()=>Object.entries(ING).filter(([id])=>activeWorld(game)==='cloud'?
 ['cloud_rice','sky_moss','storm_egg','sour_bell','gale_core','chicken','onion'].includes(id)||(game.inventory[id]||0)>0:
 !['cloud_rice','sky_moss','storm_egg','sour_bell','gale_core'].includes(id)||(game.inventory[id]||0)>0);

const z2bPhase=()=>['research','menu','prep'].includes(game.phase);
const z2bCookIcon=type=>z2a2Icon(({WOK:'wok',POT:'pot',GRILL:'grill',STEAM:'steam'})[type]||'cook');
const z2bMethod=()=>({stir:'WOK',stew:'POT',steam:'STEAM',grill:'GRILL'})[selectedMethod]||'WOK';
function z2bDishArt(ids,type){return `<span class="z2b-dish-art" aria-hidden="true"><span class="z2b-dish-vessel">${z2bCookIcon(type)}</span><span class="z2b-dish-food">${(ids||[]).map(id=>ingredientIconHtml(id,20)).join('')}</span></span>`;}
function z2bVesselButtons(){const k=ensureKitchen(game);return [['stir','WOK','翻炒 · 颠勺',true],['stew','POT','轻搅 · 收汁',true],['steam','STEAM','封笼 · 排汽',k.steamerOwned],['grill','GRILL',formalCBChapter(game)?'自动翻面 · 刷料 · 熏烤':'翻面 · 刷料',k.grillOwned]].filter(x=>x[3]).map(([method,type,caption])=>`<button class="v063-vessel ${selectedMethod===method?'chosen':''}" data-act="method:${method}" aria-pressed="${selectedMethod===method}">${z2bCookIcon(type)}<span><b>${cookName(type)}</b><small>${caption}</small></span></button>`).join('');}
const r42aPreparing=()=>game.phase==='research'&&!game.cook&&!game.researchReceipt&&!!formalCBChapter(game);
const r42aGroup=(id,ing)=>ing.tags.includes('肉')||id==='storm_egg'?'meat':['chili','garlic'].includes(id)?'spice':['mushroom','cabbage','onion','potato','sky_moss','sour_bell'].includes(id)?'veg':'other';
function r42bTools(){
 const k=ensureKitchen(game),tools=[['stir','WOK',true],['stew','POT',true],['steam','STEAM',k.steamerOwned],['grill','GRILL',k.grillOwned]].filter(v=>v[2]);
 return `<div class="r42b-tools">${r42aSwitchOpen?`<div class="r42b-tool-list" role="group" aria-label="已解锁厨具">${tools.map(([method,type])=>`<button type="button" data-act="method:${method}" aria-label="${cookName(type)}" title="${cookName(type)}" aria-pressed="${selectedMethod===method}">${z2bCookIcon(type)}</button>`).join('')}</div>`:''}<button type="button" class="r42a-switch" data-act="r42a-switch" aria-label="切换厨具：${cookName(z2bMethod())}" title="切换厨具" aria-expanded="${r42aSwitchOpen}">${z2bCookIcon(z2bMethod())}<span class="r42b-expand" aria-hidden="true">${r42aSwitchOpen?'⌄':'⌃'}</span></button></div>`;
}

// ART18R ingredient illustrations, same silhouette and palette as the workbench meshes.
function researchFoodIcon(id,size=36){return ingredientIconHtml(id,size).replace('class="ingredient-icon"','class="ingredient-icon r18r-food-art"');}

function r42aPrep(exact){
 const known=exact&&game.cbBuild.discoveredRecipes.includes(exact.recipeId),state=selectedIngredients.length<2?'empty':exact?(known?'known':'new'):'invalid';
 const missing=selectedIngredients.find(id=>!game.inventory[id]);
 const hint=missing?esc(ING[missing].name)+'用完了，换一种吧':state==='empty'?'请选择食材 · 取用两至三种':state==='invalid'?'还搭不成菜，试试换锅或换食材':known?esc(RECIPES[exact.recipeId].name)+' · 精进工艺':'新料理线索 · 开锅验证';
 const hintIcon=z2a2Icon(missing?'warn':state==='known'?'ledger':state==='new'?'star':state==='invalid'?'warn':'bag');
 const choices=ingredientChoices().filter(([id,ing])=>r42aFilter==='all'||r42aGroup(id,ing)===r42aFilter);
 return [`<section class="v063-setup z2b-workbench cb3-setup r42a-prep">
 <div class="r42a-world"><div class="r4-prep-scene" aria-label="研发厨具">${z2bCookIcon(z2bMethod())}<span>${cookName(z2bMethod())}</span></div><span class="r42a-scene-label"${nfDay1Cue(game,'research')?' data-nf-day1="research"':''}>${esc(nfDay1Cue(game,'research')||'备料中')}</span>${exact&&canUse(game,selectedIngredients)?`<span class="hl-stock" role="status">${esc(hearthStockNote(game,selectedIngredients,recipeAvailableServings))}</span>`:''}${r42bTools()}${toast()}</div>
 <section class="r42a-tray" aria-label="案板 已选 ${selectedIngredients.length}/3 种食材"><div class="r42a-tray-title">案板 <b>${selectedIngredients.length}/3</b></div><div class="z2b-selected-tray" aria-label="已选食材">${z2bSelectedTray(true)}</div><div class="r42a-clue" role="status" data-state="${missing?'short':state}">${hintIcon}<span>${hint}</span></div></section>
 <div class="r42a-shelf-head"><b>食材柜</b><div class="r42a-filters" role="group" aria-label="食材分类">${[['all','全部'],['meat','肉类'],['veg','蔬菜'],['spice','调料'],['other','其他']].map(([id,label])=>`<button data-act="r42a-filter:${id}" aria-pressed="${r42aFilter===id}">${label}</button>`).join('')}</div></div>
 <div class="v063-food-picker z2b-pantry r42a-shelf" aria-label="食材架">${choices.map(([id,ing])=>`<button data-ingredient="${id}" class="${selectedIngredients.includes(id)?'picked':''}" aria-pressed="${selectedIngredients.includes(id)}" data-selection-order="${selectedIngredients.indexOf(id)+1}" aria-label="${esc(ing.name)} 库存 ${game.inventory[id]||0}" ${!game.inventory[id]&&!selectedIngredients.includes(id)?'disabled':''}><span>${researchFoodIcon(id,40)}</span><b>${esc(ing.name)}</b><small>×${game.inventory[id]||0}</small></button>`).join('')||'<small>暂无此类食材</small>'}</div></section>`,
 `<div class="action-row r42a-actions t3-research-dock">${t3Tool('start-research','cook','开锅研发','core',selectedIngredients.length<2||!canUse(game,selectedIngredients)||!exact)}${t3Tool('to-menu','menu','今晚菜单','navigate',false,'时间不变')}</div>`];
}
function z2bSelectedTray(compact=false){return Array.from({length:3},(_,i)=>{const id=selectedIngredients[i];return id?`<button data-ingredient="${id}" class="z2b-tray-slot filled" aria-label="移除${esc(onlyName(id))}">${compact?researchFoodIcon(id,28):ingredientIconHtml(id,36)}<b>${esc(onlyName(id))}</b><small>×${game.inventory[id]||0}</small><i aria-hidden="true">−</i></button>`:`<span class="z2b-tray-slot empty"><i>＋</i>${compact?'':'<small>空食材位</small>'}</span>`;}).join('');}
function z2a2Health(hp){return Array.from({length:3},(_,i)=>z2a2Icon('heart',i<hp?'is-full':'is-empty')).join('');}
function r45HudModel(s){
 const phase=s.phase,departure=phase==='field'&&!s.field,world=activeWorld(s);
 return {phase:departure?'门前整装':phase==='field'?'旅途岔路':phaseLabels[phase],day:totalBusinessDay(s),coins:s.coins,stars:world==='cloud'?s.cloudProgress?.stars||0:s.chapterProgress?.stars||0,meta:departure?s.bagSlots||8:s.reputation,metaLabel:departure?'背包容量':'声望',metaIcon:departure?'bag':'rep',seats:phase==='forecast'?tableCapacity(s):null};
}
// T3 presentation only: the existing chapter clock remains authoritative.
function t3WorkHour(phase,state){
 const h=oddpotPhaseHour(phase,state);
 return phase==='service'?'夜间':phase==='report'||phase==='upgrade'?'深夜':h<10?'清晨':h>=16?'黄昏':'午后';
}
function t3Workstation(){return !!formalCBChapter(game)&&(['forecast','menu','prep'].includes(game.phase)||game.phase==='field'&&!game.field||r42aPreparing());}
function t3Tool(act,glyph,label,kind='utility',disabled=false,detail=''){
 if(act==='ui2-prep'&&!detail&&nfPrepRecommendation(game))detail='推荐先做慢菜';
 // CTA priority is presentation, independent of whether this action advances game time.
 const primary=kind==='advance'||act==='t3-encore'||['ui2-depart','start-research','to-upgrade','finish-segment'].includes(act);
 return '<button type="button" class="ui2-tool t3-tool t3a-prop t3-'+kind+(kind==='advance'?' ui2-gold':'')+(primary?' t3-primary':'')+'" data-cta-priority="'+(primary?'primary':kind==='utility'||kind==='alternate'?'utility':'secondary')+'" data-act="'+act+'" data-time-action="'+kind+'" '+(disabled?'disabled':'')+' aria-label="'+esc(label+(detail?' · '+detail:''))+'">'+z2a2Icon(({stock:'market',open:'bell','to-prep':'tools','start-research':'cook','to-upgrade':'hammer','next-day':'sun'})[act]||glyph)+'<span>'+esc(label)+(detail?'<small>'+esc(detail)+'</small>':'')+'</span></button>';
}
function t3DepartureDock(routes){
 const repeat=selectedRegion==='ruins'&&ruinDestination()==='encore';
 const selected=routes.find(r=>r.id===t3RouteDraft);
 return '<div class="ui2-room-dock t3-dock">'+t3Tool('back-from-departure','home','回食堂','navigate')+t3Tool('departure-notebook','ledger','笔记')+(!nf04d2DepartureActive()&&(!inHarbor(game)||game.cloudProgress.flags.wind)?t3Tool('bento','bento','便当'):'')+t3Tool('skip-field','wait','跳过探索','alternate',false,'直接进入午后研发')+(repeat?t3Tool('t3-encore','ledger','重温终章','navigate',false,'独立进度'):t3Tool('t3-depart','route','正式出发','advance',!selected,!selected?'先选路线':(nfSelectedCompanion()==='boar'?'小炭同行':nfSelectedCompanion()==='raccoon'?'阿火同行':'单独出发')))+'</div>';
}
function t3EnterRoute(id){
 if(game.phase!=='field'||game.field||!departureRoutes().some(r=>r.id===id))return;
 const entered=enterField(game,id,nfSelectedCompanion());if(entered)startActionField(game);if(entered){leaveRuinPreview();t3RouteDraft='';message='出发！';flashUntil=0;if(t1StartTransition('depart'))return;render()}else note('无法进入路线');
}
function r45QuietHud(klass){
 const m=r45HudModel(game),line=(icon,value,label)=>`<span class="r45-resource-line" aria-label="${esc(label+' '+value)}" title="${esc(label+' '+value)}">${z2a2Icon(icon)}<b>${esc(value)}</b></span>`;
 return `<header class="z2a-hud ${klass} ui2-hud r45-hud" aria-label="食堂状态"><div class="ui2-hud-stack"><span class="ui2-hud-chip r45-phase" title="${esc(m.phase+' · 第 '+m.day+' 天')}">${hearthPhase(game.phase)}<b class="ui2-mode-label">${esc(m.phase)}</b><small>${(t3Workstation()||['report','upgrade'].includes(game.phase))?t3WorkHour(game.phase,game)+' · ':''}第 ${m.day} 天</small></span><span class="ui2-hud-chip r45-wallet">${line('coin',m.coins,'当前金币')}</span><span class="ui2-hud-chip ui2-hud-meta">${line('star',m.stars,'星章')}${line(m.metaIcon,m.meta+(m.metaIcon==='bag'?' 格':m.seats!==null?' · '+m.seats+' 座':''),m.metaLabel)}</span></div><div class="ui2-hud-side"><button type="button" class="hud-gear" data-act="settings" aria-label="设置">${z2a2Icon('gear')}</button></div></header>`;
}
function hud(){
 if(game.phase==='service'&&game.service?.walkable){const v=game.service,complete=v.orders.filter(o=>o.status==='served').length,total=v.orders.length,waiting=v.orders.filter(o=>o.status==='waiting'&&o.arrival<=v.time).length;return `<header class="z2a-hud z2a-service-hud"><div class="v075-status" aria-label="餐厅营业状态">
    <span id="v075-wave" role="img" aria-label="营业波次 ${Math.min(v.wave+1,3)}/3">${z2a2Icon('moon')} <b>${Math.min(v.wave+1,3)}/3</b></span>
    <span id="v075-served" role="img" aria-label="已上菜 ${complete}/${total}，等位 ${waiting} 人"><span class="z2a2-count">${z2a2Icon('plate')} <b>${complete}/${total}</b></span>${waiting?`<small class="z2a2-queue">${z2a2Icon('queue')} 等位 ${waiting}</small>`:''}</span>
    <span id="v075-energy" role="img" aria-label="主厨精力 ${v.hero?.energy??6}/${v.hero?.maxEnergy??6}">${z2a2Icon('energy')} <b>${v.hero?.energy??6}/${v.hero?.maxEnergy??6}</b></span>
    <span id="v075-wallet" aria-label="当前金币 ${game.coins}" role="img">${z2a2Icon('coin')} <b>${game.coins}</b></span>
    <button type="button" class="z2a-ledger-btn" data-act="service-ledger" aria-label="营业账册">${z2a2Icon('ledger')}</button>
    <button type="button" data-act="toggle-service" ${v.breakAt||v.done?'disabled':''} aria-label="${v.paused?'继续营业':'暂停营业'}">${z2a2Icon(v.paused?'play':'pause')}</button>
  </div>
</header>`;}
 if(game.phase==='field'&&game.field?.action&&game.field.segmentStatus!=='choice'){const f=game.field;return `<header class="z2a-hud z2a-field-hud"><div class="action-hud" aria-label="探索状态"><span class="field-hp" role="img" data-hp="${f.hp}" aria-label="生命 ${f.hp}/3">${z2a2Health(f.hp)}</span><button data-act="field-bag" class="field-bag-chip" aria-label="查看野外背包" aria-describedby="field-bag-count">${z2a2Icon('bag')} <b id="field-bag-count">${fieldBagSlotsUsed(f)}/${f.capacity||8}</b></button>${f.ruin?.version===35?journeyRoomName(f):`<span class="field-clock" id="field-clock">${z2a2Icon('route')} <b id="z2a2-clock-value">${f.voyage?esc(f.zoneTitle):(f.segmentIndex||1)+'/3 · '+Math.floor(f.elapsed)+'s'}</b></span>`}</div><button type="button" class="z2a-settings hud-gear" data-act="settings" aria-label="设置">${z2a2Icon('gear')}</button></header>`;}
 if(game.phase!=='research'&&['forecast','menu','prep','report','upgrade','field'].includes(game.phase)){
 const stars=activeWorld(game)==='cloud'?game.cloudProgress?.stars||0:game.chapterProgress?.stars||0,departure=game.phase==='field'&&!game.field;
 const roomMeta=departure?z2a2Icon('bag')+' <span aria-label="背包容量">'+(game.bagSlots||8)+' 格</span>':z2a2Icon('rep')+' <span aria-label="声望 '+game.reputation+'">'+game.reputation+'</span>';
 const klass=['menu','prep'].includes(game.phase)?'z2b-hud':game.phase==='report'?'z2c-hud z2c10-hud':game.phase==='upgrade'?'z2c-hud z2c11-hud':'z2c-hud';
 if(formalCBChapter(game))return r45QuietHud(klass);
 return `<header class="z2a-hud ${klass} ui2-hud"><div class="ui2-hud-stack"><span class="ui2-hud-chip" aria-label="当前金币 ${game.coins}">${z2a2Icon('coin')} <b>${game.coins}</b></span><span class="ui2-hud-chip">${z2a2Icon('star')} ${stars} · 第 ${totalBusinessDay(game)} 天</span><span class="ui2-hud-chip ui2-hud-meta">${roomMeta}${game.phase==='forecast'?' · '+tableCapacity(game)+' 座':''}</span></div><div class="ui2-hud-side"><small class="ui2-mode-label">${esc(departure?'门前整装':phaseLabels[game.phase])}</small><button type="button" class="hud-gear" data-act="settings" aria-label="设置">${z2a2Icon('gear')}</button></div></header>`;
 }
 if(['report','upgrade'].includes(game.phase))return `<header class="z2a-hud z2c-hud ${game.phase==='report'?'z2c10-hud':'z2c11-hud'}"><div class="z2b-phase-title">${z2a2Icon(game.phase==='report'?'ledger':'home')}<span><b>${game.phase==='report'?'收工 · 食堂账册':'食堂扩建'}</b><small>第 ${totalBusinessDay(game)} 天</small></span></div><span class="z2c-resource" aria-label="当前金币 ${game.coins}">${z2a2Icon('coin')} <b>${game.coins}</b></span><span class="z2c-resource" aria-label="声望 ${game.reputation}">${z2a2Icon('rep')} <b>${game.reputation}</b></span><button class="hud-gear" data-act="settings" aria-label="设置">${z2a2Icon('gear')}</button></header>`;
 if(r42aPreparing())return `<header class="z2a-hud z2b-hud"><div class="z2b-phase-title"><span class="r45-research-title"><b>料理研发</b><small>${t3WorkHour(game.phase,game)} · 第 ${totalBusinessDay(game)} 天</small></span></div><span class="z2b-coins">${z2a2Icon('coin')} <b>${game.coins}</b></span><button class="r42a-book" data-act="book">${z2a2Icon('ledger')} ${nfNotebookLabel()}</button><button class="hud-gear" data-act="settings" aria-label="设置">${z2a2Icon('gear')}</button></header>`;
 if(z2bPhase())return `<header class="z2a-hud z2b-hud"><div class="z2b-phase-title">${z2a2Icon(game.phase==='research'?'cook':game.phase==='menu'?'menu':'home')}<span><b>${phaseLabels[game.phase]}</b><small>第 ${totalBusinessDay(game)} 天</small></span></div><span class="z2b-coins">${z2a2Icon('coin')} <b>${game.coins}</b></span><button class="hud-gear" data-act="settings" aria-label="设置">${z2a2Icon('gear')}</button></header>`;
 const home=game.phase==='forecast';
 if(home||game.phase==='field')return `<header class="z2a-hud z2c-hud"><div class="z2b-phase-title">${z2a2Icon(home?'home':'route')}<span><b>${home?'清晨 · 食堂':game.field?'旅途岔路':'门前整装'}</b><small>第 ${totalBusinessDay(game)} 天${home?' · '+tableCapacity(game)+' 座':''}</small></span></div><span class="z2c-resource" aria-label="当前金币 ${game.coins}">${z2a2Icon('coin')} <b>${game.coins}</b></span>${home?`<span class="z2c-resource" aria-label="声望 ${game.reputation}">${z2a2Icon('rep')} <b>${game.reputation}</b></span>`:`<span class="z2c-resource" aria-label="背包容量">${z2a2Icon('bag')} <b>${game.bagSlots||8}</b></span>`}<button class="hud-gear" data-act="settings" aria-label="设置">${z2a2Icon('gear')}</button></header>`;
 const step=journey.indexOf(game.phase);
 return `<div class="hud ${home?'v076-home-hud':''}"><div class="brand"><span class="logo" aria-hidden="true">🍳</span><div><strong>怪味食堂</strong><small>第 ${totalBusinessDay(game)} 天 · ${tableCapacity(game)} 座</small></div></div><div class="hud-meta"><span aria-label="金币">🪙 ${game.coins}</span><span aria-label="声望">⭐ ${game.reputation}</span></div><button class="hud-gear" data-act="settings" aria-label="设置">⚙</button></div><div class="day-strip ${home?'v076-home-day':''}" aria-label="当前阶段：${phaseLabels[game.phase]}"><b>${phaseLabels[game.phase]}</b><div class="v014-journey" aria-hidden="true">${journey.slice(0,7).map((phase,i)=>`<i class="${i===step?'current':i<step?'passed':''}"></i>`).join('')}</div><span class="day-phase">${step<5?'☀ 白天':'☾ 夜晚'}</span></div>`;
}
function toast(){return `<div class="game-toast" role="status" ${performance.now()>flashUntil?'hidden':''}><span>${esc(message)}</span></div>`}
function playablePhase(){return game.phase==='service'||(game.phase==='field'&&!!game.field?.action)}
function sceneNotice(){return `<div class="ingame-notice" role="status" id="ingame-notice" ${performance.now()>flashUntil?'hidden':''}>${esc(message.slice(0,28))}</div>`}
function guideMarkup(){
 const guide=firstDayGuide(game);
 if(!guide||game.onboarding.seen?.includes(game.phase))return '';
 return `<aside class="v013j-guide" aria-label="第一天引导"><div><strong>✦ ${esc(guide.title)}</strong><small>${esc(guide.action)}</small></div><button type="button" data-act="guide-ack" aria-label="收起这一步引导">✓</button><button type="button" data-act="guide-skip" aria-label="跳过全部新手引导">跳过</button></aside>`;
}
function ldSceneFirstRoom(s){return ['forecast','menu','prep'].includes(s.phase)&&!!s.cb3Trial&&activeWorld(s)==='hearth'&&!!formalCBChapter(s);}
function ldMorningUI(s){return s.phase==='forecast'&&ldSceneFirstRoom(s);}
function portStage(){
 if(overlay||!game.cb3Trial)return '';
 if(inHarbor(game)){
  if(game.phase==='service'&&game.service?.cloudTicket)return '<div class="port-ticket">'+portTicketMarkup(game)+'</div>';
  if(!['forecast','menu','prep','upgrade'].includes(game.phase))return '';
  const where=game.phase==='forecast'||game.phase==='upgrade';
  return '<div class="port-stage">'+(where?'<button data-act="port-journal" aria-label="候风亭手记">'+'<b>手记'+(harborErrands(game).some(r=>r.ready&&!r.done)?' ●':'')+'</b><span>'+esc(harborGoal(game))+'</span></button>':'')+
   '<button data-act="port-office" aria-label="港务簿">'+z2a2Icon('route')+'港务簿 <small>'+esc(cloudDinerLine(game))+'</small></button></div>';
 }
 if(!portalAvailable(game)||game.phase==='upgrade'||game.researchReceipt)return '';
 const label=harborEvidence(game)?'对照船票':game.worlds?.cloud?'返回云港':'赴约 · 第二章';
 return '<button type="button" data-act="port-passage" class="port-sail">'+z2a2Icon('route')+label+'</button>';
}
function shell(stage,dock){
 const life=ldLifeOffer(game);
 const walk=game.phase==='service'&&game.service?.walkable,home=game.phase==='forecast',fieldLive=game.phase==='field'&&game.field?.action&&game.field.segmentStatus!=='choice';
 return `<div class="game-shell ${formalCBChapter(game)&&game.phase==='research'?'art18-research':''} ${formalCBChapter(game)?'r45-hud-shell':''} ${t3Workstation()?'t3-temporal':''} ${formalCBChapter(game)?'t3b-hearthcraft':''} ${activeWorld(game)==='cloud'?'world-cloud':''} ${inHarbor(game)?'port-world':''} ${ldSceneFirstRoom(game)?'ld-scene-first':''} ${ldMorningUI(game)?'ld-morning':''} ${walk?'v075-game-shell is-diner-playing z2a-live z2a-diner':''} ${fieldLive?'z2a-live z2a-field':game.phase==='field'?'z2c-route':''} ${home?'v076-home-shell z2c-home':''} ${z2bPhase()?'z2b-shell z2b-'+game.phase:''} ${r42aPreparing()?'r42a-prep-shell':''} ${game.phase==='field'&&game.field?.action?'is-field-playing':''}">${hud()}${portStage()}<main class="stage ${game.phase}${game.cook?' wok-active':''}">${stage}${life&&!overlay&&!ldMorningUI(game)&&!nfSceneLifeEvent(game,life)?ldLifeChip(life):''}${playablePhase()&&!walk?sceneNotice():''}</main>${ldMorningUI(game)?(message&&message!=='今天会有怎样的客人上门呢？'?toast():''):r42aPreparing()||playablePhase()||home||game.phase==='menu'||game.phase==='prep'||(game.phase==='research'&&['v063-live','v014c-grill'].includes(game.cook?.mode))?'':toast()}${walk?'':`<nav class="dock">${dock}</nav>`}${overlayMarkup()}</div>`;
}
function earnedPromotions(){
 return Object.keys(CREW_ROLES).map(role=>({role,name:crewRoleName(game,role),promotion:crewPromotion(game,role)}))
  .filter(x=>x.promotion?.ready);
}
const stationName=(type,recipe)=>recipe?.method==='steam'?'云汽蒸笼':type==='GRILL'?'烤架':type==='WOK'?'炒锅':'炖锅';
function reportPromotionBanner(){
 const ready=earnedPromotions();
 if(!ready.length)return '';
 return '<section class="v12e-promotion-alert" aria-label="员工可晋升"><strong>🌟 员工达到晋升条件！</strong><span>'+
  ready.map(x=>esc(x.name)+' 可晋升 Lv.'+x.promotion.level+' · 培训 '+x.promotion.cost+' 金币'+(game.coins<x.promotion.cost?'（金币不足）':'')).join('、')+
  '</span><button type="button" data-act="crew">👩‍🍳 现在安排晋升 ›</button><small>晋升消耗真实金币，工资与效率从下次营业起生效。</small></section>';
}
function nfNotebookLabel(){return nfWanweiEnabled(game)?'手记':'图鉴';}
function overlayMarkup(){if(!overlay)return '';
 if(overlay==='port-story')return harborConversation(game);
 if(overlay.startsWith('fin-'))return finalPage(game,overlay.slice(4));
 if(overlay==='chapter'){
  if(game.finale35?.page)return finalPage(game,game.finale35.page);
  if(chapterFinished(game)&&game.chapterOne?.dish35)return finalPage(game,'memory');
  const toast=game.chapterProgress?.thirdAppraisal?.lastResult?.verdicts?.filter(x=>x.passed).sort((a,b)=>b.sat-a.sat)[0];
  return chapterScene(game,chapterMoment(game)||'replay',esc(RECIPES[toast?.recipeId]?.name||''));
 }
 let body='';
 if(overlay==='port-office')body=cloudDinerPanel(game);
 else if(overlay==='port-journal')body=harborJournal(game);
 else if(overlay==='book'){
  const pages=nfWanweiPages(game),notebook=pages.length>0;
  if(bookTab==='guests'){
   const entries=guestBookEntries(game),met=entries.filter(x=>x.seen).length;
   const descriptions={adventurer:'从矿井带来猛烈的胃口，格外偏爱辛辣肉香。',family:'雨林的小菌帽一家，温和暖汤最容易打动他们。',regular:'会跳动的史莱姆街坊，喜欢清爽有弹性的菜。',critic:'飘过灵界只为寻找难忘味道的鉴味师。',stargazer:'背着星光行囊的旅人，喜欢清爽、甜香与菌菇风味。',gardener:'长着嫩枝鹿角的田园食客，偏爱真正的蔬食与温和清爽的料理。'};
   body=`<h2>客人图鉴</h2><p class="sheet-lead">已认识 ${met} / ${entries.length} 类食客。熟客满意用餐 2 次，就有机会尝到隐藏菜。</p>
   <div class="v102-guest-list">${entries.map(g=>`<article class="v102-guest-card ${g.seen?'':'unknown'}">
     <div class="v102-guest-icon v104-portrait-frame" aria-hidden="true">${(g.seen&&formalCBChapter(game)&&((g.met&&rosterBust(g.segment,g.guestName))||pantryGuestIcon(g.segment)))||(g.seen?`<canvas class="v104-guest-portrait" width="64" height="80" data-guest-portrait="${g.segment}"></canvas>`:'<span class="v104-guest-unknown">?</span>')}</div>
     <div class="v102-guest-detail"><strong>${g.seen?esc(g.name):'未遇见的食客'}</strong>
       ${g.seen?`<small>${esc(descriptions[g.segment]||'这位食客的故事正在被记录。')}</small><small>偏好 · ${g.likes.map(esc).join(' / ')}</small>`:'<small>等真正的客人来到餐厅，再了解他们。</small>'}
       ${g.seen&&g.segment==='critic'?'<span class="v102-guest-status ready">可品尝隐藏菜 · 鉴味师</span>':''}
       ${g.seen&&g.guestId?`<div class="v102-regular-info"><span>${g.met?`熟客代表 · ${esc(g.guestName)}`:'熟客代表 · 尚未结识'}</span><small>真实用餐 ${g.visits} 次 · 满意用餐 ${Math.min(2,g.happyMeals)}/2</small>${g.lastMeal?`<small>最近尝过：${esc(RECIPES[g.lastMeal.recipeId]?.name||'料理')} · ${g.lastMeal.sat}分 · 第${g.lastMeal.day}天</small>${g.favoriteMeal?`<small>记得的味道：${esc(RECIPES[g.favoriteMeal.recipeId]?.name||'料理')} · 来信完成 ${g.requestsFulfilled||0} 次</small><small>故事 ${g.wishStage||0}/2 · 收到回礼 ${g.giftsReceived||0} 次</small>${g.lastGift?`<small>最近回礼：${esc(ING[g.lastGift.ingredientId]?.name||'食材')} ×${g.lastGift.count}</small>`:''}`:''}`:''}<span class="v102-guest-status ${g.premiumEligible?'ready':''}">${g.premiumEligible?'✓ 已获隐藏菜资格':'继续积累好评，解锁隐藏菜'}</span></div>`:''}
     </div></article>`).join('')}</div>`;
  }else if(formalCBChapter(game)){body=cb3AtlasPanel();
  }else{
  ensureRecipeVariants(game);
  const shown=Object.entries(RECIPES).filter(([id,r])=>recipeCookware(r)===recipeType&&(game.recipes[id]||RECIPE_PROFILES[id]||r.station==='GRILL'&&ensureKitchen(game).grillOwned||recipeAtlasRegion(id)==='cloud')&&(bookRegion==='all'||recipeAtlasRegion(id)===(bookRegion==='current'?activeWorld(game):bookRegion)));
  body=`<h2>料理工艺图鉴</h2><p class="sheet-lead">已解锁 ${itemCount()} 道料理 · 选择工艺可改变实际营业表现。</p><div class="v102-book-tabs v015-region-tabs" role="tablist" aria-label="按地区查看菜谱">${[['current','当前地区'],['hearth','边境'],['cloud','云港'],['all','全部']].map(([id,label])=>'<button type="button" data-book-region="'+id+'" role="tab" aria-selected="'+(bookRegion===id)+'" class="'+(bookRegion===id?'active':'')+'">'+label+'</button>').join('')}</div><div class="v102-book-tabs v015-cook-tabs" role="tablist" aria-label="按厨具查看菜谱">${['WOK','POT','STEAM','GRILL'].map(type=>`<button type="button" data-recipe-type="${type}" role="tab" aria-selected="${recipeType===type}" class="${recipeType===type?'active':''}">${z2bCookIcon(type)} ${cookName(type)}</button>`).join('')}</div><div class="z2c13-atlas-count" aria-live="polite">本页已发现 ${shown.filter(([id])=>!!game.recipes[id]).length} / ${shown.length} 道</div><div class="book-list v063-book-list">${shown.map(([id,r])=>{const learned=!!game.recipes[id],variants=game.recipeVariants?.[id]||[],active=game.activeVariantIds?.[id],access=recipeResearchAccess(game,id);
    return `<div class="v063-book-entry"><button class="book-item" data-book="${id}">${learned?z2bDishArt(r.ids,recipeCookware(r)):'<span class="book-icon z2c13-unknown" aria-hidden="true">?</span>'}<div><strong>${learned?esc(r.name):'未发现的料理'}</strong><small>${learned?`${r.ids.map(onlyName).join(' + ')} · ${stationName(r.station,r)} · 已知 ${variants.length} 种工艺${chapterRecipeAvailable(game,id)?'':' · 仅原食堂上架'}`:(r.method==='steam'?'云汽蒸笼 · ':r.station==='GRILL'?'烤架 · ':'')+esc(r.hint)}</small></div><span class="v015-atlas-action ${access.ready?'ready':'locked'}">${access.ready?'立即研发':'查看'}</span></button><small class="v015-atlas-status ${access.ready?'ready':''}">${esc(access.reason)} · ${r.ids.map(item=>esc(ING[item]?.name||item)+' ×'+(game.inventory[item]||0)).join(' / ')}</small>${learned?`<div class="v063-variant-list">${variants.map(v=>`<button data-choose-variant="${id}::${v.variantId}" class="v063-variant-chip ${active===v.variantId?'active':''}">${active===v.variantId?'✓ ':''}${esc(v.styleLabel||LIVE_STYLES[v.style]||'标准工艺')} · 品质 ${v.quality} · ${recipeCraftSnapshot(game,id,v)?.price}币 / ${r.time+(recipeCraftSnapshot(game,id,v)?.timeDelta||0)}秒${v.secondaryTrait?' · '+esc(v.secondaryTrait):''}</button>`).join('')}</div>`:''}</div>`}).join('')||'<p class="z2c13-empty">本分类暂无线索，尝试其他地区或厨具。</p>'}</div>`;
  }
  if(notebook)body='<details class="nf05b-notebook"><summary><span><strong>师傅的旧食谱</strong><small>从师傅的批注，到我亲手记下的新发现</small></span><span class="nf05b-page-count">'+pages.length+' 篇记事</span></summary><section class="nf05a-book" aria-label="手记卷首">'+pages.map(page=>'<article><small>'+esc(page.source)+'</small><h3>'+esc(page.title)+'</h3><p>'+esc(page.text)+'</p></article>').join('')+'</section></details>'+body;
  if(chapterFinished(game))body='<button type="button" class="c1-memory" data-act="chapter-replay">炉火彼岸　·　回看第一章结局</button>'+body;
  body=`<div class="v102-book-tabs z2c13-book-nav" role="tablist" aria-label="${notebook?'手记分类':'图鉴分类'}"><button type="button" role="tab" data-book-tab="recipes" aria-selected="${bookTab==='recipes'}" class="${bookTab==='recipes'?'active':''}">${z2a2Icon('ledger')} ${notebook?'料理记录':'菜谱'}</button><button type="button" role="tab" data-book-tab="guests" aria-selected="${bookTab==='guests'}" class="${bookTab==='guests'?'active':''}">${z2a2Icon('queue')} ${notebook?'食客见闻':'客人'}</button></div>`+body;
 }else if(overlay==='service-ledger'){
  const v=game.service,goal=hearthStories()?null:serviceGoalResult(v),warn=serviceSupplyStatus(game),t=restaurantSimTime(performance.now()),cues=selectDiningSpeech(v.orders,t,2),worker=selectStaffSpeech(game,t,cues),outside=selectOutdoorQueueSpeech(dinerQueueGuests(game,t),t);
  const waiting=v.orders.filter(o=>o.status==='waiting'&&o.arrival<=v.time).length,served=v.orders.filter(o=>o.status==='served').length;
  body=`<h2>营业账册</h2><div class="z2a-ledger-summary"><b>第 ${totalBusinessDay(game)} 天 · ${z2a2Icon('moon')} ${Math.min(v.wave+1,3)}/3</b><span>${z2a2Icon('coin')} ${game.coins} · ${z2a2Icon('rep')} ${game.reputation}</span><span>已上菜 ${served}/${v.orders.length} · 等位 ${waiting} · ${v.time}s</span>${goal?`<span>${z2a2Icon('target')} ${esc(goal.label)} · ${goal.value}/${goal.target}</span>`:''}${warn.shortages.length?`<span class="z2a-warning">${z2a2Icon('warn')} 原料不足：${[...new Set(warn.shortages.flatMap(q=>(q.missing||[]).map(m=>m.id)))].map(id=>esc(ING[id]?.name||id)).join('、')}</span>`:''}</div>
  ${cookoffNote(v)}${pledgeNote(v.street,v.orders)}<h3>客人订单</h3><div class="z2a-order-list">${v.orders.filter(o=>o.arrival<=v.time||o.status!=='waiting').map(o=>{
    const status=z2aOrderStatus(o,t);
    const done=['served','rejected','left'].includes(o.status);
    const priority=done?3:status.includes('催促')?0:['queued','cooking','pickup','carried'].includes(o.status)?1:2;
    return {o,priority,status};
   }).sort((a,b)=>a.priority-b.priority).map(({o,priority,status})=>`<article class="z2a-order" data-priority="${priority}">
    <span class="live-order-art" aria-hidden="true">${RECIPES[o.recipeId]&&formalCBChapter(game)?art22dActiveDish(o.recipeId):z2a2Icon('plate')}</span>
    <div><b>${esc(CUSTOMERS[o.segment]?.name||o.segment)}</b><span>${o.tableId!=null?(o.tableId+1)+'号桌':'店外'}</span></div><div><span>${esc(RECIPES[o.recipeId]?.name||'尚未点餐')}</span><strong>${esc(status)}</strong></div>${cues.find(c=>c.id===o.id)?`<small>「${esc(cues.find(c=>c.id===o.id).text)}」</small>`:''}</article>`).join('')||'<p>还没有客人到店。</p>'}</div>${worker?`<p class="sheet-lead">员工：${esc(worker.text)}</p>`:''}${outside?`<p class="sheet-lead">等位客人：${esc(outside.text)}</p>`:''}<button class="game-btn secondary" data-act="settings">${z2a2Icon('gear')} 设置</button><p class="sheet-lead">关闭账册继续营业。</p>`;
 }else if(overlay==='field-bag'){
  const f=game.field;
  const used=fieldBagSlotsUsed(f),slots=f.bagStacks,limit=f.capacity||8,open=Math.max(0,limit-used);
  body=`<h2>野外背包 · ${used}/${limit} 格</h2>
  <div class="live-pack">
   <strong>${slots.length?open?'还可装 '+open+' 格':'背包已满':'背包是空的'}</strong>
   <small>每格最多 3 份</small>
  </div>
  <div class="live-stacks">${slots.map((st,i)=>{
    const entry=ING[st.ingredientId],rare=entry.acquisitionPolicy==='BOSS_ONLY';
    return `<button type="button" class="live-stack" data-discard="${esc(st.stackId)}" data-rare="${rare}"
     aria-label="第 ${i+1} 格，${esc(entry.name)} ${st.quantity} 份${rare?'，首领专属':''}，点按确认是否丢弃">
     ${ingredientIconHtml(st.ingredientId,42)}<b>×${st.quantity}</b><span>${esc(entry.name)}</span>
     ${rare?'<small>首领专属</small>':''}</button>`;
   }).join('')}${'<span class="live-open" aria-hidden="true"></span>'.repeat(open)}</div>
  <p class="sheet-lead">${slots.length?'点选一格可丢弃，仓库里的食材不会减少。':f.voyage?'跟金针找食材或帆标，站定半拍。':f.hearthStep?'跟着红针走，靠近食材稍停就能采集。':'靠近食材稍停就能采集。'}</p>
  ${f.hearthStep?'<p class="hl-trick">'+z2a2Icon('shield')+'<span>借掩体挡弹。敌人出手时侧身，擦身可缩短技能冷却 1 秒。</span></p>':''}`;
 }else if(overlay==='stock'){
  const market=ensureDailyMarket(game),canShop=['forecast','field','research','menu','prep'].includes(game.phase)&&(!game.field||game.field.settled);
  // Render actual market offers, never the four historical SHOP_STAPLE IDs.
  const offers=Object.entries(market.goods);
  const forecast=game.phase==='prep'?prepStockForecast(game):null;
  const stockLine=([id,offer])=>{
   const ing=ING[id],owned=game.inventory[id]||0;
   const fill=canShop&&marketFillCount(forecast,id,offer,game.coins);
   const buy=(n,label)=>b('buy:'+id+(n===1?'':':'+n),!offer.stock&&n===1?'售罄':
    label+' <strong>'+z2a2Icon('coin')+offer.price*n+'</strong>',n===fill?'small market-fill':'small',!canShop||offer.stock<n||game.coins<offer.price*n);
   return `<div class="stock-line" data-market-id="${id}" data-remaining="${offer.stock}">
    <span>${ingredientIconHtml(id,24)} ${esc(ing.name)}</span>${marketPrepBadge(forecast,id)}<b>库存 ${owned} 份</b>
    <small>店内剩余 ${offer.stock}/${offer.initialStock} 份 · 每份 ${offer.price} 金币${offer.weatherBonus?' · 天气供给 +1':''}</small>
    <div class="v093-buy-actions${forecast?' market-prep-actions':''}">${buy(1,'买 1 份')}${fill?buy(fill,'补齐 '+fill+' 份'):''}${buy(3,'买 3 份')}</div></div>`;
  };
  const warehouse=Object.entries(ING).filter(([id])=>(game.inventory[id]||0)>0),selectedWarehouse=warehouse.find(([id])=>id===ui2Warehouse)||warehouse[0];
  const lead=forecast?marketPrepSummary(forecast,market.goods):ldWeatherNote(game,true)+'<p class="sheet-lead">每天从 8 种普通食材随机上架 4 种，次日换货。</p>';
  body=`<h2>食材采购</h2>${lead}
  <h3 class="art32-market-head">今日上架 ${offers.length} 种<span aria-live="polite">${z2a2Icon("coin")} ${game.coins}</span></h3>${!inHarbor(game)&&activeWorld(game)==='cloud'?`<section class="v015-ferry" aria-label="航运委托三选一"><strong>🪁 航运委托 ×${game.ferryCredits||0}</strong><small>原店真实成交获得 · 每个云港营业日可消耗 1 张，三选一接收 <b>8 份边境进口食材</b>，搭配云港材料研发融合料理。</small><div class="v015-ferry-packs">${Object.entries(FERRY_SUPPLY_PACKS).map(([id,pack])=>`<div class="v015-ferry-pack"><div><b>${esc(pack.name)}</b><small>${esc(pack.desc)}</small><div class="v015-ferry-ingredients">${Object.entries(pack.items).map(([item,n])=>`<span>${ingredientIconHtml(item,19)} ${esc(ING[item]?.name||item)} ×${n}<em>现有${game.inventory[item]||0}</em></span>`).join('')}</div></div><button type="button" data-act="ferry-supply:${id}" ${!ferrySupplyAvailable(game)?'disabled':''}>兑换这批 · 共 8 份</button></div>`).join('')}</div>${!ferrySupplyAvailable(game)?`<small class="v015-ferry-locked">${game.ledger?.some(x=>x.id===`ferry-supply-${game.cycle}-${game.day}`)?'今日已兑换，下一云港营业日可再领取。':(game.ferryCredits||0)<1?'需要先返回边境食堂真正营业，获得委托。':'当前阶段暂不能兑换。'}</small>`:''}</section>`:''}${managedFreightPanel()}<div class="stock-list" aria-label="今日可采购食材">${offers.map(stockLine).join('')}</div>
  <details class="v013e-warehouse-details" open><summary>食材柜 · 全部库存</summary><div class="ui2-slots">${warehouse.map(([id,ing])=>'<button type="button" class="ui2-slot" data-act="ui2-warehouse:'+id+'" aria-pressed="'+(selectedWarehouse?.[0]===id)+'">'+ingredientIconHtml(id,32)+'<small>'+esc(ing.name)+'</small><b>×'+(game.inventory[id]||0)+'</b></button>').join('')||'<p>仓库暂无食材</p>'}</div><div class="ui2-selected-detail">${selectedWarehouse?ingredientIconHtml(selectedWarehouse[0],36)+' '+esc(selectedWarehouse[1].name)+' · 库存 '+(game.inventory[selectedWarehouse[0]]||0)+' 份':'暂无食材'}</div></details>`;
 }else if(overlay==='premium'){
  const options=premiumMenuOptions(game),active=premiumMenuActive(game)?game.premiumMenu:null;
  body=`<h2>✨ 隐藏菜单</h2><p class="sheet-lead">${formalCBChapter(game)?'从已上架稀有料理中选择，占用原有菜位和容量。撤下特供后恢复普通上架。':'每日仅选一款稀有菜，最多两份。'}只有鉴味师和关系深厚的熟客会获知，且不保证一定购买。食材将被保留，正式制作时才扣除。</p>
   ${active?`<div class="v010-premium-selected"><strong>今晚：${esc(RECIPES[active.recipeId]?.name||'隐藏菜')}</strong><small>供应 ${active.limit} 份 · ${Math.round(recipeCraftSnapshot(game,active.recipeId).price*1.7)} 金币/份</small><button data-premium-clear>撤下</button></div>`:''}
   <div class="v010-premium-options">${options.length?options.map(x=>`<div class="v010-premium-option">
    <div class="v010-premium-meta">${formalCBChapter(game)?art22dActiveDish(x.id):`<span>${x.recipe.emoji}</span>`}<div><strong>${esc(x.name)}</strong><small>${stationName(x.recipe.station)} · ${formalCBChapter(game)?'Cost '+x.rarity:'品质 '+x.quality} · ${x.price} 金币/份 · 可做 ${x.stock} 份</small></div></div>
    <div class="v010-premium-actions"><button data-premium-set="${x.id}:1" ${x.stock<1?'disabled':''}>限量 1 份</button><button data-premium-set="${x.id}:2" ${x.stock<2?'disabled':''}>限量 2 份</button></div>
   </div>`).join(''):'<p class="sheet-lead">暂无可选稀有料理。请先研发并检查上架条件。</p>'}</div>`;
 }else if(overlay.startsWith('menu:')&&formalCBChapter(game)){body=cb3DeckPicker(Number(overlay.split(':')[1]));
 }else if(overlay.startsWith('menu:')){
  const slot=Number(overlay.split(':')[1]);body=`<h2>更换第 ${slot+1} 道上架菜</h2><p class="sheet-lead">本章可上架的已研发菜；厨具种类不能超过实际厨位数量。“可做份数”按当前库存计算。</p><div class="book-list">${Object.keys(game.recipes).filter(id=>chapterRecipeAvailable(game,id)).sort((a,b)=>['WOK','POT','GRILL','STEAM'].indexOf(recipeCookware(RECIPES[a]))-['WOK','POT','GRILL','STEAM'].indexOf(recipeCookware(RECIPES[b]))).map((id,index,ids)=>{const r=RECIPES[id],craft=recipeCraftSnapshot(game,id),isPremium=game.premiumMenu?.recipeId===id&&premiumMenuActive(game),count=recipeAvailableServings(game,id,{ignorePremium:!!isPremium}),owned=cookwareOwned(game,r),next=[...game.menu];next[slot]=id;const tooMany=new Set(next.filter(x=>game.recipes[x]&&chapterRecipeAvailable(game,x)).map(x=>recipeCookware(RECIPES[x]))).size>ensureKitchen(game).slots.length;const type=recipeCookware(r),group=index===0||recipeCookware(RECIPES[ids[index-1]])!==type;return `${group?`<h3 class="z2b-menu-group">${z2bCookIcon(type)} ${cookName(type)}</h3>`:''}<button ${!owned||tooMany?'disabled':''} data-menu-pick="${slot}:${id}" class="book-item v101-menu-option">${z2bDishArt(craft?.ingredientIds||r.ids,type)}<div><strong>${esc(r.name)} · ${cookName(recipeCookware(r))}</strong><small>${r.time+(craft?.timeDelta||0)}秒 · ${craft?.price}金币 · ${craft?.ingredientIds.map(onlyName).join(' + ')}</small><span class="v101-serving-tag ${count===0?'shortage':''}">${!owned?'未购买厨具 · ':tooMany?'超出厨位种类 · ':count===0?'缺料 · ':''}可做 ${count} 份${isPremium?' · 选为日常将撤下隐藏菜':''}</span></div><span>›</span></button>`}).join('')||'<p class="sheet-lead">还没有可上架的本地料理；先探索并研发。</p>'}</div>`;
 }else if(overlay==='bento'){
  const prepared=game.bento?.day===game.cycle+'-'+game.day;
  const possibilities=availableBento(game);
  body=`<h2>🍱 今日探索便当</h2><p class="sheet-lead">每天可带一份。准备后消耗所列食材，出门时自动生效。新菜明天可用。</p>
  ${prepared?`<div class="detail-row">已准备好 · ${esc(RECIPES[game.bento.recipeId]?.name||'便当')} · ${esc(game.bento.styleLabel)}</div>`:
  `<div class="book-list">${possibilities.map(item=>`<button class="book-item" data-bento="${item.recipeId}" ${item.variantId?`data-bento-variant="${esc(item.variantId)}"`:""} ${item.canPrepare?'':'disabled'}>
     ${art22dCraftThumb(item.recipeId,item.variantId)||`<span class="book-icon">${RECIPES[item.recipeId].emoji}</span>`}<div><strong>${esc(item.name)} · ${esc(item.craft?.styleLabel||'标准工艺')}</strong>
     <small>${esc(item.description)}${item.enhanced?' · ✨ 工艺契合':''} · 食材 ${item.craft?.ingredientIds.map(x=>ingredientIconHtml(x,20)).join('')||''}</small></div>
     <span>${item.canPrepare?'准备':'缺料'}</span></button>`).join('')||'<p class="sheet-lead">尚未掌握特色便当菜谱。可以先探索研发，次日再带上。</p>'}</div>`}`;
 }else if(overlay==='crew'){
   const crew=ensureCrew(game),eff=crewEffects(game);
   const identity=(role,level)=>{
    const ldId=ldCrewId(game,role),kind=ldId?'ld_'+ldId:activeWorld(game)==='cloud'?'cloud_'+role:role,look=crewAppearance(kind,level);
    return '<div class="v12d-staff-identity">'+(rosterBust(ldId,crewRoleName(game,role))||'<canvas class="v12d-staff-portrait" width="68" height="82" data-crew-portrait="'+kind+'" data-level="'+look.level+'" role="img" aria-label="'+(crewRoleName(game,role)||'员工')+' '+esc(look.label)+'像素形象"></canvas>')+'<div class="v12d-staff-profile"><strong>'+esc(look.label)+'</strong><small>'+esc(look.uniform)+'</small></div><span class="v12d-tier" aria-label="职业阶级 '+look.level+'">Lv.'+look.level+'</span></div>';
   };
   const row=role=>{
    const person=crew[role],def={...CREW_ROLES[role],name:crewRoleName(game,role)},meal=activeCrewMeal(game,role),promotion=crewPromotion(game,role);
    const isCook=!['waiter','waiter2'].includes(role);
    if(!person.hired&&(nfProgressive(game)||inHarbor(game)))return '';
    if(!person.hired)return '<div class="staff-person">'+identity(role,1)+'<div class="staff-person-head"><b>'+z2a2Icon(isCook?'cook':'carry')+' '+def.name+' · '+def.job+'</b><span>入职 '+def.hireCost+' 金币</span></div>'+b('hire:'+role,'雇佣 '+def.name+(role==='waiter2'?' · 需云港首星':''),'primary',game.coins<def.hireCost||role==='waiter2'&&(activeWorld(game)!=='cloud'||!(game.cloudProgress?.stars||0)))+'</div>';
    const profile=ldCrewProfile(game,role),ldInfo=profile?'<p>✦ '+esc(profile.tier)+' · '+esc(profile.trait)+' · '+esc(({WOK:'炒锅',POT:'炖锅',GRILL:'烤架',SERVICE:'待客'})[profile.specialty])+'专精 · '+esc(profile.specialty==='SERVICE'?'耐心 +1 秒':'对应厨具 -1 秒')+'；熟练 12 次再强化 1 秒（上限不变）</p><small>工作记录 '+Object.entries(person.ldMastery||{}).map(([k,n])=>esc(({WOK:'炒',POT:'炖',GRILL:'烤',STEAM:'蒸',SERVICE:'送餐'})[k]||k)+' '+n).join(' · ')+(person.ldJoinedDay?' · 入职第 '+Math.max(1,(game.cycle-1)*3+game.day-person.ldJoinedDay+1)+' 天':'')+'</small>':'';
    const current=isCook?'优先：'+(['左','右','中'][person.station]||'未指定')+'厨位 · 空闲时自动支援 · 每单 -'+(eff[role]?.seconds||0)+'秒':(role==='waiter2'?'第二条独立送餐线路 · ':'取菜及传菜 · ')+'顾客耐心 +'+(eff[role]?.patience||0)+'秒'+({rabbit:' · 送餐更快',owl:' · 优先紧急餐单',deer:' · 温柔安抚'}[eff[role]?.serviceStyle]||'');
    const duty=game.phase==='prep'?'<div class="v12c-duty"><button data-act="duty:'+role+':on" class="'+(person.onDuty?'active':'')+'">✓ 今晚上岗</button><button data-act="duty:'+role+':off" class="'+(!person.onDuty?'active':'')+'">◌ 今晚休息</button></div>':'';
    const promote=promotion?'<div class="v12c-progress"><span>实际工作经验 '+person.xp+'/'+promotion.requiredXP+' · 晋升工资 '+promotion.nextWage+'/晚</span><i style="width:'+Math.min(100,Math.floor(person.xp/promotion.requiredXP*100))+'%"></i></div><button class="v12c-promote" data-act="promote:'+role+'" '+(promotion.ready&&game.coins>=promotion.cost&&['prep','upgrade','report'].includes(game.phase)?'':'disabled')+'>晋升 Lv.'+promotion.level+' · 培训 '+promotion.cost+' 金币'+(!promotion.ready?' · 经验不足':game.coins<promotion.cost?' · 金币不足':!['prep','upgrade','report'].includes(game.phase)?' · 备餐时办理':' ✓')+'</button>':'<div class="v12c-progress">⭐ 已达满级 · 总工作量 '+person.xp+'</div>';
    const options=person.onDuty&&!meal&&game.phase==='prep'?'<div class="staff-feed-list">'+Object.keys(game.recipes).filter(id=>chapterRecipeAvailable(game,id)).map(id=>'<button data-feed="'+role+':'+id+'" '+(!canUse(game,recipeCraftSnapshot(game,id).ingredientIds)?'disabled':'')+'>'+RECIPES[id].emoji+' '+RECIPES[id].name+'<small>品质 '+recipeCraftSnapshot(game,id).quality+'</small></button>').join('')+'</div>':'';
    return '<div class="staff-person">'+identity(role,person.level)+'<div class="staff-person-head"><b>'+z2a2Icon(isCook?'cook':'carry')+' '+def.name+' · '+def.job+' Lv.'+person.level+'</b><span>工资 '+crewWage(role,person.level)+'/晚</span></div><div class="staff-buff">'+(person.onDuty?current:'今晚休息：无工资，无岗位加成')+' · 员工餐羁绊 '+person.meals+'/3</div>'+ldInfo+duty+promote+(isCook&&game.phase==='prep'&&person.onDuty?'<div class="staff-assign">'+kitchenDisplayOrder(ensureKitchen(game).slots).map(i=>'<button data-assign="'+role+':'+i+'" class="'+(person.station===i?'active':'')+'" aria-pressed="'+(person.station===i)+'" '+(crew[role==='helper'?'helper2':'helper']?.hired&&crew[role==='helper'?'helper2':'helper'].station===i?'disabled':'')+'>'+(['左','右','中'][i])+'</button>').join('')+'</div>':'')+'<p>'+(meal?'今日员工餐：'+esc(RECIPES[meal.recipeId].name)+' · 品质 '+meal.quality:person.onDuty&&game.phase==='prep'?'可提供员工餐，临时强化当晚表现':game.phase==='forecast'?'黄昏备餐时可排班、安排员工餐':'本次不安排员工餐')+'</p>'+options+'</div>';
   };
   body='<h2>👩‍🍳 食堂伙伴</h2><p class="sheet-lead">'+(activeWorld(game)==='cloud'?'云港可在首枚星章后再聘一名跑堂，双跑堂各自认领一盘并行送餐、各计工资与经验；':'')+'开门前安排厨位，每人一处。帮厨空闲时会支援其他炉台，出餐就能积累经验。</p><div class="staff-roster">'+row('helper')+row('waiter')+(crew.helper2.hired?row('helper2'):game.nfStory?.boarRescued?'<p class="sheet-lead">小炭 · 暂住小馆，等待新灶台，不计出勤或工资。</p>':'')+(activeWorld(game)==='cloud'?row('waiter2'):'')+'</div>';
   if(ldCrewEnabled(game)&&(nfMarketUnlocked(game)||ldCrewBench(game).length)){
    const bench=ldCrewBench(game),offers=ldCrewMarket(game),roles=['helper','waiter',...(crew.helper2.hired?['helper2']:[])];
    const card=(id,returning=false)=>{const p=LD_CREW[id];if(!p)return '';const person=returning?bench.find(x=>x.ldId===id):ldCrewAlumni(game).find(x=>x.ldId===id);
     const actions=roles.filter(role=>p.group===(role==='waiter'?'service':'cook')).map(role=>b('ld-place:'+role+':'+id,(returning?'调回':crew[role].hired?'换至':'招募至')+({'helper':'主帮厨','helper2':'第二帮厨','waiter':'跑堂'})[role],'secondary',!ldCrewCanPlace(game,role,id))).join('');
     return '<article class="staff-person"><div class="v12d-staff-identity">'+(rosterBust(id,p.name)||'<canvas class="v12d-staff-portrait" width="68" height="82" data-crew-portrait="ld_'+id+'" data-level="'+(person?.level||1)+'"></canvas>')+'<div class="v12d-staff-profile"><strong>'+esc(p.name)+' · '+esc(p.title)+'</strong><small>'+esc(p.tier)+' · '+esc(p.trait)+' · '+esc(p.personality)+'</small><small>'+ (returning?'Lv.'+person.level+' · 经验 '+person.xp:p.price+' 金币'+(person?' · 归来 Lv.'+person.level:''))+'</small></div></div><div class="staff-assign">'+actions+(returning?b('ld-home:'+id,'暂时归乡','secondary',!['forecast','prep','upgrade'].includes(game.phase)):'')+'</div></article>';
    };
    body+='<section class="ld-market">'+(nfMarketUnlocked(game)?'<h3>🍃 森林人才市场</h3><p class="sheet-lead">每两日轮换 · 清晨、备餐或打烊后可招募。换岗时原员工进入候补（最多 2 位），保留经验与等级。候补满时可请伙伴暂时归乡，日后重新招募会保留成长。</p>'+ (offers.length?offers.map(id=>card(id)).join(''):'<p>本期暂无可招募的伙伴，继续经营并认识新朋友。</p>'):'')+'<h3>候补伙伴 '+bench.length+'/2</h3>'+(bench.length?bench.map(p=>card(p.ldId,true)).join(''):'<p>暂无候补。</p>')+'</section>';
   }
 }else if(overlay==='settings'){
  body=`<h2>⚙ 游戏设置</h2><p class="sheet-lead">ODDPOT · v0.16-CB3-CLOUD02 · 单机本地存档</p><section class="z2ed0-controls"><h3>移动摇杆</h3><div class="z2ed0-stick-options" role="group" aria-label="移动摇杆模式">${['floating','fixed'].map(m=>`<button type="button" class="game-btn secondary" data-act="stick-mode:${m}" aria-pressed="${stickMode===m}">${m==='floating'?'浮动摇杆':'固定摇杆'}</button>`).join('')}</div><p class="sheet-lead">${stickMode==='floating'?'在场景内按下即可移动。':'左下常驻摇杆，按住拖动。'} 野外与营业共用，自动保存。</p></section>${cb3TrialMode&&!devMode?audioSettings(hasStoryVoice()):''}${dayOneSample?'<p class="sheet-lead">首日试演单独存档。音量和摇杆设置与本机游戏共用。</p><a href="?render=3d&amp;cb3=1">返回原游戏标题</a>':devMode?'<p class="sheet-lead" data-dev-settings>开发者测试档 · 与正式进度完全独立。</p><a href="./developer.html">返回开发者测试台</a>':cb3TrialMode?'<p class="sheet-lead">《炉火旅记》和旧版分别存档，切换版本会回到各自的进度。</p><a href="?render=3d&amp;cb3=0">切换到旧版存档</a>':'<p class="sheet-lead">新版研发已提供独立核心试玩档。</p><a href="?render=3d&amp;cb3=1">进入新版料理试玩</a>'}${b('reset',dayOneSample?'重置试演进度':devMode?'重新建立当前测试预设':cb3TrialMode?'重置本章进度':'重置存档，从第 1 天重新开始','danger')}<p class="sheet-lead">切到后台时营业会自动暂停。更换设备不会同步存档。</p>`;
 }else if(overlay==='ui2-discard'){
  const st=game.field?.bagStacks?.find(x=>x.stackId===ui2DiscardId);body=st?'<div class="ui2-summary">'+ingredientIconHtml(st.ingredientId,48)+'<h3>丢弃 '+esc(ING[st.ingredientId]?.name)+' ×'+st.quantity+'？</h3><p>只减少本次探索的收获，无法撤销。</p></div><div class="live-discard-actions">'+b('close-sheet','保留','secondary')+b('ui2-discard-confirm','确认丢弃','danger')+'</div>':'<p>这个背包格已不存在。</p>';
 }else if(overlay==='ld-mailbox'){
  const box=ldMailboxState(game);body=box?.request?ldRequestNote(game,box.request,true):'<p class="sheet-lead">今天没有新来信。</p>';
 }else if(overlay==='ld-life'){
  const e=ldLifeOffer(game),d=nfStoryActive(game)||nfDialogueActive(game,e);
  if(d)body=nfStageMarkup(d);
  else if(nfBookEnding?.owner===game)body=bookMarkup(null,nfBookEnding.page,nfBookEnding.page.line.text,true);
  else body='<p>今天的小插曲已经结束。</p>';
 }else if(overlay==='ui2-star'){
  const r=game.report,stars=r?.thirdRating?.passed?3:r?.secondRating?.passed&&r.secondRating.stage===2?2:r?.rating?.passed?1:0;
  body='<section class="ui2-star-hero">'+z2a2Icon('star')+'<h3>第 '+stars+' 枚万味星章</h3><strong>食堂荣誉提升</strong><p>'+(game.cb3Trial?(stars===1?'首评 '+r.rating.score+' 分。扩至四桌后，第 7 天起能预约二星评鉴。':stars===2?'拿手夜 '+r.secondRating.score+' 分。接下来要让三席评鉴客人中至少两席满意。':'三席中有 '+r.thirdRating.recognized+' 席认可。明早听听评鉴师带来的消息吧。'):'星章已正式获得，无需重复领取。')+'</p>'+(ldChapterCost(game)!==null?'<p data-ld-cost-award="'+ldChapterCost(game)+'">'+(stars===1?'菜单容量 7 → 8':stars===2?'菜单容量 8 → 9':'菜单容量保持 9')+' · 已自动生效</p>':'')+b('ui2-star-confirm','继续 · 食堂成长','primary wide')+'</section>';
 }else if(overlay==='ui2-forecast'){
  body=forecastPanel()+pledgeLink(game,judgedTonight())+ldNoticeboardEvent(game);
 }else if(overlay==='street'){
  body=pledgePanel(game,art22dCraftThumb,judgedTonight());
 }else if(overlay==='ui2-menu'){
  body=ui2MenuPanel();
 }else if(overlay==='ui2-prep'){
  body=ui2PrepPanel();
 }else if(overlay==='harvest-result'){
  body=harvestResult(game.field);
 }else if(overlay==='nf04d2-config'){
  body=nf04d2ConfigBody();
 }else if(overlay==='departure-notebook'){
  body=departureNotebook();
 }else if(overlay==='skip-field'){
  const packed=game.bento?.day===game.cycle+'-'+game.day;
  body=`<p id="skip-field-effect">午后用库存试菜，明天才能再出发。${packed?'<strong>今天的便当也会过期。</strong>':''}</p>
   <div class="skip-field-actions">
    <button type="button" class="game-btn primary" data-act="close-sheet" data-sheet-default aria-describedby="skip-field-effect">继续整装</button>
    <button type="button" class="game-btn secondary" data-act="skip-field-confirm" aria-describedby="skip-field-effect">确认跳过</button>
   </div>`;
 }else if(overlay==='growth-overview'){
  body=growthOverview();
 }else if(overlay==='growth-portal'){
  body=portalPanel();
 }else if(overlay.startsWith('growth-offer:')){
  body=growthOfferWindow(overlay.slice(13));
 }else if(overlay==='details'){
  const r=game.report;
  if(r){
   const lines=[['营业收入',r.revenue],['食材耗用估值',r.cost],['宣传',r.finance?.marketingCost||0],['工资',r.finance?.wage||0],
    ['招待支出',r.hospitalityCost||0],['小插曲支出',r.eventExpense||0],['经营利润',r.profit],['现金净变动',r.finance?.cashChange??'旧版无记录']];
   body=`<h2>营业账本详情</h2><div class="book-list art32-bill">
    ${Object.entries(r.byDish).map(([id,d])=>`<div class="detail-row">${formalCBChapter(game)?art22dActiveDish(id):z2a2Icon('plate')} <strong>${esc(RECIPES[id]?.name||id)}</strong><span>售出 ${d.count} 份 · 满意 ${d.count?Math.round(d.totalSat/d.count):'—'}</span></div>`).join('')||'<p>今晚还没有卖出料理。</p>'}
    <div class="art32-station-time">左厨位占用 ${r.congestion.WOK||0} 秒${r.congestion.CENTER!==undefined?' / 中厨位 '+r.congestion.CENTER+' 秒':''} / 右厨位 ${r.congestion.POT||0} 秒</div>
    <dl>${lines.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')}</dl></div>`;
  }else body='';
 }
 const kind=overlay.startsWith('menu:')?'menu':overlay.startsWith('growth-offer:')?'growth-offer':overlay;
 const titles={'port-office':'港务簿','port-journal':'候风亭手记',street:'小馆手记','ld-mailbox':'门前信箱','ld-life':'食堂小插曲',book:nfWanweiEnabled(game)?'旅厨手记':bookTab==='guests'?'客人图鉴':'料理工艺图鉴','service-ledger':'营业账册','field-bag':kind==='field-bag'&&game.field?'野外背包 · '+fieldBagSlotsUsed(game.field)+'/'+(game.field.capacity||8)+' 格':'野外背包',stock:'食材采购',premium:'隐藏菜单',menu:'更换第 '+(Number(overlay.split(':')[1])+1)+' 道上架菜',bento:'今日探索便当',crew:'食堂伙伴',settings:'游戏设置',details:'营业账本详情','growth-overview':'食堂成长总览','growth-offer':'扩建与强化','growth-portal':'传送门','skip-field':'跳过今天的探索？','departure-notebook':'旅厨笔记','harvest-result':'探索收获','ui2-forecast':ldMorningUI(game)?'门边捎话':'今日预报','ui2-menu':'今晚菜单','ui2-prep':'厨位与备餐','ui2-star':'万味星章','ui2-discard':'整理背包'};
 const icons={'ld-mailbox':'letter','ld-life':'home',street:'cookbook','nf04d2-config':nf04d2Config?.kind==='party'?'queue':'tools',book:bookTab==='guests'?'queue':'ledger','service-ledger':'ledger','field-bag':'bag',stock:'market',premium:'star',menu:'menu',bento:'bento',crew:'queue',settings:'gear',details:'ledger','growth-overview':'hammer','growth-offer':'home','growth-portal':'route','skip-field':'wait','departure-notebook':'ledger','harvest-result':'bag','ui2-forecast':'letter','ui2-menu':'menu','ui2-prep':'cook','ui2-star':'star','ui2-discard':'bag'};
 const title=kind==='nf04d2-config'?(nf04d2Config?.kind==='party'?'配置同行伙伴':'更换厨具'):(titles[kind]||'游戏面板');body=body.replace(/<h2>[\s\S]*?<\/h2>/,'');
 let nav='';if(kind==='book'){const m=body.match(/^<div class="v102-book-tabs z2c13-book-nav"[\s\S]*?<\/div>/);if(m){nav=m[0];body=body.slice(nav.length);}}

 // ART22: material identity follows existing actual overlay kind, never unlocks an entry.
 const art22Surface=formalCBChapter(game)?({'ui2-menu':'menu',menu:'menu',book:'notebook',stock:'market',crew:'crew','growth-overview':'growth','growth-offer':'growth','service-ledger':'ledger',details:'ledger'})[kind]:'';
 const art22Caption=({'ui2-menu':game.phase==='menu'&&!premiumMenuActive(game)?'点击菜品更换':'今晚已定菜单',menu:'选一道菜替换',book:bookTab==='guests'?'来过小馆的朋友':'料理图鉴 · 点选查看配方',stock:'今日货架',crew:'小馆伙伴 · 分工与成长','growth-overview':'食堂工坊 · 已开放设施','growth-offer':'食堂工坊 · 设施详情','service-ledger':'流水账 · 实际客人订单',details:'菜品与收支'})[kind];
 if(art22Surface)body='<div class="art22-folio-caption" aria-hidden="true"><span>'+esc(art22Caption)+'</span><small>第 '+totalBusinessDay(game)+' 天</small></div>'+body;
 const mandatory=['harvest-result','ui2-star','ld-life'].includes(overlay);
 const backTitle=ui2Back&&titles[ui2Back];
 const dismiss=mandatory?'':backTitle?
  '<button type="button" class="game-btn sheet-close sheet-back" data-act="close-sheet" aria-label="返回'+esc(backTitle)+'">返回</button>':
  '<button type="button" class="game-btn sheet-close" data-act="close-sheet" aria-label="关闭面板">✕</button>';
 return `<div class="sheet-backdrop" ${mandatory?'':'data-act="close-sheet"'}></div><section class="sheet z2c13-sheet ${kind==='book'?'v104-book-sheet':''}" data-sheet-kind="${kind}" ${art22Surface?'data-art22-surface="'+art22Surface+'"':''} data-ui2-context="${esc(kind==='book'?bookTab+'-'+bookRegion+'-'+recipeType:overlay)}" role="dialog" aria-modal="true" aria-labelledby="z2c13-sheet-title"><div class="sheet-header"><span class="sheet-handle" aria-hidden="true"></span><h2 id="z2c13-sheet-title">${z2a2Icon(icons[kind]||'ledger')} ${esc(title)}</h2><span class="sheet-feedback" role="status" aria-live="polite" aria-atomic="true"></span>${dismiss}</div>${nav}<div class="sheet-body" tabindex="0">${body}</div>${kind==='nf04d2-config'?nf04d2ConfigFooter():''}</section>`;
}

let growthCameraZ2d2='kitchen';
function nfSelectedCompanion(){const id=game.nfCompanionDraft;return id&&nfFieldCompanionAvailable(game,id)?id:null;}

/* NF04D2 A1: transient configuration transaction, scoped to the CB3 hearth departure.
   The actual engine weapon and companion draft remain authoritative. */
let nf04d2Config=null;
function nf04d2DepartureActive(){return !!game.cb3Trial&&!!formalCBChapter(game)&&activeWorld(game)==='hearth'&&game.phase==='field'&&!game.field;}
function nf04d2Options(kind){
 if(!nf04d2DepartureActive())return [];
 if(kind==='weapon')return fieldWeaponChoices(game).map(q=>({id:q.type,label:z2c2WeaponText(q.type,q.level).name,detail:'Lv.'+q.level+' · '+z2c2WeaponText(q.type,q.level).flavor,level:q.level}));
 if(kind!=='party')return [];
 const partners=[{id:'raccoon',label:'阿火',detail:'近战协助 · 主动接敌'},{id:'boar',label:'小炭',detail:'烤叉突刺 · 稍远接敌'}].filter(q=>nfFieldCompanionAvailable(game,q.id));
 return partners.length?[{id:'solo',label:'单独出发',detail:'主厨独自探索'},...partners]:[];
}
function nf04d2ConfigAction(act){
 const prefix='nf04d2-';
 if(!act.startsWith(prefix))return false;
 const key=act.slice(prefix.length);
 if(key==='weapon'||key==='party'){
  if(overlay||!nf04d2Options(key).length)return true;
  const current=key==='weapon'?selectedFieldWeaponType(game):nfSelectedCompanion()||'solo';
  nf04d2Config={kind:key,choice:current};ui2Back='';overlay='nf04d2-config';render();return true;
 }
 if(overlay!=='nf04d2-config'||!nf04d2Config||!nf04d2DepartureActive())return true;
 const {kind,choice}=nf04d2Config;
 if(key.startsWith('pick:')){
  const id=key.slice(5);
  if(nf04d2Options(kind).some(q=>q.id===id)){nf04d2Config={kind,choice:id};render();}
  return true;
 }
 if(key==='confirm'){
  if(!nf04d2Options(kind).some(q=>q.id===choice))return true;
  if(kind==='weapon'&&!selectFieldWeapon(game,choice))return true;
  if(kind==='party')game.nfCompanionDraft=choice==='solo'?null:choice;
  nf04d2Config=null;overlay='';ui2Back='';render();return true;
 }
 return true;
}
function nf04d2ConfigBody(){
 if(!nf04d2Config)return '';
 const {kind,choice}=nf04d2Config;
 const chosen=nf04d2Options(kind).find(q=>q.id===choice);
 const preview=chosen?'<div class="outfit-room" hidden data-outfit="'+esc(kind)+'" data-fitting-id="'+esc(choice)+'" data-level="'+Number(chosen.level||1)+'"><canvas tabindex="0" aria-label="'+esc(chosen.label)+' · 拖动或按左右键转身"></canvas><span aria-hidden="true">左右拖动 · 转身</span></div>':'';
 return preview+'<div class="nf04d2-config-options" role="group" aria-label="'+(kind==='party'?'选择同行伙伴':'选择厨具')+'">'+nf04d2Options(kind).map(q=>'<button type="button" class="nf04d2-option" data-act="nf04d2-pick:'+q.id+'" aria-pressed="'+(q.id===choice)+'"><span class="nf04d2-option-art">'+(kind==='weapon'?z2bCookIcon(q.id):q.id==='solo'?z2a2Icon('route'):nfPortraitMarkup(q.id,q.label))+'</span><span><b>'+esc(q.label)+'</b><small>'+esc(q.detail)+(kind==='party'&&q.id!=='solo'?' · 晚上照常值守':'')+'</small></span><i aria-hidden="true">'+(q.id===choice?'✓':'○')+'</i></button>').join('')+'</div>';
}
function nf04d2ConfigFooter(){
 return '<div class="nf04d2-config-footer"><button type="button" class="game-btn secondary" data-act="close-sheet">取消</button><button type="button" class="game-btn primary" data-act="nf04d2-confirm" '+(nf04d2Config&&nf04d2Options(nf04d2Config.kind).some(q=>q.id===nf04d2Config.choice)?'':'disabled')+'>确认</button></div>';
}

function nfCrewLifeMarker(){
 if(game.nfVisit?.storyAppraiser&&!overlay&&game.nfVisit.stage==='arrival')return '<button type="button" hidden data-nf-crew-actor="home-regular-visitor" data-act="nf-appraiser-skip" aria-label="评鉴师 · 继续交谈" style="visibility:hidden;position:absolute;z-index:35;left:0;top:0;transform:translate(-50%,-50%);width:44px;height:44px;min-height:44px;padding:0;background:transparent;border:0;pointer-events:auto"><span aria-hidden="true" style="background:#324637;color:#ffdf86;padding:5px 9px;border-radius:6px">!</span></button>';
 if(game.nfVisit?.storyAppraiser)return '';
 const e=ldLifeOffer(game),role=nfCrewLifeRole(game,e),visit=nfRegularVisitIdentity(game,e);if((!role&&!visit)||overlay)return '';const actor=visit?'home-regular-visitor':'home-'+role;
 return '<button type="button" hidden data-nf-crew-actor="'+actor+'" data-act="'+(visit?'nf-visit-skip':'ld-life-open')+'" aria-label="'+esc(e.actor.name+' · 有话想说')+'" style="visibility:hidden;position:absolute;z-index:35;left:0;top:0;transform:translate(-50%,-50%);width:44px;height:44px;min-height:44px;padding:0;background:transparent;border:0;box-shadow:none;pointer-events:auto;text-align:center"><span aria-hidden="true" style="display:inline-grid;place-items:center;width:23px;height:27px;border:1px solid #f6d893;border-radius:7px;background:#324637;color:#ffdf86;font:bold 21px system-ui;box-shadow:0 2px 5px #151b14b0">!</span></button>';
}
function restaurantView(interactive=false){
 const v=['report','upgrade'].includes(game.phase)?null:game.service;
 if(v?.walkable||!v)return `<div class="diner-world v075-world"><canvas id="diner-canvas" class="diner-canvas" aria-label="怪味食堂可移动餐厅场景"></canvas>${nfCrewLifeMarker()}${interactive&&v?.walkable?`<div id="diner-stick" class="diner-float-stick" aria-hidden="true"><div id="diner-stick-knob" class="diner-float-knob"></div></div>`:''}</div>`;
 const table=(i)=>{
  const seats=tableSeatState(v,i),orders=seats.filter(Boolean),active=orders.length>0;
  const seatHtml=seats.map((o,j)=>`<span class="seat-hit-target seat-${j}" data-seat-index="${j}" aria-label="${i+1}桌第${j+1}位${o?CUSTOMERS[o.segment]?.name:'空位'}"></span>`).join('');
  return `<button class="diner-table two-seat ${active?'occupied':''} ${orders.some(o=>o.id===selectedOrderId)?'selected':''}" data-seat="${i}" ${interactive?'':'disabled'} aria-label="${i+1}号双人餐桌：${orders.length}位顾客">
     ${seatHtml}<span class="wood-table"></span>
     <span class="seat-label">${i+1}号桌 · ${orders.length}/2 位</span>
   </button>`;
 };
 const st=position=>{const job=v?.stations[position],slot=(v?.kitchenSnapshot||ensureKitchen(game).slots)[['WOK','POT','CENTER'].indexOf(position)],r=job?RECIPES[v.orders.find(o=>o.id===job.orderId)?.recipeId]:null;return `<button class="diner-station" data-station="${position}" ${interactive?'':'disabled'}><span class="station-object">${slot.type==='GRILL'?'🍢':slot.type==='WOK'?'🍳':'🍲'}</span><strong>${cookName(slot.type)} Lv.${slot.level}</strong><small>${r?`${r.emoji} ${job.left}s`:'待命'}</small></button>`};
 return `<div class="diner-world"><canvas id="diner-canvas" class="diner-canvas"></canvas><div class="diner-top"><div class="shop-sign">ODDPOT · ${activeWorld(game)==='cloud'?'云港浮空食堂':'边境小食堂'}</div><div class="tiny-window">🌙</div></div><div class="diner-kitchen">${st('WOK')}<div class="cook-avatar"><span>👩‍🍳</span><small>主厨</small></div>${st('POT')}</div><div class="service-counter"><i></i>出餐柜台<i></i></div><div class="diner-tables">${table(0)}${table(1)}${v?.tableCount>=3?table(2):''}${v?.tableCount>=4?table(3):''}</div><div class="diner-floor"><span>🪴</span><span class="diner-entry">🚪<small>欢迎光临</small></span><span>🪴</span></div>${v?`<div class="scene-corner">已服务 ${v.orders.filter(o=>o.status==='served').length}/${v.orders.length}</div>`:''}${interactive&&v?.walkable?`<div id="diner-stick" class="diner-float-stick" aria-hidden="true"><div id="diner-stick-knob" class="diner-float-knob"></div></div><button id="diner-special" data-act="hero-special" class="diner-special" type="button" hidden aria-label="主动使用主厨技能"></button>`:''}</div>`;
}
function sceneTag(title,sub=''){return `<div class="scene-tag"><strong>${title}</strong>${sub?`<small>${sub}</small>`:''}</div>`}
function nfFeastPreparationHtml(){
 const rows=nfFeastPreparation(game);
 if(!rows.length)return '';
 return '<div data-nf12-feast-preview><small>评鉴席备战 · 当前普通菜单</small>'+rows.map(r=>'<div class="c1-guest"><span>'+esc(r.name)+'<small>'+esc(r.likes.join(' / '))+'</small></span><b>'+(r.recipeId?esc(r.recipeName):'暂无合适菜品')+'</b><em>'+(r.recipeId?(r.available?'适配 '+r.fit:'缺料'):'待选')+'</em></div>').join('')+'<small>适配分仅看口味。共用食材、特供与等待会影响实际评价。</small></div>';
}
function starInvite(){
 if(inHarbor(game))return '';
 const progress=ensureChapterProgress(game);
 if(activeWorld(game)==='cloud')return `<div class="v12-star-invite"><strong>☁ 云港浮岛 · ${game.cloudProgress?.stars?'首枚港口星章':'新章'}</strong><small>当地目标：探索带回食材，再向云港食客真实售出 6 份当地料理 · ${game.cloudProgress?.servedLocal||0}/6${game.cloudProgress?.stars?' ✓':''}。云汽蒸笼可购入并升级，亦可作为探索控场武器。</small></div>`;
 if(progress.stars>=3)return `<div class="v12-star-invite"><strong>✦✦✦ 万味会宴完成</strong><small>${game.cb3Trial?(chapterFinished(game)?'驿站的通路已恢复，旅厨手记里收着云上的见闻。':canEnterHearthRuin(game)?'出门整装时，点中间的「森林遗迹」。':'公会认可了小馆。清晨留意评鉴师的旧址线索。'):'云港浮岛已开放。可在预告或成长页进入传送门。'}</small></div>`;
 if(progress.stars===2){const active=thirdStarRequested(game),ready=thirdStarAvailable(game);
  return `<div class="v12-star-invite"><strong>✦✦ 万味会宴 · 第三星</strong><small>菌帽一家、芽角鹿客、幽灵鉴味师三席真实到店；至少两席满意完成、售出6单且利润不亏。${ready?'今晚可报名':'明天可再申请'}</small>${ready?`<button type="button" data-act="third-star-request" aria-pressed="${active}">${active?'已预约今晚 · 取消评鉴':'申请今晚会宴'}</button>`:''}${nfFeastPreparationHtml()}</div>`;}
 if(progress.stars===1){
  const p=ensureSecondAppraisal(game),active=secondStarRequested(game);
  const stage=p.stage;
  const label=stage===1?'繁忙之夜':'拿手之夜';
  const details=stage===1?'售出至少 6 单、完成四成订单，兼顾等位与利润 · 目标 70 分':'售出至少 6 单、完成四成订单，卖出两种菜，兼顾满意度与工艺 · 目标 84 分';
  const ready=secondStarAvailable(game);
  const locked=(game.dining?.tableCount||2)<4?'第 7 天起，扩至 4 桌可申请':totalBusinessDay(game)<7?'第 7 天起可申请，先研发新菜、备足食材':p.lastAttemptDay===game.cycle+'-'+game.day?'今天已经评鉴，明天可再报名':'可在开门前报名';
  return `<div class="v12-star-invite"><strong>✦ 万味评鉴会 · 第二星第${stage}/2夜 · ${label}</strong><small>${details} · ${ready?'已开放':locked}</small>${ready?`<button type="button" data-act="second-star-request" aria-pressed="${active}">${active?'已预约今晚 · 取消评鉴':'申请今晚评鉴'}</button>`:''}</div>`;
 }
 if(totalBusinessDay(game)<4)return '';
 const requested=firstStarRequested(game);
 return `<div class="v12-star-invite"><strong>✦ 万味评鉴会 · 首星试评</strong><small>接待、满意、菜品匹配与工艺共同评分 · 总分至少72，接待至少三分之二 · 失败次日可再申请</small><button type="button" data-act="first-star-request" aria-pressed="${requested}">${requested?'已预约今晚 · 取消评鉴':'申请今晚评鉴'}</button></div>`;
}
function portalPanel(){
 if(!portalAvailable(game))return '';
 if(game.cb3Trial)return harborPassage(game);
 const cloud=activeWorld(game)==='cloud',selection=game.portalSelection||{},roles=['helper','waiter','helper2'].filter(role=>game.crew?.[role]?.hired);
 const types=['WOK','POT',...(game.kitchen?.grillOwned?['GRILL']:[])];
 return `<section class="v12-star-invite" aria-label="云港传送门"><strong>🌀 ${cloud?'返回边境食堂':'云港浮岛 · 第一扇传送门'}</strong><small>${cloud?'原食堂的真实营业可积累航运委托；当前有 '+(game.ferryCredits||0)+' 张。':'当地伙伴阿岚将值守新店。原店员工继续留守，首次进入可带走一类厨具经验。'}</small>${!cloud&&!game.worlds?.cloud?`<div class="portal-picks"><small>厨具经验：${types.map(type=>`<button data-act="portal-tool:${type}" aria-pressed="${(selection.tool||types.find(t=>game.kitchen.mastery[t]>1)||'WOK')===type}">${cookName(type)} Lv.${game.kitchen.mastery[type]}</button>`).join('')}</small></div>`:''}<button data-act="portal-travel">${cloud?'返回原食堂':'进入云港浮岛'}</button></section>`;
}
function managedFreightPanel(){
 if(inHarbor(game)||activeWorld(game)!=='cloud')return '';
 const st=managedFreightStatus(game),pending=st.pending;
 const routes=Object.entries(MANAGED_FREIGHT_FOCUS).map(([id,pack])=>
  '<div class="v015-ferry-pack"><b>'+esc(pack.name)+(st.enabled&&st.focus===id?' ✓':'')+'</b>'+
  '<small>'+Object.entries(pack.items).map(([ing,n])=>esc(ING[ing].name)+'×'+n).join(' · ')+'</small>'+
  '<button data-act="managed-freight:'+id+'" '+(!st.canConfigure?'disabled':'')+'>'+(st.enabled&&st.focus===id?'当前航线':'选择并启用')+'</button></div>').join('');
 const freight=pending?'<div class="v015-ferry-pack"><strong>📦 第 '+pending.seq+' 批货已抵港</strong><small>'+
   Object.entries(pending.items).map(([id,n])=>esc(ING[id].name)+'×'+n).join('、')+
   ' · 合计 '+pending.total+' 份</small><button data-act="managed-freight-claim" '+(!st.canClaim?'disabled':'')+'>领入云港仓库</button></div>':
   '<small class="v015-ferry-locked">'+(!st.keeper?'请先回原食堂雇佣留守伙伴。':!st.enabled?'请选择一条航线开通托运。':
   st.days<MANAGED_FREIGHT_DAYS?'下一批还需 '+st.remainingDays+' 晚真实云港营业。':
   st.oldCoins<st.fee?'旧世界余额不足10金币，无法发车。':'船期已到，需原世界库存中有对应食材才会发车。')+'</small>';
 return '<section class="v015-ferry" aria-label="旧世界留守航运"><strong>⛵ 旧餐厅留守商船</strong>'+
 '<small>每完成两晚云港营业自动调拨一批，最多6份，且只积压一批。从旧世界真扣仓库食材与10金币运费，不会自动生成食材或收入。</small>'+
 '<small>旧店 '+(st.keeper?'有员工留守':'尚无员工')+' · 航期 '+st.days+'/'+MANAGED_FREIGHT_DAYS+
 ' · 旧店金币 '+st.oldCoins+' · '+(st.enabled?'已启用':'未启用')+'</small>'+
 '<div class="v015-ferry-packs">'+routes+'</div>'+
 (st.enabled?'<button data-act="managed-freight:off" '+(!st.canConfigure?'disabled':'')+'>暂停后续发车</button>':'')+freight+'</section>';
}

function z2c2Door(){return '<button type="button" class="v016-door z2c2-threshold" data-act="to-field" aria-label="走出食堂，整装出发">'+z2a2Icon('route')+'<span>整装出发</span><i aria-hidden="true">›</i></button>';}
function z2c2MapArt(region){
 const tree=(x,y,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-3 8H3V22H-3Z" fill="#846044"/><path d="M0 -23L-15 4H-8L-19 15H19L8 4H15Z" fill="#41634d" stroke="#314d41" stroke-width="1.2"/><path d="M0 -23L-15 4H0L-10 15H0Z" fill="#759267"/></g>';
 const rock=(x,y,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-22 12L-9 -19 4 -25 21 8 13 17H-14Z" fill="#a77e61" stroke="#7d5c4a" stroke-width="1.2"/><path d="M-9 -19L4 -25 1 9 -14 17 -22 12Z" fill="#d3ad80"/><path d="M1 9L21 8 13 17H-14Z" fill="#8d6652"/></g>';
 const isle=(x,y,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-43 0Q-35 20 0 40Q32 18 43 0Z" fill="#768b91" stroke="#556a7a"/><path d="M-43 0Q-36 -17 0 -19Q32 -18 43 0Q5 20 -43 0Z" fill="#afc49a" stroke="#748f79"/><path d="M-22 4Q-5 -8 25 -2" fill="none" stroke="#f3dba7" stroke-width="4" stroke-linecap="round"/></g>';
 const f=region==='forest',h=region==='spring',cloud=region==='cloud';
 const landscape=cloud?[isle(52,103,.95),isle(249,93,1.1),isle(160,185,1.05),isle(153,53,.6),'<path d="M0 60Q42 39 80 60T160 60T240 60T320 60M0 145Q42 124 80 145T160 145T240 145T320 145" fill="none" stroke="#eff0d9" stroke-width="8" opacity=".7"/>'].join(''):
 h?'<path d="M178 26Q287 2 320 58V166Q250 194 183 152Q148 98 178 26Z" fill="#ba8a65" stroke="#936e51"/><path d="M0 110Q58 66 129 110T205 189L0 216Z" fill="#b2ad7a"/><path d="M24 99Q42 72 76 80T118 103Q90 126 57 118T24 99ZM215 119Q246 102 275 118T288 143Q252 159 221 143Z" fill="#7faeae" stroke="#d8e6c3" stroke-width="5"/>'+[[214,57,.85],[264,77,1.1],[288,116,.7],[180,109,.65],[25,62,.7],[111,59,.9]].map(a=>rock(...a)).join('')+'<path d="M60 84q-12 -10 1 -20m22 19q11 -9 0 -20m165 52q-12 -13 1 -25" fill="none" stroke="#f5e9cf" stroke-width="3" stroke-linecap="round"/>':
 '<path d="M0 42Q67 10 136 55T230 32L320 51V160Q252 196 194 142T0 189Z" fill="#a8b47b" stroke="#8d9c6c"/><path d="M0 102Q92 61 170 111T320 83" fill="none" stroke="#679c9a" stroke-width="13"/><path d="M0 102Q92 61 170 111T320 83" fill="none" stroke="#bed1b2" stroke-width="7"/>'+[[21,56,1],[51,48,.8],[91,66,1.1],[132,54,.8],[236,44,.9],[273,53,1.15],[304,71,.8],[217,112,.8],[291,139,1],[25,147,.65],[122,133,.7]].map(a=>tree(...a)).join('')+'<g stroke="#7b8c5d" stroke-width="2" fill="none"><path d="M30 115L72 130M25 121L67 137M20 127L62 144"/></g><g fill="#ae7055" stroke="#f4ddb1"><path d="M230 129q13 -17 26 0Z"/><path d="M249 136q11 -15 22 0Z"/></g>';
 return '<svg class="z2c2-map-art" viewBox="0 0 320 240" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="z2c2-paper" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M0 4L13 1M2 13L9 9" stroke="#8c6848" stroke-opacity=".09" stroke-width=".6"/></pattern></defs><rect width="320" height="240" fill="'+(cloud?'#c4d8d5':'#e3cfa0')+'"/><rect x="7" y="7" width="306" height="226" rx="4" fill="none" stroke="#997b52" stroke-dasharray="2 4"/>'+landscape+'<rect width="320" height="240" fill="url(#z2c2-paper)"/><g fill="none" stroke-linecap="round"><path d="M160 217Q147 190 107 172T65 119" stroke="#f7e3b1" stroke-width="7"/><path d="M160 217Q147 190 107 172T65 119" stroke="#536f4a" stroke-width="2.6" stroke-dasharray="3 6"/><path d="M160 217Q176 190 221 164T254 115" stroke="#f7e3b1" stroke-width="7"/><path d="M160 217Q176 190 221 164T254 115" stroke="#a85b45" stroke-width="2.6" stroke-dasharray="3 6"/></g><g transform="translate(160 211)"><path d="M-12 4V-7H12V4Z" fill="#e7c68b" stroke="#72513c"/><path d="M-16 -7L0 -19 16 -7Z" fill="#975b43" stroke="#72513c"/><path d="M-3 4V-4H3V4" fill="#69503a"/></g><g transform="translate(293 211)" stroke="#8e7350" fill="none"><circle r="11"/><path d="M0 -15V15M-15 0H15M0 -11L4 0 0 3 -4 0Z" fill="#8e7350"/></g></svg>';
}
function z2c2WeaponText(type,level){
 const names={WOK:['炒锅剑盾','贴身挥击 · 锅盖护身'],POT:['炖锅投弹','远程抛投 · 范围爆裂'],GRILL:['烤叉','长柄突刺 · 扇形喷焰'],STEAM:['云汽蒸笼','云汽脉冲 · 减速控场']};
 const stats={WOK:level>1?'挥击 0.62 秒 · 格挡 0.70 秒':'挥击 0.70 秒 · 格挡 0.45 秒',POT:level>1?'投弹 0.30 秒 · 爆炸半径 0.75 格':'投弹 0.38 秒 · 爆炸半径 0.65 格',GRILL:level>1?'前刺 0.72 秒 · 喷焰 3.0 格':'前刺 0.88 秒 · 喷焰 2.7 格',STEAM:level>1?'云汽脉冲 1.9 格 · 减速雾域 3.4 秒':'云汽脉冲 1.6 格 · 减速雾域 2.8 秒'};
 return {name:names[type]?.[0]||type,flavor:names[type]?.[1]||'',stats:stats[type]||''};
}
function ruinDestination(){
 if(!nf04d2DepartureActive())return '';
 if(canEnterHearthRuin(game))return 'survey';
 return !devMode&&cb3TrialMode&&chapterFinished(game)?'encore':'';
}
function clearUnavailableIngredients(){
 if(game.cb3Trial&&selectedIngredients.some(id=>!(game.inventory[id]>0)))selectedIngredients=[];
}
function leaveRuinPreview(){
 if(selectedRegion==='ruins'||t3RouteDraft==='ruins'){selectedRegion='forest';t3RouteDraft='';}
}
function departureRoutes(){
 if(inHarbor(game))return harborRoutes(game);
 if(selectedRegion==='ruins'){
  const mode=ruinDestination();
  if(mode==='survey')return [{id:'ruins',name:'林间古渡',subtitle:'对照食谱上的旧印，调查石门后的遗迹'}];
  if(mode==='encore')return [];
  leaveRuinPreview();
 }
 if(selectedRegion==='spring'&&!nfSpringUnlocked(game)){selectedRegion='forest';t3RouteDraft='';}return activeWorld(game)==='cloud'?[{id:'cloud_safe',name:'顺风采集',emoji:'☁️',subtitle:'云谷米、浮苔叶与酸铃果'},{id:'cloud_risk',name:'雷羽狩猎',emoji:'⚡',subtitle:'雷羽巢缘 · 高风险取得雷羽蛋'}]:selectedRegion==='forest'?ROUTES:[{id:'spring_safe',name:'采集路线',emoji:'♨',subtitle:'热泉水岸 · 土豆、洋葱和火椒优先'},{id:'spring_risk',name:'狩猎路线',emoji:'🌋',subtitle:nfBoarRescuePending(game)?'赤焰断坡 · 寻找小炭':'熔岩兽群 · 椒怪、蟹群与战斗战利品'}];}
function departureLowStock(){return [...new Set((game.menu||[]).flatMap(id=>RECIPES[id]?.ids||[]))].filter(id=>(game.inventory[id]||0)<6);}
function departureNotebook(){const routes=departureRoutes(),lowStock=departureLowStock();
 if(selectedRegion==='ruins')return `<section class="z2ed3-travel-details"><h3>森林遗迹 · 林间古渡</h3><div>
 ${ruinDestination()==='encore'?'<p>重温使用独立进度。沿用上次的重温记录，新的旅程能重新选择厨具。不会改变小馆的库存、星章或时间。</p>':
 '<p>石门藏在古渡尽头。出发前选好厨具，途中靠地图记录通路。</p><p>正式出发会用掉今天的探索机会。中途可以带着收获回店，下次从入口开始。</p><p>今天不去也没关系。你可以换个地方找食材，或跳过探索回小馆。</p>'}
 </div></section>`;
 const cloud=activeWorld(game)==='cloud',region=cloud?'cloud':selectedRegion==='spring'?'spring':'forest';
 const choices=fieldWeaponChoices(game),selected=selectedFieldWeaponType(game),w=choices.find(q=>q.type===selected)||choices[0];
 const info=w?z2c2WeaponText(w.type,w.level):null;

 return ` ${ldWeatherNote(game)}<section class="v013h-supply-hint z2c2-note" aria-label="经营备料提示"><div class="z2c2-note-pin"></div><div><b>今日备料便笺</b><span>${lowStock.length?'菜单库存偏低 · 先找这些食材':'库存相对充足，今天不妨寻找新味道。'}</span></div>${lowStock.length?`<div class="z2c2-note-food">${lowStock.map(id=>`<span>${ingredientIconHtml(id,22)} ${esc(ING[id].name)} <small>${game.inventory[id]||0}份</small></span>`).join('')}</div>`:''}</section> <section class="z2ed3-travel-details"><h3>路线与装备</h3><div>${routes.map(r=>`<p><b>${r.name}</b> · ${esc(r.subtitle)}${/risk/.test(r.id)&&!cloud?' · 第三段挑战'+bossHint(region).boss+'，预留背包格':''}</p>`).join('')}${info?`<p><b>${info.name}</b> · ${w.fitted?(['左','右','中'][w.slotIndex]||'')+'厨位装配':'背包备用'} · ${info.stats}</p><p>${esc(info.flavor||'')}</p>`:''}<p>${cloud?'三段航路，可随时返港。':'三段路，可随时回店。'}生态决定主要产物，不保证指定食材掉落。库存少于6份时标为偏低。</p></div></section>`;
}
function z2c2Departure(routes,lowStock){
 const cloud=activeWorld(game)==='cloud',region=cloud?'cloud':selectedRegion==='spring'?'spring':'forest';
 const mode=ruinDestination(),ruin=selectedRegion==='ruins'&&!!mode,repeat=ruin&&mode==='encore';
 const destination=ruin?'ruins':region;
 const regions=cloud?[['cloud','云港浮岛']]:[['forest','晨露森林']];
 if(mode)regions.push(['ruins','森林遗迹']);
 if(!cloud&&nfSpringUnlocked(game))regions.push(['spring','热泉峡谷']);
 const eco=departureEcologyZ2c4(region),supplies=eco.resources,enemyNames={"chicken":"鸡怪","boar":"铁角野牛","sporeling":"孢怪","steam_crab":"蒸汽蟹","pepper":"椒怪","gust_moth":"风蛾"};
 const choices=fieldWeaponChoices(game),selected=selectedFieldWeaponType(game),w=choices.find(q=>q.type===selected)||choices[0];
 const info=w?z2c2WeaponText(w.type,w.level):null;
 return `<div class="forest-scene route-scene z2c2-expedition"><div class="route-panel z2c2-scroll z2ed3-departure${nf04d2DepartureActive()?' nf04d2-departure':''}">

 <section class="z2c2-map" ${nf04d2DepartureActive()?`data-nf04d4-scene="1" data-hl-route="${ruin?'ruins':esc(t3RouteDraft)}" data-nf04d2-companion="${nfSelectedCompanion()||''}" data-nf04d2-weapon-count="${choices.length}" data-nf04d2-weapon="${w?.type||'WOK'}" data-nf04d2-level="${w?.level||1}"`:``} data-departure-region="${region}" data-ld-departure-weather="${ldWeatherProfile(game)?.id||''}" aria-label="食堂周边旅行示意地图${ldWeatherProfile(game)?' · '+esc(ldWeatherProfile(game).name):''}">
  ${z2c2MapArt(region)}${ldWeatherProfile(game)?`<span class="ld-departure-weather-fallback" aria-hidden="true">${pantryWeather(ldWeatherProfile(game))}${nf04d2DepartureActive()?' '+esc(ldWeatherProfile(game).name):''}</span>`:''}
  <div class="z2c2-map-regions${mode?' station-tabs':''}" role="group" aria-label="选择探索地区">${regions.map(([id,name])=>id==='ruins'?journeyPin(ruin):cloud?`<span class="z2c2-region current">${name}</span>`:`<button class="z2c2-region ${id===destination?'current':''}" data-region="${id}" aria-pressed="${id===destination}">${name}</button>`).join('')}</div>
  ${nf04d2DepartureActive()?`<div class="nf04d4-map-fallback" aria-label="当前出征队伍"><span>${nfPortraitMarkup('chef','主厨')}</span>${nfSelectedCompanion()?`<span>${nfPortraitMarkup(nfSelectedCompanion(),nfSelectedCompanion()==='boar'?'小炭':'阿火')}</span>`:''}</div>`:''}
  <div class="z2c4-ecology" aria-label="${ruin?'遗迹状态':'本地区可能遭遇'}">${ruin?`<span>${repeat?'通路已恢复':'公会调查许可 · 已取得'}</span>`:`<small>可能遭遇</small><span>${eco.enemies.map(id=>enemyNames[id]||id).join(' · ')}</span>`}</div>
 </section>
 ${ruin?`<div class="station-card" data-mode="${mode}">
 <div class="station-art">${z2a2Icon(repeat?'ledger':'route')}</div>
 <div class="station-copy"><b>林间古渡</b><span>${repeat?'第一章回顾 · 不占用今日探索':'遗迹调查 · 机关与守卫'}</span></div>
 ${repeat?'':`<button type="button" data-act="fin-atlas">线索</button>`}</div>`:`<div class="z2c4-routes" role="group" aria-label="选择当前地区路线">${routes.map((r,i)=>`<button class="z2c4-route-card ${/risk/.test(r.id)?'danger':'gather'}" data-route="${r.id}" ${formalCBChapter(game)?`aria-pressed="${t3RouteDraft===r.id}"`:``} aria-label="${esc(r.name)} · ${esc(r.subtitle)}"><div class="z2c4-route-head">${formalCBChapter(game)?hearthRoute(/risk/.test(r.id)):z2a2Icon(/risk/.test(r.id)?'wok':'route')}<b>${r.name}</b><i aria-hidden="true">${formalCBChapter(game)?(t3RouteDraft===r.id?'✓':'○'):'›'}</i></div><span class="z2c4-route-food" aria-label="常见食材与店内库存">${formalCBChapter(game)?'<span class="hl-stock-label">库存</span>':''}${supplies[i].map(id=>formalCBChapter(game)?`<span class="hl-provisions" aria-label="${esc(ING[id].name)} 库存 ${game.inventory[id]||0}" title="${esc(ING[id].name)} · 库存 ${game.inventory[id]||0}">${ingredientIconHtml(id,24)}<b ${game.inventory[id]>99?'data-large':''}>${game.inventory[id]||0}</b></span>`:ingredientIconHtml(id,20)).join('')}</span><small>${/risk/.test(r.id)?'敌人更多 · 战利品':'采集为主 · 仍有敌人'}</small></button>`).join('')}</div>`}
  ${repeat?'<section class="station-recap">可重新选择厨具，小馆的装备和库存照旧。</section>':nf04d2DepartureActive()?`<section class="nf04d4-loadout" aria-label="出发准备" ${nfDay1Cue(game,'departure')?`data-nf-day1="departure" title="${esc(nfDay1Cue(game,'departure'))}"`:''}><button type="button" class="nf04d2-summary" data-act="nf04d2-weapon" aria-label="更换厨具">${w?z2bCookIcon(w.type):''}<span><b>${esc(info?.name||'厨具')}</b><small>${nfDay1Cue(game,'departure')?'按路线选锅':'厨具'} Lv.${w?.level||1}</small></span></button><button type="button" class="nf04d2-summary" data-act="bento" aria-label="便当">${z2a2Icon('bento')}<span><b>${game.bento?.day===game.cycle+'-'+game.day?'便当 ✓':'便当'}</b><small>${game.bento?.day===game.cycle+'-'+game.day?'已准备':'准备便当'}</small></span></button>${nf04d2Options('party').length?`<button type="button" class="nf04d2-summary" data-act="nf04d2-party" aria-label="配置伙伴">${nfSelectedCompanion()?nfPortraitMarkup(nfSelectedCompanion(),nfSelectedCompanion()==='boar'?'小炭':'阿火'):z2a2Icon('route')}<span><b>${nfSelectedCompanion()==='boar'?'小炭同行':nfSelectedCompanion()==='raccoon'?'阿火同行':'选择伙伴'}</b><small>同行伙伴</small></span></button>`:''}</section>`:` <section class="z2c2-rack z2c4-loadout" aria-label="上路厨具"><div class="z2c4-loadout-head"><b>旅厨装备角</b><small${nfDay1Cue(game,'departure')?' data-nf-day1="departure"':''}>${esc(nfDay1Cue(game,'departure')||'点选换装')}</small></div><div class="z2c4-loadout-body"><div class="z2c4-hero" aria-label="当前主角装备预览"><div class="z2c4-hero-fallback z2ed3-room-fallback">${w?z2bCookIcon(w.type):''}<small>${info?.name||''} Lv.${w?.level||1}</small></div></div><div class="z2c2-tools z2c4-tool-list">${choices.map(q=>`<button data-weapon="${q.type}" data-weapon-level="${q.level}" class="z2c2-tool ${q.type===selected?'chosen':''}" aria-pressed="${q.type===selected}" aria-label="${z2c2WeaponText(q.type,q.level).name} Lv${q.level}">${z2bCookIcon(q.type)}<span>${z2c2WeaponText(q.type,q.level).name}<small>Lv.${q.level}</small></span><i aria-hidden="true">${q.type===selected?'✓':'›'}</i></button>`).join('')}</div></div></section>

 ${(nfFieldCompanionAvailable(game)||nfFieldCompanionAvailable(game,'boar'))?`<section class="nf-travel-party" aria-label="同行伙伴"><div class="nf-travel-heading"><b>同行伙伴</b><small>${nfSelectedCompanion()?'1 / 1':'0 / 1'}</small></div>${nfFieldCompanionAvailable(game)?`<button type="button" class="nf-travel-card" data-act="nf-companion-toggle" aria-pressed="${game.nfCompanionDraft==='raccoon'}"><span class="nf-travel-portrait">${nfPortraitMarkup('raccoon','阿火')}</span><span class="nf-travel-copy"><b>阿火</b><small>近战协助 · 主动接敌</small><small>晚上照常值守</small></span><i>${game.nfCompanionDraft==='raccoon'?'✓':'＋'}</i></button>`:''}${nfFieldCompanionAvailable(game,'boar')?`<button type="button" class="nf-travel-card" data-act="nf-companion-boar" aria-pressed="${nfSelectedCompanion()==='boar'}"><span class="nf-travel-portrait">${nfPortraitMarkup('boar','小炭')}</span><span class="nf-travel-copy"><b>小炭</b><small>烤叉突刺 · 稍远接敌</small><small>晚上照常值守</small></span><i>${nfSelectedCompanion()==='boar'?'✓':'＋'}</i></button>`:''}<button type="button" class="nf-travel-solo" data-act="nf-companion-solo" aria-pressed="${!nfSelectedCompanion()}">${!nfSelectedCompanion()?'✓':'○'} 单独出发</button></section>`:''}`}
 </div></div>`;
}

function ui2Tool(act,glyph,label,primary=false,disabled=false){return '<button type="button" class="ui2-tool '+(primary?'ui2-gold':'')+'" data-act="'+act+'" '+(disabled?'disabled':'')+' aria-label="'+esc(label)+'">'+z2a2Icon(glyph)+'<span>'+esc(label)+'</span></button>'}
function ui2Spot(act,glyph,label,at){const top=act==='to-field'&&formalCBChapter(game)?'min('+at.y*100+'%, calc(100% - 120px))':at.y*100+'%';return '<button type="button" class="ui2-spot" data-act="'+act+'" data-ui2-anchor="'+at.x+','+at.y+'" style="left:'+at.x*100+'%;top:'+top+'" aria-label="'+esc(label)+'">' +z2a2Icon(glyph)+'</button>'}
function ui2Room(mode,spots,tools,primary='',hint=''){return ['<div class="ui2-room-mode" data-room-mode="'+mode+'">'+restaurantView(false)+'<div class="ui2-hotspots">'+spots+'</div></div>','<div class="ui2-room-dock">'+tools+primary+'</div>'+ (hint?'<div class="ui2-hint" role="status">'+esc(performance.now()<flashUntil?message:hint)+'</div>':'')]}
// Use an illustrated bust only for a known identity. Keep anonymous guests
// and the alternate world on their own canvases.
function rosterBust(kind,name){
 if(!formalCBChapter(game)||!nfPortraitAsset(kind,name))return '';
 return '<span class="pantry-bust" aria-hidden="true">'+nfPortraitMarkup(kind,name)+'</span>';
}
function pantryWeather(p){
 return z2a2Icon(({clear:'sun',rain:'rain',breeze:'wind',mist:'forest'})[p.id]||'sun','pantry-weather');
}
// A recipe's clues sit after the whole collection. Keep selection and
// keyboard focus together, scrolling only the book, never the scene.
function revealBookEntry(selector,back=false){
 const page=app.querySelector('.sheet[data-sheet-kind="book"] .sheet-body');
 const target=page?.querySelector(selector);
 if(!target)return;
 const inset=back?Math.max(0,(page.clientHeight-target.offsetHeight)/2):8;
 const delta=target.getBoundingClientRect().top-page.getBoundingClientRect().top-inset;
 target.focus({preventScroll:true});
 page.scrollTop+=delta;
}
function ldWeatherNote(s,compact=false){
 const hint=esc(hearthStories()&&!ldWeatherActive(s)?'阳光刚晒到门口，林间的小路很好走。':ldWeatherHint(s));
 const p=ldWeatherProfile(s);if(!p)return '';
 return '<div class="ld-weather-note" data-ld-weather="'+p.id+'" style="margin:6px 0;padding:8px 10px;border:1px solid #957b51;border-radius:6px;background:#293e31;color:#f4e4be;font-size:12px;line-height:1.55"><strong style="color:#ffe2a4">'+pantryWeather(p)+' '+esc(p.name)+'</strong>'+ (compact?' · '+hint:'<p style="margin:3px 0 0;color:#f0e4c9">'+hint+'</p>'+(ldWeatherActive(s)?'<small>对应普通采集点最多 +1 份；当日上架的对应食材最多 +1 份（上限10）；普通客人的对应风味契合度 +8，评鉴不受影响。</small>':''))+'</div>';
}
function ldRequestNote(s,request=serviceDayPlan(s,{walkable:true}).dailyRequest,full=false){
 if(!request)return '';
 const name=request.kind==='flavor'?(request.tags||[]).join(' ＋ '):RECIPES[request.recipeId]?.name||'上次的料理',onMenu=s.menu?.some(id=>ldWishMatches(request,id,recipeCraftSnapshot(s,id)));
 if(s.cb3Trial&&activeWorld(s)==='hearth'){
  const tag='<section class="supper-mail" data-ld-request="'+esc(request.id)+'" data-story-stage="'+Number(request.storyStage||0)+'">';
  if(full)return tag+'<b>'+esc(request.title)+' · '+esc(request.name)+'</b><p>'+esc(request.letter)+'</p><small>惦记的滋味　'+esc(name)+'</small></section>';
  return tag+esc(request.name)+(onMenu?'惦记的「'+esc(name)+'」今晚有了。':'信里提到了「'+esc(name)+'」。')+'</section>';
 }
 return '<section class="ld-guest-letter" data-ld-request="'+esc(request.id)+'" aria-label="熟客来信" style="margin:8px 0;padding:9px 11px;border:1px solid #ad915d;border-radius:6px;background:#403d2c;color:#f7e8c7;font-size:12px;line-height:1.55"><strong style="color:#ffe2a4">✉ '+esc(request.title)+' · '+esc(request.name)+'</strong>'+(full?'<p style="margin:4px 0">'+esc(request.letter)+'</p>':'<br>')+'<b>'+(request.kind==='flavor'?'愿望：':'想再吃：')+esc(name)+'</b><small style="display:block">'+(onMenu?'已在菜单 · 留意食材与出餐':'未上架 · 可以调整菜单，也可照常营业')+' · 满意达到80即可完成</small>'+(request.wishVersion?'<small style="display:block;color:#ffdb91">'+(request.storyStage?'故事 '+request.storyStage+'/2 · 完成有回礼':'完成后可能收到回礼')+'</small>':'')+'</section>';
}
function ldMailboxSpot(s){
 const box=ldMailboxState(s);if(!box)return '';
 return '<button type="button" class="ld-mailbox ld-mailbox-object" data-act="ld-mailbox" data-ui2-anchor=".70,1.02" data-ld-mail-unread="'+(box.unread?'1':'0')+'" style="left:70%;top:86%" aria-label="'+(box.unread?'信箱 · 有未读来信':'信箱')+'"><span class="ld-mailbox-fallback" aria-hidden="true"><i></i></span>'+(box.unread?'<span class="ld-mailbox-envelope" aria-hidden="true">✉</span>':'<span class="ld-mailbox-fallback-halo" aria-hidden="true"></span>')+'</button>';
}
function ldNoticeboardSpot(s){
 const offer=ldLifeOffer(s),e=nfSceneLifeEvent(s,offer)?null:offer,unread=ldNoticeboardUnread(s);
 return '<button type="button" class="ld-noticeboard-object" data-act="ui2-forecast" data-ui2-anchor=".30,1.02" data-ld-notice-event="'+(e?'1':'0')+'" data-ld-notice-unread="'+(unread?'1':'0')+'" style="left:30%;top:86%" aria-label="'+(unread?'公告牌 · 门边捎话（未读）':e?'公告牌 · 街坊留了口信':'公告牌 · 门边捎话')+'"><span class="ld-noticeboard-fallback" aria-hidden="true"></span>'+((unread||!e)?'<span class="ld-noticeboard-fallback-halo" aria-hidden="true"></span>':'')+(unread?'<span class="ld-noticeboard-primary" aria-hidden="true"><span class="ld-noticeboard-title">门边捎话</span><span class="ld-noticeboard-bang">!</span></span>':e?'<span class="ld-noticeboard-marker" aria-hidden="true">!</span>':'')+'</button>';
}
function ldNoticeboardEvent(s){
 const e=ldMorningUI(s)&&ldLifeOffer(s);
 return e&&!nfSceneLifeEvent(s,e)?'<section class="ld-guest-letter" style="padding:10px;margin:8px 0;border:1px solid #ad915d;border-radius:7px"><h3>今日的小插曲</h3><button type="button" class="game-btn secondary wide" data-act="ld-life-open" data-ld-life-chip="'+esc(e.id)+'">'+esc(e.title)+' ›</button></section>':'';
}
function ldLifeChip(e){
 return '<button type="button" data-act="ld-life-open" data-ld-life-chip="'+esc(e.id)+'" aria-label="'+esc('日常小插曲：'+e.title)+'" style="position:absolute;z-index:12;top:8px;right:8px;max-width:62%;min-height:44px;padding:6px 10px;border:1px solid #d4b777;border-radius:8px;background:#403d2cf5;color:#fff0ce;box-shadow:0 2px 6px #2228;font-size:12px">✉ '+esc(e.title)+' <b>›</b></button>';
}
function ldGrowthOverview(s){
 const rows=ldRestaurantGrowth(s).filter(r=>!nfProgressive(s)||r.owned);if(!rows.length)return '';
 const cost=ldChapterCost(s),next=cost===7?'一星提升至 8':cost===8?'二星提升至 9':'第一世界容量已满';
 return '<section class="ld-guest-letter" data-ld-growth style="padding:10px;margin:8px 0;border:1px solid #ad915d;border-radius:7px;background:#403d2c;color:#f7e8c7"><strong>食堂成长 · 菜单容量 '+cost+(nfProgressive(s)?'</strong><div>':' / 9</strong><p>'+next+' · 无需购买</p><div>')+rows.map(r=>'<p data-ld-growth-item="'+esc(r.id)+'" style="margin:4px 0">'+(r.owned?'✓ ':'○ ')+esc(r.name)+' · '+(r.owned?'已陈列':esc(r.condition))+'</p>').join('')+'</div></section>';
}
function ldLifeChronicle(s){
 const items=s.ledger.filter(x=>x.type==='ld_life'&&x.life).slice(-5);
 return items.length?'<section class="ld-guest-letter" data-ld-life-history style="padding:9px;margin:8px 0;border:1px solid #ad915d;border-radius:7px;background:#403d2c;color:#f7e8c7"><strong>食堂日常纪事</strong>'+items.map(x=>'<p>第 '+x.life.day+' 天 · '+esc(x.life.title)+'<br><small>'+esc(x.life.detail)+'</small></p>').join('')+'</section>':'';
}
function ldEventReport(events,history=false){
 if(!Array.isArray(events))return '';
 return '<section class="ld-guest-letter" data-ld-event-log style="margin:8px 0;padding:9px 11px;border:1px solid #ad915d;border-radius:6px;background:#403d2c;color:#f7e8c7;font-size:12px;line-height:1.55"><strong style="color:#ffe2a4">'+(history?'食堂纪事 · 最近几晚':'今晚的小插曲')+'</strong>'+(events.length?events.map(e=>'<p style="margin:5px 0"><b>'+esc(e.title)+'</b><br>'+esc(e.choice)+' · '+esc(e.effect)+(e.cost?' · '+e.cost+' 金币':'')+'</p>').join(''):'<p>今晚平平安安，没有突发状况。</p>')+'</section>';
}
function ldRequestReport(r,inline=false){
 const q=r?.dailyRequest;if(!q)return '';
 const responses={not_seated:'人真多呀，下回我早点来。',not_served:'下回不赶时间，再来坐坐。',other_dish:'换道菜尝尝，也算个新鲜。',low_rating:'好像跟记忆里的滋味差了一点。'};
 const words=esc(q.status==='fulfilled'?q.thanks:responses[q.status]||'下次再见。');
 return '<div class="'+(inline?'supper-thanks':'ld-guest-letter supper-reply')+'" data-ld-request-result="'+esc(q.status)+'">'+
  (inline?'<p>'+esc(q.name)+'说：「'+words+'」</p>':'<strong>'+esc(q.name)+'的回音</strong><p>'+words+'</p>')+(q.status==='fulfilled'&&q.storyStage===2&&ldRestaurantGrowth(game).some(x=>x.id===q.guestId&&x.owned)?'<p style="color:#624525">获得熟客纪念物 · 已陈列在食堂</p>':'')+(q.gift?'<div data-ld-gift="'+esc(q.gift.ingredientId)+'" style="display:flex;align-items:center;gap:6px;margin-top:6px;color:#624525">'+ingredientIconHtml(q.gift.ingredientId)+'<b>收到回礼：'+esc(ING[q.gift.ingredientId]?.name||q.gift.ingredientId)+' ×'+q.gift.count+'</b><small>已入仓</small></div>':'')+'</div>';
}
// Use only recorded judgments and actual demand reasons from this service.
function chapterReview(r){
 if(!hearthStories())return '';
 const v=r.thirdRating,q=r.secondRating||r.rating;
 const lines=[];
 if(v){
  lines.push('<strong>万味会宴　·　'+v.recognized+' / 3 席认可</strong>');
  for(const seat of v.verdicts)lines.push('<div><b>'+esc(CUSTOMERS[seat.segment]?.name||seat.segment)+'</b><span>'+esc(RECIPES[seat.recipeId]?.name||'未上菜')+'</span><b>'+esc(seat.sat==null?'未完成':(seat.passed?'认可 ':'未认可 ')+seat.sat)+'</b></div>');
  lines.push('<small>'+(v.passed?'公会认可了小馆，明早留意评鉴师的消息。':v.served<6?'明晚再试，至少售出 6 单。':v.profit<0?'下一次会宴还需要做到收支平衡。':'下次让至少两席满意，备餐时先看各席口味。')+'</small>');
 }else if(q){
  const advice=q.passed?(r.rating?'扩至四桌，第 7 天起可约二星。':q.stage===1?'下一夜要卖出至少两种菜，注意出品工艺。':'明早可查看万味会宴三席的口味。'):
   ({coverage:'先备餐，减少等位和离席。',fit:'优先选贴合食客口味的菜。',satisfaction:'选对口味，提早备好热门菜。',craft:'换上更好的工艺。',teamwork:'让伙伴上岗协助送餐。',queueScore:'先给快离席的客人上菜。',earnings:'留意菜品成本和当晚工资。',diversity:'实际卖出至少两种不同的菜。'}[q.weakest]||'可在明晚再次申请。');
  lines.push('<strong>评鉴 '+q.score+' / '+q.target+' 分</strong><small>'+advice+'</small>');
 }
 const cold=Object.entries(r.demandAudit||{}).filter(([id,d])=>RECIPES[id]&&!d.chosen&&d.budget>=3&&d.budget>(d.fit||0)).sort((a,b)=>b[1].budget-a[1].budget)[0];
 if(cold)lines.push('<small>'+esc(RECIPES[cold[0]].name)+'无人点单，有 '+cold[1].budget+' 次超出预算。明天试试更平价的菜。</small>');
 return lines.length?'<div class="c1-review">'+lines.join('')+'</div>':'';
}
function supperPostcard(r){
 const m=r.street?.page,q=r.dailyRequest;
 const combine=m?.kind==='care'&&q?.status==='fulfilled'&&q.guestId===m.guest;
 return pledgeNote(r.street,null,art22dCraftThumb,combine?ldRequestReport(r,true):'')+(combine?'':ldRequestReport(r));
}
function judgedTonight(){return hearthStories()&&(firstChallenge(game)||firstStarRequested(game)||secondStarRequested(game)||thirdStarRequested(game));}
function hearthStories(){return game.cb3Trial&&activeWorld(game)==='hearth';}
function forecastPanel(){
 const plan=serviceDayPlan(game,{walkable:true}),stock=Object.values(game.inventory).reduce((sum,n)=>sum+n,0);
 if(hearthStories())return '<section class="supper-board ui2-summary"'+(nfDay1Cue(game,"forecast")?' data-nf-day1="forecast"':'')+'><h3>'+esc(firstChallenge(game)?'爆炎厨王踢馆':plan.pressure)+'</h3><p>预计 '+plan.count+' 位食客　·　库存 '+stock+' 份</p>'+boardLetter(game,plan,firstChallenge(game))+'</section>'+ldWeatherNote(game)+starInvite()+portalPanel();
 return '<div class="ui2-summary">'+z2a2Icon('target')+'<h3>'+esc(firstChallenge(game)?'爆炎厨王踢馆':plan.pressure)+'</h3><p>'+esc(plan.goal.label)+' · 预计 '+plan.count+' 位客人</p><p>仓库 '+stock+' 份食材</p>'+(nfDay1Cue(game,'forecast')?'<p data-nf-day1="forecast">主厨：'+esc(nfDay1Cue(game,'forecast'))+'</p>':'')+'</div>'+ldWeatherNote(game)+starInvite()+portalPanel();
}
function forecast(){
 // Preserve the pre-UI2 market migration on entering the morning room.
 ensureDailyMarket(game);
 // Initialize the existing kitchen defaults before the first morning snapshot.
 // Opening the departure preview must not be what changes the saved state.
 if(formalCBChapter(game))ensureKitchen(game);
 const g=dinerFloor(game),ready=game.bento?.day===game.cycle+'-'+game.day;
 if(ldMorningUI(game)){
  return ui2Room('morning',ldNoticeboardSpot(game)+ldMailboxSpot(game),t3Tool('stock','bag','采购')+t3Tool('book','ledger',nfNotebookLabel())+(nfCrewVisible(game)?t3Tool('crew','queue','伙伴'):'')+(!inHarbor(game)||game.cloudProgress.flags.wind?t3Tool('bento','bento',ready?'便当 ✓':'便当'):''),t3Tool('ui2-depart','route','出门整装','navigate',false,canEnterHearthRuin(game)?'遗迹已开放':'时间不变'));
  
 }
 if(formalCBChapter(game))return ui2Room('morning',ui2Spot('to-field','route','出门整装',g.entrance)+ui2Spot('ui2-forecast','target','今日预报',{x:g.centre.x,y:g.passFurniture.y})+ldMailboxSpot(game),t3Tool('stock','bag','采购')+t3Tool('book','ledger',nfNotebookLabel())+(nfCrewVisible(game)?t3Tool('crew','queue','伙伴'):'')+(!inHarbor(game)||game.cloudProgress.flags.wind?t3Tool('bento','bento',ready?'便当 ✓':'便当'):''),t3Tool('ui2-depart','route','出门整装','navigate',false,canEnterHearthRuin(game)?'遗迹已开放':'时间不变'),ldWeatherProfile(game)?ldWeatherProfile(game).icon+' '+ldWeatherProfile(game).name+' · '+(ldWeatherActive(game)?ldWeatherProfile(game).flavor+'受欢迎':'清晨自由准备'):'清晨 · 自由准备');
 return ui2Room('morning',ui2Spot('to-field','route','整装出发',g.entrance)+ui2Spot('ui2-forecast','target','今日预报',{x:g.centre.x,y:g.passFurniture.y}),ui2Tool('stock','bag','采购')+ui2Tool('book','ledger','图鉴')+ui2Tool('crew','queue','伙伴')+ui2Tool('bento','bento',ready?'便当 ✓':'便当'),ui2Tool('ui2-depart','route','出发',true),serviceDayPlan(game,{walkable:true}).pressure);
}
function bossHint(region){
 if(region==='cloud')return {boss:'风暴之王',name:ING.gale_core.name,qty:1,icon:ingredientIconHtml('gale_core',20)};
 const hot=region==='spring',ingredient=hot?'ember_pepper':'mushroom_heart',boss=hot?'熔壳椒王':'孢冠菇王';
 const first=!game.bossCleared?.[hot?'ember_king':'spore_king'];
 return {boss,name:ING[ingredient].name,qty:first?2:1,icon:ingredientIconHtml(ingredient,20)};
}
function harvestResult(f){
 if(!f?.settled||!f.winnings)return '';
 const entries=Object.entries(f.winnings).filter(([id,n])=>ING[id]&&n>0),total=entries.reduce((n,[,q])=>n+q,0);
 const loss=Object.entries(f.bag||{}).reduce((n,[id,q])=>n+Math.max(0,q-(f.winnings[id]||0)),0);
 if(f.ruin?.room===3&&f.reason==='faint'){
  const again=canRetryHearthGuardian(game);
  return `<section class="z2ed3-harvest"><div class="z2ed3-harvest-head">${z2a2Icon('wok')}<strong>${again?'火还没熄':'今天先回小馆'}</strong><span>守火陶兽　·　${again?'可以再战一次':game.encore35?'随时可重新出发':'明早可重新调查'}</span></div>
   <p class="sheet-lead">${f.ruin.version===35?'火纹亮起时斜着跑。听到炉鸣，先躲进右边的月灶水罩。等陶壳变蓝，去左边点火破壳。':'主厨：火线亮起就斜着跑，等火退了再靠近。听到炉鸣，走进绿圈，等热壳冷却。'}</p>
   <p class="sheet-lead">${f.ruin.retried?'食材已在首次回店时结算，再战没有额外损失。':!total&&!loss?'这趟没有损失食材，便当和祝福沿用上一战的状态。':total+' 份已带回，损失 '+loss+' 份。仓库里的食材都还在。'}</p>
   ${again?b('guardian-retry','满血再战 · 仅此一次','primary wide'):''}
   ${b('harvest-confirm',game.encore35?'结束重温':'回店 · 料理研发',again?'secondary wide':'primary wide')}</section>`;
 }
 const title=f.reason==='faint'?(inHarbor(game)?'遇险获救 · 已返港':'安全回到食堂'):f.reason==='completed'?'探索完成':total?'带着收获回店':'回到食堂';
 return `<section class="z2ed3-harvest"><div class="z2ed3-harvest-head">${z2a2Icon('bag')}<strong>${title}</strong><span>${total?total+' 份食材已入库':'这次背包是空的'}</span></div>${f.reason==='faint'?'<p class="z2ed3-loss">晕倒损失 '+loss+' 份本次收获，原仓库未受影响。</p>':''}<div class="z2ed3-harvest-items">${entries.length?entries.map(([id,q])=>'<div>'+ingredientIconHtml(id,42)+'<b>×'+q+'</b><small>'+esc(ING[id].name)+'</small></div>').join(''):'<p>靠近掉落的食材，看到背包数量变化再回店。</p>'}</div><p class="sheet-lead">${total?'收获已结算，无需再次领取。':'先用店里的存货做菜吧。'}</p>${nfDay1Cue(game,'harvest')?'<p class="sheet-lead" data-nf-day1="harvest">主厨：'+esc(nfDay1Cue(game,'harvest'))+'</p>':''}${b('harvest-confirm','继续 · 料理研发','primary wide')}</section>`;
}
function field(){
 const f=game.field;
 if(!f){
  const activeRoutes=departureRoutes();
  const lowStock=departureLowStock();
  if(inHarbor(game))return [harborChart(game,activeRoutes,t3RouteDraft,fieldWeaponChoices(game),selectedFieldWeaponType(game)),t3DepartureDock(activeRoutes)];
  if(formalCBChapter(game))return [z2c2Departure(activeRoutes,lowStock),t3DepartureDock(activeRoutes)];
  return [z2c2Departure(activeRoutes,lowStock),`<div class="action-row">${b('back-from-departure',z2a2Icon('home')+' 回食堂','secondary')}${b('departure-notebook',z2a2Icon('ledger')+' 笔记','secondary')}${b('bento',z2a2Icon('bento')+' 便当','secondary')}${b('skip-field',z2a2Icon('cook')+' 试菜','secondary')}</div>`];
 }
 if(f.segmentStatus==='choice'){
  if(f.ruin?.version===35)return journeyFork(f,game.encore35);
  if(f.ruin)return chapterFork(f,z2a2Icon);
  if(f.voyage&&inHarbor(game))return harborFork(game,fieldBagSlotsUsed(f),ingredientIconHtml,z2a2Icon);
  const boss=bossHint(f.region),slots=fieldBagSlotsUsed(f),full=slots>=f.capacity;
  return [`<div class="forest-scene v08-branch-scene z2ed3-branch-scene"><canvas id="forest-canvas" class="forest-canvas" aria-hidden="true"></canvas><div class="v08-branch-panel z2ed3-field-dialog" role="dialog" aria-modal="true" aria-label="探索路线选择"><div class="z2ed3-field-title">${z2a2Icon('route')} <b>旅途分岔</b></div><div class="z2ed3-field-body"><small>第 ${f.segmentIndex}/3 段探索完成</small><h2>${f.region==='cloud'?'继续穿过风道，还是返港？':'继续深入，还是回饭店？'}</h2>
  <p>背包 ${slots}/${f.capacity} 格 · 生命 ${f.hp}/3 · ${f.weapon?.type||'WOK'} Lv${f.weapon?.level||1}</p>
  ${f.dangerCommitment&&f.region!=='cloud'?`<div class="v082-boss-promise">⚔️ 第三段必遇 ${boss.boss} · ${boss.icon}${boss.name} ×${boss.qty}</div>`:''}
  <div class="v08-branch-cards">${f.choices.map(c=>`<button class="v08-branch-card" data-branch="${c.choiceId}">
  <strong>${z2a2Icon(c.danger?'wok':'route')} ${c.name}</strong><span>${c.description}</span>
  <small>${c.danger?`狩猎深入 · 最终挑战 ${boss.boss}，击败可拾取 ${boss.name}`:'🌱 采集为主 · 普通食材与奇遇'}</small>
  </button>`).join('')}</div>
  ${full?`<div class="v082-bag-warning">🎒 背包已满！Boss 奖励需要空格。可从背包丢弃一格材料。</div><button class="v082-manage-bag" data-act="field-bag">整理背包</button>`:`<p class="v082-bag-reminder">🎒 建议为后续稀有食材保留至少 1 格。</p>`}
  </div><footer class="z2ed3-field-actions"><button type="button" class="v08-home-choice" data-act="retreat">${z2a2Icon('home')} 带着收获回饭店</button></footer></div></div>`, ''];
 }
 const readyToFinish=f.nodes?.some(n=>n.key==='target'&&n.claimed)&&!(f.segmentIndex===3&&f.enemies?.some(e=>e.isBoss&&e.hp>0));
 const bag=Object.entries(f.bag).map(([id,n])=>`${ING[id].name}${n}`).join(' · ')||'空';
 const event=f.activeEvent&&f.nodes.find(n=>n.key===f.activeEvent);
 return [`<div class="forest-scene action-forest" ${event?`data-z2d3-event-key="field:${esc(event.key)}"`:''}><canvas id="forest-canvas" class="forest-canvas"></canvas>${f.ruin?.version===35?guardianMeter(f):''}<div class="floating-joystick" id="field-stick" aria-hidden="true"><div class="floating-joystick-knob" id="field-stick-knob"></div></div><div class="field-action-notice" id="field-action-notice" role="status" hidden></div>${f.nfRescue?.status==='trapped'?'<div class="field-action-notice nf09-rescue-goal" style="top:12px;bottom:auto;pointer-events:none;max-width:90%;white-space:normal" role="status">击败赤焰首领 · 救出被困旅厨（无需背包空间）</div>':''}${f.weapon?.type==='WOK'?`<div class="v082-shield-status" id="v082-shield-status" aria-label="锅盖被动防御状态">${z2a2Icon('shield')} <span id="z2a2-shield-value">${f.shieldCharge!==false?'就绪':'蓄能 '+Math.ceil(f.shieldCooldown||0)+'s'}</span></div>`:''}${f.bento?`<div class="v063-field-bento">${z2a2Icon('bento')} <span id="v063-bento-effect">${f.bento.used?"已触发":"待触发"}</span></div>`:""}<button data-act="skill" data-cookware="${f.weapon?.type||'WOK'}" class="field-skill" aria-describedby="skill-cooldown" aria-label="${f.weapon?.type==='GRILL'?'扇形火焰':f.weapon?.type==='POT'?'沸汤爆裂':f.weapon?.type==='STEAM'?'凝雾结界':'旋风斩'}"><span class="skill-glyph" aria-hidden="true">${z2a2Icon(({GRILL:'grill',WOK:'wok',STEAM:'steam',POT:'pot'})[f.weapon?.type]||'wok')}</span><span class="skill-caption">${f.weapon?.type==='GRILL'?'喷焰':f.weapon?.type==='POT'?'爆裂':f.weapon?.type==='STEAM'?'凝雾':'旋风'}</span><span class="skill-cooldown" id="skill-cooldown" hidden></span></button>${event?(event.offer?specialEncounterHtml(game,event):`<div class="field-event z2ed3-field-dialog" role="dialog" aria-modal="true" aria-label="野外遭遇"><strong>野外遭遇 · 流浪调味师</strong><p>你在野外遇见流浪调味师。本次机会只有一次，要交换还是继续赶路？</p><button data-event="trade">蘑菇 ×1 → 火椒 ×1（野外背包）</button><button data-event="forage">深入调查：损失生命，争取两份材料</button><button data-event="leave">绕开，保留现有收获</button></div>`):''}</div>`,
 f.ruin?.version===35?journeyDock(f,readyToFinish):`<div class="action-field-dock field-compact-dock">${f.ruin&&!readyToFinish?chapterIndicator(f):f.hearthStep&&!f.voyage&&!readyToFinish?hearthCompass(f):''}<span class="field-touch-tip" aria-label="按住场景拖动移动">${z2a2Icon('move')} 移动</span>${readyToFinish?(formalCBChapter(game)?t3Tool('finish-segment','next',f.ruin?.defeated?'查看炉心':f.segmentIndex===3?'结束探索':'下一站',f.segmentIndex===3?'advance':'core'):b('finish-segment',z2a2Icon('next')+' '+(f.segmentIndex===3?'结束探索':'下一站'),'primary')):''}${f.ruin?.defeated?'':(formalCBChapter(game)?t3Tool('retreat','home','回店','alternate',false,f.hearthStep?hearthPackHint(f):''):b('retreat',z2a2Icon('home')+' 回店','secondary'))} </div>`]
}

function forestBackdrop(){return `<div class="forest-cloud c1">🌲</div><div class="forest-cloud c2">🌲</div><div class="forest-cloud c3">🍄</div><div class="forest-cloud c4">🌿</div><div class="forest-cloud c5">🦬</div>`}
function cloudBackdrop(){return `<div class="forest-cloud c1">☁️</div><div class="forest-cloud c2">🪁</div><div class="forest-cloud c3">☁️</div><div class="forest-cloud c4">⚡</div><div class="forest-cloud c5">🪽</div>`}

function cb3CraftDetails(v,hero=false,menuArt=false,activeCraft=null){
 const c=activeCraft||v.legacySnapshot,recipe=RECIPES[v.recipeId],tier=TIERS[v.rarity],name=esc(recipe?.name||'料理');
 return '<article class="cb3-craft-card cb3-tier-'+v.rarity+(hero?' r43-hero':'')+'" style="--craft-color:'+COLORS[v.rarity]+'"><div class="cb3-card-ribbon"><b>'+tier+'</b>'+(menuArt==='active'?'<span class="art22c-listed">已上架</span>':'')+'<span class="cb3-cost" aria-label="Cost '+v.rarity+'，占 '+v.rarity+' 点菜单容量">'+v.rarity+'</span></div><div class="cb3-card-art">'+(hero?'<div class="v063-receipt-head"><span>'+(dishQualityMarkup(v)||esc(recipe?.emoji||'🍲'))+'</span></div>'+(game.lastCook?.firstDiscovery?'<small class="r43-discovery">✦ 首次发现</small>':''):dishQualityMarkup(v)||z2bDishArt(v.ingredientIds,recipe?.station||'WOK'))+'</div><strong class="cb3-card-name">'+name+'</strong><div class="cb3-card-stats'+(activeCraft?' r3-effective':'')+'">'+(hero?'<span aria-label="售价">'+z2a2Icon('coin')+' '+(c?c.price:v.basePrice)+' G</span><span aria-label="制作时间">'+'◷ '+(c?c.baseTime+c.timeDelta:v.baseTime)+' s</span>':'<span aria-label="售价">'+z2a2Icon('coin')+' '+(c?c.price:v.basePrice)+'</span><span aria-label="制作时间">'+z2a2Icon('wait')+' '+Number((c?c.baseTime+c.timeDelta:v.baseTime).toFixed(2))+' 秒</span>')+'</div><small class="cb3-card-ingredients">'+(menuArt?esc(cookName(v.vessel||recipe?.station||'WOK'))+' · ':'')+v.ingredientIds.map(id=>esc(onlyName(id))).join(' · ')+'</small><div class="cb3-card-affixes">'+(v.affixes.length?v.affixes.map(x=>'<div><b>✦ '+esc(AFFIX[x.id].name)+'</b><small>'+esc(AFFIX[x.id].desc(x.value))+'</small></div>').join(''):'<small>基础工艺 · 无额外词条</small>')+'</div></article>';
}
function cb3Receipt(){
 const r=game.lastCook,v=r.cbCandidate,full=v&&!game.cbBuild.collection.some(x=>x.variantId===v.variantId)&&game.cbBuild.collection.filter(x=>x.recipeId===v.recipeId).length>=12;
 const title=v?(r.cbCollected?'已收入收藏':r.firstDiscovery?'首次发现！':'料理鉴定成功'):'研发失败';
 const current=v&&game.cbBuild.collection.find(x=>x.recipeId===v.recipeId&&formalCBChapter(game)?.deck.includes(x.variantId));
 const compare=current?'<details class="cb3-compare"><summary>对比当前上架工艺 · '+TIERS[current.rarity]+'</summary>'+cb3CraftDetails(current)+'</details>':'';
 return ['<div class="cb3-result-world'+(v?' r43-result':'')+'"><div class="cb3-result-room" aria-hidden="true"><div class="cb3-frozen-placeholder">'+z2bCookIcon(r.vessel||'WOK')+'</div></div><div class="cb3-result-shade"></div><section class="cb3-result-modal" role="dialog" aria-modal="true" aria-labelledby="cb3-result-title"><header><h2 id="cb3-result-title">'+title+'</h2>'+(v?'':'<small>原料已消耗</small>')+'</header><div class="cb3-result-body">'+(v?cb3CraftDetails(v,true):'<div class="cb3-fail-art">'+z2bCookIcon(r.vessel||'WOK')+'</div>')+'<p>'+esc(hearthReviewTip(r))+'</p>'+(nfDay1Cue(game,'receipt')?'<p data-nf-day1="receipt">主厨：'+esc(nfDay1Cue(game,'receipt'))+'</p>':'')+(full?'<p>该菜收藏已满；请先管理未锁定、未上架的工艺。</p>':'')+hearthCookReview(r)+compare+'<details><summary>火候记录</summary><p>'+r.doneness.map(d=>esc(onlyName(d.id))+' · '+esc(d.label)).join(' / ')+'</p></details></div><footer class="cb3-result-actions v063-receipt-dock">'+(v&&!r.cbCollected?b('cb3-collect','收藏并继续研发','primary wide',full):b('receipt-finish','继续研发','primary wide'))+'<div class="action-row">'+b('book','图鉴 / 收藏','secondary')+b('receipt-retry',v&&!r.cbCollected?'放弃本锅':'再试一道','secondary')+'</div>'+(r.cbCollected?b('receipt-menu','去上架','secondary'):'')+'</footer></section></div>',''];
}
function cb3BrowseCrafts(collection,vessel='all',tier='all'){
 return collection.filter(v=>(vessel==='all'||v.vessel===vessel)&&(tier==='all'||String(v.rarity)===tier)).sort((a,b)=>b.rarity-a.rarity||a.recipeId.localeCompare(b.recipeId)||a.variantId.localeCompare(b.variantId));
}
function cb3CraftStatus(v){
 const locked=game.cbBuild.lockedCrafts.includes(v.variantId),active=formalCBChapter(game)?.deck.includes(v.variantId);
 return '<div class="r44-craft-status" data-locked="'+locked+'" data-equipped="'+!!active+'">'+(active?'<span>已上架</span>':'')+(locked?'<span>已锁定</span>':'')+(!locked&&!active?'<span>收藏工艺</span>':'')+'</div>';
}
function cb3PickerFilters(collection){
 const vessels=['all',...['WOK','POT','GRILL','STEAM'].filter(t=>collection.some(v=>v.vessel===t))];
 const row=(items,kind,selected,label,caption)=>'<div class="r44-filter-row" role="group" aria-label="'+caption+'">'+items.map(t=>'<button type="button" data-act="cb3-picker-'+kind+':'+t+'" aria-pressed="'+(selected===t)+'">'+label(t)+'</button>').join('')+'</div>';
 const tiers=['1','2','3','4','5'].filter(t=>collection.some(v=>String(v.rarity)===t));
 const byVessel=vessels.length>2?row(vessels,'vessel',cb3PickerVessel,t=>t==='all'?'全部厨具':z2bCookIcon(t)+' '+cookName(t),'筛选厨具'):'';
 const byTier=tiers.length>1?row(['all',...tiers],'tier',cb3PickerTier,t=>t==='all'?'全部品质':TIERS[Number(t)],'筛选品质'):'';
 return byVessel||byTier?'<div class="r44-picker-filters">'+byVessel+byTier+'</div>':'';
}
function cb3AtlasPanel(){
 const cb=game.cbBuild,world=activeWorld(game);
 const fs=Object.values(CB_FORMULAS).filter(f=>f.world===world&&f.vessel===recipeType);
 const groups=Object.groupBy?Object.groupBy(fs,f=>f.recipeId):fs.reduce((o,f)=>((o[f.recipeId]??=[]).push(f),o),{});
 const known=id=>cb.discoveredRecipes.includes(id)||cb.collection.some(v=>v.recipeId===id),crafts=id=>cb3BrowseCrafts(cb.collection.filter(v=>v.recipeId===id)),entries=Object.entries(groups).sort((a,b)=>Number(known(b[0]))-Number(known(a[0]))),shown=entries.filter(([id])=>cb3AtlasTier==='all'||crafts(id).some(v=>String(v.rarity)===cb3AtlasTier));
 const selected=shown.find(([id])=>id===cb3AtlasSelected)||shown[0];if(selected)cb3AtlasSelected=selected[0];
 const tabs='<div class="v102-book-tabs cb3-atlas-tabs">'+['WOK','POT','GRILL','STEAM'].filter(v=>Object.values(CB_FORMULAS).some(f=>f.world===world&&f.vessel===v)).map(v=>'<button data-recipe-type="'+v+'" class="'+(v===recipeType?'active':'')+'">'+z2bCookIcon(v)+' '+cookName(v)+'</button>').join('')+'</div>';
 const filter='<div class="cb3-quality-filter" role="group" aria-label="品质筛选">'+['all','1','2','3','4','5'].map(t=>'<button type="button" data-act="cb3-filter:'+t+'" aria-pressed="'+(cb3AtlasTier===t)+'" style="--craft-color:'+(t==='all'?'#dbbd87':COLORS[Number(t)])+'">'+(t==='all'?'全部':TIERS[Number(t)])+'</button>').join('')+'</div>';
 const grid='<div class="cb3-atlas-grid" role="group" aria-label="料理图鉴">'+shown.map(([id,forms])=>{const vs=crafts(id),top=vs.reduce((n,v)=>Math.max(n,v.rarity),0),isKnown=known(id);return '<button type="button" data-act="cb3-atlas:'+encodeURIComponent(id)+'" aria-pressed="'+(selected?.[0]===id)+'" style="--craft-color:'+(COLORS[top]||'#ab9870')+'"><span class="cb3-atlas-art">'+(isKnown?(vs[0]?dishQualityMarkup(vs[0])||z2bDishArt(vs[0].ingredientIds,recipeType):esc(RECIPES[id]?.emoji||'🍲')):'<b aria-hidden="true">?</b>')+'</span><strong>'+esc(isKnown?RECIPES[id].name:'未发现')+'</strong><small>'+vs.length+' 工艺</small></button>'}).join('')+'</div>';
 let detail='<p>没有符合该品质的收藏。</p>';
 if(selected){const [id,forms]=selected,isKnown=known(id),vs=crafts(id).filter(v=>cb3AtlasTier==='all'||String(v.rarity)===cb3AtlasTier);detail='<section class="cb3-atlas-entry" tabindex="-1"><button class="pantry-return" data-act="atlas-grid" type="button">回到图鉴</button><h3>'+esc(isKnown?RECIPES[id].name:'未发现料理')+'</h3><div class="cb3-craft-grid">'+vs.map(v=>'<div>'+cb3CraftDetails(v)+cb3CraftStatus(v)+cb3StockBadge(v,premiumMenuActive(game)?game.premiumMenu:null)+(game.phase==='research'&&!game.cook?'<div class="action-row">'+b('cb3-lock:'+encodeURIComponent(v.variantId),cb.lockedCrafts.includes(v.variantId)?'解锁':'锁定','secondary')+b('cb3-remove:'+encodeURIComponent(v.variantId),'移除','secondary',cb.lockedCrafts.includes(v.variantId)||formalCBReference(game,v.variantId))+'</div>':'')+'</div>').join('')+'</div><details class="cb3-formula-list" '+(vs.length?'':'open')+'><summary>配方与线索 · '+forms.filter(f=>cb.discoveredFormulas.includes(f.formulaId)).length+'/'+forms.length+'</summary>'+forms.map((f,i)=>{const seen=cb.discoveredFormulas.includes(f.formulaId),ready=game.phase==='research'&&!game.cook&&!game.researchReceipt&&cookwareOwned(game,RECIPES[id])&&canUse(game,f.ingredientIds);return '<div class="cb3-formula">'+esc(seen?f.ingredientIds.map(onlyName).join(' + '):'线索 '+(i+1)+' · '+onlyName(f.ingredientIds[0])+' + ?')+b('cb3-formula:'+encodeURIComponent(f.formulaId),'载入配方','secondary',!ready||!seen)+'</div>'}).join('')+'</details></section>'}
 return tabs+'<p class="cb3-atlas-count" data-r44-progress="vessel">'+esc(cookName(recipeType))+' · 已发现 '+entries.filter(([id])=>known(id)).length+' / '+entries.length+' 道 · '+fs.filter(f=>cb.discoveredFormulas.includes(f.formulaId)).length+' / '+fs.length+' 种配方</p>'+filter+grid+detail;
}
function cb3StockCount(v,premium=null){
 const required={};for(const id of v.ingredientIds)required[id]=(required[id]||0)+1;
 const reserved=premium?.variantId===v.variantId?{}:premiumReserved(game);
 const raw=Object.keys(required).length?Math.max(0,Math.min(...Object.entries(required).map(([id,n])=>Math.floor(Math.max(0,(game.inventory[id]||0)-(reserved[id]||0))/n)))):0;
 return premium?.variantId===v.variantId?Math.min(raw,premium.limit):raw;
}
function cb3StockBadge(v,premium=null){
 const n=cb3StockCount(v,premium);
 return '<div class="r3-stock-count" data-servings="'+n+'" data-variant="'+esc(v.variantId)+'" data-stock-tone="'+(n===0?'empty':n<=2?'low':'ready')+'">'+z2a2Icon('bag')+'<span>'+(n===0?'库存不足':'库存可做')+'</span><b>'+n+' 份</b></div>';
}
function cb3Capacity(d,occupied){
 const units=d.variants.flatMap((v,i)=>v?Array.from({length:v.rarity},()=>({color:COLORS[v.rarity],slot:i+1})):[]);
 const cost=Array.from({length:Math.max(d.limit,d.used,1)},(_,i)=>{const u=units[i];return '<i class="'+(u?'filled':'')+'" style="--r31-unit:'+(u?.color||'#b8a27b')+'" aria-hidden="true">'+(u?u.slot:'')+'</i>'}).join('');
 const editable=overlay==='ui2-menu'&&game.phase==='menu'&&!premiumMenuActive(game);
 const slots=Array.from({length:d.slots},(_,i)=>{
  const v=d.variants[i],name=esc(RECIPES[v?.recipeId]?.name||'空位');
  const contents=(v?art22dCraftThumb(v.recipeId,v.variantId):z2a2Icon('plate'))+'<span class="'+(v?'filled':'vacant')+'"><b>'+(i+1)+'</b><span>'+name+'</span></span>';
  return editable?'<button type="button" data-supper-slot="'+i+'" aria-label="更换第 '+(i+1)+' 道 · '+name+'">'+contents+'</button>':'<div>'+contents+'</div>';
 }).join('');
 const remaining=d.limit-d.used;
 return '<div class="menu-title r3-menu-capacity r31-capacity" data-over="'+(remaining<0)+'">'+
  '<div class="r3-capacity" data-used="'+d.used+'" data-limit="'+d.limit+'"><span class="r31-cap-head"><strong>菜单容量 Cost</strong> <b>'+d.used+' / '+d.limit+'</b></span>'+
  '<div class="r3-cost-meter" style="--r31-limit:'+Math.max(d.limit,d.used,1)+'" aria-label="Cost '+d.used+'/'+d.limit+'">'+cost+'</div>'+
  '<small class="r31-cap-status">'+(remaining<0?'超出 '+(-remaining)+' 点':remaining===0?'已满':'余 '+remaining+' 点')+'</small></div>'+
  '<div class="r3-capacity" data-slots="'+occupied+'" data-slot-limit="'+d.slots+'"><div class="r3-slot-meter" style="--r31-slots:'+d.slots+'" aria-label="菜位 '+occupied+'/'+d.slots+'">'+slots+'</div></div></div>';
}
// Only a craft collected at this day's stove can be pinned. Nothing changes until a slot is chosen.
function hearthTonight(c){
 const last=game.lastCook;
 if(!ldSceneFirstRoom(game)||game.phase!=='menu'||!last?.cbCollected||!last.cbTxn?.startsWith('live-research-'+game.cycle+'-'+game.day+'-')||
   game.premiumMenu||Object.values(game.prep||{}).some(n=>n>0))return '';
 const fresh=game.cbBuild.collection.find(v=>v.variantId===last.cbCandidate?.variantId);
 if(!fresh||!chapterRecipeAvailable(game,fresh.recipeId)||c.deck.includes(fresh.variantId))return '';
 const choices=c.deck.map((id,slot)=>{
  const v=game.cbBuild.collection.find(v=>v.variantId===id),deck=[...c.deck];deck[slot]=fresh.variantId;
  const d=formalCBDeck(game,deck),valid=d.valid||(c.needsReview&&d.partialValid);
  const name=RECIPES[v?.recipeId]?.name||'空位';
  const reason=d.reasons.join(' · ')||'暂不能上架';
  return '<button type="button" data-act="cb3-pick:'+slot+':'+encodeURIComponent(fresh.variantId)+'" '+(valid?'':'disabled')+' aria-label="'+esc('用'+last.recipeName+'替下'+name)+'"><span>'+esc(name)+'</span><small>'+esc(valid?'换后 '+d.used+'/'+d.limit:reason)+'</small></button>';
 }).join('');
 const stock=cb3StockCount(fresh);
 const need=fresh.ingredientIds.filter(id=>!(game.inventory[id]>0)).map(onlyName);
 return '<details class="hl-supper"><summary>'+z2a2Icon('cook')+'<span><b>刚出锅 · '+esc(last.recipeName)+'</b><small>'+esc(cookName(fresh.vessel))+' · '+esc(stock?'可做 '+stock+' 份':need.length?'缺'+need.join('、'):'缺料')+'</small></span><strong>试卖</strong></summary><p>今晚用它替下哪道菜？</p><div>'+choices+'</div></details>';
}
function hearthSharedNote(d,premium){
 const shared=!premium&&ldSceneFirstRoom(game)&&hearthSharedStock(d.variants,game.inventory);
 return shared?shared.uses+' 道菜共用'+esc(onlyName(shared.id))+'，剩余原料合计最多再做 '+shared.limit+' 份。':'每道菜按现有库存独立估算，共享食材不可相加。';
}
function cb3MenuPanel(){
 const c=formalCBChapter(game),d=formalCBDeck(game,c.deck),premium=premiumMenuActive(game)?game.premiumMenu:null;
 return '<div class="ui2-menu-board">'+ldRequestNote(game)+hearthTonight(c)+cb3Capacity(d,c.deck.filter(Boolean).length)+'<p class="r3-menu-hint"'+(nfDay1Cue(game,'menu')?' data-nf-day1="menu"':'')+'>'+ (nfDay1Cue(game,'menu')?esc(nfDay1Cue(game,'menu'))+'。':'')+hearthSharedNote(d,premium)+'</p><div class="cb3-deck r3-active-deck">'+c.deck.map((id,i)=>{const v=game.cbBuild.collection.find(v=>v.variantId===id),craft=v&&c.crafts[v.recipeId];return '<button class="menu-line" data-edit-slot="'+i+'" '+(game.phase==='menu'&&!premium?'':'disabled')+'>'+ (v&&craft?(premium?.variantId===v.variantId?'<small>特供 · 限'+premium.limit+'份 · 占用本槽</small>':'')+cb3CraftDetails(v,false,'active',craft)+cb3StockBadge(v,premium)+(game.prep?.[v.recipeId]?'<small class="r3-effective">已备 '+game.prep[v.recipeId]+' 份</small>':''):'＋ 空菜位')+'</button>';}).join('')+'</div>'+(d.valid?'':'<p class="r3-menu-error">'+esc(d.reasons.join(' · '))+'</p>')+(c.needsReview&&game.phase==='menu'?b('cb3-resume-research','返回研发补齐菜单','secondary'):'')+(nfCanReturnToMenu(game)?'<p class="r3-menu-hint">'+(game.menu.some(id=>id!==premium?.recipeId&&recipeAvailableServings(game,id)>0)?'还没开始预制，可以返回菜单调整。':'常规菜当前缺料，可以返回菜单调整或研发。')+'</p>'+b('prep-back-to-menu','返回菜单调整','secondary'):'')+'<button class="v010-premium-entry" data-act="premium" '+(game.phase==='menu'?'':'disabled')+'><span>特供 · 占原菜位和容量</span><strong>'+(premium?esc(RECIPES[premium.recipeId].name)+' · 限'+premium.limit+'份':'未设置')+'</strong></button>'+(premium?'<p>先撤下特供模式，才能修改菜单。</p>':'')+'</div>';
}
function cb3PickPreview(c,slot,v){
 if(c.deck.includes(v.variantId)){
  const reason=c.deck[slot]===v.variantId?'当前菜位':'已在第 '+(c.deck.indexOf(v.variantId)+1)+' 道';
  return {v,reason,craft:null,enabled:false};
 }
 const deck=[...c.deck];deck[slot]=v.variantId;
 const d=formalCBDeck(game,deck),allowed=d.valid||(c.needsReview&&d.partialValid);
 const enabled=!!allowed;
 // Compile the hypothetical combination just as it will be posted. Solo and
 // star bonuses can change when the neighbours on the menu change.
 const craft=enabled?compileCBDeck(d.variants.filter(Boolean))[v.recipeId]:null;
 const reason=enabled?'换后容量 '+d.used+'/'+d.limit:d.reasons.join(' · ')||'暂不能上架';
 return {v,craft,reason,enabled};
}
function cb3DeckPicker(slot){
 const c=formalCBChapter(game),current=formalCBDeck(game,c.deck),collection=game.cbBuild.collection.filter(v=>chapterRecipeAvailable(game,v.recipeId)),shown=cb3BrowseCrafts(collection,cb3PickerVessel,cb3PickerTier);
 const options=shown.map(v=>cb3PickPreview(c,slot,v)).sort((a,b)=>Number(b.enabled)-Number(a.enabled));
 const available=options.filter(x=>x.enabled).length,old=current.variants[slot],craft=old&&c.crafts[old.recipeId];
 const reference=old&&craft?esc(RECIPES[old.recipeId].name)+' · '+craft.price+' 金币 · '+Number((craft.baseTime+craft.timeDelta).toFixed(2))+' 秒':'空菜位';
 const count=available?'可换 '+available+' 种 · 份数按单道估算':collection.every(v=>c.deck.includes(v.variantId))?'已学会的菜都上架了。研发新菜后再来换吧。':'当前没有可替换的菜，原因见菜牌。';
 return cb3Capacity(current,c.deck.filter(Boolean).length)+'<p class="r3-menu-hint">原菜　'+reference+'</p>'+cb3PickerFilters(collection)+
  (shown.length?'<p class="r44-picker-count">'+count+'</p>':'<p class="r44-empty">没有符合筛选的工艺。'+b('cb3-picker-reset','查看全部','secondary')+'</p>')+
  '<div class="cb3-deck r3-picker">'+options.map(({v,craft,reason,enabled})=>
   '<button class="menu-line" data-act="cb3-pick:'+slot+':'+encodeURIComponent(v.variantId)+'" '+(enabled?'':'disabled')+'>'+cb3CraftDetails(v,false,true,craft)+cb3CraftStatus(v)+cb3StockBadge(v)+'<small class="r3-effective">'+esc(reason)+'</small></button>'
  ).join('')+'</div>';
}

function researchReceipt(){
 if(formalCBChapter(game)&&game.lastCook?.cbVerdict)return cb3Receipt();
 const result=game.lastCook,ok=!!result?.sellable;
 const profile=RECIPE_PROFILES[result?.recipeId];
 const record=game.recipeVariants?.[result?.recipeId]?.find(v=>v.variantId===result?.variantId);
 const craft=ok?recipeCraftSnapshot(game,result.recipeId,record):null;
 const recipe=RECIPES[result?.recipeId];
 const review=reviewLiveCook(result);
 const guests=craft?Object.entries(craft.guestFitDelta).filter(([,n])=>n!==0).map(([id,n])=>`${CUSTOMERS[id]?.name||id} ${n>0?'+':''}${n}`).join(' · '):'';
 const crew=profile?.crewSpecific?.style===result.style?`${crewRoleName(game,profile.crewSpecific.role)}专项适配（受岗位及原有上限限制）`:'使用菜品原有员工餐风味收益';
 const lunch=bentoProfile(game,result.recipeId);
  const bento=lunch?`可制作「${esc(recipe?.name)}」探索便当${lunch.preferredStyle&&lunch.preferredStyle===result.style?' · 本工艺特别契合':''}；次日出发前制作`:'当前无专属探索便当';
 return [`<div class="v063-receipt ${ok?'pass':'failed'}">
    <div class="v063-receipt-head"><span>${ok?recipe?.emoji||'🍽️':'🍲'}</span>
      <div class="v063-receipt-kicker">${ok?'✨ 料理研发成功':'⚠ 本次研发失败'}</div>
      <h2>${esc(ok?result.recipeName:result.status)}</h2>
      <small>${ok?(result.firstDiscovery?'🎉 全新菜谱首次发现':result.newTechnique?'📖 新工艺已写入图鉴':'已有工艺再次尝试'):'本锅无法加入菜单或收藏'}</small>
    </div>
    <div class="v063-receipt-scroll">
      ${ok?`<div class="v063-receipt-tags"><b>${esc(result.styleLabel)}</b><span>${esc(result.secondaryTrait||'自然烹制')}</span><span>${esc(result.affinityLabel)}</span></div>
      <div class="v063-receipt-metrics"><div><small>完成品质</small><b>${result.quality}</b><small>${review.atReachableMax?'已达当前上限':'当前上限 '+review.maxQuality}</small></div><div><small>每单制作</small><b>${recipe.time+(craft?.timeDelta||0)}s</b><small>基础 ${recipe.time}s${craft.timeDelta?` · ${craft.timeDelta>0?'+':''}${craft.timeDelta}s`:' · 无变化'}</small></div><div class="v014-value-gain"><small>每份售价</small><b>${craft.price} 🪙</b><small>基础 ${recipe.price} · ${craft.price>recipe.price?`+${craft.price-recipe.price}`:craft.price<recipe.price?craft.price-recipe.price:'无变化'}</small></div></div>`:''}
      <details class="v014-craft-details"><summary>查看操作复盘与更多用途</summary><section><strong>🥘 操作复盘</strong><p>${result.ids.map(id=>ingredientIconHtml(id,20)+' '+esc(ING[id].name)).join(' + ')} · ${result.vessel==='GRILL'?'烤架':result.vessel==='WOK'?'炒锅':'深锅'} · ${result.duration.toFixed(1)} 秒</p>
       <small class="v103-recap-legend">● 绿：判定有效　◆ 黄：可优化　✕ 红：确实失误</small>
       <div class="v103-recap-steps">${review.steps.map(step=>`<div class="v103-recap-step ${step.grade}"><span class="v103-recap-dot" aria-hidden="true">${step.grade==='good'?'✓':step.grade==='bad'?'✕':'!'}</span><time>${step.time.toFixed(1)}s</time><div><strong>${esc(step.label)}</strong><small>${esc(step.detail)}</small></div></div>`).join('')}</div>
      </section>
      <section><strong>🌡 熟度与结果</strong><div class="v063-receipt-line">${result.doneness.map(d=>`<span>${ingredientIconHtml(d.id,20)} ${esc(d.label)}</span>`).join('')}</div>
        <p>${esc(result.reason)} · 食材估值 ${result.ingredientCost||0} 金币（已消耗真实库存）</p></section>
      ${ok?`<section><strong>📋 这次工艺的实际用途</strong>
        <p>🍽️ 营业：${guests?`客群匹配 ${esc(guests)}`:'采用菜谱的基础客群匹配'}；${craft.timeDelta!==0?`工序 ${craft.timeDelta>0?'+':''}${craft.timeDelta}s`:'不额外改变制作时间'}；${craft.price!==recipe.price?`价格由 ${recipe.price} 调整为 ${craft.price} 金币`:'保持菜谱原价'}。</p>
        <p>👩‍🍳 员工餐：${esc(crew)}。</p><p>🍱 探索：${esc(bento)}。</p>
        <small>工艺永久掌握，但每次做成实物仍需实际原料。</small></section>`:
        `<section class="v063-receipt-warning"><strong>为什么不能上架？</strong><p>${esc(result.reason)}。本锅原料已消耗；尝试晚一些起锅或调整下料顺序。</p></section>`}</details>
    </div>
 </div>`,
 `<div class="v063-receipt-dock"><div class="action-row">${b('receipt-retry','↶ 再试一道','secondary') }${b('receipt-finish','📖 回研发','primary wide')}</div>
    <div class="action-row">${ok?b('book',nfWanweiEnabled(game)?'查看料理手记':'查看工艺图鉴','secondary'):''}${b('receipt-menu','去经营上架 →','secondary')}</div></div>`]
}

function researchFeedback(){
 if(game.cook?.hearthSpoon)return hearthCookPanel(game.cook);
 const active=performance.now()<=flashUntil;
 return '<div class="r3-research-feedback" id="r3-research-feedback" role="status" data-active="'+active+'">'+esc(active?message:'留意食材熟度与火候')+'</div>';
}
function grillResearch(c){
 const p=grillCookPreview(game),placed=!!c.lane,threaded=c.skewer.length===c.ids.length;
 const state=p.items.some(x=>x.state==='焦糊')?'焦糊':p.items.length&&p.items.every(x=>x.state==='熟透')?'双面熟透':placed?'继续烤制':'等待入炉';
 const reel=c.skewer.map((id,i)=>`<span class="v014c-bead" style="--i:${i}">${ingredientIconHtml(id,30)}</span>`).join('');
 return [`<section class="v014c-grill-scene${c.cbTiming?' cb3-live-workbench':''}" aria-label="烤架研发">
  <header class="v014c-grill-head"><div><small>${c.cbTiming?'自动翻面 · ':'手工烤串 · '}${placed?'火候操作':threaded?'选择火位':'穿串中'}</small><strong>${placed?z2a2Icon('energy')+' '+({edge:'边火',middle:'均火',flame:'猛火'}[c.lane]):z2bCookIcon('GRILL')+' 亲手穿串'}</strong></div><b id="v014c-clock">${placed?c.elapsed.toFixed(1)+'s':'未入炉'}</b></header>
  ${researchFeedback()}
  <div class="v014c-hearth ${placed?'lit '+c.lane:''}" aria-label="烤炉">
   <div class="v014c-coals" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
   <div class="v014c-rail"><div class="v014c-skewer ${placed?'cooking':''} ${c.actions.some(a=>a.type==='turn')?'turned':''}"><i class="v014c-stick"></i>${reel||'<span class="v014c-empty">轻点食材，依次穿到烤叉上</span>'}<i class="v014c-handle"></i></div></div>
   <div class="v014c-brush ${c.actions.some(a=>a.type==='brush')?'brushed':''}" aria-hidden="true">🖌️</div>
  </div>
  <div class="v014c-gauges" id="v014c-gauges">${p.items.map(x=>`<div class="v014c-gauge" data-grill-id="${x.id}" data-heat-tone="${x.tone}"><span>${formalCBChapter(game)?researchFoodIcon(x.id,28):ingredientIconHtml(x.id,22)}</span><div><b>${ING[x.id].name}</b><small data-grill-state="${x.id}">${placed?x.state:'待烤'}</small></div><div class="v014c-faces"><i data-grill-front="${x.id}" style="--fill:${placed?x.frontProgress:0}%"></i><i data-grill-back="${x.id}" style="--fill:${placed?x.backProgress:0}%"></i></div></div>`).join('')}</div>
  <div class="v014c-status" id="v014c-status">${placed?state:threaded?'选一个火位，把烤串摆上炉台':`已穿 ${c.skewer.length}/${c.ids.length}`}</div>
  ${!placed?`<div class="v014c-tray">${c.ids.map(id=>`<button type="button" data-grill-thread="${id}" ${c.skewer.includes(id)?'disabled':''}><span>${formalCBChapter(game)?researchFoodIcon(id,32):ingredientIconHtml(id,27)}</span><b>${ING[id].name}</b><small>${c.skewer.includes(id)?'已穿串':'轻点穿串'}</small></button>`).join('')}</div>`:''}
 </section>`,!placed?`<div class="v014c-dock"><div class="v014c-lanes">${[['edge','边火','慢烤'],['middle','均火','平衡'],['flame','猛火','快烤']].map(([id,name,tag])=>`<button type="button" data-grill-lane="${id}" ${threaded?'':'disabled'}><strong>${name}</strong><small>${tag}</small></button>`).join('')}</div></div>`:
 `<div class="v014c-dock"><div class="action-row">${c.cbTiming?b('live-action:smoke',z2a2Icon('energy')+' 熏烤',c.actions.some(a=>a.type==='smoke')?'chosen':'secondary',c.actions.some(a=>a.type==='smoke')):b('live-action:turn',z2bCookIcon('GRILL')+' 翻面',c.actions.some(a=>a.type==='turn')?'chosen':'secondary',c.actions.some(a=>a.type==='turn'))}${b('live-action:brush',z2a2Icon(c.cbTiming?'tools':'cook')+' 刷料',c.actions.some(a=>a.type==='brush')?'chosen':'secondary',(!c.cbTiming&&!c.actions.some(a=>a.type==='turn'))||c.actions.some(a=>a.type==='brush'))}${b('live-finish',z2a2Icon('plate')+' 出炉','primary wide',c.elapsed<1.2)}</div></div>`];
}

function research(){const c=game.cook;
 if(!c&&game.researchReceipt&&game.lastCook?.events)return researchReceipt();
 if(c?.mode==='v014c-grill')return grillResearch(c);
 if(!c||c.mode==='v063-live'){
  if(c){
   const p=liveCookPreview(game),heat=liveHeatSummary(p.indicators),acts=(c.cbTiming?WORKSHOP_ACTIONS:LIVE_ACTIONS)[c.vessel],order=c.dropped.map(d=>d.id),icons=c.dropped.map(d=>`<span class="v063-food-icon" data-live-icon="${d.id}">${ingredientIconHtml(d.id,40)}</span>`).join('');
   return [`<div class="v063-live-scene${c.cbTiming?' cb3-live-workbench':''}">
     <div class="v063-live-head"><b>${z2bCookIcon(c.vessel)} ${cookName(c.vessel)} · ${c.hearthSpoon?.wind?'<span data-wind-meter>'+stoveWindText(c)+'</span>':c.vessel==='STEAM'?'封笼排汽':c.vessel==='GRILL'?'双面火候':'实时火候'}</b><span id="v063-clock">${p.elapsed.toFixed(1)}s / 19s</span></div>
     ${researchFeedback()}
     <div class="v063-live-pan ${c.vessel==='GRILL'?'grill':c.vessel==='POT'?'pot':''}" data-live-pan="true">
       <div class="v063-bowl">${c.vessel==='POT'?'<div class="v063-broth"></div>':''}</div>
       <div class="v063-pan-glow" aria-hidden="true"></div>
       <div class="v063-pan-ripple" aria-hidden="true"></div>
       <div class="v063-food-layer">${icons||'<span class="v063-pan-hint">轻点下方食材下锅</span>'}</div>
       <div class="v063-action-indicator" aria-live="off"></div>
       <div class="v063-steam">♨</div></div>
     <div class="v063-live-msg v103-heat-status" id="v103-heat-status" data-heat-tone="${heat.tone}"><span aria-hidden="true">${z2a2Icon('energy')}</span><b id="v103-heat-label">${heat.label}</b><small id="v103-heat-detail">${heat.details}</small></div>
     <div class="v063-live-tray">${c.ids.map(id=>{const d=p.indicators.find(x=>x.id===id);return `<button class="v063-drop ${d.dropped?'added':''}" data-live-drop="${id}" data-heat-tone="${d.tone}" ${d.dropped?'disabled':''}><span>${formalCBChapter(game)?researchFoodIcon(id,32):ingredientIconHtml(id,28)}</span><b>${ING[id].name}</b><small data-live-status="${id}">${d.state}</small>${c.vessel==='GRILL'?`<i class="v014b-sides">正面 ${d.frontProgress||0}% · 反面 ${d.backProgress||0}%</i>`:''}<i class="v103-heat-meter" aria-hidden="true"><i data-heat-fill="${id}" style="width:${d.progress}%"></i></i></button>`}).join('')}</div>
   </div>`,
   `<div class="v063-live-actions"><div class="action-row">${acts.map(a=>b('live-action:'+a.id,(c.cbTiming&&['flip','gentle'].includes(a.id)?z2a2Icon('tools'):c.cbTiming&&a.id==='vent'?z2a2Icon('wind'):z2bCookIcon(c.vessel))+' '+a.name,c.actions.some(x=>x.type===a.id)?'chosen':'secondary',!c.dropped.length||c.actions.some(x=>x.type===a.id)||c.vessel==='STEAM'&&(c.dropped.length<c.ids.length||!c.cbTiming&&a.id==='vent'&&!c.actions.some(x=>x.type==='seal'))||c.vessel==='GRILL'&&(c.dropped.length<c.ids.length||a.id==='brush'&&!c.actions.some(x=>x.type==='turn')))).join('')}${b('live-finish',z2a2Icon('plate')+' 起锅','primary wide',!c.dropped.length||c.elapsed<1.2)}</div></div>`];
  }
  const cb3=formalCBChapter(game),exact=cb3?resolveCBFormula(selectedIngredients,z2bMethod(),activeWorld(game)):null;
  if(cb3)return r42aPrep(exact);
  const candidate=cb3?exact?.recipeId:selectedIngredients.length>=2?liveRecipeId(selectedIngredients,selectedMethod==='steam'?'STEAM':selectedMethod==='grill'?'GRILL':selectedMethod==='stir'?'WOK':'POT'):null;
   const featured=candidate&&(activeWorld(game)!=='cloud'||chapterRecipeAvailable(game,candidate))?candidate:null;
  const r=featured?RECIPES[featured]:null;
  const last=game.lastCook&&game.lastCook.events?game.lastCook:null;
  return [`<div class="v063-setup z2b-workbench${cb3?' cb3-setup':''}">
     <div class="z2b-bench"><div class="z2b-bench-title"><span>研发工作台</span><small>${selectedIngredients.length}/3 食材</small></div><div class="z2b-bench-vessel${cb3?' r4-prep-scene':''}" aria-label="研发厨具">${z2bCookIcon(z2bMethod())}<span>${cookName(z2bMethod())}</span></div><div class="z2b-selected-tray" aria-label="已选食材">${z2bSelectedTray()}</div></div>
    <div class="v063-recipe-clue">${cb3?(exact?(game.cbBuild.discoveredRecipes.includes(exact.recipeId)?esc(RECIPES[exact.recipeId].name)+' · 精进工艺':'可能发现新料理或配方 · 完成烹饪后鉴定'):'当前组合尚无有效配方，调整材料') :r?`这道可能是 <strong>${esc(r.name)}</strong> · ${r.method==='steam'?'蒸笼':r.station==='GRILL'?'烤架':r.station==='WOK'?'炒锅':'深锅'}${game.recipes[featured]?`<small>已有版本 ${recipeCraftSnapshot(game,featured).price} 金币 · ${r.time+(recipeCraftSnapshot(game,featured).timeDelta||0)} 秒；起锅后看新工艺差异</small>`:'<small>第一次做成后才能上架</small>'}`:selectedMethod==='grill'?'烤架有十道精选搭配；选对食材，翻面让正反两面熟透。':activeWorld(game)==='cloud'?'云港需要本地食材搭配进口食材；原店旧菜不能在这里直接研发。':'换个食材组合，看看会做出什么菜。'}</div>
     <div class="v063-vessels z2b-vessels">${z2bVesselButtons()}</div>
     <div class="v063-label z2b-pantry-head">食材架 <small>轻点取用 · 已选 ${selectedIngredients.length}/3</small></div>
    <div class="v063-food-picker z2b-pantry">${ingredientChoices().map(([id,ing])=>`<button data-ingredient="${id}" class="${selectedIngredients.includes(id)?'picked':''}" aria-pressed="${selectedIngredients.includes(id)}" ${!game.inventory[id]&&!selectedIngredients.includes(id)?'disabled':''}><span>${ingredientIconHtml(id,24)}</span><b>${ing.name}</b><small>×${game.inventory[id]||0}</small></button>`).join('')}</div>
    ${last&&!cb3?`<details class="v063-last-result z2b-last-cook ${last.sellable?'ok':'fail'}"><summary>${last.sellable?'研发成功':'研发失败'}：${esc(last.recipeName||'料理')}</summary><small>${last.sellable?`${esc(last.styleLabel)} · ${esc(last.affinityLabel)} · 品质 ${last.quality}`:esc(last.reason)}${last.sellable?' · 已记入工艺图鉴':' · 原料已消耗，未收录'}</small></details>`:''}
  </div>`,`<div class="action-row">${b('start-research',z2a2Icon('cook')+' 开锅研发','primary wide',selectedIngredients.length<2||!canUse(game,selectedIngredients)||(cb3?!exact:activeWorld(game)==='cloud'&&!featured))}${b('book',z2a2Icon('ledger')+' '+nfNotebookLabel(),'secondary')}${b('to-menu','去上架 '+z2a2Icon('next'),'secondary')}</div>`];
 }
 
 if(c){const heat=previewHeat(c);const board=c.tiles.map((t,i)=>`<button class="wok-tile ${t?'filled':''} ${tileSelected===i?'active':''} ${t&&heat[i]>ING[t.id].hi?'too-hot':''}" data-tile="${i}">${t?`<span>${ingredientIconHtml(t.id,28)}</span><b>${t.heat}</b><small>→${heat[i]}</small>`:`<small>${[1,2,1,2,3,2,1,2,1][i]}</small>`}</button>`).join('');return [
 `<div class="wok-scene"><div class="wok-caption">🔥 ${c.method==='stir'?'爆炒':'焖煮'} · 第 ${Math.min(c.beats+1,3)} / 3 拍 · <b>${c.beats===3?'可以出锅':'拖动或点击换位'}</b></div><div class="wok-rim"><div class="wok-grid">${board}</div></div><div class="wok-ingredients">${c.tiles.filter(Boolean).map(t=>`<div>${ingredientIconHtml(t.id,28)} <strong>${t.heat}</strong><small>理想 ${ING[t.id].lo}–${ING[t.id].hi}</small></div>`).join('')}</div><div class="wok-explainer">${c.beats===3?'三拍完成！现在出锅看看发现了什么。':'每拍可换位或颠锅一次。火候累积，避免生熟不均与焦化。'}</div></div>`,
 `<div class="fire-modes">${[-1,0,1].map(v=>b(`flame:${v}`,v===-1?'小火':v===0?'标准':'猛火',c.flame===v?'chosen':'',c.beats===3)).join('')}</div><div class="action-row">${b('toss','↻ 颠锅','secondary',c.beats===3)}${c.beats===3?b('finish','🍽 起锅鉴定！','primary wide'):b('heat','🔥 加热一拍','primary wide')}</div>`];}
 const recipeCount=Object.keys(RECIPES).length;
 return [`<div class="research-scene"><div class="research-board"><div class="cauldron">🍳</div><div class="research-label">自由搭配食材，解锁新的料理</div><div class="ingredients-board">${Object.entries(ING).map(([id,ing])=>`<button class="ingredient-tile ${selectedIngredients.includes(id)?'picked':''}" data-ingredient="${id}" ${!game.inventory[id]&&!selectedIngredients.includes(id)?'disabled':''}><span>${ingredientIconHtml(id,24)}</span><strong>${ing.name}</strong><small>×${game.inventory[id]||0}</small></button>`).join('')}</div><div class="selected-caption">已下料：${selectedIngredients.map(id=>ingredientIconHtml(id,22)).join(' + ')} ${selectedIngredients.length}/3</div><div class="hint-glow">📖 已掌握 ${itemCount()}/${recipeCount} 道菜 · ${recipeCount-itemCount()} 道等待发现</div></div></div>`,
 `<div class="action-row method-pick">${b('method:stir','🔥 爆炒',selectedMethod==='stir'?'chosen':'secondary')}${b('method:stew','🍲 焖煮',selectedMethod==='stew'?'chosen':'secondary')}${b('book','📖 图鉴','secondary')}</div><div class="action-row">${b('start-research','开锅实验','primary wide',selectedIngredients.length<2||!canUse(game,selectedIngredients))}${b('to-menu','去上架 →','secondary')}</div>`]
}
function ui2MenuPanel(){if(formalCBChapter(game))return cb3MenuPanel();const syn=synergyFor(game.menu);const wok=game.menu.filter(id=>recipeCookware(RECIPES[id])==='WOK').length,pot=game.menu.filter(id=>recipeCookware(RECIPES[id])==='POT').length,steam=game.menu.filter(id=>recipeCookware(RECIPES[id])==='STEAM').length,grill=game.menu.filter(id=>recipeCookware(RECIPES[id])==='GRILL').length;
 return `<div class="ui2-menu-board"><div class="menu-title">${z2a2Icon('menu')} 今晚的三道菜 <small>${game.phase==='menu'?'轻点菜签更换':'菜单已确认'}</small></div><div class="ui2-menu-slots">${game.menu.map((id,i)=>{const r=RECIPES[id],craft=recipeCraftSnapshot(game,id),count=recipeAvailableServings(game,id);if(!r)return `<button class="menu-line" data-edit-slot="${i}" ${game.phase!=='menu'?'disabled':''}><span class="menu-num">0${i+1}</span><strong>＋ 选择本地料理</strong></button>`;return `<button class="menu-line" data-edit-slot="${i}" ${game.phase!=='menu'?'disabled':''} aria-label="替换第 ${i+1} 道菜：${esc(r?.name||'未选择')}，售价 ${craft?.price}，制作 ${r?.time+(craft?.timeDelta||0)} 秒，可做 ${count} 份"><span class="menu-num">0${i+1}</span>${z2bDishArt(craft?.ingredientIds||r.ids,recipeCookware(r))}<div><strong>${r?.name||'未选择'}</strong><span class="v014-menu-value"><b>${z2a2Icon('coin')} ${craft?.price}</b><em>${z2a2Icon('wait')} ${r?.time+(craft?.timeDelta||0)} 秒</em><i class="${count===0?'shortage':''}">可做 ${count} 份</i></span><small>${esc(activeRecipeVariant(game,id)?.styleLabel||'标准工艺')}</small></div><span class="menu-switch" aria-hidden="true">${z2a2Icon('next')}</span></button>`}).join('')}</div><div class="synergy-box">${z2a2Icon('rep')} ${syn?`主共鸣：${syn}`:'当前没有主共鸣'}</div><button type="button" class="v010-premium-entry" data-act="premium"><span>${z2a2Icon('star')} 隐藏菜</span><strong>${premiumMenuActive(game)?esc(RECIPES[game.premiumMenu.recipeId]?.name)+' · 限'+game.premiumMenu.limit+'份':'未设置 · 可选稀有料理'}</strong><span>›</span></button><details class="v014-menu-notes"><summary>客人口味与厨房安排</summary><p>${esc(today(game).hint)}</p><div class="menu-balance"><div>🍳 炒锅 <strong>${wok} 道</strong></div><div>🍲 炖锅 <strong>${pot} 道</strong></div>${steam?`<div>♨️ 蒸笼 <strong>${steam} 道</strong></div>`:''}${grill?`<div>🍢 烤架 <strong>${grill} 道</strong></div>`:''}</div><small>可做份数按单道菜计算；多道菜共用的食材不可相加。</small></details></div>`;}
function menu(){const g=dinerFloor(game);if(formalCBChapter(game))return ui2Room('menu',ui2Spot('ui2-menu','menu','今晚菜单',{x:inHarbor(game)?g.passFurniture.x:g.centre.x,y:g.passFurniture.y}),t3Tool('back-to-research','cook','回研发','navigate')+t3Tool('ui2-menu','menu','菜单')+t3Tool('book','ledger',nfNotebookLabel())+t3Tool('stock','bag','库存'),t3Tool('to-prep','next','开始备餐','advance',!canMenu(game),nfDay1Cue(game,'menu')?'确认三道菜':'黄昏备餐'),ldSceneFirstRoom(game)?'':'午间 · 自由研发与菜单配置');return ui2Room('menu',ui2Spot('ui2-menu','menu','今晚菜单',{x:g.centre.x,y:g.passFurniture.y}),ui2Tool('back-to-research','cook','回研发')+ui2Tool('ui2-menu','menu','菜单')+ui2Tool('book','ledger','图鉴')+ui2Tool('stock','bag','库存'),ui2Tool('to-prep','next','备餐',true,!canMenu(game)),'点击菜单槽更换料理');}
// The pre-opening stock check is deliberately small, unlike the full stock
// sheet. It forecasts a three-dish split of expected visitors, never a
// guaranteed number of orders or a forced purchase before opening.
// ART22D: exact active craft, not inferred standard recipe.
function art22dCraftThumb(id,variantId){
 const v=variantId&&game.cbBuild?.collection?.find(x=>x.variantId===variantId&&x.recipeId===id);
 return v?'<span class="art22d-thumb">'+dishQualityMarkup(v)+'</span>':'';
}
function art22dActiveDish(id){
 const chapter=formalCBChapter(game),snapshot=chapter?.crafts?.[id];
 return art22dCraftThumb(id,snapshot?.variantId)||z2bDishArt(recipeCraftSnapshot(game,id)?.ingredientIds||RECIPES[id].ids,recipeCookware(RECIPES[id]));
}
function prepShortage({id,short}){
 return `<span class="prep-shortage">${ingredientIconHtml(id,18)}${esc(onlyName(id))} 缺 ${short} 份</span>`;
}
function marketPrepSummary(f,goods){
 // Unlisted ingredients stay outside the four live offers. Sold-out items
 // remain on the shelf with their real shortfall and disabled controls.
 const absent=f.shortages.filter(x=>!goods[x.id]);
 const status=f.shortageCount?`还缺 ${f.shortageCount} 种`:'备货充足';
 return `<section class="market-prep" role="status">
  <strong>常规菜按 ${f.guestCount} 人均分估算 · ${status}</strong>
  ${absent.length?`<div class="prep-shortages"><b>未上架</b>${absent.map(prepShortage).join('')}</div>`:''}
 </section>`;
}
function marketFillCount(f,id,offer,coins){
 const n=f?.shortages.find(x=>x.id===id)?.short;
 // One transaction is capped at five. Buy 1 and buy 3 are always present.
 return [2,4,5].includes(n)&&offer?.stock>=n&&coins>=offer.price*n?n:0;
}
function marketPrepBadge(f,id){
 const item=f?.ingredients.find(x=>x.id===id);
 if(!item)return '';
 return `<em class="market-need" data-short="${item.short}">${item.short?`缺 ${item.short} 份`:'够用'}</em>`;
}
function prepTotal(){
 // Every successful prep transaction adds one portion, even above forecast.
 return Object.values(game.prep||{}).reduce((n,count)=>n+count,0);
}
function prepCommitment(){
 const editable=nfCanReturnToMenu(game);
 const label=editable?'首份锁定菜单':formalCBChapter(game)?'菜单已锁定':'按菜品备餐';
 const status=editable?'<button type="button" data-act="prep-back-to-menu">改菜单</button>':`<b>共备 ${prepTotal()} 份</b>`;
 return `<div class="prep-commitment"><span id="prep-cost">${label} · 每份扣食材</span>${status}</div>`;
}
function prepInventoryCheck(){
 const f=prepStockForecast(game),risky=f.shortageCount>0;
 const visible=f.shortages.slice(0,2);
 const summary=risky?`预计还缺 ${f.shortageCount} 种原料`:'预计备货充足';
 const total=prepTotal();
 const detail=`按 ${f.guestCount} 人均分估算`+(total?`<br>已预制 ${total} 份 · 预计用到 ${f.coveredByPrep} 份`:'');
 const action=risky&&f.purchasableCount===0?'查看':'采购';
 return `<section class="v095-stock-check ${risky?'v095-stock-risk':'v095-stock-good'}" aria-label="开业前库存估算">
 <div class="v095-stock-copy"><strong>${summary}</strong><small>${detail}</small>
 ${risky?`<div class="prep-shortages">${visible.map(prepShortage).join('')}</div>`:''}
 ${risky&&game.management?.judgeHold?'<small>压轴菜已留，其他桌可能缺料</small>':''}</div>
 <button type="button" data-act="stock" class="v095-stock-action" aria-label="查看库存与今日采购">${action} ›</button>
 </section>`;
}
function preOpenMarketing(){
 const campaign=selectedCampaign(game),m=ensureManagement(game),wage=Object.entries(ensureCrew(game)).reduce((n,[role,c])=>n+(c.hired&&c.onDuty?crewWage(role,c.level):0),0);
 return '<details class="v014-marketing"><summary>'+z2a2Icon('queue')+' 揽客 · '+esc(campaign.name)+' · '+(campaign.cost?campaign.cost+' 金币':'免费')+'</summary><section class="v12c-marketing" aria-label="今晚揽客计划"><div class="v12c-marketing-title"><b>选择今晚的揽客方式</b>'+(nfCrewVisible(game)?'<span>工资 '+wage+' · 欠薪 '+m.wageDebt+'</span>':'')+'</div><div class="v12c-campaigns">'+Object.values(CAMPAIGNS).filter(c=>!nfProgressive(game)||!c.stars||(game.chapterProgress?.stars||0)>=c.stars).map(c=>'<button type="button" data-act="promo:'+c.id+'" aria-pressed="'+(campaign.id===c.id)+'" class="'+(campaign.id===c.id?'selected':'')+'" '+(c.stars&&(activeWorld(game)==='cloud'?game.cloudProgress?.stars||0:game.chapterProgress?.stars||0)<c.stars?'disabled':'')+'><b>'+esc(c.name)+'</b><small>'+(c.cost?'🪙'+c.cost:'免费')+' · +'+c.guests.length+'客</small></button>').join('')+'</div><small class="v12c-marketing-note">'+esc(campaign.desc)+' · 开门时才扣费；真实成交后才有收入。</small></section></details>';
}
function prepLabel(id){
 // A long generated recipe name must not push the next tap off its dish.
 const name=RECIPES[id].name;
 return name.length<=6?name:`第 ${game.menu.indexOf(id)+1} 道菜`;
}
function prepHint(){
 const slow=nfPrepRecommendation(game);
 return slow?'慢菜先备 · '+esc(prepLabel(slow.id)):'点菜品备一份';
}
function cookoffNote(v){
 const plate=v?.judgePlate;
 if(!plate)return '';
 const order=v.orders.find(o=>o.id===plate.forOrder);
 const verdict=plate.taken?(order?.status==='served'?'已送到厨王桌上 · 满意 '+order.sat:v.done?'已出菜，没能送达':'已出菜'):v.done?'打烊时没用上':'已给厨王留一份';
 return '<div class="street-note"><b>压轴菜 · '+esc(RECIPES[plate.id].name)+'</b><small>'+verdict+'</small></div>';
}
function cookoffShelf(){
 if(!game.cb3Trial||!firstChallenge(game)||premiumMenuActive(game))return '';
 const plates=cookoffCandidates(game);
 const prompt=plates.length?'阿火：“给厨王留一份？我把这盘放到里面，别桌就得另点或等现做。”':'阿火：“厨王爱吃辣和爆香的菜。菜单上有的话，咱们就能提前留一份。”';
 return '<section class="judge-shelf"><b>压轴菜</b> '+prompt+plates.map(d=>'<button data-act="hold-dish:'+d.id+'" aria-pressed="'+d.selected+'" '+(d.ready?'':'disabled')+'>'+esc(RECIPES[d.id].name)+' · '+(d.selected?'已留 1 份，点此撤回':d.ready?'给厨王留一份':'请先预制')+'</button>').join('')+'</section>';
}
function refreshPrepPanel(id,made){
 const panel=overlay==='ui2-prep'&&app.querySelector('.kitchen-prep-card');
 if(!panel||!panel.querySelector('.prep-hint')){
  note(made?'备好一份餐点，稍后可直接上桌。':'食材不足，备餐失败。');return;
 }
 // Keep the live drawer, decoded images and scroll anchor connected on touch.
 const scroll=panel.closest('.sheet-body'),y=scroll?.scrollTop;
 for(const b of panel.querySelectorAll('button.prep-item[data-act]')){
  const rid=b.dataset.act.slice(5),n=game.prep[rid]||0;
  b.querySelector('small').textContent='已备 '+n;
  b.disabled=!canUse(game,recipeCraftSnapshot(game,rid).ingredientIds);
  b.querySelector('strong').textContent=b.disabled?(n?'不可加做':'缺料'):'＋1';
  if(made&&rid===id)b.dataset.prepared='true';
 }
 panel.querySelector('.prep-hint').textContent=made?prepLabel(id)+' · 已备 '+game.prep[id]+' 份':'食材不足';
 panel.querySelector('.prep-commitment').outerHTML=prepCommitment();
 panel.querySelector('.v095-stock-check').outerHTML=prepInventoryCheck();
 const shelf=panel.querySelector('.judge-shelf');if(shelf)shelf.outerHTML=cookoffShelf();
 if(scroll)scroll.scrollTop=y;
 save(game,gameSaveKey);
}
function ui2PrepPanel(){
 const k=ensureKitchen(game),preview=kitchenPreview(game);
 const order=kitchenDisplayOrder(k.slots),slotCards=order.map(i=>{const slot=k.slots[i];return `<div class="kitchen-config-slot" ${ui2PrepSlot>=0&&ui2PrepSlot!==i?'hidden':''}><div class="z2b-station-identity">${z2bCookIcon(slot.type)}<span><b>${['左厨位','右厨位','中厨位'][i]}</b><small>Lv.${slot.level}${slot.level===2?' · -2s':''}</small></span></div><div class="kitchen-choice">${['WOK','POT',...(k.steamerOwned?['STEAM']:[]),...(k.grillOwned?['GRILL']:[])].map(type=>`<button data-act="kitchen:${i}:${type}" class="${slot.type===type?'active':''}" aria-pressed="${slot.type===type}" aria-label="${['左厨位','右厨位','中厨位'][i]}：${cookName(type)}">${z2bCookIcon(type)}<small>${type==='STEAM'?'蒸笼':cookName(type)}</small></button>`).join('')}</div></div>`;}).join('');
 const dayPlan=serviceDayPlan(game,{walkable:true}),availableUpgrades=earnedPromotions();
 const pressure=preview.pressure.map(p=>`${cookName(p.type)} ${p.menu}菜 / ${p.capacity}位`).join('　');
 // Keep the selected control under the finger, even when refitting breaks coverage.
 const quickPrep=ui2PrepSlot<0,fee=kitchenRefitCost(game);
 const charge=fee?(fee>game.coins&&!kitchenHasMenuCoverage(game)?'金币不足 · 恢复菜单所需厨具可免单':'换锅每次 '+fee+' 金币'):'首次换锅免费 · 之后每次 12 金币';
 const stations=`<div class="kitchen-config-head" data-covered="${preview.valid}">${preview.valid?'厨具齐全':'缺少：'+preview.risk.map(t=>cookName(t)).join(' / ')}</div><p class="kitchen-refit">${charge}</p><div class="ui2-kitchen-slots">${order.map(i=>{const slot=k.slots[i];return `<button class="ui2-slot" data-act="ui2-prep:${i}" aria-pressed="${ui2PrepSlot===i}">${z2bCookIcon(slot.type)}<small>${['左厨位','右厨位','中厨位'][i]}</small><b>Lv.${slot.level}</b></button>`;}).join('')}<button class="ui2-slot" data-act="ui2-prep" aria-pressed="${ui2PrepSlot<0}">${z2a2Icon('cook')}<small>全部</small></button></div><div class="kitchen-config-slots">${slotCards}</div><p class="kitchen-pressure">${pressure}</p>`;
 const dishes=`<div class="prep-divider">开业前预制 <span class="prep-hint" role="status">${prepHint()}</span></div>${prepCommitment()}<div class="prep-items">${game.menu.filter(id=>!(formalCBChapter(game)&&premiumMenuActive(game)&&game.premiumMenu.recipeId===id)).map(id=>`<button class="prep-item" data-act="prep:${id}" aria-describedby="prep-cost" ${!canUse(game,recipeCraftSnapshot(game,id).ingredientIds)?'disabled':''}>${art22dActiveDish(id)}<div><b>${esc(RECIPES[id].name)}</b><small aria-live="polite">已备 ${game.prep[id]||0}</small></div><strong>${canUse(game,recipeCraftSnapshot(game,id).ingredientIds)?'＋1':game.prep[id]?'不可加做':'缺料'}</strong></button>`).join('')}</div>`;
 return `<div class="prep-card kitchen-prep-card"><h2>${z2a2Icon('cook')} 厨位与备餐</h2>${quickPrep?dishes+stations:stations+dishes}${cookoffShelf()}${nfCrewVisible(game)?`<button class="staff-open-prep ${availableUpgrades.length?'v12e-staff-ready':''}" data-act="crew">${z2a2Icon('queue')} 排班、工资与晋升 <span>${availableUpgrades.length?availableUpgrades.length+'人可晋升 ✦':Object.values(ensureCrew(game)).filter(x=>x.hired).length+(nfProgressive(game)?'':'/'+(inHarbor(game)?'4':k.thirdUnlocked?'3':'2'))+' 人 ›'}</span></button>`:''}${pledgeLink(game,judgedTonight())}<div class="service-day-brief"><b>${firstChallenge(game)?'爆炎厨王踢馆':dayPlan.pressure}${dayPlan.starred?' · ✦ 星章口碑热潮':''}</b><span>预计 ${dayPlan.count} 人${dayPlan.goal?' · '+dayPlan.goal.label:''}${dayPlan.starred?' · 高峰可能等位':''}</span></div>${ldRequestNote(game,dayPlan.dailyRequest)}${premiumMenuActive(game)?`<div class="v101-premium-summary" aria-label="今晚隐藏菜单">${formalCBChapter(game)?art22dActiveDish(game.premiumMenu.recipeId):'<span aria-hidden="true">✨</span>'}<div><strong>隐藏菜 · ${esc(RECIPES[game.premiumMenu.recipeId]?.name)}</strong><small>限量 ${game.premiumMenu.limit} 份 · 食材已预留</small></div></div>`:''}${starInvite()}${preOpenMarketing()}${prepInventoryCheck()}</div>`;}
function prep(){const g=dinerFloor(game),k=ensureKitchen(game),preview=kitchenPreview(game),slots=[g.stoveLeft,g.stoveRight,g.reservedStove];if(formalCBChapter(game))return ui2Room('prep',kitchenDisplayOrder(k.slots).map(i=>ui2Spot('ui2-prep:'+i,k.slots[i].type.toLowerCase(),['左厨位','右厨位','中厨位'][i],slots[i])).join(''),t3Tool('ui2-menu','menu','菜单')+t3Tool('stock','bag','库存')+(nfCrewVisible(game)?t3Tool('crew','queue','伙伴'):'')+t3Tool('ui2-prep','cook','备餐','core'),t3Tool('open','play','开始营业','advance',!preview.valid,nfDay1Cue(game,'prep')||'进入晚间 →'),preview.valid?(ldSceneFirstRoom(game)?'':'营业前准备 · 厨房就绪'):'营业前准备 · 请配置菜单需要的厨具');return ui2Room('prep',kitchenDisplayOrder(k.slots).map(i=>ui2Spot('ui2-prep:'+i,k.slots[i].type.toLowerCase(),['左厨位','右厨位','中厨位'][i],slots[i])).join(''),ui2Tool('ui2-menu','menu','菜单')+ui2Tool('stock','bag','库存')+ui2Tool('crew','queue','伙伴')+ui2Tool('ui2-prep','cook','备餐'),ui2Tool('open','play','开业',true,!preview.valid),preview.valid?'厨房就绪 · 点击开业':'先配置菜单需要的厨具');}
function serviceLegacy(){const v=game.service;if(!v)return ['<div class="empty">餐厅正在准备...</div>',b('open','开业','primary')];
 const served=v.orders.filter(o=>o.status==='served').length;
 const events=v.events.slice(-2).reverse().map(e=>e.type==='served'?`😋 ${RECIPES[e.recipeId]?.name} 获赞 ${e.sat}分`:e.type==='left'?'😟 客人久等离开':e.type==='guest_care'?'💛 招待了等待的客人':e.type==='started'?'🍳 后厨开始制作':'').filter(Boolean);
 const selected=v.orders.find(o=>o.id===selectedOrderId);
 const situation=serviceSupplyStatus(game),goal=hearthStories()?null:serviceGoalResult(v),reached=goal?.value??0;
 const remaining=Math.max(0,(goal?.target??0)-reached);
 const shortage=situation.shortages[0];
 const shortageText=shortage?`缺 ${shortage.missing.map(x=>`${ING[x.id].name}×${x.amount}`).join('、')} · ${RECIPES[shortage.recipeId]?.name} 等料`:
 situation.lastProblem?`缺料退单：${(situation.lastProblem.missing||[]).map(id=>ING[id]?.name||id).join('、')}`:'';
 const status=`第 ${Math.min(v.wave+1,3)}/3 波 · 营业 ${v.time}s · ${served}/${v.orders.length} 已送达`;
 const operationalHud=`<div class="service-operational-hud"><div class="service-demand-line"><b>${esc(v.scenario||'食堂营业')}</b><span>到店 ${situation.arrived}/${v.orders.length} · 待做 ${situation.queued} · 烹饪 ${situation.cooking}</span></div>${goal?`<div class="service-goal-progress ${goal?.success?'complete':''}"><span>🎯 ${esc(goal?.label||'经营目标')}</span><strong>${reached}/${goal?.target||1}${goal?.success?' ✓':''}</strong><i style="--fill:${Math.min(100,Math.round(100*reached/Math.max(1,goal?.target||1)))}%"></i></div>`:''}${shortageText?`<div class="service-stock-warning" role="status">⚠ ${esc(shortageText)}</div>`:goal&&v.goalCelebrated&&v.events.findLast(e=>e.type==='goal_reached'&&v.time-e.t<=4)?`<div class="service-goal-celebration">★ 今日任务完成！口碑奖励将在日报结算</div>`:''}</div>`;
 return [`<div class="scene-bg diner-bg service-scene">${restaurantView(true)}<div class="service-mini-hud"><strong>第 ${Math.min(v.wave+1,3)}/3 波</strong><span>${v.time}s</span><span>上菜 ${served}/${v.orders.length}</span>${v.paused?'<b class="paused-chip">暂停</b>':''}</div>${operationalHud}${v.breakAt&&currentServiceEvent(game)&&(servicePanel==='event'||v.ldEventActive)?`<div class="management-card"><strong>${currentServiceEvent(game).title}</strong><p>${currentServiceEvent(game).description}</p>${currentServiceEvent(game).choices.map(ch=>`<button data-choice="${ch.id}"><b>${ch.label}</b><small>${ch.detail}</small></button>`).join('')}</div>`:''}${v.breakAt&&servicePanel==='swap'?`<div class="management-card"><strong>换一道下一波招牌菜</strong><p>下一波到店客人才会按照新菜单点单，当前桌位不受影响。</p>${game.menu.map((id,i)=>`<div class="break-choice-line">${i+1}·${RECIPES[id].name} <select data-swap-slot="${i}">${formalCBChapter(game)?'<option value="">选择合法工艺</option>'+formalCBWaveOptions(game,i).map(c=>'<option value="'+esc(c.variantId)+'">'+esc(RECIPES[c.recipeId].name)+' · '+TIERS[c.rarity]+' · Cost '+c.rarity+'</option>').join(''):Object.keys(game.recipes).filter(r=>chapterRecipeAvailable(game,r)&&v.kitchenSnapshot.some(k=>k.type===recipeCookware(RECIPES[r]))).map(r=>`<option value="${r}" ${r===id?'selected':''}>${RECIPES[r].name}</option>`).join('')}</select><button data-apply-swap="${i}">替换</button></div>`).join('')}</div>`:''}${v.breakAt&&servicePanel==='prep'?`<div class="management-card"><strong>补一份应急餐点</strong><p>现在扣除食材；下一波同款订单可直接上桌，卖不完会计入报损。</p>${game.menu.map(id=>`<button data-breakprep="${id}" ${!canUse(game,recipeCraftSnapshot(game,id).ingredientIds)?'disabled':''}>${RECIPES[id].name} · 预制 1 份</button>`).join('')}</div>`:''}</div>`,
 v.done?`<div class="dock-head"><span>✅ 今晚营业结束</span></div><div class="action-row">${b('close','📊 查看经营反馈','primary wide')}</div>`:
 v.breakAt?`<div class="dock-head"><span>${v.ldEventActive?'营业突发事件 · 请选择应对方案':'第 '+v.breakAt+' 波结束 · 本波只能选一项应急决策'}</span></div><div class="break-toolbar">${b('show-management','经营事件','primary',v.breakUsed)}${b('show-swap','临时换菜','secondary',v.breakUsed)}${b('show-prep','备菜','secondary',v.breakUsed)}${b('resume-break','继续迎客 ▶','primary')}</div>`:
 `<div class="dock-head"><span>${selected&&['queued','cooking'].includes(selected.status)?`${CUSTOMERS[selected.segment].name} · ${RECIPES[selected.recipeId]?.name||'挑选菜品'} · 剩余 ${Math.max(0,selected.patience-(v.time-selected.arrival))}s` :v.walkable?'靠近厨位自动烹饪 · 出餐台自动取菜':'点餐桌查看订单 · 厨房自动制作'}</span><span>${v.walkable?'⚡ '+(v.hero?.energy??6)+' / '+(v.hero?.maxEnergy??6):'招待 '+(v.treatUsed?'已用':'1次')}</span></div><div class="action-row">${selected&&selected.status==='queued'?b(`priority:${selected.id}`,'↑ 优先出餐','secondary'):b('clear-table','选择客人','secondary')}${selected&&!v.walkable?b(`soothe:${selected.id}`,'💛 招待客人','secondary',v.treatUsed||game.coins<5):''}${b('toggle-service',v.paused?'▶ 继续营业':'Ⅱ 暂停','primary wide')}</div>`]
}
function service(){
 const v=game.service;if(!v?.walkable)return serviceLegacy();
 const waiting=v.orders.filter(o=>o.status==='waiting'&&o.arrival<=v.time).length;
 const complete=v.orders.filter(o=>o.status==='served').length;
 const total=v.orders.length,goal=hearthStories()?null:serviceGoalResult(v);
 const event=v.breakAt?currentServiceEvent(game):null;
 const choices=event?event.choices.map(ch=>{
  const costs={kitchen:6,assist:8,publicity:5};
  const cost=ch.cost??costs[ch.id]??0,disabled=game.coins<cost;
  return '<button class="v075-event-choice" data-choice="'+esc(ch.id)+'" '+(disabled?'disabled':'')+'><strong>'+esc(ch.label)+'</strong><small>'+esc(ch.detail)+(cost?' · '+z2a2Icon('coin')+cost:'')+'</small></button>'
 }).join(''):'';
 const modal=event?'<div class="v075-event-shade" role="dialog" aria-modal="true" aria-label="突发经营事件"><div class="v075-event-card" data-z2d3-event-key="service:'+v.breakAt+'"><div class="v075-event-kicker">'+z2a2Icon('energy')+' '+(v.ldEventActive?'营业突发事件':game.cb3Trial?'固定波次 · 第 '+v.breakAt+' 波':'第 '+v.breakAt+' 波事件')+'</div><h2>'+esc(event.title)+'</h2><p>'+esc(event.description)+'</p><div class="v075-event-options">'+choices+'</div><small>选择后将自动继续营业</small></div></div>':'';
 const paused=v.paused&&!v.breakAt&&!v.done?(hearthTeaPause(game)||'<div class="v075-pause-screen" role="dialog" aria-label="营业暂停"><strong>'+z2a2Icon('pause')+' 已暂停</strong><button data-act="toggle-service">'+z2a2Icon('play')+' 继续营业</button></div>'):'';
 const end=v.done?'<div class="v075-finish" role="dialog" aria-modal="true" aria-label="今日打烊"><h2>'+z2a2Icon('moon')+' 今日打烊</h2><p>成功上菜 <strong>'+complete+' / '+total+'</strong></p><button data-act="close">'+z2a2Icon('ledger')+' 查看经营日报</button></div>':'';
 const warn=serviceSupplyStatus(game);
 return [`<div class="scene-bg diner-bg service-scene v075-service">${restaurantView(true)}
  <div id="v075-notification" class="v075-notification" ${warn.shortages.length?'':'hidden'}>${z2a2Icon('warn')} 缺料 · 查账册</div>
  ${goal?'<div class="v075-goal z2a-goal-indicator" title="'+esc(goal.label)+'">'+z2a2Icon('target')+' <b id="v075-goal">'+(game.cb3Trial&&goal.success?'达标 ✓':goal.value+'/'+goal.target)+'</b></div>':''}
  <section class="r3-service-band" aria-label="营业操作带">
   <div class="r3-service-counts">${[['queued','cook','待做'],['cooking','wait','制作'],['pickup','plate','待取']].map(([status,icon,label])=>{
    const count=v.orders.filter(o=>o.status===status).length;
    return `<span${count?' data-busy':''}>${z2a2Icon(icon)} ${label} <b>${count}</b></span>`;
   }).join('')}${hearthTeaButton(game)}</div>
   <div class="r3-service-action"><div id="v4d-service-guide" class="v4d-service-guide"><span id="z2a2-guide-icon" data-kind="cook">${z2a2Icon('cook')}</span><b id="v4d-guide-title">营业进行中</b><small id="v4d-guide-detail">等待订单或出餐</small><i id="v4d-guide-progress" hidden></i></div></div>
   ${sceneNotice()}
  </section>
  <button id="diner-special" data-act="hero-special" class="diner-special r32-skill-float" type="button" data-skill-state="idle" disabled aria-label="主厨技能，当前不可用">${z2a2Icon('cook')}<span>主厨技能</span><small>待命</small></button>
  ${modal}${paused}${end}</div>`,''];
}
function supperOutcome(v){
 const missed=v.orders.filter(o=>o.status!=='served');
 const reasons=new Map();
 for(const o of missed){
  const reason=o.leftReason||o.rejectReason||'未上菜';
  const words={'等位超时':'等座太久','等待超时':'等菜太久','菜单不匹配':'没选到喜欢的菜'}[reason]||reason;
  reasons.set(words,(reasons.get(words)||0)+1);
 }
 return missed.length?'<div class="supper-loss">'+[...reasons].map(([k,n])=>esc(k)+' '+n+' 位').join('　·　')+'</div>':'';
}
function report(){const r=game.report;const lead=newRecipeLead(game);if(!r)return ['',''];return [`<div class="z2d2-report-layout"><section class="z2d2-report-stage" aria-label="打烊后的真实餐厅">${restaurantView(false)}<div class="z2b-prep-caption">${z2a2Icon('moon')} 今日打烊</div></section><section class="z2ed1-result" role="dialog" aria-modal="true" aria-label="今日营业结算"><div class="z2ed1-result-heading">${z2a2Icon('ledger')}<strong>收工结算</strong><small>${formalCBChapter(game)?t3WorkHour(game.phase,game)+' · ':''}第 ${r.absoluteDay||totalBusinessDay(game)} 天</small></div><div class="report-scene z2c10-ledger" aria-label="今日营业结算"><div class="z2c10-paper"><div class="z2c10-eyebrow">${z2a2Icon('moon')} 第 ${r.absoluteDay||totalBusinessDay(game)} 天 · 收工记录</div><h2 class="report-header">${r.secondRating?.passed&&r.secondRating.stage===2?'✦✦ 获得第二枚万味星章！':r.secondRating?.passed?'✦ 二星首夜通过！':r.secondRating?'✦ 二星评鉴未达标':r.rating?.passed?'✦ 获得万味星章！':r.rating?'✦ 评鉴结束，下次再试':r.won?z2a2Icon('star')+' 击败爆炎厨王！':r.challenge?z2a2Icon('energy')+' 爆炎厨王：挑战结束':'打烊啦，看看大家怎么说'}</h2><div class="report-stats"><div><small>${z2a2Icon('coin')} 今晚收入</small><b>${r.revenue}</b></div><div><small>经营利润</small><b class="${r.profit<0?'z2c10-loss':''}">${r.profit>0?'+':''}${r.profit}</b></div><div><small>${z2a2Icon('plate')} 成功上菜</small><b>${r.served}/${r.totalOrders??7}</b></div><div><small>${z2a2Icon('rep')} 平均满意</small><b>${r.sat}</b></div></div><div class="z2c10-outcome">${Number.isFinite(r.totalOrders)?`<span>未完成订单 ${Math.max(0,r.totalOrders-r.served)} 单</span>`:'' }${Number.isFinite(r.queue?.abandoned)?`<span>等位流失 ${r.queue.abandoned} 位</span>`:''}</div></div>${cookoffNote(game.service)}${supperPostcard(r)}${hearthTeaReport(game)}${hearthStories()&&!r.ldEvents?.length?'':ldEventReport(r.ldEvents)}${reportPromotionBanner()}${r.managedFreight?`<div class="v015-ferry"><strong>${z2a2Icon("route")} 旧店留守商船出发</strong><small>实际装运 ${r.managedFreight.total} 份边境食材，旧仓和运费已扣除。可在下一次云港采购中签收。</small></div>`:''}${r.salvage?.recovered?`<div class="v063-craft-report" aria-label="离席熟菜回收复盘"><strong>${z2a2Icon("carry")} 熟菜回收与再利用</strong><span>回收 ${r.salvage.recovered} 份 · 再次上桌 ${r.salvage.reused} 份 · 打烊丢弃 ${r.salvage.expired} 份</span><small>只回收已出锅且未送到客人的普通料理，沿用原材料成本；不能跨营业日保存。</small></div>`:''}${r.orderedByDish&&Object.keys(r.orderedByDish).length?`<div class="v063-craft-report"><strong>${z2a2Icon("menu")} 今日实际点单 / 售出</strong>${Object.entries(r.orderedByDish).sort((a,b)=>b[1]-a[1]).map(([id,n])=>`<div class="v063-craft-row"><b>${esc(RECIPES[id]?.name||id)}</b><small>点单 ${n} · 售出 ${r.byDish?.[id]?.count||0}${n>(r.byDish?.[id]?.count||0)?' · 留意缺料、等待或退单':''}</small></div>`).join('')}</div>`:''}${r.demandAudit&&Object.entries(r.demandAudit).some(([id,q])=>!q.chosen)?`<div class="v063-craft-report"><strong>今日未获点单的料理 · 实际选择记录</strong>${Object.entries(r.demandAudit).filter(([id,q])=>!q.chosen).map(([id,q])=>`<div class="v063-craft-row"><b>${esc(RECIPES[id]?.name||id)}</b><small>${Object.entries(q).map(([reason,n])=>({stock:'食材不足',budget:'预算影响适配',fit:'适配不足或非优先',alternative:'选了其他菜',special:'特殊规则',qualification:'未达隐藏菜单资格',limit:'限量已用完'}[reason]||reason)+' '+n+' 位').join(' · ')}</small></div>`).join('')}</div>`:''}${r.ferryEarned?`<div class="v015-ferry"><strong>${z2a2Icon("route")} 获得航运委托 ×1</strong><small>来自原食堂今天的真实上菜；可在云港每日接收一批边境食材，研发跨世界料理。</small></div>`:''}${ratingReceipt(r)}${secondRatingReceipt(r)}${r.finance?`<div class="v12c-finance"><strong>${z2a2Icon("coin")} 经营账本 · 真实收支</strong><span>营业收入 ${r.revenue} · 食材估值 ${r.cost} · 宣传 ${r.finance.marketingCost} · 工资 ${r.finance.wage}</span><span>其他营业支出 ${(r.eventExpense||0)+(r.hospitalityCost||0)} · 经营利润 <b>${r.profit}</b></span><span>本日现金净变动（含采购与投资）<b>${r.finance.cashChange>=0?'+':''}${r.finance.cashChange}</b></span><small>${CAMPAIGNS[r.finance.campaignId]?.name||'自然营业'}：新增 ${r.finance.promotionGuests} 客 · 到店 ${r.finance.marketingArrived||0} · 成交 ${r.finance.marketingServed||0} 单 · 销售 ${r.finance.marketingRevenue||0} 金币</small><small>已付工资 ${r.finance.paid} · 结算后欠薪 ${r.finance.debt}</small></div>`:''}${r.kitchen?`<div class="kitchen-report"><strong>厨房复盘</strong>${r.kitchen.slots.map((slot,i)=>`<span>${['左','右','中'][i]} ${cookName(slot.type)} Lv.${slot.level} · ${r.kitchen.stats?.[['WOK','POT','CENTER'][i]]?.count||0} 单 · 节约 ${r.kitchen.stats?.[['WOK','POT','CENTER'][i]]?.secondsSaved||0} 秒</span>`).join('')}</div>`:''}${r.byCraft&&Object.keys(r.byCraft).length?`<div class="v063-craft-report"><strong>${z2a2Icon("wok")} 本晚工艺表现（实际销售）</strong>${Object.values(r.byCraft).map(x=>`<div class="v063-craft-row art22d-report-row">${art22dCraftThumb(x.recipeId,x.variantId)}<div><b>${esc(RECIPES[x.recipeId]?.name||'料理')} · ${esc(x.styleLabel)}</b><small>售出 ${x.count} 份 · 评价 ${Math.round(x.totalSat/x.count)} · 实收 ${x.revenue} 金币${x.revenue!==x.baseRevenue? '（相比基础 '+(x.revenue-x.baseRevenue>0?'+':'')+(x.revenue-x.baseRevenue)+'）':''}</small></div></div>`).join('')}</div>` :''}${r.staff?.crew&&(r.staff.crew.helper.hired||r.staff.crew.waiter.hired||r.staff.crew.helper2?.hired)?`<div class="staff-report"><b>员工今日贡献</b>${r.staff.crew.helper.hired?`<span>帮厨：参与 ${r.staff.stats.helperOrders} 单 · 实省 ${r.staff.stats.helperSeconds} 秒</span>`:''}${r.staff.crew.helper2?.hired?`<span>${crewRoleName(game,'helper2')}：参与 ${r.staff.stats.helper2Orders||0} 单 · 实省 ${r.staff.stats.helper2Seconds||0} 秒</span>`:''}${r.staff.crew.waiter.hired?`<span>跑堂：照顾 ${r.staff.stats.waiterOrders} 桌 · 额外耐心 ${r.staff.stats.waiterBonus} 秒 · 延误挽回 ${r.staff.stats.waiterSaved} 单</span>`:''}<small>员工餐食材成本 ${r.staff.foodCost} 金币（计入利润）</small></div>`:''}${r.growth?`<div class="v12c-growth-report"><b>${z2a2Icon("star")} 员工成长</b>${Object.entries(r.growth.earned).map(([role,n])=>`<span>${crewRoleName(game,role)} · 工作经验 +${n} · Lv.${(game.crew?.[role]?.level||r.growth.after[role].level)}（累计 ${r.growth.after[role].xp}）</span>`).join('')}</div>`:''}${r.regularGuests?.length?`<div class="v010-regular-report">${z2a2Icon("queue")} 今天认识或再见了：${r.regularGuests.slice(0,3).map(g=>esc(g.name)+(g.happyMeals>=2?' · 熟客':'')).join('、')}</div>`:''}${r.premium?.recipeId?`<div class="v010-premium-report"><strong>${z2a2Icon("star")} 隐藏菜 · ${esc(RECIPES[r.premium.recipeId]?.name||'稀有料理')}</strong><span>限量 ${r.premium.limit} 份 · 接单 ${r.premium.ordered} · 完成 ${r.premium.sold} · 实收 ${r.premium.revenue} 金币</span></div>`:''}${hearthStories()?'':`<div class="daily-goal-result"><b>今日任务：${r.goal?.label||'完成营业'}</b><span>${r.goal?`${r.goal.value}/${r.goal.target} · ${r.goal.success?'达成！口碑 +2':'未达成，下次再试'}`:'常规营业'}</span></div>`}<div class="guest-verdict"><strong>${z2a2Icon("queue")} 今日食客点评</strong><p>${r.suggested}</p>${nfDay1Cue(game,'report')?'<p data-nf-day1="report">主厨：'+esc(nfDay1Cue(game,'report'))+'</p>':''}</div>${r.guestReviews?.length?`<div class="guest-feedback-list"><strong>真实食客回访</strong>${r.guestReviews.slice(0,3).map(x=>`<div class="review-line"><span>${RECIPES[x.recipeId]?.name||'今日料理'}</span><span>“${esc(x.text)}” · ${x.sat}分</span></div>`).join('')}</div>`:''}${r.choices?.length?`<div class="v04-choices"><small>店长今日决策</small>${r.choices.map(c=>`<span>${c.type==='menu_swap'?`临时换菜：${RECIPES[c.before].name} → ${RECIPES[c.after].name}`:`第${c.wave}波：${({sign:activeWorld(game)==='cloud'?'码头主食推荐':'辣味招牌',kitchen:'整理后厨',steady:'稳定营业',soup:activeWorld(game)==='cloud'?'云织清润推荐':'温和推荐',assist:'临时帮厨',publicity:'试吃宣传'})[c.choice]||c.choice}`}</span>`).join('')}</div>`:''}${r.challenge?`<div class="boss-mini">厨王赛得分 <b>${r.challenge.score}</b> / 对手 70　${r.won?z2a2Icon('star')+' 获得猛火掌控':'未达标，下轮仍可挑战'}</div>`:''}${r.queue?`<section class="v12e-queue-report" aria-label="门外真实等位"><strong>${z2a2Icon("home")} 门外等位与接待</strong><span>峰值 ${r.queue.peak} 位 · 等位后入店 ${r.queue.waited} 位 · 等位流失 ${r.queue.abandoned} 位</span><small>平均成功等位 ${r.queue.waited?Math.round(r.queue.waitSeconds/r.queue.waited):0} 秒 · 未入座 ${r.unseated} 位${r.queue.peak===0?' · 今晚没有形成排队':''}</small></section>`:''}<div class="v09-growth-report"><b>${z2a2Icon("home")} 经营成长 · 第 ${r.absoluteDay||totalBusinessDay(game)} 天</b><span>食堂 ${r.tableCount||2} 桌 / ${(r.tableCount||2)*2} 席 · 今日等位高峰 ${r.queuePeak||0} 人 · 未能入座 ${r.unseated||0} 人</span><span>累计营业额 ${game.history.reduce((n,x)=>n+x.revenue,0)} 金币 · 累计招待 ${game.history.reduce((n,x)=>n+x.served,0)} 人</span></div><div class="recipe-lead"><small>${z2a2Icon("ledger")} 顾客带来的研发灵感</small><strong>${lead?`“${lead.hint}”`:'目前的菜谱已经全部解锁！'}</strong>${lead?`<span>可尝试 ${lead.ingredients.map(id=>ingredientIconHtml(id,22)).join(' + ')}</span>`:''}</div></div><footer class="z2ed1-result-actions"><div class="action-row">${formalCBChapter(game)?t3Tool('details','ledger','详细账本')+t3Tool('to-upgrade','home','食堂成长','navigate',false,'时间不变'):b('details',z2a2Icon('ledger')+' 账本','secondary')+b('to-upgrade','继续 · 食堂成长 →','primary wide')}</div></footer></section></div>`, '']}
function secondRatingReceipt(r){
 const q=r?.secondRating;if(!q)return '';
 const first=q.stage===1;
 const detail=first?'接待 '+q.served+'/'+q.total+'（'+q.coverage+'%） · 等位流失 '+q.queueAbandoned+' · 经营利润 '+q.profit:
  '满意 '+q.satisfaction+' · 工艺 '+q.craft+' · 实际售出 '+q.diversity+' 道不同料理 · 团队协作 '+q.teamwork;
 const tip=q.passed?(first?'第一夜已通过，明天可申请第二夜。':'芽角鹿客将来访，田园品鉴已开放。'):
  ('下次改善：'+({coverage:'提前备料并及时出餐',queueScore:'减少等位顾客流失',earnings:'调整售价与实际成本',satisfaction:'改进菜品口味和等待体验',craft:'提升真实烹饪品质',diversity:'至少卖出两道不同菜',teamwork:'提高实际服务协作'}[q.weakest]||'优化本夜经营')+'；只需重试本夜。');
 return `<div class="v12-rating-result" aria-label="第二星评鉴结果"><strong>✦ 第${q.stage}/2夜 · ${q.passed?'通过':'未通过'} · ${q.score}/${q.target}分</strong><span>${detail}</span><small>${tip}</small></div>`;
}
function thirdRatingReceipt(r){
 const q=r?.thirdRating;if(!q)return '';
 return `<div class="v12-rating-result" aria-label="第三星万味会宴结果"><strong>${q.passed?(game.cb3Trial?'✦✦✦ 万味会宴通过 · 公会认可':'✦✦✦ 第三星获得 · 云港传送门开启'):'✦✦ 万味会宴未通过'}</strong><span>评鉴认可 ${q.recognized}/3 · 真实上菜 ${q.served}/6 · 经营利润 ${q.profit}</span>${q.verdicts.map(v=>`<small>${esc(CUSTOMERS[v.segment]?.name||v.segment)}：${esc(v.reason)}${v.sat===null?'':` · 满意 ${v.sat}`}${v.recipeId?` · ${esc(RECIPES[v.recipeId]?.name||v.recipeId)}`:''}</small>`).join('')}<small>${q.passed?(game.cb3Trial?'明早留意评鉴师带来的旧址线索。':'从明天的预告进入云港。'):'正常营业收入与经验已结算，明天可重试。'}</small></div>`;
}
function ratingReceipt(r){
 if(!r?.rating)return '';
 const q=r.rating;
 const focus={coverage:'让更多真实到店的客人吃上饭',satisfaction:'改善等待与口味满意',fit:'调整菜单以符合客人口味',craft:'研发或选用更好的料理工艺'}[q.weakest]||'查看营业明细';
 return `<div class="v12-rating-result"><strong>${q.passed?'✦ 获得第一枚万味星章':'✦ 首星试评未通过'} · ${q.score} 分</strong><span>实际接待 ${q.served}/${q.total}（${q.coverage}%） · 平均满意 ${q.satisfaction}</span><span>菜品匹配 ${q.fit} · 出品工艺 ${q.craft}</span><small>通过需总分至少 ${q.target}、接待至少三分之二。${q.passed?'新客将于下次营业来访，第四桌扩建已解锁。':'下次可改善：'+focus+'。明天可再次申请。'}</small></div>`;
}
function roomUpgradePanel(){
 const count=game.dining?.tableCount||2,stars=activeWorld(game)==='cloud'?(game.cloudProgress?.stars||0):ensureChapterProgress(game).stars;
 const cost=count===2?ROOM_EXPANSION_COST:FOURTH_TABLE_COST;
 const description=count>=4?'四张双人桌已经开放，八位客人可以真实入座。':
  count===3?(stars?'首枚星章已授予 · 可扩建右后侧第四桌':'获得第一枚万味星章后可解锁第四桌'):
  '解锁条件：营业至少3天 · 声望达到2';
 return `<div class="v09-room-upgrade"><strong>${z2a2Icon('home')} ${count} 桌 · ${tableCapacity(game)} 席</strong><span>${description}</span>${count<4?b('expand-room',count===2?'扩建第三桌 · '+cost+' 金币':'扩建第四桌 · '+cost+' 金币','primary wide',!roomExpansionAvailable(game)):''}</div>`;
}

function growthOffers(s){
 if(s.phase!=='upgrade')return [];
 const k=ensureKitchen(s),g=dinerFloor(s),count=s.dining?.tableCount||2,stars=activeWorld(s)==='cloud'?s.cloudProgress?.stars||0:s.chapterProgress?.stars||0,offers=[];
 const add=(id,group,title,icon,cost,at,detail)=>offers.push({id,group,title,icon,cost,at,detail,affordable:s.coins>=cost});
 if(count===2&&totalBusinessDay(s)>=3&&s.reputation>=2||count===3&&stars>=1){const at=dinerFloor({...s,dining:{tableCount:count+1}}).tables[count];add('expand-room','table','新增第'+(count+1)+'张餐桌','home',count===2?ROOM_EXPANSION_COST:FOURTH_TABLE_COST,at,'新增两个真实座位。')}
 if(!k.thirdUnlocked&&count>=4&&stars>=1&&nfBoarKnown(s)&&(!inHarbor(s)||s.cloudProgress.flags.helper2))add('third-kitchen-bundle','center',nfProgressive(s)?'建造中央厨位':'中央厨位与帮厨','cook',THIRD_KITCHEN_BUNDLE_COST,g.reservedStove,nfProgressive(s)?'第三炉建成，小炭可正式值守。':'新增真实第三炉及第二帮厨。');
 if(!inHarbor(s)&&k.thirdUnlocked&&stars>=2&&!k.grillOwned)add('buy-grill','center','购入双面烤架与烤叉','grill',GRILL_COST,g.reservedStove,'解锁烤制料理及探索武器。');
 if(activeWorld(s)==='cloud'&&(!inHarbor(s)||s.cloudProgress.flags.steam)&&s.cloudProgress?.explored&&!k.steamerOwned)add('buy-steamer','center','购入云汽蒸笼','steam',STEAMER_COST,g.reservedStove,'解锁云港蒸制料理与探索厨具。');
 for(const type of ['WOK','POT','GRILL','STEAM']){const cost=cookwareUpgradeCost(s,type);if(cost===null)continue;const i=k.slots.findIndex(x=>x.type===type),slot=i===0?'left':i===1?'right':'center',at=i===0?g.stoveLeft:i===1?g.stoveRight:g.reservedStove;add('upgrade-kitchen:'+type,slot,cookName(type)+' Lv.2',({WOK:'wok',POT:'pot',GRILL:'grill',STEAM:'steam'})[type],cost,at,'同类厨具全店永久强化，每单节约2秒，探索武器同步强化。')}
 const bag=bagUpgradePrice(s);if(bag!==null)add('upgrade-bag','bag','行囊扩容','bag',bag,null,'背包 '+(s.bagSlots||8)+' → '+Math.min(12,(s.bagSlots||8)+2)+' 格。');
 return offers;
}
function growthGroups(){const groups=new Map();for(const o of growthOffers(game)){if(!groups.has(o.group))groups.set(o.group,[]);groups.get(o.group).push(o)}return groups;}
function growthOfferWindow(group){const offers=growthGroups().get(group)||[];return offers.length?offers.map(o=>'<article class="z2ed1-growth-offer"><div class="z2ed1-offer-icon">'+z2a2Icon(o.icon)+'</div><div><strong>'+esc(o.title)+'</strong><p>'+esc(o.detail)+'</p><span>'+z2a2Icon('coin')+' '+o.cost+' 金币</span>'+(!o.affordable?'<small>金币不足，还差 '+(o.cost-game.coins)+'</small>':'')+'</div>'+(formalCBChapter(game)?t3Tool('growth-buy:'+o.id,'coin','确认购买','core',!o.affordable):b('growth-buy:'+o.id,'确认购买','primary',!o.affordable))+'</article>').join(''):'<p class="sheet-lead">当前没有可进行的升级。</p>';}
function growthOverview(){
 if(inHarbor(game))return '<div class="upgrade-card kitchen-upgrade-card"><p>候风亭 · '+game.dining.tableCount+' 桌 · '+game.kitchen.slots.length+' 灶 · '+game.cloudProgress.stars+' 星</p>'+b('port-office','查看港务簿和伙伴')+[...growthGroups().keys()].map(growthOfferWindow).join('')+'</div>';
 const k=ensureKitchen(game);
 if(nfProgressive(game))return `<div class="upgrade-card kitchen-upgrade-card"><h2>${z2a2Icon('home')} 食堂成长</h2>${ldGrowthOverview(game)}${ldLifeChronicle(game)}<div class="pantry-facilities">${[['home','餐桌',(game.dining?.tableCount||2)+' 张'],['queue','座位',tableCapacity(game)+' 位'],['cook','厨位',k.slots.length+' 个'],['bag','行囊',(game.bagSlots||8)+' 格']].map(([art,key,value])=>'<div>'+z2a2Icon(art)+'<span>'+key+'</span><b>'+value+'</b></div>').join('')}</div>${Object.entries(k.mastery).filter(([type,level])=>level>=2).map(([type,level])=>`<p>✓ ${cookName(type)} Lv.${level}</p>`).join('')}${k.grillOwned?'<p>✓ 已购入烤架'+(k.grillPurchasedDay===totalBusinessDay(game)&&k.mastery.GRILL<2?' · 下一游戏日可强化':'')+'</p>':''}${game.nfStory?.boarJoined&&!k.thirdUnlocked?'<p>小炭暂住小馆 · 等待中央厨位建成后正式上岗。</p>':nfBoarRescuePending(game)?'<p>主线 · 前往热泉峡谷赤焰断坡，寻找小炭。</p>':''}${[...growthGroups()].map(([group])=>`<section class="z2c11-growth-group">${growthOfferWindow(group)}</section>`).join('')||'<p>今天辛苦了，先休息吧。</p>'}</div>`;
 return `<div class="upgrade-card kitchen-upgrade-card"><h2>${z2a2Icon('home')} 扩建工坊</h2>${ldGrowthOverview(game)}${ldLifeChronicle(game)}<section class="z2c11-growth-group" aria-label="空间扩建"><h3>餐厅与后厨</h3>${roomUpgradePanel()}<div class="v13a-bundle-panel" aria-label="第三厨位与第二帮厨组合扩建"><strong>${k.thirdUnlocked?`✓ 中央厨位与${crewRoleName(game,'helper2')}已到岗`:`🔥 后厨扩编 · 中央厨位＋${crewRoleName(game,'helper2')}`}</strong><small>${k.thirdUnlocked?'中央炉可独立接单；下一次备餐配置锅具、员工餐及两名帮厨的岗位。':`同时增加真实第三炉与帮厨${crewRoleName(game,'helper2')}；首星和第四桌后解锁。`}</small>${k.thirdUnlocked?'<span>已完成扩建</span>':b('third-kitchen-bundle','扩建＋雇佣 · '+THIRD_KITCHEN_BUNDLE_COST+' 金币','primary wide',!thirdKitchenBundleAvailable(game))}</div>${(activeWorld(game)==='cloud'?game.cloudProgress?.stars||0:game.chapterProgress?.stars||0)>=2?`<div class="v014b-grill-unlock"><strong>🍢 双面烤架与烤叉</strong><small>${k.grillOwned?'已拥有 · 备餐时任意厨位可装烤架，探索可选烤叉':'十道精选烤菜 · 任意厨位真实接单 · 探索新增穿刺武器'}</small>${k.grillOwned?'<span>已购入</span>':b('buy-grill','购入组合 · '+GRILL_COST+' 金币','secondary',!grillAvailable(game))}</div>`:''}</section><section class="z2c11-growth-group" aria-label="厨具强化"><div class="upgrade-feature z2c11-history">${z2a2Icon('ledger')} 累计收入 ${(game.history||[]).reduce((n,x)=>n+x.revenue,0)} · 招待 ${(game.history||[]).reduce((n,x)=>n+x.served,0)} 位</div>${formalCBChapter(game)&&(game.history||[]).some(x=>Array.isArray(x.ldEvents))?ldEventReport((game.history||[]).slice(-5).flatMap(x=>x.ldEvents||[]).slice(-5),true):''}<h3 class="v014-upgrade-label">${z2a2Icon('cook')} 厨具强化</h3>${['WOK','POT',...(k.grillOwned?['GRILL']:[]),...(activeWorld(game)==='cloud'&&k.steamerOwned?['STEAM']:[])].map(type=>{const level=k.mastery[type],cost=cookwareUpgradeCost(game,type),name=type==='WOK'?'炒锅':type==='POT'?'炖锅':type==='STEAM'?'云汽蒸笼':'烤架';const gain=type==='WOK'?'挥击 0.70→0.62 秒 · 格挡 0.45→0.70 秒':type==='POT'?'投弹 0.38→0.30 秒 · 爆炸 0.65→0.75 格':type==='STEAM'?'云汽涌流 1.6→1.9 格 · 凝雾结界 2.8→3.4 秒':'前刺 0.88→0.72 秒 · 喷焰 2.7→3.0 格';return `<div class="kitchen-upgrade-row"><div><strong>${name} · 全店共享 Lv.${level}</strong><small>${level>=2?'✓ 已生效 · 每单 -2 秒 · '+gain:'每单 -2 秒 · '+gain}</small></div>${b(`upgrade-kitchen:${type}`,cost===null?'已满级':`${cost} 金币升级`, 'secondary',cost===null||game.coins<cost)}</div>`}).join('')}</section><section class="z2c11-growth-group" aria-label="行囊扩容"><h3>${z2a2Icon('bag')} 行囊扩容</h3><div class="upgrade-feature">背包 ${game.bagSlots||8}/12 格 · ${bagUpgradePrice(game)===null?'已满级':`扩容 ${bagUpgradePrice(game)} 金币`}</div>${b('upgrade-bag','增加背包 2 格','secondary',bagUpgradePrice(game)===null||game.coins<bagUpgradePrice(game))}</section><details class="v014-upgrade-notes"><summary>升级规则</summary><p>厨位决定产能，厨具等级全店共享。换装同类厨具不会重复收费。${game.tech?'猛火掌控已解锁':'赢得厨王赛后解锁猛火掌控'}。</p></details></div>`;
}
function upgrade(){
 const k=ensureKitchen(game),groups=growthGroups(),hearth=!!formalCBChapter(game);
 return [`<div class="z2c11-growth-layout z2ed1-growth"><section class="z2c11-growth-scene" aria-label="当前真实餐厅预览">${restaurantView(false)}<div class="z2c11-scene-caption"${inHarbor(game)?' style="display:none!important"':''}>${z2a2Icon('home')} <b>${game.dining?.tableCount||2} 桌 · ${tableCapacity(game)} 席</b><span>${z2a2Icon('cook')} ${k.thirdUnlocked?3:2} 厨位</span></div><div class="z2ed1-hotspots">${[...groups].filter(([key])=>key!=='bag').map(([key,os])=>{const o=os[0];return '<button type="button" class="z2ed1-growth-hotspot" data-act="growth-offer:'+key+'" data-growth-x="'+o.at.x+'" data-growth-y="'+o.at.y+'" style="left:'+(o.at.x*100)+'%;top:'+(o.at.y*100)+'%" aria-label="'+esc(os.map(x=>x.title).join('、'))+'">'+z2a2Icon(o.icon)+'<span>'+({table:'扩建餐桌',left:'强化',right:'强化',center:'后厨'})[key]+'</span><i>+</i></button>'}).join('')}</div></section>${hearth?'':`<div class="z2ed1-growth-tools">${groups.has('bag')?b('growth-offer:bag',z2a2Icon('bag')+' 行囊','secondary'):''}${portalAvailable(game)?b('growth-portal',z2a2Icon('route')+' 传送门','secondary'):''}${b('growth-overview',z2a2Icon('ledger')+' 成长总览','secondary')}</div>`}</div>`,
 hearth?'<div class="ui2-room-dock t3b-growth-dock">'+(groups.has('bag')?t3Tool('growth-offer:bag','bag','行囊'):'')+(portalAvailable(game)?t3Tool('growth-portal','route','传送门','navigate'):'')+t3Tool('growth-overview','cookbook','成长总览')+t3Tool('next-day','next','迎接第 '+(totalBusinessDay(game)+1)+' 天','advance',false,'次日清晨')+'</div>':`<div class="action-row">${b('next-day','开始营业第 '+(totalBusinessDay(game)+1)+' 天','primary wide')}</div>`];
}
// Z2d.1: DOM-only focus state; never persisted with the game.
const drawerFocusable='button,input,select,textarea,a[href],summary,[tabindex]';
let drawerReturnFocus=null,drawerClickFocus=null;
// One parent, like ui2Back. Keep only serialisable control keys, never detached DOM.
let drawerParent=null;
function drawerPosition(previous,next,back,phase,focus,top){
 if(previous===next)return {top,focus};
 const returning=drawerParent?.phase===phase&&drawerParent.parent===next&&drawerParent.child===previous;
 const position=returning?drawerParent:{top:0,focus:null};
 drawerParent=previous&&next&&back===previous?{parent:previous,child:next,phase,focus,top}:null;
 return position;
}
function drawerControls(root){
 return Array.from(root?.querySelectorAll(drawerFocusable)||[]).filter(el=>el.tabIndex>=0&&!el.matches(':disabled')&&el.getClientRects().length>0);
}
function drawerFocusKey(el){
 if(!el)return null;
 if(el.dataset?.supperSlot!==undefined)return 'supper:'+el.dataset.supperSlot;
 return JSON.stringify([el.tagName,...Array.from(el.attributes).filter(a=>a.name.startsWith('data-')||['id','name','href','type','aria-label'].includes(a.name)).map(a=>[a.name,a.value]).sort()]);
}
function drawerFocusSnapshot(root,el){
 if(!root||!el||!root.contains(el)||!el.matches(drawerFocusable))return null;
 const key=drawerFocusKey(el),matches=Array.from(root.querySelectorAll(drawerFocusable)).filter(e=>drawerFocusKey(e)===key);
 return {key,index:matches.indexOf(el)};
}
function drawerFindFocus(root,snapshot){
 if(!root||!snapshot||snapshot.index<0)return null;
 const candidate=Array.from(root.querySelectorAll(drawerFocusable)).filter(e=>drawerFocusKey(e)===snapshot.key)[snapshot.index];
 return drawerControls(root).includes(candidate)?candidate:null;
}
function drawerFocusAfterRender(previousKind,previousFocus,origin,restored=null){
 const shell=app.querySelector('.game-shell'),sheet=app.querySelector('.z2c13-sheet');
 if(sheet){
  if(!previousKind)drawerReturnFocus={phase:game.phase,snapshot:origin};
  for(const child of shell.children)if(child!==sheet&&!child.classList.contains('sheet-backdrop'))child.inert=true;
  const target=drawerFindFocus(sheet,restored||(previousKind===sheet.dataset.sheetKind?previousFocus:null));
  (target||sheet.querySelector('[data-sheet-default]')||sheet.querySelector('.sheet-close')||sheet.querySelector('.nf-passage')||drawerControls(sheet)[0])?.focus({preventScroll:true});
 }else if(previousKind){
  if(drawerReturnFocus?.phase===game.phase)drawerFindFocus(shell,drawerReturnFocus.snapshot)?.focus({preventScroll:true});
  drawerReturnFocus=null;
 }
}
function drawerTab(e,sheet,active){
 if(e.key!=='Tab'||!sheet)return false;
 const controls=drawerControls(sheet);
 if(!controls.length){e.preventDefault();return true;}
 const first=controls[0],last=controls[controls.length-1];
 if(!controls.includes(active)||(e.shiftKey?active===first:active===last)){
  e.preventDefault();(e.shiftKey?last:first).focus();return true;
 }
 return false;
}

// Z2d3: keep presentation input gated while a real decision blocks play.
function keyboardMovementAllowed(s,open){
 if(open)return false;
 const f=s.field,v=s.service;
 return (s.phase==='field'&&!!f&&!f.activeEvent&&!f.finished&&f.segmentStatus!=='choice')||
  (s.phase==='service'&&!!v?.walkable&&!v.paused&&!v.breakAt&&!v.done&&!s.cook);
}
function eventScrollState(root){
 const panel=root.querySelector('.action-forest[data-z2d3-event-key] .field-event,.v075-event-card[data-z2d3-event-key]');
 return panel?{panel,key:panel.closest('[data-z2d3-event-key]').dataset.z2d3EventKey,top:panel.scrollTop}:null;
}
function restoreEventScroll(root,previous){
 const next=eventScrollState(root);
 if(previous&&next?.key===previous.key)next.panel.scrollTop=previous.top;
}
// T1 presentation state is deliberately outside the gameplay save.
function t2Curtain(opacity){
 let el=document.getElementById('oddpot-t2-curtain');if(!el){el=document.createElement('div');el.id='oddpot-t2-curtain';el.setAttribute('aria-hidden','true');document.body.append(el);}el.style.opacity=String(Math.max(0,Math.min(1,opacity)));
}
function t2Timing(mode,ms){
 const duration=mode==='enter'?2800:mode==='depart'?4000:mode==='dawn'?6000:3800;
 const p=Math.max(0,Math.min(1,ms/duration));
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 // Opening and saved service share the same presentation clock endpoint.
 // Reach full night before the final 500ms fade, not behind the curtain.
 const time=mode==='noon'?7.2+6.8*smooth(p):mode==='dusk'?17.5+1.5*smooth((ms-350)/2350):mode==='dawn'?26+5.2*smooth((ms-350)/3550):7.2;
 return {p,time:time%24,curtain:mode==='enter'?smooth((ms-(duration-500))/500):Math.max(1-smooth((ms-350)/450),smooth((ms-(duration-500))/500)),duration};
}
let ldDawnPrevious=null;
function t1StartTransition(mode){
 if(!t1Enabled||!formalCBChapter(game)||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
 save(game,gameSaveKey);releaseStick();keys.clear();gestureTouches.clear();livePanPointer=null;
 if(walking){clearInterval(walking);walking=null;}
 t1Mode=mode;t1Start=performance.now();t2Elapsed=0;t2Last=t1Start;t2Pending=mode!=='enter';
 if(kitchenMix)safeSceneFrame('storybook',()=>storyFrame(t1Start,null,''));
 if(mode==='enter')t1Paint();return true;
}
let t1FirstVisit=false,t1Inside=null,t1Warm=0,t1LookInside=false;
function t1Enter(fresh){
 if(!fresh&&!t1HadSave)return;
 if(fresh&&t1Stored&&!confirm(harborSample?'从早餐之约重新开始云港试演？仅替换云港试演存档。':dayOneSample?'从头试演将替换本次试演进度。原游戏存档保留，确定继续吗？':'重新开始将覆盖本设备上'+(t1HadSave?'第 '+totalBusinessDay(game)+' 天的':'已有的')+'游戏进度。确定从第 1 天重新开始吗？'))return;
 if(fresh){if(cb3TrialMode&&!devMode)try{localStorage.removeItem(encoreSlot)}catch{}t3RouteDraft='';game=createGame();if(!harborSample)nfStoryInit(game);selectedIngredients=['chicken','chili'];selectedMethod='stir';selectedRegion='forest';overlay=harborSample?'growth-portal':'';ui2Back='';if(harborSample)clearUnavailableIngredients();}
 t1Settings=false;t1FirstVisit=fresh&&!sampleSeed;
 t1Inside=null;t1LookInside=fresh&&!sampleSeed&&kitchenMix&&hearthStories()&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(t1LookInside){
  const world=app.querySelector('.t1-world[data-t1-renderer="3d"]');
  if(world)safeSceneFrame('storybook',()=>{t1Inside=morningWindow(world,game)});
 }
 globalThis.__oddpotWarmInitialPortraits?.();
 if(!app.querySelector('.t1-screen[data-art21-fallback]')&&t1StartTransition('enter'))return;
 t1Mode='';globalThis.__oddpotTitleRenderer?.leave();lastFrame=0;serviceTickAt=performance.now();render();
}
function t1Finish(){
 ldDawnPrevious=null;
 if(!['enter','depart','noon','dawn','dusk'].includes(t1Mode))return;
 t1Mode='';t2Pending=false;globalThis.__oddpotTitleRenderer?.leave();lastFrame=0;serviceTickAt=performance.now();flashUntil=performance.now()+1900;
 t1LookInside=false;
 if(t1Inside){
  t1Inside=null;t2Curtain(0);t2FadeAt=0;render();
  safeSceneFrame('storybook',()=>storyFrame(performance.now(),game,overlay));
 }else{t2Curtain(1);t2FadeAt=performance.now();render()}
 morningRelease();
}
function t1ResumeLine(s,day,weather){
 // Static while the title is open. Keep the action independent of status length.
 const moment=s.chapterOne?.defeated&&s.chapterOne.stage!=='complete'?'森林旧址':s.field?.ruin&&s.phase==='field'?'遗迹探索':({forecast:'开店前',field:s.field?'野外探索':'门前整装',research:'料理研发',
  menu:'今晚菜单',prep:'开业备餐',service:s.service?.done?'打烊':'营业中',report:'营业结算',upgrade:'打烊后'})[s.phase];
 const fields=['第 '+day+' 天',moment||'边境厨房',weather].filter(Boolean);
 return '<span class="t1-save">'+fields.map(text=>'<span>'+esc(text)+'</span>').join('')+'</span>';
}
function t1Paint(){
 hearthScene(app,game,'',true);
 const title=t1Mode==='title',cloud=activeWorld(game)==='cloud',chapter=cloud?'云港 · 候风亭':'边境厨房',day=totalBusinessDay(game),initialHour=title||t1Mode==='enter'?oddpotPhaseHour(game.phase,game):t2Timing(t1Mode,0).time;
 const emblem='<svg class="t1-emblem" viewBox="0 0 90 64" aria-hidden="true"><path d="M12 30Q8 14 27 15Q34 1 45 12Q60 1 67 16Q85 15 78 31Z" fill="#fff0c6" stroke="#704b33" stroke-width="3"/><path d="M13 34H77L70 49Q45 65 20 49Z" fill="#b87c4c" stroke="#704b33" stroke-width="3"/><path d="M4 35H15M76 35H87" stroke="#704b33" stroke-width="5" stroke-linecap="round"/><path d="M26 34H63" stroke="#ffd991" stroke-width="3"/></svg>';
 let controls=title?(t1Settings?`<div class="t1-settings"><h2>游戏设置</h2><small>移动摇杆 · 野外与营业共用</small>${['floating','fixed'].map(m=>`<button data-t1="stick:${m}" aria-pressed="${stickMode===m}">${m==='floating'?'浮动摇杆':'固定摇杆'}</button>`).join('')}${audioSettings(hasStoryVoice())}<button data-t1="back">返回标题</button></div>`:`<button class="${t1HadSave?'t1-primary':''}" data-t1="continue" ${t1HadSave?'':'disabled'}><span class="t1-label">继续游戏</span>${t1HadSave?t1ResumeLine(game,day,cloud?'云港':LD_WEATHER[ldWeatherProfile(game)?.id]?.name):''}</button><button class="${t1HadSave?'':'t1-primary'}" data-t1="new">${!t1HadSave?z2a2Icon('sprout'):''}开始新游戏</button><button data-t1="settings" aria-label="设置" title="设置">${z2a2Icon('gear')}</button>`):'<button data-t1="skip">跳过演出 ›</button>';
 if(title&&harborSample){
  controls=controls.replace('开始新游戏',t1HadSave?'重玩云港':'去赴约').replace('继续游戏','继续云港');
 }else if(title&&closingSeed){
  controls=controls.replace('开始新游戏',t1HadSave?'重演收店':'一起收店').replace('继续游戏','继续试演');
 }else if(title&&shiftSeed){
  controls=controls.replace('开始新游戏',t1HadSave?'重演开门':'三人开门').replace('继续游戏','继续试演');
 }else if(title&&dayOneSample){
  controls=controls.replace('开始新游戏',t1HadSave?'重新试演':'开始首日试演').replace('继续游戏','继续试演');
 }
 if(title&&!t1Settings&&!harborSample&&chapterFinished(game)){
  const resume=sameEncore(game,load(encoreSlot));
  controls=controls.replace('<button class="'+(t1HadSave?'':'t1-primary')+'" data-t1="new">','<button type="button" data-t1="encore">'+(resume?'继续重温':'重温终章')+'</button><button data-t1="new">');
 }
 const heading=title?`<div class="t1-brand"><img class="t2-lockup t3-logo" data-title-logo="cozy-v1" src="${ODDPOT_TITLE_LOGO_URL}" width="1024" height="768" alt="Oddpot Kitchen · 怪味食堂" decoding="async" fetchpriority="high" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="t3-logo-fallback" hidden><svg class="t2-lockup t22-lockup" viewBox="0 0 380 184" role="img" aria-label="Oddpot Kitchen · 怪味食堂"><defs><linearGradient id="t2gold" x1="0" y1="0" x2=".13" y2="1"><stop stop-color="#fff3c6"/><stop offset=".28" stop-color="#f0d28c"/><stop offset=".63" stop-color="#ce9b51"/><stop offset="1" stop-color="#946036"/></linearGradient><linearGradient id="t2wood" x2="0" y2="1"><stop stop-color="#4b6650"/><stop offset=".48" stop-color="#344e3d"/><stop offset="1" stop-color="#20372f"/></linearGradient><linearGradient id="t22copper" x2="1" y2=".8"><stop stop-color="#83512e"/><stop offset=".31" stop-color="#d39955"/><stop offset=".59" stop-color="#f0c47c"/><stop offset="1" stop-color="#8d512e"/></linearGradient><pattern id="t22grain" width="37" height="11" patternUnits="userSpaceOnUse"><path d="M0 3Q17 0 37 3M0 8Q22 11 37 7" fill="none" stroke="#c5c09a" stroke-opacity=".09" stroke-width=".7"/></pattern></defs><path d="M37 66Q190 39 343 66L363 93 342 143Q190 164 38 143L17 93Z" fill="#182d25" stroke="#6c4931" stroke-width="7"/><path d="M36 61Q190 37 344 61L357 93 337 138Q190 155 43 138L23 93Z" fill="url(#t2wood)" stroke="url(#t22copper)" stroke-width="4"/><path d="M36 61Q190 37 344 61L357 93 337 138Q190 155 43 138L23 93Z" fill="url(#t22grain)"/><path d="M42 69Q190 47 338 69L348 93 332 132Q190 145 48 132L32 93Z" fill="none" stroke="#d4b173" stroke-width="1.1"/><path d="M48 74Q190 55 331 74M52 129Q190 140 328 129" fill="none" stroke="#a9b196" stroke-opacity=".35" stroke-width=".6"/><g transform="translate(190 31)"><path d="M-6-21Q-14-30-6-38M9-21Q19-32 11-42" stroke="#fff2c7" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".88"/><path d="M-29-1Q-28-18-10-18Q-2-25 8-18Q24-19 30-1" fill="url(#t2gold)" stroke="#6b492e" stroke-width="2.4"/><ellipse cx="0" cy="-18" rx="5.5" ry="3.5" fill="#d6ad61" stroke="#68482e" stroke-width="1.6"/><path d="M-42 7H42L35 27Q27 42 0 45Q-27 42-35 27Z" fill="url(#t22copper)" stroke="#583c29" stroke-width="2.8"/><path d="M-43 10Q-57 7-53 19Q-49 23-38 21M43 10Q57 7 53 19Q49 23 38 21" fill="none" stroke="#d8a864" stroke-width="4" stroke-linecap="round"/><ellipse cx="0" cy="6" rx="43" ry="4.6" fill="#6f482e" stroke="#f1d392" stroke-width="2.8"/><path d="M-30 14Q-26 29-12 34" fill="none" stroke="#ffe7b0" stroke-width="2.5" stroke-linecap="round" opacity=".7"/><path d="M12 33Q25 29 30 17" fill="none" stroke="#80512e" stroke-width="1.2" opacity=".6"/></g><g fill="#172d25" opacity=".7" font-family="Georgia,serif" font-weight="900" text-anchor="middle"><text x="190" y="110" font-size="59" letter-spacing="-2.7">Oddpot</text><text x="190" y="135" font-size="23" letter-spacing="7.5">KITCHEN</text></g><g fill="url(#t2gold)" stroke="#253228" stroke-width="1.25" paint-order="stroke" font-family="Georgia,serif" font-weight="900" text-anchor="middle"><text x="190" y="107" font-size="59" letter-spacing="-2.7">Oddpot</text><text x="190" y="132" font-size="23" letter-spacing="7.5">KITCHEN</text></g><path d="M104 150L121 145H259L276 150 260 171H120Z" fill="#60462f" stroke="url(#t2gold)" stroke-width="1.8"/><path d="M119 153H261M124 167H256" stroke="#d4b27a" stroke-opacity=".53" stroke-width=".75"/><text x="190" y="164" fill="#fff0c4" font-size="14" letter-spacing="4.5" text-anchor="middle" font-weight="bold">怪味食堂</text><g fill="url(#t2gold)" stroke="#684c30" stroke-width=".7"><circle cx="44" cy="89" r="2.8"/><circle cx="44" cy="100" r="2.8"/><circle cx="336" cy="89" r="2.8"/><circle cx="336" cy="100" r="2.8"/><path d="M48 94l10-5 5 5-5 5zM332 94l-10-5-5 5 5 5z"/></g></svg></div></div>`:`<div class="t1-transition"><h1>${t1Mode==='enter'?'': '第 '+(t1Mode==='dawn'&&ldDawnPrevious?ldDawnPrevious.day:day)+' 天'}</h1><p>${({enter:t1FirstVisit?'欢迎来到怪味食堂':'欢迎回到怪味食堂',depart:'清晨 · 出发探索',noon:'正午 · 料理研发',dawn:'清晨 · 新的一天',dusk:'夜幕降临 · 开门营业'})[t1Mode]}</p><p>${t1Mode==='enter'?'':esc(chapter)+' · '+(LD_WEATHER[(t1Mode==='dawn'&&ldDawnPrevious?ldDawnPrevious.id:ldWeatherProfile(game)?.id)]?.name||'')}</p></div>`;
 const existing=app.querySelector('.t1-screen');
 const edition=harborSample?'第二章 · 候风亭的末班船 · 独立存档':closingSeed?'第三夜 · 明早的门 · 独立试演':shiftSeed?'第三天 · 首次营业 · 独立试演':cameraSample?'开张镜头 · 独立试演':dayOneSample?'首日试演 · 独立存档':'v0.16-CB3-CLOUD02';
 if(t1Mode==='enter'&&existing?.dataset.mode==='title'){existing.dataset.mode='enter';existing.querySelector('.t1-brand').outerHTML=heading;existing.querySelector('.t1-menu').innerHTML=controls;return;}
 if(existing?.dataset.mode===t1Mode){existing.querySelector('.t1-menu').innerHTML=controls+'<small class="t1-version">'+edition+'</small>';return;}
 globalThis.__oddpotFinale?.leave();globalThis.__oddpotY2Renderer?.leave();globalThis.__oddpotY3Renderer?.leave();globalThis.__oddpotY4bRenderer?.leave();globalThis.__oddpotDepartureRenderer?.leave();
 app.innerHTML=`<section class="t1-screen" data-mode="${t1Mode}" style="--t1-night:${1-oddpotCelestialAt(initialHour).day}"><div class="t1-world" data-world="${cloud?'cloud':'hearth'}" data-t1-renderer="2d"><svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="t1grass" x2="0" y2="1"><stop stop-color="#9fb775"/><stop offset="1" stop-color="#55764d"/></linearGradient><linearGradient id="t1roof" x2="0" y2="1"><stop stop-color="#b66948"/><stop offset="1" stop-color="#74452f"/></linearGradient></defs><g class="t1-cloud" fill="#fff6da" opacity=".85"><ellipse cx="49" cy="48" rx="48" ry="13"/><ellipse cx="51" cy="39" rx="23" ry="17"/><ellipse cx="283" cy="75" rx="58" ry="14"/><ellipse cx="279" cy="62" rx="28" ry="21"/></g><path d="M0 214Q83 113 160 198Q270 82 400 210V500H0Z" fill="#72947b"/><path d="M0 259Q100 190 205 245Q319 173 400 251V500H0Z" fill="url(#t1grass)"/><path d="M194 338Q232 392 130 500H294Q291 410 227 338Z" fill="#c9ab76"/><g fill="#436e4a"><path d="M30 110L0 248H67Z"/><path d="M366 120L323 250H400Z"/><path d="M83 154L46 269H115Z"/></g><g stroke="#593e2f" stroke-width="4" stroke-linejoin="round"><path d="M85 223L208 174L321 229V332L208 366L85 313Z" fill="#e6c695"/><path d="M208 174L208 366L321 332V229Z" fill="#b99465"/><path d="M62 228L200 125L333 225L214 252Z" fill="url(#t1roof)"/><path d="M200 125L350 197L333 225L214 252Z" fill="#965738"/><path d="M248 170V111L272 117V184Z" fill="#826c59"/><path d="M153 288V340L193 352V283Z" fill="#78513b"/><path d="M103 259L141 267V302L103 292Z" fill="#ffd381"/><path d="M230 269L275 255V295L230 310Z" fill="#ffd381"/><path d="M113 260V294M103 276L141 285M251 263V303M230 289L275 275" stroke="#875e40" stroke-width="3"/><path d="M100 235L179 253V272L100 255Z" fill="#7f5035"/></g><text x="110" y="250" fill="#ffdc93" font-size="11" font-family="serif" font-weight="bold" transform="rotate(12 110 250)">ODDPOT</text><g class="t1-smoke" fill="#fff2d5" opacity=".55"><circle cx="264" cy="101" r="12"/><circle cx="274" cy="85" r="16"/><circle cx="288" cy="68" r="18"/></g><g class="t1-walker" transform="translate(0 0)"><ellipse cx="122" cy="379" rx="17" ry="5" fill="#314b35" opacity=".4"/><rect x="111" y="352" width="22" height="25" rx="9" fill="#527f8c"/><circle cx="122" cy="343" r="12" fill="#e6b18a"/><path d="M109 338Q100 323 114 323Q122 311 132 323Q145 323 135 338Z" fill="#fff1cb"/><rect x="116" y="356" width="12" height="16" rx="3" fill="#f4dfb2"/></g>${t1Mode==='depart'&&game.cb3Trial&&!cloud&&['raccoon','boar'].includes(game.field?.companionId)?`<g class="nf04d4-t1-mate" style="display:none" data-companion="${game.field.companionId}"><ellipse cx="122" cy="379" rx="13" ry="4" fill="#314b35" opacity=".4"/><rect x="114" y="358" width="16" height="20" rx="6" fill="${game.field.companionId==='boar'?'#ac6b47':'#776b58'}"/><circle cx="122" cy="351" r="11" fill="${game.field.companionId==='boar'?'#c69172':'#a7a08f'}"/>${game.field.companionId==='boar'?'<ellipse cx="122" cy="355" rx="7" ry="4" fill="#e5a28d"/><path d="M113 345l-3-7 8 3M131 345l3-7-8 3" fill="#b77e62"/>':'<path d="M112 344l1-7 7 5M132 344l-1-7-7 5" fill="#675b4f"/><path d="M113 350h18" stroke="#514b42" stroke-width="5" stroke-linecap="round"/>'}<circle cx="118" cy="350" r="1.7" fill="#332c30"/><circle cx="126" cy="350" r="1.7" fill="#332c30"/><path d="M115 361h14v12h-14z" fill="#f0dcaf"/></g>`:'' }<g class="t1-slime"><ellipse cx="304" cy="383" rx="18" ry="5" fill="#405b37" opacity=".5"/><path d="M288 378Q286 357 304 352Q323 358 322 378Q306 387 288 378Z" fill="#8bcbb1"/><circle cx="299" cy="368" r="2" fill="#305a4b"/><circle cx="309" cy="368" r="2" fill="#305a4b"/></g></svg><svg class="t23b-fallback-celestial" data-kind="sun" viewBox="0 0 48 48" aria-hidden="true" style="opacity:0"><defs><radialGradient id="t23b-sun"><stop stop-color="#fff1a8"/><stop offset=".7" stop-color="#f4c85d"/><stop offset="1" stop-color="#f4c85d" stop-opacity="0"/></radialGradient></defs><g class="t23b-sun"><circle cx="24" cy="24" r="24" fill="url(#t23b-sun)" opacity=".5"/><circle cx="24" cy="24" r="17" fill="#ffdb79"/></g></svg><svg class="t23b-fallback-celestial" data-kind="moon" viewBox="0 0 48 48" aria-hidden="true" style="opacity:0"><g class="t23b-moon"><circle cx="24" cy="24" r="17" fill="#dae8ff"/><g fill="#a8bedb"><circle cx="18" cy="19" r="4"/><circle cx="29" cy="27" r="3"/><circle cx="21" cy="33" r="2"/></g></g></svg></div>${heading}<nav class="t1-menu" aria-label="${title?'游戏标题':'转场'}">${controls}<small class="t1-version">${edition}</small></nav></section>`;
}
function t1Click(act){
 if(act==='encore'){startEncore();return;}
 if(act==='continue')t1Enter(false);else if(act==='new')t1Enter(true);
 else if(act==='settings'||act==='back'){t1Settings=act==='settings';t1Paint();app.querySelector(t1Settings?'.t1-settings [aria-pressed=true]':'[data-t1=settings]')?.focus({preventScroll:true});}
 else if(act.startsWith('stick:')){stickMode=writeStickMode(deviceStorage(),act.slice(6));t1Paint();app.querySelector('.t1-settings [aria-pressed=true]')?.focus({preventScroll:true});}
 else if(act==='skip')t1Finish();
}
function t1Frame(now){
 const title=t1Mode==='title';
 // Use visible wall time for the moving camera too. visibilitychange resets
 // t2Last while hidden, so a slow renderer cannot turn 3.25s into half a minute.
 if(!title){t2Elapsed+=Math.max(0,now-t2Last);t2Last=now;}
 if(t2Pending&&t2Elapsed<350){t2Curtain(t2Elapsed/350);return;}
 const mounting=t2Pending;
 if(mounting){t2Pending=false;t1Paint();t2Elapsed=350;}
 const el=app.querySelector('.t1-screen');if(!el)return;
 if(t1Mode==='enter'&&t1LookInside&&!t1Inside&&t2Elapsed<460){
  const world=el.querySelector('.t1-world[data-t1-renderer="3d"]');
  if(world)safeSceneFrame('storybook',()=>{t1Inside=morningWindow(world,game)});
 }
 const timing=t2Timing(t1Mode,t2Elapsed);
 if(t1Inside){
  timing.p=Math.min(1,t2Elapsed/3250);
  timing.curtain=0;
  el.style.setProperty('--inn-greeting',String(Math.max(0,Math.min(1,(.68-timing.p)/.30))));
 }
 if(!title&&timing.p>=1){t1Finish();return;}
 if(!title)t2Curtain(timing.curtain);
 const hour=title||t1Mode==='enter'?oddpotPhaseHour(game.phase,game):timing.time,clock=oddpotCelestialAt(hour),light=1-clock.day;
 el.style.setProperty('--t1-night',String(light));const host=el.querySelector('.t1-world');
 host.style.setProperty('--art14a-stars',String(Math.max(0,Math.min(1,(light-.55)/.45))));
 host.querySelector('svg').style.filter='brightness('+ (1-light*.42)+')';
 for(const orb of host.querySelectorAll('.t23b-fallback-celestial')){
  const body=clock[orb.dataset.kind];orb.style.setProperty('--t23b-sky-x',((body.x+1)*50)+'%');orb.style.setProperty('--t23b-sky-y',((1-body.y)*50)+'%');orb.style.opacity=String(body.opacity);
 }
 const current={day:totalBusinessDay(game),id:ldWeatherProfile(game)?.id||null},weatherView=ldFxDayView(ldDawnPrevious,current,t1Mode,hour);
 const weatherId=weatherView.id,weatherName=LD_WEATHER[weatherId]?.name||'',weatherStrength=t1Mode==='dawn'&&ldDawnPrevious&&ldDawnPrevious.id!==current.id?Math.min(1,Math.abs(hour-6)*2+.08):1;
 host.dataset.ldWeather=weatherId||'';
 if(!title&&t1Mode!=='enter'){const heading=el.querySelector('.t1-transition');if(heading){heading.querySelector('h1').textContent='第 '+weatherView.day+' 天';const p=heading.querySelectorAll('p');if(p[1])p[1].textContent=(activeWorld(game)==='cloud'?'云港':'边境厨房')+(weatherName?' · '+weatherName:'');}}
 const returning=!!game.field?.settled,walker=host.querySelector('.t1-walker');
 if(walker&&!title){const p=timing.p,go=t1Mode==='depart',back=t1Mode==='enter'||t1Mode==='noon'&&returning;walker.style.animation='none';walker.style.display=go&&p>.18||back&&p<.84?'':'none';const k=go?Math.max(0,(p-.18)/.82):1-p;walker.setAttribute('transform','translate('+(52+52*k)+' '+(-43+86*k)+')');}
 const actualDeparture=t1Mode==='depart'&&game.cb3Trial&&activeWorld(game)==='hearth'&&game.field&&!game.field.settled;
 const companionId=actualDeparture&&['raccoon','boar'].includes(game.field.companionId)?game.field.companionId:'';
 const presentation={mode:t1Mode,hour,progress:timing.p,returning,companionId,weapon:actualDeparture?game.field.weapon:null};
 const fallbackMate=host.querySelector('.nf04d4-t1-mate');if(fallbackMate){const q=Math.max(0,timing.p-.13),k=Math.max(0,(q-.18)/.82);fallbackMate.style.display=companionId&&q>.18?'':'none';fallbackMate.setAttribute('transform','translate('+(52+52*k)+' '+(-43+86*k)+')');}
 if(host.dataset.world==='hearth')safeSceneFrame('title',()=>globalThis.__oddpotTitleRenderer?.draw(host,light,now,matchMedia('(prefers-reduced-motion: reduce)').matches,{...presentation,weatherId,weatherStrength,followInside:!!t1Inside,insideCanvas:t1Inside}));
 if(title&&kitchenMix&&!t1HadSave&&hearthStories()&&host.dataset.t1Renderer==='3d'&&t1Warm<24&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  if(++t1Warm>=2)safeSceneFrame('storybook',()=>{if(morningWindow(host,game))t1Warm=24});
 }
 let weatherCanvas=host.querySelector('.ld02b-title-weather');if(host.dataset.t1Renderer!=='3d'&&weatherId){if(!weatherCanvas){weatherCanvas=document.createElement('canvas');weatherCanvas.className='ld02b-title-weather';weatherCanvas.setAttribute('aria-hidden','true');Object.assign(weatherCanvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'2'});host.append(weatherCanvas);}weatherCanvas.hidden=false;const w=host.clientWidth,h=host.clientHeight;if(weatherCanvas.width!==w||weatherCanvas.height!==h){weatherCanvas.width=w;weatherCanvas.height=h;}const c=weatherCanvas.getContext('2d');if(c){c.clearRect(0,0,w,h);c.globalAlpha=weatherStrength;drawLDWeather(c,w,h,weatherId,now/1000,false,matchMedia('(prefers-reduced-motion: reduce)').matches);c.globalAlpha=1;}}else if(weatherCanvas)weatherCanvas.remove();
 // The first scene build is hidden by the curtain. Start the visible clock
 // after that synchronous work, rather than consuming the entire shot.
 if(mounting)t2Last=performance.now();
}


let nfPresentation=null,nfPresentationTimer=0,nfBookEnding=null;
// The last picture is shown only after the game's own hiring transaction.
// It neither occupies a saved cursor nor dismisses a waiting morning visitor.
function nfLeaveBook(ending){
 if(ending!==nfBookEnding)return;
 clearTimeout(ending.timer);nfBookEnding=null;
 if(ending.owner!==game||overlay!=='ld-life'||nfStoryActive(game)||game.nfDialogue)return;
 overlay='';ui2Back='';render();
}
function nfAdvanceStory(d,skip){
 const delivering=!skip&&d.id==='hearth.crew.rabbit'&&!game.crew?.waiter?.hired;
 const hiring=d.id==='hearth.crew.raccoon'&&!game.crew?.helper?.hired;
 const last=skip?d.lines.length-1:d.cursor;
 // Never schedule the following event in this loop, even on a rapid skip.
 for(let i=d.cursor;i<=last;i++){
  const current=nfStoryActive(game);
  if(current?.key!==d.key||current.cursor!==i||!nfStoryAdvance(game)){render();return;}
 }
 if(last===d.lines.length-1){
  if(!skip&&d.id==='hearth.day1.opening')safeSceneFrame('storybook',()=>leaveCounter(game));
  bookReset();ui2Back='';
  if(delivering&&game.crew.waiter.hired&&game.crew.waiter.ldId==='rabbit'){
   const ending={owner:game,page:bookTogether(!!game.crew.helper?.hired)};
   nfBookEnding=ending;
   ending.timer=setTimeout(()=>nfLeaveBook(ending),2900);
  }else if(hiring&&game.crew.helper.hired&&game.crew.helper.ldId==='raccoon'){
   const ending={owner:game,page:{shot:'end',title:'两个人的小馆',face:'relief',action:'回到小馆',
    line:{speaker:'小馆手记',text:'早饭前，灶边多了一个人。'}}};
   nfBookEnding=ending;
   ending.timer=setTimeout(()=>nfLeaveBook(ending),3200);
  }else overlay='';
 }
 render();
}
function nfRevealState(d,page=bookPage(d)){
 const key=d.key+':'+d.cursor+':'+(page?.shot||'');
 if(!nfPresentation||nfPresentation.key!==key){
  const chars=Array.from((page?.line||d.lines[d.cursor]).text);
  nfPresentation={key,chars,shot:page?.shot,shown:0,start:performance.now(),done:!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,first:true};
 }
 return nfPresentation;
}
function nfRevealCount(p){
 if(p.done)return p.chars.length;
 p.shown=storyRevealCount(p.shot,p.chars,performance.now()-p.start,p.shown);
 return p.shown;
}
// NF02D: original vector fittings; fixed-size corners, CSS material surfaces.
const NF02D_CORNER='<svg viewBox="0 0 28 28" aria-hidden="true" focusable="false"><path d="M1 27V10Q1 1 10 1H27L21 7H11Q7 7 7 11V21Z" fill="#936a40" stroke="#3d2b21"/><path d="M2 22V10Q2 2 10 2H24L20 5H11Q5 5 5 11V20Z" fill="#c4a16a"/><path d="M3.5 16V10Q3.5 3.5 10 3.5H18" fill="none" stroke="#f1d39a" stroke-width="1"/><path d="M7 21L1 27M21 7L27 1" stroke="#6c4b2f"/><circle cx="9" cy="9" r="2.4" fill="#5d452c" stroke="#e0bd82" stroke-width=".8"/><circle cx="8.5" cy="8.5" r=".7" fill="#f5dfad"/></svg>';
function nfStageMarkup(d){
 const page=bookPage(d),line=d.lines[d.cursor],p=nfRevealState(d,page),count=nfRevealCount(p),complete=count>=p.chars.length;
 if(complete)p.done=true;
 if(page)return bookMarkup(d,page,p.chars.slice(0,count).join(''),complete);
 const cast=nfDialogueCast(d),portraits=cast.map(c=>'<div class="nf-portrait nf-'+c.side+(c.active?' nf-speaking':' nf-listening')+(c.entered&&p.first?' nf-enter':'')+'" data-nf-side="'+c.side+'" data-nf-active="'+(c.active?1:0)+'" data-nf-kind="'+esc(c.sprite)+'">'+nfPortraitMarkup(c.sprite,c.speaker,c.actorId,true)+'</div>').join('');
 p.first=false;
 const choice=d.ready&&!d.linear,tier=choice?'choice':p.chars.length>44?'long':'short';
 const corners=['tl','tr','bl','br'].map(c=>'<span class="nf-fitting nf-fitting-'+c+'">'+NF02D_CORNER+'</span>').join('');
 return '<section class="nf-dialogue nf-stage-dialogue nf-hearth-dialogue" '+(d.story?'data-nf-story="'+esc(d.id)+'"':'data-ld-life-offer="'+esc(d.id)+'"')+' data-nf-step="'+d.cursor+'" data-nf-revealed="'+(complete?1:0)+'" data-nf-tier="'+tier+'"><div class="nf-stage" aria-hidden="true">'+portraits+'</div><div class="nf-panel"'+(choice?'':' data-act="nf-next"')+'>'+corners+'<div class="nf-chapter" data-nf-speaker-side="'+(line.sprite==='chef'?'left':line.sprite?'right':'narrator')+'"><strong>'+esc(line.speaker)+'</strong></div><button type="button" class="nf-words nf-passage" data-act="nf-next" aria-label="'+esc(line.text+'，'+(choice?'显示完整对白':'继续对白'))+'">'+nfLineMarkup(line.text,count)+'</button>'+(choice?'<div class="nf-footer nf-decision"><div class="nf-choices"'+(complete?'':' inert aria-hidden="true"')+'><div class="nf-effect">'+esc(d.detail)+'</div><button type="button" class="nf-option nf-accept" data-act="ld-life-accept"><span>◆</span> 回应来访</button><button type="button" class="nf-option" data-act="ld-life-skip"><span>◇</span> 婉拒</button></div><span class="nf-reading"'+(complete?' hidden':'')+' aria-hidden="true">⌄</span></div>':'<span class="nf-forward" aria-hidden="true">⌄</span>')+'</div></section>';
}
function nfSyncPresentation(){
 clearTimeout(nfPresentationTimer);const root=app.querySelector('.nf-stage-dialogue');
 if(!root?.classList.contains('storybook'))bookReset();
 if(nfBookEnding&&root?.dataset.bookShot!==nfBookEnding.page.shot){clearTimeout(nfBookEnding.timer);nfBookEnding=null;}
 if(!root||!nfPresentation||root.dataset.bookShot==='end'||root.dataset.bookShot==='together'){nfRevealThrough(null);nfPresentation=null;return;}
 const p=nfPresentation,count=nfRevealCount(p),complete=count>=p.chars.length;
 nfRevealThrough(root.querySelector('.nf-text'),count,p.chars);
 root.dataset.nfRevealed=complete?'1':'0';
 const choices=root.querySelector('.nf-choices');if(choices){choices.inert=!complete;choices.setAttribute('aria-hidden',String(!complete));}
 const reading=root.querySelector('.nf-reading');if(reading)reading.hidden=complete;
 if(complete){p.done=true;return;}
 nfPresentationTimer=setTimeout(nfSyncPresentation,28);
}

function render(){
 if(t1Mode){if(!t2Pending)t1Paint();return;}
 if(leavingEncore)return;
 if(!devMode&&nfProgressive(game)&&game.nfStory.mapGate===true)game.nfStory.wanwei=true;
 prepareLDLife(game);
 nfVisitSync(game,ldLifeOffer(game),ldHomeActors(game,gameClock,false)[0]);
 if(game.nfDialogue){const d=nfDialogueActive(game,ldLifeOffer(game));if(!d){nfDialogueClose(game);if(overlay==='ld-life'){overlay='';ui2Back='';}}else if(!overlay){overlay='ld-life';ui2Back=d.returnTo;}}
 const c1Story=beginFinale(game)||chapterMoment(game);
 if(!overlay&&(canRetryHearthGuardian(game)||(game.encore35&&game.phase==='research'&&game.field?.settled&&game.field.reason==='faint')))overlay='harvest-result';
 if(c1Story&&!overlay){overlay='chapter';ui2Back='';}
 if(!c1Story&&game.phase==='research'&&app.querySelector('.stage.field')&&t1Enabled){
  if(game.field?.settled&&game.field.winnings)overlay='harvest-result';
  if(t1StartTransition('noon'))return;
 }
 if(walking&&(!game.field||game.phase!=='field')){clearInterval(walking);walking=null;}
 // Restoring horizontal chip position prevents the target selector from snapping
 // back to the first ingredient on every tap; same for an open reference sheet.
 const previousEvent=eventScrollState(app);
 if(!c1Story&&game.phase==='research'&&game.field?.settled&&game.field.winnings&&app.querySelector('.stage.field'))overlay='harvest-result';
 if(!overlay&&harborSchedule(game)){overlay='port-story';ui2Back='';}
 if(!overlay&&!game.nfDialogue&&!game.encore35){const story=nfStorySchedule(game);if(story&&nfStoryVisitReady(game,story,ldHomeActors(game,gameClock,false)[0])){overlay='ld-life';ui2Back='';}}
 // Warm only the real next cast, including a visitor during their approach.
 if(game.cb3Trial&&activeWorld(game)!=='cloud'&&!document.hidden){const offer=ldLifeOffer(game),d=nfStoryActive(game)||nfDialogueActive(game,offer);if(d)nfWarmPortraits([...nfDialogueCast(d),...d.lines.slice(d.cursor)]);else if(game.phase==='forecast'){const actor=offer?.actor;nfWarmPortraits([...(actor?[{sprite:actor.sprite,speaker:actor.name}]:[]),{sprite:'chef',speaker:'主厨',actorId:'kett'}]);}}
 const prevTargetScroll=app.querySelector('.target-scroller')?.scrollLeft||0;
 const prevPantryScroll=r42aResetScroll?0:app.querySelector('.z2b-pantry')?.scrollTop||0,prevPantryLeft=r42aResetScroll?0:app.querySelector('.r42a-shelf')?.scrollLeft||0;r42aResetScroll=false;
 const previousSheet=app.querySelector('.z2c13-sheet');
 const previousKind=previousSheet?.dataset.sheetKind;
 const previousFocus=previousSheet?(drawerClickFocus||drawerFocusSnapshot(previousSheet,document.activeElement)):null;
 const origin=previousSheet?null:(drawerClickFocus||drawerFocusSnapshot(app.querySelector('.game-shell'),document.activeElement));
 drawerClickFocus=null;
 const drawerState=drawerPosition(previousKind,overlay.split(':')[0],ui2Back,game.phase,previousFocus,previousSheet?.querySelector('.sheet-body')?.scrollTop||0);
 if(overlay||t1Mode||game.phase!=='field')cancelFieldSkill(game.field);
 if(overlay){if(walking){clearInterval(walking);walking=null;}if(stick.pointer!==null)releaseStick();livePanPointer=null;drag=null;gestureTouches.clear();}
 if(!keyboardMovementAllowed(game,overlay))keys.clear();
 const prevMarketingOpen=app.querySelector('.v014-marketing')?.open||false;
 const prevReportOpen=app.querySelector('.v014-report-more')?.open||false;
 const prevLastCookOpen=app.querySelector('.z2b-last-cook')?.open||false;
 const stageScrollSelector='.route-panel,.v063-setup,.menu-scene,.z2b-prep-work,.kitchen-prep-card,.report-scene,.z2c11-growth-work,.kitchen-upgrade-card';
 const prevStageScroll=app.querySelector('.stage')?.classList.contains(game.phase)?app.querySelector(stageScrollSelector)?.scrollTop||0:0;
 const previousDiner=app.querySelector('#diner-canvas'),previousDinerPhase=app.querySelector('.stage')?.classList,previousForest=app.querySelector('#forest-canvas');
 const [stage,dock]=({forecast,field,research,menu,prep,service,report,upgrade}[game.phase])();
 ui2Mount(app,shell(stage,dock),game.phase,!!game.field);
 if(cb3TrialMode)hearthScene(app,game,overlay);
 nfMountPortraits(app);
 ui2SlotGrid(app.querySelector('.z2c13-sheet'),ui2Selection);
 const resultModal=app.querySelector('.cb3-result-modal');if(resultModal){const gs=app.querySelector('.game-shell');for(const child of gs.children)if(!child.classList.contains('stage')&&!child.classList.contains('sheet')&&!child.classList.contains('sheet-backdrop'))child.inert=true;resultModal.inert=!!overlay;if(!overlay&&!resultModal.contains(document.activeElement))resultModal.querySelector('button:not(:disabled)')?.focus({preventScroll:true});}
 globalThis.__oddpotDepartureRenderer?.rebind?.(app);
 if(!game.cb3Trial&&game.phase==='upgrade'&&portalAvailable(game)&&overlay==='growth-overview')app.querySelector('.upgrade-card')?.insertAdjacentHTML('afterbegin',portalPanel());
 if(!inHarbor(game)&&game.phase==='upgrade'&&activeWorld(game)==='cloud')app.querySelector('.upgrade-card')?.insertAdjacentHTML('afterbegin',`<section class="v014b-grill-unlock"><strong>♨️ 云汽蒸笼 · 云港特有厨具</strong><small>${game.cloudProgress?.explored?'使用深锅厨位，但通过封笼与排汽研发独立的蒸制菜谱。':'先完成一次云港探索并带回食材，才能向港口匠人订制。'}</small>${game.kitchen.steamerOwned?'<span>已购入 · 探索可携带，成长页还可升至 Lv2</span>':b('buy-steamer','购入蒸笼 · '+STEAMER_COST+' 金币','secondary',!steamerAvailable(game))}</section>`);
 if(prevLastCookOpen&&game.phase==='research')app.querySelector('.z2b-last-cook')?.setAttribute('open','');
 if(prevMarketingOpen&&game.phase==='prep')app.querySelector('.v014-marketing')?.setAttribute('open','');
 if(game.phase==='report'){
  const scene=app.querySelector('.report-scene');
  if(game.report?.rating?.passed||game.report?.secondRating?.passed&&game.report.secondRating.stage===2||game.report?.thirdRating?.passed){const stars=game.report.thirdRating?.passed?3:game.report.secondRating?.passed&&game.report.secondRating.stage===2?2:1;scene.querySelector('.z2c10-paper').insertAdjacentHTML('afterbegin','<div class="z2ed1-star-award" aria-label="实际获得 '+stars+' 星章">'+Array.from({length:stars},()=>z2a2Icon('star')).join('')+'</div>');}
  app.querySelector('.z2d2-report-stage').inert=true;
  scene.querySelector('.report-stats').insertAdjacentHTML('beforebegin',inHarbor(game)?cloudDinerReport(game):chapterReview(game.report));
  if(game.report?.thirdRating){scene.querySelector('.report-header').textContent=game.report.thirdRating.passed?'✦✦✦ 获得第三枚万味星章！':'✦ 万味会宴结束';scene.querySelector('.z2c10-paper').insertAdjacentHTML('afterend',thirdRatingReceipt(game.report));}
  const detailClasses=['v12c-finance','kitchen-report','v063-craft-report','staff-report','v12c-growth-report','v010-regular-report','v010-premium-report','guest-feedback-list','v04-choices','v12e-queue-report','v09-growth-report'];
  const more=document.createElement('details');more.className='v014-report-more';
  if(hearthStories()&&game.report.street?.page){
   scene.classList.add('supper-ledger');
   if(!game.report.challenge&&!game.report.rating&&!game.report.secondRating&&!game.report.thirdRating)scene.classList.add('supper-ordinary');
   const outcome=scene.querySelector('.z2c10-outcome');
   if(game.service?.orders)outcome.outerHTML=supperOutcome(game.service);
  }
  const summary=document.createElement('summary');summary.textContent='翻看完整经营记录';more.append(summary);
  for(const name of detailClasses){for(const block of scene.querySelectorAll('.'+name))more.append(block);}
  if(game.report.cbAffixEvents){const section=document.createElement('section');section.className='v063-craft-report';const head=document.createElement('strong');head.textContent='料理词缀 · 实际触发记录';section.append(head);const groups={};for(const ev of game.report.cbAffixEvents){const key=ev.recipeId+'|'+ev.affix;const row=groups[key]??={recipeId:ev.recipeId,affix:ev.affix,count:0};row.count++;}for(const row of Object.values(groups)){const p=document.createElement('p');p.textContent=(RECIPES[row.recipeId]?.name||row.recipeId)+' · '+(AFFIX[row.affix]?.name||row.affix)+'：'+row.count+' 次';section.append(p);}if(!Object.keys(groups).length){const p=document.createElement('p');p.textContent='本晚没有记录到词缀触发。';section.append(p);}more.append(section);}
  more.open=prevReportOpen;scene.append(more);
  const feedback=document.createElement('section');feedback.className='z2c10-feedback';feedback.setAttribute('aria-label','今晚成果与明日线索');
  for(const name of ['daily-goal-result','guest-verdict','recipe-lead']){const block=scene.querySelector('.'+name);if(block)feedback.append(block);}
  const receipts=[...scene.children].filter(x=>x.classList.contains('v12-rating-result')||x.classList.contains('v12e-promotion-alert')||x.classList.contains('v015-ferry')||x.classList.contains('boss-mini'));
  const paper=scene.querySelector('.z2c10-paper');for(const receipt of receipts)more.append(receipt);more.append(feedback);const brief=document.createElement('p');brief.className='ui2-report-brief';brief.textContent=game.report.sat>=80?'客人评价良好 · 查看完整经营记录':'查看完整经营记录与客人反馈';if(!scene.classList.contains('supper-ledger'))paper.append(brief);
 }
 if(overlay==='book'&&bookTab==='guests')drawGuestPortraits(app);
 if(overlay==='crew')drawCrewPortraits(app);
 if(overlay==='crew'||overlay==='book')ui2SyncPortraits(app);
 const pantry=app.querySelector('.z2b-pantry');if(pantry){pantry.scrollTop=prevPantryScroll;if(pantry.classList.contains('r42a-shelf'))pantry.scrollLeft=prevPantryLeft;}
 const target=app.querySelector('.target-scroller');if(target)target.scrollLeft=prevTargetScroll;
 const sheet=app.querySelector('.sheet-body');if(sheet)sheet.scrollTop=drawerState.top;
 const scroller=app.querySelector(stageScrollSelector);if(scroller)scroller.scrollTop=prevStageScroll;
 restoreEventScroll(app,previousEvent);
 drawerFocusAfterRender(previousKind,previousFocus,origin,drawerState.focus);
 nfSyncPresentation();
 if(overlay==='port-story'){
  const stage=app.querySelector('.port-dialogue');
  if(stage){
   for(const child of stage.parentElement.children)child.inert=child!==stage;
   stage.querySelector('.brass')?.focus({preventScroll:true});
  }
 }
 if(kitchenMix&&overlay==='ld-life')carryFrame(app.querySelector('#storybook-scene'));
 if(game.phase==='field'&&!overlay&&(game.field?.segmentStatus==='choice'||game.field?.activeEvent)){const dialog=app.querySelector('.z2ed3-field-dialog,.field-event');if(dialog){for(const child of app.querySelector('.game-shell').children)if(!child.classList.contains('stage'))child.inert=true;for(const child of dialog.parentElement.children)if(child!==dialog)child.inert=true;if(!dialog.contains(document.activeElement))drawerControls(dialog)[0]?.focus({preventScroll:true});}}
 if(game.phase==='report'&&!overlay){const result=app.querySelector('.z2ed1-result');const shell=app.querySelector('.game-shell');for(const child of shell.children)if(!child.classList.contains('stage'))child.inert=true;if(result&&(!previousDinerPhase?.contains('report')||!result.contains(document.activeElement)))result.querySelector('[data-act="to-upgrade"]')?.focus({preventScroll:true});}
 // Preserve the on-screen floating stick when a second finger uses the skill.
 if(stick.pointer!==null&&(!playingGameGestures()||stick.phase!==game.phase))releaseStick();
 paintStick();
 save(game,gameSaveKey);
}
function note(txt){
 message=txt;flashUntil=performance.now()+1900;
 const local=overlay&&app.querySelector('.sheet')&&!['ld-life','harvest-result','ui2-star'].includes(overlay);
 render();
 if(!local)return;
 const receipt=app.querySelector('.sheet-header .sheet-feedback');
 if(!receipt)return;
 // The existing header holds feedback, leaving the scroll position and controls intact.
 requestAnimationFrame(()=>{
  if(!receipt.isConnected)return;
  receipt.textContent=txt;
  setTimeout(()=>{if(receipt.isConnected)receipt.textContent='';},Math.max(2200,txt.length*110));
 });
}
function stepMove(dx,dy){const result=moveExplorer(game,dx,dy);if(result.ok)message=result.message;render();return result.ok}
function findPath(x,y){const f=game.field;if(!f)return [];const start=[f.x,f.y];const seen=new Set([start.join(',')]);let paths=[[...start,[]]];while(paths.length){const [cx,cy,path]=paths.shift();if(cx===x&&cy===y)return path;for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){const nx=cx+dx,ny=cy+dy,key=`${nx},${ny}`;if(nx<0||ny<0||nx>=f.worldW||ny>=f.worldH||seen.has(key)||f.obstacles.some(o=>o.x===nx&&o.y===ny))continue;seen.add(key);paths.push([nx,ny,[...path,[dx,dy]]]);}}return []}
function walkTo(x,y){if(walking)clearInterval(walking);const path=findPath(x,y);if(!path.length){note('点击可到达的地图格，或用方向键行走。');return}walking=setInterval(()=>{const step=path.shift();if(!step||game.phase!=='field'||!game.field||game.field.settled){clearInterval(walking);walking=null;return}const old=game.field.nodes.filter(n=>n.claimed).length;stepMove(...step);if(game.phase!=='field'||game.field.nodes.filter(n=>n.claimed).length>old||!path.length){clearInterval(walking);walking=null;}},130)}
function startEncore(fresh=false){
 if(!chapterFinished(game)||!cb3TrialMode||devMode)return;
 const last=load(encoreSlot);
 const same=!fresh&&sameEncore(game,last);

 const run=same?last:encoreCopy(game);
 gameSaveKey=encoreSlot;game=run;selectedRegion='ruins';t3RouteDraft='ruins';
 releaseStick();keys.clear();gestureTouches.clear();t1Settings=false;t1Mode='';t2Pending=false;
 overlay='';ui2Back='';message='';flashUntil=0;lastFrame=0;
 if(same&&game.phase==='field'&&game.field?.ruin&&!game.field.maze)overlay='fin-legacy';
 globalThis.__oddpotTitleRenderer?.leave();render();
}
function leaveEncore(){
 if(!game.encore35||gameSaveKey!==encoreSlot)return;
 leavingEncore=true;
 try{localStorage.removeItem(encoreSlot)}catch{}
 location.reload();
}
function showFinalInterlude(op){
 const f=game.field;
 if(op==='fresh'&&overlay==='fin-legacy'&&game.encore35){
  const shop=load(chapterSlot);
  if(shop&&sameEncore(shop,game)){game=shop;startEncore(true);}
  return;
 }
 if(op==='encore'&&overlay==='chapter'&&chapterFinished(game)){startEncore();return;}
 const inJournal=['fin-guide','fin-route','fin-help'].includes(overlay)||overlay.startsWith('fin-route-');
 if(inJournal&&op.startsWith('route-')&&f?.maze?.visited[op.slice(6)]){
  overlay='fin-'+op;render();return;
 }
 if(inJournal&&f?.maze&&['guide','route','help'].includes(op)){
  overlay='fin-'+op;render();return;
 }
 if(op==='guide'||op==='leave'||op==='atlas'){
  if(overlay||game.phase!=='field'||(op==='atlas'?f||selectedRegion!=='ruins'||!canEnterHearthRuin(game):f?.ruin?.version!==35))return;
  releaseStick();overlay='fin-'+op;render();return;
 }
 if(['read1','read2'].includes(op)&&(overlay==='fin-guide'||(overlay==='chapter'&&chapterFinished(game)))){
  const notes=overlay==='fin-guide'?f.ruinNotes:game.chapterOne.notes;
  if(notes?.includes(Number(op.slice(-1)))){overlay=op==='read1'?'fin-note':'fin-note2';render();}
  return;
 }
 if(op==='back'&&overlay.startsWith('fin-')){overlay=chapterFinished(game)?'chapter':'';render();return;}
 if(op==='book'&&overlay==='chapter'&&chapterFinished(game)){overlay='book';render();return;}
 if(op==='sound'&&inJournal){journeySound('mute');render();return;}
 if(op==='quit'&&game.encore35){leaveEncore();return;}
 if(op==='quit'&&overlay==='fin-leave'){overlay='';action('retreat');return;}
 if(op==='use'&&!overlay&&game.phase==='field'&&f?.ruin?.version===35){
  const job=ruinAction(f);
  const twin=job?.id==='door'&&job.p?.to==='heart'&&!f.maze?.visited.heart;
  if(!job||!useRuinMechanism(game))return;
  if(twin)overlay='fin-twin';
  releaseStick();journeySound(job.id==='note'?'bell':['valve','douse'].includes(job.id)?'steam':job.id==='pipe'||job.id==='door'?'click':'hit');
  if(job.id==='note')overlay=(f.maze?f.maze.id==='vault':f.ruin.room===1)?'fin-note':'fin-note2';
  if(['hammer','ladle'].includes(job.id))overlay='fin-'+job.id;
  if(job.id==='door'){message='';flashUntil=0;keys.clear();}
  save(game,gameSaveKey);render();return;
 }
 if(overlay!=='chapter'||!game.finale35?.page)return;
 const old=game.finale35.beat;
 const time=app.querySelector('#fin-meter')?.value35;
 if(!finaleTurn(game,op,time))return;
 if(op==='close'&&game.encore35){leaveEncore();return;}
 journeySound(['ring','bowl'].includes(op)?'echo':op==='beat'&&game.finale35?.beat!==old?'hit':op==='start'?'steam':op==='cross'?'hit':'click');
 overlay='';ui2Back='';message='';flashUntil=0;
 if(op==='later'){leaveRuinPreview();note('森林遗迹已记在地图上。准备好时再出发吧。');return;}
 if(op==='pack'&&switchWorkstation(game,'field')){
  selectedRegion='ruins';t3RouteDraft='ruins';
  if(game.encore35){t3EnterRoute('ruins');return;}
 }
 if(op==='close'){
  if(game.chapterOne?.edition===37)clearUnavailableIngredients();
  note('那半个面包和今天的见闻，已记入旅厨手记。');
 }
 else render();
}
function action(act){
 if(overlay==='port-story'){
  if(act.startsWith('port-turn:')&&harborTurn(game,act.slice(10))){
   overlay='';ui2Back='';render();
  }
  return;
 }
 if(act==='port-passage'&&game.cb3Trial&&portalAvailable(game)){overlay='growth-portal';ui2Back='';render();return;}
 if(act.startsWith('port-mark:')&&overlay==='growth-portal'){
  note(harborCompare(game,act.slice(10))?'纸纤维合上了。把船票带给白汀。':'刻度反了。想想师傅先挑哪一粒。');return;
 }
 if(act==='port-journal'&&inHarbor(game)&&['forecast','upgrade'].includes(game.phase)){overlay='port-journal';ui2Back='';render();return;}
 if(overlay==='port-journal'&&(act.startsWith('port-read:')||act.startsWith('port-visit:'))){
  const [mode,id]=act.split(':');
  if((mode==='port-read'?harborReplay:harborVisit)(game,id)){overlay='port-story';ui2Back='';render();}
  return;
 }
 if(act==='port-cable'&&!overlay){
  const btn=app.querySelector('[data-act="port-cable"]');
  if(btn&&ringPortCable(game,btn.dataset.order)){btn.setAttribute('disabled','');save(game,gameSaveKey);}
  return;
 }
 if(act==='port-office'&&inHarbor(game)&&['forecast','menu','prep','upgrade'].includes(game.phase)){overlay='port-office';ui2Back='';render();return;}
 if(act.startsWith('cloud-diner:')&&overlay==='port-office'&&inHarbor(game)){note(cloudDinerAction(game,act));return;}
 if(act==='chapter-encore'&&overlay==='chapter'&&chapterFinished(game)){startEncore();return;}
 if(act.startsWith('fin-')){showFinalInterlude(act.slice(4));return;}
 if(overlay.startsWith('fin-')){
  if(act==='close-sheet')showFinalInterlude('back');
  return;
 }
 if(game.encore35&&(act==='harvest-confirm'||act==='retreat')){leaveEncore();return;}
 if(game.encore35&&act==='reset'){leaveEncore();return;}
 if(act==='chapter-replay'&&overlay==='book'&&chapterFinished(game)){
  overlay='chapter';render();return;
 }
 if(overlay==='chapter'){
  if(act==='chapter-book'&&chapterFinished(game)){overlay='book';render();return;}
  if(!act.startsWith('chapter-')||!chapterTurn(game,act.slice(8)))return;
  if(act==='chapter-pack'&&switchWorkstation(game,'field')){selectedRegion='ruins';t3RouteDraft='ruins';}
  overlay=chapterMoment(game)?'chapter':'';
  ui2Back='';message='';flashUntil=0;render();return;
 }
 if(act==='street'&&pledgeOpen(game)&&['ui2-prep','ui2-forecast',''].includes(overlay)){
  ui2Back=overlay;overlay='street';render();return;
 }
 if(overlay==='street'&&act.startsWith('street-tool:')){
  const [,k,id]=act.split(':');
  if(mountToken(game,k,id||null))render();
  return;
 }
 if(nf04d2ConfigAction(act))return;
 if(act==='nf-companion-solo'&&game.phase==='field'&&!game.field&&(nfFieldCompanionAvailable(game)||nfFieldCompanionAvailable(game,'boar'))){game.nfCompanionDraft=null;render();return;}
 if(act==='nf-companion-boar'&&game.phase==='field'&&!game.field&&nfFieldCompanionAvailable(game,'boar')){game.nfCompanionDraft=game.nfCompanionDraft==='boar'?null:'boar';render();return;}
 if(act==='nf-companion-toggle'&&game.phase==='field'&&!game.field&&nfFieldCompanionAvailable(game)){game.nfCompanionDraft=game.nfCompanionDraft==='raccoon'?null:'raccoon';render();return;}
 if(act==='ld-mailbox'&&game.phase==='forecast'&&ldMailboxState(game)){readLDMailbox(game);ui2Back='';overlay='ld-mailbox';render();return}
 if(act==='nf-appraiser-skip'&&!overlay&&game.nfVisit?.storyAppraiser){nfVisitAdvance(game,ldLifeOffer(game),0,true);render();return;}
 if(act==='nf-visit-skip'&&!overlay&&nfRegularVisitIdentity(game,ldLifeOffer(game))){if(nfVisitAdvance(game,ldLifeOffer(game),0,true)==='talk'&&nfDialogueOpen(game,ldLifeOffer(game))){overlay='ld-life';ui2Back='';render();}return;}
 if(act==='ld-life-open'&&ldLifeOffer(game)){ui2Back=overlay==='ui2-forecast'?'ui2-forecast':'';if(nfDialogueOpen(game,ldLifeOffer(game),ui2Back)){overlay='ld-life';render();}return}
 if(act==='nf-next'||act==='book-turn'||act==='book-pot'||act==='book-skip'){
  if(overlay==='ld-life'&&nfBookEnding){
   if(act==='nf-next')nfLeaveBook(nfBookEnding);
   return;
  }
  const d=overlay==='ld-life'&&(nfStoryActive(game)||nfDialogueActive(game,ldLifeOffer(game)));if(!d)return;
  const page=bookPage(d);
  if(act==='book-skip'){if(page)nfAdvanceStory(d,true);return;}
  if(act!=='nf-next'&&page?.shot!=='voice')return;
  const p=nfRevealState(d,page);
  // A delayed tick must not turn a tap on a partial line into a page turn.
  if(!p.done){p.done=true;nfSyncPresentation();return;}
  if(page?.shot==='voice'&&act==='nf-next')return;
  if(page&&bookAdvance(d,act)){render();return;}
  if(d.story){nfAdvanceStory(d,false);return;}
  if(d.linear&&d.ready){const e=ldLifeOffer(game);if(nfCompleteCrewLife(game,e)){overlay='';ui2Back='';if(e.id==='regular_visit')note('获得：'+Object.entries(e.items).map(([id,n])=>ING[id].name+' ×'+n).join('、'));else render();}return;}
  if(nfDialogueStep(game,ldLifeOffer(game))){render();}
  return;
 }
 if(act==='ld-life-accept'||act==='ld-life-skip'){const e=ldLifeOffer(game),d=nfDialogueActive(game,e);const ok=overlay==='ld-life'&&d?.ready&&!d.linear&&nfRevealState(d).done&&resolveLDLife(game,act==='ld-life-accept'?'accept':'skip',e.key);if(ok){nfDialogueClose(game);overlay='';ui2Back='';note(act==='ld-life-accept'?e.detail:'照常度过今天。')}else note('当前条件不足，仍可婉拒或继续准备。');return}

 if(act==='r42a-switch'&&r42aPreparing()){
  r42aSwitchOpen=!r42aSwitchOpen;
  render();
  app.querySelector(r42aSwitchOpen?'.r42b-tool-list button[aria-pressed=true]':'.r42a-switch')?.focus({preventScroll:true});
  return
 }
 if(act.startsWith('r42a-filter:')&&r42aPreparing()){r42aFilter=act.slice(12);r42aResetScroll=true;render();return}
 if(act.startsWith('cb3-picker-vessel:')){cb3PickerVessel=act.split(':')[1];render();return}
 if(act.startsWith('cb3-picker-tier:')){cb3PickerTier=act.split(':')[1];render();return}
 if(act==='cb3-picker-reset'){cb3PickerVessel=cb3PickerTier='all';render();return}
 if(act.startsWith('cb3-atlas:')){
  cb3AtlasSelected=decodeURIComponent(act.slice(10));render();
  revealBookEntry('.cb3-atlas-entry');
  return;
 }
 if(act==='atlas-grid'){revealBookEntry('.cb3-atlas-grid [aria-pressed="true"]',true);return}
 if(act.startsWith('cb3-filter:')){cb3AtlasTier=act.slice(11);render();return}
 if(act==='cb3-collect'){if(confirmFormalCBCraft(game)){overlay='';ui2Back='';action('receipt-finish');}else note('收藏已满或结果不可用。');return}
 if(act.startsWith('cb3-lock:')){note(toggleFormalCBLock(game,decodeURIComponent(act.slice(9)))?'已更新锁定状态。':'无法修改。');return}
 if(act.startsWith('cb3-remove:')){note(removeFormalCBCraft(game,decodeURIComponent(act.slice(11)))?'已移除未引用工艺。':'工艺受锁定或菜单保护。');return}
 if(act==='cb3-resume-research'||act==='back-to-research'){if((act==='back-to-research'||formalCBChapter(game)?.needsReview)&&switchWorkstation(game,'research')){overlay='';ui2Back='';r42aSwitchOpen=false;note('返回料理研发；当前菜单与研发成果已保留。')}return}
 if(act.startsWith('cb3-pick:')){
  const [,slot,id]=act.split(':'),c=formalCBChapter(game);if(!c)return;
  const deck=[...c.deck],chosen=decodeURIComponent(id);
  if(deck[Number(slot)]===chosen)return;
  deck[Number(slot)]=chosen;
  if(setFormalCBDeck(game,deck)){
   overlay='ui2-menu';ui2Back='';
   note('第 '+(Number(slot)+1)+' 道已换成'+RECIPES[game.menu[Number(slot)]].name);
  }else note('菜单容量不足，或缺少对应厨具。');
  return;
 }
 if(act.startsWith('cb3-formula:')){const id=decodeURIComponent(act.slice(12)),f=Object.values(CB_FORMULAS).find(x=>x.formulaId===id);if(!f||!formalCBChapter(game)||game.phase!=='research'||game.cook||game.researchReceipt||!game.cbBuild.discoveredFormulas.includes(id))return;selectedIngredients=[...f.ingredientIds];selectedMethod=({WOK:'stir',POT:'stew',GRILL:'grill',STEAM:'steam'})[f.vessel];overlay='';note('已载入发现过的配方。');return}
 if(game.phase==='upgrade'&&(act==='growth-overview'||act==='growth-portal'||act.startsWith('growth-offer:'))){if(nfProgressive(game)&&act.startsWith('growth-offer:')&&!growthGroups().has(act.slice(13)))return;overlay=act;render();return}
 if(act.startsWith('growth-buy:')){const id=act.slice(11),o=growthOffers(game).find(o=>o.id===id);if(!o?.affordable)return;overlay='';action(id);return}
 if(game.phase==='upgrade'&&overlay==='growth-overview'){const o=growthOffers(game).find(o=>o.id===act);if(o){overlay='growth-offer:'+o.group;render();return}}
 if(act==='stick-mode:fixed'||act==='stick-mode:floating'){releaseStick();keys.clear();stickMode=writeStickMode(deviceStorage(),act.split(':')[1]);render();return}
 if(game.phase==='upgrade'&&['growth-view:kitchen','growth-view:tables'].includes(act)){growthCameraZ2d2=act.split(':')[1];render();return}
 if(act==='guide-ack'){game.onboarding.seen??=[];if(!game.onboarding.seen.includes(game.phase))game.onboarding.seen.push(game.phase);render();return}
 if(act==='guide-skip'){game.onboarding.enabled=false;render();return}
 if(act==='guide-replay')return;
 if(act==='first-star-request'){note(requestFirstStar(game,!firstStarRequested(game))?(firstStarRequested(game)?'万味评鉴会已预约今晚营业。':'已取消今晚评鉴，可继续准备。'):'今日尚不能申请评鉴。');return}
 if(act==='second-star-request'){note(requestSecondStar(game,!secondStarRequested(game))?(secondStarRequested(game)?'第二星当前主题已预约今晚。':'已取消今晚评鉴。'):'今天尚不能申请第二星评鉴。');return}
 if(act==='third-star-request'){note(requestThirdStar(game,!thirdStarRequested(game))?(thirdStarRequested(game)?'万味会宴已预约今晚。':'已取消今晚会宴。'):'今天尚不能申请第三星。');return}
 if(act.startsWith('portal-crew:')){game.portalSelection??={};game.portalSelection.crew=act.slice(12);render();return}
 if(act.startsWith('portal-tool:')){game.portalSelection??={};game.portalSelection.tool=act.slice(12);render();return}
 if(act==='portal-travel'){
  const destination=activeWorld(game)==='cloud'?'hearth':'cloud';
  if(travelPortal(game,destination,game.portalSelection)){ui2Back='';t3RouteDraft='';r42aSwitchOpen=false;ui2PrepSlot=-1;selectedRegion=destination==='cloud'?'cloud':'forest';selectedIngredients=destination==='cloud'?['cloud_rice','chicken']:['chicken','chili'];selectedMethod='stew';clearUnavailableIngredients();overlay='';note(destination==='cloud'?'🌀 云港浮岛到了！先探索当地材料，再为今晚备菜。':'🌀 回到边境食堂。');}
  else note('只能在预告或日结后的成长阶段、没有未完成探索时穿越。');return;
 }
 if(act.startsWith('hearth-relay:')){if(!overlay&&!document.hidden&&requestHearthRelay(game,act))render();return}
 if(act==='hero-special'){if(activateWalkableSpecial(game)){message='主厨技能发动！';flashUntil=performance.now()+1900;render()}return}
 if(act.startsWith('ui2-slot:')){const parts=act.slice(9).split(':');const index=Number(parts.pop());ui2Selection[parts.join(':')]=index;render();return}
 if(act.startsWith('ui2-warehouse:')){ui2Warehouse=act.slice(14);render();return}
 if(act==='ui2-forecast'||act==='ui2-menu'||act==='ui2-prep'||act.startsWith('ui2-prep:')){if(act==='ui2-forecast'&&ldMorningUI(game))ldReadNoticeboard(game);ui2Back='';ui2PrepSlot=act.startsWith('ui2-prep:')?Number(act.split(':')[1]):-1;overlay=act.startsWith('ui2-prep:')?'ui2-prep':act;render();return}
 if(act==='ui2-discard-confirm'&&overlay==='ui2-discard'){const ok=discardFieldStack(game,ui2DiscardId,true);ui2DiscardId='';ui2Back='';overlay='field-bag';note(ok?'已丢弃本次探索的食材格，仓库库存未受影响。':'无法丢弃该材料。');return}
 if(act==='ui2-star-confirm'&&overlay==='ui2-star'){overlay='';ui2Back='';render();return}
 if(act==='guardian-retry'&&overlay==='harvest-result'){
  if(retryHearthGuardian(game)){startActionField(game);overlay='';ui2Back='';message='';flashUntil=0;render();}
  return;
 }
 if(act==='harvest-confirm'&&overlay==='harvest-result'){dismissHearthRetry(game);overlay='';ui2Back='';render();return}
 if(act==='close-sheet'){if(overlay==='nf04d2-config')nf04d2Config=null;if(['harvest-result','ui2-star'].includes(overlay)||overlay==='ld-life'&&nfStoryActive(game))return;if(overlay==='ld-life'){if(game.nfVisit?.stage==='talk'){game.nfVisit.stage='waiting';}nfDialogueClose(game);}overlay=ui2Back;ui2Back='';render();return}
 if(act==='service-ledger'&&game.phase==='service'&&game.service?.walkable){releaseStick();overlay='service-ledger';render();return}
 if(act==='crew'){if(!nfCrewVisible(game))return;ui2Back=overlay==='ui2-prep'?'ui2-prep':'';overlay='crew';render();return}
 if(act.startsWith('promo:')){note(chooseCampaign(game,act.slice(6))?'揽客方案已选好，将于开门时生效。':'该活动尚未解锁或不能更改。');return}
 if(act.startsWith('duty:')){const [,role,enabled]=act.split(':');note(setCrewDuty(game,role,enabled==='on')?'已调整今晚排班。':'排班未变化。');return}
 if(act.startsWith('promote:')){note(promoteCrew(game,act.slice(8))?'员工成功晋升！新形象立即可见，效率与新工资从下次营业起生效。':'经验不足、资金不足或暂不能晋升。');return}
 if(act.startsWith('ld-home:')){const id=act.slice(8);if(LD_CREW[id]&&confirm('让 '+LD_CREW[id].name+' 暂时回到森林？以后可重新招募，等级和经验保留。'))note(ldCrewSendHome(game,id)?'伙伴暂时归乡。':'当前不能安排。');return}
 if(act.startsWith('ld-place:')){const [,role,id]=act.split(':');note(ldCrewPlace(game,role,id)?'新伙伴已就位，原伙伴的成长完整保留。':'当前无法安排：检查阶段、岗位、金币或候补席。');return}
 if(act.startsWith('hire:')){note(hireCrew(game,act.slice(5))?'伙伴加入食堂！':'需要足够金币；云港第二跑堂需先取得当地首枚星章。');return}
 if(act==='field-bag'){if(game.phase==='field'&&game.field){releaseStick();overlay='field-bag';render()}return}
 if(act==='book'&&formalCBChapter(game)&&game.researchReceipt&&game.lastCook?.cbCandidate){recipeType=game.lastCook.vessel||recipeType;cb3AtlasSelected=game.lastCook.cbCandidate.recipeId;cb3AtlasTier='all';}
 if(act==='book'){bookTab='recipes';overlay='book';render();return}
 if(act==='stock'&&overlay!=='stock')delete ui2Selection['stock:stock'];
 if(act==='stock'||act==='premium'||act==='settings'||act==='details'||act==='bento'){ui2Back=overlay&&overlay!==act&&['ui2-prep','ui2-menu','service-ledger'].includes(overlay)?overlay:'';overlay=act;render();return}
 if(act==='managed-freight-claim'){const st=managedFreightStatus(game),box=st.pending;note(claimManagedFreight(game)?'到港物资入库：'+Object.entries(box.items).map(([id,n])=>ING[id].name+'×'+n).join('、'):'当前无待收货物，或尚不可签收。');return}
 if(act.startsWith('managed-freight:')){const id=act.slice('managed-freight:'.length);note(configureManagedFreight(game,id)?(id==='off'?'后续发车暂停；已出货物仍可领取。':'已开通 '+MANAGED_FREIGHT_FOCUS[id].name+'，两晚云港营业后尝试真实旧仓调拨。'):'需要在云港、安全营业阶段且旧店已有真实雇员。');return}
 if(act==='ferry-supply'||act.startsWith('ferry-supply:')){const id=act.split(':')[1]||'staple',pack=Object.hasOwn(FERRY_SUPPLY_PACKS,id)?FERRY_SUPPLY_PACKS[id]:null;note(redeemFerrySupply(game,id)?'已兑 '+pack.name+'：'+Object.entries(pack.items).map(([item,n])=>ING[item].name+'×'+n).join('、')+'，合计8份入云港仓库。':'今天已兑换、委托不足或当前阶段不可领取。');return}
 if(act==='reset'){if(confirm(harborSample?'仅重置云港试演，正式与旧版存档不变。确定重新赴约吗？':closingSeed?'只重置第三夜收店的试演进度，确定重来吗？':shiftSeed?'仅重置三人首次营业的试演进度，确定重来吗？':dayOneSample?'只重置首日试演进度，保留原游戏存档。确定重新开始吗？':devMode?'重新建立当前测试预设？正式与旧版存档不受影响。':cb3TrialMode?'将删除本设备上的《炉火旅记》进度，从第 1 天重新开始。旧版存档不受影响。确定重置吗？':'清空本设备的旧版试玩存档？')){localStorage.removeItem(gameSaveKey);if(cb3TrialMode&&!devMode)localStorage.removeItem(encoreSlot);t3RouteDraft='';game=createGame();if(!devMode&&!harborSample)nfStoryInit(game);selectedIngredients=['chicken','chili'];selectedRegion='forest';overlay=harborSample?'growth-portal':'';if(harborSample)clearUnavailableIngredients();note(devMode?'当前测试预设已重建。':'新旅程开始，祝你研究出奇味料理！')}return}
 if(act.startsWith('buy:')){const [,id,n]=act.split(':'),count=n?Number(n):1;
  const before=game.coins;
  note(purchase(game,id,count)?ING[id].name+' ×'+count+' · 花费 '+(before-game.coins)+' 金币':'金币不足、当日售罄或当前阶段不能采购。');return}
 if(act==='to-field'||act==='ui2-depart'){if(switchWorkstation(game,'field')){overlay='';ui2Back='';leaveRuinPreview();if(inHarbor(game)){flashUntil=0;t3RouteDraft='';render();}else note('想做什么菜，就去寻找那道菜缺少的食材。')}return;
 }
 if(act==='t3-encore'){
  if(!overlay&&selectedRegion==='ruins'&&ruinDestination()==='encore')startEncore();
  return;
 }
 if(act==='back-from-departure'){if(switchWorkstation(game,'forecast')){overlay='';ui2Back='';leaveRuinPreview();note('返回食堂，尚未开始探索。')}return}
 if(act==='departure-notebook'&&game.phase==='field'&&!game.field){overlay='departure-notebook';render();return}
 if(act==='t3-depart'){if(formalCBChapter(game))t3EnterRoute(t3RouteDraft);return}
 if(act==='skip-field'||act==='skip-field-confirm'){
  if(game.phase!=='field'||game.field)return;
  if(act==='skip-field'){
   if(overlay)return;
   if(formalCBChapter(game)&&activeWorld(game)==='hearth'){
    ui2Back='';overlay='skip-field';render();return;
   }
  }else if(overlay!=='skip-field')return;
  if(skipField(game)){
   clearUnavailableIngredients();
   leaveRuinPreview();
   t3RouteDraft='';overlay='';ui2Back='';note('跳过探索，直接开始今天的料理研发。');
  }
  return;
 }
 if(act==='skill'){pressFieldSkill();return}
 if(act==='finish-segment'){releaseStick();if(game.field?.ruin){if(completeFieldSegment(game)){message='';flashUntil=0;render();}return;}if(completeFieldSegment(game))note(game.phase==='research'?'探索结束，收获已入库！':'本区完成，请选择前进或回饭店。');else note('尚未达成采集目标，或 Mini Boss 仍在战斗。');return}
 if(act==='retreat'){releaseStick();if(walking){clearInterval(walking);walking=null}const result=settleField(game);note(result?(Object.values(game.field?.winnings||{}).some(n=>n>0)?'已带着背包回店，收获已入库！':'空手回店，先看看仓库吧。'):'本次探索已结算。');return}
 if(act.startsWith('method:')){
  selectedMethod=act.slice(7);r42aSwitchOpen=false;render();
  if(r42aPreparing())app.querySelector('.r42a-switch')?.focus({preventScroll:true});
  return
 }
 if(act==='receipt-retry'||act==='receipt-finish'){if((act==='receipt-retry'||formalCBChapter(game))&&game.lastCook?.ids){selectedIngredients=[...game.lastCook.ids];selectedMethod=game.lastCook.vessel==='STEAM'?'steam':game.lastCook.vessel==='GRILL'?'grill':game.lastCook.vessel==='POT'?'stew':'stir';}game.researchReceipt=false;note(act==='receipt-retry'?'保留食材组合，再来一锅。':'研发成果已收好，可以继续研究。');return}
 if(act==='receipt-menu'){if(formalCBChapter(game)&&game.lastCook?.cbCandidate&&!game.lastCook.cbCollected)return;overlay='';ui2Back='';if(game.phase!=='research'||game.cook)return;game.researchReceipt=false;if(switchWorkstation(game,'menu'))note('将研发出的工艺用于今晚的餐馆经营。');return}
 if(act==='wind-stove'){if(!overlay&&formalCBChapter(game)&&chooseWindStove(game.cook))render();return}
 if(act==='hearth-taste'){
  if(overlay||document.hidden||!formalCBChapter(game)||!hearthTasteAction(game.cook))return;
  const button=app.querySelector('[data-act="hearth-taste"]'),label=game.cook.hearthSpoon.tender?'趁嫩':'入味';
  if(!button){render();return;}
  button.setAttribute('aria-label','切换收火提示，当前'+label);
  button.querySelector('b').textContent=label;
  save(game,gameSaveKey);return;
 }
 if(act==='hearth-spoon'){
  if(overlay||document.hidden||!formalCBChapter(game)||!hearthCookAction(game.cook))return;
  if(game.cook.live&&game.cook.hearthSpoon.autoGuide){
   // Commit the charge immediately. Keep the hot pan and input targets mounted.
   hearthCookTick(app,game.cook,0);save(game,gameSaveKey);
  }else render();
  return;
 }
 if(act==='start-research'){r42aSwitchOpen=false;note(beginLiveResearch(game,selectedIngredients,selectedMethod==='steam'?'STEAM':selectedMethod==='grill'?'GRILL':selectedMethod==='stir'?'WOK':'POT',{autoGuide:true})?(selectedMethod==='grill'?'依次穿串，再选火位。':'开锅！轻点食材投入锅中，再按自己的时机掌勺。'):'请选择 2–3 种有库存的食材，蒸笼需先购入。');return}
 if(act.startsWith('live-action:')){note(performLiveAction(game,act.slice(12))?(game.cook?.mode==='v014c-grill'?'烤串已经'+(act.endsWith('turn')?'翻面':act.endsWith('smoke')?'熏烤':'刷料')+'。':'掌勺成功，锅内风味正在变化。'):'这个动作尚不可用。');return}
 if(act==='live-finish'){const r=finishLiveResearch(game);if(formalCBChapter(game)){note(r?.cbCandidate?'完成烹饪 · 查看鉴定':'研发失败 · 查看心得');return}note(r?.sellable?'🎉 '+r.recipeName+' · '+r.styleLabel+' · '+r.affinityLabel+' · 品质 '+r.quality+'！已加入工艺图鉴。':'🍲 '+(r?.reason||'锅还没热起来')+'。本次失败不能上架。');return}
 if(act.startsWith('flame:')){setFlame(game,Number(act.slice(6)));render();return}
 if(act==='toss'){note(tossWok(game)?'↻ 颠锅成功，食材沿锅边移动一格。':'本拍已经换过位置，不能再颠锅。');return}
 if(act==='heat'){if(beat(game))note('食材正在受热！观察实际热量与下一拍预测。');return}
 if(act==='finish'){const r=finishCook(game);note(r?.sellable?`🎉 ${RECIPES[r.recipeId].name} 研发成功，品质 ${r.quality}！已写入图鉴。`:`料理还没成功：${r?.reason||'火候不足'}。试试其他食材位置或火力。`);return}
 if(act==='to-menu'){if(switchWorkstation(game,'menu')){r42aSwitchOpen=false;overlay='';ui2Back='';note('把今天的发现写在店门前的菜单上。')}return}
 if(act==='prep-back-to-menu'){if(switchWorkstation(game,'menu')){overlay='ui2-menu';ui2Back='';r42aSwitchOpen=false;note('已返回菜单；今日采购和评鉴报名保留。')}return}
 if(act==='to-prep'){if(canMenu(game)){overlay='';ui2Back='';nextPhase(game,'prep');note('安排员工和预制餐点，营业时靠近厨位工作、到餐桌上菜。')}return}
 if(act.startsWith('kitchen:')){const [,i,type]=act.split(':');note(configureKitchenSlot(game,Number(i),type)?`已换成${cookName(type)}，订单会按新配置分流。`:'配置未更改，或改装金币不足。');return}
 if(act.startsWith('hold-dish:')&&overlay==='ui2-prep'){
  if(markCookoffDish(game,act.slice(10))){
   for(const d of cookoffCandidates(game)){
    const b=app.querySelector('[data-act="hold-dish:'+d.id+'"]');
    if(b){b.setAttribute('aria-pressed',String(d.selected));b.textContent=RECIPES[d.id].name+' · '+(d.selected?'已留 1 份，点此撤回':d.ready?'给厨王留一份':'请先预制');}
   }
   const stock=app.querySelector('.kitchen-prep-card .v095-stock-check');
   if(stock)stock.outerHTML=prepInventoryCheck();
   save(game,gameSaveKey);
  }return;
 }
 if(act.startsWith('prep:')){const made=prepDish(game,act.slice(5));refreshPrepPanel(act.slice(5),made);return}
 if(act==='open'){if(game.coins<selectedCampaign(game).cost){note('金币不足以支付宣传费用，请选自然营业。');return}if(!kitchenHasMenuCoverage(game)){note('菜单里的料理没有对应锅具，请先调整厨房。');return}overlay='';nextPhase(game,'service');if(!createService(game,{walkable:true})){game.phase='prep';note('厨房未就绪，暂不能开业');return}const openingHint=hearthStories()?'开火看金印，送菜认桌牌。':'开门营业！到锅边做菜，再去出餐台取菜、送到餐桌。';setServicePaused(game,false);servicePanel='';selectedOrderId=null;if(t1StartTransition('dusk')){message=openingHint;return}note(openingHint);return}
 if(act.startsWith('hearth-tea:')){if(serveHearthTea(game,act))render();return}
 if(act==='toggle-service'||act==='hearth-pause'){setServicePaused(game,!game.service.paused);serviceTickAt=performance.now();note(game.service.paused?'已暂停营业。':'开始迎客！到厨位工作，出餐台取菜再送到桌边。');return}
 if(act==='resume-break'){servicePanel='';resumeBreak(game);serviceTickAt=performance.now();note('下一波开始，注意哪一口锅更忙。');return}
 if(act==='show-management'){servicePanel='event';render();return}
 if(act==='show-swap'){servicePanel='swap';render();return}
 if(act==='show-prep'){servicePanel='prep';render();return}
 if(act.startsWith('breakprep:')){note(breakPrep(game,act.slice(10))?'休整时额外预制了一份菜，等待时间会降低。':'只能在本次休整备餐一次，且需要实际食材。');return}
 if(act.startsWith('priority:')){note(expedite(game,act.slice(9))?'已把该客人的订单排到同工位队列前面。':'这单已经开工，不能再插队。');return}
 if(act.startsWith('soothe:')){note(sootheGuest(game,act.slice(7))?'💛 花费 5 金币招待客人，延长其耐心 9 秒。':'今晚的招待机会已用或该客人已经离开。');return}
 if(act==='clear-table'){selectedOrderId=null;note('点餐桌查看客人的实时订单，再决定是否优先出餐。');return}
 if(act==='close'){const r=closeService(game);note(r?'日报已经生成。今天的客人会告诉你该研发什么新菜。':'请先完成本晚营业。');return}
 if(act==='to-upgrade'){growthCameraZ2d2='kitchen';const r=game.report;overlay=r?.thirdRating?.passed||r?.secondRating?.passed&&r.secondRating.stage===2||r?.rating?.passed?'ui2-star':'';nextPhase(game,'upgrade');note('所有食材与新菜都会保留到下一天。');return}
 if(act.startsWith('upgrade-kitchen:')){const i=Number(act.split(':')[1]);const ok=buyCookwareUpgrade(game,act.split(':')[1]);if(ok)growthCameraZ2d2='kitchen';note(ok?'该类厨具全店永久升到 Lv.2！所有同类厨位和探索装备都共享。':'金币不足或此类厨具已升级。');return}
 if(act==='upgrade'){note(buyUpgrade(game)?'厨位升级成功。':'已经升级或金币不足。');return}
 if(act==='upgrade-bag'){note(buyBagUpgrade(game)?`背包扩容完成！下次探索可带 ${game.bagSlots} 格。`:'金币不足或已经升满背包。');return}
 if(act==='third-kitchen-bundle'){const ok=buyThirdKitchenBundle(game);if(ok)growthCameraZ2d2='kitchen';note(ok?`中央厨位和新帮厨${crewRoleName(game,'helper2')}同时加入！下一营业日可在员工面板安排上岗。`:'需要首星、第四桌和足够金币；这个组合只可购买一次。');return}
  if(act==='expand-room'){const ok=expandDiningRoom(game);if(ok)growthCameraZ2d2='tables';note(ok?`扩建完成！餐厅现有 ${tableCapacity(game)} 个真实座位。`:'请先满足当前桌位的星章、营业进度和金币条件。');return}
 if(act==='buy-grill'){note(buyGrill(game)?'烤架与烤叉已到店！备餐可配置烤架。':'需要第二星、中央厨位和足够金币。');return}
 if(act==='buy-steamer'){note(buySteamer(game)?'云汽蒸笼已购入！备餐时把一个厨位设为蒸笼，就能供应蒸菜。':'先完成一次云港探索并准备足够金币。');return}
 if(act==='next-day'){leaveRuinPreview();overlay='';ui2Back='';ldDawnPrevious={day:totalBusinessDay(game),id:ldWeatherProfile(game)?.id||null};if(advanceDay(game)&&t1StartTransition('dawn')){message='新的一天！';return}ldDawnPrevious=null;note('🌅 新的一天！客人偏好与探索路线在变化。');return}
}
const kitchenMix=cb3TrialMode&&!devMode;
if(kitchenMix){
 const canPlay=()=>!game.encore35&&!game.field?.ruin&&overlay!=='chapter'&&(hearthStories()||inHarbor(game));
 const unlock=()=>{if(canPlay())storyTouch()};
 app.addEventListener('pointerdown',unlock,true);
 document.addEventListener('keydown',unlock,true);
 app.addEventListener('click',e=>{
  if(canPlay()){
   unlock();
   storyAction(e.target.closest('button'));
  }
 },true);
}
app.addEventListener('click',e=>{
 if(t1Mode){const t=e.target.closest('[data-t1]');if(t&&!t.disabled)t1Click(t.dataset.t1);return;}
 const focusRoot=app.querySelector('.z2c13-sheet')||app.querySelector('.game-shell');
 const clickedFocus=drawerFocusSnapshot(focusRoot,e.target.closest(drawerFocusable));
 drawerClickFocus=clickedFocus;
 queueMicrotask(()=>{if(drawerClickFocus===clickedFocus)drawerClickFocus=null;});
 if(r42aSwitchOpen&&r42aPreparing()&&!overlay&&!e.target.closest('.r42b-tools')){
  r42aSwitchOpen=false;
  if(!e.target.closest('button')){render();return}
 }
 const thread=e.target.closest('[data-grill-thread]');if(thread){if(threadGrillIngredient(game,thread.dataset.grillThread))note('穿上 '+ING[thread.dataset.grillThread].name+'，继续摆串。');return}
 const lane=e.target.closest('[data-grill-lane]');if(lane){if(placeGrillSkewer(game,lane.dataset.grillLane))note('烤串入炉！留意两面火候。');return}
 const drop=e.target.closest('[data-live-drop]');if(drop){if(dropLiveIngredient(game,drop.dataset.liveDrop))note('食材入锅！正在连续受热。');return}
 const variant=e.target.closest('[data-choose-variant]');if(variant){const value=variant.dataset.chooseVariant,cut=value.indexOf('::');if(cut>0){const id=value.slice(0,cut),variantId=value.slice(cut+2);if(chooseRecipeVariant(game,id,variantId))note('已设为默认工艺，它的真实售价、时间和顾客适配会在营业时生效。')}return}
 const tile=e.target.closest('[data-tile]');if(tile&&game.cook){const i=+tile.dataset.tile;if(tileSelected===null){if(game.cook.tiles[i]){tileSelected=i;note('再点一次目的格，交换或移动食材。');}}else{const from=tileSelected;tileSelected=null;note(moveTile(game,from,i)?'已翻动锅内食材。':'本拍换位机会已用完。')}return}
 const discard=e.target.closest('[data-discard]');if(discard){ui2DiscardId=discard.dataset.discard;ui2Back='field-bag';overlay='ui2-discard';render();return}
 const ev=e.target.closest('[data-event]');if(ev){resolveFieldEvent(game,ev.dataset.event);releaseStick();message=game.field.actionMessage;render();return}
 const ch=e.target.closest('[data-choice]');if(ch){if(chooseServiceEvent(game,ch.dataset.choice)){if(game.service?.walkable)resumeBreak(game);else if(game.service?.ldEventActive)resumeBreak(game);servicePanel='';releaseStick();note(game.service.decisionFlash+'，已继续营业。')}else note('目前条件不足或已经处理过本波事件。');return}
 const bp=e.target.closest('[data-breakprep]');if(bp){servicePanel='';note(breakPrep(game,bp.dataset.breakprep)?game.service.decisionFlash+'，下波同款订单将优先出餐。':'原料不足或本波应急机会已用。');return}
 const swap=e.target.closest('[data-apply-swap]');if(swap){const slot=Number(swap.dataset.applySwap),id=app.querySelector(`[data-swap-slot="${slot}"]`)?.value;const ok=swapBreakMenu(game,slot,id);servicePanel='';note(ok?game.service.decisionFlash+'，只影响尚未入店的顾客。':'无法换菜：只能一次，或与现有菜相同。');return}
 const bento=e.target.closest('[data-bento]');if(bento){note(prepareBento(game,bento.dataset.bento,bento.dataset.bentoVariant||null)?'🍱 便当已制作，出门探索时自动生效。':'无法制作：材料不足或今天已经带了便当。');return}
 const feed=e.target.closest('[data-feed]');if(feed){const [role,id]=feed.dataset.feed.split(':');if(feedCrew(game,role,id)){note(`${crewRoleName(game,role)}吃下${RECIPES[id].name}，今晚能力已提升。`);}else note('已经吃过员工餐，或者材料不足。');return}
 const assign=e.target.closest('[data-assign]');if(assign){const [role,index]=assign.dataset.assign.includes(':')?assign.dataset.assign.split(':'):['helper',assign.dataset.assign];note(assignCrew(game,Number(index),role)?crewRoleName(game,role)+'的优先站位已设置。营业空闲时仍会动态支援。':'站位未变更或已有员工选择，请先安排空闲位置。');return}
 const a=e.target.closest('[data-act]');if(a){if(!a.disabled)action(a.dataset.act);return}
 const region=e.target.closest('button[data-region]');if(region){
  if(overlay||game.phase!=='field'||game.field||activeWorld(game)==='cloud')return;
  const id=region.dataset.region,mode=ruinDestination();
  if(!['forest','spring','ruins'].includes(id)||id==='spring'&&!nfSpringUnlocked(game)||id==='ruins'&&!mode)return;
  if(selectedRegion!==region.dataset.region)t3RouteDraft='';
  selectedRegion=id;
  if(id==='ruins'&&mode==='survey')t3RouteDraft='ruins';
  render();return;
 }
 const weapon=e.target.closest('[data-weapon]');if(weapon){if(selectFieldWeapon(game,weapon.dataset.weapon))render();return}
 const branch=e.target.closest('[data-branch]');if(branch){
  releaseStick();const result=chooseFieldBranch(game,branch.dataset.branch);
  if(result)startActionField(game);if(result&&game.field?.ruin?.version===35){message='';flashUntil=0;render();return;}note(result?'继续前进！新的区段开始。':'无法进入该分支');return;
 }
 const route=e.target.closest('[data-route]');if(route){if(formalCBChapter(game)){if(game.phase==='field'&&!game.field&&departureRoutes().some(r=>r.id===route.dataset.route)){t3RouteDraft=route.dataset.route;render()}return}const entered=enterField(game,route.dataset.route);if(entered)startActionField(game);if(entered){message='出发！';flashUntil=0;if(t1StartTransition('depart'))return;render()}else note('无法进入路线');return}
 const item=e.target.closest('[data-ingredient]');if(item){const id=item.dataset.ingredient;if(selectedIngredients.includes(id))selectedIngredients=selectedIngredients.filter(i=>i!==id);else if(selectedIngredients.length<3)selectedIngredients=[...selectedIngredients,id];else if(r42aPreparing()){note('案板满了，点一下已选食材就能取下。');return}else message='一锅最多放三种食材。';render();return}
 const tab=e.target.closest('[data-book-tab]');if(tab){bookTab=tab.dataset.bookTab==='guests'?'guests':'recipes';render();app.querySelector('.sheet-body').scrollTop=0;return}
 const regionTab=e.target.closest('[data-book-region]');if(regionTab){bookRegion=['current','hearth','cloud','all'].includes(regionTab.dataset.bookRegion)?regionTab.dataset.bookRegion:'current';render();app.querySelector('.sheet-body').scrollTop=0;return}
 const typeTab=e.target.closest('[data-recipe-type]');if(typeTab){recipeType=typeTab.dataset.recipeType;render();app.querySelector('.sheet-body').scrollTop=0;return}
 const book=e.target.closest('[data-book]');if(book){const id=book.dataset.book,r=RECIPES[id],access=recipeResearchAccess(game,id);if(!r)return;if(!access.ready){note(access.reason);return}selectedIngredients=[...r.ids];selectedMethod=r.method;if(beginLiveResearch(game,r.ids,access.type,{autoGuide:true})){overlay='';note('已载入'+r.name+'，请亲自下料并掌握工艺。');}else note('研发条件已变化，请核对当前材料和厨具。');return}
 const special=e.target.closest('[data-premium-set]');if(special){const [id,n]=special.dataset.premiumSet.split(':');const ok=setPremiumMenu(game,id,Number(n));overlay=ok?'':overlay;note(ok?'已准备隐藏菜（只有合资格食客可能点单），真实稀有原料已预留。':'库存不足或菜谱尚未研发。');return}
 const clear=e.target.closest('[data-premium-clear]');if(clear){if(setPremiumMenu(game,null)){overlay='';note('已撤下今晚的隐藏菜。')}return}
 const slot=e.target.closest('[data-edit-slot],[data-supper-slot]');if(slot){if(game.phase!=='menu'||slot.disabled)return;ui2Back=overlay==='ui2-menu'?'ui2-menu':'';cb3PickerVessel=cb3PickerTier='all';overlay=`menu:${slot.dataset.editSlot??slot.dataset.supperSlot}`;render();return}
 const pick=e.target.closest('[data-menu-pick]');if(pick){const [slot,id]=pick.dataset.menuPick.split(':');if(!selectMenuRecipe(game,Number(slot),id)){note('当前厨具未购买，或菜单超出厨位可覆盖的种类。');return}if(game.premiumMenu?.recipeId===id)setPremiumMenu(game,null);overlay=ui2Back;ui2Back='';note(`已上架 ${RECIPES[id].name}。`);return}
 const seat=e.target.closest('[data-seat]');if(seat){const id=+seat.dataset.seat,seatTarget=e.target.closest('[data-seat-index]');const seats=tableSeatState(game.service,id);const o=seatTarget?seats[Number(seatTarget.dataset.seatIndex)]:seats.find(Boolean);selectedOrderId=o?.id||null;note(o?`${CUSTOMERS[o.segment].name}：${o.recipeId?'点了'+RECIPES[o.recipeId].name:'正在挑选菜单'}。`:'这把椅子目前空着。');return}
 const station=e.target.closest('[data-station]');if(station){const pos=station.dataset.station,v=game.service,idx=['WOK','POT','CENTER'].indexOf(pos),slot=(v?.kitchenSnapshot||ensureKitchen(game).slots)[idx];if(!slot)return;const queue=v?v.queued.filter(id=>RECIPES[v.orders.find(o=>o.id===id)?.recipeId]?.station===slot.type).length:0;note(`${['左','右','中'][idx]}厨位：${cookName(slot.type)} Lv.${slot.level}，同类候餐 ${queue} 单。`);return}
 // Realtime field uses the thumb joystick; no grid click-to-walk.
 
});
// Mobile skills are explicitly tapped, even while the left thumb moves.
app.addEventListener('pointerdown',e=>{
 const btn=e.target.closest('#diner-special');
 if(!btn||btn.disabled||game.phase!=='service'||!game.service?.walkable)return;
 e.preventDefault();
 if(activateWalkableSpecial(game)){message='主厨技能发动！';flashUntil=performance.now()+1900;render()}
},{passive:false});
// Second-finger skill must work while the first finger owns the floating
// joystick. Mobile browsers do not always synthesize a click for multitouch.
function refreshFieldSkill(){
 const f=game.field,skill=app.querySelector('[data-act="skill"]');
 if(!skill||!f)return;
 const state=fieldSkillState(game),cooldown=skill.querySelector('#skill-cooldown');
 skill.disabled=state==='cooldown'||state==='locked'||state==='queued';
 if(skill.dataset.skillState!==state)skill.dataset.skillState=state;
 if(game.cb3Trial&&f.region!=='cloud'&&f.weapon?.type==='POT'){
  const aim=state==='ready'?(fieldPotTarget(f)?'locked':'search'):'';
  if(skill.dataset.potAim!==aim){
   skill.dataset.potAim=aim;
   skill.title=aim==='locked'?'已瞄准金圈中的敌人':aim==='search'?'靠近敌人，绕开掩体':'沸汤爆裂';
  }
 }
 skill.style.setProperty('--cooldown',((f.skillCd||0)/6.5*100).toFixed(2)+'%');
 if(cooldown){
  const label=state==='queued'?'待发':state==='window'?'可接':f.skillCd>0?
   (game.cb3Trial&&f.skillCd<=1?Math.ceil(f.skillCd*10)/10:Math.ceil(f.skillCd))+'s':'';
  cooldown.hidden=!label;
  if(cooldown.textContent!==label)cooldown.textContent=label;
 }
}
function pressFieldSkill(){
 if(t1Mode||overlay||document.hidden||app.querySelector('.nf-stage-dialogue'))return;
 if(requestFieldSkill(game)){
  if(fieldSkillState(game)!=='queued'){message=game.field.actionMessage;flashUntil=0;}
  refreshFieldSkill();
 }
}
app.addEventListener('pointerdown',e=>{const skill=e.target.closest('.field-skill');if(!skill||skill.disabled||game.phase!=='field'||!game.field?.action)return;
 if(e.button!==0)return;
 e.preventDefault();pressFieldSkill();
},{passive:false});
app.addEventListener('pointerdown',e=>{const a=e.target.closest('[data-tile]');if(a&&game.cook&&game.cook.tiles[+a.dataset.tile])drag={i:+a.dataset.tile,x:e.clientX,y:e.clientY};},{passive:true});
app.addEventListener('pointerup',e=>{if(!drag)return;const from=drag;drag=null;if(Math.hypot(e.clientX-from.x,e.clientY-from.y)<25)return;const to=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-tile]');if(to){tileSelected=null;note(moveTile(game,from.i,+to.dataset.tile)?'拖动翻炒成功。':'本拍只能换位一次。')}},{passive:true});
document.addEventListener('keydown',e=>{
 if(!t1Mode&&game.phase==='field'&&game.field?.ruin?.version===35&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat){
  const hot=e.key.toLowerCase();
  if(hot==='m'&&!overlay){e.preventDefault();action('fin-guide');return;}
  if((hot==='m'||hot==='escape')&&overlay.startsWith('fin-')){e.preventDefault();action('fin-back');return;}
  if(hot==='e'&&!overlay&&ruinAction(game.field)){e.preventDefault();action('fin-use');return;}
 }
 if(t1Mode==='title'&&t1Settings&&e.key==='Escape'){e.preventDefault();t1Click('back');return;}
 if(!overlay&&r42aSwitchOpen&&r42aPreparing()&&e.key==='Escape'){
  e.preventDefault();action('r42a-switch');return;
 }
 if(cb3TrialMode&&!t1Mode)hearthKey(e,app);
});
document.addEventListener('keydown',e=>{if(!t1Mode&&keyboardMovementAllowed(game,overlay)){const map={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};if(map[e.key]){e.preventDefault();keys.add(e.key)}}});
setInterval(()=>{if(t1Mode||document.hidden||overlay)return;if(game.phase==='service'&&game.service&&!game.service.walkable&&!game.service.paused&&!game.service.done&&!game.service.breakAt){tick(game,1);serviceTickAt=performance.now();if(game.service.done)message='今晚的顾客已经全部处理完毕，可以查看日报。';else if(game.service.breakAt){servicePanel='event';message='突发经营事件！请选择应对方案，或改菜单、备菜。';}render()}},750);
document.addEventListener('keyup',e=>keys.delete(e.key));
document.addEventListener('visibilitychange',()=>{if(leavingEncore)return;lastFrame=0;if(t1Mode){t2Last=performance.now();return;}if(document.hidden){releaseStick();livePanPointer=null;keys.clear();if(walking){clearInterval(walking);walking=null}if(game.phase==='service'&&game.service&&!game.service.paused){game.service.paused=true;game.service.clockAccumulator=0;releaseStick();message='已自动暂停营业，返回后继续。'}save(game,gameSaveKey)}else if(game.phase==='service'&&game.service?.walkable){render()}});
render();

// The simulation and visual rendering are decoupled: canvas runs each frame,
// the rules tick at a fixed delta, and HTML overlays rerender only on decisions.
function analogAxis(){let x=stick.x,y=stick.y;for(const key of keys){if(['ArrowLeft','a'].includes(key))x-=1;if(['ArrowRight','d'].includes(key))x+=1;if(['ArrowUp','w'].includes(key))y-=1;if(['ArrowDown','s'].includes(key))y+=1;}const l=Math.hypot(x,y);return l>1?[x/l,y/l]:[x,y]}
// Render progress derives from authoritative service seconds; a paused night
// cannot loop arrival or plate animations through an unrelated wall clock.
function restaurantSimTime(now){const v=game.service;if(!v)return gameClock;if(v.walkable)return v.time+(v.clockAccumulator||0);if(v.paused||v.breakAt||v.done)return v.time;return v.time+Math.max(0,Math.min(1,(now-(serviceTickAt||now))/750));}
let researchPreviewCache=null;
// Z2br: an optional scene or transient canvas error must not kill the RAF chain.
const sceneFrameErrors=new Map();
let nf10DinerFrame=null;
const nf10Perf=devMode&&entryParams.get('perf')==='1'?{last:0,start:0,intervals:[],work:[],draws:0,hud:null}:null;
function nf10ResetPerf(){if(nf10Perf){nf10Perf.last=0;nf10Perf.start=0;nf10Perf.intervals.length=0;nf10Perf.work.length=0;nf10Perf.draws=0;}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelFieldSkill(game.field);nf10DinerFrame=null;nf10ResetPerf();});
function nf10Measure(now,started){
 const p=nf10Perf;if(!p)return;
 if(!p.start)p.start=now;
 if(p.last&&now>p.last)p.intervals.push(now-p.last);
 p.last=now;p.work.push(performance.now()-started);
 if(now-p.start<1000)return;
 const stats=nf10FrameSummary(p.intervals,p.work,p.draws,now-p.start);
 globalThis.__oddpotPerformance={...stats,phase:t1Mode?'title':game.phase,overlay,backgroundFrozen:!!nf10DinerFrame?.frozen,renderer:document.documentElement.dataset.oddpot3d||'2d'};
 if(!p.hud){const h=document.createElement('pre');h.id='oddpot-perf';h.setAttribute('aria-hidden','true');Object.assign(h.style,{position:'fixed',top:'max(32px, env(safe-area-inset-top))',right:'4px',zIndex:'2147483647',padding:'5px',margin:'0',background:'#10251ee8',color:'#baffd8',font:'10px monospace',pointerEvents:'none'});document.body.append(h);p.hud=h;}
 p.hud.textContent='RAF '+stats.rafFPS.toFixed(1)+' fps | 1% low '+stats.low1.toFixed(1)+'\\nP50/P95 '+stats.p50.toFixed(1)+'/'+stats.p95.toFixed(1)+' ms | JS P95 '+stats.jsP95.toFixed(1)+'\\nDraw requests/s '+stats.sceneDrawsPerSecond.toFixed(1)+' | >25ms '+stats.longFrames+'\\n'+(t1Mode?'title':game.phase)+(nf10DinerFrame?.frozen?' | dialogue':'');
 p.start=now;p.intervals.length=0;p.work.length=0;p.draws=0;
}
function safeSceneFrame(name,draw){
 const key='frame-'+name,diagnostics=globalThis.__oddpotBuild?.sceneErrors;
 try{if(nf10Perf&&name!=='loop')nf10Perf.draws++;draw();sceneFrameErrors.delete(key);if(diagnostics)delete diagnostics[key];return true;}
 catch(error){const detail=String(error);if(sceneFrameErrors.get(key)!==detail){sceneFrameErrors.set(key,detail);console.warn('Oddpot frame recovery',name,error);}if(diagnostics)diagnostics[key]=detail;return false;}
}
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden){lastFrame=0;return;}
 const started=nf10Perf?performance.now():0;
 safeSceneFrame('loop',()=>advanceFrame(now));
 if(nf10Perf)nf10Measure(now,started);
}
function advanceFrame(now){if(t1Mode){if(!document.hidden)t1Frame(now);lastFrame=now;return;}
 if(kitchenMix)safeSceneFrame('storybook',()=>storyFrame(now,(hearthStories()||inHarbor(game))?game:null,overlay));
 if(leavingEncore)return;
 if(inHarbor(game)&&game.phase==='service'&&!overlay){const ticket=app.querySelector('.port-ticket');if(ticket){const status=portTicketMarkup(game);if(ticket.dataset.content!==status){ticket.innerHTML=status;ticket.dataset.content=status;}}}
 if(game.finale35?.page==='fire'&&overlay==='chapter')tickFinalFire(app,game,now);
 if(t2FadeAt){const p=Math.min(1,(now-t2FadeAt)/450);t2Curtain(1-p);if(p>=1)t2FadeAt=0;}const elapsed=Math.max(0,(now-(lastFrame||now))/1000),delta=Math.min(.045,elapsed);lastFrame=now;gameClock=nf10SceneClock(gameClock,delta,overlay==='ld-life'&&!!app.querySelector('.nf-stage-dialogue')&&!t2FadeAt);
 if(game.nfVisit&&!document.hidden&&!overlay&&!t2FadeAt&&app.querySelector('#diner-canvas')){const e=ldLifeOffer(game),result=nfVisitAdvance(game,e,Math.min(1,elapsed),globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false);const visitCanvas=app.querySelector('#diner-canvas');if(visitCanvas){visitCanvas.dataset.nfVisitStage=game.nfVisit?.stage||'';visitCanvas.dataset.nfVisitElapsed=String(game.nfVisit?.elapsed||0);}if(result==='story'){render();return;}if(result==='talk'&&nfDialogueOpen(game,e)){overlay='ld-life';ui2Back='';render();return;}if(result==='left'){render();return;}}
 if(game.phase==='field'&&game.field?.action&&game.field.segmentStatus!=='choice'&&!document.hidden&&!overlay){
  const [dx,dy]=analogAxis(),evt=stepActionField(game,dx,dy,delta);
  if(evt==='harvest'&&(game.field?.voyage||game.field?.nodes?.some(n=>n.key==='target'&&n.claimed))){releaseStick();render();}
  if(evt==='nf_rescue'){releaseStick();render();}
  else if(evt==='field_event'){message='在野外遇见流浪调味师：选择交换、调查或离开。';releaseStick();render()}
  else if(game.phase!=='field'){releaseStick();message='探索结束：只损失本次背包收获，原仓库安全。';render()}
  else {const f=game.field;const hp=app.querySelector('.field-hp');if(hp){if(hp.dataset.hp!==String(f.hp)){hp.dataset.hp=String(f.hp);hp.innerHTML=z2a2Health(f.hp);hp.setAttribute('aria-label','生命 '+f.hp+'/3');}hp.classList.toggle('taking-hit',(f.hitFlash||0)>0);}
   const count=app.querySelector('#field-bag-count');if(count){
    const used=fieldBagSlotsUsed(f),limit=f.capacity||8,value=used+'/'+limit;
    if(value!==count.textContent)count.textContent=value;
    if(count.parentElement.dataset.full!==String(used>=limit))count.parentElement.dataset.full=String(used>=limit);
   }
   if(f.ruin?.version===35)tickJourney(app,f,ruinAction(f));
   else if(f.ruin)chapterUpdate(app,f);
   else if(f.hearthStep&&!f.voyage){
    hearthGuide(app,f);
    const home=app.querySelector('.action-field-dock [data-act="retreat"]'),sub=home?.querySelector('small');
    const hint=hearthPackHint(f);
    if(sub&&sub.textContent!==hint){sub.textContent=hint;home.setAttribute('aria-label','回店 · '+hint);}
   }
   const timer=app.querySelector('#z2a2-clock-value');if(timer){const stamp=f.voyage?f.zoneTitle:(f.segmentIndex||1)+'/3 · '+Math.floor(f.elapsed)+'s';if(timer.textContent!==stamp)timer.textContent=stamp;}const bento=app.querySelector('#v063-bento-effect');if(bento&&f.bento)bento.textContent=f.bento.used?'已触发':'待触发';
   refreshFieldSkill();
   const shieldStatus=app.querySelector('#v082-shield-status');if(shieldStatus){
    shieldStatus.hidden=f.weapon?.type!=='WOK';
    const shieldValue=shieldStatus.querySelector('#z2a2-shield-value');if(shieldValue){const label=f.shieldCharge!==false?'就绪':'蓄能 '+Math.ceil(f.shieldCooldown||0)+'s';if(label!==shieldValue.textContent)shieldValue.textContent=label;}
    shieldStatus.classList.toggle('charging',f.shieldCharge===false);
   }
   const rescueGoal=app.querySelector('.nf09-rescue-goal');if(rescueGoal)rescueGoal.hidden=f.nfRescue?.status!=='trapped';const fieldNote=app.querySelector('#field-action-notice');if(fieldNote){const picking=f.harvestProgress>0&&!(f.actionMessageTTL>0)&&!app.querySelector('.hl-trail:not([hidden])');
    fieldNote.hidden=!picking&&!(f.actionMessageTTL>0);
    if(picking){
     const harvest='停留采集 · '+(Math.ceil((HARVEST_SECONDS-f.harvestProgress)*10)/10).toFixed(1)+' 秒';
     if(fieldNote.textContent!==harvest){fieldNote.dataset.tone='info';fieldNote.textContent=harvest;}
    }
    else if(!fieldNote.hidden){
     const raw=f.elapsed<2&&!f.hearthStep?'移动 · 自动采集 / 攻击':f.actionMessage;
     const text=(game.cb3Trial?raw.replace(/^(?:🌀|🔥|🍲|🍱|☁️?)\s*/u,''):raw).slice(0,36);
     if(fieldNote.textContent!==text){
      fieldNote.dataset.tone=/扑啄来了|侧身|闪开|躲开|避开|撞来|生命不足/.test(text)?'alert':
       /采到|获得|擦身成功|扑空|追击|击退/.test(text)?'success':'info';
      fieldNote.textContent=text;
     }
    }};
  }
 }
 if(game.phase==='service'&&game.service?.walkable){
   const v=game.service,h=v.hero;
   // Old active shifts may have saved the player inside a newly aligned counter.
   if(h&&dinerBlocked(h.x,h.y,game)){const g=dinerFloor(game);if(!g.pier&&h.y>=g.geometry.counterTop&&h.y<=g.geometry.counterBottom){h.y=g.geometry.counterBottom+.013;}}
   const canMove=!document.hidden&&!overlay&&!v.paused&&!v.breakAt&&!v.done&&!game.cook;
   if(canMove){
     const [dx,dy]=analogAxis();walkServiceHero(h,dx,dy,delta,game);
     advanceWalkableInteraction(game,delta);
     v.clockAccumulator=(v.clockAccumulator||0)+delta;
     if(v.clockAccumulator>=1){
       v.clockAccumulator-=1;
       const hadPrep=v.events.some(e=>e.type==='prep_used');
       tick(game,1);
       if(nfProgressive(game)&&game.cycle===1&&game.day===1&&!hadPrep&&v.events.some(e=>e.type==='prep_used')){message='已使用备餐，省去现场制作';flashUntil=performance.now()+1900;}
       serviceTickAt=now;
       if(v.breakAt){v.clockAccumulator=0;releaseStick();message='突发经营事件：请选择一项应对方案';render();}
       else if(v.done){message='今晚营业结束，查看营业日报';render();}
       else render();
     }
   }else if(h)h.moving=false;
   const guide=dinerGuide(game),title=app.querySelector('#v4d-guide-title'),detail=app.querySelector('#v4d-guide-detail'),progress=app.querySelector('#v4d-guide-progress');if(title&&guide){const gi=app.querySelector('#z2a2-guide-icon'),kind=guide.mode==='serve'?'carry':guide.mode==='pickup'?'plate':'cook';if(gi&&gi.dataset.kind!==kind){gi.dataset.kind=kind;gi.innerHTML=z2a2Icon(kind);}const dish=RECIPES[guide.recipeId]?.name||'料理',cue=hearthGuideCopy(game,guide);const heading=cue?cue.title:guide.mode==='serve'?'送至 '+(guide.table+1)+' 号桌 · '+dish:guide.mode==='pickup'?'取餐 · '+dish:v.orders.some(o=>o.status==='queued')?'有订单待制作':v.orders.some(o=>o.status==='cooking')?'料理制作中':'营业进行中';const instruction=cue?cue.detail:guide.mode==='serve'?(guide.near?'停留片刻，自动上菜':'前往高亮桌位，靠近即可送餐'):guide.mode==='pickup'?(guide.near?'停留片刻，自动取餐':'前往左侧出餐台，靠近即可取餐'):v.orders.some(o=>o.status==='queued')?'移动到有订单的厨位，停留自动接手':v.orders.some(o=>o.status==='cooking')?'等待出锅，成品将标出取餐位置':'等待客人点单';
     if(title.textContent!==heading)title.textContent=heading;
     if(detail.textContent!==instruction)detail.textContent=instruction;
     detail.hidden=false;if(progress){progress.hidden=!guide.near||guide.mode==='cook';progress.style.setProperty('--v4d-fill',Math.round(guide.progress*100)+'%');}}
   const skill=app.querySelector('#diner-special'),info=canMove?walkableSpecial(game):null;
   if(skill)syncHearthRelay(skill,canMove?game:null);
   if(skill){
     skill.hidden=!canMove;skill.dataset.skillState=info?(info.available?'ready':'energy'):'idle';
     if(info){const kind=info.kind==='burst'?'cook':'soothe',sig=kind+':'+info.energy;if(skill.dataset.iconSig!==sig){skill.dataset.iconSig=sig;skill.innerHTML=z2a2Icon(kind)+'<span>'+(info.kind==='burst'?'全力烹饪':'紧急安抚')+'</span><small>'+z2a2Icon('energy')+info.energy+'</small>';}skill.disabled=!info.available;
       skill.setAttribute('aria-label',info.kind==='burst'?'全力烹饪，消耗2点精力':'紧急安抚，消耗1点精力')}else{skill.disabled=true;if(skill.dataset.iconSig!=='idle'){skill.dataset.iconSig='idle';skill.innerHTML=z2a2Icon('cook')+'<span>主厨技能</span><small>待命</small>';}skill.setAttribute('aria-label','主厨技能，当前不可用');}
   }
 }
 if(['v063-live','v014c-grill'].includes(game.cook?.mode)&&!document.hidden&&!overlay){
  // Research uses bounded wall-clock substeps, even when the 3D renderer is slow.
  let auto=null,remaining=game.cook.cbTiming?Math.min(.25,elapsed):delta;
  remaining=hearthCookTick(app,game.cook,remaining);
  while(remaining>1e-6&&game.cook&&!auto){const step=Math.min(.1,remaining);auto=stepLiveResearch(game,step);remaining-=step;}
  if(auto){message=auto.sellable?'自动出锅：'+auto.recipeName+' · '+auto.styleLabel:'自动出锅失败：'+auto.reason;render();}
  else if(game.cook?.mode==='v014c-grill'){
   const p=grillCookPreview(game),clock=app.querySelector('#v014c-clock');researchPreviewCache=p;if(clock)clock.textContent=p.lane?p.elapsed.toFixed(1)+'s':'未入炉';
   const finish=app.querySelector('[data-act="live-finish"]');if(finish)finish.disabled=p.elapsed<1.2;
   for(const item of p.items){
    const row=app.querySelector('[data-grill-id="'+item.id+'"]');if(row)row.dataset.heatTone=item.tone;
    const state=app.querySelector('[data-grill-state="'+item.id+'"]');if(state&&p.lane)state.textContent=item.state;
    for(const [face,value] of [['front',item.frontProgress],['back',item.backProgress]]){
     const bar=app.querySelector('[data-grill-'+face+'="'+item.id+'"]');if(bar)bar.style.setProperty('--fill',value+'%');
    }
   }
   const status=app.querySelector('#v014c-status');const cue=hearthFinishCue(game.cook);
   if(cue&&status){status.dataset.heatTone=cue.tone;status.textContent=cue.label+' · '+cue.details;}
   if(finish&&cue)finish.dataset.fire=cue.state;
   if(!cue&&status&&p.lane)status.textContent=p.items.some(x=>x.state==='焦糊')?'焦糊！快出炉':p.items.every(x=>x.state==='熟透')?'双面熟透 · 可以出炉':'烤制中 · 留意正反面';
  }
  else{
   const c=game.cook,clock=app.querySelector('#v063-clock');if(clock)clock.textContent=c.elapsed.toFixed(1)+'s / 19s';
   const finish=app.querySelector('[data-act="live-finish"]');if(finish)finish.disabled=c.elapsed<1.2||!c.dropped.length;
   const indicators=(researchPreviewCache=liveCookPreview(game))?.indicators||[];
   for(const item of indicators){
     const node=app.querySelector('[data-live-status="'+item.id+'"]');
     if(node){node.textContent=item.state;node.closest('[data-heat-tone]')?.setAttribute('data-heat-tone',item.tone);const sides=node.closest('.v063-drop')?.querySelector('.v014b-sides');if(sides)sides.textContent='正面 '+(item.frontProgress||0)+'% · 反面 '+(item.backProgress||0)+'%';}
     const fill=app.querySelector('[data-heat-fill="'+item.id+'"]');if(fill)fill.style.width=item.progress+'%';
   }
   const hint=hearthFinishCue(c);
   if(hint&&finish)finish.dataset.fire=hint.state;
   const summary=hint||liveHeatSummary(indicators),cue=app.querySelector('#v103-heat-status');
   if(cue){cue.dataset.heatTone=summary.tone;
     const label=app.querySelector('#v103-heat-label'),detail=app.querySelector('#v103-heat-detail');
     if(label)label.textContent=summary.label;if(detail)detail.textContent=summary.details;
   }
   const pan=app.querySelector('.v063-live-pan');
   if(pan&&!pan.dataset.y4bActive){
     const motion=livePanMotion(c,{width:pan.clientWidth||310,height:pan.clientHeight||180});
     const bowl=pan.querySelector('.v063-bowl');
     if(bowl)bowl.style.transform='translate(-50%,-50%) translateY('+motion.panLift.toFixed(1)+'px) rotate('+motion.panRotation.toFixed(1)+'deg)';
     // One authoritative motion pose per real dropped ingredient:
     // never append animated clones, duplicate sprites or trailing frames.
     for(const food of motion.items){
       const node=pan.querySelector('[data-live-icon="'+food.id+'"]');if(!node)continue;
       node.style.transform='translate(-50%,-50%) translate('+food.x.toFixed(1)+'px,'+food.y.toFixed(1)+'px) rotate('+food.rotation.toFixed(1)+'deg) scale('+food.scale.toFixed(3)+')';
     }
     const glow=pan.querySelector('.v063-pan-glow');
     if(glow)glow.style.opacity=motion.glow.toFixed(3);
     const ripple=pan.querySelector('.v063-pan-ripple');
     if(ripple){ripple.style.opacity=motion.ripple.toFixed(3);ripple.style.transform='translate(-50%,-50%) scale('+(1+motion.ripple*.36).toFixed(3)+')';}
     const broth=pan.querySelector('.v063-broth');
     if(broth)broth.style.transform='scale('+motion.brothScale.toFixed(3)+')';
     const steam=pan.querySelector('.v063-steam');
     if(steam)steam.style.transform='translateY(-'+((motion.steam-1)*12).toFixed(1)+'px) scale('+motion.steam.toFixed(2)+')';
     const label=pan.querySelector('.v063-action-indicator');
     if(label){label.textContent=motion.actionLabel||'';label.style.opacity=motion.actionOpacity.toFixed(3);}
   }
  }
 }
 const researchNote=app.querySelector('#r3-research-feedback');if(researchNote&&now>flashUntil&&researchNote.dataset.active==='true'){researchNote.dataset.active='false';researchNote.textContent='留意食材熟度与火候';}
 const notice=app.querySelector('#ingame-notice');if(notice&&now>flashUntil)notice.hidden=true;const transient=app.querySelector('.game-toast');if(transient&&now>flashUntil)transient.hidden=true;
 const theatre=app.querySelector('#fin-world');
 if(theatre){
  const page=theatre.dataset.shot;
  globalThis.__oddpotY4bRenderer?.leave();
  globalThis.__oddpotDepartureRenderer?.leave();
  const rendered=globalThis.__oddpotFinale&&safeSceneFrame('finale',()=>globalThis.__oddpotFinale.draw(theatre,game,page,now));
  if(!rendered||!theatre.querySelector('canvas')){
   const canvas=app.querySelector('#fin-fallback');
   if(canvas){
    if(theatre.closest('[data-voyage="true"]')&&['vista','sky','quip','wash','pick','fire','steam','gift','crumb'].includes(page)){
     const layer=theatre.closest('.fin-screen');
     layer.classList.add('pier-flat');
     const cast=layer.querySelector('template.pier-cast');
     if(cast)cast.replaceWith(cast.content.cloneNode(true));
    }else if(game.field?.action&&(game.finale35?.edition===37?['rest','answer']:['rest','answer','pick','fire','steam']).includes(page)){
     safeSceneFrame('forest',()=>drawField(canvas,game,gameClock));
    }else{
     const visit=['sky','gift','crumb'].includes(page)||game.finale35?.edition===37&&['vista','quip','wash','pick','fire','steam'].includes(page);
     safeSceneFrame('diner',()=>drawDiner(canvas,{...game,phase:'forecast',activeWorld:visit?'cloud':'hearth',service:null,nfVisit:null,z2ed1FullRoom:true},gameClock));
     if(visit&&page!=='vista')drawBaker(canvas,gameClock,['gift','crumb'].includes(page));
    }
   }
  }else{
   theatre.closest('.pier-flat')?.classList.remove('pier-flat');
   globalThis.__oddpotY2Renderer?.leave();globalThis.__oddpotY3Renderer?.leave();
  }
  return;
 }
 globalThis.__oddpotFinale?.leave();
 const forest=app.querySelector('#forest-canvas'),diner=app.querySelector('#diner-canvas'),research3d=globalThis.__oddpotY4bRenderer,departure3d=globalThis.__oddpotDepartureRenderer;
 // Release inactive contexts before the next scene allocates its context.
 if(!forest)globalThis.__oddpotY3Renderer?.leave();if(!diner)globalThis.__oddpotY2Renderer?.leave();if(game.phase!=='research')research3d?.leave();
 if(forest)safeSceneFrame('forest',()=>drawField(forest,game,gameClock));
 if(diner){
  // Only an actual RPG dialogue can freeze the already rendered 3D backdrop.
  // Loading/fallback, live actions, canvas replacement, resize and retry keep drawing.
  const dialogue=overlay==='ld-life'&&app.querySelector('.nf-stage-dialogue');
  const frozen=!!dialogue&&!t2FadeAt;
  const current=frozen?{frozen,ready:document.documentElement.dataset.oddpot3d==='active',canvas:diner,width:diner.clientWidth,height:diner.clientHeight,dpr:devicePixelRatio||1,step:dialogue.dataset.nfStep,renderer:globalThis.__oddpotY2Renderer}:null;
  if(dialogue&&dialogue.querySelector('#storybook-scene[data-lens="counter"]')){
   // The close camera already drew the live room. Don't compile a second
   // view and stall the first line, or overwrite the acting pose.
   nf10DinerFrame=null;
  }else if(!current||nf10DinerDrawRequired(nf10DinerFrame,current)){
   const ok=safeSceneFrame('diner',()=>drawDiner(diner,['forecast','menu','prep','upgrade','report'].includes(game.phase)?{...game,z2ed1FullRoom:true}:game,gameClock,restaurantSimTime(now)));
   nf10DinerFrame=ok&&current?{...current,ready:document.documentElement.dataset.oddpot3d==='active'}:null;
  }
 }else nf10DinerFrame=null;
 if(game.phase==='research')safeSceneFrame('research',()=>research3d?.draw(app,game,researchPreviewCache,now,!game.cook&&!game.researchReceipt&&formalCBChapter(game)?{type:z2bMethod(),ids:selectedIngredients}:null));
 if(game.phase==='field'&&!game.field)safeSceneFrame('departure',()=>departure3d?.draw(app,game,now));else departure3d?.leave();
 for(const [name,present] of [['forest',!!forest],['diner',!!diner],['research',game.phase==='research']])if(!present){const key='frame-'+name;sceneFrameErrors.delete(key);if(globalThis.__oddpotBuild?.sceneErrors)delete globalThis.__oddpotBuild.sceneErrors[key];}
 if(now-lastSave>1400&&(game.phase==='field'||['v063-live','v014c-grill'].includes(game.cook?.mode)||game.phase==='service'&&game.service?.walkable)){save(game,gameSaveKey);lastSave=now}
}
requestAnimationFrame(frame);
// Z1: one selection policy for every game surface, including restaurant.
function editableGameTarget(target){return !!target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[data-allow-selection]');}
function fieldGestureSurface(target){
 if(!target?.closest)return false;
 if(target.closest('button,select,input,textarea,[contenteditable],[data-allow-selection],.field-event,.sheet,.modal,[role="dialog"],a,summary'))return false;
 return !!target.closest('.action-forest,.action-field-dock');
}
function dinerGestureSurface(target){
 return !!target?.closest?.('.diner-world')&&!target.closest('button,select,input,textarea,[contenteditable],[data-allow-selection],[data-seat],[data-station],.sheet,.modal,[role="dialog"],a,summary');
}
function playingFieldGestures(){return game.phase==='field'&&!!game.field?.action&&!game.field.finished&&!game.field.activeEvent&&game.field.segmentStatus!=='choice'&&!overlay;}
function playingDinerGestures(){const v=game.service;return game.phase==='service'&&!!v?.walkable&&!v.paused&&!v.breakAt&&!v.done&&!game.cook&&!overlay;}
function playingGameGestures(){return playingFieldGestures()||playingDinerGestures();}
function panGestureSurface(target){return game.phase==='research'&&game.cook?.mode==='v063-live'&&!overlay&&!!target?.closest?.('[data-live-pan]')&&!target.closest('button,select,input,textarea,a,[contenteditable],[data-allow-selection],.sheet,[role="dialog"]');}
function clearThumbSelection(){
 const selected=window.getSelection?.();if(!selected||selected.isCollapsed)return;
 const node=n=>n?.nodeType===1?n:n?.parentElement;
 const a=node(selected.anchorNode),b=node(selected.focusNode);
 if((app.contains(a)||app.contains(b))&&!editableGameTarget(a)&&!editableGameTarget(b))selected.removeAllRanges();
}
// Cancel native long-press only for fingers that START on a gesture surface.
// A second finger on a skill, dialog, input or scroll list stays native.
app.addEventListener('touchstart',e=>{
 for(const touch of e.changedTouches||[]){const target=touch.target||e.target;
  if(((playingFieldGestures()&&fieldGestureSurface(target))||(playingDinerGestures()&&dinerGestureSurface(target)))&&stickOrigin(stickMode,stickSurfaceRect(),touch.clientX,touch.clientY)||panGestureSurface(target))gestureTouches.add(touch.identifier);
 }
 if(!Array.from(e.changedTouches||[]).some(t=>gestureTouches.has(t.identifier)))return;
 if(e.cancelable)e.preventDefault();clearThumbSelection();
},{passive:false});
app.addEventListener('touchmove',e=>{
 if(stick.pointer===null&&!livePanPointer&&!gestureTouches.size)return;
 if(!Array.from(e.changedTouches||[]).some(t=>gestureTouches.has(t.identifier)))return;
 if(e.cancelable)e.preventDefault();clearThumbSelection();
},{passive:false});
for(const name of ['touchend','touchcancel'])app.addEventListener(name,e=>{for(const t of e.changedTouches||[])gestureTouches.delete(t.identifier);},{passive:true});
function suppressGameSelection(e){if(!editableGameTarget(e.target)){if(e.cancelable)e.preventDefault();clearThumbSelection();}}
app.addEventListener('selectstart',suppressGameSelection,true);
app.addEventListener('contextmenu',suppressGameSelection,true);
app.addEventListener('dragstart',suppressGameSelection,true);
document.addEventListener('selectionchange',()=>{if(stick.pointer!==null||livePanPointer||gestureTouches.size)clearThumbSelection();});
// Floating analog: anchored at finger-down anywhere on the forest canvas.
// Pointer capture stays on #app, which does not get replaced during scene updates.
function stickSurfaceRect(){
 const r=app.querySelector(game.phase==='service'?'.diner-world':'.action-forest')?.getBoundingClientRect();if(!r||game.phase!=='service')return r;
 const band=app.querySelector('.r3-service-band')?.getBoundingClientRect();if(!band)return r;
 // Restrict only the fixed anchor, not the 3D camera or floating joystick.
 const bottom=Math.max(r.top+100,Math.min(r.bottom,band.top-4));
 return {left:r.left,right:r.right,top:r.top,bottom,width:r.width,height:bottom-r.top};
}
function paintStick(){
 const pad=app.querySelector('#field-stick, #diner-stick'),knob=app.querySelector('#field-stick-knob, #diner-stick-knob');if(!pad)return;
 const rect=stickSurfaceRect(),fixed=stickMode==='fixed'&&playingGameGestures()&&!!rect;
 const a=stick.pointer!==null?{x:stick.originX,y:stick.originY}:fixed?fixedStickAnchor(rect):null;
 const skill=app.querySelector('.r32-skill-float');
 if(skill&&rect){const anchor=fixedStickAnchor(rect),stage=skill.parentElement.getBoundingClientRect();
  skill.style.setProperty('--r32-skill-x',(rect.right-(anchor.x-rect.left)-stage.left)+'px');
  skill.style.setProperty('--r32-skill-y',(anchor.y-stage.top)+'px');
 }
 pad.classList.toggle('active',!!a);pad.classList.toggle('z2ed0-fixed',fixed);
 pad.style.left=(a?.x??-100)+'px';pad.style.top=(a?.y??-100)+'px';
 if(knob)knob.style.transform=`translate(${stick.knobX}px,${stick.knobY}px)`;
}
function releaseStick(){
 const pointer=stick.pointer;stick.pointer=null;stick.phase=null;stick.x=stick.y=stick.knobX=stick.knobY=0;gestureTouches.clear();
 if(pointer!==null){try{if(app.hasPointerCapture(pointer))app.releasePointerCapture(pointer);}catch{}clearThumbSelection();}
 paintStick();
}
function updateStick(e){
 const v=joystickVector(stick.originX,stick.originY,e.clientX,e.clientY,54,9);
 stick.x=v.x;stick.y=v.y;stick.knobX=v.knobX;stick.knobY=v.knobY;
 const knob=app.querySelector('#field-stick-knob, #diner-stick-knob');
 if(knob)knob.style.transform=`translate(${v.knobX}px,${v.knobY}px)`;
}
app.addEventListener('pointerdown',e=>{
 const serviceReady=playingDinerGestures(),fieldReady=playingFieldGestures();
 if(!(serviceReady||fieldReady)||overlay||stick.pointer!==null)return;
 // The scene is the input surface. Do not steal events from active buttons or dialogs.
 if(!(serviceReady?dinerGestureSurface(e.target):fieldGestureSurface(e.target))||e.button!==0)return;
 const origin=stickOrigin(stickMode,stickSurfaceRect(),e.clientX,e.clientY);if(!origin)return;
 if(e.cancelable)e.preventDefault();clearThumbSelection();stick.pointer=e.pointerId;stick.phase=game.phase;stick.originX=origin.x;stick.originY=origin.y;paintStick();
 try{app.setPointerCapture(e.pointerId)}catch{}
 updateStick(e);
},{passive:false});
app.addEventListener('pointermove',e=>{
 if(stick.pointer!==e.pointerId)return;if(!playingGameGestures()||stick.phase!==game.phase){releaseStick();return;}if(e.cancelable)e.preventDefault();updateStick(e);
},{passive:false});
for(const name of ['pointerup','pointercancel','lostpointercapture'])app.addEventListener(name,e=>{if(stick.pointer===e.pointerId)releaseStick();});
window.addEventListener('blur',()=>{cancelFieldSkill(game.field);releaseStick();livePanPointer=null;drag=null;keys.clear();});
window.addEventListener('resize',()=>{if(stick.pointer!==null)releaseStick();else paintStick();});
window.addEventListener('pointerup',e=>{if(stick.pointer===e.pointerId)releaseStick();});
window.addEventListener('pointercancel',e=>{if(stick.pointer===e.pointerId)releaseStick();if(livePanPointer?.id===e.pointerId)livePanPointer=null;});

// Cooking gestures are optional alternatives to the two action buttons.
app.addEventListener('pointerdown',e=>{
 if(!panGestureSurface(e.target)||livePanPointer)return;
 if(e.cancelable)e.preventDefault();clearThumbSelection();
 livePanPointer={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0,lastX:e.clientX,lastY:e.clientY};
},{passive:false});
app.addEventListener('pointermove',e=>{
 if(!livePanPointer||livePanPointer.id!==e.pointerId)return;
 if(e.cancelable)e.preventDefault();
 livePanPointer.travel+=Math.hypot(e.clientX-livePanPointer.lastX,e.clientY-livePanPointer.lastY);
 livePanPointer.lastX=e.clientX;livePanPointer.lastY=e.clientY;
},{passive:false});
app.addEventListener('pointerup',e=>{
 const p=livePanPointer;if(!p||p.id!==e.pointerId)return;
 livePanPointer=null;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;
 const type=game.cook?.vessel==='WOK'?(dy<-38&&Math.abs(dx)<145?'toss':p.travel>75?'flip':null):
   (p.travel>95&&Math.hypot(dx,dy)<80?'gentle':dy>45?'reduce':null);
 if(type&&performLiveAction(game,type))note('掌勺动作已记录，看看出锅会有什么新风味。');
},{passive:false});

// Close a reference drawer without altering the underlying game phase.
document.addEventListener('keydown',e=>{if(!overlay){if(game.phase==='report')drawerTab(e,app.querySelector('.z2ed1-result'),document.activeElement);else if(game.phase==='field'&&(game.field?.segmentStatus==='choice'||game.field?.activeEvent))drawerTab(e,app.querySelector('.z2ed3-field-dialog,.field-event'),document.activeElement);return}if(e.key==='Escape'){e.preventDefault();action('close-sheet');return;}drawerTab(e,app.querySelector('.z2c13-sheet'),document.activeElement);});

// Only warm real current/next actors after the startup title has painted.
globalThis.__oddpotWarmInitialPortraits=()=>{if(!cb3TrialMode||document.hidden)return;const offer=ldLifeOffer(game),d=nfStoryActive(game)||nfDialogueActive(game,offer),actor=offer?.actor;nfWarmPortraits(d?[...nfDialogueCast(d),...d.lines.slice(d.cursor)]:[{sprite:'chef',speaker:'主厨',actorId:'kett'},...(actor?[{sprite:actor.sprite,speaker:actor.name}]:[])]);};
globalThis.__oddpotPortraitStats=nfPortraitLoadStats;
