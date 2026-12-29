import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {z2a2Icon,pantryGuestIcon} from '../src/ui_icons_z2a2.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('ART32 the painted pantry preserves a vector fallback, blank hearts and unlabelled controls',()=>{
 const cells=new Set();
 for(const key of ['market','bag','home','letter','coin','bento','ledger','wok','pot','steam','grill','rep','menu','star','soothe']){
  const icon=z2a2Icon(key);
  assert.match(icon,/aria-hidden="true"/);
  assert.match(icon,/<path /);
  const cell=icon.match(/--pantry-pos:([^"]+)/)?.[1];
  assert.ok(cell&&!cells.has(cell),key);
  cells.add(cell);
 }
 assert.match(z2a2Icon('heart','is-empty'),/is-empty/);
 assert.equal(z2a2Icon('bogus'),'');
 assert.equal(pantryGuestIcon('critic'),'');
 assert.ok(!z2a2Icon('pause').includes('pantry-pos'));
});

test('ART32 atlas survives offline packaging and only a decoded 8 by 6 grid replaces glyphs',async()=>{
 const atlas=readFileSync(new URL('../assets/ui/art32-pantry.webp',import.meta.url));
 assert.equal(atlas.toString('ascii',8,12),'WEBP');
 assert.ok(atlas.length<350000);
 assert.ok(read('standalone.html').includes('data:image/webp;base64,'+atlas.toString('base64')));
 for(const part of ['live','kitchen','sheets','base'])assert.ok(read('index.html').includes('art32_'+part+'.css'));
 let img;
 const oldImage=global.Image,oldDocument=global.document;
 try{
  global.Image=class{constructor(){img=this}};
  global.document={documentElement:{style:{setProperty(){}},dataset:{}}};
  const api=await import('../src/ui_icons_z2a2.js?art32-mock');
  img.naturalWidth=768;img.naturalHeight=480;img.onload();
  assert.equal(document.documentElement.dataset.pantry,undefined);
  img.naturalHeight=576;img.onload();
  assert.equal(document.documentElement.dataset.pantry,'ready');
  assert.match(api.pantryGuestIcon('gardener'),/pantry-bust/);
  assert.equal(api.pantryGuestIcon('unseen'),'');
 }finally{
  if(oldImage===undefined)delete global.Image;else global.Image=oldImage;
  if(oldDocument===undefined)delete global.document;else global.document=oldDocument;
 }
});
