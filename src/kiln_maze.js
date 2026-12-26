// All state is local to a single expedition. The room graph supplies both
// the doors on the floor and the atlas: never add a separate UI-only route.
import {ruinRoomMap} from './hearth_ruin.js?v=art36';

const ATLAS={
 entry:['山涧古渡',2,4,21,23,['hub']],
 hub:['分火中庭',2,3,23,21,['entry','mill','pond','gallery']],
 mill:['运炭工坊',1,3,23,23,['hub','forge']],
 forge:['赤铜地窖',1,2,25,21,['mill','gallery','vault']],
 vault:['窑藏密室',0,2,23,23,['forge']],
 pond:['蓄水花园',3,3,23,23,['hub','cistern']],
 cistern:['月泉水库',3,2,25,21,['pond','gallery','garden']],
 garden:['雾中温室',4,2,23,21,['cistern']],
 gallery:['合流回廊',2,2,27,25,['forge','hub','cistern','heart']],
 heart:['双火灶台',2,1,23,25,['gallery','boss']],
 boss:['守火大殿',2,0,13,15,[]]
};
const DIR={n:[0,-1],e:[1,0],s:[0,1],w:[-1,0]};
const compass='nesw',names={n:'北',s:'南',e:'东',w:'西'};
const center=(x,y)=>({x:x+.5,y:y+.5});
const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const byId=(f,id)=>f.ruin.props.find(p=>p.id===id);
const roomMemo=f=>f.maze.rooms[f.maze.id];
const roomName=id=>ATLAS[id][0];
const present=f=>!!f?.ruin?.mazeId&&f.maze?.id===f.ruin.mazeId;
const sentryHealth={chicken:3,sporeling:2,boar:4,steam_crab:3,pepper:2,boss_spore:8,boss_ember:7};

export function mazeAtlas(f){
 return Object.entries(ATLAS).map(([id,[name,col,row,,,links]])=>({
  name,col,row,id,links:[...links],here:id===f?.maze?.id,seen:!!f?.maze?.visited?.[id]
 }));
}
function lockReason(from,to,g){
 if(from==='entry'&&!g.bridge)return '先点亮西岸的日灶';
 if(to==='gallery'&&from==='hub'&&!g.shortcut)return '另一头有插销 · 从合流回廊开启';
 if(to==='hub'&&from==='gallery'&&!g.shortcut)return '拉下门边插销';
 if(to==='forge'&&from==='mill'&&!g.coal)return '让煤车压住铜板';
 if(to==='cistern'&&from==='pond'&&!g.flow)return '转动弯管，引水入池';
 if((to==='forge'&&from==='gallery'||to==='gallery'&&from==='forge')&&!g.sun)return '日纹封门 · 在地窖找到日火锤';
 if((to==='cistern'&&from==='gallery'||to==='gallery'&&from==='cistern')&&!g.moon)return '月纹封门 · 在水库找到月露瓢';
 if(to==='garden'&&!g.sun)return '工坊深处的锤能敲碎蓝冰';
 if(to==='vault'&&!g.moon)return '水库里的瓢能浇灭地火';
 if(to==='heart'&&(!g.thaw||!g.cool))return '回廊双锁 · 破冰熄火';
 if(to==='boss'&&!g.rang)return '灶台的餐铃还没响';
 return '';
}
function doorsOf(id,flags){
 const [,col,row,w,h,links]=ATLAS[id];
 return links.map(to=>{
  const [name,x,y]=ATLAS[to];
  const dir=x<col?'w':x>col?'e':y<row?'n':'s',[dx,dy]=DIR[dir];
  const why=lockReason(id,to,flags);
  return {dir,to,name,x:w/2+dx*(w/2-2.5),y:h/2+dy*(h/2-2.5),open:!why,why};
 });
}
function creature(room,kind,x,y,i,health){
 const hp=sentryHealth[kind],p=center(x,y),boss=kind.startsWith('boss_');
 return {id:'kiln-'+room+'-'+i,kind,...p,hp:health??hp,maxHp:hp,home:p,
  ...(boss?{isBoss:true}:{brainVersion:'0.11-B2',groupId:i,patrolSide:i%4}),
  phase:i,warning:0,slowTime:0,cooldown:1.1+i*.22,lootDropped:health===0};
}

// Shaped walls, watercourses and moving bridges share the collision map.
// Integer rectangles are inclusive. Props use cell centres in action space.
function layout(f,memo){
 const r=f.ruin,g=f.maze.flags,id=f.maze.id,w=f.worldW,h=f.worldH;
 const tiles=new Map(),deck=new Set();
 const add=(kind,x,y,right=x,bottom=y)=>{
  for(let v=y;v<=bottom;v++)for(let u=x;u<=right;u++)tiles.set(v*w+u,{kind,x:u,y:v});
 };
 const wall=(...a)=>add('wall',...a);
 const rock=(...a)=>add('rock',...a);
 const channel=(...a)=>add('water',...a);
 const lava=(...a)=>add('lava',...a);
 const prop=(kind,x,y,label,lit=false,extra={})=>{
  const o={kind,id:kind,...center(x,y),label,lit:!!lit,active:!lit,...extra};
  r.props.push(o);return o;
 };
 const span=(x,y,right,bottom)=>{
  for(let v=y;v<=bottom;v++)for(let u=x;u<=right;u++){
   deck.add(v*w+u);prop('bridge',u,v,'',true,{id:'deck'+(v*w+u)});
  }
 };
 const sentry=(kind,x,y)=>{
  const i=f.enemies.length;
  f.enemies.push(creature(id,kind,x,y,i,memo.hp?.[i]));
 };
 const well=(x,y)=>prop('well',x,y,'喝一口泉水',memo.drank);
 const rail=(x,y,px,py,rx,ry)=>{
  const [cx,cy]=memo.cart||[x,y];
  prop('plate',px,py,'铜压板',memo.solved);
  prop('cart',cx,cy,'推煤车',memo.solved);
  prop('reset',rx,ry,'拉回煤车',memo.solved);
 };
 const pipes=(start,route)=>{
  let flowing=true,last=start;
  prop('valve',...start,'源头',true,{id:'source'});
  route.forEach(([x,y,links,turn],i)=>{
   const rot=memo.rotations?.[i]??turn??0;
   const dirs=[...links].map(d=>compass[(compass.indexOf(d)+rot)%4]).join('');
   const [lx,ly]=last,back=lx<x?'w':lx>x?'e':ly<y?'n':'s';
   prop('pipe',x,y,'转动水管',flowing&&dirs.includes(back),{
    id:'pipe'+i,index:i,rotation:rot,links:dirs,active:turn!==undefined&&!memo.solved
   });
   flowing=flowing&&[...links].every(d=>dirs.includes(d));
   last=[x,y];
  });
  return flowing;
 };
 wall(0,0,w-1,0);wall(0,1,0,h-1);wall(1,h-1,w-1,h-1);wall(w-1,1,w-1,h-2);
 if(id==='entry'){
  // The open bank gives a first glimpse of the bell tower across the cut.
  channel(1,10,19,11);channel(1,9,4,9);channel(15,12,19,13);
  if(g.bridge)span(12,10,14,11);
  rock(2,15,3,18);rock(7,12,8,14);rock(13,17,15,20);rock(16,6,18,8);
  wall(6,5,11,6);wall(6,3,6,4);rock(3,7,4,8);
  prop('sun',4,13,'点燃日灶',g.bridge);
  well(5,18);
  sentry('chicken',7,16);sentry('sporeling',11,13);
  sentry('boar',13,6);sentry('chicken',8,8);
 }else if(id==='hub'){
  // The garden path back to the old table physically changes once the
  // gallery latch is pulled from the far side.
  channel(6,4,16,5);wall(1,4,5,5);wall(17,4,21,5);
  if(g.shortcut)span(10,4,12,5);
  wall(5,7,6,8);wall(16,7,17,8);wall(5,12,6,13);wall(16,12,17,13);
  channel(9,13,13,14);channel(9,9,9,12);channel(13,9,13,12);
  prop('sun',7,7,'西翼 · 日火锤',g.sun,{active:false});
  prop('moon',15,7,'东翼 · 月露瓢',g.moon,{active:false});
  well(11,11);
  sentry('boar',7,16);sentry('chicken',14,16);sentry('sporeling',4,10);
  sentry('pepper',18,9);
 }else if(id==='mill'){
  lava(1,5,21,6);
  if(g.coal)span(10,5,12,6);
  // A block arrests the run. Stand below the cart, then move to its west side.
  wall(6,7,8,7);wall(3,10,4,13);rock(12,11,13,13);wall(16,10,16,16);
  wall(6,18,11,18);rock(18,4,20,4);rock(4,2,6,3);
  rail(7,14,14,8,10,15);well(18,18);
  sentry('boar',18,14);sentry('pepper',13,16);sentry('steam_crab',12,9);
  sentry('chicken',5,16);sentry('boar',10,3);
 }else if(id==='forge'){
  wall(5,5,6,8);wall(5,13,6,15);wall(18,5,19,8);wall(18,13,19,15);
  lava(4,16,9,17);lava(15,16,20,17);lava(9,5,15,6);
  if(!g.moon)lava(4,9,4,12);
  wall(4,1,4,8);wall(4,13,4,15);wall(4,18,4,19);
  prop('hammer',12,3,'举起日火锤',g.sun);
  well(21,16);
  sentry('steam_crab',10,14);sentry('pepper',15,13);
  sentry('boss_ember',12,10);sentry('boar',16,7);
 }else if(id==='pond'){
  channel(1,5,21,6);channel(16,7,17,16);channel(1,18,11,19);
  if(g.flow)span(10,5,12,6);
  wall(5,7,5,13);wall(8,8,11,8);rock(13,14,13,16);
  rock(7,15,9,16);rock(17,2,19,3);
  // Fixed joints alternate with loose ones. Trace from the waterwheel.
  memo.solved=pipes([7,13],[
   [8,13,'we'],[9,13,'wn',3],[9,12,'ns'],[9,11,'se',2],
   [10,11,'we'],[11,11,'we'],[12,11,'wn',1],[12,10,'ns']
  ]);
  prop('moon',12,9,'收水口',g.flow,{active:false,id:'outlet'});
  well(4,16);
  sentry('sporeling',3,13);sentry('chicken',7,11);sentry('boar',15,18);
  sentry('steam_crab',14,8);sentry('pepper',9,3);
 }else if(id==='cistern'){
  channel(1,6,23,7);channel(7,8,8,13);channel(16,12,17,19);
  rock(13,11,14,13);wall(5,12,6,14);wall(19,8,20,8);wall(19,12,20,14);
  if(!g.sun)add('ice',20,9,20,11);
  wall(20,15,20,19);
  if(g.sluice)span(10,6,12,7);
  r.valve=prop('valve',9,15,'扳下水闸',g.sluice,{open:!!(g.sluice||r.wave)});
  prop('moon',13,9,'月灶水罩',g.sluice,{active:!!r.wave});
  prop('ladle',12,3,'捧起月露瓢',g.moon);
  well(6,16);
  sentry('boar',14,16);sentry('sporeling',6,9);
  sentry('steam_crab',10,10);sentry('pepper',17,10);sentry('chicken',14,4);
 }else if(id==='vault'){
  // The long run needs four pushes. The near stopper is also a clue;
  // aiming straight for the copper plate leaves the car on the wrong row.
  lava(1,4,21,4);lava(1,5,6,5);lava(15,18,21,20);
  if(memo.solved)span(10,4,12,4);
  wall(15,6,17,6);wall(9,7,9,9);wall(10,15,12,15);
  wall(5,9,6,11);rock(4,17,5,19);wall(19,12,20,14);
  rail(16,15,5,14,16,11);
  prop('note',11,2,'拾起灶边铜片',g.note1,{number:1});well(8,17);
  sentry('steam_crab',13,13);sentry('boar',8,10);
  sentry('pepper',6,7);sentry('sporeling',11,17);
 }else if(id==='garden'){
  channel(16,1,17,19);channel(6,5,10,6);channel(9,15,14,16);
  rock(3,4,4,7);rock(4,13,5,15);wall(12,5,14,6);rock(18,13,20,14);
  memo.solved=pipes([6,13],[
   [7,13,'we'],[8,13,'wn',2],[8,12,'ns'],[8,11,'ns'],[8,10,'ns'],
   [8,9,'se',3],[9,9,'we'],[10,9,'we'],[11,9,'ws',1],
   [11,10,'ns'],[11,11,'ns'],[11,12,'ne',3],
   [12,12,'we'],[13,12,'we'],[14,12,'wn',2],[14,11,'ns']
  ]);
  if(memo.solved)span(16,9,17,11);
  prop('moon',14,10,'收水口',memo.solved,{active:false,id:'outlet'});
  prop('note',20,9,'拾起碗底铜片',g.note2,{number:2});well(6,17);
  sentry('chicken',6,9);sentry('steam_crab',10,13);sentry('boar',14,7);sentry('sporeling',18,11);
 }else if(id==='gallery'){
  // The same sun and moon tools open gates on opposite wings.
  wall(1,8,8,9);wall(11,8,15,9);wall(18,8,25,9);
  if(!g.thaw)add('ice',9,8,10,9);
  if(!g.cool)lava(16,8,17,9);
  wall(12,5,14,7);wall(6,13,7,17);wall(19,13,20,17);
  channel(11,13,15,16);rock(22,17,23,20);rock(3,4,5,6);
  channel(1,19,9,20);channel(17,19,25,20);
  if(!g.thaw||!g.cool)add('bars',12,4,14,4);
  prop('seal',9,10,'日火锤敲冰',g.thaw,{id:'thaw',type:'ice'});
  prop('seal',17,10,'月露瓢浇火',g.cool,{id:'cool',type:'lava'});
  prop('switch',13,19,'拉开中庭插销',g.shortcut);
  well(9,16);
  sentry('boar',7,11);sentry('pepper',18,12);sentry('steam_crab',14,18);
  sentry('chicken',8,5);sentry('sporeling',19,6);
 }else if(id==='heart'){
  // Two protected side lanes and narrow cover favour a deliberate approach
  // to the keeper. The final bell can only ring once the ambush is over.
  lava(1,6,8,7);channel(14,6,21,7);lava(1,17,6,18);channel(16,17,21,18);
  wall(6,10,7,12);wall(15,10,16,12);wall(9,16,12,16);wall(8,20,8,21);
  if(!g.rang)add('bars',9,4,13,4);
  prop('bell',11,6,'摇响旧餐铃',g.rang);well(14,20);
  prop('sun',5,13,'点日灶震敌',memo.blazed);
  prop('moon',17,13,'泼月露散弹',memo.doused);
  sentry('pepper',5,15);sentry('boar',15,15);
  sentry('boss_spore',11,11);sentry('steam_crab',18,9);sentry('chicken',9,8);
 }
 r.terrain=[...tiles.values()];
 f.obstacles=r.terrain.filter(t=>!deck.has(t.y*w+t.x)).map(({x,y})=>({x,y}));
 r.braziers=r.props.filter(p=>p.kind==='sun'||p.kind==='moon');
}
export function mazeRoom(id='entry',maze=null,from){
 const [zoneTitle,,,worldW,worldH]=ATLAS[id];
 const m=maze||{visited:{},flags:{},kills:0,falls:0,rooms:{}};
 m.id=id;m.visited[id]=true;
 if(id==='boss'){
  const map=ruinRoomMap(3,m.flags.note1?'flame':null,35);
  if(m.flags.note2)map.ruin.reserve='rest';
  return {...map,segmentIndex:3,maze:m};
 }
 const memo=m.rooms[id]??={};
 const doors=doorsOf(id,m.flags),entry=doors.find(o=>o.to===from);
 const [dx,dy]=entry?DIR[entry.dir]:[0,-1];
 const spawn=entry?{x:entry.x-dx*1.9,y:entry.y-dy*1.9}:center(worldW>>1,worldH-4);
 const ruin={mazeId:id,room:id==='cistern'?2:1,version:35,gate:{...doors[0],open:false},
  props:[],doors,mechanism:{active:false,passable:false,elapsed:0,tiles:[]},
  defeated:false,hint:'',goal:null};
 const f={zoneId:'maze_'+id,zoneTitle,maze:m,ruin,region:'forest',worldW,worldH,segmentIndex:ruin.room,
  worldVersion:'0.11-B1',biome:{zoneId:'maze_'+id,style:'ruin',generation:'art16',hearthCover:true},
  spawn,...spawn,steps:0,scenery:[],visitedHazards:[],hazards:[],enemies:[],nodes:[]};
 layout(f,memo);
 f.ruin.hint=mazePlan(f).goal;
 return f;
}

// Brief in-world direction stays separate from optional solutions on the map.
// Initial hints communicate the rule. Explicit move sequences live only here.
export function mazePlan(f){
 const id=f?.maze?.id;
 if(!id)return {goal:'循着铃声进山',tip:'在古渡西岸找到日灶，点火让桥升起。'};
 const g=f.maze.flags,m=roomMemo(f),left=f.enemies.filter(e=>e.hp>0).length;
 const plan=(goal,tip)=>({goal,tip});
 const next=g.sun&&g.moon?'双宝齐了 · 去合流回廊':g.sun?'去东边的蓄水花园':g.moon?'去西边的运炭工坊':'西边运炭 · 东边引水';
 switch(id){
  case 'entry':return g.bridge?
   plan('过东侧木桥 · 去北边中庭','从东侧木桥过河，绕过石墙，走近北面的门。'):
   plan('日灶通桥 · 找西岸金光','往左上方去。点燃日灶会震晕附近的守卫，升起右边的浮桥。');
  case 'hub':return plan(next,g.sun&&g.moon?
   (g.shortcut?'北面的桥通往回廊。两翼尽头也都能抵达。':'从任一翼的宝库进入回廊，拉开南边的插销就能从中庭直达。'):
   '西边的工坊和东边的花园都能先去。带回日火锤与月露瓢，两种力量能改变另一翼的地形。');
  case 'mill':return g.coal?
   plan('煤车到位 · 北桥通往地窖','地窖里有一柄锤，清除看守后去北边取。'):
   plan('煤车滑到碰墙才停 · 压住铜板','走到煤车下方往北推。绕到它左侧往东推到压板。卡住时拉车旁的复位杆。');
  case 'forge':return g.sun?
   plan('日火锤在手 · 东边通回廊',g.moon?'水库的月露已熄灭西门地火，窑藏里有一片旧铜。':'东门通回廊。记住西门那道地火，用月露瓢就能回来取宝。'):
   left?plan('守卫护住日火锤 · 还剩 '+left+' 只','清除地窖里的全部守卫。赤焰兽蓄力时躲到侧面，追上去用厨具技。'):
   plan('去北边取日火锤','绕到上方岩浆背后，拿起日火锤。');
  case 'vault':return g.note1?
   plan('铜片已收好 · 原路回地窖','陶兽露出破绽时追击，铜片能再加一点伤害。'):
   m.solved?plan('过北边石桥捡铜片','桥那头的石台上有旧铜片。'):
   plan('绕开挡岩 · 把车送到西边','滑车路线依次向北、西、南、西。推错时到右边的复位杆拉回煤车。');
  case 'pond':return g.flow?
   plan('水接通了 · 北边去月泉','沿新铺的石路过河，到水库里找月灶。'):
   plan('转接弯管 · 从水轮引水到月印','从左下水轮开始，逐节转动接头。第一节向左和上，第二节向下和右，第三节向左和上。亮起的管子表示水已流到。');
  case 'cistern':return g.moon?
   plan('月露瓢在手 · 西边通回廊',g.sun?'日火锤已破开东门的冰墙，温室里还藏着铜片。':'西门通回廊。等找到日火锤，再来试试东门的冰墙。'):
   g.sluice?plan('去北岸取月露瓢','从月灶左边的石路过水，到北边的台座拾取月露瓢。'):
   plan('先认月灶 · 再扳南边水闸','开启水闸后沿石墙左侧往北跑，再向右进月灶水罩。留到热浪消散，失败可再试。');
  case 'garden':return g.note2?
   plan('铜片已收好 · 原路回水库','陶兽战中，这枚铜片能抵住一次伤害。'):
   m.solved?plan('过东边石桥捡铜片','新铺的石路通向右侧的铜片。'):
   plan('沿水痕转接弯管 · 引水过园','从左下水轮追踪水流，让管道先向上绕过花坛，再向下、向右、向上接入月印。');
  case 'gallery':return g.cool&&g.thaw?
   plan('双锁已开 · 去北面的灶台','穿过任一侧的缺口，可从两旁绕进北门。两翼还有旧铜片，进大殿前能回头找。'):
   !g.sun||!g.moon?plan(g.shortcut?next:'拉开南边插销 · 打通近路',
    '中央水池南侧的拉杆通向中庭。'+next+'，用两件宝物开启北墙的锁。'):
   plan(!g.thaw&&!g.cool?'双宝解双锁 · 西冰东火':g.thaw?'去东边用月露浇火':'去西边用日火敲冰',
    '在北墙左侧的蓝冰旁挥锤，右侧的地火旁泼水。留心中庭的回程桥。');
  case 'heart':return g.rang?
   plan('北门通大殿 · 进去后不能折返','陶兽战前会补满生命。炉鸣时进右边月灶水罩，等釉色变蓝后再点左边的日灶。'):
   left?plan('清除守铃者 · 还剩 '+left+' 只',m.blazed?'绕过石墙躲开守铃者的弹幕，清场后摇响北边的餐铃。':'两灶各用一次。先去右边泼月露散弹，再趁水没干跑到左边点火，蒸汽会冲击守卫。'):
   plan('去灶台边摇响旧餐铃','北门下方的铜铃，和小馆里那只很像。');
  default:return plan('守火陶兽','躲开脚下火纹，听到炉鸣立刻进右边的月灶水罩。等陶壳冷却，去左边点日灶破壳。');
 }
}

function closestFixture(f){
 const r=f.ruin;
 let best=null,radius=1.4;
 for(const p of [...r.props,...r.doors]){
  if(!p.to&&!p.active)continue;
  const d=near(p,f.pos);
  if(d>=radius||p.kind==='well'&&f.hp===3)continue;
  // Users can operate a fixture from any side, never through masonry.
  if(d>.8&&f.obstacles.some(o=>Math.abs(o.x+.5-(p.x+f.pos.x)/2)<.47&&Math.abs(o.y+.5-(p.y+f.pos.y)/2)<.47))continue;
  best=p;radius=d;
 }
 return best;
}
function needs(f,p){
 const g=f.maze.flags;
 if(p.to)return p.why;
 if(p.kind==='seal'&&p.id==='thaw'&&!g.sun)return '需要地窖中的日火锤';
 if(p.kind==='seal'&&p.id==='cool'&&!g.moon)return '需要水库中的月露瓢';
 if(f.maze.id==='heart'&&['moon','sun'].includes(p.kind)&&!f.enemies.some(e=>e.hp>0))return '再往北走 · 摇响餐铃';
 if(p.kind==='bell'||p.kind==='hammer'){
  const left=f.enemies.filter(e=>e.hp>0).length;
  if(left)return '还有 '+left+' 只守卫 · 清除后解锁';
 }
 return '';
}
function cartDirection(p,player){
 const dx=p.x-player.x,dy=p.y-player.y;
 if(Math.hypot(dx,dy)<.36||Math.abs(Math.abs(dx)-Math.abs(dy))<.13)return '';
 return Math.abs(dx)>Math.abs(dy)?dx>0?'e':'w':dy>0?'s':'n';
}
export function mazeAction(f){
 if(!present(f)||!f.action||!f.pos||f.finished||f.settled||f.hp<=0||f.ruin.wave)return null;
 const p=closestFixture(f);
 if(!p||needs(f,p))return null;
 if(f.maze.id==='heart'&&(p.kind==='moon'||p.kind==='sun')){
  const sun=p.kind==='sun';
  return {id:sun?'flare':'douse',label:sun&&f.ruin.steamTime>0?'点火 · 蒸汽反击':p.label,p,x:p.x,y:p.y};
 }
 if(p.kind==='cart'){
  const dir=cartDirection(p,f.pos);
  if(!dir)return null;
  return {id:'cart',dir,label:'往'+names[dir]+'推煤车',p};
 }
 return {id:p.to?'door':p.kind==='sun'?'ignite':p.kind,label:p.to?(p.to==='boss'?'进入大殿 · 不可折返':'去'+p.name):p.label,p,x:p.x,y:p.y};
}
const shout=(f,t,ttl=2.4)=>{
 const r=f.ruin;r.sign=t;r.signTime=ttl;r.hint=t;
};
function reviseFloor(f){
 // No actor, elapsed time, ongoing attack or pickup gets recreated by a puzzle.
 const r=f.ruin;
 const draft={...f,enemies:[],ruin:{...r,props:[]}};
 layout(draft,roomMemo(f));
 for(const key of ['terrain','props','braziers','valve'])r[key]=draft.ruin[key];
 r.doors=doorsOf(f.maze.id,f.maze.flags);f.obstacles=draft.obstacles;
}
function travel(f,to){
 const id=f.maze.id,memo=roomMemo(f);
 // Store health by stable authored spawn order. Backtracking cannot duplicate
 // food, reset a puzzle or restore a foe. Pick up any remaining drops later.
 memo.hp=f.enemies.map(e=>e.hp);
 memo.drops=f.nodes.filter(n=>!n.claimed&&n.type==='gather');
 const map=mazeRoom(to,f.maze,id);
 Object.assign(f,map,{nodes:to==='boss'?map.nodes:f.maze.rooms[to].drops||[],action:false,
  bossZones:[],shieldFlash:0,guardTime:0});
 if(to==='boss')f.hp=3;
}
function pushCart(f,action){
 const p=action.p,q=byId(f,'plate'),memo=roomMemo(f);
 let x=p.x,y=p.y;const [dx,dy]=DIR[action.dir];
 while(x+dx>0&&y+dy>0&&x+dx<f.worldW&&y+dy<f.worldH&&!f.obstacles.some(o=>o.x+.5===x+dx&&o.y+.5===y+dy)){
  x+=dx;y+=dy;
  if(x===q.x&&y===q.y)break;
 }
 if(x===p.x&&y===p.y){shout(f,'这边挡住了 · 换个方向推');return;}
 memo.cart=[x-.5,y-.5];
 if(x===q.x&&y===q.y){
  memo.solved=true;
  if(f.maze.id==='mill')f.maze.flags.coal=true;
  shout(f,'铜板压实了 · 北面的桥升起');
 }else shout(f,'煤车滑到了'+names[action.dir]+'边',1.4);
}
function waveStart(f){
 const r=f.ruin;
 r.wave={windup:6,warning:6,radius:1.75,ttl:0};
 r.valve.open=true;r.braziers[0].active=true;r.goal={x:r.braziers[0].x,y:r.braziers[0].y};
 r.hint='热浪！快进月灶水罩';
}
function bellCounter(f,id,stun,impact){
 const r=f.ruin,memo=roomMemo(f);
 if(id==='douse'){
  memo.doused=true;
  f.projectiles=[];f.bossZones=[];
  for(const e of f.enemies)if(e.hp>0)e.slowTime=Math.max(e.slowTime||0,2.2);
  if(!memo.blazed)r.steamTime=9;
  shout(f,memo.blazed?'月露打散了飞弹':'趁守卫还湿着 · 去左侧点火',1.1);
  return;
 }
 memo.blazed=true;
 r.combo=r.steamTime>0;r.steamTime=0;r.flareTime=1.25;
 f.combatJolt=.13;
 for(const e of f.enemies)if(e.hp>0){
  e.rush=null;e.bossAttack=null;
  if(r.combo&&impact)impact(e,e.isBoss?3:1);
  if(e.hp>0)stun(e,{dx:0,dy:-1},r.combo?3.4:1.9);
 }
 shout(f,r.combo?'水火相激 · 趁蒸汽追击！':'日灶震晕了守卫 · 趁机追击');
}
export function mazeUse(f,stun,impact){
 const action=mazeAction(f);
 if(!action)return false;
 const {id,p}=action,r=f.ruin,m=f.maze,g=m.flags,memo=roomMemo(f);
 if(id==='door'){travel(f,p.to);return true;}
 if(id==='valve'){waveStart(f);return true;}
 if(id==='douse'||id==='flare')bellCounter(f,id,stun,impact);
 else if(id==='cart')pushCart(f,action);
 else if(id==='reset'){
  delete memo.cart;shout(f,'拉回原处 · 站在煤车一侧推');
 }else if(id==='pipe'){
  memo.rotations??={};
  const activeTurns=p.links;
  if(!activeTurns)return false;
  // The new direction comes from the visible elbow, including after reload.
  const dirs=[...activeTurns].map(d=>compass[(compass.indexOf(d)+1)%4]).join('');
  const index=p.index;
  memo.rotations[index]=((p.rotation||0)+1)%4;
  reviseFloor(f);
  if(memo.solved){
   if(m.id==='pond')g.flow=true;
   shout(f,m.id==='pond'?'水路相连 · 北桥升起来了':'月池蓄满 · 东桥升起来了');
  }else shout(f,'转向'+[...dirs].map(d=>names[d]).join('')+' · 看水流到了哪里',1.5);
 }else if(id==='ignite'){
  g.bridge=true;
  for(const e of f.enemies)if(e.hp>0&&near(e,p)<8)stun(e,{dx:0,dy:-1},4);
  f.projectiles=[];shout(f,'日灶震晕守卫 · 东边的桥升起');
 }else if(id==='hammer'){
  g.sun=true;shout(f,'日火锤！水库东门的冰裂了',3);
 }else if(id==='ladle'){
  g.moon=true;shout(f,'月露瓢！地窖西门的火熄了',3);
 }else if(id==='seal'){
  g[p.id]=true;
  shout(f,g.cool&&g.thaw?'冰火双锁解除 · 北门已开':p.id==='thaw'?'冰墙碎了 · 东侧还在烧':'地火熄了 · 西侧还有冰');
 }else if(id==='well'){
  f.hp=3;memo.drank=true;shout(f,'山泉甘甜 · 体力全满');
 }else if(id==='switch'){
  g.shortcut=true;shout(f,'听！中庭的桥升起来了');
 }else if(id==='note'){
  g['note'+p.number]=true;f.ruinNotes??=[];
  if(!f.ruinNotes.includes(p.number))f.ruinNotes.push(p.number);
  shout(f,p.number===1?'铜片护刃 · 陶兽破绽追击增强':'铜片护身 · 挡一次陶兽伤害',3);
 }else if(id==='bell'){
  g.rang=true;shout(f,'门后传来一声铃响 · 炉火亮了',3);
 }else return false;
 reviseFloor(f);r.goal=null;
 return true;
}
export function mazeStep(f,dt){
 const r=f.ruin;
 if(!present(f))return;
 if(r.wave){
  const w=r.wave;
  if(w.ttl>0){
   w.ttl=Math.max(0,w.ttl-dt);
   if(!w.ttl){
    if(!f.maze.flags.sluice)waveStart(f);
    else {delete r.wave;r.goal=null;reviseFloor(f);}
   }
   return;
  }
  w.warning=Math.max(0,w.warning-dt);
  const safe=near(f.pos,r.braziers[0])<=w.radius;
  r.hint=(safe?'月灶保护中 · 等待 ':'热浪！快进月灶水罩 ')+Math.ceil(w.warning)+' 秒';
  if(w.warning<=0){
   w.ttl=.55;
   if(safe){
    f.maze.flags.sluice=true;
    shout(f,'月泉退水 · 走石路去北岸');
   }else r.hint='没赶上 · 再来一次';
  }
  return;
 }
 if(r.steamTime>0)r.steamTime=Math.max(0,r.steamTime-dt);
 if(r.flareTime>0)r.flareTime=Math.max(0,r.flareTime-dt);
 if(r.signTime>0)r.signTime=Math.max(0,r.signTime-dt);
 const p=closestFixture(f);
 const warning=p&&needs(f,p);
 if(warning)r.hint=warning;
 else if(p?.kind==='cart'&&!cartDirection(p,f.pos))r.hint='走到煤车一侧再推';
 else if(r.signTime>0)r.hint=r.sign;
 else if(r.steamTime>0)r.hint='左侧日灶 · 蒸汽反击剩 '+Math.ceil(r.steamTime)+' 秒';
 else r.hint=mazePlan(f).goal;
}
export function mazeKill(f,e){
 if(!present(f))return false;
 const m=f.maze;
 m.kills++;
 e.bossAttack=null;e.rush=null;
 f.bossZones=(f.bossZones||[]).filter(z=>z.ownerId!==e.id);
 // The reward belongs to this room, never a second campaign boss receipt.
 const alive=f.enemies.some(o=>o.hp>0);
 const memo=roomMemo(f),first=!memo.pan&&['entry','mill','pond','cistern','gallery'].includes(m.id);
 if(!alive||first){
  memo.pan=true;
  if(!alive)f.hp=Math.min(3,f.hp+1);
  const ingredient=e.kind==='pepper'?'chili':e.kind==='steam_crab'?'potato':e.kind==='chicken'?'chicken':'mushroom';
  f.nodes.push({key:'pantry-'+e.id,id:ingredient,n:1,type:'gather',x:e.x,y:e.y,claimed:false});
  shout(f,alive?'守卫掉下了食材 · 靠近拾取':'守卫全退 · 补一颗心，留下食材');
 }
 return true;
}
export function mazeDefeat(f){
 if(!present(f))return false;
 // Revive at the landing, keeping the room's solved puzzles and defeated
 // enemies. Nothing is added to the bag or paid out to the shop here.
 f.maze.falls++;
 f.hp=3;f.pos={...f.spawn};f.x=f.pos.x;f.y=f.pos.y;
 f.damageCd=3;f.moving=false;f.attackFx=null;f.skillFx=0;
 f.projectiles=[];f.bossZones=[];f.playerProjectiles=[];f.potBurst=null;
 if(f.companion)Object.assign(f.companion,f.spawn,{moving:false,swing:null});
 for(const e of f.enemies)if(e.hp>0){
  Object.assign(e,e.home,{warning:0,cooldown:2.5,rush:null,bossAttack:null,
   ecologyAttack:null,ecologyRush:null,path:null,stagger:null,hitResponse:null});
 }
 if(!f.maze.flags.sluice)delete f.ruin.wave;
 f.ruin.steamTime=0;f.ruin.flareTime=0;
 f.ruin.goal=null;reviseFloor(f);
 shout(f,'炉灯送你回到门前 · 机关进度保留',3);
 return true;
}
