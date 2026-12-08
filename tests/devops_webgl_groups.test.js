import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webglGroups,selectWebglGroup,includesWebglGroup} from '../scripts/webgl-groups.mjs';
import {requiredJobs} from '../scripts/devops-release-gate.mjs';
test('WebGL group selection is explicit and rejects empty/unknown or combined selections',()=>{
 assert.equal(selectWebglGroup([]),'all');
 assert.equal(new Set(webglGroups).size,8);
 for(const g of webglGroups){
  assert.equal(selectWebglGroup(['--group',g]),g);
  assert.deepEqual(webglGroups.filter(x=>includesWebglGroup(g,x)),[g]);
  assert.ok(includesWebglGroup('all',g));
  assert.ok(requiredJobs.includes('webgl-shadow-'+g));
 }
 for(const a of [['--group'],['--group','all'],['--group','bad'],['--group','boot','extra'],['boot']])assert.throws(()=>selectWebglGroup(a));
 assert.throws(()=>includesWebglGroup('all','unknown'));
 assert.ok(requiredJobs.includes('webgl-smoke'));
});
test('each original coverage block is marked once and assigned to exactly one supported group',()=>{
 const source=readFileSync(new URL('../scripts/check-y4c-3d.mjs',import.meta.url),'utf8');
 const expected=["geometry","ingredient-icons","portrait-capture","room-growth-appraisal","night-title","night-weather","fallback","delayed-start-retry-weather-entry","daily-mailbox","departure-weather","noticeboard-events-developer","companion-thrust","icon-hero-ateliers","legacy-service-growth-report","legacy-research-workbench","formal-first-day-cookware-and-camera","legacy-departure-biomes-skills","delayed-renderer-and-scene-transition"];
 const starts=[...source.matchAll(/if \(runWebgl\('([^']+)'\)\) \{ \/\/ webgl:([\w-]+):start/g)];
 const ends=[...source.matchAll(/\/\/ webgl:([\w-]+):end/g)].map(m=>m[1]);
 assert.deepEqual(starts.map(m=>m[2]),expected);
 assert.deepEqual(ends,expected);
 assert.deepEqual([...new Set(starts.map(m=>m[1]))].sort(),[...webglGroups].sort());
});
