import test from 'node:test';import assert from 'node:assert/strict';
import {oddpotPhaseHour,oddpotRoomLight,oddpotLightFrame} from '../src/celestial_clock.js';
import {newCB3Trial,switchWorkstation,skipField,nextPhase,nfCanReturnToMenu,prepDish,advanceDay} from '../src/engine.js';
import {nfStoryInit} from '../src/narrative_nf01.js';
const hour=s=>oddpotPhaseHour(s.phase,s);
function afternoon(){const s=newCB3Trial(42);nfStoryInit(s);s.nfStory.wanwei=true;assert.ok(switchWorkstation(s,'field'));assert.ok(skipField(s));return s;}
test('ART14 prep milestone persists across legal return, reload and repeated navigation',()=>{
 let s=afternoon();assert.equal(hour(s),14);assert.ok(switchWorkstation(s,'menu'));assert.equal(hour(s),14);
 const stock=structuredClone(s.inventory),ledger=structuredClone(s.ledger);
 nextPhase(s,'prep');assert.equal(hour(s),17.5);s=JSON.parse(JSON.stringify(s));
 assert.ok(nfCanReturnToMenu(s));assert.ok(switchWorkstation(s,'menu'));assert.equal(hour(s),17.5);
 assert.ok(switchWorkstation(s,'research'));assert.equal(hour(s),17.5);assert.ok(switchWorkstation(s,'menu'));nextPhase(s,'prep');
 assert.equal(hour(s),17.5);assert.deepEqual(s.inventory,stock);assert.deepEqual(s.ledger,ledger);
 assert.ok(prepDish(s,s.menu[0]));assert.equal(switchWorkstation(s,'menu'),false);
 nextPhase(s,'service');assert.equal(hour(s),19);assert.equal(switchWorkstation(s,'research'),false);
 nextPhase(s,'upgrade');assert.equal(hour(s),2);assert.ok(advanceDay(s));assert.equal(s.prepReachedDay,undefined);
 assert.ok(switchWorkstation(s,'field'));assert.ok(skipField(s));assert.equal(hour(s),14);
});
test('ART14 old prep saves acquire the milestone on legal return; lamp schedule ignores seats',()=>{
 const s=afternoon();assert.ok(switchWorkstation(s,'menu'));s.phase='prep';assert.ok(switchWorkstation(s,'menu'));assert.equal(hour(s),17.5);
 const lights=[2,3,4].map(tableCount=>oddpotRoomLight({...s,dining:{tableCount}}));assert.deepEqual(lights,[lights[0],lights[0],lights[0]]);
 assert.equal(lights[0].lamps,.6);assert.equal(oddpotRoomLight({...s,phase:'service'}).lamps,1);assert.equal(oddpotRoomLight({...s,phase:'report'}).lamps,.82);
});
test('ART14 nonblocking smooth blend does not restart on the same time or interpolate through midday after midnight',()=>{
 const s=afternoon(),day=oddpotRoomLight(s),dusk=oddpotRoomLight({...s,phase:'prep'}),night=oddpotRoomLight({...s,phase:'service'}),report=oddpotRoomLight({...s,phase:'report'});
 let f=oddpotLightFrame(null,day,0);f=oddpotLightFrame(f,dusk,10);assert.equal(f.lamps,0);
 f=oddpotLightFrame(f,dusk,710);assert.ok(Math.abs(f.lamps-.3)<1e-9);const start=f.start;
 f=oddpotLightFrame(f,dusk,1410);assert.equal(f.start,start);assert.equal(f.lamps,.6);
 f=oddpotLightFrame(f,night,2000,true);assert.equal(f.night,1);f=oddpotLightFrame(f,report,2001);f=oddpotLightFrame(f,report,2701);assert.equal(f.night,1);assert.ok(f.lamps>.82&&f.lamps<1);
});

test('ART14B service time is derived from the saved simulation and never dims on crossing midnight',()=>{
 const s={cb3Trial:true,phase:'service',service:{time:0}};
 assert.equal(hour(s),19);assert.equal(oddpotRoomLight(s).lamps,1);
 for(let n=0;n<=100;n++){s.service.time=n;const copy=JSON.parse(JSON.stringify(s)),h=hour(copy);assert.ok(Math.abs((h+24-19)%24-7*n/100)<1e-9);assert.equal(oddpotRoomLight(copy).night,1);assert.equal(oddpotRoomLight(copy).lamps,1);}
 assert.equal(hour(s),2);assert.equal(hour({...s,phase:'report'}),2);
});
