import test from 'node:test';
import assert from 'node:assert/strict';
import {policy,suites,selectReleasePlan,evaluatePlannedGate,releasePlanHash,validateJobIdentity,verifyBaseHealth,verifyBaseJobs} from '../scripts/devops-release-plan.mjs';
const head='a'.repeat(40),runId='42',runAttempt='2';
const core='Core build and rules',visual=[core,'webgl-shadow-boot','webgl-shadow-title','webgl-visual-webkit'];
const risk={scope:'full',risk:'visual',reason:'exact paint',required:visual};
const evidence={runId:'1',head:'b'.repeat(40),tree:'c'.repeat(40)};
const fast={schema:1,keepAggregate:false,enabledRisks:['visual'],activationEvidence:evidence};
test('shadow disabled, trusted policy required, full coverage inventory cannot shrink',()=>{
 const initial=selectReleasePlan(risk,{policy:{schema:1,keepAggregate:true,enabledRisks:[],activationEvidence:null},trusted:true});assert.equal(initial.mode,'full');assert.ok(initial.required.includes('webgl-smoke'));assert.ok(initial.required.includes('webgl-visual-webkit'));
 const p=selectReleasePlan(risk,{policy:fast,trusted:true});assert.equal(p.mode,'visual');assert.deepEqual(new Set(p.required),new Set(visual));assert.equal(p.selected.length,3);assert.ok(p.excluded.includes('cb01'));
 assert.equal(selectReleasePlan(risk,{policy:fast,trusted:false}).mode,'full');
 assert.equal(selectReleasePlan({...risk,risk:'module'},{policy:fast,trusted:true}).mode,'full');
 assert.equal(selectReleasePlan({scope:'docs',risk:'docs'},{policy:fast,trusted:true}).mode,'docs');
 assert.equal(selectReleasePlan({scope:'docs',risk:'full'},{policy:fast,trusted:true}).mode,'full');
 assert.throws(()=>selectReleasePlan(risk,{policy:{...fast,activationEvidence:null},trusted:true}));
 assert.throws(()=>selectReleasePlan(risk,{policy:fast,suites:suites.slice(1),trusted:true}));
 assert.throws(()=>selectReleasePlan({...risk,required:[core,'unknown']},{policy:fast,trusted:true}));
});
const job=(name,conclusion='success',patch={})=>({name,status:'completed',conclusion,run_id:42,run_attempt:2,head_sha:head,...patch});
const payload=jobs=>({total_count:jobs.length,jobs});
test('exact planned gate: all identities, no unknown or duplicate checks, no false skips',()=>{
 const plan={...selectReleasePlan(risk,{policy:fast,trusted:true}),shadowHash:'shadow'};
 const ctx={plan,mode:'visual',planHash:releasePlanHash(plan),shadowHash:'shadow',classification:'success',docsResult:'skipped',core:'success',suitesResult:'success',runId,runAttempt,candidateHead:head};
 const jobs=[job('Change scope'),job('Document checks','skipped'),...plan.required.map(n=>job(n))];
 assert.ok(evaluatePlannedGate(payload(jobs),ctx).passed);
 for(const name of plan.required)for(const bad of [jobs.filter(j=>j.name!==name),[...jobs,job(name)],jobs.map(j=>j.name===name?job(name,'cancelled'):j),jobs.map(j=>j.name===name?job(name,'skipped'):j)])assert.equal(evaluatePlannedGate(payload(bad),ctx).passed,false,name);
 for(const j of [job('unknown'),job('cb01','failure'),job('cb01'),job('cb01','skipped',{run_attempt:1}),job('cb01','skipped',{head_sha:'d'.repeat(40)}),job('cb01','skipped',{run_id:43})])assert.equal(evaluatePlannedGate(payload([...jobs,j]),ctx).passed,false,j.name);
 assert.ok(evaluatePlannedGate(payload([...jobs,job('cb01','skipped')]),ctx).passed);
 for(const patch of [{mode:'full'},{planHash:'wrong'},{shadowHash:'wrong'},{classification:'failure'},{suitesResult:'skipped'},{candidateHead:'d'.repeat(40)},{runAttempt:3}])assert.equal(evaluatePlannedGate(payload(jobs),{...ctx,...patch}).passed,false);
 assert.equal(validateJobIdentity({...payload(jobs),total_count:jobs.length+1},ctx),false);
});
test('docs gate requires real skipped matrix and exact document success',()=>{
 const plan={...selectReleasePlan({scope:'docs',risk:'docs'}),shadowHash:'shadow'};
 const ctx={plan,mode:'docs',planHash:releasePlanHash(plan),shadowHash:'shadow',classification:'success',docsResult:'success',core:'skipped',suitesResult:'skipped',runId,runAttempt,candidateHead:head};
 const jobs=[job('Change scope'),job('Document checks'),job(core,'skipped'),job('suites','skipped')];
 assert.ok(evaluatePlannedGate(payload(jobs),ctx).passed);
 assert.equal(evaluatePlannedGate(payload([...jobs,job('webgl-smoke')]),ctx).passed,false);
});

test('fast release refuses unverified, pending or failed exact main baseline',()=>{
 const one=(path,id=1,patch={})=>({path,id,head_sha:head,head_branch:'main',event:'push',status:'completed',conclusion:'success',...patch});
 const release='.github/workflows/release-ci.yml',pub='.github/workflows/published-release.yml';
 const good=[one(release),one(pub,2)];
 assert.equal(verifyBaseHealth(good,head),true);
 for(const bad of [[good[0]], [...good,one(release,3,{conclusion:'failure'})], [...good,one(pub,3,{status:'in_progress',conclusion:null})], [good[0],one(pub,2,{head_sha:'b'.repeat(40)})], [good[0],one(pub,2,{event:'pull_request'})]])assert.equal(verifyBaseHealth(bad,head),false);
});

test('a document-only main success is not a verified gameplay baseline',()=>{
 const ci=[{name:'Core build and rules',status:'completed',conclusion:'success'}];
 const pub=[{status:'completed',conclusion:'success',steps:[{name:'Verify published version and actual public gameplay',status:'completed',conclusion:'success'}]}];
 assert.equal(verifyBaseJobs(ci,pub),true);
 assert.equal(verifyBaseJobs([{...ci[0],conclusion:'skipped'}],pub),false);
 assert.equal(verifyBaseJobs(ci,[{...pub[0],steps:[{...pub[0].steps[0],conclusion:'skipped'}]}]),false);
});
