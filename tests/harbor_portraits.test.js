import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {harborPortrait,harborPortraitSrc,warmHarborPortraits} from '../src/harbor_portraits.js';
import {HARBOR_TALES} from '../src/harbor_tales.js';

const cast={helper:'alan',waiter:'xiaoyu',waiter2:'xiaolan',helper2:'xiaoqi',judge:'baiting',pilot:'laolu'};

test('CLOUD02 every speaking role has unique transparent 3:4 artwork',()=>{
 const seen=new Set();
 for(const [id,name] of Object.entries({...cast,grain:'mailli',chef:'kett'})){
  const poses=id==='chef'?['neutral','listen','shy','read','wonder','joy']:['neutral',id==='grain'?'wary':'focus','joy'];
  for(const mood of poses){
   const src=harborPortraitSrc(id,{mood});
   if(Object.hasOwn(cast,id))assert.ok(src.endsWith('/port_'+name+'_bust_'+mood+'_v1.webp'));
   else assert.ok(src.includes('/'+name+'_'));
   const b=readFileSync(new URL(src));
   assert.equal(b.toString('ascii',0,4),'RIFF',src);
   assert.equal(b.toString('ascii',8,16),'WEBPVP8X',src);
   assert.ok(b[20]&16,'missing alpha for '+src);
   assert.equal(b.readUIntLE(24,3)+1,768,src);
   assert.equal(b.readUIntLE(27,3)+1,1024,src);
   const hash=createHash('sha256').update(b).digest('hex');
   assert.ok(!seen.has(hash),src);seen.add(hash);
  }
 }
 assert.equal(seen.size,27);
});

test('CLOUD02 use the current speaker, including a role switch and the silent stage direction',()=>{
 const used=new Set();
 for(const [tale,t] of Object.entries(HARBOR_TALES)){
  for(const [i,[speaker]] of t.lines.entries()){
   const page={tale,index:i+1};
   const markup=harborPortrait(speaker,page);
   if(['scene','letter'].includes(speaker)){assert.equal(markup,'');continue}
   assert.ok(markup.includes('data-port-portrait="'+speaker+'"'));
   assert.ok(markup.includes('src="'+harborPortraitSrc(speaker,page)+'"'));
   used.add(harborPortraitSrc(speaker,page));
  }
 }
 for(const id of Object.keys(cast))for(const mood of ['neutral','focus','joy']){
  assert.ok(used.has(harborPortraitSrc(id,{mood})),id+' '+mood);
 }
 assert.match(harborPortrait('waiter',{tale:'return',index:3}),/data-expression="focus"/);
 assert.match(harborPortrait('helper',{tale:'traces',index:3}),/data-expression="focus"/);
 assert.match(harborPortrait('helper',{tale:'rendezvous',index:4}),/data-expression="joy"/);
 assert.match(harborPortrait('pilot',{tale:'hoist',index:3,mood:'joy'}),/data-expression="joy"/);
 assert.match(harborPortrait('chef',{tale:'lease',index:2}),/kett_wonder_bust/);
 assert.match(harborPortrait('grain',{tale:'tin',index:1}),/mailli_wary_bust/);
});

test('CLOUD02 a letter, a rescue and a child’s drawing each change the speaker’s reaction',()=>{
 const expressions=tale=>HARBOR_TALES[tale].lines.map(([id],i)=>
  harborPortrait(id,{tale,index:i+1}).match(/data-expression="([a-z]+)"/)?.[1]||'');
 assert.equal(expressions('lease')[2],'wary');
 assert.deepEqual(expressions('drying'),['neutral','shy','focus','joy']);
 assert.deepEqual(expressions('knot'),['joy','','read']);
 assert.deepEqual(expressions('favor'),['neutral','','read','joy','focus']);
 assert.deepEqual(expressions('drawing'),['joy','','joy','neutral']);
 assert.equal(expressions('pilot')[2],'joy');
 assert.equal(expressions('atlas')[2],'joy');
});

test('CLOUD02 offline edition embeds the complete portrait cast',()=>{
 const bundle=readFileSync(new URL('../standalone.html',import.meta.url),'utf8');
 for(const id of [...Object.keys(cast),'grain','chef']){
  const moods=id==='chef'?['neutral','listen','shy','read','wonder','joy']:['neutral',id==='grain'?'wary':'focus','joy'];
  for(const mood of moods){
   const data=readFileSync(new URL(harborPortraitSrc(id,{mood})));
   assert.ok(bundle.includes('data:image/webp;base64,'+data.toString('base64')),id+' '+mood);
  }
 }
});

test('CLOUD02 badges, missing art and restricted prefetch remain presentation-only',()=>{
 for(const id of [null,undefined,'','unknown','constructor','__proto__','chef" onclick="x'])assert.equal(harborPortrait(id),'');
 const badge=harborPortrait('helper',{mode:'badge',tale:'sign',index:3});
 assert.match(badge,/port-portrait-badge/);assert.match(badge,/loading="lazy"/);
 assert.match(badge,/data-expression="neutral"/);
 assert.match(badge,/onerror="this.parentElement.hidden=true"/);
 assert.doesNotMatch(harborPortrait('chef',{mode:'"bad',mood:'__proto__'}),/bad|__proto__/);
 const sources=[];
 try{
  globalThis.Image=class { set src(v){sources.push(v)} };
  warmHarborPortraits(['scene',null,'pilot','pilot',{speaker:'chef',mood:'read'},'helper']);
  assert.deepEqual(sources,[harborPortraitSrc('pilot'),harborPortraitSrc('chef',{mood:'read'})]);
  warmHarborPortraits(['pilot',{speaker:'chef',mood:'read'}]);
  assert.equal(sources.length,2);
 }finally{delete globalThis.Image}
});
