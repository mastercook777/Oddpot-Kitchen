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
export function harborHomeCast(s,cast,t,reduced){
 const scene=s.cloudProgress.scene,npc=scene?.npc;
 const lastBoat=scene?.id==='return';
 // The night shift gets the platform to itself. Guests attend as friends,
 // independently of who is hired for tomorrow's service.
 if(lastBoat||scene?.id==='supper'){
  const marks=[
   ['helper',.243,.813,.953],['helper2',.326,.798,.717],['chef',.432,.793,.541],
   ['waiter',.507,.755,0],[lastBoat?'waiter2':'pilot',.589,.793,-.582],
   ['grain',.705,.803,-.654],['judge',.813,.834,-1.112],
   lastBoat?['pilot',.382,1.008,1.127]:['waiter2',.184,.89,1.39]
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
   visitors.push({...actor,x:talking?.429:cleanup?.5:.586,y:talking?.543:cleanup?.504:.323,walk:false,working:false,
    activity:talking?'chat':'inspect',activityTime:animate,yaw:talking?.93:0});
  }else{
   const cooking=kind==='helper'||kind==='helper2';
   const slot=s.crew?.[kind]?.station??(kind==='helper2'?2:0);
   const marks=[.177,.823,.425];
   const x=cooking?(cleanup?(kind==='helper'?.337:.663):marks[slot]||marks[0]):kind==='waiter'?.155:.84;
   visitors.push({...actor,kind:'cloud_'+kind,x,y:cooking&&!cleanup?.331:.473,walk:false,working:false,
    activity:cooking?(cleanup?'chat':'prep'):'wipe',activityTime:animate,yaw:cooking?(x<.5?.61:-.61):Math.PI});
  }
 }
 if(talking)visitors.push({kind:'cloud_'+npc,id:'harbor-'+npc,x:.571,y:.536,walk:false,
  yaw:-.93,direction:'left',level:s.crew?.[npc]?.level||1,
  activity:npc==='judge'?'inspect':'greet',activityTime:reduced?0:t});
 return visitors;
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
