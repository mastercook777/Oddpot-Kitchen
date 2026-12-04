import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {classifyRaw,determineScope,validateDocuments,isDocPath,plainMarkdown} from '../scripts/devops-change-scope.mjs';
import {evaluateAdaptiveGate,requiredJobs} from '../scripts/devops-release-gate.mjs';
const z='0'.repeat(40),a='a'.repeat(40),b='b'.repeat(40);
const raw=(p,status='M',oldMode='100644',newMode='100644')=>`:${oldMode} ${newMode} ${status==='A'?z:a} ${status==='D'?z:b} ${status}\0${p}\0`;
const mode=(...rows)=>classifyRaw(Buffer.from(rows.join(''))).mode;
test('only regular Markdown under the explicit allowlist receives fast path',()=>{
 for(const p of ['AGENTS.md','README.md','CHANGELOG.md','docs/a.md','docs/archive/中文.md'])assert.equal(isDocPath(p),true,p);
 for(const p of ['src/a.md','docs/a.js','docs/.hidden.md','docs/.git/a.md','docs/a.md/evil.js','docs/../a.md','docs/a\\b.md','docs/a\nb.md','.github/workflows/release-ci.yml','index.html','assets/a.webp'])assert.equal(isDocPath(p),false,p);
 assert.equal(mode(raw('docs/a.md'),raw('README.md')),'docs');
 assert.equal(mode(raw('docs/a.md','A','000000'),raw('docs/b.md','D','100644','000000')),'docs');
 for(const p of ['src/app.js','assets/a.webp','scripts/build-standalone.py','.github/workflows/release-ci.yml','tests/a.test.js','standalone.html','package.json'])assert.equal(mode(raw('docs/a.md'),raw(p)),'full',p);
 assert.equal(mode(raw('docs/a.md','M','100644','100755')),'full');
 assert.equal(mode(raw('docs/a.md','A','000000','120000')),'full');
 assert.equal(mode(raw('docs/a.md','A','000000','160000')),'full');
 assert.equal(mode(''),'full');assert.equal(mode('broken'),'full');
 assert.equal(plainMarkdown(Buffer.from('# a\n---\ntext')),true);
 assert.equal(plainMarkdown(Buffer.from('---\npermalink: /index.html\n---\n')),false);
 assert.equal(plainMarkdown(Buffer.from([0xff])),false);
});
test('actual git push/PR trees: rename, mixed content, invalid baseline and manual full',()=>{
 const cwd=mkdtempSync(join(tmpdir(),'oddpot-scope-'));
 const git=(...args)=>execFileSync('git',args,{cwd,stdio:['ignore','pipe','pipe']}).toString().trim();
 const put=(p,s)=>writeFileSync(join(cwd,p),s);
 const commit=()=>{git('add','-A');git('commit','-qm','fixture');return git('rev-parse','HEAD');};
 try{
  git('init','-qb','main');git('config','user.email','fixture@example.invalid');git('config','user.name','Fixture');
  mkdirSync(join(cwd,'docs'));mkdirSync(join(cwd,'src'));put('docs/a.md','# initial\n');put('src/a.js','let n=1;\n');
  const base=commit();
  git('switch','-qc','feature');git('mv','docs/a.md','docs/b.md');put('docs/b.md','# revised\n');const head=commit();
  const doc=determineScope({event:'push',head,before:base,cwd});assert.equal(doc.mode,'docs');validateDocuments(doc,cwd);
  assert.equal(determineScope({event:'pull_request',head,cwd}).mode,'full');
  assert.equal(determineScope({event:'workflow_dispatch',head,cwd}).mode,'full');
  assert.equal(determineScope({event:'push',head,before:z,cwd}).mode,'full');
  git('switch','main');git('merge','--no-ff','feature','-m','merge');
  const merged=git('rev-parse','HEAD');
  assert.equal(determineScope({event:'pull_request',head:merged,cwd}).mode,'docs');
  put('src/a.js','let n=2;\n');put('docs/b.md','# next\n');const mixed=commit();
  assert.equal(determineScope({event:'push',head:mixed,before:merged,cwd}).mode,'full');
  assert.equal(determineScope({event:'push',head:mixed,before:mixed,cwd}).mode,'full');
  assert.equal(determineScope({event:'push',head:mixed,before:'f'.repeat(40),cwd}).mode,'full');
  symlinkSync('../src/a.js',join(cwd,'docs/link.md'));const link=commit();
  assert.equal(determineScope({event:'push',head:link,before:mixed,cwd}).mode,'full');
  put('docs/front.md','---\npermalink: /index.html\n---\n');const front=commit();
  assert.equal(determineScope({event:'push',head:front,before:link,cwd}).mode,'full');
  git('rm','docs/front.md');const removed=commit();
  assert.equal(determineScope({event:'push',head:removed,before:front,cwd}).mode,'full');
  put('docs/b.md','# bad  \n');const bad=commit();
  const badScope=determineScope({event:'push',head:bad,before:removed,cwd});assert.equal(badScope.mode,'docs');assert.throws(()=>validateDocuments(badScope,cwd));
 }finally{rmSync(cwd,{recursive:true,force:true});}
});
const job=(name,conclusion='success')=>({name,status:'completed',conclusion});
test('docs gate requires actual classification + validation and rejects incorrect or missing evidence',()=>{
 const ctx={mode:'docs',recomputed:'docs',classification:'success',docs:'success',core:'skipped',suites:'skipped'};
 const jobs=[job('Change scope'),job('Document checks'),job('Core build and rules','skipped'),job('suites','skipped')];
 assert.equal(evaluateAdaptiveGate(jobs,ctx).passed,true);
 for(const patch of [{recomputed:'full'},{classification:'failure'},{docs:'skipped'},{core:'success'},{suites:'cancelled'},{mode:'unknown'}])assert.equal(evaluateAdaptiveGate(jobs,{...ctx,...patch}).passed,false);
 assert.equal(evaluateAdaptiveGate(jobs.filter(j=>j.name!=='Document checks'),ctx).passed,false);
 assert.equal(evaluateAdaptiveGate([...jobs,job('Document checks')],ctx).passed,false);
 assert.equal(evaluateAdaptiveGate([...jobs,job('webgl-smoke','failure')],ctx).passed,false);
 assert.equal(evaluateAdaptiveGate([...jobs,job('webgl-smoke')],ctx).passed,false);
});
test('full gate retains every existing job and rejects missing/failed/duplicate checks',()=>{
 const ctx={mode:'full',recomputed:'full',classification:'success',docs:'skipped',core:'success',suites:'success'};
 const jobs=[job('Change scope'),job('Document checks','skipped'),...requiredJobs.map(n=>job(n))];
 assert.equal(requiredJobs.length,20);assert.equal(evaluateAdaptiveGate(jobs,ctx).passed,true);
 for(const name of requiredJobs){
  assert.equal(evaluateAdaptiveGate(jobs.filter(j=>j.name!==name),ctx).passed,false);
  assert.equal(evaluateAdaptiveGate([...jobs,job(name)],ctx).passed,false);
  assert.equal(evaluateAdaptiveGate(jobs.map(j=>j.name===name?job(name,'cancelled'):j),ctx).passed,false);
 }
 assert.equal(evaluateAdaptiveGate(jobs,{...ctx,recomputed:'docs'}).passed,false);
});
