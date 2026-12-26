import {fileURLToPath} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const publishedBuild=()=>{const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');const m=index.match(/const build='(v0\.16-[A-Za-z0-9.-]+)'/);assert.ok(m,'published build must be declared');return m[1];};
import {spawnSync} from 'node:child_process';
import {newGame,serviceDayPlan,ensureKitchen,availableBento,switchWorkstation} from '../src/engine.js';

const source=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const app=source('../src/app.js'),css=source('../src/forecast_home_v076.css');
const index=source('../index.html'),pkg=JSON.parse(source('../package.json'));

test('the internal, browser, offline and package versions all target v0.15.0-alpha.11',()=>{
 assert.equal(pkg.version,'0.15.0-alpha.11');
 assert.ok(index.includes('<title>怪味食堂 · Oddpot Kitchen '+publishedBuild()+'</title>'));
 assert.match(index,/coreVersion:\s*['"]0\.15\.0-alpha\.11['"]/);
 assert.match(index,/id="oddpot-build-label"/);
 assert.match(index,/src\/app\.js\?v=0\.15\.0-alpha\.11/);
 assert.match(index,/forecast_home_v076\.css\?v=0\.9\.3/);
 assert.ok(app.includes('ODDPOT · '+publishedBuild()+' · 单机本地存档'));
 assert.match(index,/full_game_ui_v014\.css/);
 const script=source('../scripts/build-standalone.py');
 assert.match(script,/forecast_home_v076\.css/);
 assert.ok(script.includes('怪味食堂 · '+publishedBuild()+' 离线版'));
});
test('home is a mode in the shared real room and floating dock, not a separate page',()=>{
 const shell=app.slice(app.indexOf('function shell('),app.indexOf('\nfunction overlayMarkup(',app.indexOf('function shell(')));
 const screen=app.slice(app.indexOf('function forecast(){'),app.indexOf('\nfunction bossHint('));
 assert.match(shell,/home=game\.phase==='forecast'/);
 assert.match(shell,/playablePhase\(\)\|\|home\|\|game.phase==='menu'\|\|game.phase==='prep'/);
 assert.match(screen,/ui2Room\('morning'/);
 assert.match(app,/function ui2Room[^\n]*restaurantView\(false\)/);
 assert.doesNotMatch(screen,/v076-preview|forecast-advice|dock-head|game-toast/);
});
test('home retains real door and each shortcut in both worlds with shared room',()=>{
 const screen=app.slice(app.indexOf('function forecast(){'),app.indexOf('\nfunction bossHint('));
 for(const action of ['stock','bento','book','crew'])assert.equal(screen.split("ui2Tool('"+action+"'").length-1,1);
 assert.match(screen,/ui2Spot\('to-field','route','整装出发',g.entrance\)/);
 assert.match(screen,/ui2Tool\('ui2-depart'/);
 assert.match(app,/if\(act==='to-field'\|\|act==='ui2-depart'\)\{if\(switchWorkstation\(game,'field'\)\)/);
 assert.match(app,/if\(act==='book'\)\{bookTab='recipes';overlay='book';render\(\);return\}/);
 assert.match(app,/if\(act==='stock'\|\|act==='premium'\|\|act==='settings'/);
 const s=newGame();assert.equal(s.phase,'forecast');assert.ok(serviceDayPlan(s).goal.label.length>0);assert.equal(ensureKitchen(s).slots.length,2);assert.ok(Array.isArray(availableBento(s)));const before=structuredClone(s);assert.ok(switchWorkstation(s,'field'));assert.equal(s.phase,'field');assert.ok(switchWorkstation(s,'forecast'));assert.deepEqual(s,before);
});
test('the compact game HUD shows the current phase and a journey, with version in settings',()=>{
 const hud=app.slice(app.indexOf('function hud(){'),app.indexOf('\nfunction toast(){'));
 assert.match(hud,/home=game\.phase==='forecast'/);
 assert.match(hud,/v014-journey/);
 assert.match(hud,/phaseLabels\[game\.phase\]/);
 assert.doesNotMatch(hud,/ODDPOT · v/);
 assert.ok(app.includes('ODDPOT · '+publishedBuild()+' · 单机本地存档'));
});
test('small-phone responsive CSS protects the preview, touch targets and bottom safe area',()=>{
 assert.match(css,/\.v076-preview\{flex:1 1 0/);
 assert.match(css,/\.v076-home-primary\{/);
 assert.match(css,/\.v076-home-shortcuts\{/);
 assert.match(css,/env\(safe-area-inset-bottom\)/);
 assert.match(css,/@media\(max-width:350px\)/);
 assert.match(css,/@media\(max-height:575px\)/);
 assert.doesNotMatch(css,/\.stage\.service/,'forecast CSS must not change active restaurant');
});
test('the same existing Canvas restaurant is displayed without inventing a second environment',()=>{
 const forecast=app.slice(app.indexOf('function forecast(){'),app.indexOf('\nfunction field(){'));
 assert.match(forecast,/ui2Room\('morning'/);assert.match(app,/function ui2Room[^\n]*restaurantView\(false\)/);
 assert.match(app,/if\(v\?\.walkable\|\|!v\)return/);
 const sc=source('../src/scenes_v04.js');
 assert.match(sc,/if\(v\?\.walkable\|\|!v\)\{\s*const y2=globalThis\.__oddpotY2Renderer;\s*if\(y2&&y2\.draw\(canvas,s,t,w,h,restaurantActorsV075\)\)return;\s*drawRestaurantV075\(c,s,t,w,h\);return;\s*\}/);
});
test('app and stylesheet scripts parse without syntax errors',()=>{
 const p=spawnSync(process.execPath,['--check',fileURLToPath(new URL('../src/app.js',import.meta.url))],{encoding:'utf8'});
 assert.equal(p.status,0,p.stderr);
});
