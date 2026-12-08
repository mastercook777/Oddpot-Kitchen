import test from 'node:test';
import assert from 'node:assert/strict';
import {readBuildIdentity} from '../src/build_identity.js';
const sha='a'.repeat(40);
test('build identity accepts exact published commit and rejects unknown, stale and malformed metadata',()=>{
 assert.equal(readBuildIdentity({schema:1,commit:sha},sha),sha);
 assert.equal(readBuildIdentity({schema:1,commit:sha}),sha);
 for(const v of [null,{}, {schema:2,commit:sha},{schema:1,commit:''},{schema:1,commit:sha.slice(0,8)},{schema:1,commit:'g'.repeat(40)}])assert.throws(()=>readBuildIdentity(v));
 assert.throws(()=>readBuildIdentity({schema:1,commit:sha},'b'.repeat(40)));
});
