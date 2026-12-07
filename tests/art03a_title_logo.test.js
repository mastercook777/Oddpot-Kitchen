import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const asset=readFileSync(new URL('../assets/brand/oddpot-title-cozy-v1.webp',import.meta.url));
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const offline=readFileSync(new URL('../standalone.html',import.meta.url),'utf8');
test('ART03A approved raster title and standalone embed are identical',()=>{assert.equal(createHash('sha256').update(asset).digest('hex'),'d6b059cbcf6c2e25d63faa93bdc3a2289f280e1383b999f2bf627e4923de6539');assert.equal(asset.toString('ascii',8,12),'WEBP');assert.ok(app.includes('data-title-logo="cozy-v1"'));assert.ok(app.includes('width="1024" height="768"'));assert.ok(offline.includes('data:image/webp;base64,'+asset.toString('base64')));});
