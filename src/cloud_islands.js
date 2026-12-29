// Each coast is traced from north to south in tiles, one inset per bank.
// The same footprint drives the route planner, cover, ledges and the atlas.
// Banks and their terraces are permanent. Only the produce hiding among
// them moves with the market day.
const COASTS={
 // west and east cuts, crop, wind row, landing side, wind bow,
 // then planted/constructed runs [x,y,width,depth,optional material].
 terrace:['4321122100134444445','6543110011223432445',[6,12],9,-1,1,[
  [5,2,3,1],[2,4,3,2],[8,5,4,1],[9,6,3,1],[4,7,2,2,'rock'],
  [2,10,3,1],[3,11,2,1],[8,11,3,2],[10,10,2,1],[6,14,1,2],
  [4,12,2,1,'mill'],[10,15,2,1],[4,16,2,1],[9,17,2,1,'rock']]],
 orchard:['5433210011232111235','4210012331000112345',[9,10],11,1,-1,[
  [6,2,1,2],[10,2,2,1],[5,5,2,1],[7,6,1,2,'basket'],[9,7,2,2],[2,7,2,2],
  [4,10,2,1],[7,11,1,2],[3,13,2,1],[5,14,1,1,'basket'],[10,12,2,1],
  [10,15,2,1],[4,16,2,1],[8,16,1,1,'basket']]],
 canal:['6543210011221012345','3210001123222112335',[5,9],10,-1,1,[
  [7,1,2,2],[11,2,1,3],[8,5,1,3],[5,4,1,3,'mill'],[3,6,1,3],
  [1,9,2,1],[7,9,1,4],[10,10,1,2,'lotus'],[4,11,1,2],[9,13,3,1],
  [3,15,2,1,'lotus'],[6,15,1,2],[10,15,1,2,'rock']]],
 mill:['4310001221001123445','6543210122211001235',[8,12],8,1,1,[
  [3,2,2,2,'paddy'],[8,3,2,2],[2,6,3,1,'rock'],[9,6,3,1,'paddy'],
  [5,7,2,2],[3,10,2,2,'paddy'],[9,9,1,2,'rock'],[11,10,1,3,'paddy'],
  [6,12,1,2],[3,14,2,2,'paddy'],[10,15,2,1],[8,16,2,1,'rock']]],
 terraceEnd:['5432100112343211235','5432112211001123435',[10,9],11,-1,-1,[
  [6,2,4,1],[3,4,3,1,'orchard'],[9,4,3,1],[6,6,1,3],[3,7,2,1],
  [9,7,1,2,'orchard'],[11,10,2,2],[5,10,2,1],[8,12,2,1],
  [3,13,1,2,'orchard'],[6,14,1,2],[10,14,1,1],[4,16,2,1]]],
 wharf:['4321111222100012345','3210012233332111235',[6,10],8,1,1,[
  [5,1,1,4,'winch'],[10,2,2,2],[8,5,1,3],[3,6,2,2],[6,8,1,1],
  [9,9,2,2,'winch'],[3,10,1,3],[6,12,2,1],[10,12,2,1],
  [4,14,2,1,'winch'],[10,15,2,2],[6,16,1,1]]],
 marsh:['6532100122101122335','4211122110012112345',[9,11],9,-1,-1,[
  [6,2,2,1],[10,3,2,2,'reed'],[4,5,2,2],[7,6,2,1],[2,8,2,1,'rock'],
  [8,8,3,1],[5,9,1,2],[11,10,2,2],[3,12,2,1,'reed'],[7,13,2,1],
  [10,14,2,1],[5,16,2,1],[9,16,1,2,'reed']]],
 roost:['5421001223211011235','5432100100123221235',[8,10],9,-1,1,[
  [5,2,1,2,'rock'],[9,2,2,1],[3,5,2,1],[7,5,2,2,'rock'],[11,6,2,2],
  [4,8,2,1,'rock'],[10,9,2,1],[6,11,1,2],[9,12,2,1,'rock'],
  [2,13,2,2],[7,14,1,1],[10,15,2,1],[4,16,2,1,'rock']]],
 yard:['6543221100011122335','3321112333211012235',[6,9],11,1,1,[
  [7,2,1,3,'winch'],[10,3,2,1],[4,5,2,1],[9,6,1,3],
  [2,8,3,1,'wreck'],[7,9,1,3],[3,10,1,3],[10,11,2,1,'winch'],
  [5,13,1,2],[11,13,1,3],[4,16,2,1],[9,16,1,2,'wreck']]],
 ribs:['3211112343100012345','5432110011223332345',[10,10],8,-1,-1,[
  [4,2,2,1,'wreck'],[7,4,1,2],[10,3,1,3],[3,5,2,2],[6,8,2,1],
  [11,8,2,1,'wreck'],[4,10,2,2],[8,11,1,2,'wreck'],[2,13,2,1],
  [6,14,1,2],[10,14,1,2,'nest'],[4,16,1,1]]],
 stern:['5432100123210012335','5433211100122111235',[7,10],8,1,-1,[
  [4,3,1,3],[10,4,2,1],[3,7,2,2],[8,7,1,2,'port'],[11,8,1,3],
  [5,10,1,3],[8,12,2,1],[3,13,1,3,'rock'],[6,14,1,2],
  [11,14,1,2,'port'],[9,16,2,1]]],
 crane:['5432211100122112345','4311221100011223445',[5,9],11,-1,1,[
  [4,3,1,2],[10,3,2,2,'port'],[6,6,3,1],[3,7,1,3,'port'],
  [10,8,2,1],[7,9,1,2],[3,11,2,1],[9,11,2,2,'wreck'],[6,13,1,3],
  [3,15,2,1,'port'],[10,15,1,2],[8,17,1,1,'port']]],
 crown:['6543210111221001235','4321101123211012335',[9,9],10,1,-1,[
  [4,3,1,3,'rock'],[10,3,2,1],[9,6,2,1],[5,7,2,1,'rock'],[2,8,2,2],
  [6,10,2,1],[10,11,2,1,'rock'],[4,12,2,1],[7,13,1,2,'rock'],
  [2,14,2,1],[11,14,1,2],[9,16,2,1],[5,16,1,1]]],
 veil:['5432100012232112345','5432111222100111235',[6,10],8,-1,1,[
  [4,3,1,3],[10,3,1,3],[7,6,1,2,'rock'],[2,7,2,2],[9,8,2,1],
  [4,10,1,3,'rock'],[8,10,1,2],[11,11,2,1],[6,13,1,2],
  [9,13,2,1],[3,15,2,1,'rock'],[10,15,1,2],[6,16,1,1]]]
};

// Tower rooms keep the original puzzle footprints and save IDs. Open voids
// frame each landing. Tall fittings belong off the traversable circuits.
const COURTS={
 compass:['3100000000013','3100000000013',[[1,2,2,1],[8,2,2,1],[1,9,2,1],[8,9,2,1]]],
 sieve:['2211100000123','2100011000123',[[3,3,1,2],[7,5,1,2],[1,9,3,1],[8,10,2,1]]],
 loom:['3100111000122','3100011000122',[[1,3,3,1],[7,3,3,1],[4,6,1,2],[6,8,1,1],[8,9,2,1]]],
 sail:['2100011000123','2100011000123',[[2,3,1,2],[8,3,1,2],[4,6,3,1],[2,9,2,1],[7,9,2,1]]],
 cistern:['3210000000123','2100110000123',[[1,4,2,1],[6,6,2,1],[3,9,1,2],[8,9,2,1]]],
 coil:['2100011000123','2211100000123',[[2,3,2,1],[7,4,1,3],[3,5,1,2],[4,8,1,1],[7,10,2,1]]],
 dew:['3100000000123','3100000000123',[[1,2,2,1],[8,2,2,1],[2,5,3,1],[7,5,2,1],[3,9,1,1],[7,9,2,1]]],
 bell:['3210000000123','3210000000123',[[2,4,1,2],[7,3,2,1],[4,8,1,1],[7,8,1,1],[2,9,1,1]]],
 gong:['2100001100123','2100011000123',[[2,3,2,1],[8,3,1,2],[6,6,2,1],[1,9,3,1],[8,9,1,1]]],
 horn:['3100000000123','3100000000123',[[1,4,3,1],[7,4,3,1],[4,6,1,2],[6,6,1,2],[3,9,1,1],[7,9,1,1]]],
 balcony:['3210011000123','3210011000123',[[2,3,2,1],[7,3,2,1],[3,6,1,1],[7,6,1,1],[2,9,2,1],[7,9,2,1]]],
 summit:['3200000000123','3200000000123',[[1,2,1,1],[9,2,1,1],[2,9,1,1],[8,9,1,1]]]
};

export function coastPlan(id,terrain){
 const tower=!!COURTS[id],def=COURTS[id]||COASTS[id];
 const [west,east]=def,w=tower?11:15,h=tower?13:19;
 const obstacles=[],cells=new Map();
 function insert(x,y,bank,coverKind){
  const key=y*w+x;
  if(!cells.has(key)){
   const o={x,y,bank,...(coverKind?{coverKind}:{})};
   cells.set(key,o);obstacles.push(o);
  }
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const lip=tower?0:y>=16?4:y===15?3:y===14?3:y>=11?2:0;
  if(x<Math.max(lip,+west[y])||x>=w-Math.max(lip,+east[y]))insert(x,y,'air');
 }
 const banks=tower?def[2]:def[6];
 for(const [i,[x,y,width,depth,kind=terrain]] of banks.entries()){
  for(let j=0;j<depth;j++)for(let k=0;k<width;k++)insert(x+k,y+j,i,kind);
 }
 bindCoastCover(obstacles,w);
 return {w,h,obstacles,spawn:{x:tower?5.5:7.5,y:tower?11.5:17.5},
  ...(!tower?{crop:def[2],windRow:def[3]+.5,side:def[4],bend:def[5]}:{})};
}

// A chamber can remove a bank to create room around a fitting.
export function bindCoastCover(obstacles,w){
 const cells=new Map(obstacles.map(o=>[o.y*w+o.x,o]));
 for(const o of obstacles)if(o.coverKind){
  o.joins=0;
  for(const [dx,dy,bit] of [[1,0,1],[0,1,2],[-1,0,4],[0,-1,8]])
   if(o.x+dx>=0&&o.x+dx<w&&cells.get((o.y+dy)*w+o.x+dx)?.coverKind)o.joins|=bit;
 }
}

// Older voyages keep their original flat stream at 6½. A wave is continuous
// in screen space and in the projectile and character integrators.
export function windHeight(f,x){
 const v=f.voyage;
 return v.windRow==null?6.5:v.windRow+v.bend*.68*Math.sin((x-7.5)*.6);
}

// Shared by both the WebGL shelf and Canvas fallback. Round the transition
// between steps without replacing the walkable lip by a rectangular platform.
export function cloudBanks(f){
 const w=f.worldW,h=f.worldH;
 const rows=Array.from({length:h},()=>[0,w]);
 for(const o of f.obstacles)if(o.bank==='air'){
  if(o.x<w/2)rows[o.y][0]=Math.max(rows[o.y][0],o.x+1);
  else rows[o.y][1]=Math.min(rows[o.y][1],o.x);
 }
 return rows;
}


// Sections at departures, cargo bays and the lip of a cliff all have the
// same bevel. A half-tile of flat ground remains centred on the grid.
export function coastOutline(rows,start=0,left=0){
 const east=[],west=[],n=rows.length;
 for(let i=0;i<n;i++)for(const side of [0,1]){
  const ts=side?east:west,x=rows[i][side]+left,dir=side?-1:1;
  if(i===0)ts.push([x+dir*.36,start],[x+dir*.10,start+.10]);
  const y=start+i;
  ts.push([x,y+.5]);
  if(i===n-1)ts.push([x+dir*.1,y+.9],[x+dir*.36,y+1]);
  else{
   const next=rows[i+1][side]+left;
   if(x!==next){
    const d=Math.sign(next-x);
    ts.push([x+d*.04,y+.78],[x+d*.22,y+.96],[next-d*.22,y+1.04],[next-d*.04,y+1.22]);
   }
  }
 }
 return [...east,...west.reverse()];
}

// Preserve previous saves, whose obstacles have no material or bank index.
// Each old stone keeps its position even if today's layout changed.
export function cloudBeds(f){
 const beds=new Map();
 for(const [i,o] of f.obstacles.entries()){
  if(o.bank==='air')continue;
  const key=o.bank??i;
  let b=beds.get(key);
  if(!b){
   b={key,x:o.x,y:o.y,x2:o.x+1,y2:o.y+1,kind:o.coverKind||f.biome.terrain,tiles:[]};
   beds.set(key,b);
  }
  b.x=Math.min(b.x,o.x);b.y=Math.min(b.y,o.y);b.x2=Math.max(b.x2,o.x+1);b.y2=Math.max(b.y2,o.y+1);
  b.tiles.push(o);
 }
 const result=[];
 for(const bed of beds.values()){
  if(bed.tiles.length!==(bed.x2-bed.x)*(bed.y2-bed.y)){
   for(const p of bed.tiles)result.push({...bed,x:p.x,y:p.y,x2:p.x+1,y2:p.y+1,tiles:[p]});
  }else result.push(bed);
 }
 return result;
}
