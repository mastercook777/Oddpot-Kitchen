// E.2: continuous Canvas effects. Every function is presentation-only and
// reads existing simulation snapshots. No clocks, randomness or reward writes.
const fieldFxClamp=n=>Math.max(0,Math.min(1,n));
const fieldFxEllipse=(c,x,y,rx,ry,fill)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();};
const fieldFxRing=(c,x,y,r,color,width)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
export function drawFieldImpact(c,x,y,remaining,radius=.30,color='#fff0c1'){
 const q=fieldFxClamp(remaining),p=1-q;if(q<=0)return;
 c.save();c.translate(x,y);c.globalAlpha=q;c.lineCap='round';
 fieldFxRing(c,0,0,radius*(.28+p*.75),color,radius*.075);
 c.strokeStyle=color;c.lineWidth=radius*.10;
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5+.35;
  c.beginPath();c.moveTo(Math.cos(a)*radius*.34,Math.sin(a)*radius*.34);
  c.quadraticCurveTo(Math.cos(a+.08)*radius*.7,Math.sin(a+.08)*radius*.7,Math.cos(a)*radius*(.7+p*.4),Math.sin(a)*radius*(.7+p*.4));c.stroke();
 }
 c.restore();
}
export function drawFieldProjectile(c,p,type='enemy'){
 c.save();c.lineCap='round';
 if(type==='player'){
  const t=fieldFxClamp(p.time/Math.max(.001,p.duration)),arc=Math.sin(Math.PI*t)*.37;
  if(p.empowered){
   c.save();c.globalAlpha=.5+.35*t;fieldFxRing(c,p.targetX,p.targetY,p.radius*(.8+.2*t),'#d3f3dc',.035);
   fieldFxRing(c,p.x,p.y-arc,.24,'#e2f7c7',.055);c.restore();
  }
  if(p.level>1){c.save();c.globalAlpha=.65*(1-t);fieldFxRing(c,p.x,p.y-arc,.18+t*.14,'#f4cb75',.035);c.restore();}
  fieldFxEllipse(c,p.x,p.y,.14,.065,'#304d3c33');
  const d=Math.hypot(p.targetX-p.fromX,p.targetY-p.fromY)||1;
  c.strokeStyle=p.empowered?'#d8f4caaa':'#e3c99c77';c.lineWidth=p.empowered?.12:.08;c.beginPath();
  c.moveTo(p.x-(p.targetX-p.fromX)/d*.21,p.y-arc-(p.targetY-p.fromY)/d*.21);c.lineTo(p.x,p.y-arc);c.stroke();
  if(p.empowered){c.translate(p.x,p.y-arc);c.scale(1.18,1.18);c.translate(-p.x,-p.y+arc);}
  fieldFxEllipse(c,p.x,p.y-arc,.15,.17,'#bb874e');
  fieldFxEllipse(c,p.x-.03,p.y-arc-.025,.105,.13,'#e6c48a');
  fieldFxEllipse(c,p.x-.05,p.y-arc-.065,.032,.06,'#fff0c4');
  c.strokeStyle='#88a877';c.lineWidth=.045;c.beginPath();c.moveTo(p.x,p.y-arc-.14);c.quadraticCurveTo(p.x+.02,p.y-arc-.23,p.x+.10,p.y-arc-.20);c.stroke();
 }else{
  const spore=p.source==='spore',gust=p.source==='gust',a=Math.atan2(p.vy||0,p.vx||1);
  c.translate(p.x,p.y);c.rotate(a);
  if(p.windSheet){
   c.fillStyle='#d7f3edaa';c.beginPath();c.ellipse(0,0,.30,.16,0,0,Math.PI*2);c.fill();
   for(const offset of [-.17,0,.17]){c.beginPath();c.moveTo(-.37,offset*.7);c.quadraticCurveTo(-.12,offset-.08,.25,offset);c.strokeStyle='#7ec2dab8';c.lineWidth=.055;c.stroke();}
   c.restore();return;
  }
  c.strokeStyle=gust?'#b6e3ef99':spore?'#8abbc577':'#e9976877';c.lineWidth=.09;c.beginPath();c.moveTo(-.27,0);c.quadraticCurveTo(-.16,-.03,0,0);c.stroke();
  fieldFxEllipse(c,0,0,.14,spore?.14:.10,gust?'#84b5db':spore?'#90c7c3':'#efad70');
  fieldFxEllipse(c,.025,-.018,.065,.055,gust?'#f9e7a7':spore?'#daf2da':'#fff0b9');
 }
 c.restore();
}
export function drawFieldSwipe(c,f){
 const fx=f.attackFx;if(!(fx?.ttl>0)||fx.pot)return;
 const p=fieldFxClamp(1-fx.ttl/fx.duration),a=Math.atan2(fx.dy,fx.dx),fade=(1-p)**1.5;
 c.save();c.translate(fx.x??f.pos.x,fx.y??f.pos.y);c.rotate(a);c.globalAlpha=fade;c.lineCap='round';
 if(fx.reverse)c.scale(1,-1);
 // Contact is immediate in the simulation: the bright edge crosses the front
 // on frame zero, then sweeps outwards and thins into recovery.
 for(const [r,w,color] of [[.80,.16,'#cb996c'],[1.03,.11,'#f8dc9e'],[1.17,.035,'#fff8dc']]){
  c.beginPath();c.arc(0,0,r,-.78+p*.7,.78+p*.7);c.strokeStyle=color;c.lineWidth=w*(1-p*.6);c.stroke();
 }
 if(f.weapon?.level>1){c.beginPath();c.arc(0,0,1.27,-.78+p*.7,.78+p*.7);c.strokeStyle='#ffd474';c.lineWidth=.055*(1-p);c.stroke();}
 c.restore();
}
export function drawFieldSkillWave(c,f){
 if(!(f.skillFx>0))return;
 const o=f.skillOrigin||f.pos,q=fieldFxClamp(f.skillFx/(o.duration||.42)),p=1-q,pot=o.type==='POT'||!o.type&&f.weapon?.type==='POT';
 c.save();c.globalAlpha=q;c.lineCap='round';
 if(pot&&o.delay){const age=o.duration-f.skillFx,pre=age<o.delay,u=pre?age/o.delay:fieldFxClamp((age-o.delay)/.48),r=o.radius;
  fieldFxRing(c,o.x,o.y,r,'#cde8ca',.045);
  if(pre){fieldFxRing(c,o.x,o.y,r*(1-u*.65),'#e9f6db',.04);for(let j=0;j<6;j++){const a=j*Math.PI/3+u,x=o.x+Math.cos(a)*r*.55,y=o.y+Math.sin(a)*r*.55;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-.08,y-.06,x+.08,y-.17,x,y-.23-u*.18);c.strokeStyle='#d1ebe0';c.lineWidth=.025;c.stroke();}}
  else {const rise=Math.sin(Math.PI*Math.min(1,u*1.35))*.92;
   for(let j=0;j<7;j++){const a=j*2.399,x=o.x+Math.cos(a)*r*(.10+u*.52),y=o.y+Math.sin(a)*r*.20,h=.16+rise*(.68+j%3*.16);
    const grad=c.createLinearGradient?.(x,y,x,y-h);if(grad?.addColorStop){grad.addColorStop(0,'rgba(213,246,233,.75)');grad.addColorStop(.40,'rgba(231,250,241,.55)');grad.addColorStop(1,'rgba(176,215,208,0)');}
    c.beginPath();c.moveTo(x-.045,y);c.bezierCurveTo(x-.18,y-h*.25,x+.13,y-h*.63,x+Math.sin(a+u*4)*.24,y-h);c.bezierCurveTo(x+.18,y-h*.60,x+.09,y-h*.22,x+.045,y);c.closePath();c.fillStyle=grad?.addColorStop?grad:'rgba(213,246,233,.45)';c.fill();
   }
   for(let j=0;j<7;j++){const a=j*2.399,x=o.x+Math.cos(a)*r*(.1+u*.75),y=o.y+Math.sin(a)*r*u*.45-rise*.45;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*.08,y-.13);c.strokeStyle='#e1fff2';c.lineWidth=.022;c.stroke();}
  }
 }else if(pot){
  // Cast pressure hugs the caster. The damaging blast is at the landing point.
  fieldFxRing(c,o.x,o.y,.20+p*.40,'#cde8ca',.05*q);
  for(let i=0;i<3;i++){
   const x=o.x+(i-1)*.15,y=o.y-.12-p*.48;
   c.beginPath();c.moveTo(x,y+.20);c.quadraticCurveTo(x-.10,y+.08,x+.04,y-.08);c.strokeStyle='#e4f4d6';c.lineWidth=.055*q;c.stroke();
  }
 }else{
  const radius=.25+Math.min(1,p*2.7)*1.6;
  const turn=-Math.PI*2*p*p*(3-2*p);
  fieldFxRing(c,o.x,o.y,radius,'#edc37f',.033*q);
  for(let j=0;j<2;j++){
   const start=turn+Math.PI*j;
   for(const [size,thick,color] of [[.935,.125,'#e88523'],[.96,.062,'#ffce5f'],[.994,.025,'#fff9d6']]){
    c.beginPath();c.arc(o.x,o.y,radius*size,start,start+2.46);
    c.strokeStyle=color;c.lineWidth=thick*q;c.stroke();
   }
  }
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;c.beginPath();c.moveTo(o.x+Math.cos(a)*radius*.82,o.y+Math.sin(a)*radius*.82);
   c.lineTo(o.x+Math.cos(a)*radius,o.y+Math.sin(a)*radius);c.strokeStyle='#fff0c1';c.lineWidth=.035*q;c.stroke();
  }
 }
 c.restore();
}
// Keep the same material silhouettes and open channels when WebGL is off.
export function drawHearthCover(c,o){
 const hot=o.coverKind==='cinder',glow=o.coverKind==='fungus',organic=glow||o.coverKind==='timber';
 const disk=(x,y,rx,ry,color)=>fieldFxEllipse(c,x,y,rx,ry,color);
 const stroke=(x,y,u,v,width,color)=>{
  c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
 };
 c.save();c.translate(o.x+.5,o.y+.5);c.lineCap='round';
 disk(0,.05,.51,.40,'#142f3166');
 for(const [dx,dy,bit] of [[1,0,1],[0,1,2],[-1,0,4],[0,-1,8],[0,0,0]]){
  if(bit&&!(o.joins&bit))continue;
  const x=dx*.31,y=dy*.31;
  stroke(0,0,x,y,.65,organic?'#553227':'#393241');
  stroke(0,-.085,x,y-.085,.56,organic?'#915738':hot?'#714339':'#c48653');
  stroke(0,-.155,x,y-.155,.40,organic?'#ad7446':hot?'#fd8135':'#eabd8b');
 }
 if(organic){
  for(const k of [-1,0,1]){
   disk(k*.185,-.21,.18,.13,glow?'#41655f':'#658437');
   disk(k*.182,-.27,.14,.07,glow?'#7ebea9':'#92b951');
   const h=(1-Math.abs(k))*.095;
   stroke(k*.19,-.19,k*.23,-.32-h,.062,'#f4d69e');
   disk(k*.23,-.36-h,.125,.070,glow?'#94ffdc':'#ffc870');
   disk(k*.23,-.416-h,.118,.075,glow?'#a381cb':'#e8793f');
   disk(k*.23-.03,-.45-h,.035,.021,'#fff6cf');
  }
 }else for(const k of [-1,1,0]){
  const x=k*.208,top=-(k===0?.72:.47);
  c.beginPath();c.moveTo(x-.127,-.16);c.lineTo(x-.15,top+.16);c.lineTo(x,top);
  c.lineTo(x+.117,top+.15);c.lineTo(x+.12,-.19);c.lineTo(x,-.10);c.closePath();
  c.fillStyle=hot?'#4b3841':'#2598aa';c.fill();c.strokeStyle=hot?'#dd6830':'#67e3cd';c.lineWidth=.041;c.stroke();
  stroke(x-.067,top+.146,x-.035,-.21,.044,hot?'#ffac42':'#acffec');
  stroke(x-.08,top+.12,x,top+.021,.035,'#fff3c8');
 }
 c.restore();
}
export function drawFieldHitEffects(c,f){
 const step=f.hearthStep?.fx;
 if(step?.ttl>0){
  const q=step.ttl/step.duration;
  c.save();c.translate(step.x,step.y);c.rotate(Math.atan2(step.dy,step.dx));c.globalAlpha=q;
  c.lineCap='round';c.strokeStyle='#a4ffde';
  for(const k of [-1,1]){
   c.beginPath();c.moveTo(-.74+(1-q)*.24,k*.05);
   c.quadraticCurveTo(-.26,k*.54,.29,k*.26);
   c.lineWidth=.065*q;c.stroke();
  }
  c.restore();
 }
 for(const fx of f.impactFx||[]){
  const q=fieldFxClamp(fx.ttl/fx.duration),p=1-q;
  c.save();c.translate(fx.x,fx.y);c.globalAlpha=q;c.lineCap='round';
  if(fx.kind==='parry'){
   c.rotate(Math.atan2(fx.dy,fx.dx));c.strokeStyle=fx.strong?'#fff8bc':'#c8edff';
   c.lineWidth=.13*q;c.beginPath();c.arc(0,0,.39+.32*p,-.98,.98);c.stroke();
  }else if(fx.kind==='contact'){
   const a=Math.atan2(fx.dy,fx.dx),size=fx.strong?.53:.34;
   c.translate(-fx.dx*.13,-.12-fx.dy*.13);c.rotate(a);
   fieldFxEllipse(c,0,0,.08*q,.20*q,fx.color);
   c.strokeStyle=fx.color;c.lineWidth=.06*q;
   for(let i=0;i<5;i++){
    const theta=-1.25+i*.625,r=size*(.35+p);
    c.beginPath();c.moveTo(Math.cos(theta)*r*.35,Math.sin(theta)*r*.35);
    c.lineTo(Math.cos(theta)*r,Math.sin(theta)*r);c.stroke();
   }
   if(fx.kill)fieldFxRing(c,0,0,.14+p*.36,'#ffe7a5',.045*q);
  }else{
   const r=fx.radius,expand=Math.min(1,p*3),color=fx.strong?'#d6f3d9':'#eee3bc';
   fieldFxEllipse(c,0,0,r*expand,r*.36*expand,fx.strong?'#afd9bf44':'#e7d5a433');
   fieldFxRing(c,0,-.07,r*expand,color,.08*q);
   if(fx.strong)fieldFxRing(c,0,-.07,r*Math.max(0,p-.09)*1.45,'#f3f8cf',.045*q);
   for(let i=0;i<(fx.strong?8:5);i++){
    const a=i*Math.PI*2/(fx.strong?8:5),x=Math.cos(a)*r*p*.8,y=Math.sin(a)*r*p*.35-p*.42;
    c.beginPath();c.moveTo(x,y+.13*q);c.quadraticCurveTo(x-.10*q,y-.05,x+.02,y-.21*q);c.strokeStyle=color;c.lineWidth=(fx.strong?.10:.065)*q;c.stroke();
   }
   if(p<.22)fieldFxEllipse(c,0,-.1,r*.32*(1-p/.22),r*.20*(1-p/.22),'#fff7d7');
  }
  c.restore();
 }
}
export function drawFieldBurst(c,fx){
 const q=fieldFxClamp(fx.ttl/.5),p=1-q;
 c.save();c.globalAlpha=q;fieldFxRing(c,fx.x,fx.y,.12+p*.5,'#e8d49f',.065);
 for(let i=0;i<6;i++){const a=i*Math.PI/3+.2,r=.12+p*.47;
  fieldFxEllipse(c,fx.x+Math.cos(a)*r,fx.y+Math.sin(a)*r,.035,.065,'#f2e1b3');}
 c.restore();
}
export function drawFieldCollection(c,fx){
 const q=fieldFxClamp(fx.ttl/.76),p=1-q;
 c.save();c.globalAlpha=q*.65;fieldFxRing(c,fx.x,fx.y+.08,.18+p*.3,'#dce5ba',.045);c.restore();
}
export function drawFieldDeath(c,e){
 if(!(e.hp<=0&&e.deathFx>0))return;
 const q=fieldFxClamp(e.deathFx/.45),p=1-q;
 c.save();c.globalAlpha=q*.5;
 for(let i=0;i<3;i++){const a=i*2.1+e.x;
  fieldFxEllipse(c,e.x+Math.cos(a)*(.12+p*.3),e.y-.10-p*.4+Math.sin(a)*.1,.035,.055,'#e4d8b4');}
 c.restore();
}
// The projected status is shared by WebGL and Canvas. Gold stars mark
// the one vulnerable hit. An empty orbit fades during recovery.
function drawHearthStars(c,stagger,y){
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const ratio=fieldFxClamp(stagger.ttl/stagger.duration),phase=reduced?0:(1-ratio)*Math.PI*2.45;
 c.save();c.translate(0,y);
 c.globalAlpha=Math.min(1,ratio*5)*(stagger.open?1:.64);
 c.lineWidth=3;c.strokeStyle='#623c27';
 c.beginPath();c.ellipse(0,0,13,4,-.13,0,2*Math.PI);c.stroke();
 c.strokeStyle=stagger.open?'#ffda63':'#fff1c0';c.lineWidth=1.3;c.stroke();
 const after=stagger.open?0:fieldFxClamp((stagger.spark||0)/.28);
 if(!stagger.open)c.globalAlpha*=after;
 if(stagger.open||after>0)for(let i=0;i<3;i++){
  const a=phase+i*Math.PI*2/3;
  const retreat=after&&!reduced?1+(1-after)*.56:1;
  c.save();c.translate(Math.cos(a)*13*retreat,(Math.sin(a)*4-Math.cos(a)*1.5)*retreat);
  c.rotate(.18+Math.cos(a)*.28);c.beginPath();
  for(let j=0;j<10;j++){
   const u=j*Math.PI/5,r=j%2?2.7:5.2;
   c.lineTo(Math.sin(u)*r,-Math.cos(u)*r);
  }
  c.closePath();c.lineWidth=2;c.lineJoin='round';c.strokeStyle='#7d4921';c.stroke();
  c.fillStyle=i===0?'#fff4ae':'#ffc835';c.fill();c.restore();
 }
 c.restore();
}
// Indicators use screen pixels, so they do not shrink when the map expands.
export function drawFieldActorIndicators(c,e,sc){
 if(e.hp<=0)return;
 c.save();c.translate(e.x,e.y);c.scale(1/sc,1/sc);
 const barW=e.isBoss?52:e.art16Leader?32:25;
 const barY=e.isBoss?-54:-Math.max(25,Math.min(45,sc*(e.kind==='boar'?.90:.69)));
 if(e.art16Leader){const x=-barW/2-6,y=barY+2;c.beginPath();c.moveTo(x,y-4);c.lineTo(x+4,y);c.lineTo(x,y+4);c.lineTo(x-4,y);c.closePath();c.fillStyle='#f5cc71';c.fill();}
 c.beginPath();c.roundRect(-barW/2,barY,barW,5,2.5);c.fillStyle='#322a24eb';c.fill();
 const width=(barW-2)*fieldFxClamp(e.hp/Math.max(1,e.maxHp||e.hp));
 if(width>0){
  c.beginPath();c.roundRect(-barW/2+1,barY+1,width,3,Math.min(1.5,width/2));
  c.fillStyle=e.hurtFx>.22?'#fff4d0':e.hp===1?'#ff996f':e.isBoss?'#ffb25c':'#ffe1a3';c.fill();
  if(e.maxHp<=10)for(let i=1;i<e.hp;i++){
   const x=-barW/2+1+i*(barW-2)/e.maxHp;
   c.beginPath();c.moveTo(x,barY+1);c.lineTo(x,barY+4);c.lineWidth=1;c.strokeStyle='#5d382d';c.stroke();
  }
 }
 if(e.stagger?.ttl>0)drawHearthStars(c,e.stagger,barY-10);
 if(e.warning>0){
  const q=fieldFxClamp(1-e.warning/(e.windupTotal||.7));
  const y=barY-10;
  fieldFxEllipse(c,0,y,8,8,q>.74?'#a53624':'#513327');
  c.beginPath();c.arc(0,y,7,-Math.PI/2,-Math.PI/2+q*Math.PI*2);
  c.strokeStyle=q>.74?'#ffefb2':'#ff9761';c.lineWidth=2.2;c.stroke();
  c.beginPath();c.moveTo(0,y-3.7);c.lineTo(0,y+.15);c.strokeStyle='#ffebc8';c.lineCap='round';c.stroke();
  fieldFxEllipse(c,0,y+3.35,1.16,1.16,'#ffebc8');
 }
 c.restore();
}
export function drawFieldNodeMarkers(c,n,time,screenScale=40){
 if(n.claimed)return;
 c.save();c.lineCap='round';
 if(n.type==='event'){
  c.translate(n.x,n.y);c.scale(1/screenScale,1/screenScale);
  c.globalAlpha=.86+.08*Math.sin(time*2);c.strokeStyle='#fff0c6';c.lineWidth=2.6;
  c.beginPath();c.moveTo(0,-39);c.lineTo(0,-32);c.stroke();
  fieldFxEllipse(c,0,-28,1.4,1.4,'#fff0c6');
 }else if(n.key==='target'){
  const bob=Math.sin(time*3+n.x)*.028;
  c.strokeStyle='#f9e6b0';c.lineWidth=.042;
  for(const [x,y,a] of [[n.x-.31,n.y-.43+bob,Math.PI],[n.x+.31,n.y-.43+bob,-Math.PI/2],[n.x+.31,n.y+.11+bob,0],[n.x-.31,n.y+.11+bob,Math.PI/2]]){
   c.beginPath();c.arc(x,y,.12,a,a+Math.PI/2);c.stroke();}
 }
 c.restore();
}
