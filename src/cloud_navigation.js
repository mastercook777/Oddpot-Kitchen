import {portHint} from './cloud_voyage.js?v=cb3-harbor';
import {drawMiniBossWarning} from './field_bosses_v011g.js?v=hl8';

// One continuous hand-tinted ground shared by the Canvas fallback and the
// 3D deck. Procedural marks follow the board seams, shelves or actual paths.
export function portSurface(c,f){
 const t=f.biome.terrain;
 const tower=f.voyage.tower,storm=f.dangerCommitment;
 const planks=['wreck','winch','port','basket','spindle'].includes(t);
 const blue=['reed','lotus','paddy'].includes(t);
 const seed=f.biome.encounterSeed;
 const random=n=>((Math.imul((seed+7)*353+n,2654435761)>>>0)%9991)/9991;
 const dark=storm?'#495564':blue?'#407a70':'#60804b';
 const bright=storm?'#8493a1':blue?'#90b171':'#b5bd6f';
 const grad=c.createLinearGradient(0,0,9,12);
 grad.addColorStop(0,tower?'#315e78':dark);
 grad.addColorStop(.71,tower?'#689499':bright);
 grad.addColorStop(1,tower?'#30607b':dark);
 c.save();c.fillStyle=grad;c.fillRect(0,0,11,13);
 const stroke=(x1,y1,x2,y2,color,width)=>{
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
 };
 if(tower){
  const circles=[[5.5,6.5,6],[5.5,6.5,4.7],[5.5,6.5,4.57],[5.5,6.5,2.7],[5.5,6.5,1]];
  for(const [x,y,r] of circles){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);
   c.strokeStyle='#153a514d';c.lineWidth=.11;c.stroke();
   c.lineWidth=.037;c.strokeStyle='#f4d28faa';c.stroke();
  }
  for(let i=0;i<48;i++){
   const a=i*Math.PI/24,d=Math.sin(a),h=Math.cos(a);
   stroke(5.5+d*4.7,6.5+h*4.7,5.5+d*(i%3?4.89:5.16),6.5+h*(i%3?4.89:5.16),'#e6c68e88',.052);
   if(i%3===0)stroke(5.5+d*2.7,6.5+h*2.7,5.5+d*5.95,6.5+h*5.95,'#18495a55',.036);
  }
  for(const pad of f.voyage.levers){
   const x=pad.x,y=pad.y;
   stroke(5.5,6.5,x,y,'#193a52bb',.18);
   stroke(5.5,6.5,x,y,'#68ccc9a0',.068);
   c.beginPath();c.arc(x,y,.89,0,Math.PI*2);
   c.fillStyle='#295363';c.fill();c.strokeStyle='#b1eecc';c.stroke();
  }
 }else if(!planks){
  for(let i=0;i<65;i++){
   const x=random(3*i)*11,y=random(3*i+1)*13,r=random(3*i+2)+.37;
   c.fillStyle=i%3?'#ede39b1a':'#18382819';c.beginPath();
   c.ellipse(x,y,r*1.7,r,i*.07,0,Math.PI*2);c.fill();
  }
  // Curves join the harvest shelves to the southern stairs.
  c.lineCap='round';
  for(let i=0;i<2;i++){
   const x=i===0?2.4:8.4;
   c.beginPath();c.moveTo(5.5,13);
   c.bezierCurveTo(5.4,9,x+1.3,8,x,6.5);c.bezierCurveTo(x-2,3,x+1,2,5.5,-1);
   c.strokeStyle=storm?'#d6ae7c52':'#ddbd7980';c.lineWidth=1.54;c.stroke();
   c.strokeStyle=storm?'#cfb08e49':'#edd09492';c.lineWidth=1.15;c.stroke();
  }
  for(const [i,p] of f.obstacles.entries()){
   const x=p.x+.5,y=p.y+.5;
   c.beginPath();c.ellipse(x,y,.89,.80,i*.4,0,Math.PI*2);
   c.fillStyle=blue?'#23625d77':'#34462b70';c.fill();
   c.strokeStyle=blue?'#82bcb455':'#c6cf9155';c.lineWidth=.07;c.stroke();
   c.fillStyle=blue?'#68b5b0aa':storm?'#435973b0':'#73963faa';
   c.beginPath();c.ellipse(x,y,.71,.65,i*.4,0,Math.PI*2);c.fill();
  }
  for(let i=0;i<350;i++){
   const x=random(i+1000)*11,y=random(i*2+404)*13;
   c.fillStyle=i%3?'#fff0b049':'#3747493b';
   c.beginPath();c.ellipse(x,y,i%4?.045:.107,.034,random(i+35)*2,0,Math.PI*2);c.fill();
  }
 }
 // Plank crosswalks at the landings, with inlaid brass and grain.
 for(let i=0;i<26;i++){
  if(!planks&&i>1&&i<24)continue;
  const y=i/2;
  const shades=storm?['#705141','#946753','#a97654']:['#9b603f','#b5784e','#c48e59'];
  c.fillStyle=shades[(i*7)%3];c.fillRect(0,y,11,.5);
  for(let j=0;j<13;j++){
   const x=random(i*13+j)*11,dy=y+random(i*13+j+30)*.46;
   stroke(x,dy,x+random(j+25)*1.65,dy+.03,'#65483248',.025);
  }
  stroke(0,y,11,y,'#5b463976',.032);stroke(0,y+.044,11,y+.044,'#fad39199',.025);
  for(let j=0;j<4;j++){
   const x=j*3+i%3;
   stroke(x,y,x,y+.5,'#513b32aa',.02);
   c.fillStyle='#513b32';c.fillRect(x+.12,y+.12,.046,.046);c.fillRect(x+.12,y+.36,.046,.046);
  }
 }
 c.restore();
}

export function paintPortDeck(c,f){
 const tower=f.voyage.tower;
 portSurface(c,f);
 c.save();
 c.lineWidth=.24;c.strokeStyle='#725345';c.strokeRect(0,0,11,13);
 for(const o of f.obstacles){
  c.fillStyle='#2a424b55';c.fillRect(o.x+.1,o.y+.24,.88,.84);
  c.fillStyle=tower?'#203943':'#5e4937';c.fillRect(o.x+.06,o.y+.05,.88,.87);
  c.fillStyle=tower?'#4e847e':'#b57a48';c.fillRect(o.x+.06,o.y-.10,.88,.78);
  c.strokeStyle='#f4ce88';c.lineWidth=.065;
  c.strokeRect(o.x+.17,o.y,.66,.59);
  c.beginPath();c.moveTo(o.x+.17,o.y);c.lineTo(o.x+.83,o.y+.59);c.stroke();
 }
 c.restore();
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
  path([[0,5.83],[11,5.83],[11,7.17],[0,7.17]],'#1acccb36');
  const drift=reduced?0:(f.elapsed*1.5)%1;
  for(let i=0;i<11;i++){
   const x=i+drift*dir+.5;
   path([[x-dir*.23,6.26],[x,6.5],[x-dir*.23,6.74]],null,'#e4fff1c7',.055);
  }
 }
 const aim=v.order?.[v.held];
 for(const p of v.levers){
  const on=p.role==='done',next=p.role==='relay'&&p.to===aim,active=p.role==='gate'||p.role==='break'&&v.shield;
  const edge=on?'#bde8b6':next||active?'#ffde87':p.role==='lock'?'#a19987':'#87eee4';
  const q=project(p.x,p.y);
  ring(p,.68,on?'#78985a33':'#0b466050',edge,.045);
  if(v.anchor===p.label&&v.progress<1)ring(p,.76,null,'#fff8cc',.096,v.progress);
  c.save();c.translate(q.x,q.y);c.scale(1/scale,1/scale);
  c.font='bold 12px sans-serif';c.textAlign='center';c.textBaseline='middle';
  const label=on?'✓ '+p.label:p.role==='lock'?'未通':p.label;
  const w=c.measureText(label).width/2+7;
  c.beginPath();c.roundRect(-w,-9,2*w,18,7);
  c.fillStyle=on?'#34553ecc':'#143144e3';c.fill();
  c.strokeStyle=edge;c.lineWidth=1.1;c.stroke();c.fillStyle='#fff8de';c.fillText(label,0,1);c.restore();
 }
 const boss=f.enemies.find(e=>e.isBoss&&e.hp>0);
 if(boss?.cloudCrown&&v.shield)ring(boss,1.15,'#77e4ff33','#b6faff',.065);
 if(boss?.squall){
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
 }else destination=f.nodes.find(n=>n.key==='target'&&!n.claimed)||boss;
 if(destination){
  const pos=project(f.pos.x,f.pos.y),target=project(destination.x,destination.y);
  const d=Math.hypot(target.x-pos.x,target.y-pos.y);
  if(d>1.48){
   c.save();c.translate(pos.x,pos.y);c.rotate(Math.atan2(target.y-pos.y,target.x-pos.x));
   c.beginPath();c.moveTo(1.31,0);c.lineTo(.98,-.17);c.lineTo(1.05,0);c.lineTo(.98,.17);c.closePath();
   c.fillStyle='#ffcc5b';c.fill();c.strokeStyle='#5d3e2a';c.lineWidth=.043;c.stroke();c.restore();
  }
 }
 c.restore();
}

// A quiet reminder once the temporary action notice has faded.
export function drawPortLegend(c,f,w,h){
 if(f.actionMessageTTL>0||!f.voyage.tower||f.segmentStatus==='choice')return;
 c.save();
 const message=portHint(f);
 c.font='bold 12px sans-serif';c.textAlign='center';c.textBaseline='middle';
 const bw=Math.min(w-18,c.measureText(message).width+20);
 const y=Math.min(74,h*.21);
 c.fillStyle='#183341d9';c.beginPath();c.roundRect((w-bw)/2,y-11,bw,23,11);c.fill();
 c.fillStyle='#ffeda5';c.fillText(message,w*.5,y+1,bw-8);
 c.restore();
}
