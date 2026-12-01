import test from 'node:test';import assert from 'node:assert/strict';
import {oddpotCelestialAt,oddpotPhaseHour} from '../src/celestial_clock.js';
import {newCB3Trial,switchWorkstation,enterField,skipField,settleField} from '../src/engine.js';
test('day/night share a complete left-rise right-set arc, fade at horizon, never overlap',()=>{
 const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,JSON.stringify([a,b]));
 for(const [kind,rise] of [['sun',6],['moon',18]]){
  const first=oddpotCelestialAt(rise)[kind],apex=oddpotCelestialAt(rise+6)[kind],last=oddpotCelestialAt(rise+12)[kind];
  close(first.x,-.84);close(last.x,.84);close(apex.x,0);assert.equal(first.opacity,0);assert.equal(last.opacity,0);assert.equal(apex.opacity,1);assert.ok(apex.y>first.y&&apex.y>last.y);
  let prev=first;
  for(let i=1;i<=720;i++){const a=oddpotCelestialAt(rise+i/60)[kind];assert.ok(a.x>=prev.x-1e-9);assert.ok(i<=360?a.y>=prev.y-1e-9:a.y<=prev.y+1e-9);assert.ok(Math.hypot(a.x-prev.x,a.y-prev.y)<.005);assert.ok(Math.abs(a.opacity-prev.opacity)<.05);prev=a;}
 }
 for(let i=0;i<1440;i++){const h=i/60,a=oddpotCelestialAt(h),b=oddpotCelestialAt(h+24),c=oddpotCelestialAt(h+12);assert.ok(!(a.sun.opacity>0&&a.moon.opacity>0));for(const k of ['x','y','opacity','altitude']){close(a.sun[k],b.sun[k]);close(a.moon[k],b.moon[k]);close(a.sun[k],c.moon[k]);}}
 assert.equal(oddpotPhaseHour('forecast'),7.2);assert.equal(oddpotPhaseHour('research'),12);
});
test('morning and midday reversible navigation mutates only phase; real exploration and receipt remain barriers',()=>{
 const s=newCB3Trial(1234),baseline=structuredClone(s);for(let i=0;i<3;i++){assert.ok(switchWorkstation(s,'field'));assert.ok(switchWorkstation(s,'forecast'));}assert.deepEqual(s,baseline);
 assert.ok(switchWorkstation(s,'field'));assert.ok(enterField(s,'safe'));const expedition=structuredClone(s);assert.equal(switchWorkstation(s,'forecast'),false);assert.deepEqual(s,expedition);
 assert.ok(settleField(s));const research=structuredClone(s);for(let i=0;i<3;i++){assert.ok(switchWorkstation(s,'menu'));assert.ok(switchWorkstation(s,'research'));}assert.deepEqual(s,research);
 assert.equal(switchWorkstation(s,'forecast'),false);assert.equal(switchWorkstation(s,'prep'),false);
 s.researchReceipt=true;assert.equal(switchWorkstation(s,'menu'),false);s.researchReceipt=false;s.cook={mode:'v063-live'};assert.equal(switchWorkstation(s,'menu'),false);s.cook=null;assert.ok(switchWorkstation(s,'menu'));
 s.phase='prep';assert.equal(switchWorkstation(s,'research'),false);
 const skip=newCB3Trial(1234);assert.ok(switchWorkstation(skip,'field'));assert.ok(skipField(skip));assert.equal(switchWorkstation(skip,'forecast'),false);assert.ok(switchWorkstation(skip,'menu'));assert.ok(switchWorkstation(skip,'research'));
});
