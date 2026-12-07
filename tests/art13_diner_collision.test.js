import test from 'node:test';
import assert from 'node:assert/strict';
import {DINER_FLOOR,dinerBlocked,dinerWalk,dinerSpot} from '../src/restaurant_scene_v075.js';
const s={cb3Trial:true,activeWorld:'hearth',service:{kitchenSnapshot:[{}, {}, {}]}};
test('CB3 rectangular stove corners block hero while all work points stay reachable',()=>{
 for(const p of [DINER_FLOOR.stoveLeft,DINER_FLOOR.stoveRight,DINER_FLOOR.reservedStove]){
  for(const dx of [-.095,.095])for(const dy of [-.052,.052])assert.equal(dinerBlocked(p.x+dx,p.y+dy,s),true);
 }
 for(const [p,id] of [[DINER_FLOOR.left,'WOK'],[DINER_FLOOR.right,'POT'],[DINER_FLOOR.centre,'CENTER'],[DINER_FLOOR.pass,'PASS']]){
  assert.equal(dinerBlocked(p.x,p.y,s),false);assert.equal(dinerSpot(p,s),id);
 }
 assert.equal(dinerBlocked(.5,.408,s),false);
 assert.equal(dinerBlocked(.425,.408,s),true);
 const hero={x:.245+.095,y:.240+.052};
 dinerWalk(hero,0,1,.04,s);
 assert.equal(dinerBlocked(hero.x,hero.y,s),false);
});
