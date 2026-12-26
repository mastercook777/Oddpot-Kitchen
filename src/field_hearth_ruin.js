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
function paintStove(c,b,t){
 const sun=b.kind==='sun',color=sun?gold:'#8de8ff',active=b.active&&!b.lit;
 const x=b.x,y=b.y;
 c.save();c.translate(x,y);
 if(active){
  ellipse(c,0,0,1,1,shade(c,0,0,1,sun?'#ffa732b8':'#59f1ede8','#ffe49200'));
  ring(c,0,0,.79+.03*Math.sin(4*t),color,.055);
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
