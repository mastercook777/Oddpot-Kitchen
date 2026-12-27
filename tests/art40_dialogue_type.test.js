import test from 'node:test';
import assert from 'node:assert/strict';
import {nfLineMarkup,nfRevealThrough,bookMarkup,bookPage} from '../src/storybook.js';

test('ART40 old webviews keep all glyphs in line and reveal only the unread ones',()=>{
 const html=nfLineMarkup('汤🍲<&。',1);
 assert.match(html,/<span class="nf-text" aria-hidden="true"><span>汤<\/span><span data-nf-unread>🍲<\/span>/);
 assert.equal(html.match(/data-nf-unread/g).length,4);
 assert.match(html,/&lt;.*&amp;/);
 const touched=[];
 const letters=Array.from('汤🍲<&。',(_,i)=>({
  hidden:i>0,hasAttribute(name){return name==='data-nf-unread'&&this.hidden},
  removeAttribute(name){assert.equal(name,'data-nf-unread');this.hidden=false;touched.push(i)}
 }));
 const node={children:letters,childElementCount:letters.length};
 nfRevealThrough(node,2);nfRevealThrough(node,2);
 assert.deepEqual(touched,[1]);
 nfRevealThrough(node,5);
 assert.deepEqual(touched.slice().sort(),[1,2,3,4]);
 assert(letters.every(c=>!c.hidden));
 nfRevealThrough(null);
});

test('ART40 original accessible book label, tap action and instant reduced-motion text',()=>{
 const line={speaker:'主厨',sprite:'chef',text:'客人记住的那一口，值得写下来。'};
 const d={story:true,id:'hearth.day1.opening',cursor:1,lines:[{},line]};
 const page=bookPage(d),writing=bookMarkup(d,page,'客',false);
 assert.match(writing,/aria-label="师傅的字迹。客人记住的那一口，值得写下来。 翻到第一页"/);
 assert.match(writing,/data-nf-revealed="0"/);
 assert.match(writing,/class="nf-words nf-passage" data-act="nf-next"/);
 const full=bookMarkup(d,page,line.text,true);
 assert.doesNotMatch(full,/data-nf-unread/);
 assert.match(full,/data-nf-revealed="1"/);
});

test('ART40 one paint range follows the original complete text node across ticks, taps and page swaps',async t=>{
 const original=Object.fromEntries(['CSS','Highlight','document'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 t.after(()=>{for(const [k,desc] of Object.entries(original))if(desc)Object.defineProperty(globalThis,k,desc);else delete globalThis[k]});
 const highlights=new Map();
 globalThis.CSS={highlights};
 globalThis.Highlight=class {constructor(range){this.range=range}};
 globalThis.document={createRange(){return {
  selectNodeContents(node){this.startContainer=node;this.end=node.data.length},
  setStart(node,offset){assert.equal(node,this.startContainer);this.offset=offset}
 }}};
 const {nfLineMarkup:line,nfRevealThrough:show}=await import('../src/storybook.js?range-test');
 const text='嗯🍲，好！',chars=Array.from(text);
 assert.equal(line(text,1),line(text,chars.length));
 const node={firstChild:Object.freeze({data:text})};
 show(node,1,chars);
 const active=highlights.get('oddpot-unread');
 assert.equal(active.range.offset,1);
 assert.equal(active.range.end,text.length);
 show(node,2,chars);
 assert.equal(highlights.get('oddpot-unread'),active);
 assert.equal(active.range.offset,3);
 const next={firstChild:Object.freeze({data:'下页。'})};
 show(next,1,Array.from(next.firstChild.data));
 assert.equal(highlights.size,1);
 assert.equal(highlights.get('oddpot-unread').range.startContainer,next.firstChild);
 show(next,3,Array.from(next.firstChild.data));
 assert.equal(highlights.size,0);
 show(node,2,chars);show(null);
 assert.equal(highlights.size,0);
});
