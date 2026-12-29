from pathlib import Path
from html import escape
import base64,json,re
root=Path(__file__).resolve().parent.parent
css=(root/'src/ingredient_icons_v011g.css').read_text()+'\n'+(root/'src/style.css').read_text()+'\n'+(root/'src/mobile_ux_043.css').read_text()+'\n'+(root/'src/hud_044.css').read_text()+'\n'+(root/'src/kitchen_050.css').read_text()+'\n'+(root/'src/staff_05b.css').read_text()+'\n'+(root/'src/diner_05c.css').read_text()+'\n'+(root/'src/diner_05d.css').read_text()+'\n'+(root/'src/diner_05e.css').read_text()+'\n'+(root/'src/cooking_v063.css').read_text()+'\n'+(root/'src/walkable_restaurant_v07.css').read_text()+'\n'+(root/'src/restaurant_scene_v075.css').read_text()+'\n'+(root/'src/forecast_home_v076.css').read_text()+'\n'+(root/'src/first_day_guide_v013j.css').read_text()+'\n'+(root/'src/diner_polish_v078.css').read_text()+'\n'+(root/'src/field_v08.css').read_text()+'\n'+(root/'src/field_biomes_v081.css').read_text()+'\n'+(root/'src/field_pacing_v082.css').read_text()+'\n'+(root/'src/field_touch_v083.css').read_text()+'\n'+(root/'src/combat_feedback_v084.css').read_text()
css+='\n'+(root/'src/field_encounters_v011c.css').read_text()
css+='\n'+(root/'src/portal_v015.css').read_text()
css+='\n'+(root/'src/restaurant_star_v012a.css').read_text()
css+='\n'+(root/'src/restaurant_management_v012c.css').read_text()
css+='\n'+(root/'src/crew_appearance_v012d.css').read_text()
css+='\n'+(root/'src/restaurant_growth_v012e.css').read_text()
css+='\n'+(root/'src/third_kitchen_v013a.css').read_text()
css+='\n'+(root/'src/full_game_ui_v014.css').read_text()
css+='\n'+(root/'src/grill_v014b.css').read_text()+'\n'+(root/'src/grill_v014c.css').read_text()
css+='\n'+(root/'src/formal_ui_v2.css').read_text()
for name in ('hearth_ui','hearth_cooking','hearth_diner','finale','chapter_scene','art32_live','art32_kitchen','art32_sheets','art32_base','storybook','cloud_diner','harbor','harbor_portraits'):
 sheet=(root/'src'/(name+'.css')).read_text(encoding='utf-8')
 if name in ('finale','harbor'):
  pier='data:image/webp;base64,'+base64.b64encode((root/'assets/brand/cloud-pier.webp').read_bytes()).decode('ascii')
  sheet=sheet.replace('../assets/brand/cloud-pier.webp',pier)
  if name=='harbor':
   chart='data:image/webp;base64,'+base64.b64encode((root/'assets/brand/skyways-cloud02.webp').read_bytes()).decode('ascii')
   sheet=sheet.replace('../assets/brand/skyways-cloud02.webp',chart)
 if name=='hearth_ui':
  valley='data:image/webp;base64,'+base64.b64encode((root/'assets/brand/hearth-valley.webp').read_bytes()).decode('ascii')
  sheet=sheet.replace('../assets/brand/hearth-valley.webp',valley)
 css+='\n'+sheet
def inline_story_asset(match):
 asset=root/'assets'/match.group('file')
 mime='audio/mpeg' if asset.suffix=='.mp3' else 'image/webp'
 return repr(f'data:{mime};base64,'+base64.b64encode(asset.read_bytes()).decode('ascii'))

story_asset=re.compile(
 r"""new URL\(\s*(['"])\.\./assets/(?P<file>(?:portraits|brand|harbor-menu)/[\w-]+\.webp|audio/[\w-]+\.mp3)\1\s*,\s*import\.meta\.url\s*\)\.href"""
)
story_modules=('storybook.js','soundscape.js','story_direction.js')
code=[]
for path in ('recipe_profiles_v063.js','data.js','grill_cooking_v014b.js','grill_cooking_v014c.js','cooking_v063.js','cook_motion_v063.js','restaurant_scene_v075.js','home_kitchen_v013j.js','first_day_guide_v013j.js','recipe_value_v013j.js','walkable_restaurant_v07.js','field_rules_v011a.js','field_biomes_v081.js','field_encounter_plan_v011b.js','field_world_v011b1.js','field_camera_v011b1.js','field_combat_feedback_v084.js','field_encounters_v011c.js','restaurant_star_v012a.js','restaurant_second_star_v013d.js','restaurant_third_star_v015.js','restaurant_management_v012c.js','restaurant_demand_v012e.js','field_target_v012f.js','cooking_formulas_p1.js','cooking_quality_r1.js','cb3_migration_a1.js','cb_build_rules.js','cb3_formal_data.js','street_pledges.js','chapter_one.js','hearth_ruin.js','kiln_sentries.js','field_sentries.js','kiln_maze.js','cloud_islands.js','cloud_voyage.js','cloud_navigation.js','cloud_diner.js','engine.js','field_bosses_v011g.js','field_ecology_v011b2.js','field_hit_response_v011h.js','field_steam_v015e.js','field_landmark.js','field_v04.js','ingredient_icon_art20.js','ingredient_icons_v011g.js','field_encounter_ui_v011c.js','pixels_v041.js','crew_portraits_v012d.js','guest_portraits_v104.js','controls_v041.js','ui_foundation_z2ed0.js','first_shift.js','diner_ambience_v077.js','outdoor_queue_speech_v012f.js','field_pose_v083.js','field_world_render_v011b1.js','field_pixel_herb_v011c.js','field_hybrid_meadow_v011e.js','field_hybrid_biomes_v011f.js','guardian_fx.js','field_maze.js','field_hearth_ruin.js','field_effects_v011e2.js','field_cookware_v014c.js','field_steam_visuals_v015e.js','cloud_diner_assets_v015e.js','hearth_assets_v016a21.js','ui_icon_art_z2a3.js','ui_icons_z2a2.js','diner_speech_z2a2.js','scene_hud_z2a.js','scenes_v04.js','formal_ui_v2.js','celestial_clock.js','narrative_nf01.js','nf_portrait_art.js','devtools_01.js','performance_nf10a.js','harbor_dishes.js','plated_dish_art22a.js','hearth_cooking.js','hearth_diner.js','hearth_ui.js','street_panel.js','chapter_scene.js','finale_rules.js','maze_ui.js','finale_ui.js',
             *story_modules,'harbor_sample.js','harbor_tales.js','harbor_story.js','harbor_portraits.js','harbor_ui.js','cloud_diner_ui.js','app.js'):
 s=(root/'src'/path).read_text()
 if path=='ui_icons_z2a2.js':
  atlas='data:image/webp;base64,'+base64.b64encode((root/'assets/ui/art32-pantry.webp').read_bytes()).decode('ascii')
  s=s.replace("new URL('../assets/ui/art32-pantry.webp',import.meta.url).href",repr(atlas))
 if path=='app.js':
  logo='data:image/webp;base64,'+base64.b64encode((root/'assets'/'brand'/'oddpot-title-cozy-v1.webp').read_bytes()).decode('ascii')
  s='\n'.join('const ODDPOT_TITLE_LOGO_URL='+repr(logo)+';' if line.startswith('const ODDPOT_TITLE_LOGO_URL=') else line for line in s.splitlines())
 if path=='plated_dish_art22a.js':
  start=s.index('const ART22B_DISH_URLS={')
  stop=s.index('\n};',start)+len('\n};')
  rows=s[start:stop].splitlines()[1:-1]
  urls={}
  for row in rows:
   match=re.fullmatch(r" ([a-z0-9_]+):new URL\('\.\./(assets/dishes/[a-z0-9_]+\.webp)',import\.meta\.url\)\.href,?",row)
   if not match:
    raise ValueError(f'Invalid dish URL row: {row}')
   recipe_id,asset=match.groups()
   if recipe_id in urls or Path(asset).stem!=recipe_id:
    raise ValueError(f'Invalid dish URL mapping: {row}')
   urls[recipe_id]='data:image/webp;base64,'+base64.b64encode((root/asset).read_bytes()).decode('ascii')
  s=s[:start]+'const ART22B_DISH_URLS='+json.dumps(urls,separators=(',',':'))+';'+s[stop:]
 if path=='story_direction.js':
  # The standalone edition keeps the illustrated scene and does not request WebGL modules.
  s=re.sub(r"""import\(\s*(['"])\./three_storybook\.js(?:\?v=[\w-]+)?\1\s*\)""",'Promise.resolve(null)',s)
 if path in ('finale_ui.js','harbor_portraits.js','harbor_dishes.js') or path in story_modules:
  s=story_asset.sub(inline_story_asset,s)
  if 'import.meta.url' in s or 'import(' in s:
   raise ValueError(f'Unresolved standalone dependency in {path}')
 if path=='nf_portrait_art.js':
  urls={id:'data:image/webp;base64,'+base64.b64encode((root/'assets'/'portraits'/(id+'_bust_neutral_v1.webp')).read_bytes()).decode('ascii') for id in ('kett','ami','boro','bobo','raccoon','rabbit','boar','otter','owl','mushroom','red_panda','dwarf','deer','hearth_appraiser')}
  s='\n'.join('const NF02B_URLS='+json.dumps(urls,separators=(',',':'))+';' if line.startswith('const NF02B_URLS=') else line for line in s.splitlines())
 if path in story_modules:
  # Keep each private mixer, dialogue cursor and scene state in its own scope.
  story_exports=','.join(re.findall(r'^export (?:const|function) (\w+)',s,re.M))
 s='\n'.join(line for line in s.splitlines() if not line.startswith(('import ','export {')))
 s=s.replace('export const ','const ').replace('export function ','function ')
 scoped={'kiln_sentries.js':'spawnSentry,stepSentry,sentrySupply,sentryReach,bindSentry','field_sentries.js':'paintSentry,paintSentrySignals','kiln_maze.js':'mazeAtlas,mazePlan,mazeRoom,mazeAction,mazeUse,mazeStep,mazeDefeat,mazeKill,prepareStation','field_maze.js':'paintMaze2D,drawMazeHints','maze_ui.js':'miniMaze,tickMaze,mazeJournal','guardian_fx.js':'drawFireScript,drawHearthBeast2D,ritualTimeline','finale_ui.js':'finalPage,journeyFork,journeyPin,journeyDock,journeyRoomName,guardianMeter,tickJourney,tickFinalFire,journeySound,drawBaker','field_hearth_ruin.js':'fluePath,paintCourtPaving,kilnSignal,drawKilnWarnings,drawCourt2D,drawGuardian2D','field_landmark.js':'initializeLandmark,advanceLandmark,strikeLandmark,collideLandmark,landmarkSlows,landmarkIntercept,landmarkView,drawLandmarkZone','street_pledges.js':'pledgeOpen,pledgeKinds,pledgeNames,pledgeTools,pledgeData,pledgeRank,pledgeRule,signPledge,releasePledge,mountToken,startPledgeShift,streetRecommendation,streetWelcome,streetStove,pledgeProgress,settlePledge','street_panel.js':'pledgeLink,pledgePanel,pledgeNote,boardLetter','cooking_formulas_p1.js':'CB_FORMULAS,resolveCBFormula,cbFormulaIngredientsAllowed','cooking_quality_r1.js':'judgeCooking,seeded,hearthTiming,hearthFinishEvidence','cb3_migration_a1.js':'cb3MigrationPlan,cb3SafeBoundary','cb_build_rules.js':'AFFIX,TIERS,COLORS,identify,evaluateCBDeck,compileCBDeck','cb3_formal_data.js':'createCB3Staging,cb3MigrationCurrent,discardCB3Migration'}
 if path in story_modules:
  scoped[path]=story_exports
 if path in scoped:
  names=scoped[path]
  s='const {'+names+'}=(()=>{\n'+s+'\nreturn {'+names+'};\n})();'
 code.append(s)
script='\n'.join(code).replace('</script>','<\\/script>')
markup='''<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,viewport-fit=cover,user-scalable=no"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#1b3c2b"><title>怪味食堂 · v0.16-CB3-CLOUD02 离线版</title><style>'''+css+'''</style></head><body><div id="app"></div><script>'''+script+'''</script></body></html>'''
(root/'standalone.html').write_text(markup)
print('Standalone bytes:',len(markup.encode('utf-8')))
