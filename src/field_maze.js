// Shared hand-laid floor of the eleven-room kiln. Only immutable masonry and
// water are cached. All gates, bridges, hazards and items read live room state.
const turn=Math.PI*2;
const compass={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]};
const floors={
 entry:['#558144','#a0b951','#b4c467','#87aa48','#efce87','#ffe199'],
 hub:['#897656','#c8ac7c','#d8bc8b','#c1a677','#805438','#b36c37'],
 mill:['#71482d','#bc8151','#b67a46','#a96c3f','#492e29','#ffc361'],
 forge:['#582f29','#905147','#9a5c4b','#884b45','#ff9046','#d59a54'],
 pond:['#37695e','#7d9b77','#72987b','#95aa86','#7ad4b0','#bcefc8'],
 cistern:['#1b3d55','#407087','#457c92','#397387','#83b9c5','#a2e7e6'],
 gallery:['#404d58','#70746f','#837d6e','#7c796f','#dead60','#ffda80'],
 heart:['#492630','#793b39','#844338','#914a43','#f8b75a','#f8e990'],
 garden:['#466541','#84ae55','#7ba246','#8bbd60','#ffe6a6','#fff0b1'],
 vault:['#362541','#6d4c62','#795971','#694a61','#c89058','#ffd478']
};
const hot='#ffbd48',cold='#8ffcea',night='#22383e';
function oval(c,x,y,w,h,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,turn);c.fill();
}
function gleam(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 oval(c,x,y,r,r,g);
}
function stroke(c,p,w,tint){
 c.beginPath();for(const [x,y] of p)c.lineTo(x,y);
 c.lineWidth=w;c.strokeStyle=tint;c.stroke();
}
function ring(c,x,y,r,w,tint){
 c.beginPath();c.arc(x,y,r,0,turn);c.strokeStyle=tint;c.lineWidth=w;c.stroke();
}
function stamp(c,x,y,r,type,col){
 c.save();c.translate(x,y);c.scale(r,r);
 if(type==='moon'){
  c.beginPath();c.arc(0,0,.93,-.21,4.86);c.bezierCurveTo(-.44,.08,.33,.34,.91,-.22);c.fillStyle=col;c.fill();
  stroke(c,[[.43,-.8],[.43,-.3]],.11,col);stroke(c,[[.22,-.55],[.64,-.55]],.11,col);
 }else if(type==='sun'){
  oval(c,0,0,.57,.57,col);
  for(let i=0;i<8;i++){c.rotate(turn/8);stroke(c,[[0,.73],[0,1]],.127,col)}
 }else if(type==='well'||type==='ladle'){
  c.beginPath();c.moveTo(0,-1);c.bezierCurveTo(-2,1.59,2,1.59,0,-1);c.fillStyle=col;c.fill();
 }else if(type==='reset'){
  c.beginPath();c.arc(0,0,.76,-.49,4.54);c.lineWidth=.233;c.strokeStyle=col;c.stroke();stroke(c,[[-.41,-1],[.07,-.75],[-.22,-.28]],.207,col);
 }else if(type==='cart'||type==='plate'){
  stroke(c,[[-.74,-.48],[.74,-.48],[.55,.19],[-.55,.19],[-.74,-.48]],.186,col);
  for(const s of [-1,1])oval(c,.387*s,.58,.16,.16,col);
 }else if(type==='switch'||type==='valve'){
  ring(c,0,0,.84,.18,col);for(let i=0;i<6;i++){c.rotate(turn/6);stroke(c,[[0,0],[.84,0]],.12,col)}
 }else if(type==='hammer'){
  stroke(c,[[-.43,.79],[.37,-.56]],.31,col);stroke(c,[[-.35,-.92],[1,-.19]],.51,col);
 }else if(type==='bell'||type==='note'){
  ring(c,0,0,.72,.162,col);ring(c,0,0,.19,.142,col);
  for(let j=0;j<8;j++){c.rotate(turn/8);stroke(c,[[0,.22],[0,.93]],.087,col)}
 }else if(type==='lock'){
  ring(c,0,-.28,.43,.216,col);c.fillStyle=col;c.fillRect(-.63,-.14,1.26,.96);
  stroke(c,[[0,.24],[0,.5]],.176,night);
 }else{
  for(let i=0;i<6;i++){c.rotate(turn/6);oval(c,0,.52,.169,.43,col)}
 }
 c.restore();
}
// Faces, inset joints and broad colour variation are painted together to keep
// the number of ground draws constant on phones regardless of the room area.
// Inlaid paths are permanent wear in the tiles, including the return
// track worn into the west workshop. They are never part of the collider.
function serviceRoutes(c,id){
 const pressure=(path,hue)=>{
  for(const [w,colour] of [[.239,'#41282a70'],[.174,'#c494618d'],[.105,'#4c313cb0'],[.055,hue]])stroke(c,path,w,colour);
  for(const [x,y] of path){
   oval(c,x,y,.157,.157,'#55352c');ring(c,x,y,.113,.045,'#ca9053');
   oval(c,x,y,.064,.064,hue);
  }
 };
 if(id==='mill'){
  const route=[[7.5,14.5],[7.5,8.5],[14.5,8.5]];
  stroke(c,route,.57,'#4a19112c');
  for(let j=0;j<35;j++){
   const u=j*.38,y=14.5-Math.min(u,6),x=7.5+Math.max(0,u-6);
   const a=u<6?.311:0,b=.311-a;
   stroke(c,[[x-a,y-b],[x+a,y+b]],.081,'#692c1f85');
   for(const s of [-1,1])oval(c,x+a*s*.81,y+b*s*.81,.048,.048,'#ecc17c75');
  }
  for(const d of [-.172,.172]){
   const runner=[[7.5+d,14.5],[7.5+d,8.5+d],[14.5,8.5+d]];
   stroke(c,runner,.098,'#422d26aa');stroke(c,runner,.057,'#f8c77892');
  }
  ring(c,7.5,8.5,.35,.097,'#76422a');
  stamp(c,7.5,8.5,.34,'valve','#db9a53');
 }else if(id==='vault'){
  // Scuff marks on the two bumpers leave the rest of the solution to the chef.
  for(const [x,y] of [[16.5,7.5],[10.5,7.5],[10.5,14.5]]){
   for(const d of [-.213,.213])stroke(c,[[x+d,y-.393],[x+d,y+.32]],.084,'#2e172b65');
   ring(c,x,y,.36,.056,'#d4a06770');
  }
 }else if(id==='forge'){
  pressure([[12.5,3.5],[12.5,5.61]],'#fec565');
  for(const s of [-1,1])pressure([[12.5+1.3*s,6.07],[12.5+1.3*s,7.72],[12.5+6.6*s,7.72]],'#ee7739');
 }else if(id==='heart'){
  for(const s of [-1,1]){
   const hue=s>0?'#66dbce':'#ed983b';
   pressure([[11.5,6.5],[11.5+s*1.565,6.5],[11.5+s*1.565,7.76],[11.5+s*6,7.76],[11.5+s*6,13.5]],hue);
   pressure([[11.5+s*6,13.5],[11.5+s*6,17.5]],hue);
  }
 }else if(id==='gallery'){
  for(const s of [-1,1])pressure([[13.5+s*4,10.5],[13.5+s*4,9.424],[13.5,9.424]],s<0?'#ee7739':'#75dfdb');
 }else if(id==='hub'){
  for(const s of [-1,1])pressure([[11.5+s*4,7.5],[11.5+s*4,10.5],[11.5+s*2,10.5]],s<0?'#ed983b':'#54d4b4');
 }
}
function paving(c,f){
 const {worldW:w,worldH:h}=f,room=f.ruin,id=room.mazeId,p=floors[id]||floors.hub;
 const green=id==='entry'||id==='garden',wood=id==='mill',vault=id==='vault',west=id==='forge'||id==='heart';
 let seed=5277+w*100+h;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const cx=w/2,cy=h/2;
 c.lineJoin='round';c.lineCap='round';c.fillStyle=p[0];c.fillRect(0,0,w,h);
 const stone=(x,y,a,b,tint)=>{
  const cut=.028+rand()*.067;
  c.beginPath();c.moveTo(x+cut,y);c.lineTo(x+a-cut,y);c.lineTo(x+a,y+cut);
  c.lineTo(x+a,y+b-cut);c.lineTo(x+a-cut,y+b);c.lineTo(x+cut,y+b);c.lineTo(x,y+b-cut);c.lineTo(x,y+cut);c.closePath();
  c.fillStyle=tint;c.fill();
  stroke(c,[[x+.031,y+b-.16],[x+.031,y+cut],[x+cut,y+.026],[x+a-.107,y+.026]],.029,'#fffad02b');
  stroke(c,[[x+.12,y+b-.029],[x+a-.12,y+b-.029]],.046,'#2b201225');
 };
 if(green){
  c.fillStyle=p[1];c.fillRect(0,0,w,h);
  for(let i=0;i<w*h*.5;i++)gleam(c,rand()*w,rand()*h,.4+rand()*2,rand()<.5?'#4a843775':'#e7cf5350');
  for(let i=0;i<w*h*2;i++){
   const x=rand()*w,y=rand()*h;
   if(rand()<.15)oval(c,x,y,.091,.061,'#745c2944');
   else for(let j=0;j<3;j++)stroke(c,[[x+j*.034,y],[x+j*.044-.03,y-.044-rand()*.12]],.033,j===1?'#4475366a':'#fff89f66');
  }
 }else if(wood){
  for(let y=0;y<h;y+=.52){
   for(let x=-rand()*2;x<w;x+=2.79){
    stone(x,y,2.754,.49,p[1+Math.floor(rand()*3)]);
    for(let n=0;n<4;n++){
     const v=y+.068+n*.089;
     stroke(c,[[x+.1,v],[x+.87,v-.024],[x+1.17,v+.027],[x+1.53,v-.024],[x+2.26,v]],.018,'#462f2050');
    }
    for(const u of [.124,2.626])oval(c,x+u,y+.24,.044,.039,'#56342c');
   }
  }
 }else{
  for(let y=0;y<h;y++)for(let x=-(y%2)*.74;x<w;x+=1.49){
   stone(x,y,1.46,.973,p[1+Math.floor(rand()*3)]);
   if(rand()<.28)stroke(c,[[x+.73,y],[x+.8,y+.116],[x+.66,y+.196],[x+.72,y+.29]],.017,'#2b231c39');
   if(rand()<.15)for(let j=0;j<5;j++)oval(c,x+.32+.33*rand(),y+.36+rand()*.41,.036,.019,'#37281d38');
  }
 }

 // Long winding footpaths at the ford and in the greenhouse. Irregular
 // flagstones sit on the walked edge, not across the water or solid rock.
 if(green){
  const paths=id==='entry'?[
   [[10.5,23],[10.5,18.65],[9.69,17.53],[6.04,16.4],[4.51,15.42],[4.52,13.32]],
   [[9.72,17.95],[11.27,16.25],[12.05,13.7],[13.5,12.09],[13.58,8.12],[13.83,4.36],[13.01,3.01],[10.5,2.52]]
  ]:[[[2.41,10.49],[6.06,10.47],[6.54,13.48],[8.41,16.32],[13.08,17.58],[15.38,16.42],[15.56,10.43],[20.56,10.51]]];
  for(const path of paths){
   for(const [w,col] of [[2.47,'#5989426b'],[2.157,'#bdaf594a'],[2.041,'#ccb96f'],[1.689,'#dfc97f'],[1.387,'#f0d990']])stroke(c,path,w,col);
   for(let k=1;k<path.length;k++){
    const [x,y]=path[k-1],[xx,yy]=path[k],d=Math.hypot(xx-x,yy-y);
    for(let u=.13;u<d;u+=.19+rand()*.32){
     const dx=(xx-x)/d,dy=(yy-y)/d;
     const r=(rand()<.5?-1:1)*(.691+.416*rand()),a=x+u*dx-r*dy,b=y+u*dy+r*dx;
     oval(c,a,b,.118+.092*rand(),.097,'#8a652a53');
     oval(c,a,b-.036,.126,.075,'#fcdf91');
     oval(c,x+u*dx+rand()*.55,y+u*dy,.069,.042,'#b5975064');
    }
   }
  }
  for(let n=0;n<36;n++){
   const x=rand()*w,y=rand()*h;
   for(let j=0;j<7;j++){
    const a=x+.52*Math.cos(j*2.4),q=y+.34*Math.sin(j*2.4);
    oval(c,a,q,.073,.035,'#5b802c');
    oval(c,a,q-.056,.059,.052,j%2?'#ffe19d':'#e8812c');
   }
  }
 }
 // The wall casts from the upper left to lower right. Coloured pools of
 // light on the path correspond to lamp brackets and shoreline.
 for(const q of room.terrain){
  if(q.kind==='wall'||q.kind==='rock'){
   gleam(c,q.x+.679,q.y+.776,1.801,'#21322883');
   if((q.x+q.y)%4===1)gleam(c,q.x+.52,q.y+1.13,1.533,'#ffc96764');
  }else if(q.kind==='lava')gleam(c,q.x+.5,q.y+.5,1.582,'#ff722c7d');
  else if(q.kind==='water')gleam(c,q.x+.5,q.y+.5,1.281,'#2ddab069');
 }
 if(!green&&!wood){
  // Alternating cut-stone bands on either side of an old processional road.
  for(const a of [-1,1]){
   for(const offset of [1.931,2.045]){
    const v=a*offset;
    for(const s of [-1,1]){
     stroke(c,[[cx+v,cy+2.42*s],[cx+v,cy+h*.5*s]],.038,p[4]+'94');
     stroke(c,[[cx+2.42*s,cy+v],[cx+w*.5*s,cy+v]],.038,p[4]+'94');
    }
   }
   for(let s=3;s<w*.5-.6;s+=1.52)for(const j of [-1,1]){
    const v=a*1.99;
    for(const [x,y] of [[cx+v,cy+s*j],[cx+s*j,cy+v]]){
     c.save();c.translate(x,y);c.rotate(.7854);
     c.fillStyle=p[0];c.fillRect(-.115,-.115,.23,.23);
     c.fillStyle=p[4];c.fillRect(-.076,-.076,.152,.152);c.restore();
    }
   }
  }
 }
 const emblems={hub:'bell',mill:'cart',gallery:'bell',heart:'sun',pond:'well',forge:'hammer',cistern:'moon',garden:'note',vault:'note',entry:'sun'};
 c.save();c.globalAlpha=id==="entry"?0:.63;
 for(const r of [1.72,2.18,2.28])ring(c,cx,cy,r,.048,p[4]);
 for(let j=0;j<24;j++){
  const a=j*turn/24;
  oval(c,cx+Math.sin(a)*1.944,cy+Math.cos(a)*1.944,.082,.082,p[4]);
 }
 stamp(c,cx,cy,1.36,emblems[id],p[4]);c.restore();
 for(const d of room.doors){
  const [dx,dy]=compass[d.dir];const x=d.x-dx*.54,y=d.y-dy*.54;
  for(const u of [-1,1]){
   stroke(c,[[x+u*dy*.68,y-u*dx*.68],[x+u*dy*.68-dx*1.21,y-u*dx*.68-dy*1.21]],.053,p[5]);
  }
  // Direction markers belong to the live door, so locked gates have no arrows.
 }
 serviceRoutes(c,id);
 const cells=room.terrain;
 for(const o of cells){
  if(o.kind==='wall'||o.kind==='rock'||o.kind==='vine'){
   gleam(c,o.x+.51,o.y+.62,1.21,'#1722299f');
  }
 }
 for(const o of room.props)if(o.kind!=='bridge'&&o.kind!=='cart'){
  const pos=o.body||o;
  gleam(c,pos.x,pos.y,.882,'#1a1016a9');
  if(o.kind==='pipe')continue;
  ring(c,pos.x,pos.y,.657,.031,p[4]+'be');
  for(let j=0;j<8;j++)oval(c,pos.x+.658*Math.cos(turn*j/8),pos.y+.658*Math.sin(turn*j/8),.041,.041,p[5]);
 }
 const water=new Set(cells.filter(o=>o.kind==='water').map(o=>o.x+','+o.y));
 for(const o of cells)if(o.kind==='water'){
  const {x,y}=o;
  c.fillStyle=id==='cistern'?'#1e5f8a':'#228886';c.fillRect(x-.016,y-.016,1.032,1.032);
 }
 for(const o of cells)if(o.kind==='water'){
  const {x,y}=o;
  for(const [dx,dy] of Object.values(compass))if(!water.has((x+dx)+','+(y+dy))){
   c.save();c.translate(x+.5+dx*.5,y+.5+dy*.5);c.rotate(Math.atan2(dy,dx));
   const g=c.createLinearGradient(-.48,0,0,0);g.addColorStop(0,'#12384300');g.addColorStop(.73,'#072a3973');g.addColorStop(1,'#13373fd1');
   c.fillStyle=g;c.fillRect(-.48,-.5,.48,1);
   stroke(c,[[-.081,-.52],[-.056,-.26],[-.126,.09],[-.071,.52]],.042,'#92fff1a8');c.restore();
  }
  for(let j=0;j<2;j++){
   const a=x+rand()*.75,b=y+rand();
   stroke(c,[[a,b],[a+.21,b-.037],[a+.3,b]],.026,'#61fff074');
  }
 }
 // Molten rivers flow under the bridges. Clip a common winding current to
 // the hazard footprint instead of repeating a bright pattern on every tile.
 const lava=cells.filter(k=>k.kind==='lava');
 if(lava.length){
  c.save();c.beginPath();
  for(const {x,y} of lava)c.rect(x,y,1,1);
  c.clip();c.fillStyle='#bc361f';c.fillRect(0,0,w,h);
  for(let i=0;i<h*3;i++){
   const path=[];
   for(let n=0;n<=w*5;n++){
    const u=n*.2;
    path.push([u,i*.333+.09*Math.sin(u+i*.78)+.13*Math.sin(u*2.36+i*.51)+.07*Math.cos(u*3.78)+rand()*.026]);
   }
   stroke(c,path,.169,'#e65b23');stroke(c,path,.051,'#ffa634');
  }
  for(const {x,y} of lava){
   const u=x+rand(),v=y+rand();
   gleam(c,u,v,.837,'#ffb528ef');
   for(let k=0;k<4;k++){
    const p=x+rand(),r=y+rand();
    oval(c,p,r,.053,.032,'#ffcc66');
   }
   const radius=.082+.133*rand();
   oval(c,u,v,radius*1.48,radius,'#ffda65');oval(c,u,v-.04,radius*1.39,radius*.81,'#ad3f1e');
   for(const [dx,dy] of Object.values(compass)){
    if(lava.some(q=>q.x===x+dx&&q.y===y+dy))continue;
    const a=x+.5+dx*.467,m=y+.5+dy*.467;
    stroke(c,[[a-dy*.51,m+dx*.51],[a+dy*.51,m-dx*.51]],.11,'#6a2e20');
   }
  }
  c.restore();
 }
 for(let i=0;i<w*h*.063;i++){
  const x=rand()*w,y=rand()*h;
  gleam(c,x,y,1.82+rand()*2.12,west||vault?'#ffd78336':green?'#fff4a14f':'#fff5be29');
 }
 const tint=c.createLinearGradient(0,0,w,h);
 tint.addColorStop(0,'#26394174');tint.addColorStop(.55,'#fffbd407');tint.addColorStop(1,'#2f1f387b');
 c.fillStyle=tint;c.fillRect(0,0,w,h);
 if(green||id==='pond'||id==='hub'){
  for(let n=0;n<82;n++){
   const x=rand()*w,y=rand()*h;gleam(c,x,y,.631+.741*rand(),'#24462d42');
   for(let j=0;j<6;j++)oval(c,x+rand()*1.53-.76,y+rand()*1.11-.55,.131,.082,'#34533817');
  }
 }
}
let lastRoom=null,floorCanvas=null;
export function paintMaze2D(f){
 const key=f.ruin.mazeId+':'+f.ruin.terrain.length+':'+!!f.ruin.stationBodies;
 if(floorCanvas&&lastRoom===key)return floorCanvas;
 const g=document.createElement('canvas'),sc=Math.min(64,Math.floor(1536/Math.max(f.worldW,f.worldH)));
 g.width=sc*f.worldW;g.height=sc*f.worldH;
 const c=g.getContext('2d');c.scale(sc,sc);paving(c,f);
 lastRoom=key;floorCanvas=g;return g;
}
// The canvas version remains playable offline and during WebGL recovery.
function coachSilhouette(c,f,t){
 const path={hub:[9.24,13.76,14.16,.53],mill:[1.018,9.932,6.025,.8],gallery:[11.122,15.868,15.002,.151]}[f.ruin.mazeId];
 if(!path)return;
 const [left,right,z,start]=path,on=f.maze.flags.sun||f.maze.flags.coal;
 c.save();
 for(const y of [z-.3,z+.3])stroke(c,[[left,y],[right,y]],.137,'#215655');
 for(let x=left+.111;x<right;x+=.524)stroke(c,[[x,z-.454],[x,z+.456]],.085,'#a87341');
 const offset=on?.5+.486*Math.sin(t*.84*(f.ruin.mazeId==='gallery'?-1:1)):start;
 c.translate(left+1+(right-left-2)*offset,z);
 oval(c,0,.09,.864,.417,'#18262575');
 for(const x of [-.488,.488]){oval(c,x,0,.155,.146,'#392330');oval(c,x,0,.073,.076,'#f6b55d')}
 for(const [x,y,w,h,tint] of [[-.715,-.654,1.43,.58,'#28675a'],[-.745,-.402,1.49,.068,'#f7bb68'],[-.801,-.876,1.602,.241,'#9b3527'],[-.839,-.914,1.678,.158,'#de5832']]){
  c.fillStyle=tint;c.fillRect(x,y,w,h);
 }
 for(const x of [-.58,-.169,.242]){c.fillStyle='#ffe296';c.fillRect(x,-.64,.338,.211)}
 stamp(c,0,-.225,.157,'bell','#e8b054');c.restore();
}
function token(c,o,t){
 const {x,y}=o.body||o,{kind,lit}=o;
 const hue=(kind==='moon'||kind==='ladle'||kind==='well'||kind==='valve')?cold:hot;
 if(kind==='bridge'){
  c.fillStyle='#815836';c.fillRect(x-.5,y-.5,1,1);
  for(let i=0;i<3;i++){c.fillStyle='#cd955a';c.fillRect(x-.45,y-.49+i*.33,.9,.29)}
  return;
 }
 if(kind==='pipe'){
  oval(c,x,y,.463,.463,o.active?'#ffd579':'#365057');
  oval(c,x,y,.39,.39,'#354546');
  for(const point of o.links){
   const [a,b]=compass[point];
   for(const [w,col] of [[.32,'#d88e47'],[.169,lit?cold:'#183f49']])stroke(c,[[x,y],[x+a*.51,y+b*.51]],w,col);
  }
  return;
 }
 const taken=lit&&['hammer','ladle','note','seal'].includes(kind);
 oval(c,x,y+.075,.504,.438,'#0b252880');
 if(lit||!taken&&['hammer','ladle','note'].includes(kind))gleam(c,x,y-.06,.855,hue+'aa');
 const z=kind==='plate'?y:y-.223;
 oval(c,x,z,.423,.392,kind==='plate'?'#644021':'#935733');
 oval(c,x,z-.045,.383,.354,taken?'#615040':lit?'#117a67':'#273734');
 ring(c,x,z-.045,.368,.044,lit?cold:'#f1bb66');
 if(taken)return;
 stamp(c,x,z-.055,.277,kind==='seal'?(o.type==='ice'?'hammer':'ladle'):kind,lit?'#f1ffde':hue);
 if(!lit&&['hammer','ladle','note','sun','valve','switch','bell'].includes(kind)){
  const p=.051*Math.cos(t*2.8);
  stroke(c,[[x-.116,y-.898+p],[x,y-.764+p],[x+.116,y-.898+p]],.063,'#fffed7');
 }
}
export function drawMazeHints(c,f,t){
 const r=f.ruin,p=floors[r.mazeId]||floors.hub;
 c.save();c.lineJoin='round';c.lineCap='round';
 c.drawImage(paintMaze2D(f),0,0,f.worldW,f.worldH);
 for(const o of r.terrain){
  const x=o.x+.5,y=o.y+.5;
  if(o.kind==='water'){
   const q=Math.sin(x*11+y*3+t*2.8);
   stroke(c,[[x-.212+.181*q,y],[x+.133+.19*q,y-.03]],.03,'#b3fff689');continue;
  }
  if(o.kind==='lava'){
   gleam(c,x+Math.sin(t+x)*.25,y,.422,'#ffbd427b');continue;
  }
  if(o.kind==='bars'){
   for(let j=-1;j<=1;j++)stroke(c,[[x+j*.254,y+.21],[x+j*.254,y-.76]],.113,'#463631');
   stroke(c,[[x-.51,y-.32],[x+.51,y-.32]],.13,'#cd7838');continue;
  }
  if(o.kind==='rock'||o.kind==='vine'){
   oval(c,x,y,.522,.43,'#485640');oval(c,x,y-.21,.46,.396,o.kind==='vine'?'#62ae46':'#9b9576');
   oval(c,x-.126,y-.38,.26,.145,'#ffefaa57');continue;
  }
  const ice=o.kind==='ice';
  c.fillStyle=ice?'#4c87ae':'#453621';c.fillRect(x-.5,y-.376,1,.849);
  c.fillStyle=ice?'#c5fbff':p[0];c.fillRect(x-.49,y-.68,.976,.752);
  c.fillStyle=ice?'#88dffc':p[2];c.fillRect(x-.434,y-.607,.86,.563);
  stroke(c,[[x-.45,y-.637],[x+.45,y-.637]],.038,'#fff1b688');
  if((x*2+y*11)%4<1)for(let j=0;j<4;j++)oval(c,x-.28+.12*j,y-.16-.06*(j%2),.126,.122,'#75a954');
 }
 if(r.mazeId==='heart'&&(r.steamTime>0||r.flareTime>0)){
  const cool=r.steamTime>0;
  for(let j=0;j<31;j++){
   const x=5.41+j*2.771%11.76,y=7.701+((j*3.34+t*(cool?3:-3))%8+8)%8;
   stroke(c,[[x,y],[x-.038,y+.141]],.062,cool?cold:hot);
  }
 }
 coachSilhouette(c,f,t);
 for(const o of r.props)token(c,o,t);
 for(const d of r.doors){
  const {open}=d,{x,y}=d.body||d;
  oval(c,x,y,.82,.43,'#25242e99');c.fillStyle='#342637';c.fillRect(x-.58,y-.99,1.16,.964);
  oval(c,x,y-.936,.58,.41,'#342637');
  for(const s of [-1,1])stroke(c,[[x+s*.62,y],[x+s*.62,y-1.05],[x,y-1.47]],.17,'#aa7539');
  gleam(c,x,y-.646,.93,open?'#7bfadebb':'#ff963d99');
  if(!open)stamp(c,x,y-.611,.409,'lock',hot);
  else{
   oval(c,x,y-.47,.411,.453,'#94f2d3');
   const [dx,dy]=compass[d.dir];c.save();c.translate(x,y-.51);c.rotate(Math.atan2(dy,dx));
   stroke(c,[[-.081,-.19],[.1,0],[-.081,.19]],.11,'#195d54');c.restore();
  }
 }
 c.restore();
}
