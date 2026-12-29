// One physical release per fresh chapter-one segment. All times are field
// seconds, including the wind-up and the remaining arc in both renderers.
const LANDMARK_SITES={
 wheel:['水车','water'],orchard:['果摊','petal'],canopy:['菌伞','petal'],grotto:['晶菇','petal'],
 arch:['菌门','petal'],hollow:['树桩','petal'],baths:['竹泉','water'],market:['泉摊','water'],
 lotus:['莲池','water'],kiln:['炭窑','ash'],flue:['烟囱','ash'],carts:['矿车','ash'],still:['汽炉','ash']
};
const LANDMARK_LAYERS={
 water:{name:'水洼',release:'溅水',verb:'拖慢追兵',tint:'#37cfdf',edge:'#ccfff8',ground:'#107198'},
 petal:{name:'花粉',release:'扬粉',verb:'拖慢追兵',tint:'#b4df57',edge:'#f7ffd5',ground:'#507633'},
 ash:{name:'烟幕',release:'冒烟',verb:'挡住飞弹',tint:'#ffbd79',edge:'#fff1bf',ground:'#844a3e'}
};
const LANDMARK_START=.30,LANDMARK_LIFE=3.2,LANDMARK_RADIUS=1.65;
const landmarkClamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
function landmarkFace(o,p){
 // Same joined slabs as hearthCoverStop. Test the rim, not the centre of a
 // solid tile: a short blast is allowed to reach a wall without crossing it.
 return {
  x:landmarkClamp(p.x,o.x+(o.joins&4?0:.1),o.x+(o.joins&1?1:.9)),
  y:landmarkClamp(p.y,o.y+(o.joins&8?0:.1),o.y+(o.joins&2?1:.9))
 };
}
function nearestLandmark(f,state){
 let best=null,distance=2.62;
 for(const o of f.obstacles){
  if(o.landmark!==state.kind||!o.coverKind)continue;
  const p=landmarkFace(o,f.pos),d=Math.hypot(f.pos.x-p.x,f.pos.y-p.y);
  if(d<distance){distance=d;best=o;}
 }
 return best;
}
export function initializeLandmark(f){
 if(f.biome?.landmarkVersion!==1||!f.hearthStep?.borrowRush||f.region==='cloud')return;
 const o=f.obstacles?.find(v=>v.coverKind&&v.landmark&&v.landmarkOrder===0);
 if(o&&LANDMARK_SITES[o.landmark])f.hearthStep.landmark={kind:o.landmark,taught:false,phase:'ready'};
}
function landmarkWord(f,x,y,text,color){
 f.popFx.push({x,y,text,color,ttl:.86,critical:true});
}
function teachLandmark(f,s){
 const [site,mode]=LANDMARK_SITES[s.kind],layer=LANDMARK_LAYERS[mode];
 f.actionMessage='主厨：用招式敲'+site+'，或引牛撞。'+layer.name+'能'+layer.verb+'！';
 f.actionMessageTTL=3.35;s.taught=true;
}
export function advanceLandmark(f){
 const s=f.hearthStep?.landmark;
 if(!s||s.phase==='spent')return;
 if(s.phase==='ready'){
  if(s.taught||f.elapsed<.55||!nearestLandmark(f,s))return;
  // Let a committed enemy attack speak first. Retry after its warning.
  if(f.enemies.some(e=>e.hp>0&&(e.warning>0||e.ecologyRush)))return;
  if(f.actionMessageTTL>.3&&!f.actionMessage?.startsWith('主厨：跟红针'))return;
  teachLandmark(f,s);return;
 }
 if(f.elapsed>=s.until){s.phase='spent';return;}
 if(s.phase==='loading'&&f.elapsed>=s.begins){
  s.phase='active';
  const layer=LANDMARK_LAYERS[s.mode];
  const note=f.popFx.find(q=>q.siteImpact);
  const text=layer.name+(s.mode==='ash'?'挡弹':'减速');
  if(note)Object.assign(note,{text,ttl:1});
  else landmarkWord(f,s.contact.x,s.contact.y-.4,text,layer.edge);
 }
}

function releaseLandmark(f,s,p,from,cause,castNote){
 const d=Math.hypot(from.x-p.x,from.y-p.y);
 if(!(d>.0001))return false;
 const nx=(from.x-p.x)/d,ny=(from.y-p.y)/d;
 // Spill back toward the impact, never centre the effect inside a second
 // wall when a shot hits from within a one-cell passage.
 let x=p.x+nx*.15,y=p.y+ny*.15;
 for(let i=2;i<=12;i++){
  const u=p.x+nx*i*.1,v=p.y+ny*i*.1;
  if(u<.18||v<.18||u>f.worldW-.18||v>f.worldH-.18||
    f.obstacles.some(o=>Math.abs(o.x+.5-u)<.48&&Math.abs(o.y+.5-v)<.48))break;
  x=u;y=v;
 }
 const [name,mode]=LANDMARK_SITES[s.kind],layer=LANDMARK_LAYERS[mode];
 // A hit should read even during the first frames of the cast. Keep the
 // charge opening, boss warnings and delayed eruption messages intact.
 const phrase=name+layer.release+'！';
 f.popFx.push({x:p.x,y:p.y-.4,text:phrase,ttl:.86,color:layer.edge,critical:true,siteImpact:true});
 if(!s.taught&&cause!=='bull'&&!f.enemies.some(e=>e.warning>0))teachLandmark(f,s);
 else if(s.taught&&castNote)f.actionMessage=phrase+castNote;
 Object.assign(s,{phase:'loading',mode,cause,x,y,contact:p,begins:f.elapsed+LANDMARK_START,
  until:f.elapsed+LANDMARK_START+LANDMARK_LIFE});
 return true;
}

// Candidate points are tested against the real skill shape and first line
// of sight. An unrelated log, rock, or an earlier segment is never a trigger.
export function strikeLandmark(f,from,cause,inReach,clearLine,castNote){
 const s=f.hearthStep?.landmark;
 if(s?.phase!=='ready')return false;
 let winner=null,best=Infinity;
 for(const o of f.obstacles){
  if(o.landmark!==s.kind||!o.coverKind)continue;
  const tests=[landmarkFace(o,from)];
  if(cause==='GRILL'){
   // At a grazing angle a corner can be inside the cone while the nearest
   // point lies to its side. Include the exposed ends of each face.
   for(const dx of [-1,0,1])for(const dy of [-1,0,1])if(dx||dy)
    tests.push(landmarkFace(o,{x:o.x+.5+dx,y:o.y+.5+dy}));
  }
  for(const p of tests){
   const dx=p.x-from.x,dy=p.y-from.y,d=Math.hypot(dx,dy);
   if(d<=.001||d>=best||!inReach(p,d))continue;
   // Stop just shy of the impact, or the target's own slab would occlude it.
   const t=Math.max(0,1-.045/d);
   if(!clearLine(f,from,{x:from.x+dx*t,y:from.y+dy*t}))continue;
   best=d;winner=p;
  }
 }
 return !!winner&&releaseLandmark(f,s,winner,from,cause,castNote);
}
export function collideLandmark(f,point,bull){
 const s=f.hearthStep?.landmark;
 if(!point||s?.phase!=='ready')return false;
 const o=f.obstacles.find(v=>Math.abs(point.x-v.x-.5)<.58&&Math.abs(point.y-v.y-.5)<.58);
 return !!o?.coverKind&&o.landmark===s.kind&&releaseLandmark(f,s,landmarkFace(o,bull),bull,'bull');
}
export function landmarkSlows(f,e){
 const s=f.hearthStep?.landmark;
 if(s?.phase!=='active'||s.mode==='ash'||e.isBoss||e.art16Leader||e.hp<=0||
  Math.hypot(s.x-e.x,s.y-e.y)>LANDMARK_RADIUS)return false;
 if(!s.shown&&e.moving&&!e.stagger){
  s.shown=true;landmarkWord(f,e.x,e.y-.28,'脚步变慢',LANDMARK_LAYERS[s.mode].edge);
 }
 return true;
}
export function landmarkIntercept(f,p,before,coverStop=Infinity){
 const s=f.hearthStep?.landmark;
 if(!s||s.phase==='spent'||!['pepper','spore'].includes(p.source))return null;
 // Older fan shots carry only the shooter's origin. Determine immunity on
 // release, while the leader is still there, so it survives later movement.
 if(p.ownerId==null&&before.x===p.ownerX&&before.y===p.ownerY&&
  f.enemies.some(e=>(e.isBoss||e.art16Leader)&&e.x===p.ownerX&&e.y===p.ownerY))p.ignoreSmoke=true;
 if(s.phase!=='active'||s.mode!=='ash'||p.ignoreSmoke)return null;
 if(p.ownerId!=null&&f.enemies.some(e=>e.id===p.ownerId&&(e.isBoss||e.art16Leader)))return null;
 // The whole segment matters at low frame rates, including shots starting
 // inside the zone. Interception happens before damage or a graze refund.
 const x=before.x-s.x,y=before.y-s.y,dx=p.x-before.x,dy=p.y-before.y;
 const a=dx*dx+dy*dy,b=x*dx+y*dy,c=x*x+y*y-LANDMARK_RADIUS*LANDMARK_RADIUS;
 if(c>0&&(a<=0||b>=0||b*b<a*c))return null;
 const u=c<=0?0:c/(-b+Math.sqrt(Math.max(0,b*b-a*c)));
 if(u>1||u>=coverStop)return null;
 const hit={x:before.x+dx*u,y:before.y+dy*u};
 if(!s.shown){
  s.shown=true;landmarkWord(f,hit.x,hit.y-.2,'烟幕挡下！',LANDMARK_LAYERS.ash.edge);
 }
 return hit;
}

export function landmarkView(f){
 const s=f.hearthStep?.landmark;
 if(!s||s.phase==='spent')return null;
 if(s.phase==='ready'){
  const o=s.taught&&nearestLandmark(f,s);
  return o?{phase:'ready',x:o.x+.5,y:o.y+.5,layer:LANDMARK_LAYERS[LANDMARK_SITES[s.kind][1]]}:null;
 }
 const active=s.phase==='active';
 return {x:s.x,y:s.y,phase:s.phase,contact:s.contact,mode:s.mode,layer:LANDMARK_LAYERS[s.mode],
  radius:LANDMARK_RADIUS,progress:active?landmarkClamp((s.until-f.elapsed)/LANDMARK_LIFE,0,1):
   landmarkClamp(1-(s.begins-f.elapsed)/LANDMARK_START,0,1)};
}

export function drawLandmarkZone(c,f,reduced=false){
 const z=landmarkView(f);if(!z)return;
 if(z.phase==='ready'){
  c.save();c.translate(z.x,z.y);
  c.strokeStyle='#ffea9a';c.lineWidth=.052;c.lineCap='round';
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+.39;
   c.beginPath();c.arc(0,0,.631,a,a+.75);c.stroke();
  }
  c.restore();return;
 }
 const {radius:r,layer,progress}=z,live=z.phase==='active',a=-Math.PI*.5;
 c.save();c.translate(z.x,z.y);c.lineCap='round';
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);
 c.fillStyle=layer.ground;c.globalAlpha=live?.33:.13;c.fill();
 c.globalAlpha=.85;c.lineWidth=.067;c.strokeStyle=layer.ground;c.stroke();
 c.beginPath();c.arc(0,0,r,a,a+Math.PI*2*progress);
 c.strokeStyle=live?layer.edge:'#ffe794';c.lineWidth=.051;c.stroke();
 for(let i=0;i<12;i++){
  const theta=i*2.4,t=reduced?.65:(f.elapsed*.64+i*.38)%1;
  const k=(.35+t*.55)*r,u=Math.sin(theta)*k,v=Math.cos(theta)*k;
  c.globalAlpha=live?.68:.32;c.fillStyle=i%2?layer.edge:layer.tint;
  c.beginPath();c.ellipse(u,v,z.mode==='ash'?.115:.079,z.mode==='ash'?.089:.032,theta,0,2*Math.PI);c.fill();
 }
 c.restore();
}
