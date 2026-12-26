import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three-r170.module.min.js';
import {newCB3Trial,enterField,buildFieldMap} from '../src/engine.js';
import {startActionField,stepActionField,useFieldSkill} from '../src/field_v04.js';
import {advanceLandmark,landmarkView,landmarkSlows,landmarkIntercept,drawLandmarkZone} from '../src/field_landmark.js';
import {makeLandmarkReaction} from '../src/three_art28_landmarks.js';

const copy=s=>JSON.parse(JSON.stringify(s));
function testMap(zone='herb_path',legacy=false){
 const s=newCB3Trial(15742);s.onboarding.enabled=false;s.phase='field';
 s.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure'],active:null};
 assert.ok(enterField(s,'safe'));
 const route=zone==='ember_edge'?'spring_risk':'safe';
 const f=s.field;
 Object.assign(f,buildFieldMap({...s,fieldZoneId:zone},route,'mushroom'),{zoneId:zone,route});
 if(legacy)delete f.biome.landmarkVersion;
 assert.ok(startActionField(s));
 const o=f.obstacles.find(o=>o.landmarkOrder===0);
 const x=o.x+.5,y=o.y+.5;
 Object.assign(f,{x,y:y+1.55,pos:{x,y:y+1.55},enemies:[],attackCd:999});
 return {s,f,x,y,site:f.hearthStep.landmark};
}
const mob=(kind,x,y)=>({kind,id:kind,x,y,hp:8,maxHp:8,home:{x,y},cooldown:10,brainVersion:'0.11-B2',groupId:0});
const step=(s,n=1,dx=0,dy=0,dt=.05)=>{for(let i=0;i<n;i++)stepActionField(s,dx,dy,dt);};

test('ART29: first approach introduces the wheel, one release per segment persists through pause and restore',()=>{
 const {s,f,site}=testMap(),stock=copy(f.bag);
 step(s,12);
 assert.match(f.actionMessage,/主厨.*水车.*引牛撞.*拖慢/);
 assert.equal(landmarkView(f).phase,'ready');
 f.actionMessage='test';f.actionMessageTTL=.12;step(s,4);assert.equal(f.actionMessage,'test');
 assert.ok(useFieldSkill(s));assert.equal(site.phase,'loading');assert.equal(site.cause,'WOK');
 assert.match(f.actionMessage,/水车溅水.*旋风斩/);
 assert.ok(f.popFx.some(v=>v.text==='水车溅水！'));
 step(s,4);assert.equal(site.phase,'loading');
 const paused=copy(s);paused.field.activeEvent='wait';const t=paused.field.elapsed;
 step(paused,100);assert.equal(paused.field.elapsed,t);
 paused.field.activeEvent=null;step(paused,4);step(s,4);
 assert.equal(site.phase,'active');assert.deepEqual(s,paused);
 assert.equal(f.popFx.filter(v=>v.siteImpact).length,1);
 assert.ok(f.popFx.some(v=>v.text==='水洼减速'));
 const q=copy(s);step(s,130);step(q,130);assert.deepEqual(s,q);
 assert.equal(site.phase,'spent');assert.equal(landmarkView(f),null);assert.deepEqual(f.bag,stock);
 assert.ok(useFieldSkill(s));assert.equal(site.phase,'spent');
});

test('ART29: a miss, an intervening wall, facing away and a previous segment never open a site',()=>{
 for(const variant of ['far','wall','back','legacy','no-target']){
  const {s,f,x,y}=testMap('herb_path',variant==='legacy');
  if(variant==='far')f.pos.y=y+4;
  if(variant==='wall'){
   f.pos.y=y+2.14;
   for(let dx=-2;dx<=2;dx++)f.obstacles.push({x:x-.5+dx,y:y+.5,coverKind:'timber',joins:5});
  }
  if(variant==='back'){f.weapon={type:'GRILL',level:2};f.facing={x:0,y:1};}
  if(variant==='no-target')f.weapon={type:'POT',level:1};
  assert.equal(useFieldSkill(s),variant!=='no-target');
  step(s,12);
  assert.equal(f.hearthStep.landmark?.phase,variant==='legacy'?undefined:'ready',variant);
  assert.equal(f.skillCd>0,variant!=='no-target');
 }
});

test('ART29: only a real fork cone, mist footprint or delayed soup eruption releases the mechanism',()=>{
 for(const type of ['POT','GRILL','STEAM']){
  const {s,f,x,y,site}=testMap();
  f.weapon={type,level:1};f.facing={x:0,y:-1};
  step(s,12);
  if(type==='POT')f.enemies=[mob('chicken',x,y+.88)];
  assert.ok(useFieldSkill(s));
  if(type==='POT'){
   assert.equal(site.phase,'ready');step(s,6);assert.equal(site.phase,'ready');
   step(s,2);assert.equal(f.enemies[0].hp,6);
  }
  assert.equal(site.cause,type);assert.equal(site.phase,'loading');
  if(type!=='POT'){
   assert.ok(f.actionMessage.length<=22);
   assert.match(f.actionMessage,type==='STEAM'?/水车溅水.*凝雾.*秒/:/水车溅水.*喷焰/);
  }
  assert.ok(site.y>site.contact.y);
 }
});

test('ART29: the bull must reach the actual wheel, without a player or another enemy intercepting the run',()=>{
 for(const variant of ['wall','player','other','log']){
  const {s,f,x,y,site}=testMap();
  f.pos={x,y:y+1};const bull=mob('boar',x,y+3);bull.cooldown=0;
  f.enemies=[bull];
  if(variant==='log')for(const o of f.obstacles)delete o.landmark;
  step(s);assert.ok(bull.ecologyAttack.wall);
  if(variant==='other')f.enemies.push(mob('chicken',x,y+1.17));
  if(variant!=='player')step(s,8,-1);
  for(let i=0;i<58&&!bull.stagger;i++)step(s);
  if(variant==='wall'){
   assert.equal(site.phase,'loading');assert.equal(site.cause,'bull');
   assert.equal(bull.hp,8);assert.ok(bull.stagger.open);
   assert.ok(useFieldSkill(s));assert.equal(bull.hp,5);assert.equal(site.cause,'bull');
  }else assert.equal(site.phase,'ready',variant);
 }
});

test('ART29: the puddle slows an ordinary pursuer only in its footprint. No extra damage or opening',()=>{
 const {s,f,site}=testMap();
 assert.ok(useFieldSkill(s));step(s,8);
 const chaser=mob('chicken',site.x-.87,site.y+.19);f.enemies=[chaser];f.pos={x:site.x+1.31,y:site.y+.14};
 const normal=copy(s);delete normal.field.hearthStep.landmark;
 const start=copy(chaser);
 assert.ok(landmarkSlows(f,chaser));assert.equal(landmarkSlows(f,{...chaser,isBoss:true}),false);
 assert.equal(landmarkSlows(f,{...chaser,art16Leader:true}),false);
 assert.equal(landmarkSlows(f,{...chaser,y:site.y+1.7}),false);
 step(s,5);step(normal,5);
 const walked=p=>Math.hypot(p.x-start.x,p.y-start.y);
 assert.ok(walked(chaser)>0&&walked(chaser)<walked(normal.field.enemies[0])*.55);
 assert.equal(chaser.hp,8);assert.ok(!chaser.stagger);
});

test('ART29: smoke intercepts swept ordinary shots before graze. Boss and leader fire stays live',()=>{
 const {s,f,site}=testMap('ember_edge');
 assert.ok(useFieldSkill(s));step(s,11);assert.equal(site.mode,'ash');
 const shot={x:site.x,y:site.y+.31,vx:0,vy:-2,source:'pepper',life:2};
 f.pos={x:site.x,y:site.y};f.shieldCharge=false;f.shieldCooldown=3;
 f.projectiles=[shot];
 const cd=f.skillCd;step(s,1);assert.equal(f.projectiles.length,0);
 assert.equal(f.hp,3);assert.ok(Math.abs(f.skillCd-cd+.05)<1e-6);
 assert.ok(f.popFx.some(v=>v.text==='烟幕挡下！'));
 const a={x:site.x-2,y:site.y},b={...shot,x:site.x+2,y:site.y};
 const edge=landmarkIntercept(f,b,a);
 assert.ok(Math.abs(edge.x-(site.x-1.65))<1e-6);
 assert.equal(landmarkIntercept(f,b,a,.01),null);
 f.enemies=[{...mob('pepper',a.x,a.y),art16Leader:true},{...mob('boss_ember',7,4),isBoss:true}];
 const fan={...b,ownerX:a.x,ownerY:a.y};
 assert.equal(landmarkIntercept(f,fan,a),null);
 f.enemies[0].x+=.32;assert.equal(landmarkIntercept(f,fan,{x:a.x+.15,y:a.y}),null);
 assert.equal(landmarkIntercept(f,{...b,ownerId:'boss_ember'},a),null);
 assert.equal(landmarkIntercept(f,{...b,source:'gust'},a),null);
});

test('ART29: Canvas and terrain show the same active radius and remaining arc, reduced motion keeps the timer',()=>{
 const {s,f,site}=testMap();assert.ok(useFieldSkill(s));step(s,24);
 const parent=new T.Group(),fx=makeLandmarkReaction(T,parent,.82),arcs=[];
 const c=new Proxy({},{get:(_,k)=>(...a)=>{if(k==='arc')arcs.push(a);}});
 const before=JSON.stringify(s);
 drawLandmarkZone(c,f,true);
 const view=fx.update(f,true),disc=parent.getObjectByName('landmark-arc'),spray=parent.getObjectByName('landmark-spray');
 assert.equal(arcs[0][2],view.radius);assert.equal(disc.material.uniforms.progress.value,view.progress);
 assert.ok(Math.abs((arcs[1][4]-arcs[1][3])/(Math.PI*2)-view.progress)<1e-7);
 assert.equal(disc.visible,true);assert.equal(spray.visible,false);
 fx.update(f,false);assert.ok(spray.visible&&spray.instanceMatrix.array.every(Number.isFinite));
 assert.equal(JSON.stringify(s),before);
 f.elapsed=site.until;advanceLandmark(f);assert.equal(fx.update(f,false),null);
 assert.equal(disc.visible,false);for(const r of fx.resources)r.dispose();
});
