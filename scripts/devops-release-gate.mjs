import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {publishedBuild} from './published-build.mjs';
import {determineScope} from './devops-change-scope.mjs';
import {determineRisk,riskPlanHash} from './devops-risk-shadow.mjs';
import {determineReleasePlan,evaluatePlannedGate} from './devops-release-plan.mjs';
export const requiredJobs=["Core build and rules","unit-tests","cb01","workshop-v1","workshop-v2","restaurant-browser","management-browser","employee-art-browser","real-restaurant-queue-and-growth","queue-target-browser","staffed-third-kitchen","shared-kitchen","restaurant-star-two","four-market-acceptance","ecology","first-loop","ui-journey","grill-journey","cloud-journey","webgl-smoke","webgl-shadow-geometry","webgl-shadow-boot","webgl-shadow-title","webgl-shadow-diner","webgl-shadow-cooking","webgl-shadow-field","webgl-shadow-recovery","webgl-shadow-journey"];
export function evaluateReleaseGate(jobs,core,suites){
 const evidence=requiredJobs.map(name=>{const matches=jobs.filter(j=>j.name===name);const j=matches[0];return {name,status:matches.length===1?j.status:'missing-or-duplicate',conclusion:matches.length===1?j.conclusion:null,url:j?.html_url??null,failedSteps:(j?.steps??[]).filter(s=>s.conclusion==='failure').map(s=>s.name)};});
 return {passed:core==='success'&&suites==='success'&&evidence.every(j=>j.status==='completed'&&j.conclusion==='success'),jobs:evidence,core,suites};
}
export function evaluateAdaptiveGate(jobs,{mode,recomputed,classification,docs,core,suites}){
 const exact=(name,result)=>{
  const rows=jobs.filter(j=>j.name===name);
  return rows.length===1&&rows[0].status==='completed'&&rows[0].conclusion===result;
 };
 const classificationOk=classification==='success'&&exact('Change scope','success')&&mode===recomputed;
 const bad=jobs.some(j=>j.name!=='Release Gate'&&['failure','cancelled','timed_out','action_required','neutral','stale','startup_failure'].includes(j.conclusion));
 if(mode==='docs'){
  const gameJobs=jobs.filter(j=>requiredJobs.includes(j.name)||j.name==='suites');
  const skipped=gameJobs.every(j=>j.status==='completed'&&j.conclusion==='skipped');
  const passed=classificationOk&&!bad&&docs==='success'&&exact('Document checks','success')&&core==='skipped'&&suites==='skipped'&&skipped;
  return {passed,mode,classification,docs,core,suites,jobs:jobs.filter(j=>['Change scope','Document checks'].includes(j.name)).map(j=>({name:j.name,status:j.status,conclusion:j.conclusion,url:j.html_url??null,failedSteps:[]}))};
 }
 const full=evaluateReleaseGate(jobs,core,suites);
 return {...full,mode,classification,docs,passed:mode==='full'&&classificationOk&&!bad&&docs==='skipped'&&full.passed};
}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
 const event=process.env.GITHUB_EVENT_NAME;
 const before=event==='push'?JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')).before:undefined;
 const scope=determineScope({event,head:process.env.GITHUB_SHA,before});
 const plan=determineReleasePlan({event,head:process.env.GITHUB_SHA,before});
 const riskShadow=determineRisk({event,head:process.env.GITHUB_SHA,before});
 const shadowMatches=riskPlanHash(riskShadow)===process.env.RISK_SHADOW_HASH;
 const candidateHead=process.env.CANDIDATE_HEAD;
 const e=evaluatePlannedGate(JSON.parse(readFileSync('ci-evidence/jobs.json','utf8')),{plan,mode:process.env.CHANGE_MODE,planHash:process.env.RELEASE_PLAN_HASH,shadowHash:process.env.RISK_SHADOW_HASH,classification:process.env.SCOPE_RESULT,docsResult:process.env.DOCS_RESULT,core:process.env.CORE_RESULT,suitesResult:process.env.SUITES_RESULT,runId:process.env.GITHUB_RUN_ID,runAttempt:process.env.GITHUB_RUN_ATTEMPT,candidateHead});
 if(!shadowMatches)e.passed=false;
 const report={schema:4,kind:'ci',scope,plan,riskShadow,shadowMatches,version:publishedBuild(),candidateHead,checkedCommit:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,runAttempt:process.env.GITHUB_RUN_ATTEMPT,...e};
 writeFileSync('ci-evidence/release-manifest.json',JSON.stringify(report,null,2)+'\n');
 const summary=['## Release Gate — '+(e.passed?'PASS':'BLOCKED'),'Scope: '+plan.mode+' — '+plan.reason,'Candidate: '+report.candidateHead,'Checked commit: '+report.checkedCommit,'| Check | Result | Failed step |','| --- | --- | --- |',...e.jobs.map(j=>'| '+(j.url?'['+j.name+']('+j.url+')':j.name)+' | '+(j.conclusion||j.status)+' | '+j.failedSteps.join(', ')+' |')].join('\n')+'\n';
 console.log(summary);if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
 if(!e.passed)process.exitCode=1;
}
