import {mazeAtlas,mazePlan} from './kiln_maze.js?v=cb3-art37';
import {z2a2Icon} from './ui_icons_z2a2.js?v=art32';

// Room charts are traced from the same cells as collision. Only the explorer
// and the visible enemies move between repaints. The atlas hides distant rooms.
const ink={wall:'#9d8d72',rock:'#a8a28d',ice:'#a5e5ed',bars:'#995a3e',lava:'#e26137',vine:'#71955f',water:'#448e9b'};
const tilePath=(cells,k)=>cells.filter(c=>c.kind===k).map(c=>'M'+c.x+' '+c.y+'h1v1h-1Z').join('');
const symbol=(p,large)=>{
 const x=p.body?.x??p.x,y=p.body?.y??p.y,color=p.lit?'#fff89b':'#ffe990';
 if(p.kind==='bridge')return `<rect x="${x-.5}" y="${y-.5}" width="1.04" height="1.04" fill="#e5b570"/>`;
 if(p.kind==='pipe'){
  const d=[...p.links].map(k=>'M'+x+' '+y+'l'+({s:'0 .54',n:'0 -.54',e:'.54 0',w:'-.54 0'})[k]).join('');
  return `<path d="${d}" stroke="${p.lit?'#78fdfd':'#b2996b'}" stroke-width=".32"/>${large&&p.active?'<circle cx="'+x+'" cy="'+y+'" r=".41" fill="none" stroke="#fcc658" stroke-width=".1"/>':''}`;
 }
 if(p.kind==='well')return `<circle cx="${x}" cy="${y}" r=".54" fill="#79f8ff" stroke="#256079" stroke-width=".19"/>`;
 if(['cart','plate','reset'].includes(p.kind))return `<rect x="${x-.5}" y="${y-.5}" width="1" height="1" rx=".14" stroke="#683924" stroke-width=".17" fill="${p.kind==='cart'?'#ce7f39':'#ffe7be'}"/>`;
 if(p.found)return '';
 return `<path d="M${x} ${y-.78}l.67 .78-.67 .78-.67-.78Z" fill="${p.lit?'#c2edb5':color}" stroke="#5e3a1f" stroke-width=".19"/>`;
};
const supplies=f=>(f.nodes||[]).filter(n=>n.type==='gather'&&!n.claimed).map(n=>`<circle cx="${n.x}" cy="${n.y}" r=".53" fill="#acf25b" stroke="#30441a" stroke-width=".15"/>`).join('');
function roomInk(f,large=false){
 const r=f.ruin,w=f.worldW,h=f.worldH;
 const paths=Object.keys(ink).map(k=>{
  const d=tilePath(r.terrain||[],k);
  return d?' <path d="'+d+'" fill="'+ink[k]+'" stroke="'+ink[k]+'" stroke-width=".04"/>':'';
 }).join('');
 return `<svg class="km-floor" viewBox="-.7 -.7 ${w+1.4} ${h+1.4}" aria-hidden="true">
 <rect x="0" y="0" width="${w}" height="${h}" rx="1.3" fill="#31564b"/>${paths}
 ${(r.props||[]).map(p=>symbol(p,large)).join('')}
 ${(r.doors||[]).map(p=>`<rect x="${p.x-.7}" y="${p.y-.7}" rx=".3" width="1.4" height="1.4" stroke="${p.open?'#efffd1':'#ffe7b1'}" fill="${p.open?'#60de9c':'#aa5434'}" stroke-width=".22"/>`).join('')}
 ${f.enemies.map((e,i)=>`<circle data-foe="${i}" cx="${e.x}" cy="${e.y}" r=".47" fill="#ff7658" stroke="#642818" stroke-width=".16" opacity="${e.hp>0?1:0}"/>`).join('')}
 <g data-food>${supplies(f)}</g><circle data-cook cx="${f.pos.x}" cy="${f.pos.y}" r=".87" fill="#fff7bd" stroke="#0e3933" stroke-width=".23"/>
 </svg>`;
}
export function miniMaze(f){
 if(!f.maze||f.ruin.room===3)return '';
 return `<button class="km-radar" data-act="fin-guide" aria-label="打开当前房间图和炉庭地图">${roomInk(f)}</button><div class="km-pickup" role="status" hidden></div>`;
}
export function tickMaze(app,f,action){
 const mini=app.querySelector('.km-radar');
 if(!mini||mini.atTime>f.elapsed&&mini.atTime-f.elapsed<.24)return;
 mini.atTime=f.elapsed+.115;
 if(f.maze.flags.sluice&&!f.ruin.wave&&!mini.dataset.opened){
  mini.innerHTML=roomInk(f);mini.dataset.opened='1';
 }
 const count=(f.nodes||[]).reduce((sum,n)=>sum+Number(n.type==='gather'&&!n.claimed),0);
 if(mini.remaining!==count){mini.querySelector('[data-food]').innerHTML=supplies(f);mini.remaining=count}
 const info=app.querySelector('.km-pickup');
 if(info){
  const reward=f.actionMessageTTL>0&&/采到|背包.*满/.test(f.actionMessage)?f.actionMessage.replace(/^.*采到 /,'收好 '):'';
  const signal=action&&f.ruin.signTime>0&&!/^转向/.test(f.ruin.sign)?f.ruin.sign:'';
  const label=signal||reward||(f.harvestProgress>0?'停留拾取食材':'');
  if(info.textContent!==label){info.textContent=label;info.hidden=!label}
 }
 const place=(el,p)=>{if(el&&p){el.setAttribute('cx',p.x);el.setAttribute('cy',p.y)}};
 place(mini.querySelector('[data-cook]'),f.pos);
 for(const el of mini.querySelectorAll('[data-foe]')){
  const e=f.enemies[+el.dataset.foe];el.setAttribute('opacity',e?.hp>0?1:0);
  if(e?.hp>0)place(el,e);
 }
}
const glyph={entry:'route',hub:'plate',mill:'tools',forge:'energy',pond:'sprout',cistern:'moon',vault:'coin',garden:'soothe',gallery:'wok',heart:'bento',boss:'star'};
// The journal can name only places the cook has actually entered. Compute
// directions through unlocked, visited rooms; do not reveal the puzzle answer.
function routeInk(f,chosen){
 const chart=mazeAtlas(f),rooms=new Map(chart.map(p=>[p.id,p])),g=f.maze.flags;
 const lines=[],near=new Set(),roads=new Map(chart.map(p=>[p.id,[]]));
 const available=(a,b)=>{
  if(a==='boss')return false;
  if(a==='hub'&&b==='gallery'||a==='gallery'&&b==='hub')return !!g.shortcut;
  if(a==='gallery'&&b==='forge'||a==='forge'&&b==='gallery')return !!g.sun;
  if(a==='gallery'&&b==='cistern'||a==='cistern'&&b==='gallery')return !!g.moon;
  return true;
 };
 for(const n of chart.filter(r=>r.seen||r.here))for(const linked of n.links){
  const t=rooms.get(linked);if(!t)continue;
  const active=t.seen&&available(n.id,t.id);
  if(active)roads.get(n.id).push(t.id);
  if(t.seen&&t.id<n.id&&t.links.includes(n.id))continue;
  near.add(t.id);
  lines.push({a:n,b:t,active});
 }
 const visible=chart.filter(p=>p.seen||p.here||near.has(p.id));
 const bottom=Math.max(...visible.map(p=>p.row)),top=Math.min(...visible.map(p=>p.row));
 const depth=Math.max(3,bottom-top+1),mid=(top+bottom)/2;
 const yPos=p=>50+100*(p.row-mid)/depth,xPos=p=>10+p.col*20;
 const list=[[f.maze.id]],visited=new Set([f.maze.id]);let route=[];
 for(const trail of list){
  const id=trail[trail.length-1];if(id===chosen){route=trail;break}
  for(const next of roads.get(id))if(!visited.has(next)){visited.add(next);list.push(trail.concat(next))}
 }
 const paths=lines.map(({a,b,active})=>{
  const highlight=route.includes(a.id)&&Math.abs(route.indexOf(b.id)-route.indexOf(a.id))===1&&route.includes(b.id);
  return `<path fill="none" d="M${xPos(a)*5} ${yPos(a)*3}L${xPos(b)*5} ${yPos(b)*3}" stroke="${highlight?'#328576':active?'#936637':'#b8935b'}" stroke-width="${highlight?10:active?6:4}" stroke-dasharray="${active?'none':'5 6'}" stroke-linecap="round"/>`;
 }).join('');
 const marks=visible.map(p=>{
  const explored=p.here||p.seen,label=explored?p.name.slice(-2):'？';
  return `<button type="button" class="km-knot" data-act="fin-route-${p.id}" data-now="${p.here?'yes':p.seen?'seen':'next'}" ${explored?'':'disabled'} aria-pressed="${p.id===chosen}" style="left:${xPos(p)}%;top:${yPos(p)}%" aria-label="${explored?p.name:'未探索'}">${explored?z2a2Icon(glyph[p.id]||'route'):''}<b>${label}</b></button>`;
 }).join('');
 const note=chosen&&rooms.get(chosen)?.seen?(route.length?route.map(id=>rooms.get(id).name.slice(-2)).join(' › '):'大殿的门已关闭，先安抚陶兽吧。'):'点已到达的房间，查看走法';
 return `<div class="km-graph"><svg width="100%" height="100%" aria-hidden="true" viewBox="0 0 500 300" preserveAspectRatio="none">${paths}</svg>${marks}</div><div class="km-trail">${note}</div>`;
}
const tab=(act,name,on)=>`<button data-act="fin-${act}" type="button" aria-pressed="${on}">${name}</button>`;
export function mazeJournal(f,page){
 const room=page==='guide',help=page==='help',flags=f.maze.flags,plan=mazePlan(f);
 const stamp=(key,art,label)=>`<span data-got="${!!flags[key]}">${z2a2Icon(art)}${label}</span>`;
 const routes=(f.ruin.doors||[]).map(d=>`<div class="km-exit"><b>${({n:'北',s:'南',e:'东',w:'西'})[d.dir]||'门'}</b><span>${d.name}</span><small data-open="${d.open}">${d.open?'已通':d.why||'还打不开'}</small></div>`).join('');
 const blank=`<p>警报响时走进右侧的冷却罩，压力降下来后，去左侧启动日能台。</p>`;
 return `<div class="km-tabs">${tab('guide','本室',room)}${tab('route','全图',!room&&!help)}${tab('help','看提示',help)}</div>
 ${help?`<div class="km-help">${z2a2Icon('ledger')}<b>${plan.goal}</b><p>${plan.tip}</p></div>`:room?`<div class="km-view">${roomInk(f,true)}<div class="km-legend"><b>你在这里</b><b>守卫</b><b>机关</b><b>通路</b><b>泉水</b><b>封门</b>${supplies(f)?'<b>食材</b>':''}</div></div>${routes||blank}`:routeInk(f,page.slice(6))}
 <div class="km-relics">${stamp('sun','energy','日火锤')}${stamp('moon','moon','月泉阀')}<span>配件 ${f.ruinNotes?.length||0}/2</span></div>
 ${help?'':`<p class="km-plan">${plan.goal}</p>`}`;
}
