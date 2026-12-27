// ART34 • glazed stone, hammered copper and the sleeping kiln guardian.
// Static cuts are merged by material. Nothing here advances combat or alters a room.
import {carving,workshopRandom} from './three_artisan.js?v=hl8';
import {paintCourtPaving,fluePath,kilnSignal} from './field_hearth_ruin.js?v=cb3-art37';
import {makeRuinStage} from './three_ruin_stages.js?v=cb3-art37';
const tau=2*Math.PI,sides=[-1,1];
const brass='#d59145',gold='#f2b954',copper='#9d4d28',umber='#603226',ink='#24292b',jade='#488681',cream='#f9daa0';
function group(T,parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
function close(T,b,parent,name,finish='clay'){
 const o=b.finish(parent,name);
 if(finish==='light'){
  o.material.dispose();
  o.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});
  o.receiveShadow=false;
 }else{
  o.castShadow=true;o.material.roughness=finish==='stone'?.91:.37;
  o.material.metalness=finish==='stone'?0:.16;
 }
 return o;
}
function pipe(b,ps,r,color,steps=8,ends=false){
 for(let i=1;i<ps.length;i++){
  b.taper(ps[i-1],ps[i],r,r,color,steps);
  if(ends||i<ps.length-1)b.ellipse(...ps[i],r*1.04,r*1.04,r*1.04,color,steps);
 }
}
function bow(b,fn,r,color,n=14){
 // Overlap consecutive short cuts at bends so copper coils have no light leaks.
 for(let i=0;i<n;i++)b.taper(fn((i-.07)/n),fn((i+1.07)/n),r,r,color,8);
}
function crown(b,x,y,z,s,seed){
 for(let j=0;j<9;j++){
  const a=j*2.4+seed;
  b.blade(x,y,z,a,s*(.51+.16*Math.cos(a*3)),s*(.28+.28*Math.sin(a*2)),.15*s,
   j%2?'#345c3e':'#365840',j%3?'#93b849':'#c3c34d');
 }
 for(let j=0;j<3;j++)b.ellipse(x+.14*Math.sin(5*j)*s,y+.16*s,z+.13*j*s,.08*s,.094*s,.08*s,j%2?'#fcb450':'#ce5832');
}
function vessel(b,x,y,z,r,tint){
 b.turn(x,y,z,[[0,.47*r,umber],[.14*r,.62*r,brass],[.27*r,.62*r,umber],
  [.5*r,.82*r,tint],[.89*r,r,tint],[1.33*r,.97*r,tint],[1.61*r,.79*r,tint],
  [1.69*r,.86*r,copper],[1.8*r,.88*r,brass],[1.85*r,.75*r,gold],
  [1.82*r,.7*r,umber],[1.43*r,.66*r,ink],[1.42*r,0,ink]],16);
 for(const s of sides)bow(b,t=>[x+s*r*(.77+.42*Math.sin(Math.PI*t)),y+r*(.94+.66*t),z],.091*r,brass,10);
}

// Low light cards soften the painted flame silhouettes. Single tiny texture
// shared by all flares in this room, freed with the rest of the terrain.
function lanterns(T,parent,resources){
 const c=document.createElement('canvas');c.width=c.height=64;
 const g=c.getContext('2d'),radial=g.createRadialGradient(32,32,0,32,32,32);
 for(const [r,v] of [[0,'#fff'],[.2,'#ffffffbb'],[.48,'#ffffff42'],[1,'#ffffff00']])radial.addColorStop(r,v);
 g.fillStyle=radial;g.fillRect(0,0,64,64);
 const tex=new T.CanvasTexture(c);resources.push(tex);
 return (x,y,z,color,scale)=>{
  const mat=new T.SpriteMaterial({map:tex,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const flare=new T.Sprite(mat);flare.position.set(x,y,z);flare.scale.set(scale,scale,1);parent.add(flare);
  resources.push(mat);return flare;
 };
}
function crumble(b,x,z,r,rand){
 // Moss-coated fallen voussoir. Turned sides use a much darker glaze.
 b.turn(x,.029,z,[[0,.42*r,ink],[.226*r,.59*r,'#486259'],[.465*r,.491*r,'#658264'],[.492*r,0,'#809660']],6,1,.87);
 for(let i=0;i<4;i++){
  const u=x+.66*r*(rand()-.5),v=z+.62*r*(rand()-.5),a=(.08+.194*rand())*r;
  b.ellipse(u,.48*r,v,a,.47*a,.84*a,i%2?'#8db24d':'#517837',7);
 }
}
function organ(b,x,z,h,r){
 b.turn(x,.128,z,[[0,r*1.1,umber],[.28,r*1.26,copper],[.355,r*1.21,brass],[.399,r,umber],
  [h-.259,r,copper],[h-.218,r*1.13,brass],[h-.181,r*1.26,umber],[h-.109,r*1.241,brass],
  [h,r*1.09,gold],[h,r*.86,ink],[h-.214,r*.875,umber],[h-.318,0,ink]],12);
}
function ladle(b,x,z,s,room){
 // A pair of large wooden ladles rest behind the wheel, with one cracked
 // handle reinforced by two copper hoops. Placed beyond the playable edge.
 const at=t=>[x+s*t*.86,.146+t*1.08,z-t*.38];
 b.taper(at(0),at(1),.079,.119,'#86502f',10);
 for(const h of [.22,.36,.735])b.taper(at(h),at(h+.07),.131,.137,h>.5?brass:gold,9);
 const [px,py,pz]=at(1.07);
 b.ellipse(px,py,pz,.358,.155,.531,room===3?copper:'#c38a47',12);
 b.ellipse(px,py+.078,pz,.309,.085,.466,room===3?brass:'#633923',12);
}
function reliefGate(T,parent,b,room,gate,sz,light){
 const cx=gate.x,z=(gate.y-.35)*sz;
 const steel=room===3?'#434944':'#466560',stone=room===1?'#a7a574':room===2?'#95b6a4':'#91a089';
 // Large crock handles form the arch. It sits upstage of the trigger so
 // walking into the portal never puts the chef completely behind the masonry.
 for(const s of sides){
  const x=cx+1.12*s;
  b.turn(x,0,z,[[0,.52,ink],[.17,.52,steel],[.23,.43,stone],[.3,.41,copper],
   [.37,.35,gold],[.52,.31,steel],[1.04,.32,stone],[1.08,.361,ink],
   [1.19,.4,brass],[1.25,.37,stone],[1.27,0,stone]],8);
  b.turn(x,.4,z,[[0,.32,ink],[.048,.328,brass],[.11,.29,copper]],10);
  for(let i=0;i<5;i++){
   const a=i*Math.PI/10,d=(i+1)*Math.PI/10;
   const at=u=>[cx+s*Math.cos(u)*1.13,1.17+Math.sin(u)*1.14,z];
   b.taper(at(a),at(d),.34,.346,i%2?stone:steel,8);
   b.taper(at(d-.036),at(d+.012),.372,.36,i===4?gold:brass,8);
  }
  bow(b,t=>[cx+s*.94*Math.cos(t*1.57),1.19+.931*Math.sin(t*1.57),z+.206],.07,brass);
  for(const root of [0,.19]){
   const at=t=>[cx+s*(1.64-.91*t+.15*Math.cos(10*t+root*4)),.04+2.21*t,z+.21+.18*Math.sin(8*t+root*5)];
   for(let i=0;i<14;i++)b.taper(at(i/14),at((i+1.2)/14),.142-i*.008,.137-i*.008,root?'#69422c':'#795032');
  }
  crown(b,x+.05*s,1.43,z+.124,.90,s);crown(b,x+.31*s,.11,z+.21,.78,-s);
  const root=[[x+.33*s,.29,z+.22],[x+.674*s,.161,z+.498],[x+.94*s,.102,z+.51],[x+1.16*s,.016,z+.797]];
  for(let i=0;i<root.length-1;i++)b.taper(root[i],root[i+1],.148-.044*i,.104-.044*i,'#715032',7);
  crown(b,x+.773*s,.10,z+.365,.526,s+1);
  for(let j=0;j<3;j++){
   const dx=cx+s*(.41+.2*j),len=3+j%2*2;
   let p=[dx,2.36-.15*j,z+.31];
   for(let i=0;i<len;i++){
    const q=[dx+.045*Math.sin(i),p[1]-.125,p[2]+.018];
    b.taper(p,q,.015,.012,'#496335');
    b.blade(...q,i%2?0:3,.149,-.131,.065,'#416b3f',i%3?'#7e9940':'#bec950');p=q;
   }
  }
 }
 // Signature kettle finial and hanging acorn bead.
 vessel(b,cx,2.13,z,.37,'#428e76');
 b.ellipse(cx,2.829,z,.32,.101,.33,copper);b.ellipse(cx,2.95,z,.09,.077,.09,gold);
 b.taper([cx,2.18,z+.31],[cx,1.78,z+.31],.018,.019,brass);
 b.ellipse(cx,1.78,z+.31,.077,.13,.077,gold);
 const lock=carving(T),passage=carving(T);
 // Shut weathered slab is distinct from the lit, open tunnel.
 lock.ellipse(0,.9,0,1.23,1.14,.22,steel,20);
 lock.turn(0,0,0,[[.005,1.09,ink],[.2,1.07,steel],[.93,1.086,steel]],16,1,.18);
 for(const r of [.57,.65])bow(lock,t=>[r*Math.cos(t*tau),1.03+r*Math.sin(t*tau),.232],.044,r<.59?copper:brass,24);
 for(let j=0;j<8;j++){
  const a=j*tau/8;
  const at=r=>[r*Math.cos(a),1.03+r*Math.sin(a),.231];
  lock.taper(at(.24),at(.535),.046,.022,brass);
 }
 lock.ellipse(0,1.03,.25,.236,.236,.055,umber,12);
 lock.ellipse(0,1.03,.293,.149,.149,.066,gold,12);
 const door=close(T,lock,parent,'sealed-sun-wheel','stone');door.position.set(cx,0,z);
 for(let i=0;i<8;i++){
  const r=1-i*.115;
  passage.ellipse(0,.88,.11+.031*i,1.19*r,1.14*r,.024,
   ['#428b7f','#63c8b1','#7adaa7','#aedfa5','#dce599','#f8dc88','#ffdf89','#fff6d2'][i],20);
 }
 const tunnel=close(T,passage,parent,'through-the-furnace','light');tunnel.position.set(cx,0,z);
 const arrows=carving(T);
 for(const dz of [0,.32])pipe(arrows,[[-.34,0,dz],[0,0,dz-.27],[.34,0,dz]],.052,'#ffefaf');
 const cue=close(T,arrows,parent,'gate-entry','light');cue.position.set(cx,.062,gate.y*sz+.41);
 const gleam=light(cx,1.21,z+.47,'#ffe494',3.1);
 return (open,t)=>{
  door.visible=!open;tunnel.visible=cue.visible=gleam.visible=!!open;
  cue.position.z=gate.y*sz+.62+.08*Math.sin(t*3);
  gleam.material.opacity=.512+.134*Math.sin(t*3);
 };
}
function buildPerimeter(b,f,sz){
 const {room}=f.ruin,rand=workshopRandom(729+room),W=f.worldW,D=f.worldH*sz;
 // The perspective camera sees a little past the far parapet in portrait.
 // Several staggered rows of shaded foliage fill that sliver even at corners.
 const foliage=room===3?['#173c3d','#3a5a45','#5f7850']:['#173c3d','#335d47','#548153'];
 for(let i=-3;i<=14;i++){
  const z=-1.68+.29*Math.sin(1.83*i);
  b.ellipse(i,-.14,z-1.19,1.72,.58,1.88,foliage[0],7);
  b.ellipse(i+.46,.03,z,1.13,.61,.901,foliage[1],8);
  for(let j=-1;j<=1;j++){
   const x=i+j*.37,h=.22+.124*Math.cos(i*1.48+j);
   b.ellipse(x,.34,z+.25*j,.49,h,.478,foliage[2],7);
   b.blade(x,.45,z+.19*j,i*1.47+j,.48,.22,.19,'#254b3a',j?'#81a958':'#528746');
  }
 }
 // Different silhouettes along the perimeter: old jars, a pipe organ, the
 // giant braziers which bound the kiln. Keep all tall pieces off the walk mesh.
 for(const side of sides){
  const x=side<0?-.36:W+.36;
  for(let i=-1;i<=10;i++){
   const z=i*D/9;
   b.ellipse(x+side*1.21,-.11,z,1.27,.561,1.38,foliage[0],7);
   b.ellipse(x+side*.94,.178,z-.27,.691,.515,1.04,foliage[1],7);
  }
  for(let i=0;i<12;i++){
   const z=i*(D/11);
   b.turn(x,-.44,z,[[0,.86,ink],[.67,.78,'#42655c'],[.76,.77,'#719384'],[.79,0,'#6b8f75']],8,.81,1.2);
   if(i%3===1||i===0){
    if(room===2)for(let n=0;n<3;n++)organ(b,x,z+(n-1)*.42,.94+.45*n,.182);
    else if(room===1&&i%2===0)crumble(b,x,z,1.28,rand);
    else{
     const r=room===3?.688:.435;
     vessel(b,x,.32,z,r,room===3?copper:jade);crown(b,x,.32+1.66*r,z,r,rand());
    }
   }else crown(b,x,.29,z,.53+rand()*.51,i);
   if(i<11)b.taper([x+.36*(-side),.36,z],[x+.36*(-side),.36,z+D/11],.102,.102,copper,8);
  }
 }
 for(const z of [-.39,D+.52])for(let i=-1;i<=12;i++){
  const x=i+.22;
  b.turn(x,-.52,z,[[0,.84,ink],[.59,.72,'#435d58'],[.71,.65,'#76917a'],[.735,0,'#84a07f']],8,.91,1.17);
  const top=z<0,sgn=i<5?-1:1;
  if(top&&room===2&&i%4!==0){
   organ(b,x+.15,z,1.05+.65*Math.cos(i*1.912),.257);
   organ(b,x-.26,z+.07,.83+.41*Math.cos(i*.854),.148);
  }else if(top&&(i===3||i===8)){
   if(room===3){vessel(b,x,.18,z,.662,copper);crown(b,x,1.24,z,.842,i);}
   else ladle(b,x,z+.32,sgn,room);
  }else if((i+(top?0:3))%4===0)crumble(b,x,z,1.5,rand);
  else crown(b,x+.31*(rand()-.5),.21,z,.73+rand()*.68,rand()*4);
 }
 for(const s of sides){
  const x=W/2+s*1.96;
  if(room===1){
   vessel(b,x,.023,.43,.38,s===1?jade:copper);crown(b,x,.679,.43,.778,-s);
   crumble(b,x+s*.921,.427,.92,rand);
  }else if(room===2){
   bow(b,t=>[x+s*1.21*t,.29+.41*Math.sin(Math.PI*t),.242],.12,brass);
   for(let i=0;i<3;i++)crown(b,x+s*i*.524,.15,.426,.69-i*.075,i);
  }else{
   crumble(b,x,.41,.806,rand);
   ladle(b,x+s*.524,.383,s,room);
  }
 }
 for(const {x,y} of f.obstacles){
  const X=x+.5,Z=(y+.5)*sz;
  b.turn(X,.007,Z,[[0,.56,ink],[.128,.553,'#45675c'],[.201,.51,'#91ad93'],[.236,0,'#699884']],8,1,sz);
  if(room===2&&x===5){
   for(const n of [-1,0,1]){
    const h=n===0?.82:.43+rand()*.29,xx=X+n*.265;
    b.turn(xx,.216,Z,[[0,.146,copper],[h-.174,.122,brass],[h-.092,.148,umber],[h,.156,gold],[h,.109,ink],[h-.178,0,ink]],12);
   }
   crown(b,X,.208,Z+.246,.41,2);
  }else{
   vessel(b,X,.222,Z,.364,room===3?copper:jade);crown(b,X,.827,Z,.527,x+y);
  }
 }
}

function fire(T,parent,x,y,z,name,moon=false){
 const b=carving(T);
 const tongues=[[-.17,.03,.366,.12],[.146,0,.515,.11],[0,-.04,.75,.19],[.018,.113,.42,.132]];
 for(const [dx,dz,h,r] of tongues){
  const light=dz>.1,base=moon?'#22bcd7':light?'#ffd33d':'#f35812',tip=light?'#fffada':moon?'#9ef8ff':'#ffc849';
  b.turn(dx,0,dz,[[0,r*.75,base],[h*.21,r,light?'#fff2a0':moon?'#46d5f4':'#ff8c20'],[h*.59,r*.58,tip],[h*.89,r*.129,tip]],9);
  b.taper([dx,h*.49,dz],[dx+.085,h,dz],r*.62,0,tip,8);
 }
 const o=close(T,b,parent,name,'light');o.position.set(x,y,z);return o;
}
// Flush regulators replace solid pots in the walkable combat arena.
function stationPad(T,parent,b,point,sz,light){
 const x=point.x,z=point.y*sz,hot=point.kind==='sun',lit=hot?'#ffca6a':'#77fff0';
 const rim=carving(T),glyph=carving(T),aura=carving(T);
 b.turn(x,0,z,[[0,.627,ink],[.019,.623,brass],[.026,.552,ink],[.025,0,hot?'#793720':'#15474e']],20);
 for(let j=0;j<8;j++){
  const a=j*tau/8;
  bow(rim,t=>[x+.539*Math.cos(a+.68*t),.039,z+.541*Math.sin(a+.68*t)],.017,gold,6);
  bow(aura,t=>[x+.834*Math.cos(a+.662*t),.043,z+.831*sz*Math.sin(a+.662*t)],.04,lit,7);
  b.ellipse(x+.588*Math.cos(a),.042,z+.588*Math.sin(a),.046,.027,.043,brass,5);
  if(hot)pipe(glyph,[[x+.258*Math.cos(a),.049,z+.258*Math.sin(a)],[x+.428*Math.cos(a),.048,z+.428*Math.sin(a)]],.042,lit,5);
 }
 if(hot)glyph.ellipse(x,.044,z,.209,.028,.213,lit,12);
 else{
  bow(glyph,t=>[x-.287*Math.cos(t*4.512-1.45),.043,z+.287*Math.sin(t*4.512-1.45)],.064,lit,15);
  glyph.ellipse(x+.17,.044,z-.07,.084,.037,.081,lit,6);
 }
 close(T,rim,parent,point.kind+'-panel-ring');
 const emblem=close(T,glyph,parent,point.kind+'-emblem','light');
 const halo=close(T,aura,parent,point.kind+'-call','light');
 const pin=light(x,.112,z+.068,hot?'#ffad36':'#53ffff',2.34);
 return(s,t)=>{
  halo.visible=pin.visible=s.active||s.lit;
  halo.material.color.setScalar(.827+.136*Math.sin(t*5));
  pin.material.opacity=s.lit?.47:.291+.093*Math.sin(t*4.79);
  emblem.material.color.setScalar(s.active||s.lit?1:.712);
 };
}

function buildStove(T,parent,b,stove,gate,sz,light,ritual){
 const sun=stove.kind==='sun',tint=sun?'#d78734':'#418f9a',bright=sun?'#ffda66':'#91fbff';
 const {x,y}=stove,z=y*sz;
 b.turn(x,0,z,[[0,.452,ink],[.078,.527,umber],[.134,.457,brass],[.216,.378,umber],
  [.26,.399,tint],[.43,.489,tint],[.457,.526,umber],[.55,.526,brass],[.58,.452,gold],[.53,.439,umber],[.42,.382,ink],[.42,0,ink]],20);
 for(const s of sides){
  bow(b,t=>[x+s*(.42+.183*Math.sin(t*Math.PI)),.292+.244*t,z],.058,brass,8);
  b.ellipse(x+s*.478,.503,z,.059,.063,.073,cream);
 }
 // Glyph is a small die-cut brass sun or crescent set into a dark plaque.
 const disc=carving(T),glyph=carving(T),halo=carving(T),path=carving(T);
 disc.turn(0,0,0,[[-.045,0,umber],[-.045,.25,umber],[0,.287,brass],[.04,.277,gold],[.047,.235,ink],[.047,0,'#1d3037']],20);
 if(sun){
  glyph.ellipse(0,.066,0,.102,.04,.102,bright,14);
  for(let i=0;i<8;i++){
   const a=tau*i/8;
   glyph.taper([.14*Math.cos(a),.056,.14*Math.sin(a)],[.2*Math.cos(a),.056,.2*Math.sin(a)],.024,.015,bright,6);
  }
 }else{
  const at=t=>[-.127*Math.cos(t*4.51-1.52),.073,.117*Math.sin(t*4.51-1.52)+.028];
  for(let i=0;i<15;i++)glyph.taper(at(i/15),at((i+1.1)/15),Math.sin(i*Math.PI/15)*.062,Math.sin((i+1)*Math.PI/15)*.062,bright,8);
 }
 const mark=group(T,parent,x,.89,z);mark.rotation.x=.79;
 close(T,disc,mark,'stove-plaque');close(T,glyph,mark,stove.kind+'-emblem','light');
 for(let i=0;i<4;i++){
  const at=t=>[.8*Math.cos(t),0,.8*Math.sin(t)*sz];
  bow(halo,t=>at((i+.418*t+.31)*tau/4),.032,bright,9);
  halo.ellipse(...at(i*tau/4),.076,.042,.076,bright);
 }
 const pulse=close(T,halo,parent,stove.kind+'-call','light');pulse.position.set(x,.042,z);
 const flame=fire(T,parent,x,.475,z,stove.kind+'-flame',!sun);
 const glowCard=light(x,.845,z+.084,sun?'#ffb529':'#50eaff',1.837);
 const sparks=carving(T);
 for(let i=0;i<6;i++){
  const a=i*2.3999;
  sparks.ellipse(Math.cos(a)*.275,i*.119,Math.sin(a)*.275,.019,.048,.019,bright,5);
 }
 const embers=close(T,sparks,parent,stove.kind+'-sparks','light');
 let glow;
 if(!ritual){
  const ps=fluePath(stove,gate).map(([x,y])=>[x,.023,y*sz]);
  pipe(path,ps,.033,bright,6,true);
  path.ellipse(gate.x+(sun?-1.12:1.12),1.19,(gate.y-.35)*sz+.395,.14,.14,.067,bright,10);
  glow=close(T,path,parent,stove.kind+'-flue','light');
 }
 return (s,t)=>{
  if(glow)glow.visible=s.lit;
  flame.visible=s.lit;mark.visible=!s.lit;
  embers.visible=glowCard.visible=s.lit;
  glowCard.material.opacity=.632+.106*Math.sin(5*t+x);
  embers.position.set(x,.96+.116*Math.sin(t*3+x),z);embers.rotation.y=-t*1.43;
  const active=!s.lit&&s.active;
  pulse.visible=!!active;pulse.scale.setScalar(ritual?(sun?1.5/.8:1.039):1+.046*Math.sin(3*t));
  mark.scale.setScalar(active?1.24:.78);mark.position.y=active?1.01+.089*Math.sin(3*t):.611;
  for(const part of mark.children)part.material.color.setScalar(active?1:.31);
  flame.scale.y=1+.116*Math.sin(7*t+x);flame.rotation.z=.105*Math.sin(4*t);
 };
}

export function makeRuinCourt(T,parent,f,sine){
 const {gate,braziers,room}=f.ruin,sz=1/sine,W=f.worldW,D=f.worldH*sz;
 const texture=new T.CanvasTexture(paintCourtPaving(f));texture.colorSpace=T.SRGBColorSpace;
 const floor=new T.Mesh(new T.PlaneGeometry(W,D),new T.MeshStandardMaterial({map:texture,roughness:.95}));
 floor.name='glazed-paving';floor.receiveShadow=true;floor.position.set(W*.5,-.005,D*.5);
 floor.rotation.x=-Math.PI/2;parent.add(floor);
 const b=carving(T);
 const ritual=f.ruin.version===35;
 if(!ritual)buildPerimeter(b,f,sz);
 const resources=[texture],light=lanterns(T,parent,resources);
 const stage=ritual?makeRuinStage(T,parent,f,sz,b,{close,light,group,pipe,bow,fire}):null;
 const door=ritual?null:reliefGate(T,parent,b,room,gate,sz,light);
 const stoves=braziers.map(s=>f.maze?.id==='boss'?stationPad(T,parent,b,s,sz,light):buildStove(T,parent,b,s,gate,sz,light,ritual));
 close(T,b,parent,'masonry-and-copperwork','stone');
 parent.traverse(o=>{if(o.isMesh)resources.push(o.geometry,o.material);if(o.isInstancedMesh)resources.push(o);});
 return {resources,update(t,state,reduced){
  const current=state.ruin,time=reduced?0:t;
  if(stage)stage(time,state,reduced);else door(current.gate.open,time);
  for(let i=0;i<stoves.length;i++)stoves[i](current.braziers[i],time);
 }};
}

// Rounded guardian in celadon slip, with four planted feet, pot handles for
// horns and a hinged lid. The forge and expression remain legible overhead.
export function makeRuinGuardian(T,parent){
 const root=group(T,parent),hull=group(T,root),head=group(T,hull,0,.812,.539);
 head.scale.setScalar(1.074);
 const base=carving(T),mask=carving(T),lid=carving(T),coals=carving(T);
 const clay='#27675e',glaze='#66b9a9',deep='#153e40',lacquer='#bc4927';
 root.name='kiln-guardian';
 base.turn(0,0,-.105,[[.19,0,umber],[.22,.43,umber],[.31,.61,brass],
  [.46,.761,clay],[.59,.834,jade],[.9,.86,glaze],[1.134,.789,jade],[1.19,.701,clay],
  [1.24,.685,umber],[1.289,.761,copper],[1.36,.773,brass],[1.401,.713,gold],
  [1.36,.624,umber],[1.29,.571,ink],[1.286,0,'#ff4724']],24,1,.97);
 for(let i=0;i<18;i++){
  const a=i*tau/18;
  const point=(r,y)=>[r*Math.cos(a),y,-.105+r*Math.sin(a)*.97];
  base.taper(point(.82,.625),point(.873,.83),.047,.064,brass,6);
  base.taper(point(.873,.83),point(.847,1.035),.064,.008,gold,6);
  base.ellipse(...point(.782,1.336),.041,.045,.041,cream,8);
 }
 close(T,base,hull,'guardian-celadon');
 const backFire=fire(T,hull,0,1.335,-.103,'guardian-draft');
 lid.turn(0,0,0,[[0,.548,ink],[.034,.697,umber],[.086,.709,brass],[.131,.654,gold],
  [.166,.612,deep],[.19,.595,clay],[.254,.48,jade],[.285,.238,glaze],[.302,.192,brass],
  [.345,.12,umber],[.392,.116,copper],[.397,0,copper]],24);
 for(let i=0;i<10;i++){
  const a=i*tau/10;
  lid.taper([.237*Math.cos(a),.294,.237*Math.sin(a)],[.536*Math.cos(a),.243,.536*Math.sin(a)],.017,.04,brass,6);
 }
 lid.ellipse(0,.435,0,.142,.11,.142,gold,12);
 for(let i=0;i<3;i++)lid.blade(0,.485,0,i*tau/3+.44,.255,.21,.085,'#497345','#b5cb4d');
 const cover=close(T,lid,hull,'lift-off-lid');cover.position.z=-.105;
 mask.ellipse(0,0,0,.67,.519,.449,glaze,20);
 mask.ellipse(0,-.031,.223,.592,.404,.319,deep,20);
 mask.ellipse(0,-.105,.314,.555,.31,.262,'#422924',18);
 mask.ellipse(0,-.192,.506,.308,.188,.087,copper,16);
 mask.ellipse(0,-.183,.54,.249,.141,.078,'#472422',16);
 coals.ellipse(0,-.18,.615,.206,.096,.03,'#ff8426',14);
 coals.ellipse(0,-.202,.635,.146,.047,.021,'#fff49a',12);
 // A curved lip, glazed brows and paired biscuit cheek spirals.
 for(const s of sides){
  mask.ellipse(s*.335,-.099,.483,.137,.135,.085,cream,12);
  mask.ellipse(s*.378,-.118,.549,.056,.066,.029,brass,10);
  mask.ellipse(s*.267,.078,.48,.132,.14,.07,ink,12);
  coals.ellipse(s*.267,.076,.55,.079,.095,.031,'#ffce52',12);
  mask.ellipse(s*.261,.076,.578,.036,.064,.013,ink,9);
  coals.ellipse(s*.24,.104,.593,.021,.021,.014,'#fff9b8',8);
  const arc=t=>[s*(.065+.44*t),.177+.124*t+.052*Math.sin(Math.PI*t),.499-.191*t*t];
  bow(mask,arc,.061,brass,10);mask.ellipse(...arc(0),.06,.063,.063,gold,8);
  mask.ellipse(s*.53,-.015,.241,.171,.241,.151,brass,12);
  mask.ellipse(s*.581,.014,.326,.079,.121,.079,lacquer,10);
  mask.taper([s*.176,-.088,.597],[s*.156,-.21,.618],.048,.008,cream,8);
 }
 mask.ellipse(0,.003,.554,.14,.097,.084,ink,14);
 mask.ellipse(-.03,.041,.637,.053,.018,.012,brass,8);
 mask.taper([0,.321,.395],[0,.157,.552],.089,.009,gold,8);
 close(T,mask,head,'guardian-lion-mask');
 const eyes=close(T,coals,head,'ember-eyes','light');
 const horns=sides.map(s=>{
  const horn=carving(T);
  // Spiral handles swivel out like ears before a cross attack.
  const at=t=>{
   const a=t*tau*.854-.532,r=.32-.15*t;
   return [s*(.218+r*Math.sin(a)),.298-r*Math.cos(a),-.13+.149*t];
  };
  for(let i=0;i<23;i++)horn.taper(at(i/23),at((i+1.17)/23),.11-i*.0019,.109-i*.002,i%7===1?gold:i<7?copper:brass,9);
  horn.ellipse(...at(1),.085,.085,.088,cream,10);
  horn.ellipse(0,0,-.112,.183,.17,.162,deep,12);
  const o=close(T,horn,head,'scroll-horn');o.position.set(s*.508,.067,-.092);return o;
 });
 const legs=[];
 for(const s of sides)for(const front of sides){
  const foot=carving(T);
  foot.turn(0,0,0,[[.016,.196,umber],[.061,.261,umber],[.176,.278,clay],
   [.26,.246,jade],[.303,.255,brass],[.374,.246,gold],[.415,.235,deep],[.511,.266,jade],[.65,.19,glaze],[.686,0,glaze]],14,1,1.15);
  for(const n of [-1,0,1])foot.ellipse(n*.126,.107,.227+.04*(1-Math.abs(n)),.08,.079,.113,cream,10);
  const o=close(T,foot,root,'guardian-paw');o.position.set(s*.6,0,front*.53-.04);
  legs.push({o,s,front});
 }
 const {ownedMats,ownedGeos}=root.userData={ownedMats:[],ownedGeos:[]};
 root.traverse(o=>{if(o.isMesh){ownedMats.push(o.material);ownedGeos.push(o.geometry);}});
 root.userData.pose=(e,f,time,reduced)=>{
  const t=reduced?0:time,phase=e.kilnPhase===2,stunned=e.stagger?.open?1:0;
  const signal=kilnSignal(e),attack=signal?.atk,impact=(e.kilnFlash?.ttl||0)/.35;
  const q=signal&&!signal.impact?Math.sin(signal.q*Math.PI*.5):0;
  const echo=attack?.kind==='echo'?q:0,cross=attack?.kind==='cross'?q:0,roar=attack?.kind==='roar'?q:0;
  const awake=e.kilnAwake||!!attack||phase;
  const breath=Math.sin(t*(phase?4.1:2.67)),pulse=phase?.038:.022;
  const hit=Math.min(1,(e.hurtFx||0)/.36),fall=e.hp>0?0:1-Math.min(1,(e.deathFx||0)/.65);
  const gain=reduced?.33:1;
  root.scale.setScalar(.955*(1-fall*fall*.92));
  // Rotate the head only within the shoulder joint. The guardian is anchored,
  // so swivelling the whole model towards the player would slide all four feet.
  const aim=attack?.aim||f.pos;
  head.rotation.y=Math.max(-.58,Math.min(.58,(aim.x-e.x)*.14))*(1-stunned);
  head.rotation.x=-.612+.26*stunned+(awake?0:.145)-.169*roar-.093*cross+.077*impact;
  head.rotation.z=stunned?-.155:.029*Math.sin(t*2.1);
  hull.position.y=gain*(pulse*breath+.145*echo+.067*roar-.087*impact)-.104*stunned-.06*fall;
  hull.rotation.x=gain*(-.144*echo+.09*impact+.072*hit)+.093*stunned;
  hull.rotation.z=gain*(cross*.11+roar*.034*Math.sin(t*19)+stunned*.055*Math.sin(t*5));
  hull.scale.y=1+gain*(.019*breath+.057*roar-.116*impact-.078*hit)-.172*fall;
  for(const {o,s,front} of legs){
   const raise=front>0?echo:0;
   o.position.y=raise*gain*(s>0?.37:.25);
   o.rotation.x=raise*gain*.22;o.rotation.z=-s*cross*.13*gain;
  }
  for(let i=0;i<2;i++)horns[i].rotation.z=sides[i]*gain*(-.68*cross+.082*breath+.21*stunned);
  const lift=phase?.1:0;
  cover.position.y=1.34+lift+gain*(.066*echo+.192*cross+.454*roar+.04*breath*phase+.083*impact);
  cover.rotation.z=-.132*gain*(q+lift)*Math.sin(t*11);cover.rotation.y=.06*Math.sin(3*t);
  backFire.visible=!!(phase||q||impact);
  backFire.scale.set(2.04,.621+.61*roar+.142*q+.071*breath,2.09);
  eyes.material.color.set(stunned?'#ea7845':phase?'#ffad60':'#fff8eb');
  for(const m of ownedMats)if(m.emissive){
   m.emissive.set(hit>.01?'#fff1cd':'#fb6131');
   m.emissiveIntensity=hit>.01?hit*gain*.73:.063*q+(phase?.082:0);
  }
 };
 return root;
}
