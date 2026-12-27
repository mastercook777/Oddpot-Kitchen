// Both presentation modes project the same locked footprint from the simulation.
// Warm bevels, rivets and a running glint echo the masonry under the creature.
const tau=Math.PI*2;
function blob(c,x,y,w,h,col,angle=0){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fillStyle=col;c.fill();
}
function pencil(c,tint,line){c.strokeStyle=tint;c.lineWidth=line;c.stroke()}
function shade(c,x,y,r,...colors){
 const g=c.createRadialGradient(x-r*.25,y-r*.39,r*.05,x,y,r);
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
 return g;
}
function signal(c,a,q,burst,reduced){
 const lamp=a.cool?'#8dfff6':'#ffbe5c',deep=a.cool?'#196a99':'#bc370d',bright=a.cool?'#f3ffff':'#fffaac';
 const axis=Math.atan2(a.h.y,a.h.x),flash=reduced?.75:.65+.35*q;
 const band=()=>{
  pencil(c,deep,.095);
  pencil(c,lamp,.055);
  pencil(c,bright,.016);
 };
 const ray=(length,width,reverse)=>{
  c.save();
  const glow=c.createLinearGradient(0,-width,0,width);
  [deep+'ca',deep+'4d',lamp+'4a',deep+'4d',deep+'ca'].forEach((s,i)=>glow.addColorStop(i/4,s));
  c.fillStyle=glow;c.fillRect(0,-width,length,width*2);
  for(const s of [-1,1]){
   c.beginPath();c.moveTo(.08,s*width);c.lineTo(length,s*width);pencil(c,lamp,.032);
   blob(c,length,s*width,.047,.047,bright);
  }
  const step=Math.min(.71,length/2);
  if(step>.03)for(let i=.2;i<length-.03;i+=step){
   const mark=i+((q*1.99)%1)*step;
   if(mark>length-.02)break;
   const d=reverse?length-mark:mark;
   const fang=Math.min(width*.57,.18);
   c.beginPath();c.moveTo(d,-fang);c.lineTo(d+(reverse?-.117:.117),0);c.lineTo(d,fang);
   pencil(c,bright,.042);
  }
  c.restore();
 };
 c.save();c.translate(a.origin.x,a.origin.y);c.rotate(axis);
 c.lineCap=c.lineJoin='round';c.globalAlpha=burst?q*.7:flash;
 if(a.shape==='fan'){
  for(const r of a.rays){
   c.save();c.rotate(Math.atan2(r.y,r.x)-axis);ray(r.len,.069);c.restore();
  }
 }else if(a.shape==='drive'||a.shape==='magnet'){
  ray(a.length,a.width,a.shape==='magnet');
 }else{
  const sector=a.shape==='sweep';
  const r=sector?a.length:a.width,alpha=sector?a.width:Math.PI;
  if(a.shape==='bomb')c.translate(a.length,0);
  c.beginPath();if(sector)c.moveTo(0,0);c.arc(0,0,r,-alpha,alpha);c.closePath();
  const glow=c.createRadialGradient(0,0,0,0,0,r);
  glow.addColorStop(0,deep+'33');glow.addColorStop(.67,deep+'62');glow.addColorStop(.95,lamp+'9c');glow.addColorStop(1,deep+'a8');
  c.fillStyle=glow;c.fill();band();
  for(let i=0;i<(sector?5:10);i++){
   const h=i*(sector?alpha*.5:tau*.1)-(sector?alpha:0);
   blob(c,r*Math.cos(h),r*Math.sin(h),.095,.042,deep,h);
   blob(c,r*Math.cos(h),r*Math.sin(h),.072,.022,bright,h);
  }
  c.beginPath();c.arc(0,0,Math.max(.04,r*(1-q)),-alpha,alpha);pencil(c,bright,.047);
  if(!sector){
   for(let i=0;i<4;i++){c.rotate(Math.PI/2);blob(c,.14,0,.13,.038,bright);}
  }
 }
 c.restore();
}
export function paintSentrySignals(c,f,project,reduced){
 for(const e of f.enemies){
  const a=e.order||e.drive||e.strike;
  if(!e.sentry||!a||e.hp<=0)continue;
  const point=project(a.origin.x,a.origin.y);
  c.save();
  const px=project(a.origin.x+1,a.origin.y),py=project(a.origin.x,a.origin.y+1);
  c.transform(px.x-point.x,px.y-point.y,py.x-point.x,py.y-point.y,point.x,point.y);
  c.translate(-a.origin.x,-a.origin.y);
  const q=e.order?Math.min(1,Math.max(.001,1-e.warning/a.wind)):e.drive?1:Math.max(.01,e.strike.ttl/.32);
  if(a.shape!=='fan'||!e.strike)signal(c,a,q,!!e.strike,reduced);
  c.restore();
 }
}
export function paintSentry(c,e,t){
 const k=e.sentry,clay=k==='clay',cool=k==='jelly'||k==='tide',flame=k==='foreman'||k==='coal';
 const rim='#884422',gold='#ffc968',copper='#bb572c',ink='#292233',white='#fff4d5',blue='#55c9ce',green='#13716d';
 const glaze=(x,y,r,col,light=white)=>shade(c,x,y,r,light,col,ink);
 const dot=(...v)=>blob(c,...v);
 const sides=[-1,1];
 c.save();c.translate(e.x,e.y);
 const t1=t?Math.sin(t*4+e.phase):0,q=e.order?1-e.warning/e.order.wind:0;
 const leg=e.moving?Math.sin(t*10)*.075:0;
 dot(0,.02,e.isBoss?.51:.36,.153,'#291a205e');
 const scale=(e.hp>0?1:Math.max(.01,(e.deathFx||0)/.45))*(e.isBoss?1.34:1);
 c.scale(scale,scale);
 if(!cool)for(const s of sides)dot(.159*s,leg*s,.122,.071,ink);
 c.translate(0,-.308+(cool?t1*.043:.015*t1)+.077*q);
 c.rotate((e.heading?.x||0)*.098);
 c.scale(1+.115*q,1-.15*q);
 if(cool){
  for(let i=-2;i<=2;i++){
   const x=i*.1,h=.39-.025*i*i+.025*Math.sin(t*5+i);
   if(e.isBoss)dot(i*.141,-.374+.042*i*i,.076,.228,glaze(i*.13,-.26,.22,blue),i*.354);
   dot(x,h*.47,.032,h*.57,green);
   dot(x,h,.046,.069,i%2?blue:gold);
  }
 }else if(k==='scarab'){
  for(const s of sides)for(let i=-1;i<=1;i++)dot(s*.28,i*.11+.084,.114,.051,rim,-.5*i*s);
 }else if(k==='porter'||e.isBoss){
  for(const s of sides)dot(.31*s,.087-q*.123,.11,.168,glaze(.30*s,.06,.16,copper));
 }
 const color=clay?'#eab967':cool?blue:k==='scarab'?'#5458a5':k==='porter'?'#998564':flame?'#af3526':ink;
 dot(0,0,.318,.294,glaze(0,0,.329,color));
 if(k==='porter'){
  c.fillStyle='#816645';c.fillRect(-.275,-.316,.55,.395);
  c.fillStyle='#cdad6b';c.fillRect(-.25,-.32,.5,.101);
 }
 if(clay||e.isBoss){
  const helmet=flame?copper:green;
  dot(0,-.148,.359,.118,rim);dot(0,-.167,.348,.119,gold);
  dot(0,-.208,.305,.142,glaze(0,-.24,.3,helmet));
  dot(0,-.343,.07,.066,gold);
  if(clay)dot(.025,-.435,.044,.118,'#d8431e',.35);
  if(flame)for(const s of sides)dot(s*.17,-.36,.065,.119,glaze(s*.17,-.36,.12,rim));
 }else if(k==='coal'){
  for(let i=-1;i<2;i++){
   const x=.095*i;dot(x,-.298,.1,.237-.057*Math.abs(i),'#fb5820',i*.39);
   dot(x,-.278,.071,.162-.057*Math.abs(i),gold,.35*i);
  }
 }else if(k==='jelly')for(let i=-2;i<=2;i++)dot(i*.128,.11-i*i*.018,.079,.074,white);
 const shift=.057*(e.heading?.x||0);
 dot(shift,-.022,.223,.12,ink);
 for(const s of k==='porter'?[0]:sides)dot(shift+s*.089,-.023,s?.038:.066,.053,e.warning>0?white:gold);
 if(k==='scarab')for(const s of sides){
  dot(s*.16,.199,.061,.121,s<0?blue:copper,-s*.3);
  dot(s*.177,.104,.059,.04,white);
 }
 if(clay){
  dot(.222,.146,.154,.167,glaze(.22,.125,.169,green));
  dot(.222,.146,.068,.071,gold);
 }
 c.restore();
}
