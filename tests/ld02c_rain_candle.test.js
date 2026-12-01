import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ldFxRain,ldRainNightFill} from '../src/restaurant_scene_v075.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('LD02C rainy night fill excludes morning, other weather, legacy and non-night phases',()=>{
 for(const phase of ['forecast','field','research','menu','prep','service','report','upgrade'])for(const id of ['rain','clear','mist','breeze',null])assert.equal(ldRainNightFill(id,phase),Number(id==='rain'&&['service','report','upgrade'].includes(phase)));
});
test('LD02C title has a taller moving rain volume with independent fixed impact',()=>{
 const b={x:-13,z:-13,w:26,d:24,height:6.8},a=Array.from({length:360},(_,i)=>ldFxRain(i,5,b)),c=Array.from({length:360},(_,i)=>ldFxRain(i,5.04,b));assert.ok(a.some(p=>p.y>6));assert.ok(a.filter((p,i)=>p.falling&&c[i].falling&&p.impactX===c[i].impactX&&p.y>c[i].y).length>50);
 for(const p of a)if(p.falling)assert.ok(Math.abs(p.x+p.dx*p.y-p.impactX)<1e-8);
});
test('LD02C removes frozen fallback and uses RGBA rather than darkening RGB; LD02D preserves only new tiny ripples',()=>{
 const app=read('src/app.js'),native=read('src/three_ld02_weather.js'),canvas=read('src/scenes_v04.js');assert.match(app,/else if\(weatherCanvas\)weatherCanvas\.remove\(\)/);assert.match(native,/new T.BufferAttribute\(colors,4\)/);assert.doesNotMatch(native,/j<12/);const part=canvas.slice(canvas.indexOf('export function drawLDWeather'),canvas.indexOf('export function drawField'));assert.doesNotMatch(part,/c\.ellipse\(rx,ry/);assert.match(part,/ldFxSplash\(r,i,j\)/);assert.match(part,/ldFxRipple\(r,i\)/);assert.match(native,/ldFxRipple\(r,i\)/);
});
