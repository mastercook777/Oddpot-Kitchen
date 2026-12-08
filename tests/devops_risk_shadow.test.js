import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {determineRisk,localPaintOnly,localModuleOnly,riskPlanHash} from '../scripts/devops-risk-shadow.mjs';
const entry='<head><style>\n.art21-boot-stage{background:#112233;color:#abcdef}\nbody{color:#112233}\n</style></head><script>const a=1;</script>';
const palette="export function makeT1World(T){\n const sky=new T.HemisphereLight('#e1ecf3','#56663e',1.0),sun=new T.DirectionalLight('#ffe2b2',3.1);\n return sky;\n}";
test('visual shadow only permits exact existing paint selectors and hex value substitutions',()=>{
 const good=entry.replace('#112233','#999999');assert.ok(localPaintOnly(entry,good));
 for(const bad of [good.replace('a=1','a=2'),good.replace('body{color:#112233}','body{color:#999999}'),good.replace('color:#abcdef','width:20px'),good.replace('background:#999999','background:url(/x)'),good.replace('.art21-boot-stage','.other'),good.replace('</style>','</style><style>body{color:red}</style>')])assert.equal(localPaintOnly(entry,bad),false,bad);
 assert.ok(localModuleOnly(palette,palette.replace('#e1ecf3','#eeeeee')));
 for(const bad of [palette.replace('1.0','2.0'),palette.replace('return sky','return sun'),palette.replace('makeT1World','other'),palette+'\nimport x from "x";'])assert.equal(localModuleOnly(palette,bad),false);
});
test('real Git trees: full fallback for shared, mixed, unknown, test, binary and base anomalies',()=>{
 const cwd=mkdtempSync(join(tmpdir(),'oddpot-risk-')),git=(...a)=>execFileSync('git',a,{cwd,stdio:['ignore','pipe','pipe']}).toString().trim();
 const put=(p,s)=>writeFileSync(join(cwd,p),s);
 const commit=()=>{git('add','-A');git('commit','-qm','fixture');return git('rev-parse','HEAD');};
 try{
  git('init','-qb','main');git('config','user.email','fixture@example.invalid');git('config','user.name','Fixture');mkdirSync(join(cwd,'docs'));mkdirSync(join(cwd,'src'));mkdirSync(join(cwd,'tests'));
  put('index.html',entry);put('src/three_t1_exterior.js',palette);put('src/shared.js','let x=1;');put('docs/a.md','# a');put('tests/a.test.js','x');const base=commit();
  const plan=(head,before=base,event='push')=>determineRisk({event,head,before,cwd});
  put('docs/a.md','# b');const docs=commit();assert.equal(plan(docs).risk,'docs');
  put('index.html',entry.replace('#112233','#999999'));const visual=commit();let p=plan(visual,docs);assert.equal(p.risk,'visual');assert.equal(p.scope,'full');assert.ok(p.tree&&p.baseTree);assert.equal(riskPlanHash(p),riskPlanHash(plan(visual,docs)));
  put('src/three_t1_exterior.js',palette.replace('#e1ecf3','#eeeeee'));const module=commit();assert.equal(plan(module,visual).risk,'module');assert.equal(plan(module,docs).risk,'full');
  put('src/shared.js','let x=2;');const shared=commit();assert.equal(plan(shared,module).risk,'full');
  put('tests/a.test.js','y');const tested=commit();assert.equal(plan(tested,shared).risk,'full');
  put('src/three_t1_exterior.js',Buffer.from([255,0,4]));const binary=commit();assert.equal(plan(binary,tested).risk,'full');
  assert.equal(plan(binary,'0'.repeat(40)).risk,'full');assert.equal(plan(binary,tested,'workflow_dispatch').risk,'full');
  put('docs/a.md','---\npermalink: /x\n---\n');const front=commit();assert.equal(plan(front,binary).risk,'full');
 }finally{rmSync(cwd,{recursive:true,force:true});}
});
