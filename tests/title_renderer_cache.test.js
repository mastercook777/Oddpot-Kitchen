import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const exterior=readFileSync(new URL('../src/three_t1_exterior.js',import.meta.url),'utf8');
const script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
const revision=script.match(/const titleRevision='([^']+)'/)[1];
const urls=[...script.matchAll(/import\('(\.\/src\/three_t1_exterior\.js[^']+)'\)/g)].map(m=>m[1]);

test('title cache keys and actual renderer identity agree',()=>{
 assert.deepEqual(urls,['./src/three_t1_exterior.js?v='+revision,'./src/three_t1_exterior.js?v='+revision+'-r1']);
 assert.ok(exterior.includes("export const T1_RENDERER_REVISION='"+revision+"'"));
 assert.ok(exterior.includes("renderer.render(world.scene,world.camera);renderer.domElement.dataset.t1Revision=T1_RENDERER_REVISION"));
});

async function run(revisions){
 const loaded=[],enabled=[],elements=new Map();
 const element=()=>({hidden:false,addEventListener(){},textContent:''});
 const canvas={dataset:{t1Revision:''}};
 const document={documentElement:{dataset:{}},getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id);},createElement:element,body:{append(){}},querySelector(selector){return selector==='canvas[data-oddpot-title="3d"]'&&canvas.dataset.t1Revision?canvas:null;}};
 const ctx=vm.createContext({document,location:{search:'?render=3d&cb3=1'},URLSearchParams,console:{warn(){}},setTimeout(fn,ms){if(ms===900){queueMicrotask(fn);return 0;}return setTimeout(fn,ms);},clearTimeout,addEventListener(){},loadModule:async url=>{
  if(!url.includes('three_t1_exterior.js'))return Object.fromEntries(['enableY2','enableY3','enableY4b','enableZ2c3'].map(k=>[k,()=>{}]));
  loaded.push(url);const rev=revisions.shift();return {T1_RENDERER_REVISION:rev,enableT1(){enabled.push(rev);canvas.dataset.t1Revision=rev;}};
 }});
 vm.runInContext(script.replaceAll('()=>import(', '()=>loadModule(').replace(/\bboot\(\);\s*$/, 'start3D();'),ctx);
 await new Promise(resolve=>setImmediate(resolve));
 return {loaded,enabled,build:ctx.__oddpotBuild,label:elements.get('oddpot-build-label').textContent};
}

test('cached legacy title module is rejected and fresh retry is enabled',async()=>{
 const r=await run([undefined,revision]);
 assert.deepEqual(r.loaded,urls);assert.deepEqual(r.enabled,[revision]);assert.equal(r.build.rendererRevisions.title,revision);assert.equal(r.build.sceneErrors.title,undefined);assert.ok(r.label.endsWith('3D · '+revision.replace(/^cb3-/,'').toUpperCase()),'actual renderer label');
});
test('both stale title responses fail closed without enabling stale 3D',async()=>{
 const r=await run([undefined,'cb3-art06']);
 assert.deepEqual(r.loaded,urls);assert.deepEqual(r.enabled,[]);assert.equal(r.build.rendererRevisions.title,undefined);assert.match(r.build.sceneErrors.title,/外景资源版本不一致/);assert.equal(r.build.renderer,'2D · 3D恢复中');
});
test('fresh title renderer initializes without retry',async()=>{
 const r=await run([revision]);assert.deepEqual(r.loaded,[urls[0]]);assert.deepEqual(r.enabled,[revision]);assert.equal(r.build.rendererRevisions.title,revision);
});
