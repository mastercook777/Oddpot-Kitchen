import {carving,workshopRandom} from './three_artisan.js?v=hl8';

// World-aligned, shadow-receiving ground pigment. All marks are formed once,
// in the segment's own coordinates. No marks add collision or obscure a pickup.
export function trailPigment(T,f,style,seed,pad,route){
 const rand=workshopRandom(seed^23093),stone=['steam','ember','spring','oasis'].includes(style);
 const dusk=style==='glow'||style==='roots';
 const a=document.createElement('canvas'),w=f.worldW+pad*2,h=f.worldH+pad*2,k=Math.min(36,1152/Math.max(w,h));
 a.width=Math.round(w*k);a.height=Math.round(h*k);
 const c=a.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,a.width,a.height);
 c.scale(a.width/w,a.height/h);c.translate(pad,pad);
 function patch(x,y,rx,ry,color,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,.14,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'#fff0');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function fleck(x,y,rx,ry,color,angle=0){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,6.284);c.fillStyle=color;c.fill();
 }
 // Low-contrast clusters of brush marks make the sward read at both camera scales.
 for(let i=0;i<w*h*.83;i++){
  const x=rand()*w-pad,y=rand()*h-pad,r=.4+rand()*.9,s=rand();
  patch(x,y,r,r*.75,stone?'#8e716a38':dusk?'#6279b740':'#5b985539',s*2);
  for(let j=0;j<25;j++){
   const t=rand()*6.28,d=r*rand(),u=x+Math.cos(t)*d,v=y+Math.sin(t)*d*.76;
   fleck(u,v,.03+.073*rand(),.016+rand()*.023,rand()<.56?'#4b53282e':'#ffe37237',s*1.7-.6);
  }
 }
 for(const o of f.obstacles||[]){
  const x=o.x+.5,y=o.y+.5;
  if(o.landmark){
   // A washed bank around the mill, kiln ash or mycelium under the caps.
   // The contact shadow follows the actual sill, without darkening its exit.
   const edge=style==='ember'?'#612b2e91':stone?'#55878f75':dusk?'#29327184':'#74532d75';
   patch(x-.14,y+.17,1.03,1.21,edge,.3);
   for(const [bit,dx,dy] of [[1,1,0],[2,0,1],[4,-1,0],[8,0,-1]])if(o.thresholds&bit){
    patch(x+dx,y+dy,.68,.64,'#4a312292');
    for(const k of [-1,0,1])fleck(x+dx+k*.256*dy,y+dy+.036+k*.256*dx,.39,.124,'#553f3455',dx?0:Math.PI/2);
   }
  }
  patch(x+.14,y+.09,1.16,.8,stone?'#553b36ce':'#284c3bcf',.29);
  patch(x-.15,y,.66,.62,'#3321369c');
  if(stone){
   for(let j=0;j<4;j++){
    const t=(j+rand())*1.57;
    c.beginPath();c.moveTo(x,y);
    for(let k=1;k<=5;k++)c.lineTo(x+.22*k*Math.cos(t)+rand()*.18,y+.22*k*Math.sin(t)+rand()*.18);
    c.lineWidth=.026;c.strokeStyle='#59333465';c.stroke();
   }
  }else{
   // Shadows cast by the high canopy break into irregular scallops at the edges.
   const dx=x+.76,dy=y+.26;
   for(let j=0;j<9;j++){
    const t=rand()*6.28,r=rand()*1.08;
    patch(dx+Math.cos(t)*r,dy+Math.sin(t)*r,.78,.55,dusk?'#433c993d':'#4166533c',t);
   }
  }
 }
 let distance=0;
 for(let i=1;i<route.length;i++){
  const p=route[i-1],q=route[i],dx=q.x-p.x,dy=q.y-p.y,steps=Math.ceil(Math.hypot(dx,dy)*10);
  for(let j=0;j<steps;j++){
   const x=p.x+dx*j/steps,y=p.y+dy*j/steps,angle=Math.atan2(dy,dx),a=angle+Math.PI/2;
   const nx=Math.cos(a),ny=Math.sin(a);distance++;
   for(const sign of [-1,1]){
    const r=sign*(.45+.095*Math.sin(.57*distance)+.11*rand());
    patch(x+nx*r,y+ny*r,.16,.125,stone?'#92574544':'#9b732b42',angle);
    for(let l=0;l<3;l++)fleck(x+nx*r*rand(),y+ny*r*rand(),.022+.048*rand(),.02,'#8b542740',angle);
   }
   // Broken, sunken flagstones on the existing route, with chipped lit rims.
   if(distance%5===2&&rand()>.38){
    const off=.312*(rand()-.5);
    c.save();c.translate(x+nx*off,y+ny*off);c.rotate(angle+.28*rand()-.14);
    c.beginPath();for(let k=0;k<8;k++){
     const t=(k+.5)*.7854;
     c.lineTo((.17+.055*rand())*Math.cos(t),(.23+.11*rand())*Math.sin(t));
    }
    c.closePath();c.lineWidth=.034;c.strokeStyle='#5c433b72';c.stroke();
    c.fillStyle=stone?'#edb5916b':dusk?'#ad9dfb75':'#f2cf8a8d';c.fill();
    c.restore();
   }
  }
 }
 const map=new T.CanvasTexture(a);map.anisotropy=2;map.colorSpace=T.SRGBColorSpace;
 return map;
}

// A low border grown from real barriers. Heights deliberately stay below
// silhouettes of enemies, and the centreline remains clear.
export function growTrail(T,parent,f,style,seed,sine){
 const b=carving(T),rand=workshopRandom(seed^713939),stone=['steam','ember','spring','oasis'].includes(style);
 const night=style==='glow'||style==='roots',hot=style==='ember';
 const low=night?'#196a6f':'#407630',high=night?'#5fcbc1':'#9fbb3a';
 for(const o of f.obstacles||[]){
  const cx=o.x+.5,cy=o.y+.5,cz=cy/sine;
  // Keep machinery and pools legible: no crystal clusters growing
  // through the pipes, trough or the steps at an entrance.
  if(o.landmark&&stone)continue;
  if(stone){
   // Pale, angular sulphur strata contrast with the old basalt pillars.
   const color=hot?'#d1582e':style==='steam'?'#c1ad89':'#85b7a9';
   for(let j=0;j<6;j++){
    const t=rand()*6.28,h=.068+rand()*.265,r=.32+.085*rand();
    const x=cx+r*Math.cos(t),z=cz+r*Math.sin(t);
    b.turn(x,0,z,[[0,.17,'#462e29'],[h*.56,.166,'#7f5e47'],[h*.78,.16,color],[h,.128,color],[h,0,'#fbdda6']],6,.86,1.07);
    if((j===4||j===3)&&rand()>.19){
     const q=[x+.07*Math.cos(t),h+.17,z+.075*Math.sin(t)];
     b.taper([x,.04,z],q,.092,.078,hot?'#e65e22':'#49b8b7',5);
     b.taper(q,[q[0]+.027,q[1]+.094,q[2]],.08,0,hot?'#ffcb46':'#a5ffed',5);
    }
   }
  }else{
   const theta=rand()*6.28;
   for(let j=0;j<3;j++){
    const a=theta+2.09*j,x=cx+Math.cos(a)*.46,z=cz+Math.sin(a)*.49;
    for(let k=0;k<6;k++){
     const t=a+k*1.047;
     b.blade(x,.012,z,t,.135+.17*rand(),.09+.16*rand(),.068,low,k%2?high:night?'#8da6ce':'#69a139');
    }
    if(j===1&&(rand()<.43||night)){
     for(let k=0;k<3;k++){
      const u=x+Math.sin(2.1*k)*.13,v=z+Math.cos(2.1*k)*.11,h=.145+rand()*.19;
      b.taper([u,0,v],[u,h,v],.042,.033,'#fcce85');
      const tint=night?(k===1?'#7addce':'#8e78dc'):'#ed692c';
      b.turn(u,h,v,[[-.04,.047,'#cf8749'],[-.02,.11,'#ffdfaa'],[.019,.111,tint],[.085,.06,tint],[.099,0,night?'#ffe6af':'#ffbf5d']],8);
     }
    }
   }
  }
 }
 if(!f.obstacles?.length)return null;
 return b.finish(parent,'trail-border-'+style);
}
