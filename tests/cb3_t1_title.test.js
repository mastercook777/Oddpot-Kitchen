import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
import {oddpotCelestialAt,oddpotPhaseHour} from '../src/celestial_clock.js';
test('T1 light and celestial position are periodic, bounded and driven by the same world hour',()=>{
 assert.equal(oddpotCelestialAt(2).day,0);assert.equal(oddpotCelestialAt(7.2).day,1);
 assert.equal(oddpotCelestialAt(16.5).day,1);assert.equal(oddpotCelestialAt(20.5).day,0);
 for(let h=-24;h<=48;h+=.05){const a=oddpotCelestialAt(h),b=oddpotCelestialAt(h+24);assert.ok(a.day>=0&&a.day<=1&&a.evening>=0&&a.evening<=1);assert.ok(Math.abs(a.day-b.day)<1e-10);}
 for(const phase of ['forecast','field','research','menu','prep','service','report','upgrade'])assert.ok(oddpotPhaseHour(phase)>=0&&oddpotPhaseHour(phase)<24);
 assert.equal(oddpotPhaseHour('forecast'),oddpotPhaseHour('field'));assert.equal(oddpotPhaseHour('research'),oddpotPhaseHour('menu'));
 const state={cb3Trial:true,cycle:1,day:1,prepReachedDay:'1-1'};assert.equal(oddpotPhaseHour('research',state),17.5);assert.equal(oddpotPhaseHour('menu',state),17.5);
 assert.match(src,/hour=title\|\|t1Mode==='enter'\?oddpotPhaseHour\(game.phase,game\):timing.time,clock=oddpotCelestialAt\(hour\),light=1-clock.day/);
});
test('T1 transitions follow authoritative success and block simulation until presentation ends',()=>{assert.match(src,/if\(advanceDay\(game\)&&t1StartTransition\('dawn'\)\)/);assert.match(src,/setServicePaused\(game,false\);servicePanel='';selectedOrderId=null;if\(t1StartTransition\('dusk'\)\)/);assert.match(src,/function advanceFrame\(now\)\{if\(t1Mode\)/);assert.match(src,/function render\(\)\{\s*if\(t1Mode\)/);assert.match(src,/if\(fresh&&t1Stored&&!confirm/);});
