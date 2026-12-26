// Oddpot v0.7.5 canonical restaurant floor plan.
import {RECIPES} from './data.js';
// Every live-scene station, zone, furniture shape and route uses this world.
// Coordinates are fractions of the SAME untransformed Canvas drawing space.
// Internal worldbuilding IDs are deliberately NOT drawn as room labels.
// All stations, seats, route waypoints and physical obstacles share this layout.
export const RESTAURANT_LORE=Object.freeze({
 entrance:'gurgle-porch',front:'warm-hearth-hall',alcove:'spore-lantern-alcove',
 kitchen:'ember-range',reservedStation:'sealed-third-hearth'
});
export const DINER_FLOOR={
 left:{x:.245,y:.325},right:{x:.755,y:.325},centre:{x:.500,y:.325},
 stoveLeft:{x:.245,y:.240},stoveRight:{x:.755,y:.240},
 reservedStove:{x:.500,y:.240},
 pass:{x:.33,y:.466},passFurniture:{x:.33,y:.397},
 // Two stools face each other across each compact square table.
 tables:[{x:.255,y:.745},{x:.745,y:.745}],
 tableWork:[{x:.385,y:.752},{x:.615,y:.752}],
 // The expansion opens a genuine rear-left alcove, not a third crowded row.
 expandedTables:[{x:.255,y:.745},{x:.745,y:.745},{x:.255,y:.555}],
 expandedTableWork:[{x:.385,y:.752},{x:.615,y:.752},{x:.385,y:.562}],
 fourTables:[{x:.255,y:.745},{x:.745,y:.745},{x:.255,y:.555},{x:.745,y:.555}],
 fourTableWork:[{x:.385,y:.752},{x:.615,y:.752},{x:.385,y:.562},{x:.615,y:.562}],
 entrance:{x:.50,y:.930},
 waitLane:{x:.50,y:.620},
 doorwayView:{left:.185,right:.815,top:.857,bottom:.985},
 helper:[{x:.245,y:.302},{x:.755,y:.302},{x:.500,y:.302}],
 margin:{left:.075,right:.925,top:.165,bottom:.945},
 geometry:{tableHalfX:.088,tableHalfY:.046,stoveHalfX:.085,stoveHalfY:.046,
  counterTop:.383,counterBottom:.433,counterGapLeft:.410,counterGapRight:.590}
};
export function dinerSeatPoint(table,seat,s=null){
 const g=dinerFloor(s),pt=g.tables[table];
 if(!pt)return null;
 // The sprite's feet land ON the chair; a +.042 offset placed guests on the floor below it.
 return {x:pt.x+(seat===0?-.102:.102),y:pt.y+.002};
}
export function dinerGuestRoute(table,seat,s=null){
 if(ldDinerEnabled(s))return ldGuestPath(s,table,seat);
 const g=dinerFloor(s),target=dinerSeatPoint(table,seat,s);
 if(!target)return [g.entrance];
 const pt=g.tables[table],aisleY=Math.min(.848,pt.y+.112);
 return [{x:g.entrance.x,y:g.entrance.y},{x:.5,y:aisleY},
  {x:target.x,y:aisleY},target];
}
export function dinerFloor(s){
 const count=s?.dining?.tableCount||s?.service?.tableCount||2;
 return count>=4?{...DINER_FLOOR,tables:DINER_FLOOR.fourTables,tableWork:DINER_FLOOR.fourTableWork}:
  count>=3?{...DINER_FLOOR,tables:DINER_FLOOR.expandedTables,tableWork:DINER_FLOOR.expandedTableWork}:DINER_FLOOR;
}
const clamp075=(x,a,b)=>Math.max(a,Math.min(b,x));
const close075=(a,b,rx,ry)=>((a.x-b.x)/rx)**2+((a.y-b.y)/ry)**2<1;
// Carrying reaches the guest on any open side of their own table.
// Keep a neutral strip down the centre and between adjacent rows.
export function dinerTableEdges(g,i){
 const p=g.tables[i];
 if(!p)return null;
 return {left:Math.max(.075,p.x-.221),right:Math.min(.925,p.x+.221),
  top:i===2?.512:p.y-(g.tables.length>2?.09:.113),bottom:p.y+(i<2?.116:.09)};
}
export function dinerSpot(hero,s=null){
 if(!hero)return null;
 const g=dinerFloor(s);
 if(close075(hero,g.pass,.105,.046)&&!dinerBlocked(hero.x,hero.y,s))return 'PASS';
 if(close075(hero,g.left,.108,.060))return 'WOK';
 if(close075(hero,g.right,.108,.060))return 'POT';
 if((s?.service?.kitchenSnapshot?.length||0)>=3&&close075(hero,g.centre,.085,.056))return 'CENTER';
 if(ldDinerEnabled(s)&&hero.carryOrderId){
  if(dinerBlocked(hero.x,hero.y,s))return null;
  for(let i=0;i<g.tables.length;i++){
   const edge=dinerTableEdges(g,i);
   if(hero.x>=edge.left&&hero.x<=edge.right&&hero.y>=edge.top&&hero.y<=edge.bottom)return 'TABLE'+i;
  }
  return null;
 }
 for(let i=0;i<g.tableWork.length;i++)if(close075(hero,g.tableWork[i],.078,.070))return 'TABLE'+i;
 return null;
}
export function dinerBlocked(x,y,s=null){
 const g=dinerFloor(s);
 if(x<g.margin.left||x>g.margin.right||y<g.margin.top||y>g.margin.bottom)return true;
 // Solid counters have a central pass-through opening. The chef can get
 // from kitchen to dining without walking through stove fronts.
 if(y>g.geometry.counterTop&&y<g.geometry.counterBottom&&(x<g.geometry.counterGapLeft||x>g.geometry.counterGapRight))return true;
 // CB3 solid rectangular range with body clearance; working y=.325 stays reachable.
 if(ldDinerEnabled(s)){
  for(const p of [g.stoveLeft,g.stoveRight,g.reservedStove])
   if(Math.abs(x-p.x)<.105&&Math.abs(y-p.y)<.065)return true;
  if(y>.370&&y<.446&&(x<.432||x>.568))return true;
 }else{
  if(close075({x,y},g.stoveLeft,g.geometry.stoveHalfX,g.geometry.stoveHalfY)||close075({x,y},g.stoveRight,g.geometry.stoveHalfX,g.geometry.stoveHalfY))return true;
  if(close075({x,y},g.reservedStove,.071,.047))return true;
 }
 for(const p of g.tables)if(Math.abs(x-p.x)<g.geometry.tableHalfX&&Math.abs(y-p.y)<g.geometry.tableHalfY)return true;
 return false;
}
export function dinerWalk(hero,dx,dy,dt,s=null){
 const g=dinerFloor(s);
 if(!hero||![dx,dy,dt].every(Number.isFinite))return false;
 const length=Math.hypot(dx,dy);
 dt=clamp075(dt,0,.06);
 if(length<.12||!dt){hero.moving=false;return false}
 dx/=Math.max(1,length);dy/=Math.max(1,length);
 // Equivalent on-screen speed in either direction on 9:16 viewports.
 // The hero is never enlarged to improve legibility.
 // Recover saves stopped inside a newly padded edge on the next movement.
 if(ldDinerEnabled(s)&&dinerBlocked(hero.x,hero.y,s)){
  const candidates=[];
  for(let i=1;i<=9;i++)for(const [sx,sy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=hero.x+sx*i*.008,y=hero.y+sy*i*.006;
   if(!dinerBlocked(x,y,s))candidates.push({x,y,cost:Math.hypot((x-hero.x)*10,(y-hero.y)*12)});
  }
  candidates.sort((a,b)=>a.cost-b.cost);
  if(candidates.length){hero.x=candidates[0].x;hero.y=candidates[0].y;}
 }
 const oldX=hero.x,oldY=hero.y;
 const nx=clamp075(hero.x+dx*.40*dt,g.margin.left,g.margin.right);
 const ny=clamp075(hero.y+dy*.30*dt,g.margin.top,g.margin.bottom);
 if(!dinerBlocked(nx,hero.y,s))hero.x=nx;
 if(!dinerBlocked(hero.x,ny,s))hero.y=ny;
 hero.moving=Math.hypot(hero.x-oldX,hero.y-oldY)>.00001;
 if(hero.moving)hero.direction=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
 return hero.moving;
}

 // LD01A2: furniture-aware paths for Hearth employees and visitors.
 // Tables + both stools are a single obstacle except at the final seat approach.
export function ldDinerEnabled(s){return !!s?.cb3Trial&&s.activeWorld!=='cloud';}
export function ldFurnitureBlocked(s,x,y){
 const g=dinerFloor(s);
 if(x<.075||x>.925||y<.165||y>.945)return true;
 if(y>.358&&y<.452&&(x<.422||x>.578))return true;
 for(const p of [g.stoveLeft,g.stoveRight,g.reservedStove])if(Math.abs(x-p.x)<.115&&Math.abs(y-p.y)<.077)return true;
 for(const p of g.tables)if(Math.abs(x-p.x)<.158&&Math.abs(y-p.y)<.065)return true;
 return false;
}
export function ldRoutePoint(points,p){
 const lengths=points.slice(1).map((b,i)=>Math.hypot((b.x-points[i].x)*10,(b.y-points[i].y)*16));
 let dist=Math.max(0,Math.min(1,p))*lengths.reduce((a,b)=>a+b,0);
 for(let i=0;i<lengths.length;i++){if(dist<=lengths[i]||i===lengths.length-1){const a=points[i],b=points[i+1],q=lengths[i]?Math.min(1,dist/lengths[i]):1;return {x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q};}dist-=lengths[i];}
 return points[0];
}
export function ldStationPoint(g,i){return {x:(g.helper[i]||g.helper[0]).x,y:.332};}
export function ldGuestPath(s,table,seat){
 const g=dinerFloor(s),pt=g.tables[table],end=dinerSeatPoint(table,seat,s);
 if(!pt||!end)return [g.entrance,g.entrance];
 const aisle=pt.y+.085;
 // Approach each stool from its own front edge, not through the table.
 return [g.entrance,{x:.5,y:aisle},{x:end.x,y:aisle},end];
}
export function ldWaiterPath(s,table){
 const g=dinerFloor(s),pt=g.tables[table],home={x:g.pass.x,y:.474};
 if(!pt)return [home,home];
 // Stay beyond the inner chair's padded footprint when placing a plate.
 return [home,{x:.5,y:home.y},{x:.5,y:pt.y+.002},{x:pt.x<.5?.435:.565,y:pt.y+.002}];
}

export function dinerWaiterRoute(s,simTime,role='waiter'){
 const v=s?.service,g=dinerFloor(s),home=ldDinerEnabled(s)?{x:g.pass.x,y:.474}:g.pass;
 const moving=v?.orders?.find(o=>o.status==='delivering'&&(o.deliveryRole||'waiter')===role&&Number.isFinite(o.deliveryAt));
 let target=null,progress=0,returning=false,plate=false;
 if(moving){target=moving.tableId;progress=clamp075((simTime-moving.deliveryAt)/(role==='waiter'&&v.crew?.waiter?.serviceStyle==='rabbit'?2:3),0,1);plate=true}
 else {
  const last=(v?.events||[]).slice().reverse().find(e=>e.type==='waiter_return'&&(e.role||'waiter')===role&&simTime-e.t>=0&&simTime-e.t<2);
  if(last){target=last.table;progress=1-clamp075((simTime-last.t)/2,0,1);returning=true}
 }
 if(target==null)return {...home,moving:false,plate:false};
 if(ldDinerEnabled(s))return {...ldRoutePoint(ldWaiterPath(s,target),progress),moving:true,plate,returning,table:target};
 const via=g.waitLane,end=g.tableWork[target]||via;
 // Continuous two-segment path. Return uses exact reversed geometry.
 const point=progress<.40?
   {x:home.x+(via.x-home.x)*progress/.40,y:home.y+(via.y-home.y)*progress/.40}:
   {x:via.x+(end.x-via.x)*(progress-.40)/.60,y:via.y+(end.y-via.y)*(progress-.40)/.60};
 return {...point,moving:true,plate,returning,table:target};
}
export function dinerPickupTarget(table,s=null){const g=dinerFloor(s);return g.tableWork[table]||g.pass}

// LD02: one calendar-day weather profile, independent of reputation and UI clocks.
export const LD_WEATHER=Object.freeze({
 clear:{id:'clear',name:'晴天',icon:'☀',ingredient:'cabbage',flavor:'清爽蔬食',hint:'晴日卷卷魔菜丰收，清爽菜更受欢迎。'},
 rain:{id:'rain',name:'雨天',icon:'☂',ingredient:'mushroom',flavor:'暖汤炖煮',hint:'雨后菌菇丰收，热汤炖菜更受欢迎。'},
 mist:{id:'mist',name:'薄雾',icon:'≋',ingredient:'potato',flavor:'菌香鲜味',hint:'薄雾中土豆易于采集，菌香料理更受欢迎。'},
 breeze:{id:'breeze',name:'微风',icon:'🍃',ingredient:'onion',flavor:'香烤料理',hint:'微风日洋葱供应充足，香烤料理更受欢迎。'}
});
export function ldWeatherEnabled(s){return !!s?.cb3Trial&&s.activeWorld!=='cloud';}
export function ldWeatherId(s){
 if(!ldWeatherEnabled(s))return null;
 if(Object.hasOwn(LD_WEATHER,s.ldWeatherView))return s.ldWeatherView;
 // Old in-flight runs retain neutral mechanics until next day.
 if(s.service)return Object.hasOwn(LD_WEATHER,s.service.weatherId)?s.service.weatherId:'clear';
 if(s.field)return Object.hasOwn(LD_WEATHER,s.field.weatherId)?s.field.weatherId:'clear';
 const day=(Math.max(1,s.cycle||1)-1)*3+Math.max(1,s.day||1);
 if(day===1)return 'clear';
 // Four-day permutation: guarantees variation without rerolls or streaks.
 const n=((Number(s.seed)||0)>>>0)%4;
 return ['clear','rain','mist','breeze'][(day-1+n)%4];
}
export function ldWeatherActive(s){
 return ldWeatherEnabled(s)&&((s.cycle||1)>1||(s.day||1)>1)&&
 (!s.service||Object.hasOwn(LD_WEATHER,s.service.weatherId)&&s.service.weatherActive===true)&&
 (!s.field||Object.hasOwn(LD_WEATHER,s.field.weatherId)&&s.field.weatherActive===true);
}
export function ldWeatherProfile(s){const id=ldWeatherId(s);return id?LD_WEATHER[id]:null;}
export function ldWeatherHint(s){const p=ldWeatherProfile(s);return p?(ldWeatherActive(s)?p.hint:'今日天气平稳，原有经营与采集规则不变。'):'';}
export function ldWeatherStock(s,id,n){return ldWeatherActive(s)&&ldWeatherProfile(s).ingredient===id?Math.min(10,n+1):n;}
export function ldWeatherNodes(map,id,active){
 if(!active||!Object.hasOwn(LD_WEATHER,id))return map;
 return {...map,nodes:map.nodes.map(n=>n.type==='gather'&&n.id===LD_WEATHER[id].ingredient&&!n.claimed&&!n.weatherBonus&&n.n<3?{...n,n:Math.min(3,n.n+1),weatherBonus:1}:n)};
}
export function ldWeatherFit(id,recipe,craft){
 const tags=craft?.recipeTags||recipe?.tags||[];
 const station=craft?.station||recipe?.station;
 return (id==='rain'&&station==='POT'||id==='mist'&&tags.includes('菌香')||id==='breeze'&&station==='GRILL'||id==='clear'&&tags.includes('清爽'))?8:0;
}

// A deterministic *in-game* weather vignette. This is decorative only and
// never claims to represent real-world weather or change game difficulty.
export function dinerWeather(s){
 if(ldWeatherEnabled(s))return ldWeatherId(s);
 const scenario=s?.service?.scenario||'';
 if(scenario==='雨夜暖汤')return 'rain';
 const day=(s?.cycle||1)*11+(s?.day||1)*19,seed=Number(s?.seed)||0;
 const mixed=(Math.imul((seed^day)>>>0,1664525)+1013904223)>>>0;
 return ['clear','clear','mist','breeze','rain'][mixed%5];
}
export function dinerQueueGuests(s,at=s?.service?.time||0){
 return (s?.service?.orders||[]).filter(o=>o.status==='waiting'&&o.arrival<=at);
}

// Presentation of the one authoritative pickup/delivery interaction; no state writes.
export function dinerGuide(s){
 const v=s?.service,h=v?.hero,g=dinerFloor(s);
 if(!v?.walkable||!h||v.done)return null;
 const carry=v.orders.find(o=>o.id===h.carryOrderId&&o.status==='carried');
 // Preserve the engine's pickup order, even when another plate is more urgent.
 const o=carry||v.orders.find(o=>o.status==='pickup');
 const local=ldDinerEnabled(s),now=v.time+(v.clockAccumulator||0),zone=dinerSpot(h,s);
 if(o){
  const mode=carry?'serve':'pickup',target=carry?g.tableWork[o.tableId]:g.pass;
  if(!target)return null;
  const focus=mode+':'+o.id,required=carry?.48:.36;
  const guide={mode,target,table:o.tableId,recipeId:o.recipeId,
   progress:h.dwellZone===focus?clamp075(h.dwell/required,0,1):0,
   near:carry?zone==='TABLE'+o.tableId:zone==='PASS'};
  if(!local)return guide;
  const hotLeft=Number.isFinite(o.pickupAt)?Math.max(0,o.pickupAt+5-now):0;
  const landing=carry?{x:o.tableId%2?.588:.412,y:g.tables[o.tableId].y-.048}:target;
  const waiter=!!v.crew?.waiter?.hired;
  const selfLeft=!waiter&&Number.isFinite(o.pickupAt)?Math.max(0,o.pickupAt+9-now):null;
  return {...guide,target:landing,hotLeft,waiter,selfLeft,viaGap:h.y<.446,patience:Math.max(0,o.arrival+o.patience-v.time)};
 }
 const idle={mode:'cook',target:null,progress:0,near:false};
 if(!local)return idle;
 const candidates=[];
 for(const [i,st] of ['WOK','POT','CENTER'].entries()){
  const slot=v.kitchenSnapshot?.[i];
  if(!slot)continue;
  const job=v.stations?.[st];
  const queuedId=!job&&v.queued?.find(id=>{
   const r=RECIPES[v.orders.find(a=>a.id===id)?.recipeId];
   return (r?.method==='steam'?'STEAM':r?.station)===slot.type;
  });
  const order=v.orders.find(a=>a.id===(job?.orderId||queuedId));
  if(!order)continue;
  const helper=['helper','helper2'].some(role=>{
   const staff=v.crew?.[role];
   return staff?.hired&&!(staff.moveUntil>0)&&(staff.currentStation??staff.station)===i;
  });
  const near=zone===st,work=(job?.left||0)/(near&&helper?2:1),clearing=order.status==='left';
  const patience=clearing?0:Math.max(0,order.arrival+order.patience-v.time);
  // Keep an active stove in focus. Next cover unstaffed ranges, then
  // help the crew with the tightest deadline.
  // A relay is on the way. Lead the chef to the newly uncovered stove.
  const relief=order.hearthRelay,worker=relief&&v.crew?.[relief.role];
  const incoming=worker?.moveTo===i&&worker.moveUntil>v.time;
  const rank=(incoming?4:near&&!helper?0:!helper?1:near?2:3)+(clearing&&!near?4:0);
  candidates.push({...idle,rank,station:st,label:['左灶','右灶','中灶'][i],
   target:[g.left,g.right,g.centre][i],table:order.tableId,recipeId:order.recipeId,
   near,helper,work,patience,clearing,viaGap:h.y>.37,...(incoming||helper&&relief?{relief}:{})});
 }
 candidates.sort((a,b)=>a.rank-b.rank||(a.patience-a.work)-(b.patience-b.work));
 return candidates[0]||idle;
}

// Guide around the real counter without moving the player.
export function hearthGuidePath(s,guide){
 const h=s?.service?.hero;
 if(!ldDinerEnabled(s)||!h||!guide?.target||guide.near)return [];
 const points=[{x:h.x,y:h.y}];
 const point=(x,y)=>points.push({x,y});
 // Route around the nearest table if the chef is on the outer side.
 // The centre aisle and the lane between two rows stay free of furniture.
 const down=guide.mode!=='cook';
 if(h.y>.51){
  if(h.x<.38||h.x>.62){
   const lane=h.y>.791?.826:h.y>.601?.645:.475;
   point(h.x,lane);point(.5,lane);
  }
  if(guide.mode!=='serve')point(.5,.47);
 }
 if(guide.viaGap){
  if(h.y>=.446||h.y<=.37)point(.5,down?.344:.47);
  point(.5,down?.47:.344);
 }else if(guide.mode==='serve'&&h.y<.51)point(.48,.48);
 if(!down&&h.y<.305){
  // A save can begin behind a stove. Use the closest clear vertical lane.
  const lane=[.11,.37,.63,.89].reduce((a,b)=>Math.abs(h.x-a)<Math.abs(h.x-b)?a:b);
  point(lane,h.y);point(lane,.344);
 }
 point(guide.target.x,guide.target.y);
 const route=[];
 let carry=.07;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y;
  const d=Math.hypot(dx,dy*1.45);
  if(!d)continue;
  for(;carry<d;carry+=.047){
   const x=a.x+dx*carry/d,y=a.y+dy*carry/d;
   if(dinerBlocked(x,y,s))return [];
   route.push({x,y});
  }
  carry-=d;
 }
 return route;
}
export function drawHearthPath(c,s,guide,project,t,calm){
 if(!ldDinerEnabled(s)||!guide?.target)return;
 const points=hearthGuidePath(s,guide);
 c.save();c.lineWidth=1.2;c.strokeStyle='#59351eba';
 const accent=guide.mode==='serve'?'#adffc8':guide.mode==='pickup'?'#ffe0a4':'#ffbc55';
 for(const [i,p] of points.entries()){
  const {x,y}=project(p.x,p.y);
  const light=calm?0:.5+.5*Math.cos(1.1*i-6*t);
  c.beginPath();c.arc(x,y,2.1+light*.8,0,Math.PI*2);
  c.fillStyle=light>.75?'#fff3bf':accent;c.fill();c.stroke();
 }
 const hero=s.service.hero;
 if(guide.mode!=='serve'&&!guide.near){
  const p=project(guide.target.x,guide.target.y);
  c.lineWidth=3;c.strokeStyle='#513024';c.beginPath();c.arc(p.x,p.y,10,0,2*Math.PI);c.stroke();
  c.lineWidth=1.7;c.strokeStyle=accent;c.stroke();
 }
 if(guide.mode==='serve'){
  const edge=dinerTableEdges(dinerFloor(s),guide.table);
  const a=project(edge.left,edge.top),b=project(edge.right,edge.bottom);
  const r=guide.near?'#ffe3a1':'#aaffca';
  c.beginPath();c.roundRect(a.x,a.y,b.x-a.x,b.y-a.y,9);
  c.fillStyle='#6df69f14';c.fill();
  c.strokeStyle='#192e2abd';c.lineWidth=4;c.stroke();
  c.strokeStyle=r;c.lineWidth=2;c.stroke();
  const p=project(hero.x,hero.y,1.5),x=p.x,y=p.y-11;
  c.fillStyle='#203931';c.beginPath();c.roundRect(x-22,y-10,44,20,9);c.fill();
  c.lineWidth=1.5;c.strokeStyle=r;c.stroke();
  // A tiny cloche on the carrier stays visible even behind a customer.
  c.fillStyle=r;c.beginPath();c.arc(x-11,y+1,5,Math.PI,2*Math.PI);c.fill();
  c.fillRect(x-17,y+2,12,1.5);c.fillRect(x-12,y-6,2,2);
  c.textBaseline='middle';c.textAlign='center';c.font='bold 12px system-ui';
  c.fillText((guide.table+1)+'桌',x+7,y+1);
 }
 if(guide.near&&guide.mode!=='cook'){
  const p=project(hero.x,hero.y);
  c.strokeStyle='#29251e';c.lineWidth=5;c.beginPath();c.arc(p.x,p.y,13,0,Math.PI*2);c.stroke();
  c.strokeStyle='#aaffe1';c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,13,-Math.PI/2,-Math.PI/2+2*Math.PI*guide.progress);c.stroke();
 }
 c.restore();
}

/** LD02B visual-only particle motion; no camera or gameplay RNG input. */
export function ldFxRandom(i,k=0){let n=Math.imul((i+1)^Math.imul(k+17,0x9e3779b9),0x85ebca6b);n=Math.imul(n^(n>>>13),0xc2b2ae35);return ((n^(n>>>16))>>>0)/4294967296;}
export function ldFxRain(i,t,b){
 const speed=4+ldFxRandom(i,1)*3,height=(b.height||2.5)+ldFxRandom(i,2)*1.6,fall=height/speed,after=.34+ldFxRandom(i,3)*.28,period=fall+after+.12+ldFxRandom(i,4)*.45;
 const phase=t+ldFxRandom(i,5)*4,cycle=Math.floor(phase/period),age=phase-cycle*period,seed=i+cycle*131;
 const x=b.x+ldFxRandom(seed,6)*b.w,z=b.z+ldFxRandom(seed,7)*b.d,dx=.55+ldFxRandom(i,8)*.35,dz=.14+ldFxRandom(i,9)*.22;
 const h=Math.max(0,height-speed*age),q=(age-fall)/after;
 return {x:x-dx*h,z:z-dz*h,y:h,impactX:x,impactZ:z,dx,dz,length:.16+ldFxRandom(i,10)*.22,alpha:.32+ldFxRandom(i,11)*.45,falling:age<fall,impact:q>=0&&q<1,q};
}
export function ldFxLeaf(i,t,b){
 const life=4+ldFxRandom(i,14)*5,phase=t+ldFxRandom(i,15)*life,cycle=Math.floor(phase/life),q=phase/life-cycle,seed=i+cycle*113;
 const spin=1.2+ldFxRandom(i,16)*3.1,angle=q*life*spin+ldFxRandom(i,17)*6.28;
 return {x:b.x+ldFxRandom(seed,18)*b.w+(q-.5)*(1.1+ldFxRandom(i,19)*3),z:b.z+ldFxRandom(seed,20)*b.d+Math.sin(angle*.6)*.36,y:.16+(1-q)*(.2+ldFxRandom(i,21)*1.2)+Math.sin(angle)*.13,angle,tilt:Math.sin(angle*1.3),size:.07+ldFxRandom(i,22)*.09,alpha:Math.min(1,q*8,(1-q)*8)};
}
export function ldFxDayView(previous,current,mode,hour){return mode==='dawn'&&previous&&hour<6?previous:current;}

/** LD02C: warm fill only during actual rainy night, never changes game time. */
export function ldRainNightFill(id,phase){return id==='rain'&&['service','report','upgrade'].includes(phase)?1:0;}

/** LD02D: display order only; persisted slot indices are left=0,right=1,centre=2. */
export function kitchenDisplayOrder(slots){return [0,2,1].filter(i=>i<slots.length);}
/** Three small upward droplets paired with a separate tiny water ripple. Shared world-space impact model. */
export function ldFxSplash(r,i,j){
 if(!r.impact||r.q>=.58)return null;
 const u=r.q/.58,angle=i*2.399+j*2.094+(ldFxRandom(i,j+40)-.5)*.8;
 const radius=.024+u*(.09+.09*ldFxRandom(i,j+44)),height=.027+Math.sin(u*Math.PI)*(.085+.065*ldFxRandom(i,j+48));
 const alpha=Math.min(1,.65+u*3)*(1-u)**.65;
 return {x:r.impactX+Math.cos(angle)*radius,z:r.impactZ+Math.sin(angle)*radius,y:height,baseX:r.impactX+Math.cos(angle)*radius*.28,baseZ:r.impactZ+Math.sin(angle)*radius*.28,alpha,size:(.028+.015*ldFxRandom(i,j+52))*Math.sqrt(alpha)};
}

/** A brief translucent icy-blue ring, less than half the old maximum radius. */
export function ldFxRipple(r,i){
 if(!r.impact||r.q>=.80)return null;
 const u=r.q/.80;
 return {x:r.impactX,z:r.impactZ,radius:.018+u*(.041+.019*ldFxRandom(i,61)),alpha:.48*Math.min(1,u*7+.35)*(1-u)**1.2};
}
