import test from 'node:test';
import assert from 'node:assert/strict';
import {researchCameraFrame,advanceResearchCamera,advancePrepItem,RESEARCH_CAMERA_MS,researchTrayPlan,advanceTrayContinuity,trayTransferPose} from '../src/three_y4b_research.js';
test('ART17B camera interpolation keeps start, midpoint, end and reverse continuous',()=>{for(const aspect of [.8,1,1.7]){const a=researchCameraFrame('prep',aspect),b=researchCameraFrame('live',aspect),initial=advanceResearchCamera(null,a,0),start=advanceResearchCamera(initial,b,100),mid=advanceResearchCamera(start,b,100+RESEARCH_CAMERA_MS/2),end=advanceResearchCamera(mid,b,100+RESEARCH_CAMERA_MS);assert.deepEqual(start.pose,a.pose);assert.equal(mid.progress,.5);mid.pose.forEach((v,i)=>assert.ok(Math.abs(v-(a.pose[i]+b.pose[i])/2)<1e-9));assert.deepEqual(end.pose,b.pose);assert.deepEqual(advanceResearchCamera(mid,a,450).pose,mid.pose);assert.deepEqual(advanceResearchCamera(start,b,101,true).pose,b.pose);assert.deepEqual(advanceResearchCamera(null,b,0).pose,b.pose);assert.equal(advanceResearchCamera(mid,researchCameraFrame('receipt',aspect),500).progress,1);}});
test('ART17B tray placement is visual only and settles, including reflow and reduced motion',()=>{const a=advancePrepItem(null,-.62,0),b=advancePrepItem(a,-.62,110),c=advancePrepItem(b,-.62,220);assert.ok(a.scale<b.scale&&b.scale<c.scale);assert.equal(c.scale,1);const d=advancePrepItem(c,0,250),e=advancePrepItem(d,0,470);assert.equal(d.x,-.62);assert.equal(e.x,0);assert.equal(advancePrepItem(null,0,0,true).scale,1);});

test('ART17C retains exact unused tray slots, including reversed drop and skewer order',()=>{
 const ids=['chicken','chili','garlic'],all=researchTrayPlan(ids,[]);
 assert.deepEqual(all,[{id:'chicken',x:-.62},{id:'chili',x:0},{id:'garlic',x:.62}]);
 assert.deepEqual(researchTrayPlan(ids,[{id:'chili'}]),[all[0],all[2]]);
 assert.deepEqual(researchTrayPlan(ids,ids.map(id=>({id}))),[]);
 assert.deepEqual(researchTrayPlan(ids,[{id:'garlic'},{id:'chicken'}]),[all[1]]);
 assert.deepEqual(ids,['chicken','chili','garlic']);
});
test('ART17C starts transfers only for observed real actions; no replay on direct restore or reduced motion',()=>{
 const ids=['chicken','chili'],all=researchTrayPlan(ids,[]),pending=researchTrayPlan(ids,[{id:'chili'}]);
 const prep=advanceTrayContinuity(null,all,[],0),live=advanceTrayContinuity(prep,all,[],650);
 assert.equal(live.flights.length,0);
 const drop=advanceTrayContinuity(live,pending,['chili'],700);
 assert.deepEqual(drop.flights,[{id:'chili',x:0,start:700,progress:0}]);
 const mid=advanceTrayContinuity(drop,pending,['chili'],910);
 assert.equal(mid.flights[0].progress,.5);
 assert.deepEqual(advanceTrayContinuity(mid,pending,['chili'],1120).flights,[]);
 assert.deepEqual(advanceTrayContinuity(null,pending,['chili'],700).flights,[]);
 assert.deepEqual(advanceTrayContinuity(live,pending,['chili'],700,true).flights,[]);
 const both=advanceTrayContinuity(drop,[],ids,800);
 assert.equal(both.flights.length,2);
 const from=[-1,0,2],to=[1,1,0];
 assert.deepEqual(trayTransferPose(from,to,0),from);
 assert.ok(trayTransferPose(from,to,.5)[1]>.5);
 trayTransferPose(from,to,1).forEach((v,i)=>assert.ok(Math.abs(v-to[i])<1e-9));
});

// ART18R: independently project the real prep window corners and tray centers.
test('ART18R prep camera retains the window and tray safe envelope on wide and short screens',()=>{
 const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const n=Math.hypot(...a);return a.map(x=>x/n);};
 const bounds=[[-2.73,1.41,-2.45],[-2.73,2.79,-2.45],[-1.57,1.41,-2.45],[-1.57,2.79,-2.45],[-.62,.31,1.86],[.62,.31,1.86]];
 for(const aspect of [.65,.8,1,1.2,1.35,1.5,1.7,2,2.4]){
  const [x,y,z,aim,half]=researchCameraFrame('prep',aspect).pose;
  const f=unit([-x,aim-y,-z]),right=unit(cross(f,[0,1,0])),up=cross(right,f);
  for(const v of bounds){const p=[v[0],v[1]-aim,v[2]],px=dot(p,right)/(half*aspect),py=dot(p,up)/half;assert.ok(Math.abs(px)<.98&&Math.abs(py)<.98,JSON.stringify({aspect,v,px,py}));}
 }
});
