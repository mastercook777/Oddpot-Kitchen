// All ingredient UI use the actual pre-rendered ART20 asset; no runtime canvas/WebGL.
import {ING} from './data.js?v=0.14.0-alpha.5';
import {ART20_ICON_URLS} from './ingredient_icon_art20.js?v=cb3-art20';
export function ingredientIconUrl(id){
 if(!Object.hasOwn(ING,id))return null;
 return ART20_ICON_URLS[id]||null;
}
export function ingredientIconHtml(id,size=24){
 const url=ingredientIconUrl(id);if(!url)return '';
 const pixels=Math.max(12,Math.min(64,Number(size)||24));
 return `<img class="ingredient-icon" data-ingredient-icon="${id}" src="${url}" width="${pixels}" height="${pixels}" style="--ingredient-size:${pixels}px" alt="" aria-hidden="true" draggable="false">`;
}
