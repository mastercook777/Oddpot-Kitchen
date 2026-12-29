// v0.15-E · unique procedural Cloud Harbor diner props, not a palette swap.
// All geometry is visual only: the canonical dinerFloor still owns navigation.
const poly=(c,pts,fill,stroke,width=2)=>{
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
 c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
};
const round=(c,x,y,w,h,r,color,stroke)=>{
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}
};
const cable=(c,x,y,xx,yy,color='#7e9bad',width=2)=>{
 c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();
};
// Sailing cloth, pulleys and real port cargo take up upper-wall space;
// this silhouette belongs only to Cloud, not the Hearth restaurant.
// A speaking worker leaves their usual mark rather than standing in two
// places at once. These positions are only ever read outside a live shift.
export function harborHomeCast(s,cast,t,reduced,g){
 const scene=s.cloudProgress.scene,npc=scene?.npc;
 const lastBoat=scene?.id==='return';
 // The night shift gets the platform to itself. Guests attend as friends,
 // independently of who is hired for tomorrow's service.
 if(lastBoat||scene?.id==='supper'){
  const marks=[
   ['helper',.341,.793,.701],['chef',.444,.791,.355],
   [lastBoat?'waiter2':'pilot',.547,.791,-.342],['grain',.652,.789,-.702],
   ['helper2',.268,.859,1.415],['judge',.716,.859,-1.432],
   ['waiter',.385,.946,2.586],[lastBoat?'pilot':'waiter2',.554,.946,-2.623]
  ];
  return marks.map(([key,x,y,yaw])=>({kind:key==='chef'?'chef':'cloud_'+key,
    id:key==='chef'?'home-chef':'harbor-'+key,x,y,yaw,walk:false,level:s.crew?.[key]?.level||1,
    direction:yaw<0?'left':'right',activity:key===npc||key==='waiter'&&lastBoat?'greet':'chat',
    activityTime:reduced?0:t}));
 }
 const talking=['grain','judge','pilot','helper','helper2','waiter','waiter2'].includes(npc);
 const visitors=[];
 // After closing, leave the stove upgrade handles clear even on a short screen.
 const cleanup=s.phase==='upgrade'&&!talking;
 for(const actor of cast){
  const {kind}=actor;
  if(kind!=='chef'&&(!s.cloudProgress.flags?.stove||talking&&kind===npc))continue;
  const animate=reduced?0:t;
  if(kind==='chef'){
   visitors.push({...actor,x:talking?.409:cleanup?.482:.489,y:talking?.539:cleanup?.504:.365,walk:false,working:false,
    activity:talking?'chat':'inspect',activityTime:animate,yaw:talking?.93:0});
  }else{
   const cooking=kind==='helper'||kind==='helper2';
   const slot=s.crew?.[kind]?.station??(kind==='helper2'?2:0);
   const mark=g.helper[slot]||g.helper[0];
   const x=cooking?(cleanup?(kind==='helper'?.337:.637):mark.x):kind==='waiter'?.167:.799;
   const y=cooking&&!cleanup?mark.y:kind==='waiter'||kind==='helper'?.516:.452;
   visitors.push({...actor,kind:'cloud_'+kind,x,y,walk:false,working:false,
    activity:cooking?(cleanup?'chat':'prep'):'wipe',activityTime:animate,yaw:cooking&&!cleanup?Math.PI:0});
  }
 }
 if(talking)visitors.push({kind:'cloud_'+npc,id:'harbor-'+npc,x:.549,y:.514,walk:false,
  yaw:-.93,direction:'left',level:s.crew?.[npc]?.level||1,
  activity:npc==='judge'?'inspect':'greet',activityTime:reduced?0:t});
 return visitors;
}
// Canvas fallback uses the same rib stations, table origins, entry and
// serving counters as the walkable pier, including its two open passages.
export function drawHarborSlip(c,s,time,w,h,g){
 const p=s.cloudProgress,tier=p.tier||1;
 const night=['service','report','upgrade'].includes(s.phase)&&p.scene?.id!=='ending';
 const t=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:time;
 const x=X=>X*w,y=Y=>Y*h;
 const ellipse=(X,Y,W,H,color)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(X,Y,W,H,0,0,Math.PI*2);c.fill();
 };
 c.save();
 const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,night?'#162955':'#67c5e4');sky.addColorStop(.76,night?'#425b91':'#d4f6fb');sky.addColorStop(1,night?'#294872':'#8ec4dc');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 for(let i=0;i<13;i++){
  const X=w*(.5+.52*Math.cos(i*2.115+t*.006)),Y=h*((.036+i*.223)%1);
  for(let k=-2;k<=2;k++){
   const H=10+9*Math.cos(k*.836);
   ellipse(X+k*18,Y+3,25,H+1,night?'#4a6695':'#c1e8f4');
   ellipse(X+k*18,Y,25,H,night?'#6981a6':'#f7fbf4');
  }
 }
 const outline=[...g.frames.map(([d,u])=>[x(u),y(d)]),...g.frames.slice().reverse().map(([d,,u])=>[x(u),y(d)])];
 poly(c,outline.map(([a,b])=>[a,b+9]),'#174057','#773f2d');
 poly(c,outline,night?'#583932':'#b27649','#315d6a',6);
 c.save();c.clip();
 for(let j=0;j<45;j++){
  const d=y(.083+.021*j);
  c.fillStyle=(night?['#694136','#754636','#694331']:['#d59657','#ce8550','#d59059'])[j%3];
  c.fillRect(0,d,w,h*.021-.9);
  for(let i=0;i<4;i++)cable(c,(i*.31+j%2*.14)*w,d,(i*.31+j%2*.14)*w,d+h*.021-.9,'#4922166b',.75);
 }
 for(let j=0;j<6;j++)for(let i=0;i<9;i++){
  const u=.04+i*.08,d=.137+j*.038;
  if(d+.076*u>.365)continue;
  round(c,x(u),y(d),w*.08-1,h*.038-1,2,night?'#365866':i%2?'#45948e':'#4f9e9a');
 }
 const X=x(.466),Y=y(.889),R=w*.068;
 ellipse(X,Y,R,R,'#175765');
 for(let j=0;j<8;j++){
  const a=Math.PI*j*.25;
  cable(c,X,Y,X+Math.cos(a)*R,Y+Math.sin(a)*R,j%2?'#ffc467':'#fff4c3',2);
 }
 c.restore();
 for(const k of [1,2])for(let i=1;i<g.frames.length;i++){
  const row=g.frames[i],last=g.frames[i-1],X=x(row[k]),Y=y(row[0]);
  cable(c,x(last[k]),y(last[0]),X,Y,'#176065',7);
  cable(c,x(last[k]),y(last[0])-6,X,Y-6,'#f2cf81',1.5);
  round(c,X-3,Y-9,6,11,2,'#8c4b2d','#c88038');
  if(tier>=4&&i>1&&i<10){
   ellipse(X,Y-11,4,7,'#ffda72');
   if(night)ellipse(X,Y-11,13,15,'#ffd77447');
  }
 }
 const balloon=x(.88),air=y(.203)+Math.sin(t*.8)*3;
 c.save();c.translate(balloon,air);c.rotate(-.342);
 for(const k of [-1,1]){
  cable(c,k*w*.044,0,k*w*.029,h*.096,'#664338',2);
  poly(c,[[0,-h*.081],[k*w*.072,-h*.107],[k*w*.068,-h*.059]],'#ed9f4f','#7e3e29');
 }
 round(c,-w*.047,h*.084,w*.094,h*.036,6,'#642527','#e5ad56');
 ellipse(0,0,w*.086,h*.102,'#ba4637');
 ellipse(-w*.012,-h*.004,w*.058,h*.096,'#ee7447');
 ellipse(-w*.026,-h*.017,w*.021,h*.067,'#f88b58');
 for(const k of [-1,1]){
  cable(c,-w*.075,k*h*.04,w*.075,k*h*.04,'#fed88e',3);
  cable(c,-w*.059,k*h*.069,w*.059,k*h*.069,'#e59d47',2);
 }
 c.restore();
 for(let j=0;j<11;j++){
  const u=.066+.057*j,dy=.095+.025*Math.sin(j*.47);
  poly(c,[[x(u),y(dy-.058)],[x(u+.067),y(dy-.053)],[x(u+.066),y(dy+.047)],[x(u-.013),y(dy+.051)]],j%2?'#237a78':'#ffedbc','#aa632e',1);
  round(c,x(u-.008),y(dy+.044),w*.064,9,4,j%2?'#15655f':'#fae1aa');
 }
 if(tier>=2){
  const narrow=h<560&&h>w,x0=narrow?.166:h<w?.489:.398,y0=h<w?.131:.122;
  const H=Math.max(17,y(.047)),W=h<w?.127:.242;
  round(c,x(x0-W/2),y(y0)-H*.5,x(W),H,8,'#204a57','#f0b753');
  c.font='bold 13px system-ui';c.textAlign='center';c.fillStyle='#ffe9b8';c.fillText('候风亭',x(x0),y(y0)+5);
 }
 if(tier>=3){
  const X=x(.055),Y=y(.73);
  cable(c,X,Y-49,X,Y+18,'#185762',7);cable(c,X-16,Y-47,X+17,Y-47,'#dc9e52',5);
  for(const k of [-1,1])cable(c,X+k*12,Y-46,X+k*12,Y+10+Math.sin(t)*12,'#683729',1.5);
  round(c,X-13,Y-2+Math.sin(t)*12,26,17,4,'#b65d36','#fbcf72');
 }
 c.lineCap='round';c.lineJoin='round';
 for(const chain of g.counters)for(const [offset,color,amount] of [[5,'#154a54',.045],[2,'#bc6934',.043],[0,'#f1c981',.038]]){
  c.strokeStyle=color;c.lineWidth=Math.max(11,h*amount);c.beginPath();
  chain.forEach(([X,Y],i)=>i?c.lineTo(x(X),y(Y)+offset):c.moveTo(x(X),y(Y)+offset));c.stroke();
 }
 for(const [u,v] of [[.207,.55],[.68,.616],...g.tables.map(pt=>[pt.x,pt.y])]){
  if(!night)break;
  const glow=c.createRadialGradient(x(u),y(v),1,x(u),y(v),w*.241);
  glow.addColorStop(0,'#ffbc5b77');glow.addColorStop(1,'#fd8e3600');c.fillStyle=glow;c.fillRect(0,0,w,h);
 }
 c.restore();
}

export function drawCloudPortProps(c,t,w,h,progress=null){
 const tier=progress?.tier||0;
 const x=n=>n*w,y=n=>n*h;
 c.save();
 for(const [a,d,flip] of [[.10,.24,1],[.90,.24,-1]]){
  cable(c,x(a),y(.005),x(a),y(.23),'#577485',3);
  if(tier===1)continue;
  cable(c,x(a),y(.07),x(a+flip*.20),y(.115),'#46687b',2);
  poly(c,[[x(a),y(.045)],[x(a+flip*.20),y(.107)],[x(a),y(.137)]],
   '#f1deaa','#879fb0',1.8);
  for(let i=0;i<3;i++)cable(c,x(a+flip*.027*i),y(.054+i*h*.0),x(a+flip*.027*i),y(.15),'#b4c4bc',.7);
  round(c,x(a)-8,y(.20),16,14,3,'#546a70','#e3cb9b');
  round(c,x(a)-4,y(.212),8,10,2,'#d8b876');
 }
 // Cargo pulley at the upper left; readable as freight equipment instead
 // of Hearth's plant pots and mushroom lanterns.
 if(!tier||tier>=3){
 cable(c,x(.23),y(.012),x(.23),y(.17),'#a0b4b4',3);
 c.beginPath();c.arc(x(.23),y(.165),11,0,Math.PI*2);c.fillStyle='#536d79';c.fill();
 c.strokeStyle='#f0d8a2';c.lineWidth=3;c.stroke();
 cable(c,x(.23),y(.175),x(.23),y(.205),'#f0d8a2',2);
 const cy=y(.218);
 round(c,x(.23)-21,cy-7,42,23,3,'#9eaa90','#436475');
 for(let j=-1;j<=1;j++)cable(c,x(.23)+j*13,cy-7,x(.23)+j*13,cy+16,'#d7b87b',2);
 }
 if(tier>=2){
  round(c,x(.5)-36,y(.085)-12,72,24,5,'#23616a','#f0ca78');
  c.fillStyle='#fff1c7';c.font='bold 14px sans-serif';c.textAlign='center';
  c.fillText('候风亭',x(.5),y(.085)+5);
 }
 if(progress?.flags?.tin){
  round(c,x(.76)-6,y(.149)-4,12,13,2,'#fff4c7','#297c7f');
  cable(c,x(.76)-4,y(.15),x(.76)+5,y(.15),'#267d74',2);
 }
 if(progress?.stars>0){
  c.fillStyle='#ffe4a0';c.font='bold 14px sans-serif';c.textAlign='center';
  c.fillText('★'.repeat(Math.min(3,progress.stars)),x(.5),y(.14)+4);
 }
 if(tier>=4)for(const u of [.06,.94]){
  cable(c,x(u),y(.30),x(u),y(.84),'#7b5246',2);
  for(let n=0;n<4;n++){
   const k=y(.36+n*.134);
   round(c,x(u)-6,k-8,12,16,4,'#ffe3a1','#df7734');
  }
 }
 // Bundled sky herb packets in recessed cargo racks, not floating UI labels.
 for(const [px,py] of [[.81,.205],[.82,.245]]){
  round(c,x(px)-18,y(py)-8,36,19,3,'#5b7b84','#b6d3c6');
  for(let i=0;i<3;i++){round(c,x(px)-13+i*10,y(py)-3,8,10,3,'#89bba5');}
 }
 c.restore();
}
export function drawCloudReunion(c,w,h,cast){
 // The flat view has no camera pan. Reframe the same people and combine
 // the back two tables above the paper. Only the disposable view is moved.
 const shift=w>h?.388:.329;
 for(const actor of cast){
  actor.x=.496+(actor.x-.5)*1.204;
  actor.y-=shift;
 }
 c.save();c.translate(0,-h*shift);
 round(c,.291*w,.841*h,.418*w,.092*h,4,'#9b542a','#39272b');
 round(c,.302*w,.878*h,.396*w,.021*h,2,'#d7c5a3');
 for(const v of [.859,.91])for(let i=0;i<4;i++){
  const x=(.354+.096*i)*w;
  round(c,x-9,v*h-5,18,10,5,'#fff8de','#36787a');
  round(c,x-7,v*h-5,14,6,4,'#eab458');
 }
 c.restore();
}
// The coloured rope border identifies the same round tables in the flat
// and perspective views. The vertical footprint must fit a shallow viewport.
export function drawHarborTable(c,X,Y,w,h,index){
 const rx=Math.min(37,w*.08),ry=Math.min(h*.062,rx*.83),odd=index%2;
 const gold='#ffd37b',rope='#ffc660',pine='#1c6566',navy='#2f3b40';
 const oval=(x,y,a,b,color,edge)=>{
  c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill();
  if(edge){c.lineWidth=1.4;c.strokeStyle=edge;c.stroke();}
 };
 const mat=w*.143,depth=Math.min(h*.077,ry*1.51);
 c.save();
 oval(X+2,Y+5,mat,depth,'#341b2047');
 oval(X,Y+2,mat,depth,odd?'#b83e38':pine,rope);
 c.setLineDash([2,4]);
 oval(X,Y+2,mat-4,depth-4,odd?'#ad6251':'#358780','#ffdd9d');
 c.setLineDash([]);
 for(const side of [-1,1]){
  const cx=X+side*w*.102;
  oval(cx,Y+6,10,8,navy);
  oval(cx,Y+2,10,8,odd?'#ea653f':'#57c8ad',gold);
  oval(cx,Y,6,5,odd?'#c7483a':'#2a877a');
 }
 oval(X,Y+5,rx,ry,pine,navy);
 oval(X,Y,rx,ry,'#26857c',gold);
 oval(X,Y-2,rx-3,ry-3,odd?'#73c3b5':'#9bdcd2','#f8efd0');
 for(const side of [-1,1])for(const d of [3,5])cable(c,X+d*side,Y-ry*.55,X+d*side,Y+ry*.45,'#b35d38',1.4);
 oval(X-4,Y-ry*.58,rx*.35,1.3,'#ffffff88');
 c.restore();
}
export function drawHarborCable(c,p,project,paintMeal){
 const at=project(p.table.x,p.table.y-.033,p.low),foot=project(p.table.x,p.table.y-.033,.85);
 const rope='#ffde8d',jade='#196463',brass='#b65f30';
 c.save();c.lineJoin='round';
 cable(c,at.x,at.y-12,foot.x,foot.y,jade,3);
 const dy=p.swing*16;
 poly(c,[[at.x+1,at.y-13],[at.x+21,at.y-10+dy],[at.x+15,at.y-5+dy],[at.x+20,at.y+dy],[at.x+1,at.y-2]],'#de4932',rope,1.5);
 round(c,at.x+4,at.y-10,5,5,2,'#fff2bc');
 round(c,at.x-4,at.y+1,8,7,4,'#ffd246',brass);
 cable(c,at.x-6,at.y+9,at.x+6,at.y+9,rope,2);
 if(p.flying){
  const start=project(p.from.x,p.from.y,p.high),end=project(p.to.x,p.to.y,p.low);
  const pulley=project(p.x,p.y,p.rail),basket=project(p.x,p.y,p.height);
  cable(c,start.x-15,start.y,start.x-15,project(p.from.x,p.from.y,.78).y,jade,4);
  cable(c,start.x-16,start.y,start.x+3,start.y,jade,5);
  cable(c,end.x,end.y,at.x,at.y,jade,3);
  cable(c,start.x,start.y,end.x,end.y,'#4c2931',3.5);
  cable(c,start.x,start.y,end.x,end.y,rope,1.8);
  cable(c,pulley.x,pulley.y,basket.x,basket.y-11,brass,3);
  round(c,pulley.x-5,pulley.y-5,10,10,5,jade,rope);
  for(const k of [-1,1])cable(c,basket.x,basket.y-11,basket.x+k*13,basket.y+2,rope,2);
  round(c,basket.x-14,basket.y-1,28,7,4,jade,rope);
  paintMeal(basket.x,basket.y-3);
 }
 c.restore();
}

export function drawCloudCrystalTable(c,X,Y,side,t,index){
 const half=side/2;
 c.save();
 // Suspended docks use hex-cut translucent stone, rope supports and stubby
 // brass stools in positions compatible with canonical two-person seating.
 for(const sign of [-1,1]){
  const sx=X+sign*side*.77;
  round(c,sx-9,Y-10,18,23,5,'#416876','#a5c6c6');
  round(c,sx-8,Y-16,16,12,4,'#6ba9b6','#f0d9a7');
  cable(c,sx,Y+12,sx,Y+19,'#e5ce93',2);
 }
 poly(c,[[X,Y-half-11],[X+half+6,Y-half*.52],[X+half+6,Y+half*.45],
    [X,Y+half+13],[X-half-6,Y+half*.45],[X-half-6,Y-half*.52]],
    '#3b6e81','#e8d9ad',3);
 poly(c,[[X,Y-half-6],[X+half,Y-half*.43],[X+half,Y+half*.40],
    [X,Y+half+6],[X-half,Y+half*.40],[X-half,Y-half*.43]],
    '#91d0d2','#f7f0cd',2);
 // A transparent crystal lattice and a moving specular glint are visibly
 // different from the old square wooden tables.
 c.globalAlpha=.52;poly(c,[[X,Y-half+1],[X+half*.71,Y],[X,Y+half*.76],[X-half*.7,Y]],
  '#d8fcf1','#b8e3de',1);
 c.globalAlpha=1;
 cable(c,X-half*.7,Y,X+half*.7,Y,'#4b899b',1.2);
 cable(c,X,Y-half*.55,X,Y+half*.55,'#4b899b',1.2);
 c.beginPath();c.arc(X,Y,3.3,0,Math.PI*2);
 c.fillStyle=index%2?'#ffdfa3':'#d5f6ee';c.fill();
 const shine=X+Math.sin(t*.85+index)*half*.27;
 c.beginPath();c.moveTo(shine-4,Y-half*.45);c.lineTo(shine,Y-half*.61);
 c.strokeStyle='#ffffff86';c.lineWidth=2;c.stroke();
 c.restore();
}
// A stacked bamboo steam basket, brass condenser and visible vent piping;
// no shared Hearth round-pot graphic is reused.
export function drawCloudSteamerStation(c,X,Y,rw,t,busy,level=1){
 c.save();
 round(c,X-rw/2,Y-25,rw,51,7,'#3d6475','#e4d5a8');
 round(c,X-rw*.43,Y-19,rw*.86,40,6,'#648d91','#a9d3c4');
 const radius=Math.min(19,rw*.34),a=Y-7;
 round(c,X-radius-3,a-17,2*radius+6,11,4,'#a47845','#ecd8a7');
 round(c,X-radius-1,a-8,2*radius+2,17,5,'#d8b27b','#77563b');
 for(let i=-2;i<=2;i++)cable(c,X+i*radius*.37,a-7,X+i*radius*.37,a+9,'#90663f',1.6);
 // Two visible tiers and distinct vent cap give this cookware silhouette.
 round(c,X-radius,a-19,radius*2,7,4,'#f0cf96','#96704d');
 c.beginPath();c.ellipse(X,a-20,radius*.82,5,0,0,Math.PI*2);
 c.fillStyle='#f5dfae';c.fill();
 round(c,X-3,a-26,6,7,2,'#accbc9','#517c87');
 round(c,X+radius-1,a-15,13,4,2,'#8bc7d0','#4c7a8a');
 if(level>1){round(c,X-radius-7,a-13,5,18,2,'#84d7d1','#e6e6b1');
  round(c,X+radius+10,a-18,5,16,2,'#84d7d1','#e6e6b1');}
 if(busy){
  for(let i=0;i<4;i++){
   const lift=(t*.65+i*.23)%1;
   c.beginPath();c.arc(X-11+i*7+Math.sin(t+i)*2,a-25-lift*19,
    2.2+lift*2.5,0,Math.PI*2);c.fillStyle=`rgba(229,251,244,${.70*(1-lift)})`;c.fill();
  }
 }
 c.restore();
}
