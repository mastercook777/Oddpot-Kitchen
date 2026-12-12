from pathlib import Path
from html import escape
import base64,json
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
code=[]
for path in ('recipe_profiles_v063.js','data.js','grill_cooking_v014b.js','grill_cooking_v014c.js','cooking_v063.js','cook_motion_v063.js','restaurant_scene_v075.js','home_kitchen_v013j.js','first_day_guide_v013j.js','recipe_value_v013j.js','walkable_restaurant_v07.js','field_rules_v011a.js','field_biomes_v081.js','field_encounter_plan_v011b.js','field_world_v011b1.js','field_camera_v011b1.js','field_combat_feedback_v084.js','field_encounters_v011c.js','restaurant_star_v012a.js','restaurant_second_star_v013d.js','restaurant_third_star_v015.js','restaurant_management_v012c.js','restaurant_demand_v012e.js','field_target_v012f.js','cooking_formulas_p1.js','cooking_quality_r1.js','cb3_migration_a1.js','cb_build_rules.js','cb3_formal_data.js','engine.js','field_bosses_v011g.js','field_ecology_v011b2.js','field_hit_response_v011h.js','field_steam_v015e.js','field_v04.js','ingredient_icon_art20.js','ingredient_icons_v011g.js','field_encounter_ui_v011c.js','pixels_v041.js','crew_portraits_v012d.js','guest_portraits_v104.js','controls_v041.js','ui_foundation_z2ed0.js','diner_ambience_v077.js','outdoor_queue_speech_v012f.js','field_pose_v083.js','field_world_render_v011b1.js','field_pixel_herb_v011c.js','field_hybrid_meadow_v011e.js','field_hybrid_biomes_v011f.js','field_effects_v011e2.js','field_cookware_v014c.js','field_steam_visuals_v015e.js','cloud_diner_assets_v015e.js','hearth_assets_v016a21.js','ui_icon_art_z2a3.js','ui_icons_z2a2.js','diner_speech_z2a2.js','scene_hud_z2a.js','scenes_v04.js','formal_ui_v2.js','celestial_clock.js','narrative_nf01.js','nf_portrait_art.js','devtools_01.js','performance_nf10a.js','plated_dish_art22a.js','app.js'):
 s=(root/'src'/path).read_text()
 if path=='app.js':
  logo='data:image/webp;base64,'+base64.b64encode((root/'assets'/'brand'/'oddpot-title-cozy-v1.webp').read_bytes()).decode('ascii')
  s='\n'.join('const ODDPOT_TITLE_LOGO_URL='+repr(logo)+';' if line.startswith('const ODDPOT_TITLE_LOGO_URL=') else line for line in s.splitlines())
 if path=='plated_dish_art22a.js':
  urls={id:'data:image/webp;base64,'+base64.b64encode((root/'assets'/'dishes'/(id+'.webp')).read_bytes()).decode('ascii') for id in ('mix_wok_chicken_garlic','chicken_stew','mushroom_stir','veg_stir','pot_beef_potato','mix_wok_mushroom_potato','onion_chicken','flame_beef','grill_beef','grill_chicken','grill_garlic_mushroom','grill_vegetable','grill_fire_beef','grill_forest_beef','grill_garlic_cabbage','grill_sweet_chicken','mix_wok_beef_mushroom','garlic_beef','grill_fire_potato','grill_hearty_chicken','chili_meat','wok_garlic_cabbage','wok_beef_onion','potato_stew','wok_chicken_mushroom','spicy_mushroom','chili_potato','woodland_pot','mix_pot_beef_mushroom','pot_beef_onion','pot_mushroom_onion','mix_pot_chicken_potato')}
  s='\n'.join('const ART22B_DISH_URLS='+json.dumps(urls,separators=(',',':'))+';' if line.startswith('const ART22B_DISH_URLS=') else line for line in s.splitlines())
 if path=='nf_portrait_art.js':
  urls={id:'data:image/webp;base64,'+base64.b64encode((root/'assets'/'portraits'/(id+'_bust_neutral_v1.webp')).read_bytes()).decode('ascii') for id in ('kett','ami','boro','bobo','raccoon','rabbit','boar','otter','owl','mushroom','red_panda','dwarf','deer','hearth_appraiser')}
  s='\n'.join('const NF02B_URLS='+json.dumps(urls,separators=(',',':'))+';' if line.startswith('const NF02B_URLS=') else line for line in s.splitlines())
 s='\n'.join(line for line in s.splitlines() if not line.startswith(('import ','export {')))
 s=s.replace('export const ','const ').replace('export function ','function ')
 scoped={'cooking_formulas_p1.js':'CB_FORMULAS,resolveCBFormula,cbFormulaIngredientsAllowed','cooking_quality_r1.js':'judgeCooking,seeded','cb3_migration_a1.js':'cb3MigrationPlan,cb3SafeBoundary','cb_build_rules.js':'AFFIX,TIERS,COLORS,identify,evaluateCBDeck,compileCBDeck','cb3_formal_data.js':'createCB3Staging,cb3MigrationCurrent,discardCB3Migration'}
 if path in scoped:
  names=scoped[path]
  s='const {'+names+'}=(()=>{\n'+s+'\nreturn {'+names+'};\n})();'
 code.append(s)
script='\n'.join(code).replace('</script>','<\\/script>')
markup='''<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,viewport-fit=cover,user-scalable=no"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#1b3c2b"><title>怪味食堂 · v0.16-CB3-ART22E 离线版</title><style>'''+css+'''</style></head><body><div id="app"></div><script>'''+script+'''</script></body></html>'''
(root/'standalone.html').write_text(markup)
print('Standalone bytes:',len(markup.encode('utf-8')))
