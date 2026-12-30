import {portHint,LEE_RADIUS} from './cloud_voyage.js?v=cb3-cloud02';
import {cloudBanks,cloudBeds,coastOutline,windHeight} from './cloud_islands.js?v=cb3-cloud02';
import {fieldTilePath,hearthCoverStop} from './field_rules_v011a.js?v=hl8';
import {drawMiniBossWarning} from './field_bosses_v011g.js?v=hl8';

const VANE_TAU=2*Math.PI;
function cloudTrace(c,pts){
 c.beginPath();
 for(const [i,[x,y]] of pts.entries()){if(i)c.lineTo(x,y);else c.moveTo(x,y);}
 c.closePath();
}
const groundPalettes={
 paddy:['#488148','#779e49','#ce9f58'],orchard:['#3b794a','#8fa54d','#dfae67'],
 reed:['#397e71','#81a959','#ccac63'],lotus:['#2d746a','#5c9a6a','#e2bb8b'],
 mill:['#879437','#afad53','#ddab61'],basket:['#749750','#aa9a48','#db995f'],
 nest:['#4d6380','#717382','#b79775'],rock:['#495678','#556f87','#a59381'],
 spire:['#474876','#607b98','#b4a4a0']
};
const courtPalettes=[['#413747','#985a4a'],['#174051','#23797c'],['#302851','#7e5682']];

function portGround(c,f){
 const w=f.worldW,h=f.worldH,t=f.biome.terrain,v=f.voyage;
 const mid=w*.5,cy=h*.5,tower=v.tower,planks=['port','winch','wreck'].includes(t);
 const [dark,light,dust]=tower?courtPalettes[v.wing]||['#213454','#306080']:groundPalettes[t]||['#6e4433','#895532','#cd9a5e'];
 const rng=i=>((Math.imul(1+(i*711+f.biome.encounterSeed)%230177,2654435761)>>>0)%7919)/7919;
 const ellipse=(x,y,a,b,r,color)=>{
  c.beginPath();c.ellipse(x,y,a,b,r,0,VANE_TAU);c.fillStyle=color;c.fill();
 };
 function line(x,y,u,v,ink,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
 }
 const grd=c.createLinearGradient(0,0,w,h);
 grd.addColorStop(0,dark);grd.addColorStop(.36,light);grd.addColorStop(1,dark);
 c.save();c.fillStyle=grd;c.fillRect(0,0,w,h);
 if(tower){
  // Inlaid radial stonework. The shallow recess carries the linkage from
  // each actual fitting; the powered trace is animated separately in WebGL.
  c.save();c.translate(mid,cy);c.rotate(-.24);
  for(let j=0;j<11;j++){
   const n=8+(j>>1)*4,step=VANE_TAU/n,r=j*.79+.33;
   for(let i=0;i<n;i++){
    const a=step*(i+(j%2)*.5);
    c.beginPath();c.arc(0,0,r,a,a+step);c.arc(0,0,r+.79,a+step,a,true);c.closePath();
    c.fillStyle=['#0c243429','#f4e4ba0b','#aa97ce10','#13143219'][(rng(j*53+i)*4)|0];c.fill();
    c.strokeStyle='#1a223a66';c.lineWidth=.027;c.stroke();
   }
  }
  c.restore();
  if(v.wing===0){
   // Silk cut on the bias and knotted to the pull cord.
   for(let j=0;j<14;j++){
    const a=j*.95-.72;
    c.beginPath();c.moveTo(a,-1);c.bezierCurveTo(a+1.4,2.7,a-2.6,6.2,a+.35,14);
    c.strokeStyle=j%3?'#63322a49':'#eab86144';c.lineWidth=.15;c.stroke();
    c.strokeStyle='#ffdc9a65';c.lineWidth=.025;c.stroke();
   }
  }else if(v.wing===1){
   for(let k=-1;k<14;k++)for(let j=-1;j<10;j++){
    c.beginPath();c.arc(1.3*j+.65*(k%2),1.14*k,.65,0,Math.PI);c.strokeStyle='#94d7c544';c.lineWidth=.05;c.stroke();
    c.beginPath();c.arc(1.3*j+.65*(k%2),1.14*k,.43,0,Math.PI);c.strokeStyle='#0c403d72';c.stroke();
   }
  }else if(v.wing===2){
   for(let j=0;j<84;j++){
    const a=VANE_TAU*j/84,r=3.6+.73*Math.abs(Math.sin(a*3));
    line(mid+3.58*Math.cos(a),cy+3.58*Math.sin(a),mid+r*Math.cos(a),cy+r*Math.sin(a),'#cba6819f',.116);
   }
  }
  for(const r of [1.38,1.52,3.35,3.44,5.63]){
   c.beginPath();c.arc(mid,cy,r,0,VANE_TAU);
   c.strokeStyle='#cfb276a6';c.lineWidth=r===1.52?.058:.026;c.stroke();
  }
  for(let k=0;k<48;k++){
   const a=VANE_TAU*k/48,d=k%6===0?2.94:3.21;
   line(mid+Math.cos(a)*d,cy+Math.sin(a)*d,mid+Math.cos(a)*3.35,cy+Math.sin(a)*3.35,'#efd9a2ad',.041);
  }
  for(const p of v.levers){
   if(['转帆','折返'].includes(p.label))continue;
   for(const [ink,b] of [['#d99b5e',.146],['#152639',.098]])line(mid,cy,p.x,p.y,ink,b);
   ellipse(p.x,p.y,.81,.81,0,'#13273e88');
  }
 }else if(planks){
  const wreck=t==='wreck'||f.zoneId==='yard';
  const board=wreck?['#806959','#72615a','#785340']:['#895833','#ac7343','#a66b3b'];
  const step=.50,n=5;
  for(let j=0;j*step<h;j++){
   const y=j*step,offset=(j%2)*1.58;
   for(let i=-1;i<w/n;i++){
    const x=i*n+offset,k=j*47+i+4;
    c.fillStyle=board[Math.floor(rng(k)*3)];c.fillRect(x,y,n-.02,step-.015);
    line(x,y,x+n,y,'#341d1a84',.036);line(x,y+.037,x+n,y+.037,'#fff1b836',.038);
    for(let b=0;b<4;b++){
     const u=x+.4+2.5*rng(k*3+b),dy=.11+rng(k*5+b)*.3;
     ellipse(u,y+dy,.17+rng(k+b)*.28,.009,.025*Math.sin(k),'#4523183e');
    }
    for(const d of [.14,n-.14])ellipse(x+d,y+.25,.043,.039,0,'#342833c9');
   }
  }
  if(f.zoneId==='yard'||f.zoneId==='crane'){
   c.save();
   c.translate(mid,cy);
   for(let j=0;j<3;j++){
    const r=2.27+.36*j;
    c.beginPath();c.arc(0,0,r,0,VANE_TAU);
    c.strokeStyle=j%2?'#765230':'#365962';c.lineWidth=.18;c.stroke();
    c.strokeStyle='#d1ab61';c.lineWidth=.035;c.stroke();
   }
   for(let j=0;j<16;j++){
    const a=VANE_TAU*j/16;
    line(2.18*Math.cos(a),2.18*Math.sin(a),3.08*Math.cos(a),3.08*Math.sin(a),'#d3933a',.108);
   }
   c.restore();
  }
  if(!wreck)for(const x of [mid-1.15,mid+1.15]){
   line(x,h,x,0,'#4b2d2366',.17);line(x,h,x,0,'#e4b95f',.055);
  }
 }else{
  // Pigment blooms in the turf. Keep the yellows on the lit edges and
  // darken the hollow where the retaining walls meet the grass.
  for(let i=0;i<45;i++){
   const x=w*rng(i*77),y=h*rng(i*83+20),r=1.3+rng(i*11)*1.7;
   const gradient=c.createRadialGradient(x,y,.06,x,y,r);
   gradient.addColorStop(0,i%2?'#22413440':'#f4c95654');gradient.addColorStop(1,'#819c3800');
   c.fillStyle=gradient;c.fillRect(x-r,y-r,2*r,2*r);
  }
  // Soft shrub shadows and broken grass colours hug the planted banks.
  for(const b of cloudBeds(f)){
   const x=(b.x+b.x2)*.5,y=(b.y+b.y2)*.5;
   for(let i=0;i<9;i++){
    const a=i*VANE_TAU/9;
    ellipse(x+Math.cos(a)*(b.x2-b.x)*.56,y+Math.sin(a)*(b.y2-b.y)*.58,
     .48+rng(i+b.x)*.67,.39+rng(i+b.y)*.36,a*.5,i%2?'#1f451c1e':'#e4d46816');
   }
  }
  // A route through real walkable cells. Round each junction rather than
  // painting the grid, and keep the narrower return trails subordinate.
  c.lineJoin='round';c.lineCap='round';
  for(const [i,target] of [f.voyage.levers[0],f.nodes.find(n=>n.key==='near'),...f.nodes.filter(n=>n.key?.startsWith('pocket')),f.nodes.find(n=>n.key==='target')].entries()){
   if(!target)continue;
   const from=i>=2&&target.key!=='target'?f.nodes.find(n=>n.key==='target'):f.spawn;
   const route=fieldTilePath(f,from,target);
   if(!route.length)continue;
   const width=target.key==='target'?1.38:i<2?1.04:.72;
   // Smudge the fine ochre grains around a curved centreline. A half-tile
   // of clearance is preserved along the real trail.
   const steps=[];
   for(let j=0;j<route.length;j++){
    const p=route[j],prev=route[Math.max(0,j-1)],next=route[Math.min(j+1,route.length-1)];
    steps.push({x:.6*p.x+.2*(prev.x+next.x)+Math.sin(i+j)*.146,y:.6*p.y+.2*(prev.y+next.y)+Math.cos(i*2+j)*.134});
   }
   c.beginPath();c.moveTo(from.x,from.y);
   for(let j=0;j<steps.length;j++){
    const p=steps[j],q=steps[j+1]||p;
    c.quadraticCurveTo(p.x,p.y,(p.x+q.x)*.5,(p.y+q.y)*.5);
   }
   for(const [col,b] of [[dust+'38',1.5],[dust+'59',1.21],[dust+'58',1],[dust+'78',.84],[dust+'66',.65]]){
    c.lineWidth=b*width;c.strokeStyle=col;c.stroke();
   }
   for(const [j,p] of steps.entries())for(let k=0;k<9;k++){
    const a=k*2.4,r=width*(.49+rng(49*j+k)*.24),x=p.x+r*Math.cos(a),y=p.y+r*Math.sin(a);
    ellipse(x,y,.19,.104,a,k%2?light+'39':dust+'53');
    if(k%3===0)ellipse(x+.07,y-.14,.096,.044,-.29,light+'98');
   }
   let j=0;
   for(const p of route){
    const k=3*(i*100+j++);
    for(let t=0;t<3;t++){
     const r=rng(k+t);
     ellipse(p.x+r-.5,p.y+rng(k+t+1)-.5,.056+.10*r,.023+.024*r,r-.5,t%2?'#83552e22':'#fce7a84f');
    }
   }
  }
 }
 if(f.biome.generation==='cloud02'&&['terrace','canal','marsh'].includes(f.zoneId)){
  // Shallow irrigation furrows are walkable. Their banks pass below the
  // wooden crossing and line up with the lips of the reservoirs.
  const streams=f.zoneId==='terrace'?
   [[[8.98,12.5],[8.64,13.63],[7.49,13.45],[6.37,13.26],[6.5,14.53]],
    [[9.82,12.82],[9.96,13.72],[10.65,14.23],[10.78,15.83]],
    [[4.82,10.49],[5.19,11.52],[5.71,11.84],[6.36,11.56],[6.68,10.71],[7.88,11.13],[8.4,11.69]]]:
   f.zoneId==='canal'?[[[7.57,2.87],[6,4],[5.05,5.22],[6,7.31],[7.5,9.06],[7.4,12.27],[6.5,15.12],[6.5,16.67]],
   [[1.3,9.57],[3.42,9.08],[4.47,11.25],[5.06,13.24],[6.5,13.7]],
   [[11.41,2.46],[10,4.43],[8.4,6.71],[10.43,10.91],[9.42,13.61],[7,14.16]]]:
   [[[4.67,5.34],[8.86,6.24],[8.7,8.53],[11.4,10.81]],[[5.42,10.54],[4.23,12.5],[5.29,14.4],[6.15,16.31]]];
  for(const stream of streams){
   c.beginPath();c.moveTo(...stream[0]);
   for(let j=1;j<stream.length;j++){
    const p=stream[j],q=stream[j+1]||p;
    c.quadraticCurveTo(...p,(p[0]+q[0])*.5,(p[1]+q[1])*.5);
   }
   for(const [b,ink] of [[.54,'#476d418c'],[.43,'#c39954'],[.34,'#275d4d'],[.29,'#3e8d78'],[.22,'#6cbda0']]){
    c.lineWidth=b*(f.zoneId==='canal'?1.6:1);c.strokeStyle=ink;c.stroke();
   }
   for(const [j,p] of stream.entries()){
    const dir=j%2?1:-1;
    ellipse(p[0]+dir*.048,p[1],.106,.028,.16*dir,'#bbf3d6ad');
    ellipse(p[0]+dir*.083,p[1]+.055,.052,.024,.28*dir,'#ccffd8a8');
   }
  }
 }
 for(const b of cloudBeds(f)){
  const x=(b.x+b.x2)*.5,y=(b.y+b.y2)*.5;
  for(const a of [1.36,1.20,1.12]){
   ellipse(x+.09,y+.06,(b.x2-b.x)*.5*a,(b.y2-b.y)*.5*a,0,'#0f2e341e');
  }
 }
 c.restore();
}
export function portSurface(c,f){portGround(c,f);}

// The backup painter follows the same broken shelf, wind and paths.
export function paintPortDeck(c,f){
 const w=f.worldW,h=f.worldH,outline=coastOutline(cloudBanks(f));
 const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,f.voyage.tower?'#29365b':'#6399b4');sky.addColorStop(1,f.dangerCommitment?'#607391':'#cef1e7');
 c.save();c.fillStyle=sky;c.fillRect(-4,-4,w+8,h+8);
 for(let j=0;j<38;j++){
  c.beginPath();c.ellipse(j%2?1:w-1,(j*17)%(h+1),1.1+Math.cos(j),.77,.34,0,VANE_TAU);
  c.fillStyle='#eaf6fa40';c.fill();
 }
 for(const [dy,col] of [[.85,'#263f55'],[.34,'#755847'],[.12,'#b38757']]){
  c.save();c.translate(0,dy);cloudTrace(c,outline);c.fillStyle=col;c.fill();c.restore();
 }
 cloudTrace(c,outline);c.clip();portGround(c,f);
 for(const b of cloudBeds(f)){
  const x=b.x+.05,y=b.y+.04,w=b.x2-b.x-.10,h=b.y2-b.y-.08;
  const wet=['paddy','reed','lotus'].includes(b.kind),tree=['orchard','basket'].includes(b.kind);
  for(const [dy,col] of [[.06,'#23323c'],[-.08,wet?'#9e7440':'#634733'],[-.22,wet?'#4baea2':tree?'#498640':f.voyage.tower?'#846c5c':'#697587']]){
   c.beginPath();c.roundRect(x,y+dy,w,h,.25);c.fillStyle=col;c.fill();
  }
  for(const p of b.tiles){
   for(let k=0;k<5;k++){
    const a=k*2.4,r=.12+Math.sin(k)*.13;
    c.beginPath();c.ellipse(p.x+.5+Math.cos(a)*r,p.y+.24+Math.sin(a)*r,.11,.23,.24*Math.sin(k),0,VANE_TAU);
    c.fillStyle=tree?k%3?'#85b34d':'#f8a741':wet?k%2?'#ffda77':'#7cb852':'#9eaeaa';c.fill();
   }
  }
 }
 c.restore();
}

// Guide around a real blind corner instead of sending the chef through the
// facing bank. Recompute only when the chef or the moving goal changes tile.
const windPathCache=new WeakMap();
function guideWindPath(f,goal){
 const key=[f.zoneId,Math.floor(f.pos.x),Math.floor(f.pos.y),Math.floor(goal.x),Math.floor(goal.y)].join(',');
 let cached=windPathCache.get(f);
 if(cached?.key!==key){
  cached={key,path:fieldTilePath(f,f.pos,goal)};
  windPathCache.set(f,cached);
 }
 const path=cached.path;
 let leg=1;
 for(let i=2;i<path.length;i++){
  if(hearthCoverStop(f,f.pos,path[i])<=1)break;
  leg=i;
 }
 return path[leg]||goal;
}
// The king fires five parallel wind sheets. Show their launch corridors as
// far as the first cover. The eye and lightning use actual contact circles.
export function leeForecast(f,boss){
 const a=boss.bossAttack;
 if(!a)return [];
 const theta=Math.atan2(a.aim.y-a.origin.y,a.aim.x-a.origin.x),dx=Math.cos(theta),dy=Math.sin(theta);
 if(a.kind==='wall')return [-.72,-.36,0,.36,.72].map(offset=>{
  const x=a.origin.x-dy*offset,y=a.origin.y+dx*offset,length=4.35;
  const stop=Math.min(1,hearthCoverStop(f,{x,y},{x:x+dx*length,y:y+dy*length}))*length;
  return {x,y,radius:.38,end:{x:x+dx*stop,y:y+dy*stop}};
 });
 if(a.kind==='vortex'){
  const safe=Math.atan2(f.pos.y-boss.y,f.pos.x-boss.x);
  const cells=[];
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4;
   if(Math.cos(angle-safe)>.84)continue;
   cells.push({x:boss.x+1.65*Math.cos(angle),y:boss.y+1.65*Math.sin(angle),radius:.38});
  }
  return cells;
 }
 return a.kind==='lightning'?[-.9,0,.9].map(offset=>({x:a.aim.x-dy*offset,y:a.aim.y+dx*offset,radius:.34})):[];
}

// All hazard volumes and indicator centres are projected from the same
// ground positions as the 3D deck. Neither path advances the simulation.
export function drawPortSignals(c,f,project,three,scale,reduced){
 const v=f.voyage,dir=v.wind*v.sign,pi=Math.PI;
 c.save();c.lineJoin='round';c.lineCap='round';
 function path(points,fill,color,line=.04){
  c.beginPath();
  points.forEach(([x,y],i)=>{const p=project(x,y);if(i)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y);});
  if(fill){c.closePath();c.fillStyle=fill;c.fill();}
  if(color){c.strokeStyle=color;c.lineWidth=line;c.stroke();}
 }
 function ring(p,r,fill,stroke,width=.045,progress=1){
  const pts=Array.from({length:25},(_,i)=>[p.x+r*Math.sin(2*pi*i/24*progress),p.y-r*Math.cos(2*pi*i/24*progress)]);
  path(pts,fill,stroke,width);
 }
 if(f.zoneId!=='compass'){
  // Both edges of the moving stream use the same thresholds as crossWind.
  const edge=f.worldW,drift=reduced?.45:(f.elapsed*1.75)%2;
  const river=x=>windHeight(f,x);
  for(let i=0;i<edge;i++){
   if(f.obstacles.some(o=>o.x===i&&o.y===Math.floor(river(i+.5))))continue;
   const pts=[];
   for(const d of [-1,1])for(let j=0;j<=4;j++){
    const x=i+(d<0?j:4-j)/4;
    pts.push([x,river(x)+d*.67]);
   }
   path(pts,'#99fff42f');
   for(let j=0;j<3;j++){
    const points=[],off=(j-1)*.38;
    for(let k=0;k<=6;k++){
     const x=i+k/6;
     points.push([x,river(x)+off+.05*Math.sin((x-drift*dir)*pi+j)]);
    }
    path(points,null,j===1?'#cefff0ad':'#aaf6ef87',.024);
   }
  }
  for(let i=-1;i<edge+1;i+=2){
   const x=i+drift*dir,y=river(x);
   if(x<0||x>=edge||f.obstacles.some(o=>o.x===Math.floor(x)&&o.y===Math.floor(y)))continue;
   const sail=[[x-dir*.38,y-.16],[x+dir*.12,y],[x-dir*.38,y+.16],[x-dir*.24,y]];
   path(sail,'#e8fff3','#277378',.028);
  }
 }
 const aim=v.order?.[v.held];
 for(const p of v.levers){
  const on=p.role==='done',next=p.role==='relay'&&p.to===aim,active=p.role==='gate'||p.role==='break'&&v.shield;
  const edge=on?'#bde8b6':next||active?'#ffde87':p.role==='lock'?'#a19987':'#87eee4';
  const q=project(p.x,p.y);
  ring(p,p.role==='turn'?.61:.68,on?'#78985a33':'#0b466050',edge,.045);
  if(v.anchor===p.label&&v.progress<1)ring(p,.76,null,'#fff8cc',.096,v.progress);
  c.save();c.translate(q.x,q.y);c.scale(1/scale,1/scale);
  c.font='bold 12px sans-serif';c.textAlign='center';c.textBaseline='middle';
  const label=p.role==='turn'?(dir>0?'转帆 →':'← 转帆'):on?'✓ '+p.label:p.role==='lock'?'未通':p.label;
  const w=c.measureText(label).width/2+7;
  c.beginPath();c.roundRect(-w,-9,2*w,18,7);
  c.fillStyle=on?'#34553ecc':'#143144e3';c.fill();
  c.strokeStyle=edge;c.lineWidth=1.1;c.stroke();c.fillStyle='#fff8de';c.fillText(label,0,1);c.restore();
 }
 const boss=f.enemies.find(e=>e.isBoss&&e.hp>0);
 if(boss?.cloudCrown&&v.shield)ring(boss,1.15,'#77e4ff33','#b6faff',.065);
 if(boss&&v.shelters){
  const charge=!!boss.bossAttack&&boss.warning>0;
  if(charge){
   const done=1-boss.warning/boss.bossAttack.windup;
   for(const p of leeForecast(f,boss)){
    if(p.end){
     const line=[[p.x,p.y],[p.end.x,p.end.y]];
     path(line,null,'#f3342144',p.radius*2);
     path(line,null,'#b82517ae',.067);
     const u=p.x+(p.end.x-p.x)*done,q=p.y+(p.end.y-p.y)*done;
     path([[p.x,p.y],[u,q]],null,'#ffe293',.05);
    }else{
     ring(p,p.radius,'#ff392578','#f7502b',.079);
     ring(p,p.radius,null,'#fff2a9',.064,done);
    }
   }
  }
  for(const pad of v.shelters){
   const blue=charge?'#a9fffa':'#96edfb';
   if(pad.spent){
    ring(pad,.58,'#32363c4f','#5b6474b5');
    continue;
   }
   ring(pad,LEE_RADIUS,charge?'#15acdf9f':'#137bcd42',blue,charge?.094:.047);
   ring(pad,LEE_RADIUS-.14,null,charge?'#ffffff':'#a9fffa7b',.024);
   const q=project(pad.x,pad.y+.64);
   c.save();c.translate(q.x,q.y);c.scale(1/scale,1/scale);
   c.fillStyle=charge?'#056594':'#1d4f70c9';c.strokeStyle=blue;c.lineWidth=1.15;
   c.beginPath();c.roundRect(-18,-9,36,18,6);c.fill();c.stroke();
   c.fillStyle='#fff9d9';c.textAlign='center';c.textBaseline='middle';c.font='bold 12px sans-serif';c.fillText('避风',0,1);
   c.restore();
  }
 }else if(boss?.squall){
  for(const p of boss.squall.cells){
   ring(p,boss.squall.radius,'#fd543f55','#ff814a');
   ring(p,boss.squall.radius,null,'#ffe4a4',.074,1-boss.warning/boss.windupTotal);
  }
 }else if(three&&boss?.bossAttack){
  const w=boss.bossAttack,at=project(w.origin.x,w.origin.y),to=project(w.aim.x,w.aim.y);
  drawMiniBossWarning(c,{...boss,...at,bossAttack:{...w,origin:at,aim:to}});
 }
 if(three)for(const zone of f.bossZones||[])if(zone.life>0)ring(zone,zone.radius,'#f9574299','#ffdd7c');
 let destination=null;
 if(v.tower){
  if(f.zoneId==='summit')destination=v.shield?v.levers.find(p=>p.role==='break'):boss;
  else if(v.order)destination=v.complete?v.levers.find(p=>p.role==='gate'):v.levers.find(p=>p.role==='relay'&&p.to===aim);
  else destination=v.levers.find(p=>p.role==='gate');
 }else destination=f.nodes.find(n=>n.key==='target'&&!n.claimed)||boss||
    f.nodes.find(n=>n.key?.startsWith('boss-reward')&&!n.claimed)||
    f.nodes.find(n=>n.key==='windfall'&&!n.claimed);
 if(boss?.bossAttack&&v.shelters?.some(p=>!p.spent)){
  const dist=p=>Math.hypot(f.pos.x-p.x,f.pos.y-p.y);
  destination=v.shelters.filter(p=>!p.spent).sort((a,b)=>dist(a)-dist(b))[0];
 }
 if(destination&&!v.tower)destination=guideWindPath(f,destination);
 if(destination){
  const pos=project(f.pos.x,f.pos.y),target=project(destination.x,destination.y);
  const d=Math.hypot(target.x-pos.x,target.y-pos.y);
  if(d>.94){
   c.save();c.translate(pos.x,pos.y);c.rotate(Math.atan2(target.y-pos.y,target.x-pos.x));
   c.beginPath();c.moveTo(1.08,0);c.lineTo(.77,-.17);c.lineTo(.82,0);c.lineTo(.77,.17);c.closePath();
   c.fillStyle='#ffcc5b';c.fill();c.strokeStyle='#5d3e2a';c.lineWidth=.043;c.stroke();c.restore();
  }
 }
 c.restore();
}

// A quiet reminder once the temporary action notice has faded.
export function drawPortLegend(c,f,w,h){
 if(f.actionMessageTTL>0||f.segmentStatus==='choice')return;
 if(!f.voyage.tower&&!f.nodes.some(n=>n.key==='target'&&n.claimed))return;
 c.save();
 const message=portHint(f);
 c.font='bold 12px sans-serif';c.textAlign='center';c.textBaseline='middle';
 const bw=Math.min(w-18,c.measureText(message).width+20);
 const y=Math.min(74,h*.21);
 c.fillStyle='#183341d9';c.beginPath();c.roundRect((w-bw)/2,y-11,bw,23,11);c.fill();
 c.fillStyle='#ffeda5';c.fillText(message,w*.5,y+1,bw-8);
 c.restore();
}
