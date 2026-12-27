// All state is local to a single expedition. The room graph supplies both
// the doors on the floor and the atlas: never add a separate UI-only route.
import {ruinRoomMap} from './hearth_ruin.js?v=cb3-art37';

const ATLAS={
 entry:['林间古渡',2,4,21,23,['hub']],
 hub:['候行大厅',2,3,23,21,['entry','mill','pond','gallery']],
 mill:['运炭工坊',1,3,23,23,['hub','forge']],
 forge:['赤铜机房',1,2,25,21,['mill','gallery','vault']],
 vault:['行李库房',0,2,23,23,['forge']],
 pond:['引水花园',3,3,23,23,['hub','cistern']],
 cistern:['月泉水库',3,2,25,21,['pond','gallery','garden']],
 garden:['雾中温室',4,2,23,21,['cistern']],
 gallery:['合流回廊',2,2,27,25,['forge','hub','cistern','heart']],
 heart:['调压机室',2,1,23,25,['gallery','boss']],
 boss:['守门大殿',2,0,13,15,[]]
};
const DIR={n:[0,-1],e:[1,0],s:[0,1],w:[-1,0]};
const compass='nesw',names={n:'北',s:'南',e:'东',w:'西'};
const center=(x,y)=>({x:x+.5,y:y+.5});
const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const byId=(f,id)=>f.ruin.props.find(p=>p.id===id);
const roomMemo=f=>f.maze.rooms[f.maze.id];
const roomName=id=>ATLAS[id][0];
const present=f=>!!f?.ruin?.mazeId&&f.maze?.id===f.ruin.mazeId;
import {spawnSentry,sentrySupply} from './kiln_sentries.js?v=cb3-art37';

export function mazeAtlas(f){
 return Object.entries(ATLAS).map(([id,[name,col,row,,,links]])=>({
  name,col,row,id,links:[...links],here:id===f?.maze?.id,seen:!!f?.maze?.visited?.[id]
 }));
}
function lockReason(from,to,g){
 if(from==='entry'&&!g.bridge)return '先点亮西岸的日能台';
 if(to==='gallery'&&from==='hub'&&!g.shortcut)return '另一头有插销 · 从合流回廊开启';
 if(to==='hub'&&from==='gallery'&&!g.shortcut)return '拉下门边插销';
 if(to==='forge'&&from==='mill'&&!g.coal)return '让煤车压住铜板';
 if(to==='cistern'&&from==='pond'&&!g.flow)return '转动弯管，引水入池';
 if((to==='forge'&&from==='gallery'||to==='gallery'&&from==='forge')&&!g.sun)return '日纹封门 · 在机房找到日火锤';
 if((to==='cistern'&&from==='gallery'||to==='gallery'&&from==='cistern')&&!g.moon)return '月纹封门 · 在水库找到月泉阀';
 if(to==='garden'&&!g.sun)return '工坊深处的锤能敲碎蓝冰';
 if(to==='vault'&&!g.moon)return '水库的月泉阀能浇灭地火';
 if(to==='heart'&&(!g.thaw||!g.cool))return '回廊双锁 · 破冰熄火';
 if(to==='boss'&&!g.rang)return '北门闭锁 · 等待调压';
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


// Shaped walls, watercourses and moving bridges share the collision map.
// Integer rectangles are inclusive. Props use cell centres in action space.

// Keep the tap target on a reachable apron, while the object occupies a
// real tile. Its visible centre and the reach check share the same origin.
function installStationBodies(f){
 const {ruin:r,obstacles:solids}=f;
 const cells=new Set(solids.map(o=>o.y*f.worldW+o.x));
 const occupy=(x,y,id)=>{
  x=Math.floor(x);y=Math.floor(y);
  const k=y*f.worldW+x;
  if(!cells.has(k)){cells.add(k);solids.push({x,y,stationBody:id})}
 };
 for(const d of r.doors){
  const [dx,dy]=DIR[d.dir];
  d.body={x:d.x+dx,y:d.y+dy};
  for(const i of [-1,0,1])occupy(d.body.x+i*dy,d.body.y+i*dx,'door-'+d.to);
 }
 for(const p of r.props){
  // Flush pressure plates and recessed conduits can be walked on.
  if(['pipe','plate','bridge'].includes(p.kind)||r.mazeId==='cistern'&&p.kind==='moon')continue;
  occupy(p.x,p.y,p.id);
  if(p.kind!=='cart')p.body={x:p.x,y:p.y};
 }
 for(const p of r.props)if(p.body){
  for(const [dx,dy] of [DIR.s,DIR.w,DIR.e,DIR.n]){
   const x=p.x+dx,y=p.y+dy;
   if(!cells.has(Math.floor(y)*f.worldW+Math.floor(x))){p.x=x;p.y=y;break}
  }
 }
 r.stationBodies=true;
}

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
  f.enemies.push(spawnSentry(id,kind,x,y,i,memo.hp?.[i]));
 };
 const well=(x,y)=>prop('well',x,y,'喝一口泉水',memo.drank);
 const rail=(x,y,px,py,rx,ry)=>{
  // In the old layout the return lever was in the path of travel. A migrated
  // unsolved cart parked on the new lever returns to the loading mark once.
  if(!memo.solved&&memo.cart?.[0]===rx&&memo.cart[1]===ry)delete memo.cart;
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
  // The open bank gives a first glimpse of the viaduct across the cut.
  channel(1,10,19,11);channel(1,9,4,9);channel(15,12,19,13);
  if(g.bridge)span(12,10,14,11);
  rock(2,15,3,18);rock(7,12,8,14);wall(7,18,7,18);rock(13,17,15,20);wall(13,18,13,18);rock(16,6,18,8);
  wall(6,5,11,6);wall(6,3,6,4);rock(3,7,4,8);
  prop('sun',4,13,'启动日能台',g.bridge);
  well(5,18);
  sentry('clay',7,16);sentry('jelly',11,13);
  sentry('porter',13,6);sentry('clay',8,8);
 }else if(id==='hub'){
  // The garden path back to the concourse physically changes once the
  // gallery latch is pulled from the far side.
  channel(6,4,16,5);wall(1,4,5,5);wall(17,4,21,5);
  if(g.shortcut)span(10,4,12,5);
  wall(5,7,6,8);wall(16,7,17,8);wall(5,12,6,13);wall(16,12,17,13);
  channel(9,13,13,14);channel(9,9,9,12);channel(13,9,13,12);
  prop('sun',7,7,'西翼 · 日火锤',g.sun,{active:false});
  prop('moon',15,7,'东翼 · 月泉阀',g.moon,{active:false});
  well(11,11);
  sentry('porter',7,16);sentry('clay',14,16);sentry('jelly',4,10);
  sentry('coal',18,9);
 }else if(id==='mill'){
  lava(1,5,21,6);
  if(g.coal)span(10,5,12,6);
  // A block arrests the run. Stand below the cart, then move to its west side.
  wall(6,7,8,7);wall(3,10,4,13);rock(12,11,13,13);wall(16,10,16,16);
  wall(6,18,11,18);rock(18,4,20,4);rock(4,2,6,3);
  rail(7,14,14,8,10,15);well(18,18);
  sentry('porter',18,14);sentry('coal',13,16);sentry('scarab',12,9);
  sentry('clay',5,16);sentry('porter',10,3);
 }else if(id==='forge'){
  wall(5,5,6,8);wall(5,13,6,15);wall(18,5,19,8);wall(18,13,19,15);
  lava(4,16,9,17);lava(15,16,20,17);lava(9,5,15,6);
  if(!g.moon)lava(4,9,4,12);
  wall(4,1,4,8);wall(4,13,4,15);wall(4,18,4,19);
  prop('hammer',12,3,'取下日火锤',g.sun);
  well(21,16);
  sentry('scarab',10,14);sentry('coal',15,13);
  sentry('foreman',12,10);sentry('porter',16,7);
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
  sentry('jelly',3,13);sentry('clay',7,11);sentry('porter',15,18);
  sentry('scarab',14,8);sentry('coal',9,3);
 }else if(id==='cistern'){
  channel(1,6,23,7);channel(7,8,8,13);channel(16,12,17,19);
  rock(13,11,14,13);wall(5,12,6,14);wall(19,8,20,8);wall(19,12,20,14);
  if(!g.sun)add('ice',20,9,20,11);
  wall(20,15,20,19);
  if(g.sluice)span(10,6,12,7);
  r.valve=prop('valve',9,15,'扳下水闸',g.sluice,{open:!!(g.sluice||r.wave)});
  prop('moon',13,9,'冷却台水罩',g.sluice,{active:!!r.wave});
  prop('ladle',12,3,'装好月泉阀',g.moon);
  well(6,16);
  sentry('porter',14,16);sentry('jelly',6,9);
  sentry('scarab',10,10);sentry('coal',17,10);sentry('clay',14,4);
 }else if(id==='vault'){
  // The long run needs four pushes. The near stopper is also a clue;
  // aiming straight for the copper plate leaves the car on the wrong row.
  lava(1,4,21,4);lava(1,5,6,5);lava(15,18,21,20);
  if(memo.solved)span(10,4,12,4);
  wall(15,6,17,6);wall(9,7,9,9);wall(10,15,12,15);
  wall(5,9,6,11);rock(4,17,5,19);wall(19,12,20,14);
  rail(16,15,5,14,18,9);
  prop('note',11,2,'取下破甲齿轮',g.note1,{number:1});well(8,17);
  sentry('scarab',13,13);sentry('porter',8,10);
  sentry('coal',6,7);sentry('jelly',11,17);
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
  prop('note',20,9,'装上护身轮',g.note2,{number:2});well(6,17);
  sentry('clay',6,9);sentry('scarab',10,13);sentry('porter',14,7);sentry('jelly',18,11);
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
  prop('seal',17,10,'月泉阀灭火',g.cool,{id:'cool',type:'lava'});
  prop('switch',13,19,'拉开大厅插销',g.shortcut);
  well(9,16);
  sentry('porter',7,11);sentry('coal',18,12);sentry('scarab',14,18);
  sentry('clay',8,5);sentry('jelly',19,6);
 }else if(id==='heart'){
  // Two protected side lanes and narrow cover favour a deliberate approach
  // to the keeper. The main regulator stays sealed until the watch is clear.
  lava(1,6,8,7);channel(14,6,21,7);lava(1,17,6,18);channel(16,17,21,18);
  wall(6,10,7,12);wall(15,10,16,12);wall(9,16,12,16);wall(8,20,8,21);
  if(!g.rang)add('bars',9,4,13,4);
  prop('bell',11,6,'释放北门闭锁',g.rang);well(14,20);
  prop('sun',5,13,'启动日能台震敌',memo.blazed);
  prop('moon',17,13,'喷雾散弹',memo.doused);
  sentry('coal',5,15);sentry('porter',15,15);
  sentry('tide',11,11);sentry('scarab',18,9);sentry('clay',9,8);
 }
 r.terrain=[...tiles.values()];
 f.obstacles=r.terrain.filter(t=>!deck.has(t.y*w+t.x)).map(({x,y})=>({x,y}));
 installStationBodies(f);
 r.braziers=r.props.filter(p=>p.kind==='sun'||p.kind==='moon');
}
export function mazeRoom(id='entry',maze=null,from){
 const [zoneTitle,,,worldW,worldH]=ATLAS[id];
 const m=maze||{visited:{},flags:{},kills:0,falls:0,rooms:{}};
 m.id=id;m.visited[id]=true;
 if(id==='boss'){
  const map=ruinRoomMap(3,m.flags.note1?'flame':null,35);
  if(m.flags.note2)map.ruin.reserve='rest';
  protectThreshold(map);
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
 clearStationBodies(f,[f.spawn]);f.x=f.spawn.x;f.y=f.spawn.y;
 f.ruin.hint=mazePlan(f).goal;
 return f;
}

// Brief in-world direction stays separate from optional solutions on the map.
// Initial hints communicate the rule. Explicit move sequences live only here.
export function mazePlan(f){
 const id=f?.maze?.id;
 if(!id)return {goal:'寻找旧徽记',tip:'在古渡西岸找到日能台，启动它升起吊桥。'};
 const g=f.maze.flags,m=roomMemo(f),left=f.enemies.filter(e=>e.hp>0).length;
 const plan=(goal,tip)=>({goal,tip});
 const next=g.sun&&g.moon?'动力恢复 · 去合流回廊':g.sun?'去东边的引水花园':g.moon?'去西边的运炭工坊':'西边运炭 · 东边引水';
 switch(id){
  case 'entry':return g.bridge?
   plan('过东侧木桥 · 去北边大厅','从东侧木桥过河，绕过石墙，走近北面的门。'):
   plan('开启浮桥 · 找西岸金光','往左上方去。启动日能台会震晕附近的守卫，升起右边的浮桥。');
  case 'hub':return plan(next,g.sun&&g.moon?
   (g.shortcut?'北面的桥通往回廊。两翼尽头也都能抵达。':'从机房或水库进入回廊，拉开南边的插销就能从大厅直达。'):
   '西边的工坊和东边的花园都能先去。带回日火锤与月泉阀，恢复供能与冷却，另一侧的封锁也会松开。');
  case 'mill':return g.coal?
   plan('煤车到位 · 北桥通往机房','机房里有一柄锤，清除看守后去北边取。'):
   plan('煤车滑到碰墙才停 · 压住铜板','走到煤车下方往北推。绕到它左侧往东推到压板。卡住时拉车旁的复位杆。');
  case 'forge':return g.sun?
   plan('供能恢复 · 东边通回廊',g.moon?'水库的水雾已熄灭西门地火，库房里有破甲齿轮。':'东门通回廊。记住西门那道地火，用月泉阀就能回来取宝。'):
   left?plan('守卫护住日火锤 · 还剩 '+left+' 只','清除机房里的全部守卫。炉心监工蓄力时躲到侧面，追上去用厨具技。'):
   plan('去北边取日火锤','绕到上方岩浆背后，拿起日火锤。');
  case 'vault':return g.note1?
   plan('齿轮已装好 · 原路回机房','大殿的守卫露出破绽时，追击多造成一点伤害。'):
   m.solved?plan('跨过北桥取破甲齿轮','桥那头的石台上有一枚能装到厨具上的齿轮。'):
   plan('绕开挡岩 · 把车送到西边','滑车路线依次向北、西、南、西。推错时到右边的复位杆拉回煤车。');
  case 'pond':return g.flow?
   plan('水接通了 · 北边去月泉','沿新铺的石路过河，到水库里找冷却台。'):
   plan('转接弯管 · 从水轮引水到月印','从左下水轮开始，逐节转动接头。第一节向左和上，第二节向下和右，第三节向左和上。亮起的管子表示水已流到。');
  case 'cistern':return g.moon?
   plan('供水恢复 · 西边通回廊',g.sun?'日火锤已破开东门的冰墙，温室里还藏着护身轮。':'西门通回廊。等找到日火锤，再来试试东门的冰墙。'):
   g.sluice?plan('去北岸取月泉阀','从冷却台左边的石路过水，到北边的台座拾取月泉阀。'):
   plan('先找冷却台 · 再扳南边水闸','开启水闸后沿石墙左侧往北跑，再向右进冷却台水罩。留到热浪消散，失败可再试。');
  case 'garden':return g.note2?
   plan('护身轮已装好 · 原路回水库','大殿的守卫攻击时，这个护身轮帮你抵挡一次。'):
   m.solved?plan('跨过东桥取护身轮','新升起的石路通往右侧的护身轮。'):
   plan('沿水痕转接弯管 · 引水过园','从左下水轮追踪水流，让管道先向上绕过花坛，再向下、向右、向上接入月印。');
  case 'gallery':return g.cool&&g.thaw?
   plan('双锁已开 · 去北面的机室','穿过任一侧的缺口，可从两旁绕进北门。两翼还藏着旧零件，进大殿前能回头找。'):
   !g.sun||!g.moon?plan(g.shortcut?next:'拉开南边插销 · 打通近路',
    '中央水池南侧的拉杆通向大厅。'+next+'，用两件工具开启北墙的锁。'):
   plan(!g.thaw&&!g.cool?'开回廊双锁 · 西冰东火':g.thaw?'去东边用水雾浇火':'去西边用日火敲冰',
    '在北墙左侧的蓝冰旁挥锤，右侧的地火旁泼水。留心大厅的回程桥。');
  case 'heart':return g.rang?
   plan('北门通大殿 · 进去后不能折返','陶兽战前会补满生命。炉鸣时进右边冷却台水罩，等釉色变蓝后再启动左边的日能台。'):
   left?plan('清除月泉卫士 · 还剩 '+left+' 只',m.blazed?'绕过石墙躲开月泉卫士的射流，清场后启动北侧的调压器。':'两台各用一次。先去右边喷雾散弹，再趁水没干跑到左边点火，蒸汽会冲击守卫。'):
   plan('去北侧释放闭锁','扳动北侧调压器，两路蒸汽合流，格栅就会升起。');
  default:return plan('守火陶兽','躲开脚下火纹，听到炉鸣立刻进右边的冷却台水罩。等陶壳冷却，去左边启动日能台破壳。');
 }
}

function closestFixture(f){
 const r=f.ruin;
 let best=null,radius=1.4;
 for(const p of [...r.props,...r.doors]){
  if(!p.to&&!p.active)continue;
  const point=p.body&&!p.to?p.body:p,d=near(point,f.pos);
  if(d>=radius||p.kind==='well'&&f.hp===3)continue;
  // Users can operate a fixture from any side, never through masonry.
  if(d>.8&&f.obstacles.some(o=>!(o.stationBody&&o.stationBody===p.id)&&
    Math.abs(o.x+.5-(point.x+f.pos.x)/2)<.47&&Math.abs(o.y+.5-(point.y+f.pos.y)/2)<.47))continue;
  best=p;radius=d;
 }
 return best;
}
function needs(f,p){
 const g=f.maze.flags;
 if(p.to)return p.why;
 if(p.kind==='seal'&&p.id==='thaw'&&!g.sun)return '需要机房中的日火锤';
 if(p.kind==='seal'&&p.id==='cool'&&!g.moon)return '需要水库中的月泉阀';
 if(f.maze.id==='heart'&&['moon','sun'].includes(p.kind)&&!f.enemies.some(e=>e.hp>0))return '再往北走 · 释放闭锁';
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
 const oldCart=r.props.find(p=>p.kind==='cart'),migrating=!r.stationBodies;
 const draft={...f,enemies:[],ruin:{...r,props:[],doors:doorsOf(f.maze.id,f.maze.flags)}};
 layout(draft,roomMemo(f));
 for(const key of ['terrain','props','braziers','valve'])r[key]=draft.ruin[key];
 r.doors=draft.ruin.doors;r.stationBodies=true;f.obstacles=draft.obstacles;
 // Operating a console, opening a gate or turning a pipe can only remove
 // obstacles. Don't displace a cook brushing past a rounded wall corner.
 const parked=r.props.find(p=>p.kind==='cart');
 if(migrating)clearStationBodies(f);
 else if(parked&&(!oldCart||near(oldCart,parked)>.01)){
  const onTrack=a=>a&&Math.abs(parked.x-a.x)<.98&&Math.abs(parked.y-a.y)<.98;
  clearStationBodies(f,[f.spawn,f.pos,f.companion,...f.enemies,...f.nodes].filter(onTrack));
 }
}
function protectThreshold(f){
 f.ruin.stationBodies=true;
 for(let x=4;x<=8;x++)for(let y=0;y<=1;y++){
  if(!f.obstacles.some(t=>t.x===x&&t.y===y))f.obstacles.push({x,y,stationBody:'threshold'});
 }
}
function clearStationBodies(f,occupants=[f.spawn,f.pos,f.companion,...f.enemies,...f.nodes]){
 // A parked cart or a migrated device can occupy a tile from an older save.
 // Move only overlapping occupants to a free adjacent centre.
 const free=(x,y)=>!f.obstacles.some(o=>Math.abs(o.x+.5-x)<.89&&Math.abs(o.y+.5-y)<.89);
 for(const actor of occupants){
  if(!actor||free(actor.x,actor.y))continue;
  let best,range=Infinity;
  for(let x=Math.floor(actor.x)-4;x<=Math.floor(actor.x)+4;x++)for(let y=Math.floor(actor.y)-4;y<=Math.floor(actor.y)+4;y++){
   if(x<1||y<1||x>=f.worldW-1||y>=f.worldH-1)continue;
   const d=Math.hypot(actor.x-x-.5,actor.y-y-.5);
   if(d<range&&free(x+.5,y+.5)){best=center(x,y);range=d}
  }
  if(best)Object.assign(actor,best);
 }
 if(f.pos){f.x=f.pos.x;f.y=f.pos.y}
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
 r.hint='热浪！快进冷却台水罩';
}
function counterPulse(f,id,stun,impact){
 const r=f.ruin,memo=roomMemo(f);
 if(id==='douse'){
  memo.doused=true;
  f.projectiles=[];f.bossZones=[];
  for(const e of f.enemies)if(e.hp>0)e.slowTime=Math.max(e.slowTime||0,2.2);
  if(!memo.blazed)r.steamTime=9;
  shout(f,memo.blazed?'水雾打散了飞弹':'趁守卫还湿着 · 去左侧点火',1.1);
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
 shout(f,r.combo?'水火相激 · 趁蒸汽追击！':'日能台震晕了守卫 · 趁机追击');
}
export function mazeUse(f,stun,impact){
 const action=mazeAction(f);
 if(!action)return false;
 const {id,p}=action,r=f.ruin,m=f.maze,g=m.flags,memo=roomMemo(f);
 if(id==='door'){travel(f,p.to);return true;}
 if(id==='valve'){waveStart(f);return true;}
 if(id==='douse'||id==='flare')counterPulse(f,id,stun,impact);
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
  f.projectiles=[];shout(f,'日能台震晕守卫 · 东边的桥升起');
 }else if(id==='hammer'){
  g.sun=true;shout(f,'供能恢复 · 水库东门冰裂了',3);
 }else if(id==='ladle'){
  g.moon=true;shout(f,'供水恢复 · 机房西门火熄了',3);
 }else if(id==='seal'){
  g[p.id]=true;
  shout(f,g.cool&&g.thaw?'冰火双锁解除 · 北门已开':p.id==='thaw'?'冰墙碎了 · 东侧还在烧':'地火熄了 · 西侧还有冰');
 }else if(id==='well'){
  f.hp=3;memo.drank=true;shout(f,'山泉甘甜 · 体力全满');
 }else if(id==='switch'){
  g.shortcut=true;shout(f,'听！大厅的桥升起来了');
 }else if(id==='note'){
  g['note'+p.number]=true;f.ruinNotes??=[];
  if(!f.ruinNotes.includes(p.number))f.ruinNotes.push(p.number);
  shout(f,p.number===1?'齿轮已装好 · 大殿追击增强':'护身轮已装好 · 抵挡一次攻击',3);
 }else if(id==='bell'){
  g.rang=true;shout(f,'汽压稳定 · 北门已开',3);
 }else return false;
 reviseFloor(f);r.goal=null;
 return true;
}
// Idempotent for pre-station field saves. Called before movement and on
// simulation-only updates. Keep HP, enemy identity, drops and puzzle progress.
export function prepareStation(f){
 const r=f?.ruin;
 if(!r||!f.maze||r.stationBodies)return;
 if(f.maze.id==='boss'){
  protectThreshold(f);
  f.zoneTitle=roomName('boss');
  if(/灶|铃|铜片/.test(r.hint)){
   r.hint=r.defeated?'陶兽停止攻击 · 检查控制台':r.braziers[0].active?'启动左侧日能台破壳':'炉鸣时进右侧冷却台水罩';
  }
  clearStationBodies(f);
 }else if(present(f)){
  f.zoneTitle=roomName(f.maze.id);
  reviseFloor(f);r.sign='';r.signTime=0;
  r.hint=mazePlan(f).goal;
 }
}
export function mazeStep(f,dt){
 const r=f.ruin;
 prepareStation(f);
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
  r.hint=(safe?'冷却台保护中 · 等待 ':'热浪！快进冷却台水罩 ')+Math.ceil(w.warning)+' 秒';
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
 else if(r.steamTime>0)r.hint='左侧日能台 · 蒸汽反击剩 '+Math.ceil(r.steamTime)+' 秒';
 else r.hint=mazePlan(f).goal;
}
export function mazeKill(f,e){
 if(!present(f))return false;
 const m=f.maze;
 m.kills++;
 e.bossAttack=null;e.rush=null;e.order=null;e.drive=null;e.strike=null;
 f.bossZones=(f.bossZones||[]).filter(z=>z.ownerId!==e.id);
 // The reward belongs to this room, never a second campaign boss receipt.
 const alive=f.enemies.some(o=>o.hp>0);
 const memo=roomMemo(f),first=!memo.pan&&['entry','mill','pond','cistern','gallery'].includes(m.id);
 if(!alive||first){
  memo.pan=true;
  if(!alive)f.hp=Math.min(3,f.hp+1);
  const ingredient=sentrySupply(e);
  f.nodes.push({key:'pantry-'+e.id,id:ingredient,n:1,type:'gather',x:e.x,y:e.y,claimed:false});
  shout(f,alive?'走过补给袋 · 拾取行粮':'守卫停机 · 补一颗心，拾取行粮');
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
   order:null,drive:null,strike:null,ecologyAttack:null,ecologyRush:null,path:null,stagger:null,hitResponse:null});
 }
 if(!f.maze.flags.sluice)delete f.ruin.wave;
 f.ruin.steamTime=0;f.ruin.flareTime=0;
 f.ruin.goal=null;reviseFloor(f);
 shout(f,'炉灯送你回到门前 · 机关进度保留',3);
 return true;
}
