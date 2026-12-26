// Reference photography, not a new character model or a game state editor.
import {roundedFactory} from './three_y1_models.js?v=y1';
import {makeChefY2} from './three_y2b_chef.js?v=z2c12-nf04d4-hl7';
import {makeGuestFactory} from './three_y6_guests.js?v=y6';
import {dinerIdentity} from './three_y6_life.js?v=y6';
import {sharedThree} from './three_y6a_recovery.js?v=art21-r170';
import {makeLivingCrew} from './three_ld01_crew.js?v=nf04d2-hl7';
import {REGULAR_GUESTS,LD_CREW} from './engine.js?v=nf01-rpg';
import {devMakeState} from './devtools_01.js?v=devtools01';

export const CAPTURE_SIZE=Object.freeze({half:Object.freeze({width:1024,height:768}),full:Object.freeze({width:768,height:1024})});
const guestCaptures={ami:'family',boro:'adventurer',bobo:'regular'};
const guestTraits={ami:'Preserve the mushroom cap shape and spots, round face, small body, clothing, apron-like cream front panel, belt and exact reference palette. This is a mushroom folk character, not a human wearing a mushroom hat.',boro:'Preserve the actual dwarf miner helmet, horns, beard shape and color, facial features, clothing and exact reference palette. Keep the stocky dwarf proportions.',bobo:'Preserve the actual green slime body, face, translucent-looking material, highlights and pseudopods. Keep the entire distinctive gelatinous silhouette; do not invent a human torso, clothing or legs.'};
const crewTraits={raccoon:'Preserve the tapered snout, dark eye mask, rounded ears, striped tail, small chef cap and apron.',rabbit:'Preserve the long rabbit ears, narrow shoulders, incisors, fur and apron.',boar:'Preserve the broad snout, tusks, mane, heat band and sturdy body.',otter:'Preserve the round muzzle, whiskers, small ears, long body and tail.',mushroom:'Preserve the spotted mushroom cap, head, apron and mushroom folk anatomy; do not turn this character into a human.',owl:'Preserve the owl eye discs, beak, feather tufts, wings and apron.',red_panda:'Preserve red-brown fur, white brows and cheeks, black limbs, thick ringed tail and apron.',dwarf:'Preserve the stocky body, beard locks, smith cap and badge, and apron.',deer:'Preserve the antlers with leaves, ears, slender deer face and apron.'};
const characters={
 kett:{name:'Kett · 主厨',source:'makeChefY2 / signature=true',traits:'Preserve his swept brown fringe, asymmetric cream chef cap with copper badge, blue jacket, warm red scarf, cream apron, leather diagonal strap and satchel.'},
 ...Object.fromEntries(Object.entries(guestCaptures).map(([id,segment])=>[id,{name:REGULAR_GUESTS[segment].name+' · 熟客',source:'makeGuestFactory / '+segment,traits:guestTraits[id],group:'熟客',segment}])),
 ...Object.fromEntries(Object.entries(LD_CREW).map(([id,p])=>[id,{name:p.name+' · '+p.title,source:'makeLivingCrew / '+id,traits:crewTraits[id]+' Match the actual reference palette, outfit and species-specific proportions; do not redesign the costume.',group:'员工',species:id}]))
};
export const CAPTURE_CHARACTERS=Object.freeze(Object.keys(characters));
const styles={
 storybook:{name:'奇幻绘本 RPG',text:'Handcrafted fantasy storybook RPG illustration, delicate warm-brown linework, clean painterly cel shading, subtle paper-like brush texture on the character only, warm earthy colors, cozy tavern adventure charm, appealing expressive face and simple readable shapes.'},
 jrpg:{name:'日式 JRPG',text:'Classic Japanese fantasy RPG dialogue portrait, confident refined anime-inspired linework, controlled two-to-three-layer cel shading, crisp color separation, expressive eyes and pose, tasteful fantasy costume detail. Preserve non-human anatomy; do not turn all characters into generic anime humans.'},
 indie:{name:'温暖独立游戏插画',text:'Warm contemporary indie fantasy life-sim illustration, soft gouache-like rendering with refined shapes, restrained outlines, gentle tactile texture, rounded approachable anatomy, harmonious cozy colors, expressive personality without glossy mobile-game rendering.'}
};
const views={front:{angle:0,half:true,label:'正面半身'},threequarter:{angle:35,half:true,label:'3/4 半身'},full:{angle:0,half:false,label:'正面全身'}};
export function capturePrompt(id,style){
 const c=characters[id]||characters.kett,s=styles[style]||styles.storybook;
 return 'Using the attached ACTUAL Oddpot Kitchen 3D model screenshots as strict identity references, create one polished original 2D RPG conversation portrait of '+c.name.split(' · ')[0]+'. '+c.traits+' '+s.text+(id==='bobo'?' Full intact slime silhouette,':' Waist-up,')+' neutral friendly expression, relaxed natural pose, subtly turned toward screen center, isolated on transparent background if supported (otherwise a flat neutral gray), no environment, no text, no dialogue box, no decorative frame, no added props or redesigned costume. Keep the head and all distinctive headwear, ears or antlers fully visible, preserve the character proportions and distinctive silhouette; do not just trace the 3D render or make a plastic 3D render. Clean edges, game-ready illustration, sufficient negative space around the silhouette for cropping. Consistency with the supplied actual game model takes priority over stylistic embellishment.';
}
export function guestReferenceOrder(segment){
 const named=REGULAR_GUESTS[segment];if(!named)throw Error('Unknown named guest.');
 for(let day=2;day<=60;day++){
  const s=devMakeState({id:'scene-service',day,stars:0,weather:'clear'});
  const order=s.service.orders.find(o=>o.guestId===named.id&&o.segment===segment);
  if(order)return {order,day};
 }
 throw Error('No real named order found for '+named.id);
}
export function amiReferenceOrder(){return guestReferenceOrder('family');}
export function createCaptureModels(T){
 const rounded=roundedFactory(T),chef=makeChefY2(T,rounded,true),factory=makeGuestFactory(T,rounded);
 chef.update(0,{facing:'front',moving:false,working:false,carrying:false});
 const models={kett:{root:chef.root,identity:'signature chef'}};
 for(const [id,segment] of Object.entries(guestCaptures)){
  const guest=factory.create(segment),fixture=guestReferenceOrder(segment),identity=dinerIdentity(fixture.order.id,segment),t=(1.3-identity.phase)/identity.tempo;
  guest.update(t,{id:fixture.order.id,order:fixture.order,facing:'front',moving:false,seated:false,waiting:false});
  guest.root.children[0].children[0].rotation.set(0,0,0);
  models[id]={root:guest.root,identity:REGULAR_GUESTS[segment].id+' / day '+fixture.day+' / '+fixture.order.id+' / variant '+identity.variant};
 }
 for(const id of Object.keys(LD_CREW)){
  const staff=makeLivingCrew(T,rounded,id);staff.update(0,{facing:'front',moving:false,working:false,carrying:false});
  models[id]={root:staff.root,identity:'LD_CREW / '+id+' / neutral'};
 }
 return models;
}
export function visibleCaptureBounds(T,root){
 root.updateMatrixWorld(true);
 const bounds=new T.Box3(),part=new T.Box3();root.traverseVisible(o=>{
  if(!o.isMesh||!o.geometry)return;
  o.geometry.computeBoundingBox();part.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);bounds.union(part);
 });
 if(bounds.isEmpty())throw Error('Character geometry is empty.');return bounds;
}
export function makeCaptureStage(T,canvas){
 const models=createCaptureModels(T),scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;renderer.setClearColor(0x000000,0);
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,30);
 scene.add(new T.HemisphereLight(0xfff7eb,0xbac3c9,2.0));
 const key=new T.DirectionalLight(0xfff8ed,2.05);key.position.set(-3,5,6);scene.add(key);
 const fill=new T.DirectionalLight(0xe6f1ff,.8);fill.position.set(4,2,5);scene.add(fill);
 const rim=new T.DirectionalLight(0xffffff,.65);rim.position.set(0,4,-4);scene.add(rim);
 let current=null;
 return {render(id,view,bg){
  if(!Object.hasOwn(models,id)||!Object.hasOwn(views,view))throw Error('Unknown capture preset.');
  if(current)scene.remove(current);const m=models[id],v=views[view];current=m.root;scene.add(current);current.rotation.set(0,v.angle*Math.PI/180,0);
  const output=CAPTURE_SIZE[v.half?'half':'full'];renderer.setSize(output.width,output.height,false);
  const bounds=visibleCaptureBounds(T,current),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),aspect=output.width/output.height;
  const top=bounds.max.y+size.y*.09,lower=bounds.min.y+size.y*(v.half&&id!=='bobo'?.31:-.09);
  const height=Math.max(top-lower,size.x*1.20/aspect)*(v.half?1:1.12),width=height*aspect,y=v.half?top-height/2:center.y;
  camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;
  camera.position.set(center.x,y,8);camera.lookAt(center.x,y,0);camera.updateProjectionMatrix();
  scene.background=bg==='transparent'?null:new T.Color('#b6b5b2');renderer.render(scene,camera);
  return {id,view,bg,identity:m.identity,angle:v.angle,width:output.width,height:output.height};
 },dispose(){renderer.dispose();}};
}
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id),canvas=$('capture-image');
 if(canvas){
  const select=$('character');select.replaceChildren();
  for(const group of ['主角','熟客','员工']){const g=document.createElement('optgroup');g.label=group;for(const [id,c] of Object.entries(characters)){if((c.group||'主角')!==group)continue;const opt=document.createElement('option');opt.value=id;opt.textContent=c.name;g.append(opt);}select.append(g);}
  const query=new URLSearchParams(location.search);
  for(const [id,valid] of [['character',characters],['view',views],['style',styles]])if(Object.hasOwn(valid,query.get(id)))$(id).value=query.get(id);
  if(query.get('bg')==='transparent')$('bg').value='transparent';
  let stage,meta;
  const setPrompt=()=>{$('prompt').value=capturePrompt($('character').value,$('style').value);};
  function render(){
   setPrompt();if(!stage)return;const id=$('character').value,view=$('view').value,bg=$('bg').value;
   meta=stage.render(id,view,bg);canvas.dataset.character=id;canvas.dataset.view=view;canvas.dataset.bg=bg;canvas.dataset.identity=meta.identity;canvas.dataset.angle=String(meta.angle);
   $('source').textContent=characters[id].source+' · '+meta.identity;$('file').textContent=id+'_'+view+'_'+bg+'.png';
   $('status').textContent='已渲染 · '+meta.width+' × '+meta.height+' PNG · '+views[view].label;document.documentElement.dataset.captureReady='1';$('download').disabled=false;
  }
  for(const id of ['character','view','bg','style'])$(id).addEventListener('change',render);
  $('download').addEventListener('click',()=>{if(!meta)return;const filename=meta.id+'_'+meta.view+'_'+meta.bg+'.png',a=document.createElement('a');a.download=filename;a.href=canvas.toDataURL('image/png');a.click();});
  $('copy').addEventListener('click',async()=>{const p=$('prompt');try{await navigator.clipboard.writeText(p.value);$('copy-status').textContent='已复制提示词';}catch{p.focus();p.select();$('copy-status').textContent='已选中文本，可手动复制';}});
  setPrompt();
  (async()=>{try{
   let T;for(let i=0;i<5&&!T&&!sharedThree.exhausted;i++){T=await sharedThree.tryLoad();if(!T)await new Promise(r=>setTimeout(r,1100));}
   if(!T)throw Error('Three.js 加载失败，请检查网络后重试。');stage=makeCaptureStage(T,canvas);render();
  }catch(e){$('status').textContent=String(e.message||e);document.documentElement.dataset.captureReady='error';console.error(e);}})();
 }
}
