import test from 'node:test';
import assert from 'node:assert/strict';
import {nfPortraitAsset,nfPortraitMarkup,nfWarmPortraits} from '../src/nf_portrait_art.js';
test('NF13 warmup follows actual identities, two at a time, with bounded retention',async()=>{
 const savedImage=globalThis.Image,savedDoc=globalThis.document;
 const requests=[];let outstanding=0,peak=0;
 class FakeImage{
  set src(v){this.url=v;requests.push(this);outstanding++;peak=Math.max(peak,outstanding);}
  decode(){return Promise.resolve();}
  async finish(fail=false){outstanding--;if(fail)this.onerror?.();else this.onload?.();await Promise.resolve();await Promise.resolve();}
 }
 globalThis.Image=FakeImage;globalThis.document={hidden:false};
 const line=(sprite,speaker,actorId)=>({sprite,speaker,actorId});
 const kett=line('chef','主厨','kett'),ami=line('family','阿米','ami'),boro=line('adventurer','伯罗','boro'),bobo=line('regular','啵啵','bobo'),raccoon=line('raccoon','阿火','raccoon');
 try{
  nfWarmPortraits([line('family','匿名食客'),kett,kett,ami,boro,bobo,raccoon]);
  assert.equal(requests.length,2);assert.match(requests[0].url,/kett_bust/);
  await requests[0].finish();assert.match(requests[1].url,/ami_bust/);
  await requests[1].finish();await requests[2].finish();await requests[3].finish();
  assert.equal(requests.length,4);assert.equal(peak,2);
  nfWarmPortraits([kett,ami]);assert.equal(requests.length,4);
  globalThis.document.hidden=true;nfWarmPortraits([raccoon]);assert.equal(requests.length,4);
  globalThis.document.hidden=false;nfWarmPortraits([raccoon]);assert.equal(requests.length,5);await requests[4].finish(true);
  nfWarmPortraits([raccoon]);assert.equal(requests.length,5);
  nfWarmPortraits([boro]);assert.equal(requests.length,6);await requests[5].finish();
  assert.equal(nfPortraitAsset('family','匿名食客'),null);
  assert.match(nfPortraitMarkup('family','阿米','ami'),/ami_bust_neutral_v1.webp/);assert.match(nfPortraitMarkup('family','阿米','ami',true),/data-nf-managed="ami"/);
  assert.doesNotMatch(nfPortraitMarkup('family','匿名食客'),/<img/);
 }finally{if(savedImage===undefined)delete globalThis.Image;else globalThis.Image=savedImage;if(savedDoc===undefined)delete globalThis.document;else globalThis.document=savedDoc;}
});
