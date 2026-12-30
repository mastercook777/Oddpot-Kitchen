import {cloudBeds,cloudBanks} from './cloud_islands.js?v=cb3-cloud02';

// Signs of work, not collectable food. A basket is a stand for an actual
// harvest node and leaves the deck when its contents enter the field bag.
export function cloudLife(T,f,sine,a){
 const {bar,post,span,place,ball,hoop,rock,sprig,moss,shade,motion,lit,lamp,wheel,patch,rand}=a;
 const v=f.voyage,id=f.zoneId,w=f.worldW,h=f.worldH,cx=w/2,tau=2*Math.PI;
 const wood='#68402b',bark='#4d2c24',oak='#bb7741',patina='#287965',brass='#bb7628',
  gold='#ffcf60',cream='#ffdd92',iron='#2c4452',dark='#272940',blue='#285f90',tile='#bf4a2e';
 const beds=cloudBeds(f);
 function glow(x,y,h,r,ink,read){
  const lamp=place('gem',ink,x,y,h,r,r,r*1.21,0,0,0,'motion-light');
  if(read)lit(lamp,read);
 }
 function hoist(x,y,z,r){
  post(wood,x,y,z+.43*r,.062,.86*r);
  bar(wood,x,y,z+.62*r,.84*r,.079,.072);
  for(let i=0;i<8;i++){
   const a0=tau*i/8;
   bar(i%2?gold:cream,x+.17*r*Math.cos(a0),y+.12*r*Math.sin(a0),z+.43*r,.107,.092,.62*r,0,.17,Math.cos(a0)*.23);
  }
  hoop(wood,x,y,z+.34*r,.23*r,.17*r);
  post(wood,x,y,z+.80*r,.195*r,.08);
  place('taper',oak,x,y,z+.91*r,.31*r,.23*r,.17*r);
 }
 function runner(x,y,len,z,angle=0){
  for(let i=0;i<len;i++){
   const a=(i-(len-1)/2)*.204,u=x+Math.sin(angle)*a,b=y+Math.cos(angle)*a;
   bar([oak,'#a35b2e','#c98a49'][i%3],u,b,z,.88+rand(i+53)*.17,.188,.055,angle+.035*Math.sin(i));
   for(const sign of [-1,1]){
    const xx=u+sign*.35*Math.cos(angle),yy=b-sign*.35*Math.sin(angle);
    post(wood,xx,yy,z+.033,.024,.021);
    if(!i||i===len-1)post(bark,xx,yy,z*.5,.047,z+.152);
   }
  }
 }
 function paddleWheel(x,y,H,r){
  for(const side of [-1,1]){
   const ring=place('band',side===-1?wood:brass,x,y+side*.105,H,r,r*sine,r,0,Math.PI/2,0);
   ring.tint=shade(side===-1?wood:brass);
  }
  for(let j=0;j<8;j++){
   const alpha=tau*j/8;
   for(const [len,color,axle,beam] of [[r*.52,wood,.086,r],[r,oak,.32,.136]]){
    const p=place('bar',color,x+len*Math.cos(alpha),y,H+len*Math.sin(alpha),beam,axle,.065,0,0,alpha,'motion');
    wheel(p,x,y,H,-.95);
   }
  }
  ball(gold,x,y+.126,H,.112,.16,.112);
 }
 function spill(x,y,H,width){
  // Shallow, open channels end in a visible lip, foam and falling droplets.
  bar(wood,x,y,H*.42,width+.13,.22,H*.88);
  for(const side of [-1,1])post(bark,x+side*(width*.5+.06),y,H*.57,.055,H+.16);
  bar(oak,x,y-.11,H+.06,width+.28,.095,.102);
  for(let i=0;i<5;i++){
   const ax=x+(i-2)*width*.194;
   bar(i%2?'#65d5cf':'#93e0de',ax,y+.119,H*.5+.013,width*.21,.074,H+.037,0,.13);
   const drip=place('kernel','#e0f9e8',ax,y+.163,.073,.058,.054,.055,0,0,0,'motion-light');
   motion(drip,(d,m,t)=>{
    const wave=(t*1.5+i*.34)%1;
    d.matrix.copy(m);d.matrix.elements[13]+=.118*Math.sin(wave*Math.PI);
    d.matrix.elements[14]+=.078*wave;
   });
  }
 }
 function awning(x,y,z,width,tint){
  for(const d of [-1,1])post(wood,x+d*width*.45,y,z+.48,.055,.97);
  bar(bark,x,y,z+.89,width+.27,.104,.12);
  for(let j=0;j<7;j++){
   const u=x+(j-3)*width/7;
   bar(j%2?cream:tint,u,y+.086,z+.91,width/7+.018,.76,.059,0,.21);
   bar(j%2?cream:tint,u,y+.45,z+.76,width/7,.067,.17);
  }
 }
 function pot(x,y,z,r,tint){
  ball(tint,x,y,z+r*.68,r*.91,r*.79,r*.79);
  post(iron,x,y,z+r*1.35,r*.59,.096);
  hoop(gold,x,y,z+r*1.49,r*.59,r*.5);
 }
 function sails(x,y,z,r,c){
  post(bark,x,y,z+1.03*r,.058,2.09*r);
  bar(wood,x,y,z+1.76*r,1.29*r,.086,.088);
  for(let j=0;j<7;j++){
   const b=(j-3)/3,u=x+.47*b*r,v=y+.25*(1-b*b);
   bar(Math.abs(j-3)===2?c:'#e8d8a3',u,v,z+1.11*r,.165*r,.079,1.21*r,-.46*b,.1);
  }
  for(const s of [-1,1])span(brass,[x+s*.62*r,y,z+1.77*r],[x+s*.94*r,y+.18,z+.2],.023);
  place('blade',tile,x+.188,y,z+2*r,.19,.19,.52,0,0,1.5,'plant');
 }
 function skiff(x,y,z,r,tint,mast=true){
  for(const d of [-1,1])for(let j=-3;j<=3;j++){
   const a=j/3;
   bar(d===1?tint:wood,x+a*r,y+d*(.39-.22*a*a)*r,z+.17*r+.21*r*a*a,.37*r,.17*r,.47*r,d*.36*a,0,.33*a);
   bar(oak,x+a*r,y+d*(.39-.22*a*a)*r,z+.44*r+.21*r*a*a,.38*r,.19*r,.058,d*.36*a,0,.33*a);
  }
  bar(wood,x,y,z+.24*r,2.04*r,.53*r,.096);
  for(const k of [-1,1])bar(brass,x+.5*k*r,y,z+.44*r,.123,.65*r,.066);
  if(mast)sails(x,y,z+.25*r,r,tint);
 }
 function winged(x,y,h,r,color,k){
  // Small gliders on a short circuit, tethered to the flora and daylight.
  for(const d of [-1,0,1]){
   const p=place('kernel',d?color:wood,x,y,h,d?r:.033,.048,r*.24,0,-.16,0,'motion');
   motion(p,(part,m,t)=>{
    const cycle=1.35*t+k,flap=.38+.83*Math.sin(t*9+k);
    const z=part.matrix.elements;
    part.matrix.copy(m);
    z[12]+=.35*Math.cos(cycle)+d*r*.79;z[14]+=.31*Math.sin(cycle);
    z[13]+=.076*Math.sin(t*3+k);
    if(d){z[1]=d*r*flap;z[0]=r*(1-.36*Math.abs(flap));}
   });
  }
 }
 if(!v.tower){
  // The retired pilot's storm lamps. The vessel changes colour only when
  // its real mooring is consumed. Tension on the rope points into the ring.
  for(const [i,p] of (v.shelters||[]).entries()){
   const side=i?1:-1,x=p.x+side*.64,y=p.y-.38;
   post(iron,x,y,.12,.16,.21);post(wood,x,y,.45,.056,.81);
   for(let j=0;j<3;j++)hoop(cream,x,y,.29+.039*j,.09,.078);
   const u=x-side*.21;
   span(brass,[x,y,.82],[u,y,.94],.042);
   const glass=post('#79efff',u,y,.68,.139,.34,0,0,0,'motion-light');
   motion(glass,(d,m,t,state)=>{
    const spent=state.voyage.shelters[i].spent;
    d.tint=shade(spent?'#354856':state.enemies?.some(e=>e.bossAttack)?'#e2ffff':'#59dafa');
   });
   place('taper',blue,u,y,.88,.183,.167,.119);
   post(brass,u,y,.51,.146,.042);
   ball(gold,u,y,.975,.056,.052,.063);
   hoop(patina,p.x,p.y,.016,.81,.81,'brim');
  }
  for(const [i,n] of f.nodes.entries()){
   if(n.type!=='gather'||n.claimed||n.key.startsWith('boss-reward'))continue;
   const pieces=[post('#996231',n.x,n.y,.045,.353,.075,0,0,0,'motion'),
    hoop(n.key==='target'?'#fff1b0':'#d79a48',n.x,n.y,.089,.32,.286,'band','motion')];
   for(let j=-2;j<=2;j++)pieces.push(bar(j%2?oak:cream,n.x+.10*j,n.y,.084,.057,.462,.024,0,0,0,'motion'));
   for(const p of pieces)motion(p,(d,m,t,state)=>{
    d.matrix.copy(m);if(state.nodes[i]?.claimed)d.matrix.elements[13]=-1;
   });
  }
  const dock=f.worldW===15;
  if(dock){
   const x=cx-1.34;
   for(let j=0;j<3;j++)bar(j%2?oak:wood,cx,h-.74+.39*j,.045,2.59,.037,.029);
   for(const side of [-1,1]){
    const u=cx+side*1.19;
    for(let j=0;j<3;j++)hoop(cream,u,h-1.56,.27+j*.036,.105,.086);
    const A=[u,h-1.56,.37],B=[cx+side*1.48,h-.91,.253],C=[cx+side*1.84,h-.2,.40];
    span(gold,A,B,.022);span(gold,B,C,.022);
   }
   pot(x-.33,h-1.86,.046,.205,patina);
   if(id==='terrace'){
    // A family is threshing the lower terrace. Hitches for the handcart
    // and a drying stand sit where the next sheaf comes off the path.
    hoist(6.44,15.33,.17,.89);hoist(4.38,16.59,.24,.66);
    spill(8.91,12.98,.47,.51);paddleWheel(9.78,12.94,.53,.416);
    spill(10.78,15.96,.29,.38);
    bar(wood,9.47,12.82,.47,1.92,.17,.085);
    runner(7.52,13.45,5,.038,.06);
    const anchors=[[7.95,13.02,0],[8.44,13.21,0],[8.94,13.20,0]];
    for(const [j,t] of anchors.entries()){
     post(wood,t[0],t[1],.19,.053,.46);
     if(j>0)span(oak,[anchors[j-1][0],anchors[j-1][1],.35],[t[0],t[1],.34],.044);
    }
    for(const t of [[10.15,13.24],[4.8,15.8],[6.44,16.23],[8.2,16.71],[9.1,13.32],[6.15,11.08]])moss(t[0],t[1],.015,.24,25,true);
    for(const b of beds)if(b.kind==='paddy'&&b.key%3===1){
     spill((b.x+b.x2)*.5,b.y2-.059,.23,.34);
    }
   }
  }
  if(id==='orchard'||id==='terraceEnd'){
   for(const [j,b] of beds.filter(b=>b.kind==='basket').entries()){
    const x=(b.x+b.x2)*.5,y=(b.y+b.y2)*.5;
    if(j%2===0)awning(x,y-.22,.18,b.x2-b.x-.06,id==='orchard'?tile:patina);
    else pot(b.x+.19,b.y2-.16,.39,.21,patina);
   }
  }else if(id==='canal'||id==='marsh'){
   for(const b of beds)if(b.kind==='reed'){
    spill(b.x+.52,b.y2-.13,.31,.41);
    if((b.key%3)===0)paddleWheel(b.x+.58,b.y+.46,.54,.44);
   }
  }else if(id==='mill'){
   for(const b of beds)if(b.kind==='paddy')hoist(b.x+.28,b.y+.51,.12,.95);
  }
  if(['wharf','yard','crane','stern','ribs'].includes(id)){
   for(const b of beds){
    const X=(b.x+b.x2)*.5,Y=(b.y+b.y2)*.5;
    if(id==='wharf'&&b.kind==='port'&&b.key%3===1)awning(X,Y-.27,.51,b.x2-b.x,patina);
    if(id==='crane'&&b.kind==='port')paddleWheel(X,Y+.27,.94,.39);
    if(id==='yard'&&b.kind==='port'&&b.key%3===0)sails(X,Y-.15,.24,.77,tile);
    if(id==='stern'&&b.key%3===2)pot(X,Y,.47,.24,patina);
   }
   for(const k of [-1,1]){
    if(id==='ribs'||id==='stern'){
     for(let j=0;j<7;j++){
      const y=4.3+j*1.71;
      if(y>=h)continue;
      const c=cloudBanks(f)[Math.floor(y)][k===1?1:0];
      span(wood,[c,y,-.46],[c+k*.46,y,.39],.108);
      span(oak,[c+k*.46,y,.39],[c+k*.69,y+.164,.48+.24*rand(j)],.076);
     }
    }
    const quayY=k===1?6.78:11.6;
    const quayRows=cloudBanks(f).slice(Math.floor(quayY)-1,Math.floor(quayY)+2);
    const pier=k===1?Math.max(...quayRows.map(row=>row[1])):Math.min(...quayRows.map(row=>row[0]));
    skiff(pier+k*1.41,quayY,-.48,1.21,id==='yard'?tile:patina,id!=='stern');
   }
  }
  if(id==='veil'||id==='crown'||id==='roost'){
   for(const b of beds.filter(b=>b.key%3===2)){
    const x=b.x+.43,y=b.y+.41;
    if(id==='veil'){
     const H=.96+.75*rand(b.key);
     post(iron,x,y,H*.5,.103,H);
     hoop(brass,x,y,H,.3,.27);
     glow(x,y,H+.12,.17,'#a2fff8');
    }else{
     // Shed flight feathers and the blue nesting moss mark roosting sites.
     for(let i=0;i<3;i++){
      place('blade',i%2?'#527f9b':'#aeaadd',x+.21*i,y+.33,.44,.28,.21,.71,.39*i,.38,-.63,'plant');
     }
    }
   }
  }
  for(let j=0;j<beds.length;j+=4){
   const b=beds[j];
   winged(b.x+.36,b.y+.51,.87+rand(j)*.37,.094,v.wind===1?'#fffabf':'#b4f6f7',j);
  }
  return;
 }
 // The mechanisms on either side of the court physically relay the bearing
 // to the northern platform. Completed bearings warm the headlamp.
 const phase=t=>t.voyage.complete||t.voyage.lit||t.voyage.relays?.every(n=>n===3);
 const hue=[tile,patina,'#8a4974'][v.wing]||blue;
 for(const d of [-1,1]){
  const x=cx+d*2.06;
  post(iron,x,.06,.17,.26,.57);hoop(brass,x,.06,.49,.29,.24);
  post(brass,x,.06,1.0,.087,1.57);
  glow(x,.06,1.75,.15,'#8aedff',phase);
  const offset=d*1.23;
  bar(hue,x+offset*.5,.03,1.27,1.24,.15,.28,0,0,d*.1);
  for(let j=0;j<4;j++){
   const k=x+d*(.21+.27*j);
   place('taper',j%2?hue:brass,k,.07,.87+.07*j,.147,.076,.53+.19*rand(j+1),0,0,Math.PI);
  }
  const A=[x,.11,1.63],B=[x-d*1.04,.15,1.42],C=[cx,.16,1.73];
  span(brass,A,B,.041);span(brass,B,C,.041);
  if(v.wing===0){
   const u=cx+d*3.35;
   sails(u,.41,.22,1.06,hue);
  }else if(v.wing===1){
   spill(x,.62,.96,.88);
   if(id==='coil')paddleWheel(x,.87,.73,.53);
  }else if(v.wing===2){
   for(let j=0;j<4;j++){
    const u=x+d*(j*.27+.17);
    const h=.95-j*.16;
    post(brass,u,.44,h*.5,.13,h);hoop(gold,u,.44,h,.137,.105);
   }
  }
  for(let j=0;j<5;j++){
   const y=3+j*1.97,left=x+d*(2.77+Math.sin(y)*.2);
   post('#324767',left,y,-.12,.28,.67);post(brass,left,y,.21,.31,.09);
   glow(left,y,.39,.157,'#65d4d3',phase);
  }
 }
 if(id==='bell'||id==='gong'||id==='horn')for(const b of beds){
  const u=(b.x+b.x2)/2,q=(b.y+b.y2)/2;
  for(const side of [-1,1]){
   const point=[u+.27*side,q-.15,.78];
   const drop=place('kernel',b.key%2?cream:tile,point[0],point[1],point[2],.057,.046,.14,0,0,0,'motion');
   motion(drop,(d,m,t,s)=>{
    d.matrix.copy(m);d.matrix.elements[12]+=.13*Math.sin(t*(s.voyage.complete?6:2.8)+u+q);
   });
   span(brass,[u+.19*side,q-.09,1],[...point],.013);
  }
 }
 if(id==='coil'||id==='dew')for(const b of beds){
  for(const o of b.tiles){
   const x=o.x+.5,y=o.y+.5;
   post(iron,x,y,.16,.42,.32);hoop(brass,x,y,.34,.41,.34);
   if(id==='coil')paddleWheel(x,y,.69,.39);
   else{
    place('taper',brass,x,y,.48,.41,.36,.29,0,0,Math.PI);
    post('#4ae3c4',x,y,.61,.37,.038);
    glow(x,y,.84,.18,'#7dfaf4',phase);
   }
  }
 }
 // The gimballed beacon rises over the guard. Two crossed hoops and the
 // two sails are driven by the very same shield state as the attack logic.
 if(id==='summit'||id==='compass'||id==='balcony'){
  const radius=id==='summit'?1.49:1.1;
  for(const d of [-1,1]){
   const ring=place('brim',d===1?gold:brass,cx,.16,.94,radius,radius*sine,radius,0,1.31,.63*d,'motion');
   const m0=new T.Matrix4();
   motion(ring,(p,m,t,s)=>{
    const theta=s.voyage.lit?.08:.24+.49*d;
    m0.makeRotationY(theta+.25*Math.sin(.87*t+d));
    p.matrix.multiplyMatrices(m0,m);p.matrix.setPosition(cx,.94,.16/sine);
   });
  }
  glow(cx,.16,1.03,.49,'#82cef1',phase);
  for(let j=0;j<9;j++){
   const x=cx-1.14+j*.282;
   post(j%2?brass:iron,x,.73,.11,.14,.19+Math.abs(j-4)*.046);
  }
 }
}
