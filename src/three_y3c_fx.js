import {makeFireVolume} from './three_y5c3_fire_volume.js?v=y5c3';
import {makeSkillFluidLayer} from './three_y5c2_fluid_fx.js?v=y5c2';
// Native 3D effects derived only from authoritative simulation state.
const clamp=x=>Math.max(0,Math.min(1,x));
import {meleeProfile,meleeWindupProgress} from './field_combat_feedback_v084.js?v=0.8.4';
import {hazardPhase,hearthCoverStop,hearthMeleePivot} from './field_rules_v011a.js?v=hl8';
const polar=(p,r,a)=>({x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)});
const direction=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y);
export function fieldTelegraphs3D(f){
 const out=[];
 const circle=(p,r,q,color,kind='circle')=>{if(valid(p))out.push({kind,p,r,q,color,points:Array.from({length:40},(_,i)=>polar(p,r,i*Math.PI/20))});};
 const sector=(p,r,a,half,q,color,kind='sector')=>{if(valid(p))out.push({kind,p,r,q,color,points:[p,...Array.from({length:25},(_,i)=>polar(p,r,a-half+i*half/12))]});};
 const lane=(a,b,width,q,color,kind='lane')=>{
  if(!valid(a)||!valid(b))return;
  if(kind==='aim'){
   const fraction=hearthCoverStop(f,a,b);
   if(fraction<=1)b={x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction};
  }
  const t=direction(a,b),h=width/2,points=[...Array.from({length:13},(_,i)=>polar(b,h,t-Math.PI/2+i*Math.PI/12)),...Array.from({length:13},(_,i)=>polar(a,h,t+Math.PI/2+i*Math.PI/12))];out.push({kind,p:a,end:b,width,q,color,points});
 };
 for(const e of f.enemies||[]){
  if(e.hp<=0||e.ruinBoss||e.sentry)continue; // Its world-space warnings are shared with the 2D fallback.
  const origin=e.attackOrigin||e,aim=e.aim||f.pos,a=valid(origin)&&valid(aim)?direction(origin,aim):0,q=meleeWindupProgress(e),p=meleeProfile(e.kind);
  if(e.ecologyRush&&e.ecologyAttack?.heading)lane({x:e.x,y:e.y},e.ecologyRush.end,.96,1,'#ff743e','charge');
  if(e.warning>0){
   if(e.isBoss&&e.bossAttack){const b=e.bossAttack,t=valid(b.origin)&&valid(b.aim)?direction(b.origin,b.aim):a,c=e.kind==='boss_spore'?'#e5a9f3':'#ff9b52';
    if(b.kind==='burst')circle(b.aim,.8,q,c,'bossBurst');
    else if(b.kind==='charge')lane(b.origin,b.end,1.2,q,c,'bossCharge');
    else if(b.kind==='fan'||b.kind==='ring'){const spread=b.kind==='ring'?Array.from({length:7},(_,i)=>(i+1)*Math.PI/4):e.kind==='boss_spore'?[-.55,0,.55]:[-.27,0,.27];for(const d of spread)lane(polar(b.origin,.38,t+d),polar(b.origin,1.5,t+d),.09,q,c,'aim');}
   }else if(e.ecologyAttack?.kind==='salvo'){
    const shot=e.ecologyAttack;
    for(const ray of shot.lanes)lane(shot.origin,ray.end,2*shot.radius,q,'#ff6e35','salvo');
   }else if(e.ecologyAttack?.kind==='bloom'||e.ecologyAttack?.kind==='dive'){
    const pin=e.ecologyAttack;
    circle(pin.end,pin.radius,q,pin.kind==='bloom'?'#d57bff':'#ff8036',pin.kind);
   }else if(e.ecologyAttack?.end&&e.kind==='boar')lane(e.ecologyAttack.origin,e.ecologyAttack.end,.96,q,'#ff9c64','charge');
   else if(e.ecologyAttack?.kind==='art16_fan'){for(const d of [-.27,0,.27])lane(origin,polar(origin,3.2,a+d),.12,q,'#e6b9ff','aim');}
   else if(p){
    // Ecology lunges move the centre before they test the real swing.
    const pivot=hearthMeleePivot(f,e,a,p.dash);
    sector(pivot,p.reach,a,p.arcDeg*Math.PI/360,q,'#ff6241');
   }
   else if(valid(origin)&&valid(aim))lane(origin,polar(origin,Math.min(3.2,Math.hypot(aim.x-origin.x,aim.y-origin.y)),a),.085,q,e.kind==='sporeling'?'#e0b2ff':'#ffb46a','aim');
  }
  if(p&&e.strikeFx?.ttl>0){const z=e.strikeFx;sector(z,p.reach,Math.atan2(z.dy,z.dx),p.arcDeg*Math.PI/360,clamp(z.ttl/(z.duration||.28)),p.accent,'strike');}
 }
 for(const h of f.hazards||[]){const v=hazardPhase(h,f.elapsed,f.biome);if(v.warning||v.active)circle({x:h.x+.5,y:h.y+.5},v.radius,v.warningProgress,v.source==='spore'?'#deb2ff':'#ffb35d',v.active?'hazardActive':'hazard');}
 for(const z of f.bossZones||[])if(z.life>0)circle(z,z.radius,clamp(z.life/.25),z.source==='spore'?'#d7a6f4':'#ff9e56','activeZone');
 return out;
}
// Soft world-space energy: exact simulation footprint, no solid flat polygon.
export function telegraphVisual(d){const active=['strike','hazardActive','activeZone'].includes(d.kind),lane=['charge','bossCharge','aim','salvo'].includes(d.kind);return {active,lane,progress:clamp(d.q||0),height:d.kind==='strike'?.32:lane?.11:.065};}
export function makeTelegraphLayer(T,scene,sine){
 const root=new T.Group(),pool=[];scene.add(root);
 const arrowGeo=new T.ConeGeometry(.105,.34,3);arrowGeo.rotateX(Math.PI/2);
 const sparkGeo=new T.OctahedronGeometry(1,0);
 const shaderVertex=`attribute vec2 aField; varying vec2 vField; void main(){vField=aField;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
 const shaderFragment=`uniform vec3 tint; uniform float progress; uniform float time; uniform float mode; varying vec2 vField;
 void main(){
  float r=vField.x;float edge=smoothstep(.76,.98,r);
  float delta=(r-progress)*15.0;float sweep=exp(-delta*delta);
  float bands=.5+.5*sin(vField.y*15.0-time*7.0-r*9.0);
  float snap=smoothstep(.72,.97,progress);
  float a=.14+.17*edge+.33*sweep+.06*bands*edge+.12*snap;
  if(mode>0.5)a=(.06+.23*edge+.17*sweep)*progress;
  vec3 c=mix(tint,vec3(1.0,.88,.63),sweep*.71+edge*.09);
  gl_FragColor=vec4(c,a);
 }`;
 function slot(){const g=new T.Group(),geom=new T.BufferGeometry(),rimGeo=new T.BufferGeometry(),fill=new T.ShaderMaterial({uniforms:{tint:{value:new T.Color()},progress:{value:0},time:{value:0},mode:{value:0}},vertexShader:shaderVertex,fragmentShader:shaderFragment,transparent:true,depthWrite:false,side:T.DoubleSide}),rimMat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),mesh=new T.Mesh(geom,fill),rim=new T.Mesh(rimGeo,rimMat);mesh.frustumCulled=rim.frustumCulled=false;mesh.renderOrder=2;rim.renderOrder=3;g.add(mesh,rim);const arrows=[],sparks=[];for(let j=0;j<4;j++){const o=new T.Mesh(arrowGeo,rimMat);g.add(o);arrows.push(o);}for(let j=0;j<6;j++){const o=new T.Mesh(sparkGeo,rimMat);g.add(o);sparks.push(o);}root.add(g);const data={g,geom,rimGeo,fill,rimMat,arrows,sparks};pool.push(data);return data;}
 function attr(g,key,values,size){let a=g.getAttribute(key);if(!a||a.array.length!==values.length)g.setAttribute(key,new T.Float32BufferAttribute(values,size));else{a.array.set(values);a.needsUpdate=true;}}
 return {draw(f,t=f.elapsed||0){const ds=fieldTelegraphs3D(f).slice(0,80);for(let i=0;i<Math.max(ds.length,pool.length);i++){const d=ds[i],s=pool[i]||(d?slot():null);if(!s)continue;s.g.visible=!!d;if(!d)continue;const v=telegraphVisual(d),pts=d.points,verts=[],uv=[],rim=[],q=v.progress,p=d.p;
 const sector=d.kind==='sector'||d.kind==='strike',center=v.lane?{x:(p.x+d.end.x)/2,y:(p.y+d.end.y)/2}:p;
 const ringPts=sector?pts.slice(1):pts;const count=ringPts.length;const limit=sector?count-1:count;
 for(let j=0;j<limit;j++){const a=ringPts[j],b=ringPts[(j+1)%count];for(const [pt,r,k] of [[center,0,j],[a,1,j],[b,1,j+1]]){verts.push(pt.x,.035,pt.y/sine);uv.push(r,k/count*6.283);}
 // A thin, rising luminous bevel, not a screen-space line.
 const h=v.height*(.55+.45*q),ax=a.x,az=a.y/sine,bx=b.x,bz=b.y/sine;
 rim.push(ax,.038,az,bx,.038,bz,bx,h,bz,ax,.038,az,bx,h,bz,ax,h,az);
 if(d.kind==='strike'){const k=.93,ay=center.y+(a.y-center.y)*k,by=center.y+(b.y-center.y)*k;rim.push(ax,h,az,bx,h,bz,center.x+(b.x-center.x)*k,h+.045,by/sine,ax,h,az,center.x+(b.x-center.x)*k,h+.045,by/sine,center.x+(a.x-center.x)*k,h+.045,ay/sine);}
 }
 attr(s.geom,'position',verts,3);attr(s.geom,'aField',uv,2);attr(s.rimGeo,'position',rim,3);
 s.fill.uniforms.tint.value.set(d.color);s.fill.uniforms.progress.value=q;s.fill.uniforms.time.value=t;s.fill.uniforms.mode.value=v.active?1:0;s.rimMat.color.set(d.color).lerp(new T.Color('#fff0c2'),.3+.45*q);s.rimMat.opacity=v.active?.22+.55*q:.18+.52*q;
 for(const a of s.arrows)a.visible=false;for(const a of s.sparks)a.visible=false;
 if(v.lane){const dx=d.end.x-p.x,dy=d.end.y-p.y,dist=Math.hypot(dx,dy),angle=Math.atan2(dx,dy/sine);for(let j=0;j<4;j++){const a=s.arrows[j],u=(j*.25+t*1.15)%1;a.visible=dist>.2;a.position.set(p.x+dx*u,.10+.055*q,(p.y+dy*u)/sine);a.rotation.set(0,angle,0);a.scale.setScalar(d.kind==='aim'?.33:.65+.22*q);}}
 else if(d.kind!=='strike'){for(let j=0;j<6;j++){const a=s.sparks[j],k=Math.floor(((j/6+t*.13)%1)*count),pt=ringPts[k],u=.72+.28*q;a.visible=true;a.position.set(p.x+(pt.x-p.x)*u,.09+.09*q+.035*Math.sin(t*8+j),(p.y+(pt.y-p.y)*u)/sine);a.rotation.y=t*2+j;a.scale.setScalar(.023+.019*q);}}
 }return ds.length;},dispose(){for(const s of pool){s.geom.dispose();s.rimGeo.dispose();s.fill.dispose();s.rimMat.dispose();}arrowGeo.dispose();sparkGeo.dispose();scene.remove(root);}};
}

export function fieldFx3D(f){
 const out=[],a=f.attackFx,type=f.weapon?.type||'WOK';
 const add=(kind,x,y,opts={})=>{if(Number.isFinite(x)&&Number.isFinite(y))out.push({kind,x,y,...opts});};
 if(a?.ttl>0){const q=clamp(a.ttl/(a.duration||.3)),o={x:a.x??f.pos.x,y:a.y??f.pos.y},dx=a.dx??f.facing?.x??0,dy=a.dy??f.facing?.y??-1;
  if(type==='WOK'&&!(f.skillFx>0&&f.skillOrigin?.type==='WOK'&&f.skillOrigin?.duration))add('slash',o.x,o.y,{dx,dy,r:1.20,alpha:q,h:.28});
  if(type==='GRILL'&&!a.forkFlame){const x=a.hitX??o.x+dx*2.1,y=a.hitY??o.y+dy*2.1;add('thrust',o.x,o.y,{dx:x-o.x,dy:y-o.y,alpha:q,h:.22});}
  if(type==='STEAM')add('wave',o.x,o.y,{r:(a.radius||1.6)*(.35+.65*(1-q)),alpha:q,h:.14,color:'#d7eee0'});
 }
 if(f.skillFx>0){const o=f.skillOrigin||f.pos,q=clamp(f.skillFx/(o.duration||(type==='GRILL'?.85:.42)));
  if(type==='GRILL')add('flame',o.x,o.y,{dx:o.dx??f.facing?.x??0,dy:o.dy??f.facing?.y??-1,r:2.7+(f.weapon?.level>1?.3:0),alpha:q,phase:1-q,h:.30});
  else if(type==='WOK'&&o.duration)add('whirl',o.x,o.y,{r:o.radius||1.85,alpha:q,h:.26,color:'#ffde94',phase:1-q});
  else if(type==='POT'&&o.delay){const age=o.duration-f.skillFx,pre=age<o.delay;add(pre?'potPressure':'potErupt',o.x,o.y,{r:o.radius,alpha:pre?.7:clamp(1-(age-o.delay)/.48),phase:pre?clamp(age/o.delay):clamp((age-o.delay)/.48),h:.08,color:pre?'#c6eeda':'#e6f6dc'});}
  else if(type==='WOK'||type==='POT')add('wave',o.x,o.y,{r:type==='WOK'? .3+(1-q)*1.55:.22+(1-q)*.45,alpha:q,h:.12,color:type==='WOK'?'#ffe0a0':'#d0efd0'});
 }
 if(f.steamMist?.ttl>0){const m=f.steamMist;add('mist',m.x,m.y,{r:m.radius,alpha:Math.min(.75,m.ttl),h:.12,color:'#c2e6d8'});}
 for(const z of f.projectiles||[])add('orb',z.x,z.y,{alpha:1,h:.28,color:z.jetColor?z.jetColor:z.source==='spore'?'#c7a4f1':z.salvoRadius?'#ff722d':'#ff9d4c',r:z.salvoRadius?.17:.12,dx:z.vx||0,dy:z.vy||0});
 for(const z of f.playerProjectiles||[]){const q=clamp(z.time/z.duration);add('orb',z.x,z.y,{alpha:1,h:.30+Math.sin(q*Math.PI)*.48,color:z.empowered?'#d8f5ac':'#eab577',r:z.empowered?.22:.16,dx:(z.targetX-z.fromX)||0,dy:(z.targetY-z.fromY)||0});}
 for(const enemy of f.enemies||[]){
  if(enemy.hp>0&&enemy.warning>0&&enemy.ecologyAttack?.kind==='bloom'){
   const shot=enemy.ecologyAttack,p=clamp(1-enemy.warning/.78),lift=Math.sin(Math.PI*p);
   const h=.13+.70*(1-p)+(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:.66*lift);
   add('orb',shot.origin.x+(shot.end.x-shot.origin.x)*p,shot.origin.y+(shot.end.y-shot.origin.y)*p,
    {h,r:.095+.082*lift,alpha:p?1:.66,color:'#efb8ff',dx:shot.dx,dy:shot.dy});
  }
  if(enemy.hp>0&&enemy.stagger?.open){
   const remain=clamp(enemy.stagger.ttl/enemy.stagger.duration);
   add('wave',enemy.x,enemy.y,{r:.45,alpha:Math.min(.72,remain*4),h:.055,color:'#ffc75d'});
  }
 }
 const slip=f.hearthStep?.fx;
 if(slip?.ttl>0)add('sidestep',slip.x,slip.y,{dx:slip.dx,dy:slip.dy,r:.55,alpha:clamp(slip.ttl/slip.duration),h:.095,color:'#99ffdf'});
 for(const z of f.impactFx||[]){
  const q=clamp(z.ttl/(z.duration||.2));if(q<=0)continue;
  if(z.kind==='bloom'){
   add('burst',z.x,z.y,{h:.08,r:z.radius*Math.min(1,.52+2.3*(1-q)),alpha:q,color:z.color});
   continue;
  }
  if(z.kind==='parry'){
   add('parry',z.x,z.y,{dx:z.dx,dy:z.dy,r:z.strong?.79:.61,alpha:q,h:.33,color:z.strong?'#ffec85':'#aff1ff'});
   continue;
  }
  if(z.kind==='burst'&&z.strong&&f.skillOrigin?.type==='POT'&&f.skillOrigin?.delay&&f.skillFx>0&&Math.hypot(z.x-f.skillOrigin.x,z.y-f.skillOrigin.y)<.001)continue;
  add(z.kind==='contact'?'spark':'wave',z.x,z.y,{dx:z.dx||0,dy:z.dy||0,r:z.kind==='contact'?(z.strong||z.kill?.59:.42):(z.radius||.6)*Math.min(1,(1-q)*3),alpha:q,h:.25,color:z.color||(z.strong?'#c8efd1':'#ffe7a4')});
 }
 for(const z of f.bossZones||[])if(z.life>0)add('burst',z.x,z.y,{r:z.radius,alpha:clamp(z.life/.25),h:.12,color:'#c6a4e7'});
 for(const e of f.enemies||[])if(e.hp>0&&(e.ecologyRush||e.rush))add('dust',e.x,e.y,{r:.45,alpha:.65,h:.07,dx:(e.ecologyRush||e.rush)?.end?.x-e.x||0,dy:(e.ecologyRush||e.rush)?.end?.y-e.y||0,color:'#c8b28a'});
 return out;
}
export function makeFieldFx3D(T,scene,sine){
 const root=new T.Group();scene.add(root);const pool=[],fluid=makeSkillFluidLayer(T,scene,sine),fire=makeFireVolume(T,scene,sine);
 const orb=new T.SphereGeometry(1,12,8),ring=new T.RingGeometry(.82,1,48);ring.rotateX(-Math.PI/2);
 // An actual curved, bevelled-looking ribbon with tapered ends. The shape is
 // oriented in tile coordinates before z compensation, not a screen sprite.
 const arc=new T.RingGeometry(.78,1,40,1,-Math.PI/2-.84,1.68);arc.rotateX(-Math.PI/2);
 const cone=new T.ConeGeometry(1,1,10);cone.rotateX(Math.PI/2);const streak=new T.SphereGeometry(1,10,6);
 // Tapered curved ribbon with vertical lift; unlike a flat ground ring.
 const ribbon=new T.BufferGeometry(),verts=[],indices=[],bands=[];
 const ribbonMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide});
 // One cast, two tapered edges. Keep the whole sweep inside the hit radius.
 for(let i=0;i<2;i++)for(let j=0;j<=28;j++){
  const u=j/28,a=i*Math.PI+u*2.58,w=(i?.124:.188)*Math.sin(Math.PI*u)**.78;
  const start=verts.length/3;
  for(const [edge,tint] of [[1,'#df641f'],[.55,'#ffac22'],[.24,'#fff1a5'],[0,'#fffef4']]){
   const d=1-w*edge;
   verts.push(Math.cos(a)*d,.12+.17*u+.1*i-w*edge*.52,Math.sin(a)*d);
   bands.push(...new T.Color(tint).toArray());
  }
  if(j<28)for(let k=start;k<start+3;k++)indices.push(k,k+1,k+4,k+1,k+5,k+4);
 }
 ribbon.setAttribute('color',new T.Float32BufferAttribute(bands,3));
 ribbon.setAttribute('position',new T.Float32BufferAttribute(verts,3));ribbon.setIndex(indices);
 function create(){const g=new T.Group();root.add(g);const mat=new T.MeshBasicMaterial({color:'#fff0bf',transparent:true,opacity:1,depthWrite:false,side:T.DoubleSide});const meshes={};for(const [k,geo] of Object.entries({orb,ring,arc,cone,streak,ribbon})){const o=new T.Mesh(geo,mat);g.add(o);meshes[k]=o;}const sparks=[];for(let i=0;i<8;i++){const o=new T.Mesh(orb,mat);g.add(o);sparks.push(o);}const slot={g,mat,meshes,sparks};pool.push(slot);return slot;}
 return {draw(f,t,nativeBlade=false,fork=null,camera=null){const all=fieldFx3D(f).filter(d=>!nativeBlade||d.kind!=='slash');const volume=fire.draw(all.find(d=>d.kind==='flame'),t,fork?.tip,camera,f.skillOrigin);const count=fluid.draw(all.filter(d=>d.kind!=='flame'),t)+volume;const data=all.filter(d=>!['flame','thrust','potErupt'].includes(d.kind)).slice(0,96);for(let i=0;i<Math.max(data.length,pool.length);i++){const d=data[i],s=pool[i]||(d?create():null);if(!s)continue;s.g.visible=!!d;if(!d)continue;const {g,mat,meshes,sparks}=s;g.position.set(d.x,d.h||0,d.y/sine);g.scale.set(1,1,1/sine);g.rotation.set(0,0,0);mat.color.set(d.color||'#ffe4a0');mat.opacity=Math.max(0,Math.min(1,d.alpha??1));for(const o of Object.values(meshes)){o.visible=false;o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);}for(const o of sparks){o.visible=false;o.rotation.set(0,0,0);}
  const q=1-(d.alpha??1),r=Math.max(.02,d.r||.2),angle=Math.atan2(d.dx||0,d.dy||0);
  if(d.kind==='slash'){const o=meshes.arc;o.visible=true;o.rotation.y=angle+(q-.5)*.45;o.scale.set(r,1,r);o.position.y=.12;for(let j=0;j<5;j++){const v=sparks[j],a=angle-.75+j*.375+(q-.5)*.45;v.visible=true;v.position.set(Math.sin(a)*r,.13+.12*Math.sin(j*Math.PI/4),Math.cos(a)*r);v.scale.set(.035,.055,.035);}}
    else if(d.kind==='orb'){const o=meshes.orb;o.visible=true;o.scale.set(r,r,r);const tail=meshes.streak;tail.visible=true;tail.rotation.y=angle;tail.position.set(-Math.sin(angle)*r*1.35,0,-Math.cos(angle)*r*1.35);tail.scale.set(r*.48,r*.48,r*2.4);for(let j=0;j<5;j++){const v=sparks[j];v.visible=true;const d=r*(1+j*.64);v.position.set(-Math.sin(angle)*d+Math.sin(t*13+j)*r*.3,.03+Math.sin(t*10+j)*r*.4,-Math.cos(angle)*d);v.scale.setScalar(r*(.48-j*.065));}}
  else if(d.kind==='whirl'){
   const p=d.phase,o=meshes.ribbon,extent=r*Math.min(1,.61+p*1.34);
   o.visible=true;o.material=ribbonMat;o.rotation.y=p*p*(3-2*p)*Math.PI*2;o.scale.set(extent,1,extent);
   ribbonMat.opacity=mat.opacity=Math.min(.96,.5+p*3,(1-p)*2.15);
   for(let j=0;j<8;j++){
    const v=sparks[j],a=-o.rotation.y+(j%4)*.58+(j<4?0:Math.PI),d=extent*(.96-(j%3)*.059);
    v.visible=true;v.position.set(Math.cos(a)*d,.17+Math.sin(Math.PI*p)*(.21+j%3*.12),Math.sin(a)*d);
    v.rotation.set(.22,-a,0,'YXZ');v.scale.set(.031,.04,.114);
   }
  }
  else if(d.kind==='potPressure'){const o=meshes.ring;o.visible=true;o.scale.set(r,1,r);mat.opacity=.30+d.phase*.28;}
  else if(d.kind==='mist'){mat.opacity=Math.min(.35,d.alpha*.48);for(let j=0;j<8;j++){const v=sparks[j],a=j*Math.PI/4+t*.55;v.visible=true;v.position.set(Math.cos(a)*r*.61,.18+Math.sin(t*2+j)*.12,Math.sin(a)*r*.61);v.scale.set(r*.37,.22+.13*Math.sin(t+j),r*.34);}}
  else if(['wave','burst'].includes(d.kind)){const o=meshes.ring;o.visible=true;o.scale.set(r,1,r);if(d.kind==='burst')for(let j=0;j<8;j++){const v=sparks[j],a=j*Math.PI/4+t*.4;v.visible=true;v.position.set(Math.cos(a)*r*.65,.14+Math.sin(t*4+j)*.09,Math.sin(a)*r*.65);v.scale.set(.11,.22,.20);} }
  else if(d.kind==='parry'||d.kind==='sidestep'){
   const step=d.kind==='sidestep',reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   if(reduced){const ring=meshes.ring;ring.visible=true;ring.scale.set(r,1,r);continue;}
   const arc=meshes.arc;arc.visible=true;arc.rotation.y=angle+(step?Math.PI:0);
   const size=r*(.56+.67*Math.sqrt(q));arc.scale.set(size,1,size);arc.position.y=step?.04:q*.12;
   for(let j=0;j<6;j++){
    const v=sparks[j],a=angle+(j-2.5)*.33,u=(j+1)/6;
    v.visible=true;
    if(step){
     const travel=-.82*u+q*.32,side=(j%2?1:-1)*(.25+.14*q);
     v.position.set(travel*d.dx-side*d.dy,.05+.17*(1-u),travel*d.dy+side*d.dx);
     v.rotation.y=angle;v.scale.set(.027,.022,.23*(1-q));
    }else{
     v.position.set(Math.sin(a)*size,.05+Math.sin(u*Math.PI)*.24,Math.cos(a)*size);
     v.rotation.y=a;v.scale.set(.030,.17*(1-q),.035);
    }
   }
  }
  else if(d.kind==='spark'){
   if(d.dx||d.dy)g.position.y=.50;
   const flash=meshes.orb;flash.visible=q<.33;flash.scale.setScalar(.204*(1-q*2.2));
   for(let j=0;j<8;j++){
    const v=sparks[j],a=angle+(j-3.5)*.71,extent=r*(.39+1.11*Math.sqrt(q))*(1-j%3*.15);
    v.visible=true;v.position.set(Math.sin(a)*extent,.08+Math.sin(q*Math.PI)*.34+j%3*.085,Math.cos(a)*extent);
    v.rotation.set(-.62+q*.85,a,0,'YXZ');v.scale.set(.054*(1-q),.055*(1-q),r*(.52-.38*q));
   }
  }
  else if(d.kind==='dust'){for(let j=0;j<8;j++){const v=sparks[j],a=j*2.399;v.visible=true;v.position.set(Math.cos(a)*r*(.2+q),.08+Math.sin(q*Math.PI)*.32+(j%3)*.04,Math.sin(a)*r*(.2+q));v.scale.set(.035+(1-q)*.045,.035,.055);}}
 }return {count,volume,kinds:all.filter(d=>['flame','thrust','potPressure','potErupt'].includes(d.kind)).map(d=>d.kind).join(',')};},dispose(){fire.dispose();fluid.dispose();ribbonMat.dispose();for(const s of pool)s.mat.dispose();for(const g of [orb,ring,arc,cone,streak,ribbon])g.dispose();scene.remove(root);}};
}
