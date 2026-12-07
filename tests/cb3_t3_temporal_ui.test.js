import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {oddpotPhaseHour} from '../src/celestial_clock.js';
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/formal_ui_v2.css',import.meta.url),'utf8');
const hour=new Function('oddpotPhaseHour',app.slice(app.indexOf('function t3WorkHour('),app.indexOf('function t3Workstation('))+';return t3WorkHour;')(oddpotPhaseHour);
test('T3 display clock preserves legacy and uses ART14 CB3 times',()=>{const s={cb3Trial:true,cycle:1,day:1};for(const p of ['forecast','field'])assert.equal(hour(p,s),'07:12');for(const p of ['research','menu']){assert.equal(hour(p),'12:00');assert.equal(hour(p,s),'14:00');assert.equal(hour(p,{...s,prepReachedDay:'1-1'}),'17:00');}assert.equal(hour('prep',s),'17:00');assert.equal(hour('service',s),'18:00');});
test('T3 semantics distinguish free navigation, research, and time boundary',()=>{for(const [act,kind] of [['ui2-depart','navigate'],['back-from-departure','navigate'],['start-research','core'],['to-menu','navigate'],['back-to-research','navigate'],['to-prep','advance'],['skip-field','alternate'],['t3-depart','advance']])assert.match(app,new RegExp("t3Tool\\('"+act+"',[^\\n]*?'"+kind+"'"));assert.ok(css.includes('.t3-advance'));assert.ok(css.includes('.t3-core'));assert.ok(app.includes('!canMenu(game)'));});
test('T3 route card selects before explicit departure; old entry retains direct route',()=>{const click=app.slice(app.indexOf("const route=e.target.closest('[data-route]')"),app.indexOf("const item=e.target.closest('[data-ingredient]')"));assert.match(click,/t3RouteDraft=route.dataset.route;render\(\)\}return\}const entered=enterField/);assert.ok(app.includes("if(act==='t3-depart'){if(formalCBChapter(game))t3EnterRoute(t3RouteDraft)"));assert.ok(app.includes("if(selectedRegion!==region.dataset.region)t3RouteDraft=''"));});

test('T3a preparation uses the same semantic component and existing opening guard',()=>{
 const prep=app.slice(app.indexOf('function prep(){'),app.indexOf('function prep(){')+2000);
 assert.match(prep,/t3Tool\('ui2-prep','cook','备餐','core'\)/);
 assert.match(prep,/t3Tool\('open','play','开始营业','advance',!preview.valid/);
 assert.match(app,/function t3Workstation\(\).*?\['forecast','menu','prep'\]/);
 assert.ok(css.includes('.stage:is(.forecast,.menu,.prep) .ui2-spot'));
 assert.ok(css.includes('.t3a-prop'));assert.ok(css.includes('.t3-utility'));
});

test('T3b full cycle visual scope is separate from the workstation clock',()=>{
 assert.equal(hour('report'),'02:00');assert.equal(hour('upgrade'),'02:00');
 assert.match(app,/formalCBChapter\(game\)\?'t3b-hearthcraft'/);
 assert.match(app,/t3Workstation\(\)\|\|\['report','upgrade'\]\.includes\(game.phase\)/);
 assert.match(app,/t3Tool\('to-upgrade','home','食堂成长','navigate'/);
 assert.match(app,/t3Tool\('next-day','next','迎接第 '\+\(totalBusinessDay\(game\)\+1\)\+' 天','advance'/);
 assert.match(app,/t3Tool\('growth-buy:'\+o.id,'coin','确认购买','core',!o.affordable\)/);
 assert.ok(css.includes('.t3b-hearthcraft[data-ui2-mode=service] .r3-service-band'));
 assert.ok(css.includes('.t3b-hearthcraft .z2ed1-growth-hotspot'));
});

test('T3c pairs dark and paper text tokens without changing time semantics',()=>{
 const tail=css.slice(css.indexOf('/* T3c'));
 const lum=h=>h.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
 const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 for(const [fg,bg] of [['fff1d2','3f5038'],['e4d5b5','3f5038'],['fff1d2','526a48'],['493321','ead5a8'],['654a30','e1c99b'],['594831','e0cda6'],['fff1d2','3a4b39'],['e4d5b5','3a4b39']])assert.ok(ratio(fg,bg)>=4.5,fg+' on '+bg);
 assert.ok(tail.includes('color:var(--hc-text-dark)!important'));assert.ok(tail.includes('.v075-finish'));assert.ok(tail.includes('[data-sheet-kind="crew"]'));assert.ok(tail.includes('[data-sheet-kind="ui2-menu"]'));
});

test('ART14A CTA priority does not change navigation or economy semantics',()=>{
 const tool=new Function('nfPrepRecommendation','game','esc','z2a2Icon',app.slice(app.indexOf('function t3Tool('),app.indexOf('function t3DepartureDock('))+';return t3Tool;')(()=>false,{},s=>s,()=>'<svg/>');
 for(const [act,kind] of [['ui2-depart','navigate'],['start-research','core'],['t3-depart','advance'],['to-prep','advance'],['open','advance'],['to-upgrade','navigate'],['next-day','advance']]){const html=tool(act,'x','test',kind);assert.ok(html.includes('t3-primary'));assert.ok(html.includes('data-cta-priority="primary"'));assert.ok(html.includes('data-time-action="'+kind+'"'));}
 for(const [act,kind] of [['to-menu','navigate'],['ui2-prep','core'],['back-from-departure','navigate']])assert.ok(tool(act,'x','test',kind).includes('data-cta-priority="secondary"'));
 assert.ok(tool('skip-field','x','test','alternate').includes('data-cta-priority="utility"'));assert.ok(tool('start-research','x','test','core',true).includes(' disabled '));assert.ok(css.includes('.t3a-prop.t3-primary'));
});
