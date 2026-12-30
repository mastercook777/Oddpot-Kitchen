// Candidate CLOUD02: the old packet's hull is the working floor. The same
// rib stations bound the walking area, projected planks and mooring rails.
import {PIER_FRAMES,pierSides,pierFloor} from './restaurant_scene_v075.js?v=cb3-cloud02';
import {portAirship} from './three_finale_harbour.js?v=cloud01';
import {planeWood} from './three_artisan.js?v=hl8';
import {sides} from './three_finale_props.js?v=cb3-art37';

const navy='#163c52',pine='#176165',jade='#218580',mint='#55b5a4',
 brass='#c67739',honey='#ffc45e',ivory='#fff1c6',linen='#ffe2a3',
 claret='#983038',poppy='#e25939',walnut='#653429',cedar='#a85430',tar='#432c30';
const {cos,sin,PI}=Math;
const tau=2*PI;
const z=y=>y<=.428?12*y:5.136+16*(y-.428);
const pier=pierFloor();

// Static faceted surfaces share one vertex-colour material. Plank bevels are
// actual dark returns, and each seam follows the interpolated hull profile.
function shell(a,parent,name,build){
 const {T}=a,vertices=[],tints=[],paint=new T.Color();
 function face(points,c,shade=1){
  paint.set(c).multiplyScalar(shade);
  for(const i of points.length===4?[0,1,2,2,3,0]:[0,1,2]){
   vertices.push(...points[i]);tints.push(paint.r,paint.g,paint.b);
  }
 }
 function plank(left,right,back,front,height,base,top,side){
  const A=[left[0],height,back],B=[right[0],height,back],C=[right[1],height,front],D=[left[1],height,front];
  face([A,D,C,B],top);
  for(const [p,q] of [[A,B],[B,C],[C,D],[D,A]])face([p,q,[q[0],base,q[2]],[p[0],base,p[2]]],side);
 }
 build(face,plank);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 geometry.computeVertexNormals();
 const surface=a.mesh(parent,geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85}));
 if(name==='ferry-deck'||name==='ticket-quay'){
  const uv=[];
  for(let i=0;i<vertices.length;i+=3)uv.push(vertices[i]*.29,vertices[i+2]*.515);
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  planeWood(T,[surface.material],{seed:87,repeat:.947});
  surface.material.color.setScalar(.938);
 }
 surface.name=name;return surface;
}
function railPoints(side){return PIER_FRAMES.map(row=>[10*row[side],z(row[0])]);}
function beam(b,x,y,u,X,Y,U,r,c){b.taper([x,y,u],[X,Y,U],r,r,c,7);}
function segment(b,p,q,r,c,depth=0){
 let prev=p;
 for(let i=1;i<=8;i++){
  const u=i/8,next=p.map((v,j)=>v+(q[j]-v)*u-(j===1?depth*sin(u*PI):0));
  b.taper(prev,next,r,r,c,6);prev=next;
 }
}

function hull(a,p){
 const colors=['#a56c4a','#c98959','#cf885a','#cb8858','#ca8652','#b9724a'];
 shell(a,p,'ferry-deck',(face,plank)=>{
  let row=0;
  for(let k=1;k<PIER_FRAMES.length;k++){
   const [from,L,R]=PIER_FRAMES[k-1],[to,l,r]=PIER_FRAMES[k];
   const back=z(from),front=z(to),n=Math.round((front-back)/.36);
   plank([L*10,l*10],[R*10,r*10],back,front,-.012,-.56,tar,navy);
   for(let j=0;j<n;j++,row++){
    const y=from+j*(to-from)/n,Y=y+(to-from)/n;
    const [lo,hi]=pierSides(y).map(x=>x*10),[LO,HI]=pierSides(Y).map(x=>x*10);
    const aa=z(y)+.006,bb=z(Y)-.006;
    const f=(t,u,v)=>u+(v-u)*t;
    for(let t=0;t<.99;){
     const next=Math.min(1,t+(t===0?.21+.11*sin(row*5):.29));
     const c=colors[(Math.floor(t*17)+row*5)%colors.length];
     const A=f(t,lo,hi)+.008,B=f(next,lo,hi)-.008,D=f(t,LO,HI)+.008,C=f(next,LO,HI)-.008;
     plank([A,D],[B,C],aa,bb,.029,0,c,tar);
     if(next-t>.13){
      // Long grain strokes follow each board rather than a screen-space noise map.
      const dy=(bb-aa)*(.275+.12*sin(row*3+t));
      face([[A+.11,.031,aa+dy],[A+.38,.031,aa+dy+.013],[B-.14,.031,aa+dy-.03]],c,.70);
     }
     t=next;
    }
   }
  }
  // Dark stained planks continue the off-centre gangway down to the jetty.
  const end=z(1.035);
  for(let j=0;j<23;j++)plank([3.05,3.05],[5.96,5.96],end+j*.34,end+(j+1)*.34-.017,.02,-.21,j%2?cedar:'#b4673e',walnut);
  for(const side of [1,2]){
   const points=railPoints(side);
   for(let i=1;i<points.length;i++){
    const [x,d]=points[i-1],[X,D]=points[i];
    for(const [a,h,c] of [[-.56,-.487,brass],[-.475,-.35,pine],[-.27,-.169,jade],[-.11,.036,brass]]){
     const dx=side===1?-.014:.014;
     face([[x+dx,a,d],[X+dx,a,D],[X+dx,h,D],[x+dx,h,d]],c);
    }
   }
  }
  // Blue-green glazed tiles under the fan of stoves, not a horizontal wall.
  for(let j=0;j<8;j++)for(let i=0;i<11;i++){
   const x=.34+i*.65+(j%2)*.31,d=1.13+j*.465;
   const [L,R]=pierSides((d+.16)/12);
   if(x<L*10+.12||x>R*10-.73||d>4.326-x*.165)continue;
   plank([x,x],[x+.632,x+.632],d,d+.444,.047,.024,[pine,jade,'#4f9491','#519990'][(i*7+j*3+i*j)%4],navy);
  }
 });
 a.relief(p,'rope-and-teak',b=>{
  for(const side of [1,2]){
   const points=railPoints(side);
   for(let i=0;i<points.length;i++){
    const [x,d]=points[i];
    const high=i<3?.91:i===points.length-1?.82:.552;
    b.turn(x,0,d,[[-.5,.111,navy],[.092,.162,pine],[.146,.12,brass],[high-.113,.107,walnut],[high-.035,.133,honey],[high,.137,brass],[high+.048,.083,ivory],[high+.061,0,brass]],10);
    if(!i)continue;
    const [X,D]=points[i-1];
    beam(b,x,.067,d,X,.067,D,.121,pine);beam(b,x,.184,d,X,.184,D,.041,honey);
    segment(b,[X,.46,D],[x,.46,d],.033,linen,.129);
   }
   const x=side===1?3.06:5.95;
   for(let i=0;i<=4;i++){
    const d=z(1.035)+i*1.91;
    b.turn(x,0,d,[[0,.112,pine],[.62,.081,jade],[.71,.126,honey],[.761,0,brass]],10);
    if(i)segment(b,[x,.592,d-1.91],[x,.592,d],.033,linen,.166);
   }
  }
  // Inlaid wind rose in the clear part of the boarding lane.
  const cx=4.66,d=z(.889);
  for(let k=0;k<28;k++){
   const a=tau*k/28,A=tau*(k+1)/28;
   beam(b,cx+.782*cos(a),.04,d+.782*sin(a),cx+.782*cos(A),.04,d+.782*sin(A),.021,linen);
  }
  b.turn(cx,.036,d,[[0,.59,pine],[.008,.6,navy],[.013,0,navy]],24);
  for(let k=0;k<8;k++){
   const u=tau*k/8,distance=k%2?.42:.66;
   b.taper([cx,.052,d],[cx+distance*cos(u),.052,d+distance*sin(u)],.073,.004,k%2?honey:ivory,4);
  }
  b.ellipse(cx,.09,d,.105,.061,.105,honey);
 });
}

function kitchen(a,p){
 shell(a,p,'arc-counter',(face,plank)=>{
  for(const chain of pier.counters)for(let i=1;i<chain.length;i++){
   const [x,d]=chain[i-1],[X,D]=chain[i];
   const panel=(h,j,width,color,front)=>{
    const A=[x*10,h,z(d)-width],B=[X*10,h,z(D)-width],C=[X*10,h,z(D)+width],E=[x*10,h,z(d)+width];
    face([A,E,C,B],color);
    for(const [v,w] of [[A,B],[B,C],[C,E],[E,A]])face([v,w,[w[0],j,w[2]],[v[0],j,v[2]]],front);
   };
   panel(.57,0,.258,pine,jade);panel(.626,.554,.298,brass,honey);panel(.71,.622,.316,linen,cedar);
  }
  for(const [x,d,angle,width] of [[1.24,2.324,.91,2.31],[3.338,1.411,.12,2.93],[5.891,1.427,-.116,2.39]]){
   const pos=(u,y,v)=>[x+u*cos(angle)-v*sin(-angle),y,d-u*sin(angle)+v*cos(angle)];
   for(let i=0;i<8;i++){
    const u=(i/8-.5)*width,v=u+width*.121;
    face([pos(u,.13,0),pos(v,.13,0),pos(v,1.84,0),pos(u,1.84,0)],i%2?pine:'#1a6e6d');
   }
   for(const [height,breadth,c] of [[.773,.4,cedar],[1.53,.145,brass],[1.82,.26,navy]]){
    const r=width*.5;
    face([pos(-r,height,-.07),pos(-r,height,breadth),pos(r,height,breadth),pos(r,height,-.07)],c);
    face([pos(-r,height,breadth),pos(-r,height-.093,breadth),pos(r,height-.093,breadth),pos(r,height,breadth)],walnut);
   }
  }
 });
 a.relief(p,'booth-joinery',b=>{
  for(const x of [2.09,4.79,6.95]){
   const d=x===2.09?1.60:1.46;
   b.turn(x,0,d,[[0,.124,navy],[.15,.181,pine],[.225,.139,honey],[1.86,.119,cedar],[1.935,.163,brass],[2.37,.118,walnut],[2.52,.155,brass],[2.57,0,honey]],11);
  }
  for(let j=0;j<9;j++){
   const x=2.29+j*.366,d=1.663+.029*cos(j);
   b.turn(x,.78,d,[[0,.139,tar],[.114,.147,j%2?claret:navy],[.257,.143,j%3===0?mint:ivory],[.309,.078,brass],[.35,.095,cedar],[.366,0,honey]],10);
  }
  for(let i=0;i<4;i++){
   const x=5.27+i*.359;
   beam(b,x,1.56,1.683,x,1.269,1.701,.018,brass);
   b.ellipse(x,1.17,1.699,.106,.136,.04,i%2?ivory:honey);
  }
  for(const [x,d] of [[1.245,5.705],[2.051,5.692],[3.52,5.57],[6.445,4.721],[7.158,4.472]]){
   b.turn(x,.388,d,[[0,.05,brass],[.038,.062,honey],[.046,0,honey]],9);
  }
  // Displayed enamel cups, folded cloth and local herbs.
  for(let j=0;j<4;j++)b.turn(.916+j*.223,.711,5.681,[[0,.101,navy],[.165,.114,ivory],[.187,.119,poppy],[.198,.102,navy],[.21,0,tealInside]],9);
  for(let j=0;j<6;j++)b.blade(6.927,.737,4.19,j*1.63,.19,.28,.081,pine,mint);
  b.turn(6.927,.70,4.19,[[0,.124,cedar],[.136,.184,poppy],[.193,.182,linen],[.202,0,walnut]],10);
 });
 a.contact(p,2.1,.054,5.66,4.12,.94,.35);a.contact(p,5.47,.054,2.76,3.04,1.3,.48);
}
const tealInside='#28696a';

// Hand-cut, convex canvas awning. The striped leading edge flares at the
// corners, with brass rings and lacing instead of a flat triangular flag.
function canopy(a,p,x,y,d,width,depth,color,roll=0){
 const shade=a.join(p,x,y,d);shade.rotation.y=roll;
 const point=(u,v)=>{
  const drop=.45*v+.115*cos(v*PI)+.24*sin(u*PI);
  return [(u-.5)*width*(.95+.08*v),.08*sin(u*8*PI)-drop,depth*v-.12*cos(u*PI*2)];
 };
 const cloth=shell(a,shade,'wind-furl',(face)=>{
  for(let i=0;i<16;i++){
   const t=i/16,T=(i+1)/16,c=(i>>1)%2?ivory:color;
   for(let j=0;j<6;j++){
    const u=j/6,U=(j+1)/6;
    face([point(t,u),point(t,U),point(T,U),point(T,u)],c,(j%2?.95:1));
   }
   for(let j=0;j<4;j++){
    const t0=t+j/64,t1=t+(j+1)/64;
    const P=(t,h)=>{const v=point(t,1);v[1]-=h*(.205+.128*Math.abs(sin(8*PI*t)));v[2]+=.052*h;return v;};
    face([P(t0,0),P(t0,1),P(t1,1),P(t1,0)],c);
   }
  }
 });
 cloth.castShadow=false;
 a.relief(shade,'bolt-rope',b=>{
  for(let i=0;i<16;i++)b.taper(point(i/16,1),point((i+1)/16,1),.025,.025,honey,7);
  for(const u of [0,1]){
   b.taper(point(u,1),point(u,0),.057,.062,brass);
   const [x,y,d]=point(u,0);
   b.taper([x,-2.94,d],[x,.375,d],.072,.057,walnut);
   b.ellipse(x,.369,d,.11,.135,.11,honey,10);
   b.taper([x,.332,d],point(u,1),.027,.023,ivory);
  }
 });
 return shade;
}

function lamps(a,p){
 const glass=new a.T.MeshStandardMaterial({color:'#fff3ac',emissive:'#ffa630',emissiveIntensity:.45,roughness:.66});
 const lamps=[];
 for(const [x,y,d] of [[.47,1.97,3.07],[6.787,1.891,1.708],[.714,.941,6.51],[8.29,.954,5.15],[2.41,.864,13.03],[6.54,.812,12.91]]){
  const stem=a.join(p,x,y,d);
  a.relief(stem,'oil-lamp',b=>{
   beam(b,0,-y,0,0,-.182,0,.065,pine);
   b.turn(0,0,0,[[-.332,.073,navy],[-.263,.156,brass],[-.227,.202,honey],[-.202,.164,navy]],12);
   b.turn(0,0,0,[[.182,.177,brass],[.217,.27,pine],[.324,.128,jade],[.361,.082,brass],[.405,0,honey]],12);
   for(const u of sides)for(const v of sides)beam(b,u*.126,-.227,v*.126,u*.126,.213,v*.126,.019,brass);
  });
  a.ball(stem,glass,0,0,0,.171,.236,.171);
  lamps.push(a.shine(stem,'#ffaf4d',0,.055,.196,1.65));
 }
 return (t,strength)=>{
  glass.emissiveIntensity=.26+strength*1.8;
  for(const [i,g] of lamps.entries())g.material.opacity=strength*(.595+.049*sin(t*3+i));
 };
}

function jetty(a,p){
 // The moored balloon stays by the station. A sparse, fixed bridge of
 // suspension rings joins the passenger deck to the gondola.
 const skiff=a.join(p,9.76,0,2.235);skiff.name='day-packet';
 const idle=portAirship(a,skiff,0,1.91,0,2.14,0,poppy,1.298);
 a.relief(p,'boarding-lines',b=>{
  segment(b,[7.38,.631,3.557],[9.14,.234,2.821],.043,linen,.415);
  segment(b,[7.34,.471,2.532],[9.65,.237,1.382],.042,linen,.265);
 });
 shell(a,p,'boarding-pontoon',(face,plank)=>{
  for(let i=0;i<8;i++){
   const d=1.999+i*.198;
   plank([7.144,7.144],[8.866-.08*i,8.866-.08*i],d,d+.186,-.137,-.322,i%2?cedar:'#cb7945',navy);
  }
 });
 // Curved waiting platform attached underneath the stern. The second row
 // stands on the rear planks, separated from the small mooring capstans.
 shell(a,p,'ticket-quay',(face,plank)=>{
  // Rounded pontoons, a timber gunwale, and stairs under the cargo winch.
  const broad=d=>Math.sqrt(Math.max(.004,1-((d-15.68)/1.85)**2))*4.628;
  for(let j=0;j<14;j++){
   const d=13.84+j*.263,w=broad(d),u=broad(d+.253);
   plank([5-w,5-u],[5+w,5+u],d,d+.25,-.031,-.594,j%2?'#9b5e43':'#b07454',navy);
  }
  for(let j=0;j<7;j++){
   const d=12.669+j*.313;
   plank([.352,.352],[3.65,3.65],d,d+.302,-.156,-.427,j%2?cedar:'#c57848',navy);
  }
  for(const k of sides){
   const x=5+k*3.92;
   plank([x-.27,x-.27],[x+.27,x+.27],15.009,16.27,.332,.166,jade,brass);
   for(const d of [15.064,16.066])plank([x-.226,x-.226],[x+.226,x+.226],d,d+.126,.273,-.197,pine,pine);
  }
 });
 a.relief(p,'tender-fittings',b=>{
  for(const side of sides){
   const point=i=>[5+4.581*cos(i*PI/16)*side,.033,15.681+1.79*sin(i*PI/16)];
   for(let i=-6;i<6;i++){
    const A=point(i),B=point(i+1);
    b.taper(A,B,.124,.124,pine,9);
    if(i%3===0){
     const [x,y,d]=A;
     b.turn(x,y,d,[[-.12,.129,brass],[.421,.103,walnut],[.496,.151,honey],[.578,.118,brass],[.65,0,ivory]],10);
     const end=point(i+3);
     segment(b,[x,.487,d],[end[0],.487,end[2]],.041,linen,.127);
    }
   }
  }
  for(const d of [12.709,14.812]){
   b.taper([.352,-.24,d],[3.813,-.24,d],.142,.142,jade);
   b.taper([.446,-.192,d],[.446,.736,d],.076,.099,pine);
   b.ellipse(.446,.739,d,.128,.113,.128,honey,9);
  }
  segment(b,[.446,.526,12.709],[.446,.526,14.812],.039,linen,.212);
  for(let j=0;j<3;j++)beam(b,.849+.43*j,.003,14.066,.849+.43*j,.01,14.596,.101,navy);
  // Brass-tipped inlaid guide on the boarding lane.
  for(const x of [3.23,5.79])for(let j=0;j<5;j++){
   beam(b,x,.018,14.91+j*1.27,x,.019,15.81+j*1.27,.024,honey);
  }
  // Cargo crib on the left shoulder. Woven reed baskets with visible sacks.
  for(const [x,d,r] of [[1.51,13.46,.515],[.933,13.971,.336],[2.26,13.762,.294]]){
   b.turn(x,-.26,d,[[0,r*.69,walnut],[.482,r,cedar],[.53,r,honey],[.661,r,brass],[.753,r*.8,linen],[.858,r*.47,ivory],[.974,r*.15,brass],[1.01,0,walnut]],12);
   for(let j=0;j<12;j++){
    const u=tau*j/12;
    b.taper([x+cos(u)*r*.72,-.16,d+sin(u)*r*.72],[x+cos(u)*r,.407,d+sin(u)*r],.014,.023,linen);
   }
  }
 });
 return t=>idle(t);
}

// Round glazed dining drums with brass inlay. Keep the two seat origins and
// the two actual meal plate anchors unchanged within each movable group.
export function pierTable(a,p,i){
 a.contact(p,0,.082,0,3.96,2.69,.68);
 a.relief(p,'tide-table-'+i,b=>{
  // Flat rope mat with a braided, scalloped selvedge under each pair of seats.
  b.turn(0,0,0,[[.034,1.008,walnut],[.042,1.003,pine],[.044,.956,honey],[.046,.921,i%2?claret:jade],[.049,.861,i%2?claret:jade],[.05,.843,linen],[.052,.823,linen],[.054,.78,i%2?'#a56f52':'#639389'],[.055,0,i%2?'#895742':'#3e7576']],24,1.43,1.069);
  for(let k=0;k<18;k++){
   const theta=k*tau/18;
   b.ellipse(1.291*cos(theta),.051,.969*sin(theta),.034,.013,.032,linen,6);
  }
  b.turn(0,0,0,[[.04,.55,navy],[.12,.531,brass],[.197,.34,jade],[.506,.216,pine],[.615,.333,brass],[.726,.744,pine],[.758,.816,brass],[.807,.817,honey],[.848,.796,mint],[.85,.71,ivory],[.854,.66,i%2?'#62afa8':'#9fd4bb'],[.858,0,i%2?'#62afa8':'#9fd4bb']],24,1,.817);
  for(const side of sides){
   b.turn(side*1.02,0,.022,[[.04,.218,pine],[.115,.181,navy],[.331,.164,cedar],[.382,.267,brass],[.442,.27,honey],[.472,.242,i%2?claret:jade],[.5,0,i%2?poppy:pine]],14);
   for(let j=0;j<4;j++){
    const u=tau*j/4;
    b.taper([side*1.02+cos(u)*.198,.05,.022+sin(u)*.198],[side*1.02+cos(u)*.131,.356,.022+sin(u)*.131],.055,.044,walnut,7);
   }
   for(const k of sides){
    const u=.168+.018*k;
    b.taper([side*u,.871,-.32],[side*u,.871,.349],.014,.01,brass,6);
   }
  }
  for(let j=0;j<10;j++){
   const angle=tau*j/10;
   b.ellipse(.765*cos(angle),.812,.631*sin(angle),.025,.029,.025,ivory);
  }
 });
}

// One physical line is rigged for the ticketed table. The wood and iron
// stay pooled for the active room, including between consecutive shifts.
export function mealCable(a,parent,makePlate){
 const root=a.join(parent);root.name='pier-service-line';root.visible=false;
 const socket=a.join(root),flag=a.join(socket,0,.47,0),track=a.join(root);
 a.relief(socket,'brass-dinner-bell',b=>{
  b.turn(0,0,0,[[-1.61,.116,pine],[-1.52,.122,honey],[-1.48,.041,brass],[.419,.034,brass],[.47,.076,ivory],[.55,0,honey]],11);
  b.turn(0,0,0,[[-.31,.164,brass],[-.277,.159,honey],[-.231,.129,honey],[-.088,.113,honey],[-.038,.019,pine],[.018,0,pine]],12);
  b.ellipse(0,-.342,0,.062,.057,.062,walnut,8);
 });
 shell(a,flag,'express-pennant',face=>{
  const A=[.036,0,0],B=[.61,-.047,.079],C=[.45,-.232,.085],D=[.61,-.39,.128],E=[.038,-.364,0];
  face([A,B,C],poppy);face([A,C,E],poppy);face([E,C,D],claret);
  face([[.17,-.065,.071],[.289,-.176,.072],[.17,-.29,.082],[.081,-.17,.063]],ivory);
 });
 const source=a.join(track),wheel=a.join(track),carrier=a.join(track);
 a.relief(source,'express-capstan',b=>{
  b.turn(-.472,0,0,[[-2.287,.158,pine],[-2.139,.102,brass],[-.213,.055,pine],[-.069,.078,brass],[.062,.085,honey],[.102,0,navy]],10);
  beam(b,-.472,.038,0,.09,.038,0,.063,pine);
  beam(b,-.472,-.58,0,-.045,.031,0,.035,brass);
 });
 const strand=(radius,color)=>{
  const line=a.mesh(track,new a.T.CylinderGeometry(radius,radius,1,7),new a.T.MeshStandardMaterial({color,roughness:.74}));
  const unit=new a.T.Vector3(0,1,0),delta=new a.T.Vector3();
  return (x,y,d,X,Y,D)=>{
   delta.set(X-x,Y-y,D-d);
   line.position.set((X+x)*.5,(Y+y)*.5,(D+d)*.5);
   line.scale.y=delta.length();line.quaternion.setFromUnitVectors(unit,delta.normalize());
  };
 };
 const wire=strand(.023,linen),spur=strand(.038,pine),chain=strand(.024,brass);
 a.relief(wheel,'express-wheel',b=>{
  b.taper([-.116,0,0],[.116,0,0],.126,.126,jade,14);
  b.taper([-.13,0,0],[.13,0,0],.076,.076,honey,12);
 });
 a.relief(carrier,'express-basket',b=>{
  b.turn(0,0,0,[[-.119,.318,pine],[-.085,.396,brass],[-.038,.422,honey],[.015,.415,jade],[.033,.392,mint],[.032,.332,ivory],[.005,0,ivory]],16);
  for(const k of sides)beam(b,k*.405,.016,0,0,.521,0,.022,honey);
 });
 const plate=makePlate(carrier,0,.044,0);plate.scale.setScalar(1.15);
 const glow=a.shine(carrier,'#ffbb45',0,.112,.328,1.592);
 return p=>{
  root.visible=!!p;if(!p)return;
  const x=10*p.table.x,d=z(p.table.y-.033);
  socket.position.set(x,p.low,d);flag.rotation.y=p.swing;track.visible=p.flying;
  if(!p.flying)return;
  const X=p.to.x*10,D=z(p.to.y),start=p.from.x*10,back=z(p.from.y),u=p.x*10,v=z(p.y);
  source.position.set(start,p.high,back);
  wire(start,p.high,back,X,p.low,D);spur(x,p.low,d,X,p.low,D);
  chain(u,p.rail,v,u,p.height+.521,v);
  wheel.position.set(u,p.rail,v);wheel.rotation.y=Math.atan2(X-start,D-back);
  carrier.position.set(u,p.height,v);carrier.rotation.z=p.swing*sin(PI*p.u);
  plate.userData.setDish(p.recipeId);glow.material.opacity=.46;
 };
}

export function boathouse(a,p){
 hull(a,p);kitchen(a,p);
 a.contact(p,3.184,.06,2.352,7.392,4.853,.57);
 a.contact(p,6.815,.064,2.177,3.734,6.492,.37);
 a.contact(p,1.074,.059,7.685,1.619,7.673,.16);
 a.contact(p,8.831,.059,8.238,1.72,6.194,.19);
 canopy(a,p,3.841,2.954,.422,6.574,1.424,'#217e79',.127);
 const sailing=jetty(a,p),oil=lamps(a,p);
 return (t,strength)=>{sailing(t);oil(t,strength);};
}
