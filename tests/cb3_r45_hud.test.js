import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const model=new Function('activeWorld','totalBusinessDay','tableCapacity','phaseLabels',src.slice(src.indexOf('function r45HudModel('),src.indexOf('function r45QuietHud('))+';return r45HudModel;')(s=>s.world,s=>s.day,s=>s.seats,{forecast:'开店前',report:'今日收工',menu:'今晚菜单',prep:'开店准备',upgrade:'扩建食堂'});
test('R4.5 HUD context and resources are read-only and phase-specific',()=>{
 const s=Object.freeze({phase:'forecast',world:'forest',day:4,coins:124,chapterProgress:Object.freeze({stars:1}),reputation:7,seats:9,bagSlots:8});
 assert.deepEqual(model(s),{phase:'开店前',day:4,coins:124,stars:1,meta:7,metaLabel:'声望',metaIcon:'rep',seats:9});
 assert.equal(model({...s,phase:'field'}).phase,'门前整装');
 assert.equal(model({...s,phase:'field'}).meta,8);
 assert.equal(model({...s,phase:'field',field:{}}).phase,'旅途岔路');
 assert.equal(model({...s,phase:'report'}).phase,'今日收工');
 assert.equal(model({...s,world:'cloud',cloudProgress:{stars:2}}).stars,2);
});
test('R4.5 retains legacy branch and live HUD actions and IDs',()=>{
 assert.match(src,/if\(formalCBChapter\(game\)\)return r45QuietHud\(klass\)/);
 for(const id of ['v075-wave','v075-served','v075-energy','v075-wallet','field-bag-count','z2a2-clock-value'])assert.ok(src.includes('id="'+id+'"'));
 for(const action of ['service-ledger','toggle-service','field-bag','settings','book'])assert.ok(src.includes('data-act="'+action+'"'));
 assert.match(src,/class="r45-research-title"/);
});
