// Kiln station automata. No forest AI or food anatomy: an opponent is a
// piece of equipment with an immutable job, a home tile and a readable tell.
// Position and attack plan are JSON data; movement never depends on a renderer.
const posts={
 clay:    ['巡炉陶偶',3,1.18,'bash','chicken'],
 jelly:   ['蒸汽水母',2,.72,'jet','mushroom'],
 porter:  ['搬运石像',4,.92,'shunt','mushroom'],
 scarab:  ['磁铜甲虫',3,1.10,'pull','potato'],
 coal:    ['煤炭灵',2,1.12,'kindle','chili'],
 foreman: ['炉心监工',8,.64,'forge','chili'],
 tide:    ['月泉卫士',9,.72,'crest','potato']
};
const oldPosts={chicken:'clay',sporeling:'jelly',boar:'porter',steam_crab:'scarab',
 pepper:'coal',boss_ember:'foreman',boss_spore:'tide'};
const near=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const xy=p=>({x:p.x,y:p.y});

const heading=(a,b)=>{
 const n=near(a,b);
 return n<.001?{x:0,y:1}:{x:(b.x-a.x)/n,y:(b.y-a.y)/n};
};
export function spawnSentry(room,post,x,y,i,health){
 const [name,hp]=posts[post],home={x:x+.5,y:y+.5};
 return {id:'kiln-'+room+'-'+i,kind:'station_'+post,sentry:post,name,home,...home,
  ...(post==='foreman'||post==='tide'?{isBoss:true}:{}),
  hp:health??hp,maxHp:hp,phase:i,warning:0,turn:0,slowTime:0,
  heading:{x:0,y:1},cooldown:1.1+i*.22,lootDropped:health===0};
}
export function sentrySupply(e){
 return posts[e.sentry||oldPosts[e.kind]]?.[4]||'mushroom';
}
export function sentryReach(e){return e.ruinBoss?1.27:e.isBoss?.48:.40;}
function wake(e){
 const post=oldPosts[e.kind];
 if(!post||e.sentry||e.ruinBoss)return;
 Object.assign(e,{sentry:post,name:posts[post][0],kind:'station_'+post,turn:0,
  heading:{x:0,y:1},warning:0,cooldown:1.2});
 for(const key of ['brainVersion','bossAttack','rush','ecologyAttack','ecologyRush','aim','attackOrigin'])delete e[key];
}
// Resolve a crowd in order of right of way: chef, active sentries, partner.
// If a body has no safe room to yield in a one-tile dead end, restore the
// previous legal formation for that tick. Timers and damage still advance.
const prior=new WeakMap();
function seat(f,e,actors,r,blocked){
 const legal=p=>!blocked(f,p,r)&&actors.every(({actor,radius})=>near(p,actor)>=r+radius-.00001);
 if(legal(e))return true;
 const old=prior.get(e);
 // Try a small radial slide from the obstruction, sorted by forward intent.
 const closest=actors.filter(({actor,radius})=>near(e,actor)<r+radius)
  .sort((a,b)=>near(a.actor,e)-near(b.actor,e))[0];
 if(closest){
  const from=closest.actor,gap=r+closest.radius;
  const a=Math.atan2(e.y-from.y,e.x-from.x);
  const len=near(e,from);
  for(const off of [0,.1,-.1,.22,-.22,.39,-.39,.58,-.58,.79,-.79,1,-1,1.25,-1.25,1.55,-1.55]){
   const p={x:from.x+gap*Math.cos(a+off),y:from.y+gap*Math.sin(a+off)};
   const jump=near(e,p);
   if(jump>Math.max(.41,1.17-len)||!legal(p))continue;
   let free=true;
   for(let i=.08;i<jump-.01;i+=.08){
    if(blocked(f,{x:e.x+(p.x-e.x)*i/jump,y:e.y+(p.y-e.y)*i/jump},r)){free=false;break}
   }
   if(free){Object.assign(e,p);return true}
  }
 }
 if(old&&legal(old)){Object.assign(e,old);return true}
 return false;
}
function release(e){
 e.order=null;e.drive=null;e.warning=0;e.moving=false;e.cooldown=Math.max(.42,e.cooldown);
}
function snapOut(f,e,actors,r,blocked){
 let best=null,score=Infinity;
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  const q={x:Math.floor(e.x)+dx+.5,y:Math.floor(e.y)+dy+.5},d=near(q,e);
  if(d>=score||blocked(f,q,r)||actors.some(({actor,radius})=>near(q,actor)<r+radius))continue;
  best=q;score=d;
 }
 if(best){Object.assign(e,best);if(e.sentry)release(e)}
}
export function bindSentry(f,blocked){
 if(!f.maze||!f.ruin)return;
 const actors=[{actor:f.pos,radius:.35}];
 if(f.ruin.mazeId){
  let rollback=false;
  for(const e of f.enemies){
   wake(e);
   if(e.hp<=0||!e.sentry)continue;
   const r=sentryReach(e);
   // Moving trolleys can occupy a saved guard position on return.
   if(!seat(f,e,actors,r,blocked)){
    if(!prior.has(e)||blocked(f,prior.get(e),r))snapOut(f,e,actors,r,blocked);
    else rollback=true;
   }
   actors.push({actor:e,radius:r});
  }
  if(rollback)for(const {actor,radius} of actors){
   const old=prior.get(actor);
   if(old&&!blocked(f,old,radius))Object.assign(actor,old);
  }
  f.x=f.pos.x;f.y=f.pos.y;
  for(const {actor:e} of actors){
   if(e.order&&near(e,e.order.origin)>.08)release(e);
   prior.set(e,xy(e));
  }
 }else {
  const boss=f.enemies.find(e=>e.ruinBoss);
  if(boss)actors.push({actor:boss,radius:1.01});
 }
 const c=f.companion;
 if(c){
  if(!seat(f,c,actors,.34,blocked))snapOut(f,c,actors,.34,blocked);
  prior.set(c,xy(c));
 }
}
// The station's boiler, pump and transporter each have their own failure
// mode. Elite cycles alternate ranged control with a punishable body attack.
const technique={
 // shape, trigger, range, half width / radius, windup, cooldown
 bash:   ['sweep',1.46,1.58,1.12,.74,1.55],
 shunt:  ['drive',3.88,3.7,.56,.91,1.90],
 pull:   ['magnet',2.40,2.55,.60,.76,1.94],
 jet:    ['fan',3.48,4.40,.24,.84,2.05],
 kindle: ['blast',1.35,0,1.43,.91,1.84],
 forge:  ['bomb',4.12,3.8,1.06,1.06,1.71],
 horn:   ['fan',4.12,4.8,.23,1.02,1.52],
 quake:  ['blast',2.04,0,2.12,1.04,1.57],
 crest:  ['fan',4.42,4.85,.21,1.04,1.55],
 column: ['bomb',4.28,4.08,.87,.96,1.38],
 tide:   ['drive',3.9,3.15,.64,.95,1.58]
};
function techniqueFor(e,d){
 if(e.sentry==='foreman')return e.turn%2===0?'forge':d<2?'quake':'horn';
 if(e.sentry==='tide')return ['crest','column','tide'][e.turn%3];
 return posts[e.sentry][3];
}
function walk(f,e,sign,speed,blocked){
 const r=e===f.pos?.34:sentryReach(e),nx=e.x+sign.x*speed,ny=e.y+sign.y*speed;
 if(!blocked(f,{x:nx,y:ny},r)){e.x=nx;e.y=ny;return true}
 return false;
}
function trace(f,o,h,d,r,blocked){
 let length=0;
 for(let i=1;i<=Math.ceil(d/.07);i++){
  const step=Math.min(i*.07,d);
  if(blocked(f,{x:o.x+h.x*step,y:o.y+h.y*step},r))break;
  length=step;
 }
 return length;
}
function lock(f,e,key,blocked){
 const [shape,,reach,width,wind]=technique[key],o=xy(e),h=heading(o,f.pos);
 const cool=e.sentry==='jelly'||e.sentry==='tide';
 const spread=key==='crest'?[-.7,-.35,0,.35,.7]:key==='horn'?[-.41,0,.41]:[-.19,.19];
 const length=shape==='drive'?trace(f,o,h,reach,sentryReach(e),blocked):
   shape==='bomb'?Math.min(near(o,f.pos),reach):reach;
 const order={key,shape,origin:o,h,length,width,cool,wind,
  end:{x:o.x+h.x*length,y:o.y+h.y*length}};
 if(shape==='fan')order.rays=spread.map(a=>{
  const v={x:h.x*Math.cos(a)-h.y*Math.sin(a),y:h.y*Math.cos(a)+h.x*Math.sin(a)};
  return {...v,len:trace(f,o,v,reach,.03,blocked)};
 });
 e.heading=h;e.warning=wind;e.windupTotal=wind;e.order=order;e.moving=false;
}
function resolve(f,e,a,actions){
 const {origin:o,h,end,shape,width:w,cool}=a;
 const side=p=>Math.abs((p.y-o.y)*h.x-(p.x-o.x)*h.y);
 const forward=p=>(p.x-o.x)*h.x+(p.y-o.y)*h.y;
 const hits=p=>{
  if(!actions.clear(f,o,p))return false;
  if(shape==='sweep')return near(o,p)<a.length&&forward(p)>near(o,p)*Math.cos(w);
  if(shape==='bomb')return near(p,end)<w;
  if(shape==='blast')return near(o,p)<w;
  return side(p)<w&&forward(p)>-.06&&forward(p)<a.length+.04;
 };
 if(shape==='fan'){
  const speed=cool?2.42:3.11;
  for(const ray of a.rays)if(ray.len>.15)f.projectiles.push({...o,ownerX:o.x,ownerY:o.y,
   vx:speed*ray.x,vy:speed*ray.y,life:ray.len/speed,salvoRadius:w,station:true,
   source:cool?'spore':'pepper',jetColor:cool?'#81fffc':'#ff9534'});
 }else{
  const at=shape==='bomb'?end:o;
  actions.burst(at,shape==='blast'||shape==='bomb'?w:.48,cool?'#85f4ff':'#ffd88b');
  if(hits(f.pos)){
   const guarded=f.guardTime>0||f.damageCd>0;
   if(shape==='magnet'){
    const dir=heading(f.pos,o),travel=Math.min(.60,near(f.pos,o)-.83);
    if(!guarded&&travel>0)for(let j=0;j<8;j++){
     if(!walk(f,f.pos,dir,travel/8,actions.blocked))break;
     f.x=f.pos.x;f.y=f.pos.y;
    }
   }
   actions.hurt(1,'enemy',o);
  }else if(actions.nearMiss)actions.nearMiss(e,hits);
 }
 e.strike={...a,ttl:.32};
 e.turn++;e.order=null;e.cooldown=technique[a.key][5];
 if((shape==='blast'||shape==='sweep')&&!hits(f.pos))actions.dizzy(e,h,.84);
}
export function stepSentry(f,e,dt,actions){
 const g=f.pos,d=near(e,g);
 e.moving=false;
 if(e.strike&&(e.strike.ttl-=dt)<=0)e.strike=null;
 if(e.drive){
  const a=e.drive;
  const travel=Math.min(a.left,(e.slowTime>0?2.1:4.7)*dt);
  const strike=p=>near(p,e)<a.width+.21&&actions.clear(f,e,p);
  const blocked=a.left<=.005||!walk(f,e,a.h,travel,actions.blocked);
  const contact=strike(g);
  a.left-=travel;
  if(contact)actions.hurt(1,'enemy',e);
  else if(actions.nearMiss)actions.nearMiss(e,strike);
  if(blocked||contact||a.left<=.005){
   e.drive=null;
   actions.burst(xy(e),.6,'#fdd268');
   if(!contact)actions.dizzy(e,a.h,1.12);
  }else e.moving=true;
  return;
 }
 if(e.order){
  e.warning=Math.max(0,e.warning-dt);
  if(!e.warning){
   const a=e.order;
   if(a.shape==='drive'){
    e.order=null;e.drive={...a,left:a.length};e.turn++;e.cooldown=technique[a.key][5];
   }else resolve(f,e,a,actions);
  }
  return;
 }
 const key=techniqueFor(e,d),reach=technique[key][1];
 if(d>Math.max(reach,4.16)||near(e,e.home)>4.62||!actions.clear(f,e,g)){
  if(near(e,e.home)>.12){
   e.heading=heading(e,e.home);e.moving=walk(f,e,e.heading,.91*dt,actions.blocked);
  }
  return;
 }
 e.heading=heading(e,g);
 if(d<=reach&&e.cooldown<=0){lock(f,e,key,actions.blocked);return}
 const keep=e.sentry==='jelly'?1.75:e.sentry==='tide'?1.36:.93;
 if(d>keep)e.moving=walk(f,e,e.heading,Math.min(posts[e.sentry][2]*(e.slowTime>0?.46:1)*dt,d-keep),actions.blocked);
}
