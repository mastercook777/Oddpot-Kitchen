import {renderArt20Icons} from './render-art20-icons.mjs';
import {makeIngredientArt,ART20_INGREDIENT_IDS} from '../src/ingredient_art_art20.js';
import {ING as ART20_ING} from '../src/data.js';
import {checkPortraitCapture} from './check-portrait-capture.mjs';
import {assertCelestialPixels} from './check-celestial-pixels.mjs';
import {chromium} from 'playwright';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {mkdir,readFile,writeFile} from 'node:fs/promises';import {stageCB3Migration,activateCB3,newCB3Trial,newGame,createService,setServicePaused,tick,beginLiveResearch,dropLiveIngredient,enterField,buildFieldMap,resumeBreak,closeService,advanceDay,serviceDayPlan,currentServiceEvent,chooseServiceEvent,ldLifeOffer,prepareLDLife,ldRestaurantGrowth,SERVICE_EVENT_POOL} from '../src/engine.js';import {startActionField} from '../src/field_v04.js';
import * as T from 'three';
function assertART20Range(contact){assert.ok(contact);assert.ok(Math.abs(contact.baseBottom-.04)<.001);assert.equal(Object.keys(contact.contacts).length,4);for(const [id,part] of Object.entries(contact.contacts)){assert.ok(Math.abs(part.bottom-contact.top)<.001,id+' range contact');assert.ok(Math.abs(part.top-part.vessel)<.001,id+' vessel contact');}}
import {makeLDGrowthDisplay} from '../src/three_y2_diner.js';
import {makeLD02Weather} from '../src/three_ld02_weather.js';
import {ldFxRain,ldFxRipple,ldFxSplash} from '../src/restaurant_scene_v075.js';
import {makeT1World} from '../src/three_t1_exterior.js';
import {oddpotCelestialAt} from '../src/celestial_clock.js';
import {y2Layout,y2CameraFrame,y2ApplyCamera,y2CameraExperiment,Y2_CAMERA_PROFILES,y2Art12Camera,y2Art12Envelope,ART13A_NEAR_POCKETS,art13aFireflyPositions} from '../src/three_y2_diner.js';
import {makeChefZ2c9} from '../src/three_z2c9_kett.js';
import {makeChefZ2c9b} from '../src/three_z2c9b_kett.js';
import {makeChefY2} from '../src/three_y2b_chef.js';
import {roundedFactory} from '../src/three_y1_models.js';
import {createWeaponRig} from '../src/three_y3b_weapon_pose.js';
import {LD_BODY,makeLivingCrew} from '../src/three_ld01_crew.js';
import {createServiceRig as ldServiceRig} from '../src/three_y4a_service.js';
import {selectWebglGroup,includesWebglGroup} from './webgl-groups.mjs';
const selectedWebglGroup=selectWebglGroup(process.argv.slice(2));
const runWebgl=group=>includesWebglGroup(selectedWebglGroup,group);
console.log('WebGL coverage selection: '+selectedWebglGroup);
if (runWebgl('geometry')) { // webgl:geometry:start
// Exercise the production clock expression with low-frame-rate timestamps.
{
 const source=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 const expression=source.match(/t2Elapsed\+=([^;]+);t2Last=now;/)?.[1];
 assert.ok(expression,'production transition clock');
 const elapsed=new Function('now','t2Last','return '+expression);
 assert.equal(elapsed(600,0),600);assert.equal(elapsed(100,200),0);
 let total=0,last=0;for(const now of [400,1000,1800,2800]){total+=elapsed(now,last);last=now;}assert.equal(total,2800);
}
// Actual Three.js transforms, all eight equipment/level pairs on the new hero.
{
 assert.deepEqual([...ART20_INGREDIENT_IDS].sort(),Object.keys(ART20_ING).sort());
 for(const id of ART20_INGREDIENT_IDS){const art=makeIngredientArt(T,id),bounds=new T.Box3().setFromObject(art.root),size=bounds.getSize(new T.Vector3());assert.ok(size.x>.05&&size.y>.05&&size.z>.05&&size.x<.8&&size.y<.6&&size.z<.8,'ART20 real ingredient geometry '+id+' '+size.toArray());let meshes=0;art.root.traverse(m=>{if(m.isMesh){meshes++;assert.ok(m.geometry.attributes.position.count>0);}});assert.ok(meshes>=2,id);for(const m of art.materials)m.dispose();for(const g of art.geometries)g.dispose();}
 console.log('ART20 real Three.js geometry covers all registered ingredients');
}
{
 const s=newCB3Trial(42),g=makeLDGrowthDisplay(T);assert.deepEqual(g.update(s),[]);assert.ok(Object.values(g.parts).every(p=>!p.visible));
 s.chapterProgress.stars=2;s.bossCleared={spore_king:true};s.guestRelationships.mushroom_ami={wishStage:2};s.history=Array.from({length:5},()=>({served:6}));const ids=g.update(s);assert.deepEqual(ids,['star1','star2','spore_king','mushroom_ami','flowers','lantern']);assert.ok(g.parts.shelf.visible);assert.equal(g.parts.star3.visible,false);for(const id of ids){const p=g.parts[id];let meshes=0;p.traverse(o=>{if(o.isMesh){meshes++;assert.ok(o.geometry.attributes.position.count>0);}});assert.ok(meshes>0);assert.ok(p.visible);}
 console.log('LD04BC actual Three.js earned growth meshes and visibility');
}
{
 const scene=new T.Scene(),fx=makeLD02Weather(T,scene),bounds={x:0,z:0,w:12,d:18};fx.update('rain',5,bounds);assert.ok(fx.splashes.visible&&fx.splashes.count>50,'actual splash mesh has visible geometry');const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3();fx.splashes.getMatrixAt(0,m);m.decompose(p,q,scale);assert.ok(p.y>.025&&scale.y>.01,'upward droplet is above ground and not zero-size');const geo=fx.lines.geometry;let count=0,rings=0;for(let i=0;i<280;i++){const r=ldFxRain(i,5,bounds);if(r.falling)count+=2;if(ldFxRipple(r,i)){rings++;count+=20;}for(let j=0;j<3;j++)if(ldFxSplash(r,i,j))count+=2;}assert.ok(rings>30);assert.equal(geo.drawRange.count,count,'actual open splash and miniature ring geometry');assert.ok(count<=geo.attributes.position.count,'bounded line buffer');fx.update('clear',5,bounds);assert.equal(fx.splashes.count,0);assert.equal(fx.splashes.visible,false);fx.update('rain',5,bounds,{reduced:true});assert.equal(fx.splashes.count,0);console.log('LD02D real Three.js splash and miniature ripple geometry');
}
{
 const world=makeT1World(T);world.resize(390,844);world.update(0,0,false,{mode:'title',hour:8.5,progress:0});
 assert.ok(world.scene.getObjectByName('t2-cauldron-crown'));assert.ok(world.scene.getObjectByName('t2-oddpot-hanging-sign'));assert.ok(world.sun.castShadow);assert.equal(world.door.rotation.y,0);
 world.update(1,0,false,{mode:'enter',hour:8.5,progress:.62});assert.ok(Math.abs(world.door.rotation.y)>.5);assert.ok(world.chef.root.position.z<2);
 world.update(2,1,false,{mode:'dusk',hour:20.5,progress:1});assert.equal(world.moonOrb.visible,true);assert.equal(world.sunOrb.visible,false);
 world.update(3,0,false,{mode:'noon',hour:12,progress:1});assert.equal(world.sunOrb.visible,true);assert.equal(world.moonOrb.visible,false);
 
 // T2.1: actual world geometry, not string snapshots or mocked meshes.
 world.scene.updateMatrixWorld(true);
 const roofPots=[];world.scene.traverse(o=>{if(o.userData.roofPot)roofPots.push(o);});assert.equal(roofPots.length,1);assert.equal(roofPots[0],world.crown);assert.equal(world.crown.parent,world.chimney);
 const bounds=o=>new T.Box3().setFromObject(o),potBounds=bounds(world.crown),socket=bounds(world.scene.getObjectByName('t21-pot-socket')),support=bounds(world.scene.getObjectByName('t21-pot-support')),flue=bounds(world.scene.getObjectByName('t21-flue'));
 assert.ok(Math.abs(potBounds.min.y-socket.max.y)<.035,'pot seated on socket '+potBounds.min.y+' '+socket.max.y);
 assert.ok(socket.min.y<=support.max.y+.01&&support.min.y<=flue.max.y+.01,'continuous load-bearing flue');
 assert.ok(flue.min.y<3.35&&flue.max.y>3.8,'flue crosses roof surface');
 assert.ok(world.smokeOrigin.y>=potBounds.max.y-.08&&Math.abs(world.smokeOrigin.x-world.chimney.position.x)<.001);
 const ground=world.scene.getObjectByName('t21-continuous-ground');assert.ok(bounds(ground).getSize(new T.Vector3()).x>=100);
 for(const n of ['t21-near-grove','t21-midground','t21-distant-ridges','t21-foreground-detail'])assert.ok(world.scene.getObjectByName(n)?.children.length>0,n);
 assert.ok(new Set(world.trees.map(o=>o.kind)).size>=3);const nearPine=world.trees.find(o=>o.kind==='pine');const needle=nearPine.crown.getObjectByName('art02a1-needle-crown');assert.ok(needle?.material.vertexColors&&needle.geometry.attributes.position.count===400,'near conifer uses shared folded branch sprays');
 assert.ok(world.smoke.length>=8&&world.smoke.every(o=>o.isSprite&&o.material.transparent&&!o.material.depthWrite&&o.material.map===world.smoke[0].material.map));
 const pixels=world.smoke[0].material.map.image.data;assert.equal(pixels[3],0);assert.ok(pixels[(32*64+32)*4+3]>150);
 for(let t=0;t<6;t+=.2){world.update(t,0,false,{mode:'title',hour:8.5,progress:0});assert.ok(world.smoke.every(o=>o.position.y>=world.smokeOrigin.y-.001&&o.position.y<world.smokeOrigin.y+1.67&&o.material.opacity>=0&&o.material.opacity<=.45));}
 assert.ok(new Set(world.smoke.map(o=>o.material.opacity.toFixed(3))).size>3,'independent steam lifetimes');


 // T2.2: verify the actual visible tiles are above the common roof substrate.
 assert.equal(world.roofPlanes.length,2);
 const matrix=new T.Matrix4(),point=new T.Vector3(),color=new T.Color(),colors=new Set(),ray=new T.Raycaster();
 for(const plane of world.roofPlanes){
  assert.ok(plane.tiles.isInstancedMesh&&plane.tiles.count>=85);
  assert.equal(plane.panel.parent,plane.tiles.parent);
  plane.tiles.updateMatrixWorld(true);plane.panel.updateMatrixWorld(true);
  let visible=0;
  for(let i=0;i<plane.tiles.count;i+=3){
   plane.tiles.getMatrixAt(i,matrix);point.setFromMatrixPosition(matrix);assert.ok(point.y>.14);
   plane.tiles.getColorAt(i,color);colors.add(color.getHexString());
   const origin=plane.slope.localToWorld(new T.Vector3(point.x,1,point.z)),dir=new T.Vector3(0,-1,0).transformDirection(plane.slope.matrixWorld);
   ray.set(origin,dir);const hits=ray.intersectObjects([plane.tiles,plane.panel],false);
   assert.ok(hits.length&&hits[0].object===plane.tiles,'exposed tile '+i);visible++;
  }
  assert.ok(visible>=28);
 }
 assert.ok(colors.size>=5,'natural clay color variation');
 assert.deepEqual(world.ridgeLayers,[world.ground]);assert.ok(world.ground.geometry.attributes.color.count===world.ground.geometry.attributes.position.count,'continuous terrain vertex color');
 assert.equal(world.ground.material.map,null,'ART03 removes periodic turf texture');assert.ok(world.ground.material.roughness>=.9&&world.ground.receiveShadow);
 const gp=world.ground.geometry.attributes.position;assert.ok(gp.count>30000);
 const leafColors=world.farCanopyGeo.attributes.color;let lo=1,hi=0;for(let i=0;i<leafColors.count;i++){const v=leafColors.getY(i);lo=Math.min(lo,v);hi=Math.max(hi,v);}assert.ok(hi>lo*2,'far crown baked interior-to-tip shade');
 assert.ok(world.understory.children.length>=12&&world.understory.children.length<=162,'bounded forest understory');
 for(const o of world.understory.children){const u=world.landAcross(o.position.x,o.position.z),d=world.landDepth(o.position.x,o.position.z);assert.ok(Math.abs(o.position.y-world.surfaceY(u,d))<.11&&!o.castShadow);}
 world.update(0,0,false,{mode:'title',hour:12});assert.ok(world.sun.intensity>world.sky.intensity*2,'directional daylight dominates fill');
 world.update(0,1,false,{mode:'title',hour:20.5});assert.ok(world.sun.intensity<world.sky.intensity,'night stays distinct');
 assert.ok(world.pathMask(0,3)>.9&&world.pathMask(2,3)<.01,'continuous road center and clean verge');
 assert.ok(world.meadowPockets.children.length>=150&&world.meadowPockets.children.length<400,'bounded clustered foreground');
 assert.ok(world.meadowPockets.children.length<=220,'ART09 reduces meadow detail budget');
 assert.deepEqual(world.scene.getObjectByName('t21-foreground-detail').children,[world.meadowPockets],'one coherent meadow layer, no legacy scatter');
 world.update(0,0,false,{mode:'title',hour:8.5});const phaseSun=world.sun.position.clone(),phaseOrb=world.sunOrb.position.clone();world.update(37,0,false,{mode:'title',hour:8.5});assert.ok(world.sun.position.equals(phaseSun)&&world.sunOrb.position.equals(phaseOrb),'title idle must not advance the game clock');
 for(const o of world.meadowPockets.children){assert.ok(world.pathMask(o.position.x,o.position.z)<=.12&&!o.castShadow);const y=world.surfaceY(world.landAcross(o.position.x,o.position.z),world.landDepth(o.position.x,o.position.z));assert.ok(o.position.y>=y&&o.position.y-y<.46);}
 for(const side of [-1,1])assert.ok(world.meadowPockets.children.filter(o=>world.landAcross(o.position.x,o.position.z)*side>2.8&&world.landDepth(o.position.x,o.position.z)<-5).length>=25,'visible camera-side meadow masses');

 assert.equal(world.groves.length,3);assert.equal(world.trees.length,6);assert.equal(world.canopyGeo.attributes.position.count,132*14);assert.equal(world.farCanopyGeo.attributes.position.count,102*14);assert.ok(world.farCanopyGeo.index.count<world.canopyGeo.index.count,'far LOD reduces leaf count');assert.equal(world.canopyGeo.attributes.color.count,world.canopyGeo.attributes.position.count);for(const g of world.groves){assert.equal(g.children.length,12);for(const t of g.children){assert.ok(world.landDepth(t.position.x,t.position.z)>16);assert.equal(t.userData.ridgeLayer,0);assert.ok(Math.abs(t.position.y-world.ridgeHeight(t.position.x,t.position.z,1))<.1);}}
 // T2.3 chapter geography, real sky discs and door choreography.
 assert.ok(world.forest.children.length===3&&world.canyonWalls.length===2&&world.pool.parent===world.canyon);assert.ok(world.canyonWalls.every(o=>o.geometry.groups.length===3&&!o.castShadow&&o.geometry.attributes.color.count===o.geometry.attributes.position.count&&o.geometry.attributes.position.count>150));assert.equal(world.rockDetails.length,18);
 const nearCanopies=world.trees.find(t=>t.kind==='spreading').crown.children.filter(o=>o.geometry===world.canopyGeo);assert.equal(nearCanopies.length,1);assert.ok(nearCanopies[0].material.vertexColors&&nearCanopies[0].name==='art02-leaf-crown');
 const middleTrees=world.scene.getObjectByName('t21-midground').children.filter(o=>o.userData.lod===1),farTrees=world.groves.flatMap(g=>g.children);assert.equal(middleTrees.length,10);
 const hs=xs=>xs.map(o=>o.userData.authoredHeight);assert.ok(Math.max(...hs(farTrees))<Math.min(...hs(middleTrees))&&Math.max(...hs(middleTrees))<Math.min(...hs(world.trees.map(t=>t.root))),'strict near/mid/far scale gradient');
 for(const [trees,geometry,lod] of [[middleTrees,world.canopyGeo,1],[farTrees,world.farCanopyGeo,2]])for(const tree of trees){let count=0,pines=0;tree.traverse(o=>{if(o.geometry===geometry)count++;if(o.isMesh&&o.name==='art02a1-needle-crown'&&o.material.vertexColors)pines++;});assert.equal(tree.userData.lod,lod);if(tree.userData.kind==='pine')assert.equal(pines,1);else assert.equal(count,1,'same folded crown construction at each LOD '+tree.name);}
 const pos2=o=>new T.Box3().setFromObject(o).getCenter(new T.Vector3()).project(world.camera);assert.ok(pos2(world.canyonWalls[0]).x<pos2(world.canyonWalls[1]).x);
 assert.ok(world.sunOrb.material.map.image.data[3]===0&&world.moonOrb.material.map.image.data[3]===0);assert.ok(world.sunOrb.material.depthTest===true&&world.sunOrb.material.transparent&&!world.sunOrb.material.depthWrite&&world.sunOrb.renderOrder>0);assert.ok(world.sunOrb.material.map.image.data[(64*128+64)*4+3]===255);
 world.update(2,0,false,{mode:'depart',hour:8.5,progress:.35});assert.ok(world.chef.root.visible&&world.door.rotation.y>.5&&world.chef.root.position.z>1.0);const leaveZ=world.chef.root.position.z;world.update(3,0,false,{mode:'depart',hour:8.5,progress:.88});assert.ok(world.chef.root.position.z>leaveZ+3&&world.door.rotation.y===0);
 world.update(4,0,false,{mode:'noon',hour:12,progress:.12,returning:true});const returnZ=world.chef.root.position.z;world.update(5,0,false,{mode:'noon',hour:12,progress:.64,returning:true});assert.ok(world.chef.root.position.z<returnZ&&world.door.rotation.y>.5);world.update(6,0,false,{mode:'noon',hour:12,progress:.97,returning:true});assert.ok(!world.chef.root.visible&&world.chef.root.position.z<1&&world.door.rotation.y===0);
 for(const mode of ['dusk','dawn','noon']){world.update(7,0,false,{mode,hour:7.2,progress:.5,returning:false});assert.ok(!world.chef.root.visible&&world.door.rotation.y===0);}
 // T2.3b: one actual land surface, no overlaid ridge slabs. Every
 // distant tree and cliff/stream vertex must meet that surface.
 const landRay=new T.Raycaster();landRay.camera=world.camera;
 world.scene.updateMatrixWorld(true);
 for(const g of world.groves)for(const tree of g.children){landRay.set(new T.Vector3(tree.position.x,12,tree.position.z),new T.Vector3(0,-1,0));const hit=landRay.intersectObject(world.ground,false)[0];assert.ok(hit&&Math.abs(hit.point.y-tree.position.y)<.17,'grounded distant tree '+tree.name);}
 for(const rock of world.canyonWalls){const p=rock.geometry.attributes.position;for(let i=0;i<p.count;i+=4){landRay.set(new T.Vector3(p.getX(i),12,p.getZ(i)),new T.Vector3(0,-1,0));const hit=landRay.intersectObject(world.ground,false)[0];assert.ok(hit&&Math.abs(hit.point.y-p.getY(i))<.24,'grounded canyon '+rock.name+' '+i+' '+hit?.point.y+' '+p.getY(i));}}
 // ART05: independent hydraulic grade, level cross sections, deep channel.
 const sections=world.waterSections,wp=world.pool.geometry.attributes.position;
 assert.equal(wp.count,sections.length*3);assert.ok(sections.length>=90);
 let visible=0,steep=0,flat=0,fallGrade=0;
 for(let i=0;i<sections.length;i++){const j=i*3+1,sec=sections[i];
  assert.ok(Math.abs(wp.getY(j)-sec.y)<1e-5&&Math.abs(wp.getY(j-1)-wp.getY(j+1))<1e-6,'level cross section');
  if(i>0){const prev=sections[i-1],grade=(sec.level-prev.level)/(sec.d-prev.d);assert.ok(grade>=0&&sec.y>=prev.y,'actual water surface never reverses grade');if(grade>.22)steep++;if(grade<.035)flat++;if(sec.d>=world.fallStart&&sec.d<=world.fallEnd)fallGrade=Math.max(fallGrade,grade);}
  if(i>15&&i<sections.length-16){landRay.set(new T.Vector3(wp.getX(j),12,wp.getZ(j)),new T.Vector3(0,-1,0));const hit=landRay.intersectObject(world.ground,false)[0];assert.ok(hit);if(wp.getY(j)>hit.point.y+.04)visible++;}
 }
 assert.ok(visible>=55&&steep>=3&&flat>=45&&fallGrade>.85,'carved water channel, cascades and pools');
 assert.ok(Math.abs(sections.at(-1).center-sections[0].center)>.8,'river bends into distance');
 assert.equal(world.pool.geometry.attributes.uv.count,wp.count);assert.equal(world.clouds.length,3);
 assert.ok(world.waterfall.isMesh&&world.waterfall.parent===world.canyon&&world.waterfall.geometry.index.count>=12,'separate continuous waterfall sheet');
 assert.ok(world.splashRings.length===3&&world.splashRings.every(o=>o.isMesh&&!o.castShadow),'bounded plunge pool rings');
 assert.ok(world.riverHalf(19.35)>world.riverHalf(20.8)*1.5,'plunge pool wider than lip');
 // ART06.1: water joins both actual banks; shared fall and stream vertices preserve contact.
 let closedSections=0;
 for(let i=0;i<sections.length;i++){
  const sec=sections[i];if(sec.y-world.surfaceY(sec.center,sec.d)<=.04)continue;
  assert.ok(sec.left>0&&sec.right>0);
  for(const idx of [i*3,i*3+2]){
   const u=world.landAcross(wp.getX(idx),wp.getZ(idx)),d=world.landDepth(wp.getX(idx),wp.getZ(idx));
   const gap=world.surfaceY(u,d)-wp.getY(idx);
   assert.ok(gap>=.012&&gap<.035,'wet-bank vertex joins actual terrain '+i+' '+gap);
   if(i%12===0){landRay.set(new T.Vector3(wp.getX(idx),12,wp.getZ(idx)),new T.Vector3(0,-1,0));const hit=landRay.intersectObject(world.ground,false)[0];assert.ok(hit&&Math.abs(hit.point.y-wp.getY(idx))<.045,'rendered bank contact');}
  }
  closedSections++;
 }
 assert.ok(closedSections>=55,'visible sections have closed banks');
 for(let i=1;i<sections.length;i++)for(const offset of [0,2])for(const q of [.25,.5,.75]){
  const a=(i-1)*3+offset,b=i*3+offset,x=wp.getX(a)+(wp.getX(b)-wp.getX(a))*q,z=wp.getZ(a)+(wp.getZ(b)-wp.getZ(a))*q,y=wp.getY(a)+(wp.getY(b)-wp.getY(a))*q;
  assert.ok(y-world.surfaceY(world.landAcross(x,z),world.landDepth(x,z))<.06,'no floating edge between sections');
 }
 const basin=sections.reduce((a,b)=>Math.abs(a.d-19.35)<Math.abs(b.d-19.35)?a:b),neck=sections.reduce((a,b)=>Math.abs(a.d-20.8)<Math.abs(b.d-20.8)?a:b);
 assert.ok(basin.half>neck.half*1.5,'actual wet basin wider than fall neck');
 assert.ok(world.clouds.every(o=>o.scale.x<=1.2&&o.scale.y>=o.scale.x*.55),'smaller but not flatter cloud silhouettes');
 for(const [route,radius,offset] of [[world.slimeRoute,.36,0],[world.mushroomRoute,.32,4]]){
  assert.ok(Math.hypot(route[1][0]-route[0][0],route[1][1]-route[0][1])>.55,'ecology can actually move');
  for(let i=0;i<=280;i++){const p=world.patrolAt(route,i*.05,offset);assert.ok(world.patrolSafe(p.x,p.z,radius),'swept ecology footprint stays in safe land');}
 }
 for(let t=0;t<14;t+=.1){world.update(t,0,false,{mode:'title',hour:8.5});for(const [actor,radius] of [[world.slime,.36],[world.mushroom,.32]]){const p=actor.position;assert.ok(world.patrolSafe(p.x,p.z,radius));assert.ok(p.y>=world.surfaceY(world.landAcross(p.x,p.z),world.landDepth(p.x,p.z)));}}
 world.update(3,0,true,{mode:'title',hour:8.5});const slimeStill=world.slime.position.clone(),mushroomStill=world.mushroom.position.clone();world.update(9,0,true,{mode:'title',hour:8.5});assert.ok(world.slime.position.equals(slimeStill)&&world.mushroom.position.equals(mushroomStill),'reduced motion freezes ecology');
 
 assert.ok(world.clouds.every(o=>o.isMesh&&!o.isSprite&&!o.material.map&&o.geometry.attributes.position.count>1000&&o.geometry.attributes.normal.count===o.geometry.attributes.position.count&&o.material.isMeshStandardMaterial&&!o.castShadow),'lit continuous 3D clouds, no billboards');
 for(const o of world.clouds){o.geometry.computeBoundingBox();const size=o.geometry.boundingBox.getSize(new T.Vector3());assert.ok(size.z>.9&&size.y>.9&&size.x>1.5,'real three dimensional volume');}
 const treeColors=new Set(world.trees.flatMap(t=>t.crown.children.filter(o=>o.material?.vertexColors).map(o=>o.material.color.getHexString())));assert.ok(treeColors.size>=3,'ART04 canopy color families');
 world.update(1,0,false,{mode:'title',hour:8.5});const cloudBefore=world.clouds[0].position.clone();assert.equal(world.waterTime.value,1);world.update(7,0,false,{mode:'title',hour:8.5});assert.equal(world.waterTime.value,7);assert.ok(world.clouds[0].position.distanceTo(cloudBefore)>.001);
 world.update(1,0,true,{mode:'title',hour:8.5});const cloudStill=world.clouds[0].position.clone();world.update(7,0,true,{mode:'title',hour:8.5});assert.equal(world.waterTime.value,0);assert.ok(world.clouds[0].position.equals(cloudStill));
 assert.equal(world.ventOrigins.length,3);assert.equal(world.canyonSteam.length,12);
 for(const origin of world.ventOrigins){landRay.set(new T.Vector3(origin.x,12,origin.z),new T.Vector3(0,-1,0));const hit=landRay.intersectObject(world.ground,false)[0];assert.ok(hit&&Math.abs(hit.point.y-origin.y+.04)<.003);}
 world.update(.5,0,false,{mode:'title',hour:8.5});const steamBefore=world.canyonSteam.map(o=>o.position.clone());
 world.update(1.5,0,false,{mode:'title',hour:8.5});assert.ok(world.canyonSteam.some((o,i)=>o.position.distanceTo(steamBefore[i])>.08));for(let i=0;i<12;i++){const o=world.canyonSteam[i],origin=world.ventOrigins[Math.floor(i/4)];assert.ok(o.isSprite&&o.material.map===world.smoke[0].material.map&&o.material.transparent&&!o.material.depthWrite&&o.material.opacity>=0&&o.material.opacity<=.34&&o.position.y>=origin.y&&o.position.y<origin.y+1.13);}
 world.update(2,0,true,{mode:'title',hour:8.5});const still=world.canyonSteam.map(o=>o.position.clone());world.update(8,0,true,{mode:'title',hour:8.5});assert.ok(world.canyonSteam.every((o,i)=>o.position.equals(still[i])),'reduced motion freezes steam');
 // Door panel must actually obstruct the closed opening and rotate clear;
 // no static facade beam or awning post may cross the open passage.
 world.update(0,0,false,{mode:'title',hour:8.5,progress:0});world.scene.updateMatrixWorld(true);
 landRay.set(new T.Vector3(0,1.10,2.70),new T.Vector3(0,0,-1));assert.ok(landRay.intersectObject(world.door,true).some(h=>h.distance<1.6),'closed door covers entry');
 world.update(1,0,false,{mode:'enter',hour:8.5,progress:.62});world.scene.updateMatrixWorld(true);
 for(const x of [-.25,0,.25])for(const y of [.66,1.12]){
  landRay.set(new T.Vector3(x,y,2.70),new T.Vector3(0,0,-1));const hits=landRay.intersectObjects(world.scene.children,true).filter(h=>{let o=h.object;while(o){if(o===world.chef.root)return false;o=o.parent;}return h.distance<1.5;});assert.equal(hits.length,0,'clear open doorway '+x+','+y+' '+hits.map(h=>h.object.name||h.object.material?.color?.getHexString()));
 }
 for(const [w,h] of [[320,568],[375,667],[390,844]]){
  world.resize(w,h);world.update(0,0,false,{mode:'title',hour:8.5,progress:0});world.scene.updateMatrixWorld(true);
  for(const item of [...world.groves.flatMap(g=>g.children),...world.canyonWalls]){
   const bb=new T.Box3().setFromObject(item),top=bb.getCenter(new T.Vector3());top.y=bb.max.y;const p=top.project(world.camera);
   assert.ok(p.y>.05&&p.y<.68&&Math.abs(p.x)<1.18,'chapter landmark in horizon belt '+item.name+' '+p.toArray());
  }
  for(const [mode,hour,kind] of [['title',8.5,'sun'],['title',20.5,'moon'],['enter',8.5,'sun'],['enter',20.5,'moon'],['depart',8.5,'sun'],['noon',12,'sun'],['dusk',16.5,'sun'],['dusk',20.5,'moon'],['dawn',2,'moon'],['dawn',7.2,'sun']]){
   world.update(0,hour>18||hour<6?1:0,false,{mode,hour,progress:.5});world.scene.updateMatrixWorld(true);
   const orb=kind==='sun'?world.sunOrb:world.moonOrb,p=orb.position.clone().project(world.camera),radius=orb.scale.x/world.camera.right;
   const expected=oddpotCelestialAt(hour)[kind];assert.ok(orb.visible&&Math.abs(p.x)+radius<.999&&p.y>=.76-1e-9&&p.y<=.95+1e-8,'safe sky orbit '+mode+' '+hour+' '+p.toArray());assert.ok(Math.abs(p.x-expected.x)<1e-9&&Math.abs(p.y-expected.y)<1e-9&&orb.material.opacity===expected.opacity);
   for(const otherMode of ['title','enter','depart','noon','dusk','dawn']){world.update(1,0,false,{mode:otherMode,hour,progress:.5});world.scene.updateMatrixWorld(true);const actual=orb.position.clone().project(world.camera);assert.ok(actual.distanceTo(p)<1e-9,'same hour identical projection '+otherMode+' '+hour);}

  }
 }
 // The actual renderer follows both complete arcs through the 24h wrap.
 world.resize(390,844);
 for(let i=0;i<=96;i++){const hour=i/4,c=oddpotCelestialAt(hour);world.update(0,1-c.day,false,{mode:'dawn',hour,progress:.5});world.scene.updateMatrixWorld(true);for(const [kind,orb] of [['sun',world.sunOrb],['moon',world.moonOrb]]){const expected=c[kind],p=orb.position.clone().project(world.camera);assert.ok(Math.abs(p.x-expected.x)<1e-9&&Math.abs(p.y-expected.y)<1e-9&&Math.abs(orb.material.opacity-expected.opacity)<1e-9);assert.equal(orb.visible,expected.opacity>0);}}
 // Original ground size-only check was insufficient: actual camera rays must
 // hit terrain in front of the near plane at the bottom, across real ratios.
 for(const [w,h] of [[320,568],[375,667],[390,844],[520,900],[375,900]]){world.resize(w,h);world.scene.updateMatrixWorld(true);for(const y of [-.98,-.82,-.65])for(const x of [-.94,0,.94]){ray.setFromCamera(new T.Vector2(x,y),world.camera);const hit=ray.intersectObject(world.ground,false)[0];assert.ok(hit&&hit.distance>world.camera.near&&hit.distance<world.camera.far,'terrain under bottom ray '+w+'x'+h+' '+x+','+y);}}

 // ART07: actual directional light follows projected sun, baked forest AO and grounded jelly.
 world.resize(390,844);for(const hour of [7.2,8.5,12,16.5]){world.update(0,0,true,{hour,mode:'title'});const clock=oddpotCelestialAt(hour),right=new T.Vector3(1,0,0).applyQuaternion(world.camera.quaternion),horizontal=world.sun.position.clone().setY(0);assert.ok(Math.abs(clock.sun.x)<1e-8?Math.abs(horizontal.dot(right))<1e-6:Math.sign(horizontal.dot(right))===Math.sign(clock.sun.x));if(hour===8.5)assert.ok(world.sun.position.y/horizontal.length()>1.1,'shorter daytime shadows');}
 assert.equal(world.forestOccluders.length,46);assert.ok(world.forestShade.some(x=>x>.48));assert.ok(world.forestShade.filter(x=>x>.32).length>100,'continuous woodland shade, not isolated dots');assert.ok(world.forestShade.every(x=>x>=0&&x<=.681));assert.equal(world.ground.material.map,null);
 world.slimeBody.geometry.computeBoundingBox();const jelly=world.slimeBody.geometry.boundingBox;assert.ok(Math.abs(jelly.min.y)<1e-6&&jelly.max.y<.5&&jelly.max.x-jelly.min.x>jelly.max.y,'flat-bottom wide jelly');assert.equal(world.slimeBody.parent,world.slimeRig);
 const batch=world.compactStatic();assert.ok(batch.before-batch.after>=80&&batch.after<batch.before,'static draw calls saved with single-mesh leaf crowns '+JSON.stringify(batch));assert.ok(world.door.getObjectByName('t2-door-panel'));world.update(1,0,false,{mode:'enter',hour:8.5,progress:.62});assert.ok(Math.abs(world.door.rotation.y)>.5);
 world.smoke[0].material.map.dispose();
 world.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();if(o.material){for(const m of [].concat(o.material))m.dispose();}});
}

// Actual Three projection: shared management view; table close-up keeps the same scale.
for(const [w,h] of [[320,210],[375,245],[390,260],[475,315],[320,320],[320,110]])for(const count of [2,3,4]){
 const layout=y2Layout({phase:'upgrade',dining:{tableCount:count},kitchen:{thirdUnlocked:count===4}}),prep=y2CameraFrame('prep',w,h,layout),f=y2CameraFrame('upgrade',w,h,layout,'tables'),camera=new T.OrthographicCamera(-1,1,1,-1,.1,60);
 assert.deepEqual(y2CameraFrame('report',w,h,layout),{...prep,view:'report-preview'});
 assert.deepEqual(y2CameraFrame('upgrade',w,h,layout),{...prep,view:'growth-preview'});
 y2ApplyCamera(camera,f);
 for(const t of layout.tables){const p=new T.Vector3(t.x*10,.8,t.z<=.428?t.z*12:.428*12+(t.z-.428)*16).project(camera);assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1,JSON.stringify({w,h,count,p}));}
}
// ART11: real Three projections at portrait and short viewports.
for(const [w,h] of [[320,500],[390,620],[430,710],[320,320],[475,315],[320,110]]){
 const layout=y2Layout({phase:'forecast',dining:{tableCount:2},kitchen:{}});
 for(const phase of ['scene-first','service']){
  const base=y2CameraFrame(phase,w,h,layout);
  assert.strictEqual(y2CameraExperiment(base,'a'),base);
  assert.strictEqual(y2CameraExperiment(base,'invalid'),base);
  for(const [id,p] of Object.entries(Y2_CAMERA_PROFILES)){
   const frame=y2CameraExperiment(base,id),camera=p.fov?new T.PerspectiveCamera(22,frame.aspect,.1,200):new T.OrthographicCamera(-1,1,1,-1,.1,60);
   y2ApplyCamera(camera,frame);
   const pitch=Math.atan2(frame.position[1]-frame.target[1],frame.position[2]-frame.target[2])*180/Math.PI;
   assert.ok(Math.abs(pitch-p.pitch)<.12,id+' pitch '+pitch);
   const center=new T.Vector3(5,0,frame.target[2]).project(camera),left=new T.Vector3(4,0,frame.target[2]).project(camera),right=new T.Vector3(6,0,frame.target[2]).project(camera),up=new T.Vector3(5,0,frame.target[2]-1).project(camera),down=new T.Vector3(5,0,frame.target[2]+1).project(camera);
   assert.ok(left.x<center.x&&center.x<right.x&&Math.abs(left.y-right.y)<1e-8,id+' aligned horizontal joystick');
   assert.ok(up.y>center.y&&center.y>down.y&&Math.abs(up.x-down.x)<1e-8,id+' aligned vertical joystick');
   for(const xx of [-.225,10.225])for(const [yy,zz] of [[-.36,1.0],[-.36,16.8],[0,16.8],[3.18,.98],[3.18,1.65]]){
    const q=new T.Vector3(xx,yy,zz).project(camera);
    assert.ok(Math.abs(q.x)<1&&Math.abs(q.y)<1&&Math.abs(q.z)<1,JSON.stringify({w,h,phase,id,q}));
   }
  }
 }
 const near=y2CameraFrame('prep',w,h,layout);
 assert.strictEqual(y2CameraExperiment(near,'d'),near,'close-up unchanged');
}
console.log('ART11 actual Three camera profiles, framing and movement axes verified');
// ART12-A: measure the real Three camera against the canonical play envelope.
for(const [w,h] of [[320,500],[390,620],[430,710],[320,320],[475,315],[320,110]])for(const count of [2,3,4]){
 const layout=y2Layout({phase:'forecast',dining:{tableCount:count},kitchen:{thirdUnlocked:count===4}});
 for(const phase of ['scene-first','service']){
  const base=y2CameraFrame(phase,w,h,layout),frame=y2Art12Camera(base,layout);
  const camera=new T.PerspectiveCamera(22,frame.aspect,.1,200);y2ApplyCamera(camera,frame);
  assert.equal(frame.cameraProfile,'d');assert.equal(camera.fov,22);
  const onScreen=([x,y,z])=>{const q=new T.Vector3(x,y,z).project(camera);return Math.abs(q.x)<.98&&Math.abs(q.y)<.98&&Math.abs(q.z)<1;};
  assert.ok(ART13A_NEAR_POCKETS.filter(([x,z])=>onScreen([x,-.2,z])).length>=4,'near meadow in real camera '+w+'x'+h);
  const fly=art13aFireflyPositions(),visible=Array.from({length:fly.length/3},(_,i)=>fly.slice(i*3,i*3+3)).filter(onScreen).length;
  assert.ok(visible>=8,'firefly base positions in real camera '+w+'x'+h+' '+visible);
  assert.ok(Math.abs(Math.atan2(frame.position[1],frame.position[2]-frame.target[2])*180/Math.PI-50)<1e-8);
  for(const p of y2Art12Envelope(layout)){
   const q=new T.Vector3(...p).project(camera);
   assert.ok(Math.abs(q.x)<=.921&&Math.abs(q.y)<=.901&&Math.abs(q.z)<1,JSON.stringify({w,h,count,phase,p,q}));
  }
  const original=y2CameraExperiment(base,'d');
  console.log('ART12 framing',JSON.stringify({w,h,count,phase,limiter:frame.art12Limiter,originalDistance:Math.hypot(original.position[1],original.position[2]-original.target[2]),distance:Math.hypot(frame.position[1],frame.position[2]-frame.target[2])}));
 }
 const near=y2CameraFrame('prep',w,h,layout);assert.strictEqual(y2Art12Camera(near,layout),near);
}
const hero=makeChefZ2c9b(T,roundedFactory(T));let maxForkError=0,poseSamples=0;
const featureNames=new Set();hero.root.traverse(o=>{if(o.name)featureNames.add(o.name)});for(const name of ['kett-hair-lock-0','kett-hair-lock-3','kett-cap-curl','kett-squared-face','kett-grin','kett-jacket','kett-scarf-tail','kett-apron-red-hem','kett-satchel','kett-eye-lid','kett-eye-white','kett-teeth-band'])assert.ok(featureNames.has(name),name);
hero.root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(hero.root);assert.ok(bounds.min.y>=-.08&&bounds.max.y<1.9,'hero vertical bounds '+bounds.min.y+' '+bounds.max.y);
const heroRig=createWeaponRig(T,hero,roundedFactory(T));
for(const type of ['WOK','POT','GRILL','STEAM'])for(const level of [1,2])for(let i=0;i<=30;i++){
 const t=poseSamples/30;hero.update(t,type,level);heroRig.update({weapon:{type,level},moving:false,facing:{x:0,y:1}},t);hero.root.updateMatrixWorld(true);
 assert.ok(heroRig.masteryParts()>0=== (level===2),type+' '+level);
 hero.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),type+' finite world matrix'));
 if(type==='GRILL'){const e=heroRig.forkGripError();assert.ok(Number.isFinite(e)&&e<.02,'fork grip error '+e);maxForkError=Math.max(maxForkError,e);}
 poseSamples++;
}
console.log('Z2c9b actual Three rig samples',poseSamples,'max fork grip error',maxForkError);
// Production hero detail fix: keep the original rig, verify staff isolation and finite mesh geometry.
const original=makeChefY2(T,roundedFactory(T),true),staff=makeChefY2(T,roundedFactory(T),false);
for(const name of ['chef-soft-cap-crown','chef-continuous-face','chef-smile','chef-scarf-collar','chef-scarf-bib','chef-curved-satchel-strap']){
 const o=original.root.getObjectByName(name);assert.ok(o?.isMesh,name);assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),name+' finite');assert.equal(staff.root.getObjectByName(name),undefined);
}
assert.equal(original.rig.head.position.y,.96);
for(let i=0;i<2;i++){assert.equal(original.rig.elbows[i].position.y,-.15);assert.equal(original.rig.grips[i].position.y,-.125);}
const liveRig=createWeaponRig(T,original,roundedFactory(T));let liveSamples=0;
for(const type of ['WOK','POT','GRILL','STEAM'])for(const level of [1,2])for(let i=0;i<31;i++){
 const t=liveSamples/30;original.update(t,{facing:'front',moving:false,working:false,carrying:false});
 liveRig.update({weapon:{type,level},moving:false,facing:{x:0,y:1}},t);original.root.updateMatrixWorld(true);
 original.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),'original hero finite matrix'));
 if(type==='GRILL')assert.ok(liveRig.forkGripError()<.02,'original chef fork grip');
 liveSamples++;
}
console.log('Z2c12 original chef rig samples',liveSamples);

// LD01A2: exercise production animal geometry and variable limb-length IK with real Three.
{
 const rounded=roundedFactory(T);
 for(const [id,profile] of Object.entries(LD_BODY)){
  const m=makeLivingCrew(T,rounded,id),tray=new T.Group();m.rig.body.add(tray);
  const rig=ldServiceRig(T,m,rounded);
  assert.equal(Math.abs(m.rig.arms[0].position.x),profile.shoulder);
  assert.equal(m.rig.elbows[0].position.y,-profile.arm);
  assert.equal(m.rig.grips[0].position.y,-profile.fore);
  for(const type of ['WOK','POT','GRILL','STEAM','carry','idle','wipe','arrange','inspect','prep','greet','chat','rest'])for(let i=0;i<12;i++){
   const t=i*.14,action=['WOK','POT','GRILL','STEAM'].includes(type)?{mode:'cook',type}:['carry','idle'].includes(type)?{mode:type}:{mode:'ambient',activity:type,elapsed:t};
   m.update(t,{facing:'front',moving:type==='carry',working:action.mode==='cook'});
   rig.update(action,t,type==='carry',tray,new T.Vector3(0,.97,.72),'helper',1);
   m.root.updateMatrixWorld(true);
   m.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),id+' '+type));
   for(let j=0;j<2;j++){
    const a=m.rig.arms[j].getWorldPosition(new T.Vector3()),e=m.rig.elbows[j].getWorldPosition(new T.Vector3()),h=m.rig.grips[j].getWorldPosition(new T.Vector3());
    assert.ok(Math.abs(a.distanceTo(e)-profile.arm)<1e-6,id+' upper arm reach');
    assert.ok(Math.abs(e.distanceTo(h)-Math.hypot(profile.fore,.015))<1e-6,id+' lower arm reach');
   }
  }
  m.root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
 }
 console.log('LD01A2 all nine actual Three rigs and thirteen motion modes verified');
}

} // webgl:geometry:end
if (selectedWebglGroup !== 'geometry') {
const port=Number(process.env.ODDPOT_WEBGL_PORT||5189);assert.ok(Number.isInteger(port)&&port>1024&&port<65536,'valid isolated test port');const url='http://127.0.0.1:'+port+'/',out='docs/screenshots/y4c-3d';await mkdir(out,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'ignore'});const wait=ms=>new Promise(r=>setTimeout(r,ms));let browser;
try{for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}await wait(250);}
browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
if (runWebgl('cooking')) { // webgl:ingredient-icons:start
 await renderArt20Icons(browser,url,'candidate-evidence/art20-icons',{emit:process.env.GITHUB_REF_NAME?.startsWith('checkpoint/3d/art20')});
} // webgl:ingredient-icons:end
if (runWebgl('title')) { // webgl:portrait-capture:start
await checkPortraitCapture(browser,url,out+'/portrait-capture',{local:true});
} // webgl:portrait-capture:end
if (runWebgl('diner')) { // webgl:room-growth-appraisal:start
// Same fixture, actual WebGL, lab D vs regular CB3 entry.
for(const width of [320,390,430]){
 const page=await browser.newPage({viewport:{width,height:width===390?844:Math.round(width*1.95)},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 try{
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
  const home=newCB3Trial(15742);home.onboarding.enabled=false;home.phase='forecast';
  await page.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),home);
  let baseline=null;
  for(const [id,suffix] of [['baseline','&cameraLab=d'],['default','']]){
   await page.goto(url+'?render=3d&cb3=1&title=skip'+suffix,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.querySelector('canvas[data-art11-camera="d"]')&&document.documentElement.dataset.oddpot3d==='active',null,{timeout:30000});
   const room=page.locator('canvas[data-art11-camera="d"]');
   const result=await room.evaluate(c=>({projection:c.dataset.art11Projection,pitch:+c.dataset.art11Pitch,limiter:c.dataset.art12Framing,environment:c.dataset.art12Environment,meadow:+c.dataset.art12MeadowInstances,locked:c.dataset.art12LockedStorage,rugs:+c.dataset.art12RugCount,draws:+c.dataset.nf11DrawCalls,triangles:+c.dataset.nf11Triangles,rect:c.getBoundingClientRect().toJSON(),viewport:[innerWidth,innerHeight]}));
   assert.equal(result.projection,'perspective');assert.ok(Math.abs(result.pitch-50)<1e-6&&result.draws>0);
   assert.equal(await page.locator('[data-art11-camera-lab]').count(),id==='baseline'?1:0);
   assert.equal(Boolean(result.limiter),id==='default');
   assert.equal(result.environment,id==='default'?'1':'0');
   assert.equal(result.locked,id==='default'?'1':'0');assert.equal(result.rugs,id==='default'?2:0);
   if(id==='baseline')baseline=result;
   else{assert.ok(result.meadow>=70&&result.meadow<=150,JSON.stringify(result));assert.ok(result.draws<=baseline.draws+100&&result.triangles<=baseline.triangles+70000,JSON.stringify({baseline,result}));}
   // Software WebGL is not device FPS. Report actual frame intervals for both scenes.
   const frameMs=await page.evaluate(async()=>{const a=[];let last=await new Promise(requestAnimationFrame);for(let i=0;i<8;i++){const now=await new Promise(requestAnimationFrame);a.push(now-last);last=now;}return a.sort((x,y)=>x-y);});
   result.frameMsMedian=frameMs[4];result.frameMsMax=frameMs.at(-1);
   await page.screenshot({path:out+'/art12-'+id+'-'+width+'.png'});console.log('ART12 WebGL',JSON.stringify({id,width,...result}));
  }
 }finally{await page.close();}
}
// ART12-D: actual growth snapshots, with real table count and third-station state.
for(const count of [3,4]){
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 try{
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
  const home=newCB3Trial(15742);home.onboarding.enabled=false;home.phase='forecast';home.dining.tableCount=count;
  if(count===4)Object.assign(home.kitchen,{thirdUnlocked:true,grillOwned:true,slots:[{type:'WOK',level:1},{type:'POT',level:1},{type:'GRILL',level:1}]});
  await page.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),home);
  await page.goto(url+'?render=3d&cb3=1&title=skip',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(count=>document.querySelector('canvas[data-art12-environment="1"]')?.dataset.tableCount===String(count)&&document.documentElement.dataset.oddpot3d==='active',count,{timeout:30000});
  const result=await page.locator('canvas[data-art12-environment="1"]').evaluate(c=>({tables:+c.dataset.tableCount,rugs:+c.dataset.art12RugCount,locked:c.dataset.art12LockedStorage,projection:c.dataset.art11Projection}));
  assert.equal(result.tables,count);assert.equal(result.rugs,2);assert.equal(result.locked,count===4?'0':'1');assert.equal(result.projection,'perspective');
  await page.screenshot({path:out+'/art12-growth-'+count+'-390.png'});
 }finally{await page.close();}
}
// NF11: actual production WebGL room and the same renderer on continuous
// appraisal simulation samples. Controlled fixture does not alter a player's save.
{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
  const home=newCB3Trial(15742);home.onboarding.enabled=false;home.phase='forecast';
  await page.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),home);
  await page.goto(url+'?render=3d&cb3=1&title=skip&cameraLab=1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('canvas[data-nf11-shell-batches]')&&document.documentElement.dataset.oddpot3d==='active',null,{timeout:30000});
  // Actual WebGL framebuffer test: clear hero, partially occluded hero, and clear scenery.
  const occlusion=await page.evaluate(async()=>{
   const T=await import('/vendor/three-r170.module.min.js?v=170'),{makeHeroOcclusion}=await import('/src/three_y3_forest.js?v=art02a2');
   const renderer=new T.WebGLRenderer({stencil:true,antialias:false,preserveDrawingBuffer:true});renderer.setSize(64,64);
   const s=new T.Scene();s.background=new T.Color('#141414');const camera=new T.OrthographicCamera(-2,2,2,-2,.1,10);camera.position.z=5;
   const root=new T.Group();s.add(root);const g=new T.BoxGeometry(1,1,1),hero=new T.Mesh(g,new T.MeshBasicMaterial({color:'#ff0000'}));root.add(hero);
   const tree=new T.Mesh(g,new T.MeshBasicMaterial({color:'#006600'}));tree.position.set(.5,0,1);s.add(tree);
   const ghost=makeHeroOcclusion(T,s,root),gl=renderer.getContext(),pixel=(x,y)=>{const p=new Uint8Array(4);gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);return [...p];};
   ghost.sync();renderer.render(s,camera);const visible=pixel(28,32),hidden=pixel(36,32),uncoveredTree=pixel(45,32);
   tree.position.x=1.6;ghost.sync();renderer.render(s,camera);const clear=pixel(36,32);
   ghost.dispose();g.dispose();hero.material.dispose();tree.material.dispose();renderer.dispose();renderer.forceContextLoss();return {visible,hidden,uncoveredTree,clear};
  });
  assert.ok(occlusion.visible[0]>200&&occlusion.visible[1]<15&&occlusion.clear[0]>200&&occlusion.clear[1]<15,JSON.stringify(occlusion));
  assert.ok(occlusion.hidden[0]>occlusion.uncoveredTree[0]+40&&occlusion.hidden[1]>occlusion.uncoveredTree[1]&&occlusion.hidden[0]<200,JSON.stringify(occlusion));
  assert.ok(occlusion.uncoveredTree[0]<15&&occlusion.uncoveredTree[1]>60,JSON.stringify(occlusion));
  const shell=await page.locator('canvas[data-nf11-shell-batches]').evaluate(c=>({batches:Number(c.dataset.nf11ShellBatches),instances:Number(c.dataset.nf11ShellInstances),drawCalls:Number(c.dataset.nf11DrawCalls),triangles:Number(c.dataset.nf11Triangles)}));
  assert.ok(shell.instances>=280&&shell.batches<=24&&shell.drawCalls>0&&shell.triangles>0,JSON.stringify(shell));
  // ART10: deterministic table decor from actual renderer; keep all NF11 checks.
  const styles=await page.locator('canvas[data-art10-table-styles]').evaluate(c=>JSON.parse(c.dataset.art10TableStyles));
  assert.equal(styles.length,4);assert.equal(new Set(styles.map(x=>x.color)).size,4);
   assert.equal(styles[0].angle,0);assert.equal(styles[0].offset,0);
  assert.ok(styles.every(x=>x.width>=.32&&x.width<=.45&&Math.abs(x.offset)<=.045&&Math.abs(x.angle)<=.05));
  assert.ok(styles.some(x=>x.accent==='none')&&styles.some(x=>x.accent==='vase')&&styles.some(x=>x.accent==='bowl'));
  await page.screenshot({path:out+'/art10-cozy-interior-390.png'});
  await page.screenshot({path:out+'/nf11-kitchen-home-390.png'});
  const cameraSelect=page.locator('select[data-art11-camera-select]');
  await cameraSelect.waitFor({state:'visible'});
  for(const id of ['a','b','c','d','a']){
   await cameraSelect.selectOption(id);
   await page.waitForFunction(id=>document.querySelector('canvas[data-art11-camera]')?.dataset.art11Camera===id,id);
   const diag=await page.locator('canvas[data-art11-camera]').evaluate(c=>({projection:c.dataset.art11Projection,pitch:Number(c.dataset.art11Pitch),yaw:c.dataset.art11Yaw,draws:Number(c.dataset.nf11DrawCalls)}));
   assert.equal(diag.projection,id==='d'?'perspective':'orthographic');
   assert.ok(Math.abs(diag.pitch-Y2_CAMERA_PROFILES[id].pitch)<.12&&diag.yaw==='0'&&diag.draws>0,JSON.stringify(diag));
   await page.screenshot({path:out+'/art11-camera-'+id+'-390.png'});
  }
  const fixture=newCB3Trial(15742);fixture.onboarding.enabled=false;fixture.phase='service';fixture.dining.tableCount=4;
  assert.ok(createService(fixture,{walkable:true}));fixture.service.ratingAttempt=false;fixture.service.secondStarStage=2;fixture.service.thirdStarJudgeIds=[];fixture.service.time=0;
  const frames=await page.evaluate(async s=>{
   const {drawDiner}=await import('./src/scenes_v04.js?v=z2d3a-ld02d-ld04g-nf02c-nf04a1-nf04b-nf04d1-nf09-nf11');
   const canvas=document.querySelector('#diner-canvas');const times=[0,.05,.1,.15,.5,.55,.9,.95,1,1.05,1.1,1.15,1.8,1.85,2.4,2.45,2.95,3,3.05];
   return times.map(t=>{s.service.time=Math.floor(t);drawDiner(canvas,s,0,t);const room=canvas.parentElement.querySelector('canvas[data-nf11-appraiser-pose]');if(!room)throw Error('actual appraisal actor missing');return JSON.parse(room.dataset.nf11AppraiserPose);});
  },fixture);
  assert.ok(Math.abs(frames[0].x-5)<1e-6&&frames[0].walk);
  assert.ok(Math.abs(frames.at(-1).x-1.5)<1e-6&&!frames.at(-1).walk);
  for(let i=1;i<frames.length;i++){const a=frames[i-1],b=frames[i],dt=b.t-a.t;assert.ok(Math.hypot(b.x-a.x,b.z-a.z)<=1.5*dt+.001,'NF11 discontinuity '+JSON.stringify([a,b]));}
  assert.ok(frames[10].x<frames[9].x&&frames[9].x<frames[8].x,'renderer moves within the same integer tick');
  assert.deepEqual(errors,[]);
  console.log('NF11 WebGL shell batching and appraiser frame samples',JSON.stringify({shell,frames}));
 }finally{await page.close();}
}
} // webgl:room-growth-appraisal:end

if (runWebgl('title')) { // webgl:night-title:start
// Actual 3D night title through production entry and a real engine fixture.
{
 const nightPage=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 try{
  await nightPage.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
  const fixture=newCB3Trial(15742);fixture.phase='upgrade';fixture.onboarding.enabled=false;await nightPage.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),fixture);
  await nightPage.goto(url+'?render=3d&cb3=1',{waitUntil:'domcontentloaded'});await nightPage.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});
  await assertCelestialPixels(nightPage,'moon',out+'/cb3-t23d-night-title.png');
 }finally{await nightPage.close();}
}
} // webgl:night-title:end
if (runWebgl('diner')) { // webgl:night-weather:start
// ART13: actual production service renderer, clear night and one exterior particle batch.
{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
  const fixture=newCB3Trial(15742);fixture.onboarding.enabled=false;fixture.phase='service';
  assert.ok(createService(fixture,{walkable:true}));fixture.service.weatherId='clear';fixture.ldWeatherView='clear';
  await page.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),fixture);
  await page.goto(url+'?render=3d&cb3=1&title=skip',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('canvas[data-art13-night="1"][data-art13-fireflies="16"]')&&document.documentElement.dataset.oddpot3d==='active',null,{timeout:30000});
  const room=page.locator('canvas[data-art13-night="1"]');
  await page.waitForFunction(()=>{const c=document.querySelector('canvas[data-art13-night="1"]');return Number(c?.dataset.art13aVisibleGrass)>=12&&Number(c?.dataset.art13aVisibleFireflies)>=6;},null,{timeout:15000});
  await page.waitForFunction(()=>Number(document.querySelector('canvas[data-art13-night="1"]')?.dataset.art14MainIntensity)>=17.5,null,{timeout:15000});
  assert.equal(await room.getAttribute('data-art14-main-lamps'),'2');assert.equal(await room.getAttribute('data-art14-hour'),'19');const lamps=(await room.getAttribute('data-art14a-lamp-positions')).split(';').map(x=>x.split(',').map(Number));assert.equal(lamps.length,2);assert.ok(lamps[0][0]<4&&lamps[1][0]>6&&lamps.every(p=>p[1]===2.65),'fixed, distinct overhead light pools');
  console.log('ART13A real canvas projection',await room.evaluate(c=>({grass:c.dataset.art13aVisibleGrass,fireflies:c.dataset.art13aVisibleFireflies,width:c.clientWidth,height:c.clientHeight})));
  await page.screenshot({path:out+'/art13a-clear-night-service-390.png'});assert.deepEqual(errors,[]);
 }finally{await page.close();}
}
// LD02C actual rainy night: light only the existing four tabletops.
{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
  const fixture=newCB3Trial(15740);fixture.day=2;fixture.phase='upgrade';fixture.onboarding.enabled=false;fixture.dining.tableCount=4;await page.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),fixture);
  await page.goto(url+'?render=3d&cb3=1',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});
  await page.locator('[data-t1="continue"]').click();
  await page.waitForFunction(()=>[...document.querySelectorAll('canvas[data-ld-night-fill]')].some(c=>c.dataset.ldWeather==='rain'&&c.dataset.ldNightFill==='4'),null,{timeout:30000});
  await page.waitForFunction(()=>[...document.querySelectorAll('canvas[data-ld-splash-count]')].some(c=>Number(c.dataset.ldSplashCount)>0),null,{timeout:10000});
  assert.equal(await page.locator('canvas[data-ld-night-fill]').getAttribute('data-art13-night'),'1');assert.equal(await page.locator('canvas[data-ld-night-fill]').getAttribute('data-art13-fireflies'),'0');
   await page.screenshot({path:out+'/ld02d-rain-night-splashes.png'});assert.deepEqual(errors,[]);console.log('LD02C real rainy night: four subtle tabletop light sources enabled');
 }finally{await page.close();}
}
} // webgl:night-weather:end
if (runWebgl('boot')) { // webgl:fallback:start
// ART21: WebGL genuinely unavailable, not a slow network.
{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 try{
  await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(/^webgl/.test(type)||type==='experimental-webgl')return null;return get.call(this,type,...args);};});
  await p.goto(url+'?render=3d&cb3=1',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:30000});
  assert.equal(await p.evaluate(()=>globalThis.__oddpotBuild.titleMode),'static');
  assert.equal(await p.locator('[data-art21-fallback]').getAttribute('data-art21-fallback'),'renderer-exhausted');
  assert.ok(await p.locator('[data-t1="new"]').isEnabled());
  assert.ok(await p.locator('[data-t1="settings"]').isEnabled());
  assert.equal(await p.locator('#oddpot-boot').isVisible(),false);
  for(const [width,height] of [[320,568],[390,690],[390,844],[430,932]]){
   await p.setViewportSize({width,height});
   const geometry=await p.locator('[data-art21-fallback]').evaluate(el=>{const s=getComputedStyle(el,'::before'),b=el.getBoundingClientRect(),m=el.querySelector('.t1-menu').getBoundingClientRect();return {top:s.top,left:s.left,width:parseFloat(s.width),height:parseFloat(s.height),stageWidth:b.width,stageHeight:b.height,menuTop:m.top-b.top,menuBottom:m.bottom-b.top,mask:s.maskImage||s.webkitMaskImage,background:s.backgroundImage};});
   assert.equal(geometry.top,'0px');assert.equal(geometry.left,'0px');
   assert.ok(Math.abs(geometry.width-geometry.stageWidth)<=1&&Math.abs(geometry.width/geometry.height-.75)<.005);
   assert.ok(geometry.height<=geometry.stageHeight+1&&geometry.menuTop>=0&&geometry.menuBottom<=geometry.stageHeight+1);
   assert.match(geometry.mask,/linear-gradient\(.*(?:transparent|rgba\(\s*0,\s*0,\s*0,\s*0\s*\))\s+100%\)$/);assert.match(geometry.background,/art21-loading-keyart/);
   await p.screenshot({path:out+'/art21-fallback-fit-'+width+'x'+height+'.png'});
  }
  await p.setViewportSize({width:390,height:844});
  await p.screenshot({path:out+'/art21-unrecoverable-webgl-title.png'});
 }finally{await p.close();}
}
} // webgl:fallback:end
if (runWebgl('boot')) { // webgl:delayed-start-retry-weather-entry:start
// LD01A2 isolated save: do not reuse the night title's persistent init script.
{
 const crewPage=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const crewErrors=[];
 crewPage.on('pageerror',e=>crewErrors.push(e.message));
 try{
  const externalThree=[];crewPage.on('request',r=>{if(/cdn\.jsdelivr\.net|unpkg\.com/.test(r.url()))externalThree.push(r.url());});
  await crewPage.route('https://cdn.jsdelivr.net/**',route=>route.abort());
  await crewPage.route('https://unpkg.com/**',route=>route.abort());
  let vendorAttempts=0;await crewPage.route('**/vendor/three-r170.module.min.js?*',route=>{vendorAttempts++;return vendorAttempts===1?route.abort():route.continue();});
  // Delay native Title: the old engineering scene must remain covered until the real first frame.
  let releaseTitle;const titleGate=new Promise(resolve=>releaseTitle=resolve);
  await crewPage.route('**/src/three_t1_exterior.js?*',async route=>{await titleGate;await route.continue();});
  const ld=newCB3Trial(15740);ld.onboarding.enabled=false;ld.phase='forecast';ld.day=2;ld.dining.tableCount=4;
  Object.assign(ld.crew.helper,{hired:true,onDuty:true,ldId:'otter',station:0});
  Object.assign(ld.crew.waiter,{hired:true,onDuty:true,ldId:'rabbit'});
  await crewPage.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),ld);
  await crewPage.goto(url+'?render=3d&cb3=1',{waitUntil:'domcontentloaded'});
  try{
   await crewPage.waitForFunction(()=>document.querySelector('.t1-screen[data-mode=title]'),null,{timeout:15000});
   assert.equal(await crewPage.locator('#oddpot-boot').isVisible(),true,'Loading stays until first frame');
   assert.equal(await crewPage.locator('.t1-screen[data-art21-fallback]').count(),0,'no static Title during delay');
   assert.equal(await crewPage.locator('.t1-world > svg').first().isVisible(),false,'old Title is hidden');
   assert.equal(await crewPage.locator('#app').getAttribute('inert'),'');
   await crewPage.locator('#art21-keyart').evaluate(img=>img.decode());
   // Real portrait viewport sizes, including reduced Safari toolbar height.
   for(const [width,height] of [[320,568],[375,667],[390,690],[390,844],[430,740],[430,932]]){
    await crewPage.setViewportSize({width,height});
    const geometry=await crewPage.evaluate(()=>{
     const stage=document.querySelector('.art21-boot-stage'),art=document.getElementById('art21-keyart'),logo=document.getElementById('art21-boot-logo'),info=document.querySelector('.art21-boot-info');
     const a=art.getBoundingClientRect(),s=stage.getBoundingClientRect(),l=logo.getBoundingClientRect(),i=info.getBoundingClientRect(),style=getComputedStyle(art);
     return {top:a.top-s.top,left:a.left-s.left,width:a.width,stageWidth:s.width,height:a.height,stageHeight:s.height,logoTop:l.top-s.top,logoBottom:l.bottom-s.top,infoTop:i.top-s.top,infoBottom:i.bottom-s.top,mask:style.maskImage||style.webkitMaskImage,ratio:art.naturalWidth/art.naturalHeight};
    });
    assert.ok(Math.abs(geometry.top)<=1&&Math.abs(geometry.left)<=1,'keyart begins at the actual stage top and left');
    assert.ok(Math.abs(geometry.width-geometry.stageWidth)<=1&&Math.abs(geometry.width/geometry.height-geometry.ratio)<.005,'full keyart without cropping or stretching');
    assert.ok(geometry.height<=geometry.stageHeight+1&&geometry.logoTop>=0&&geometry.logoBottom<geometry.height,'logo stays inside the original artwork');
    assert.ok(geometry.infoTop>geometry.logoBottom&&geometry.infoBottom<=geometry.stageHeight+1,'loading controls remain within viewport');
    assert.match(geometry.mask,/linear-gradient\(.*(?:transparent|rgba\(\s*0,\s*0,\s*0,\s*0\s*\))\s+100%\)$/,'only the lower artwork edge is feathered');
    await crewPage.screenshot({path:out+'/art21-loading-fit-'+width+'x'+height+'.png'});
   }
   await crewPage.setViewportSize({width:390,height:844});
   await crewPage.screenshot({path:out+'/art21-loading.png'});
  }finally{releaseTitle();}
  await crewPage.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});
  assert.equal(await crewPage.locator('#oddpot-boot').isVisible(),false);
  assert.equal(await crewPage.evaluate(()=>globalThis.__oddpotBuild.titleMode),'3d');
  assert.ok(vendorAttempts>=2,'same-origin Three retries a failed request');assert.deepEqual(externalThree,[],'no CDN requests');
  await crewPage.reload({waitUntil:'domcontentloaded'});await crewPage.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});assert.equal(await crewPage.evaluate(()=>globalThis.__oddpotBuild.titleMode),'3d');assert.equal(await crewPage.locator('[data-art21-fallback]').count(),0);assert.deepEqual(externalThree,[]);
  await crewPage.waitForFunction(()=>document.querySelector('.t1-world')?.dataset.ldWeather==='rain'&&document.querySelector('.t1-world')?.dataset.t1Renderer==='3d',null,{timeout:25000});
  assert.equal(await crewPage.locator('.ld02b-title-weather').count(),0,'fallback weather canvas removed after real native takeover');
  const sample=await crewPage.locator('canvas[data-oddpot-title="3d"]').getAttribute('data-ld-rain-sample');assert.ok(sample,'native rain geometry exists');
  await crewPage.waitForFunction(before=>{const c=document.querySelector('canvas[data-oddpot-title="3d"]');return c?.dataset.ldRainSample&&c.dataset.ldRainSample!==before;},sample,{timeout:10000});
  await crewPage.waitForFunction(()=>Number(document.querySelector('canvas[data-oddpot-title="3d"]')?.dataset.ldSplashCount)>0,null,{timeout:10000});
  await crewPage.screenshot({path:out+'/ld02d-rain-title.png'});
  await crewPage.locator('[data-t1="continue"]').click();
  await crewPage.locator('.stage.forecast').waitFor({timeout:20000});
  await crewPage.waitForFunction(()=>[...document.querySelectorAll('canvas[data-ld-crew]')].some(c=>c.dataset.ldCrew.includes('rabbit')&&c.dataset.ldCrew.includes('otter')&&c.dataset.tableCount==='4'),null,{timeout:25000});
  await crewPage.waitForFunction(()=>[...document.querySelectorAll('canvas[data-ld-weather]')].some(c=>c.dataset.ldWeather==='rain'&&c.dataset.ldWeatherFx==='rain-porch'&&c.dataset.ldFrontage==='cutaway-door'),null,{timeout:15000});
  assert.equal(await crewPage.locator('canvas[data-ld-night-fill]').getAttribute('data-ld-night-fill'),'0','rain morning candle fill remains off');
  await crewPage.screenshot({path:out+'/ld02-rain-four-table.png'});
  await crewPage.locator('[data-act="ui2-forecast"]').click();
  await crewPage.locator('.ld-weather-note[data-ld-weather="rain"]').waitFor({timeout:10000});
  await crewPage.locator('.sheet-close[data-act="close-sheet"]').click();
  console.log('LD02 real rainy porch and matching weather forecast verified');
  await crewPage.screenshot({path:out+'/ld01c-four-table-partners.png'});
  // Observe the production canvas, not just the schedule helper.
  const readHero=()=>[...document.querySelectorAll('canvas[data-ld-home-positions]')].flatMap(c=>JSON.parse(c.dataset.ldHomePositions||'[]')).find(a=>a[0]==='chef');
  const startHero=await crewPage.evaluate(readHero);assert.ok(startHero);
  await crewPage.waitForFunction(start=>{const a=[...document.querySelectorAll('canvas[data-ld-home-positions]')].flatMap(c=>JSON.parse(c.dataset.ldHomePositions||'[]')).find(x=>x[0]==='chef');return a&&a[3]&&Math.hypot(a[1]-start[1],a[2]-start[2])>.06;},startHero,{timeout:30000});
  await crewPage.screenshot({path:out+'/ld01c-hero-walk.png'});
  await crewPage.waitForFunction(()=>[...document.querySelectorAll('canvas[data-ld-home-positions]')].some(c=>JSON.parse(c.dataset.ldHomePositions||'[]').some(a=>a[0]==='chef'&&!a[3])&&/chef:(inspect|chat|rest|wipe)/.test(c.dataset.ldActivities)),null,{timeout:30000});
  await crewPage.screenshot({path:out+'/ld01c-hero-task.png'});
  console.log('LD01C live four-table canvas observed real hero movement then task dwell');
  assert.deepEqual(crewErrors,[]);
 }catch(e){console.log('LD01A2 fixture diagnostics',await crewPage.locator('canvas').evaluateAll(cs=>cs.map(c=>({...c.dataset}))),await crewPage.locator('main').innerText().catch(()=>''),crewErrors);throw e;}finally{await crewPage.close();}
}
} // webgl:delayed-start-retry-weather-entry:end
if (runWebgl('diner')) { // webgl:daily-mailbox:start
// LD03B: actual engine-generated previous day, then real browser panels and persisted report.
{
 const s=newCB3Trial(15741);s.onboarding.enabled=false;s.dining.tableCount=4;for(const k of Object.keys(s.inventory))s.inventory[k]=100;
 const night=()=>{s.phase='service';assert.ok(createService(s));setServicePaused(s,false);for(let i=0;i<160&&!s.service.done;i++){if(s.service.breakAt)resumeBreak(s);tick(s,1);}assert.ok(s.service.done);return closeService(s);};
 night();s.phase='upgrade';assert.ok(advanceDay(s));const request=serviceDayPlan(s).dailyRequest;assert.ok(request);
 const snapshots=[['forecast',structuredClone(s)],['menu',{...structuredClone(s),phase:'menu'}],['prep',{...structuredClone(s),phase:'prep'}]];
 const r=night();assert.equal(r.dailyRequest.status,'fulfilled');assert.deepEqual(r.dailyRequest.gift,{ingredientId:'mushroom',count:2});snapshots.push(['report',structuredClone(s)]);
 for(const [phase,state] of snapshots)for(const width of (phase==='report'?[320,375,390]:[390])){
  const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(x=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x)),state);
   await page.goto(url+'?cb3=1'+(phase==='forecast'?'&render=3d':''),{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});await page.locator('[data-t1="continue"]').click();
   await page.locator('.stage.'+phase).waitFor({timeout:20000});
   if(phase==='forecast'){
    // This genuine day-2 fixture also schedules Ami's NF04D regular visit.
    // Finish the real arrival/dialogue before the independent mailbox interaction;
    // otherwise the automatically opened dialogue races the mailbox pointer click.
    assert.equal(ldLifeOffer(state)?.id,'regular_visit');
    const visit=page.locator('[data-sheet-kind="ld-life"] [data-ld-life-offer="regular_visit"]');
    await visit.waitFor({state:'visible',timeout:25000});
    for(let i=0;i<12&&await visit.isVisible();i++)await visit.locator('button[data-act="nf-next"]').click();
    await visit.waitFor({state:'hidden',timeout:10000});
    const afterVisit=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));
    assert.equal(afterVisit.nfVisit?.stage==='leave'||afterVisit.ledger?.some(x=>x.id==='ld04-life-1-2'),true,'real visitor settled before mailbox');
    const mailbox=page.locator('[data-act="ld-mailbox"]');assert.equal(await mailbox.getAttribute('data-ld-mail-unread'),'1');assert.equal(await mailbox.locator('.ld-mailbox-envelope').count(),1);await page.waitForFunction(()=>!!document.querySelector('canvas[data-ld-mailbox="1"][data-ld-mailbox-unread="1"]'),null,{timeout:25000});await page.screenshot({path:out+'/ld04d-mailbox-unread.png'});await mailbox.click();assert.equal(await mailbox.getAttribute('data-ld-mail-unread'),'0');assert.equal(await mailbox.locator('.ld-mailbox-envelope').count(),0);await page.waitForFunction(()=>document.querySelector('canvas[data-ld-mailbox="1"][data-ld-mailbox-halo="1"]'),null,{timeout:10000});const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.equal(saved.ldReadLetterId,request.id);}
   if(phase==='menu')await page.locator('.ui2-room-dock [data-act="ui2-menu"]').click();
   if(phase==='prep')await page.locator('.ui2-room-dock [data-act="ui2-prep"]').click();
   const letter=page.locator(phase==='report'?'[data-ld-request-result="fulfilled"]':'[data-ld-request="'+request.id+'"]');
   await letter.waitFor({timeout:10000});assert.match(await letter.innerText(),new RegExp(request.name));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   if(phase==='report'){const gift=letter.locator('[data-ld-gift="mushroom"]');await gift.waitFor();assert.match(await gift.innerText(),/×2/);}else {
    assert.equal(request.storyStage,1);
    assert.equal(await letter.getAttribute('data-story-stage'),'1');
    assert.doesNotMatch(await letter.innerText(),/故事 1\/2|满意达到|达标/);
    if(phase==='forecast')assert.ok((await letter.innerText()).includes(request.letter));
   }
   await page.screenshot({path:out+'/ld03b-'+phase+'-'+width+'.png'});assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 console.log('LD04D actual two-day mailbox, menu/prep summaries, and gift visible at 320/375/390');
}
} // webgl:daily-mailbox:end
if (runWebgl('field')) { // webgl:departure-weather:start
// LD04D: actual weather geometry on the real departure renderer, no fourth row,
 // three real equipment targets including GRILL on mobile short and tall screens.
{
 for(const [width,height,day,expected] of [[320,568,2,'mist'],[375,667,3,'breeze'],[390,844,5,'rain'],[390,844,1,'clear']]){
  const state=newCB3Trial(15741);state.onboarding.enabled=false;state.cycle=Math.floor((day-1)/3)+1;state.day=(day-1)%3+1;state.phase='field';state.kitchen.grillOwned=true;if(day>=5)state.kitchen.mastery={WOK:2,POT:2,GRILL:2};state.crew.helper.hired=true;state.crew.helper.ldId='raccoon';state.nfStory={version:1,completed:['hearth.day1.opening','hearth.crew.raccoon','hearth.crew.raccoon.travel','hearth.crew.boar.travel'],active:null,boarJoined:true};
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),state);
   await page.goto(url+'?cb3=1&render=3d&title=skip',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});
   const map=page.locator('.z2c2-map'),art=page.locator('canvas[data-oddpot-departure="landscape"]'),tools=art;
   await page.waitForFunction(w=>{const c=document.querySelector('canvas[data-oddpot-departure="landscape"]');return c?.dataset.ldWeather===w&&c.dataset.ldWeatherFx===w&&Number(c.dataset.frames)>0&&(w==='clear'?c.dataset.ldWeatherParticles==='0':Number(c.dataset.ldWeatherParticles)>0);},expected,{timeout:25000});
   assert.equal(await map.getAttribute('data-ld-departure-weather'),expected);
   assert.equal(await page.locator('.z2ed3-departure > .ld-weather-note').count(),0);
   assert.equal(await page.locator('[data-act="nf04d2-weapon"]').count(),1);assert.equal(await tools.getAttribute('data-models'),'3');
   assert.equal(await page.locator('canvas[data-oddpot-departure="equipment"]').count(),0);
   const rack=page.locator('.nf04d4-loadout');
   const bounds=await rack.evaluate(el=>{const r=el.getBoundingClientRect();return [...el.querySelectorAll('[data-act="nf04d2-weapon"]')].map(b=>{const q=b.getBoundingClientRect();return [q.top>=r.top,q.bottom<=r.bottom+1,q.height>=44,q.left>=r.left,q.right<=r.right+1]})});
   assert.ok(bounds.every(a=>a.every(Boolean)),JSON.stringify(bounds));
   if(expected==='rain'){const sample=await art.getAttribute('data-ld-rain-sample');await page.waitForFunction(x=>{const c=document.querySelector('canvas[data-oddpot-departure="landscape"]');return c?.dataset.ldRainSample&&c.dataset.ldRainSample!==x&&Number(c.dataset.ldSplashCount)>0;},sample,{timeout:12000});}
   const motion=JSON.parse(await art.getAttribute('data-nf04d6-motion'));
   assert.equal(motion.length,3);
   await page.waitForFunction(before=>{const c=document.querySelector('canvas[data-oddpot-departure="landscape"]');const m=JSON.parse(c?.dataset.nf04d6Motion||'[]');return m.length===3&&Math.abs(m[0]-before[0])>.002&&Math.abs(m[2]-before[2])>.02;},motion,{timeout:15000});
   const facing=JSON.parse(await art.getAttribute('data-nf04d6-facing'));assert.ok(Math.abs(facing[0]-Math.PI)>.35);
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.waitForFunction(()=>{const c=document.querySelector('canvas[data-oddpot-departure="landscape"]');const m=JSON.parse(c?.dataset.nf04d6Motion||'[]');return m.length===3&&m[0]===0&&m[1]===0;},null,{timeout:10000});
   await page.emulateMedia({reducedMotion:'no-preference'});
   await page.locator('button[data-region="spring"]').click();
   await page.waitForFunction(w=>{const c=document.querySelector('canvas[data-oddpot-departure="landscape"]');return c?.dataset.region==='spring'&&c.dataset.ldWeather===w;},expected,{timeout:15000});
   await page.locator('[data-act="nf04d2-weapon"]').click();assert.equal(await page.locator('[data-act^="nf04d2-pick:"]').count(),3);await page.locator('[data-act="nf04d2-pick:GRILL"]').click();await page.locator('[data-act="nf04d2-confirm"]').click();
   await page.waitForFunction(()=>document.querySelector('canvas[data-oddpot-departure="landscape"]')?.dataset.selected==='GRILL',null,{timeout:15000});
   assert.equal(await tools.getAttribute('data-models'),'3');
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.waitForTimeout(150);
   await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas[data-oddpot-departure="landscape"]')?.dataset.nf04d5Idle||'[]').every(p=>p.every(v=>v===0))&&!!document.querySelector('canvas[data-oddpot-departure="landscape"]')?.dataset.nf04d5Idle);
   const initialProjection=await tools.getAttribute('data-nf04d4-projection');
   const initialAnchors=JSON.parse(await tools.getAttribute('data-nf04d4-anchors'));
   for(const type of (day===5?Array.from({length:20},(_,i)=>['WOK','POT','GRILL'][i%3]):['WOK','POT','GRILL'])){
    await page.locator('[data-act="nf04d2-weapon"]').click();
    await page.locator('[data-act="nf04d2-pick:'+type+'"]').click();
    await page.locator('[data-act="nf04d2-confirm"]').click();
    await page.waitForFunction(v=>document.querySelector('canvas[data-oddpot-departure="landscape"]')?.dataset.selected===v,type);
    assert.equal(await tools.getAttribute('data-nf04d4-projection'),initialProjection);
    const anchors=JSON.parse(await tools.getAttribute('data-nf04d4-anchors'));
    for(let i=0;i<anchors.length;i++)assert.ok(Math.hypot(anchors[i][0]-initialAnchors[i][0],anchors[i][1]-initialAnchors[i][1])<=1,JSON.stringify({type,anchors,initialAnchors}));
   }
   await page.emulateMedia({reducedMotion:'no-preference'});
   for(const id of ['raccoon','boar','solo']){
    await page.locator('[data-act="nf04d2-party"]').click();await page.locator('[data-act="nf04d2-pick:'+id+'"]').click();await page.locator('[data-act="nf04d2-confirm"]').click();
    await page.waitForFunction(v=>{const c=document.querySelector('canvas[data-oddpot-departure="landscape"]');return c?.dataset.companion===v&&c.dataset.partyActors===(v?'2':'1')&&Number(c.dataset.drawCalls)>20;},id==='solo'?'':id,{timeout:15000});
    const positions=JSON.parse(await tools.getAttribute('data-nf04d4-actors'));assert.equal(positions.length,id==='solo'?1:2);assert.ok(positions.every(p=>p.every(Number.isFinite)&&Math.abs(p[0])<=1&&Math.abs(p[1])<=1),JSON.stringify(positions));assert.equal(await tools.getAttribute('data-nf04d4-projection'),initialProjection);
    if(id==='boar')assert.ok(Number(await tools.getAttribute('data-companion-grip-error'))<.001);
    // Require steady formation, clearance and independently changing real idle transforms.
    await page.waitForFunction(v=>{const c=document.querySelector('canvas[data-oddpot-departure="landscape"]');const d=JSON.parse(c?.dataset.nf04d5Clearance||'{}');return d.enemy>=2.5&&(v==='solo'?d.party===null:d.party>=1.30&&d.party<1.65);},id,{timeout:15000});
    const idle=JSON.parse(await tools.getAttribute('data-nf04d5-idle'));
    assert.equal(idle.length,id==='solo'?1:2);
    await page.waitForFunction(before=>{const c=document.querySelector('canvas[data-oddpot-departure="landscape"]');const current=JSON.parse(c?.dataset.nf04d5Idle||'[]');return current.length===before.length&&current.every((p,i)=>Math.abs(p[1]-before[i][1])>.015);},idle,{timeout:10000});
    await page.screenshot({path:out+'/nf04d4-party-'+id+'-'+width+'.png'});
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.screenshot({path:out+'/ld04d-equipment-'+expected+'-'+width+'.png'});
   await map.scrollIntoViewIfNeeded();await page.screenshot({path:out+'/ld04d-map-'+expected+'-'+width+'.png'});
   assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 console.log('LD04D actual departure weather clear/rain/mist/breeze and short-screen GRILL targets');
}
} // webgl:departure-weather:end
if (runWebgl('diner')) { // webgl:noticeboard-events-developer:start
// LD04G real porch props and shared full-room rectangle.
{
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  const s=newCB3Trial(20261009);s.onboarding.enabled=false;s.phase='forecast';
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(x=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x)),s);
   await page.goto(url+'?cb3=1&render=3d&title=skip',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.querySelector('canvas[data-ld-mailbox="1"][data-ld-mailbox-halo="1"]'),null,{timeout:25000});
   assert.equal(await page.locator('.stage .ui2-spot').count(),0);
   assert.equal(await page.locator('.ui2-hint').count(),0);
   assert.equal(await page.locator('.r45-wallet small').count(),0);
   assert.equal(await page.locator('[data-act="ui2-depart"]').count(),1);
   assert.equal(await page.locator('.ld-noticeboard-object[data-act="ui2-forecast"][data-ld-notice-unread="1"]').count(),1);assert.ok(await page.locator('.ld-noticeboard-title').isVisible());
   assert.equal(await page.locator('[data-ld-life-chip]').count(),0);assert.equal(await page.locator('.ld-morning-tasks').count(),0);assert.equal(await page.locator('canvas[data-ld-noticeboard="1"][data-ld-noticeboard-halo="1"]').count(),1);
   assert.equal(await page.locator('.ld-mailbox-envelope').count(),0);
   const geometry=await page.evaluate(()=>{const stage=document.querySelector('.stage'),host=stage.querySelector('.ui2-room-host'),layer=stage.querySelector('.ui2-room-mode'),mail=stage.querySelector('[data-act="ld-mailbox"]'),canvas=stage.querySelector('canvas[data-ld-mailbox="1"]'),rail=document.querySelector('.dock'),board=stage.querySelector('.ld-noticeboard-object'),header=document.querySelector('.r45-hud'),r=e=>e.getBoundingClientRect(),m=r(mail),c=r(canvas),p=JSON.parse(canvas.dataset.ldMailboxProjection);return {same:r(host).top===r(layer).top&&r(host).height===r(layer).height,free:r(host).bottom<=r(rail).top+2&&r(host).top>=r(header).bottom-2,mail:m.width>=44&&m.height>=44&&m.top>=c.top&&m.bottom<=c.bottom,projection:Math.abs(m.left+m.width/2-c.left-p[0])<2&&Math.abs(m.top+m.height/2-c.top-p[1])<2,board:r(board).width>=44&&r(board).height>=44&&r(board).right<=m.left&&r(board).top>=c.top&&r(board).bottom<=c.bottom&&Math.abs(r(board).left+r(board).width/2-c.left-JSON.parse(canvas.dataset.ldNoticeboardProjection)[0])<2&&Math.abs(r(board).top+r(board).height/2-c.top-JSON.parse(canvas.dataset.ldNoticeboardProjection)[1])<2}});
   assert.ok(Object.values(geometry).every(Boolean),JSON.stringify(geometry));
   if(width===390)await page.waitForFunction(()=>!!document.querySelector('canvas[data-ld-morning-thought]')?.dataset.ldMorningThought,null,{timeout:40000});
   await page.screenshot({path:out+'/ld04f-morning-'+width+'.png'});
   await page.locator('.ld-noticeboard-object[data-act="ui2-forecast"]').click();assert.ok(await page.locator('.sheet .ui2-summary').isVisible());await page.keyboard.press('Escape');assert.equal(await page.locator('.ld-noticeboard-object[data-ld-notice-unread="0"]').count(),1);assert.equal(await page.locator('.ld-noticeboard-primary').count(),0);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')).ldNoticeboardReadDay),'1:1');
   await page.locator('[data-act="ld-mailbox"]').click();assert.match(await page.locator('.sheet').innerText(),/今天没有新来信/);await page.keyboard.press('Escape');
   const frame=await page.locator('.ui2-room-host').boundingBox(),half=await page.locator('canvas[data-camera-half]').getAttribute('data-camera-half');assert.ok(10.45/(2*Number(half)*frame.width/frame.height)>=.89,'room projection should retain nearly full mobile width');
    await page.locator('[data-act="ui2-depart"]').click();assert.ok(await page.locator('.stage.field').isVisible());
    for(const phase of ['menu','prep']){const other=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});try{other.on('pageerror',e=>errors.push(e.message));await other.addInitScript(x=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x)),{...s,phase});await other.goto(url+'?cb3=1&render=3d&title=skip',{waitUntil:'domcontentloaded'});await other.waitForFunction(()=>document.querySelector('canvas[data-view="restaurant"][data-camera-half]'),null,{timeout:25000});assert.deepEqual(await other.locator('.ui2-room-host').boundingBox(),frame);assert.equal(await other.locator('canvas[data-camera-half]').getAttribute('data-camera-half'),half);if(phase==='menu')assert.equal(await other.locator('.ui2-hint').count(),0);await other.screenshot({path:out+'/ld04g-'+phase+'-'+width+'.png'});}finally{await other.close();}}
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 console.log('LD04G real 3D projected noticeboard and mailbox, thought, single departure, equal room framing at 320/375/390');
}
// NF09: use a saved post-rescue menu, resize while the room is active, then enter prep.
{
 const s=newCB3Trial(42);s.onboarding.enabled=false;s.cycle=2;s.day=2;s.phase='menu';s.chapterProgress.stars=1;s.dining.tableCount=3;
 s.nfStory={version:1,completed:['hearth.day1.opening','hearth.crew.raccoon','hearth.crew.rabbit','hearth.crew.boar.rumor','hearth.crew.boar.distress','hearth.crew.boar.join'],active:null,boarRescued:true,boarJoined:true,boarJoinDay:5,mapGate:true,wanwei:true};
 s.crew.helper.hired=true;s.crew.helper.onDuty=true;s.crew.waiter.hired=true;s.crew.waiter.onDuty=true;
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.addInitScript(x=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x)),s);
  await page.goto(url+'?cb3=1&render=3d&title=skip',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('canvas[data-ld-activities]')?.dataset.ldActivities.includes('boarResident:'),null,{timeout:25000});
  const assertDock=async()=>{await page.waitForFunction(()=>{const dock=document.querySelector('.dock');if(!dock)return false;const h=window.visualViewport?.height||innerHeight;return [...dock.querySelectorAll('button')].every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.top>=0&&r.bottom<=h+1&&r.left>=-1&&r.right<=innerWidth+1;});},null,{timeout:15000});};
  await assertDock();await page.setViewportSize({width:390,height:650});await assertDock();
  await page.screenshot({path:out+'/nf09-post-rescue-menu-390.png'});
  await page.locator('.dock [data-act="to-prep"]').click();await page.locator('.stage.prep').waitFor({timeout:15000});await assertDock();
  await page.setViewportSize({width:390,height:844});await assertDock();await page.screenshot({path:out+'/nf09-post-rescue-prep-390.png'});
  await page.locator('.ui2-room-dock [data-act="ui2-prep"]').click();
  const prepSheet=page.locator('.z2c13-sheet[data-sheet-kind="ui2-prep"]');await prepSheet.waitFor({state:'visible'});
  for(const [w,h] of [[320,568],[375,667],[390,844],[430,932]]){
   await page.setViewportSize({width:w,height:h});
   const colors=await prepSheet.evaluate(el=>{const color=s=>getComputedStyle(el.querySelector(s)).color;const body=el.querySelector('.sheet-body');return {pressure:color('.kitchen-pressure'),refit:color('.kitchen-refit'),divider:color('.prep-divider'),active:color('.kitchen-choice button.active small'),inactive:color('.kitchen-choice button:not(.active) small'),dishes:[...el.querySelectorAll('.prep-item')].map(b=>({disabled:b.disabled,ink:getComputedStyle(b.querySelector('b')).color})),scrollWidth:body.scrollWidth,width:body.clientWidth};});
   assert.ok(colors.pressure==='rgb(73, 51, 33)'&&colors.refit===colors.pressure&&colors.divider===colors.pressure&&colors.inactive===colors.pressure&&colors.dishes.every(d=>d.ink===(d.disabled?'rgb(89, 72, 49)':colors.pressure))&&colors.active==='rgb(255, 241, 210)'&&colors.scrollWidth<=colors.width+2,JSON.stringify(colors));
   await page.screenshot({path:out+'/art22a-prep-'+w+'.png'});
  }
  assert.deepEqual(errors,[]);
 }finally{await page.close();}
 console.log('NF09 saved post-rescue menu and prep, resident actor, resized viewport, fully visible dock');
}
// LD04E: reload the exact old market popup from the player's screenshot.
{
 const s=newCB3Trial(15741);s.onboarding.enabled=false;s.day=2;s.dining.tableCount=4;for(const k of Object.keys(s.inventory))s.inventory[k]=100;s.phase='service';
 assert.ok(createService(s,{walkable:true}));assert.ok(setServicePaused(s,false));
 const v=s.service;delete v.ldEventSchedule;delete v.ldEventHistory;v.time=20;v.breakAt=1;v.breakSeen=[20];v.eventPlan={1:SERVICE_EVENT_POOL[1].find(e=>e.id==='market')};v.events.push({t:20,type:'wave_break',wave:1});
 const page=await browser.newPage({viewport:{width:375,height:667},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.addInitScript(x=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x)),s);
  await page.goto(url+'?cb3=1&title=skip',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});
  await page.waitForFunction(()=>{const g=JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1'));return g?.service?.time>20&&g.service.breakAt===0&&Array.isArray(g.service.ldEventSchedule)&&g.service.ldEventSchedule.length===0;},null,{timeout:18000});
  assert.equal(await page.locator('.v075-event-card').count(),0);assert.equal(await page.getByText('矿工们被香味引了过来',{exact:true}).count(),0);
  assert.deepEqual(errors,[]);await page.screenshot({path:out+'/ld04e-old-market-migrated.png'});
 }finally{await page.close();}
 console.log('LD04E screenshot market popup retired on real browser reload; service continues from existing save');
}
// LD04: real contextual offer opens on its own in a live service and survives a reload.
{
 const s=newCB3Trial(15741);s.onboarding.enabled=false;s.day=2;s.dining.tableCount=4;for(const k of Object.keys(s.inventory))s.inventory[k]=100;s.phase='service';
 assert.ok(createService(s,{walkable:true}));assert.ok(setServicePaused(s,false));
 for(let i=0;i<100&&!s.service.breakAt&&!s.service.done;i++)tick(s,1);
 const offer=currentServiceEvent(s);assert.ok(offer&&s.service.ldEventActive);
 for(const width of [320,375,390]){
  const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(x=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x)),s);
   await page.goto(url+'?cb3=1',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});await page.locator('[data-t1="continue"]').click();
   const modal=page.locator('.v075-event-card');await modal.waitFor({timeout:20000});assert.match(await modal.innerText(),new RegExp(offer.title));assert.equal(await modal.locator('.v075-event-kicker').evaluate(el=>getComputedStyle(el).color),'rgb(255, 225, 160)');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   await page.screenshot({path:out+'/ld04-event-'+width+'.png'});await modal.locator('[data-choice="ld_skip"]').click();await modal.waitFor({state:'hidden'});assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 const n=newCB3Trial(15741);n.onboarding.enabled=false;n.day=2;n.dining.tableCount=4;for(const k of Object.keys(n.inventory))n.inventory[k]=100;n.phase='service';assert.ok(createService(n));setServicePaused(n,false);
 for(let i=0;i<160&&!n.service.done;i++){if(n.service.breakAt){const e=currentServiceEvent(n);if(e&&n.service.ldEventActive)assert.ok(chooseServiceEvent(n,e.choices[0].id));resumeBreak(n);}tick(n,1);}assert.ok(n.service.done);const report=closeService(n);assert.ok(report.ldEvents.length);
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});try{await page.addInitScript(x=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x)),n);await page.goto(url+'?cb3=1',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});await page.locator('[data-t1="continue"]').click();const log=page.locator('[data-ld-event-log]');await log.waitFor({timeout:20000});assert.match(await log.innerText(),new RegExp(report.ldEvents[0].title));
   const stats=page.locator('.z2ed1-result .report-stats');await stats.waitFor({state:'visible'});
   for(const [w,h] of [[320,568],[375,667],[390,844],[430,932]]){
    await page.setViewportSize({width:w,height:h});
    const geometry=await stats.evaluate(el=>{const r=el.getBoundingClientRect(),cells=[...el.children].map(e=>{const q=e.getBoundingClientRect();return {x:q.x,y:q.y,w:q.width,h:q.height,text:e.querySelector('b')?.textContent};});return {w:r.width,cells};});
    const [income,profit,served,sat]=geometry.cells;
    assert.ok(income&&profit&&served&&sat&&income.w>=geometry.w-2&&Math.abs(profit.y-served.y)<=1&&Math.abs(served.y-sat.y)<=1&&profit.x<served.x&&served.x<sat.x&&profit.y>income.y,JSON.stringify(geometry));
    assert.deepEqual(geometry.cells.map(c=>c.text),[String(report.revenue),(report.profit>0?'+':'')+report.profit,report.served+'/'+(report.totalOrders??7),String(report.sat)]);
    await page.screenshot({path:out+'/art22a-report-'+w+'.png'});
   }
  }finally{await page.close();}
 console.log('LD04 live contextual choice at 320/375/390 and actual closing chronicle');
}
// LD04BC real seeded offer in morning room, response, actual Cost and earned room models.
{
 let state,offer;
 for(let seed=1;seed<500&&!offer;seed++){const s=newCB3Trial(seed);s.onboarding.enabled=false;s.day=2;s.phase='forecast';s.guestRelationships.mushroom_ami={guestId:'mushroom_ami',segment:'family',name:'阿米',visits:1,happyMeals:1,lastMeal:{day:1,recipeId:'chicken_stew',sat:84}};const e=prepareLDLife(s);if(e?.id==='regular_visit'){state=s;offer=e;}}
 assert.ok(offer);
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.addInitScript(x=>{if(!localStorage.getItem('oddpot-cb3-trial-v1'))localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x));},state);await page.goto(url+'?cb3=1'+(width===390?'&render=3d':''),{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});await page.locator('[data-t1="continue"]').click();
   await page.locator('.ld-noticeboard-object[data-ld-notice-event="0"]').waitFor({timeout:20000});assert.equal(await page.locator('[data-ld-life-chip="regular_visit"]').count(),0);await page.locator('[data-nf-crew-actor="home-regular-visitor"]').waitFor({state:'visible',timeout:15000});if(width===390)await page.waitForFunction(()=>Array.from(document.querySelectorAll('canvas')).some(c=>c.dataset.nfVisitActor==='mushroom_ami'),null,{timeout:20000});const sheet=page.locator('[data-ld-life-offer="regular_visit"]');try{await sheet.waitFor({timeout:30000});}catch(error){console.error('NF04D auto-greeting diagnostics',width,await page.evaluate(()=>({hidden:document.hidden,stage:document.querySelector('#diner-canvas')?.dataset.nfVisitStage,elapsed:document.querySelector('#diner-canvas')?.dataset.nfVisitElapsed,saved:JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')||'{}').nfVisit,overlays:[...document.querySelectorAll('.sheet')].map(x=>x.innerText.slice(0,100))})));throw error;}await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();assert.match(await sheet.innerText(),/阿米/);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:out+'/ld04bc-life-'+width+'.png'});
   if(width===390){
    const samples=await page.evaluate(async()=>{
     const renderer=globalThis.__oddpotY2Renderer,original=renderer.draw;
     let calls=0;renderer.draw=function(...args){calls++;return original.apply(this,args);};
     const frames=async n=>{for(let i=0;i<n;i++)await new Promise(resolve=>requestAnimationFrame(resolve));};
     try{await frames(3);calls=0;await frames(12);return {calls,active:document.documentElement.dataset.oddpot3d};}
     finally{renderer.draw=original;}
    });
    assert.equal(samples.active,'active');assert.equal(samples.calls,0,'NF10A stable 3D dialogue must not redraw its backdrop');
   }

   assert.equal(await sheet.getAttribute('data-nf-step'),'0');assert.equal(await page.locator('[data-act="ld-life-accept"]').count(),0);assert.equal(await page.locator('.z2c13-sheet .sheet-close,[data-act="nf-skip"]').count(),0);await page.locator('.sheet-backdrop').click({position:{x:150,y:80}});assert.equal(await sheet.getAttribute('data-nf-step'),'0');const rect=await page.locator('.z2c13-sheet').boundingBox();assert.ok(rect.y>=height*.20&&rect.y+rect.height<=height&&rect.x>=0&&rect.x+rect.width<=width,'dialogue must leave the upper scene visible');if(width===320){await page.keyboard.press('Escape');assert.equal(await page.locator('[data-ld-life-offer]').count(),0);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')).nfDialogue),undefined);const tap=await page.locator('[data-nf-crew-actor="home-regular-visitor"]').evaluate(e=>{e.click();const d=document.querySelector('.nf-stage-dialogue'),p=d.querySelector('.nf-passage');const before={step:d.dataset.nfStep,revealed:d.dataset.nfRevealed,cast:d.querySelectorAll('.nf-portrait').length};p.click();return {before,after:{step:d.dataset.nfStep,revealed:d.dataset.nfRevealed,cast:d.querySelectorAll('.nf-portrait').length}};});assert.deepEqual(tap,{before:{step:'0',revealed:'0',cast:0},after:{step:'0',revealed:'1',cast:0}});assert.equal(await sheet.getAttribute('data-nf-step'),'0');}await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await page.locator('.nf-passage').click();assert.equal(await sheet.getAttribute('data-nf-step'),'1');assert.match(await sheet.innerText(),/阿米/);assert.equal(await page.locator('img[data-nf-asset="ami"]').count(),1);const bust=await page.locator('.nf-portrait[data-nf-side="right"]').boundingBox(),panel=await page.locator('.nf-panel').boundingBox(),words=await page.locator('.nf-words').boundingBox();assert.ok(bust.y<panel.y-12&&bust.y+bust.height>=panel.y+12&&bust.y+bust.height<=words.y+12&&bust.y>=0,'right portrait overlaps opaque frame naturally without obscuring text');assert.equal(await page.locator('[data-nf-side="right"]').getAttribute('data-nf-active'),'1');await page.screenshot({path:out+'/nf01-bust-'+width+'.png'});assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')).inventory.mushroom),state.inventory.mushroom);
   if(width===390){await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});await page.locator('[data-t1="continue"]').click();await sheet.waitFor({timeout:20000});assert.equal(await sheet.getAttribute('data-nf-step'),'1');}
   await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await page.locator('.nf-passage').click();assert.equal(await sheet.getAttribute('data-nf-step'),'2');assert.equal(await page.locator('img[data-nf-asset="kett"]').count(),1);assert.equal(await page.locator('[data-nf-side="left"]').getAttribute('data-nf-active'),'1');assert.equal(await page.locator('[data-nf-side="right"]').getAttribute('data-nf-active'),'0');await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')).inventory.mushroom),state.inventory.mushroom);await page.screenshot({path:out+'/nf01-choice-'+width+'.png'});
   assert.equal(await page.locator('[data-act="ld-life-accept"],[data-act="ld-life-skip"]').count(),0);await page.locator('.nf-passage').click();await sheet.waitFor({state:'hidden'});const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.equal(saved.nfDialogue,undefined);assert.equal(saved.inventory.mushroom,state.inventory.mushroom+1);assert.ok(saved.ledger.some(x=>x.id===offer.key));assert.equal(saved.nfVisit.stage,'leave');if(width===390)await page.waitForFunction(()=>Array.from(document.querySelectorAll('canvas')).some(c=>c.dataset.nfVisitActor===''),null,{timeout:15000});assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 const s=newCB3Trial(42);s.onboarding.enabled=false;s.chapterProgress.stars=2;s.bossCleared={spore_king:true};s.guestRelationships.mushroom_ami={guestId:'mushroom_ami',segment:'family',name:'阿米',visits:2,happyMeals:2,wishStage:2};s.history=Array.from({length:5},()=>({served:6,revenue:20}));s.phase='menu';
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});try{await page.addInitScript(x=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x)),s);await page.goto(url+'?cb3=1&render=3d',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});await page.locator('[data-t1="continue"]').click();await page.waitForFunction(()=>Array.from(document.querySelectorAll('canvas')).some(c=>(c.dataset.ldGrowth||'').includes('star2')&&(c.dataset.ldGrowth||'').includes('flowers')),null,{timeout:25000});await page.screenshot({path:out+'/ld04bc-grown-room.png'});await page.locator('.ui2-room-dock [data-act="ui2-menu"]').click();await page.locator('.r3-capacity[data-limit="9"]').waitFor({timeout:15000});}finally{await page.close();}
 console.log('LD04BC actual mobile daily encounter, real stock, 3D growth and Cost9');
}
// DEVTOOLS01 actual console links and production UI, with normal saves untouched.
{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(url+'developer.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.documentElement.dataset.devReady==='1');assert.equal(await page.locator('[data-dev-case]').count(),39);assert.equal(await page.locator('[data-dev-case="story-emblem"]').count(),1);
  const normal=JSON.stringify(newCB3Trial(1337)),legacy=JSON.stringify({marker:'legacy-do-not-change'});await page.evaluate(([a,b])=>{localStorage.setItem('oddpot-cb3-trial-v1',a);localStorage.setItem('oddpot-prototype-v04',b)},[normal,legacy]);
  await page.locator('#dev-render').selectOption('2d');await page.locator('[data-dev-case="guest-family"]').click();await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});
  const sheet=page.locator('[data-ld-life-offer="regular_visit"]');await sheet.waitFor({timeout:15000});assert.equal(await sheet.getAttribute('data-nf-step'),'1');assert.equal(await page.locator('img[data-nf-asset="ami"]').count(),1);assert.equal(new URL(page.url()).searchParams.has('devReset'),false);assert.ok(await page.locator('#oddpot-dev-return').isVisible());
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-devtools-v1')));await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await page.locator('.nf-passage').click();assert.equal(await sheet.getAttribute('data-nf-step'),'2');await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');await sheet.waitFor();assert.equal(await sheet.getAttribute('data-nf-step'),'2');
  await page.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();assert.equal(await page.locator('[data-act="ld-life-accept"],[data-act="ld-life-skip"]').count(),0);await page.locator('.nf-passage').click();await sheet.waitFor({state:'hidden'});const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-devtools-v1')));assert.equal(after.inventory.mushroom,before.inventory.mushroom+1);assert.equal(after.ledger.filter(x=>x.type==='ld_life').length,1);
  await page.locator('#oddpot-dev-return').click();await page.waitForFunction(()=>document.documentElement.dataset.devReady==='1');await page.locator('#dev-render').selectOption('2d');await page.locator('[data-dev-case="guest-family"]').click();await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');await sheet.waitFor();assert.equal(await sheet.getAttribute('data-nf-step'),'1');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-devtools-v1')).inventory.mushroom),before.inventory.mushroom);
  await page.locator('#oddpot-dev-return').click();await page.waitForFunction(()=>document.documentElement.dataset.devReady==='1');await page.locator('#dev-render').selectOption('2d');await page.locator('[data-dev-case="visit-family"]').click();await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');await page.locator('[data-nf-crew-actor="home-regular-visitor"]').waitFor({state:'visible',timeout:15000});await sheet.waitFor({timeout:30000});assert.equal(await sheet.getAttribute('data-nf-step'),'0');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-devtools-v1')).inventory.mushroom),before.inventory.mushroom);await page.screenshot({path:out+'/nf04d1-visit-arrival.png'});
  await page.locator('#oddpot-dev-return').click();await page.waitForFunction(()=>document.documentElement.dataset.devReady==='1');await page.locator('#dev-day').fill('10');await page.locator('#dev-stars').selectOption('2');await page.locator('#dev-weather').selectOption('rain');await page.locator('[data-dev-case="scene-forecast"]').click();await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready');await page.locator('.stage.forecast').waitFor();
  const configured=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-devtools-v1')));assert.equal(configured.day,1);assert.equal(configured.cycle,4);assert.equal(configured.chapterProgress.stars,2);assert.equal(configured.ldWeatherView,'rain');
  await page.waitForFunction(()=>document.querySelector('canvas[data-ld-weather="rain"]')||Array.from(document.querySelectorAll('canvas')).some(c=>c.dataset.ldWeatherFx==='rain'),null,{timeout:25000});
  assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('oddpot-cb3-trial-v1'),localStorage.getItem('oddpot-prototype-v04')]),[normal,legacy]);assert.deepEqual(errors,[]);await page.screenshot({path:out+'/devtools-rain.png'});
  // NF05A actual WebGL visitor, distinct identity and no extra order/transaction.
  const wanwei=new URL('index.html',url);for(const [k,v] of Object.entries({render:'3d',cb3:'1',dev:'1',devCase:'story-appraiser',devReset:'1'}))wanwei.searchParams.set(k,v);
  await page.goto(wanwei.href,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('canvas')).some(c=>c.dataset.nfVisitActor==='hearth_appraiser'),null,{timeout:25000});
  await page.locator('[data-nf-story="hearth.appraiser.intro"]').waitFor({timeout:30000});const appraiserPortrait=page.locator('img[data-nf-portrait="appraiser"][data-nf-asset="hearth_appraiser"]');await appraiserPortrait.waitFor({state:'visible'});await page.waitForFunction(()=>{const img=document.querySelector('img[data-nf-portrait="appraiser"][data-nf-asset="hearth_appraiser"]');return img?.complete&&img.naturalWidth===768&&img.naturalHeight===1024;});assert.equal(await page.locator('svg[data-nf-portrait="appraiser"]').isVisible(),false);await page.screenshot({path:out+'/nf05a-appraiser-3d.png'});assert.deepEqual(errors,[]);

 }finally{await page.close();}
 console.log('DEVTOOLS01 console, direct NF, reload, real reward, fresh replay, day/star/weather and exact isolated saves');
}
} // webgl:noticeboard-events-developer:end
if (runWebgl('field')) { // webgl:companion-thrust:start
// NF04D1 actual long-fork renderer: both hands on the forward shaft through the hit pose.
{
 const s=newCB3Trial(17);s.onboarding.enabled=false;s.phase='field';s.nfStory={version:1,completed:['hearth.day1.opening'],boarJoined:true};s.kitchen.grillOwned=true;
 assert.ok(enterField(s,'safe','boar'));assert.ok(startActionField(s));const f=s.field,c=f.companion;f.obstacles=[];f.hazards=[];f.enemies=[{id:'nf04d1-target',kind:'chicken',x:c.x,y:c.y-1.35,hp:100,maxHp:100,cooldown:999,warning:0,phase:0}];f.attackCd=999;f.damageCd=999;c.cooldown=0;
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.addInitScript(x=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(x)),s);await page.goto(url+'?cb3=1&render=3d',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});await page.locator('[data-t1="continue"]').click();
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('canvas')).some(c=>c.dataset.nfCompanion==='boar'),null,{timeout:25000});
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('canvas')).some(c=>{const a=(c.dataset.nfBoarAxis||'').split(',').map(Number);return ['thrust','hold'].includes(c.dataset.nfBoarPhase)&&Number(c.dataset.nfBoarExtension)>.8&&Number(c.dataset.nfBoarGripError)<.0001&&a.length===3&&a.every(Number.isFinite);}),null,{timeout:25000,polling:'raf'});
  await page.screenshot({path:out+'/nf04d1-boar-thrust.png'});assert.deepEqual(errors,[]);
 }finally{await page.close();}
 console.log('NF04D1 real boar two-hand forward thrust and attached shaft');
}
} // webgl:companion-thrust:end
if (runWebgl('title')) { // webgl:icon-hero-ateliers:start
// Actual authored path parsing and canvas color coverage, independent of game save.
const atelier=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const artErrors=[];atelier.on('pageerror',e=>artErrors.push(e.message));await atelier.goto(url+'icon-atelier.html');await atelier.waitForFunction(()=>document.documentElement.dataset.artReady==='hearthcraft');
assert.equal(await atelier.locator('.sample').count(),31);assert.equal(await atelier.locator('svg[data-icon-art="hearthcraft"]').count(),93);
const artStats=await atelier.locator('.sample').evaluateAll(cards=>cards.map(c=>{const canvas=c.querySelector('canvas'),ctx=canvas.getContext('2d'),rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data,colors=new Set();let pixels=0;for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]>200){pixels++;colors.add(rgba.slice(i,i+3).join(','));}return {pixels,colors:colors.size,shapes:[...c.querySelectorAll('.s24 svg path')].filter(p=>p.getAttribute('fill')!=='none').length};}));
assert.ok(artStats.every(a=>a.pixels>35&&a.colors>=3&&a.shapes>=2),JSON.stringify(artStats));assert.deepEqual(artErrors,[]);await atelier.screenshot({path:out+'/z2a3-icon-atelier.png',fullPage:true});await atelier.close();
const heroPage=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const heroErrors=[];heroPage.on('pageerror',e=>heroErrors.push(e.message));
await heroPage.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
await heroPage.goto(url+'hero-atelier.html');await heroPage.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('Z2c9b · 静态'),null,{timeout:20000});
assert.equal(await heroPage.locator('#stage canvas').count(),1);
for(const [model,label] of [[0,'Z2c5'],[1,'Z2c6'],[2,'Z2c7'],[3,'Z2c9'],[4,'Z2c9b']]){await heroPage.locator('[data-model="'+model+'"]').click();await heroPage.waitForFunction(s=>document.querySelector('#status')?.textContent.startsWith(s+' ·'),label);await heroPage.screenshot({path:out+'/hero-atelier-'+label+'.png'});}
for(const angle of [0,90,180,45]){await heroPage.locator('[data-angle="'+angle+'"]').click();await heroPage.waitForFunction(a=>document.querySelector('#status')?.textContent.endsWith(a+'°'),angle);}
await heroPage.locator('#idle').click();await heroPage.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('Idle'));await heroPage.locator('#idle').click();
assert.deepEqual(heroErrors,[]);await heroPage.close();
} // webgl:icon-hero-ateliers:end
async function checkR43aCard(page){
 const q=await page.evaluate(()=>{const hero=document.querySelector('.r43-hero'),modal=hero.closest('.cb3-result-modal'),stage=modal.closest('.stage'),art=hero.querySelector('canvas'),ribbon=hero.querySelector('.cb3-card-ribbon'),cost=hero.querySelector('.cb3-cost'),button=modal.querySelector('[data-act="cb3-collect"]'),r=e=>{const a=e.getBoundingClientRect();return {x:a.x,y:a.y,w:a.width,h:a.height,bottom:a.bottom,right:a.right}},cs=e=>getComputedStyle(e);return {modal:r(modal),stage:r(stage),art:r(art),button:r(button),cardBorder:cs(hero).borderTopColor,ribbonBorder:cs(ribbon).borderTopColor,ribbonColor:cs(ribbon).color,cardBackground:cs(hero).backgroundImage,modalRadius:parseFloat(cs(modal).borderTopLeftRadius),cost:cost.textContent,costCount:hero.querySelectorAll('[aria-label^="Cost "]').length,rarity:art.dataset.platedRarity,buttonHit:button.contains(document.elementFromPoint(r(button).x+r(button).w/2,r(button).y+r(button).h/2))};});
 const colors=['','rgb(166, 166, 166)','rgb(103, 169, 103)','rgb(85, 154, 221)','rgb(172, 131, 219)','rgb(225, 164, 74)'];
 assert.ok(q.modal.w<q.stage.w-12&&q.modal.h<=q.stage.h-8&&q.modalRadius>=10,'compact modal '+JSON.stringify(q));
 assert.equal(q.cardBorder,colors[Number(q.rarity)]);assert.equal(q.ribbonBorder,q.cardBorder);assert.equal(q.ribbonColor,q.cardBorder);assert.match(q.cardBackground,/gradient/);assert.equal(q.cost,q.rarity);assert.equal(q.costCount,1);
 assert.ok(q.art.h>=115&&q.art.w>=200&&q.art.bottom<=q.button.y+1&&q.button.h>=44&&q.buttonHit,'dish and accessible collect '+JSON.stringify(q));
}
async function checkSceneArea(page,selector){
 const metrics=await page.locator(selector).evaluate(el=>{const c=el.getBoundingClientRect(),s=el.closest('.game-shell').getBoundingClientRect(),hud=el.closest('.game-shell').querySelector('.z2a-hud').getBoundingClientRect();return {ratio:c.width*c.height/(s.width*s.height),hud: hud.height,scroll:document.documentElement.scrollWidth>innerWidth};});
 console.log('Z2a scene metrics',selector,metrics);assert.ok(metrics.ratio>=.70,JSON.stringify(metrics));assert.equal(metrics.scroll,false);
 assert.equal(await page.locator('.z2a-live .day-strip').count(),0);assert.equal(await page.locator('.z2a-live .brand').count(),0);
}
async function checkThumb(page,world,pad){
 const pt=await page.locator(world).evaluate(el=>{const r=el.getBoundingClientRect();for(const y of [.68,.55,.75,.42])for(const x of [.28,.40,.18,.58]){const px=r.left+r.width*x,py=r.top+r.height*y,t=document.elementFromPoint(px,py);if(t&&el.contains(t)&&!t.closest('button,select,input,textarea,[data-seat],[data-station],.sheet,[role="dialog"]'))return {x:px,y:py};}return null;});
 assert.ok(pt,'usable gesture surface');
 assert.equal(await page.locator(world).evaluate(el=>getComputedStyle(el).userSelect),'none');
 assert.equal(await page.locator(world).evaluate(el=>el.dispatchEvent(new Event('selectstart',{bubbles:true,cancelable:true}))),false);
 const client=await page.context().newCDPSession(page);
 try{await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...pt,id:1}]});await wait(650);
  await page.waitForFunction(p=>document.querySelector(p)?.classList.contains('active'),pad,{timeout:4000});
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pt.x+32,y:pt.y+10,id:1}]});await wait(100);
  assert.equal(await page.evaluate(()=>getSelection()?.toString()||''),'');
 }finally{await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await client.detach();}
 await page.waitForFunction(p=>!document.querySelector(p)?.classList.contains('active'),pad,{timeout:4000});
}
if (['all','diner','cooking','journey','field','recovery'].includes(selectedWebglGroup)) {
for(const [width,height] of [[320,568],[375,667],[390,844]]){
 let page;const errors=[];
 async function load(s,gate=null){if(page)await page.close();page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log('browser',m.text());if(/Shader Error|VALIDATE_STATUS|GL_INVALID_OPERATION.*program/i.test(m.text()))errors.push(m.text());});
 await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
 if(gate)await page.route(/\/src\/three_y2_diner\.js\?v=cb3-art33-diner(?:&.*)?$/,async route=>{await gate;await route.continue();});
 await page.addInitScript(s=>localStorage.setItem('oddpot-prototype-v04',JSON.stringify(s)),s);await page.goto(url+'?render=3d',{waitUntil:'domcontentloaded'});}
if (runWebgl('diner')) { // webgl:legacy-service-growth-report:start
 // Growth preview must render actual geometry and update after a real purchase.
 const growth=newGame(15742);growth.onboarding.enabled=false;growth.phase='upgrade';growth.day=3;growth.reputation=2;growth.coins=500;
 await load(growth);const growth3d=page.locator('.ui2-room-host canvas[data-phase="upgrade"]');
 await page.waitForFunction(()=>document.documentElement.dataset.oddpot3d==='active'&&document.querySelector('.ui2-room-host canvas[data-phase="upgrade"]')?.dataset.tableCount==='2',null,{timeout:20000});
 assert.equal(await growth3d.count(),1);
 assert.equal(await growth3d.getAttribute('data-view'),'restaurant');assert.ok(Number(await growth3d.getAttribute('data-camera-half'))>=8.35);
 const g=await growth3d.boundingBox(),work=await page.locator('.z2ed1-growth-tools').boundingBox();assert.ok(g.height>100&&work.y>=g.y&&work.y+work.height<=g.y+g.height+1);
 await page.locator('[data-act="growth-offer:table"]').click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-prototype-v04')).coins),500);
 await page.locator('[data-act="growth-buy:expand-room"]').click();
 await page.waitForFunction(()=>document.querySelector('.ui2-room-host canvas[data-phase="upgrade"]')?.dataset.tableCount==='3',null,{timeout:10000});
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-prototype-v04')).dining.tableCount),3);
 assert.equal(await growth3d.getAttribute('data-view'),'restaurant');
 await page.screenshot({path:out+'/z2ed1-growth-'+width+'.png'});
 const s=newGame(15742);s.onboarding.enabled=false;s.phase='service';s.crew.helper.hired=true;s.dining.tableCount=width===320?2:width===375?3:4;assert.ok(createService(s,{walkable:true}));setServicePaused(s,false);for(let i=0;i<9;i++)tick(s,1);
 // Controlled test-only queue: force future guests to arrive while real seats remain occupied.
 const free=s.service.orders.filter(o=>o.tableId==null&&o.status==='waiting');for(const o of free)o.arrival=s.service.time;tick(s,1);const expectedQueue=s.service.orders.filter(o=>o.status==='waiting'&&o.arrival<=s.service.time).length;const ready=s.service.orders.find(o=>o.tableId!=null&&['queued','cooking','entering','ordering'].includes(o.status));assert.ok(ready,'fixture has a real seated order');Object.assign(ready,{status:'pickup',recipeId:ready.recipeId||'mushroom_stir',pickupAt:s.service.time});await load(s);
 await page.waitForFunction(()=>document.querySelector('canvas[data-phase="service"]')?.dataset.guestCount>0||document.documentElement.dataset.oddpot3d==='fallback',null,{timeout:20000}).catch(async e=>{await page.screenshot({path:out+'/diner-failure-'+width+'.png'});console.log('diagnostics',await page.locator('canvas').evaluateAll(cs=>cs.map(c=>({...c.dataset}))));throw e;});
 await page.screenshot({path:out+'/diner-'+width+'.png'});const canvas=page.locator('canvas[data-phase="service"]');const diagnostics=await canvas.evaluate(c=>({...c.dataset}));console.log('diner',width,JSON.stringify(diagnostics),'fixture',s.service.orders.map(o=>[o.id,o.status,o.tableId]));assert.ok(Number(diagnostics.visibleGuestCount)>0,'guest mesh projects into viewport');assert.ok(await page.locator('#v4d-service-guide').isVisible());assert.match(await page.locator('#v4d-guide-title').textContent(),/取餐/);assert.equal(Number(await canvas.getAttribute('data-table-count')),s.dining.tableCount);if(expectedQueue>0)assert.ok(Number(await canvas.getAttribute('data-queue-count'))>0,'real queue visible');if(width===320)assert.ok(expectedQueue>0,'two-table fixture has waiting guests');assert.equal(await canvas.getAttribute('data-phase'),'service');await checkSceneArea(page,'.diner-world');const composition=await page.locator('.diner-world').evaluate(e=>{const r=e.getBoundingClientRect(),s=e.closest('.stage').getBoundingClientRect(),b=document.querySelector('.r3-service-band').getBoundingClientRect(),k=document.querySelector('#diner-special').getBoundingClientRect();return {roomTop:r.top,stageTop:s.top,roomBottom:r.bottom,stageBottom:s.bottom,bandTop:b.top,bandBottom:b.bottom,skillBottom:k.bottom};});assert.ok(Math.abs(composition.roomTop-composition.stageTop)<=1&&Math.abs(composition.roomBottom-composition.stageBottom)<=1,'3D canvas retains full room frame');assert.ok(composition.skillBottom<=composition.bandTop&&composition.bandBottom<=composition.stageBottom+1,'edge HUD and skill separation');const wallet=page.locator('#v075-wallet');assert.ok(await wallet.isVisible());assert.equal(await wallet.locator('b').textContent(),String(await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-prototype-v04')).coins)));assert.ok(await page.locator('.v075-status').evaluate(el=>el.scrollWidth<=el.clientWidth+1));assert.equal(await canvas.getAttribute('data-ux'),'z2a3');assert.ok(await page.locator('.z2a-hud svg[data-icon-art="hearthcraft"]').count()>=5);assert.ok(await page.locator('.z2a-hud svg[data-game-icon]').evaluateAll(es=>es.every(e=>[...e.querySelectorAll('path')].some(p=>p.getAttribute('fill')!=='none'))));assert.ok(Number(await canvas.getAttribute('data-speech-count'))<=2);assert.ok(Number(await canvas.getAttribute('data-speech-area'))<=.06);if(expectedQueue>0)assert.match(await page.locator('#v075-served').textContent(),/等位/);assert.ok(Number(await canvas.getAttribute('data-world-text-labels'))<=3);if(width===375){await page.getByRole('button',{name:'营业账册'}).click();await page.locator('.z2a-order').first().waitFor();assert.ok(await page.getByText('客人订单',{exact:true}).isVisible());await page.locator('[data-act="close-sheet"]').last().click();await page.locator('canvas[data-phase="service"]').waitFor();}
 if(width===375){
   await checkThumb(page,'.diner-world','#diner-stick');
 // Force actual WebGL loss on the live renderer; recover in the SAME page.
  const token=await page.evaluate(()=>{window.__y6aPageToken='same-page';const c=document.querySelector('canvas[data-phase="service"]'),gl=c.getContext('webgl2'),ext=gl?.getExtension('WEBGL_lose_context');if(!ext)throw Error('WEBGL_lose_context unavailable');window.__y6aOldCanvas=c;ext.loseContext();return window.__y6aPageToken;});
  await page.waitForFunction(()=>{const c=document.querySelector('canvas[data-phase="service"]');return c&&c!==window.__y6aOldCanvas&&document.documentElement.dataset.oddpot3d==='active';},null,{timeout:20000});
  assert.equal(await page.evaluate(()=>window.__y6aPageToken),token);await page.screenshot({path:out+'/y6a-recovered-diner.png'});
 }
 const carry=structuredClone(s);const order=carry.service.orders.find(o=>o.id===ready.id);order.status='carried';carry.service.hero.carryOrderId=order.id;await load(carry);await page.waitForFunction(()=>document.querySelector('canvas[data-guide="serve"]'),null,{timeout:20000});assert.match(await page.locator('#v4d-guide-title').textContent(),new RegExp('送至 '+(order.tableId+1)+' 号桌'));await page.screenshot({path:out+'/serve-'+width+'.png'});
 // Controlled presentation fixture: six real customer segments and three
 // serving states, frozen service clock to make the screenshot deterministic.
 if(width===375){
  const feast=structuredClone(s);feast.dining.tableCount=3;const v=feast.service,types=['gardener','adventurer','family','regular','critic','stargazer'],recipes=['veg_stir','grill_beef','chicken_stew','mushroom_stir','woodland_pot','harvest_stir'];
  assert.ok(v.orders.length>=6);v.orders=v.orders.slice(0,6);for(let i=0;i<6;i++){const o=v.orders[i];Object.assign(o,{segment:types[i],recipeId:recipes[i],tableId:Math.floor(i/2),seatId:i%2,status:i===5?'review':'eating',landedAt:v.time-1.35,reviewAt:v.time-.25,sat:i===5?85:70,arrival:0});}
  for(const k of Object.keys(v.stations))v.stations[k]=null;v.hero.carryOrderId=null;setServicePaused(feast,true);
  await load(feast);await page.waitForFunction(()=>{const c=document.querySelector('canvas[data-phase="service"]');return c?.dataset.lifeVersion==='y6'&&Number(c.dataset.eatingCount)===5&&Number(c.dataset.reviewCount)===1;},null,{timeout:20000});const feastCanvas=page.locator('canvas[data-phase="service"]');const feastDiag=await feastCanvas.evaluate(c=>({...c.dataset}));assert.equal(Number(feastDiag.mealCount),6);assert.ok(Number(feastDiag.speechCount)>0&&Number(feastDiag.speechCount)<=2,'live dining speech present in review/eating fixture');assert.ok(Number(feastDiag.speechArea)<=.06);assert.equal(feastDiag.guestSpecies.split(',').length,6);assert.ok(feastDiag.mealKinds.includes('soup')&&feastDiag.mealKinds.includes('skewer')&&feastDiag.mealKinds.includes('stir'));assert.ok(Number(feastDiag.foodPieces)>0&&Number(feastDiag.foodPieces)<56);await page.screenshot({path:out+'/y6-six-species-dining.png'});
  for(const o of v.orders){o.status='review';o.reviewAt=v.time-.25;}
  await load(feast);await page.waitForFunction(()=>{const c=document.querySelector('canvas[data-phase="service"]');return c?.dataset.lifeVersion==='y6'&&Number(c.dataset.reviewCount)===6&&Number(c.dataset.mealCount)===6;},null,{timeout:20000});assert.equal(Number(await page.locator('canvas[data-phase="service"]').getAttribute('data-food-pieces')),0);await page.screenshot({path:out+'/y6-empty-plates.png'});
 }
 const menuState=newGame(15742);menuState.onboarding.enabled=false;menuState.phase='menu';await load(menuState);
 await page.waitForFunction(()=>document.querySelector('.ui2-room-host canvas[data-view="restaurant"]')?.dataset.phase==='menu'&&document.documentElement.dataset.oddpot3d==='active',null,{timeout:20000});
 const centerSpot=page.locator('.ui2-spot[data-act="ui2-menu"]');assert.equal((await centerSpot.getAttribute('data-ui2-anchor')).split(',')[0],'0.5');await centerSpot.click();assert.ok(await page.locator('.sheet').isVisible());
 assert.equal(await page.locator('.ui2-room-host canvas[data-view="restaurant"]').getAttribute('data-phase'),'menu');
 await page.screenshot({path:out+'/ui2-menu-3d-'+width+'.png'});
 const prep=newGame(15742);prep.onboarding.enabled=false;prep.phase='prep';await load(prep);await page.waitForFunction(()=>document.querySelector('.ui2-room-host canvas[data-view="restaurant"]')?.dataset.phase==='prep',null,{timeout:20000});const prepLayout=await page.locator('.ui2-room-host').boundingBox();assert.ok(prepLayout.height>=height*.95);await page.locator('.ui2-room-dock [data-act="ui2-prep"]').click();assert.ok(await page.locator('.sheet .kitchen-config-slot').count()>0);await page.screenshot({path:out+'/ui2-prep-'+width+'.png'});
 const displayed=()=>page.locator('.ui2-kitchen-slots button[data-act^="ui2-prep:"]').evaluateAll(es=>es.map(e=>e.dataset.act));assert.deepEqual(await displayed(),['ui2-prep:0','ui2-prep:1']);
 if(width===390){const expanded=newGame(15742);expanded.onboarding.enabled=false;expanded.phase='prep';expanded.dining.tableCount=4;Object.assign(expanded.kitchen,{thirdUnlocked:true,grillOwned:true,slots:[{type:'WOK',level:1},{type:'POT',level:1},{type:'GRILL',level:1}]});await load(expanded);await page.locator('.ui2-room-dock [data-act="ui2-prep"]').click();assert.deepEqual(await displayed(),['ui2-prep:0','ui2-prep:2','ui2-prep:1']);assert.deepEqual(await page.locator('.sheet .kitchen-config-slot .z2b-station-identity b').allTextContents(),['左厨位','中厨位','右厨位']);await page.locator('.ui2-kitchen-slots [data-act="ui2-prep:2"]').click();assert.equal(await page.locator('.sheet .kitchen-config-slot:visible').count(),1);assert.equal(await page.locator('.sheet .kitchen-config-slot:visible .z2b-station-identity b').textContent(),'中厨位');await page.locator('.sheet [data-act="kitchen:2:WOK"]').click();assert.equal(await page.locator('.sheet [data-act="kitchen:2:WOK"]').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('.sheet [data-act="kitchen:1:POT"]').getAttribute('aria-pressed'),'true');console.log('LD02D actual prep three station order and original slot action IDs');}
 const closing=newGame(15742);closing.onboarding.enabled=false;closing.phase='service';assert.ok(createService(closing,{walkable:true}));setServicePaused(closing,false);
 for(let t=0;t<160&&!closing.service.done;t++){if(closing.service.breakAt)resumeBreak(closing);tick(closing,1);}assert.ok(closing.service.done);
 await load(closing);
 await page.waitForFunction(()=>document.querySelector('canvas[data-phase="service"]')&&document.documentElement.dataset.oddpot3d==='active',null,{timeout:20000});
 const finishBounds=await page.locator('.v075-finish').boundingBox(),worldBounds=await page.locator('.stage').boundingBox();
 assert.ok(finishBounds.height<=worldBounds.height*.60&&finishBounds.width<worldBounds.width-20,'closing result does not cover the room');
 assert.equal(await page.locator('.z2a-hud').isVisible(),false,'finished service HUD cannot cover closing result');
 await page.screenshot({path:out+'/ui2-close-card-'+width+'.png'});
 await page.locator('.v075-finish [data-act="close"]').click();
 await page.waitForFunction(()=>document.querySelector('.ui2-room-host canvas[data-view="restaurant"]')?.dataset.phase==='report',null,{timeout:20000});
 const reportCanvas=page.locator('.ui2-room-host canvas[data-view="restaurant"]'),reportBox=await reportCanvas.boundingBox(),ledgerBox=await page.locator('.z2d2-report-layout .z2c10-ledger').boundingBox();
 assert.ok(reportBox.height>=100&&ledgerBox.y>=reportBox.y&&ledgerBox.y+ledgerBox.height<=reportBox.y+reportBox.height+1);assert.equal(await reportCanvas.getAttribute('data-order-count'),'0');assert.equal(await reportCanvas.getAttribute('data-guest-count'),'0');
 await page.screenshot({path:out+'/z2d2-report-'+width+'.png'});
} // webgl:legacy-service-growth-report:end
if (runWebgl('cooking')) { // webgl:legacy-research-workbench:start
 const c=newGame(15742);c.onboarding.enabled=false;c.phase='research';assert.ok(beginLiveResearch(c,['mushroom','garlic'],'WOK'));assert.ok(dropLiveIngredient(c,'mushroom'));await load(c);await page.waitForFunction(()=>document.documentElement.dataset.oddpotResearch3d==='active',null,{timeout:20000});assert.ok(await page.locator('canvas[data-oddpot-research="3d"]').count());assert.ok(await page.locator('[data-live-drop="garlic"]').isEnabled());await page.locator('[data-live-drop="garlic"]').click();await page.waitForFunction(()=>document.querySelector('[data-live-drop="garlic"]')?.disabled);await page.screenshot({path:out+'/research-'+width+'.png'});


 // Formal CB3 uses the already-approved enhanced workbench, not the lab page.
 if(width===375)for(const [v,ids,tech] of [
  ['WOK',['garlic','mushroom'],'flip'],['POT',['chicken','mushroom'],'gentle'],['GRILL',['beef','garlic'],'brush'],['STEAM',['cloud_rice','chicken'],'vent']]){
  const s=newGame(15742);s.onboarding.enabled=false;
  if(v==='GRILL')s.kitchen.grillOwned=true;
  if(v==='STEAM'){s.activeWorld='cloud';s.cloudProgress={localCrew:true};s.menu=['cloud_rice_chicken','sour_rice','cloud_potato_rice'];s.recipes=Object.fromEntries(s.menu.map(id=>[id,72]));s.kitchen.steamerOwned=true;}
  for(const id of ids)s.inventory[id]=10;
  assert.equal(stageCB3Migration(s).status,'staged');assert.ok(activateCB3(s));s.phase='research';assert.ok(beginLiveResearch(s,ids,v));await load(s);
  const art=page.locator('canvas[data-oddpot-research="3d"][data-workbench="cb2-r2b"]');
  await art.waitFor({state:'visible',timeout:20000});assert.equal(await art.getAttribute('data-cookware'),v);
  if(v==='GRILL'){for(const id of ids)await page.locator('[data-grill-thread="'+id+'"]').click();await page.locator('[data-grill-lane="middle"]').click();assert.equal(await page.locator('[data-act="live-action:turn"]').count(),0);assert.ok(await page.locator('[data-act="live-action:smoke"]').isVisible());}
  else {const stable=await page.locator('.v063-live-pan').elementHandle();for(const id of ids){await page.locator('[data-live-drop="'+id+'"]').click();assert.ok(await stable.evaluate(el=>el===document.querySelector('.v063-live-pan')&&el.isConnected),'live cooking host remains identical after ingredient drop');}}
  await page.locator('[data-act="live-action:'+tech+'"]').click();console.log('formal CB3 workbench',v,'action',tech,'clock',await page.locator('#v063-clock,#v014c-clock').textContent());assert.ok(await page.locator('[data-act="live-action:'+tech+'"]').isDisabled());
  assert.equal(await art.getAttribute('data-workbench'),'cb2-r2b');await page.screenshot({path:out+'/formal-cb3-'+v+'-'+width+'.png'});
  await page.waitForFunction(()=>{const c=document.querySelector('#v063-clock,#v014c-clock');return c&&parseFloat(c.textContent)>=8.5},null,{timeout:90000});
  await art.evaluate(el=>window.__r43Live=el);await page.locator('[data-act="live-finish"]').click();const collect=page.locator('[data-act="cb3-collect"]');await collect.waitFor({state:'visible',timeout:5000});assert.ok(await page.locator('.cb3-result-modal').isVisible());
  const plated=page.locator('.r43-hero canvas[data-plated-type]');await plated.waitFor({state:'visible',timeout:20000});assert.equal(await plated.getAttribute('data-plated-type'),v);assert.ok(Number(await plated.getAttribute('data-plated-pieces'))>=6);assert.equal(await plated.evaluate(el=>el===window.__r43Live),true);assert.equal(await plated.getAttribute('data-plated-liquid'),String(v==='POT'));await checkR43aCard(page);await page.screenshot({path:out+'/r43-plated-'+v+'-'+width+'.png'});await collect.click();assert.equal(await page.locator('.cb3-result-modal').count(),0);
  await page.waitForFunction(()=>{const s=JSON.parse(localStorage.getItem('oddpot-prototype-v04'));return s.lastCook?.cbCollected===true});const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-prototype-v04')));assert.equal(saved.cbExperiment,undefined);for(const id of ids)assert.equal(saved.inventory[id],9);
  await page.locator('[data-act="to-menu"]').click();await page.locator('.ui2-room-dock [data-act="ui2-menu"]').click();assert.match(await page.locator('.sheet .menu-title').innerText(),/Cost/);
  await page.screenshot({path:out+'/formal-cb3-deck-'+v+'-'+width+'.png'});
 }
} // webgl:legacy-research-workbench:end


if (runWebgl('journey')) { // webgl:formal-first-day-cookware-and-camera:start
 // New actual entry: no injected gameplay fixture, same formal game and independent storage.
 if(width===375){
  // Avoid running a second, unrelated live software-WebGL scene concurrently.
  if(page){await page.close();page=null;}
  const trial=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true});const trialErrors=[];trial.on('pageerror',e=>trialErrors.push(e.message));
  trial.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log('trial browser',m.text());if(/Shader Error|VALIDATE_STATUS|GL_INVALID_OPERATION.*program/i.test(m.text()))trialErrors.push(m.text());});
  await trial.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
  await trial.addInitScript(()=>localStorage.setItem('oddpot-prototype-v04','legacy-sentinel'));
  await trial.goto(url+'?render=3d&cb3=1',{waitUntil:'domcontentloaded'});await trial.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:22000});
  await trial.locator('canvas[data-oddpot-title="3d"]').waitFor({state:'visible',timeout:25000});await trial.waitForFunction(()=>document.querySelector('canvas[data-oddpot-title="3d"]')?.dataset.t1Revision==='cb3-art33'&&globalThis.__oddpotBuild?.rendererRevisions?.title==='cb3-art33',null,{timeout:25000});assert.equal(await trial.evaluate(()=>localStorage.getItem('oddpot-cb3-trial-v1')),null);assert.ok(await trial.locator('[data-t1="continue"]').isDisabled());await assertCelestialPixels(trial,'sun',out+'/cb3-t23d-title.png');await trial.locator('[data-t1="new"]').click();await trial.locator('.t1-screen[data-mode="enter"]').waitFor();assert.ok(await trial.locator('canvas[data-oddpot-title="3d"]').count());await trial.locator('.stage.forecast').waitFor({timeout:20000});
  await trial.waitForFunction(()=>document.documentElement.dataset.oddpot3d==='active',null,{timeout:20000});
  const read=()=>trial.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));

  const story=trial.locator('[data-nf-story="hearth.day1.opening"]');await story.waitFor({timeout:20000});assert.equal(await story.getAttribute('data-nf-step'),'0');assert.equal(await trial.locator('img[data-nf-asset="kett"]').count(),1);await trial.keyboard.press('Escape');assert.equal(await story.getAttribute('data-nf-step'),'0');for(let i=0;i<4;i++){assert.equal(await story.getAttribute('data-nf-step'),String(i));await trial.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await trial.locator('.nf-passage').click();}await story.waitFor({state:'hidden'});
  const nf03dFinish=async(id,count)=>{const lesson=trial.locator('[data-nf-story="'+id+'"]');await lesson.waitFor({timeout:20000});for(let i=0;i<count;i++){assert.equal(await lesson.getAttribute('data-nf-step'),String(i));await trial.locator('.nf-stage-dialogue[data-nf-revealed="1"]').waitFor();await trial.locator('.nf-passage').click();}await lesson.waitFor({state:'hidden'});};
  const fresh=await read();assert.ok(fresh.cb3Trial&&fresh.cbBuild.chapters.hearth.active);assert.equal(fresh.coins,120);assert.equal(fresh.cbExperiment,undefined);assert.equal(await trial.evaluate(()=>localStorage.getItem('oddpot-prototype-v04')),'legacy-sentinel');
  if(await trial.locator('[data-act="guide-skip"]').isVisible())await trial.locator('[data-act="guide-skip"]').click();
  assert.match(await trial.locator('.r45-phase').innerText(),/清晨/);
  assert.equal(await trial.locator('.dock [data-act="ui2-depart"]').getAttribute('data-time-action'),'navigate');
  const morning=await read();
  await trial.locator('[data-act="ui2-depart"]').click();await nf03dFinish('hearth.day1.departure',2);assert.equal(await trial.locator('[data-region="spring"]').count(),0);assert.equal(await trial.locator('[data-route]').count(),2);
  assert.match(await trial.locator('.r45-phase').innerText(),/清晨/);
  assert.ok(await trial.locator('[data-act="t3-depart"]').isDisabled());
  await trial.locator('[data-route]').first().click();
  assert.equal(await trial.locator('[data-route]').first().getAttribute('aria-pressed'),'true');
  assert.ok(await trial.locator('[data-act="t3-depart"]').isEnabled());
  assert.equal((await read()).field,morning.field);
  const beforeSkip=await read(),skipPrompt=trial.locator('.sheet[data-sheet-kind="skip-field"]');
  const skipDock=trial.locator('.dock [data-act="skip-field"]');
  for(const dismiss of ['escape','cancel']){
   await skipDock.click();
   assert.ok(await skipPrompt.isVisible());
   assert.match(await skipPrompt.innerText(),/明天才能再出发/);
   assert.ok(await skipPrompt.locator('[data-sheet-default][data-act="close-sheet"]').evaluate(b=>b===document.activeElement));
   assert.deepEqual(await read(),beforeSkip,'prompt does not advance the clock');
   if(dismiss==='escape')await trial.keyboard.press('Escape');
   else await skipPrompt.locator('.skip-field-actions [data-act="close-sheet"]').click();
   assert.equal(await skipPrompt.count(),0);
   assert.equal(await trial.locator('[data-route]').first().getAttribute('aria-pressed'),'true');
   assert.ok(await trial.locator('[data-act="t3-depart"]').isEnabled());
   assert.deepEqual(await read(),beforeSkip,'cancel leaves the selected outing intact');
  }
  await trial.locator('[data-act="back-from-departure"]').click();
  assert.deepEqual(await read(),{...morning,nfStory:{...morning.nfStory,completed:[...morning.nfStory.completed,'hearth.day1.departure']}});
  await trial.locator('[data-act="ui2-depart"]').click();
  const t3Dock=await trial.locator('.t3-dock').evaluate(el=>[...el.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect();return {x:r.x,right:r.right,bottom:r.bottom,w:r.width,h:r.height}}));
  assert.ok(t3Dock.every(r=>r.x>=0&&r.right<=width+1&&r.w>=44&&r.h>=44&&r.bottom<=height+1),'T3 dock bounds '+JSON.stringify(t3Dock));
  await trial.screenshot({path:out+'/cb3-t3-departure-'+width+'.png'});
  await skipDock.click();
  assert.ok(await skipPrompt.locator('[data-act="skip-field-confirm"]').isVisible());
  await trial.screenshot({path:out+'/cb3-skip-field-'+width+'.png'});
  // Capture the actual entry transition within the same browser task. A remote
  // locator round trip may exceed the 1900ms notice lifetime under software GL.
  // Observe the first rendered noon frame, capture it and use the real skip
  // button within the same task. Do not race a 3.8s production shot through
  // several remote locator round trips on slow software GL.
  const entry=await trial.evaluate(()=>new Promise((resolve,reject)=>{
   const deadline=setTimeout(()=>{observer.disconnect();reject(Error('no rendered 3D noon before transition ended'));},20000);
   const selectors=['.stage','.r42a-world','.r4-prep-scene','.r42a-tray','.r42a-shelf','.r42a-actions'];
   const measure=()=>Object.fromEntries(selectors.map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.x,r.y,r.width,r.height]];}));
   const observe=()=>{
    const screen=document.querySelector('.t1-screen[data-mode="noon"]'),host=screen?.querySelector('.t1-world[data-t1-renderer="3d"]'),canvas=host?.querySelector('canvas[data-oddpot-title="3d"]'),skip=screen?.querySelector('[data-t1="skip"]');
    if(!canvas||!skip||canvas.clientWidth<=0||canvas.clientHeight<=0)return;
    observer.disconnect();clearTimeout(deadline);
    try{
     const png=canvas.toDataURL('image/png');if(!png.startsWith('data:image/png;base64,')||png.length<1000)throw Error('no actual noon canvas capture');
     skip.click();const toast=document.querySelector('.r42a-world>.game-toast');if(!toast)throw Error('missing prep notice');
     resolve({png,hidden:toast.hidden,display:getComputedStyle(toast).display,position:getComputedStyle(toast).position,message:toast.textContent,rootToasts:document.querySelectorAll('.r42a-prep-shell>.game-toast').length,geometry:measure()});
    }catch(e){reject(e);}
   };
   const observer=new MutationObserver(observe);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-t1-renderer']});
   const confirmSkip=document.querySelector('.sheet[data-sheet-kind="skip-field"] [data-act="skip-field-confirm"]');
   if(!confirmSkip){observer.disconnect();clearTimeout(deadline);reject(Error('missing exploration skip confirmation'));return;}
   confirmSkip.click();observe();
  }));
  await writeFile(out+'/cb3-t23d-noon.png',Buffer.from(entry.png.split(',')[1],'base64'));delete entry.png;
  assert.ok(!entry.hidden&&entry.display!=='none','entry notice appears '+JSON.stringify(entry));assert.match(entry.message,/跳过探索/);assert.equal(entry.position,'absolute');assert.equal(entry.rootToasts,0);
  await nf03dFinish('hearth.day1.research',2);
  const prepToast=trial.locator('.r42a-world>.game-toast');
  await trial.waitForFunction(()=>document.querySelector('.r42a-world>.game-toast')?.hidden===true,null,{timeout:15000});
  const afterExpiry=await trial.evaluate(()=>Object.fromEntries(['.stage','.r42a-world','.r4-prep-scene','.r42a-tray','.r42a-shelf','.r42a-actions'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.x,r.y,r.width,r.height]];})));
  for(const [selector,values] of Object.entries(entry.geometry))assert.ok(values.every((v,i)=>Math.abs(v-afterExpiry[selector][i])<=1),'prep notice expiry shifts '+selector+' '+JSON.stringify({before:values,after:afterExpiry[selector]}));
  assert.match(await trial.locator('[data-nf-day1="research"]').innerText(),/库存/);const prep=trial.locator('.r4-prep-scene canvas[data-research-stage="prep"]');await prep.waitFor({state:'visible',timeout:20000});assert.equal(await prep.getAttribute('data-cookware'),'WOK');assert.equal(await prep.getAttribute('data-research-room'),'art17');assert.equal(await prep.getAttribute('data-research-window-framed'),'true');
  assert.match(await trial.locator('.r45-research-title').innerText(),/午后/);
  assert.equal(await trial.locator('[data-act="start-research"]').getAttribute('data-time-action'),'core');
  assert.equal(await trial.locator('[data-act="to-menu"]').getAttribute('data-time-action'),'navigate');
  const noon=await read();await trial.locator('[data-act="to-menu"]').click();await nf03dFinish('hearth.day1.menu',2);
  assert.match(await trial.locator('.r45-phase').innerText(),/午后/);
  assert.equal(await trial.locator('[data-act="to-prep"]').getAttribute('data-time-action'),'advance');
  await trial.locator('[data-act="back-to-research"]').click();
  assert.deepEqual(await read(),{...noon,nfStory:{...noon.nfStory,completed:[...noon.nfStory.completed,'hearth.day1.menu']}});await trial.waitForSelector('.r4-prep-scene canvas[data-research-stage="prep"]',{timeout:20000});
  const beforePrep=await read();await prep.evaluate(el=>window.__r4PrepCanvas=el);
  const layout=await trial.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),stage=r('.stage'),world=r('.r42a-world'),tray=r('.r42a-tray'),shelf=r('.r42a-shelf'),dock=r('.r42a-actions');return {ratio:world.height/stage.height,worldBottom:world.bottom,trayTop:tray.top,trayBottom:tray.bottom,shelfTop:shelf.top,shelfBottom:shelf.bottom,dockTop:dock.top,dockBottom:dock.bottom,h:innerHeight};});assert.ok(layout.ratio>=.45,'scene majority '+JSON.stringify(layout));assert.ok(layout.worldBottom<=layout.trayTop+1&&layout.trayBottom<=layout.shelfTop+1&&layout.shelfBottom<=layout.dockTop+1&&layout.dockBottom<=layout.h+1,'non-overlapping layout '+JSON.stringify(layout));
  await trial.locator('.z2b-selected-tray [data-ingredient="chili"]').click();assert.match(await trial.locator('.r42a-clue').innerText(),/请选择食材/);assert.ok(await trial.locator('[data-act="start-research"]').isDisabled());await trial.locator('.r42a-shelf [data-ingredient="chili"]').click();
  await trial.locator('[data-act="r42a-filter:meat"]').click();assert.ok(await trial.locator('.r42a-shelf [data-ingredient="chicken"]').count());assert.equal(await trial.locator('.r42a-shelf [data-ingredient="chili"]').count(),0);assert.ok(await trial.locator('.z2b-selected-tray [data-ingredient="chili"]').count());await trial.locator('[data-act="r42a-filter:all"]').click();
  assert.equal(await trial.locator('.r42a-current').count(),0);assert.equal(await trial.locator('.r42b-tool-list').count(),0);
  const toggle=trial.locator('[data-act="r42a-switch"]');assert.ok((await toggle.innerText()).trim().length<=1);await toggle.click();
  const tools=await trial.evaluate(()=>{const r=e=>e.getBoundingClientRect(),world=r(document.querySelector('.r42a-world')),toggle=r(document.querySelector('.r42a-switch')),buttons=[...document.querySelectorAll('.r42b-tool-list button')];return {count:buttons.length,selected:buttons.filter(b=>b.getAttribute('aria-pressed')==='true').length,rects:buttons.map(b=>{const q=r(b);return {w:q.width,h:q.height,x:q.x,y:q.y,right:q.right,bottom:q.bottom,text:b.textContent.trim(),label:b.getAttribute('aria-label')}}),world:{top:world.top,right:world.right},toggle:{top:toggle.top,right:toggle.right,width:toggle.width,height:toggle.height}};});
  assert.ok(tools.count>=2&&tools.selected===1&&tools.toggle.width>=44&&tools.toggle.height>=44);assert.ok(tools.rects.every(q=>q.w>=44&&q.h>=44&&q.y>=tools.world.top&&q.bottom<=tools.toggle.top+1&&q.right<=tools.world.right&&Math.abs(q.right-tools.toggle.right)<4&&q.text===''&&q.label),'vertical icon tools '+JSON.stringify(tools));
  await trial.screenshot({path:out+'/cb3-r42b-tools-'+width+'.png'});
  await trial.locator('[data-act="method:stew"]').click();assert.equal(await trial.locator('.r42b-tool-list').count(),0);assert.match(await toggle.getAttribute('aria-label'),/炖锅/);assert.equal(await trial.locator('.r42a-clue').getAttribute('data-state'),'invalid');await trial.waitForFunction(()=>document.querySelector('.r4-prep-scene canvas')?.dataset.cookware==='POT',null,{timeout:10000});
  await trial.locator('[data-act="r42a-switch"]').click();await trial.locator('[data-act="method:stir"]').click();await trial.waitForFunction(()=>document.querySelector('.r4-prep-scene canvas')?.dataset.cookware==='WOK',null,{timeout:10000});
  assert.deepEqual((await read()).inventory,beforePrep.inventory);assert.equal(await trial.evaluate(()=>document.querySelector('.r4-prep-scene canvas')===window.__r4PrepCanvas),true);
  await trial.screenshot({path:out+'/cb3-r4-prep-'+width+'.png'});
  // ART18R: replace obsolete color-only assertions with actual cabinet interaction geometry.
  assert.equal(await trial.locator('.art18-research').count(),1);
  const shelfGeometry=await trial.locator('.r42a-shelf').evaluate(e=>{const s=getComputedStyle(e);return {columns:s.gridTemplateColumns.split(' ').length,flow:s.gridAutoFlow,overflow:s.overflowY,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,buttons:[...e.querySelectorAll('button')].map(b=>({w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height,art:(()=>{const img=b.querySelector('img.r18r-food-art[data-ingredient-icon]');return !!img&&img.complete&&img.naturalWidth===128&&img.naturalHeight===128&&img.src.startsWith('data:image/webp;base64,')&&img.dataset.ingredientIcon===b.dataset.ingredient;})(),selected:b.getAttribute('aria-pressed'),order:b.dataset.selectionOrder}))};});
  assert.equal(shelfGeometry.columns,4);assert.equal(shelfGeometry.flow,'row');assert.equal(shelfGeometry.overflow,'auto');assert.ok(shelfGeometry.scrollWidth<=shelfGeometry.clientWidth+1,JSON.stringify(shelfGeometry));
  assert.ok(shelfGeometry.buttons.every(b=>b.w>=44&&b.h>=44),JSON.stringify(shelfGeometry));assert.ok(shelfGeometry.buttons.filter(b=>b.selected==='true').every(b=>b.art&&Number(b.order)>=1));
  assert.match(await trial.locator('.r42a-shelf-head').innerText(),/食材柜/);
  // ART18R real prep screenshots at all release-relevant portrait widths; no hidden click targets.
  for(const [w,h] of [[320,568],[390,844],[375,667],[430,932],[320,568],[390,844]]){
   await trial.setViewportSize({width:w,height:h});
   // The cabinet must remain inside its real stage even while the visual viewport catches up.
   const transient=await trial.evaluate(()=>{const shelf=document.querySelector('.r42a-shelf').getBoundingClientRect(),dock=document.querySelector('.r42a-actions').getBoundingClientRect();return {shelfBottom:shelf.bottom,dockTop:dock.top};});
   assert.ok(transient.shelfBottom<=transient.dockTop+1,'ART18R transient resize overlap '+JSON.stringify(transient));
   await trial.waitForFunction(()=>{const shell=document.querySelector('.art18-research.r42a-prep-shell'),target=Math.min(innerHeight,visualViewport?.height||innerHeight);return Math.abs(shell.getBoundingClientRect().height-target)<=2&&document.querySelector('canvas[data-research-stage="prep"]')?.dataset.researchWindowFramed==='true'},null,{timeout:10000});
   const g=await trial.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),stage=r('.stage'),world=r('.r42a-world'),tray=r('.r42a-tray'),shelf=r('.r42a-shelf'),dock=r('.r42a-actions'),items=[...document.querySelectorAll('.r42a-shelf>button')];return {w:innerWidth,h:innerHeight,ratio:world.height/stage.height,worldBottom:world.bottom,trayTop:tray.top,trayBottom:tray.bottom,shelfTop:shelf.top,shelfBottom:shelf.bottom,dockTop:dock.top,dockBottom:dock.bottom,stageBottom:stage.bottom,prepScroll:document.querySelector('.r42a-prep').scrollHeight-document.querySelector('.r42a-prep').clientHeight,fullyVisible:items.filter(b=>{const q=b.getBoundingClientRect();return q.top>=shelf.top-1&&q.bottom<=shelf.bottom+1&&q.bottom<=dock.top+1&&(b.disabled||b.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)));}).length,selected:items.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.ingredient)};});
   assert.ok(g.ratio>=.45&&g.worldBottom<=g.trayTop+1&&g.trayBottom<=g.shelfTop+1&&g.shelfBottom<=g.stageBottom+1&&g.stageBottom<=g.dockTop+1&&g.dockBottom<=g.h+1&&g.prepScroll<=1,'ART18R layout '+JSON.stringify(g));
   assert.ok(g.fullyVisible>=Math.min(8,shelfGeometry.buttons.length),'two full cabinet rows '+JSON.stringify(g));assert.deepEqual(g.selected.sort(),['chicken','chili']);
   await trial.screenshot({path:out+'/art18r-prep-'+w+'.png'});
  }
  // A settled transition flag can belong to the preceding viewport. Require the
  // restored layout and the camera projection for its actual rendered host.
  await trial.setViewportSize({width,height});
  await trial.waitForFunction(({width,height})=>{
   const shell=document.querySelector('.art18-research.r42a-prep-shell'),canvas=document.querySelector('canvas[data-research-stage="prep"]'),host=canvas?.parentElement;
   if(!shell||!canvas||!host||innerWidth!==width||innerHeight!==height||!host.clientHeight)return false;
   const pose=JSON.parse(canvas.dataset.researchCameraPose||'[]'),target=Math.min(innerHeight,visualViewport?.height||innerHeight),half=Math.max(2.65,2.84/(host.clientWidth/host.clientHeight)),pixelRatio=Math.min(devicePixelRatio||1,1.15);
   return Math.abs(shell.getBoundingClientRect().height-target)<=2&&canvas.dataset.researchCameraProgress==='1.000'&&canvas.dataset.researchWindowFramed==='true'&&Math.abs(canvas.width-host.clientWidth*pixelRatio)<=1&&Math.abs(canvas.height-host.clientHeight*pixelRatio)<=1&&Math.abs(pose[4]-half)<1e-9;
  },{width,height},{timeout:15000});
  // ART18: keep the shared ART14A gold CTA, not research-only colors.
  const art18CTA=act=>trial.locator('[data-act="'+act+'"]').first().evaluate(e=>getComputedStyle(e).backgroundImage);
  const art18Gold=await art18CTA('start-research');
  assert.match(art18Gold,/rgb\(248, 230, 176\)/);
  assert.notEqual(await art18CTA('to-menu'),art18Gold);
  // Snapshot the last presented prep pose at the actual trusted click, before
  // the app's delegated handler changes stage. A separately awaited locator
  // read can race a responsive redraw; the transition must still match exactly.
  await trial.evaluate(()=>{
   window.__art18rPrepAtClick=null;
   const capture=e=>{
    if(!e.target.closest?.('[data-act="start-research"]'))return;
    const canvas=document.querySelector('canvas[data-research-stage="prep"]');
    window.__art18rPrepAtClick={pose:JSON.parse(canvas?.dataset.researchCameraPose||'[]'),progress:canvas?.dataset.researchCameraProgress,trusted:e.isTrusted};
    document.removeEventListener('click',capture,true);
   };
   document.addEventListener('click',capture,true);
  });
  await trial.locator('[data-act="start-research"]').first().click();
  const prepAtClick=await trial.evaluate(()=>window.__art18rPrepAtClick);
  assert.ok(prepAtClick?.trusted&&prepAtClick.pose.length===5&&prepAtClick.pose.every(Number.isFinite)&&prepAtClick.progress==='1.000','settled prep pose at actual click '+JSON.stringify(prepAtClick));
  const art17bPrepPose=prepAtClick.pose;
  await trial.waitForSelector('canvas[data-research-stage="live"]',{timeout:20000});assert.equal(await trial.evaluate(()=>document.querySelector('canvas[data-research-stage="live"]')===window.__r4PrepCanvas),true);assert.equal(await trial.locator('canvas[data-research-stage="live"]').getAttribute('data-research-room'),'art17');
  const art=trial.locator('canvas[data-oddpot-research="3d"][data-workbench="cb2-r2b"]');await art.waitFor({state:'visible',timeout:20000});
  assert.equal(await art.getAttribute('data-research-flow'),'art17c');
  assertART20Range(JSON.parse(await art.getAttribute('data-art20-range-contact')));
  assert.ok(Number(await art.getAttribute('data-art20-range-axis-error'))<.0001);assert.ok(Number(await art.getAttribute('data-art20-range-screen-slope'))<.0001);
  assert.equal(await trial.locator('.art18-research .cb3-live-workbench').count(),1);
  assert.equal(await trial.locator('#v103-heat-status').evaluate(e=>getComputedStyle(e).borderLeftWidth),'4px');
  assert.equal(await art.getAttribute('data-research-camera-transition'),'prep-live');
  assert.deepEqual(JSON.parse(await art.getAttribute('data-research-camera-from')),art17bPrepPose);
  await trial.waitForFunction(()=>document.querySelector('canvas[data-research-stage="live"]')?.dataset.researchCameraProgress==='1.000',null,{timeout:12000});
  const art17bLivePose=JSON.parse(await art.getAttribute('data-research-camera-pose'));assert.ok(art17bLivePose[1]>art17bPrepPose[1]&&art17bLivePose[2]<art17bPrepPose[2]);
  await trial.screenshot({path:out+'/art17b-live-camera-'+width+'.png'});
  assert.deepEqual(JSON.parse(await art.getAttribute('data-research-tray')),['chicken','chili']);
  assert.equal(await art.getAttribute('data-research-tray-framed'),'true','live camera must contain the physical tray');
  await trial.locator('[data-live-drop="chicken"]').click();
  await trial.waitForFunction(()=>document.querySelector('canvas[data-research-stage="live"]')?.dataset.researchTray==='["chili"]',null,{timeout:10000});
  await trial.locator('[data-live-drop="chili"]').click();
  await trial.waitForFunction(()=>document.querySelector('canvas[data-research-stage="live"]')?.dataset.researchTray==='[]',null,{timeout:10000});
  const cookedInk=await trial.locator('.v063-drop.added:disabled').evaluateAll(es=>es.flatMap(e=>[...e.querySelectorAll('b,small')].map(x=>({color:getComputedStyle(x).color,opacity:getComputedStyle(x).opacity}))));assert.equal(cookedInk.length,4);assert.ok(cookedInk.every(x=>x.color==='rgb(63, 50, 37)'&&x.opacity==='1'),'ART18R readable live ingredient labels '+JSON.stringify(cookedInk));
  await trial.waitForFunction(()=>document.querySelector('canvas[data-research-stage="live"]')?.dataset.researchTrayFlights==='[]',null,{timeout:10000});
  // ART19: measure actual visible cut mesh extent only after the real tray flight settles.
  await trial.waitForFunction(()=>document.querySelector('canvas[data-research-stage="live"]')?.dataset.researchFoodRadius!==undefined,null,{timeout:10000});
  const art19Radius=Number(await art.getAttribute('data-research-food-radius'));assert.ok(art19Radius>0&&art19Radius<=.95,'ART19 visible food must stay inside WOK: '+art19Radius);
  await trial.screenshot({path:out+'/art19-settled-wok-'+width+'.png'});
  await trial.waitForFunction(()=>parseFloat(document.querySelector('#v063-clock')?.textContent)>=8.5,null,{timeout:90000});assert.equal(await art18CTA('live-finish'),art18Gold,'finish shares primary CTA');await trial.locator('[data-act="live-finish"]').click();assert.ok(await trial.locator('.cb3-result-modal').isVisible());assert.equal(await art18CTA('cb3-collect'),art18Gold,'collection shares primary CTA');assert.ok(await trial.locator('.cb3-result-modal .cb3-craft-card .cb3-cost').isVisible());assert.match(await trial.locator('[data-nf-day1="receipt"]').innerText(),/收藏工艺/);await trial.waitForSelector('.r43-hero canvas[data-plated-type="WOK"]',{timeout:20000});assert.equal(await trial.evaluate(()=>document.querySelector('.r43-hero canvas')===window.__r4PrepCanvas),true);assert.equal(await trial.locator('.r43-hero canvas').getAttribute('data-plated-liquid'),'false');assert.ok(Number(await trial.locator('.r43-hero canvas').getAttribute('data-plated-pieces'))>=24);await checkR43aCard(trial);await trial.screenshot({path:out+'/cb3-r43a-appraisal-375.png'});for(const [w,h] of [[320,568],[390,844]]){await trial.setViewportSize({width:w,height:h});await trial.waitForTimeout(350);await checkR43aCard(trial);await trial.screenshot({path:out+'/cb3-r43a-appraisal-'+w+'.png'});}await trial.setViewportSize({width,height});await trial.locator('[data-act="cb3-collect"]').click({timeout:5000});assert.equal(await trial.locator('.cb3-result-modal').count(),0);assert.ok(await trial.locator('[data-act="start-research"]').isEnabled());const saved=await read();assert.ok(saved.lastCook.cbCollected);assert.equal(saved.inventory.chicken,fresh.inventory.chicken-1);
  await trial.locator('[data-act="to-menu"]').click();await trial.locator('.ui2-room-dock [data-act="ui2-menu"]').click();assert.match(await trial.locator('.sheet .menu-title').innerText(),/Cost/);assert.ok(await trial.locator('.r3-cost-meter .filled').count()>0);assert.equal(await trial.locator('.r3-slot-meter .filled').count(),3);const cap=await trial.locator('.r31-capacity').evaluate(el=>{const h=el.querySelector('.r31-cap-head strong'),bar=el.querySelector('.r3-cost-meter'),tiles=[...bar.children],r=e=>e.getBoundingClientRect();return {bg:getComputedStyle(el).backgroundColor,ink:getComputedStyle(h).color,display:getComputedStyle(bar).display,heights:tiles.map(e=>r(e).height),widths:tiles.map(e=>r(e).width),limit:Number(el.querySelector('[data-limit]').dataset.limit),used:Number(el.querySelector('[data-used]').dataset.used),filled:tiles.filter(e=>e.classList.contains('filled')).length,slotNames:[...el.querySelectorAll('.r3-slot-meter .filled span')].map(e=>e.textContent),appVersion:globalThis.__oddpotAppVersion,bootVersion:globalThis.__oddpotBuild.version};});assert.equal(cap.bg,'rgb(32, 56, 44)');assert.equal(cap.ink,'rgb(255, 240, 206)');assert.equal(cap.display,'grid');assert.ok(cap.heights.every(h=>h>=20)&&cap.widths.every(w=>w>0));assert.equal(cap.filled,cap.used);assert.equal(cap.heights.length,Math.max(cap.limit,cap.used));assert.ok(cap.slotNames.every(n=>n.length>2));assert.equal(cap.appVersion,cap.bootVersion);const counts=await trial.locator('.r3-active-deck .r3-stock-count').evaluateAll(es=>es.map(e=>({id:e.dataset.variant,n:Number(e.dataset.servings)})));const stock=await read();for(const row of counts){const craft=stock.cbBuild.collection.find(v=>v.variantId===row.id);const need={};for(const id of craft.ingredientIds)need[id]=(need[id]||0)+1;assert.equal(row.n,Math.min(...Object.entries(need).map(([id,n])=>Math.floor((stock.inventory[id]||0)/n))));}await trial.screenshot({path:out+'/cb3-playtest-first-menu.png'});
  // ART22: actual first-day menu, preserve deck/inventory and touch/scroll geometry.
  for(const [w,h] of [[320,568],[375,667],[390,844],[430,932]]){
   await trial.setViewportSize({width:w,height:h});
   const menuSheet=trial.locator('.z2c13-sheet[data-art22-surface="menu"]');
   assert.ok(await menuSheet.isVisible());
   const layout=await menuSheet.evaluate(el=>{const body=el.querySelector('.sheet-body'),deck=el.querySelector('.r3-active-deck'),r=el.getBoundingClientRect(),cards=[...deck.querySelectorAll(':scope>.menu-line')];return {width:innerWidth,height:innerHeight,box:[r.left,r.right,r.top,r.bottom],bodyWidth:body.clientWidth,scrollWidth:body.scrollWidth,columns:getComputedStyle(deck).gridTemplateColumns.split(' ').length,cards:cards.map(x=>({height:x.getBoundingClientRect().height,stock:!!x.querySelector('.r3-stock-count')})),close:el.querySelector('.sheet-close').getBoundingClientRect().height};});
   assert.ok(layout.box[0]>=-1&&layout.box[1]<=layout.width+1&&layout.box[2]>=-1&&layout.box[3]<=layout.height+1,JSON.stringify(layout));
   assert.ok(layout.scrollWidth<=layout.bodyWidth+2&&layout.columns===1&&layout.cards.every(c=>c.height>=44&&c.stock)&&layout.close>=44,JSON.stringify(layout));
   const food=await menuSheet.locator('.r3-active-deck .cb3-craft-card').evaluateAll(cards=>cards.map(c=>{const svg=c.querySelector('svg[data-art22a-plated]'),img=c.querySelector('img[data-dish-base]'),art=c.querySelector('.art22b-dish'),ribbon=c.querySelector('.cb3-card-ribbon'),label=ribbon?.querySelector('b');return {plated:svg?.dataset.art22aPlated,parts:Number(svg?.dataset.art22aParts),width:art?.getBoundingClientRect().width||0,ink:label&&getComputedStyle(label).color,background:ribbon&&getComputedStyle(ribbon).backgroundColor,tier:c.className.match(/cb3-tier-(\d)/)?.[1],rarity:art?.dataset.rarity,base:art?.dataset.baseTier,image:img?.dataset.dishBase};}));
   assert.ok(food.length>=3&&food.every(f=>['WOK','POT','GRILL','STEAM'].includes(f.plated)&&f.parts>0&&f.width>=60&&f.ink!==f.background&&f.tier===f.rarity&&['1','2','3'].includes(f.base)),JSON.stringify(food));

   const art22c=await menuSheet.locator('.r3-active-deck .cb3-craft-card').evaluateAll(cards=>cards.map(c=>{const h=c.querySelector('.cb3-card-ribbon'),a=c.querySelector('.cb3-card-art'),n=c.querySelector('.cb3-card-name'),r=e=>e.getBoundingClientRect();return {display:getComputedStyle(c).display,columns:getComputedStyle(c).gridTemplateColumns.split(' ').length,header:r(h).width,card:r(c).width,art:r(a).width,artHeight:r(a).height,artRight:r(a).right,nameLeft:r(n).left,listed:h.querySelector('.art22c-listed')?.textContent,band:getComputedStyle(h).backgroundColor,edge:getComputedStyle(c).borderTopColor,cost:h.querySelector('.cb3-cost')?.getAttribute('aria-label')};}));
   assert.ok(art22c.every(x=>x.display==='grid'&&x.columns===2&&x.header>=x.card*.84&&x.art>=96&&x.artHeight>=100&&x.artHeight<=150&&x.artRight<=x.nameLeft+1&&x.listed==='已上架'&&x.band!=='rgba(0, 0, 0, 0)'&&x.cost?.startsWith('Cost ')),JSON.stringify(art22c));
   await trial.screenshot({path:out+'/art22-menu-'+w+'.png'});
  }

  await trial.setViewportSize({width,height});
  assert.deepEqual((await read()).cbBuild.chapters.hearth.deck,stock.cbBuild.chapters.hearth.deck);
  assert.deepEqual((await read()).inventory,stock.inventory);

  await trial.reload({waitUntil:'domcontentloaded'});await trial.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:22000});assert.ok((await read()).cbBuild.chapters.hearth.active);assert.equal((await read()).phase,'menu');assert.equal(await trial.evaluate(()=>localStorage.getItem('oddpot-prototype-v04')),'legacy-sentinel');assert.deepEqual(trialErrors,[]);
  // ART16: explicit A/B/C and default C on the same actual expedition.
  const cameraSave=newCB3Trial(15742);cameraSave.onboarding.enabled=false;cameraSave.phase='field';cameraSave.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure'],active:null};assert.ok(enterField(cameraSave,'safe'));assert.ok(startActionField(cameraSave));
  for(const requested of ['a','b','c',null]){
   const id=requested||'c';
   await trial.evaluate(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),cameraSave);
   await trial.goto(url+'?render=3d&cb3=1&build=cb3-art16'+(requested?'&fieldCameraLab='+requested:''),{waitUntil:'domcontentloaded'});
   await trial.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:22000});
   const resume=trial.locator('[data-t1="continue"]');if(await resume.count()&&await resume.isVisible())await resume.click();
   await trial.waitForFunction(id=>document.querySelector('canvas[data-oddpot-forest="3d"]')?.dataset.fieldCameraProfile===id,id,{timeout:25000});
   const view=trial.locator('canvas[data-oddpot-forest="3d"]');
   assert.equal(await view.getAttribute('data-field-camera-projection'),id==='c'?'perspective':'orthographic');
   assert.ok(Number(await view.getAttribute('data-field-camera-ground-coverage'))<=1.00001);
   assert.ok(Number(await view.getAttribute('data-field-draw-calls'))>0);
   await trial.screenshot({path:out+'/art16-field-'+(requested||'default')+'-'+width+'.png'});
  }
  assert.deepEqual(trialErrors,[]);await trial.close();

  // Dispose of the actual first-day WebGL scene before opening the separate picker fixture.
  // ART22B: use real formula resolver/identification to seed a disposable save,
  // then exercise the actual production replacement picker (not mocked HTML).
  {
   const {identify}=await import('../src/cb_build_rules.js');
   const {resolveCBFormula}=await import('../src/cooking_formulas_p1.js');
   const fixture=newCB3Trial(15742);fixture.onboarding.enabled=false;fixture.phase='menu';
   // This disposable menu fixture is post-tutorial; the actual day-one dialogue is covered above.
   fixture.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure','hearth.day1.research','hearth.day1.menu'],active:null};
   const recipes=[["WOK",["chicken","garlic"]],["POT",["chicken","mushroom"]],["WOK",["garlic","mushroom"]],["WOK",["cabbage","mushroom"]],["POT",["beef","potato"]],["WOK",["mushroom","potato"]],["POT",["chicken","onion"]],["WOK",["beef","chili","garlic"]],["GRILL",["beef","garlic"]],["GRILL",["chicken","chili"]],["GRILL",["garlic","mushroom"]],["GRILL",["cabbage","mushroom","onion"]],["GRILL",["beef","chili"]],["GRILL",["beef","mushroom"]],["GRILL",["cabbage","garlic"]],["GRILL",["chicken","onion"]],["WOK",["beef","mushroom"]],["WOK",["beef","garlic"]],["GRILL",["chili","potato"]],["GRILL",["chicken","potato"]],["WOK",["chicken","chili"]],["WOK",["cabbage","garlic"]],["WOK",["beef","onion"]],["POT",["onion","potato"]],["WOK",["chicken","mushroom"]],["WOK",["chili","mushroom"]],["WOK",["chili","potato"]],["POT",["mushroom","potato"]],["POT",["beef","mushroom"]],["POT",["beef","onion"]],["POT",["mushroom","onion"]],["POT",["chicken","potato"]],["WOK",["cabbage","onion","potato"]],["POT",["cabbage","garlic"]],["WOK",["beef","ember_pepper","garlic"]],["POT",["chicken","ember_pepper","potato"]],["WOK",["cabbage","starlit_nectar"]],["POT",["chicken","onion","starlit_nectar"]],["WOK",["chicken","garlic","tide_sour_pulp"]],["POT",["onion","potato","tide_sour_pulp"]],["WOK",["garlic","mushroom_heart"]],["POT",["chicken","mushroom","mushroom_heart"]]];
   fixture.kitchen.grillOwned=true;
   for(const [vessel,ids] of recipes){
    const f=resolveCBFormula(ids,vessel,'hearth');assert.ok(f);
    for(const baseTier of recipes.slice(0,4).some(([type,items])=>type===vessel&&items.join(',')===ids.join(','))?[1,2,3]:[1]){
     const v=identify({recipeId:f.recipeId,vessel,ids,formula:f,cbVerdict:{baseTier}},42,'art22b-'+f.recipeId+'-'+baseTier);assert.ok(v);
     if(!fixture.cbBuild.collection.some(x=>x.variantId===v.variantId))fixture.cbBuild.collection.push(v);
    }
    if(!fixture.cbBuild.discoveredRecipes.includes(f.recipeId))fixture.cbBuild.discoveredRecipes.push(f.recipeId);
    if(!fixture.cbBuild.discoveredFormulas.includes(f.formulaId))fixture.cbBuild.discoveredFormulas.push(f.formulaId);
   }

   // Real seeded identify, not invented rarity labels.
   const firstFormula=resolveCBFormula(['chicken','garlic'],'WOK','hearth');
   for(const desired of [3,4,5]){
    let found=null;
    for(let seed=1;seed<=500&&!found;seed++){
     const v=identify({recipeId:firstFormula.recipeId,vessel:'WOK',ids:['chicken','garlic'],formula:firstFormula,cbVerdict:{baseTier:3}},seed,'art22c-tier-'+desired);
     if(v?.rarity===desired)found=v;
    }
    assert.ok(found,'real rarity '+desired);
    if(!fixture.cbBuild.collection.some(v=>v.variantId===found.variantId))fixture.cbBuild.collection.push(found);
   }
   const demo=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   const errors=[];demo.on('pageerror',e=>errors.push(e.message));
   try{
    await demo.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),fixture);
    await demo.goto(url+'?render=3d&cb3=1&title=skip',{waitUntil:'domcontentloaded'});
    await demo.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:22000});
    const resume=demo.locator('[data-t1="continue"]');if(await resume.count()&&await resume.isVisible())await resume.click();
    await demo.bringToFront();
    const menuButton=demo.locator('.ui2-room-dock [data-act="ui2-menu"]');
    // One software-WebGL page at a time; do not force the interaction through overlays.
    const entry=await menuButton.evaluate(el=>({visibility:document.visibilityState,focus:document.hasFocus(),inert:!!el.closest('[inert]'),rect:el.getBoundingClientRect().toJSON(),display:getComputedStyle(el).display,overlay:document.querySelector('.z2c13-sheet,.nf-stage-dialogue')?.className||null,phase:document.querySelector('.stage')?.className}));
    console.log('ART22B picker entry',JSON.stringify(entry));
    await menuButton.click({timeout:20000});
    await demo.locator('.r3-active-deck [data-edit-slot]').first().click();
    await demo.locator('.r3-picker').waitFor({state:'visible'});
    const pics=demo.locator('.r3-picker img[data-dish-base]');
    await demo.waitForFunction(count=>{const p=[...document.querySelectorAll('.r3-picker img[data-dish-base]')];return new Set(p.map(i=>i.dataset.dishBase)).size===count&&p.every(i=>i.complete&&i.naturalWidth===512&&i.parentElement.dataset.artReady==='true')},recipes.length,{timeout:15000});
    for(const [w,h] of [[320,568],[375,667],[390,844],[430,932]]){
     await demo.setViewportSize({width:w,height:h});
     const actual=await pics.evaluateAll(es=>es.map(i=>{const a=i.parentElement,c=i.closest('.cb3-craft-card');return {id:i.dataset.dishBase,base:a.dataset.baseTier,rarity:a.dataset.rarity,width:i.getBoundingClientRect().width,full:Math.abs(i.getBoundingClientRect().width-a.getBoundingClientRect().width)<=1&&Math.abs(i.getBoundingClientRect().height-a.getBoundingClientRect().height)<=1&&getComputedStyle(i).objectFit==='contain'&&getComputedStyle(i).transform==='none',svg:getComputedStyle(a.querySelector('svg')).display,filter:getComputedStyle(i).filter,tier:c.className.match(/cb3-tier-(\d)/)?.[1]}}));
     assert.equal(new Set(actual.map(x=>x.id)).size,recipes.length);assert.ok(actual.every(x=>x.width>=60&&x.full&&x.svg==='none'&&x.tier===x.rarity&&['1','2','3'].includes(x.base)),JSON.stringify(actual));
     assert.ok(actual.some(x=>x.base==='1'&&x.filter==='none')&&actual.some(x=>x.base==='3'&&x.filter.includes('saturate')));
     const scroll=await demo.locator('.sheet-body').evaluate(el=>({client:el.clientWidth,scroll:el.scrollWidth}));assert.ok(scroll.scroll<=scroll.client+2,JSON.stringify(scroll));

     const frames=await demo.locator('.r3-picker .cb3-craft-card').evaluateAll(cards=>cards.map(c=>{const h=c.querySelector('.cb3-card-ribbon'),a=c.querySelector('.art22b-dish');return {tier:a?.dataset.rarity,edge:getComputedStyle(c).borderTopColor,band:getComputedStyle(h).backgroundColor,ink:getComputedStyle(h.querySelector('b')).color,width:getComputedStyle(c).borderTopWidth,listed:!!h.querySelector('.art22c-listed')};}));
     const five=[1,2,3,4,5].map(r=>frames.find(f=>f.tier===String(r)));
     assert.ok(five.every(Boolean),JSON.stringify(frames));assert.equal(new Set(five.map(f=>f.edge)).size,5);assert.equal(new Set(five.map(f=>f.band)).size,5);
     assert.ok(five.every(f=>f.ink!==f.band&&!f.listed)&&parseFloat(five[4].width)>parseFloat(five[0].width),JSON.stringify(five));
     await demo.screenshot({path:out+'/art22b-picker-'+w+'.png'});
    }
    // Force a real image decode error; SVG must remain visible.
    const first=pics.first();await first.evaluate(i=>{i.src='data:image/webp;base64,invalid';});
    await demo.waitForFunction(()=>{const i=document.querySelector('.r3-picker img[data-dish-base]');return i?.hidden&&getComputedStyle(i.parentElement.querySelector('svg')).display!=='none'},null,{timeout:5000});
    assert.deepEqual(errors,[]);
   }finally{await demo.close();}
   // ART22D: actual selected decks, not mocked image HTML. Every approved recipe
   // appears in the real active-menu and pre-opening prep sheet at all four widths.
   const {setFormalCBDeck}=await import('../src/engine.js');
   const forms=recipes.map(([vessel,ids])=>resolveCBFormula(ids,vessel,'hearth')).sort((a,b)=>a.vessel.localeCompare(b.vessel));
   for(let offset=0;offset<forms.length;offset+=3){
    const batch=forms.slice(offset,offset+3);
    while(batch.length<3)batch.push(forms[offset-(3-batch.length)]);
    const s=structuredClone(fixture);s.phase='menu';
    const deck=batch.map(f=>s.cbBuild.collection.find(v=>v.formulaId===f.formulaId&&v.baseTier===1&&!v.legacySnapshot)?.variantId);
    assert.ok(deck.every(Boolean),JSON.stringify(batch));assert.ok(setFormalCBDeck(s,deck),'real approved deck '+offset);
    for(const f of batch)for(const id of f.ingredientIds)s.inventory[id]=20;
    const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
    const errs=[];page.on('pageerror',e=>errs.push(e.message));
    try{
     await page.addInitScript(s=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(s)),s);
     await page.goto(url+'?render=3d&cb3=1&title=skip',{waitUntil:'domcontentloaded'});
     await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});
     const resume=page.locator('[data-t1="continue"]');if(await resume.count()&&await resume.isVisible())await resume.click();
     const expected=batch.map(f=>f.recipeId).sort();
     const inspect=async selector=>{
      await page.waitForFunction(({selector,expected})=>{const p=[...document.querySelectorAll(selector)];return p.length===expected.length&&p.map(i=>i.dataset.dishBase).sort().join(',')===expected.join(',')&&p.every(i=>i.complete&&i.naturalWidth===512&&i.parentElement.dataset.artReady==='true')},{selector,expected},{timeout:15000});
      for(const [w,h] of [[320,568],[375,667],[390,844],[430,932]]){
       await page.setViewportSize({width:w,height:h});
       const rows=await page.locator(selector).evaluateAll(imgs=>imgs.map(i=>{const a=i.parentElement,ir=i.getBoundingClientRect(),ar=a.getBoundingClientRect(),style=getComputedStyle(i);return {id:i.dataset.dishBase,width:ir.width,height:ir.height,fit:style.objectFit,transform:style.transform,inside:ir.left>=ar.left-1&&ir.right<=ar.right+1&&ir.top>=ar.top-1&&ir.bottom<=ar.bottom+1};}));
       assert.ok(rows.every(r=>r.width>=48&&r.height>=48&&r.fit==='contain'&&r.transform==='none'&&r.inside),JSON.stringify(rows));
       const overflow=await page.locator('.sheet-body').evaluate(el=>el.scrollWidth-el.clientWidth);assert.ok(overflow<=2,'dish sheet horizontal overflow '+overflow);
       if(w===320||w===430)await page.screenshot({path:out+'/art22d-'+(selector.includes('prep')?'prep':'menu')+'-'+offset+'-'+w+'.png'});
      }
     };
     await page.locator('.ui2-room-dock [data-act="ui2-menu"]').click();
     await inspect('.r3-active-deck img[data-dish-base]');
     await page.locator('.sheet-close[data-act="close-sheet"]').click();
     await page.locator('.ui2-room-dock [data-act="to-prep"]').click();
     await page.locator('.ui2-room-dock [data-act="ui2-prep"]').click();
     await inspect('.prep-items img[data-dish-base]');
     assert.deepEqual(errs,[]);
    }finally{await page.close();}
   }
  }
 // Use the actual CB3 trial room, not the migrated legacy URL, for each other cookware.
 for(const [v,ids,action] of [['POT',['chicken','mushroom'],'gentle'],['GRILL',['beef','garlic'],'brush'],['STEAM',['cloud_rice','chicken'],'vent']]){
  const q=newGame(15742);q.onboarding.enabled=false;
  if(v==='GRILL')q.kitchen.grillOwned=true;
  if(v==='STEAM'){q.activeWorld='cloud';q.cloudProgress={localCrew:true};q.menu=['cloud_rice_chicken','sour_rice','cloud_potato_rice'];q.recipes=Object.fromEntries(q.menu.map(id=>[id,72]));q.kitchen.steamerOwned=true;}
  for(const id of ids)q.inventory[id]=10;
  assert.equal(stageCB3Migration(q).status,'staged');assert.ok(activateCB3(q));q.cb3Trial=true;q.phase='research';q.nfStory={version:1,completed:['hearth.day1.opening','hearth.day1.departure','hearth.day1.research','hearth.day1.menu'],active:null};assert.ok(beginLiveResearch(q,ids,v));
  const p=await browser.newPage({viewport:{width:375,height:667},deviceScaleFactor:1,isMobile:true,hasTouch:true});const e=[];p.on('pageerror',x=>e.push(x.message));
  try{
   await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/**',async route=>{const name=new URL(route.request().url()).pathname.split('/').at(-1);if(!/^three[.a-z]+\.js$/.test(name))return route.abort();await route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:await readFile('node_modules/three/build/'+name,'utf8')});});
   await p.addInitScript(q=>localStorage.setItem('oddpot-cb3-trial-v1',JSON.stringify(q)),q);
   await p.goto(url+'?render=3d&cb3=1&title=skip&build=cb3-art19',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:25000});
   const c=p.locator('canvas[data-research-stage="live"][data-research-room="art17"][data-cookware="'+v+'"]');await c.waitFor({state:'visible',timeout:20000});assertART20Range(JSON.parse(await c.getAttribute('data-art20-range-contact')));assert.ok(Number(await c.getAttribute('data-art20-range-axis-error'))<.0001);assert.ok(Number(await c.getAttribute('data-art20-range-screen-slope'))<.0001);await p.waitForTimeout(800);if(v==='STEAM')assert.equal(await c.getAttribute('data-research-steam-lid-open'),'true');await p.screenshot({path:out+'/art19-live-before-'+v+'.png'});
   if(v==='GRILL'){for(const id of ids)await p.locator('[data-grill-thread="'+id+'"]').click();await p.locator('[data-grill-lane="middle"]').click();}
   else for(const id of ids)await p.locator('[data-live-drop="'+id+'"]').click();
   if(['POT','STEAM'].includes(v)){
    // An empty tray-flight list and radius 0 also describe the frame before any drop is painted.
    await p.waitForFunction(()=>{
     const state=document.querySelector('canvas[data-research-stage="live"]')?.dataset;
     return state?.researchTray==='[]'&&state.researchTrayFlights==='[]'&&Number(state.researchFoodRadius)>0;
    },null,{timeout:10000});
    const radius=Number(await c.getAttribute('data-research-food-radius'));
    console.log('ACTUAL '+v+' FOOD RADIUS',radius);
    assert.ok(radius>0&&radius<=.82,v+' portion envelope '+radius);
   }else{
    await p.waitForFunction(()=>document.querySelector('canvas[data-research-stage="live"]')?.dataset.researchTrayFlights==='[]',null,{timeout:10000});
   }
   if(v==='STEAM')await p.waitForFunction(()=>document.querySelector('canvas[data-research-stage="live"]')?.dataset.researchSteamLidOpen==='false',null,{timeout:10000});
   await p.screenshot({path:out+'/art19-live-settled-'+v+'.png'});
   await p.locator('[data-act="live-action:'+action+'"]').click();assert.ok(await p.locator('[data-act="live-action:'+action+'"]').isDisabled());await p.screenshot({path:out+'/art19-live-action-'+v+'.png'});
   await p.waitForFunction(()=>{const t=document.querySelector('#v063-clock,#v014c-clock');return t&&parseFloat(t.textContent)>=8.5;},null,{timeout:90000});
   await p.locator('[data-act="live-finish"]').click();const plate=p.locator('.r43-hero canvas[data-plated-type="'+v+'"]');await plate.waitFor({state:'visible',timeout:20000});assert.ok(Number(await plate.getAttribute('data-plated-pieces'))>=6);assert.equal(await plate.getAttribute('data-plated-liquid'),String(v==='POT'));await p.waitForTimeout(1200);await p.screenshot({path:out+'/art19-receipt-'+v+'.png'});
   await p.locator('[data-act="cb3-collect"]').click();const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('oddpot-cb3-trial-v1')));assert.ok(saved.lastCook?.cbCollected);for(const id of ids)assert.equal(saved.inventory[id],9);assert.deepEqual(e,[]);console.log('ART19 ACTUAL CB3 '+v+' PASS');
  }catch(err){await p.screenshot({path:out+'/art19-failure-'+v+'.png'}).catch(()=>{});throw err;}finally{await p.close();}
 }

 }
} // webgl:formal-first-day-cookware-and-camera:end

if (runWebgl('field')) { // webgl:legacy-departure-biomes-skills:start
 const expedition=newGame(15742);expedition.onboarding.enabled=false;expedition.phase='field';expedition.kitchen.mastery={...expedition.kitchen.mastery,POT:2};await load(expedition);
 await page.waitForFunction(()=>document.documentElement.dataset.oddpotDeparture3d==='active',null,{timeout:20000});
 const landArt=page.locator('canvas[data-oddpot-departure="landscape"]'),toolArt=page.locator('canvas[data-oddpot-departure="equipment"]');
 assert.equal(await page.locator('.z2c2-map-caption').count(),0);assert.ok(await page.locator('.z2c4-ecology').isVisible());
 assert.equal(await landArt.getAttribute('data-landscape'),'y5d');assert.ok(Number(await landArt.getAttribute('data-draw-calls'))>8);assert.equal(await toolArt.getAttribute('data-models'),'2');assert.match(await landArt.getAttribute('data-enemies'),/chicken/);assert.match(await landArt.getAttribute('data-enemies'),/boar/);assert.equal(await toolArt.getAttribute('data-portrait'),'z2c12');assert.equal(await toolArt.getAttribute('data-room'),'z2ed3a');assert.ok(Number(await toolArt.getAttribute('data-draw-calls'))>20,'actual room and chef geometry');assert.equal(await toolArt.getAttribute('data-level'),'1');assert.equal(await toolArt.getAttribute('data-upgrade-parts'),'0');const sizeBefore=await page.locator('.z2c2-map').boundingBox();const heroBefore=await page.locator('.z2c4-hero').boundingBox();
 assert.ok(await landArt.evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return new Set(Array.from({length:30},(_,i)=>d[(Math.floor(d.length/4*i/30))*4])).size>5;}));
 // HUD must never cover either map selector, including its visible touch target.
 const clear=await page.evaluate(()=>{const hud=document.querySelector('.ui2-hud'),map=document.querySelector('.z2c2-map'),gear=hud.querySelector('.hud-gear'),chips=[...hud.querySelectorAll('.ui2-hud-chip')],buttons=[...map.querySelectorAll('button[data-region]')],r=hud.getBoundingClientRect(),m=map.getBoundingClientRect(),g=gear.getBoundingClientRect();return {gap:m.top-r.bottom,gear:[g.width,g.height],row:chips.every(c=>Math.abs(c.getBoundingClientRect().top-chips[0].getBoundingClientRect().top)<2),buttons:buttons.map(b=>{const q=b.getBoundingClientRect();return {height:q.height,hit:b.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)),below:q.top>=r.bottom}})}});assert.ok(clear.gap>=2,JSON.stringify(clear));assert.ok(clear.row);assert.ok(clear.gear.every(x=>x>=44&&x<=46));assert.equal(clear.buttons.length,2);assert.ok(clear.buttons.every(b=>b.height>=44&&b.hit&&b.below),JSON.stringify(clear));
 await page.locator('button[data-region="forest"]').click();assert.equal(await page.locator('button[data-region="forest"]').getAttribute('aria-pressed'),'true');
 const frameStart=Number(await landArt.getAttribute('data-frames'));await page.waitForFunction(n=>Number(document.querySelector('canvas[data-oddpot-departure="landscape"]')?.dataset.frames)>=n+4,frameStart,{timeout:20000});assert.ok([30,60].includes(Number(await landArt.getAttribute('data-target-fps'))));
 await page.locator('button[data-region="spring"]').click();await page.waitForFunction(()=>document.querySelector('canvas[data-oddpot-departure="landscape"]')?.dataset.region==='spring',null,{timeout:10000});assert.match(await landArt.getAttribute('data-enemies'),/steam_crab/);assert.match(await landArt.getAttribute('data-enemies'),/pepper/);assert.equal(await page.locator('.z2c2-map-caption').count(),0);assert.equal(await page.locator('.z2c4-routes [data-route]').count(),2);assert.equal((await page.locator('.z2c2-map').boundingBox()).height,sizeBefore.height);
 await page.locator('[data-weapon="POT"]').click();await page.waitForFunction(()=>document.querySelector('canvas[data-oddpot-departure="equipment"]')?.dataset.selected==='POT',null,{timeout:10000});assert.equal(await toolArt.getAttribute('data-level'),'2');assert.ok(Number(await toolArt.getAttribute('data-upgrade-parts'))>0);assert.equal((await page.locator('.z2c4-hero').boundingBox()).height,heroBefore.height);assert.equal((await page.locator('.z2c2-map').boundingBox()).width,sizeBefore.width);
 await page.locator('.z2c4-loadout').scrollIntoViewIfNeeded();await page.screenshot({path:out+'/departure-portrait-z2c12-'+width+'.png'});await page.locator('.z2c2-map').scrollIntoViewIfNeeded();await page.screenshot({path:out+'/departure-ecology-z2c12-'+width+'.png'});
 await page.locator('[data-route="spring_safe"]').click();await page.waitForFunction(()=>document.documentElement.dataset.oddpotForest3d==='active',null,{timeout:20000});assert.equal(await page.locator('canvas[data-oddpot-departure]').count(),0);
 for(const zoneId of width===375?['herb_path','glow_mushroom','old_tree_edge','forest_garden','forest_secret','spore_gate','spore_roots']:['herb_path']){const f=newGame(15742);f.onboarding.enabled=false;f.phase='field';assert.ok(enterField(f,'safe'));if(zoneId!=='herb_path')Object.assign(f.field,buildFieldMap({...f,fieldZoneId:zoneId},'safe','mushroom'),{zoneId});startActionField(f);await load(f);await page.waitForFunction(()=>document.documentElement.dataset.oddpotForest3d==='active',null,{timeout:20000});const landscape=page.locator('canvas[data-oddpot-forest="3d"]');assert.equal(await landscape.getAttribute('data-biome'),zoneId);assert.equal(await landscape.getAttribute('data-landscape'),'y5d');assert.ok(Number(await landscape.getAttribute('data-landscape-vertices'))>5000);assert.ok(Number(await landscape.getAttribute('data-landscape-rim'))>20);assert.ok(Number(await landscape.getAttribute('data-landscape-batches'))<=20);if(zoneId==='herb_path')await checkSceneArea(page,'.action-forest');if(width===375&&zoneId==='herb_path')await checkThumb(page,'.action-forest','#field-stick');await page.screenshot({path:out+'/'+zoneId+'-'+width+'.png'});}
 // Y5a: all hot spring zones on the middle viewport; both real route starts on narrow/wide.
 for(const zoneId of width===375?['hot_spring_shallows','steam_crack','ember_edge','steam_lake','spring_market','ember_gate','ember_side']:['hot_spring_shallows','ember_edge']){
  const f=newGame(15742);f.onboarding.enabled=false;f.phase='field';const risk=['ember_edge','ember_gate','ember_side'].includes(zoneId),route=risk?'spring_risk':'spring_safe';
  assert.ok(enterField(f,route));Object.assign(f.field,buildFieldMap({...f,fieldZoneId:zoneId},route,risk?'chili':'potato'),{zoneId});
  if(['ember_gate','ember_side'].includes(zoneId)){f.field.segmentIndex=3;f.field.dangerCommitment=true;}
  assert.ok(startActionField(f));assert.equal(f.field.region,'spring');if(f.field.segmentIndex===3&&f.field.dangerCommitment)assert.ok(f.field.enemies.some(e=>e.kind==='boss_ember'));
  // Seed a real hazard warning phase; renderer must expose at least one native telegraph.
  const hz=f.field.hazards[0];if(hz)f.field.elapsed=(2.95-(hz.x%2)*1.7+4.2)%4.2;
  await load(f);await page.waitForFunction(()=>document.documentElement.dataset.oddpotForest3d==='active'||document.documentElement.dataset.oddpotForest3d==='fallback',null,{timeout:20000});
  if(hz)await page.waitForFunction(()=>Number(document.querySelector('canvas[data-oddpot-forest="3d"]')?.dataset.telegraphCount)>0,null,{timeout:10000});
  await page.screenshot({path:out+'/'+zoneId+'-'+width+'.png'});const spring=page.locator('canvas[data-oddpot-forest="3d"]');
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.oddpotForest3d),'active');assert.equal(await spring.getAttribute('data-biome'),zoneId);assert.equal(await spring.getAttribute('data-region'),'spring');assert.equal(await spring.getAttribute('data-landscape'),'y5d');assert.ok(Number(await spring.getAttribute('data-landscape-vertices'))>5000);assert.ok(Number(await spring.getAttribute('data-landscape-batches'))<=20);if(['hot_spring_shallows','steam_lake','spring_market'].includes(zoneId))assert.ok(Number(await spring.getAttribute('data-landscape-pools'))>=5);else assert.ok(Number(await spring.getAttribute('data-landscape-outcrops'))>0);
  const sourceBuild=(await readFile(new URL('../index.html',import.meta.url),'utf8')).match(/const build='([^']+)'/);assert.ok(sourceBuild,'entry declares its exact build');assert.equal((await page.locator('#oddpot-build-label').textContent()).split(' · ')[0],sourceBuild[1]);
 }
 // Y5c: actual player input triggers both new abilities in two real routes.
 if(width===375)for(const [type,route] of [['WOK','safe'],['POT','spring_safe'],['GRILL','safe']]){
  const f=newGame(15742);f.onboarding.enabled=false;f.phase='field';assert.ok(enterField(f,route));assert.ok(startActionField(f));const q=f.field;
  q.weapon={...q.weapon,type,level:1};q.attackCd=999;q.damageCd=999;q.obstacles=[];q.hazards=[];q.enemies=[{id:'y5c-target',kind:'chicken',x:q.pos.x+.65,y:q.pos.y,hp:8,maxHp:8,cooldown:999,warning:0,phase:0}];
  await load(f);await page.waitForFunction(()=>document.documentElement.dataset.oddpotForest3d==='active',null,{timeout:20000});
  if(type==='GRILL'){const grip=Number(await page.locator('canvas[data-oddpot-forest="3d"]').getAttribute('data-fork-grip-error'));assert.ok(grip<.0001,'both actual world-space grips on rigid fork');await page.screenshot({path:out+'/fork-idle-'+width+'.png'});}
  await page.locator('[data-act="skill"]').click();await page.waitForFunction(type=>document.querySelector('canvas[data-oddpot-forest="3d"]')?.dataset.skillKind===type,type,{timeout:5000,polling:'raf'});
  if(type==='POT'||type==='GRILL'){await page.waitForFunction(type=>{const c=document.querySelector('canvas[data-oddpot-forest="3d"]');return Number(c?.dataset.fluidCount)>0&&c.dataset.fluidKinds.includes(type==='POT'?'potErupt':'flame');},type,{timeout:5000,polling:'raf'});if(type==='GRILL'){const c=page.locator('canvas[data-oddpot-forest="3d"]');assert.ok(Number(await c.getAttribute('data-fork-grip-error'))<.0001);assert.equal(await c.getAttribute('data-fire-volume'),'1');await page.waitForFunction(()=>document.querySelector('canvas[data-oddpot-forest="3d"]')?.dataset.forkAxial==='1');const axis=(await c.getAttribute('data-fork-axis')).split(',').map(Number);assert.ok(Math.abs(axis[1])<.001,'spray shaft horizontal');}}
  await page.screenshot({path:out+'/skill-'+type+'-'+width+'.png'});
  if(type==='GRILL'){q.attackCd=0;await load(f);await page.waitForFunction(()=>{const c=document.querySelector('canvas[data-oddpot-forest="3d"]');return c?.dataset.forkAxial==='1'&&['thrust','extension'].includes(c.dataset.forkPhase)&&c.dataset.fluidKinds.includes('thrust');},null,{timeout:10000,polling:'raf'});assert.ok(Number(await page.locator('canvas[data-oddpot-forest="3d"]').getAttribute('data-fork-grip-error'))<.0001);const axis=(await page.locator('canvas[data-oddpot-forest="3d"]').getAttribute('data-fork-axis')).split(',').map(Number);assert.ok(Math.abs(axis[1])<.001,'real shaft horizontal at extension');await page.screenshot({path:out+'/fork-thrust-'+width+'.png'});}
 }
} // webgl:legacy-departure-biomes-skills:end
if (runWebgl('recovery')) { // webgl:delayed-renderer-and-scene-transition:start
 if(width===375){
  const home=newGame(15742);home.onboarding.enabled=false;home.phase='forecast';let release;const gate=new Promise(r=>release=r);
  await load(home,gate);
  try{await page.waitForFunction(()=>globalThis.__oddpotBuild?.boot==='ready',null,{timeout:20000});assert.equal(await page.locator('canvas[data-guest-count]').count(),0,'game boot independent of delayed optional module');
   // A transient 2D paint fault before the delayed 3D module arrives must not stop future frames.
   await page.evaluate(()=>{const original=CanvasRenderingContext2D.prototype.clearRect;window.__z2brFault=false;CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.id==='diner-canvas'&&!window.__z2brFault){window.__z2brFault=true;CanvasRenderingContext2D.prototype.clearRect=original;throw Error('injected transient diner paint fault');}return original.apply(this,args);};});
   await page.waitForFunction(()=>window.__z2brFault===true,null,{timeout:4000});}
  finally{release();}
  await page.waitForFunction(()=>document.documentElement.dataset.oddpot3d==='active',null,{timeout:20000});
  await page.evaluate(()=>window.__y6aTransitionToken='one-document');
  await page.locator('[data-act="to-field"]').first().click();
  await page.locator('[data-act="skip-field"]').first().click();
  await page.locator('[data-act="start-research"]').first().click();
  await page.waitForFunction(()=>document.documentElement.dataset.oddpotResearch3d==='active',null,{timeout:20000});
  assert.equal(await page.evaluate(()=>window.__y6aTransitionToken),'one-document');assert.equal(await page.locator('canvas[data-guest-count]').count(),0);await page.screenshot({path:out+'/y6a-home-to-research.png'});
 }
} // webgl:delayed-renderer-and-scene-transition:end
 assert.deepEqual(errors,[]);if(page)await page.close();
}
}
}finally{await browser?.close();server.kill();}
}
