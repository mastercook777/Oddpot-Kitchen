// Y5d: deterministic landscape, render-only. Coordinates are field tiles;
// all traversable ground remains exactly y=0, all tall new forms outside
// the map or on existing obstacles.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
import {growTrail,trailPigment} from './three_art27_trail.js?v=hl3';
export function landscapeSeed(f){let n=(f.biome?.encounterSeed||0)>>>0;for(const c of String(f.biome?.zoneId||''))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n;}
const rnd=(seed,i)=>{let n=(seed+Math.imul(i+1,0x9e3779b1))>>>0;n=Math.imul(n^(n>>>16),0x21f0aaad);n=Math.imul(n^(n>>>15),0x735a2d97);return ((n^(n>>>15))>>>0)/4294967296;};
export function pathDistance(x,y,route=[]){
 let best=Infinity;
 if(route.length===1)return Math.hypot(x-route[0].x,y-route[0].y);
 for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1));best=Math.min(best,Math.hypot(x-a.x-dx*t,y-a.y-dy*t));}
 return best;
}
export function landscapeSample(f,style,x,y,route=[],seed=landscapeSeed(f)){
 const w=f.worldW,h=f.worldH,phase=rnd(seed,0)*6.283;
 const dx=Math.max(0,-x,x-w),back=Math.max(0,-y),front=Math.max(0,y-h),d=Math.hypot(dx,back,front);
 const ridge=.6+.4*Math.sin(x*.72+y*.31+phase),isRock=['spring','steam','ember','oasis'].includes(style);
 // The mesh is continuous at the border. Raised far/side slopes, low near edge.
 const height=d===0?0:(smooth(0,2.6,Math.max(dx,back))*(.45+ridge*(isRock?1.0:.70))*(front>0?.25:1)-smooth(0,2.8,front)*.34);
 const art16=f.biome?.generation==='art16';
 const broad=art16?clamp(.50+.28*Math.sin(x*.43+y*.30+phase)+.17*Math.cos(y*.56-x*.33-phase)+.04*Math.sin(x*2.1+y*1.4)):clamp(.50+.24*Math.sin(x*.66+y*.35+phase)+.17*Math.cos(y*.9-x*.43-phase)+.07*Math.sin(x*3.7+y*2.1));
 const grain=art16?clamp(.50+.11*Math.sin(x*9.1+y*7.3+phase)+.08*Math.cos(x*5.8-y*11.9)):clamp(.50+.24*Math.sin(x*9.1+y*7.3+phase)+.18*Math.cos(x*5.8-y*11.9));
 const seam=isRock?Math.pow(Math.abs(Math.sin(y*2.9+x*.59+Math.sin(x*.9+phase)*1.2)),14):Math.pow(Math.abs(Math.sin(x*.8+y*.62+phase)),12);
 const edge=.43+.075*Math.sin(x*3.4+y*2.2+phase);
 const path=d===0?1-smooth(edge-.10,edge+.18,pathDistance(x,y,route)):0;
 return {height,broad,grain,seam,path};
}
export function landscapePlan(f,style,route=[]){
 const seed=landscapeSeed(f),w=f.worldW,h=f.worldH,rock=['spring','steam','ember','oasis'].includes(style),rim=[],plants=[],springs=[],outcrops=[];
 // continuous groups, not evenly spaced single-file props. Preserve clear foreground.
 for(let i=0;i<Math.ceil(w*1.2);i++){const x=(i+.5)*w/Math.ceil(w*1.2)+(rnd(seed,i)-.5)*.52,y=-.62-rnd(seed,i+100)*1.6;rim.push({x,y,size:.72+rnd(seed,i+300)*.65,rot:rnd(seed,i+400)*6.28,kind:rock?'cliff':'grove',back:true});}
 for(const side of [-1,1])for(let i=0;i<Math.ceil(h*.72);i++){const x=side<0?-1.08-rnd(seed,i+500)*.65:w+1.08+rnd(seed,i+700)*.65,y=(i+.5)*h/Math.ceil(h*.72)+(rnd(seed,i+800)-.5)*.55;rim.push({x,y,size:.48+rnd(seed,i+900)*.56,rot:rnd(seed,i+1000)*6.28,kind:rock?'cliff':'grove',back:false});}
 const forbidden=[...(f.nodes||[]).map(n=>({x:n.x,y:n.y})),...(f.obstacles||[]).map(n=>({x:n.x+.5,y:n.y+.5})),...(f.hazards||[]).map(n=>({x:n.x+.5,y:n.y+.5}))];
 for(const [i,p] of (f.scenery||[]).entries()){
  if(p.x<.35||p.y<.35||p.x>w-.35||p.y>h-.35||pathDistance(p.x,p.y,route)<.72||forbidden.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<.83))continue;
  plants.push({x:p.x,y:p.y,size:.60+rnd(seed,1200+i)*.65,rot:rnd(seed,1500+i)*6.28,kind:rock?'mineral':style==='glow'?'fungus':style==='roots'?'fern':style==='garden'?'flowers':'grass'});
 }
 // Meadow understory: place low vegetation in irregular pockets, never on
 // the authored route, resource cells, obstacles or hazards.
 if(style==='meadow'){
  const occupied=[...plants];
  const addPocket=(x,y,i)=>{
   if(x<.55||y<.55||x>w-.55||y>h-.55||pathDistance(x,y,route)<.88||forbidden.some(q=>Math.hypot(x-q.x,y-q.y)<.88)||occupied.some(q=>Math.hypot(x-q.x,y-q.y)<.62))return;
   const p={x,y,size:.74+rnd(seed,3800+i)*.44,rot:rnd(seed,4100+i)*6.28,kind:'understory'};
   occupied.push(p);plants.push(p);
  };
  for(const [i,o] of (f.obstacles||[]).entries())for(let j=0;j<3;j++){
   const a=rnd(seed,4200+i*3+j)*6.28,r=.98+rnd(seed,4600+i*3+j)*.22;
   addPocket(o.x+.5+Math.cos(a)*r,o.y+.5+Math.sin(a)*r,i*3+j);
  }
  for(let iy=0;iy<Math.floor(h/1.7);iy++)for(let ix=0;ix<Math.floor(w/1.7);ix++){
   const i=iy*Math.floor(w/1.7)+ix;
   if(rnd(seed,4800+i)>.58)continue;
   addPocket((ix+.5)*1.7+(rnd(seed,5000+i)-.5)*.9,(iy+.5)*1.7+(rnd(seed,5300+i)-.5)*.9,1000+i);
  }
 }
 if(style==='spring'||style==='oasis'){
  for(const [i,o] of (f.obstacles||[]).entries())if(!o.coverKind)springs.push({x:o.x+.5,y:o.y+.5,size:.67+rnd(seed,i+2100)*.16,rot:rnd(seed,i+2200)*6.28,kind:'obstacle'});
  for(let i=0;i<5;i++){const x=i%2?w+.88:-.88,y=(i+1)*h/6;springs.push({x,y,size:1.05+rnd(seed,i+2300)*.30,rot:rnd(seed,i+2400)*6.28,kind:'outer'});}
 }
 if(style==='steam'||style==='ember')for(const [i,o] of (f.obstacles||[]).entries())if(!o.coverKind)outcrops.push({x:o.x+.5,y:o.y+.5,size:.83+rnd(seed,i+2500)*.17,rot:rnd(seed,i+2600)*6.28});
 for(const p of rim)if(p.kind==='grove')p.species=vegetationKind(seed,p.x,p.y,style);
  return {seed,rim,plants,springs,outcrops};
}
// ART02A.1: spatially coherent grove composition, independent of gameplay RNG.
export function vegetationKind(seed,x,y,style='meadow'){
 if(!['meadow','garden','slope'].includes(style))return 'broadleaf';
 const phase=rnd(seed,6200)*Math.PI*2,field=.54*Math.sin(x*.54+y*.26+phase)+.32*Math.cos(y*.62-x*.18-phase)+.14*Math.sin(x*.24-y*.35+phase);
 return field>(style==='slope'?-.12:style==='garden'?.66:.49)?'pine':'broadleaf';
}
export function vegetationPocketPlan(sites,seed,allowed=()=>true){
 const result=[];
 for(const [i,p] of sites.entries())for(let j=0;j<3;j++){
  const id=i*3+j,a=rnd(seed,id+7100)*Math.PI*2,r=.65+rnd(seed,id+7300)*.50,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
  if(!allowed(x,y)||sites.some(q=>Math.hypot(x-q.x,y-q.y)<.52)||result.some(q=>Math.hypot(x-q.x,y-q.y)<.50))continue;
  result.push({x,y,size:.20+rnd(seed,id+7500)*.19,rot:rnd(seed,id+7700)*Math.PI*2,kind:j===0?'fern':'shrub'});
 }
 return result;
}
// Folded needle sprays, staggered around the central leader. Lower branches
// droop and spread, upper branches taper; no perfect cone rings or spheres.
export function needleCrownData(variant=0,far=false){
 const v=((variant%3)+3)%3,seed=8131+v*7919,positions=[],indices=[],tones=[],shades=[];
 for(let tier=0;tier<5;tier++){
  const radius=[.44,.39,.31,.23,.13][tier],y=[.22,.39,.57,.73,.88][tier],n=far?6:10;
  for(let j=0;j<n;j++){
   const id=tier*31+j,a=j*2*Math.PI/n+tier*1.19+v*.47+(rnd(seed,id)-.5)*.25;
   const len=radius*(.84+.25*rnd(seed,id+200)),width=len*(far?.39:.28),cx=Math.cos(a),cz=Math.sin(a),wx=-cz,wz=cx;
   const start=positions.length/3,baseY=y+(rnd(seed,id+400)-.5)*.08;
   const profile=[[.04,0,.11],[.40,-1,.025],[.40,0,.095],[.40,1,.025],[.78,-.58,-.015],[.78,0,.045],[.78,.58,-.015],[1,0,-.08]];
   for(const [t,w,h] of profile){positions.push(cx*len*t+wx*width*w,baseY+h*(.72+radius*.5),cz*len*t+wz*width*w);tones.push(Math.min(3,Math.floor(tier*.55)+(j%4===0?1:0)));shades.push(.88+.14*rnd(seed,id+600)+h*.25);}
   indices.push(start,start+1,start+2,start,start+2,start+3,start+1,start+4,start+5,start+1,start+5,start+2,start+2,start+5,start+6,start+2,start+6,start+3,start+4,start+7,start+5,start+5,start+7,start+6);
  }
 }
 return {positions,indices,tones,shades};
}
export function makeNeedleCanopy(T,variant=0,far=false){
 const d=needleCrownData(variant,far),g=new T.BufferGeometry(),colors=[],palette=['#416b43','#548047','#6b9651','#82a45a'].map(c=>new T.Color(c));
 for(let i=0;i<d.tones.length;i++){const c=palette[d.tones[i]],s=d.shades[i];colors.push(c.r*s,c.g*s,c.b*s);}
 g.setAttribute('position',new T.Float32BufferAttribute(d.positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(d.indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
// ART01-A: one continuous, deterministic canopy silhouette, shared by
// playable obstacle trees and instanced border trees. Resolution changes,
// not the underlying shape. Vertex colours are subtle, not separate spheres.
export function organicCanopySample(x,y,z,variant=0){
 const a=Math.atan2(z,x),v=((variant%3)+3)%3,side=Math.sqrt(Math.max(0,1-y*y));
 const lobe=.105*Math.cos(5*a+v*.87)+.075*Math.sin(3*a-v*.92);
 const cap=.10*Math.sin(4*x+2*z+v)*Math.cos(3*z-y*2);
 const radial=1+side*side*lobe+cap+.075*Math.sin(7*x+5*y-4*z+v)*side;
 const spread=[1.08,.90,1.00][v],rise=[.91,1.13,1.00][v];
 return {x:x*radial*spread+.075*y*Math.sin(v+1),y:y*radial*rise+.085*side*Math.sin(3*a+v),z:z*radial*(v===2?1.08:.96),shade:Math.max(.63,Math.min(1.04,.79+.17*y+.055*Math.sin(6*x+5*z+v)+.035*Math.cos(9*y-4*z)))};
}
// ART01B: deliberately broad, overlapping leaves rather than a mottled ball.
// Every branch tuft has a lower drooping tier, upper tier and young central leaves.
export function leafCrownData(variant=0,far=false){
 const v=((variant%3)+3)%3,seed=3019+v*104729;
 const positions=[],indices=[],tones=[],shades=[],clusters=[[0,.38,0]];
 for(let j=0;j<5;j++){
  const a=j*2*Math.PI/5+v*.37,r=.40+.055*Math.sin(j*2.3+v);
  clusters.push([Math.cos(a)*r,-.04+.10*Math.sin(j*2.4+v),Math.sin(a)*r]);
 }
 const spread=[1.08,.94,1][v],rise=[.96,1.10,1][v];
 const tiers=far?[8,6,3]:[10,8,4];
 let leafCount=0;
 for(let k=0;k<clusters.length;k++)for(let tier=0;tier<3;tier++)for(let j=0;j<tiers[tier];j++){
  const id=k*197+tier*53+j,rand=p=>rnd(seed,id*17+p);
  const a=j*2*Math.PI/tiers[tier]+k*1.71+tier*.46+v*.34+(rand(0)-.5)*.35;
  const cx=Math.cos(a),cz=Math.sin(a),pitch=[-.46,-.12,.22][tier]+(rand(1)-.5)*.36;
  const cp=Math.cos(pitch),sp=Math.sin(pitch),ux=cx*cp,uy=sp,uz=cz*cp;
  const wx=cz,wy=0,wz=-cx,nx=-cx*sp,ny=cp,nz=-cz*sp;
  const center=clusters[k],base=[.07,.055,.035][tier];
  const x=center[0]+cx*base,y=center[1]+[0,.19,.31][tier]+(rand(2)-.5)*.055,z=center[2]+cz*base;
  const length=([.65,.57,.39][tier]+.12*rand(3))*(far?1.055:1),width=length*(.31+.055*rand(4));
  const tone=tier===0?(rand(5)<.42?0:1):tier===1?(rand(5)<.74?1:2):(rand(5)<.75?2:3);
  const shade=.93+.09*rand(6),start=positions.length/3;
  // Broad oval with tapered tip, a curved blade and an intentionally legible ridge.
  const profile=[[0,0,0],[.19,-.63,.035],[.19,0,.095],[.19,.63,.035],[.42,-1,.038],[.42,0,.13],[.42,1,.038],[.68,-.80,-.005],[.68,0,.078],[.68,.80,-.005],[.86,-.40,-.055],[.86,0,-.009],[.86,.40,-.055],[1,0,-.13]];
  for(let m=0;m<profile.length;m++){
   const [t,w,h]=profile[m],u=t*length,side=w*width,fold=h*length;
   positions.push((x+ux*u+wx*side+nx*fold)*spread,(y+uy*u+wy*side+ny*fold)*rise,z+uz*u+wz*side+nz*fold);
   tones.push(tone);
   const mid=m===2||m===5||m===8||m===11;
   shades.push(shade*(.87+.13*t)*(mid?1.12:m===0?.88:1));
  }
  indices.push(start,start+1,start+2,start,start+2,start+3);
  for(let row=0;row<3;row++){const a=start+1+row*3,b=a+3;indices.push(a,b,b+1,a,b+1,a+1,a+1,b+1,b+2,a+1,b+2,a+2);}
  indices.push(start+10,start+13,start+11,start+11,start+13,start+12);
  leafCount++;
 }
 return {positions,indices,tones,shades,leafCount};
}
// ART01C: preserve the accepted meadow exactly; each ecology shares the same leaf geometry.
const ART01C_LEAF_PALETTES={
 meadow:['#3d6e40','#528344','#639449','#77a154'],
 glow:['#285d58','#39786b','#4f9182','#6aa79a'],
 roots:['#494854','#605467','#78677d','#91809a'],
 garden:['#4d7034','#65883d','#7c9a49','#99ac60']
};
export function art01cLeafPalette(style='meadow'){return [...(ART01C_LEAF_PALETTES[style]||ART01C_LEAF_PALETTES.meadow)];}
export function makeOrganicCanopy(T,variant=0,far=false,style='meadow'){
 const d=leafCrownData(variant,far),g=new T.BufferGeometry(),colors=[];
 const palette=art01cLeafPalette(style).map(c=>new T.Color(c));
 for(let i=0;i<d.tones.length;i++){const c=palette[d.tones[i]],s=d.shades[i];colors.push(c.r*s,c.g*s,c.b*s);}
 g.setAttribute('position',new T.Float32BufferAttribute(d.positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(d.indices);g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}
// ART02: deterministic sculpted stone, with a broad buried foot, angled
// shoulder planes and an offset broken top. Same unit bounds in all scenes.
export function artRockData(variant=0){
 const v=((variant%3)+3)%3,seed=7481+v*997,n=8,positions=[],indices=[],shades=[];
 const radii=[.64,.94,.84,.48],heights=[-1,-.53,.19,.73],lean=[-.14,.12,.03][v];
 for(let k=0;k<4;k++)for(let j=0;j<n;j++){
  const a=j*2*Math.PI/n+v*.23,r=radii[k]*(.86+.14*rnd(seed,j*7+2));
  const y=heights[k]+(k===0?0:(rnd(seed,j*11+k*29)-.5)*.16);
  positions.push(Math.cos(a)*r+lean*k/3,y,Math.sin(a)*r*.91+(k/3)*.08);
  shades.push([.78,.89,.96,1][k]*(.94+.09*rnd(seed,j+k*13)));
 }
 for(let k=0;k<3;k++)for(let j=0;j<n;j++){
  const a=k*n+j,b=k*n+(j+1)%n;indices.push(a,a+n,b,b,a+n,b+n);
 }
 const bottom=positions.length/3;positions.push(0,-1,0);shades.push(.78);
 const top=positions.length/3;positions.push(lean,.79,.08);shades.push(1);
 for(let j=0;j<n;j++){indices.push(bottom,j,(j+1)%n,top,3*n+(j+1)%n,3*n+j);}
 return {positions,indices,shades};
}
export function makeArtRock(T,variant=0){
 const d=artRockData(variant),g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(d.positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(d.shades.flatMap(s=>[s,s,s]),3));
 g.setIndex(d.indices);
 const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();flat.computeBoundingSphere();
 return flat;
}
// Low shrub: the same folded leaf profile, one branch tuft rather than a
// whole tree. 17 leaves, no expensive spherical filler or extra draw calls.
export function makeArtShrub(T,variant=0,style='meadow'){
 const d=leafCrownData(variant,true),g=new T.BufferGeometry(),count=17*14,colors=[];
 const palette=art01cLeafPalette(style).map(c=>new T.Color(c));
 for(let i=0;i<count;i++){const c=palette[d.tones[i]],s=d.shades[i];colors.push(c.r*s,c.g*s,c.b*s);}
 g.setAttribute('position',new T.Float32BufferAttribute(d.positions.slice(0,count*3),3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(d.indices.slice(0,17*48));
 g.translate(0,-.38,0);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function makeArtGrass(T){
 // Folded curved ribbon, rooted at the old cone's base, no extra shadow pass.
 const p=[],indices=[];for(let i=0;i<=4;i++){const t=i/4,w=.46*(1-t)*(.75+.25*Math.sin(Math.PI*t)),z=.32*t*t,y=t-.5;p.push(-w,y,z,0,y,z+.085*(1-t),w,y,z);}
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){const a=i*3+j,b=a+3;indices.push(a,b,a+1,a+1,b,b+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
const palettes={
 meadow:['#557846','#92a45e','#b5a174','#60794b','#37583d','#739450','#bdab7e'],
 glow:['#315457','#608b7c','#6e8981','#547876','#274e4b','#529785','#8e9bba'],
 roots:['#4e494a','#87756d','#9d8972','#655c64','#493e39','#796358','#a18d9d'],
 garden:['#6d8b45','#b1b978','#ba9e6b','#798c51','#4b6836','#91ad55','#e2c27b'],
 spring:['#aa916d','#d8c9a7','#dbc6a0','#c3b58f','#a9997e','#e0d0ac','#ddc26f'],
 steam:['#4f595c','#909b94','#a4a49a','#687c7a','#434b50','#758583','#b7b7a2'],
 ember:['#483338','#91604c','#a67a59','#7d5147','#362b33','#704c46','#b97d52'],
 oasis:['#728b80','#bac9aa','#c9c6a7','#8ea89a','#607f79','#a8c5b6','#77b6b0']
};
export function makeLandscapeY5d(T,parent,f,style,route,sine){
 const plan=landscapePlan(f,style,route),palette=palettes[style]||palettes.meadow,rock=['spring','steam','ember','oasis'].includes(style),resources=[],batches=new Map(),dummy=new T.Object3D();
 const own=r=>{resources.push(r);return r;},mat=(color,extra={})=>own(new T.MeshStandardMaterial({color,roughness:.88,...extra})),base=palette.map(c=>new T.Color(c));
 const w=f.worldW,h=f.worldH,pad=3;
 const geo=own(new T.PlaneGeometry(w+pad*2,(h+pad*2)/sine,Math.ceil((w+pad*2)*5),Math.ceil((h+pad*2)*5)));geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position,colors=[],c=new T.Color();
 for(let i=0;i<pos.count;i++){const x=pos.getX(i)+w/2,y=pos.getZ(i)*sine+h/2,q=landscapeSample(f,style,x,y,route,plan.seed);pos.setY(i,q.height);c.copy(base[0]).lerp(base[1],q.broad*.84+q.grain*.16);c.lerp(base[3],q.seam*(rock?.33:.13));if(style==='meadow'){const patch=smooth(.38,.78,q.broad)*(.62+.38*q.grain);c.lerp(base[5],patch*.30);c.lerp(base[2],q.path*(.68+.12*q.grain));}else c.lerp(base[2],q.path*.78);colors.push(c.r,c.g,c.b);}
 const hearth=f.biome?.hearthCover,meadow=style==='meadow'||style==='garden';
 const covers=f.obstacles||[],shade=new T.Color(meadow?'#366c48':style==='glow'?'#254563':style==='ember'?'#422037':'#304354');
 const warmth=new T.Color(meadow?'#8fbd5a':palette[1]);
 if(hearth)for(let i=0;i<pos.count;i++){
  const x=pos.getX(i)+w/2,y=pos.getZ(i)*sine+h/2;
  let near=6;
  for(const o of covers)near=Math.min(near,(o.x+.5-x)**2+(o.y+.5-y)**2);
  const d=pathDistance(x,y,route),phase=rnd(plan.seed,17)*Math.PI*2;
  const soft=Math.sin(x*.8+y*.46+phase)+.68*Math.cos(y*1.6-x*.34)+.4*Math.sin(x*2.8+y*.85);
  const fleck=Math.sin(x*6.3+y*3.8)*Math.cos(x*3.2-y*6.1);
  const edge=.48+.10*Math.sin(x*5+y*5)+.11*fleck;
  const path=(1-smooth(edge-.14,edge+.16,d))*(.65+fleck*.18);
  const shadow=(1-smooth(.21,1.95+.32*soft,near))*.24+.28;
  c.fromArray(colors,i*3)
   .lerp(warmth,.25*smooth(-.8,1.8,soft))
   .lerp(shade,Math.min(.73,shadow-.11*soft+.06*fleck))
   .lerp(base[2],path).multiplyScalar((.63+.37*smooth(.08,.67,near))*(.89+.081*soft+.054*fleck));
  c.toArray(colors,i*3);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const ground=new T.Mesh(geo,mat('#ffffff',{vertexColors:true}));ground.position.set(w/2,0,h/2/sine);ground.receiveShadow=true;parent.add(ground);
 if(hearth){
  if(typeof document!=='undefined'){
   ground.material.map=own(trailPigment(T,f,style,plan.seed,pad,route));
   ground.material.color.multiplyScalar(1.13);
  }
  const plants=growTrail(T,parent,f,style,plan.seed,sine);
  if(plants){own(plants.geometry);own(plants.material);}
 }
 // Shared faceted forms and real multi-ring strata: all statics instanced by material.
 const boulder=own(makeArtRock(T,0)),crown=own(new T.IcosahedronGeometry(1,1)),trunk=own(new T.CylinderGeometry(.56,1,1,8)),blade=own(!rock?makeArtGrass(T):new T.ConeGeometry(1,1,4)),shard=own(new T.CylinderGeometry(0,1,1,6)),stem=own(new T.CylinderGeometry(.72,1,1,7));
 const makeStrata=()=>{const verts=[],idx=[],cols=[],radii=[.91,1,.94,.98,.76,.69],ys=[0,.12,.26,.48,.72,1],n=12;for(let k=0;k<ys.length;k++)for(let j=0;j<n;j++){const a=j*2*Math.PI/n,r=radii[k]*(.91+.09*Math.sin(j*3.1));verts.push(Math.cos(a)*r,ys[k],Math.sin(a)*r);const shade=[.61,.86,.72,.95,.81,1][k];cols.push(shade,shade,shade);}for(let k=0;k<ys.length-1;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n;idx.push(a,a+n,b,b,a+n,b+n);}for(let j=1;j<n-1;j++)idx.push((ys.length-1)*n,(ys.length-1)*n+j+1,(ys.length-1)*n+j);const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();return g;};
 const strata=makeStrata(),stone=mat(palette[4],{vertexColors:true}),lightStone=mat(palette[5],{vertexColors:true}),plainStone=mat(palette[4],{vertexColors:true}),leaf=[mat(palette[4]),mat(palette[5]),mat(palette[1])],wood=mat(style==='roots'?'#584234':'#72563c'),fungus=mat(style==='glow'?'#6eaba5':'#9b8f75'),petal=mat(palette[6]),grass=mat(palette[5],!rock?{side:T.DoubleSide}:{}),understory=style==='meadow'?mat('#648b48',{side:T.DoubleSide}):grass,mineral=mat(palette[6],{roughness:.45});
 const meadowCanopies=!rock&&style!=='glow'?[0,1,2].map(v=>own(makeOrganicCanopy(T,v,true,style))):[];
 const meadowLeaf=meadowCanopies.map(()=>mat('#ffffff',{vertexColors:true,side:T.DoubleSide}));
 const needles=meadowCanopies.length?own(makeNeedleCanopy(T,0,true)):null;
 function add(key,g,m,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0){if(!batches.has(key))batches.set(key,{g,m,items:[]});batches.get(key).items.push({x,y,z,sx,sy,sz,ry,rx,rz});}
 const elevation=(x,y)=>landscapeSample(f,style,x,y,[],plan.seed).height;
 if(hearth){
  // Folded leaves and small grouped blossoms gather at the bases of
  // colliders. These banks stay low and taper before the walkable trail.
  const tuft=!rock?own(makeArtShrub(T,1,style)):null;
  const bank=!rock?mat('#e7f5dd',{vertexColors:true,side:T.DoubleSide}):null;
  const bloom=mat(style==='glow'||style==='roots'?'#b5fff8':style==='garden'?'#f69e81':'#ffdf93');
  const accent=mat(rock?'#bc996d':style==='glow'?'#8e8aaf':'#c0a57b');
  for(const [i,o] of covers.entries()){
   const phase=rnd(plan.seed,6500+i)*6.28;
   for(let j=0;j<(o.coverKind?4:7);j++){
    const a=phase+j*2.4,r=(o.coverKind?.38:.27)+.27*rnd(plan.seed,6600+i*10+j);
    const x=o.x+.5+Math.cos(a)*r,y=o.y+.5+Math.sin(a)*r,z=y/sine;
    if(pathDistance(x,y,route)<.64)continue;
    const size=(.28+rnd(plan.seed,6900+i*10+j)*.26)*(o.coverKind?.80:1.12);
    if(rock||j===2){
     add('hearthStone',boulder,plainStone,x,.045,z,.36*size,.18*size,.48*size,a);
     add('hearthStone',boulder,plainStone,x+.105,.028,z+.12,.23*size,.11*size,.27*size,a+.53);
    }else{
     add('bank',tuft,bank,x,.075,z,size,.75*size,size,a);
     if(j%3===0)for(let k=0;k<3;k++)add('bloom',crown,bloom,x+.126*Math.cos(k*2.1),.53*size+k*.024,z+.106*Math.sin(k*2.1),.051,.057,.045,a+k);
    }
   }
  }
  // Broad, low herb fans in pockets of the existing groundcover. Keep
  // the route clear and use the gaps between banks for a few wildflowers.
  if(!rock){
   const fern=mat(style==='glow'?'#3d9488':style==='roots'?'#789051':'#69a849',{side:T.DoubleSide});
   const pink=mat(style==='glow'?'#9e94e4':'#ee9453');
   for(const [i,p] of plan.plants.entries()){
    const v=rnd(plan.seed,7651+i);
    if(v<.35)continue;
    const size=p.size*(.69+v*.52),z=p.y/sine;
    for(let j=0;j<6;j++){
     const a=p.rot+j*1.047,r=(.12+.056*(j%2))*size;
     const x=p.x+Math.sin(a)*r,zz=z+Math.cos(a)*r;
     add('fernTuft',blade,fern,x,.066*size,zz,.18*size,(j%2?.236:.31)*size,.135*size,a,.86+.22*Math.sin(j),0);
     if(j<3&&v>.68){
      const h=(.14+.036*j)*size;
      add('flowerStem',stem,grass,x,h*.5,zz,.013,h,.014,a);
      add(v>.86?'orange':'bloom',crown,v>.86?pink:bloom,x,h,zz,.051*size,.058*size,.047*size,a);
     }
    }
    if(v>.84)add('bank',tuft,bank,p.x,.052,z,.30*size,.188*size,.33*size,p.rot);
   }
  }
  // Sun-bleached stone chips sit flush on the path edges. No simulated
  // pickups or tall props occupy the safe walk line.
  for(let i=1;i<route.length-1;i++){
   const q=route[i],dx=q.x-route[i-1].x,dy=q.y-route[i-1].y;
   const sign=rnd(plan.seed,7100+i)>.5?1:-1;
   for(let j=0;j<3;j++){
    if(rnd(plan.seed,7120+i*4+j)<.29)continue;
    const r=(.18+.39*rnd(plan.seed,7200+i*4+j))*sign,s=.036+.084*rnd(plan.seed,7300+i*4+j);
    add('trailChips',boulder,accent,q.x+dy*r-dx*j*.21,.002,(q.y-dx*r-dy*j*.21)/sine,s,.014,s*.76,q.x+j*.77);
   }
  }
 }
 for(const [i,p] of plan.rim.entries()){
  const z=p.y/sine,y=elevation(p.x,p.y),s=p.size;
  if(rock){const high=(p.back?1.75:.82)*s;add('strata',strata,stone,p.x,y,z,.65*s,high,.82*s,p.rot);add('shelf',strata,lightStone,p.x+.24*s,y+.03,z+.12,.48*s,high*.40,.66*s,p.rot+.4);
   if(style==='ember')add('ember',shard,mineral,p.x-.15*s,y+high*.52,z,.10*s,.36*s,.13*s,p.rot,0,.38);
   if(style==='oasis'||style==='steam')for(let j=0;j<3;j++)add('crystal',shard,mineral,p.x+(j-1)*.18*s,y+(.25+j*.13)*s,z+.26*s,.095*s,(.42+j*.19)*s,.10*s,p.rot+j,0,(j-1)*.22);
  }else if(style==='glow'){const high=(p.back?1.55:.88)*s;for(let j=0;j<2;j++){const x=p.x+(j-.5)*.38*s;add('stems',stem,wood,x,y+high*.43,z,.11*s,high*.86,.11*s,p.rot);add('fungi',crown,fungus,x,y+high*.91,z,.47*s,.19*s,.42*s,p.rot+j);}}
  else {const high=(p.back?2.4:1.20)*s*(.78+rnd(plan.seed,i+3100)*.55);
   add('wood',trunk,wood,p.x,y+high*.43,z,.13*s,high*.86,.15*s,p.rot);
   {const v=i%3;if(p.species==='pine')add('needleLeaf',needles,meadowLeaf[0],p.x,y+high*.20,z,high*.82,high*1.02,high*.82,p.rot);else add('organicLeaf'+v,meadowCanopies[v],meadowLeaf[v],p.x,y+high*.91,z,.84*s,.62*s,.80*s,p.rot);}
   if(style==='roots')for(let j=0;j<2;j++)add('wood',trunk,wood,p.x+(j?1:-1)*.28*s,y+.10*s,z,.11*s,.62*s,.10*s,p.rot,0,(j?1:-1)*1.2);
  }
 }
 for(const [i,p] of plan.plants.entries()){
  const s=p.size,z=p.y/sine;
  if(rock){for(let j=0;j<3;j++){const a=p.rot+j*2.4,r=.13+j*.035;add('pebbles',boulder,plainStone,p.x+Math.cos(a)*r,.04*s,z+Math.sin(a)*r,.11*s,.055*s,.09*s,a);}if(i%3===0)add('mineral',shard,mineral,p.x,.10*s,z,.065*s,.20*s,.06*s,p.rot,0,.18);}
  else {for(let j=0;j<6;j++){const a=p.rot+j*2.399,r=.08+j*.019;add('blades',blade,grass,p.x+Math.cos(a)*r,.11*s,z+Math.sin(a)*r,(.075)*s,(.18+j%3*.07)*s,(.045)*s,a,Math.sin(a)*.24,Math.cos(a)*.26);}
   if(p.kind==='understory')for(let j=0;j<5;j++){const a=p.rot+j*1.256,r=.12+j%2*.05;add('understory',blade,understory,p.x+Math.cos(a)*r,.105*s,z+Math.sin(a)*r,.14*s,.28*s,.085*s,a,.48,.40);}
   if(p.kind==='flowers'||p.kind==='fungus')for(let j=0;j<3;j++){const a=j*2.4+p.rot,x=p.x+Math.cos(a)*.14,z2=z+Math.sin(a)*.14,hh=(.13+j*.035)*s;add('stems',stem,wood,x,hh*.5,z2,.018*s,hh,.018*s,a);add('petals',crown,petal,x,hh,z2,.064*s,.025*s,.057*s,a);}
   if(p.kind==='fern')for(let j=0;j<5;j++){const a=j*1.256+p.rot;add('fern',blade,grass,p.x+Math.cos(a)*.09,.12*s,z+Math.sin(a)*.09,.045*s,.28*s,.07*s,a,.4,.65);}
  }
 }
 // Irregular travertine shelves with actual inset water surface; never a new hazard.
 // Shape a continuous open mineral lip around each inset water surface.
 const lipV=[],lipI=[],lipN=32;for(let k=0;k<4;k++)for(let j=0;j<lipN;j++){const a=j*Math.PI*2/lipN,r=[.36,.39,.47,.49][k]*(.94+.06*Math.sin(a*3)+.04*Math.cos(a*5));lipV.push(Math.cos(a)*r,[.02,.075,.09,.015][k],Math.sin(a)*r);}for(let k=0;k<3;k++)for(let j=0;j<lipN;j++){const a=k*lipN+j,b=k*lipN+(j+1)%lipN;lipI.push(a,b,a+lipN,b,b+lipN,a+lipN);}const lip=own(new T.BufferGeometry());lip.setAttribute('position',new T.Float32BufferAttribute(lipV,3));lip.setIndex(lipI);lip.computeVertexNormals();const lipMat=mat(palette[5],{side:T.DoubleSide});
 const waterGeo=own(new T.CircleGeometry(1,32));waterGeo.rotateX(-Math.PI/2);const wp=waterGeo.attributes.position;for(let i=1;i<wp.count;i++){const a=Math.atan2(wp.getZ(i),wp.getX(i)),r=.94+.06*Math.sin(a*3)+.04*Math.cos(a*5);wp.setX(i,wp.getX(i)*r);wp.setZ(i,wp.getZ(i)*r);}wp.needsUpdate=true;
 const waterMat=own(new T.ShaderMaterial({uniforms:{time:{value:0},tint:{value:new T.Color(style==='oasis'?'#70d8d3':'#78b8b1')}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUv;uniform float time;uniform vec3 tint;void main(){vec2 p=vUv*2.0-1.0;float r=length(p);float wave=sin(r*28.0-time*2.0+sin(p.x*9.0+p.y*5.0)*.8);float w=pow(max(0.0,wave),8.0);vec3 c=mix(tint*.55,tint,clamp(r*.65+.25,0.0,1.0));c+=vec3(.24,.30,.25)*w*.30;gl_FragColor=vec4(c,1.0);}',side:T.DoubleSide}));
 for(const p of plan.springs){const s=p.size,y=p.kind==='outer'?elevation(p.x,p.y):0,z=p.y/sine;
  // Outer shelves are taller; interior footprint fits existing collision tile.
  for(let j=0;j<3;j++){const r=(.56-j*.035)*s,hh=.10*s;add('shelf',strata,lightStone,p.x,y+j*hh,z,r,hh,r*1.03,p.rot+j*.13);}
  add('poolLip',lip,lipMat,p.x,y+.29*s,z,s,s,s,p.rot);
  const o=new T.Mesh(waterGeo,waterMat);o.position.set(p.x,y+.327*s,z);o.scale.set(.386*s,1,.386*s);o.rotation.y=p.rot;parent.add(o);
  if(style==='oasis')for(let j=0;j<3;j++){const a=p.rot+j*2.4;add('crystal',shard,mineral,p.x+Math.cos(a)*.43*s,y+(.34+j*.10)*s,z+Math.sin(a)*.43*s,.055*s,(.18+j*.13)*s,.065*s,a,0,.18*Math.sin(a));}
  for(let j=0;j<8;j++){const a=j*Math.PI/4+p.rot,r=.43*s;add('rimStone',boulder,plainStone,p.x+Math.cos(a)*r,y+.28*s,z+Math.sin(a)*r,.095*s,.053*s,.105*s,a);}
 }
 // Tall stratified masses only inside the original blocked tiles; no
 // invented collision. Connected stepped forms break the repeated pebble look.
 for(const p of plan.outcrops){const s=p.size,z=p.y/sine;
  add('strata',strata,stone,p.x,0,z,.39*s,.76*s,.39*s,p.rot);
  add('shelf',strata,lightStone,p.x+.13*s,.04,z+.08*s,.25*s,.47*s,.28*s,p.rot+.5);
  add('strata',strata,stone,p.x-.13*s,.03,z-.13*s,.25*s,.55*s,.25*s,p.rot-.8);
  if(style==='ember')for(let j=0;j<3;j++)add('mineral',shard,mineral,p.x+(j-1)*.16*s,.28*s+j*.07,z+.28*s,.035*s,.23*s,.045*s,p.rot,0,.22*(j-1));
 }
 for(const {g,m,items} of batches.values()){const inst=own(new T.InstancedMesh(g,m,items.length));let i=0;for(const p of items){dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.rx,p.ry,p.rz);dummy.scale.set(p.sx,p.sy,p.sz);dummy.updateMatrix();inst.setMatrixAt(i++,dummy.matrix);}inst.receiveShadow=true;parent.add(inst);}
 return {resources,stats:{vertices:pos.count,rim:plan.rim.length,plants:plan.plants.length,pools:plan.springs.length,outcrops:plan.outcrops.length,batches:batches.size},update(t){waterMat.uniforms.time.value=t;}};
}
