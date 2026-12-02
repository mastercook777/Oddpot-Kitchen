import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nfDialoguePortraitMarkup,nfPortraitMarkup} from '../src/nf_portrait_art.js';
const portraits=[["kett","chef","主厨","assets/portraits/kett_bust_neutral_v1.webp"],["ami","family","阿米","assets/portraits/ami_bust_neutral_v2.png"],["boro","adventurer","伯罗","assets/portraits/boro_bust_neutral_v1.webp"],["bobo","regular","啵啵","assets/portraits/bobo_bust_neutral_v1.webp"]];
test('NF02B only approved named dialogue speakers use original transparent bitmap art',()=>{
 for(const [id,sprite,speaker,path] of portraits){
  const markup=nfDialoguePortraitMarkup({sprite,speaker});
  assert.ok(markup.includes('data-nf-portrait="'+sprite+'"'));
  assert.ok(markup.includes('data-nf-asset="'+id+'"'));
  assert.ok(markup.includes(path));
  assert.ok(markup.includes('preserveAspectRatio="xMidYMax meet"'));
 }
 for(const line of [{sprite:'family',speaker:'其他食客'},{sprite:'mushroom',speaker:'阿米'},{sprite:'adventurer',speaker:'其他矿工'},{sprite:'regular',speaker:'其他客人'},{sprite:'raccoon',speaker:'伙伴'},{sprite:null,speaker:'旁白'}])assert.equal(nfDialoguePortraitMarkup(line),nfPortraitMarkup(line.sprite));
 assert.equal(nfDialoguePortraitMarkup(null),'');
});
test('NF02B repository images contain alpha channels and exact offline byte copies',()=>{
 const offline=readFileSync(new URL('../standalone.html',import.meta.url),'utf8');
 for(const [id,,,path] of portraits){
  const data=readFileSync(new URL('../'+path,import.meta.url));
  if(path.endsWith('.png')){
   assert.equal(data.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
   assert.equal(data.readUInt32BE(16),1312);assert.equal(data.readUInt32BE(20),1199);assert.equal(data[25],6);
  }else{
   assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',12,16),'VP8X');
   assert.ok(data[20]&16);assert.equal(data.readUIntLE(24,3)+1,768);assert.equal(data.readUIntLE(27,3)+1,1024);
   assert.ok(data.includes(Buffer.from('ALPH')));
  }
  assert.ok(offline.includes('data:'+(path.endsWith('.png')?'image/png':'image/webp')+';base64,'+data.toString('base64')),id+' offline bytes');
 }
});
