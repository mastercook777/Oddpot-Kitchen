import {harborDishBase} from './harbor_dishes.js?v=cb3-cloud02';

// Deterministic, presentation-only cooked portions, not raw inventory models.
const cookedPalette={
 beef:['slice','#985333','#633522'],chicken:['chunk','#bc773e','#784021'],mushroom:['cap','#b88c67','#775548'],garlic:['chip','#e8c88d','#b58b53'],chili:['pepper','#a51e13','#d84b24'],cabbage:['leaf','#83a24c','#4a7339'],onion:['onion','#e7c98d','#b18550'],potato:['potato','#d4af65','#a47a41'],cloud_rice:['grain','#f0e2b8','#d8c591'],sky_moss:['leaf','#6d9f77','#376e50'],storm_egg:['egg','#f1dfb9','#e6a64f'],sour_bell:['bell','#b4bb70','#6d874a'],gale_core:['crystal','#85c0bd','#527e88'],mushroom_heart:['cap','#9874ad','#d3adc9'],ember_pepper:['pepper','#cf3b15','#e98b38'],tide_sour_pulp:['fruit','#a779a8','#e0a6b9'],starlit_nectar:['nectar','#d7a04b','#eec979']};
export function platedDishPlan(result){
 const v=result?.cbCandidate;if(!result?.sellable||!v)return null;
 const type=['WOK','POT','GRILL','STEAM'].includes(result.vessel)?result.vessel:'WOK',ids=(v.ingredientIds||result.ids||[]).filter(x=>typeof x==='string').slice(0,3);
 if(!ids.length)return null;
 const rarity=Math.max(1,Math.min(5,Number(v.rarity)||1)),seed=[v.recipeId||result.recipeId||'',...ids].join(':').split('').reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,17);
 const portionCount=type==='GRILL'?3:ids.length===2?7:5,parts=[];
 const isSeasoning=id=>['chili','garlic','ember_pepper','starlit_nectar','tide_sour_pulp'].includes(id);
 const riceSteam=type==='STEAM'&&ids.includes('cloud_rice');
 const counts=ids.map(id=>type==='WOK'?(isSeasoning(id)?(ids.every(isSeasoning)?10:9):(ids.length===2?17:12)):riceSteam?(id==='cloud_rice'?16:8):portionCount);
 for(let j=0;j<Math.max(...counts);j++)for(let i=0;i<ids.length;i++){
  if(j>=counts[i])continue;
  const id=ids[i],p=cookedPalette[id]||(id.includes('mushroom')?cookedPalette.mushroom:id.includes('pepper')?cookedPalette.chili:['chunk','#c9a26c','#91633d']);
  const n=j*ids.length+i,a=n*2.39996+(seed%360)*Math.PI/180,r=.20+Math.sqrt((n+.5)/(portionCount*ids.length))*.69;
  let x=Math.cos(a)*r,z=Math.sin(a)*r*.82,y=type==='POT'?.40:type==='STEAM'?.30:.25;
  if(type==='GRILL'){x=(i-(ids.length-1)/2)*.47+(j%2?.035:-.035);z=(j-1)*.48;y=.24;}
  if(type==='STEAM'){
   if(riceSteam){const rice=id==='cloud_rice',theta=j*2.39996+i*.91+seed%13,spread=(rice?.59:.47)*Math.sqrt((j+.5)/counts[i]);x=Math.cos(theta)*spread;z=Math.sin(theta)*spread*.83;y=rice?.36+(1-spread/.59)*.035:.46+(j%3)*.018;}
   else{const theta=j*2.39996+i*1.6,spread=.24+.39*Math.sqrt((j+.5)/counts[i]);x=Math.cos(theta)*spread+(i-(ids.length-1)/2)*.18;z=Math.sin(theta)*spread*.82;}
  }
  if(type==='WOK'){
   // Tangled, irregular mound: lower portions support the shorter upper layer.
   const upper=j>=Math.ceil(counts[i]*.62),k=(j*ids.length+i),phi=k*2.39996+seed%17;
   const spread=(upper?.34:.77)*Math.sqrt(((k*7+seed%23)%29+2)/31);
   x=Math.cos(phi)*spread+.045*Math.sin(k*1.7);z=Math.sin(phi)*spread*.87;
   y=(isSeasoning(id)?.43:upper?.32:.17)+(k%4)*.018;
  }
  parts.push({id,shape:p[0],color:p[1],edge:p[2],x,y,z,angle:type==='GRILL'?0:a,scale:type==='WOK'?(isSeasoning(id)?.70:.95)+((seed+n*13)%7)*.045:.84+((seed+n*13)%7)*.045,tilt:type==='WOK'?Math.sin(n*1.71)*.25:0});
 }
 return {type,ids,rarity,first:!!result.firstDiscovery,parts,liquidSurface:type==='POT',sauce:ids.includes('chili')||ids.includes('ember_pepper')?'#b2502c':ids.includes('beef')?'#945a35':ids.includes('mushroom')?'#b48953':'#d1a865',duration:result.firstDiscovery||rarity>=4?1150:650};
}

// ART22A: static 2.5D menu illustration of the exact same plated plan.
// No canvas, WebGL contexts, remote assets or new recipe/quality calculations.
export function art22aDishMarkup(v){
 const p=platedDishPlan({sellable:true,vessel:v?.vessel,cbCandidate:v});
 if(!p)return '';
 const n=x=>Number(x.toFixed(2));
 const pot=p.type==='POT',grill=p.type==='GRILL',steam=p.type==='STEAM';
 const plate=grill?
  '<path d="M12 61 23 28 122 28 134 61 125 87 20 87Z" fill="#967852"/><path d="M13 58 23 23 121 23 132 58 121 78 23 78Z" fill="#f2dfb2" stroke="#b49b70" stroke-width="2"/><path d="M24 55 31 32 113 32 122 55 113 69 31 69Z" fill="#d3b68a"/>':
  pot?
  '<path d="M11 49Q15 94 72 98Q129 94 133 49Z" fill="#b6a178" stroke="#8e7655" stroke-width="2"/><ellipse cx="72" cy="49" rx="61" ry="35" fill="#f6e6c7" stroke="#487267" stroke-width="3"/><ellipse cx="72" cy="49" rx="53" ry="28" fill="'+p.sauce+'"/><path d="M27 43Q48 22 84 26M91 68Q112 63 117 53" fill="none" stroke="#f0c483" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>':
  steam?
  '<path d="M11 55Q10 88 72 95Q134 88 133 55Z" fill="#ac7541" stroke="#82552f" stroke-width="2"/><ellipse cx="72" cy="51" rx="61" ry="34" fill="#deb47b" stroke="#956638" stroke-width="3"/><ellipse cx="72" cy="51" rx="52" ry="27" fill="#ecd4a6"/><path d="M32 38 110 38M23 46 121 46M23 54 121 54M31 62 113 62" stroke="#c09a64" stroke-width="2"/>':
  '<ellipse cx="72" cy="66" rx="63" ry="30" fill="#b29a71"/><ellipse cx="72" cy="58" rx="63" ry="33" fill="#f8e8c7" stroke="#b39c73" stroke-width="2"/><ellipse cx="72" cy="58" rx="54" ry="26" fill="#e7d3ab" stroke="#487267" stroke-width="2"/><ellipse cx="72" cy="56" rx="44" ry="21" fill="#c7ab7a" opacity=".45"/>';
 const skewers=grill?[-.48,0,.48].map(z=>'<path d="M22 '+n(52+z*27)+'H122" stroke="#8c5c34" stroke-width="3" stroke-linecap="round"/>').join(''):'';
 const parts=[...p.parts].sort((a,b)=>(a.z+a.y*.1)-(b.z+b.y*.1)).map((q,i)=>{
  const x=n(72+q.x*(grill?47:43)),y=n((pot?56:steam?59:grill?59:60)+q.z*28-q.y*19),s=n(q.scale*(grill?1.15:pot?.96:1)),a=n(q.angle*180/Math.PI),c=q.color,e=q.edge;
  const f=(d,fill=c,stroke=e,sw=1.2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round"/>';
  let shape='';
  switch(q.shape){
   case 'slice':shape=f('M-11 -3Q-8 -8 -2 -6L9 -4 12 1 7 6 -4 7 -11 3Z')+f('M-7 -3Q-1 -6 5 -3L2 -1 -4 0Z',e,'none',0);break;
   case 'chunk':shape=f('M-9 -3 -4 -8 5 -7 10 -2 8 5 -2 8 -9 4Z')+f('M-6 -3 -1 -6 5 -5 3 -2 -3 0Z','#e4a365','none',0);break;
   case 'cap':shape=f('M-10 0Q-11 -8 0 -9Q11 -8 10 1L3 4 3 8 -3 8 -3 4Z',e,'none',0)+f('M-10 0Q-10 -8 0 -9Q10 -8 10 0Q2 4 -10 0Z',c,e)+f('M-6 -4Q-2 -7 3 -6L4 -4 -2 -3Z','#efd3ad','none',0);break;
   case 'leaf':shape=f('M-10 5Q-14 -4 -6 -6Q-2 -12 3 -6Q10 -9 11 -1Q12 4 6 7Z')+f('M-9 4Q-2 0 7 -4L1 1 5 5 -1 2Z',e,'none',0);break;
   case 'pepper':case 'bell':shape=f('M-10 -3Q-4 -9 6 -5Q11 -3 10 2Q4 7 -5 6L-9 3Q0 5 5 1Q6 -1 1 -2Q-4 -4 -7 1Z',c,e);break;
   case 'onion':shape=f('M-10 0Q-10 -8 2 -7Q13 -5 10 4L6 5Q8 -3 1 -4Q-6 -6 -7 1Z',c,e)+f('M-6 3Q-4 -3 2 -2L5 1 3 3Z','#f4dcac','none',0);break;
   case 'potato':shape=f('M-8 -4 -1 -8 8 -4 9 3 3 7 -6 5Z')+f('M-5 -3 0 -6 6 -3 1 0Z','#f0d397','none',0);break;
   case 'egg':shape='<ellipse rx="10" ry="7" fill="'+c+'" stroke="'+e+'" stroke-width="1.2"/><ellipse cx="1" cy="-1" rx="4.7" ry="3.7" fill="'+e+'"/>';break;
   case 'crystal':shape=f('M0 -10 9 -2 5 8 -6 7 -9 -2Z')+f('M0 -10 1 4 9 -2Z','#d3f1df','none',0);break;
   case 'grain':shape=[[-4,-3],[3,-3],[-3,3],[4,3]].map(([gx,gy])=>'<ellipse cx="'+gx+'" cy="'+gy+'" rx="4.6" ry="2.4" fill="'+c+'" stroke="'+e+'" stroke-width=".7"/>').join('');break;
   default:shape=f('M-7 -2Q-5 -7 2 -5L8 -1 5 4 -3 5Z')+f('M-4 -2 2 -4 5 -1 -1 0Z','#f3d5a2','none',0);
  }
  const char=grill&&['slice','chunk','cap','potato'].includes(q.shape)?'<path d="M-5 -4 -3 4M2 -5 4 4" stroke="#623d28" stroke-width="1.5" opacity=".8"/>':'';
  return '<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')"><ellipse cy="3" rx="11" ry="6" fill="#51321f" opacity=".18"/>'+shape+char+'</g>';
 }).join('');
 const lip=pot?'<path d="M12 52Q25 82 72 84Q119 82 132 52" fill="none" stroke="#f4e2bc" stroke-width="6" stroke-linecap="round"/><path d="M15 57Q34 86 72 87Q110 86 129 57" fill="none" stroke="#487267" stroke-width="2.5"/>':'';
 return '<svg class="art22a-dish" viewBox="0 0 144 108" aria-hidden="true" focusable="false" data-art22a-plated="'+p.type+'" data-art22a-parts="'+p.parts.length+'"><ellipse cx="72" cy="90" rx="60" ry="10" fill="#563d24" opacity=".16"/>'+plate+skewers+parts+lip+'</svg>';
}

/* ART22B — approved C illustrations, exact recipe and ingredient matching. */
const ART22B_DISH_URLS={
 mix_wok_chicken_garlic:new URL('../assets/dishes/mix_wok_chicken_garlic.webp',import.meta.url).href,
 chicken_stew:new URL('../assets/dishes/chicken_stew.webp',import.meta.url).href,
 mushroom_stir:new URL('../assets/dishes/mushroom_stir.webp',import.meta.url).href,
 veg_stir:new URL('../assets/dishes/veg_stir.webp',import.meta.url).href,
 pot_beef_potato:new URL('../assets/dishes/pot_beef_potato.webp',import.meta.url).href,
 mix_wok_mushroom_potato:new URL('../assets/dishes/mix_wok_mushroom_potato.webp',import.meta.url).href,
 onion_chicken:new URL('../assets/dishes/onion_chicken.webp',import.meta.url).href,
 flame_beef:new URL('../assets/dishes/flame_beef.webp',import.meta.url).href,
 grill_beef:new URL('../assets/dishes/grill_beef.webp',import.meta.url).href,
 grill_chicken:new URL('../assets/dishes/grill_chicken.webp',import.meta.url).href,
 grill_garlic_mushroom:new URL('../assets/dishes/grill_garlic_mushroom.webp',import.meta.url).href,
 grill_vegetable:new URL('../assets/dishes/grill_vegetable.webp',import.meta.url).href,
 grill_fire_beef:new URL('../assets/dishes/grill_fire_beef.webp',import.meta.url).href,
 grill_forest_beef:new URL('../assets/dishes/grill_forest_beef.webp',import.meta.url).href,
 grill_garlic_cabbage:new URL('../assets/dishes/grill_garlic_cabbage.webp',import.meta.url).href,
 grill_sweet_chicken:new URL('../assets/dishes/grill_sweet_chicken.webp',import.meta.url).href,
 mix_wok_beef_mushroom:new URL('../assets/dishes/mix_wok_beef_mushroom.webp',import.meta.url).href,
 garlic_beef:new URL('../assets/dishes/garlic_beef.webp',import.meta.url).href,
 grill_fire_potato:new URL('../assets/dishes/grill_fire_potato.webp',import.meta.url).href,
 grill_hearty_chicken:new URL('../assets/dishes/grill_hearty_chicken.webp',import.meta.url).href,
 chili_meat:new URL('../assets/dishes/chili_meat.webp',import.meta.url).href,
 wok_garlic_cabbage:new URL('../assets/dishes/wok_garlic_cabbage.webp',import.meta.url).href,
 wok_beef_onion:new URL('../assets/dishes/wok_beef_onion.webp',import.meta.url).href,
 potato_stew:new URL('../assets/dishes/potato_stew.webp',import.meta.url).href,
 wok_chicken_mushroom:new URL('../assets/dishes/wok_chicken_mushroom.webp',import.meta.url).href,
 spicy_mushroom:new URL('../assets/dishes/spicy_mushroom.webp',import.meta.url).href,
 chili_potato:new URL('../assets/dishes/chili_potato.webp',import.meta.url).href,
 woodland_pot:new URL('../assets/dishes/woodland_pot.webp',import.meta.url).href,
 mix_pot_beef_mushroom:new URL('../assets/dishes/mix_pot_beef_mushroom.webp',import.meta.url).href,
 pot_beef_onion:new URL('../assets/dishes/pot_beef_onion.webp',import.meta.url).href,
 pot_mushroom_onion:new URL('../assets/dishes/pot_mushroom_onion.webp',import.meta.url).href,
 mix_pot_chicken_potato:new URL('../assets/dishes/mix_pot_chicken_potato.webp',import.meta.url).href,
 harvest_stir:new URL('../assets/dishes/harvest_stir.webp',import.meta.url).href,
 mix_pot_garlic_cabbage:new URL('../assets/dishes/mix_pot_garlic_cabbage.webp',import.meta.url).href,
 ember_pepper_wok:new URL('../assets/dishes/ember_pepper_wok.webp',import.meta.url).href,
 ember_pepper_pot:new URL('../assets/dishes/ember_pepper_pot.webp',import.meta.url).href,
 nectar_cabbage_wok:new URL('../assets/dishes/nectar_cabbage_wok.webp',import.meta.url).href,
 nectar_chicken_pot:new URL('../assets/dishes/nectar_chicken_pot.webp',import.meta.url).href,
 sour_chicken_wok:new URL('../assets/dishes/sour_chicken_wok.webp',import.meta.url).href,
 sour_potato_pot:new URL('../assets/dishes/sour_potato_pot.webp',import.meta.url).href,
 mushroom_heart_wok:new URL('../assets/dishes/mushroom_heart_wok.webp',import.meta.url).href,
 mushroom_heart_pot:new URL('../assets/dishes/mushroom_heart_pot.webp',import.meta.url).href
};
const ART22B_DISH_FORMS=Object.freeze({
 mix_wok_chicken_garlic:['WOK','chicken,garlic'],
 chicken_stew:['POT','chicken,mushroom'],
 mushroom_stir:['WOK','garlic,mushroom'],
 veg_stir:['WOK','cabbage,mushroom'],
 pot_beef_potato:['POT','beef,potato'],
 mix_wok_mushroom_potato:['WOK','mushroom,potato'],
 onion_chicken:['POT','chicken,onion'],
 flame_beef:['WOK','beef,chili,garlic'],
 grill_beef:['GRILL','beef,garlic'],
 grill_chicken:['GRILL','chicken,chili'],
 grill_garlic_mushroom:['GRILL','garlic,mushroom'],
 grill_vegetable:['GRILL','cabbage,mushroom,onion'],
 grill_fire_beef:['GRILL','beef,chili'],
 grill_forest_beef:['GRILL','beef,mushroom'],
 grill_garlic_cabbage:['GRILL','cabbage,garlic'],
 grill_sweet_chicken:['GRILL','chicken,onion'],
 mix_wok_beef_mushroom:['WOK','beef,mushroom'],
 garlic_beef:['WOK','beef,garlic'],
 grill_fire_potato:['GRILL','chili,potato'],
 grill_hearty_chicken:['GRILL','chicken,potato'],
 chili_meat:['WOK','chicken,chili'],
 wok_garlic_cabbage:['WOK','cabbage,garlic'],
 wok_beef_onion:['WOK','beef,onion'],
 potato_stew:['POT','onion,potato'],
 wok_chicken_mushroom:['WOK','chicken,mushroom'],
 spicy_mushroom:['WOK','chili,mushroom'],
 chili_potato:['WOK','chili,potato'],
 woodland_pot:['POT','mushroom,potato'],
 mix_pot_beef_mushroom:['POT','beef,mushroom'],
 pot_beef_onion:['POT','beef,onion'],
 pot_mushroom_onion:['POT','mushroom,onion'],
 mix_pot_chicken_potato:['POT','chicken,potato'],
 harvest_stir:['WOK','cabbage,onion,potato'],
 mix_pot_garlic_cabbage:['POT','cabbage,garlic'],
 ember_pepper_wok:['WOK','beef,ember_pepper,garlic'],
 ember_pepper_pot:['POT','chicken,ember_pepper,potato'],
 nectar_cabbage_wok:['WOK','cabbage,starlit_nectar'],
 nectar_chicken_pot:['POT','chicken,onion,starlit_nectar'],
 sour_chicken_wok:['WOK','chicken,garlic,tide_sour_pulp'],
 sour_potato_pot:['POT','onion,potato,tide_sour_pulp'],
 mushroom_heart_wok:['WOK','garlic,mushroom_heart'],
 mushroom_heart_pot:['POT','chicken,mushroom,mushroom_heart']
});
export function dishBaseAsset(v){
 const id=v?.recipeId;
 if(!Object.prototype.hasOwnProperty.call(ART22B_DISH_FORMS,id)||!Array.isArray(v.ingredientIds))return null;
 const [vessel,ingredients]=ART22B_DISH_FORMS[id];
 if(v.vessel!==vessel||v.ingredientIds.slice().sort().join(',')!==ingredients)return null;
 if(v.formulaId&&v.formulaId!==id+'@'+ingredients)return null;
 return ART22B_DISH_URLS[id];
}
export function dishQualityMarkup(v){
 const fallback=art22aDishMarkup(v);
 if(!fallback)return '';
 const url=dishBaseAsset(v)||harborDishBase(v),base=[1,2,3].includes(v?.baseTier)?v.baseTier:1,rarity=[1,2,3,4,5].includes(v?.rarity)?v.rarity:1;
 const img=url?'<img class="art22b-base" data-dish-base="'+v.recipeId+'" src="'+url+'" width="512" height="512" alt="" decoding="async" onload="this.parentElement.dataset.artReady=\'true\'" onerror="this.hidden=true;this.parentElement.dataset.artReady=\'false\'">':'';
 return '<span class="art22b-dish" data-base-tier="'+base+'" data-rarity="'+rarity+'" aria-hidden="true">'+fallback+img+'<svg class="art22b-steam" viewBox="0 0 32 24" aria-hidden="true" focusable="false"><path d="M7 22C10 16 2 14 7 7M16 19C20 11 10 11 16 2M25 21C28 16 21 13 25 9" stroke="#fff8e7" opacity=".86" stroke-width="2" stroke-linecap="round" fill="none"/></svg><span class="art22b-glint">✦</span></span>';
}
