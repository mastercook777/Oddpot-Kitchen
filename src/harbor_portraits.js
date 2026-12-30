// CLOUD02. Select by the current line's speaker, never by the quest giver
// or by a species shared with another character. The ledger owns the name.
const portFaces={
 grain:{
  neutral:new URL('../assets/portraits/mailli_chat_bust_v1.webp',import.meta.url).href,
  wary:new URL('../assets/portraits/mailli_wary_bust_v1.webp',import.meta.url).href,
  joy:new URL('../assets/portraits/mailli_delight_bust_v1.webp',import.meta.url).href
 },
 chef:{
  neutral:new URL('../assets/portraits/kett_bust_neutral_v1.webp',import.meta.url).href,
  shy:new URL('../assets/portraits/kett_shy_bust_v1.webp',import.meta.url).href,
  wonder:new URL('../assets/portraits/kett_wonder_bust_v1.webp',import.meta.url).href,
  listen:new URL('../assets/portraits/kett_listen_bust_v1.webp',import.meta.url).href,
  read:new URL('../assets/portraits/kett_read_bust_v1.webp',import.meta.url).href,
  joy:new URL('../assets/portraits/kett_relief_bust_v1.webp',import.meta.url).href
 },
 helper:{
  neutral:new URL('../assets/portraits/port_alan_bust_neutral_v1.webp',import.meta.url).href,
  focus:new URL('../assets/portraits/port_alan_bust_focus_v1.webp',import.meta.url).href,
  joy:new URL('../assets/portraits/port_alan_bust_joy_v1.webp',import.meta.url).href
 },
 waiter:{
  neutral:new URL('../assets/portraits/port_xiaoyu_bust_neutral_v1.webp',import.meta.url).href,
  focus:new URL('../assets/portraits/port_xiaoyu_bust_focus_v1.webp',import.meta.url).href,
  joy:new URL('../assets/portraits/port_xiaoyu_bust_joy_v1.webp',import.meta.url).href
 },
 waiter2:{
  neutral:new URL('../assets/portraits/port_xiaolan_bust_neutral_v1.webp',import.meta.url).href,
  focus:new URL('../assets/portraits/port_xiaolan_bust_focus_v1.webp',import.meta.url).href,
  joy:new URL('../assets/portraits/port_xiaolan_bust_joy_v1.webp',import.meta.url).href
 },
 helper2:{
  neutral:new URL('../assets/portraits/port_xiaoqi_bust_neutral_v1.webp',import.meta.url).href,
  focus:new URL('../assets/portraits/port_xiaoqi_bust_focus_v1.webp',import.meta.url).href,
  joy:new URL('../assets/portraits/port_xiaoqi_bust_joy_v1.webp',import.meta.url).href
 },
 judge:{
  neutral:new URL('../assets/portraits/port_baiting_bust_neutral_v1.webp',import.meta.url).href,
  focus:new URL('../assets/portraits/port_baiting_bust_focus_v1.webp',import.meta.url).href,
  joy:new URL('../assets/portraits/port_baiting_bust_joy_v1.webp',import.meta.url).href
 },
 pilot:{
  neutral:new URL('../assets/portraits/port_laolu_bust_neutral_v1.webp',import.meta.url).href,
  focus:new URL('../assets/portraits/port_laolu_bust_focus_v1.webp',import.meta.url).href,
  joy:new URL('../assets/portraits/port_laolu_bust_joy_v1.webp',import.meta.url).href
 }
};

// One-based turns in harborPage. Explicit mood cues take precedence for
// alternate lines, late arrivals and the response to the player's choice.
function portExpression(id,{mood,tale,index,mode}){
 const faces=portFaces[id];
 if(typeof mood==='string'&&Object.hasOwn(faces,mood))return mood;
 if(mode==='badge'||!tale||!Number.isInteger(index))return 'neutral';
 if(id==='chef'){
  if(tale==='lease')return index===2?'wonder':'neutral';
  if(tale==='drying')return index===2?'shy':'joy';
  if(tale==='orders'&&index===4)return 'wonder';
  if(['orders','reply','log','traces','favor','knot'].includes(tale))return 'read';
  if(['wind','hoist','steam','rendezvous','star3'].includes(tale))return 'listen';
  if(['ending','return','sign','supper','loom','drawing'].includes(tale))return 'joy';
  if(['star1','judge','grain'].includes(tale))return 'shy';
 }
 if(id==='grain'){
  if(tale==='drawing')return index===1?'joy':'neutral';
  if((tale==='tin'&&index===1)||(['lease','ending'].includes(tale)&&index===3))return 'wary';
  if((tale==='lease'&&index===1)||(tale==='ending'&&index!==3)||index>=3)return 'joy';
 }
 // Tie changes of pose to an action or object in the spoken scene.
 if(id==='waiter'&&tale==='knot')return 'joy';
 if(id==='pilot'&&tale==='drying'&&index===3)return 'focus';
 if(id==='helper'&&(tale==='traces'&&index>=3||tale==='rendezvous'&&index===1))return 'focus';
 if(id==='waiter'&&(tale==='return'||tale==='favor'||tale==='waiter'&&index===1))return 'focus';
 if(id==='waiter2'&&tale==='waiter2'&&index===1)return 'focus';
 if(id==='helper2'&&(tale==='steam'||tale==='helper2')&&index===1)return 'focus';
 if(id==='judge'&&tale==='reply')return 'focus';
 if(id==='pilot'&&(tale==='hoist'||tale==='log'||(tale==='ruins'||tale==='pilot')&&index===1))return 'focus';
 if(id===tale&&index>=3)return 'joy';
 if(id==='waiter2'&&tale==='return')return 'joy';
 if(id==='helper'&&tale==='sign')return 'joy';
 if(['orders','freight','wind','rendezvous'].includes(tale)&&index>=4)return 'joy';
 if(['loom','atlas','star2'].includes(tale)&&index>=3)return 'joy';
 return 'neutral';
}
export function harborPortraitSrc(id,options={}){
 if(typeof id!=='string'||!Object.hasOwn(portFaces,id))return '';
 return portFaces[id][portExpression(id,options)];
}

export function harborPortrait(id,options={}){
 const src=harborPortraitSrc(id,options);
 if(!src)return '';
 const mode=['badge','bust'].includes(options.mode)?options.mode:'dialogue';
 const expression=portExpression(id,options);
 // The NPC's name and controls stay on the paper if art cannot be decoded.
 // No inline alt label competing with the line's live region.
 return '<span aria-hidden="true" class="port-portrait port-portrait-'+mode+'" data-port-portrait="'+id+'" data-expression="'+expression+'">'+
  '<img src="'+src+'" width="768" height="1024" decoding="async" draggable="false" alt="" '+
  (mode==='badge'?'loading="lazy"':'fetchpriority="high"')+' onerror="this.parentElement.hidden=true"></span>';
}

const portWarm=new Map();
// Optional lookahead for the next exchange, never a chapter-wide preload.
export function warmHarborPortraits(lines=[]){
 if(typeof Image==='undefined'||!Array.isArray(lines))return;
 let count=0;
 for(const line of lines){
  const url=typeof line==='string'?harborPortraitSrc(line):harborPortraitSrc(line?.speaker,line);
  if(!url||portWarm.has(url))continue;
  if(portWarm.size>=4)portWarm.delete(portWarm.keys().next().value);
  const image=new Image();
  image.decoding='async';
  image.onload=image.onerror=()=>{
   if(!image.naturalWidth&&portWarm.get(url)===image)portWarm.delete(url);
  };
  portWarm.set(url,image);
  image.src=url;
  if(++count>=2)break;
 }
}
