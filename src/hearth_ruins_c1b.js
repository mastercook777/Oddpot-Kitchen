export const HEARTH_RUINS_ROUTE='hearth_ruins';
export const RUINS_WARDEN='boss_ruin_warden';
export const RUINS_BRIEFING='hearth.ruins.briefing';

const C1B_ROOMS=[
 {id:'ruins_court',name:'双闸前庭',layout:[
  '#############',
  '#.....X.....#',
  '#.###...###.#',
  '#.L.......R.#',
  '#.#.##.##.#.#',
  '#.S.#...#.B.#',
  '#...#...#...#',
  '#.#.#...#.#.#',
  '#...#####...#',
  '#...#...#...#',
  '#.#.#...#.#.#',
  '#...........#',
  '#..##...##..#',
  '#.....P.....#',
  '#############'
 ]},
 {id:'ruins_channels',name:'导流井',layout:[
  '#############',
  '#.....X.....#',
  '#.###...###.#',
  '#..J.....S..#',
  '#.#~#...#~#.#',
  '#..~..#..~..#',
  '#.#~#...#~#.#',
  '#..~.~~~.~..#',
  '#.##.###.##.#',
  '#.....#.....#',
  '#...~...~...#',
  '#.#.~...~.#.#',
  '#...........#',
  '#.....P.....#',
  '#############'
 ]},
 {id:'ruins_gate',name:'守卫厅',layout:[
  '#############',
  '#.....G.....#',
  '#.#.......#.#',
  '#...........#',
  '#...........#',
  '#.....W.....#',
  '#...........#',
  '#..A.....D..#',
  '#...........#',
  '#..#.....#..#',
  '#...........#',
  '#.....P.....#',
  '#############'
 ]},
 {id:'ruins_landing',name:'通路落脚台',layout:[
  '#########',
  '#.......#',
  '#..#.#..#',
  '#.......#',
  '#.......#',
  '#...P...#',
  '#...O...#',
  '#########'
 ]}
];
const C1B_SWITCHES={
 L:['west','西维修闸'],R:['east','东维修闸'],X:['exit','门闩'],
 J:['etching','导流刻铭'],A:['left-rod','西接地柱'],D:['right-rod','东接地柱'],
 G:['gate','旧装置'],O:['return','返程通路']
};
const C1B_ENEMIES={S:'sporeling',B:'boar',W:RUINS_WARDEN};

export function ruinsQualified(s){
 return !!s?.cb3Trial&&s.activeWorld!=='cloud'&&(s.chapterProgress?.stars||0)>=3;
}
export function ruinsAvailable(s){
 return ruinsQualified(s)&&!!s.nfStory?.completed?.includes(RUINS_BRIEFING);
}
export function ruinsProgress(s){
 return s.hearthRuins??={version:1,arenaReached:false,inscription:false,bossDefeated:false,stable:false,crossed:false};
}

export function setRuinsRoom(s,index,{returning=false}={}){
 const f=s.field,room=C1B_ROOMS[index];
 const nodes=[],obstacles=[],hazards=[],encounters=[];
 let spawn;
 for(const [y,row] of room.layout.entries()){
  for(const [x,char] of [...row].entries()){
   if(char==='#')obstacles.push({x,y});
   else if(char==='~')hazards.push({x,y});
   else if(char==='P')spawn={x:x+.5,y:y+.5};
   if(C1B_SWITCHES[char]){
    const [key,label]=C1B_SWITCHES[char];
    nodes.push({key,label,type:'ruin',x,y,claimed:char==='J'&&!!s.hearthRuins?.inscription});
   }
   if(C1B_ENEMIES[char])encounters.push({kind:C1B_ENEMIES[char],x:x+.5,y:y+.5});
  }
 }
 if(returning){
  const gate=nodes.find(n=>n.key==='gate');
  spawn={x:gate.x+.5,y:gate.y+1.65};
 }
 Object.assign(f,{
  room:index,zoneId:room.id,zoneTitle:room.name,region:'ruins',segmentIndex:Math.min(3,index+1),segmentStatus:'active',
  worldW:room.layout[0].length,worldH:room.layout.length,worldVersion:'0.11-B1',
  biome:{style:'ruins',label:room.name,zoneId:room.id,region:'ruins',floor:'#3c5051',grain:'#526062',enemyMix:[],enemyCount:0},
  spawn,bossSpawn:encounters.find(e=>e.kind===RUINS_WARDEN)||spawn,obstacles,hazards,nodes,encounters,scenery:[],
  x:spawn.x,y:spawn.y,action:false,finished:false,activeEvent:null,ruinsStable:!!s.hearthRuins?.stable,bossZones:[],shieldRod:null,exposedUntil:0
 });
 if(index===2)ruinsProgress(s).arenaReached=true;
}
export function ruinsEnemies(s){
 return s.field.encounters.filter(e=>e.kind!==RUINS_WARDEN||!s.hearthRuins.bossDefeated).map((foe,idx)=>{
  const isBoss=foe.kind===RUINS_WARDEN,hp=isBoss?18:foe.kind==='boar'?4:2;
  return {...foe,id:isBoss?'hearth_warden':foe.kind+'-ruins-'+idx,hp,maxHp:hp,isBoss,cooldown:isBoss?1.4:1.5+idx*.3,warning:0,phase:idx};
 });
}
export function ruinsShellClosed(f,e){
 return e?.kind===RUINS_WARDEN&&f.elapsed>=(f.exposedUntil||0);
}
export function ruinWardenPhase(e){return e.hp<=e.maxHp/2?2:1;}
function firstRod(f){return f.shieldRod==='left-rod'?'right-rod':'left-rod';}

export function ruinsDoorReady(f){
 return f.room===0
  ?f.nodes.filter(n=>['west','east'].includes(n.key)&&n.claimed).length===2
  :f.room===1&&f.nodes.some(n=>n.key==='etching'&&n.claimed);
}

export function ruinsObjective(s){
 const f=s.field,q=s.hearthRuins;
 if(!f?.isRuins)return '';
 if(f.room===0)return ruinsDoorReady(f)?'两闸已开 · 前往中央门':'开西、东两座维修闸';
 if(f.room===1)return q.inscription?'刻铭已抄录 · 前往守卫厅':'绕过脉冲板 · 抄录导流刻铭';
 if(f.room===3)return '通路另一侧 · 可由落脚台折返';
 if(q.stable)return '通路已稳定 · 靠近门座穿越';
 if(q.bossDefeated)return '守卫已停机 · 到门座按刻铭修复';
 const e=f.enemies?.find(x=>x.kind===RUINS_WARDEN);
 if(e&&!ruinsShellClosed(f,e))return '露核 '+Math.ceil(f.exposedUntil-f.elapsed)+' 秒 · 趁现在进攻';
 return '守卫护壳闭合 · '+(f.shieldRod?(firstRod(f)==='left-rod'?'前往西接地柱':'前往东接地柱'):'在任一接地柱破防');
}

function c1bRuinsInteraction(s,n){
 const f=s.field,q=s.hearthRuins;
 switch(n.key){
 case 'west':case 'east':return {label:'打开'+n.label,ready:true};
 case 'etching':return {label:'抄录导流刻铭',ready:true};
 case 'exit':return f.room===0
  ?{label:'推开中央门',ready:ruinsDoorReady(f),reason:'先打开两座维修闸'}
  :{label:'进入守卫厅',ready:ruinsDoorReady(f),reason:'先抄录导流刻铭'};
 case 'left-rod':case 'right-rod':{
  if(q.bossDefeated)return null;
  const ready=f.elapsed>=f.exposedUntil&&f.shieldRod!==n.key;
  return {label:'操作'+n.label,ready,reason:f.shieldRod===n.key?'下一次改用另一根接地柱':'等待这次露核结束'};
 }
 case 'gate':return {label:q.stable?'穿过通路':'修复通路',ready:q.bossDefeated&&q.inscription,reason:'需要导流刻铭与守卫首通'};
 case 'return':return {label:'返回守卫厅',ready:q.stable,reason:'通路尚未稳定'};
 default:return null;
 }
}
export function ruinsNearby(s){
 const f=s.field;
 if(s.phase!=='field'||!f?.isRuins||!f.action||f.finished||f.settled||!f.pos)return null;
 const nearby=f.nodes.find(n=>n.type==='ruin'&&!n.claimed&&Math.hypot(n.x-f.pos.x,n.y-f.pos.y)<=.95);
 if(!nearby)return null;
 const action=c1bRuinsInteraction(s,nearby);
 return action?{key:nearby.key,...action}:null;
}
export function interactRuins(s,key){
 const act=ruinsNearby(s);
 if(!act?.ready||key!==act.key||!ruinsAvailable(s))return false;
 const f=s.field,q=s.hearthRuins,n=f.nodes.find(x=>x.key===key);
 switch(key){
 case 'west':case 'east':
  n.claimed=true;
  return true;
 case 'etching':
  n.claimed=true;q.inscription=true;
  return true;
 case 'exit':
  setRuinsRoom(s,f.room+1);
  return true;
 case 'left-rod':case 'right-rod':{
  const e=f.enemies.find(x=>x.kind===RUINS_WARDEN&&x.hp>0);
  if(!e)return false;
  f.shieldRod=key;f.exposedUntil=f.elapsed+(ruinWardenPhase(e)===2?4.2:6);
  return true;
 }
 case 'gate':
  if(!q.stable){q.stable=true;f.ruinsStable=true;return true;}
  q.crossed=true;setRuinsRoom(s,3);
  return true;
 case 'return':
  setRuinsRoom(s,2,{returning:true});
  return true;
 default:return false;
 }
}

export function ruinWardenLanes(f,aim){
 const centres=[2.65,6.5,10.35];
 const first=centres.reduce((best,x)=>Math.abs(x-aim.x)<Math.abs(best-aim.x)?x:best);
 const second=centres.find(x=>x!==first&&(first!==6.5||x>first));
 return [first,second].map(x=>({x,y:2.35,end:{x,y:f.worldH-1.45},width:1.45}));
}
export function ruinWardenPulses(f,aim,phase){
 const y=Math.max(2.25,Math.min(f.worldH-2,aim.y));
 const x=Math.max(2.25,Math.min(f.worldW-2,aim.x));
 return [{x,y},{x:x+(x<6.5?1.85:-1.85),y:y-1.05},{x:x+(x<6.5?-.8:.8),y:y+1.35}]
  .map(p=>({...p,radius:phase===2?1.05:.88}));
}
export function ruinZoneHits(zone,p){
 if(zone.kind!=='ruinLane')return Math.hypot(p.x-zone.x,p.y-zone.y)<zone.radius;
 return Math.abs(p.x-zone.x)<zone.width/2&&p.y>=zone.y&&p.y<=zone.end.y;
}
