// ART35. The glaze fires beneath the combatants. The same enamel is used on
// the WebGL floor and by the flat renderer; no judgement is sampled from pixels.
const turn=Math.PI*2, sat=n=>Math.max(0,Math.min(1,n));
function seeds(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function oval(c,x,y,w,h,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,turn);c.fill();
}
function radial(c,x,y,r,...stops){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 for(const [where,tint] of stops)g.addColorStop(where,tint);
 return g;
}
function copper(c,x,w,colors){
 const g=c.createLinearGradient(x-w,0,x+w,0);
 colors.forEach((t,i)=>g.addColorStop(i/(colors.length-1),t));return g;
}
function ink(c,points,w,tint){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
 c.lineWidth=w;c.strokeStyle=tint;c.stroke();
}
function pearl(c,x,y,r,color,white){
 oval(c,x,y,r,r,radial(c,x,y,r,[0,white],[.15,white],[.35,color],[1,color+'00']));
}
// Kiln-glaze fracture. Split tips diminish towards the outer wall. Layer a
// pale, broken incandescent centre on top of the wider brushed colour.
function mend(c,rand,u,v,y,thickness,drift){
 let x=u;const p=[[x,y]];
 for(let n=1;n<=6;n++){
  const step=n/6;
  x=u+(v-u)*step;y+=drift*.16+(rand()-.5)*.163;
  p.push([x,y]);
 }
 for(const [w,tint] of [[.15,'#ff481c88'],[.06,'#ff902c'],[.022,'#fff99c']]){
  for(let i=1;i<p.length;i++)ink(c,[p[i-1],p[i]],w*thickness*(1.13-i*.11),tint);
 }
 const [sx,sy]=p[2];
 ink(c,[[sx,sy],[sx+.14,sy+.12],[sx+.31,sy+.15]],.017*thickness,'#ffad41');
}
function petal(c,x,y,a,w,h,tint){
 c.save();c.translate(x,y);c.rotate(a);
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(w*.22,h,w*.6,h*.8,w,0);
 c.bezierCurveTo(w*.61,-h*.54,w*.48,-h*.9,0,0);
 c.fillStyle=tint;c.fill();c.restore();
}
function fireSeal(c,at,r){
 const rand=seeds(737);
 c.save();c.translate(at.x,at.y);c.scale(r,r);
 oval(c,0,0,1.23,1.23,radial(c,0,0,1.23,[0,'#85272066'],[.6,'#bd2218a0'],[.813,'#ffa012ba'],[1,'#fe931400']));
 oval(c,0,0,1,1,radial(c,0,0,1,[0,'#ffed90'],[.23,'#ff7525'],[.5,'#df2b1be6'],[.72,'#84201cd7'],[.91,'#ba2814e8'],[.975,'#ff9e30'],[1,'#fffac0']));
 c.save();c.beginPath();c.arc(0,0,1,0,turn);c.clip();
 for(let n=0;n<13;n++){
  c.rotate(turn/13);
  mend(c,rand,.04,.76+rand()*.29,0,.75+rand()*.46,(rand()-.5)*.53);
 }
 for(let i=0;i<6;i++){
  c.rotate(turn/6);
  // The crest on the lid is echoed by six curved lotus petals in the glaze.
  c.save();c.rotate(.11);
  petal(c,.2,0,.16,.7,.22,'#952318');
  petal(c,.19,.01,.16,.655,.183,'#ff982f');
  petal(c,.21,.035,.13,.602,.137,'#bb2913');
  petal(c,.24,.069,-.022,.525,.077,'#ffdc66');
  c.restore();
  oval(c,.886,0,.043,.043,'#ffed85');
 }
 for(let k=0;k<92;k++){
  const a=turn*rand(),b=Math.sqrt(rand()),x=b*Math.sin(a),y=b*Math.cos(a);
  oval(c,x,y,.008+.018*rand(),.007+.013*rand(),k%2?'#ffd57b9b':'#fff4a38c');
 }
 c.restore();pearl(c,0,0,.39,'#ff9634','#ffffbc');
 c.restore();
}
function flue(c,rand,len,width){
 if(len<=0)return;
 c.save();c.beginPath();c.rect(0,-width,len,width*2);c.clip();
 const g=c.createLinearGradient(0,-width,0,width);
 for(const [p,t] of [[0,'#fff8b2'],[.04,'#ff8a1f'],[.17,'#af1a19ea'],[.36,'#dc3719fa'],[.53,'#902017'],[.7,'#d53817fa'],[.9,'#ba2912'],[.97,'#ff9f1f'],[1,'#fff79e']])g.addColorStop(p,t);
 c.fillStyle=g;c.fillRect(0,-width,len,width*2);
 const spine=[[0,0]];
 for(let i=.1;i<len+.2;i+=.16+rand()*.17){
  const y=width*(rand()-.5)*.33;
  spine.push([i,y]);
  for(const s of [-1,1]){
   const end=i+.082+rand()*.39;
   const b=width*(.7+rand()*.49);
   const split=[[i,y],[i+.052,s*b*.31],[end-.11,s*b*.68],[end,s*b]];
   ink(c,split,.078,'#f85e19bd');ink(c,split,.026,'#ffc43c');
  }
 }
 for(const [w,tint] of [[.31,'#fa4016a1'],[.184,'#ff8219d6'],[.085,'#ffda42'],[.032,'#fff8b4']])ink(c,spine,w,tint);
 for(let i=.12;i<len+.5;i+=.88){
  for(const s of [-1,1]){
   petal(c,i,width*.24*s,s*.47,.58,.134,'#fc5c19');
   petal(c,i,width*.24*s,s*.47,.53,.08,'#ffca48');
  }
 }
 c.restore();
}
function shelter(c,b,r){
 c.save();c.translate(b.x,b.y);c.scale(r,r);
 oval(c,0,0,1,1,radial(c,0,0,1,[0,'#234a5bcf'],[.48,'#0b877ac4'],[.72,'#26c8b5cd'],[.8,'#176e6ae6'],[.92,'#209e8b'],[.974,'#71ffe1'],[1,'#fffcd2']));
 // Painted foam curls inside the boundary. The pale crests run in the
 // direction of the stonework channels rather than a dashed line.
 for(let i=0;i<9;i++){
  c.rotate(turn/9);
  c.beginPath();c.moveTo(.944,-.23);c.bezierCurveTo(.92,.193,.68,.261,.757,.066);
  c.bezierCurveTo(.84,-.054,.712,.12,.624,.17);c.bezierCurveTo(.68,-.16,.913,-.105,.944,-.23);
  c.fillStyle='#88f9df';c.fill();
  petal(c,.904,-.163,2.3,.249,.039,'#ffffcd');
  petal(c,.828,-.161,2.76,.221,.063,'#5deed4');
  oval(c,.732,-.17,.023,.023,'#fff9d3');
  oval(c,.864,.115,.028,.032,'#fff9d3');
 }
 c.restore();
}
export function firePainting(c,f,a){
 c.save();c.lineCap=c.lineJoin='round';
 if(a.kind==='cross'){
  const {x,y}=a.aim;
  c.translate(x,y);
  const rnd=seeds(314);
  for(const d of [f.worldW-x,f.worldH-y,x,y]){
   flue(c,rnd,d,a.width);c.rotate(Math.PI*.5);
  }
  pearl(c,0,0,a.width*1.33,'#ff9a15','#fffca6');
 }else if(a.kind==='echo'){
  fireSeal(c,a.aim,a.radius);
 }else if(a.kind==='roar'){
  const {worldW:w,worldH:h}=f;
  const rand=seeds(817);
  c.save();
  c.beginPath();c.rect(0,0,w,h);
  for(const b of f.ruin.braziers)if(b.kind==='moon'){c.moveTo(b.x+a.radius,b.y);c.arc(b.x,b.y,a.radius,0,turn);}
  c.clip('evenodd');
  c.fillStyle=radial(c,a.origin.x,a.origin.y,Math.max(w,h)*.55,[0,'#fe8117aa'],[.29,'#d337237a'],[.61,'#cd201aa5'],[1,'#952114e0']);
  c.fillRect(0,0,w,h);
  c.translate(a.origin.x,a.origin.y);
  // Faults fan out from a common source. Each short fracture has a
  // parent; the floor reads as hot stone even far from the casting beast.
  for(let n=0;n<16;n++){
   c.rotate(turn/16);
   let y=.13;
   for(let x=.48;x<Math.max(w,h);x+=1.57){
    const y2=y+(rand()-.5)*.71,mid=x+.646+rand()*.381;
    const p=[[x,y],[x+.343,y+.15],[mid,y2-.17],[x+1.57,y2]];
    ink(c,p,.195,'#ee3e172f');ink(c,p,.111,'#ff701835');ink(c,p,.045,'#ff7720a5');
    ink(c,p,.017,'#ffda76b7');
    if(rand()>.23){
     c.save();c.translate(mid,y2-.17);c.rotate((rand()>.5?1:-1)*(.52+.47*rand()));
     mend(c,rand,0,.66+rand()*.8,0,.42,.041);c.restore();
    }
    y=y2;
   }
  }
  c.restore();
  for(const b of f.ruin.braziers)if(b.kind==='moon')shelter(c,b,a.radius);
 }
 c.restore();
}


// Consecutive echoes can overlap. Keep the fading impact separate from
// the new live mark, including after a save is reloaded in mid-swing.
export function ritualTimeline(e){
 if(!e||e.hp<=0)return [];
 const layers=[];
 const flash=e.kilnFlash;
 if(flash?.ttl>0)layers.push({attack:flash,impact:true,q:sat(1-flash.ttl/flash.duration)});
 if(e.kilnAttack&&e.warning>0)layers.push({attack:e.kilnAttack,impact:false,q:sat(1-e.warning/e.kilnAttack.windup)});
 return layers;
}
export function ritualWave(f){
 const r=f.ruin,w=r.wave;
 if(!w||!w.warning&&!w.ttl)return [];
 const impact=w.warning<=0;
 const q=impact?1-w.ttl/.5:1-w.warning/(w.windup||5);
 return [{attack:{kind:'roar',origin:r.valve,radius:w.radius},impact,q:sat(q)}];
}
function halo(s){
 const z=s.impact?s.q:0;
 return s.impact?(1-z*z)*.82:.76+.24*s.q;
}
const frac=x=>x-Math.floor(x);
// Deterministic columns follow the active seams. Fragment flight is a
// ballistic arc under gravity. These never advance simulation clocks.
export function ritualParticles(f,layer,t,reduced,emit){
 const {attack:a,q,impact}=layer;
 const {x,y}=a.kind==='roar'?a.origin:a.aim;
 const n=a.kind==='cross'?68:a.kind==='echo'?34:70;
 if(reduced)return;
 for(let i=0;i<n;i++){
  const k=frac((i+1)*.618034),v=frac((i+3)*.382967),u=frac((i+2)*.769347);
  const angle=i*2.39996;
  let px=x,py=y;
  if(a.kind==='cross'){
   const side=frac(i*.2167+t*.244);
   const gap=a.width*(k-.5)*1.33;
   if(i%2){px+=gap;py=f.worldH*side;}
   else{px=f.worldW*side;py+=gap;}
  }else if(a.kind==='echo'){
   const d=a.radius*(i%3?.9:.61);
   px+=d*Math.sin(angle);py+=d*Math.cos(angle);
  }else{
   const d=impact?1+q*5.4+v*1.35:.92+5.12*frac(u-t*.153);
   px+=d*Math.sin(angle);py+=d*Math.cos(angle);
   if(f.ruin.braziers.some(b=>b.kind==='moon'&&Math.hypot(b.x-px,b.y-py)<a.radius))continue;
  }
  const flight=impact?q:frac(t*(.58+v*.63)+v*11);
  const arc=Math.sin(Math.PI*flight);
  const reach=impact?(.42+.62*k):.13;
  const dx=reach*Math.cos(angle)*flight,dy=reach*Math.sin(angle)*flight;
  if(i%3===1||impact){
   const h=.073+arc*(impact?.92+.77*v:.45+.42*q);
   emit('spark',px+dx,h,py+dy,.021+.03*arc,(.042+.1*k)*arc,angle,i%3);
  }
  if(!impact&&i%3===2)continue;
  const w=(.098+.057*k)*(impact?1.4:.76);
  const height=impact?.05+arc*(.32+.95*frac(i*.2361)):(.17+.13*arc+.39*q)*(.51+.49*u);
  emit('flame',px,.064,py,w,height,angle,0);
 }
}
// A ribbon of cool droplets carries the moon's water into the hot plates.
// Once the sun catches, a single pulse from the opposite stove breaks them.
export function ritualCurrent(f,e,t,reduced,emit){
 if(reduced||!e||e.hp<=0||(!e.kilnExposed&&!(e.kilnBreak>0)))return;
 const sun=e.kilnBreak>0;
 const stove=f.ruin.braziers.find(b=>b.kind===(sun?'sun':'moon'));
 if(!stove)return;
 const pulse=sun?(1-sat(e.kilnBreak/1.4))*3.7:0;
 for(let i=0;i<31;i++){
  const u=sun?pulse-i*.024:frac(t*.672+i*.0323);
  if(u<0||u>1)continue;
  const p=1-u,h=Math.sin(Math.PI*u);
  const a=u*8-t*3.3+i%2*Math.PI;
  const x=p*stove.x+u*e.x;
  const y=p*stove.y+u*e.y+Math.cos(a)*.17*h;
  const radius=sun?.015+.143*(1-i/31):(.047+.026*Math.cos(i*4.31))*(.5+h*.46);
  emit(x,.72+.853*h+.123*Math.sin(a)*h,y,radius,
   sun?(i%3?'#fff394':'#ff961e'):(i%3?'#7dfaf6':'#e1ffea'));
 }
}
// The same little sprout that crowns the lid flies home to the open hearth.
// Sample from the death clock so a resume cannot replay the whole departure.
export function homeward(f,e,reduced,emit){
 if(reduced||e?.hp!==0||!(e.deathFx>0)||!f.ruin.gate?.open)return;
 const gate=f.ruin.gate,q=1-sat(e.deathFx/1.8);
 for(let i=26;i>=0;i--){
  const u=sat((q-.07-i*.008)/.705);
  if(u<=0||u>=1)continue;
  const k=u*u*(3-2*u),arch=Math.sin(k*Math.PI);
  const a=u*turn*1.73+i*.536;
  const x=e.x+(gate.x-e.x)*k+.83*arch;
  const y=e.y+(gate.y-e.y)*k+.24*k;
  const h=1.69-.81*k+.65*arch;
  const r=sat(u*7)*sat((1-u)*6);
  if(i===0)emit(x,h,y,r,'#ffdb63',true);
  else{
   const d=i*.009;
   emit(x+d*Math.cos(a),h+d*Math.sin(a),y,r*(.118-.004*i),i%3?'#fff9a9':'#6af2d8',false);
  }
 }
}
export function castPoint(a,q,delay=0){
 const u=sat((q-.12)/.88),p=sat(u*u-delay),k=1-p;
 return [a.origin.x*k+a.aim.x*p,k*1.56+4*p*k*1.2+.191,a.origin.y*k+a.aim.y*p];
}
const firedPaint=new WeakMap();
function makeSeal(f,a){
 const c=document.createElement('canvas');
 c.width=Math.round(f.worldW*54);c.height=Math.round(f.worldH*54);
 const g=c.getContext('2d');g.scale(54,54);firePainting(g,f,a);
 return c;
}
export function drawFireScript(c,f,project,reduced,three){
 if(three||!f.ruin||f.ruin.room<2)return;
 const e=f.enemies.find(x=>x.ruinBoss);
 const t=reduced?0:f.elapsed;
 c.save();
 ritualCurrent(f,e,t,reduced,(x,h,y,r,color)=>pearl(c,x,y-h,r*2.4,color,'#ffffdd'));
 homeward(f,e,reduced,(x,h,y,r,color,seed)=>{
  pearl(c,x,y-h,r*(seed?.49:1.87),color,'#ffffcf');
  if(seed)for(const s of [-1,1]){
   petal(c,x,y-h-r*.116,-1.57+s*.82,r*.24,r*.104,'#73edd3');
  }
 });
 c.restore();
 for(const layer of f.ruin.room===2?ritualWave(f):ritualTimeline(e)){
  const {attack:a,impact,q}=layer;
  const key=f.ruin.room===2?f.ruin.wave:a;
  if(!firedPaint.has(key))firedPaint.set(key,makeSeal(f,a));
  c.save();c.globalAlpha=halo(layer);
  c.drawImage(firedPaint.get(key),0,0,f.worldW,f.worldH);
  c.lineCap='round';
  ritualParticles(f,layer,t,reduced,(kind,x,h,y,w,H,angle,idx)=>{
   if(kind==='flame'){
    c.save();c.translate(x,y-h);
    c.beginPath();c.moveTo(-w,0);c.bezierCurveTo(-w,H*-.52,0,-H*.35,w*Math.cos(angle),-H);
    c.quadraticCurveTo(2*w,0,0,0);
    c.fillStyle='#ffce4b';c.fill();
    oval(c,0,-.044,w*.52,H*.32,'#fff8aa');c.restore();
   }else{
    petal(c,x,y-h,-Math.PI*.5,H,w,idx?'#fffaa8':'#ffa337');
   }
  });
  if(a.kind==='echo'&&!impact&&!reduced&&q>.18){
   for(let i=9;i>=0;i--){
    const [x,h,y]=castPoint(a,q,i*.031);
    pearl(c,x,y-h,(10-i)*.035,'#ffab21','#ffef8c');
   }
  }
  if(a.kind==='roar')for(const b of f.ruin.braziers)if(b.kind==='moon'){
   const r=a.radius;
   const glow=radial(c,b.x,b.y-.22,r,[0,'#b4ffec00'],[.72,'#47e6f049'],[.966,'#daffeed8'],[1,'#4aa89200']);
   oval(c,b.x,b.y-.22,r,r,glow);
   for(let i=0;i<9;i++){
    const u=i*turn/9+t*1.54;
    const x=b.x+Math.cos(u)*r*.88,y=b.y+Math.sin(u)*r*.88;
    petal(c,x,y,u+1.97,.33,.066,'#e1fff2');
   }
  }
  c.restore();
 }
}
function kettle(c,y,w,d,color){
 oval(c,0,y,w,d,'#52221b');
 oval(c,0,y-.043,w*.97,d*.91,copper(c,0,w,['#b7572b','#ffe18e','#fda746','#bf622d','#ffc26b','#85402a']));
 oval(c,0,y-.093,w*.876,d*.812,color);
}
function lantern(c,s){
 // Scalloped curl of heat: tip leans away from the hot centre.
 for(const [r,color] of [[1,'#e64d1d'],[.76,'#ff9f20'],[.5,'#ffed82'],[.28,'#ffffd8']]){
  c.save();c.scale(r*s,r*s);
  c.beginPath();c.moveTo(-.182,-.03);c.bezierCurveTo(-.312,-.213,-.033,-.342,-.112,-.539);
  c.quadraticCurveTo(.092,-.44,.097,-.216);c.lineTo(.213,-.312);
  c.quadraticCurveTo(.327,.067,.071,.047);c.closePath();c.fillStyle=color;c.fill();c.restore();
 }
}
export function offeringPose(e,reduced){
 const q=reduced?1:1-sat((e.deathFx||0)/1.8);
 const a=sat((q-.19)/.532),reach=a*a*(3-2*a),appear=sat((q-.132)/.139);
 const paw=reach*(1-.656*sat((q-.748)/.229));
 return {reach,appear,paw};
}
function kilnArmor(c,e,still,cooled){
 const k=e.kilnBreak?sat((1-e.kilnBreak/1.4)/.66):0;
 if(!(e.kilnShell||e.kilnBreak>0&&k<1&&!still))return;
 for(const s of [-1,1]){
  c.save();c.scale(s,1);c.translate(k*1.24,-.44*Math.sin(k*Math.PI));
  c.rotate(-k*1.42);c.scale(1-k*k,1-k*k);
  for(let i=-1;i<2;i++){
   c.save();c.translate(.874-i*i*.068,-.42+.34*i);c.rotate(i*.36);
   oval(c,0,0,.253,.32,'#74341e');
   oval(c,.024,-.04,.218,.282,radial(c,.035,-.11,.283,
    [0,cooled?'#86fcdb':'#ffcc65'],[.54,cooled?'#338e90':'#e05721'],[1,cooled?'#162e47':'#722216']));
   ink(c,[[.02,-.28],[.14,-.102],[.026,-.02],[.137,.133],[.08,.264]],.042,cooled?'#a0fffd':'#fff398');
   oval(c,.098,-.053,.061,.092,'#e59034');oval(c,.094,-.076,.043,.049,'#fff2aa');
   c.restore();
  }
  c.restore();
 }
}
export function drawHearthBeast2D(c,e,t,station=false){
 const {attack:a,impact=false,q=0}=ritualTimeline(e).at(-1)||{};
 const shelter=a?.kind==='roar',strike=a?.kind==='echo',cross=a?.kind==='cross';
 const cooled=e.kilnExposed;
 const heat=e.kilnPhase===2&&!cooled&&!e.stagger?.open&&e.hp>0;
 const fallen=e.hp<=0;
 const awake=e.kilnAwake||!!a;
 const still=!t;
 const lift=(impact?1-q:q)*(still?.36:1);
 const low=fallen||e.stagger?.open;
 const glaze=cooled?'#36858f':heat?'#d7683b':'#3b8a7e',high=heat?'#ffa954':'#a2ddd1';
 c.save();c.translate(e.x,e.y);
 oval(c,0,.013,1.05,.574,radial(c,0,0,1.05,[0,'#160f1acf'],[.67,'#250e1977'],[1,'#22211700']));
 c.lineJoin=c.lineCap='round';
 const gift=fallen&&!station?offeringPose(e,still):null;
 if(fallen)c.scale(.934,.786);
 const foot=(s,y)=>{
  c.save();c.translate(s*.636,y);
  if(gift&&y>0&&s<0)c.translate(-.221*gift.paw,.41*gift.paw);
  const toe=radial(c,-.106,-.122,.364,[0,high],[.53,glaze],[1,'#24383c']);
  oval(c,0,-.04,.26,.25,'#432326');oval(c,0,-.078,.25,.232,toe);
  for(const k of [-1,0,1]){oval(c,k*.113,.07-.027*k*k,.065,.064,'#c6844b');oval(c,k*.113,.06-.027*k*k,.045,.049,'#ffe2a0');}
  c.restore();
 };
 for(const s of [-1,1])foot(s,-.42);
 const bob=low?.114:impact?.096*lift:-lift*.161+.038*Math.sin(t*2.84);
 c.save();c.translate(0,bob);
 oval(c,0,-.392,.864,.74,'#202c32');
 oval(c,0,-.458,.844,.714,radial(c,-.16,-.85,1.11,[0,high],[.57,glaze],[1,'#18262f']));
 kilnArmor(c,e,still,cooled||e.kilnBreak>0);
 if(awake&&!low){
  for(const s of [-1,1]){
   c.save();c.scale(s,1);c.translate(.64,-.934);c.rotate(.39+lift*(cross?1.036:.23));
   const tin=copper(c,0,.164,['#904621','#fbd265','#482b22','#b85a25']);
   c.fillStyle=tin;c.fillRect(-.165,-.32,.33,.345);
   kettle(c,-.286,.218,.114,cooled?'#64d3ce':'#7c2e21');
   c.translate(0,-.34);if(lift>.12)lantern(c,.36+.54*lift);
   c.restore();
  }
 }
 kettle(c,-.818,.773,.293,heat?'#ffb027':'#803b21');
 c.save();c.translate(0,-.808);if(awake&&!low&&!cooled)lantern(c,.5+lift*.8);c.restore();
 c.save();c.translate(.037*Math.sin(3*t),-1.079-lift*(shelter?.588:.285));
 c.rotate(.09*Math.sin(t*8)*lift);
 kettle(c,0,.714,.255,glaze);
 for(let i=0;i<10;i++){
  const a=i*turn/10;
  petal(c,.15*Math.cos(a),-.143+.05*Math.sin(a),Math.atan2(Math.sin(a)*.25,Math.cos(a)),.349*Math.hypot(Math.cos(a),.27*Math.sin(a)),.044,'#f5c765');
 }
 oval(c,0,-.23,.155,.113,'#7e3320');oval(c,0,-.262,.143,.106,'#ffd077');
 for(const d of [-.55,.5])petal(c,0,-.3,d-1.57,.26,.104,'#b9c448');
 c.restore();
 for(const s of [-1,1]){
  c.save();c.scale(s,1);c.translate(.595,-.603);c.rotate(lift*(cross?-.74:.14));
  const points=[];
  for(let j=0;j<=28;j++){
   const k=j/28,r=.34-.177*k;points.push([.273-r*Math.cos(k*turn*.92-.25),-.062-r*Math.sin(k*turn*.92-.25)]);
  }
  for(const [w,tint] of [[.255,'#632219'],[.21,'#ce732a'],[.105,'#ffcb6d'],[.046,'#fff5aa']])ink(c,points,w,tint);
  c.restore();
 }
 oval(c,0,-.216,.719,.537,glaze);oval(c,0,-.18,.642,.46,'#49271e');
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  oval(c,.476,-.045,.16,.15,'#ffe0a0');oval(c,.504,-.015,.066,.074,'#ba682d');
  oval(c,.294,-.22,.134,.123,'#2b1817');
  if(low||!awake)ink(c,[[.205,-.208],[.295,-.158],[.406,-.215]],.046,'#ffc660');
  else{
   oval(c,.295,-.212,.091,.095,'#ffcc3d');oval(c,.301,-.21,.042,.062,'#33211d');
   oval(c,.273,-.235,.024,.026,'#ffffbc');
  }
  ink(c,[[.11,-.325],[.326,-.457],[.51,-.396]],.092,'#c5722c');
  ink(c,[[.11,-.345],[.326,-.477],[.51,-.416]],.065,'#ffd27d');
  petal(c,.17,-.011,1.8,.137,.071,'#fff5c9');
  c.restore();
 }
 oval(c,0,-.172,.151,.096,'#151625');oval(c,-.04,-.208,.049,.016,'#efae68');
 c.translate(0,.148);if(awake&&!low&&!cooled)lantern(c,.42+lift*.214);c.restore();
 for(const s of [-1,1])foot(s,.412-(strike&&!impact?.291*lift:0));
 if(gift?.appear){
  c.save();c.translate(-.651-.36*gift.reach,.952+.655*gift.reach);c.scale(gift.appear,gift.appear);
  oval(c,0,.101,.502,.251,'#2c202966');
  oval(c,0,.056,.42,.328,'#357d81');
  kettle(c,0,.439,.314,'#fff2ce');
  oval(c,0,-.079,.348,.214,radial(c,.063,-.05,.29,[0,'#fffcea'],[.56,'#fde4bb'],[1,'#e9c08c']));
  petal(c,-.085,-.03,-.77,.21,.086,'#569e8a');c.restore();
 }
 c.restore();
}
