// Formal production UI architecture. Gameplay, persistence and actions remain in app/engine.
export function ui2Scene(phase,hasField){return ['forecast','menu','prep','service','report','upgrade'].includes(phase)?'room':phase==='field'?(hasField?'field':'departure'):'research'}
export function ui2Mount(root,markup,phase,hasField){
 const t=document.createElement('template');t.innerHTML=markup.trim();const incoming=t.content.firstElementChild,newStage=incoming.querySelector('.stage'),scene=ui2Scene(phase,hasField);
 let shell=root.querySelector('.game-shell'),stage=shell?.querySelector('.stage'),room=stage?.querySelector(':scope > .ui2-room-host');
 if(!shell){shell=document.createElement('div');stage=document.createElement('main');shell.append(stage);root.replaceChildren(shell)}
 const oldScene=shell.dataset.ui2Scene;shell.className=incoming.className+' ui2-shell';shell.dataset.ui2Transition=String(!!oldScene&&oldScene!==scene);shell.dataset.ui2Scene=scene;shell.dataset.ui2Mode=phase;stage.className=newStage.className;
 // Keep the real room canvas AND its renderer parent connected across modes.
 const nextRoom=scene==='room'?newStage.querySelector('#diner-canvas')?.parentElement:null;
 if(nextRoom){
  if(!room){room=nextRoom;room.classList.add('ui2-room-host');stage.prepend(room)}
  else {
   const live=room.querySelector('#diner-canvas');
   for(const el of Array.from(room.children))if(el!==live&&el.tagName!=='CANVAS')el.remove();
   for(const el of Array.from(nextRoom.children))if(el.tagName!=='CANVAS')room.append(el);
   nextRoom.remove();
  }
 }else if(room){room.remove();room=null}
 const priorField=stage.querySelector('#forest-canvas'),nextField=newStage.querySelector('#forest-canvas');
 if(priorField&&nextField&&scene==='field')nextField.replaceWith(priorField);
 // Keep the workbench host connected during live CB3 actions. A fresh host resets the renderer's motion tracks.
 let retained=null;
 const oldLive=stage.querySelector(':scope > .cb3-live-workbench'),nextLive=newStage.querySelector(':scope > .cb3-live-workbench');
 const oldResult=stage.querySelector(':scope > .cb3-result-world'),nextResult=newStage.querySelector(':scope > .cb3-result-world');
 const hostSelector='.v063-live-pan,.v014c-hearth';
 if(scene==='research'&&oldLive&&nextLive&&oldLive.className===nextLive.className){
  const prior=oldLive.querySelector(hostSelector),fresh=nextLive.querySelector(hostSelector);
  if(prior&&fresh){
   prior.className=fresh.className;
   // Keep the canvas and its renderer-owned hint, while refreshing hidden 2D fallback food.
   for(const child of Array.from(prior.children))if(child.tagName!=='CANVAS'&&child.dataset.y4bHidden==='1')child.remove();
   if(!prior.dataset.y4bActive)prior.replaceChildren(...Array.from(fresh.childNodes));
   else for(const child of Array.from(fresh.children)){child.style.visibility='hidden';child.dataset.y4bHidden='1';child.dataset.y4bOldVisibility='';prior.append(child)}
   for(const child of Array.from(oldLive.children))if(child!==prior)child.remove();
   for(const child of Array.from(nextLive.children)){if(child===fresh)continue;if(child.compareDocumentPosition(fresh)&4)oldLive.insertBefore(child,prior);else oldLive.append(child)}
   nextLive.remove();retained=oldLive;
  }
 }
 if(scene==='research'&&nextResult){
  const frozen=oldResult?.querySelector('.cb3-result-room > .cb3-live-workbench')||oldLive;
  if(frozen){frozen.inert=true;nextResult.querySelector('.cb3-result-room').replaceChildren(frozen)}
 }
 for(const el of Array.from(stage.children))if(el!==room&&el!==retained)el.remove();
 stage.append(...Array.from(newStage.childNodes));
 // Header, overlay and dock may update; the world host and shell identity do not.
 for(const el of Array.from(shell.children))if(el!==stage)el.remove();
 for(const el of Array.from(incoming.childNodes)){if(el===newStage){incoming.removeChild(el);break}shell.insertBefore(el,stage)}
 shell.append(...Array.from(incoming.childNodes));
 for(const el of shell.children)el.inert=false;
 return shell;
}
export function ui2SlotGrid(sheet,selection){
 if(!sheet)return;const kind=sheet.dataset.sheetKind,body=sheet.querySelector('.sheet-body');if(!body)return;
 const schemas={
 stock:{container:'.stock-list[aria-label]',item:'.stock-line',art:'.ingredient-icon',label:el=>el.querySelector('span')?.textContent,quantity:el=>Number(el.dataset.remaining)?'余 '+el.dataset.remaining:'售罄'},
 crew:{container:'.staff-roster',item:'.staff-person',art:'.pantry-bust,.v12d-staff-portrait',label:el=>el.querySelector('.staff-person-head b')?.textContent},
 book:{container:'.v063-book-list,.v102-guest-list',item:'.v063-book-entry,.v102-guest-card',art:'.z2b-dish-art,.z2c13-unknown,.pantry-bust,.v104-guest-portrait,.v104-guest-unknown',label:el=>el.querySelector('strong')?.textContent},
 menu:{container:'.book-list',item:'.v101-menu-option',art:'.z2b-dish-art',label:el=>el.querySelector('strong')?.textContent},
 'field-bag':{container:'.book-list',item:'[data-discard]',art:'.book-icon',label:el=>el.querySelector('strong')?.textContent}
 };
 const def=schemas[kind];if(!def)return;const list=body.querySelector(def.container);if(!list)return;
 const items=Array.from(list.querySelectorAll(def.item));if(!items.length)return;
 const key=kind+':'+(sheet.dataset.ui2Context||'');let selected=selection[key];
 if(!Number.isInteger(selected)||selected<0||selected>=items.length){
  selected=0;
  if(kind==='stock'){
   const needed=items.findIndex(item=>Number(item.dataset.remaining)>0&&Number(item.querySelector('.market-need')?.dataset.short)>0);
   // Keep this choice when its deficit disappears after a purchase.
   selection[key]=selected=Math.max(0,needed);
  }
 }
 const grid=document.createElement('div');grid.className='ui2-slots '+(kind==='crew'?'ui2-crew-slots':'');grid.setAttribute('role','group');grid.setAttribute('aria-label','选择'+({stock:'食材',crew:'伙伴',book:'图鉴条目',menu:'料理','field-bag':'背包物品'}[kind]));
 items.forEach((item,i)=>{
  const btn=document.createElement('button');btn.type='button';btn.className='ui2-slot';btn.dataset.act='ui2-slot:'+key+':'+i;btn.setAttribute('aria-pressed',String(i===selected));
  const label=(def.label(item)||'未发现').trim();btn.setAttribute('aria-label',label);const art=item.querySelector(def.art);
  if(art){const copy=art.cloneNode(true);copy.removeAttribute('id');for(const canvas of [copy,...copy.querySelectorAll('canvas')]){if(canvas.dataset?.crewPortrait){canvas.dataset.ui2CrewPortrait=canvas.dataset.crewPortrait;delete canvas.dataset.crewPortrait}if(canvas.dataset?.guestPortrait){canvas.dataset.ui2GuestPortrait=canvas.dataset.guestPortrait;delete canvas.dataset.guestPortrait}}btn.append(copy)}
  const title=document.createElement('small');// Keep full descriptions on the button and detail. The crew grid only needs names.
  title.textContent=kind==='crew'?label.split(' · ')[0]:label==='未遇见的食客'?'未遇见':label;
  btn.append(title);if(def.quantity){const qty=document.createElement('b');qty.textContent=def.quantity(item)||'';btn.append(qty)}
  if(kind==='stock'){
   // The detail's ingredient name and image have separate nodes. Move the
   // estimate once, outside both, so it never gets folded into either copy.
   const need=item.querySelector('.market-need');
   if(need)btn.append(need);
   btn.setAttribute('aria-label',[label,def.quantity(item),need?.textContent].filter(Boolean).join('，'));
  }
  grid.append(btn);item.hidden=i!==selected;item.classList.add('ui2-selected-detail');
 });
 list.classList.add('ui2-detail-list');for(const head of list.querySelectorAll('.z2b-menu-group'))head.hidden=true;
 list.before(grid);
}

// The cloned slot canvas has no pixel buffer. Copy the real drawn portrait
// after the existing art renderer has painted its original canvas.
export function ui2SyncPortraits(root){
 for(const copy of root.querySelectorAll('canvas[data-ui2-crew-portrait],canvas[data-ui2-guest-portrait]')){
  const role=copy.dataset.ui2CrewPortrait,guest=copy.dataset.ui2GuestPortrait;
  const source=Array.from(root.querySelectorAll(role?'canvas[data-crew-portrait]':'canvas[data-guest-portrait]')).find(c=>role?c.dataset.crewPortrait===role:c.dataset.guestPortrait===guest);
  if(source){copy.width=source.width;copy.height=source.height;copy.getContext('2d')?.drawImage(source,0,0)}
 }
}
