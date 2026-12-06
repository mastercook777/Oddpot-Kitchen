import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const asset=readFileSync(new URL('../assets/brand/oddpot-title-v3.webp',import.meta.url));
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../standalone.html',import.meta.url),'utf8');
test('ART03A approved raster title and standalone embed are identical',()=>{assert.equal(createHash('sha256').update(asset).digest('hex'),'41e7ff5a03d6b566982caefcc9a0497e03cc6c870044f3ac2b4291fd48b62d6d');assert.equal(asset.toString('ascii',8,12),'WEBP');assert.ok(app.includes('data-title-logo="v3"'));assert.ok(app.includes('width="1024" height="758"'));assert.ok(offline.includes('data:image/webp;base64,'+asset.toString('base64')));});
