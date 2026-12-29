// A record of actual player inputs. No key, kill, position or time override.
import {fieldTilePath} from '../src/field_rules_v011a.js';
import {requestFieldSkill,stepActionField,ruinAction,useRuinMechanism} from '../src/field_v04.js';

export function mazeItinerary({east=false,optional=true,combo=false}={}){
 const out=[];
 let room='entry';
 const add=row=>out.push({room,...row});
 const door=to=>{add({action:'door',to});room=to;};
 const use=(id,x,y)=>add({action:'use',id,...(x?{at:{x:x+.5,y:y+.5}}:{})});
 const fight=()=>add({action:'fight'});
 const turn=(index,count)=>{for(let i=0;i<count;i++)use('pipe'+index);};
 const west=()=>{
  door('mill');use('cart',7,15);use('cart',6,8);door('forge');fight();use('hammer');
 };
 const water=()=>{
  door('pond');turn(1,1);turn(3,2);turn(6,3);door('cistern');use('valve');
  add({action:'wait',at:{x:13.5,y:9.5},ms:6400});use('ladle');
 };
 const vault=()=>{
  door('vault');use('cart',16,16);use('cart',17,7);use('cart',10,6);use('cart',11,14);
  use('note');door('forge');
 };
 const garden=()=>{
  door('garden');turn(1,2);turn(5,1);turn(8,3);turn(11,1);turn(14,2);use('note');door('cistern');
 };
 use('sun');door('hub');
 (east?water:west)();
 door('gallery');use('switch');door('hub');
 (east?west:water)();
 if(optional)(east?vault:garden)();
 door('gallery');
 if(optional){
  door(east?'cistern':'forge');
  (east?garden:vault)();
  door('gallery');
 }
 use('thaw');use('cool');door('heart');if(combo){use('moon');use('sun');}fight();use('bell');door('boss');
 return out;
}

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function walkMaze(s,opts={}){
 const seq=mazeItinerary(opts),inputs=[];
 const f=s.field;
 let elapsed=0;
 function advance(x=0,y=0){
  if(f.enemies.some(e=>e.hp&&distance(e,f.pos)<1.6)&&!f.skillCd&&requestFieldSkill(s)){
   inputs.push({action:'skill',room:f.maze.id});
  }
  stepActionField(s,x,y,.05);elapsed+=50;
  inputs.push({x,y,ms:50});
 }
 function move(target,reach=.13){
  if(distance(f.pos,target)<=reach)return true;
  const path=fieldTilePath(f,f.pos,target);
  if(!path.length)throw Error('unreachable '+JSON.stringify([f.maze.id,f.pos,{x:target.x,y:target.y}]));
  const point=path[0].x===target.x&&path[0].y===target.y?target:
   path.length<=1?target:distance(f.pos,path[0])>.65?path[0]:path[1];
  const dx=point.x-f.pos.x,dy=point.y-f.pos.y;
  advance(dx,dy);return false;
 }
 function finishFight(){
  const living=f.enemies.filter(e=>e.hp>0);
  if(!living.length)return true;
  living.sort((a,b)=>distance(f.pos,a)-distance(f.pos,b));
  if(move(living[0],.78))advance();
  return false;
 }
 for(const step of seq){
  if(f.maze.id!==step.room)throw Error('unexpected room '+f.maze.id);
  const item=step.action==='door'?f.ruin.doors.find(p=>p.to===step.to):f.ruin.props.find(p=>p.id===step.id);
  const target=step.at??item;
  let n=0;
  const log=()=>JSON.stringify({step,pos:f.pos,here:f.maze.id,hp:f.hp,action:ruinAction(f),hint:f.ruin.hint,flags:f.maze.flags,live:f.enemies.filter(e=>e.hp>0).map(e=>[e.x,e.y,e.hp])});
  while(!(step.action==='fight'?finishFight():move(target))){
   if(++n>1600)throw Error('stalled '+log());
  }
  if(step.action==='fight')continue;
  if(step.action==='wait'){
   for(let t=0;t<step.ms;t+=50)advance();
   continue;
  }
  if((step.action==='door'?ruinAction(f)?.p.to!==step.to:ruinAction(f)?.p.id!==step.id)||!useRuinMechanism(s))throw Error('blocked '+log());
  inputs.push({action:'use',room:step.room,id:step.id||step.to});
  if(opts.observe)opts.observe(step,s,elapsed);
 }
 return inputs;
}