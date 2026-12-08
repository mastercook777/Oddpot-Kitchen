import {readFileSync,appendFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {determineRisk,riskPlanHash} from './devops-risk-shadow.mjs';
const policyBytes=readFileSync(new URL('./devops-release-policy.json',import.meta.url));
const suiteBytes=readFileSync(new URL('./devops-suite-plan.json',import.meta.url));
export const policy=JSON.parse(policyBytes);
export const suites=JSON.parse(suiteBytes);
const hash=x=>createHash('sha256').update(x).digest('hex');
const originalNames=Object.freeze(["unit-tests","cb01","workshop-v1","workshop-v2","restaurant-browser","management-browser","employee-art-browser","real-restaurant-queue-and-growth","queue-target-browser","staffed-third-kitchen","shared-kitchen","restaurant-star-two","four-market-acceptance","ecology","first-loop","ui-journey","grill-journey","cloud-journey","webgl-smoke","webgl-shadow-geometry","webgl-shadow-boot","webgl-shadow-title","webgl-shadow-diner","webgl-shadow-cooking","webgl-shadow-field","webgl-shadow-recovery","webgl-shadow-journey","webgl-visual-webkit"]);
export const sensitivePaths=Object.freeze(['.github/workflows/release-ci.yml','scripts/devops-change-scope.mjs','scripts/devops-risk-shadow.mjs','scripts/devops-risk-rules.json','scripts/devops-release-plan.mjs','scripts/devops-release-policy.json','scripts/devops-suite-plan.json','scripts/devops-release-gate.mjs']);
const core='Core build and rules',docs='Document checks';
export function selectReleasePlan(risk,{policy:settings=policy,suites:matrix=suites,trusted=false}={}){
 if(settings.schema!==1||typeof settings.keepAggregate!=='boolean'||!Array.isArray(settings.enabledRisks)||settings.enabledRisks.some(x=>!['visual','module'].includes(x))||new Set(settings.enabledRisks).size!==settings.enabledRisks.length)throw Error('invalid release policy');
 const names=matrix.map(s=>s.name);
 if(names.length!==originalNames.length||new Set(names).size!==names.length||originalNames.some(n=>!names.includes(n))||matrix.some(s=>!s.commands||!s.artifact||!s.paths))throw Error('suite inventory differs from reviewed coverage');
 const activated=settings.enabledRisks.length>0||!settings.keepAggregate;
 if(activated&&(!settings.activationEvidence||!/^\d+$/.test(String(settings.activationEvidence.runId))||!/^[a-f0-9]{40}$/.test(settings.activationEvidence.head||'')||!/^[a-f0-9]{40}$/.test(settings.activationEvidence.tree||'')))throw Error('activation requires recorded verified shadow evidence');
 const all=[core,...names],full=all.filter(x=>settings.keepAggregate||x!=='webgl-smoke');
 let mode='full',reason='full conservative release coverage',required=full;
 if(risk.scope==='docs'&&risk.risk==='docs'){mode='docs';reason='verified ordinary Markdown';required=[docs];}
 else if(trusted&&risk.scope==='full'&&settings.enabledRisks.includes(risk.risk)&&['visual','module'].includes(risk.risk)){
  if(!Array.isArray(risk.required)||!risk.required.includes(core)||risk.required.some(n=>!full.includes(n))||new Set(risk.required).size!==risk.required.length)throw Error('invalid proposed dependency closure');
  mode=risk.risk;reason=risk.reason;required=full.filter(n=>risk.required.includes(n));
 }
 const excluded=[docs,...all].filter(n=>!required.includes(n));
 const selected=matrix.filter(x=>required.includes(x.name));
 // GitHub evaluates the job-level if before expanding a matrix. Keep valid inert JSON for docs.
 const outputMatrix={include:selected.length?selected:[matrix[0]]};
 return {mode,reason,required,excluded,matrix:outputMatrix,selected:selected.map(s=>s.name),trusted,shadowRisk:risk.risk};
}
function trustedBase(risk,cwd){
 if(!risk.base||!risk.head)return false;
 try{
  execFileSync('git',['diff','--quiet',risk.base,risk.head,'--',...sensitivePaths],{cwd,stdio:'ignore'});
  for(const p of sensitivePaths)execFileSync('git',['cat-file','-e',risk.base+':'+p],{cwd,stdio:'ignore'});
  return true;
 }catch{return false;}
}
// Fast release requires both trusted code and a verified main baseline.
// This checks the newest exact-SHA native push attempt for each required workflow.
function baseRuns(runs,base){
 return ['.github/workflows/release-ci.yml','.github/workflows/published-release.yml'].map(path=>runs.filter(r=>r.path===path&&r.head_sha===base&&r.head_branch==='main'&&r.event==='push').sort((a,b)=>b.id-a.id)[0]);
}
export function verifyBaseHealth(runs,base){
 return baseRuns(runs,base).every(latest=>latest?.status==='completed'&&latest.conclusion==='success');
}
export function verifyBaseJobs(ci,pub){
 return ci.some(j=>j.name==='Core build and rules'&&j.status==='completed'&&j.conclusion==='success')&&pub.some(j=>j.status==='completed'&&j.conclusion==='success'&&j.steps?.some(s=>s.name==='Verify published version and actual public gameplay'&&s.status==='completed'&&s.conclusion==='success'));
}
function queryBaseHealth(base){
 try{
  if(!/^[0-9a-f]{40}$/.test(base)||!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(process.env.GITHUB_REPOSITORY||''))return false;
  const response=JSON.parse(execFileSync('gh',['api','repos/'+process.env.GITHUB_REPOSITORY+'/actions/runs?head_sha='+base+'&event=push&per_page=100'],{encoding:'utf8',timeout:15000}));
  if(!Array.isArray(response.workflow_runs)||response.total_count>response.workflow_runs.length)return false;
  if(!verifyBaseHealth(response.workflow_runs,base))return false;
  const records=baseRuns(response.workflow_runs,base);
  const jobs=records.map(r=>{
   const result=JSON.parse(execFileSync('gh',['api','repos/'+process.env.GITHUB_REPOSITORY+'/actions/runs/'+r.id+'/attempts/'+r.run_attempt+'/jobs?per_page=100'],{encoding:'utf8',timeout:15000}));
   if(!validateJobIdentity(result,{runId:r.id,runAttempt:r.run_attempt,candidateHead:base}))throw Error('unverified baseline jobs');
   return result.jobs;
  });
  return verifyBaseJobs(...jobs);
 }catch{return false;}
}
export function determineReleasePlan({event,head,before,cwd=process.cwd()}){
 const risk=determineRisk({event,head,before,cwd});
 const trusted=trustedBase(risk,cwd);
 const eligible=trusted&&policy.enabledRisks.includes(risk.risk);
 const baseHealthy=eligible?queryBaseHealth(risk.base):null;
 const plan=selectReleasePlan(risk,{trusted:trusted&&(!eligible||baseHealthy===true)});
 if(eligible&&!baseHealthy)plan.reason='full: exact main baseline CI/public success not verified';
 return {schema:1,head,base:risk.base,tree:risk.tree,baseTree:risk.baseTree,rulesHash:risk.rulesHash,shadowHash:riskPlanHash(risk),policyHash:hash(policyBytes),suiteHash:hash(suiteBytes),baseHealthy,...plan};
}
export const releasePlanHash=p=>hash(JSON.stringify(p));
export function validateJobIdentity(payload,{runId,runAttempt,candidateHead}){
 if(!/^\d+$/.test(String(runId))||!/^\d+$/.test(String(runAttempt))||!/^[a-f0-9]{40}$/.test(candidateHead||'')||!Array.isArray(payload.jobs)||payload.total_count!==payload.jobs.length)return false;
 return payload.jobs.every(j=>String(j.run_id)===String(runId)&&String(j.run_attempt)===String(runAttempt)&&j.head_sha===candidateHead);
}
export function evaluatePlannedGate(payload,{plan,mode,planHash,shadowHash,classification,docsResult,core,suitesResult,runId,runAttempt,candidateHead}){
 const jobs=payload.jobs??[];
 const exact=(name,conclusion)=>{const rows=jobs.filter(j=>j.name===name);return rows.length===1&&rows[0].status==='completed'&&rows[0].conclusion===conclusion;};
 const allowed=new Set(['Change scope','Release Gate','suites',...plan.required,...plan.excluded]);
 const distinct=new Set(jobs.map(j=>j.name)).size===jobs.length;
 const known=jobs.every(j=>allowed.has(j.name));
 const identity=validateJobIdentity(payload,{runId,runAttempt,candidateHead});
 const expected=plan.required.every(n=>exact(n,'success'));
 const skipped=plan.excluded.every(n=>!jobs.some(j=>j.name===n)||exact(n,'skipped'));
 const matrixParent=jobs.filter(j=>j.name==='suites');
 const matrixParentOk=matrixParent.length===0||plan.mode==='docs'&&matrixParent.length===1&&exact('suites','skipped');
 const shape=plan.mode==='docs'?docsResult==='success'&&core==='skipped'&&suitesResult==='skipped'&&exact('Document checks','success'):docsResult==='skipped'&&core==='success'&&suitesResult==='success'&&exact('Document checks','skipped');
 const matched=mode===plan.mode&&planHash===releasePlanHash(plan)&&shadowHash===plan.shadowHash;
 const evidence=plan.required.map(name=>{const j=jobs.find(x=>x.name===name);return {name,status:j?.status??'missing',conclusion:j?.conclusion??null,url:j?.html_url??null,seconds:j?.started_at&&j?.completed_at?Math.round((Date.parse(j.completed_at)-Date.parse(j.started_at))/1000):null,failedSteps:(j?.steps??[]).filter(s=>s.conclusion==='failure').map(s=>s.name)};});
 return {passed:identity&&distinct&&known&&matched&&classification==='success'&&exact('Change scope','success')&&expected&&skipped&&matrixParentOk&&shape,mode,classification,docs:docsResult,core,suites:suitesResult,identity,distinct,known,matched,expected,skipped,matrixParentOk,shape,jobs:evidence};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const event=process.env.GITHUB_EVENT_NAME,before=event==='push'?JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')).before:undefined;
 const plan=determineReleasePlan({event,head:process.env.GITHUB_SHA,before});
 mkdirSync('ci-evidence',{recursive:true});writeFileSync('ci-evidence/release-plan.json',JSON.stringify(plan,null,2)+'\n');
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'mode='+plan.mode+'\nmatrix='+JSON.stringify(plan.matrix)+'\nhash='+releasePlanHash(plan)+'\n');
 if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## Exact release plan\n'+plan.mode+' / '+plan.reason+'\nRequired: '+plan.required.join(', ')+'\nExcluded: '+plan.excluded.join(', ')+'\n');
 console.log(JSON.stringify(plan));
}
