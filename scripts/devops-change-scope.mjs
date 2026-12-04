import {execFileSync} from 'node:child_process';
import {readFileSync,appendFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {TextDecoder} from 'node:util';
const shaPattern=/^[0-9a-f]{40}$/;
const git=(args,cwd)=>execFileSync('git',args,{cwd,maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']});
const decoder=new TextDecoder('utf-8',{fatal:true});
export function isDocPath(path){
 if(['AGENTS.md','README.md','CHANGELOG.md'].includes(path))return true;
 return /^docs\/(?:[^./\\\x00][^/\\\x00]*\/)*[^./\\\x00][^/\\\x00]*\.md$/.test(path)
  &&path.split('/').every(p=>!p.startsWith('.')&&!/[\x00-\x1f\x7f]/.test(p));
}
export function classifyRaw(raw){
 try{
  const fields=decoder.decode(raw).split('\0');
  if(fields.pop()!==''||!fields.length||fields.length%2)throw Error('empty or malformed diff');
  const changes=[];
  for(let i=0;i<fields.length;i+=2){
   const m=/^:(\d{6}) (\d{6}) ([0-9a-f]{40}) ([0-9a-f]{40}) ([AMD])$/.exec(fields[i]);
   const path=fields[i+1];
   if(!m||!isDocPath(path))return {mode:'full',reason:'non-document or unknown change',changes:[]};
   const [oldMode,newMode]=m.slice(1,3);
   const status=m[5];
   if(!((status==='A'&&oldMode==='000000'&&newMode==='100644')||(status==='M'&&oldMode==='100644'&&newMode==='100644')||(status==='D'&&oldMode==='100644'&&newMode==='000000')))
    return {mode:'full',reason:'non-regular document mode',changes:[]};
   changes.push({path,status});
  }
  return {mode:'docs',reason:'only regular Markdown documents',changes};
 }catch{return {mode:'full',reason:'unreadable diff',changes:[]};}
}
export function plainMarkdown(raw){
 try{
  const value=decoder.decode(raw);
  // Pages may process YAML front matter as route/layout configuration.
  return !value.includes('\0')&&!/^\s*---(?:\r?\n|$)/.test(value);
 }catch{return false;}
}
export function determineScope({event,head,before,cwd=process.cwd()}){
 const full=reason=>({mode:'full',reason,head,base:null,changes:[]});
 try{
  if(!shaPattern.test(head)||/^0+$/.test(head))return full('invalid head');
  if(git(['rev-parse','HEAD'],cwd).toString().trim()!==head)return full('checkout mismatch');
  let base;
  if(event==='pull_request'){
   const parents=git(['rev-list','--parents','-n','1',head],cwd).toString().trim().split(' ');
   if(parents.length!==3)return full('not a tested PR merge commit');
   base=parents[1];
  }else if(event==='push'){
   if(!shaPattern.test(before)||/^0+$/.test(before))return full('missing push baseline');
   base=before;
  }else return full('manual or unknown trigger');
  if(base===head)return full('empty change');
  git(['merge-base','--is-ancestor',base,head],cwd);
  const raw=git(['diff','--raw','--no-renames','--abbrev=40','-z',base,head,'--'],cwd);
  const scope=classifyRaw(raw);
  if(scope.mode==='docs'){
   for(const {path,status} of scope.changes){
    if(status!=='A'&&!plainMarkdown(git(['show',base+':'+path],cwd)))return full('old Markdown may affect Pages generation');
    if(status!=='D'&&!plainMarkdown(git(['show',head+':'+path],cwd)))return full('new Markdown may affect Pages generation');
   }
  }
  return {...scope,base,head};
 }catch{return full('baseline or Git diff unavailable');}
}
export function validateDocuments(scope,cwd=process.cwd()){
 if(scope.mode!=='docs')throw Error('document validation requires exact docs-only diff');
 git(['diff','--check',scope.base,scope.head,'--'],cwd);
 for(const {path,status} of scope.changes){
  if(status==='D')continue;
  const value=decoder.decode(git(['show',scope.head+':'+path],cwd));
  if(!value.trim()||value.includes('\0'))throw Error('invalid Markdown: '+path);
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const event=process.env.GITHUB_EVENT_NAME;
 let before;
 if(event==='push')before=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')).before;
 const scope=determineScope({event,head:process.env.GITHUB_SHA,before});
 if(process.argv.includes('--check-docs'))validateDocuments(scope);
 if(process.argv.includes('--assert-docs')&&scope.mode!=='docs')throw Error('scope not docs');
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'mode='+scope.mode+'\n');
 mkdirSync('ci-evidence',{recursive:true});
 writeFileSync('ci-evidence/change-scope.json',JSON.stringify(scope,null,2)+'\n');
 console.log(JSON.stringify(scope));
}
