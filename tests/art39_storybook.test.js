import test from 'node:test';
import assert from 'node:assert/strict';
import {newCB3Trial} from '../src/engine.js';
import {nfStoryInit,nfStorySchedule,nfStoryActive,nfStoryAdvance} from '../src/narrative_nf01.js';
import {bookPage,bookMarkup,bookAdvance,bookReset} from '../src/storybook.js';
import {boardLetter} from '../src/street_panel.js';

function journey(){
 bookReset();
 const s=newCB3Trial();
 assert.ok(nfStoryInit(s));
 return s;
}
function read(s,shot,act='nf-next'){
 const d=nfStorySchedule(s),page=bookPage(d);
 assert.equal(page?.shot,shot);
 if(!bookAdvance(d,act))assert.ok(nfStoryAdvance(s));
 return page;
}
function evening(served=0,profit=-14){
 const s=journey();
 for(const shot of ['dawn','book','smile','open'])read(s,shot);
 s.phase='upgrade';
 s.report={absoluteDay:1,served,profit};
 return s;
}

test('ART39 opening turns the notebook within the original four saved lines',()=>{
 const s=journey(),before=structuredClone(s);
 const d=nfStorySchedule(s),page=bookPage(d);
 const markup=bookMarkup(d,page,'师傅',false);
 assert.match(markup,/data-nf-asset="kett"/);
 assert.match(markup,/data-nf-revealed="0"/);
 assert.match(markup,/class="nf-words nf-passage" data-act="nf-next"/);
 assert.match(markup,/翻开手记/);
 assert.match(markup,/师傅出门调查/);
 read(s,'dawn');
 const resumed=JSON.parse(JSON.stringify(s));
 assert.equal(nfStoryActive(resumed).cursor,1);
 assert.equal(read(resumed,'book').line.text,'客人记住的那一口，值得写下来。');
 read(resumed,'smile');
 read(resumed,'open');
 assert.equal(nfStorySchedule(resumed),null);
 assert.deepEqual(resumed.nfStory.completed,['hearth.day1.opening']);
 delete before.nfStory;delete resumed.nfStory;
 assert.deepEqual(resumed,before);
});

test('ART39 nightly ink follows real sales and earnings without pretending to have fed a guest',()=>{
 assert.match(read(evening(0),'ink').line.text,/难/);
 assert.match(read(evening(1,-3),'ink').line.text,/算账/);
 assert.match(read(evening(2,3),'ink').line.text,/第一页/);
});

test('ART39 both reactions meet the same visitor and book one appointment, with no night hire',()=>{
 for(const [act,path] of [['book-pot',['mistake','hello']],['book-turn',['turn']]]){
  const s=evening();
  read(s,'ink');read(s,'pot');
  const d=nfStorySchedule(s),before=structuredClone(s);
  const voice=bookMarkup(d,bookPage(d),'我会呀。',true);
  assert.match(voice,/book-turn/);assert.match(voice,/book-pot/);
  assert.doesNotMatch(voice,/阿火|data-nf-portrait="raccoon"|portraits\/raccoon/);
  read(s,'voice','nf-next'); // Advancing the text alone never chooses for the player.
  assert.equal(read(s,'voice',act).line.text,'我会呀。');
  for(const shot of path)read(s,shot);
  assert.deepEqual(s,before);
  assert.match(read(s,'hear').line.text,/唱两声/);
  assert.equal(nfStoryActive(s).cursor,1);
  read(s,'invite');
  const resumed=structuredClone(s);
  assert.match(read(resumed,'name').line.text,/我叫阿火，明早见/);
  assert.equal(nfStorySchedule(resumed),null);
  assert.equal(resumed.crew.helper.hired,false);
  assert.deepEqual(resumed.ledger,before.ledger);
  assert.deepEqual(resumed.inventory,before.inventory);
 }
});

test('ART39 refresh on a reaction permits another look without consuming the appointment',()=>{
 const s=evening();read(s,'ink');read(s,'pot');read(s,'voice','book-pot');
 assert.equal(bookPage(nfStoryActive(s)).shot,'mistake');
 const resumed=structuredClone(s);bookReset();
 read(resumed,'voice','book-turn');
 assert.equal(read(resumed,'turn').line.speaker,'门外的声音');
 bookReset();
});

test('ART39 morning invitation and unacquainted introduction resume at the original final cursor, then hire once',()=>{
 for(const met of [true,false]){
  let s=journey();s.day=2;
  s.nfStory.completed.push('hearth.day1.opening');
  if(met)s.nfStory.completed.push('hearth.crew.raccoon.meet');
  const start=structuredClone(s),d=nfStorySchedule(s);
  assert.equal(d.lines.length,met?6:2);
  assert.equal(bookPage(d).noMeet,!met);
  assert.equal(bookMarkup(d,bookPage(d),'',false).includes('data-book-no-meet="1"'),!met);
  const greeting=read(s,'return').line.text;
  if(met){
   assert.match(greeting,/赴约/);
   read(s,'question');read(s,'skill');
   const request=nfStoryActive(s);
   assert.match(bookMarkup(request,bookPage(request),'',false),/把勺柄转向他/);
   read(s,'request');read(s,'give');
  }else assert.doesNotMatch(greeting,/赴约|昨晚/);
  s=JSON.parse(JSON.stringify(s));bookReset();
  assert.equal(nfStorySchedule(s).cursor,met?5:1);
  assert.equal(s.crew.helper.hired,false);
  assert.deepEqual(s.ledger,start.ledger);
  read(s,met?'yes':'give');
  assert.equal(nfStorySchedule(s),null);
  assert.equal(nfStoryAdvance(s),false);
  assert.ok(s.crew.helper.hired&&s.crew.helper.onDuty);
  assert.equal(s.crew.helper.ldId,'raccoon');
  assert.equal(s.ledger.filter(x=>x.type==='crew_hire').length,1);
  assert.equal(s.coins,start.coins);assert.deepEqual(s.inventory,start.inventory);
  assert.match(boardLetter(s,{},false),/阿火帮我看火/);
  s.crew.helper.onDuty=false;
  assert.doesNotMatch(boardLetter(s,{},false),/敲门|帮我看火/);
  s.management.pledges={pages:[{day:1,served:true,sat:87,guest:'mushroom_ami',id:'chicken_stew'}]};
  assert.match(boardLetter(s,{},false),/阿米昨天吃的/);
 }
});

test('ART39 compact lessons leave the scene in place and do not replace other dialogues',()=>{
 const s=journey();s.nfStory.completed.push('hearth.day1.opening');
 s.phase='field';
 const d=nfStorySchedule(s),page=bookPage(d);
 assert.equal(page.shot,'lesson');
 assert.doesNotMatch(bookMarkup(d,page,'',false),/<canvas/);
 assert.equal(bookPage({...d,id:'hearth.crew.raccoon.travel'}),null);
 assert.equal(bookPage({...d,story:false}),null);
 assert.equal(bookPage(null),null);
 assert.equal(bookPage(nfStorySchedule(newCB3Trial())),null);
});
