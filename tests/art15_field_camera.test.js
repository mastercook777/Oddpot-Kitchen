import test from 'node:test';
import assert from 'node:assert/strict';
import {y3CameraFrame,y3CameraPose,y3CameraProfile} from '../src/three_y3_forest.js';
import {fieldCamera} from '../src/field_camera_v011b1.js';
test('ART16 defaults to C only for explicit CB3, preserves A/B and unknown fallback',()=>{
 assert.equal(y3CameraProfile('?cb3=1&fieldCameraLab=b',true),'b');
 assert.equal(y3CameraProfile('?cb3=1&fieldCameraLab=c',true),'c');
 assert.equal(y3CameraProfile('?cb3=1',true),'c');assert.equal(y3CameraProfile('?cb3=1&fieldCameraLab=a',true),'a');
 for(const [q,cb3] of [['?fieldCameraLab=c',true],['?cb3=1&fieldCameraLab=c',false],['?cb3=1&fieldCameraLab=d',true]])assert.equal(y3CameraProfile(q,cb3),'a');
});
test('ART15 original ground coverage across portrait viewports, shake and edge positions',()=>{
 const baseSin=Math.sin(55*Math.PI/180);
 for(const [w,h] of [[320,360],[375,520],[390,540],[430,680]])for(const pos of [{x:.5,y:.5},{x:6,y:8},{x:11.5,y:15.5}]){
  const cam=fieldCamera({worldVersion:'0.11-B1',worldW:12,worldH:16,pos},w,h),v=y3CameraFrame(cam,w,h,3,-2);
  for(const id of ['a','b','c']){
   const p=y3CameraPose(v,id),rad=p.pitch*Math.PI/180,si=Math.sin(rad),co=Math.cos(rad);
   assert.ok(Number.isFinite(p.distance)&&p.distance>0);
   for(const dx of [-v.halfW,0,v.halfW])for(const dy of [-v.halfH,0,v.halfH]){
    const dz=dy/baseSin,den=p.fov?(p.distance-co*dz)*Math.tan(p.fov*Math.PI/360):p.halfH;
    const x=p.fov?dx/(den*p.aspect):dx/p.halfW,y=-si*dz/den;
    assert.ok(Math.abs(x)<=1+1e-9&&Math.abs(y)<=1+1e-9,id+' ground coverage');
    if(id!=='c'){assert.ok(Math.abs(x-dx/v.halfW)<1e-9);assert.ok(Math.abs(y+dy/v.halfH)<1e-9);}
   }
  }
 }
});
