import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {publishedBuild} from './published-build.mjs';
export const requiredJobs=["Core build and rules","unit-tests","cb01","workshop-v1","workshop-v2","restaurant-browser","management-browser","employee-art-browser","real-restaurant-queue-and-growth","queue-target-browser","staffed-third-kitchen","shared-kitchen","restaurant-star-two","four-market-acceptance","ecology","first-loop","ui-journey","grill-journey","cloud-journey","webgl-smoke"];
export function evaluateReleaseGate(jobs,core,suites){
 const evidence=requiredJobs.map(name=>{const matches=jobs.filter(j=>j.name===name);const j=matches[0];return {name,status:matches.length===1?j.status:'missing-or-duplicate',conclusion:matches.length===1?j.conclusion:null,url:j?.html_url??null,failedSteps:(j?.steps??[]).filter(s=>s.conclusion==='failure').map(s=>s.name)};});
 return {passed:core==='success'&&suites==='success'&&evidence.every(j=>j.status==='completed'&&j.conclusion==='success'),jobs:evidence,core,suites};
}
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
 const e=evaluateReleaseGate(JSON.parse(readFileSync('ci-evidence/jobs.json','utf8')).jobs,process.env.CORE_RESULT,process.env.SUITES_RESULT);
 const report={schema:1,kind:'ci',version:publishedBuild(),candidateHead:process.env.CANDIDATE_HEAD,checkedCommit:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,runAttempt:process.env.GITHUB_RUN_ATTEMPT,...e};
 writeFileSync('ci-evidence/release-manifest.json',JSON.stringify(report,null,2)+'\n');
 const summary=['## Release Gate — '+(e.passed?'PASS':'BLOCKED'),'Candidate: '+report.candidateHead,'Checked commit: '+report.checkedCommit,'| Check | Result | Failed step |','| --- | --- | --- |',...e.jobs.map(j=>'| '+(j.url?'['+j.name+']('+j.url+')':j.name)+' | '+(j.conclusion||j.status)+' | '+j.failedSteps.join(', ')+' |')].join('\n')+'\n';
 console.log(summary);if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
 if(!e.passed)process.exitCode=1;
}
