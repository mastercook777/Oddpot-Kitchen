// The paving is painted once per room. WebGL uses the same art as its
// shadow receiver. Every position here is in simulation coordinates.
const tau=2*Math.PI;
const clamp=q=>Math.min(1,Math.max(0,q));
const ink='#1a3d3b',gold='#ffd27a',milk='#fff7c4',brick='#97472a';
const ellipse=(c,x,y,w,h,color)=>{
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill();
};
function shade(c,x,y,r,from,to){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,from);g.addColorStop(1,to);return g;
}
function ring(c,x,y,r,color,width,a=0,b=tau){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,a,b);c.stroke();
}
function stroke(c,pts,color,width,close=false){
 c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
 if(close)c.closePath();c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
export function fluePath(stove,gate){
 const {x,y}=stove,s=Math.sign(x-gate.x);
 return [[x,y],[x,y-1.62],[x-.71*s,y-2.33],[x-.71*s,gate.y+1.49],[x-1.03*s,gate.y+1.17],[gate.x+s*1.65,gate.y+1.17],
  [gate.x+s*.95,gate.y+.47],[gate.x+s*.95,gate.y-.28],[gate.x,gate.y-.28]];
}
function medallion(c,x,y,r,petals,room){
 c.save();c.translate(x,y);c.scale(r,r);c.globalAlpha=.53;
 const dark='#214f47',light=room===2?'#9cd7c2':'#e4bd76';
 ellipse(c,0,0,1,1,'#173c3930');
 for(const [radius,width,color] of [[1,.042,dark],[1,.016,light],[.955,.012,dark],[.895,.01,light],[.34,.025,dark],[.33,.009,light]])ring(c,0,0,radius,color,width);
 for(let i=0;i<petals;i++){
  c.rotate(tau/petals);
  const w=1.15/petals;
  c.beginPath();c.moveTo(0,-.39);c.quadraticCurveTo(-w*1.7,-.56,0,-.845);
  c.quadraticCurveTo(w*1.7,-.56,0,-.39);c.fillStyle=i%2?'#234a404f':'#f6d68936';c.fill();
  c.lineWidth=.012;c.strokeStyle=dark;c.stroke();
  stroke(c,[[0,-.58],[0,-.835]],light,.012);
  ellipse(c,0,-.928,.015,.015,light);
 }
 // A broth bowl and steam worked into the ceramic centre.
 c.fillStyle=dark;c.beginPath();c.arc(0,.03,.19,0,Math.PI);c.fill();
 for(let j=-1;j<=1;j++){
  c.beginPath();c.moveTo(.085*j,0);c.bezierCurveTo(.085*j-.062,-.083,.085*j+.052,-.09,.085*j,-.18+.05*Math.abs(j));
  c.lineWidth=.022;c.strokeStyle=light;c.stroke();
 }
 c.restore();
}
// The first frame can land on Canvas while Three.js is still loading.
// Reuse that same 792 × 936 canvas for its texture instead of baking twice.
const pavingCache=new WeakMap();
export function paintCourtPaving(f){
 const cached=pavingCache.get(f.ruin);
 if(cached)return cached;
 const {room,braziers,gate}=f.ruin,W=f.worldW,H=f.worldH;
 const canvas=document.createElement('canvas');canvas.width=W*72;canvas.height=H*72;
 // Match the workshop LCG here because the standalone 2D build excludes
 // Three.js and its artisan helpers. Never consume the gameplay RNG.
 let seed=6600+room;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const c=canvas.getContext('2d');
 if(f.ruin.version===35){
  c.scale(72,72);stagePaving(c,f,rand);pavingCache.set(f.ruin,canvas);return canvas;
 }
 c.scale(72,72);c.fillStyle=room===2?'#2b514f':'#394d40';c.fillRect(0,0,W,H);
 const tones=room===1?['#8d9978','#92a686','#91aa8f','#87a18a']:room===2?
  ['#4e7c83','#56848b','#628890','#578188']:['#3e615f','#475f5c','#3e5852','#435659'];
 // Rounded stone edges with a sunlit lip, chips and hairline cracks.
 for(let y=0;y<H;y++)for(let x=0;x<=W;x++){
  const X=x+(y%2?-.2:0),r=.048+.07*rand();
  c.save();c.translate(X,y);
  c.fillStyle=tones[Math.floor(rand()*tones.length)];c.beginPath();c.roundRect(.01,.01,.98,.98,r);c.fill();c.clip();
  const face=c.createLinearGradient(.4,0,.6,1);
  for(const [p,color] of [[0,'#fff5cd88'],[.036,'#f4fbd637'],[.42,'#fff6d900'],[.94,'#193e3c16'],[.964,'#192d303d'],[1,'#21333677']])face.addColorStop(p,color);
  c.fillStyle=face;c.fillRect(0,0,1,1);
  for(let j=0;j<8;j++)ellipse(c,rand(),rand(),.02+.10*rand(),.012+.04*rand(),j%2?'#feffd219':'#234c4916');
  if(rand()>.8){
   const v=rand()*.6+.2;
   stroke(c,[[v,.01],[v+.1,.17],[v+.055,.215],[v+.18,.4]],'#28483955',.018);
   stroke(c,[[v+.11,.17],[v+.22,.17],[v+.29,.24]],'#425c4d45',.012);
  }
  c.restore();
 }
 // Age the perimeter, leaving the central fighting space clear.
 c.fillStyle=shade(c,W/2,H/2,7.16,'#fff7c400','#12352f93');c.fillRect(0,0,W,H);
 const leafTone=room===1?'#617c3d':room===2?'#3c827b':'#916037';
 // Mottled tree shadows, fallen leaves and clusters of lichen collect in the
 // seams along the parapet. These never use the hues of combat warnings.
 for(let i=0;i<80;i++){
  const x=rand()*W,y=rand()*H;
  if(x>2.13&&x<W-2.13&&y>3.14&&y<H-2.14)continue;
  const r=rand()*.85+.48;
  ellipse(c,x,y,r,r,shade(c,x,y,r,'#11263149','#11263100'));
 }
 for(let i=0;i<300;i++){
  const x=rand()*W,y=rand()*H;
  if(x>1.8&&x<W-1.8&&y>2.85&&y<H-2.32)continue;
  c.save();c.translate(x,y);c.rotate(rand()*tau);
  c.globalAlpha=.6;
  ellipse(c,0,0,.086,.04,i%5===0?'#ebc06e':leafTone);
  stroke(c,[[-.074,0],[.12,0]],'#f9dc8f88',.013);c.restore();
 }
 if(room===2){
  for(const y of [4.5,8.6])medallion(c,W/2,y,1.76,8,room);
 }else medallion(c,W/2,room===1?6.56:6.25,room===1?2.06:2.82,room===1?10:16,room);
 c.lineJoin=c.lineCap='round';
 for(const b of braziers){
  const pts=fluePath(b,gate);
  for(const [col,w] of [['#132d31a6',.18],['#af7545',.135],['#ebbb72',.10],['#453c2f',.07]])stroke(c,pts,col,w);
  for(const [x,y] of pts.slice(1,-1)){
   ellipse(c,x,y,.13,.13,'#614830');ellipse(c,x,y,.098,.098,'#b98e57');ellipse(c,x,y,.061,.061,'#684729');
  }
  ellipse(c,b.x,b.y,.87,.87,shade(c,b.x,b.y,.88,'#122723cd','#182f2900'));
  ring(c,b.x,b.y,.79,'#243d36',.074);ring(c,b.x,b.y,.79,'#dcb270',.034);
 }
 for(let i=0;i<560;i++){
  const side=i%4,depth=rand()**2*1.12;
  const x=side<2?(side?W-depth:depth):rand()*W;
  const y=side<2?rand()*H:side===2?depth:H-depth;
  ellipse(c,x,y,.03+rand()*.18,.019+rand()*.11,[leafTone,'#233f3587','#98ac536d','#4a7e4a89'][i%7%4]);
 }
 for(const o of f.obstacles||[]){
  const x=o.x+.55,y=o.y+.58;
  ellipse(c,x,y,.75,.64,shade(c,x,y,.75,'#172d29e2','#17353600'));
 }
 ellipse(c,gate.x,gate.y-.37,2.35,1.18,shade(c,gate.x,gate.y-.37,2.35,'#203027c4','#172b2600'));
 pavingCache.set(f.ruin,canvas);
 return canvas;
}

// UI and camera share this one projected warning outline. A locked attack
// keeps its true aim even as the chef moves. Cross arms are one union polygon,
// so their intersection never falsely suggests a second hit.
export function kilnSignal(e){
 const hit=e.kilnFlash?.ttl>0?e.kilnFlash:null;
 const atk=e.warning>0&&e.kilnAttack?e.kilnAttack:hit;
 if(!atk||e.hp<=0)return null;
 const impact=atk===hit;
 return {atk,impact,q:clamp(impact?1-hit.ttl/hit.duration:1-e.warning/atk.windup)};
}
export function drawKilnWarnings(c,f,project,reduced){
 const boss=f.enemies?.find(e=>e.ruinBoss),signal=boss&&kilnSignal(boss);
 if(!signal)return;
 // A second echo can wind up on the same tick that the first one lands.
 if(!signal.impact&&boss.kilnFlash?.ttl>0&&boss.kilnFlash.kind==='echo'){
  const atk=boss.kilnFlash;
  paintSignal(c,f,project,reduced,{atk,impact:true,q:clamp(1-atk.ttl/atk.duration)});
 }
 paintSignal(c,f,project,reduced,signal);
}
function paintSignal(c,f,project,reduced,signal){
 const {atk,impact,q}=signal,{aim,width:w,radius:r,kind}=atk;
 const {worldW:W,worldH:H}=f;
 function pt(x,y){const p=project(x,y);c.lineTo(p.x,p.y);}
 function disc(p,R){
  const a=project(p.x+R,p.y);c.moveTo(a.x,a.y);
  for(let i=1;i<=56;i++)pt(p.x+R*Math.cos(tau*i/56),p.y+R*Math.sin(tau*i/56));
  c.closePath();
 }
 function cross(s){
  const {x,y}=aim;
  for(const [u,v] of [[x-s,0],[x+s,0],[x+s,y-s],[W,y-s],[W,y+s],[x+s,y+s],[x+s,H],[x-s,H],[x-s,y+s],[0,y+s],[0,y-s],[x-s,y-s]])pt(u,v);
  c.closePath();
 }
 const roar=kind==='roar';
 c.save();c.lineJoin=c.lineCap='round';c.globalAlpha=impact?1-q:1;
 c.beginPath();
 if(roar){
  pt(0,0);pt(W,0);pt(W,H);pt(0,H);c.closePath();
  for(const b of f.ruin.braziers)disc(b,r);
 }else if(kind==='cross')cross(w);
 else disc(aim,r);
 c.fillStyle=impact?'#ffb33c66':roar?'#c531302c':'#fe3d2756';c.fill('evenodd');
 // Only the safe circles get an emerald outline, never the edge of the map.
 if(roar){c.beginPath();for(const b of f.ruin.braziers)disc(b,r);}
 c.strokeStyle=roar?'#075f57':'#ba3427';c.lineWidth=.088;c.stroke();
 c.strokeStyle=roar?'#86ffdb':impact?milk:'#ffd38b';c.lineWidth=.042;c.stroke();
 if(roar)for(const b of f.ruin.braziers){
  c.beginPath();disc(b,r);c.fillStyle='#00e3b73a';c.fill();
  c.beginPath();disc(b,r-.12);c.setLineDash([.12,.1]);c.strokeStyle='#ebffcc';c.lineWidth=.05;c.stroke();c.setLineDash([]);
 }
 else{
  if(!reduced){
   c.beginPath();
   if(kind==='cross')cross(w*(impact?q:1-q));else disc(aim,r*(impact?q:1-q));
   c.strokeStyle=impact?'#fff8ad':'#ffe294aa';c.lineWidth=impact?.19:.032;c.stroke();
  }
  if(impact){
   // Ink-brush sparks break up the ring on contact.
   const {x,y}=aim;
   c.beginPath();
   const n=kind==='cross'?32:16;
   for(let i=0;i<n;i++){
    const a=i/n*tau,d=kind==='cross'?i%2?W*i/n-x:H*i/n-y:r*.73,dx=kind==='cross'?i%2?1:0:Math.cos(a),dy=kind==='cross'?i%2?0:1:Math.sin(a);
    const u=x+d*dx,v=y+d*dy-(reduced?0:q*.29);
    const p=project(u,v);c.moveTo(p.x,p.y);pt(u+.12*Math.sin(i*5),v-.09-.13*(i%3));
   }
   c.strokeStyle=milk;c.lineWidth=.052;c.stroke();
  }
 }
 c.restore();
}

function flame(c,x,y,scale,moon=false){
 c.save();c.translate(x,y);c.scale(scale,scale);
 ellipse(c,0,-.14,.58,.58,shade(c,0,-.14,.58,moon?'#63eaffd0':'#ffe570d0','#f8871400'));
 for(const [s,col] of [[1,moon?'#2bcef2':'#ff7a19'],[.7,moon?'#93ebff':gold],[.42,milk]]){
  c.save();c.scale(s,s);c.beginPath();c.moveTo(-.21,-.06);
  c.bezierCurveTo(-.31,-.34,.04,-.4,-.08,-.67);c.quadraticCurveTo(.24,-.44,.14,-.24);
  c.quadraticCurveTo(.24,-.28,.25,-.36);c.bezierCurveTo(.4,.09,-.04,.23,-.21,-.06);
  c.fillStyle=col;c.fill();c.restore();
 }
 c.restore();
}
function crock(c,x,y,scale,hue){
 c.save();c.translate(x,y);c.scale(scale,scale);
 ellipse(c,.04,.03,.49,.26,'#10292e87');
 const clay=shade(c,-.18,-.32,.56,hue,'#30453f');
 ellipse(c,0,-.24,.438,.36,clay);ellipse(c,0,-.43,.49,.26,'#773921');
 ellipse(c,0,-.47,.482,.25,'#df9748');ellipse(c,0,-.485,.375,.177,'#442723');
 ellipse(c,0,-.415,.26,.082,'#8f562d');c.restore();
}
function paintStove(c,b,t,ritual=false){
 const sun=b.kind==='sun',color=sun?gold:'#8de8ff',active=b.active&&!b.lit;
 const x=b.x,y=b.y;
 c.save();c.translate(x,y);
 if(active){
  ellipse(c,0,0,1,1,shade(c,0,0,1,sun?'#ffa732b8':'#59f1ede8','#ffe49200'));
  ring(c,0,0,ritual&&sun?1.5:.79+.03*Math.sin(4*t),color,.055);
 }
 crock(c,0,.01,1.1,sun?'#e59e47':'#5ac2c4');
 if(b.lit)flame(c,0,-.48,.93+.05*Math.sin(5*t),!sun);
 else{
  const v=active?.086*Math.sin(t*3):.15;c.translate(0,-.78+v);
  ellipse(c,0,0,.255,.255,'#1d393d');ring(c,0,0,.245,color,.03);
  if(sun){
   ellipse(c,0,0,.105,.105,color);
   for(let i=0;i<8;i++){c.rotate(tau/8);stroke(c,[[0,-.145],[0,-.184]],color,.036);}
  }else{
   ellipse(c,0,0,.157,.157,color);ellipse(c,.07,-.062,.136,.136,'#1d393d');
  }
 }
 c.restore();
}
export function drawCourt2D(c,f,t){
 if(f.ruin.version===35)return drawStage2D(c,f,t);
 const {braziers,gate,room}=f.ruin;
 const cached=paintCourtPaving(f);
 c.save();c.fillStyle='#244741';c.fillRect(-8,-8,f.worldW+16,f.worldH+16);
 c.drawImage(cached,0,0,f.worldW,f.worldH);c.lineCap=c.lineJoin='round';
 for(const b of braziers)if(b.lit)stroke(c,fluePath(b,gate),b.kind==='sun'?gold:'#99fff7',.06);
 for(const o of f.obstacles||[]){
  if(room===2&&o.x===5){
   const x=o.x+.5,y=o.y+.64;
   ellipse(c,x,y,.49,.29,'#143b3b94');
   for(const s of [-1,1,0]){
    const px=x+s*.284,h=s===0?.65:.43;
    const bronze=c.createLinearGradient(px-.156,y,px+.156,y);
    bronze.addColorStop(0,brick);bronze.addColorStop(.46,'#e39744');bronze.addColorStop(1,'#683521');
    c.fillStyle=bronze;c.fillRect(px-.152,y-h,.304,h);
    ellipse(c,px,y-h,.166,.116,gold);ellipse(c,px,y-h,.115,.071,'#42271d');
   }
   continue;
  }
  crock(c,o.x+.5,o.y+.64,.94,room===1?'#97ab7e':'#7ca3a7');
  for(let i=0;i<4;i++)ellipse(c,o.x+.35+i*.11,o.y+.08+Math.sin(i*2)*.12,.106,.082,i%2?'#517740':'#89a947');
 }
 c.save();c.translate(gate.x,gate.y-.27);
 const halo=shade(c,0,-.55,1.24,gate.open?'#ffe88f':'#1f3030',gate.open?'#50b7ac':'#315454');
 c.fillStyle=halo;c.beginPath();c.roundRect(-.96,-1.81,1.92,1.98,[.96,.96,0,0]);c.fill();
 for(const [col,w] of [[ink,.49],['#80988a',.41],['#395954',.31],['#b27f45',.076]]){
  c.beginPath();c.moveTo(-.97,0);c.arc(0,-.83,.97,Math.PI,tau);c.lineTo(.97,0);c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
 for(let i=0;i<7;i++){
  c.save();c.translate(0,-.83);c.rotate((i-3)*.46);
  stroke(c,[[0,-1.145],[0,-.79]],ink,.04);
  ellipse(c,.01,-.933,.067,.067,gold);c.restore();
 }
 for(const s of [-1,1]){
  stroke(c,[[s*1.5,.06],[s*1.18,-.7],[s*1.24,-1.16],[s*.62,-1.84]],'#6a4f32',.11);
  for(let i=0;i<6;i++)ellipse(c,s*(.47+.15*i),-1.91+.12*i,.175,.108,i%2?'#819348':'#497349');
  crock(c,s*1.02,.08,.65,'#77a690');
  if(gate.open)flame(c,s*1.02,-.27,.8);
 }
 if(gate.open){
  const y=-.43+.06*Math.sin(t*3);
  for(const d of [0,.26])stroke(c,[[-.32,y-d],[0,y-d-.26],[.32,y-d]],milk,.074);
 }else{
  ellipse(c,0,-.84,.36,.36,ink);ring(c,0,-.84,.33,gold,.04);
  for(const s of [-1,1])ellipse(c,s*.136,-.84,.096,.096,braziers.find(b=>b.kind===(s<0?'sun':'moon'))?.lit?gold:'#687667');
 }
 c.restore();for(const b of braziers)paintStove(c,b,t);
 c.restore();
}


// ART35: shared underpainting for orthographic Canvas and the WebGL terrain.
// The only extra information is wear, moss and lighting. The channel edges
// and passable span are read directly from the collision map.
function wash(c,x,y,w,h,color){
 c.save();c.translate(x,y);c.scale(w,h);
 ellipse(c,0,0,1,1,shade(c,0,0,1,color,'#11232200'));c.restore();
}
function petal(c,x,y,r,a,tint){
 c.save();c.translate(x,y);c.rotate(a);
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.2*r,-.4*r,.55*r,-.31*r,r,0);
 c.bezierCurveTo(.62*r,.36*r,.23*r,.28*r,0,0);
 c.fillStyle=tint;c.fill();stroke(c,[[0,0],[r*.74,0]],'#fff2bd62',r*.044);c.restore();
}
function marble(c,w,h,rand){
 c.fillStyle='#1c263c';c.fillRect(0,0,w,h);
 // Broken slate, notched corners and wet highlights.
 for(let j=0;j<h;j++)for(let i=0;i<w+1;i++){
  const x=i-.5*(j%2),r=.055+.13*rand();
  const pts=[[x+r,j+.028],[x+.94,j+.028],[x+.996,j+.16],[x+.996,j+.78],
   [x+.974,j+.99],[x+.071,j+.99],[x+.015,j+.92],[x+.015,j+r]];
  c.beginPath();for(const [u,v] of pts)c.lineTo(u,v);c.closePath();
  const g=c.createLinearGradient(x,j,x+.17,j+1);
  g.addColorStop(0,['#6d8299','#6d7e94','#5e8390'][Math.floor(rand()*3)]);g.addColorStop(1,'#384f69');
  c.fillStyle=g;c.fill();stroke(c,pts.slice(0,3),'#b4c5de66',.029);
  for(let i=0;i<3;i++)ellipse(c,x+.19+rand()*.54,j+.25+rand()*.51,.042+rand()*.178,.017,'#8cbad02c');
  if(rand()<.344)stroke(c,[[x+r,j],[x+r+.168,j+.16],[x+r+.142,j+.23],[x+r+.31,j+.354]],'#142d426b',.017);
 }
}
function furnaceFloor(c,W,H,rand,x,y){
 const R=Math.min(W,H)/2;
 c.fillStyle='#372535';c.fillRect(0,0,W,H);
 for(let i=0;i<130;i++){
  const u=rand()*W,v=rand()*H;
  wash(c,u,v,.9+rand(),.72+rand(),'#b74d2266');
 }
 c.save();c.translate(x,y);
 const cols=['#45435b','#433d52','#46485a','#3b4156'];
 for(let j=0;j<7;j++){
  const r=R*(1-j/7),n=8*Math.max(1,5-j),a=tau/n;
  for(let i=0;i<n;i++){
   const start=(i+.5*(j%2))*a;
   c.beginPath();c.moveTo(0,0);c.arc(0,0,r,start,start+a);c.closePath();
   c.fillStyle=cols[Math.floor(rand()*cols.length)];c.fill();
   c.lineWidth=.035;c.strokeStyle='#211e30';c.stroke();
  }
  ring(c,0,0,r,'#0e1d2c',.056);
  ring(c,0,0,r-.038,j%3?'#6e6265':'#b58a53',.027);
 }
 for(const r of [R-.24,R*.69]){
  ring(c,0,0,r,'#2f1c29',.15);ring(c,0,0,r,'#bc7438',.085);ring(c,0,0,r,'#ffe090',.024);
  for(let j=0;j<24;j++){
   c.rotate(tau/24);
   ellipse(c,r,0,.107,.107,'#583c39');ellipse(c,r,0,.069,.069,'#eda74b');
   if(!(j%3))for(const s of [-1,1])petal(c,r-.046,0,.636,Math.PI+s*.389,'#a67739');
  }
 }
 medallion(c,0,0,R*.474,12,3);
 c.restore();
 wash(c,x,y,R,R,'#fba85837');
}
function pathTrace(c,points,color,width){
 c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length-1;i++){
  const [x,y]=points[i],[u,v]=points[i+1];
  c.quadraticCurveTo(x,y,(x+u)*.5,(y+v)*.5);
 }
 c.lineTo(...points[points.length-1]);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function creekPath(c,points,rand){
 for(const [color,width] of [['#54754180',2.24],['#a2b554',2.08],['#bec365',1.91],['#cca35d',1.72],['#e8ba70',1.54],['#f0c880',1.25]])pathTrace(c,points,color,width);
 for(let i=0;i<points.length-1;i++){
  const [x,y]=points[i],[u,v]=points[i+1];
  for(let j=0;j<24;j++){
   const t=rand(),X=x+t*(u-x)+rand()-.5,Y=y+t*(v-y)+rand()-.5;
   ellipse(c,X,Y,.035+rand()*.13,.018+rand()*.047,j%2?'#eddd9d7f':'#8e623a4e');
  }
 }
}

function crossing(r){
 const tiles=r.mechanism.tiles;
 return {x:Math.min(...tiles.map(p=>p.x)),y:Math.min(...tiles.map(p=>p.y))};
}
function drawSpan(c,r,t){
 const {x,y}=crossing(r),canal=r.room===2;
 const p=r.mechanism.active?clamp(r.mechanism.elapsed/.8):0;
 c.save();c.translate(x+1,y+1);if(canal)c.rotate(Math.PI/2);
 c.lineCap='round';
 if(p>0){
  for(let i=0;i<8;i++){
   const pos=i*.264-1.05;
   if(pos>p*2.09-1.05)break;
   c.beginPath();c.roundRect(-1,pos,2,.246,.04);
   c.fillStyle=canal?i%2?'#698696':'#425877':i%2?'#b56836':'#e69b52';c.fill();
   stroke(c,[[-.91,pos+.023],[.89,pos+.023]],canal?'#b5d5e0':'#ffcf7b',.03);
   for(const s of [-1,1])ellipse(c,.813*s,pos+.121,.036,.036,'#453730');
  }
 }
 for(const s of [-1,1]){
  const col=canal?iceTone:gold,dx=s*.99;
  if(p>=1)stroke(c,[[dx,-1.1],[dx,1.1]],col,.054);
  for(const v of [-1,1]){
   ellipse(c,dx,1.07*v,.164,.164,'#472821');
   ellipse(c,dx,1.07*v-.071,.14,.14,canal?'#63a6b7':'#c88641');
   ellipse(c,dx,1.07*v-.081,.089,.089,p?col:ink);
  }
 }
 c.restore();
}
const iceTone='#90fff1';
function stagePaving(c,f,rand){
 const {room,braziers,gate,terrain}=f.ruin,W=f.worldW,H=f.worldH;
 const b=braziers[0],g=[gate.x,gate.y];
 c.lineCap=c.lineJoin='round';
 if(room===1){
  c.fillStyle='#8db249';c.fillRect(0,0,W,H);
  for(let j=0;j<235;j++)wash(c,rand()*W,rand()*H,rand()*2+.65,rand()*2+.61,['#31543287','#cfd95888','#548545a6'][j%3]);
  creekPath(c,[[f.spawn.x,H+.48],[f.spawn.x+.34,f.spawn.y],[4.69,14.21],[b.x-.43,b.y],[4.87,11.41],[7.92,11.39],[8,9.86]],rand);
  creekPath(c,[[8,8.12],[8,6.38],[6.52,5.34],[7,4.2],g],rand);
  for(const [x,y] of [[6.5,15.5],[7.52,5.4],[4.5,12.1]]){
   for(let i=0;i<12;i++){
    const a=tau*i/12,r=.667+rand()*.33;
    if(rand()<.29)continue;
    ellipse(c,x+Math.cos(a)*r,y+Math.sin(a)*r,.13,.091,'#b0814b70');
   }
  }
  for(let j=0;j<207;j++){
   const x=rand()*W,y=rand()*H;
   for(let n=0;n<3;n++)petal(c,x,y,.054+rand()*.134,n*2+rand(),j%3?'#537e3ca7':'#fce4808c');
  }
  for(const [x,y] of [[4.5,10.5],[10.5,3.5]]){
   for(let j=0;j<52;j++){
    const a=rand()*tau,r=.63+rand()*1.24;
    petal(c,x+r*Math.cos(a),y+r*Math.sin(a),.094+rand()*.143,rand()*tau,j%3?'#d98f30bb':'#bf602da0');
   }
  }
 }else if(room===2){
  marble(c,W,H,rand);
  for(let i=0;i<95;i++){
   const x=rand()*W,y=rand()*H;
   wash(c,x,y,.73+rand()*1.51,.68+rand(),i%3?'#13233277':'#639b9e6d');
   if(i%5===0){
    ellipse(c,x,y,.673,.278,'#338a934f');
    for(let j=0;j<3;j++)ellipse(c,x+.057*j,y+.049*j,.16,.012,'#69e2e655');
   }
  }
  medallion(c,2.5,6.97,1.349,8,2);medallion(c,12.25,6.924,1.838,8,2);
  for(const p of [[3,4],[7,7],[13,8],[16,5]])wash(c,...p,3.7,3.7,'#67ffe740');
  for(const s of [-1,1]){
   const pts=[[2.5+s*.19,3.61],[2.5+s*.19,5.5+s*.19],[8.98,5.5+s*.19],[8.98,7+s*.19],[14,7+s*.19],[15.5+s*.19,4.5]];
   for(const [w,col] of [[.18,'#262534'],[.132,'#aa7251'],[.064,'#f2c280']])stroke(c,pts,col,w);
  }
 }else{
  furnaceFloor(c,W,H,rand,W/2,7.25);
 }
 // An uninterrupted river and a walled canal use the same underlying map
 // coordinates as their four temporarily impassable crossing tiles.
 if(room<3){
  const creek=room===1,span=crossing(f.ruin);
  c.save();
  if(!creek){c.translate(span.x+2,0);c.rotate(Math.PI/2);}
  else c.translate(0,span.y);
  const length=creek?W:H;
  const g=c.createLinearGradient(0,0,0,2);
  const colors=creek?['#315f55','#73e5d3','#39c4c4','#3386a6','#247d96','#81d9bd','#226c5d']:['#0d324a','#218e9a','#0e6c83','#17496b','#163c58','#1e6671','#071d3a'];
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  c.fillStyle=g;c.fillRect(0,0,length,2);
  for(let i=0;i<120;i++){
   const x=rand()*length,y=.13+rand()*1.74;
   ellipse(c,x,y,.07+rand()*.38,.012+rand()*.031,i%5?'#94fff756':'#fcfffaa7');
  }
  for(const v of [0,2])stroke(c,[[0,v],[length,v]],creek?'#487035':'#855735',creek?.07:.23);
  c.restore();
 }
 for(const o of terrain){
  const x=o.x+.5,y=o.y+.5;
  if(o.kind==='lava'){
   wash(c,x,y,1.13,1.13,'#ff5611eb');
   wash(c,x,y,.84,.773,'#ff702acf');
   const v=rand()*.62-.31;
   stroke(c,[[x-.55,y+.07],[x+.021,y+v],[x+.515,y+.032]],'#ffac47',.075+rand()*.081);
   if(rand()<.533)stroke(c,[[x,y+v],[x-.127,y-.185],[x,y-.528]],'#f57a35',.076);
  }else if(o.kind==='rock')wash(c,x,y,.976,.97,'#102731d3');
 }
 for(const s of braziers){
  wash(c,s.x,s.y,1.325,1.325,s.kind==='sun'?'#ff99349e':'#76fbebb2');
  ring(c,s.x,s.y,.83,'#483426',.127);ring(c,s.x,s.y,.83,'#c88e53',.076);
  for(let j=0;j<8;j++)ellipse(c,s.x+.83*Math.cos(j*tau/8),s.y+.83*Math.sin(j*tau/8),.067,.067,s.kind==='sun'?gold:iceTone);
 }
 wash(c,...g,1.88,1.35,'#1826309f');
}
function paintValve(c,v,t,winch=false){
 c.save();c.translate(v.x,v.y);
 if(!v.open&&!winch)ring(c,0,0,1.5,iceTone,.048);
 if(winch)c.scale(.817,.817);
 c.translate(0,-.413);c.rotate(v.open?t*.65:0);
 ring(c,0,0,.462,'#51352b',.125);ring(c,0,0,.462,'#f4b868',.072);
 for(let i=0;i<8;i++){
  c.rotate(tau/8);stroke(c,[[0,0],[0,.598]],'#c68247',.084);ellipse(c,0,.576,.067,.067,creamTone);
 }
 ellipse(c,0,0,.148,.148,v.open?iceTone:'#244758');c.restore();
}
const creamTone='#ffe7ad';
function token2D(c,keepsake,t){
 const {x,y,found}=keepsake;
 c.save();c.translate(x,y);
 ellipse(c,0,0,.488,.245,'#2336329e');
 for(const [v,w,col] of [[-.11,.451,'#3e5149'],[-.16,.43,'#88917b'],[-.264,.337,'#576c58'],[-.421,.39,'#d2b072'],[-.49,.406,'#85937b']])
  ellipse(c,0,v,w,w*.46,col);
 ellipse(c,0,-.51,.231,.052,'#40241e');
 if(!found){
  wash(c,0,-.798,.826,.796,'#ffda4d');
  c.translate(0,-.785);ellipse(c,0,0,.342,.342,'#f3ab34');ellipse(c,0,0,.266,.266,'#7a3521');
  for(let i=0;i<6;i++)petal(c,0,0,.234,i*tau/6,'#ffe38e');
  for(const s of [-1,1]){
   const h=.245+.051*Math.sin(3.55*t+s);
   stroke(c,[[s*.348,-h-.11],[s*.348,-h+.11]],milk,.046);
   stroke(c,[[s*.348-.083,-h],[s*.348+.083,-h]],milk,.04);
  }
 }
 c.restore();
}
function valleyBlock(c,o){
 const {x,y}=o,maple=x===4&&y===10||x===10&&y===3;
 c.save();c.translate(x+.5,y+.5);
 ellipse(c,.048,.025,.518,.327,'#22392166');
 if(x===3&&y===5||x===4&&y===5){
  c.fillStyle='#6c6543';c.fillRect(-.351,-.67,.641,.823);
  c.fillStyle='#b5a86b';c.fillRect(-.518,-.865,1.046,.259);
  c.fillStyle='#739949';c.fillRect(-.52,-.891,1.05,.116);
  for(let i=0;i<4;i++)petal(c,-.397+.238*i,-.811,.32+i*.057,1.42,'#62883e');
 }else if(x===10&&y===11){
  stroke(c,[[0,0],[0,-.961]],'#51382b',.182);
  stroke(c,[[-.392,-.727],[.473,-.787]],'#a2653b',.237);
  stroke(c,[[-.291,-.671],[-.291,-.276]],'#f8d98c',.024);
  ellipse(c,-.291,-.327,.089,.11,gold);
 }else{
  const dy=maple?-.84:-.352,r=maple?.84:.507;
  stroke(c,[[0,0],[0,dy]],'#7c442b',.181);
  ellipse(c,0,dy,r,r*.82,maple?'#bb6a25':'#325b32');
  for(let n=0;n<17;n++){
   const length=r*(1.13-.025*n),a=n*2.39;
   petal(c,-.08,dy-.105,length,a,maple?n%2?'#e79734':'#f6c95b':n%2?'#609735':'#80ae41');
  }
  ellipse(c,-.097,dy-.127,.152,.107,maple?'#ffdf75':'#abd659');
 }
 c.restore();
}
function caveBlock(c,o){
 const {x,y}=o,etched=x===4&&y===8||x===15&&y===8||x===10&&y===3;
 c.save();c.translate(x+.5,y+.5);
 ellipse(c,0,.018,.56,.348,'#15233d81');
 const rock=shade(c,-.138,-.49,.691,'#60809e','#243451');
 ellipse(c,0,-.225,.505,.443,rock);
 for(let i=0;i<5;i++)petal(c,0,.017,.52,i*.72,'#398d91');
 if(etched){
  ellipse(c,0,-.577,.342,.281,'#445d6c');ring(c,0,-.577,.235,gold,.047);
  ellipse(c,0,-.577,.146,.146,'#efb35e');ellipse(c,.067,-.632,.137,.14,'#445d6c');
 }else{
  for(let j=-1;j<=1;j++){
   const u=j*.19,v=j===0?-1:-.755;
   for(const s of [-1,1]){
    c.beginPath();c.moveTo(u,-.354);c.lineTo(u+.125*s,v+.165);c.lineTo(u,v);c.closePath();
    c.fillStyle=s>0?'#388fbd':'#7ce5eb';c.fill();
   }
  }
 }
 c.restore();
}
function drawStage2D(c,f,t){
 const r=f.ruin,{room}=r,terminus=f.maze?.id==='boss';
 const gate=terminus?{...r.gate,y:1.5,open:false}:r.gate;
 c.save();c.fillStyle=['','#406934','#233455','#251f35'][room];c.fillRect(-9,-9,f.worldW+18,f.worldH+18);
 c.drawImage(paintCourtPaving(f),0,0,f.worldW,f.worldH);
 for(const o of r.terrain){
  if(o.kind!=='rock')continue;
  if(room===1)valleyBlock(c,o);else caveBlock(c,o);
 }
 if(room<3)drawSpan(c,r,t);
 if(room===1){
  const {x,y}=crossing(r),fire=r.braziers[0];
  const wire=[[fire.x,fire.y],[5.924,12.5],[6.799,11.621],[x-.201,y+2.117]];
  stroke(c,wire,'#904b2c',.157);stroke(c,wire,fire.lit?gold:'#ce8f55',.062);
  paintValve(c,{x:x-.201,y:y+2.117,open:r.mechanism.active},t,true);
 }
 if(r.valve?.open){
  const a=r.valve,m=r.braziers[0],{x,y}=crossing(r);
  stroke(c,[[a.x,a.y],[a.x,m.y],[m.x,m.y],[x-1,m.y],[x,y+1]],iceTone,.071);
 }
 if(r.valve)paintValve(c,r.valve,t);
 if(r.keepsake)token2D(c,r.keepsake,t);
 c.save();c.translate(gate.x,gate.y);
 c.fillStyle=gate.open?shade(c,0,-.59,1.11,'#fff6a4',room===2?'#56dccd':'#e39057'):'#253444';
 c.beginPath();c.roundRect(-.88,-1.69,1.76,1.76,[.88,.88,0,0]);c.fill();
 for(const s of [-1,1]){
  stroke(c,[[s*.933,.066],[s*.933,-1.02],[s*.54,-1.68],[0,-1.821]],room===1?'#71422a':room===2?'#366583':'#553647',.312);
  ellipse(c,s*.89,-.54,.159,.159,gate.open?gold:'#975939');
 }
 if(!gate.open)for(const s of [-1,0,1])stroke(c,[[s*.43,-1.36],[s*.43,0]],'#ad8155',.091);
 else stroke(c,[[-.255,-.45],[0,-.73],[.255,-.45]],milk,.089);
 if(room===1){
  stroke(c,[[-1.395,-1.449],[0,-1.995],[1.395,-1.449]],'#643a21',.284);
  for(let j=-5;j<=5;j++)petal(c,j*.254,-2+.099*Math.abs(j),.426,1.446,j%2?'#73a346':'#9ac645');
 }else if(room===2){
  ring(c,0,-.966,.963,'#4d98ac',.312,Math.PI,tau);
  ring(c,0,-.966,.964,'#c07d42',.071,Math.PI,tau);
 }else{
  stroke(c,[[-1.509,-1.919],[-1.104,-1.745],[1.104,-1.745],[1.509,-1.919]],'#eeac50',.214);
  if(terminus)paintValve(c,{x:0,y:-.111,open:r.defeated},t,true);
  else{crock(c,0,-1.731,.934,'#a34f29');flame(c,0,-2.144,1.014)}
 }
 c.restore();
 for(const b of r.braziers){
  if(!terminus){paintStove(c,b,t,true);continue;}
  const heat=b.kind==='sun',tint=heat?gold:iceTone;
  ellipse(c,b.x,b.y,.62,.62,'#33252d');
  ring(c,b.x,b.y,.576,tint,.054,0,tau);
  if(heat)ellipse(c,b.x,b.y,.245,.245,tint);
  else ring(c,b.x,b.y,.234,tint,.134,.888,5.274);
  for(let i=0;i<8;i++)ellipse(c,b.x+.413*Math.cos(i*tau/8),b.y+.413*Math.sin(i*tau/8),.048,.048,tint);
  if(b.active)ring(c,b.x,b.y,.774,tint,.057,0,tau);
 }
 c.restore();
}

export function drawGuardian2D(c,e,t){
 const signal=kilnSignal(e),k=signal?.impact?1-signal.q:signal?.q||0;
 const phase=e.kilnPhase===2,colour=phase?'#e88a4b':'#65b2a6';
 const shell=shade(c,-.16,-.43,.86,colour,ink);
 c.save();c.translate(e.x,e.y);
 if(e.hp<=0)c.globalAlpha=clamp((e.deathFx||0)*3);
 ellipse(c,.03,.01,1,.53,'#15303373');
 for(const s of [-1,1]){
  for(const h of [-1,1]){
   const x=s*(.62+.04*h),y=h*.346-.045;
   ellipse(c,x,y,.239,.22,ink);ellipse(c,x,y-.059,.221,.18,colour);
   for(const d of [-1,0,1])ellipse(c,x+d*.112,y+.075,.054,.056,gold);
  }
  c.save();c.translate(s*.72,-.6);c.scale(s,1);
  ring(c,0,0,.26,brick,.166,-2.1,Math.PI*.63);ring(c,0,0,.26,gold,.089,-2.1,Math.PI*.63);
  c.restore();
 }
 const breathe=.032*Math.sin(t*2.8);c.translate(0,e.stagger?.open?.135:breathe+(signal?.impact?.16:-.09)*k);
 ellipse(c,0,-.36,.824,.72,ink);ellipse(c,0,-.411,.79,.697,shell);
 ellipse(c,0,-.854,.628,.24,brick);ellipse(c,0,-.876,.56,.197,'#ffae37');
 if(phase||k>.1)flame(c,0,-.87,.32+.84*k);
 const lid=-.95-.35*k;
 ellipse(c,0,lid,.624,.249,brick);ellipse(c,0,lid-.044,.614,.238,gold);
 ellipse(c,0,lid-.097,.536,.226,colour);ellipse(c,0,lid-.176,.131,.077,gold);
 ellipse(c,0,-.165,.644,.43,'#392820');ellipse(c,0,-.055,.416,.181,'#924923');
 if(!e.stagger?.open)flame(c,0,.022,.47+k*.29);
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  ellipse(c,.496,-.04,.165,.162,'#e9b867');
  ellipse(c,.513,-.039,.089,.081,brick);
  if(!e.stagger?.open){
   ellipse(c,.286,-.24,.086,.106,milk);
   ellipse(c,.266,-.25,.027,.065,ink);
  }else stroke(c,[[.2,-.22],[.3,-.16],[.383,-.22]],milk,.042);
  stroke(c,[[.12,-.4],[.415,-.51],[.557,-.467]],gold,.084);c.restore();
 }
 c.restore();
}
