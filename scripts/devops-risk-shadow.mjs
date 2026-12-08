import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {TextDecoder} from 'node:util';
import {determineScope,isDocPath,plainMarkdown} from './devops-change-scope.mjs';
const decoder=new TextDecoder('utf-8',{fatal:true});
const configBytes=readFileSync(new URL('./devops-risk-rules.json',import.meta.url));
const config=JSON.parse(configBytes);
const hash=x=>createHash('sha256').update(x).digest('hex');
const git=(args,cwd)=>execFileSync('git',args,{cwd,maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']});
const text=raw=>{const s=decoder.decode(raw);if(s.includes('\0'))throw Error('binary');return s;};
const color=/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})(?![0-9a-z_-])/gi;
const maskColors=s=>s.replace(color,'#COLOR');
function changedLines(a,b,allow){
 const x=a.split('\n'),y=b.split('\n');
 if(x.length!==y.length||a===b)return false;
 return x.every((line,i)=>line===y[i]||allow(line,y[i]));
}
export function localPaintOnly(a,b){
 // Only hex-colour substitutions on exact single-line selectors inside the one inline style.
 // Other CSS, selectors, markup, JS, dimensions, interaction or resource URLs must be byte-identical.
 const region=s=>{const m=[...s.matchAll(/<style>([\s\S]*?)<\/style>/g)];if(m.length!==1||/<\/?style/i.test(m[0][1]))return null;
  return {outside:s.slice(0,m[0].index)+s.slice(m[0].index+m[0][0].length),css:m[0][1]};};
 const x=region(a),y=region(b);if(!x||!y||x.outside!==y.outside)return false;
 const rule=s=>/^([^{}]+)\{([^{}]+)\}$/.exec(s);
 return changedLines(x.css,y.css,(oldLine,newLine)=>{
  const p=rule(oldLine),q=rule(newLine);
  if(!p||!q||p[1]!==q[1]||!config.visual.selectors.includes(p[1]))return false;
  if(/[\\<>"']|url\s*\(|\/\*/i.test(p[2]+q[2]))return false;
  return p[2]!==q[2]&&maskColors(p[2])===maskColors(q[2]);
 });
}
export function localModuleOnly(a,b){
 // First shadow allowlist is intentionally limited to existing title palette declarations.
 // Compare the entire file with only quoted hex literals normalized on explicitly named lines.
 const mask=s=>s.replace(/'#[0-9a-f]{6}'/gi,"'#COLOR'");
 return changedLines(a,b,(x,y)=>config.module.prefixes.some(p=>x.startsWith(p)&&y.startsWith(p))&&mask(x)===mask(y));
}
export function determineRisk({event,head,before,cwd=process.cwd()}){
 const scope=determineScope({event,head,before,cwd});
 const rulesHash=hash(Buffer.concat([configBytes,readFileSync(new URL(import.meta.url)),readFileSync(new URL('./devops-change-scope.mjs',import.meta.url))]));
 const plan={schema:1,shadow:true,scope:scope.mode,head,base:scope.base,tree:null,baseTree:null,rulesHash,changes:[],risk:'full',reason:scope.reason,required:['all-existing-release-checks'],excluded:[]};
 try{
  if(!scope.base)return plan;
  plan.tree=git(['rev-parse',head+'^{tree}'],cwd).toString().trim();
  plan.baseTree=git(['rev-parse',scope.base+'^{tree}'],cwd).toString().trim();
  const fields=textRaw(git(['diff','--raw','--no-renames','--abbrev=40','-z',scope.base,head,'--'],cwd));
  if(fields.pop()!==''||!fields.length||fields.length%2)throw Error('malformed diff');
  const runtime=[];
  for(let i=0;i<fields.length;i+=2){
   const m=/^:(\d{6}) (\d{6}) ([0-9a-f]{40}) ([0-9a-f]{40}) ([AMD])$/.exec(fields[i]),path=fields[i+1];
   if(!m||!path||/[\x00-\x1f\x7f\\]/.test(path))throw Error('unknown diff');
   const [,oldMode,newMode,,,status]=m;
   plan.changes.push({path,status,oldMode,newMode});
   if(!((status==='A'&&oldMode==='000000'&&newMode==='100644')||(status==='M'&&oldMode==='100644'&&newMode==='100644')||(status==='D'&&oldMode==='100644'&&newMode==='000000')))throw Error('non-regular change');
   const old=()=>git(['show',scope.base+':'+path],cwd),next=()=>git(['show',head+':'+path],cwd);
   if(isDocPath(path)){
    if(status!=='A'&&!plainMarkdown(old())||status!=='D'&&!plainMarkdown(next()))throw Error('unsafe Markdown');
    continue;
   }
   if(status!=='M')throw Error('non-modified runtime path');
   runtime.push({path,old,next});
  }
  if(scope.mode==='docs'&&runtime.length===0)return {...plan,risk:'docs',reason:'verified plain Markdown',required:['Document checks']};
  if(runtime.length!==1)throw Error('unknown or multiple runtime modules');
  const f=runtime[0];
  if(f.path===config.visual.path&&localPaintOnly(text(f.old()),text(f.next())))return {...plan,risk:'visual',reason:'exact entry-only hex paint change',required:config.visual.jobs};
  if(f.path===config.module.path&&localModuleOnly(text(f.old()),text(f.next())))return {...plan,risk:'module',reason:'isolated existing title palette change',required:config.module.jobs};
  throw Error('unknown, shared, logic or non-allowlisted change');
 }catch(e){return {...plan,reason:String(e.message||e)};}
}
function textRaw(raw){return decoder.decode(raw).split('\0');}
export const riskPlanHash=plan=>hash(JSON.stringify(plan));
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const event=process.env.GITHUB_EVENT_NAME,before=event==='push'?JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')).before:undefined;
 const plan=determineRisk({event,head:process.env.GITHUB_SHA,before});
 mkdirSync('ci-evidence',{recursive:true});writeFileSync('ci-evidence/risk-shadow.json',JSON.stringify(plan,null,2)+'\n');
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'hash='+riskPlanHash(plan)+'\n');
 if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## DevOps 2.0 shadow (old gate unchanged)\n'+plan.risk+': '+plan.reason+'\nProposed checks: '+plan.required.join(', ')+'\n');
 console.log(JSON.stringify(plan));
}
